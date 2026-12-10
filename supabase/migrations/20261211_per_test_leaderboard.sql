-- Per-test leaderboard improvements:
--  * honours profiles.leaderboard_opt_in (automatic inclusion, opt-out hides name)
--  * consistent rank (score desc, time asc) for header rank and topper list
--  * honest percentile (null when fewer than 2 participants)
--  * my_row pinned row when caller is outside top 10
--  * get_test_leaderboard / get_my_test_rank / get_test_attempt_counts RPCs
--  * global leaderboard excludes ephemeral quiz attempts

create or replace function public.get_shift_leaderboard(
  p_test_id text,
  p_user_score numeric default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  with best as (
    select distinct on (a.user_id)
      a.user_id, a.score, a.total_marks, a.accuracy,
      a.time_taken_seconds, a.created_at,
      coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
      coalesce(p.leaderboard_opt_in, true) as listed
    from public.test_attempts a
    left join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id
      and a.correct_count + a.wrong_count > 0
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ),
  ranked as (
    select *,
      row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank
    from best
    where listed or user_id = v_uid
  ),
  stats as (
    select count(*)::int as total,
           round(avg(score), 2) as avg_score,
           max(score) as top_score
    from ranked
  ),
  me as (
    select * from ranked where user_id = v_uid limit 1
  ),
  guest_rank as (
    select case
      when p_user_score is null or v_uid is not null then null
      else (select count(*)::int + 1 from ranked where score > p_user_score)
    end as rank
  )
  select jsonb_build_object(
    'test_id', p_test_id,
    'total_participants', (select total from stats),
    'avg_score', (select avg_score from stats),
    'top_score', (select top_score from stats),
    'user_rank', coalesce((select rank from me), (select rank from guest_rank)),
    'user_percentile', case
      when (select total from stats) > 1
       and coalesce((select rank from me), (select rank from guest_rank)) is not null
      then round(
        ((select total from stats) - coalesce((select rank from me), (select rank from guest_rank)))::numeric
        / ((select total from stats) - 1) * 100, 1)
      else null end,
    'toppers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'rank', rank,
        'display_name', display_name,
        'score', score,
        'total_marks', total_marks,
        'accuracy', accuracy,
        'time_taken_seconds', time_taken_seconds,
        'is_me', (v_uid is not null and user_id = v_uid)
      ) order by rank)
      from (select * from ranked where listed order by rank limit 10) t
    ), '[]'::jsonb),
    'my_row', (
      select case when exists (select 1 from me) then jsonb_build_object(
        'rank', (select rank from me),
        'display_name', (select display_name from me),
        'score', (select score from me),
        'total_marks', (select total_marks from me),
        'accuracy', (select accuracy from me),
        'time_taken_seconds', (select time_taken_seconds from me),
        'is_me', true
      ) else null end
    )
  ) into v_result;
  return v_result;
end;
$$;

revoke all on function public.get_shift_leaderboard(text, numeric) from public;
grant execute on function public.get_shift_leaderboard(text, numeric) to anon, authenticated;

-- Table-returning per-test leaderboard (top N, best attempt per user)
create or replace function public.get_test_leaderboard(p_test_id text, p_limit integer default 10)
returns table (
  rank bigint,
  display_name text,
  score numeric,
  total_marks numeric,
  accuracy numeric,
  time_taken_seconds integer,
  is_me boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with best as (
    select distinct on (a.user_id)
      a.user_id, a.score, a.total_marks, a.accuracy, a.time_taken_seconds, a.created_at,
      coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name
    from public.test_attempts a
    join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id
      and a.correct_count + a.wrong_count > 0
      and coalesce(p.leaderboard_opt_in, true) = true
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  )
  select
    row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank,
    display_name, score, total_marks, accuracy, time_taken_seconds,
    (auth.uid() is not null and user_id = auth.uid()) as is_me
  from best
  order by rank
  limit least(greatest(coalesce(p_limit, 10), 1), 100);
$$;

revoke all on function public.get_test_leaderboard(text, integer) from public;
grant execute on function public.get_test_leaderboard(text, integer) to anon, authenticated;

-- Caller's rank/percentile on one test
create or replace function public.get_my_test_rank(p_test_id text)
returns table (rank bigint, total_participants bigint, percentile numeric, best_score numeric)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with best as (
    select distinct on (a.user_id) a.user_id, a.score, a.time_taken_seconds, a.created_at
    from public.test_attempts a
    left join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id
      and a.correct_count + a.wrong_count > 0
      and (coalesce(p.leaderboard_opt_in, true) = true or a.user_id = auth.uid())
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ),
  ranked as (
    select *, row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rnk,
           count(*) over () as total
    from best
  )
  select rnk, total,
         case when total > 1 then round((total - rnk)::numeric / (total - 1) * 100, 1) else null end,
         score
  from ranked
  where user_id = auth.uid();
$$;

revoke all on function public.get_my_test_rank(text) from public, anon;
grant execute on function public.get_my_test_rank(text) to authenticated;

-- Batch participants count for test cards (distinct students per test)
create or replace function public.get_test_attempt_counts(p_test_ids text[])
returns table (test_id text, participants bigint, attempts bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select a.test_id, count(distinct a.user_id) as participants, count(*) as attempts
  from public.test_attempts a
  where a.test_id = any (p_test_ids)
    and a.correct_count + a.wrong_count > 0
  group by a.test_id;
$$;

revoke all on function public.get_test_attempt_counts(text[]) from public;
grant execute on function public.get_test_attempt_counts(text[]) to anon, authenticated;

-- Global leaderboard: exclude ephemeral quiz attempts (topic/mistake/adaptive drills)
create or replace function public.get_leaderboard(p_period text default 'weekly', p_limit integer default 50)
returns table (
  rank bigint,
  display_name text,
  target_exam text,
  best_score_pct numeric,
  best_accuracy numeric,
  attempts bigint,
  last_attempt_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with bounds as (
    select case when lower(coalesce(p_period,'weekly')) = 'daily'
      then date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      else now() - interval '7 days' end as since
  ),
  per_user as (
    select
      a.user_id,
      max(case when a.total_marks > 0 then round(a.score / a.total_marks * 100, 2) end) as best_score_pct,
      max(a.accuracy) as best_accuracy,
      count(*) as attempts,
      max(a.created_at) as last_attempt_at
    from public.test_attempts a, bounds b
    where a.created_at >= b.since
      and a.correct_count + a.wrong_count > 0
      and a.test_id not like 'pyq_topic_%'
      and a.test_id not like 'mistake_retest_%'
      and a.test_id not like 'adaptive_%'
    group by a.user_id
  )
  select
    row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, u.attempts desc) as rank,
    coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
    p.target_exam,
    u.best_score_pct,
    u.best_accuracy,
    u.attempts,
    u.last_attempt_at
  from per_user u
  join public.profiles p on p.id = u.user_id
  where p.leaderboard_opt_in = true
  order by rank
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

revoke all on function public.get_leaderboard(text, integer) from public;
grant execute on function public.get_leaderboard(text, integer) to anon, authenticated;
