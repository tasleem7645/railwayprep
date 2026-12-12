-- Persistent contributor badges, community roles and role panels.
-- Automatic roles are earned from approved exam-day shift questions.
-- Trusted Contributor and Community Moderator Candidate are admin-granted.
create extension if not exists pg_trgm with schema extensions;

-- Trusted users may only pre-review / report duplicates: they cannot approve,
-- reject, edit, reward, grant roles, or access admin data.

create table if not exists public.community_role_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in (
    'contributor','question_star','shift_hero',
    'trusted_contributor','community_moderator_candidate')),
  source text not null check (source in ('automatic','admin')),
  reason text not null default '' check (char_length(reason) <= 500),
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references public.profiles(id) on delete set null,
  check ((source = 'automatic' and role in ('contributor','question_star','shift_hero'))
      or (source = 'admin' and role in ('trusted_contributor','community_moderator_candidate')))
);
create unique index if not exists community_role_active_uq
  on public.community_role_grants(user_id, role) where revoked_at is null;
create index if not exists community_role_user_idx
  on public.community_role_grants(user_id, granted_at desc);

create table if not exists public.contributor_badge_awards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  badge_key text not null check (badge_key in (
    'first_contributor','active_contributor','question_star','shift_hero',
    'shift_champion','shift_legend','trusted_contributor',
    'community_moderator_candidate')),
  badge_label text not null,
  approved_count_at_award integer not null default 0,
  awarded_at timestamptz not null default now(),
  unique(user_id, badge_key)
);
create index if not exists contributor_badge_user_idx
  on public.contributor_badge_awards(user_id, awarded_at desc);

