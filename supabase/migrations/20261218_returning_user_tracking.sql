-- Returning-user tracking (2026-12-18): additive only.
-- STATUS: PREPARED IN PREVIEW BRANCH — NOT APPLIED. Applying this to the
-- production Supabase project needs explicit owner approval. After applying,
-- set VITE_VISITOR_BACKEND=1 in the frontend build so visitor pings and the
-- exact admin metrics turn on.
--
-- Identity model: IP address is never identity (it changes with network and
-- is shared). Guests are recognised by a random first-party visitor UUID
-- stored in the browser only after analytics consent. Registered students
-- are recognised by account UUID. On login, visitor_ping links the visitor
-- row to auth.uid() so the same student is not counted as guest+registered.
-- Retention: visitor rows and daily activity older than 90 days are pruned
-- opportunistically on ping, matching user_activity_events retention.

create table if not exists public.visitor_identities (
  visitor_id uuid primary key,
  user_id uuid references public.profiles(id) on delete set null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count integer not null default 1,
  last_session_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists visitor_identities_last_seen_idx
  on public.visitor_identities (last_seen_at desc);
create index if not exists visitor_identities_user_idx
  on public.visitor_identities (user_id) where user_id is not null;

create table if not exists public.visitor_activity_days (
  visitor_id uuid not null references public.visitor_identities(visitor_id) on delete cascade,
  day date not null,
  user_id uuid references public.profiles(id) on delete set null,
  sessions integer not null default 0,
  pageviews integer not null default 0,
  last_page text,
  primary key (visitor_id, day)
);
create index if not exists visitor_activity_days_day_idx
  on public.visitor_activity_days (day desc);

alter table public.visitor_identities enable row level security;
alter table public.visitor_activity_days enable row level security;
-- No policies on purpose: direct table access denied for anon/authenticated.
-- Writes go through visitor_ping, reads through admin_returning_users.
revoke all on public.visitor_identities from anon, authenticated;
revoke all on public.visitor_activity_days from anon, authenticated;

create or replace function public.visitor_ping(
  p_visitor_id uuid,
  p_session_id uuid default null,
  p_page text default null
) returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_is_new_session boolean;
  v_page text := nullif(left(split_part(split_part(coalesce(p_page,''),'?',1),'#',1), 160), '');
begin
  if p_visitor_id is null then return; end if;
  -- Never track admin browsing as student traffic.
  if v_page = '/admin' or v_page like '/admin/%' then return; end if;
  -- Only link to a real profile; ignore stale/foreign auth ids.
  if v_uid is not null and not exists (select 1 from public.profiles where id = v_uid) then
    v_uid := null;
  end if;

  select (last_session_id is distinct from p_session_id)
    into v_is_new_session
    from public.visitor_identities
   where visitor_id = p_visitor_id;
  v_is_new_session := coalesce(v_is_new_session, true);

  insert into public.visitor_identities
    (visitor_id, user_id, first_seen_at, last_seen_at, visit_count, last_session_id)
  values (p_visitor_id, v_uid, now(), now(), 1, p_session_id)
  on conflict (visitor_id) do update set
    last_seen_at = now(),
    visit_count = public.visitor_identities.visit_count
      + case when v_is_new_session then 1 else 0 end,
    last_session_id = coalesce(excluded.last_session_id, public.visitor_identities.last_session_id),
    -- Link guest -> account once; never unlink or steal another account.
    user_id = coalesce(public.visitor_identities.user_id, excluded.user_id);

  insert into public.visitor_activity_days
    (visitor_id, day, user_id, sessions, pageviews, last_page)
  values (p_visitor_id, v_today, v_uid,
          case when v_is_new_session then 1 else 0 end, 1, v_page)
  on conflict (visitor_id, day) do update set
    sessions = public.visitor_activity_days.sessions
      + case when v_is_new_session then 1 else 0 end,
    pageviews = public.visitor_activity_days.pageviews + 1,
    user_id = coalesce(public.visitor_activity_days.user_id, excluded.user_id),
    last_page = coalesce(excluded.last_page, public.visitor_activity_days.last_page);

  -- 90-day retention, pruned for this visitor only (cheap, indexed).
  delete from public.visitor_activity_days
   where visitor_id = p_visitor_id and day < v_today - 90;
  delete from public.visitor_identities
   where last_seen_at < now() - interval '90 days'
     and visitor_id <> p_visitor_id;
end $$;
revoke all on function public.visitor_ping(uuid, uuid, text) from public;
grant execute on function public.visitor_ping(uuid, uuid, text) to anon, authenticated;

-- Exact New vs Returning metrics for the admin view.
-- Guest = visitor rows never linked to an account. Registered = account
-- activity (user_activity_events) with profile creation marking "new".
create or replace function public.admin_returning_users()
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_result jsonb := '{}'::jsonb;
  v_guest jsonb := '{}'::jsonb;
  v_registered jsonb := '{}'::jsonb;
  w record;
  v_start timestamptz;
  v_start_day date;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  for w in
    select * from (values ('today', 1), ('d7', 7), ('d28', 28)) as t(key, days)
  loop
    v_start_day := (now() at time zone 'Asia/Kolkata')::date - (w.days - 1);
    v_start := (v_start_day::timestamp at time zone 'Asia/Kolkata');

    v_guest := v_guest || jsonb_build_object(w.key, jsonb_build_object(
      'new', (
        select count(*) from public.visitor_identities vi
         where vi.user_id is null
           and (vi.first_seen_at at time zone 'Asia/Kolkata')::date >= v_start_day
           and exists (select 1 from public.visitor_activity_days d
                        where d.visitor_id = vi.visitor_id and d.day >= v_start_day)
      ),
      'returning', (
        select count(*) from public.visitor_identities vi
         where vi.user_id is null
           and (vi.first_seen_at at time zone 'Asia/Kolkata')::date < v_start_day
           and exists (select 1 from public.visitor_activity_days d
                        where d.visitor_id = vi.visitor_id and d.day >= v_start_day)
      )
    ));

    v_registered := v_registered || jsonb_build_object(w.key, jsonb_build_object(
      'new', (
        select count(*) from public.profiles p where p.created_at >= v_start
      ),
      'returning', (
        select count(distinct e.user_id)
          from public.user_activity_events e
          join public.profiles p on p.id = e.user_id
         where e.created_at >= v_start and p.created_at < v_start
      ),
      'active', (
        select count(distinct x.user_id) from (
          select e.user_id from public.user_activity_events e where e.created_at >= v_start
          union
          select p.id from public.profiles p where p.created_at >= v_start
        ) x
      )
    ));
  end loop;

  v_result := jsonb_build_object(
    'guest', v_guest,
    'registered', v_registered,
    'generated_at', now()
  );
  return v_result;
end $$;
revoke all on function public.admin_returning_users() from public, anon;
grant execute on function public.admin_returning_users() to authenticated;
