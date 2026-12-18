-- Admin Add-ons Batch 2 (Growth Funnel) — additive, inert for live site.
-- 1) referral_link_clicks: anonymous referral-link click counting.
--    No personal data: referral code + SHA-256 IP hash only. RLS on, no
--    policies/grants; writes only via log_referral_click, reads only via
--    admin_growth_batch2 (admin-only).
--    Abuse guard: code must belong to a real profile; same IP hash + code
--    counts once per 24h; max 30 distinct codes per IP hash per hour;
--    rows older than 90 days pruned opportunistically.
-- 2) checkout_start added to activity event types (fire-and-forget from
--    the Pay button; payment logic untouched).
-- 3) admin_growth_batch2(p_days): admin-only growth aggregates.
--    p_days: 7/30/90, 0 = all time.

create table if not exists public.referral_link_clicks (
  id bigint generated always as identity primary key,
  referral_code text not null,
  referrer_id uuid references public.profiles(id) on delete set null,
  ip_hash text,
  created_at timestamptz not null default now()
);
alter table public.referral_link_clicks enable row level security;
revoke all on public.referral_link_clicks from anon, authenticated;
create index if not exists referral_link_clicks_code_time_idx
  on public.referral_link_clicks (referral_code, created_at desc);
create index if not exists referral_link_clicks_ip_time_idx
  on public.referral_link_clicks (ip_hash, created_at desc);

create or replace function public.log_referral_click(p_code text)
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_referrer uuid;
  v_ip text;
  v_hash text;
begin
  if v_code = '' or length(v_code) > 40 then return; end if;
  select id into v_referrer from public.profiles where upper(referral_code) = v_code limit 1;
  if v_referrer is null then return; end if; -- unknown code: ignore spam
  -- A signed-in user clicking their own link is not a referral click.
  if auth.uid() is not null and auth.uid() = v_referrer then return; end if;
  begin
    v_ip := split_part(coalesce(
      current_setting('request.headers', true)::jsonb ->> 'x-forwarded-for', ''), ',', 1);
  exception when others then v_ip := '';
  end;
  v_hash := case when nullif(trim(v_ip), '') is null then null
                 else encode(sha256(convert_to(trim(v_ip), 'UTF8')), 'hex') end;
  if v_hash is not null then
    -- Same visitor + same code counts once per 24 hours.
    if exists (select 1 from public.referral_link_clicks
               where referral_code = v_code and ip_hash = v_hash
                 and created_at > now() - interval '24 hours') then
      return;
    end if;
    -- Rate limit: max 30 distinct codes per visitor per hour.
    if (select count(distinct referral_code) from public.referral_link_clicks
        where ip_hash = v_hash and created_at > now() - interval '1 hour') >= 30 then
      return;
    end if;
  end if;
  insert into public.referral_link_clicks (referral_code, referrer_id, ip_hash)
  values (v_code, v_referrer, v_hash);
  delete from public.referral_link_clicks where created_at < now() - interval '90 days';
end $function$;
revoke all on function public.log_referral_click(text) from public;
grant execute on function public.log_referral_click(text) to anon, authenticated;

-- checkout_start event type (additive: live code never sends it yet)
alter table public.user_activity_events
  drop constraint if exists user_activity_events_event_type_check;
alter table public.user_activity_events
  add constraint user_activity_events_event_type_check
  check (event_type = any (array['login','logout','session_start','page_view','push_permission','checkout_start']));

