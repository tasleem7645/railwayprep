-- Live Test Anti-Cheat Lock Gate (9 PM IST Unlock), 9 PM Mystery Surprise Gifts,
-- 4-Tier Streak Gift Boxes (3/7/14/30d), and Verified Winner Certificates.

-- 1. Live window unlock timestamp helper (9:00 PM IST for Daily, Sun 23:59:59 IST for Mega)
create or replace function public.live_window_unlock_at(p_test_id text)
returns timestamptz
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  m text[];
  v_sunday date;
begin
  if p_test_id is null then
    return null;
  end if;

  m := regexp_match(p_test_id, '^live_(daily|subject)_(\d{4})(\d{2})(\d{2})$');
  if m is not null then
    return ((m[2] || '-' || m[3] || '-' || m[4] || ' 21:00:00')::timestamp at time zone 'Asia/Kolkata');
  end if;

  m := regexp_match(p_test_id, '^live_(\d{4}-\d{2}-\d{2})_(full|subj)$');
  if m is not null then
    return ((m[1] || ' 21:00:00')::timestamp at time zone 'Asia/Kolkata');
  end if;

  m := regexp_match(p_test_id, '^live_mega_(\d{4})_w(\d{2})$');
  if m is not null then
    v_sunday := to_date(m[1] || '-' || m[2] || '-7', 'IYYY-IW-ID');
    return (((v_sunday + interval '1 day')::date::text || ' 00:00:00')::timestamp at time zone 'Asia/Kolkata');
  end if;

  return null;
end;
$$;

revoke all on function public.live_window_unlock_at(text) from public;
grant execute on function public.live_window_unlock_at(text) to anon, authenticated;

