-- Cookieless Privacy-Safe 1st-Party Visitor Counter & Admin Live Traffic Drilldown (2026-12-14)
-- Zero cookies, zero localStorage/sessionStorage, zero PII (no IP/user_id stored).
-- Tracks 15-minute aggregate visits/pageviews & consent breakdown (granted / rejected / default)
-- so even visitors who reject cookies or use ad-blockers appear accurately in Admin analytics.

create table if not exists public.site_traffic_buckets (
  bucket_15m timestamptz not null,
  page text not null,
  visits integer not null default 0,
  pageviews integer not null default 0,
  consent_granted integer not null default 0,
  consent_rejected integer not null default 0,
  consent_default integer not null default 0,
  last_hit_at timestamptz not null default now(),
  primary key (bucket_15m, page)
);

create index if not exists idx_site_traffic_buckets_last_hit
  on public.site_traffic_buckets (last_hit_at desc);

alter table public.site_traffic_buckets enable row level security;

revoke all on table public.site_traffic_buckets from public, anon, authenticated;

create or replace function public.site_visit_ping(
  p_page text default '/',
  p_is_entry boolean default false,
  p_consent text default 'default'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_raw text := coalesce(trim(p_page), '/');
  v_page text;
  v_consent text := lower(coalesce(trim(p_consent), 'default'));
  v_bucket timestamptz;
  v_entry integer := case when coalesce(p_is_entry, false) then 1 else 0 end;
begin
  -- Strip query/hash fragments so no tokens/params ever enter aggregate buckets
  v_page := split_part(split_part(v_raw, '?', 1), '#', 1);
  if v_page = '' then v_page := '/'; end if;
  if left(v_page, 1) <> '/' then v_page := '/' || v_page; end if;
  if length(v_page) > 1 and right(v_page, 1) = '/' then
    v_page := left(v_page, length(v_page) - 1);
  end if;
  v_page := left(lower(v_page), 100);

  -- Never inflate public visitor stats with Admin browsing
  if v_page = '/admin' or v_page like '/admin/%' then
    return;
  end if;

  if v_consent not in ('granted', 'rejected', 'default') then
    v_consent := 'default';
  end if;

  v_bucket := date_trunc('hour', now())
    + (floor(extract(minute from now())::int / 15) * interval '15 minutes');

  insert into public.site_traffic_buckets (
    bucket_15m,
    page,
    visits,
    pageviews,
    consent_granted,
    consent_rejected,
    consent_default,
    last_hit_at
  )
  values (
    v_bucket,
    v_page,
    v_entry,
    1,
    case when v_entry = 1 and v_consent = 'granted' then 1 else 0 end,
    case when v_entry = 1 and v_consent = 'rejected' then 1 else 0 end,
    case when v_entry = 1 and v_consent = 'default' then 1 else 0 end,
    now()
  )
  on conflict (bucket_15m, page) do update set
    visits = public.site_traffic_buckets.visits + excluded.visits,
    pageviews = public.site_traffic_buckets.pageviews + 1,
    consent_granted = public.site_traffic_buckets.consent_granted + excluded.consent_granted,
    consent_rejected = public.site_traffic_buckets.consent_rejected + excluded.consent_rejected,
    consent_default = public.site_traffic_buckets.consent_default + excluded.consent_default,
    last_hit_at = now();
end $$;

revoke all on function public.site_visit_ping(text, boolean, text) from public;
grant execute on function public.site_visit_ping(text, boolean, text) to anon, authenticated;

-- Extend Admin Live Stats with cookieless site visitor totals (today IST + 15 min live)
create or replace function public.admin_live_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  day_start timestamptz := date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select jsonb_build_object(
    'live_students_15m', (select count(*) from user_presence where last_seen > now() - interval '15 minutes'),
    'active_today', (select count(*) from user_presence where last_seen >= day_start),
    'tests_today', (select count(*) from test_attempts where created_at >= day_start),
    'revenue_today_inr', coalesce((select sum(amount) from pass_pro_payments where status in ('approved', 'verified') and created_at >= day_start), 0),
    'revenue_total_inr', coalesce((select sum(amount) from pass_pro_payments where status in ('approved', 'verified')), 0),
    'new_users_today', (select count(*) from profiles where created_at >= day_start),
    'open_support', (select count(*) from support_tickets where status = 'open'),
    'queued_telegram', (select count(*) from telegram_queue where status = 'queued'),
    'site_visits_15m', coalesce((select sum(visits) from site_traffic_buckets where last_hit_at >= now() - interval '15 minutes'), 0),
    'site_pageviews_15m', coalesce((select sum(pageviews) from site_traffic_buckets where last_hit_at >= now() - interval '15 minutes'), 0),
    'site_visits_today', coalesce((select sum(visits) from site_traffic_buckets where bucket_15m >= day_start), 0),
    'site_pageviews_today', coalesce((select sum(pageviews) from site_traffic_buckets where bucket_15m >= day_start), 0),
    'site_rejected_today', coalesce((select sum(consent_rejected) from site_traffic_buckets where bucket_15m >= day_start), 0),
    'site_granted_today', coalesce((select sum(consent_granted) from site_traffic_buckets where bucket_15m >= day_start), 0),
    'site_default_today', coalesce((select sum(consent_default) from site_traffic_buckets where bucket_15m >= day_start), 0)
  ) into r;
  return r;
end $$;

-- Extend Admin Drilldown RPC with site_visits_today & site_visits_15m
create or replace function public.admin_metric_drilldown(p_metric text, p_filter text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  m text := lower(trim(coalesce(p_metric, '')));
  day_start timestamptz := date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
  rows_json jsonb := '[]'::jsonb;
begin
  if not public.is_admin_jwt() then
    raise exception 'admin only';
  end if;

  if m = 'live_students_15m' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select up.user_id, p.full_name, p.email, p.target_exam, p.is_pass_pro, p.pass_pro_plan, p.paid_until,
             up.page, up.last_seen
      from public.user_presence up
      left join public.profiles p on p.id = up.user_id
      where up.last_seen > now() - interval '15 minutes'
      order by up.last_seen desc
      limit 100
    ) x;

  elsif m = 'active_today' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select up.user_id, p.full_name, p.email, p.target_exam, p.is_pass_pro, p.pass_pro_plan, p.paid_until,
             up.page, up.last_seen,
             (select count(*) from public.test_attempts ta where ta.user_id = up.user_id and ta.created_at >= day_start) as tests_today
      from public.user_presence up
      left join public.profiles p on p.id = up.user_id
      where up.last_seen >= day_start
      order by up.last_seen desc
      limit 150
    ) x;

  elsif m in ('site_visits_today', 'site_visits_15m') then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select page,
             sum(visits)::integer as visits,
             sum(pageviews)::integer as pageviews,
             sum(consent_granted)::integer as consent_granted,
             sum(consent_rejected)::integer as consent_rejected,
             sum(consent_default)::integer as consent_default,
             max(last_hit_at) as last_hit_at
      from public.site_traffic_buckets
      where (m = 'site_visits_today' and bucket_15m >= day_start)
         or (m = 'site_visits_15m' and last_hit_at >= now() - interval '15 minutes')
      group by page
      order by sum(pageviews) desc, max(last_hit_at) desc
      limit 100
    ) x;

  elsif m in ('tests_attempted', 'tests_today') then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select ta.id, ta.user_id, p.full_name, p.email, ta.test_id, ta.test_title,
             ta.score, ta.total_marks, ta.accuracy, ta.time_taken_seconds, ta.created_at
      from public.test_attempts ta
      left join public.profiles p on p.id = ta.user_id
      where (m <> 'tests_today' or ta.created_at >= day_start)
      order by ta.created_at desc
      limit 100
    ) x;

  elsif m in ('total_users', 'new_users_today', 'pass_pro_users') then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id as user_id, full_name, email, target_exam, exam_preferences,
             is_pass_pro, pass_pro_plan, pass_pro_expires_at, paid_until, referral_code, referral_count, created_at
      from public.profiles
      where (m <> 'new_users_today' or created_at >= day_start)
        and (m <> 'pass_pro_users' or (is_pass_pro = true and (pass_pro_expires_at is null or pass_pro_expires_at > now())))
      order by created_at desc
      limit 150
    ) x;

  elsif m in ('revenue_today', 'revenue_total', 'pending_payments') then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id, user_id, user_email, amount, plan_key, payment_method, utr_or_payment_id, status, created_at, verified_at
      from public.pass_pro_payments
      where (m <> 'revenue_today' or (status in ('approved', 'verified') and created_at >= day_start))
        and (m <> 'revenue_total' or status in ('approved', 'verified'))
        and (m <> 'pending_payments' or status = 'pending')
      order by created_at desc
      limit 100
    ) x;

  elsif m in ('points_balance', 'points_issued') then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select pl.id, pl.user_id, p.full_name, p.email, pl.delta, pl.reason, pl.ref_id, pl.created_at
      from public.points_ledger pl
      left join public.profiles p on p.id = pl.user_id
      where (m <> 'points_issued' or pl.delta > 0)
      order by pl.created_at desc
      limit 100
    ) x;

  elsif m = 'open_support' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id, user_id, email, subject, message, status, created_at
      from public.support_tickets
      where status = 'open'
      order by created_at desc
      limit 100
    ) x;

  elsif m = 'queued_telegram' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id, channel, message, status, created_at
      from public.telegram_queue
      where status = 'queued'
      order by created_at desc
      limit 100
    ) x;

  elsif m = 'answer_key_entries' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id, exam_preset, exam_title, shift_key, zone_code, category, raw_score, max_marks, norm_score, accuracy, created_at
      from public.answer_key_shift_entries
      where (p_filter is null or p_filter = '' or exam_preset = p_filter)
      order by created_at desc
      limit 100
    ) x;

  elsif m = 'exam_preferences' then
    select coalesce(jsonb_agg(x), '[]'::jsonb) into rows_json from (
      select id as user_id, full_name, email, target_exam, exam_preferences, is_pass_pro, pass_pro_plan, paid_until, created_at
      from public.profiles
      where (p_filter is null or p_filter = '' or exam_preferences @> to_jsonb(array[p_filter]))
      order by created_at desc
      limit 100
    ) x;
  end if;

  return jsonb_build_object('metric', m, 'filter', p_filter, 'rows', rows_json);
end $$;

revoke all on function public.admin_live_stats(), public.admin_metric_drilldown(text, text) from public, anon;
grant execute on function public.admin_live_stats(), public.admin_metric_drilldown(text, text) to authenticated;
