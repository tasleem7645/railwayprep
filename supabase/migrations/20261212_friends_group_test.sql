-- Friends Group Test: private rooms, live-together or async, group
-- leaderboard, question-wise compare, chat/reactions, rematch, winner
-- history / all-time leaderboard. Access only through SECURITY DEFINER
-- RPCs that verify membership (auth uid or guest secret token hash).
-- Tables have RLS enabled and no direct anon/authenticated policies.

create table if not exists public.group_rooms (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null default gen_random_uuid(),
  code text not null unique,
  test_id text not null,
  test_title text not null,
  test_exam text not null default 'RRB',
  total_questions integer not null default 0,
  duration_minutes integer not null default 60,
  max_marks numeric not null default 0,
  mode text not null default 'async' check (mode in ('live','async')),
  status text not null default 'lobby' check (status in ('lobby','live','finished')),
  starts_at timestamptz,
  deadline_at timestamptz,
  deadline_hours integer not null default 24,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.group_rooms(id) on delete cascade,
  user_id uuid,
  display_name text not null,
  guest_key_hash text,
  token_hash text not null,
  is_host boolean not null default false,
  ready boolean not null default false,
  joined_at timestamptz not null default now()
);
create index if not exists group_members_room_idx on public.group_members(room_id);
create index if not exists group_members_guest_idx on public.group_members(guest_key_hash);
create table if not exists public.group_attempts (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.group_rooms(id) on delete cascade,
  member_id uuid not null references public.group_members(id) on delete cascade,
  score numeric not null default 0,
  accuracy numeric not null default 0,
  correct_count integer not null default 0,
  wrong_count integer not null default 0,
  skipped_count integer not null default 0,
  time_taken_seconds integer not null default 0,
  answers_json jsonb not null default '{}'::jsonb,
  subject_stats jsonb not null default '{}'::jsonb,
  question_status jsonb not null default '[]'::jsonb,
  submitted_at timestamptz not null default now(),
  unique(room_id, member_id)
);
create table if not exists public.group_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.group_rooms(id) on delete cascade,
  member_id uuid not null references public.group_members(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists group_messages_room_idx on public.group_messages(room_id, created_at);

alter table public.group_rooms enable row level security;
alter table public.group_members enable row level security;
alter table public.group_attempts enable row level security;
alter table public.group_messages enable row level security;
revoke all on public.group_rooms, public.group_members, public.group_attempts, public.group_messages from anon, authenticated;

create or replace function public.group_hash(p text) returns text
language sql immutable as $$ select encode(sha256(coalesce(p,'')::bytea),'hex') $$;

create or replace function public.group_member_ok(p_member_id uuid, p_token text)
returns public.group_members language plpgsql security definer set search_path=public as $$
declare m public.group_members;
begin
  select * into m from public.group_members where id=p_member_id;
  if m.id is null then raise exception 'member not found'; end if;
  if m.token_hash = public.group_hash(p_token) then return m; end if;
  if auth.uid() is not null and m.user_id = auth.uid() then return m; end if;
  raise exception 'not a group member';
end $$;

create or replace function public.create_group_room(
  p_name text, p_guest_key text, p_test_id text, p_test_title text, p_test_exam text,
  p_total_questions integer, p_duration_minutes integer, p_max_marks numeric,
  p_mode text, p_deadline_hours integer default 24)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.group_rooms; m public.group_members; v_token text := gen_random_uuid()::text;
  v_code text; i int := 0;
begin
  if char_length(trim(coalesce(p_name,''))) < 1 then raise exception 'name required'; end if;
  if (select count(*) from public.group_members gm join public.group_rooms gr on gr.id=gm.room_id
      where gm.guest_key_hash=public.group_hash(p_guest_key) and gm.is_host
        and gr.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'too many rooms, please wait'; end if;
  loop
    v_code := 'RP-' || upper(substr(md5(gen_random_uuid()::text),1,6));
    exit when not exists (select 1 from public.group_rooms where code=v_code);
    i := i+1; if i>20 then raise exception 'code generation failed'; end if;
  end loop;
  insert into public.group_rooms(code,test_id,test_title,test_exam,total_questions,duration_minutes,max_marks,mode,deadline_hours,deadline_at)
  values (v_code,p_test_id,left(p_test_title,200),left(coalesce(p_test_exam,'RRB'),80),
    greatest(coalesce(p_total_questions,0),0),greatest(coalesce(p_duration_minutes,60),1),
    greatest(coalesce(p_max_marks,0),0),case when p_mode='live' then 'live' else 'async' end,
    least(greatest(coalesce(p_deadline_hours,24),1),168),
    case when p_mode='live' then null else now() + make_interval(hours=>least(greatest(coalesce(p_deadline_hours,24),1),168)) end)
  returning * into r;
  insert into public.group_members(room_id,user_id,display_name,guest_key_hash,token_hash,is_host,ready)
  values (r.id,auth.uid(),left(trim(p_name),40),public.group_hash(p_guest_key),public.group_hash(v_token),true,true)
  returning * into m;
  return jsonb_build_object('room',to_jsonb(r),'member_id',m.id,'token',v_token);
end $$;

create or replace function public.join_group_room(p_code text, p_name text, p_guest_key text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.group_rooms; m public.group_members; v_token text := gen_random_uuid()::text;
begin
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null then raise exception 'room not found'; end if;
  if r.deadline_at is not null and r.deadline_at < now() then raise exception 'room deadline has passed'; end if;
  select * into m from public.group_members where room_id=r.id
    and ((auth.uid() is not null and user_id=auth.uid())
      or (p_guest_key is not null and guest_key_hash=public.group_hash(p_guest_key)))
    order by joined_at limit 1;
  if m.id is not null then
    update public.group_members set token_hash=public.group_hash(v_token),
      display_name=case when char_length(trim(coalesce(p_name,'')))>0 then left(trim(p_name),40) else display_name end,
      user_id=coalesce(user_id,auth.uid())
    where id=m.id returning * into m;
  else
    if char_length(trim(coalesce(p_name,''))) < 1 then raise exception 'name required'; end if;
    if (select count(*) from public.group_members where room_id=r.id) >= 50 then raise exception 'room is full'; end if;
    insert into public.group_members(room_id,user_id,display_name,guest_key_hash,token_hash)
    values (r.id,auth.uid(),left(trim(p_name),40),public.group_hash(p_guest_key),public.group_hash(v_token))
    returning * into m;
  end if;
  return jsonb_build_object('room',to_jsonb(r),'member_id',m.id,'token',v_token);
end $$;

create or replace function public.get_group_room(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.group_rooms; m public.group_members;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null or r.id <> m.room_id then raise exception 'room not found for member'; end if;
  return jsonb_build_object(
    'room', to_jsonb(r),
    'members', coalesce((select jsonb_agg(jsonb_build_object(
        'id',gm.id,'display_name',gm.display_name,'is_host',gm.is_host,'ready',gm.ready,'notify_opt_out',gm.notify_opt_out,'joined_at',gm.joined_at)
        order by gm.joined_at) from public.group_members gm where gm.room_id=r.id),'[]'::jsonb),
    'attempts', coalesce((select jsonb_agg(to_jsonb(ga) order by ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc)
        from public.group_attempts ga where ga.room_id=r.id),'[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id',msg.id,'member_id',msg.member_id,'display_name',gm.display_name,'body',msg.body,
        'reactions',msg.reactions,'created_at',msg.created_at) order by msg.created_at)
        from (select * from public.group_messages where room_id=r.id order by created_at desc limit 100) msg
        join public.group_members gm on gm.id=msg.member_id),'[]'::jsonb),
    -- All-time across this group (rematch chain): wins, played, best score.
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
          count(distinct ga.room_id) as played, max(ga.score) as best_score,
          round(avg(ga.accuracy),1) as avg_accuracy
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
        group by 1
      )
      select jsonb_agg(jsonb_build_object(
          'identity',p.identity,'display_name',p.display_name,'played',p.played,
          'wins',(select count(*) from winners w where w.identity=p.identity),
          'best_score',p.best_score,'avg_accuracy',p.avg_accuracy)
        order by (select count(*) from winners w where w.identity=p.identity) desc, p.best_score desc)
      from played p),'[]'::jsonb),
    -- Winner of every finished room in this group, oldest first (streaks).
    'room_winners', coalesce((
      select jsonb_agg(jsonb_build_object('room_id',w.room_id,'code',w.code,'identity',w.identity,
          'display_name',w.display_name,'created_at',w.created_at) order by w.created_at)
      from (
        select distinct on (ga.room_id) ga.room_id, gr.code, gr.created_at,
          coalesce(gm.user_id::text, gm.guest_key_hash) as identity, gm.display_name
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
          and (select count(*) from public.group_attempts x where x.room_id=ga.room_id) >= 2
        order by ga.room_id, ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc
      ) w),'[]'::jsonb)
  );