-- 2. Upgrade get_shift_leaderboard to enforce Post-Window Unlock Lock (zero topper/score leak before 9 PM IST)
create or replace function public.get_shift_leaderboard(p_test_id text, p_user_score numeric default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_unlocks_at timestamptz := public.live_window_unlock_at(p_test_id);
  v_total_locked integer := 0;
  v_result jsonb;
begin
  if v_unlocks_at is not null and now() < v_unlocks_at then
    select count(distinct a.user_id)::int
      into v_total_locked
    from public.test_attempts a
    where a.test_id = p_test_id
      and a.correct_count + a.wrong_count > 0
      and a.total_marks > 0;

    return jsonb_build_object(
      'test_id', p_test_id,
      'locked', true,
      'unlocks_at', v_unlocks_at,
      'total_participants', v_total_locked,
      'avg_score', null,
      'top_score', null,
      'user_rank', null,
      'user_percentile', null,
      'toppers', '[]'::jsonb,
      'my_row', null
    );
  end if;

  with best as (
    select distinct on (a.user_id)
      a.user_id,
      a.score,
      a.total_marks,
      a.accuracy,
      a.time_taken_seconds,
      a.created_at,
      coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
      coalesce(p.leaderboard_opt_in, true) as listed
    from public.test_attempts a
    left join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id
      and a.test_id not like 'personal\_%'
      and a.test_id not like 'adaptive\_%'
      and a.correct_count + a.wrong_count > 0
      and a.score <= a.total_marks
      and a.score >= -a.total_marks
      and a.accuracy between 0 and 100
      and a.total_marks > 0
      and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ), ranked as (
    select *,
      row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank
    from best
    where listed or user_id = v_uid
  ), stats as (
    select count(*)::int as total, round(avg(score), 2) as avg_score, max(score) as top_score
    from ranked
  ), me as (
    select * from ranked where user_id = v_uid limit 1
  ), guest_rank as (
    select case when p_user_score is null or v_uid is not null then null
      else (select count(*)::int + 1 from ranked where score > least(greatest(p_user_score, -1000), 1000)) end as rank
  )
  select jsonb_build_object(
    'test_id', p_test_id,
    'locked', false,
    'unlocks_at', v_unlocks_at,
    'total_participants', (select total from stats),
    'avg_score', (select avg_score from stats),
    'top_score', (select top_score from stats),
    'user_rank', coalesce((select rank from me), (select rank from guest_rank)),
    'user_percentile', case when (select total from stats) > 1
       and coalesce((select rank from me), (select rank from guest_rank)) is not null
      then round(((select total from stats) - coalesce((select rank from me), (select rank from guest_rank)))::numeric
        / ((select total from stats) - 1) * 100, 1) else null end,
    'toppers', coalesce((select jsonb_agg(jsonb_build_object(
        'rank', rank,
        'display_name', display_name,
        'pass_type', public.pass_type_for_user(user_id),
        'contributor_role', public.contributor_role_for_user(user_id),
        'contributor_badge', public.contributor_badge_for_user(user_id),
        'score', score,
        'total_marks', total_marks,
        'accuracy', accuracy,
        'time_taken_seconds', time_taken_seconds,
        'is_me', (v_uid is not null and user_id = v_uid)
      ) order by rank) from (select * from ranked where listed order by rank limit 10) t), '[]'::jsonb),
    'my_row', (select case when exists (select 1 from me) then jsonb_build_object(
        'rank', (select rank from me),
        'display_name', (select display_name from me),
        'pass_type', public.pass_type_for_user(v_uid),
        'contributor_role', public.contributor_role_for_user(v_uid),
        'contributor_badge', public.contributor_badge_for_user(v_uid),
        'score', (select score from me),
        'total_marks', (select total_marks from me),
        'accuracy', (select accuracy from me),
        'time_taken_seconds', (select time_taken_seconds from me),
        'is_me', true) else null end)
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.get_shift_leaderboard(text, numeric) from public;
grant execute on function public.get_shift_leaderboard(text, numeric) to anon, authenticated;

-- 3. Prevent active live tests from leaking early score percentages into public get_leaderboard
create or replace function public.get_leaderboard(
  p_period text default 'weekly',
  p_limit integer default 50,
  p_zone text default null,
  p_category text default null,
  p_gender text default null
)
returns table(
  rank bigint,
  display_name text,
  target_exam text,
  best_score_pct numeric,
  best_accuracy numeric,
  attempts bigint,
  last_attempt_at timestamptz,
  rrb_zone text,
  category text,
  is_me boolean,
  pass_type text,
  contributor_role text,
  contributor_badge text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with bounds as (
    select case lower(trim(coalesce(p_period, 'weekly')))
      when 'daily' then date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      when 'today' then date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      when 'monthly' then now() - interval '30 days'
      when '30d' then now() - interval '30 days'
      when 'yearly' then now() - interval '365 days'
      when '1y' then now() - interval '365 days'
      when '1_year' then now() - interval '365 days'
      when '365d' then now() - interval '365 days'
      when 'all_time' then '1970-01-01T00:00:00Z'::timestamptz
      when 'all' then '1970-01-01T00:00:00Z'::timestamptz
      else now() - interval '7 days'
    end as since
  ), filters as (
    select
      nullif(nullif(nullif(trim(coalesce(p_zone, '')), ''), 'all'), 'prefer_not_to_say') as zone,
      nullif(nullif(nullif(trim(coalesce(p_category, '')), ''), 'all'), 'prefer_not_to_say') as category,
      nullif(nullif(nullif(trim(coalesce(p_gender, '')), ''), 'all'), 'prefer_not_to_say') as gender
  ), per_user as (
    select a.user_id,
      max(case when a.total_marks > 0 then round(a.score / a.total_marks * 100, 2) end) as best_score_pct,
      max(a.accuracy) as best_accuracy,
      count(*) as attempts,
      max(a.created_at) as last_attempt_at
    from public.test_attempts a, bounds b
    where a.created_at >= b.since
      and a.correct_count + a.wrong_count > 0
      and a.score <= a.total_marks
      and a.score >= -a.total_marks
      and a.accuracy between 0 and 100
      and a.total_marks > 0
      and a.test_id not like 'pyq_topic_%'
      and a.test_id not like 'mistake_retest_%'
      and a.test_id not like 'adaptive_%'
      and a.test_id not like 'personal\_%'
      and a.test_id not like 'ak\_reattempt\_%'
      and a.test_id not like 'live_practice_%'
      and (public.live_window_unlock_at(a.test_id) is null or now() >= public.live_window_unlock_at(a.test_id))
      and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
    group by a.user_id
  )
  select
    row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, u.attempts desc) as rank,
    coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
    p.target_exam,
    u.best_score_pct,
    u.best_accuracy,
    u.attempts,
    u.last_attempt_at,
    case when p.rrb_zone = 'prefer_not_to_say' then null else p.rrb_zone end as rrb_zone,
    case when p.category = 'prefer_not_to_say' then null else p.category end as category,
    (auth.uid() is not null and u.user_id = auth.uid()) as is_me,
    public.pass_type_for_user(u.user_id) as pass_type,
    public.contributor_role_for_user(u.user_id) as contributor_role,
    public.contributor_badge_for_user(u.user_id) as contributor_badge
  from per_user u
  join public.profiles p on p.id = u.user_id
  cross join filters f
  where p.leaderboard_opt_in = true
    and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id)
    and (f.zone is null or p.rrb_zone = f.zone)
    and (f.category is null or p.category = f.category)
    and (f.gender is null or p.gender = f.gender)
  order by rank
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

revoke all on function public.get_leaderboard(text, integer, text, text, text) from public;
grant execute on function public.get_leaderboard(text, integer, text, text, text) to anon, authenticated;

-- 4. 9 PM Mystery Surprise Gifts table & atomic RPCs
create table if not exists public.live_surprise_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id text not null,
  reward_type text not null check (reward_type in ('points', 'wallet', 'pass_days')),
  reward_value integer not null check (reward_value > 0),
  reward_label text not null,
  claimed_at timestamptz not null default now(),
  unique (user_id, test_id)
);

