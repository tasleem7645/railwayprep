-- Admin add-ons sequence: notifications, telegram queue, question bank,
-- presence/revenue, mock builder, banner schedule, coupons, support,
-- leaderboard control, activity log. Admin = JWT email (existing pattern).
create or replace function public.is_admin_jwt() returns boolean language sql stable as $$
  select coalesce((auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com', false)
$$;

-- 1 Notifications
create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null default '', link text,
  segment text not null default 'all', -- all | exam preference value
  active boolean not null default true,
  created_at timestamptz not null default now(), created_by uuid
);
create table if not exists public.notification_reads (
  user_id uuid not null, notification_id uuid not null references public.admin_notifications(id) on delete cascade,
  read_at timestamptz not null default now(), primary key(user_id, notification_id)
);
-- 2 Telegram queue
create table if not exists public.telegram_queue (
  id uuid primary key default gen_random_uuid(),
  channel text not null default '@RailwayPrep_Official',
  message text not null, status text not null default 'queued' check(status in ('queued','sent','failed')),
  result jsonb, created_at timestamptz not null default now(), sent_at timestamptz, created_by uuid
);
-- 3 Question bank admin additions/overrides
create table if not exists public.question_bank_admin (
  id uuid primary key default gen_random_uuid(),
  exam text not null default 'RRB', subject text not null default 'General',
  chapter text not null default '', topic text not null default '',
  question text not null, options jsonb not null default '[]'::jsonb,
  correct_index integer not null default 0, explanation text not null default '',
  status text not null default 'active' check(status in ('active','hidden','draft')),
  source_ref text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
-- 4 Presence
create table if not exists public.user_presence (
  user_id uuid primary key, last_seen timestamptz not null default now(), page text
);
-- 5 Builder / schedule / coupons
create table if not exists public.custom_mock_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null, exam text not null default 'RRB ALP',
  question_ids jsonb not null default '[]'::jsonb, duration_minutes integer not null default 60,
  status text not null default 'draft' check(status in ('draft','published')),
  created_at timestamptz not null default now(), created_by uuid
);
create table if not exists public.banner_schedule (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null default '', link text,
  starts_at timestamptz not null default now(), ends_at timestamptz,
  active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.coupons (
  code text primary key, kind text not null default 'free_days' check(kind in ('free_days','points','discount')),
  value integer not null default 7, max_uses integer, used_count integer not null default 0,
  expires_at timestamptz, active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.coupon_redemptions (
  user_id uuid not null, code text not null references public.coupons(code),
  redeemed_at timestamptz not null default now(), primary key(user_id, code)
);
-- 6 Support, leaderboard control, activity
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid, email text, subject text not null, message text not null,
  status text not null default 'open' check(status in ('open','answered','closed')),
  admin_reply text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.leaderboard_exclusions (
  user_id uuid primary key, reason text, created_at timestamptz not null default now()
);
create table if not exists public.admin_activity_log (
  id uuid primary key default gen_random_uuid(),
  action text not null, detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), actor uuid
);

do $$ declare t text; begin
  foreach t in array array['admin_notifications','notification_reads','telegram_queue','question_bank_admin','user_presence','custom_mock_tests','banner_schedule','coupons','coupon_redemptions','support_tickets','leaderboard_exclusions','admin_activity_log']
  loop execute format('alter table public.%I enable row level security', t); end loop;
end $$;

-- Policies (drop+create for idempotence)
drop policy if exists notif_read on public.admin_notifications;
create policy notif_read on public.admin_notifications for select using (active or public.is_admin_jwt());
drop policy if exists notif_admin on public.admin_notifications;
create policy notif_admin on public.admin_notifications for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists nread_own on public.notification_reads;
create policy nread_own on public.notification_reads for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
drop policy if exists tg_admin on public.telegram_queue;
create policy tg_admin on public.telegram_queue for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists qb_read on public.question_bank_admin;
create policy qb_read on public.question_bank_admin for select using (status='active' or public.is_admin_jwt());
drop policy if exists qb_admin on public.question_bank_admin;
create policy qb_admin on public.question_bank_admin for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists presence_own on public.user_presence;
create policy presence_own on public.user_presence for all using (auth.uid()=user_id or public.is_admin_jwt()) with check (auth.uid()=user_id);
drop policy if exists mock_read on public.custom_mock_tests;
create policy mock_read on public.custom_mock_tests for select using (status='published' or public.is_admin_jwt());
drop policy if exists mock_admin on public.custom_mock_tests;
create policy mock_admin on public.custom_mock_tests for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists banner_read on public.banner_schedule;
create policy banner_read on public.banner_schedule for select using ((active and starts_at<=now() and (ends_at is null or ends_at>now())) or public.is_admin_jwt());
drop policy if exists banner_admin on public.banner_schedule;
create policy banner_admin on public.banner_schedule for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists coupon_admin on public.coupons;
create policy coupon_admin on public.coupons for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists redemption_own on public.coupon_redemptions;
create policy redemption_own on public.coupon_redemptions for select using (auth.uid()=user_id or public.is_admin_jwt());
drop policy if exists support_own on public.support_tickets;
create policy support_own on public.support_tickets for select using (auth.uid()=user_id or public.is_admin_jwt());
drop policy if exists support_insert on public.support_tickets;
create policy support_insert on public.support_tickets for insert with check (auth.uid()=user_id);
drop policy if exists support_admin on public.support_tickets;
create policy support_admin on public.support_tickets for update using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists lbex_admin on public.leaderboard_exclusions;
create policy lbex_admin on public.leaderboard_exclusions for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());
drop policy if exists log_admin on public.admin_activity_log;
create policy log_admin on public.admin_activity_log for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());

