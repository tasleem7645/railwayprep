-- Exam Day Shift Questions: students submit remembered (memory-based)
-- questions per exam/date/shift; admin reviews; rewards points + credit +
-- badges; approved questions auto-build an "Expected Test" per shift.
-- Memory-based only: never presented as an official paper.

create table if not exists public.shift_question_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  display_name text not null default 'Student',
  exam text not null check (char_length(exam) between 2 and 80),
  exam_date date not null,
  shift text not null check (char_length(shift) between 1 and 40),
  subject text not null default 'General' check (char_length(subject) <= 60),
  topic text not null default '' check (char_length(topic) <= 80),
  question_text text not null check (char_length(question_text) between 10 and 2000),
  options jsonb not null default '[]'::jsonb,
  correct_option integer check (correct_option is null or correct_option between 0 and 5),
  explanation text not null default '' check (char_length(explanation) <= 2000),
  photo_data text check (photo_data is null or char_length(photo_data) <= 400000),
  normalized_hash text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','duplicate')),
  duplicate_of uuid references public.shift_question_submissions(id),
  reward_points integer not null default 0,
  show_credit boolean not null default true,
  admin_note text not null default '',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists sqs_shift_idx on public.shift_question_submissions(exam, exam_date, shift, status);
create index if not exists sqs_user_idx on public.shift_question_submissions(user_id, created_at desc);
create index if not exists sqs_hash_idx on public.shift_question_submissions(normalized_hash);

create table if not exists public.expected_test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  display_name text not null default 'Student',
  exam text not null,
  exam_date date not null,
  shift text not null,
  score numeric not null default 0,
  total_questions integer not null default 0,
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  skipped_count integer not null default 0,
  time_taken_seconds integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists eta_shift_idx on public.expected_test_attempts(exam, exam_date, shift, score desc);
create unique index if not exists eta_user_shift_uq on public.expected_test_attempts(user_id, exam, exam_date, shift) where user_id is not null;

alter table public.shift_question_submissions enable row level security;
alter table public.expected_test_attempts enable row level security;
revoke all on public.shift_question_submissions from anon, authenticated;
revoke all on public.expected_test_attempts from anon, authenticated;

-- Badge tier from approved count.
create or replace function public.shift_contributor_badge(p_approved integer)
returns text language sql immutable as $$
  select case
    when p_approved >= 100 then 'Shift Legend'
    when p_approved >= 50 then 'Shift Champion'
    when p_approved >= 25 then 'Shift Hero'
    when p_approved >= 10 then 'Question Star'
    when p_approved >= 5 then 'Active Contributor'
    when p_approved >= 1 then 'First Contributor'
    else 'New Contributor' end
$$;

create or replace function public.submit_shift_question(
  p_exam text, p_exam_date date, p_shift text, p_subject text, p_topic text,
  p_question text, p_options jsonb, p_correct integer, p_explanation text,
  p_photo text, p_show_credit boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); norm text; h text; dup uuid; new_id uuid; today_count int; dname text;
begin
  if uid is null then raise exception 'login required'; end if;
  if p_exam_date > (now() at time zone 'Asia/Kolkata')::date + 1 then
    raise exception 'exam date cannot be in the future';
  end if;
  select count(*) into today_count from shift_question_submissions
    where user_id = uid and created_at > now() - interval '24 hours';
  if today_count >= 30 then raise exception 'daily limit reached (30 questions per day)'; end if;
  norm := regexp_replace(lower(coalesce(p_question,'')), '[^a-z0-9]+', '', 'g');
  if char_length(norm) < 10 then raise exception 'question is too short'; end if;
  h := md5(norm);
  select id into dup from shift_question_submissions
    where normalized_hash = h and exam = p_exam and exam_date = p_exam_date
      and status in ('pending','approved')
    order by created_at limit 1;
  select coalesce(nullif(full_name,''),'Student') into dname from profiles where id = uid;
  insert into shift_question_submissions(user_id, display_name, exam, exam_date, shift,
    subject, topic, question_text, options, correct_option, explanation, photo_data,
    normalized_hash, status, duplicate_of, show_credit)
  values (uid, coalesce(dname,'Student'), trim(p_exam), p_exam_date, trim(p_shift),
    coalesce(nullif(trim(p_subject),''),'General'), coalesce(trim(p_topic),''),
    trim(p_question), coalesce(p_options,'[]'::jsonb), p_correct,
    coalesce(p_explanation,''), nullif(p_photo,''), h,
    case when dup is null then 'pending' else 'duplicate' end, dup,
    coalesce(p_show_credit,true))
  returning id into new_id;
  if dup is null then
    perform public.notify_admin_pending('shift_question', new_id::text,
      'New exam-day shift question to review',
      trim(p_exam) || ' • ' || p_exam_date || ' • ' || trim(p_shift) || ' — approve it to build the Expected Test and reward the student.');
  end if;
  return jsonb_build_object('id', new_id, 'duplicate', dup is not null,
    'status', case when dup is null then 'pending' else 'duplicate' end);
