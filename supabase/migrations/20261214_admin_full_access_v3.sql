-- Admin Full-Access V3 Upgrades (2026-12-14):
--   1. public.question_overrides: live instant patching of static shift/PYQ questions
--   2. admin_manual_payment & admin_rollback_payment: manual cash/UPI entry & refund rollback
--   3. admin_student_360: full 360-degree student diagnostic view
--   4. admin_bulk_action: bulk points, bulk membership, bulk revoke, bulk personal notifications
--   5. admin_growth_funnel: signup-to-paid funnel metrics, top referrers & fraud signals

create table if not exists public.question_overrides (
  question_uid text primary key,
  test_id text,
  question_no integer,
  question_en text,
  question_hi text,
  options_en jsonb,
  options_hi jsonb,
  correct_index integer,
  explanation_en text,
  explanation_hi text,
  is_hidden boolean not null default false,
  source_report_id uuid,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.question_overrides enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_overrides' and policyname = 'q_overrides_public_read'
  ) then
    execute 'create policy q_overrides_public_read on public.question_overrides for select using (true)';
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'question_overrides' and policyname = 'q_overrides_admin_write'
  ) then
    execute 'create policy q_overrides_admin_write on public.question_overrides for all using (public.is_admin_jwt()) with check (public.is_admin_jwt())';
  end if;
end $$;

grant select on public.question_overrides to anon, authenticated;
grant insert, update, delete on public.question_overrides to authenticated;

-- 2A. Manual Payment Entry (cash/Paytm/direct UPI recorded & approved atomically)
create or replace function public.admin_manual_payment(
  p_email text,
  p_amount numeric,
  p_plan_key text default 'pass_pro_annual',
  p_method text default 'manual_upi',
  p_utr text default '',
  p_days integer default 365,
  p_ad_free boolean default true,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prof public.profiles%rowtype;
  v_plan text := lower(trim(coalesce(p_plan_key, 'pass_pro_annual')));
  v_utr text := coalesce(nullif(trim(p_utr), ''), 'MANUAL-' || to_char(now(), 'YYYYMMDDHH24MISS'));
  v_days integer := greatest(1, least(3650, coalesce(p_days, 365)));
  v_expiry timestamptz := now() + make_interval(days => v_days);
  v_pay_id uuid;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if coalesce(trim(p_email), '') = '' then raise exception 'student email required'; end if;
  if coalesce(p_amount, 0) <= 0 then raise exception 'amount must be positive'; end if;

  select * into v_prof from public.profiles where lower(email) = lower(trim(p_email)) limit 1;
  if not found then raise exception 'No registered student found for email: %', p_email; end if;

  insert into public.pass_pro_payments (
    user_id, user_email, amount, payment_method, utr_or_payment_id,
    status, plan_key, notes, currency, verified_at
  ) values (
    v_prof.id, v_prof.email, p_amount, coalesce(nullif(trim(p_method), ''), 'manual_upi'), v_utr,
    'approved', v_plan, coalesce(p_note, 'Added via Admin Ledger'), 'INR', now()
  ) returning id into v_pay_id;

  update public.profiles
  set is_pass_pro = true,
      pass_pro_plan = case when v_plan = 'maha_pack_vip' then 'maha_pack_vip' else 'paid' end,
      pass_source = 'paid',
      pass_pro_expires_at = greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => v_days),
      paid_until = case
        when coalesce(p_ad_free, true) then greatest(coalesce(paid_until, now()), now()) + make_interval(days => v_days)
        else '1970-01-01T00:00:00Z'::timestamptz
      end,
      updated_at = now()
  where id = v_prof.id;

  perform public.log_admin('manual_payment', jsonb_build_object(
    'payment_id', v_pay_id, 'user_id', v_prof.id, 'email', v_prof.email,
    'amount', p_amount, 'plan_key', v_plan, 'utr', v_utr, 'days', v_days, 'ad_free', p_ad_free
  ));

  return jsonb_build_object('ok', true, 'payment_id', v_pay_id, 'user_id', v_prof.id, 'expires_at', v_expiry);
end $$;