create table if not exists public.shift_question_pre_reviews (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.shift_question_submissions(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_role text not null check (reviewer_role in (
    'trusted_contributor','community_moderator_candidate','admin')),
  action text not null check (action in (
    'recommend_approve','recommend_reject','report_duplicate','needs_edit')),
  duplicate_of uuid references public.shift_question_submissions(id) on delete set null,
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(question_id, reviewer_id),
  check (duplicate_of is null or duplicate_of <> question_id)
);
create index if not exists shift_pre_review_question_idx
  on public.shift_question_pre_reviews(question_id, updated_at desc);
create index if not exists shift_pre_review_reviewer_idx
  on public.shift_question_pre_reviews(reviewer_id, updated_at desc);

alter table public.community_role_grants enable row level security;
alter table public.contributor_badge_awards enable row level security;
alter table public.shift_question_pre_reviews enable row level security;
revoke all on public.community_role_grants from anon, authenticated;
revoke all on public.contributor_badge_awards from anon, authenticated;
revoke all on public.shift_question_pre_reviews from anon, authenticated;

create or replace function public.contributor_approved_count(p_user_id uuid)
returns integer language sql stable security definer set search_path = public, pg_temp as $$
  select count(*)::int from public.shift_question_submissions
  where user_id = p_user_id and status = 'approved'
$$;
revoke all on function public.contributor_approved_count(uuid) from public, anon, authenticated;

create or replace function public.contributor_badge_key_for_count(p_approved integer)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_approved >= 100 then 'shift_legend'
    when p_approved >= 50 then 'shift_champion'
    when p_approved >= 25 then 'shift_hero'
    when p_approved >= 10 then 'question_star'
    when p_approved >= 5 then 'active_contributor'
    when p_approved >= 1 then 'first_contributor'
    else 'new_contributor' end
$$;

create or replace function public.contributor_badge_label(p_badge_key text)
returns text language sql immutable set search_path = '' as $$
  select case p_badge_key
    when 'first_contributor' then 'First Contributor'
    when 'active_contributor' then 'Active Contributor'
    when 'question_star' then 'Question Star'
    when 'shift_hero' then 'Shift Hero'
    when 'shift_champion' then 'Shift Champion'
    when 'shift_legend' then 'Shift Legend'
    when 'trusted_contributor' then 'Trusted Contributor'
    when 'community_moderator_candidate' then 'Community Moderator Candidate'
    else 'New Contributor' end
$$;

create or replace function public.contributor_role_label(p_role text)
returns text language sql immutable set search_path = '' as $$
  select case p_role
    when 'community_moderator_candidate' then 'Community Moderator Candidate'
    when 'trusted_contributor' then 'Trusted Contributor'
    when 'shift_hero' then 'Shift Hero'
    when 'question_star' then 'Question Star'
    when 'contributor' then 'Contributor'
    else 'Student' end
$$;

-- Highest active role. Admin-granted trust roles outrank automatic roles;
-- otherwise the role is derived from the persistent approved count, so it
-- survives devices and future exam cycles.
create or replace function public.contributor_role_for_user(p_user_id uuid)
returns text language plpgsql stable security definer set search_path = public, pg_temp as $$
declare approved integer;
begin
  if p_user_id is null then return 'student'; end if;
  if exists (select 1 from public.community_role_grants
             where user_id = p_user_id and revoked_at is null
               and role = 'community_moderator_candidate') then
    return 'community_moderator_candidate';
  end if;
  if exists (select 1 from public.community_role_grants
             where user_id = p_user_id and revoked_at is null
               and role = 'trusted_contributor') then
    return 'trusted_contributor';
  end if;
  approved := public.contributor_approved_count(p_user_id);
  return case
    when approved >= 25 then 'shift_hero'
    when approved >= 10 then 'question_star'
    when approved >= 1 then 'contributor'
    else 'student' end;
end $$;
revoke all on function public.contributor_role_for_user(uuid) from public, anon, authenticated;

create or replace function public.contributor_badge_for_user(p_user_id uuid)
returns text language sql stable security definer set search_path = public, pg_temp as $$
  select public.contributor_badge_label(
    public.contributor_badge_key_for_count(public.contributor_approved_count(p_user_id)))
$$;
revoke all on function public.contributor_badge_for_user(uuid) from public, anon, authenticated;

create or replace function public.can_pre_review_shift_questions(p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select p_user_id is not null and (
    public.contributor_role_for_user(p_user_id)
      in ('trusted_contributor','community_moderator_candidate')
    or exists (select 1 from public.profiles p
               where p.id = p_user_id and coalesce(p.is_admin,false)))
$$;
revoke all on function public.can_pre_review_shift_questions(uuid) from public, anon, authenticated;

-- Persist every earned automatic role/badge. Returns newly earned labels.
create or replace function public.sync_contributor_role(p_user_id uuid, p_notify boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  approved integer := public.contributor_approved_count(p_user_id);
  role_key text;
  badge record;
  inserted_count integer;
  new_roles text[] := '{}';
  new_badges text[] := '{}';
begin
  if p_user_id is null then return jsonb_build_object('approved',0); end if;

  foreach role_key in array array['contributor','question_star','shift_hero'] loop
    if (role_key = 'contributor' and approved >= 1)
       or (role_key = 'question_star' and approved >= 10)
       or (role_key = 'shift_hero' and approved >= 25) then
      insert into public.community_role_grants(user_id, role, source, reason)
      values (p_user_id, role_key, 'automatic',
              'Earned with ' || approved || ' approved shift questions')
      on conflict (user_id, role) where revoked_at is null do nothing;
      get diagnostics inserted_count = row_count;
      if inserted_count > 0 then
        new_roles := array_append(new_roles, public.contributor_role_label(role_key));
      end if;
    end if;
  end loop;

  for badge in
    select * from (values
      ('first_contributor', 1), ('active_contributor', 5),
      ('question_star', 10), ('shift_hero', 25),
      ('shift_champion', 50), ('shift_legend', 100)
    ) as b(badge_key, threshold)
    where approved >= b.threshold
  loop
    insert into public.contributor_badge_awards(
      user_id, badge_key, badge_label, approved_count_at_award)
    values (p_user_id, badge.badge_key,
            public.contributor_badge_label(badge.badge_key), approved)
    on conflict (user_id, badge_key) do nothing;
    get diagnostics inserted_count = row_count;
    if inserted_count > 0 then
      new_badges := array_append(new_badges, public.contributor_badge_label(badge.badge_key));
    end if;
  end loop;

  if p_notify and (cardinality(new_roles) > 0 or cardinality(new_badges) > 0) then
    insert into public.user_notifications(user_id, kind, title, body, link, dedupe_key)
    values (
      p_user_id, 'contributor_role_earned',
      'New contributor role unlocked: ' || public.contributor_role_label(public.contributor_role_for_user(p_user_id)),
      'Your approved shift questions have earned you a persistent RailwayPrep community role and badge. Open your contributor panel to see your progress and rewards.',
      '/shift-questions',
      'contributor_role:' || p_user_id::text || ':' || approved::text)
    on conflict (dedupe_key) do nothing;
  end if;

  return jsonb_build_object(
    'approved', approved,
    'role', public.contributor_role_for_user(p_user_id),
    'role_label', public.contributor_role_label(public.contributor_role_for_user(p_user_id)),
    'badge', public.contributor_badge_for_user(p_user_id),
    'new_roles', to_jsonb(new_roles),
    'new_badges', to_jsonb(new_badges));
end $$;
revoke all on function public.sync_contributor_role(uuid, boolean) from public, anon, authenticated;

-- Backfill existing contributors without sending old notifications.
do $$
declare u record;
begin
  for u in
    select distinct user_id from public.shift_question_submissions where status = 'approved'
  loop
    perform public.sync_contributor_role(u.user_id, false);
  end loop;
end $$;

create or replace function public.get_my_contributor_panel()
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  approved integer;
  role_key text;
  next_threshold integer;
  next_label text;
begin
  if uid is null then raise exception 'login required'; end if;
  perform public.sync_contributor_role(uid, false);
  approved := public.contributor_approved_count(uid);
  role_key := public.contributor_role_for_user(uid);
  select threshold, label into next_threshold, next_label from (values
    (1,'Contributor'),(5,'Active Contributor badge'),(10,'Question Star'),
    (25,'Shift Hero'),(50,'Shift Champion badge'),(100,'Shift Legend badge')
  ) as milestones(threshold,label)
  where approved < threshold order by threshold limit 1;

  return jsonb_build_object(
    'role', role_key,
    'role_label', public.contributor_role_label(role_key),
    'badge', public.contributor_badge_for_user(uid),
    'approved', approved,
    'pending', (select count(*) from public.shift_question_submissions
                where user_id = uid and status = 'pending'),
    'rejected', (select count(*) from public.shift_question_submissions
                 where user_id = uid and status = 'rejected'),
    'duplicates', (select count(*) from public.shift_question_submissions
                   where user_id = uid and status = 'duplicate'),
    'submitted', (select count(*) from public.shift_question_submissions where user_id = uid),
    'shifts_helped', (select count(distinct (exam, exam_date, shift))
                      from public.shift_question_submissions
                      where user_id = uid and status = 'approved'),
    'points_earned', (select coalesce(sum(reward_points),0)
                      from public.shift_question_submissions
                      where user_id = uid and status = 'approved'),
    'points_balance', (select coalesce(sum(delta),0) from public.points_ledger where user_id = uid),
    'next_threshold', next_threshold,
    'next_label', next_label,
    'next_remaining', case when next_threshold is null then 0 else next_threshold - approved end,
    'can_pre_review', public.can_pre_review_shift_questions(uid),
    'pre_reviews_done', (select count(*) from public.shift_question_pre_reviews where reviewer_id = uid),
    'badges', coalesce((select jsonb_agg(jsonb_build_object(
        'badge_key', badge_key, 'badge_label', badge_label,
        'approved_count_at_award', approved_count_at_award,
        'awarded_at', awarded_at) order by awarded_at)
      from public.contributor_badge_awards where user_id = uid), '[]'::jsonb),
    'role_history', coalesce((select jsonb_agg(jsonb_build_object(
        'role', role, 'role_label', public.contributor_role_label(role),
        'source', source, 'reason', reason, 'granted_at', granted_at,
        'revoked_at', revoked_at) order by granted_at)
      from public.community_role_grants where user_id = uid), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(x order by x.created_at desc) from (
        select id, exam, exam_date, shift, subject, left(question_text,120) as question,
          status, reward_points, admin_note, created_at
        from public.shift_question_submissions where user_id = uid
        order by created_at desc limit 50) x), '[]'::jsonb)
  );
end $$;
revoke all on function public.get_my_contributor_panel() from public, anon;
grant execute on function public.get_my_contributor_panel() to authenticated;

-- Trusted panel: pending questions from other students, safe fields only.
create or replace function public.trusted_list_shift_questions(p_limit integer default 50)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare uid uuid := auth.uid();
begin
  if uid is null or not public.can_pre_review_shift_questions(uid) then
    raise exception 'trusted contributor only';
  end if;
  return coalesce((select jsonb_agg(x order by x.created_at asc) from (
    select s.id, s.display_name as contributor_name,
      public.contributor_role_for_user(s.user_id) as contributor_role,
      public.contributor_badge_for_user(s.user_id) as contributor_badge,
      s.exam, s.exam_date, s.shift, s.subject, s.topic, s.question_text,
      s.options, s.correct_option, s.explanation,
      (s.photo_data is not null) as has_photo, s.photo_data, s.created_at,
      (select count(*)::int from public.shift_question_submissions d
       where d.id <> s.id and d.exam = s.exam and d.exam_date = s.exam_date
         and d.status in ('pending','approved')
         and (d.normalized_hash = s.normalized_hash
              or extensions.similarity(lower(d.question_text), lower(s.question_text)) > 0.72)
      ) as possible_duplicates,
      coalesce((select jsonb_agg(jsonb_build_object(
          'id', d.id, 'question', left(d.question_text,180), 'status', d.status,
          'shift', d.shift, 'subject', d.subject,
          'similarity', round(extensions.similarity(lower(d.question_text), lower(s.question_text))::numeric,2))
          order by extensions.similarity(lower(d.question_text), lower(s.question_text)) desc)
        from public.shift_question_submissions d
        where d.id <> s.id and d.exam = s.exam and d.exam_date = s.exam_date
          and d.status in ('pending','approved')
          and (d.normalized_hash = s.normalized_hash
               or extensions.similarity(lower(d.question_text), lower(s.question_text)) > 0.72)
        limit 5), '[]'::jsonb) as duplicate_candidates,
      (select jsonb_build_object('action', pr.action, 'note', pr.note,
          'duplicate_of', pr.duplicate_of, 'updated_at', pr.updated_at)
       from public.shift_question_pre_reviews pr
       where pr.question_id = s.id and pr.reviewer_id = uid) as my_pre_review,
      (select count(*)::int from public.shift_question_pre_reviews pr
       where pr.question_id = s.id) as pre_review_count
    from public.shift_question_submissions s
    where s.status = 'pending' and s.user_id <> uid
    order by s.created_at asc
    limit least(greatest(coalesce(p_limit,50),1),100)) x), '[]'::jsonb);
end $$;
revoke all on function public.trusted_list_shift_questions(integer) from public, anon;
grant execute on function public.trusted_list_shift_questions(integer) to authenticated;

create or replace function public.trusted_pre_review_shift_question(
  p_question_id uuid, p_action text,
  p_duplicate_of uuid default null, p_note text default '')
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  q public.shift_question_submissions%rowtype;
  role_key text;
begin
  if uid is null or not public.can_pre_review_shift_questions(uid) then
    raise exception 'trusted contributor only';
  end if;
  if p_action not in ('recommend_approve','recommend_reject','report_duplicate','needs_edit') then
    raise exception 'unknown pre-review action';
  end if;
  select * into q from public.shift_question_submissions where id = p_question_id;
  if not found or q.status <> 'pending' then raise exception 'pending question not found'; end if;
  if q.user_id = uid then raise exception 'you cannot pre-review your own question'; end if;
  if p_action = 'report_duplicate' and p_duplicate_of is null then
    raise exception 'choose the original question for a duplicate report';
  end if;
  if p_duplicate_of is not null and not exists (
    select 1 from public.shift_question_submissions d
    where d.id = p_duplicate_of and d.id <> p_question_id
      and d.exam = q.exam and d.exam_date = q.exam_date
      and d.status in ('pending','approved')) then
    raise exception 'duplicate target is not valid for this exam shift';
  end if;

  role_key := case when public.is_admin_jwt() then 'admin'
                   else public.contributor_role_for_user(uid) end;
  insert into public.shift_question_pre_reviews(
    question_id, reviewer_id, reviewer_role, action, duplicate_of, note)
  values (p_question_id, uid, role_key, p_action,
          case when p_action = 'report_duplicate' then p_duplicate_of else null end,
          left(coalesce(trim(p_note),''),1000))
  on conflict (question_id, reviewer_id) do update set
    reviewer_role = excluded.reviewer_role,
    action = excluded.action,
    duplicate_of = excluded.duplicate_of,
    note = excluded.note,
    updated_at = now();

  perform public.notify_admin_pending(
    'shift_question_pre_review', p_question_id::text || ':' || uid::text,
    'Trusted contributor pre-review received',
    q.exam || ' • ' || q.exam_date || ' • ' || q.shift || ' — ' ||
      replace(p_action,'_',' ') || '. Final approval remains with admin.');

  return jsonb_build_object('ok', true, 'action', p_action,
    'message', 'Pre-review sent to admin. Final approval and rewards remain with admin.');
end $$;
revoke all on function public.trusted_pre_review_shift_question(uuid,text,uuid,text) from public, anon;
grant execute on function public.trusted_pre_review_shift_question(uuid,text,uuid,text) to authenticated;

-- Admin role management: candidates, current grants and contribution record.
create or replace function public.admin_list_contributor_roles(p_search text default '')
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  return coalesce((select jsonb_agg(x order by x.approved desc, x.points_earned desc) from (
    select p.id as user_id, coalesce(nullif(p.full_name,''),'Student') as name,
      p.email, p.target_exam,
      public.contributor_approved_count(p.id) as approved,
      (select count(*)::int from public.shift_question_submissions s
       where s.user_id = p.id and s.status = 'pending') as pending,
      (select coalesce(sum(reward_points),0)::int
       from public.shift_question_submissions s
       where s.user_id = p.id and s.status = 'approved') as points_earned,
      public.contributor_role_for_user(p.id) as role,
      public.contributor_role_label(public.contributor_role_for_user(p.id)) as role_label,
      public.contributor_badge_for_user(p.id) as badge,
      exists (select 1 from public.community_role_grants g
              where g.user_id = p.id and g.role = 'trusted_contributor'
                and g.revoked_at is null) as is_trusted,
      exists (select 1 from public.community_role_grants g
              where g.user_id = p.id and g.role = 'community_moderator_candidate'
                and g.revoked_at is null) as is_moderator_candidate,
      (select count(*)::int from public.shift_question_pre_reviews pr
       where pr.reviewer_id = p.id) as pre_reviews_done,
      coalesce((select jsonb_agg(jsonb_build_object(
          'role', g.role, 'role_label', public.contributor_role_label(g.role),
          'source', g.source, 'reason', g.reason, 'granted_at', g.granted_at,
          'revoked_at', g.revoked_at) order by g.granted_at desc)
        from public.community_role_grants g where g.user_id = p.id), '[]'::jsonb) as grants
    from public.profiles p
    where coalesce(trim(p_search),'') = ''
       or lower(coalesce(p.full_name,'') || ' ' || coalesce(p.email,''))
          like '%' || lower(trim(p_search)) || '%'
       or public.contributor_approved_count(p.id) > 0
       or exists (select 1 from public.community_role_grants g where g.user_id = p.id)
    order by approved desc, points_earned desc
    limit 200) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_list_contributor_roles(text) from public, anon;
grant execute on function public.admin_list_contributor_roles(text) to authenticated;

create or replace function public.admin_set_contributor_role(
  p_user_id uuid, p_role text, p_grant boolean, p_reason text default '')
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  target_name text;
  changed integer := 0;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_role not in ('trusted_contributor','community_moderator_candidate') then
    raise exception 'only Trusted Contributor or Community Moderator Candidate can be granted manually';
  end if;
  select coalesce(nullif(full_name,''),'Student') into target_name
  from public.profiles where id = p_user_id;
  if target_name is null then raise exception 'user not found'; end if;

  if coalesce(p_grant,false) then
    insert into public.community_role_grants(user_id, role, source, reason, granted_by)
    values (p_user_id, p_role, 'admin', left(coalesce(trim(p_reason),''),500), uid)
    on conflict (user_id, role) where revoked_at is null do nothing;
    get diagnostics changed = row_count;
    insert into public.contributor_badge_awards(
      user_id, badge_key, badge_label, approved_count_at_award)
    values (p_user_id, p_role, public.contributor_role_label(p_role),
            public.contributor_approved_count(p_user_id))
    on conflict (user_id, badge_key) do nothing;
    if changed > 0 then
      insert into public.user_notifications(user_id, kind, title, body, link, dedupe_key)
      values (p_user_id, 'community_role_granted',
        'New RailwayPrep role: ' || public.contributor_role_label(p_role),
        case when p_role = 'trusted_contributor'
          then 'You can now pre-review pending shift questions and report duplicates. Final approval and rewards remain with admin.'
          else 'You are now a Community Moderator Candidate. You can pre-review shift questions and help keep Expected Tests accurate. Final decisions remain with admin.' end,
        '/shift-questions',
        'community_role:' || p_user_id::text || ':' || p_role || ':' || extract(epoch from now())::bigint::text)
      on conflict (dedupe_key) do nothing;
    end if;
  else
    update public.community_role_grants
    set revoked_at = now(), revoked_by = uid,
        reason = case when coalesce(trim(p_reason),'') = '' then reason
                      else left(trim(p_reason),500) end
    where user_id = p_user_id and role = p_role and revoked_at is null;
    get diagnostics changed = row_count;
    if changed > 0 then
      insert into public.user_notifications(user_id, kind, title, body, link, dedupe_key)
      values (p_user_id, 'community_role_revoked',
        'RailwayPrep role updated',
        public.contributor_role_label(p_role) || ' access has been removed by admin. Your earned contributor badges and points remain safe.',
        '/shift-questions',
        'community_role_revoke:' || p_user_id::text || ':' || p_role || ':' || extract(epoch from now())::bigint::text)
      on conflict (dedupe_key) do nothing;
    end if;
  end if;

  insert into public.admin_activity_log(action, detail, actor)
  values ('contributor_role_' || case when p_grant then 'grant' else 'revoke' end,
          jsonb_build_object('user_id',p_user_id,'name',target_name,'role',p_role,
                             'reason',left(coalesce(trim(p_reason),''),500),'changed',changed),
          uid);

  return jsonb_build_object('ok', true, 'changed', changed > 0,
    'role', public.contributor_role_for_user(p_user_id),
    'role_label', public.contributor_role_label(public.contributor_role_for_user(p_user_id)));
end $$;
revoke all on function public.admin_set_contributor_role(uuid,text,boolean,text) from public, anon;
grant execute on function public.admin_set_contributor_role(uuid,text,boolean,text) to authenticated;

-- Existing contributor surfaces now include persistent role + badge.
create or replace function public.get_expected_test_questions(p_exam text, p_exam_date date, p_shift text)
returns jsonb language sql security definer set search_path = public, pg_temp stable as $$
  select coalesce(jsonb_agg(x order by x.subject, x.created_at), '[]'::jsonb) from (
    select id, subject, topic, question_text, options, correct_option, explanation,
      photo_data, created_at,
      case when show_credit then display_name else 'Anonymous Student' end as contributor,
      case when show_credit then public.contributor_role_for_user(user_id) else 'student' end as contributor_role,
      case when show_credit then public.contributor_badge_for_user(user_id) else null end as contributor_badge
    from public.shift_question_submissions
    where status = 'approved' and exam = p_exam and exam_date = p_exam_date and shift = p_shift
    limit 300) x
$$;
revoke all on function public.get_expected_test_questions(text,date,text) from public;
grant execute on function public.get_expected_test_questions(text,date,text) to anon, authenticated;

create or replace function public.get_shift_contributor_leaderboard()
returns jsonb language sql security definer set search_path = public, pg_temp stable as $$
  select coalesce(jsonb_agg(x order by x.approved desc, x.points desc), '[]'::jsonb) from (
    select case when bool_or(show_credit) then max(display_name) else 'Anonymous Student' end as name,
      count(*)::int as approved, coalesce(sum(reward_points),0)::int as points,
      public.shift_contributor_badge(count(*)::int) as badge,
      case when bool_or(show_credit) then public.contributor_role_for_user(user_id) else 'student' end as contributor_role,
      case when bool_or(show_credit)
        then public.contributor_role_label(public.contributor_role_for_user(user_id))
        else 'Student' end as contributor_role_label,
      count(distinct (exam, exam_date, shift))::int as shifts_helped
    from public.shift_question_submissions where status = 'approved'
    group by user_id order by approved desc limit 50) x
$$;
revoke all on function public.get_shift_contributor_leaderboard() from public;
grant execute on function public.get_shift_contributor_leaderboard() to anon, authenticated;

create or replace function public.get_my_shift_contributions()
returns jsonb language plpgsql security definer set search_path = public, pg_temp stable as $$
declare uid uuid := auth.uid(); approved int;
begin
  if uid is null then return jsonb_build_object('items','[]'::jsonb); end if;
  approved := public.contributor_approved_count(uid);
  return jsonb_build_object(
    'approved', approved,
    'pending', (select count(*) from public.shift_question_submissions where user_id = uid and status = 'pending'),
    'points_earned', (select coalesce(sum(reward_points),0) from public.shift_question_submissions where user_id = uid and status = 'approved'),
    'badge', public.shift_contributor_badge(approved),
    'role', public.contributor_role_for_user(uid),
    'role_label', public.contributor_role_label(public.contributor_role_for_user(uid)),
    'can_pre_review', public.can_pre_review_shift_questions(uid),
    'items', coalesce((select jsonb_agg(x order by x.created_at desc) from (
      select id, exam, exam_date, shift, subject, left(question_text,120) as question,
        status, reward_points, admin_note, created_at
      from public.shift_question_submissions where user_id = uid
      order by created_at desc limit 50) x), '[]'::jsonb));
end $$;
revoke all on function public.get_my_shift_contributions() from public, anon;
grant execute on function public.get_my_shift_contributions() to authenticated;

create or replace function public.get_expected_leaderboard(p_exam text, p_exam_date date, p_shift text)
returns jsonb language sql security definer set search_path = public, pg_temp stable as $$
  select coalesce(jsonb_agg(x order by x.score desc, x.time_taken_seconds asc), '[]'::jsonb) from (
    select display_name as name, score, total_questions, correct_count, wrong_count,
      skipped_count, time_taken_seconds, created_at,
      public.pass_type_for_user(user_id) as pass_type,
      public.contributor_role_for_user(user_id) as contributor_role,
      public.contributor_badge_for_user(user_id) as contributor_badge
    from public.expected_test_attempts
    where exam = p_exam and exam_date = p_exam_date and shift = p_shift
    order by score desc, time_taken_seconds asc limit 50) x
$$;
revoke all on function public.get_expected_leaderboard(text,date,text) from public;
grant execute on function public.get_expected_leaderboard(text,date,text) to anon, authenticated;

-- Approval now persists role/badge progress and notifies on unlock.
create or replace function public.admin_review_shift_question(
  p_id uuid, p_action text, p_points integer default 10,
  p_question text default null, p_options jsonb default null,
  p_correct integer default null, p_note text default '')
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  row public.shift_question_submissions%rowtype;
  pts int;
  role_sync jsonb := '{}'::jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select * into row from public.shift_question_submissions where id = p_id for update;
  if not found then raise exception 'submission not found'; end if;
  if row.status not in ('pending','duplicate') then
    raise exception 'already reviewed (%)', row.status;
  end if;
  if p_action = 'approve' then
    pts := least(greatest(coalesce(p_points,10),0),100);
    update public.shift_question_submissions set
      status = 'approved', reward_points = pts, reviewed_at = now(),
      admin_note = coalesce(p_note,''),
      question_text = coalesce(nullif(trim(p_question),''), question_text),
      options = coalesce(p_options, options),
      correct_option = coalesce(p_correct, correct_option)
    where id = p_id;
    if pts > 0 then
      insert into public.points_ledger(user_id, delta, reason, ref_id)
      values (row.user_id, pts, 'shift_question', 'shiftq:' || p_id::text);
    end if;
    role_sync := public.sync_contributor_role(row.user_id, true);
    insert into public.user_notifications(user_id, kind, title, body, link, dedupe_key)
    values (row.user_id, 'shift_question_approved',
      'Your shift question was approved — +' || pts || ' points',
      row.exam || ' • ' || row.exam_date || ' • ' || row.shift ||
        '. It is now part of the Expected Test with your credit. Current role: ' ||
        coalesce(role_sync->>'role_label','Contributor') || '.',
      '/shift-questions', 'shiftq_approved:' || p_id::text)
    on conflict (dedupe_key) do nothing;
  elsif p_action = 'reject' then
    update public.shift_question_submissions set status = 'rejected', reviewed_at = now(),
      admin_note = coalesce(p_note,'') where id = p_id;
  else
    raise exception 'unknown action';
  end if;
  return jsonb_build_object('ok', true, 'action', p_action, 'contributor', role_sync);
end $$;
revoke all on function public.admin_review_shift_question(uuid,text,integer,text,jsonb,integer,text) from public, anon;
grant execute on function public.admin_review_shift_question(uuid,text,integer,text,jsonb,integer,text) to authenticated;

-- Admin queue includes trusted pre-review summary.
create or replace function public.admin_list_shift_questions(p_status text default 'pending')
returns jsonb language plpgsql security definer set search_path = public, pg_temp stable as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  return coalesce((select jsonb_agg(x order by x.created_at asc) from (
    select s.id, s.display_name,
      public.contributor_role_for_user(s.user_id) as contributor_role,
      public.contributor_badge_for_user(s.user_id) as contributor_badge,
      s.exam, s.exam_date, s.shift, s.subject, s.topic, s.question_text,
      s.options, s.correct_option, s.explanation,
      (s.photo_data is not null) as has_photo, s.photo_data,
      s.status, s.reward_points, s.admin_note, s.created_at,
      coalesce((select jsonb_agg(jsonb_build_object(
          'reviewer_name', coalesce(nullif(p.full_name,''),'Trusted Contributor'),
          'reviewer_role', pr.reviewer_role, 'action', pr.action,
          'duplicate_of', pr.duplicate_of, 'note', pr.note,
          'updated_at', pr.updated_at) order by pr.updated_at desc)
        from public.shift_question_pre_reviews pr
        left join public.profiles p on p.id = pr.reviewer_id
        where pr.question_id = s.id), '[]'::jsonb) as pre_reviews
    from public.shift_question_submissions s
    where p_status = 'all' or s.status = p_status
    order by s.created_at asc limit 100) x), '[]'::jsonb);
end $$;
revoke all on function public.admin_list_shift_questions(text) from public, anon;
grant execute on function public.admin_list_shift_questions(text) to authenticated;

-- Main leaderboard: role/badge are recognition only; ordering stays score-only.
drop function if exists public.get_leaderboard(text, integer, text, text, text);
create function public.get_leaderboard(
  p_period text default 'weekly', p_limit integer default 50,
  p_zone text default null, p_category text default null, p_gender text default null)
returns table(rank bigint, display_name text, target_exam text, best_score_pct numeric,
  best_accuracy numeric, attempts bigint, last_attempt_at timestamptz,
  rrb_zone text, category text, is_me boolean, pass_type text,
  contributor_role text, contributor_badge text)
language sql stable security definer set search_path = public, pg_temp as $$
  with bounds as (
    select case when lower(coalesce(p_period,'weekly')) = 'daily'
      then date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      else now() - interval '7 days' end as since
  ), filters as (
    select
      nullif(nullif(nullif(trim(coalesce(p_zone,'')), ''), 'all'), 'prefer_not_to_say') as zone,
      nullif(nullif(nullif(trim(coalesce(p_category,'')), ''), 'all'), 'prefer_not_to_say') as category,
      nullif(nullif(nullif(trim(coalesce(p_gender,'')), ''), 'all'), 'prefer_not_to_say') as gender
  ), per_user as (
    select a.user_id,
      max(case when a.total_marks > 0 then round(a.score / a.total_marks * 100, 2) end) as best_score_pct,
      max(a.accuracy) as best_accuracy, count(*) as attempts, max(a.created_at) as last_attempt_at
    from public.test_attempts a, bounds b
    where a.created_at >= b.since
      and a.correct_count + a.wrong_count > 0 and a.score <= a.total_marks
      and a.score >= -a.total_marks and a.accuracy between 0 and 100 and a.total_marks > 0
      and a.test_id not like 'pyq_topic_%' and a.test_id not like 'mistake_retest_%'
      and a.test_id not like 'adaptive_%' and a.test_id not like 'personal\_%'
      and a.test_id not like 'ak\_reattempt\_%'
    group by a.user_id
  )
  select row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, u.attempts desc) as rank,
    coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
    p.target_exam, u.best_score_pct, u.best_accuracy, u.attempts, u.last_attempt_at,
    case when p.rrb_zone = 'prefer_not_to_say' then null else p.rrb_zone end as rrb_zone,
    case when p.category = 'prefer_not_to_say' then null else p.category end as category,
    (auth.uid() is not null and u.user_id = auth.uid()) as is_me,
    public.pass_type_for_user(u.user_id) as pass_type,
    public.contributor_role_for_user(u.user_id) as contributor_role,
    public.contributor_badge_for_user(u.user_id) as contributor_badge
  from per_user u join public.profiles p on p.id = u.user_id cross join filters f
  where p.leaderboard_opt_in = true
    and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id)
    and (f.zone is null or p.rrb_zone = f.zone)
    and (f.category is null or p.category = f.category)
    and (f.gender is null or p.gender = f.gender)
  order by rank limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;
revoke all on function public.get_leaderboard(text, integer, text, text, text) from public;
grant execute on function public.get_leaderboard(text, integer, text, text, text) to anon, authenticated;

-- Per-test leaderboard/result rows.
create or replace function public.get_shift_leaderboard(p_test_id text, p_user_score numeric default null)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_uid uuid := auth.uid(); v_result jsonb;
begin
  with best as (
    select distinct on (a.user_id) a.user_id, a.score, a.total_marks, a.accuracy,
      a.time_taken_seconds, a.created_at,
      coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
      coalesce(p.leaderboard_opt_in, true) as listed
    from public.test_attempts a left join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id and a.test_id not like 'personal\_%' and a.test_id not like 'adaptive\_%'
      and a.correct_count + a.wrong_count > 0 and a.score <= a.total_marks
      and a.score >= -a.total_marks and a.accuracy between 0 and 100 and a.total_marks > 0
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ), ranked as (
    select *, row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank
    from best where listed or user_id = v_uid
  ), stats as (
    select count(*)::int as total, round(avg(score), 2) as avg_score, max(score) as top_score from ranked
  ), me as (select * from ranked where user_id = v_uid limit 1),
  guest_rank as (
    select case when p_user_score is null or v_uid is not null then null
      else (select count(*)::int + 1 from ranked where score > least(greatest(p_user_score, -1000), 1000)) end as rank
  )
  select jsonb_build_object(
    'test_id', p_test_id, 'total_participants', (select total from stats),
    'avg_score', (select avg_score from stats), 'top_score', (select top_score from stats),
    'user_rank', coalesce((select rank from me), (select rank from guest_rank)),
    'user_percentile', case when (select total from stats) > 1
       and coalesce((select rank from me), (select rank from guest_rank)) is not null
      then round(((select total from stats) - coalesce((select rank from me), (select rank from guest_rank)))::numeric
        / ((select total from stats) - 1) * 100, 1) else null end,
    'toppers', coalesce((select jsonb_agg(jsonb_build_object(
        'rank', rank, 'display_name', display_name,
        'pass_type', public.pass_type_for_user(user_id),
        'contributor_role', public.contributor_role_for_user(user_id),
        'contributor_badge', public.contributor_badge_for_user(user_id),
        'score', score, 'total_marks', total_marks, 'accuracy', accuracy,
        'time_taken_seconds', time_taken_seconds, 'is_me', (v_uid is not null and user_id = v_uid)
      ) order by rank) from (select * from ranked where listed order by rank limit 10) t), '[]'::jsonb),
    'my_row', (select case when exists (select 1 from me) then jsonb_build_object(
        'rank', (select rank from me), 'display_name', (select display_name from me),
        'pass_type', public.pass_type_for_user(v_uid),
        'contributor_role', public.contributor_role_for_user(v_uid),
        'contributor_badge', public.contributor_badge_for_user(v_uid),
        'score', (select score from me), 'total_marks', (select total_marks from me),
        'accuracy', (select accuracy from me),
        'time_taken_seconds', (select time_taken_seconds from me), 'is_me', true) else null end)
  ) into v_result;
  return v_result;
end $$;
revoke all on function public.get_shift_leaderboard(text, numeric) from public;
grant execute on function public.get_shift_leaderboard(text, numeric) to anon, authenticated;

-- Group members, all-time, winners and All India rows.
create or replace function public.get_group_room(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare r public.group_rooms; m public.group_members;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null or r.id <> m.room_id then raise exception 'room not found for member'; end if;
  return jsonb_build_object(
    'room', to_jsonb(r),
    'members', coalesce((select jsonb_agg(jsonb_build_object(
        'id',gm.id,'display_name',gm.display_name,
        'pass_type',public.pass_type_for_user(gm.user_id),
        'contributor_role',public.contributor_role_for_user(gm.user_id),
        'contributor_badge',public.contributor_badge_for_user(gm.user_id),
        'is_host',gm.is_host,'ready',gm.ready,'notify_opt_out',gm.notify_opt_out,
        'joined_at',gm.joined_at)
        order by gm.joined_at) from public.group_members gm where gm.room_id=r.id),'[]'::jsonb),
    'attempts', coalesce((select jsonb_agg(to_jsonb(ga) order by ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc)
        from public.group_attempts ga where ga.room_id=r.id),'[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id',msg.id,'member_id',msg.member_id,'display_name',gm.display_name,'body',msg.body,
        'contributor_role',public.contributor_role_for_user(gm.user_id),
        'reactions',msg.reactions,'created_at',msg.created_at) order by msg.created_at)
        from (select * from public.group_messages where room_id=r.id order by created_at desc limit 100) msg
        join public.group_members gm on gm.id=msg.member_id),'[]'::jsonb),
    'all_time', coalesce((
      with winners as (
        select distinct on (ga.room_id) ga.room_id,
          coalesce(gm.user_id::text, gm.guest_key_hash) as identity,
          gm.display_name
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
          and (select count(*) from public.group_attempts x where x.room_id=ga.room_id) >= 2
        order by ga.room_id, ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc
      ), played as (
        select coalesce(gm.user_id::text, gm.guest_key_hash) as identity,
          (array_agg(gm.display_name order by ga.submitted_at desc))[1] as display_name,
          (array_agg(gm.user_id order by ga.submitted_at desc))[1] as user_id,
          count(distinct ga.room_id) as played, max(ga.score) as best_score,
          round(avg(ga.accuracy),1) as avg_accuracy
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
        group by 1
      )
      select jsonb_agg(jsonb_build_object(
          'identity',p.identity,'display_name',p.display_name,
          'pass_type',public.pass_type_for_user(p.user_id),
          'contributor_role',public.contributor_role_for_user(p.user_id),
          'contributor_badge',public.contributor_badge_for_user(p.user_id),
          'played',p.played,
          'wins',(select count(*) from winners w where w.identity=p.identity),
          'best_score',p.best_score,'avg_accuracy',p.avg_accuracy)
        order by (select count(*) from winners w where w.identity=p.identity) desc, p.best_score desc)
      from played p),'[]'::jsonb),
    'room_winners', coalesce((
      select jsonb_agg(jsonb_build_object('room_id',w.room_id,'code',w.code,'identity',w.identity,
          'display_name',w.display_name,
          'pass_type',public.pass_type_for_user(w.user_id),
          'contributor_role',public.contributor_role_for_user(w.user_id),
          'contributor_badge',public.contributor_badge_for_user(w.user_id),
          'created_at',w.created_at) order by w.created_at)
      from (
        select distinct on (ga.room_id) ga.room_id, gr.code, gr.created_at,
          coalesce(gm.user_id::text, gm.guest_key_hash) as identity, gm.display_name, gm.user_id
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
          and (select count(*) from public.group_attempts x where x.room_id=ga.room_id) >= 2
        order by ga.room_id, ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc
      ) w),'[]'::jsonb)
  );