alter table public.live_surprise_claims enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'live_surprise_claims' and policyname = 'live_surprise_claims_own_select'
  ) then
    create policy live_surprise_claims_own_select
      on public.live_surprise_claims
      for select
      to authenticated
      using ((select auth.uid()) = user_id);
  end if;
end $$;

revoke all on public.live_surprise_claims from anon, public;
grant select on public.live_surprise_claims to authenticated;

create or replace function public.get_my_live_surprise(p_test_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_unlock timestamptz := public.live_window_unlock_at(p_test_id);
  v_locked boolean := (v_unlock is not null and now() < v_unlock);
  v_claim public.live_surprise_claims%rowtype;
  v_attempted boolean := false;
begin
  if v_unlock is null then
    return jsonb_build_object('eligible_live_test', false);
  end if;

  if v_uid is null then
    return jsonb_build_object(
      'eligible_live_test', true,
      'signed_in', false,
      'locked', v_locked,
      'unlocks_at', v_unlock,
      'claimed', false
    );
  end if;

  select exists(
    select 1 from public.test_attempts a
    where a.user_id = v_uid
      and a.test_id = p_test_id
      and (a.correct_count + a.wrong_count) >= 5
      and coalesce(a.time_taken_seconds, 0) >= 30
  ) into v_attempted;

  select * into v_claim
  from public.live_surprise_claims
  where user_id = v_uid and test_id = p_test_id;

  return jsonb_build_object(
    'eligible_live_test', true,
    'signed_in', true,
    'attempted', v_attempted,
    'locked', v_locked,
    'unlocks_at', v_unlock,
    'claimed', found,
    'reward', case when found then jsonb_build_object(
      'reward_type', v_claim.reward_type,
      'reward_value', v_claim.reward_value,
      'reward_label', v_claim.reward_label,
      'claimed_at', v_claim.claimed_at
    ) else null end
  );
end;
$$;

revoke all on function public.get_my_live_surprise(text) from public;
grant execute on function public.get_my_live_surprise(text) to anon, authenticated;

create or replace function public.claim_live_surprise_reward(p_test_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_unlock timestamptz := public.live_window_unlock_at(p_test_id);
  v_existing public.live_surprise_claims%rowtype;
  v_attempt public.test_attempts%rowtype;
  v_prof public.profiles%rowtype;
  v_has_active_pass boolean := false;
  v_roll integer;
  v_type text;
  v_val integer;
  v_label text;
  v_ref text;
  v_new_wallet numeric(8,2);
  v_new_points integer;
  v_new_expiry timestamptz;
begin
  if v_uid is null then
    raise exception 'Login required to claim your 9 PM surprise gift';
  end if;
  if v_unlock is null then
    raise exception 'Surprise cards unlock only on All-India Live Tests';
  end if;
  if now() < v_unlock then
    raise exception 'This 9 PM surprise gift unlocks after the live window closes';
  end if;

  perform pg_advisory_xact_lock(hashtext('live_surprise:' || v_uid::text || ':' || p_test_id));

  select * into v_existing
  from public.live_surprise_claims
  where user_id = v_uid and test_id = p_test_id;

  if found then
    return jsonb_build_object(
      'ok', true,
      'already_claimed', true,
      'reward_type', v_existing.reward_type,
      'reward_value', v_existing.reward_value,
      'reward_label', v_existing.reward_label,
      'claimed_at', v_existing.claimed_at
    );
  end if;

  select * into v_attempt
  from public.test_attempts
  where user_id = v_uid
    and test_id = p_test_id
  order by created_at desc
  limit 1;

  if not found or (v_attempt.correct_count + v_attempt.wrong_count) < 5 or coalesce(v_attempt.time_taken_seconds, 0) < 30 then
    raise exception 'Complete at least 5 questions in the Live Test (30s+ real attempt) to unlock the surprise gift';
  end if;

  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'Profile not found';
  end if;

  v_has_active_pass := coalesce(v_prof.is_pass_pro, false)
    and (v_prof.pass_pro_expires_at is null or v_prof.pass_pro_expires_at > now());

  v_roll := abs(hashtext(v_uid::text || '|' || p_test_id || '|gift_v1')) % 100;

  if not v_has_active_pass and v_roll < 22 then
    v_type := 'pass_days';
    v_val := case when v_roll < 8 then 7 else 3 end;
    v_label := v_val::text || '-Day Study Pass Trial (Ads Supported)';
    v_new_expiry := greatest(coalesce(v_prof.pass_pro_expires_at, now()), now()) + make_interval(days => v_val);

    -- Note: coupon trial unlocks tests while strictly keeping paid_until null so AdSense stays ON
    update public.profiles
    set is_pass_pro = true,
        pass_pro_expires_at = v_new_expiry,
        pass_pro_plan = 'coupon',
        pass_source = 'coupon',
        paid_until = null,
        updated_at = now()
    where id = v_uid;
  elsif v_roll < 55 then
    v_type := 'wallet';
    v_val := case when v_roll < 36 then 10 else 5 end;
    v_label := '₹' || v_val::text || ' Study Wallet Cash Gift';
    v_ref := 'surprise_wallet_' || p_test_id || '_' || v_uid::text;
    v_new_wallet := coalesce(v_prof.wallet_balance_inr, 0) + v_val;

    update public.profiles
    set wallet_balance_inr = v_new_wallet,
        updated_at = now()
    where id = v_uid;

    insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    values (v_uid, v_val, 'surprise_gift', '9 PM Live Mystery Gift (' || p_test_id || ')', v_ref)
    on conflict (ref_id) do nothing;
  else
    v_type := 'points';
    v_val := case when v_roll < 75 then 30 else 20 end;
    v_label := '+' || v_val::text || ' Contribution Points';
    v_ref := 'surprise_pts_' || p_test_id || '_' || v_uid::text;

    insert into public.points_ledger (user_id, delta, reason, ref_id)
    values (v_uid, v_val, 'surprise_gift', v_ref);
  end if;

  insert into public.live_surprise_claims (user_id, test_id, reward_type, reward_value, reward_label)
  values (v_uid, p_test_id, v_type, v_val, v_label);

  select coalesce(sum(delta), 0)::integer into v_new_points
  from public.points_ledger where user_id = v_uid;

  select coalesce(wallet_balance_inr, 0) into v_new_wallet
  from public.profiles where id = v_uid;

  insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
  values (
    v_uid,
    'admin_personal',
    '🎁 9 PM Mystery Gift Unlocked: ' || v_label,
    'Your All-India Live Test surprise card rewarded you with ' || v_label || '. Keep attempting daily live tests!',
    '/live-tests',
    'surprise_notif_' || p_test_id || '_' || v_uid::text
  )
  on conflict (dedupe_key) do nothing;

  return jsonb_build_object(
    'ok', true,
    'already_claimed', false,
    'reward_type', v_type,
    'reward_value', v_val,
    'reward_label', v_label,
    'wallet_balance_inr', coalesce(v_new_wallet, 0),
    'points_balance', coalesce(v_new_points, 0),
    'pass_pro_expires_at', v_new_expiry
  );
end;
$$;

revoke all on function public.claim_live_surprise_reward(text) from public, anon;
grant execute on function public.claim_live_surprise_reward(text) to authenticated;

-- 5. Expand Verified Streak Gift Boxes (3 / 7 / 14 / 30 days)
create or replace function public.get_my_streak()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_stats jsonb;
  v_current integer;
  v_cycle text;
  v_milestones jsonb;
  v_balance integer;
begin
  if v_uid is null then
    raise exception 'Login required';
  end if;
  v_stats := public._streak_stats(v_uid);
  v_current := (v_stats->>'current_streak')::integer;
  v_cycle := v_stats->>'cycle_start';

  select jsonb_agg(jsonb_build_object(
    'days', m.days,
    'points', m.points,
    'walletInr', m.wallet_inr,
    'giftLabel', m.gift_label,
    'reached', v_current >= m.days,
    'claimed', v_cycle is not null and (
      exists (
        select 1 from public.points_ledger
        where user_id = v_uid and reason = 'streak_reward'
          and ref_id in ('streak' || m.days || '_' || v_cycle, 'streak_' || v_uid::text || '_' || m.days || '_' || v_cycle)
      )
      or exists (
        select 1 from public.wallet_transactions
        where user_id = v_uid
          and ref_id = 'streak_wallet_' || v_uid::text || '_' || m.days || '_' || v_cycle
      )
    )
  ) order by m.days)
  into v_milestones
  from (values
    (3, 10, 0, '+10 Points Spark Box'),
    (7, 25, 0, '+25 Pts & 3d Trial Pass'),
    (14, 25, 10, '₹10 Wallet + 25 Pts'),
    (30, 100, 20, '₹20 Wallet + 100 Pts')
  ) as m(days, points, wallet_inr, gift_label);

  select coalesce(sum(delta), 0)::integer into v_balance
  from public.points_ledger where user_id = v_uid;

  return v_stats || jsonb_build_object(
    'milestones', v_milestones,
    'points_balance', v_balance,
    'next_milestone_days', case when v_current < 3 then 3
                                when v_current < 7 then 7
                                when v_current < 14 then 14
                                when v_current < 30 then 30
                                else null end
  );
end;
$$;

revoke all on function public.get_my_streak() from public, anon;
grant execute on function public.get_my_streak() to authenticated;

create or replace function public.claim_streak_reward(p_milestone integer)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_points integer;
  v_wallet integer := 0;
  v_stats jsonb;
  v_current integer;
  v_cycle text;
  v_ref text;
  v_legacy_ref text;
  v_wref text;
  v_prof public.profiles%rowtype;
  v_balance integer;
  v_wallet_bal numeric(8,2);
  v_already boolean := false;
begin
  if v_uid is null then
    raise exception 'Login required';
  end if;

  select pts, wal into v_points, v_wallet
  from (values (3, 10, 0), (7, 25, 0), (14, 25, 10), (30, 100, 20)) as t(d, pts, wal)
  where d = p_milestone;

  if v_points is null then
    raise exception 'Invalid milestone';
  end if;

  perform pg_advisory_xact_lock(hashtext('streak_reward:' || v_uid::text));

  v_stats := public._streak_stats(v_uid);
  v_current := (v_stats->>'current_streak')::integer;
  v_cycle := v_stats->>'cycle_start';
  if v_current < p_milestone or v_cycle is null then
    raise exception 'Streak milestone not reached: % of % days', v_current, p_milestone;
  end if;

  v_legacy_ref := 'streak' || p_milestone || '_' || v_cycle;
  v_ref := 'streak_' || v_uid::text || '_' || p_milestone || '_' || v_cycle;
  v_wref := 'streak_wallet_' || v_uid::text || '_' || p_milestone || '_' || v_cycle;

  select exists(
    select 1 from public.points_ledger
    where user_id = v_uid and reason = 'streak_reward'
      and ref_id in (v_legacy_ref, v_ref)
  ) or exists(
    select 1 from public.wallet_transactions
    where user_id = v_uid and ref_id = v_wref
  ) into v_already;

  if v_already then
    raise exception 'Reward already claimed for this streak';
  end if;

  insert into public.points_ledger (user_id, delta, reason, ref_id)
  values (v_uid, v_points, 'streak_reward', v_ref);

  select * into v_prof from public.profiles where id = v_uid for update;

  if v_wallet > 0 and found then
    v_wallet_bal := coalesce(v_prof.wallet_balance_inr, 0) + v_wallet;
    update public.profiles
    set wallet_balance_inr = v_wallet_bal, updated_at = now()
    where id = v_uid;

    insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    values (v_uid, v_wallet, 'streak_gift', p_milestone::text || '-Day Streak Gift Box', v_wref)
    on conflict (ref_id) do nothing;
  end if;

  -- On 7-day milestone, grant 3-day Coupon Trial ONLY if user has no active Pass Pro (keeps ads ON)
  if p_milestone = 7 and found and not (coalesce(v_prof.is_pass_pro, false) and (v_prof.pass_pro_expires_at is null or v_prof.pass_pro_expires_at > now())) then
    update public.profiles
    set is_pass_pro = true,
        pass_pro_expires_at = greatest(coalesce(v_prof.pass_pro_expires_at, now()), now()) + interval '3 days',
        pass_pro_plan = 'coupon',
        pass_source = 'coupon',
        paid_until = null,
        updated_at = now()
    where id = v_uid;
  end if;

  select coalesce(sum(delta), 0)::integer into v_balance
  from public.points_ledger where user_id = v_uid;

  select coalesce(wallet_balance_inr, 0) into v_wallet_bal
  from public.profiles where id = v_uid;

  return jsonb_build_object(
    'success', true,
    'milestone_days', p_milestone,
    'points_awarded', v_points,
    'wallet_awarded', v_wallet,
    'points_balance', v_balance,
    'wallet_balance_inr', coalesce(v_wallet_bal, 0),
    'current_streak', v_current
  );
end;
$$;

revoke all on function public.claim_streak_reward(integer) from public, anon;
grant execute on function public.claim_streak_reward(integer) to authenticated;

-- 6. Verified Live Test & Leaderboard Winner Certificate Eligibility RPCs
create or replace function public.get_live_certificate_eligibility(p_test_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_unlock timestamptz := public.live_window_unlock_at(p_test_id);
  v_row record;
  v_tier text;
  v_tier_label text;
  v_cert_code text;
begin
  if v_unlock is not null and now() < v_unlock then
    return jsonb_build_object('locked', true, 'unlocks_at', v_unlock, 'eligible', false);
  end if;

  if v_uid is null then
    return jsonb_build_object('locked', false, 'signed_in', false, 'eligible', false);
  end if;

  with best as (
    select distinct on (a.user_id)
      a.user_id,
      a.score,
      a.total_marks,
      a.accuracy,
      a.correct_count,
      a.wrong_count,
      a.time_taken_seconds,
      a.created_at,
      coalesce(nullif(trim(p.full_name), ''), 'Railway Aspirant') as full_name,
      p.target_exam,
      case when p.rrb_zone = 'prefer_not_to_say' then null else p.rrb_zone end as rrb_zone
    from public.test_attempts a
    join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id
      and a.correct_count + a.wrong_count > 0
      and a.score <= a.total_marks
      and a.score >= -a.total_marks
      and a.accuracy between 0 and 100
      and a.total_marks > 0
      and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ), ranked as (
    select *,
      row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank,
      count(*) over () as total_participants
    from best
  )
  select *,
    case when total_participants > 1
      then round((total_participants - rank)::numeric / (total_participants - 1) * 100, 1)
      else 100.0 end as percentile
  into v_row
  from ranked
  where user_id = v_uid
  limit 1;

  if not found then
    return jsonb_build_object('locked', false, 'signed_in', true, 'eligible', false, 'reason', 'no_attempt');
  end if;

  -- Fair-play minimum time check (prevent auto-click bots claiming winner certificates)
  if (v_row.correct_count + v_row.wrong_count) >= 15 and coalesce(v_row.time_taken_seconds, 0) < 60 then
    return jsonb_build_object('locked', false, 'signed_in', true, 'eligible', false, 'reason', 'fair_play_review');
  end if;

  if v_row.rank = 1 then
    v_tier := 'GOLD_CHAMPION';
    v_tier_label := 'All-India Rank #1 Champion';
  elsif v_row.rank = 2 then
    v_tier := 'SILVER_MEDALIST';
    v_tier_label := 'All-India Rank #2 Medalist';
  elsif v_row.rank = 3 then
    v_tier := 'BRONZE_MEDALIST';
    v_tier_label := 'All-India Rank #3 Medalist';
  elsif v_row.rank <= 10 then
    v_tier := 'TOP_10_MERIT';
    v_tier_label := 'All-India Top 10 Winner';
  elsif v_row.total_participants >= 10 and v_row.percentile >= 90 then
    v_tier := 'TOP_10_PCT_DISTINCTION';
    v_tier_label := 'Top 10% Distinction Merit';
  else
    return jsonb_build_object(
      'locked', false,
      'signed_in', true,
      'eligible', false,
      'rank', v_row.rank,
      'total_participants', v_row.total_participants,
      'percentile', v_row.percentile
    );
  end if;

  v_cert_code := 'RP-' || upper(substr(md5(v_uid::text || ':' || p_test_id || ':' || v_row.rank::text), 1, 8));

  return jsonb_build_object(
    'locked', false,
    'signed_in', true,
    'eligible', true,
    'cert_code', v_cert_code,
    'tier', v_tier,
    'tier_label', v_tier_label,
    'student_name', v_row.full_name,
    'target_exam', v_row.target_exam,
    'rrb_zone', v_row.rrb_zone,
    'rank', v_row.rank,
    'total_participants', v_row.total_participants,
    'score', v_row.score,
    'total_marks', v_row.total_marks,
    'accuracy', v_row.accuracy,
    'percentile', v_row.percentile,
    'awarded_at', coalesce(v_unlock, v_row.created_at)
  );
end;
$$;

revoke all on function public.get_live_certificate_eligibility(text) from public;
grant execute on function public.get_live_certificate_eligibility(text) to anon, authenticated;
