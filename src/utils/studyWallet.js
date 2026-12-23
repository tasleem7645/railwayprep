/**
 * Study Wallet & New Year Limited Offer Engine
 * Public offer: base ₹99, pay ₹49 with ₹40 Study Wallet + ₹10 auto gift
 * for 18 months / 547 days (1 Year + 6 Months Free),
 * ₹40 Signup Bonus (checkout discount only). Referral credit is separate:
 * friend buys Pass Pro Rs49+ -> Rs40 credit -> free 3-month Pass, no limit.
 * Checkout resolves user's silent tier seamlessly on the payment page.
 */

export const WALLET_WELCOME_GIFT_INR = 40;
export const WALLET_REFERRAL_BONUS_INR = 40;
export const WALLET_REFERRAL_COUNT_CAP = 5;
export const WALLET_REFERRAL_CAP_INR = 200; // 5 × ₹40 = ₹200 (+ ₹40 signup = ₹240 max)
export const PASS_PRO_OFFER_VALIDITY_DAYS = 547; // 1 Year + 6 Months Bonus

export const WALLET_PLAN_CAPS = {
  pass_pro_annual: { basePrice: 99, maxDiscountInr: 70, minPayableInr: 29 },
  maha_pack_vip: { basePrice: 149, maxDiscountInr: 100, minPayableInr: 49 },
};

const SCRATCH_REVEALED_KEY = 'railwayprep_ak_gift_scratched_v1';

export function getWalletPlanCap(planKey = 'pass_pro_annual', basePriceOverride = null) {
  const cap = WALLET_PLAN_CAPS[planKey] || WALLET_PLAN_CAPS.pass_pro_annual;
  const basePrice = Math.max(1, Number(basePriceOverride || cap.basePrice || 99));
  const minPayableInr = Math.min(basePrice, Math.max(19, Number(cap.minPayableInr || 29)));
  const maxDiscountInr = Math.max(0, Math.min(Number(cap.maxDiscountInr || 0), basePrice - minPayableInr));
  return { basePrice, maxDiscountInr, minPayableInr };
}

// paidReferralCount = friends who actually bought Pass Pro for Rs49+
// (referral_credits earned/redeemed), NOT signup invites.
export function resolveSilentCheckoutTier(paidReferralCount = 0, basePrice = 99) {
  const refs = Math.max(0, Number(paidReferralCount || 0));
  const base = Math.max(19, Number(basePrice || 99));
  if (refs >= 2) {
    const floor = Math.min(base, 29);
    return {
      tierKey: 'vip_2plus_referrals',
      tierLabel: 'Top Referrer VIP Benefit',
      tierFloorInr: floor,
      tierMaxDiscountInr: Math.max(0, base - floor),
      maxWalletRedeemInr: Math.max(0, base - floor),
    };
  }
  if (refs === 1) {
    const floor = Math.min(base, 39);
    return {
      tierKey: 'unlocked_1_referral',
      tierLabel: '1-Friend Referral Benefit',
      tierFloorInr: floor,
      tierMaxDiscountInr: Math.max(0, base - floor),
      maxWalletRedeemInr: Math.max(0, base - floor),
    };
  }
  const floor = Math.min(base, 49);
  return {
    tierKey: 'new_year_auto',
    tierLabel: 'New Year Gift Auto-Applied',
    tierFloorInr: floor,
    tierMaxDiscountInr: Math.max(0, base - floor),
    maxWalletRedeemInr: Math.min(WALLET_WELCOME_GIFT_INR, Math.max(0, base - floor)),
  };
}

/**
 * Pure checkout calculator combining optional coupon + Study Wallet balance
 * and silent checkout-only tier resolution (0 paid referrals -> ₹49, 1 -> ₹39, 2+ -> ₹29).
 */
