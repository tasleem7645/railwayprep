-- Admin: show OTP-pending signups honestly (19 Dec 2026).
-- A student who signed up but never entered the email OTP was showing in
-- Admin -> New Users Today like a normal confirmed user, because
-- public.profiles has no email-verified column. This adds email_verified
-- (= auth.users.email_confirmed_at is not null; Google sign-ins are
-- confirmed too) to the admin RPCs and honest verified/pending counts.
--
-- Written as definition patches (same style as
-- 20261217_payment_pending_state_fix) so live-only tweaks in these
-- functions are preserved. Each patch raises if its anchor text is not
-- found, instead of silently doing nothing. Idempotent: re-running is a
-- no-op once email_verified is present.
--
-- Applied to production at live time with user approval (19 Dec 2026).
-- Frontend hides the badge when email_verified is absent.

-- 1) Drilldown rows: email_verified on user-bearing metrics.
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_metric_drilldown';
  if def is null then raise exception 'admin_metric_drilldown not found'; end if;
  if def like '%email_verified%' then return; end if;

  new_def := def;
  -- live_students_15m
  new_def := replace(new_def,
    'up.page, up.last_seen
      from public.user_presence up',
    'up.page, up.last_seen,
             (exists(select 1 from auth.users au where au.id = up.user_id and au.email_confirmed_at is not null)) as email_verified
      from public.user_presence up');
  -- active_today
  new_def := replace(new_def,
    '(select count(*) from public.test_attempts ta where ta.user_id = up.user_id and ta.created_at >= day_start) as tests_today',
    '(select count(*) from public.test_attempts ta where ta.user_id = up.user_id and ta.created_at >= day_start) as tests_today,
             (exists(select 1 from auth.users au where au.id = up.user_id and au.email_confirmed_at is not null)) as email_verified');
  -- total_users / new_users_today / pass_pro_users
  new_def := replace(new_def,
    'is_pass_pro, pass_pro_plan, pass_pro_expires_at, paid_until, referral_code, referral_count, created_at
      from public.profiles',
    'is_pass_pro, pass_pro_plan, pass_pro_expires_at, paid_until, referral_code, referral_count, created_at,
             (exists(select 1 from auth.users au where au.id = profiles.id and au.email_confirmed_at is not null)) as email_verified
      from public.profiles');
  -- exam_preferences
  new_def := replace(new_def,
    'select id as user_id, full_name, email, target_exam, exam_preferences, is_pass_pro, pass_pro_plan, paid_until, created_at
      from public.profiles',
    'select id as user_id, full_name, email, target_exam, exam_preferences, is_pass_pro, pass_pro_plan, paid_until, created_at,
             (exists(select 1 from auth.users au where au.id = profiles.id and au.email_confirmed_at is not null)) as email_verified
      from public.profiles');

  if new_def = def or new_def not like '%email_verified%' then
    raise exception 'admin_metric_drilldown patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 2) Live stats: verified vs pending-OTP split for today's signups.
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_live_stats';
  if def is null then raise exception 'admin_live_stats not found'; end if;
  if def like '%new_users_pending_otp_today%' then return; end if;

  new_def := replace(def,
    '''new_users_today'', (select count(*) from profiles where created_at >= day_start),',
    '''new_users_today'', (select count(*) from profiles where created_at >= day_start),
    ''new_users_verified_today'', (select count(*) from profiles p join auth.users au on au.id = p.id where p.created_at >= day_start and au.email_confirmed_at is not null),
    ''new_users_pending_otp_today'', (select count(*) from profiles p left join auth.users au on au.id = p.id where p.created_at >= day_start and au.email_confirmed_at is null),');

  if new_def = def then
    raise exception 'admin_live_stats patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 3) Dashboard stats: pending-OTP count next to Total Users.
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_dashboard_stats';
  if def is null then raise exception 'admin_dashboard_stats not found'; end if;
  if def like '%pending_otp_users%' then return; end if;

  new_def := replace(def,
    '''users'', (select count(*) from profiles),',
    '''users'', (select count(*) from profiles),
    ''verified_users'', (select count(*) from profiles p join auth.users au on au.id = p.id where au.email_confirmed_at is not null),
    ''pending_otp_users'', (select count(*) from profiles p left join auth.users au on au.id = p.id where au.email_confirmed_at is null),');

  if new_def = def then
    raise exception 'admin_dashboard_stats patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 4) CRM user list: email_verified per row (both base CTE copies).
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_users_crm_v2';
  if def is null then raise exception 'admin_users_crm_v2 not found'; end if;
  if def like '%email_verified%' then return; end if;

  new_def := replace(def,
    'select p.*,
      (select count(*) from public.test_attempts ta where ta.user_id = p.id) as attempts_count,',
    'select p.*,
      (exists(select 1 from auth.users au where au.id = p.id and au.email_confirmed_at is not null)) as email_verified,
      (select count(*) from public.test_attempts ta where ta.user_id = p.id) as attempts_count,');

  if new_def = def then
    raise exception 'admin_users_crm_v2 patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 5) User 360: explicit email_verified next to email_confirmed_at
--    (frontend already badges from email_confirmed_at; this makes the
--    field name consistent everywhere).
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_user_360_v2';
  if def is null then raise exception 'admin_user_360_v2 not found'; end if;
  if def like '%email_verified%' then return; end if;

  new_def := replace(def,
    '''email_confirmed_at'', u.email_confirmed_at,',
    '''email_confirmed_at'', u.email_confirmed_at,
        ''email_verified'', u.email_confirmed_at is not null,');

  if new_def = def then
    raise exception 'admin_user_360_v2 patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 6) One-time reminder email bookkeeping. A row here means the single
--    ~24h reminder was claimed/sent for that user — never sent again.
--    (No auto-delete of pending accounts in this batch, by user decision.)
create table if not exists public.pending_otp_reminders (
  user_id uuid primary key,
  reminder_sent_at timestamptz not null default now()
);
alter table public.pending_otp_reminders enable row level security;
-- No policies: only service_role (edge function) can read/write.

create or replace function public.pending_otp_reminder_candidates(p_limit integer default 100)
returns table (user_id uuid, email text, full_name text)
language sql
security definer
set search_path = public
as $$
  select u.id, u.email, p.full_name
  from auth.users u
  left join public.profiles p on p.id = u.id
  where u.email_confirmed_at is null
    and u.last_sign_in_at is null
    and u.created_at <= now() - interval '24 hours'
    and coalesce(u.raw_app_meta_data ->> 'provider', 'email') = 'email'
    and u.email is not null
    and not exists (
      select 1 from public.pending_otp_reminders r where r.user_id = u.id
    )
  order by u.created_at asc
  limit least(greatest(p_limit, 1), 200);
$$;
revoke all on function public.pending_otp_reminder_candidates(integer) from public, anon, authenticated;
grant execute on function public.pending_otp_reminder_candidates(integer) to service_role;

-- Claim before sending so two runs can never double-send; the edge
-- function unclaims only if the send itself fails (retry next day).
create or replace function public.pending_otp_claim_reminder(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_inserted boolean;
begin
  insert into public.pending_otp_reminders (user_id)
  values (p_user_id)
  on conflict (user_id) do nothing
  returning true into v_inserted;
  return coalesce(v_inserted, false);
end $$;
revoke all on function public.pending_otp_claim_reminder(uuid) from public, anon, authenticated;
grant execute on function public.pending_otp_claim_reminder(uuid) to service_role;

create or replace function public.pending_otp_unclaim_reminder(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.pending_otp_reminders where user_id = p_user_id;
$$;
revoke all on function public.pending_otp_unclaim_reminder(uuid) from public, anon, authenticated;
grant execute on function public.pending_otp_unclaim_reminder(uuid) to service_role;

-- 7) Admin funnel: signup started -> OTP verified (24h / 7d / total).
do $$
declare def text; new_def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_growth_funnel';
  if def is null then raise exception 'admin_growth_funnel not found'; end if;
  if def like '%otp_verified_7d%' then return; end if;

  new_def := replace(def,
    '''signups_7d'', (select count(*) from public.profiles where created_at >= now() - interval ''7 days''),',
    '''signups_7d'', (select count(*) from public.profiles where created_at >= now() - interval ''7 days''),
    ''otp_verified_24h'', (select count(*) from public.profiles p join auth.users au on au.id = p.id where p.created_at >= now() - interval ''24 hours'' and au.email_confirmed_at is not null),
    ''otp_pending_24h'', (select count(*) from public.profiles p left join auth.users au on au.id = p.id where p.created_at >= now() - interval ''24 hours'' and au.email_confirmed_at is null),
    ''otp_verified_7d'', (select count(*) from public.profiles p join auth.users au on au.id = p.id where p.created_at >= now() - interval ''7 days'' and au.email_confirmed_at is not null),
    ''otp_pending_7d'', (select count(*) from public.profiles p left join auth.users au on au.id = p.id where p.created_at >= now() - interval ''7 days'' and au.email_confirmed_at is null),
    ''otp_pending_total'', (select count(*) from public.profiles p left join auth.users au on au.id = p.id where au.email_confirmed_at is null),
    ''otp_reminders_sent'', (select count(*) from public.pending_otp_reminders),');

  if new_def = def then
    raise exception 'admin_growth_funnel patch anchor not found — check live definition';
  end if;
  execute new_def;
end $$;

-- 8) Daily reminder job: 10:00 IST = 04:30 UTC, calls the
--    pending-otp-reminder edge function via pg_net.
--    The cron secret is generated inside the database and stored only
--    in vault; the edge function validates the x-cron-secret header
--    through pending_otp_cron_secret_ok (service_role only), so the
--    secret value never leaves the database or appears in any repo,
--    chat or log. (If PENDING_OTP_CRON_SECRET env is ever set on the
--    function, it takes precedence.)
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'project_url') then
    perform vault.create_secret('https://xzzupkexiztaustarwff.supabase.co', 'project_url');
  end if;
  if not exists (select 1 from vault.secrets where name = 'pending_otp_cron_secret') then
    perform vault.create_secret(
      replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
      'pending_otp_cron_secret'
    );
  end if;
end $$;

create or replace function public.pending_otp_cron_secret_ok(p_secret text)
returns boolean
language sql
security definer
set search_path = public, vault
as $$
  select p_secret is not null and exists (
    select 1 from vault.decrypted_secrets
    where name = 'pending_otp_cron_secret'
      and decrypted_secret = p_secret
  );
$$;
revoke all on function public.pending_otp_cron_secret_ok(text) from public, anon, authenticated;
grant execute on function public.pending_otp_cron_secret_ok(text) to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule(jobid) from cron.job where jobname = 'railwayprep_pending_otp_reminder';
select cron.schedule(
  'railwayprep_pending_otp_reminder',
  '30 4 * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/pending-otp-reminder',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'pending_otp_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
