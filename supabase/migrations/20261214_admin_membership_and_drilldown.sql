-- Admin Membership & Ad-Free Policy Fix + Clickable Drill-Down Analytics RPCs (2026-12-14)
-- Rule:
--   1. Only verified PAID payments (or explicit Admin Ad-Free grants) receive Ad-Free experience (paid_until).
--   2. Non-paid Pass Pro tiers (admin_grant by default, points, coupon, referral_trial) unlock Pro access WITH ads.
--   3. Admins can customize plan type, duration, and ad-free flag flexibly via admin_set_membership().
--   4. admin_metric_drilldown() powers clickable drill-down inspection across every Dashboard & Live Stats metric.

-- Fix historical non-paid rows that mistakenly received paid_until from legacy admin_grant_pass()
update public.profiles
set paid_until = null,
    updated_at = now()
where coalesce(pass_pro_plan, 'free') not in ('paid', 'maha_pack_vip')
  and paid_until is not null;

-- Keep legacy 2-arg RPC working cleanly (defaults to WITH ADS for admin_grant)
create or replace function public.admin_grant_pass(p_user_id uuid, p_days integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  new_expiry timestamptz;
  revoking boolean := coalesce(p_days, 0) <= -3650;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then raise exception 'invalid days'; end if;

  if revoking then
    update public.profiles
    set is_pass_pro = false,
        pass_pro_expires_at = now() - interval '1 second',
        paid_until = null,
        pass_pro_plan = 'free',
        pass_source = 'free',
        updated_at = now()
    where id = p_user_id;
    return jsonb_build_object('user_id', p_user_id, 'is_pass_pro', false, 'ad_free', false, 'pass_type', 'free');
  end if;

  select greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => p_days)
    into new_expiry from public.profiles where id = p_user_id;
  if new_expiry is null then raise exception 'user not found'; end if;

  update public.profiles
  set is_pass_pro = (new_expiry > now()),
      pass_pro_expires_at = new_expiry,
      -- Non-paid admin grant unlocks Pro access but keeps ads visible unless Admin explicitly enables Ad-Free
      paid_until = case when pass_pro_plan in ('paid', 'maha_pack_vip') and paid_until > now() then paid_until else null end,
      pass_pro_plan = case when new_expiry > now() then 'admin_grant' else 'free' end,
      pass_source = case when new_expiry > now() then 'admin_grant' else pass_source end,
      updated_at = now()
  where id = p_user_id;

  return jsonb_build_object(
    'user_id', p_user_id,
    'pass_pro_expires_at', new_expiry,
    'ad_free', false,
    'pass_type', 'admin_grant'
  );
end $$;

