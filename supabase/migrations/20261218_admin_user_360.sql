-- Admin User 360 preview (2026-12-18): additive only, inert for live site.
-- 1) user_activity_events: login/logout/session/page-view tracking.
--    Raw IP is NEVER stored; only a SHA-256 hash (same-device/network signal).
--    Retention: rows older than 90 days are pruned opportunistically on insert.
-- 2) log_activity_event RPC: user_id always from auth.uid() server-side.
-- 3) admin_user_360_v2 / admin_users_crm_v2: admin-only (is_admin_jwt guard).

create table if not exists public.user_activity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_type text not null check (event_type in ('login','logout','session_start','page_view','push_permission')),
  page text,
  method text,
  platform text,
  device_type text,
  device_model text,
  browser text,
  os text,
  app_version text,
  language text,
  screen_size text,
  ip_hash text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists user_activity_events_user_time_idx
  on public.user_activity_events (user_id, created_at desc);
create index if not exists user_activity_events_time_idx
  on public.user_activity_events (created_at);

alter table public.user_activity_events enable row level security;
-- No policies on purpose: direct table access is denied for anon/authenticated.
-- Writes go through log_activity_event (security definer), reads through
-- admin-only RPCs below.
revoke all on public.user_activity_events from anon, authenticated;

create or replace function public.log_activity_event(
  p_event_type text,
  p_page text default null,
  p_method text default null,
  p_platform text default null,
  p_device_type text default null,
  p_device_model text default null,
  p_browser text default null,
  p_os text default null,
  p_app_version text default null,
  p_language text default null,
  p_screen_size text default null,
  p_meta jsonb default '{}'::jsonb
) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_ip text;
  v_page text;
begin
  if v_uid is null then return; end if;
  if p_event_type not in ('login','logout','session_start','page_view','push_permission') then
    return;
  end if;
  if not exists (select 1 from public.profiles where id = v_uid) then return; end if;

  -- Route only: strip query string/fragment, cap length.
  v_page := nullif(left(split_part(split_part(coalesce(p_page,''),'?',1),'#',1), 160), '');

  begin
    v_ip := split_part(coalesce(
      current_setting('request.headers', true)::jsonb ->> 'x-forwarded-for', ''), ',', 1);
  exception when others then v_ip := '';
  end;

  insert into public.user_activity_events
    (user_id, event_type, page, method, platform, device_type, device_model,
     browser, os, app_version, language, screen_size, ip_hash, meta)
  values
    (v_uid, p_event_type, v_page,
     nullif(left(coalesce(p_method,''),40),''),
     nullif(left(coalesce(p_platform,''),40),''),
     nullif(left(coalesce(p_device_type,''),40),''),
     nullif(left(coalesce(p_device_model,''),80),''),
     nullif(left(coalesce(p_browser,''),60),''),
     nullif(left(coalesce(p_os,''),60),''),
     nullif(left(coalesce(p_app_version,''),40),''),
     nullif(left(coalesce(p_language,''),20),''),
     nullif(left(coalesce(p_screen_size,''),20),''),
     case when nullif(trim(v_ip),'') is null then null
          else encode(sha256(convert_to(trim(v_ip),'UTF8')),'hex') end,
     coalesce(p_meta,'{}'::jsonb));

  -- 90-day retention, pruned for this user only (cheap, indexed).
  delete from public.user_activity_events
   where user_id = v_uid and created_at < now() - interval '90 days';
end $$;
revoke all on function public.log_activity_event(text,text,text,text,text,text,text,text,text,text,text,jsonb) from public, anon;
grant execute on function public.log_activity_event(text,text,text,text,text,text,text,text,text,text,text,jsonb) to authenticated;

