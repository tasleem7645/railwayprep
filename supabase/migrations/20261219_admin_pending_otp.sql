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
-- NOT applied to production yet — apply at live time with user approval.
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