create or replace function public.log_activity_event(p_event_type text, p_page text DEFAULT NULL::text, p_method text DEFAULT NULL::text, p_platform text DEFAULT NULL::text, p_device_type text DEFAULT NULL::text, p_device_model text DEFAULT NULL::text, p_browser text DEFAULT NULL::text, p_os text DEFAULT NULL::text, p_app_version text DEFAULT NULL::text, p_language text DEFAULT NULL::text, p_screen_size text DEFAULT NULL::text, p_meta jsonb DEFAULT '{}'::jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_ip text;
  v_page text;
begin
  if v_uid is null then return; end if;
  if p_event_type not in ('login','logout','session_start','page_view','push_permission','checkout_start') then
    return;
  end if;
  if not exists (select 1 from public.profiles where id = v_uid) then return; end if;

  -- Route only: strip query string/fragment, cap length.
  v_page := nullif(left(split_part(split_part(coalesce(p_page,''),'?',1),'#',1), 160), '');

  begin
    v_ip := split_part(coalesce(
      current_setting('request.headers', true)::jsonb ->> 'x-forwarded-for', ''), ',', 1);
  exception when others then v_ip := '';
  end;

  insert into public.user_activity_events
    (user_id, event_type, page, method, platform, device_type, device_model,
     browser, os, app_version, language, screen_size, ip_hash, meta)
  values
    (v_uid, p_event_type, v_page,
     nullif(left(coalesce(p_method,''),40),''),
     nullif(left(coalesce(p_platform,''),40),''),
     nullif(left(coalesce(p_device_type,''),40),''),
     nullif(left(coalesce(p_device_model,''),80),''),
     nullif(left(coalesce(p_browser,''),60),''),
     nullif(left(coalesce(p_os,''),60),''),
     nullif(left(coalesce(p_app_version,''),40),''),
     nullif(left(coalesce(p_language,''),20),''),
     nullif(left(coalesce(p_screen_size,''),20),''),
     case when nullif(trim(v_ip),'') is null then null
          else encode(sha256(convert_to(trim(v_ip),'UTF8')),'hex') end,
     coalesce(p_meta,'{}'::jsonb));

  -- 90-day retention, pruned for this user only (cheap, indexed).
  delete from public.user_activity_events
   where user_id = v_uid and created_at < now() - interval '90 days';
end $function$;

create or replace function public.admin_growth_batch2(p_days integer default 30)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_from timestamptz := case when coalesce(p_days, 30) <= 0
                             then 'epoch'::timestamptz
                             else now() - make_interval(days => p_days) end;
  v_result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  with src as (
    select p.id, p.created_at, p.is_pass_pro, p.referred_by,
      (select e.meta from public.user_activity_events e
        where e.user_id = p.id
          and e.event_type in ('session_start','login')
          and e.created_at <= p.created_at + interval '7 days'
          and (e.meta ? 'utm_source' or e.meta ? 'referrer_host' or e.meta ? 'via_referral_link')
        order by e.created_at asc limit 1) as meta,
      exists (select 1 from public.user_activity_events e where e.user_id = p.id) as has_activity,
      exists (select 1 from public.test_attempts t where t.user_id = p.id) as took_test
    from public.profiles p
    where p.created_at >= v_from
  ), classified as (
    select *,
      case
        when referred_by is not null or coalesce((meta->>'via_referral_link')::boolean, false) then 'Referral'
        when lower(coalesce(meta->>'utm_source','')) like '%telegram%'
          or lower(coalesce(meta->>'utm_source','')) in ('tg','telegram')
          or lower(coalesce(meta->>'referrer_host','')) like '%t.me%'
          or lower(coalesce(meta->>'referrer_host','')) like '%telegram%' then 'Telegram'
        when lower(coalesce(meta->>'utm_source','')) in ('chatgpt','openai','gemini','perplexity','claude','copilot','ai')
          or lower(coalesce(meta->>'referrer_host','')) like '%chatgpt%'
          or lower(coalesce(meta->>'referrer_host','')) like '%gemini%'
          or lower(coalesce(meta->>'referrer_host','')) like '%perplexity%'
          or lower(coalesce(meta->>'referrer_host','')) like '%claude%'
          or lower(coalesce(meta->>'referrer_host','')) like '%copilot%' then 'AI Assistant'
        when lower(coalesce(meta->>'utm_source','')) like '%google%'
          or lower(coalesce(meta->>'referrer_host','')) like '%google%' then 'Google Search'
        when meta is not null and (meta ? 'utm_source' or meta ? 'referrer_host') then 'Other'
        when has_activity then 'Direct'
        else 'Unknown (before tracking)'
      end as source
    from src
  )
  select jsonb_build_object(
    'days', coalesce(p_days, 30),
    'sources', coalesce((
      select jsonb_agg(x order by x.signups desc) from (
        select source, count(*)::int as signups,
               count(*) filter (where took_test)::int as took_test,
               count(*) filter (where is_pass_pro)::int as pro
        from classified group by source
      ) x), '[]'::jsonb),
    'referral_funnel', jsonb_build_object(
      'clicks', (select count(*) from public.referral_link_clicks where created_at >= v_from),
      'unique_clickers', (select count(distinct ip_hash) from public.referral_link_clicks where created_at >= v_from and ip_hash is not null),
      'signups', (select count(*) from public.profiles where referred_by is not null and created_at >= v_from),
      'took_test', (select count(*) from public.profiles p where p.referred_by is not null and p.created_at >= v_from
                    and exists (select 1 from public.test_attempts t where t.user_id = p.id)),
      'pro', (select count(*) from public.profiles where referred_by is not null and created_at >= v_from and is_pass_pro)
    ),
    'inviters', coalesce((
      select jsonb_agg(x order by x.clicks desc, x.signups desc) from (
        select p.id as user_id, p.full_name, p.email, p.referral_code,
               coalesce(p.referral_count, 0) as total_invites,
               (select count(*) from public.referral_link_clicks c
                 where c.referrer_id = p.id and c.created_at >= v_from)::int as clicks,
               (select count(*) from public.profiles s
                 where s.referred_by = p.id and s.created_at >= v_from)::int as signups,
               (select count(*) from public.profiles s
                 where s.referred_by = p.id and s.created_at >= v_from and s.is_pass_pro)::int as pro
        from public.profiles p
        where exists (select 1 from public.referral_link_clicks c where c.referrer_id = p.id and c.created_at >= v_from)
           or exists (select 1 from public.profiles s where s.referred_by = p.id and s.created_at >= v_from)
        limit 30
      ) x), '[]'::jsonb),
    'checkout_funnel', jsonb_build_object(
      'pricing_viewers', (select count(distinct user_id) from public.user_activity_events
        where event_type = 'page_view' and created_at >= v_from
          and (page ilike '%pricing%' or page ilike '%pass-pro%')),
      'pricing_views', (select count(*) from public.user_activity_events
        where event_type = 'page_view' and created_at >= v_from
          and (page ilike '%pricing%' or page ilike '%pass-pro%')),
      'checkout_starts', (select count(distinct user_id) from public.user_activity_events
        where event_type = 'checkout_start' and created_at >= v_from),
      'orders_created', (select count(distinct user_id) from public.pass_pro_payments
        where created_at >= v_from and user_id is not null),
      'orders_total', (select count(*) from public.pass_pro_payments where created_at >= v_from),
      'success_users', (select count(distinct user_id) from public.pass_pro_payments
        where created_at >= v_from and status in ('approved','verified')),
      'success_orders', (select count(*) from public.pass_pro_payments
        where created_at >= v_from and status in ('approved','verified')),
      'abandoned_orders', (select count(*) from public.pass_pro_payments
        where created_at >= v_from and status in ('expired','failed','rejected')),
      'pending_orders', (select count(*) from public.pass_pro_payments
        where created_at >= v_from and status = 'pending')
    ),
    'coupons', coalesce((
      select jsonb_agg(x order by x.redeemed_in_range desc, x.code) from (
        select c.code, c.kind, c.value, c.max_uses, c.used_count, c.expires_at, c.active,
               (select count(*) from public.coupon_redemptions r
                 where upper(r.code) = upper(c.code) and r.redeemed_at >= v_from)::int as redeemed_in_range,
               (select count(distinct r.user_id) from public.coupon_redemptions r
                 join public.profiles p on p.id = r.user_id
                 where upper(r.code) = upper(c.code) and r.redeemed_at >= v_from and p.is_pass_pro)::int as redeemers_pro,
               coalesce((select sum(pay.amount) from public.coupon_redemptions r
                 join public.pass_pro_payments pay on pay.user_id = r.user_id
                   and pay.status in ('approved','verified') and pay.created_at >= r.redeemed_at
                 where upper(r.code) = upper(c.code) and r.redeemed_at >= v_from), 0) as attributed_revenue
        from public.coupons c
        limit 50
      ) x), '[]'::jsonb),
    'campaigns', coalesce((
      select jsonb_agg(x order by x.created_at desc) from (
        select nc.id, nc.title, nc.category, nc.coupon_code, nc.status, nc.created_at, nc.sent_at,
               (select count(*) from public.notification_deliveries d where d.campaign_id = nc.id)::int as deliveries,
               (select count(*) from public.notification_deliveries d where d.campaign_id = nc.id and d.clicked_at is not null)::int as clicks,
               (select count(distinct pay.user_id) from public.notification_deliveries d
                 join public.pass_pro_payments pay on pay.user_id = d.user_id
                   and pay.status in ('approved','verified')
                   and pay.created_at >= coalesce(nc.sent_at, nc.created_at)
                   and pay.created_at <= coalesce(nc.sent_at, nc.created_at) + interval '7 days'
                 where d.campaign_id = nc.id)::int as paid_within_7d
        from public.notification_campaigns nc
        where nc.created_at >= v_from
        limit 30
      ) x), '[]'::jsonb),
    'revenue', jsonb_build_object(
      'today_ist', coalesce((select sum(amount) from public.pass_pro_payments
        where status in ('approved','verified')
          and (created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date), 0),
      'last_7d', coalesce((select sum(amount) from public.pass_pro_payments
        where status in ('approved','verified') and created_at >= now() - interval '7 days'), 0),
      'last_30d', coalesce((select sum(amount) from public.pass_pro_payments
        where status in ('approved','verified') and created_at >= now() - interval '30 days'), 0),
      'this_month_ist', coalesce((select sum(amount) from public.pass_pro_payments
        where status in ('approved','verified')
          and date_trunc('month', created_at at time zone 'Asia/Kolkata')
            = date_trunc('month', now() at time zone 'Asia/Kolkata')), 0),
      'range_revenue', coalesce((select sum(amount) from public.pass_pro_payments
        where status in ('approved','verified') and created_at >= v_from), 0),
      'range_orders', (select count(*) from public.pass_pro_payments
        where status in ('approved','verified') and created_at >= v_from),
      'range_failed_abandoned', (select count(*) from public.pass_pro_payments
        where status in ('expired','failed','rejected') and created_at >= v_from),
      'refunded_orders', (select count(*) from public.pass_pro_payments
        where status ilike '%refund%' and created_at >= v_from),
      'refunded_amount', coalesce((select sum(amount) from public.pass_pro_payments
        where status ilike '%refund%' and created_at >= v_from), 0),
      'expiring_next_30d', (select count(*) from public.profiles
        where is_pass_pro and coalesce(paid_until, pass_pro_expires_at) between now() and now() + interval '30 days')
    )
  ) into v_result;

  return v_result;
end $function$;
revoke all on function public.admin_growth_batch2(integer) from public, anon;
grant execute on function public.admin_growth_batch2(integer) to authenticated;