-- Mini profile shape reused for inviter / invited / chain entries.
create or replace function public.admin_user_360_v2(p_user_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_prof jsonb;
  v_result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select to_jsonb(p) into v_prof from public.profiles p where p.id = p_user_id;
  if v_prof is null then raise exception 'student not found'; end if;

  select jsonb_build_object(
    'profile', v_prof,
    'auth', (select jsonb_build_object(
        'last_sign_in_at', u.last_sign_in_at,
        'created_at', u.created_at,
        'email_confirmed_at', u.email_confirmed_at,
        'provider', u.raw_app_meta_data ->> 'provider',
        'providers', u.raw_app_meta_data -> 'providers')
      from auth.users u where u.id = p_user_id),
    'presence', (select to_jsonb(up) from public.user_presence up where up.user_id = p_user_id),
    'points', coalesce((select sum(delta) from public.points_ledger where user_id = p_user_id),0),
    'study_state', coalesce((
      select jsonb_build_object(
        'mistakes_count', case when jsonb_typeof(us.mistakes_json)='array' then jsonb_array_length(us.mistakes_json) else 0 end,
        'streak_days', coalesce((us.streak_json->>'currentStreak')::integer,(us.streak_json->>'count')::integer,0),
        'pyq_keys', case when jsonb_typeof(us.pyq_progress_json)='object' then (select count(*) from jsonb_object_keys(us.pyq_progress_json)) else 0 end,
        'updated_at', us.updated_at)
      from public.user_study_state us where us.user_id = p_user_id),
      jsonb_build_object('mistakes_count',0,'streak_days',0,'pyq_keys',0)),
    'is_leaderboard_excluded', exists(select 1 from public.leaderboard_exclusions le where le.user_id = p_user_id),

    -- Referral: inviter, upward chain (cycle-safe, max 10), invited users.
    'inviter', (
      select jsonb_build_object('id',i.id,'full_name',i.full_name,'email',i.email,'phone',i.phone,
        'is_pass_pro',i.is_pass_pro,'pass_pro_plan',i.pass_pro_plan,'pass_pro_expires_at',i.pass_pro_expires_at,
        'referral_code',i.referral_code,'referral_count',i.referral_count,'created_at',i.created_at)
      from public.profiles me join public.profiles i on i.id = me.referred_by
      where me.id = p_user_id),
    'inviter_chain', coalesce((
      with recursive chain as (
        select i.id, i.full_name, i.email, i.is_pass_pro, i.pass_pro_plan, i.referred_by, 1 as depth,
               array[i.id] as seen
        from public.profiles me join public.profiles i on i.id = me.referred_by
        where me.id = p_user_id
        union all
        select p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan, p.referred_by, c.depth+1,
               c.seen || p.id
        from chain c join public.profiles p on p.id = c.referred_by
        where c.depth < 10 and not (p.id = any(c.seen))
      )
      select jsonb_agg(to_jsonb(c) - 'seen' - 'referred_by' order by c.depth) from chain c
    ), '[]'::jsonb),
    'invited_users', coalesce((
      select jsonb_agg(x order by x.created_at desc) from (
        select u.id, u.full_name, u.email, u.phone, u.is_pass_pro, u.pass_pro_plan,
               u.pass_pro_expires_at, u.referral_code, u.referral_count, u.created_at,
               r.status as referral_status, r.verified_at as referral_verified_at,
               (select count(*) from public.test_attempts ta where ta.user_id = u.id) as attempts,
               (select up.last_seen from public.user_presence up where up.user_id = u.id) as last_seen
        from public.profiles u
        left join public.referrals r on r.referred_user_id = u.id and r.referrer_id = p_user_id
        where u.referred_by = p_user_id
        order by u.created_at desc limit 200
      ) x
    ), '[]'::jsonb),
    'referral_stats', jsonb_build_object(
      'total_invites', (select count(*) from public.profiles where referred_by = p_user_id),
      'pro_invites', (select count(*) from public.profiles where referred_by = p_user_id and is_pass_pro),
      'active_invites', (select count(*) from public.profiles u
        join public.user_presence up on up.user_id = u.id
        where u.referred_by = p_user_id and up.last_seen > now() - interval '7 days'),
      'referral_points', coalesce((select sum(delta) from public.points_ledger
        where user_id = p_user_id and reason ilike '%referr%'),0),
      'referral_wallet_inr', coalesce((select sum(amount_inr) from public.wallet_transactions
        where user_id = p_user_id and (kind ilike '%referr%' or description ilike '%referr%')),0)
    ),

    -- Tests & performance
    'attempt_stats', (
      select jsonb_build_object(
        'attempts', count(*),
        'avg_accuracy', round(avg(accuracy)::numeric,1),
        'avg_score_pct', round(avg(case when total_marks>0 then score*100.0/total_marks end)::numeric,1),
        'best_score_pct', round(max(case when total_marks>0 then score*100.0/total_marks end)::numeric,1),
        'total_time_seconds', coalesce(sum(time_taken_seconds),0),
        'last_attempt_at', max(created_at),
        'distinct_tests', count(distinct test_id))
      from public.test_attempts where user_id = p_user_id),
    'recent_attempts', coalesce((
      select jsonb_agg(x) from (
        select id, test_id, test_title, score, total_marks, accuracy, correct_count,
               wrong_count, unattempted_count, time_taken_seconds, created_at
        from public.test_attempts where user_id = p_user_id order by created_at desc limit 30) x
    ), '[]'::jsonb),
    'group_tests', coalesce((
      select jsonb_agg(x) from (
        select ga.id, ga.score, ga.accuracy, ga.correct_count, ga.wrong_count, ga.submitted_at,
               gr.test_title as room_title, gr.test_exam as room_exam, gm.is_host, gm.joined_at
        from public.group_members gm
        join public.group_rooms gr on gr.id = gm.room_id
        left join public.group_attempts ga on ga.room_id = gm.room_id and ga.member_id = gm.id
        where gm.user_id = p_user_id order by gm.joined_at desc limit 20) x
    ), '[]'::jsonb),
    'saved_sessions', coalesce((
      select jsonb_agg(x) from (
        select test_id, coalesce(session_data->>'testTitle', test_id) as test_title, updated_at
        from public.saved_sessions where user_id = p_user_id order by updated_at desc limit 15) x
    ), '[]'::jsonb),
    'ai_usage', coalesce((
      select jsonb_agg(x) from (
        select usage_date, fresh_calls, cache_hits, tts_calls, last_model, updated_at
        from public.ai_tutor_daily_usage where user_id = p_user_id order by usage_date desc limit 14) x
    ), '[]'::jsonb),

    -- Money
    'payments', coalesce((
      select jsonb_agg(x) from (
        select id, amount, plan_key, payment_method, utr_or_payment_id, razorpay_order_id,
               status, wallet_used_inr, created_at, verified_at
        from public.pass_pro_payments where user_id = p_user_id order by created_at desc limit 30) x
    ), '[]'::jsonb),
    'recent_points', coalesce((
      select jsonb_agg(x) from (
        select delta, reason, ref_id, created_at from public.points_ledger
        where user_id = p_user_id order by created_at desc limit 30) x
    ), '[]'::jsonb),
    'recent_wallet', coalesce((
      select jsonb_agg(x) from (
        select amount_inr, kind, description, created_at from public.wallet_transactions
        where user_id = p_user_id order by created_at desc limit 30) x
    ), '[]'::jsonb),
    'coupons', coalesce((
      select jsonb_agg(x) from (
        select code, redeemed_at from public.coupon_redemptions
        where user_id = p_user_id order by redeemed_at desc limit 20) x
    ), '[]'::jsonb),

    -- Support / contributions / reports
    'tickets', coalesce((
      select jsonb_agg(x) from (
        select id, ticket_no, subject, category, status, created_at, updated_at
        from public.support_tickets where user_id = p_user_id order by created_at desc limit 20) x
    ), '[]'::jsonb),
    'reports', coalesce((
      select jsonb_agg(x) from (
        select id, issue_type, issue_note, test_id, question_no, status, created_at, resolved_at
        from public.question_reports where reporter_id = p_user_id order by created_at desc limit 30) x
    ), '[]'::jsonb),
    'notifications', coalesce((
      select jsonb_agg(x) from (
        select kind, title, body, link, read_at, created_at from public.user_notifications
        where user_id = p_user_id order by created_at desc limit 20) x
    ), '[]'::jsonb),
    'admin_actions', coalesce((
      select jsonb_agg(x) from (
        select action, detail, created_at from public.admin_activity_log
        where detail ->> 'user_id' = p_user_id::text order by created_at desc limit 20) x
    ), '[]'::jsonb),

    -- Tracking (new): login history, device, page journey, push status
    'login_history', coalesce((
      select jsonb_agg(x) from (
        select event_type, method, platform, device_type, device_model, browser, os,
               app_version, language, screen_size, page, meta, created_at
        from public.user_activity_events
        where user_id = p_user_id and event_type in ('login','logout','session_start')
        order by created_at desc limit 50) x
    ), '[]'::jsonb),
    'page_journey', coalesce((
      select jsonb_agg(x) from (
        select page, created_at from public.user_activity_events
        where user_id = p_user_id and event_type = 'page_view'
        order by created_at desc limit 60) x
    ), '[]'::jsonb),
    'top_pages', coalesce((
      select jsonb_agg(x) from (
        select page, count(*) as views, max(created_at) as last_viewed_at
        from public.user_activity_events
        where user_id = p_user_id and event_type = 'page_view' and page is not null
        group by page order by views desc limit 10) x
    ), '[]'::jsonb),
    'latest_device', (
      select to_jsonb(e) - 'id' - 'user_id' - 'ip_hash' from public.user_activity_events e
      where e.user_id = p_user_id order by e.created_at desc limit 1),
    'push_status', jsonb_build_object(
      'web_subscriptions', (select count(*) from public.push_subscriptions where user_id = p_user_id and is_active),
      'android_tokens', (select count(*) from public.fcm_tokens where user_id = p_user_id and is_active),
      'last_permission', (select meta ->> 'push_permission' from public.user_activity_events
        where user_id = p_user_id and meta ? 'push_permission' order by created_at desc limit 1),
      'deliveries', coalesce((
        select jsonb_agg(x) from (
          select channel, category, status, clicked_at, created_at
          from public.notification_deliveries where user_id = p_user_id
          order by created_at desc limit 10) x), '[]'::jsonb)
    ),

    -- Unified timeline from real rows only
    'timeline', coalesce((
      select jsonb_agg(t order by t.at desc) from (
        select * from (
          select 'signup' as kind, 'Account created' as title, null::text as detail, p.created_at as at
            from public.profiles p where p.id = p_user_id
          union all
          select 'referral_in', 'Joined via invite', i.full_name, p.created_at
            from public.profiles p join public.profiles i on i.id = p.referred_by where p.id = p_user_id
          union all
          select 'referral_out', 'Invited a student', coalesce(u.full_name, u.email), u.created_at
            from public.profiles u where u.referred_by = p_user_id
          union all
          select 'test', coalesce(test_title, test_id),
                 'Score ' || score || '/' || total_marks || ' • ' || coalesce(accuracy,0) || '% accuracy', created_at
            from public.test_attempts where user_id = p_user_id
          union all
          select 'payment', 'Payment ₹' || amount || ' (' || coalesce(plan_key,'') || ')', status, created_at
            from public.pass_pro_payments where user_id = p_user_id
          union all
          select 'points', (case when delta >= 0 then '+' else '' end) || delta || ' points', reason, created_at
            from public.points_ledger where user_id = p_user_id
          union all
          select 'wallet', 'Wallet ₹' || amount_inr, coalesce(description, kind), created_at
            from public.wallet_transactions where user_id = p_user_id
          union all
          select 'ticket', 'Support ticket: ' || subject, status, created_at
            from public.support_tickets where user_id = p_user_id
          union all
          select 'report', issue_type, status, created_at
            from public.question_reports where reporter_id = p_user_id
          union all
          select 'coupon', 'Coupon redeemed: ' || code, null, redeemed_at
            from public.coupon_redemptions where user_id = p_user_id
          union all
          select 'group', 'Joined group test', gr.test_title, gm.joined_at
            from public.group_members gm join public.group_rooms gr on gr.id = gm.room_id
            where gm.user_id = p_user_id
          union all
          select 'login', initcap(replace(event_type,'_',' ')),
                 coalesce(method,'') || case when platform is not null then ' • ' || platform else '' end,
                 created_at
            from public.user_activity_events
            where user_id = p_user_id and event_type in ('login','logout','session_start')
        ) all_events order by at desc limit 120
      ) t
    ), '[]'::jsonb),

    -- Attention flags: only facts provable from stored data
    'flags', coalesce((
      select jsonb_agg(f) from (
        select 'Self-referral: referred_by is own id' as f
          from public.profiles where id = p_user_id and referred_by = id
        union all
        select 'Same phone number as inviter'
          from public.profiles me join public.profiles i on i.id = me.referred_by
          where me.id = p_user_id and me.phone is not null and me.phone <> '' and me.phone = i.phone
        union all
        select 'Phone number shared with ' || count(*) || ' other account(s)'
          from public.profiles me join public.profiles o
            on o.id <> me.id and o.phone = me.phone and me.phone is not null and me.phone <> ''
          where me.id = p_user_id having count(*) > 0
        union all
        select 'Referral points earned but zero test attempts'
          where exists (select 1 from public.points_ledger where user_id = p_user_id and reason ilike '%referr%' and delta > 0)
            and not exists (select 1 from public.test_attempts where user_id = p_user_id)
        union all
        select count(*) || ' invited account(s) with zero test attempts'
          from public.profiles u where u.referred_by = p_user_id
            and not exists (select 1 from public.test_attempts ta where ta.user_id = u.id)
          having count(*) >= 3
        union all
        select 'Same network/device hash as inviter (hashed IP match)'
          where exists (
            select 1 from public.user_activity_events a
            join public.profiles me on me.id = a.user_id
            join public.user_activity_events b on b.user_id = me.referred_by and b.ip_hash = a.ip_hash
            where a.user_id = p_user_id and a.ip_hash is not null)
      ) flags(f)
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end $$;
revoke all on function public.admin_user_360_v2(uuid) from public, anon;
grant execute on function public.admin_user_360_v2(uuid) to authenticated;

-- Users CRM list with search / filters / sort (admin only)
create or replace function public.admin_users_crm_v2(
  p_search text default '',
  p_pass_filter text default 'all',
  p_invited_filter text default 'all',
  p_activity_filter text default 'all',
  p_sort text default 'newest',
  p_limit integer default 30,
  p_offset integer default 0
) returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_total bigint;
  v_rows jsonb;
  v_q text := '%' || replace(replace(coalesce(trim(p_search),''),'%',''),'_','') || '%';
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  with base as (
    select p.*,
      (select count(*) from public.test_attempts ta where ta.user_id = p.id) as attempts_count,
      (select up.last_seen from public.user_presence up where up.user_id = p.id) as last_seen,
      (select i.full_name from public.profiles i where i.id = p.referred_by) as inviter_name,
      (select i.email from public.profiles i where i.id = p.referred_by) as inviter_email
    from public.profiles p
    where (coalesce(trim(p_search),'') = ''
        or p.full_name ilike v_q or p.email ilike v_q
        or coalesce(p.phone,'') ilike v_q or coalesce(p.referral_code,'') ilike v_q)
      and (p_pass_filter = 'all'
        or (p_pass_filter = 'pro' and p.is_pass_pro and (p.pass_pro_expires_at is null or p.pass_pro_expires_at > now()))
        or (p_pass_filter = 'paid' and p.pass_pro_plan in ('paid','maha_pack_vip'))
        or (p_pass_filter = 'referral_pro' and (p.won_referral_pro or p.pass_pro_plan ilike '%referr%'))
        or (p_pass_filter = 'nonpaid_pro' and p.is_pass_pro and coalesce(p.pass_pro_plan,'') not in ('paid','maha_pack_vip'))
        or (p_pass_filter = 'free' and not p.is_pass_pro))
      and (p_invited_filter = 'all'
        or (p_invited_filter = 'invited' and p.referred_by is not null)
        or (p_invited_filter = 'organic' and p.referred_by is null)
        or (p_invited_filter = 'inviter' and coalesce(p.referral_count,0) > 0))
  ), filtered as (
    select * from base
    where p_activity_filter = 'all'
       or (p_activity_filter = 'active7' and last_seen > now() - interval '7 days')
       or (p_activity_filter = 'inactive30' and (last_seen is null or last_seen < now() - interval '30 days'))
  )
  select count(*) into v_total from filtered;

  with base as (
    select p.*,
      (select count(*) from public.test_attempts ta where ta.user_id = p.id) as attempts_count,
      (select up.last_seen from public.user_presence up where up.user_id = p.id) as last_seen,
      (select i.full_name from public.profiles i where i.id = p.referred_by) as inviter_name,
      (select i.email from public.profiles i where i.id = p.referred_by) as inviter_email
    from public.profiles p
    where (coalesce(trim(p_search),'') = ''
        or p.full_name ilike v_q or p.email ilike v_q
        or coalesce(p.phone,'') ilike v_q or coalesce(p.referral_code,'') ilike v_q)
      and (p_pass_filter = 'all'
        or (p_pass_filter = 'pro' and p.is_pass_pro and (p.pass_pro_expires_at is null or p.pass_pro_expires_at > now()))
        or (p_pass_filter = 'paid' and p.pass_pro_plan in ('paid','maha_pack_vip'))
        or (p_pass_filter = 'referral_pro' and (p.won_referral_pro or p.pass_pro_plan ilike '%referr%'))
        or (p_pass_filter = 'nonpaid_pro' and p.is_pass_pro and coalesce(p.pass_pro_plan,'') not in ('paid','maha_pack_vip'))
        or (p_pass_filter = 'free' and not p.is_pass_pro))
      and (p_invited_filter = 'all'
        or (p_invited_filter = 'invited' and p.referred_by is not null)
        or (p_invited_filter = 'organic' and p.referred_by is null)
        or (p_invited_filter = 'inviter' and coalesce(p.referral_count,0) > 0))
  ), filtered as (
    select * from base
    where p_activity_filter = 'all'
       or (p_activity_filter = 'active7' and last_seen > now() - interval '7 days')
       or (p_activity_filter = 'inactive30' and (last_seen is null or last_seen < now() - interval '30 days'))
  )
  select coalesce(jsonb_agg(to_jsonb(f)), '[]'::jsonb) into v_rows from (
    select * from filtered
    order by
      case when p_sort = 'invites' then coalesce(referral_count,0) end desc nulls last,
      case when p_sort = 'tests' then attempts_count end desc nulls last,
      case when p_sort = 'last_active' then last_seen end desc nulls last,
      created_at desc
    limit least(greatest(p_limit,1),100) offset greatest(p_offset,0)
  ) f;

  return jsonb_build_object('total', v_total, 'rows', v_rows);
end $$;
revoke all on function public.admin_users_crm_v2(text,text,text,text,text,integer,integer) from public, anon;
grant execute on function public.admin_users_crm_v2(text,text,text,text,text,integer,integer) to authenticated;
