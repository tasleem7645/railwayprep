-- Live Test sealed result guard (user rules, 22 Dec 2026 night)
-- 1) One official attempt per student per Live Test (any device/browser).
-- 2) Score/answers sealed at backend (RLS) until result time.
-- 3) One student, one prize: best rank only, next prize goes to next rank.
-- 4) Pending pass-duration entitlement lookup for minimum Rs49 checkout floor.

create unique index if not exists test_attempts_live_one_official_idx
  on public.test_attempts (user_id, test_id)
  where test_id ~ '^live_(daily|subject|mega)_';

-- Sealed SELECT: own rows only after unlock for live tests; admin unchanged.
drop policy if exists "Users can read own test attempts" on public.test_attempts;
create policy "Users can read own test attempts"
  on public.test_attempts for select
  using (
    public.is_admin_jwt()
    or (
      (select auth.uid()) = user_id
      and (
        public.live_window_unlock_at(test_id) is null
        or now() >= public.live_window_unlock_at(test_id)
      )
    )
  );

-- Live insert window guard: no official attempt long after result time.
drop policy if exists "Users can insert own test attempts" on public.test_attempts;
create policy "Users can insert own test attempts"
  on public.test_attempts for insert
  with check (
    (select auth.uid()) = user_id
    and (
      public.live_window_unlock_at(test_id) is null
      or now() <= public.live_window_unlock_at(test_id) + interval '3 hours'
    )
  );

-- Status for Result Awaiting page: never returns score/answers while sealed.
create or replace function public.get_my_live_attempt_status(p_test_id text)
returns jsonb
language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
  select case when a.id is null then jsonb_build_object('submitted', false)
    else jsonb_build_object(
      'submitted', true,
      'test_id', a.test_id,
      'test_title', a.test_title,
      'attempted', coalesce(a.correct_count,0) + coalesce(a.wrong_count,0),
      'time_taken_seconds', coalesce(a.time_taken_seconds,0),
      'submitted_at', a.created_at,
      'unlock_at', public.live_window_unlock_at(a.test_id),
      'sealed', public.live_window_unlock_at(a.test_id) is not null
                and now() < public.live_window_unlock_at(a.test_id)
    ) end
  from (select 1) x
  left join public.test_attempts a
    on a.user_id = auth.uid() and a.test_id = p_test_id
  order by a.created_at asc
  limit 1;
$function$;
revoke execute on function public.get_my_live_attempt_status(text) from public, anon;
grant execute on function public.get_my_live_attempt_status(text) to authenticated;

-- Sealed receipts for dashboard history (no score/answers).
create or replace function public.get_my_sealed_live_attempts()
returns table(id uuid, test_id text, test_title text, created_at timestamptz,
              time_taken_seconds integer, attempted integer, unlock_at timestamptz)
language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
  select a.id, a.test_id, a.test_title, a.created_at,
         coalesce(a.time_taken_seconds,0),
         coalesce(a.correct_count,0) + coalesce(a.wrong_count,0),
         public.live_window_unlock_at(a.test_id)
  from public.test_attempts a
  where a.user_id = auth.uid()
    and public.live_window_unlock_at(a.test_id) is not null
    and now() < public.live_window_unlock_at(a.test_id)
  order by a.created_at desc
  limit 30;
$function$;
revoke execute on function public.get_my_sealed_live_attempts() from public, anon;
grant execute on function public.get_my_sealed_live_attempts() to authenticated;

-- Own pending duration entitlement (checkout floor Rs49 display).
create or replace function public.get_my_pass_duration_entitlement()
returns jsonb
language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
  select coalesce(
    (select jsonb_build_object('duration_months', e.duration_months, 'status', e.status)
     from public.pass_duration_entitlements e
     where e.user_id = auth.uid() and e.status = 'pending'
     order by e.created_at limit 1),
    jsonb_build_object('duration_months', null, 'status', null));
$function$;
revoke execute on function public.get_my_pass_duration_entitlement() from public, anon;
grant execute on function public.get_my_pass_duration_entitlement() to authenticated;

-- One student, one prize across multiple full Live Mock slots on a date:
-- best rank per student counts; skipped prize rank goes to the next student.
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
    select distinct on (a.user_id, a.test_id) a.user_id, a.test_id, a.score,
           a.total_marks, a.accuracy, a.time_taken_seconds, a.created_at
    from public.test_attempts a
    where a.test_id like 'live_daily_' || v_suffix || '%'
      and a.correct_count + a.wrong_count > 0
      and a.total_marks > 0 and a.score <= a.total_marks and a.score >= -a.total_marks
      and a.accuracy between 0 and 100
      and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
      and exists (select 1 from public.profiles pr where pr.id = a.user_id and pr.leaderboard_opt_in = true)
      and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
    order by a.user_id, a.test_id, a.created_at asc
  )
  select count(distinct user_id) into v_participants from first_attempts;

  for r in
    with first_attempts as (
      select distinct on (a.user_id, a.test_id) a.user_id, a.test_id, a.score,
             a.total_marks, a.accuracy, a.time_taken_seconds, a.created_at
      from public.test_attempts a
      where a.test_id like 'live_daily_' || v_suffix || '%'
        and a.correct_count + a.wrong_count > 0
        and a.total_marks > 0 and a.score <= a.total_marks and a.score >= -a.total_marks
        and a.accuracy between 0 and 100
        and (coalesce(a.time_taken_seconds, 0) >= 20 or (a.correct_count + a.wrong_count) < 10)
        and exists (select 1 from public.profiles pr where pr.id = a.user_id and pr.leaderboard_opt_in = true)
        and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = a.user_id)
      order by a.user_id, a.test_id, a.created_at asc
    ), ranked as (
      select user_id, test_id,
        round(score / total_marks * 100, 2) as score_pct, accuracy,
        time_taken_seconds, created_at,
        row_number() over (partition by test_id
          order by round(score / total_marks * 100, 2) desc,
            accuracy desc, coalesce(time_taken_seconds, 2147483647) asc, created_at asc) as test_rank
      from first_attempts
    ), best_per_student as (
      select distinct on (user_id) user_id, test_rank, score_pct, accuracy,
             time_taken_seconds, created_at
      from ranked
      order by user_id, test_rank asc, score_pct desc, accuracy desc,
               coalesce(time_taken_seconds, 2147483647) asc, created_at asc
    ), prize_ranked as (
      select user_id,
        row_number() over (order by test_rank asc, score_pct desc, accuracy desc,
          coalesce(time_taken_seconds, 2147483647) asc, created_at asc) as rank
      from best_per_student
    )
    select user_id, rank,
      case rank when 1 then 100 when 2 then 50 else 0 end as wallet_amt,
      case when rank = 2 then 30 when rank between 3 and 10 then 7 else 0 end as pass_days
    from prize_ranked where rank <= 10
  loop
    insert into public.leaderboard_prize_credits
      (prize_date, period, user_id, rank, wallet_amount_inr, pass_days, source)
    values (p_date, 'daily_live', r.user_id, r.rank, r.wallet_amt, r.pass_days, 'auto')
    on conflict (prize_date, period, user_id) do nothing
    returning id into v_inserted;
    if v_inserted is null then
      continue;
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