export function computeWalletCheckoutQuote({
  planKey = 'pass_pro_annual',
  basePrice = null,
  walletBalance = 0,
  couponDiscountInr = 0,
  useWallet = true,
  paidReferralCount = 0,
  autoCheckoutOffer = false,
  minPayableFloorInr = 0,
} = {}) {
  const { basePrice: base, maxDiscountInr, minPayableInr } = getWalletPlanCap(planKey, basePrice);
  const availWallet = Math.max(0, Number(walletBalance || 0));

  if (autoCheckoutOffer && planKey === 'pass_pro_annual') {
    // Pending duration entitlement: payable floor Rs49 (extra duration
    // condition), referral tier does not apply. Mirrors create-razorpay-order.
    const tier = minPayableFloorInr >= 49
      ? resolveSilentCheckoutTier(0, base)
      : resolveSilentCheckoutTier(paidReferralCount, base);
    const rawCoupon = tier.tierMaxDiscountInr > 0 ? Math.max(0, Number(couponDiscountInr || 0)) : 0;
    const manualCouponApplied = Number(Math.min(rawCoupon, tier.tierMaxDiscountInr).toFixed(2));
    const remainingHeadroom = Math.max(0, tier.tierMaxDiscountInr - manualCouponApplied);
    const walletRedeemCap = Math.min(tier.maxWalletRedeemInr, remainingHeadroom);
    const maxWalletUsable = Number(Math.min(availWallet, walletRedeemCap).toFixed(2));
    const walletApplied = useWallet ? maxWalletUsable : 0;

    // Auto-apply New Year checkout gift silently so signed-in checkout resolves to the tier payable
    // without deducting more wallet than the user actually owns.
    const autoCouponApplied = useWallet
      ? Number(Math.max(0, tier.tierMaxDiscountInr - manualCouponApplied - walletApplied).toFixed(2))
      : ((paidReferralCount <= 0 || minPayableFloorInr >= 49) && manualCouponApplied === 0 ? Math.min(10, tier.tierMaxDiscountInr) : 0);

    const couponApplied = Number((manualCouponApplied + autoCouponApplied).toFixed(2));
    const totalDiscount = Number(Math.min(tier.tierMaxDiscountInr, couponApplied + walletApplied).toFixed(2));
    const finalPayable = Number(Math.max(tier.tierFloorInr, base - totalDiscount).toFixed(2));
    const remainingWallet = Number(Math.max(0, availWallet - walletApplied).toFixed(2));

    return {
      planKey,
      basePrice: base,
      maxDiscountInr: tier.tierMaxDiscountInr,
      minPayableInr: tier.tierFloorInr,
      tierKey: tier.tierKey,
      tierLabel: tier.tierLabel,
      availableWallet: Number(availWallet.toFixed(2)),
      manualCouponApplied,
      autoCouponApplied,
      // True when the wallet balance is below ₹40 and the auto offer covers
      // more than the ₹10 gift to still reach the ₹49 offer price. UI must
      // then label it "offer price ₹49", not a ₹40 wallet + ₹10 gift split
      // the student does not actually have.
      autoOfferCoversWalletGap: autoCouponApplied > 10,
      autoCouponCode: autoCouponApplied > 0 ? 'AUTO_OFFER' : '',
      couponApplied,
      maxWalletUsable,
      walletApplied,
      totalDiscount,
      finalPayable,
      remainingWallet,
      walletAllowedOnPlan: tier.tierMaxDiscountInr > 0,
    };
  }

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
    tierKey: 'standard',
    tierLabel: '',
    availableWallet: Number(availWallet.toFixed(2)),
    manualCouponApplied: couponApplied,
    autoCouponApplied: 0,
    autoOfferCoversWalletGap: false,
    autoCouponCode: '',
    couponApplied,
    maxWalletUsable,
    walletApplied,
    totalDiscount,
    finalPayable,
    remainingWallet,
    walletAllowedOnPlan: maxDiscountInr > 0,
  };
}

/**
 * Real wallet balance, or null when it is not known yet (signed in but the
 * profile has not loaded). Never invent a ₹40 fallback: a student who has
 * already spent the signup bonus must not be shown ₹40 again. Callers show
 * a loading/— state for null and use 0 for quote math (the auto offer still
 * resolves Pass Pro to the ₹49 offer price; the server quote is final).
 */
export function getEffectiveWalletBalance(profile = null, user = null) {
  if (!user) return 0;
  if (profile && profile.wallet_balance_inr !== undefined && profile.wallet_balance_inr !== null) {
    const val = Number(profile.wallet_balance_inr);
    if (Number.isFinite(val)) return Math.max(0, Number(val.toFixed(2)));
  }
  return null;
}

export function isWalletBalanceKnown(profile = null, user = null) {
  return getEffectiveWalletBalance(profile, user) !== null;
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
