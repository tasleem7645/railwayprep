-- Flexible Multi-Period Leaderboard (Daily / Weekly / Monthly / 1-Year / All-Time)
-- + Admin-Configurable Prize & Wallet Reward System (site_settings + Admin RPCs)

-- 1. Extend public.get_leaderboard to support daily, weekly, monthly, yearly (1 Year), and all_time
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

-- 2. Admin-only Standings Inspector with user_id, email & wallet balance for direct prize payouts
create or replace function public.admin_leaderboard_standings(
  p_period text default 'daily',
  p_limit integer default 30,
  p_zone text default null,
  p_category text default null
)
returns table(
  rank bigint,
  user_id uuid,
  full_name text,
  email text,
  target_exam text,
  best_score_pct numeric,
  best_accuracy numeric,
  attempts bigint,
  last_attempt_at timestamptz,
  rrb_zone text,
  category text,
  wallet_balance_inr numeric,
  pass_type text,
  is_excluded boolean
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin_jwt() then
    raise exception 'admin only';
  end if;

  return query
  with bounds as (
    select case lower(trim(coalesce(p_period, 'daily')))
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
      nullif(nullif(nullif(trim(coalesce(p_category, '')), ''), 'all'), 'prefer_not_to_say') as category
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
    group by a.user_id
  )
  select
    row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, u.attempts desc) as rank,
    u.user_id,
    coalesce(nullif(trim(p.full_name), ''), 'Student') as full_name,
    p.email,
    p.target_exam,
    u.best_score_pct,
    u.best_accuracy,
    u.attempts,
    u.last_attempt_at,
    p.rrb_zone,
    p.category,
    coalesce(p.wallet_balance_inr, 0) as wallet_balance_inr,
    public.pass_type_for_user(u.user_id) as pass_type,
    exists(select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id) as is_excluded
  from per_user u
  join public.profiles p on p.id = u.user_id
  cross join filters f
  where (f.zone is null or p.rrb_zone = f.zone)
    and (f.category is null or p.category = f.category)
  order by rank
  limit least(greatest(coalesce(p_limit, 30), 1), 100);
end $$;

revoke all on function public.admin_leaderboard_standings(text, integer, text, text) from public, anon;
grant execute on function public.admin_leaderboard_standings(text, integer, text, text) to authenticated;

-- 3. Admin Wallet Prize Credit / Deduction RPC (atomic ledger + profile balance + bell notification)
create or replace function public.admin_credit_wallet_prize(
  p_user_id uuid,
  p_amount_inr numeric,
  p_reason text default 'Leaderboard Topper Reward',
  p_period text default 'daily',
  p_rank integer default null,
  p_notify boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_prof public.profiles%rowtype;
  v_amt numeric(8,2) := round(coalesce(p_amount_inr, 0)::numeric, 2);
  v_new_bal numeric(8,2);
  v_desc text;
  v_ref text;
begin
  if not public.is_admin_jwt() then
    raise exception 'admin only';
  end if;
  if p_user_id is null then
    raise exception 'user_id required';
  end if;
  if v_amt = 0 or v_amt < -5000 or v_amt > 10000 then
    raise exception 'amount must be between -5000 and 10000 (non-zero)';
  end if;

  select * into v_prof from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'student profile not found';
  end if;

  v_new_bal := greatest(0, coalesce(v_prof.wallet_balance_inr, 0) + v_amt);

  update public.profiles
  set wallet_balance_inr = v_new_bal,
      updated_at = now()
  where id = p_user_id;

  v_desc := coalesce(nullif(trim(p_reason), ''), 'Leaderboard Topper Reward')
    || case when coalesce(trim(p_period), '') <> '' then ' (' || trim(p_period) || ')' else '' end
    || case when p_rank is not null then ' • Rank #' || p_rank::text else '' end;
  v_ref := 'admin_prize_' || gen_random_uuid()::text;

  insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  values (
    p_user_id,
    v_amt,
    case when v_amt >= 0 then 'leaderboard_prize' else 'admin_adjustment' end,
    left(v_desc, 180),
    v_ref
  );

  if p_notify and v_amt > 0 then
    insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
    values (
      p_user_id,
      'admin_personal',
      '🏆 ₹' || trim(to_char(v_amt, 'FM999990.##')) || ' Leaderboard Wallet Prize Credited!',
      'Congratulations! You earned ₹' || trim(to_char(v_amt, 'FM999990.##')) || ' in your RailwayPrep Wallet (' || left(v_desc, 110) || '). Use it toward Pass Pro renewals or mock unlocks.',
      '/leaderboard',
      v_ref
    );
  end if;

  perform public.log_admin(
    'credit_wallet_prize',
    jsonb_build_object(
      'user_id', p_user_id,
      'email', v_prof.email,
      'amount_inr', v_amt,
      'new_balance_inr', v_new_bal,
      'period', p_period,
      'rank', p_rank,
      'reason', p_reason
    )
  );

  return jsonb_build_object(
    'ok', true,
    'user_id', p_user_id,
    'amount_inr', v_amt,
    'wallet_balance_inr', v_new_bal,
    'ref_id', v_ref
  );
end $$;

revoke all on function public.admin_credit_wallet_prize(uuid, numeric, text, text, integer, boolean) from public, anon;
grant execute on function public.admin_credit_wallet_prize(uuid, numeric, text, text, integer, boolean) to authenticated;

-- 4. Seed default flexible Leaderboard Rewards Config in public.site_settings (idempotent)
insert into public.site_settings (key, value)
values (
  'leaderboard_rewards_config',
  '{
    "active": true,
    "activePeriod": "daily",
    "badgeLabel": "TOPPER REWARDS LIVE",
    "headline": "Top Ranks Win ₹100 / ₹50 Wallet Cash & Pass Pro",
    "subheadline": "Switch cycles across Daily Live Tests, Weekly Sprints, Monthly & 1-Year All-India Championships.",
    "highlightOnHome": true,
    "homeBadgeText": "Win ₹100 / ₹50 Wallet",
    "tiers": [
      { "rankLabel": "Rank #1", "walletInr": 100, "bonusLabel": "₹100 Wallet + Gold Crown", "passDays": 0 },
      { "rankLabel": "Rank #2", "walletInr": 50, "bonusLabel": "₹50 Wallet + Pass Pro", "passDays": 30 },
      { "rankLabel": "Rank #3–#10", "walletInr": 0, "bonusLabel": "Free Pass Pro & Points", "passDays": 7 }
    ]
  }'::jsonb
)
on conflict (key) do nothing;
