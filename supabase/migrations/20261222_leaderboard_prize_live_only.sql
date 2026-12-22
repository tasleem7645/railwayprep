-- Daily leaderboard prize: full Live Mock only + auto-credit + pass duration entitlements
-- Final user rule (22 Dec 2026 22:33 IST): prize sirf full Live Mock (live_daily) par;
-- Subject Live prize pool se bahar; minimum participants rule nahi;
-- daily ranking aur prize dono pehla live attempt ginein, best score nahi.

create table if not exists public.leaderboard_prize_credits (
  id uuid primary key default gen_random_uuid(),
  prize_date date not null,
  period text not null default 'daily_live',
  user_id uuid not null references public.profiles(id),
  rank integer not null,
  wallet_amount_inr numeric not null default 0,
  pass_days integer not null default 0,
  source text not null default 'auto',
  created_at timestamptz not null default now(),
  unique (prize_date, period, user_id)
);
alter table public.leaderboard_prize_credits enable row level security;

create table if not exists public.pass_duration_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  duration_months integer not null check (duration_months > 0),
  reason text not null,
  status text not null default 'pending' check (status in ('pending','consumed','revoked')),
  consumed_payment_id uuid,
  created_at timestamptz not null default now(),
  consumed_at timestamptz,
  unique (user_id, reason)
);
alter table public.pass_duration_entitlements enable row level security;

-- 1) Daily leaderboard = sirf full Live Mock (live_daily) ka pehla attempt.
--    Baaki periods (weekly/monthly/yearly/all-time) pehle jaise.
create or replace function public.get_leaderboard(p_period text default 'weekly', p_limit integer default 50, p_zone text default null, p_category text default null, p_gender text default null, p_board text default null)
returns table(rank bigint, display_name text, target_exam text, best_score_pct numeric, best_accuracy numeric, attempts bigint, last_attempt_at timestamptz, rrb_zone text, category text, is_me boolean, pass_type text, contributor_role text, contributor_badge text)
language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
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
    end as since,
    lower(trim(coalesce(p_period, 'weekly'))) in ('daily','today') as is_daily
  ), filters as (
    select
      nullif(nullif(nullif(trim(coalesce(p_zone, '')), ''), 'all'), 'prefer_not_to_say') as zone,
      nullif(nullif(nullif(trim(coalesce(p_category, '')), ''), 'all'), 'prefer_not_to_say') as category,
      nullif(nullif(nullif(trim(coalesce(p_gender, '')), ''), 'all'), 'prefer_not_to_say') as gender,
      nullif(lower(trim(coalesce(p_board, ''))), '') as board
  ), attempts as (
    select a.user_id,
      round(a.score / a.total_marks * 100, 2) as score_pct,
      a.accuracy,
      a.created_at,
      a.time_taken_seconds
    from public.test_attempts a, bounds b, filters f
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
      and (not b.is_daily or a.test_id = 'live_daily_' || to_char(now() at time zone 'Asia/Kolkata', 'YYYYMMDD'))
      and (public.live_window_unlock_at(a.test_id) is null or now() >= public.live_window_unlock_at(a.test_id))
      and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
      and (
        f.board is null
        or (f.board = 'ssc' and a.test_id like 'ssc-%')
        or (f.board = 'ssc-gd' and a.test_id like 'ssc-gd-%')
        or (f.board = 'ssc-mts' and a.test_id like 'ssc-mts-%')
        or (f.board = 'ssc-cgl' and a.test_id like 'ssc-cgl-%')
        or (f.board = 'ssc-chsl' and a.test_id like 'ssc-chsl-%')
        or (f.board = 'ssc-dp-constable' and a.test_id like 'ssc-dp-constable-%')
        or (f.board = 'ssc-selection-post' and a.test_id like 'ssc-selection-post-%')
        or (f.board = 'ssc-stenographer' and a.test_id like 'ssc-stenographer-%')
        or (f.board = 'ssc-je' and a.test_id like 'ssc-je-%')
        or (f.board = 'ssc-si-dp-capf' and a.test_id like 'ssc-si-dp-capf-%')
        or (f.board = 'ssc-jht' and a.test_id like 'ssc-jht-%')
        or (f.board = 'ssc-dp-head-constable' and a.test_id like 'ssc-dp-hc-%')
        or (f.board = 'ssc-dp-driver' and a.test_id like 'ssc-dp-driver-%')
        or (f.board in ('railway', 'rrb') and a.test_id not like 'ssc-%')
        or f.board not in ('ssc', 'ssc-gd', 'ssc-mts', 'ssc-cgl', 'ssc-chsl', 'ssc-dp-constable', 'ssc-selection-post', 'ssc-stenographer', 'ssc-je', 'ssc-si-dp-capf', 'ssc-jht', 'ssc-dp-head-constable', 'ssc-dp-driver', 'railway', 'rrb')
      )
  ), daily_first as (
    -- Daily prize ranking: pehla full Live Mock attempt hi, best score nahi.
    select distinct on (a.user_id) a.user_id, a.score_pct, a.accuracy,
           a.created_at, a.time_taken_seconds
    from attempts a, bounds b
    where b.is_daily
    order by a.user_id, a.created_at asc
  ), per_user as (
    select user_id, score_pct as best_score_pct, accuracy as best_accuracy,
           1::bigint as attempts, created_at as last_attempt_at,
           time_taken_seconds, created_at as first_attempt_at
    from daily_first
    union all
    select a.user_id, max(a.score_pct), max(a.accuracy), count(*)::bigint,
           max(a.created_at), null::integer, null::timestamptz
    from attempts a, bounds b
    where not b.is_daily
    group by a.user_id
  )
  select
    row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, case when b.is_daily then coalesce(u.time_taken_seconds, 2147483647) end asc nulls last, case when b.is_daily then u.first_attempt_at end asc nulls last, u.attempts desc) as rank,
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
  cross join bounds b
  where p.leaderboard_opt_in = true
    and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id)
    and (f.zone is null or p.rrb_zone = f.zone)
    and (f.category is null or p.category = f.category)
    and (f.gender is null or p.gender = f.gender)
  order by rank
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$function$;

