-- SSC CHSL leaderboard board (preview branch; deploy only with live approval).
-- Adds p_board='ssc-chsl' (test_id like 'ssc-chsl-%') to get_leaderboard,
-- keeping GD/MTS/CGL boards. Until deployed, the SSC CHSL tab falls back
-- to the unknown-board branch and the frontend filters best-effort.
-- Also drops the 6-argument overload first (live DB already has this drop;
-- this syncs the repo migration with live).
-- Leaderboard board separation: Railway vs SSC (GD / MTS).
--
-- STATUS: file only — NOT deployed by the frontend change that references it.
-- Deploy this migration (Supabase SQL / migration push) before or together
-- with the preview/ssc-railway-separation frontend. Until it is deployed,
-- LeaderboardView falls back to the old 5-argument call and filters
-- best-effort on profiles.target_exam, which can under-count SSC ranks
-- (a student whose target_exam is not set to an SSC exam will not appear
-- on the SSC board, and Railway ranks may still include SSC attempts by
-- students whose target_exam says Railway).
--
-- Why server-side: get_leaderboard aggregates test_attempts per user and
-- returns no test/exam field, so the frontend cannot tell which board a
-- score came from. The board is derived from test_attempts.test_id:
--   SSC GD  -> 'ssc-gd-%'
--   SSC MTS -> 'ssc-mts-%'
--   SSC     -> 'ssc-%'
--   Railway -> everything else (test_id not like 'ssc-%')
-- p_board null / unknown keeps the previous mixed behaviour for old callers.
--
-- The old 5-argument function is dropped and replaced by a 6-argument one
-- with p_board defaulting to null, so existing callers that pass the five
-- named arguments (LeaderboardCard, UserPanelExtras) keep working, and
-- there is no ambiguous overload for PostgREST to resolve.
-- Body is otherwise identical to 20261215_live_anticheat_rewards_certificates.sql.

drop function if exists public.get_leaderboard(text, integer, text, text, text);
drop function if exists public.get_leaderboard(text, integer, text, text, text, text);

create function public.get_leaderboard(
  p_period text default 'weekly',
  p_limit integer default 50,
  p_zone text default null,
  p_category text default null,
  p_gender text default null,
  p_board text default null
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
      nullif(nullif(nullif(trim(coalesce(p_gender, '')), ''), 'all'), 'prefer_not_to_say') as gender,
      nullif(lower(trim(coalesce(p_board, ''))), '') as board
  ), per_user as (
    select a.user_id,
      max(case when a.total_marks > 0 then round(a.score / a.total_marks * 100, 2) end) as best_score_pct,
      max(a.accuracy) as best_accuracy,
      count(*) as attempts,
      max(a.created_at) as last_attempt_at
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
      and (public.live_window_unlock_at(a.test_id) is null or now() >= public.live_window_unlock_at(a.test_id))
      and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
      and (
        f.board is null
        or (f.board = 'ssc' and a.test_id like 'ssc-%')
        or (f.board = 'ssc-gd' and a.test_id like 'ssc-gd-%')
        or (f.board = 'ssc-mts' and a.test_id like 'ssc-mts-%')
        or (f.board = 'ssc-cgl' and a.test_id like 'ssc-cgl-%')
        or (f.board = 'ssc-chsl' and a.test_id like 'ssc-chsl-%')
        or (f.board in ('railway', 'rrb') and a.test_id not like 'ssc-%')
        or f.board not in ('ssc', 'ssc-gd', 'ssc-mts', 'ssc-cgl', 'ssc-chsl', 'railway', 'rrb')
      )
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

revoke all on function public.get_leaderboard(text, integer, text, text, text, text) from public;
grant execute on function public.get_leaderboard(text, integer, text, text, text, text) to anon, authenticated;
