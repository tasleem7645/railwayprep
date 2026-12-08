/**
 * Study Wallet & Welcome Gift Engine (₹10 Welcome Gift + +₹5 Verified Referral).
 * Strictly enforces partial redemption caps so 1-Year plans always require
 * a real payment (min ₹29 on ₹49 Pass Pro, min ₹99 on ₹149 Maha Pack).
 */

export const WALLET_WELCOME_GIFT_INR = 10;
export const WALLET_REFERRAL_BONUS_INR = 5;
export const WALLET_REFERRAL_CAP_INR = 50;

export const WALLET_PLAN_CAPS = {
  cbat_express_15d: { basePrice: 19, maxDiscountInr: 0, minPayableInr: 19 },
  pass_pro_annual: { basePrice: 49, maxDiscountInr: 20, minPayableInr: 29 },
  maha_pack_vip: { basePrice: 149, maxDiscountInr: 50, minPayableInr: 99 },
};

const SCRATCH_REVEALED_KEY = 'railwayprep_ak_gift_scratched_v1';

export function getWalletPlanCap(planKey = 'pass_pro_annual', basePriceOverride = null) {
  const cap = WALLET_PLAN_CAPS[planKey] || WALLET_PLAN_CAPS.pass_pro_annual;
  const basePrice = Math.max(1, Number(basePriceOverride || cap.basePrice || 49));
  const minPayableInr = Math.min(basePrice, Math.max(19, Number(cap.minPayableInr || 29)));
  const maxDiscountInr = Math.max(0, Math.min(Number(cap.maxDiscountInr || 0), basePrice - minPayableInr));
  return { basePrice, maxDiscountInr, minPayableInr };
}

/**
 * Pure checkout calculator combining optional coupon + Study Wallet balance
 * while strictly enforcing minimum real payable floor.
 */
export function computeWalletCheckoutQuote({
  planKey = 'pass_pro_annual',
  basePrice = null,
  walletBalance = 0,
  couponDiscountInr = 0,
  useWallet = true,
} = {}) {
  const { basePrice: base, maxDiscountInr, minPayableInr } = getWalletPlanCap(planKey, basePrice);
  const availWallet = Math.max(0, Number(walletBalance || 0));
  const rawCoupon = maxDiscountInr > 0 ? Math.max(0, Number(couponDiscountInr || 0)) : 0;
  const couponApplied = Number(Math.min(rawCoupon, maxDiscountInr).toFixed(2));
  const headroomForWallet = Math.max(0, maxDiscountInr - couponApplied);
  const maxWalletUsable = Number(Math.min(availWallet, headroomForWallet).toFixed(2));
  const walletApplied = useWallet ? maxWalletUsable : 0;
  const totalDiscount = Number(Math.min(maxDiscountInr, couponApplied + walletApplied).toFixed(2));
  const finalPayable = Number(Math.max(minPayableInr, base - totalDiscount).toFixed(2));
  const remainingWallet = Number(Math.max(0, availWallet - walletApplied).toFixed(2));

  return {
    planKey,
    basePrice: base,
    maxDiscountInr,
    minPayableInr,
    availableWallet: Number(availWallet.toFixed(2)),
    couponApplied,
    maxWalletUsable,
    walletApplied,
    totalDiscount,
    finalPayable,
    remainingWallet,
    walletAllowedOnPlan: maxDiscountInr > 0,
  };
}

export function getEffectiveWalletBalance(profile = null, user = null) {
  if (!user) return 0;
  if (profile && profile.wallet_balance_inr !== undefined && profile.wallet_balance_inr !== null) {
    const val = Number(profile.wallet_balance_inr);
    if (Number.isFinite(val)) return Math.max(0, Number(val.toFixed(2)));
  }
  // Graceful display before SQL migration runs: show ₹10 welcome credit ready for new/verified accounts
  return WALLET_WELCOME_GIFT_INR;
}

export function isSurpriseGiftScratched() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SCRATCH_REVEALED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSurpriseGiftScratched() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SCRATCH_REVEALED_KEY, '1');
  } catch {
    // Ignore storage error
  }
}
