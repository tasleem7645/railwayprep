-- =========================================================================
-- RAILWAYPREP PORTAL - STUDY WALLET, ₹10 WELCOME GIFT & PARTIAL REDEMPTION
-- Safe idempotent migration (run in Supabase Dashboard -> SQL Editor).
-- Enforces strict rule: Study Wallet can NEVER cover 100% of any 1-Year plan!
--   * Pass Pro 1-Year (₹49): Max ₹20 total discount (Min ₹29 real payment required)
--   * Maha Pack VIP 1-Year (₹149): Max ₹50 total discount (Min ₹99 real payment required)
--   * Exam Express 15-Day (₹19): ₹0 wallet discount (Min ₹19 real payment required)
-- =========================================================================

-- 1. Wallet columns on profiles & pass_pro_payments
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS wallet_balance_inr NUMERIC(8,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS welcome_gift_claimed BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE IF EXISTS public.pass_pro_payments
  ADD COLUMN IF NOT EXISTS plan_key TEXT NOT NULL DEFAULT 'pass_pro_annual',
  ADD COLUMN IF NOT EXISTS wallet_used_inr NUMERIC(8,2) NOT NULL DEFAULT 0;

-- Protect sensitive wallet columns from direct client-side profile updates
DROP POLICY IF EXISTS "Users can update own basic profile" ON public.profiles;
CREATE POLICY "Users can update own basic profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND is_pass_pro IS NOT DISTINCT FROM (SELECT p.is_pass_pro FROM public.profiles p WHERE p.id = auth.uid())
    AND is_admin IS NOT DISTINCT FROM (SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid())
    AND pass_pro_plan IS NOT DISTINCT FROM (SELECT p.pass_pro_plan FROM public.profiles p WHERE p.id = auth.uid())
    AND referral_count IS NOT DISTINCT FROM (SELECT p.referral_count FROM public.profiles p WHERE p.id = auth.uid())
    AND won_referral_pro IS NOT DISTINCT FROM (SELECT p.won_referral_pro FROM public.profiles p WHERE p.id = auth.uid())
    AND wallet_balance_inr IS NOT DISTINCT FROM (SELECT p.wallet_balance_inr FROM public.profiles p WHERE p.id = auth.uid())
    AND welcome_gift_claimed IS NOT DISTINCT FROM (SELECT p.welcome_gift_claimed FROM public.profiles p WHERE p.id = auth.uid())
  );