end $$;

create or replace function public.set_group_ready(p_member_id uuid, p_token text, p_ready boolean)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members;
begin
  m := public.group_member_ok(p_member_id,p_token);
  update public.group_members set ready=coalesce(p_ready,true) where id=m.id;
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.start_group_room(p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; r public.group_rooms;
begin
  m := public.group_member_ok(p_member_id,p_token);
  if not m.is_host then raise exception 'only the host can start'; end if;
  update public.group_rooms set status='live',
    starts_at=case when mode='live' then now() + interval '15 seconds' else starts_at end,
    deadline_at=case when mode='async' then now() + make_interval(hours=>deadline_hours) else deadline_at end
  where id=m.room_id returning * into r;
  return jsonb_build_object('room',to_jsonb(r));
end $$;

create or replace function public.submit_group_attempt(
  p_member_id uuid, p_token text, p_score numeric, p_accuracy numeric,
  p_correct integer, p_wrong integer, p_skipped integer, p_time_taken integer,
  p_answers jsonb, p_subject_stats jsonb, p_question_status jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; r public.group_rooms; a public.group_attempts;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where id=m.room_id;
  if r.deadline_at is not null and r.deadline_at < now() then raise exception 'room deadline has passed'; end if;
  if r.mode='live' and r.status='lobby' then raise exception 'host has not started the test yet'; end if;
  if p_score < 0 or p_score > r.max_marks + 1 then raise exception 'invalid score'; end if;
  insert into public.group_attempts(room_id,member_id,score,accuracy,correct_count,wrong_count,skipped_count,
    time_taken_seconds,answers_json,subject_stats,question_status)
  values (r.id,m.id,p_score,least(greatest(coalesce(p_accuracy,0),0),100),
    greatest(coalesce(p_correct,0),0),greatest(coalesce(p_wrong,0),0),greatest(coalesce(p_skipped,0),0),
    greatest(coalesce(p_time_taken,0),0),coalesce(p_answers,'{}'::jsonb),
    coalesce(p_subject_stats,'{}'::jsonb),coalesce(p_question_status,'[]'::jsonb))
  on conflict (room_id,member_id) do nothing
  returning * into a;
  if a.id is null then raise exception 'attempt already submitted for this room'; end if;
  return jsonb_build_object('attempt',to_jsonb(a));
end $$;

create or replace function public.send_group_message(p_member_id uuid, p_token text, p_body text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; msg public.group_messages;
begin
  m := public.group_member_ok(p_member_id,p_token);
  if (select count(*) from public.group_messages where member_id=m.id and created_at > now() - interval '1 minute') >= 20
    then raise exception 'sending too fast'; end if;
  insert into public.group_messages(room_id,member_id,body)
  values (m.room_id,m.id,left(trim(p_body),500)) returning * into msg;
  return jsonb_build_object('message',to_jsonb(msg));
end $$;

create or replace function public.react_group_message(p_member_id uuid, p_token text, p_message_id uuid, p_emoji text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; msg public.group_messages; arr jsonb;
begin
  m := public.group_member_ok(p_member_id,p_token);
  if p_emoji not in ('👏','🔥','😄','💪','🎉') then raise exception 'invalid reaction'; end if;
  select * into msg from public.group_messages where id=p_message_id and room_id=m.room_id;
  if msg.id is null then raise exception 'message not found'; end if;
  arr := coalesce(msg.reactions -> p_emoji,'[]'::jsonb);
  if arr ? m.id::text then
    arr := coalesce((select jsonb_agg(x) from jsonb_array_elements_text(arr) x where x <> m.id::text),'[]'::jsonb);
  else
    arr := arr || to_jsonb(m.id::text);
  end if;
  update public.group_messages set reactions=jsonb_set(reactions, array[p_emoji], arr)
    where id=msg.id returning * into msg;
  return jsonb_build_object('reactions',msg.reactions);
end $$;

create or replace function public.rematch_group_room(p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; old public.group_rooms; r public.group_rooms;
  nm public.group_members; v_token text := gen_random_uuid()::text; v_code text; i int := 0;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into old from public.group_rooms where id=m.room_id;
  loop
    v_code := 'RP-' || upper(substr(md5(gen_random_uuid()::text),1,6));
    exit when not exists (select 1 from public.group_rooms where code=v_code);
    i := i+1; if i>20 then raise exception 'code generation failed'; end if;
  end loop;
  insert into public.group_rooms(group_id,code,test_id,test_title,test_exam,total_questions,
    duration_minutes,max_marks,mode,deadline_hours,deadline_at)
  values (old.group_id,v_code,old.test_id,old.test_title,old.test_exam,old.total_questions,
    old.duration_minutes,old.max_marks,old.mode,old.deadline_hours,
    case when old.mode='live' then null else now() + make_interval(hours=>old.deadline_hours) end)
  returning * into r;
  insert into public.group_members(room_id,user_id,display_name,guest_key_hash,token_hash,is_host,ready)
  values (r.id,m.user_id,m.display_name,m.guest_key_hash,public.group_hash(v_token),true,true)
  returning * into nm;
  return jsonb_build_object('room',to_jsonb(r),'member_id',nm.id,'token',v_token);
end $$;

create or replace function public.my_group_history(p_guest_key text)
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  return coalesce((
    select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (
      select gr.code, gr.test_title, gr.test_exam, gr.mode, gr.created_at, gr.deadline_at,
        (select count(*) from public.group_members gm2 where gm2.room_id=gr.id) as members,
        (select count(*) from public.group_attempts ga2 where ga2.room_id=gr.id) as submitted,
        ga.score as my_score,
        case when ga.id is null then null else
          (select count(*)+1 from public.group_attempts ga3 where ga3.room_id=gr.id
             and (ga3.score > ga.score or (ga3.score=ga.score and ga3.accuracy > ga.accuracy)
                  or (ga3.score=ga.score and ga3.accuracy=ga.accuracy and ga3.time_taken_seconds < ga.time_taken_seconds)))
        end as my_rank,
        (select gm4.display_name from public.group_attempts ga4
           join public.group_members gm4 on gm4.id=ga4.member_id
           where ga4.room_id=gr.id
           order by ga4.score desc, ga4.accuracy desc, ga4.time_taken_seconds asc limit 1) as winner_name
      from public.group_members gm
      join public.group_rooms gr on gr.id=gm.room_id
      left join public.group_attempts ga on ga.room_id=gr.id and ga.member_id=gm.id
      where (auth.uid() is not null and gm.user_id=auth.uid())
         or (p_guest_key is not null and gm.guest_key_hash=public.group_hash(p_guest_key))
      order by gr.created_at desc limit 30
    ) x),'[]'::jsonb);
end $$;

revoke all on function public.group_hash(text), public.group_member_ok(uuid,text) from anon, authenticated, public;
grant execute on function
  public.create_group_room(text,text,text,text,text,integer,integer,numeric,text,integer),
  public.join_group_room(text,text,text),
  public.get_group_room(text,uuid,text),
  public.set_group_ready(uuid,text,boolean),
  public.start_group_room(uuid,text),
  public.submit_group_attempt(uuid,text,numeric,numeric,integer,integer,integer,integer,jsonb,jsonb,jsonb),
  public.send_group_message(uuid,text,text),
  public.react_group_message(uuid,text,uuid,text),
  public.rematch_group_room(uuid,text),
  public.my_group_history(text)
to anon, authenticated;

-- All India rank of each group member for this test: unified best scores
-- from test_attempts (all students) + this room's group attempts.
create or replace function public.get_group_all_india(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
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
        'member_id', gm.id, 'display_name', gm.display_name, 'score', ga.score,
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
revoke all on function public.get_group_all_india(text,uuid,text) from public;
grant execute on function public.get_group_all_india(text,uuid,text) to anon, authenticated;

-- Friend-attempt notifications: 'your friend attempted X, beat him' with
-- score + attempt-same-test CTA. Opt-out per member and per profile,
-- throttled (max 5 group notifications per recipient per hour, one per
-- attempt per recipient).
alter table public.group_members add column if not exists notify_opt_out boolean not null default false;
alter table public.profiles add column if not exists group_notifications boolean not null default true;
create table if not exists public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null default 'info',
  title text not null,
  body text not null default '',
  link text,
  dedupe_key text unique,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists user_notifications_user_idx on public.user_notifications(user_id, created_at desc);
alter table public.user_notifications enable row level security;
drop policy if exists user_notifications_own_select on public.user_notifications;
create policy user_notifications_own_select on public.user_notifications
  for select to authenticated using (user_id = auth.uid());
drop policy if exists user_notifications_own_update on public.user_notifications;
create policy user_notifications_own_update on public.user_notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, update on public.user_notifications to authenticated;

create or replace function public.set_group_notify(p_member_id uuid, p_token text, p_enabled boolean)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members;
begin
  m := public.group_member_ok(p_member_id,p_token);
  update public.group_members set notify_opt_out = not coalesce(p_enabled,true) where id=m.id;
  if m.user_id is not null then
    update public.profiles set group_notifications = coalesce(p_enabled,true) where id=m.user_id;
  end if;
  return jsonb_build_object('ok',true,'enabled',coalesce(p_enabled,true));
end $$;
revoke all on function public.set_group_notify(uuid,text,boolean) from public;
grant execute on function public.set_group_notify(uuid,text,boolean) to anon, authenticated;

-- Re-create submit with notification fan-out.
create or replace function public.submit_group_attempt(
  p_member_id uuid, p_token text, p_score numeric, p_accuracy numeric,
  p_correct integer, p_wrong integer, p_skipped integer, p_time_taken integer,
  p_answers jsonb, p_subject_stats jsonb, p_question_status jsonb)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; r public.group_rooms; a public.group_attempts;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where id=m.room_id;
  if r.deadline_at is not null and r.deadline_at < now() then raise exception 'room deadline has passed'; end if;
  if r.mode='live' and r.status='lobby' then raise exception 'host has not started the test yet'; end if;
  if p_score < 0 or p_score > r.max_marks + 1 then raise exception 'invalid score'; end if;
  insert into public.group_attempts(room_id,member_id,score,accuracy,correct_count,wrong_count,skipped_count,
    time_taken_seconds,answers_json,subject_stats,question_status)
  values (r.id,m.id,p_score,least(greatest(coalesce(p_accuracy,0),0),100),
    greatest(coalesce(p_correct,0),0),greatest(coalesce(p_wrong,0),0),greatest(coalesce(p_skipped,0),0),
    greatest(coalesce(p_time_taken,0),0),coalesce(p_answers,'{}'::jsonb),
    coalesce(p_subject_stats,'{}'::jsonb),coalesce(p_question_status,'[]'::jsonb))
  on conflict (room_id,member_id) do nothing
  returning * into a;
  if a.id is null then raise exception 'attempt already submitted for this room'; end if;
  -- Notify other logged-in members (opt-out + throttle respected).
  insert into public.user_notifications(user_id,kind,title,body,link,dedupe_key)
  select gm.user_id, 'group_attempt',
    'Your friend '||m.display_name||' attempted '||r.test_title,
    m.display_name||' scored '||p_score||' marks ('||round(p_accuracy)||'% accuracy). Beat him — attempt the same test in your group room.',
    '/group-test?room='||r.code,
    'group_attempt:'||a.id::text||':'||gm.user_id::text
  from public.group_members gm
  left join public.profiles p on p.id=gm.user_id
  where gm.room_id=r.id and gm.id <> m.id and gm.user_id is not null
    and not gm.notify_opt_out
    and coalesce(p.group_notifications,true)
    and (select count(*) from public.user_notifications un
         where un.user_id=gm.user_id and un.kind='group_attempt'
           and un.created_at > now() - interval '1 hour') < 5
  on conflict (dedupe_key) do nothing;
  return jsonb_build_object('attempt',to_jsonb(a));
end $$;
