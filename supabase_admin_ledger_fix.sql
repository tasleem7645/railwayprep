-- =========================================================================
-- Idempotent Fix: Supabase Table Grants, Admin Ledger Snapshot RPC & Backfill
-- Resolves: "42501 permission denied for table profiles" for Admin CRM &
--           Edge Functions (sheets-sync, verify-razorpay-payment, pass_pro_payments)
-- Safe to run multiple times in Supabase Dashboard -> SQL Editor.
-- =========================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

DO $$
DECLARE
  t TEXT;
  all_tables TEXT[] := ARRAY[
    'profiles',
    'pass_pro_payments',
    'referrals',
    'test_attempts',
    'saved_sessions',
    'question_reports',
    'user_study_state',
    'answer_key_shift_entries',
    'answer_key_objection_flags'
  ];
BEGIN
  FOREACH t IN ARRAY all_tables LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO service_role', t);
    END IF;
  END LOOP;

  IF to_regclass('public.profiles') IS NOT NULL THEN
    GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
  END IF;
  IF to_regclass('public.pass_pro_payments') IS NOT NULL THEN
    GRANT SELECT, INSERT ON TABLE public.pass_pro_payments TO authenticated;
  END IF;
  IF to_regclass('public.referrals') IS NOT NULL THEN
    GRANT SELECT ON TABLE public.referrals TO authenticated;
  END IF;
  IF to_regclass('public.test_attempts') IS NOT NULL THEN
    GRANT SELECT, INSERT ON TABLE public.test_attempts TO authenticated;
  END IF;
  IF to_regclass('public.saved_sessions') IS NOT NULL THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.saved_sessions TO authenticated;
  END IF;
  IF to_regclass('public.question_reports') IS NOT NULL THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.question_reports TO authenticated;
    GRANT INSERT ON TABLE public.question_reports TO anon;
  END IF;
  IF to_regclass('public.user_study_state') IS NOT NULL THEN
    GRANT SELECT, INSERT, UPDATE ON TABLE public.user_study_state TO authenticated;
  END IF;
END $$;

-- Ensure core RPC functions are callable
DO $$
BEGIN
  IF to_regprocedure('public.get_referral_campaign_status()') IS NOT NULL THEN
    GRANT EXECUTE ON FUNCTION public.get_referral_campaign_status() TO anon, authenticated, service_role;
  END IF;
  IF to_regprocedure('public.ensure_my_profile(text)') IS NOT NULL THEN
    GRANT EXECUTE ON FUNCTION public.ensure_my_profile(TEXT) TO authenticated, service_role;
  END IF;
  IF to_regprocedure('public.admin_verify_payment(uuid, boolean)') IS NOT NULL THEN
    GRANT EXECUTE ON FUNCTION public.admin_verify_payment(UUID, BOOLEAN) TO authenticated, service_role;
  END IF;
END $$;

-- Authoritative Admin-only snapshot RPC for Users CRM & Income Ledger
CREATE OR REPLACE FUNCTION public.admin_get_ledger_snapshot()
RETURNS JSONB AS $$
DECLARE
  v_email TEXT := LOWER(COALESCE(auth.jwt() ->> 'email', ''));
  v_profiles JSONB;
  v_payments JSONB;
BEGIN
  IF v_email <> 'mdtasleem7645@gmail.com' THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  SELECT COALESCE(jsonb_agg(to_jsonb(p) ORDER BY p.created_at DESC), '[]'::jsonb)
  INTO v_profiles
  FROM (SELECT * FROM public.profiles ORDER BY created_at DESC LIMIT 5000) p;

  SELECT COALESCE(jsonb_agg(to_jsonb(pay) ORDER BY pay.created_at DESC), '[]'::jsonb)
  INTO v_payments
  FROM (SELECT * FROM public.pass_pro_payments ORDER BY created_at DESC LIMIT 5000) pay;

  RETURN jsonb_build_object('profiles', v_profiles, 'payments', v_payments);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.admin_get_ledger_snapshot() TO authenticated, service_role;

-- Backfill any existing auth.users who didn't have a profiles row yet
INSERT INTO public.profiles (id, email, full_name, is_admin, is_pass_pro, referral_code, pass_pro_plan)
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1)),
  LOWER(COALESCE(u.email, '')) = 'mdtasleem7645@gmail.com',
  LOWER(COALESCE(u.email, '')) = 'mdtasleem7645@gmail.com',
  UPPER(SUBSTRING(REPLACE(u.id::text, '-', ''), 1, 6)),
  CASE WHEN LOWER(COALESCE(u.email, '')) = 'mdtasleem7645@gmail.com' THEN 'paid' ELSE 'free' END
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
