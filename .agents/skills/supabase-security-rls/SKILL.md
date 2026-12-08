---
name: supabase-security-rls
description: >-
  Enforces Supabase PostgreSQL security & performance hygiene across SQL migrations,
  RLS InitPlan policies, SECURITY DEFINER search_path hardening, least-privilege grants,
  and foreign-key indexing.
---

# Supabase Security, RLS & Performance Guardrails

Use this skill whenever writing or modifying `supabase_*.sql` migrations, `supabase/functions/`, or frontend `.rpc(...)` calls.

## Mandatory SQL Migration Rules
1. **InitPlan-Cached Auth in RLS Policies (`0003_auth_rls_initplan`):**
   - Always wrap `auth.uid()` and `auth.jwt()` inside scalar subqueries: `(select auth.uid())`, `(select auth.jwt())`. Never use bare `auth.uid()` inside `USING` or `WITH CHECK` clauses.
2. **Single Permissive Policy per Role & Action (`0006_multiple_permissive_policies`):**
   - Never define two separate permissive `SELECT` policies (e.g., Admin + Owner) on the same table (`public.profiles`). Combine them with `OR` in one policy.
3. **Hardened `SECURITY DEFINER` Functions (`0011` / `0028` / `0029`):**
   - Every `SECURITY DEFINER` function MUST specify `SET search_path = public, pg_temp` (add `auth` only when reading `auth.users`).
   - Trigger functions (e.g., `handle_new_user`, `handle_user_email_confirmed`) and internal helpers (`_deduct_wallet_for_payment`, `_process_referral_verification`) must `REVOKE ALL ON FUNCTION ... FROM PUBLIC, anon, authenticated`.
   - Service-role-only / admin functions (`find_stale_negative_ai_cache`, `admin_get_ledger_snapshot`, `admin_verify_payment`, `claim_referral`, `claim_welcome_wallet_gift`, `ensure_my_profile`) must NOT grant `EXECUTE` to `anon`.
4. **Covering Indexes on Foreign Keys (`0001_unindexed_foreign_keys`):**
   - Every `FOREIGN KEY` column (`user_id`, `referred_by`, `referrer_id`, `reporter_id`, `created_by`, etc.) must have a covering index (`CREATE INDEX IF NOT EXISTS ...`).
5. **CI Deployment Wiring:**
   - Every new `supabase_*.sql` migration MUST be added to `.github/workflows/deploy-supabase-functions.yml` and applied via `supabase:apply_migration`.

## Verification Checklist
1. Check `supabase:get_advisors` (`type: "security"` and `type: "performance"`) after every migration.
2. Confirm critical public anonymous portal flows (`get_referral_campaign_status`, `get_shift_leaderboard`, `submit_answer_key_rank_v2`, `get_answer_key_multidim_ranks`, `record_question_telemetry_batch`) remain executable for `anon`.
