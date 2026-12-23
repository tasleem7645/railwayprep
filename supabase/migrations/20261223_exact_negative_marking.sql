-- Exact negative marking: RRB deducts 1/3 mark per wrong answer, not 0.33
-- (3 wrong = 1.00 deducted, not 0.99). Recreates submit_expected_attempt
-- from 20261212_shift_question_contributions.sql with only the score
-- formula changed. Apply on live approval; preview branch does not run it.
create or replace function public.submit_expected_attempt(
  p_exam text, p_exam_date date, p_shift text, p_name text,
  p_answers jsonb, p_time_seconds integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); total int; correct int; wrong int; skipped int; sc numeric; dname text;
begin
  select count(*),
    count(*) filter (where correct_option is not null
      and (p_answers ->> id::text) is not null
      and (p_answers ->> id::text)::int = correct_option),
    count(*) filter (where correct_option is not null
      and (p_answers ->> id::text) is not null
      and (p_answers ->> id::text)::int <> correct_option)
  into total, correct, wrong
  from shift_question_submissions
  where status = 'approved' and exam = p_exam and exam_date = p_exam_date and shift = p_shift
    and correct_option is not null;
  if total = 0 then raise exception 'no answered questions in this Expected Test yet'; end if;
  skipped := total - correct - wrong;
  sc := round((correct - wrong / 3.0)::numeric, 2);
  if uid is not null then
    select coalesce(nullif(full_name,''),'Student') into dname from profiles where id = uid;
  end if;
  insert into expected_test_attempts(user_id, display_name, exam, exam_date, shift,
    score, total_questions, correct_count, wrong_count, skipped_count, time_taken_seconds)
  values (uid, coalesce(dname, nullif(trim(p_name),''), 'Student'), p_exam, p_exam_date, p_shift,
    sc, total, correct, wrong, skipped, greatest(coalesce(p_time_seconds,0),0))
  on conflict (user_id, exam, exam_date, shift) where user_id is not null
  do update set score = greatest(expected_test_attempts.score, excluded.score),
    total_questions = excluded.total_questions,
    correct_count = case when excluded.score >= expected_test_attempts.score then excluded.correct_count else expected_test_attempts.correct_count end,
    wrong_count = case when excluded.score >= expected_test_attempts.score then excluded.wrong_count else expected_test_attempts.wrong_count end,
    skipped_count = case when excluded.score >= expected_test_attempts.score then excluded.skipped_count else expected_test_attempts.skipped_count end,
    time_taken_seconds = excluded.time_taken_seconds, created_at = now();
  return jsonb_build_object('score', sc, 'total', total, 'correct', correct,
    'wrong', wrong, 'skipped', skipped);
end $$;
revoke all on function public.submit_expected_attempt(text,date,text,text,jsonb,integer) from public;
grant execute on function public.submit_expected_attempt(text,date,text,text,jsonb,integer) to anon, authenticated;