end $$;
revoke all on function public.submit_shift_question(text,date,text,text,text,text,jsonb,integer,text,text,boolean) from public, anon;
grant execute on function public.submit_shift_question(text,date,text,text,text,text,jsonb,integer,text,text,boolean) to authenticated;

-- Public: approved questions for one shift (the Expected Test), with credit.
create or replace function public.get_expected_test_questions(p_exam text, p_exam_date date, p_shift text)
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(x order by x.subject, x.created_at), '[]'::jsonb) from (
    select id, subject, topic, question_text, options, correct_option, explanation,
      photo_data, created_at,
      case when show_credit then display_name else 'Anonymous Student' end as contributor
    from shift_question_submissions
    where status = 'approved' and exam = p_exam and exam_date = p_exam_date and shift = p_shift
    limit 300) x
$$;
revoke all on function public.get_expected_test_questions(text,date,text) from public;
grant execute on function public.get_expected_test_questions(text,date,text) to anon, authenticated;

-- Public: shifts that have approved questions = Expected Tests list.
create or replace function public.get_expected_tests()
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(x order by x.exam_date desc, x.exam, x.shift), '[]'::jsonb) from (
    select exam, exam_date, shift, count(*)::int as questions,
      count(*) filter (where correct_option is not null)::int as with_answer,
      count(distinct user_id)::int as contributors,
      (select count(*)::int from expected_test_attempts a
        where a.exam = s.exam and a.exam_date = s.exam_date and a.shift = s.shift) as attempts
    from shift_question_submissions s where status = 'approved'
    group by exam, exam_date, shift limit 100) x
$$;
revoke all on function public.get_expected_tests() from public;
grant execute on function public.get_expected_tests() to anon, authenticated;

-- Public contributor leaderboard with badge + credit.
create or replace function public.get_shift_contributor_leaderboard()
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(x order by x.approved desc, x.points desc), '[]'::jsonb) from (
    select case when bool_or(show_credit) then max(display_name) else 'Anonymous Student' end as name,
      count(*)::int as approved, coalesce(sum(reward_points),0)::int as points,
      public.shift_contributor_badge(count(*)::int) as badge,
      count(distinct (exam, exam_date, shift))::int as shifts_helped
    from shift_question_submissions where status = 'approved'
    group by user_id order by approved desc limit 50) x
$$;
revoke all on function public.get_shift_contributor_leaderboard() from public;
grant execute on function public.get_shift_contributor_leaderboard() to anon, authenticated;

create or replace function public.get_my_shift_contributions()
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare uid uuid := auth.uid(); approved int;
begin
  if uid is null then return jsonb_build_object('items','[]'::jsonb); end if;
  select count(*) into approved from shift_question_submissions where user_id = uid and status = 'approved';
  return jsonb_build_object(
    'approved', approved,
    'pending', (select count(*) from shift_question_submissions where user_id = uid and status = 'pending'),
    'points_earned', (select coalesce(sum(reward_points),0) from shift_question_submissions where user_id = uid and status = 'approved'),
    'badge', public.shift_contributor_badge(approved),
    'items', coalesce((select jsonb_agg(x order by x.created_at desc) from (
      select id, exam, exam_date, shift, subject, left(question_text,120) as question,
        status, reward_points, admin_note, created_at
      from shift_question_submissions where user_id = uid
      order by created_at desc limit 50) x), '[]'::jsonb));
