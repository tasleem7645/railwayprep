-- Telegram Admin Bot Phase 1 (22 Dec 2026): alert settings + bot cron.
-- Additive only. Cron secret vault me hai ('bot_cron_secret'), uska SHA-256
-- hash site_settings 'bot_cron_secret_hash' me — secret value yahan nahi.
create table if not exists public.bot_alert_settings (
  kind text primary key,
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.bot_alert_settings enable row level security;
insert into public.bot_alert_settings (kind) values
 ('sale'),('payment_failed'),('abandoned'),('ticket'),('ticket_reply'),
 ('question_report'),('signup'),('fraud'),('pass_expiry'),('official_update'),('site_down')
on conflict (kind) do nothing;

-- Cron (Supabase pg_cron, user ke apne infra par):
--   railwayprep_bot_morning_digest  '30 2 * * *'  (8:00 AM IST)
--   railwayprep_bot_alert_scan      '*/15 * * * *'
-- Dono telegram-notify mode=bot_cron ko x-bot-cron-secret header ke sath
-- bulate hain. Raat 9 PM digest purana GitHub autopilot hi chalata hai.
grant select, insert, update on public.bot_alert_settings to service_role;
grant select on public.site_settings to service_role;