-- Full flexible membership & ad-free control for Admin CRM
create or replace function public.admin_set_membership(
  p_user_id uuid,
  p_days integer default 0,
  p_plan text default 'admin_grant',
  p_ad_free boolean default false,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prof public.profiles%rowtype;
  v_plan text := lower(trim(coalesce(p_plan, 'admin_grant')));
  v_expiry timestamptz;
  v_paid_until timestamptz;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if v_plan not in ('free', 'admin_grant', 'paid', 'maha_pack_vip', 'points', 'coupon', 'referral_trial') then
    raise exception 'invalid membership plan: %', v_plan;
  end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then
    raise exception 'invalid validity days';
  end if;

  select * into v_prof from public.profiles where id = p_user_id for update;
  if not found then raise exception 'user not found'; end if;

  if v_plan = 'free' or p_days <= -3650 then
    update public.profiles
    set is_pass_pro = false,
        pass_pro_plan = 'free',
        pass_source = 'free',
        pass_pro_expires_at = now() - interval '1 second',
        paid_until = null,
        updated_at = now()
    where id = p_user_id;

    perform public.log_admin('set_membership', jsonb_build_object(
      'user_id', p_user_id, 'plan', 'free', 'ad_free', false, 'note', coalesce(p_note, '')
    ));
    return jsonb_build_object('ok', true, 'user_id', p_user_id, 'plan', 'free', 'is_pass_pro', false, 'ad_free', false);
  end if;

  if p_days = 0 then
    -- Keep existing expiry if still active; otherwise grant 365 days
    v_expiry := case
      when coalesce(v_prof.is_pass_pro, false) and (v_prof.pass_pro_expires_at is null or v_prof.pass_pro_expires_at > now())
        then v_prof.pass_pro_expires_at
      else now() + interval '365 days'
    end;
  else
    v_expiry := greatest(coalesce(v_prof.pass_pro_expires_at, now()), now()) + make_interval(days => p_days);
  end if;

  if coalesce(p_ad_free, false) then
    v_paid_until := coalesce(v_expiry, now() + interval '3650 days');
  else
    -- Epoch timestamp explicitly disables ad-free even if pass_pro_plan='paid'
    v_paid_until := case
      when v_plan in ('paid', 'maha_pack_vip') then '1970-01-01T00:00:00Z'::timestamptz
      else null
    end;
  end if;

  update public.profiles
  set is_pass_pro = (v_expiry is null or v_expiry > now()),
      pass_pro_expires_at = v_expiry,
      pass_pro_plan = v_plan,
      pass_source = v_plan,
      paid_until = v_paid_until,
      updated_at = now()
  where id = p_user_id;

  perform public.log_admin('set_membership', jsonb_build_object(
    'user_id', p_user_id,
    'plan', v_plan,
    'days', p_days,
    'ad_free', coalesce(p_ad_free, false),
    'expires_at', v_expiry,
    'note', coalesce(p_note, '')
  ));

  return jsonb_build_object(
    'ok', true,
    'user_id', p_user_id,
    'plan', v_plan,
    'is_pass_pro', (v_expiry is null or v_expiry > now()),
    'pass_pro_expires_at', v_expiry,
    'paid_until', v_paid_until,
    'ad_free', coalesce(p_ad_free, false)
  );
end $$;

-- Ensure approved UPI payments ALWAYS set paid_until & pass_source='paid' (ad-free unlocked)
create or replace function public.admin_verify_payment(p_payment_id uuid, p_approve boolean)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_payment record;
  v_expiry timestamptz;
begin
  if not public.is_admin_jwt() then
    raise exception 'Unauthorized: Admin access required';
  end if;

  select * into v_payment from public.pass_pro_payments where id = p_payment_id;
  if not found then
    raise exception 'Payment record not found';
  end if;

  if p_approve then
    v_expiry := now() + case
      when coalesce(v_payment.plan_key, 'pass_pro_annual') = 'cbat_express_15d' then interval '15 days'
      else interval '365 days'
    end;

    update public.pass_pro_payments
    set status = 'approved', verified_at = now()
    where id = p_payment_id;

    update public.profiles
    set is_pass_pro = true,
        pass_pro_plan = 'paid',
        pass_source = 'paid',
        pass_pro_expires_at = v_expiry,
        paid_until = v_expiry,
        updated_at = now()
    where id = v_payment.user_id;

    perform public._deduct_wallet_for_payment(p_payment_id);
  else
    update public.pass_pro_payments
    set status = 'rejected', verified_at = now()
    where id = p_payment_id;
  end if;

  return jsonb_build_object('success', true, 'status', case when p_approve then 'approved' else 'rejected' end);
end $$;

-- Clickable Dashboard & Live Telemetry Drill-Down RPC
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

revoke all on function public.admin_grant_pass(uuid, integer), public.admin_set_membership(uuid, integer, text, boolean, text), public.admin_verify_payment(uuid, boolean), public.admin_metric_drilldown(text, text) from public, anon;
grant execute on function public.admin_grant_pass(uuid, integer), public.admin_set_membership(uuid, integer, text, boolean, text), public.admin_verify_payment(uuid, boolean), public.admin_metric_drilldown(text, text) to authenticated;
