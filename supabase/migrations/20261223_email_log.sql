-- Email Log: admin panel me bheje gaye mail ka record
-- Applied 2026-12-23 (additive table, students ko kuch nahi dikhta)
create table if not exists public.email_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  recipient_name text,
  recipient_email text not null,
  email_type text not null default 'offer',
  subject text,
  provider_id text,
  status text not null default 'sent',
  sent_at timestamptz not null default now(),
  delivered_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  clicked_url text,
  bounced_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists email_log_provider_id_idx on public.email_log(provider_id) where provider_id is not null;
create index if not exists email_log_sent_at_idx on public.email_log(sent_at desc);
alter table public.email_log enable row level security;
drop policy if exists "Admin can read email log" on public.email_log;
create policy "Admin can read email log" on public.email_log
  for select using (public.is_admin_jwt());

-- GRANT fix (23 Dec live-ready check): RLS policy alone is not enough —
-- without table grants the admin panel SELECT and the service-role
-- helper/webhook writes all fail with permission denied.
grant select on public.email_log to authenticated;
grant select, insert, update on public.email_log to service_role;
-- anon ko kuch nahi: no grant for anon, RLS keeps reads admin-only.
revoke all on public.email_log from anon;
