-- =========================================================================
-- Migration: New Year 18-Month Limited Offer + ₹40/₹40 Referral Wallet + Mobile Auth Lookup
-- Project: RailwayPrep PRO (Supabase)
-- Rules:
--   1. Signup Welcome Gift = ₹40 Wallet
--   2. Per Verified Friend Referral = +₹40 Wallet (up to 5 referrals = ₹200 + ₹40 = ₹240)
--   3. Pass Pro New Year Validity = 547 days (1 Year + 6 Months Bonus)
--   4. Checkout wallet caps allow up to ₹70 off ₹99 Pass Pro (₹29 floor) & ₹100 off Maha VIP
--   5. Store normalized Indian 10-digit mobile number (+91XXXXXXXXXX) on profiles.phone
-- =========================================================================

create or replace function public.normalize_indian_phone(p_input text)
returns text
language plpgsql
immutable
as $$
declare
  v_digits text;
begin
  v_digits := regexp_replace(coalesce(p_input, ''), '\D', '', 'g');
  if length(v_digits) = 12 and left(v_digits, 2) = '91' then
    v_digits := substr(v_digits, 3, 10);
  elsif length(v_digits) = 11 and left(v_digits, 1) = '0' then
    v_digits := substr(v_digits, 2, 10);
  end if;
  if length(v_digits) = 10 and left(v_digits, 1) in ('6','7','8','9') then
    return '+91' || v_digits;
  end if;
  return null;
end;
$$;

create unique index if not exists idx_profiles_normalized_phone_unique
  on public.profiles (public.normalize_indian_phone(phone))
  where public.normalize_indian_phone(phone) is not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'auth', 'pg_temp'
as $function$
declare
  v_ref_code text;
  v_referrer_id uuid;
  v_is_admin boolean;
  v_phone text;
begin
  v_ref_code := upper(substring(replace(new.id::text, '-', ''), 1, 6));
  v_is_admin := lower(coalesce(new.email, '')) = 'mdtasleem7645@gmail.com';
  v_phone := public.normalize_indian_phone(coalesce(new.raw_user_meta_data ->> 'phone', new.phone));

  -- Clear phone if another existing account already holds the exact normalized number
  if v_phone is not null and exists (
    select 1 from public.profiles where public.normalize_indian_phone(phone) = v_phone and id <> new.id
  ) then
    v_phone := null;
  end if;

  if new.raw_user_meta_data ->> 'referred_by_code' is not null then
    select id into v_referrer_id
    from public.profiles
    where referral_code = upper(trim(new.raw_user_meta_data ->> 'referred_by_code'))
      and id <> new.id
    limit 1;
  end if;

  insert into public.profiles (
    id, email, phone, full_name, is_admin, is_pass_pro, referral_code, referred_by,
    pass_pro_plan, wallet_balance_inr, welcome_gift_claimed
  )
  values (
    new.id,
    new.email,
    v_phone,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    v_is_admin,
    v_is_admin,
    v_ref_code,
    v_referrer_id,
    case when v_is_admin then 'paid' else 'free' end,
    40.00,
    true
  )
  on conflict (id) do nothing;

  insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  values (new.id, 40.00, 'welcome_gift', 'Welcome Bonus on Signup (+₹40)', 'welcome_' || new.id::text)
  on conflict (ref_id) do nothing;

  if v_referrer_id is not null then
    insert into public.referrals (referrer_id, referred_user_id, referred_email, status)
    values (v_referrer_id, new.id, new.email, 'pending')
    on conflict (referred_user_id) do nothing;

    if new.email_confirmed_at is not null then
      perform public._process_referral_verification(new.id);
    end if;
  end if;

  return new;
end;
$function$;

