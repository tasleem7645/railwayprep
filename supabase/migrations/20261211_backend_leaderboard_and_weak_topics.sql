-- Leaderboard opt-in (default off: nobody is listed until they opt in)
alter table public.profiles add column if not exists leaderboard_opt_in boolean not null default false;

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

-- Personal-mock prep: caller's own weak topics from mistake diary
create or replace function public.get_my_weak_topics(p_limit integer default 10)
returns table (subject text, topic text, mistake_count bigint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    coalesce(nullif(trim(e->>'subject'), ''), 'General') as subject,
    coalesce(nullif(trim(e->>'topic'), ''), 'General') as topic,
    count(*) as mistake_count
  from public.user_study_state s,
       lateral jsonb_array_elements(
         case when jsonb_typeof(s.mistakes_json) = 'array' then s.mistakes_json else '[]'::jsonb end
       ) e
  where s.user_id = auth.uid()
  group by 1, 2
  order by mistake_count desc, subject, topic
  limit least(greatest(coalesce(p_limit, 10), 1), 50);
$$;

revoke all on function public.get_my_weak_topics(integer) from public, anon;
grant execute on function public.get_my_weak_topics(integer) to authenticated;