-- 2. Immutable Wallet Ledger Table
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_inr NUMERIC(8,2) NOT NULL,
  kind TEXT NOT NULL, -- 'welcome_gift' | 'referral_bonus' | 'checkout_redeem'
  description TEXT NOT NULL DEFAULT '',
  ref_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_tx_user
  ON public.wallet_transactions (user_id, created_at DESC);

ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own wallet transactions" ON public.wallet_transactions;
CREATE POLICY "Users can view own wallet transactions"
  ON public.wallet_transactions FOR SELECT
  USING (auth.uid() = user_id OR (auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com');

GRANT SELECT ON TABLE public.wallet_transactions TO authenticated;
GRANT ALL ON TABLE public.wallet_transactions TO service_role;

-- 3. Claim ₹10 Welcome Gift RPC (Once per account, idempotent)
CREATE OR REPLACE FUNCTION public.claim_welcome_wallet_gift(
  p_source TEXT DEFAULT 'answer_key_surprise'
)
RETURNS JSONB AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_prof public.profiles%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('claimed', false, 'reason', 'not_authenticated', 'wallet_balance_inr', 0);
  END IF;

  SELECT * INTO v_prof FROM public.profiles WHERE id = v_uid FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('claimed', false, 'reason', 'profile_missing', 'wallet_balance_inr', 0);
  END IF;

  IF COALESCE(v_prof.welcome_gift_claimed, false) THEN
    RETURN jsonb_build_object(
      'claimed', false,
      'already_claimed', true,
      'wallet_balance_inr', COALESCE(v_prof.wallet_balance_inr, 0)
    );
  END IF;

  UPDATE public.profiles
  SET wallet_balance_inr = COALESCE(wallet_balance_inr, 0) + 10.00,
      welcome_gift_claimed = true,
      updated_at = now()
  WHERE id = v_uid
  RETURNING * INTO v_prof;

  INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  VALUES (
    v_uid,
    10.00,
    'welcome_gift',
    'Welcome Surprise Gift (' || LEFT(COALESCE(NULLIF(TRIM(p_source), ''), 'portal_signup'), 40) || ')',
    'welcome_' || v_uid::text
  )
  ON CONFLICT (ref_id) DO NOTHING;

  RETURN jsonb_build_object(
    'claimed', true,
    'already_claimed', false,
    'amount_inr', 10.00,
    'wallet_balance_inr', v_prof.wallet_balance_inr
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.claim_welcome_wallet_gift(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_welcome_wallet_gift(TEXT) TO authenticated, service_role;

-- 4. Update Referral Verification to also credit +₹5 Study Wallet (up to ₹50 cap)
CREATE OR REPLACE FUNCTION public._process_referral_verification(p_referred_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_ref_row RECORD;
  v_referrer RECORD;
  v_total_winners INT;
  v_ref_wallet_earned NUMERIC;
  v_max_seats CONSTANT INT := 500;
  v_ref_wallet_cap CONSTANT NUMERIC := 50.00;
BEGIN
  PERFORM pg_advisory_xact_lock(99887766);

  SELECT * INTO v_ref_row
  FROM public.referrals
  WHERE referred_user_id = p_referred_user_id AND status = 'pending';

  IF NOT FOUND THEN
    RETURN;
  END IF;

  UPDATE public.referrals
  SET status = 'verified', verified_at = now()
  WHERE id = v_ref_row.id;

  UPDATE public.profiles
  SET referral_count = referral_count + 1, updated_at = now()
  WHERE id = v_ref_row.referrer_id
  RETURNING * INTO v_referrer;

  -- Award +₹5 Study Wallet per verified friend (max ₹50 total referral credit)
  SELECT COALESCE(SUM(amount_inr), 0)
  INTO v_ref_wallet_earned
  FROM public.wallet_transactions
  WHERE user_id = v_ref_row.referrer_id AND kind = 'referral_bonus';

  IF v_ref_wallet_earned < v_ref_wallet_cap THEN
    UPDATE public.profiles
    SET wallet_balance_inr = COALESCE(wallet_balance_inr, 0) + 5.00,
        updated_at = now()
    WHERE id = v_ref_row.referrer_id;

    INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    VALUES (
      v_ref_row.referrer_id,
      5.00,
      'referral_bonus',
      'Friend Signup Wallet Reward (+₹5)',
      'ref_' || v_ref_row.id::text
    )
    ON CONFLICT (ref_id) DO NOTHING;
  END IF;

  IF v_referrer.referral_count >= 4 AND NOT v_referrer.won_referral_pro AND v_referrer.pass_pro_plan = 'free' THEN
    SELECT COUNT(*) INTO v_total_winners FROM public.profiles WHERE won_referral_pro = true;

    IF v_total_winners < v_max_seats THEN
      UPDATE public.profiles
      SET is_pass_pro = true,
          pass_pro_plan = 'referral_trial',
          won_referral_pro = true,
          pass_pro_expires_at = now() + INTERVAL '90 days',
          updated_at = now()
      WHERE id = v_referrer.id;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public._process_referral_verification(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public._process_referral_verification(UUID) TO service_role;

-- 5. Update handle_new_user & ensure_my_profile to auto-grant ₹10 Welcome Gift
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_ref_code TEXT;
  v_referrer_id UUID;
  v_is_admin BOOLEAN;
BEGIN
  v_ref_code := UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 6));
  v_is_admin := LOWER(COALESCE(NEW.email, '')) = 'mdtasleem7645@gmail.com';

  IF NEW.raw_user_meta_data ->> 'referred_by_code' IS NOT NULL THEN
    SELECT id INTO v_referrer_id
    FROM public.profiles
    WHERE referral_code = UPPER(TRIM(NEW.raw_user_meta_data ->> 'referred_by_code'))
      AND id <> NEW.id
    LIMIT 1;
  END IF;

  INSERT INTO public.profiles (
    id, email, full_name, is_admin, is_pass_pro, referral_code, referred_by,
    pass_pro_plan, wallet_balance_inr, welcome_gift_claimed
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    v_is_admin,
    v_is_admin,
    v_ref_code,
    v_referrer_id,
    CASE WHEN v_is_admin THEN 'paid' ELSE 'free' END,
    10.00,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  VALUES (NEW.id, 10.00, 'welcome_gift', 'Welcome Surprise Gift on Signup (+₹10)', 'welcome_' || NEW.id::text)
  ON CONFLICT (ref_id) DO NOTHING;

  IF v_referrer_id IS NOT NULL THEN
    INSERT INTO public.referrals (referrer_id, referred_user_id, referred_email, status)
    VALUES (v_referrer_id, NEW.id, NEW.email, 'pending')
    ON CONFLICT (referred_user_id) DO NOTHING;

    IF NEW.email_confirmed_at IS NOT NULL THEN
      PERFORM public._process_referral_verification(NEW.id);
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, pg_temp;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.ensure_my_profile(p_ref_code TEXT DEFAULT NULL)
RETURNS JSONB AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_user RECORD;
  v_profile public.profiles%ROWTYPE;
  v_ref_code TEXT;
  v_referrer_id UUID;
  v_is_admin BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT id, email, raw_user_meta_data, email_confirmed_at
  INTO v_user
  FROM auth.users
  WHERE id = v_uid;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_ref_code := UPPER(SUBSTRING(REPLACE(v_uid::text, '-', ''), 1, 6));
  v_is_admin := LOWER(COALESCE(v_user.email, '')) = 'mdtasleem7645@gmail.com';

  INSERT INTO public.profiles (
    id, email, full_name, is_admin, is_pass_pro, referral_code, pass_pro_plan,
    wallet_balance_inr, welcome_gift_claimed
  )
  VALUES (
    v_uid,
    v_user.email,
    COALESCE(v_user.raw_user_meta_data ->> 'full_name', split_part(v_user.email, '@', 1)),
    v_is_admin,
    v_is_admin,
    v_ref_code,
    CASE WHEN v_is_admin THEN 'paid' ELSE 'free' END,
    10.00,
    true
  )
  ON CONFLICT (id) DO NOTHING;

  UPDATE public.profiles
  SET
    referral_code = COALESCE(referral_code, v_ref_code),
    full_name = COALESCE(NULLIF(full_name, ''), v_user.raw_user_meta_data ->> 'full_name', split_part(v_user.email, '@', 1)),
    email = COALESCE(email, v_user.email),
    is_admin = CASE WHEN v_is_admin THEN true ELSE is_admin END,
    is_pass_pro = CASE WHEN v_is_admin THEN true ELSE is_pass_pro END,
    pass_pro_plan = CASE WHEN v_is_admin THEN 'paid' ELSE pass_pro_plan END,
    wallet_balance_inr = CASE
      WHEN NOT COALESCE(welcome_gift_claimed, false) THEN COALESCE(wallet_balance_inr, 0) + 10.00
      ELSE wallet_balance_inr
    END,
    welcome_gift_claimed = true,
    updated_at = now()
  WHERE id = v_uid
    AND (
      referral_code IS NULL
      OR NOT COALESCE(welcome_gift_claimed, false)
      OR (v_is_admin AND (NOT COALESCE(is_admin, false) OR NOT COALESCE(is_pass_pro, false) OR COALESCE(pass_pro_plan, 'free') <> 'paid'))
      OR NULLIF(full_name, '') IS NULL
      OR email IS NULL
    );

  INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
  VALUES (v_uid, 10.00, 'welcome_gift', 'Welcome Surprise Gift (+₹10)', 'welcome_' || v_uid::text)
  ON CONFLICT (ref_id) DO NOTHING;

  IF p_ref_code IS NOT NULL AND LENGTH(TRIM(p_ref_code)) >= 4 THEN
    SELECT * INTO v_profile FROM public.profiles WHERE id = v_uid;
    IF v_profile.referred_by IS NULL THEN
      SELECT id INTO v_referrer_id
      FROM public.profiles
      WHERE referral_code = UPPER(TRIM(p_ref_code)) AND id <> v_uid
      LIMIT 1;

      IF v_referrer_id IS NOT NULL THEN
        UPDATE public.profiles SET referred_by = v_referrer_id WHERE id = v_uid;

        INSERT INTO public.referrals (referrer_id, referred_user_id, referred_email, status)
        VALUES (v_referrer_id, v_uid, v_user.email, 'pending')
        ON CONFLICT (referred_user_id) DO NOTHING;

        IF v_user.email_confirmed_at IS NOT NULL THEN
          PERFORM public._process_referral_verification(v_uid);
        END IF;
      END IF;
    END IF;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_uid;
  RETURN to_jsonb(v_profile);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, pg_temp;

REVOKE ALL ON FUNCTION public.ensure_my_profile(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_my_profile(TEXT) TO authenticated, service_role;

-- 6. Safe Atomic Wallet Deduction Helper for Approved Payments (Admin UTR or Razorpay)
CREATE OR REPLACE FUNCTION public._deduct_wallet_for_payment(p_payment_id UUID)
RETURNS VOID AS $$
DECLARE
  v_pay RECORD;
  v_plan_cap NUMERIC;
  v_avail NUMERIC;
  v_deduct NUMERIC;
BEGIN
  SELECT * INTO v_pay FROM public.pass_pro_payments WHERE id = p_payment_id;
  IF NOT FOUND OR COALESCE(v_pay.status, '') <> 'approved' OR COALESCE(v_pay.wallet_used_inr, 0) <= 0 THEN
    RETURN;
  END IF;

  IF EXISTS (SELECT 1 FROM public.wallet_transactions WHERE ref_id = 'pay_' || p_payment_id::text) THEN
    RETURN;
  END IF;

  v_plan_cap := CASE
    WHEN COALESCE(v_pay.plan_key, 'pass_pro_annual') = 'maha_pack_vip' THEN 50.00
    WHEN COALESCE(v_pay.plan_key, 'pass_pro_annual') = 'cbat_express_15d' THEN 0.00
    ELSE 20.00
  END;

  SELECT COALESCE(wallet_balance_inr, 0) INTO v_avail FROM public.profiles WHERE id = v_pay.user_id FOR UPDATE;
  v_deduct := LEAST(COALESCE(v_avail, 0), COALESCE(v_pay.wallet_used_inr, 0), v_plan_cap);

  IF v_deduct > 0 THEN
    UPDATE public.profiles
    SET wallet_balance_inr = GREATEST(0, COALESCE(wallet_balance_inr, 0) - v_deduct),
        updated_at = now()
    WHERE id = v_pay.user_id;

    INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
    VALUES (
      v_pay.user_id,
      -v_deduct,
      'checkout_redeem',
      'Redeemed on ' || COALESCE(v_pay.plan_key, 'pass_pro_annual') || ' (-₹' || v_deduct::text || ')',
      'pay_' || p_payment_id::text
    )
    ON CONFLICT (ref_id) DO NOTHING;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public._deduct_wallet_for_payment(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public._deduct_wallet_for_payment(UUID) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_verify_payment(p_payment_id UUID, p_approve BOOLEAN)
RETURNS JSONB AS $$
DECLARE
  v_payment RECORD;
BEGIN
  IF (auth.jwt() ->> 'email') IS DISTINCT FROM 'mdtasleem7645@gmail.com' THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  SELECT * INTO v_payment FROM public.pass_pro_payments WHERE id = p_payment_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment record not found';
  END IF;

  IF p_approve THEN
    UPDATE public.pass_pro_payments
    SET status = 'approved', verified_at = now()
    WHERE id = p_payment_id;

    UPDATE public.profiles
    SET is_pass_pro = true,
        pass_pro_plan = 'paid',
        pass_pro_expires_at = now() + CASE
          WHEN COALESCE(v_payment.plan_key, 'pass_pro_annual') = 'cbat_express_15d' THEN INTERVAL '15 days'
          ELSE INTERVAL '365 days'
        END,
        updated_at = now()
    WHERE id = v_payment.user_id;

    PERFORM public._deduct_wallet_for_payment(p_payment_id);
  ELSE
    UPDATE public.pass_pro_payments
    SET status = 'rejected', verified_at = now()
    WHERE id = p_payment_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'status', CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.admin_verify_payment(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_verify_payment(UUID, BOOLEAN) TO authenticated, service_role;

-- 7. Backfill ₹10 Welcome Gift for existing users who haven't claimed it yet
WITH backfilled AS (
  UPDATE public.profiles
  SET wallet_balance_inr = COALESCE(wallet_balance_inr, 0) + 10.00,
      welcome_gift_claimed = true,
      updated_at = now()
  WHERE NOT COALESCE(welcome_gift_claimed, false)
  RETURNING id
)
INSERT INTO public.wallet_transactions (user_id, amount_inr, kind, description, ref_id)
SELECT id, 10.00, 'welcome_gift', 'Welcome Surprise Gift (+₹10)', 'welcome_' || id::text
FROM backfilled
ON CONFLICT (ref_id) DO NOTHING;
