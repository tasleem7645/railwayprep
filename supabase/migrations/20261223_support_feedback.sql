-- Support + Feedback batch (23 Dec 2026) — PREVIEW migration.
-- DO NOT apply to production until the user approves the preview and says live.
-- Frontend is preview-safe without it (feedback falls back to a feedback
-- ticket, satisfaction to a thread message, screenshot to compressed image
-- on the ticket). Applying this makes feedback its own table, satisfaction
-- a column, screenshots private-bucket files, guest tracking an RPC.

alter table public.support_tickets
  add column if not exists satisfaction_rating int
    check (satisfaction_rating between 1 and 5),
  add column if not exists satisfaction_at timestamptz;

create table if not exists public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  rating int not null check (rating between 1 and 5),
  category text,
  message text check (message is null or length(message) <= 2000),
  page_url text,
  status text not null default 'new' check (status in ('new','read')),
  created_at timestamptz not null default now()
);
alter table public.user_feedback enable row level security;

drop policy if exists user_feedback_insert on public.user_feedback;
create policy user_feedback_insert on public.user_feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

drop policy if exists user_feedback_admin_read on public.user_feedback;
create policy user_feedback_admin_read on public.user_feedback
  for select using (public.is_admin_jwt());

drop policy if exists user_feedback_admin_update on public.user_feedback;
create policy user_feedback_admin_update on public.user_feedback
  for update using (public.is_admin_jwt()) with check (public.is_admin_jwt());

grant insert on public.user_feedback to anon, authenticated;
grant select, update on public.user_feedback to authenticated;
grant select, insert, update on public.user_feedback to service_role;

-- Feedback rate limit: max 5 per user/email per day.
create or replace function public.user_feedback_rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare n int;
begin
  select count(*) into n from public.user_feedback
  where created_at > now() - interval '1 day'
    and ((new.user_id is not null and user_id = new.user_id)
      or (new.email is not null and lower(email) = lower(new.email)));
  if n >= 5 then
    raise exception 'Too much feedback today. Thank you — please try again tomorrow.';
  end if;
  return new;
end $$;
drop trigger if exists trg_user_feedback_rate_limit on public.user_feedback;
create trigger trg_user_feedback_rate_limit
  before insert on public.user_feedback
  for each row execute function public.user_feedback_rate_limit();

-- Private screenshot bucket (image only, 5 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('support-screenshots', 'support-screenshots', false, 5242880,
        array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists support_shots_upload on storage.objects;
create policy support_shots_upload on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'support-screenshots');

drop policy if exists support_shots_admin_read on storage.objects;
create policy support_shots_admin_read on storage.objects
  for select using (bucket_id = 'support-screenshots' and public.is_admin_jwt());

-- Guest ticket tracking: email + ticket number must both match.
create or replace function public.guest_support_ticket_status(
  p_email text, p_ticket_no bigint
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r public.support_tickets;
begin
  select * into r from public.support_tickets
  where ticket_no = p_ticket_no and lower(email) = lower(trim(p_email))
  limit 1;
  if r.id is null then return null; end if;
  return jsonb_build_object(
    'ticket_no', r.ticket_no, 'subject', r.subject,
    'status', r.status, 'created_at', r.created_at);
end $$;
revoke all on function public.guest_support_ticket_status(text,bigint) from public;
grant execute on function public.guest_support_ticket_status(text,bigint) to anon, authenticated;
