-- Fix: pass_pro_payments amount check still used the old ₹49 Pass Pro pricing.
-- New Year pricing is ₹99 base with up to ₹70 wallet/coupon discount
-- (payable floor ₹29), so pending-row inserts from create-razorpay-order
-- (e.g. amount ₹49 + wallet ₹40) violated the old check
-- (wallet <= 20 and amount + wallet <= 49) and silently failed, leaving
-- verify-razorpay-payment with no pending row to approve.
-- Floors stay enforced so underpriced Pass purchases remain impossible.

alter table public.pass_pro_payments
  drop constraint if exists pass_pro_payments_amount_plan_check;

alter table public.pass_pro_payments
  add constraint pass_pro_payments_amount_plan_check check (
    case coalesce(plan_key, 'pass_pro_annual')
      when 'cbat_express_15d' then
        amount = 19 and coalesce(wallet_used_inr, 0) = 0
      when 'pass_pro_annual' then
        amount >= 29 and amount <= 99
        and coalesce(wallet_used_inr, 0) >= 0
        and coalesce(wallet_used_inr, 0) <= 70
        and (amount + coalesce(wallet_used_inr, 0)) <= 99
      when 'maha_pack_vip' then
        amount >= 49 and amount <= 149
        and coalesce(wallet_used_inr, 0) >= 0
        and coalesce(wallet_used_inr, 0) <= 100
        and (amount + coalesce(wallet_used_inr, 0)) <= 149
      else false
    end
  );
