-- Profiles privileged-columns guard (2026-12-22) — zero-payment loophole fix.
--
-- Problem (found in audit): the live UPDATE policy
-- "Users can update own basic profile" locks is_pass_pro / is_admin /
-- pass_pro_plan / referral_count / won_referral_pro / wallet_balance_inr /
-- welcome_gift_claimed, but NOT pass_pro_expires_at / paid_until /
-- pass_source. A student who ever received a Pass (trial / referral /
-- points / expired paid) could PATCH their own profile row through the
-- REST API, push the expiry years ahead and keep Pass Pro + ad-free
-- forever without paying.
--
-- Fix: a BEFORE INSERT OR UPDATE trigger that silently reverts every
-- privileged column to its previous value (UPDATE) or to a safe default
-- (INSERT) whenever the write comes from a direct client role
-- (anon / authenticated) and the caller is not the admin.
--
-- Why a trigger and not only a tighter policy WITH CHECK:
--   * It also covers INSERT (a direct insert with is_pass_pro = true).
--   * It does not depend on the exact live policy text, which is not in
--     this repo (the profiles policies were created outside migrations).
--   * Silent revert keeps normal profile edits working: a mixed PATCH
--     (name + tampered expiry) saves the name and drops the tamper,
--     instead of failing the whole request.
--
-- Who is NOT blocked (verified in repo, 2026-12-22):
--   * Service-role edge functions (verify-razorpay-payment,
--     razorpay-webhook, telegram-notify bot actions, ai-tutor,
--     mobile-password-auth): current_user = 'service_role'.
--   * SECURITY DEFINER RPCs (admin_grant_pass, admin_set_membership,
--     admin_verify_payment, admin_rollback_payment, redeem_coupon,
--     claim_welcome_wallet_gift, claim_referral /
--     _process_referral_verification, claim_live_surprise_reward,
--     claim_streak_reward, award_daily_live_prize,
--     _deduct_wallet_for_payment, handle_new_user signup insert):
--     inside a definer function current_user is the function owner
--     (postgres), never 'authenticated'. Every profile-updating RPC in
--     supabase/migrations is SECURITY DEFINER.
--   * pg_cron / SQL editor / migrations: current_user = 'postgres'.
--   * The admin's own direct REST writes: is_admin_jwt() bypass.
--   * The zz_apply_pass_duration_entitlement BEFORE UPDATE trigger on
--     profiles still runs after this guard (trigger names fire in
--     alphabetical order: aa_... before zz_...), so a genuine paid
--     activation still gets its entitlement extension, while a student
--     tamper is reverted before the entitlement trigger can see it.
--
-- IMPORTANT: this guard function must stay SECURITY INVOKER. If it were
-- SECURITY DEFINER, current_user inside it would always be the owner and
-- the guard would never block anyone.
--
-- Student self-service edits that keep working (direct REST, own row):
-- full_name, target_exam, exam_preferences, rrb_zone, category, gender,
-- leaderboard_opt_in, notification_prefs, daily_goal_questions, and any
-- other non-privileged column.
--
-- Apply order: run this migration on the live DB first, then deploy the
-- updated verify-razorpay-payment / razorpay-webhook edge functions.
-- Rollback: drop trigger aa_guard_profiles_privileged_columns on
-- public.profiles; drop function public.guard_profiles_privileged_columns();

create or replace function public.guard_profiles_privileged_columns()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $function$
begin
  -- Trusted server-side writers: service role, definer-function owner,
  -- cron, SQL editor. Only direct client roles are guarded.
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  -- Admin direct writes (admin panel / bot fallback paths).
  if coalesce(public.is_admin_jwt(), false) then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    -- Pass / money / identity columns: keep the stored value, whatever
    -- the client sent. Everything else in the row updates normally.
    new.is_pass_pro := old.is_pass_pro;
    new.is_admin := old.is_admin;
    new.pass_pro_plan := old.pass_pro_plan;
    new.pass_source := old.pass_source;
    new.pass_pro_expires_at := old.pass_pro_expires_at;
    new.paid_until := old.paid_until;
    new.referral_count := old.referral_count;
    new.won_referral_pro := old.won_referral_pro;
    new.wallet_balance_inr := old.wallet_balance_inr;
    new.welcome_gift_claimed := old.welcome_gift_claimed;
    new.referral_code := old.referral_code;
    new.referred_by := old.referred_by;
    new.email := old.email;
    new.phone := old.phone;
    new.id := old.id;
    new.created_at := old.created_at;
  elsif tg_op = 'INSERT' then
    -- A client-created profile row starts free and empty; Pass, wallet
    -- and referral state can only arrive through the trusted paths
    -- above (payment activation, definer RPCs, admin grant).
    new.is_pass_pro := false;
    new.is_admin := false;
    new.pass_pro_plan := 'free';
    new.pass_source := 'free';
    new.pass_pro_expires_at := null;
    new.paid_until := null;
    new.referral_count := 0;
    new.won_referral_pro := false;
    new.wallet_balance_inr := 0;
    new.welcome_gift_claimed := false;
  end if;

  return new;
end;
$function$;

-- Trigger functions are not RPCs: nobody should call this directly.
revoke all on function public.guard_profiles_privileged_columns()
  from public, anon, authenticated;

drop trigger if exists aa_guard_profiles_privileged_columns on public.profiles;
create trigger aa_guard_profiles_privileged_columns
  before insert or update on public.profiles
  for each row
  execute function public.guard_profiles_privileged_columns();