-- 2) Auto-credit: roz 9:05 PM IST, sirf full Live Mock, koi minimum participants nahi.
create or replace function public.award_daily_live_prize(p_date date default (now() at time zone 'Asia/Kolkata')::date)
returns jsonb
language plpgsql security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  v_suffix text := to_char(p_date, 'YYYYMMDD');
  v_participants integer;
  v_credited integer := 0;
  r record;
  v_ref text;
  v_inserted uuid;
begin
  with first_attempts as (
    select distinct on (a.user_id) a.user_id, a.score, a.total_marks, a.accuracy,
           a.time_taken_seconds, a.created_at
    from public.test_attempts a
    where a.test_id = 'live_daily_' || v_suffix
      and a.correct_count + a.wrong_count > 0
      and a.total_marks > 0 and a.score <= a.total_marks and a.score >= -a.total_marks
      and a.accuracy between 0 and 100
      and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
      and exists (select 1 from public.profiles pr where pr.id = a.user_id and pr.leaderboard_opt_in = true)
      and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
    order by a.user_id, a.created_at asc
  )
  select count(*) into v_participants from first_attempts;


  for r in
    with first_attempts as (
      select distinct on (a.user_id) a.user_id, a.score, a.total_marks, a.accuracy,
             a.time_taken_seconds, a.created_at
      from public.test_attempts a
      where a.test_id = 'live_daily_' || v_suffix
        and a.correct_count + a.wrong_count > 0
        and a.total_marks > 0 and a.score <= a.total_marks and a.score >= -a.total_marks
        and a.accuracy between 0 and 100
        and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
      order by a.user_id, a.created_at asc
    ), ranked as (
      select user_id,
        row_number() over (order by round(score / total_marks * 100, 2) desc,
          accuracy desc, coalesce(time_taken_seconds, 2147483647) asc, created_at asc) as rank
      from first_attempts
    )
    select user_id, rank,
      case rank when 1 then 100 when 2 then 50 else 0 end as wallet_amt,
      case when rank = 2 then 30 when rank between 3 and 10 then 7 else 0 end as pass_days
    from ranked where rank <= 10
  loop
    insert into public.leaderboard_prize_credits
      (prize_date, period, user_id, rank, wallet_amount_inr, pass_days, source)
    values (p_date, 'daily_live', r.user_id, r.rank, r.wallet_amt, r.pass_days, 'auto')
    on conflict (prize_date, period, user_id) do nothing
    returning id into v_inserted;

    if v_inserted is null then
      continue; -- double-credit guard
    end if;
    v_credited := v_credited + 1;
    v_ref := 'live_prize_' || v_suffix || '_rank' || r.rank || '_' || r.user_id::text;

    if r.wallet_amt > 0 then
      update public.profiles
        set wallet_balance_inr = coalesce(wallet_balance_inr, 0) + r.wallet_amt,
            updated_at = now()
        where id = r.user_id;
      insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
      values (r.user_id, r.wallet_amt, 'leaderboard_prize',
        'Daily Live Test Leaderboard Prize (daily) • Rank #' || r.rank, v_ref);
    end if;

    if r.pass_days > 0 then
      update public.profiles
        set is_pass_pro = true,
            pass_pro_expires_at = greatest(coalesce(pass_pro_expires_at, now()), now())
              + make_interval(days => r.pass_days),
            updated_at = now()
        where id = r.user_id;
    end if;

    insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
    values (r.user_id, 'leaderboard_prize',
      'Congratulations! You ranked #' || r.rank || ' in today''s Daily Live Test.',
      case when r.wallet_amt > 0
        then '₹' || r.wallet_amt::int || ' has been added to your RailwayPrep Wallet.'
        else 'Your prize Pass Pro has been activated.' end,
      '/leaderboard', v_ref)
    on conflict do nothing;

    insert into public.admin_activity_log (action, detail)
    values ('leaderboard_prize_auto_credit', jsonb_build_object(
      'user_id', r.user_id, 'prize_date', p_date, 'rank', r.rank,
      'wallet_amount_inr', r.wallet_amt, 'pass_days', r.pass_days,
      'participants', v_participants));
  end loop;

  return jsonb_build_object('ok', true, 'prize_date', p_date,
    'participants', v_participants, 'credited', v_credited);
