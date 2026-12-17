-- Push notification campaigns (preview branch preview/push-notifications,
-- user approved 2026-12-17). Additive only: three new tables + one RPC.
-- Existing tables/data/secrets are untouched. Browser push keeps using the
-- existing VAPID pair; Android uses FCM (service-account secret
-- FCM_SERVICE_ACCOUNT_JSON in Edge Function secrets).

-- 1. Android FCM device tokens -------------------------------------------
create table if not exists public.fcm_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  token text not null unique,
  platform text not null default 'android',
  app_version text,
  device_model text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_fcm_tokens_user_active
  on public.fcm_tokens (user_id) where is_active = true;

alter table public.fcm_tokens enable row level security;

drop policy if exists "Users manage own fcm token" on public.fcm_tokens;
create policy "Users manage own fcm token"
  on public.fcm_tokens for all to authenticated
  using (auth.uid() = user_id or public.is_admin_jwt())
  with check (auth.uid() = user_id or public.is_admin_jwt());

grant select, insert, update, delete on public.fcm_tokens to authenticated;

-- 2. Campaigns -------------------------------------------------------------
create table if not exists public.notification_campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  link text,
  category text not null default 'exam_alert'
    check (category in ('exam_alert','offer','daily_quiz','live_test','result')),
  segment jsonb not null default '{"type":"all"}'::jsonb,
  channels jsonb not null default '{"bell":true,"web":true,"android":true}'::jsonb,
  coupon_code text,
  expires_at timestamptz,
  scheduled_at timestamptz,
  status text not null default 'draft'
    check (status in ('draft','sending','sent','failed','test')),
  stats jsonb not null default '{}'::jsonb,
  created_by uuid,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists idx_notification_campaigns_created
  on public.notification_campaigns (created_at desc);

alter table public.notification_campaigns enable row level security;

drop policy if exists "Admins manage campaigns" on public.notification_campaigns;
create policy "Admins manage campaigns"
  on public.notification_campaigns for all to authenticated
  using (public.is_admin_jwt()) with check (public.is_admin_jwt());

grant select, insert, update, delete on public.notification_campaigns to authenticated;

-- 3. Deliveries (per user/channel; powers report + offer frequency cap) ---
create table if not exists public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.notification_campaigns(id) on delete cascade,
  user_id uuid,
  channel text not null check (channel in ('bell','web','android')),
  category text not null default 'exam_alert',
  status text not null default 'sent' check (status in ('sent','failed','skipped_cap','skipped_pref')),
  error text,
  clicked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_notification_deliveries_campaign
  on public.notification_deliveries (campaign_id);
create index if not exists idx_notification_deliveries_user_cat
  on public.notification_deliveries (user_id, category, created_at desc);

alter table public.notification_deliveries enable row level security;

drop policy if exists "Admins read deliveries" on public.notification_deliveries;
create policy "Admins read deliveries"
  on public.notification_deliveries for select to authenticated
  using (public.is_admin_jwt() or auth.uid() = user_id);

grant select on public.notification_deliveries to authenticated;

-- 4. Click logging from the website (utm_campaign landing) ----------------
create or replace function public.log_campaign_click(p_campaign_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_campaign_id is null then return; end if;
  update public.notification_deliveries
     set clicked_at = coalesce(clicked_at, now())
   where campaign_id = p_campaign_id and user_id = auth.uid();
end $$;

revoke all on function public.log_campaign_click(uuid) from public, anon;
grant execute on function public.log_campaign_click(uuid) to authenticated;