create or replace function public._process_referral_verification(p_referred_user_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_ref_row record;
  v_referrer record;
  v_total_winners int;
  v_ref_wallet_earned numeric;
  v_max_seats constant int := 500;
  v_ref_wallet_cap constant numeric := 200.00; -- 5 referrals × ₹40 = ₹200 (+ ₹40 signup = ₹240 max)
begin
  perform pg_advisory_xact_lock(99887766);

  select * into v_ref_row
  from public.referrals
  where referred_user_id = p_referred_user_id and status = 'pending';

  if not found then
    return;
  end if;

  update public.referrals
  set status = 'verified', verified_at = now()
  where id = v_ref_row.id;

  update public.profiles
  set referral_count = referral_count + 1, updated_at = now()
  where id = v_ref_row.referrer_id
  returning * into v_referrer;

  -- Award +₹40 Study Wallet per verified friend (up to 5 friends = ₹200)
  select coalesce(sum(amount_inr), 0)
  into v_ref_wallet_earned
  from public.wallet_transactions
  where user_id = v_ref_row.referrer_id and kind = 'referral_bonus';

  if v_ref_wallet_earned < v_ref_wallet_cap then
    update public.profiles
    set wallet_balance_inr = coalesce(wallet_balance_inr, 0) + 40.00,
        updated_at = now()
    where id = v_ref_row.referrer_id;

    insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    values (
      v_ref_row.referrer_id,
      40.00,
      'referral_bonus',
      'Friend Signup Wallet Reward (+₹40)',
      'ref_' || v_ref_row.id::text
    )
    on conflict (ref_id) do nothing;
  end if;

  if v_referrer.referral_count >= 4 and not v_referrer.won_referral_pro and v_referrer.pass_pro_plan = 'free' then
    select count(*) into v_total_winners from public.profiles where won_referral_pro = true;

    if v_total_winners < v_max_seats then
      update public.profiles
      set is_pass_pro = true,
          pass_pro_plan = 'referral_trial',
          won_referral_pro = true,
          pass_pro_expires_at = now() + interval '90 days',
          updated_at = now()
      where id = v_referrer.id;
    end if;
  end if;
end;
$function$;

create or replace function public.claim_welcome_wallet_gift(p_source text default 'portal_signup'::text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_uid uuid := auth.uid();
  v_prof public.profiles%rowtype;
begin
  if v_uid is null then
    return jsonb_build_object('claimed', false, 'reason', 'not_authenticated', 'wallet_balance_inr', 0);
  end if;

  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then
    return jsonb_build_object('claimed', false, 'reason', 'profile_missing', 'wallet_balance_inr', 0);
  end if;

  if coalesce(v_prof.welcome_gift_claimed, false) then
    return jsonb_build_object(
      'claimed', false,
      'already_claimed', true,
      'wallet_balance_inr', coalesce(v_prof.wallet_balance_inr, 0)
    );
  end if;

  update public.profiles
  set wallet_balance_inr = coalesce(wallet_balance_inr, 0) + 40.00,
      welcome_gift_claimed = true,
      updated_at = now()
  where id = v_uid
  returning * into v_prof;

  insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  values (
    v_uid,
    40.00,
    'welcome_gift',
    'Welcome Bonus (' || left(coalesce(nullif(trim(p_source), ''), 'portal_signup'), 40) || ')',
    'welcome_' || v_uid::text
  )
  on conflict (ref_id) do nothing;

  return jsonb_build_object(
    'claimed', true,
    'already_claimed', false,
    'amount_inr', 40.00,
    'wallet_balance_inr', v_prof.wallet_balance_inr
  );
end;
$function$;

create or replace function public._deduct_wallet_for_payment(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_pay record;
  v_plan_cap numeric;
  v_avail numeric;
  v_deduct numeric;
begin
  select * into v_pay from public.pass_pro_payments where id = p_payment_id;
  if not found or coalesce(v_pay.status, '') <> 'approved' or coalesce(v_pay.wallet_used_inr, 0) <= 0 then
    return;
  end if;

  if exists (select 1 from public.wallet_transactions where ref_id = 'pay_' || p_payment_id::text) then
    return;
  end if;

  v_plan_cap := case
    when coalesce(v_pay.plan_key, 'pass_pro_annual') = 'maha_pack_vip' then 100.00
    when coalesce(v_pay.plan_key, 'pass_pro_annual') = 'cbat_express_15d' then 0.00
    else 70.00
  end;

  select coalesce(wallet_balance_inr, 0) into v_avail from public.profiles where id = v_pay.user_id for update;
  v_deduct := least(coalesce(v_avail, 0), coalesce(v_pay.wallet_used_inr, 0), v_plan_cap);

  if v_deduct > 0 then
    update public.profiles
    set wallet_balance_inr = greatest(0, coalesce(wallet_balance_inr, 0) - v_deduct),
        updated_at = now()
    where id = v_pay.user_id;

    insert into public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    values (
      v_pay.user_id,
      -v_deduct,
      'checkout_redeem',
      'Redeemed on ' || coalesce(v_pay.plan_key, 'pass_pro_annual') || ' (-₹' || v_deduct::text || ')',
      'pay_' || p_payment_id::text
    )
    on conflict (ref_id) do nothing;
  end if;
end;
$function$;

create or replace function public.admin_verify_payment(p_payment_id uuid, p_approve boolean)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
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
      else interval '547 days'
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
end $function$;

create or replace function public.admin_manual_payment(
  p_email text,
  p_amount numeric,
  p_plan_key text default 'pass_pro_annual'::text,
  p_method text default 'manual_upi'::text,
  p_utr text default ''::text,
  p_days integer default 547,
  p_ad_free boolean default true,
  p_note text default ''::text
)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_prof public.profiles%rowtype;
  v_plan text := lower(trim(coalesce(p_plan_key, 'pass_pro_annual')));
  v_utr text := coalesce(nullif(trim(p_utr), ''), 'MANUAL-' || to_char(now(), 'YYYYMMDDHH24MISS'));
  v_days integer := greatest(1, least(3650, coalesce(p_days, 547)));
  v_expiry timestamptz := now() + make_interval(days => v_days);
  v_pay_id uuid;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if coalesce(trim(p_email), '') = '' then raise exception 'student email required'; end if;
  if coalesce(p_amount, 0) <= 0 then raise exception 'amount must be positive'; end if;

  select * into v_prof from public.profiles where lower(email) = lower(trim(p_email)) limit 1;
  if not found then raise exception 'No registered student found for email: %', p_email; end if;

  insert into public.pass_pro_payments (
    user_id, user_email, amount, payment_method, utr_or_payment_id,
    status, plan_key, notes, currency, verified_at
  ) values (
    v_prof.id, v_prof.email, p_amount, coalesce(nullif(trim(p_method), ''), 'manual_upi'), v_utr,
    'approved', v_plan, nullif(trim(p_note), ''), 'INR', now()
  ) returning id into v_pay_id;

  update public.profiles
  set is_pass_pro = true,
      pass_pro_plan = case when v_plan in ('maha_pack_vip', 'paid', 'admin_grant') then v_plan else 'paid' end,
      pass_source = case when coalesce(p_ad_free, true) then 'paid' else 'admin_grant' end,
      pass_pro_expires_at = greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => v_days),
      paid_until = case when coalesce(p_ad_free, true) then greatest(coalesce(paid_until, now()), now()) + make_interval(days => v_days) else paid_until end,
      updated_at = now()
  where id = v_prof.id;

  perform public.log_admin('manual_payment', jsonb_build_object(
    'payment_id', v_pay_id, 'user_id', v_prof.id, 'email', v_prof.email, 'amount', p_amount, 'days', v_days, 'ad_free', coalesce(p_ad_free, true)
  ));

  return jsonb_build_object('ok', true, 'payment_id', v_pay_id, 'expires_at', v_expiry);
end $function$;

create or replace function public.preview_discount_coupon(p_code text, p_base_price integer default 99)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  c coupons;
  clean_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9_-]', '', 'g'));
  base_amt integer := greatest(19, coalesce(p_base_price, 99));
  disc_inr integer := 0;
  final_amt integer := base_amt;
begin
  if clean_code = '' then
    return jsonb_build_object('valid', false, 'message', 'Enter a coupon code.');
  end if;

  select * into c
  from public.coupons
  where upper(code) = clean_code
    and active = true
    and kind = 'discount'
    and (expires_at is null or expires_at > now())
    and (max_uses is null or used_count < max_uses)
  limit 1;

  if not found then
    return jsonb_build_object('valid', false, 'code', clean_code, 'message', 'Invalid or expired discount code.');
  end if;

  if auth.uid() is not null and exists (
    select 1 from public.coupon_redemptions r where r.user_id = auth.uid() and r.code = c.code
  ) then
    return jsonb_build_object('valid', false, 'code', c.code, 'message', 'You have already used this coupon code.');
  end if;

  disc_inr := greatest(1, round((base_amt * least(75, greatest(1, coalesce(c.value, 10)))) / 100.0)::integer);
  disc_inr := least(disc_inr, greatest(0, base_amt - 29));
  final_amt := greatest(29, base_amt - disc_inr);

  return jsonb_build_object(
    'valid', true,
    'code', c.code,
    'value_pct', c.value,
    'discount_inr', disc_inr,
    'final_price', final_amt,
    'message', format('%s applied (%s%% / ₹%s OFF)', c.code, c.value, disc_inr)
  );
end $function$;
