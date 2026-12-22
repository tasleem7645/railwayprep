-- Telegram Admin Bot Phase 2 (22 Dec 2026): confirm+audit actions.
-- One-time pending-action tokens: confirm button 5-min expiry,
-- double-tap safe (token claim is a single atomic update).
-- Also holds short-lived typed-input state for the owner chat.
create table if not exists public.bot_pending_actions (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  action text not null,
  target_id text,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending',
  chat_id text,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists bot_pending_actions_token_idx
  on public.bot_pending_actions (token);
create index if not exists bot_pending_actions_chat_idx
  on public.bot_pending_actions (chat_id, status, created_at desc);
alter table public.bot_pending_actions enable row level security;
revoke all on public.bot_pending_actions from public, anon, authenticated;
grant select, insert, update, delete on public.bot_pending_actions to service_role;
