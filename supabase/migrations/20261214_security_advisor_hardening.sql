-- Security & Supabase Advisor Hardening (2026-12-14)
-- Fixes remaining Security Advisor findings safely:
--   1. Pin immutable search_path on is_admin_jwt, group_hash, shift_contributor_badge
--   2. Revoke direct anon/authenticated RPC EXECUTE on trigger functions
--   3. Add explicit deny-all client policies on the 12 internal/RPC-only RLS tables
--   4. Harden site_visit_ping against path-traversal/tag input noise

ALTER FUNCTION public.is_admin_jwt() SET search_path = public, pg_temp;
ALTER FUNCTION public.group_hash(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.shift_contributor_badge(integer) SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.guard_question_report_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.validate_test_attempt() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  tbl text;
  pol_name text;
  rpc_only_tables text[] := ARRAY[
    'ak_question_stats',
    'ak_question_submissions',
    'community_role_grants',
    'contributor_badge_awards',
    'expected_test_attempts',
    'group_attempts',
    'group_members',
    'group_messages',
    'group_rooms',
    'shift_question_pre_reviews',
    'shift_question_submissions',
    'site_traffic_buckets'
  ];
BEGIN
  FOREACH tbl IN ARRAY rpc_only_tables LOOP
    pol_name := 'Deny direct client access ' || tbl;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol_name, tbl);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)',
      pol_name,
      tbl
    );
  END LOOP;
END $$;

create or replace function public.site_visit_ping(
  p_page text default '/',
  p_is_entry boolean default false,
  p_consent text default 'default'
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_raw text := coalesce(trim(p_page), '/');
  v_page text;
  v_consent text := lower(coalesce(trim(p_consent), 'default'));
  v_bucket timestamptz;
  v_entry integer := case when coalesce(p_is_entry, false) then 1 else 0 end;
begin
  v_page := split_part(split_part(v_raw, '?', 1), '#', 1);
  if v_page = '' then v_page := '/'; end if;
  if left(v_page, 1) <> '/' then v_page := '/' || v_page; end if;
  if length(v_page) > 1 and right(v_page, 1) = '/' then
    v_page := left(v_page, length(v_page) - 1);
  end if;
  v_page := left(lower(v_page), 100);

  if v_page = '/admin' or v_page like '/admin/%' or v_page ~ '(\.\.|[<>\\])' then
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
