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