end $$;
revoke all on function public.get_my_shift_contributions() from public, anon;
grant execute on function public.get_my_shift_contributions() to authenticated;

-- Expected Test attempt: server scores against approved answers (+1 / -0.33).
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
  sc := round((correct - wrong * 0.33)::numeric, 2);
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

create or replace function public.get_expected_leaderboard(p_exam text, p_exam_date date, p_shift text)
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(x order by x.score desc, x.time_taken_seconds asc), '[]'::jsonb) from (
    select display_name as name, score, total_questions, correct_count, wrong_count,
      skipped_count, time_taken_seconds, created_at,
      public.pass_type_for_user(user_id) as pass_type
    from expected_test_attempts
    where exam = p_exam and exam_date = p_exam_date and shift = p_shift
    order by score desc, time_taken_seconds asc limit 50) x
$$;
revoke all on function public.get_expected_leaderboard(text,date,text) from public;
grant execute on function public.get_expected_leaderboard(text,date,text) to anon, authenticated;

-- Admin review queue + approve/reject/edit with reward.
create or replace function public.admin_list_shift_questions(p_status text default 'pending')
returns jsonb language plpgsql security definer set search_path = public stable as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  return coalesce((select jsonb_agg(x order by x.created_at asc) from (
    select id, display_name, exam, exam_date, shift, subject, topic, question_text,
      options, correct_option, explanation, (photo_data is not null) as has_photo,
      photo_data, status, reward_points, admin_note, created_at
    from shift_question_submissions
    where p_status = 'all' or status = p_status
    order by created_at asc limit 100) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_list_shift_questions(text) from public, anon;
grant execute on function public.admin_list_shift_questions(text) to authenticated;

create or replace function public.admin_review_shift_question(
  p_id uuid, p_action text, p_points integer default 10,
  p_question text default null, p_options jsonb default null,
  p_correct integer default null, p_note text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare row shift_question_submissions%rowtype; pts int;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select * into row from shift_question_submissions where id = p_id for update;
  if not found then raise exception 'submission not found'; end if;
  if row.status not in ('pending','duplicate') then
    raise exception 'already reviewed (%)', row.status;
  end if;
  if p_action = 'approve' then
    pts := least(greatest(coalesce(p_points,10),0),100);
    update shift_question_submissions set
      status = 'approved', reward_points = pts, reviewed_at = now(),
      admin_note = coalesce(p_note,''),
      question_text = coalesce(nullif(trim(p_question),''), question_text),
      options = coalesce(p_options, options),
      correct_option = coalesce(p_correct, correct_option)
    where id = p_id;
    if pts > 0 then
      insert into points_ledger(user_id, delta, reason, ref_id)
      values (row.user_id, pts, 'shift_question', 'shiftq:' || p_id::text);
    end if;
    insert into user_notifications(user_id, kind, title, body, link, dedupe_key)
    values (row.user_id, 'shift_question_approved',
      'Your shift question was approved — +' || pts || ' points',
      row.exam || ' • ' || row.exam_date || ' • ' || row.shift ||
        '. It is now part of the Expected Test with your credit.',
      '/shift-questions', 'shiftq_approved:' || p_id::text)
    on conflict (dedupe_key) do nothing;
  elsif p_action = 'reject' then
    update shift_question_submissions set status = 'rejected', reviewed_at = now(),
      admin_note = coalesce(p_note,'') where id = p_id;
  else
    raise exception 'unknown action';
  end if;
  return jsonb_build_object('ok', true, 'action', p_action);
end $$;
revoke all on function public.admin_review_shift_question(uuid,text,integer,text,jsonb,integer,text) from public, anon;
grant execute on function public.admin_review_shift_question(uuid,text,integer,text,jsonb,integer,text) to authenticated;

-- Pending summary: add shift questions as urgent exam-day work.
create or replace function public.admin_pending_summary()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  with items as (
    select 'payment'::text kind, p.id::text ref,
      ('UPI payment ₹' || p.amount || ' — ' || coalesce(p.plan_key,'Pass Pro')) title,
      coalesce(p.user_email,'') detail, p.created_at,
      extract(epoch from (now() - p.created_at)) / 3600.0 age_hours
    from pass_pro_payments p where p.status = 'pending'
    union all
    select case when r.issue_type like 'Contribution:%' then 'contribution' else 'report' end,
      r.id::text,
      case when r.issue_type like 'Contribution:%' then 'Student contribution to review'
           else 'Question error report' end,
      coalesce(r.issue_type,'') , r.created_at,
      extract(epoch from (now() - r.created_at)) / 3600.0
    from question_reports r where r.status = 'open'
    union all
    select 'shift_question', s.id::text,
      ('Exam-day shift question — ' || s.exam || ' ' || s.shift),
      (s.exam_date::text || ' • ' || s.subject || ' • by ' || s.display_name),
      s.created_at, extract(epoch from (now() - s.created_at)) / 3600.0
    from shift_question_submissions s where s.status = 'pending'
    union all
    select 'support', s.id::text, ('Support: ' || s.subject), coalesce(s.email,''),
      s.created_at, extract(epoch from (now() - s.created_at)) / 3600.0
    from support_tickets s where s.status = 'open'
    union all
    select 'telegram', t.id::text, ('Telegram post queued — ' || t.channel),
      left(t.message, 80), t.created_at,
      extract(epoch from (now() - t.created_at)) / 3600.0
    from telegram_queue t where t.status = 'queued'
    union all
    select 'banner_expiring', b.id::text, ('Banner expiring — ' || b.title),
      ('Ends ' || to_char(b.ends_at at time zone 'Asia/Kolkata','DD Mon, HH12:MI AM') || ' IST'),
      b.ends_at, -extract(epoch from (b.ends_at - now())) / 3600.0
    from banner_schedule b
    where b.active and b.ends_at is not null and b.ends_at > now()
      and b.ends_at <= now() + interval '3 days'
    union all
    select 'coupon_expiring', c.code, ('Coupon expiring — ' || c.code),
      ('Ends ' || to_char(c.expires_at at time zone 'Asia/Kolkata','DD Mon, HH12:MI AM') || ' IST'),
      c.expires_at, -extract(epoch from (c.expires_at - now())) / 3600.0
    from coupons c
    where c.active and c.expires_at is not null and c.expires_at > now()
      and c.expires_at <= now() + interval '3 days'
  ), tagged as (
    select *, case
      when kind in ('banner_expiring','coupon_expiring') then
        case when -age_hours <= 24 then 'critical' else 'urgent' end
      when kind = 'payment' and age_hours >= 24 then 'critical'
      when kind = 'shift_question' and age_hours >= 6 then 'critical'
      when kind = 'shift_question' then 'urgent'
      when age_hours >= 48 then 'critical'
      when age_hours >= 12 then 'urgent'
      else 'pending' end urgency
    from items
  )
  select jsonb_build_object(
    'total', (select count(*) from tagged),
    'critical', (select count(*) from tagged where urgency = 'critical'),
    'urgent', (select count(*) from tagged where urgency = 'urgent'),
    'counts', jsonb_build_object(
      'payment', (select count(*) from tagged where kind='payment'),
      'report', (select count(*) from tagged where kind='report'),
      'contribution', (select count(*) from tagged where kind='contribution'),
      'shift_question', (select count(*) from tagged where kind='shift_question'),
      'support', (select count(*) from tagged where kind='support'),
      'telegram', (select count(*) from tagged where kind='telegram'),
      'banner_expiring', (select count(*) from tagged where kind='banner_expiring'),
      'coupon_expiring', (select count(*) from tagged where kind='coupon_expiring')
    ),
    'oldest_hours', coalesce((select max(age_hours) from tagged where age_hours > 0), 0),
    'items', coalesce((select jsonb_agg(x) from (
        select kind, ref, title, detail, created_at,
               round(age_hours::numeric, 1) as age_hours, urgency
        from tagged
        order by case urgency when 'critical' then 0 when 'urgent' then 1 else 2 end,
                 age_hours desc
        limit 30) x), '[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_pending_summary() from public, anon;
grant execute on function public.admin_pending_summary() to authenticated;
