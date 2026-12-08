-- =========================================================================
-- RAILWAYPREP PORTAL - SUPABASE SECURITY & PERFORMANCE ADVISOR HARDENING
-- Fixes:
--   1. 6 unindexed foreign keys (covering indexes)
--   2. 21 auth_rls_initplan warnings (wrap auth.uid() / auth.jwt() in (select ...))
--   3. 5 multiple_permissive_policies warnings on public.profiles
--   4. 4 rls_enabled_no_policy notices on service-role-only AI tables
--   5. 18 function_search_path_mutable warnings
--   6. Revoke anon EXECUTE on trigger, admin-only, auth-only & service-only RPCs
-- Safe & idempotent.
-- =========================================================================

-- 1. Covering indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_ai_predicted_questions_created_by
  ON public.ai_predicted_questions (created_by);

CREATE INDEX IF NOT EXISTS idx_pass_pro_payments_user_id
  ON public.pass_pro_payments (user_id);

CREATE INDEX IF NOT EXISTS idx_profiles_referred_by
  ON public.profiles (referred_by);

CREATE INDEX IF NOT EXISTS idx_question_reports_reporter_id
  ON public.question_reports (reporter_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id
  ON public.referrals (referrer_id);

CREATE INDEX IF NOT EXISTS idx_test_attempts_user_id
  ON public.test_attempts (user_id);

-- 2. RLS InitPlan Optimization + Unified Profiles SELECT Policy
DROP POLICY IF EXISTS "Admin can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users or admin can read profiles" ON public.profiles;
CREATE POLICY "Users or admin can read profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = id
    OR ((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com'
  );

DROP POLICY IF EXISTS "Users can update own basic profile" ON public.profiles;
CREATE POLICY "Users can update own basic profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK (
    (select auth.uid()) = id
    AND is_pass_pro IS NOT DISTINCT FROM (SELECT p.is_pass_pro FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND is_admin IS NOT DISTINCT FROM (SELECT p.is_admin FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND pass_pro_plan IS NOT DISTINCT FROM (SELECT p.pass_pro_plan FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND referral_count IS NOT DISTINCT FROM (SELECT p.referral_count FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND won_referral_pro IS NOT DISTINCT FROM (SELECT p.won_referral_pro FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND wallet_balance_inr IS NOT DISTINCT FROM (SELECT p.wallet_balance_inr FROM public.profiles p WHERE p.id = (select auth.uid()))
    AND welcome_gift_claimed IS NOT DISTINCT FROM (SELECT p.welcome_gift_claimed FROM public.profiles p WHERE p.id = (select auth.uid()))
  );

DROP POLICY IF EXISTS "Users can read own test attempts" ON public.test_attempts;
CREATE POLICY "Users can read own test attempts"
  ON public.test_attempts FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own test attempts" ON public.test_attempts;
CREATE POLICY "Users can insert own test attempts"
  ON public.test_attempts FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can manage own saved sessions" ON public.saved_sessions;
CREATE POLICY "Users can manage own saved sessions"
  ON public.saved_sessions FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can read own payments" ON public.pass_pro_payments;
CREATE POLICY "Users can read own payments"
  ON public.pass_pro_payments FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR ((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com'
  );

DROP POLICY IF EXISTS "Users can submit payment UTR" ON public.pass_pro_payments;
CREATE POLICY "Users can submit payment UTR"
  ON public.pass_pro_payments FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND status = 'pending'::text);

DROP POLICY IF EXISTS "Users can view their referrals" ON public.referrals;
CREATE POLICY "Users can view their referrals"
  ON public.referrals FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = referrer_id
    OR (select auth.uid()) = referred_user_id
    OR ((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com'
  );

DROP POLICY IF EXISTS "Anyone can submit question reports" ON public.question_reports;
CREATE POLICY "Anyone can submit question reports"
  ON public.question_reports FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(TRIM(BOTH FROM question_uid)) > 0
    AND length(TRIM(BOTH FROM issue_type)) > 0
    AND status = 'open'::text
    AND (reporter_id IS NULL OR (select auth.uid()) = reporter_id)
  );

DROP POLICY IF EXISTS "Admin or reporter can read question reports" ON public.question_reports;
CREATE POLICY "Admin or reporter can read question reports"
  ON public.question_reports FOR SELECT TO authenticated
  USING (
    ((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com'
    OR (select auth.uid()) = reporter_id
  );

DROP POLICY IF EXISTS "Admin can update question reports" ON public.question_reports;
CREATE POLICY "Admin can update question reports"
  ON public.question_reports FOR UPDATE TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com')
  WITH CHECK (((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com');

DROP POLICY IF EXISTS "Admin can delete question reports" ON public.question_reports;
CREATE POLICY "Admin can delete question reports"
  ON public.question_reports FOR DELETE TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com');

DROP POLICY IF EXISTS "Users can read own study state" ON public.user_study_state;
CREATE POLICY "Users can read own study state"
  ON public.user_study_state FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own study state" ON public.user_study_state;
CREATE POLICY "Users can insert own study state"
  ON public.user_study_state FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can update own study state" ON public.user_study_state;
CREATE POLICY "Users can update own study state"
  ON public.user_study_state FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users read own AI usage" ON public.ai_tutor_daily_usage;
CREATE POLICY "Users read own AI usage"
  ON public.ai_tutor_daily_usage FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own Telegram link" ON public.telegram_account_links;
CREATE POLICY "Users manage own Telegram link"
  ON public.telegram_account_links FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own Telegram link codes" ON public.telegram_link_codes;
CREATE POLICY "Users manage own Telegram link codes"
  ON public.telegram_link_codes FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own AI memory" ON public.user_ai_memory;
CREATE POLICY "Users manage own AI memory"
  ON public.user_ai_memory FOR ALL TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can view own wallet transactions" ON public.wallet_transactions;
CREATE POLICY "Users can view own wallet transactions"
  ON public.wallet_transactions FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = user_id
    OR ((select auth.jwt()) ->> 'email') = 'mdtasleem7645@gmail.com'
  );

-- 3. Explicit deny policies for service-role-only AI cache/telemetry tables
DROP POLICY IF EXISTS "Service role only ai_explanation_cache" ON public.ai_explanation_cache;
CREATE POLICY "Service role only ai_explanation_cache"
  ON public.ai_explanation_cache FOR ALL TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Service role only ai_feedback" ON public.ai_feedback;
CREATE POLICY "Service role only ai_feedback"
  ON public.ai_feedback FOR ALL TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Service role only predicted_question_votes" ON public.predicted_question_votes;
CREATE POLICY "Service role only predicted_question_votes"
  ON public.predicted_question_votes FOR ALL TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Service role only telegram_ai_daily_usage" ON public.telegram_ai_daily_usage;
CREATE POLICY "Service role only telegram_ai_daily_usage"
  ON public.telegram_ai_daily_usage FOR ALL TO anon, authenticated
  USING (false) WITH CHECK (false);

-- 4. Pin immutable search_path on all remaining public functions
ALTER FUNCTION public.admin_get_ledger_snapshot() SET search_path = public, pg_temp;
ALTER FUNCTION public.bump_question_doubt_click(text, text, text, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.claim_referral(text) SET search_path = public, auth, pg_temp;
ALTER FUNCTION public.find_similar_ai_cache(text, text, text, real) SET search_path = public, pg_temp;
ALTER FUNCTION public.find_stale_negative_ai_cache(integer) SET search_path = public, pg_temp;
ALTER FUNCTION public.flag_answer_key_objection(text, text, text, text, boolean) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_answer_key_multidim_ranks(text, text, numeric, numeric, text, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_answer_key_shift_stats(text, numeric, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_answer_key_shift_stats_v2(text, numeric, text, text, numeric) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_exam_shifts_comparison(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_referral_campaign_status() SET search_path = public, pg_temp;
ALTER FUNCTION public.get_shift_leaderboard(text, numeric) SET search_path = public, pg_temp;
ALTER FUNCTION public.get_shift_objection_counts(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.handle_user_email_confirmed() SET search_path = public, auth, pg_temp;
ALTER FUNCTION public.record_question_telemetry_batch(jsonb) SET search_path = public, pg_temp;
ALTER FUNCTION public.submit_answer_key_rank(text, text, text, text, text, numeric, numeric, numeric, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.submit_answer_key_rank_v2(text, text, text, text, text, numeric, numeric, numeric, numeric, text, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.vote_predicted_question(text, text, smallint) SET search_path = public, pg_temp;

-- 5. Least-privilege EXECUTE restrictions (preserve public anon RPCs; restrict internal/admin/auth RPCs)
REVOKE ALL ON FUNCTION public.handle_user_email_confirmed() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.find_stale_negative_ai_cache(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_stale_negative_ai_cache(integer) TO service_role;

REVOKE ALL ON FUNCTION public.find_similar_ai_cache(text, text, text, real) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_similar_ai_cache(text, text, text, real) TO service_role;

REVOKE ALL ON FUNCTION public.vote_predicted_question(text, text, smallint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vote_predicted_question(text, text, smallint) TO service_role;

REVOKE ALL ON FUNCTION public.bump_question_doubt_click(text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bump_question_doubt_click(text, text, text, text) TO service_role;

REVOKE ALL ON FUNCTION public.admin_get_ledger_snapshot() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_ledger_snapshot() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.claim_referral(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_referral(text) TO authenticated, service_role;
