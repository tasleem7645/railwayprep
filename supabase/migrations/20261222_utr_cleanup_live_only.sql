-- UTR / manual-UPI cleanup — LIVE-APPROVAL ONLY (2026-12-22).
-- DO NOT APPLY at preview time. Apply only when the owner approves the
-- UTR-cleanup preview for live, together with the code + edge-function
-- deploy, because this changes live behaviour:
--   1. Students can no longer insert arbitrary pending payment rows.
--      The only client insert left is the Razorpay success fallback
--      (payment_method='razorpay', ref pay_…), which PassProModal uses
--      after a captured payment if the order row is missing.
--   2. admin_manual_payment (Manual Paid Entry backend) is revoked from
--      every client role. Grant Pass (admin_grant_pass / membership)
--      stays as the only manual way to give a Pass.
-- Old records are kept; no column is renamed or dropped.

drop policy if exists "Users can submit payment UTR" on public.pass_pro_payments;
drop policy if exists "Users can submit Razorpay payment fallback" on public.pass_pro_payments;
create policy "Users can submit Razorpay payment fallback"
  on public.pass_pro_payments
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'pending'
    and payment_method = 'razorpay'
    and utr_or_payment_id like 'pay_%'
  );

revoke all on function public.admin_manual_payment(text, numeric, text, text, text, integer, boolean, text)
  from public, anon, authenticated;