-- 2B. Payment Refund / Rollback
create or replace function public.admin_rollback_payment(
  p_payment_id uuid,
  p_revoke_pro boolean default true,
  p_status text default 'refunded'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pay public.pass_pro_payments%rowtype;
  v_status text := case when lower(coalesce(p_status, 'refunded')) = 'rejected' then 'rejected' else 'refunded' end;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  select * into v_pay from public.pass_pro_payments where id = p_payment_id for update;
  if not found then raise exception 'payment not found'; end if;

  update public.pass_pro_payments
  set status = v_status,
      verified_at = now(),
      notes = trim(coalesce(notes, '') || ' [' || upper(v_status) || ' by admin]')
  where id = p_payment_id;

  if coalesce(p_revoke_pro, true) and v_pay.user_id is not null then
    update public.profiles
    set is_pass_pro = false,
        pass_pro_plan = 'free',
        pass_source = 'free',
        pass_pro_expires_at = now() - interval '1 second',
        paid_until = null,
        updated_at = now()
    where id = v_pay.user_id;
  end if;

  perform public.log_admin('rollback_payment', jsonb_build_object(
    'payment_id', p_payment_id, 'user_id', v_pay.user_id, 'new_status', v_status, 'revoked_pro', coalesce(p_revoke_pro, true)
  ));

  return jsonb_build_object('ok', true, 'status', v_status, 'revoked_pro', coalesce(p_revoke_pro, true));
end $$;

-- 3. 360-degree Student Diagnostic View
create or replace function public.admin_student_360(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prof jsonb;
  v_study jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  select to_jsonb(p) into v_prof from public.profiles p where p.id = p_user_id;
  if v_prof is null then raise exception 'student not found'; end if;

  select jsonb_build_object(
    'mistakes_count', case when jsonb_typeof(us.mistakes_json) = 'array' then jsonb_array_length(us.mistakes_json) else 0 end,
    'streak_days', coalesce((us.streak_json ->> 'currentStreak')::integer, (us.streak_json ->> 'count')::integer, 0),
    'pyq_keys', case when jsonb_typeof(us.pyq_progress_json) = 'object' then (select count(*) from jsonb_object_keys(us.pyq_progress_json)) else 0 end,
    'updated_at', us.updated_at
  ) into v_study
  from public.user_study_state us
  where us.user_id = p_user_id;

  return jsonb_build_object(
    'profile', v_prof,
    'attempts', (select count(*) from public.test_attempts where user_id = p_user_id),
    'recent_attempts', coalesce((
      select jsonb_agg(x) from (
        select id, test_id, test_title, score, total_marks, accuracy, time_taken_seconds, created_at
        from public.test_attempts where user_id = p_user_id order by created_at desc limit 15
      ) x
    ), '[]'::jsonb),
    'points', coalesce((select sum(delta) from public.points_ledger where user_id = p_user_id), 0),
    'recent_points', coalesce((
      select jsonb_agg(x) from (
        select delta, reason, ref_id, created_at
        from public.points_ledger where user_id = p_user_id order by created_at desc limit 15
      ) x
    ), '[]'::jsonb),
    'recent_wallet', coalesce((
      select jsonb_agg(x) from (
        select amount_inr, kind, description, created_at
        from public.wallet_transactions where user_id = p_user_id order by created_at desc limit 10
      ) x
    ), '[]'::jsonb),
    'payments', coalesce((
      select jsonb_agg(x) from (
        select id, amount, plan_key, payment_method, utr_or_payment_id, status, created_at, verified_at
        from public.pass_pro_payments where user_id = p_user_id order by created_at desc limit 10
      ) x
    ), '[]'::jsonb),
    'referrals', coalesce((
      select jsonb_agg(x) from (
        select referred_email, status, created_at, verified_at
        from public.referrals where referrer_id = p_user_id order by created_at desc limit 20
      ) x
    ), '[]'::jsonb),
    'saved_sessions', coalesce((
      select jsonb_agg(x) from (
        select test_id, coalesce(session_data ->> 'testTitle', test_id) as test_title, updated_at
        from public.saved_sessions where user_id = p_user_id order by updated_at desc limit 15
      ) x
    ), '[]'::jsonb),
    'presence', (select to_jsonb(up) from public.user_presence up where up.user_id = p_user_id),
    'study_state', coalesce(v_study, jsonb_build_object('mistakes_count', 0, 'streak_days', 0, 'pyq_keys', 0)),
    'is_leaderboard_excluded', exists(select 1 from public.leaderboard_exclusions le where le.user_id = p_user_id),
    'tickets', coalesce((
      select jsonb_agg(x) from (
        select id, subject, status, created_at from public.support_tickets where user_id = p_user_id order by created_at desc limit 5
      ) x
    ), '[]'::jsonb)
  );
end $$;

-- 4. Bulk CRM Actions (Points, Grant/Revoke Membership, Personal Targeted Notification)
create or replace function public.admin_bulk_action(
  p_user_ids uuid[],
  p_action text,
  p_value integer default 0,
  p_plan text default 'admin_grant',
  p_ad_free boolean default false,
  p_title text default '',
  p_body text default '',
  p_link text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text := lower(trim(coalesce(p_action, '')));
  v_uid uuid;
  v_count integer := 0;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_user_ids is null or array_length(p_user_ids, 1) is null or array_length(p_user_ids, 1) = 0 then
    raise exception 'select at least 1 user';
  end if;
  if array_length(p_user_ids, 1) > 250 then
    raise exception 'maximum 250 users per bulk batch';
  end if;

  if v_action = 'add_points' then
    if coalesce(p_value, 0) = 0 or p_value < -5000 or p_value > 5000 then
      raise exception 'invalid points delta';
    end if;
    foreach v_uid in array p_user_ids loop
      insert into public.points_ledger (user_id, delta, reason, ref_id)
      values (v_uid, p_value, 'admin_bulk_bonus', 'bulk_' || gen_random_uuid()::text);
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'grant_pass' then
    foreach v_uid in array p_user_ids loop
      perform public.admin_set_membership(v_uid, coalesce(p_value, 30), coalesce(p_plan, 'admin_grant'), coalesce(p_ad_free, false), 'bulk_grant');
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'revoke_pass' then
    foreach v_uid in array p_user_ids loop
      perform public.admin_set_membership(v_uid, -3650, 'free', false, 'bulk_revoke');
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'notify' then
    if coalesce(trim(p_title), '') = '' then raise exception 'notification title required'; end if;
    foreach v_uid in array p_user_ids loop
      insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
      values (
        v_uid,
        'admin_personal',
        trim(p_title),
        coalesce(p_body, ''),
        nullif(trim(coalesce(p_link, '')), ''),
        'bulk_' || gen_random_uuid()::text
      );
      v_count := v_count + 1;
    end loop;

  else
    raise exception 'unknown bulk action: %', v_action;
  end if;

  perform public.log_admin('bulk_action', jsonb_build_object('action', v_action, 'count', v_count, 'value', p_value, 'plan', p_plan, 'ad_free', p_ad_free));
  return jsonb_build_object('ok', true, 'action', v_action, 'affected', v_count);
end $$;

-- 5. Growth Funnel & Referral/Speed Fraud Audit
create or replace function public.admin_growth_funnel()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_funnel jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  select jsonb_build_object(
    'signups', (select count(*) from public.profiles),
    'signups_24h', (select count(*) from public.profiles where created_at >= now() - interval '24 hours'),
    'signups_7d', (select count(*) from public.profiles where created_at >= now() - interval '7 days'),
    'exam_selected', (select count(*) from public.profiles where jsonb_array_length(coalesce(exam_preferences, '[]'::jsonb)) > 0),
    'attempted_test', (select count(distinct user_id) from public.test_attempts where user_id is not null),
    'earned_points', (select count(distinct user_id) from public.points_ledger where delta > 0),
    'submitted_payment', (select count(distinct user_id) from public.pass_pro_payments where user_id is not null),
    'approved_paid', (select count(distinct user_id) from public.pass_pro_payments where status in ('approved', 'verified') and user_id is not null)
  ) into v_funnel;

  return jsonb_build_object(
    'funnel', v_funnel,
    'top_referrers', coalesce((
      select jsonb_agg(x) from (
        select id as user_id, full_name, email, referral_code, referral_count, wallet_balance_inr,
               won_referral_pro, pass_pro_plan, is_pass_pro, paid_until,
               exists(select 1 from public.leaderboard_exclusions le where le.user_id = p.id) as is_excluded
        from public.profiles p
        where coalesce(referral_count, 0) > 0
        order by referral_count desc, wallet_balance_inr desc
        limit 20
      ) x
    ), '[]'::jsonb),
    'repeated_utrs', coalesce((
      select jsonb_agg(x) from (
        select upper(trim(utr_or_payment_id)) as utr, count(*) as uses, array_agg(user_email order by created_at desc) as emails
        from public.pass_pro_payments
        where coalesce(trim(utr_or_payment_id), '') <> ''
        group by 1
        having count(*) > 1
        order by count(*) desc
        limit 20
      ) x
    ), '[]'::jsonb),
    'speed_anomalies', coalesce((
      select jsonb_agg(x) from (
        select ta.id, ta.user_id, p.full_name, p.email, ta.test_id, ta.test_title, ta.score, ta.total_marks,
               ta.accuracy, ta.time_taken_seconds, ta.created_at,
               exists(select 1 from public.leaderboard_exclusions le where le.user_id = ta.user_id) as is_excluded
        from public.test_attempts ta
        left join public.profiles p on p.id = ta.user_id
        where ta.accuracy >= 90 and coalesce(ta.time_taken_seconds, 0) between 1 and 45
        order by ta.created_at desc
        limit 20
      ) x
    ), '[]'::jsonb),
    'rejected_heavy_users', coalesce((
      select jsonb_agg(x) from (
        select user_id, max(user_email) as user_email, count(*) as rejected_count
        from public.pass_pro_payments
        where status = 'rejected'
        group by user_id
        having count(*) >= 2
        order by count(*) desc
        limit 20
      ) x
    ), '[]'::jsonb)
  );
end $$;

revoke all on function
  public.admin_manual_payment(text, numeric, text, text, text, integer, boolean, text),
  public.admin_rollback_payment(uuid, boolean, text),
  public.admin_student_360(uuid),
  public.admin_bulk_action(uuid[], text, integer, text, boolean, text, text, text),
  public.admin_growth_funnel()
from public, anon;

grant execute on function
  public.admin_manual_payment(text, numeric, text, text, text, integer, boolean, text),
  public.admin_rollback_payment(uuid, boolean, text),
  public.admin_student_360(uuid),
  public.admin_bulk_action(uuid[], text, integer, text, boolean, text, text, text),
  public.admin_growth_funnel()
to authenticated;