grant select on public.admin_notifications, public.question_bank_admin, public.custom_mock_tests, public.banner_schedule to anon, authenticated;
grant insert, update, delete on public.admin_notifications, public.telegram_queue, public.question_bank_admin, public.custom_mock_tests, public.banner_schedule, public.coupons, public.leaderboard_exclusions, public.admin_activity_log to authenticated;
grant select, insert, update, delete on public.notification_reads, public.user_presence to authenticated;
grant select on public.coupon_redemptions, public.support_tickets, public.telegram_queue, public.coupons, public.leaderboard_exclusions, public.admin_activity_log to authenticated;
grant insert, update on public.support_tickets to authenticated;

create or replace function public.log_admin(p_action text, p_detail jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path=public as $$
begin insert into admin_activity_log(action, detail, actor) values(p_action, coalesce(p_detail,'{}'::jsonb), auth.uid()); end $$;

create or replace function public.admin_send_notification(p_title text, p_body text, p_link text, p_segment text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare n admin_notifications;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  insert into admin_notifications(title,body,link,segment,created_by)
  values(trim(p_title),coalesce(p_body,''),nullif(p_link,''),coalesce(nullif(p_segment,''),'all'),auth.uid()) returning * into n;
  perform public.log_admin('send_notification', jsonb_build_object('id',n.id,'segment',n.segment));
  return to_jsonb(n);
end $$;

create or replace function public.heartbeat(p_page text default null)
returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then return; end if;
  insert into user_presence(user_id,last_seen,page) values(auth.uid(),now(),p_page)
  on conflict(user_id) do update set last_seen=now(), page=excluded.page;
end $$;

create or replace function public.admin_live_stats()
returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb; day_start timestamptz := date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select jsonb_build_object(
    'live_students_15m',(select count(*) from user_presence where last_seen>now()-interval '15 minutes'),
    'active_today',(select count(*) from user_presence where last_seen>=day_start),
    'tests_today',(select count(*) from test_attempts where created_at>=day_start),
    'revenue_today_inr',coalesce((select sum(amount) from pass_pro_payments where status in('approved','verified') and created_at>=day_start),0),
    'revenue_total_inr',coalesce((select sum(amount) from pass_pro_payments where status in('approved','verified')),0),
    'new_users_today',(select count(*) from profiles where created_at>=day_start),
    'open_support',(select count(*) from support_tickets where status='open'),
    'queued_telegram',(select count(*) from telegram_queue where status='queued')
  ) into r; return r;
end $$;

create or replace function public.admin_student_profile(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select jsonb_build_object(
    'profile',(select to_jsonb(p) from profiles p where p.id=p_user_id),
    'attempts',(select count(*) from test_attempts where user_id=p_user_id),
    'recent_attempts',coalesce((select jsonb_agg(x) from (select test_id,score,total_marks,accuracy,created_at from test_attempts where user_id=p_user_id order by created_at desc limit 10) x),'[]'::jsonb),
    'points',coalesce((select sum(delta) from points_ledger where user_id=p_user_id),0),
    'payments',coalesce((select jsonb_agg(x) from (select amount,status,plan_key,created_at from pass_pro_payments where user_id=p_user_id order by created_at desc limit 10) x),'[]'::jsonb)
  ) into r; return r;
end $$;

create or replace function public.redeem_coupon(p_code text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare c coupons; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'login required'; end if;
  select * into c from coupons where upper(code)=upper(trim(p_code)) and active
    and (expires_at is null or expires_at>now()) and (max_uses is null or used_count<max_uses) for update;
  if not found then raise exception 'invalid or expired coupon'; end if;
  if exists(select 1 from coupon_redemptions where user_id=uid and code=c.code) then raise exception 'coupon already used'; end if;
  insert into coupon_redemptions(user_id,code) values(uid,c.code);
  update coupons set used_count=used_count+1 where code=c.code;
  if c.kind='free_days' then
    update profiles set is_pass_pro=true,
      pass_pro_expires_at=greatest(coalesce(pass_pro_expires_at,now()),now())+make_interval(days=>c.value),
      pass_source='points' where id=uid;
  elsif c.kind='points' then
    insert into points_ledger(user_id,delta,reason,ref_id) values(uid,c.value,'coupon',c.code);
  end if;
  return jsonb_build_object('ok',true,'kind',c.kind,'value',c.value);
end $$;

create or replace function public.admin_daily_report()
returns jsonb language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  return jsonb_build_object('date',(now() at time zone 'Asia/Kolkata')::date,
    'live',public.admin_live_stats(),'dashboard',public.admin_dashboard_stats(),
    'recent_activity',coalesce((select jsonb_agg(x) from (select action,detail,created_at from admin_activity_log order by created_at desc limit 20) x),'[]'::jsonb));
end $$;

revoke all on function public.admin_send_notification(text,text,text,text), public.admin_live_stats(), public.admin_student_profile(uuid), public.admin_daily_report(), public.log_admin(text,jsonb) from public, anon;
grant execute on function public.admin_send_notification(text,text,text,text), public.admin_live_stats(), public.admin_student_profile(uuid), public.admin_daily_report(), public.log_admin(text,jsonb) to authenticated;
revoke all on function public.heartbeat(text), public.redeem_coupon(text) from public, anon;
grant execute on function public.heartbeat(text), public.redeem_coupon(text) to authenticated;

-- Leaderboard control enforcement: excluded users never appear.
do $$
declare def text;
begin
  select pg_get_functiondef(oid) into def from pg_proc
   where pronamespace='public'::regnamespace and proname='get_leaderboard';
  if def is not null and def not like '%leaderboard_exclusions%' then
    def := replace(def, 'where p.leaderboard_opt_in = true',
      'where p.leaderboard_opt_in = true and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id)');
    execute def;
  end if;
end $$;