end $function$;

revoke execute on function public.award_daily_live_prize(date) from public, anon, authenticated;

-- 9:05 PM IST = 15:35 UTC
select cron.schedule('railwayprep_daily_live_prize', '35 15 * * *',
  $cron$select public.award_daily_live_prize()$cron$)
where not exists (select 1 from cron.job where jobname = 'railwayprep_daily_live_prize');

-- 3) Pass duration entitlement: ₹49 payment approve hote hi duration lage.
--    Do raaste (payment pehle approve / profile pehle update) dono cover.
create or replace function public.apply_pass_duration_entitlement_on_payment()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  v_ent public.pass_duration_entitlements%rowtype;
  v_paid_at timestamptz := coalesce(new.paid_at, new.verified_at, now());
  v_target timestamptz;
begin
  if new.status <> 'approved' or coalesce(new.amount, 0) < 49 then
    return new;
  end if;
  select * into v_ent from public.pass_duration_entitlements
    where user_id = new.user_id and status = 'pending'
      and created_at <= v_paid_at + interval '1 day'
    order by created_at limit 1 for update;
  if not found then return new; end if;

  -- Profile abhi activate nahi hua toh profiles trigger sambhalega.
  if not exists (select 1 from public.profiles where id = new.user_id and is_pass_pro) then
    return new;
  end if;

  v_target := v_paid_at + make_interval(months => v_ent.duration_months);
  update public.profiles
    set is_pass_pro = true,
        pass_pro_expires_at = greatest(coalesce(pass_pro_expires_at, v_target), v_target),
        paid_until = greatest(coalesce(paid_until, v_target), v_target),
        updated_at = now()
    where id = new.user_id;
  update public.pass_duration_entitlements
    set status = 'consumed', consumed_payment_id = new.id, consumed_at = now()
    where id = v_ent.id;
  insert into public.admin_activity_log (action, detail)
  values ('pass_duration_entitlement_applied', jsonb_build_object(
    'user_id', new.user_id, 'payment_id', new.id,
    'duration_months', v_ent.duration_months, 'expires_at', v_target));
  return new;
end $function$;

drop trigger if exists trg_apply_pass_duration_entitlement on public.pass_pro_payments;
create trigger trg_apply_pass_duration_entitlement
  after insert or update of status on public.pass_pro_payments
  for each row execute function public.apply_pass_duration_entitlement_on_payment();

create or replace function public.apply_pass_duration_entitlement_on_profile()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  v_ent public.pass_duration_entitlements%rowtype;
  v_pay public.pass_pro_payments%rowtype;
  v_target timestamptz;
begin
  if not new.is_pass_pro or new.pass_pro_expires_at is null then
    return new;
  end if;
  if old.is_pass_pro and old.pass_pro_expires_at is not null
     and new.pass_pro_expires_at <= old.pass_pro_expires_at then
    return new;
  end if;
  select * into v_ent from public.pass_duration_entitlements
    where user_id = new.id and status = 'pending'
    order by created_at limit 1 for update;
  if not found then return new; end if;
  select * into v_pay from public.pass_pro_payments
    where user_id = new.id and status = 'approved' and coalesce(amount, 0) >= 49
      and coalesce(paid_at, verified_at, created_at) >= v_ent.created_at - interval '1 day'
    order by coalesce(paid_at, verified_at, created_at) desc limit 1;
  if not found then return new; end if;

  v_target := coalesce(v_pay.paid_at, v_pay.verified_at, now())
    + make_interval(months => v_ent.duration_months);
  if new.pass_pro_expires_at < v_target then
    new.pass_pro_expires_at := v_target;
  end if;
  if new.paid_until is null or new.paid_until < v_target then
    new.paid_until := v_target;
  end if;
  update public.pass_duration_entitlements
    set status = 'consumed', consumed_payment_id = v_pay.id, consumed_at = now()
    where id = v_ent.id;
  insert into public.admin_activity_log (action, detail)
  values ('pass_duration_entitlement_applied', jsonb_build_object(
    'user_id', new.id, 'payment_id', v_pay.id,
    'duration_months', v_ent.duration_months, 'expires_at', v_target));
  return new;
end $function$;

drop trigger if exists zz_apply_pass_duration_entitlement on public.profiles;
create trigger zz_apply_pass_duration_entitlement
  before update on public.profiles
  for each row execute function public.apply_pass_duration_entitlement_on_profile();