end $$;

create or replace function public.get_group_all_india(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare m public.group_members; r public.group_rooms;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null or r.id <> m.room_id then raise exception 'room not found for member'; end if;
  return coalesce((
    with unified as (
      select identity, max(score) as best from (
        select 'u:'||user_id::text as identity, score from public.test_attempts where test_id=r.test_id
        union all
        select case when gm.user_id is not null then 'u:'||gm.user_id::text else 'g:'||gm.id::text end,
               ga.score
        from public.group_attempts ga join public.group_members gm on gm.id=ga.member_id
        where ga.room_id=r.id
      ) s group by identity
    ), total as (select count(*) as n from unified)
    select jsonb_agg(jsonb_build_object(
        'member_id', gm.id, 'display_name', gm.display_name,
        'pass_type', public.pass_type_for_user(gm.user_id),
        'contributor_role', public.contributor_role_for_user(gm.user_id),
        'contributor_badge', public.contributor_badge_for_user(gm.user_id),
        'score', ga.score,
        'ai_rank', 1 + (select count(*) from unified u where u.best > ga.score),
        'ai_total', (select n from total),
        'percentile', case when (select n from total) > 1
          then round(100.0 * (select count(*) from unified u where u.best < ga.score)
                     / ((select n from total) - 1), 1) else 100 end)
      order by ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc)
    from public.group_attempts ga
    join public.group_members gm on gm.id=ga.member_id
    where ga.room_id=r.id),'[]'::jsonb);
end $$;
revoke all on function public.get_group_room(text, uuid, text) from public;
grant execute on function public.get_group_room(text, uuid, text) to anon, authenticated;
revoke all on function public.get_group_all_india(text, uuid, text) from public;
grant execute on function public.get_group_all_india(text, uuid, text) to anon, authenticated;
