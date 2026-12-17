-- Help & Support hub (/support) — PREVIEW branch migration.
-- DO NOT apply to production until the user approves the preview and says live.
-- Adds: ticket number, category/smart fields, thread messages, guest tickets
-- (Payment + Account only, rate-limited), bell notification on admin reply.
-- Email notification is sent by the support-notify edge function, which the
-- admin UI calls after saving a reply (Resend, from RailwayPrep Support).

create sequence if not exists public.support_ticket_no_seq start with 1001;

alter table public.support_tickets
  add column if not exists ticket_no bigint,
  add column if not exists category text,
  add column if not exists issue_type text,
  add column if not exists payment_id text,
  add column if not exists amount numeric,
  add column if not exists meta jsonb,
  add column if not exists screenshot_url text;

update public.support_tickets
set ticket_no = nextval('public.support_ticket_no_seq')
where ticket_no is null;

alter table public.support_tickets
  alter column ticket_no set default nextval('public.support_ticket_no_seq');

create unique index if not exists support_tickets_ticket_no_key
  on public.support_tickets (ticket_no);

-- Thread messages (student <-> admin on the same ticket)
create table if not exists public.support_ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender text not null check (sender in ('student', 'admin')),
  body text not null,
  created_at timestamptz not null default now()
);
alter table public.support_ticket_messages enable row level security;

drop policy if exists support_msgs_student_read on public.support_ticket_messages;
create policy support_msgs_student_read on public.support_ticket_messages
  for select using (
    exists (select 1 from public.support_tickets t
            where t.id = ticket_id and t.user_id = auth.uid())
    or public.is_admin_jwt()
  );

drop policy if exists support_msgs_student_insert on public.support_ticket_messages;
create policy support_msgs_student_insert on public.support_ticket_messages
  for insert with check (
    sender = 'student'
    and exists (select 1 from public.support_tickets t
                where t.id = ticket_id and t.user_id = auth.uid() and t.status <> 'closed')
  );

drop policy if exists support_msgs_admin_all on public.support_ticket_messages;
create policy support_msgs_admin_all on public.support_ticket_messages
  for all using (public.is_admin_jwt()) with check (public.is_admin_jwt());

-- Student reply reopens the ticket for the admin inbox.
create or replace function public.support_student_reply_reopen()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.sender = 'student' then
    update public.support_tickets
    set status = 'open', updated_at = now()
    where id = new.ticket_id and status = 'answered';
  end if;
  return new;
end $$;
drop trigger if exists trg_support_student_reply_reopen on public.support_ticket_messages;
create trigger trg_support_student_reply_reopen
  after insert on public.support_ticket_messages
  for each row execute function public.support_student_reply_reopen();

-- Guest tickets: only Payment + Account categories, email required,
-- max 3 per email per day (checked in trigger; honeypot is client-side).
drop policy if exists support_tickets_guest_insert on public.support_tickets;
create policy support_tickets_guest_insert on public.support_tickets
  for insert to anon
  with check (
    user_id is null
    and category in ('payment', 'account')
    and email is not null and length(trim(email)) > 3
    and status = 'open'
  );

create or replace function public.support_guest_rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if new.user_id is null then
    select count(*) into n from public.support_tickets
    where user_id is null and lower(email) = lower(new.email)
      and created_at > now() - interval '1 day';
    if n >= 3 then
      raise exception 'Too many support tickets from this email today. Please email support@railwayprep.com.';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_support_guest_rate_limit on public.support_tickets;
create trigger trg_support_guest_rate_limit
  before insert on public.support_tickets
  for each row execute function public.support_guest_rate_limit();

-- Admin reply -> thread message + student bell notification.
-- (Email is sent separately by the support-notify edge function.)
create or replace function public.support_admin_reply_notify()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.admin_reply is not null
     and (old.admin_reply is distinct from new.admin_reply) then
    insert into public.support_ticket_messages (ticket_id, sender, body)
    values (new.id, 'admin', new.admin_reply);
    if new.user_id is not null then
      insert into public.user_notifications (user_id, kind, title, body, link)
      values (
        new.user_id, 'support_reply',
        'Reply on your ticket RP-' || coalesce(new.ticket_no::text, ''),
        left(new.admin_reply, 180),
        '/support'
      );
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_support_admin_reply_notify on public.support_tickets;
create trigger trg_support_admin_reply_notify
  after update of admin_reply on public.support_tickets
  for each row execute function public.support_admin_reply_notify();

-- Guest ticket creation RPC. A plain anon INSERT ... RETURNING would fail
-- RLS (anon has no SELECT policy, by design), so guests create through this
-- function and receive only their own ticket id/number back. Rate limit
-- trigger above still applies to the inserted row.
create or replace function public.create_guest_support_ticket(
  p_email text, p_subject text, p_message text, p_category text,
  p_issue_type text default null, p_payment_id text default null,
  p_amount numeric default null, p_meta jsonb default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.support_tickets;
begin
  if p_category not in ('payment', 'account') then
    raise exception 'Guest tickets are only for payment or account issues.';
  end if;
  if p_email is null or length(trim(p_email)) <= 3 or position('@' in p_email) = 0 then
    raise exception 'A valid email is required.';
  end if;
  if p_message is null or length(trim(p_message)) = 0 or length(p_message) > 5000 then
    raise exception 'Message is required (max 5000 characters).';
  end if;
  insert into public.support_tickets
    (user_id, email, subject, message, status, category, issue_type, payment_id, amount, meta)
  values
    (null, trim(p_email), left(coalesce(p_subject, 'Support request'), 200),
     p_message, 'open', p_category, p_issue_type, p_payment_id, p_amount, p_meta)
  returning * into r;
  return jsonb_build_object('id', r.id, 'ticket_no', r.ticket_no, 'subject', r.subject);
end $$;
revoke all on function public.create_guest_support_ticket(text,text,text,text,text,text,numeric,jsonb) from public;
grant execute on function public.create_guest_support_ticket(text,text,text,text,text,text,numeric,jsonb) to anon, authenticated;

-- service_role grants for the support-notify edge function: it reads the
-- ticket + thread and writes reply thread rows with the service key.
-- Without these grants it cannot read tickets when the DB is rebuilt from
-- migrations (bug found in live email test 2026-12-17; grant already
-- applied on the live DB, this keeps the repo migration in sync).
grant select, insert, update on public.support_tickets to service_role;
grant select, insert, update on public.support_ticket_messages to service_role;
