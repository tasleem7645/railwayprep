import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X, Crown, CheckCircle2, Copy, Check, CreditCard,
  ArrowRight, Clock, AlertCircle, ShieldCheck, LogIn, Gift,
  Share2, Send, Users, ShieldOff, Lock,
  Download, Printer, FileText, Wallet
} from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue, resolvePassProCoupon } from '../config/monetizationConfig';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance } from '../utils/studyWallet';
import { supabase } from '../lib/supabaseClient';
import { loadRazorpayCheckout, preloadRazorpayCheckout } from '../utils/razorpayLoader';
import {
  generateOrderCode,
  downloadPaymentReceiptPng,
  printPaymentReceiptPdf,
} from '../utils/paymentReceiptGenerator';
import {
  buildReferralShareMessage,
  downloadReferralPosterPng,
} from '../utils/referralPosterGenerator';
import { trackEvent } from '../analytics';
import { trackCheckoutStart } from '../utils/activityTracker';
import { TEST_COUNT_LABEL } from '../constants';
import { isAdFreeUser } from '../utils/passType';
import { CheckoutHelpCard } from './SupportAccess';

const SUPPORT_EMAIL = 'support@railwayprep.com';
// Student-facing checkout failure: never show server/secret configuration
// detail. The real error goes to console only.
const GENERIC_CHECKOUT_ERROR =
  `Online payment could not be started right now. Please try again in a few minutes. ` +
  `If the problem continues, email ${SUPPORT_EMAIL} and we will help you activate Pass Pro.`;

// A pending row whose utr is `order_<id>` is only an order that was created
// before checkout opened — the student may have closed Razorpay, failed or
// cancelled without paying. It must never block paying again. Only a recent
// pending row with a real Razorpay payment id (pay_…) means money may have
// been taken and activation is still catching up.
const REAL_PENDING_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
function isRecentRealPendingPayment(payment) {
  if (!payment || payment.status !== 'pending') return false;
  const utr = String(payment.utr_or_payment_id || '');
  if (!utr.startsWith('pay_')) return false;
  const created = new Date(payment.created_at || 0).getTime();
  return Number.isFinite(created) && Date.now() - created < REAL_PENDING_WINDOW_MS;
}
function isAbandonedOrderPayment(payment) {
  return (
    payment?.status === 'pending' &&
    String(payment.utr_or_payment_id || '').startsWith('order_')
  );
}

export default function PassProModal({
  user,
  profile,
  hasPassPro,
  campaignStatus,
  sitePricing = null,
  initialTab = null,
  initialPlanKey = 'pass_pro_annual',
  // 'modal' = legacy overlay (kept for compatibility). 'page' = full-page
  // checkout for the /pass-pro route: no backdrop, no close-X, back link,
  // order summary first, referral as a secondary section below the buy flow.
  // Prefer PassProPageView.jsx for the page route.
  variant = 'modal',
  onClose,
  onOpenAuth,
  onUnlockSuccess,
  onNavigateRoute,
}) {
  const isPage = variant === 'page';
  const { payments, referral, community } = MONETIZATION_CONFIG;
  const rawPlanCatalog = payments.plans || {};
  const planCatalog = useMemo(() => {
    const next = { ...rawPlanCatalog };
    // CBAT practice is free inside Pass Pro — never sell it as a separate plan.
    delete next.cbat_express_15d;
    if (sitePricing?.active) {
      if (Number(sitePricing.passProPrice) >= 19 && next.pass_pro_annual) {
        next.pass_pro_annual = {
          ...next.pass_pro_annual,
          price: Number(sitePricing.passProPrice),
          badge: sitePricing.flashBadge || next.pass_pro_annual.badge,
        };
      }
      if (Number(sitePricing.mahaPackPrice) >= 49 && next.maha_pack_vip) {
        next.maha_pack_vip = {
          ...next.maha_pack_vip,
          price: Number(sitePricing.mahaPackPrice),
        };
      }
    }
    return next;
  }, [rawPlanCatalog, sitePricing]);
  // Admin-overridable Maha Pack price (planCatalog already applies sitePricing).
  const mahaPackPrice = planCatalog.maha_pack_vip?.price ?? payments.plans?.maha_pack_vip?.price;
  const isPaidPro = isAdFreeUser(profile, hasPassPro);
  // Buy intent is the default: with no explicit tab, always land on the paid
  // tab. Referral opens only on explicit referral intent (initialTab).
  const resolvedDefaultTab =
    initialTab === 'paid' || initialTab === 'referral' ? initialTab : 'paid';
  const [activeTab, setActiveTab] = useState(resolvedDefaultTab); // 'referral' | 'paid'
  // Explicit referral intent: every "Refer and Earn" entry point (side panel,
  // pricing tracker, in-modal buttons) must land on the referral view for
  // every user type. Without this, the paid-user status screen and the
  // pending-payment screen below blocked the referral tab completely.
  const [referralIntent, setReferralIntent] = useState(initialTab === 'referral');
  // Page mode: referral is a secondary section below the buy flow, expanded
  // only on explicit referral intent — it never replaces checkout.
  const [showReferral, setShowReferral] = useState(initialTab === 'referral');
  // Lets an already-active paid PRO reach checkout to renew/extend.
  const [forceCheckout, setForceCheckout] = useState(false);
  const openReferralTab = () => {
    setReferralIntent(true);
    setShowReferral(true);
    setActiveTab('referral');
  };
  const openPaidTab = () => {
    setReferralIntent(false);
    setActiveTab('paid');
  };
  const [selectedPlanKey, setSelectedPlanKey] = useState(
    initialPlanKey !== 'cbat_express_15d' && planCatalog[initialPlanKey]
      ? initialPlanKey
      : 'pass_pro_annual'
  );
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedYt, setCopiedYt] = useState(false);
  const [refreshingPayment, setRefreshingPayment] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [useWallet, setUseWallet] = useState(true);
  const [entitlementMonths, setEntitlementMonths] = useState(null);
  useEffect(() => {
    if (!user?.id) return undefined;
    let live = true;
    (async () => {
      try {
        const { supabase: sb } = await import('../lib/supabaseClient');
        const { data } = await sb.rpc('get_my_pass_duration_entitlement');
        if (live && data?.duration_months) setEntitlementMonths(Number(data.duration_months));
      } catch {}
    })();
    return () => { live = false; };
  }, [user?.id]);
  const [abandonedCheckout, setAbandonedCheckout] = useState(() => {
    try {
      const ts = Number(localStorage.getItem('railwayprep_checkout_started_ts') || 0);
      return ts > 0 && Date.now() - ts > 15000 && Date.now() - ts < 48 * 3600 * 1000;
    } catch {
      return false;
    }
  });
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [successExpiry, setSuccessExpiry] = useState('');
  // Just-paid guard: once a payment succeeds (or is being verified) the
  // checkout + Pay button are replaced entirely, so a student who returns
  // from PhonePe/GPay can never tap Pay a second time on this screen.
  const [justPaid, setJustPaid] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [verifyTimedOut, setVerifyTimedOut] = useState(false);
  // Active paid PRO buying again must confirm first (renewal extends expiry).
  const [renewConfirm, setRenewConfirm] = useState(false);
  // Synchronous re-entry guard: state updates are async, so a fast double
  // tap could otherwise create two orders before checkoutBusy re-renders.
  const checkoutBusyRef = useRef(false);
  const [pendingPayment, setPendingPayment] = useState(null);
  const [runtimeRzp, setRuntimeRzp] = useState({ checked: false, configured: false, keyId: '', mode: '' });

  const activePlan = planCatalog[selectedPlanKey] || {
    key: 'pass_pro_annual',
    name: 'RailwayPrep Pass Pro (18M)',
    price: payments.passProPrice,
    regularPrice: payments.passProRegularPrice,
    validityDays: payments.passProValidityDays,
    tagNote: '[NEW YEAR 18M]',
    tagline: `1 Year + 6 Months FREE (547 Days) · All ${TEST_COUNT_LABEL} mock tests and NCERT labs (PYQ PDFs free for everyone)`,
  };

  const markCheckoutIntentStarted = () => {
    try {
      localStorage.setItem('railwayprep_checkout_started_ts', String(Date.now()));
    } catch {}
  };

  const envRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId) ? payments.razorpayKeyId : '';
  const resolvedRazorpayKey = envRazorpayKey || runtimeRzp.keyId || '';
  // null = signed in but profile (and real wallet balance) not loaded yet.
  // Show loading/— instead of inventing ₹40; quote math uses 0 meanwhile and
  // the auto offer still resolves to the ₹49 offer price.
  const walletBalanceRaw = getEffectiveWalletBalance(profile, user);
  const walletKnown = walletBalanceRaw !== null;
  const walletBalance = user ? (walletBalanceRaw ?? 0) : 40; // guest preview: ₹40 welcome wallet after free signup
  const couponRes = useMemo(() => {
    if (activePlan.key === 'cbat_express_15d' || !appliedCoupon?.valid) {
      return { valid: false, discountInr: 0 };
    }
    if (appliedCoupon.source === 'db') {
      const pct = Number(appliedCoupon.valuePct || 0);
      const disc = pct > 0
        ? Math.min(Math.max(1, Math.round((activePlan.price * Math.min(75, pct)) / 100)), Math.max(0, activePlan.price - 19))
        : Number(appliedCoupon.discountInr || 0);
      return { valid: true, code: appliedCoupon.code, discountInr: disc };
    }
    return resolvePassProCoupon(appliedCoupon.code, activePlan.price, activePlan.key);
  }, [activePlan.key, activePlan.price, appliedCoupon]);
  const checkoutQuote = computeWalletCheckoutQuote({
    planKey: activePlan.key,
    basePrice: activePlan.price,
    walletBalance,
    couponDiscountInr: couponRes.discountInr || 0,
    useWallet: Boolean(useWallet),
    autoCheckoutOffer: activeTab === 'paid',
    minPayableFloorInr: entitlementMonths ? 49 : 0,
  });
  const effectivePrice = checkoutQuote.finalPayable;
  const orderCode = generateOrderCode(user, profile?.referral_code || 'VIP99');

  useEffect(() => {
    if (envRazorpayKey || activeTab !== 'paid') return undefined;
    let live = true;
    const sbUrl = import.meta.env?.VITE_SUPABASE_URL || 'https://xzzupkexiztaustarwff.supabase.co';
    const sbKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU';
    fetch(`${sbUrl}/functions/v1/create-razorpay-order`, {
      method: 'GET',
      headers: sbKey ? { apikey: sbKey } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!live) return;
        setRuntimeRzp({
          checked: true,
          configured: Boolean(data?.configured),
          keyId: data?.key_id || '',
          mode: data?.mode || '',
        });
      })
      .catch(() => {
        if (live) setRuntimeRzp((prev) => ({ ...prev, checked: true }));
      });
    return () => { live = false; };
  }, [envRazorpayKey, activeTab]);

  // Warm the Razorpay SDK as soon as the paid tab is visible so checkout
  // opens without waiting for the script download after order creation.
  useEffect(() => {
    if (activeTab === 'paid' || isPage) preloadRazorpayCheckout();
  }, [activeTab, isPage]);

  useEffect(() => {
    if (initialTab === 'paid' || initialTab === 'referral') {
      setActiveTab(initialTab);
      setReferralIntent(initialTab === 'referral');
      if (initialTab === 'referral') setShowReferral(true);
    }
  }, [initialTab]);

  useEffect(() => {
    if (isPage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, isPage]);

  const handleApplyCoupon = async (rawCode) => {
    if (activePlan.key === 'cbat_express_15d') {
      setAppliedCoupon(null);
      setCouponMsg(`Coupons apply to the ₹${payments.passProPrice} Pass Pro (18M) and ₹${mahaPackPrice} Maha Pack plans.`);
      return;
    }
    const codeToCheck = typeof rawCode === 'string' ? rawCode : couponInput;
    if (typeof rawCode === 'string') setCouponInput(rawCode);
    const res = resolvePassProCoupon(codeToCheck, activePlan.price, activePlan.key);
    if (res.valid) {
      setAppliedCoupon(res);
      setAbandonedCheckout(false);
      setCouponMsg(res.message);
      trackEvent('promo_coupon_applied', { code: res.code, final_price: res.finalPrice, plan: activePlan.key });
      return;
    }

    // Check dynamic discount coupons created in Admin Panel
    try {
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase.rpc('preview_discount_coupon', {
        p_code: codeToCheck,
        p_base_price: activePlan.price,
      });
      if (!error && data?.valid) {
        const dbCoupon = {
          valid: true,
          source: 'db',
          code: data.code,
          valuePct: data.value_pct,
          discountInr: Number(data.discount_inr || 0),
          finalPrice: Number(data.final_price || activePlan.price),
          message: data.message,
        };
        setAppliedCoupon(dbCoupon);
        setAbandonedCheckout(false);
        setCouponMsg(data.message);
        trackEvent('promo_coupon_applied', { code: data.code, final_price: dbCoupon.finalPrice, plan: activePlan.key, source: 'db' });
        return;
      }
      if (data?.message) {
        setAppliedCoupon(null);
        setCouponMsg(data.message);
        return;
      }
    } catch {}

    setAppliedCoupon(null);
    setCouponMsg(res.message || 'Invalid coupon code.');
  };

  const refCode = profile?.referral_code || '';
  const refLink = refCode ? `${window.location.origin}/?ref=${refCode}` : window.location.origin;
  const refCount = profile?.referral_count || 0;
  const seatsLeft = campaignStatus?.seats_left ?? referral.maxSeats;
  const maxSeats = campaignStatus?.max_seats ?? referral.maxSeats;
  const campaignActive = campaignStatus?.is_active !== false && seatsLeft > 0;

  const fetchLatestPayment = React.useCallback(async () => {
    if (!user?.id) return null;
    // Only the columns the modal/receipt actually render (was select *).
    const { data } = await supabase
      .from('pass_pro_payments')
      .select('id, status, amount, plan_key, utr_or_payment_id, user_email, payment_method, created_at, verified_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);
    if (data && data.length > 0) {
      // A newer abandoned order_ row must not hide an earlier real pay_
      // payment that is still activating — surface that one first.
      const chosen = data.find(isRecentRealPendingPayment) || data[0];
      setPendingPayment(chosen);
      return chosen;
    }
    return null;
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    fetchLatestPayment();
  }, [user?.id, fetchLatestPayment]);

  const handleRefreshPaymentStatus = async () => {
    if (refreshingPayment) return;
    setRefreshingPayment(true);
    try {
      await fetchLatestPayment();
      if (onUnlockSuccess) await onUnlockSuccess();
    } finally {
      setRefreshingPayment(false);
    }
  };

  // Auto status polling: after paying in a UPI app the student may land
  // back here unsure whether it worked. Poll the payment row + profile
  // every 4s (max ~2 min) and flip to the success screen ourselves —
  // the student never has to guess or pay again to "check".
  const pollPaymentStatus = React.useCallback(async () => {
    if (!user?.id) return false;
    try {
      const [{ data: rows }, { data: prof }] = await Promise.all([
        supabase
          .from('pass_pro_payments')
          .select('id, status, amount, plan_key, utr_or_payment_id, user_email, payment_method, created_at, verified_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('profiles')
          .select('is_pass_pro, pass_pro_plan, paid_until, pass_pro_expires_at')
          .eq('id', user.id)
          .maybeSingle(),
      ]);
      if (rows?.length) {
        const chosen = rows.find(isRecentRealPendingPayment) || rows[0];
        setPendingPayment(chosen);
      }
      const approvedRow = (rows || []).find(
        (r) => ['approved', 'verified'].includes(String(r.status || '').toLowerCase())
          && Date.now() - new Date(r.created_at || 0).getTime() < 24 * 60 * 60 * 1000
      );
      const passActive = Boolean(prof?.is_pass_pro) || Boolean(approvedRow);
      if (passActive) {
        const expiry = prof?.paid_until || prof?.pass_pro_expires_at || '';
        if (expiry) setSuccessExpiry(expiry);
        setSuccessMsg('Payment successful — your Pass Pro is now active.');
        setJustPaid(true);
        setVerifyingPayment(false);
        try { localStorage.removeItem('railwayprep_checkout_started_ts'); } catch {}
        if (onUnlockSuccess) { try { await onUnlockSuccess(); } catch {} }
        return true;
      }
    } catch (pollErr) {
      console.warn('Payment status poll failed:', pollErr);
    }
    return false;
  }, [user?.id, onUnlockSuccess]);

  // Poll while a real pay_ payment is pending activation (incl. when the
  // student reopens this page after paying in their UPI app).
  const pendingIsReal = isRecentRealPendingPayment(pendingPayment);
  useEffect(() => {
    if (!user?.id || justPaid) return undefined;
    if (!verifyingPayment && !pendingIsReal) return undefined;
    let live = true;
    let tries = 0;
    const tick = async () => {
      tries += 1;
      const done = await pollPaymentStatus();
      if (!live || done) return;
      if (tries >= 30) {
        setVerifyingPayment(false);
        setVerifyTimedOut(true);
      }
    };
    tick();
    const id = setInterval(tick, 4000);
    return () => { live = false; clearInterval(id); };
  }, [user?.id, justPaid, verifyingPayment, pendingIsReal, pollPaymentStatus]);

  const handleCopyRef = () => {
    trackEvent('referral_share', { channel: 'copy' });
    navigator.clipboard?.writeText(refLink);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const shareText = buildReferralShareMessage({ refCode, refLink, channel: 'whatsapp' });
  const tgShareText = buildReferralShareMessage({ refCode, refLink, channel: 'telegram' });
  const ytShareText = buildReferralShareMessage({ refCode, refLink, channel: 'youtube' });
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(tgShareText)}`;

  const handleCopyYtCaption = () => {
    trackEvent('referral_share', { channel: 'youtube_caption' });
    navigator.clipboard?.writeText(ytShareText);
    setCopiedYt(true);
    setTimeout(() => setCopiedYt(false), 2500);
  };

  const handleRazorpayCheckout = async () => {
    // Re-entry guard: one order per attempt. Busy stays on until Razorpay
    // is dismissed, fails, or verification finishes — never just until
    // rzp.open() returns.
    if (checkoutBusyRef.current) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSuccessExpiry('');
    setJustPaid(false);
    setVerifyTimedOut(false);
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in to your free account to unlock Pass Pro.');
      return;
    }
    // Already-PRO renewal: warn once that this extends the current expiry
    // (server adds validity from max(now, paid_until)); second tap proceeds.
    if (isPaidPro && profile?.pass_pro_plan === 'paid' && !renewConfirm) {
      setRenewConfirm(true);
      return;
    }

    checkoutBusyRef.current = true;
    setCheckoutBusy(true);
    const releaseBusy = () => {
      checkoutBusyRef.current = false;
      setCheckoutBusy(false);
    };

    markCheckoutIntentStarted();
    trackEvent('pass_pro_click', {
      plan: activePlan.key,
      action: 'checkout_start',
      method: 'razorpay',
      amount: effectivePrice,
    });
    trackCheckoutStart({ plan: activePlan.key });
    try {
      // Start the SDK download in parallel with order creation instead of
      // serially after it.
      const sdkPromise = loadRazorpayCheckout();
      sdkPromise.catch(() => {});

      let orderPayload = null;
      let orderErrMsg = '';

      // Server-side authoritative Razorpay Order creation
      try {
        const { data: orderData, error: fnErr } = await supabase.functions.invoke('create-razorpay-order', {
          body: {
            planKey: activePlan.key,
            couponCode: activePlan.key !== 'cbat_express_15d' && appliedCoupon?.valid ? appliedCoupon.code : '',
            useWallet: Boolean(useWallet),
          },
        });
        if (!fnErr && orderData?.order_id) {
          orderPayload = orderData;
        } else {
          if (orderData?.error) {
            orderErrMsg = orderData.error;
          } else if (fnErr?.context?.json) {
            try {
              const parsed = await fnErr.context.json();
              orderErrMsg = parsed?.error || '';
            } catch {}
          }
          if (!orderErrMsg && fnErr?.message) orderErrMsg = fnErr.message;
        }
      } catch (edgeErr) {
        console.warn('Edge function create-razorpay-order unavailable:', edgeErr);
      }

      if (!orderPayload?.order_id) {
        // Detail (may mention server configuration) stays in console only.
        console.warn('Razorpay order creation failed:', orderErrMsg || 'no order_id returned');
        setErrorMsg(GENERIC_CHECKOUT_ERROR);
        releaseBusy();
        return;
      }

      const checkoutKey = orderPayload.key_id || resolvedRazorpayKey;
      if (!checkoutKey) {
        console.warn('Razorpay checkout key missing in order payload and runtime config');
        setErrorMsg(GENERIC_CHECKOUT_ERROR);
        releaseBusy();
        return;
      }

      const RazorpaySDK = await sdkPromise;
      // Set once Razorpay reports a terminal outcome, so the dismiss
      // handler does not overwrite a success/failure message.
      let checkoutSettled = false;
      const options = {
        key: checkoutKey,
        amount: orderPayload.amount || effectivePrice * 100,
        currency: orderPayload.currency || 'INR',
        order_id: orderPayload.order_id,
        name: payments.payeeName || 'RailwayPrep PRO',
        description: orderPayload.description || 'RailwayPrep Pass Pro (18 Months · 547 Days)',
        prefill: {
          name: profile?.full_name || '',
          email: user.email || '',
          ...(profile?.phone ? { contact: profile.phone } : {}),
        },
        theme: { color: '#C24E0A' },
        modal: {
          ondismiss: () => {
            if (checkoutSettled) return;
            checkoutSettled = true;
            // Tell the server this attempt was abandoned so the pending row
            // becomes Incomplete Checkout instead of sitting in admin as a
            // fake Pending Approval. Fire-and-forget: if it fails, age-based
            // expiry and the next order creation clean it up.
            supabase.functions.invoke('create-razorpay-order', {
              body: { action: 'mark_checkout_closed', orderId: orderPayload.order_id, outcome: 'dismissed' },
            }).catch(() => {});
            releaseBusy();
            setErrorMsg(
              'Checkout was closed before payment. No payment was completed — ' +
                'you can tap Pay again whenever you are ready.'
            );
          },
        },
        handler: async function (response) {
          checkoutSettled = true;
          try {
            if (response?.razorpay_payment_id && response?.razorpay_order_id && response?.razorpay_signature) {
              const { data: verifyData, error: verifyErr } = await supabase.functions.invoke(
                'verify-razorpay-payment',
                {
                  body: {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  },
                }
              );
              if (!verifyErr && verifyData?.verified) {
                try {
                  localStorage.removeItem('railwayprep_checkout_started_ts');
                } catch {}
                setAbandonedCheckout(false);
                setRenewConfirm(false);
                const expiry = verifyData.expires_at || profile?.paid_until || profile?.pass_pro_expires_at || '';
                setSuccessExpiry(expiry);
                setSuccessMsg(
                  'Payment successful — your Pass Pro is now active' +
                    (expiry ? '.' : ' for 18 months (547 days).')
                );
                setJustPaid(true);
                setVerifyingPayment(false);
                fetchLatestPayment().catch(() => {});
                // Await the profile refresh so the rest of the app already
                // shows PRO when the student taps Start Practising.
                if (onUnlockSuccess) {
                  try {
                    await onUnlockSuccess();
                  } catch (refreshErr) {
                    console.warn('Profile refresh after payment failed:', refreshErr);
                  }
                }
                return;
              }
              console.warn('Payment verification did not confirm activation:', verifyErr || verifyData);
            }

            if (response?.razorpay_payment_id) {
              const planNotePrefix = activePlan.tagNote ? `${activePlan.tagNote} ` : '';
              const walletTag = checkoutQuote.walletApplied > 0 ? `Wallet -₹${checkoutQuote.walletApplied} | ` : '';
              const autoCouponTag = checkoutQuote.autoCouponApplied > 0 ? `Auto ${checkoutQuote.autoCouponCode} (-₹${checkoutQuote.autoCouponApplied}) | ` : '';
              const manualCouponTag = checkoutQuote.manualCouponApplied > 0 && appliedCoupon?.valid ? `Coupon: ${appliedCoupon.code} (-₹${checkoutQuote.manualCouponApplied}) | ` : '';
              const payNotes = `${planNotePrefix}${walletTag}${manualCouponTag}${autoCouponTag}Ref: ${orderCode}`;
              const { data: insRow, error: insErr } = await supabase
                .from('pass_pro_payments')
                .insert({
                  user_id: user.id,
                  user_email: user.email,
                  amount: effectivePrice,
                  plan_key: activePlan.key,
                  wallet_used_inr: checkoutQuote.walletApplied,
                  payment_method: 'razorpay',
                  utr_or_payment_id: response.razorpay_payment_id,
                  notes: payNotes,
                  status: 'pending',
                })
                .select('id, status, amount, plan_key, utr_or_payment_id, user_email, payment_method, created_at, verified_at')
                .single();
              if (insRow) {
                setPendingPayment(insRow);
                supabase.functions.invoke('sheets-sync', { body: { mode: 'payment', payment_id: insRow.id } }).catch(() => {});
                supabase.functions.invoke('telegram-notify', { body: { mode: 'payment_alert', payment_id: insRow.id } }).catch(() => {});
              } else if (insErr) {
                console.warn('Pending payment record insert failed:', insErr);
              }
              // Money may already be taken — switch to the verifying
              // screen (no Pay button) and let polling confirm activation.
              setVerifyingPayment(true);
              setVerifyTimedOut(false);
              fetchLatestPayment().catch(() => {});
            }
          } finally {
            releaseBusy();
          }
        },
      };

      const rzp = new RazorpaySDK(options);
      rzp.on('payment.failed', (resp) => {
        checkoutSettled = true;
        console.warn('Razorpay payment failed:', resp?.error);
        // Mark the attempt failed server-side (a retry inside checkout that
        // later succeeds still activates — verify accepts failed rows).
        supabase.functions.invoke('create-razorpay-order', {
          body: { action: 'mark_checkout_closed', orderId: orderPayload.order_id, outcome: 'failed' },
        }).catch(() => {});
        releaseBusy();
        setErrorMsg(
          'The payment could not be completed. If any amount was deducted, it is ' +
            'auto-refunded by your bank within 5–7 working days. You can try again.'
        );
      });
      rzp.open();
      // Busy intentionally stays on: ondismiss / payment.failed / handler
      // release it when Razorpay reaches a terminal state.
    } catch (err) {
      console.warn('Unable to launch Razorpay Checkout:', err);
      setErrorMsg(GENERIC_CHECKOUT_ERROR);
      releaseBusy();
    }
  };

  const openPolicyLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      if (!isPage && onClose) onClose();
      onNavigateRoute(routeKey);
    }
  };

  const realPending = isRecentRealPendingPayment(pendingPayment);
  const abandonedOrder = isAbandonedOrderPayment(pendingPayment);
  const staleRealPending =
    pendingPayment?.status === 'pending' &&
    String(pendingPayment.utr_or_payment_id || '').startsWith('pay_') &&
    !realPending;
  const activeExpiry = profile?.paid_until || profile?.pass_pro_expires_at || '';
  const activeExpiryLabel = activeExpiry
    ? new Date(activeExpiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <div
      {...(isPage
        ? { 'aria-labelledby': 'passpro-modal-title' }
        : { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'passpro-modal-title' })}
      onClick={
        isPage
          ? undefined
          : (e) => {
              if (e.target === e.currentTarget && onClose) onClose();
            }
      }
      className={
        isPage
          ? 'min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:px-4 sm:py-8'
          : 'fixed inset-0 z-[70] bg-[#0B0E14]/75 backdrop-blur-xs flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overscroll-contain'
      }
    >
      {isPage && (
        <div className="max-w-3xl mx-auto mb-3">
          <a
            href="/pricing"
            onClick={(e) => openPolicyLink(e, 'pricing')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline underline-offset-2"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Pricing</span>
          </a>
        </div>
      )}
      <div
        className={
          isPage
            ? 'max-w-3xl mx-auto w-full rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm text-[#111827] dark:text-[#F8FAFC] relative overflow-hidden'
            : 'max-w-lg w-full max-h-[calc(100dvh-1.5rem)] rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-2xl overflow-y-auto overscroll-contain custom-scrollbar text-[#111827] dark:text-[#F8FAFC] relative'
        }
      >
        {/* Sticky Charcoal Masthead (Option 4 Flagship) */}
        <div className={`rp-keep-dark sticky top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-r from-[#181B22] to-[#242936] px-4 sm:px-6 py-3.5 border-b border-[#2A303E] text-white ${justPaid || verifyingPayment ? 'hidden' : ''}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#EA580C]">
              <Crown className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-black text-white truncate">RailwayPrep Pass Pro</div>
              <div className="text-[10.5px] font-bold text-[#FDBA74] truncate">
                {campaignActive
                  ? 'Study Wallet Offer Available'
                  : 'One-Time Payment · Zero Auto-Renewal'}
              </div>
            </div>
          </div>
          {!isPage && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Pass Pro dialog"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {justPaid ? (
          <div className="py-8 sm:py-10 max-w-md mx-auto px-1" role="status" aria-live="polite">
            <div className="text-center">
              <div className="w-[72px] h-[72px] mx-auto rounded-full bg-[#15803D] text-white rp-keep-white flex items-center justify-center">
                <Check className="w-9 h-9" strokeWidth={3} aria-hidden="true" />
              </div>
              <h2 id="passpro-modal-title" className="text-[34px] leading-tight font-extrabold tracking-tight text-[#111827] dark:text-white mt-6">
                ₹{Number(effectivePrice).toFixed(2)}
              </h2>
              <p className="text-[15px] font-medium text-[#64748B] dark:text-[#94A3B8] mt-1">Paid successfully</p>
              <p className="text-[15px] font-medium text-[#111827] dark:text-[#E2E8F0] leading-relaxed mt-4">
                Your Pass Pro is active{(successExpiry || activeExpiryLabel) ? <> until {successExpiry ? new Date(successExpiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : activeExpiryLabel}</> : ' for 18 months (547 days)'}.
              </p>
            </div>

            <dl className="mt-8 border-t border-[#E5E7EB] dark:border-[#252B3B] divide-y divide-[#E5E7EB] dark:divide-[#252B3B] text-left">
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-sm text-[#64748B] dark:text-[#94A3B8]">Plan</dt>
                <dd className="text-sm font-semibold text-[#111827] dark:text-white text-right">Pass Pro (18 months)</dd>
              </div>
              {(successExpiry || activeExpiryLabel) && (
                <div className="flex items-center justify-between gap-4 py-4">
                  <dt className="text-sm text-[#64748B] dark:text-[#94A3B8]">Valid until</dt>
                  <dd className="text-sm font-semibold text-[#111827] dark:text-white text-right">{successExpiry ? new Date(successExpiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : activeExpiryLabel}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-sm text-[#64748B] dark:text-[#94A3B8]">Status</dt>
                <dd className="text-sm font-semibold text-[#15803D] dark:text-[#4ADE80]">Active</dd>
              </div>
            </dl>

            <div className="mt-6 rounded-xl bg-[#FFF4E8] dark:bg-orange-950/25 px-5 py-4 text-left">
              <p className="text-sm font-medium text-[#7C4A2D] dark:text-[#FED7AA] leading-relaxed">
                Please do not pay again. If your UPI app still shows a Pay button, that is only the old payment screen. Close the UPI app and return here. Paying again can charge you twice.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-8 w-full min-h-[54px] py-3.5 rounded-xl bg-[#0F1B2D] hover:bg-[#1B2C44] dark:bg-white dark:hover:bg-[#E2E8F0] text-white dark:text-[#0F1B2D] font-semibold text-[15px] cursor-pointer transition-colors"
            >
              Start Practising
            </button>
            <p className="mt-4 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              A confirmation email with your receipt has been sent to you.
            </p>
            <p className="mt-3 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              Need help with this payment?{' '}
              <a
                href="https://railwayprep.com/support?cat=payment"
                className="font-semibold text-[#0F1B2D] dark:text-white underline underline-offset-2"
              >
                Contact us
              </a>
            </p>
          </div>
        ) : verifyingPayment ? (
          <div className="py-8 sm:py-10 max-w-md mx-auto px-1" role="status" aria-live="polite">
            <div className="text-center">
              <div className="relative w-[72px] h-[72px] mx-auto" aria-hidden="true">
                <div className="absolute inset-0 rounded-full border-[5px] border-[#E5E7EB] dark:border-[#252B3B]" />
                <div className="absolute inset-0 rounded-full border-[5px] border-transparent border-t-[#0F1B2D] dark:border-t-white animate-spin" />
              </div>
              <h2 id="passpro-modal-title" className="text-[34px] leading-tight font-extrabold tracking-tight text-[#111827] dark:text-white mt-6">
                ₹{Number(effectivePrice).toFixed(2)}
              </h2>
              <p className="text-[15px] font-medium text-[#64748B] dark:text-[#94A3B8] mt-1">Confirming your payment</p>
              <p className="text-[15px] font-medium text-[#111827] dark:text-[#E2E8F0] leading-relaxed mt-4 max-w-sm mx-auto">
                We are confirming your payment automatically. This usually takes a few seconds. Please stay on this page.
              </p>
            </div>

            <ol className="mt-8 border-t border-[#E5E7EB] dark:border-[#252B3B] divide-y divide-[#E5E7EB] dark:divide-[#252B3B] text-left">
              <li className="flex items-center gap-3 py-4">
                <span className="w-6 h-6 shrink-0 rounded-full bg-[#15803D] text-white rp-keep-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-[#111827] dark:text-white">Payment received from your UPI app</span>
              </li>
              <li className="flex items-center gap-3 py-4">
                <span className="w-6 h-6 shrink-0 flex items-center justify-center" aria-hidden="true">
                  <span className="w-5 h-5 rounded-full border-2 border-[#E5E7EB] dark:border-[#334155] border-t-[#0F1B2D] dark:border-t-white animate-spin" />
                </span>
                <span className="text-sm font-semibold text-[#111827] dark:text-white">Confirming with the bank</span>
              </li>
              <li className="flex items-center gap-3 py-4">
                <span className="w-6 h-6 shrink-0 flex items-center justify-center" aria-hidden="true">
                  <span className="w-5 h-5 rounded-full border-2 border-[#E5E7EB] dark:border-[#334155]" />
                </span>
                <span className="text-sm text-[#94A3B8] dark:text-[#64748B]">Activating your Pass Pro</span>
              </li>
            </ol>

            <div className="mt-6 rounded-xl bg-[#FFF4E8] dark:bg-orange-950/25 px-5 py-4 text-left">
              <p className="text-sm font-medium text-[#7C4A2D] dark:text-[#FED7AA] leading-relaxed">
                Please do not pay again while we check. If your UPI app still shows a Pay button, close the UPI app. Paying again can charge you twice.
              </p>
            </div>
            <p className="mt-6 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              This page updates automatically. You do not need to refresh.
            </p>
            <p className="mt-3 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
              Need help with this payment?{' '}
              <a
                href="https://railwayprep.com/support?cat=payment"
                className="font-semibold text-[#0F1B2D] dark:text-white underline underline-offset-2"
              >
                Contact us
              </a>
            </p>
          </div>
        ) : isPaidPro && !referralIntent && !forceCheckout ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 flex items-center justify-center mx-auto">
              <Crown className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-2xl font-black text-[#111827] dark:text-[#F8FAFC]">
              Your Pass Pro Is Active
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-sm mx-auto">
              All {TEST_COUNT_LABEL} CBT mock tests, NCERT Science labs and solved PDFs are unlocked on your account ({user?.email}){profile?.pass_pro_plan === 'paid' ? ', with a 100% ad-free experience' : '. Ads still show on points/referral PRO — paid Pass Pro removes them'}.
              {activeExpiryLabel ? <> Your pass is active until <b>{activeExpiryLabel}</b>.</> : null}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'approved' });
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FB923C] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Receipt (PNG)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  printPaymentReceiptPdf({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'pdf', status: 'approved' });
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#0EA5E9] border border-[#DFE3E8] dark:border-[#252B3B] text-[#0369A1] dark:text-[#38BDF8] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF Receipt</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={openReferralTab}
                className="px-5 py-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Gift className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                <span>Refer and Earn Points</span>
              </button>
              {profile?.pass_pro_plan === 'paid' && (
                <button
                  type="button"
                  onClick={() => {
                    setForceCheckout(true);
                    setActiveTab('paid');
                  }}
                  className="px-5 py-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Crown className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>Renew / Extend Pass Pro</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs cursor-pointer transition-colors"
              >
                Start Practising Now
              </button>
            </div>
          </div>
        ) : realPending && !referralIntent && !forceCheckout ? (
          <div className="text-center py-5 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
              Activating Your Pass Pro
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-sm mx-auto">
              We have received your payment reference <b className="text-[#111827] dark:text-white font-mono">{pendingPayment.utr_or_payment_id}</b> (₹{pendingPayment.amount}). We are checking your payment status automatically every few seconds — please do not pay again, even if your UPI app still shows a Pay button. {verifyTimedOut ? 'It is taking longer than usual; ' : ''}You can also tap Check Activation Status, or email{' '}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#EA580C] font-bold hover:underline">{SUPPORT_EMAIL}</a>{' '}
              with this Payment ID if it stays inactive.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'pending' });
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FB923C] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Acknowledgement Slip (PNG)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  printPaymentReceiptPdf({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'pdf', status: 'pending' });
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#0EA5E9] border border-[#DFE3E8] dark:border-[#252B3B] text-[#0369A1] dark:text-[#38BDF8] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF Slip</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                disabled={refreshingPayment}
                onClick={handleRefreshPaymentStatus}
                className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs cursor-pointer disabled:opacity-60"
              >
                {refreshingPayment ? 'Checking…' : 'Check Activation Status'}
              </button>
              <a
                href={community.telegramBotUrl || 'https://t.me/RailwayPrepOfficialBot'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 text-[#0369A1] dark:text-[#38BDF8] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Contact Support on Telegram</span>
              </a>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Pass Pro activation help')}`}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <span>Email {SUPPORT_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={openReferralTab}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#C24E0A] dark:text-[#FB923C] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refer and Earn Points</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Intro Summary + Active Notice */}
            <div className="pb-3 order-1">
              {isPage ? (
                <h1 id="passpro-modal-title" className="font-display text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                  Unlock All {TEST_COUNT_LABEL} Mocks &amp; PYQs
                </h1>
              ) : (
                <h2 id="passpro-modal-title" className="font-display text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                  Unlock All {TEST_COUNT_LABEL} Mocks &amp; PYQs
                </h2>
              )}
              <p className="text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8] mt-1">
                Pass Pro base price ₹{payments.passProPrice} — pay ₹49 with your ₹40 Study Wallet + ₹10 auto gift, for 18 months (547 days: 1 Year + 6 Months FREE). 21,483+ PYQs and 26 NCERT labs, 100% ad-free on paid plans. A4 solved PYQ PDFs are free for everyone, no login.
              </p>
              <ul className="mt-2 space-y-1 text-[12.5px] font-semibold text-[#111827] dark:text-[#E2E8F0]">
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Railway: 3,110+ mocks, 15 ITI trades, CBAT</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>SSC: 5,207 mocks (GD 965 + MTS 409 + CGL Tier-I 498 + CGL Tier-II 160 + CHSL Tier-I 1,183 + CHSL Tier-II 78 + Delhi Police Constable 383 + Selection Post 201 + Stenographer 187 + JE Civil 174 + JE Electrical 129 + JE Mechanical 108 + SI Delhi Police & CAPF 294 + JHT 106 + DP Head Constable 303 + DP Driver 29)</span>
                </li>
              </ul>
              <p className="text-[12px] leading-relaxed text-[#475569] dark:text-[#94A3B8] mt-2">
                Free before you buy — Railway: Shift 1 papers free (Shifts 2 &amp; 3 free after login); SSC GD: 121 free tests and SSC MTS: 72 free tests (selected shifts + every chapter Part 1).
              </p>
              {isPaidPro && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Your Pass Pro is active. Refer friends — when a friend buys Pass Pro for ₹49+, you earn a ₹40 credit for a free 3-month Pass.</span>
                </div>
              )}
              {hasPassPro && profile?.pass_pro_plan === 'referral_trial' && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Referral Pass active. Upgrade: base ₹{payments.passProPrice}, pay ₹49 with ₹40 wallet + ₹10 gift — 18 months ad-free.</span>
                </div>
              )}
            </div>

            {/* Segmented tab switcher — modal only. On the /pass-pro page the
                buy flow is primary and referral sits below it, no tabs. */}
            {!isPage && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] mb-4 order-1" role="tablist" aria-label="Pass Pro options">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'referral'}
                onClick={openReferralTab}
                className={`min-h-[48px] py-2 px-2 rounded-lg text-[12.5px] font-extrabold transition-colors flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  activeTab === 'referral'
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span>Refer Friends</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase ${activeTab === 'referral' ? 'bg-[#16A34A] text-white' : 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'}`}>
                    +₹40 Each
                  </span>
                </span>
                <span className={`text-[10px] font-semibold ${activeTab === 'referral' ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                  ₹40 signup bonus + ₹40 credit per friend who buys
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'paid'}
                onClick={openPaidTab}
                className={`min-h-[48px] py-2 px-2 rounded-lg text-[12.5px] font-extrabold transition-colors flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                  activeTab === 'paid'
                    ? 'bg-[#EA580C] text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <span>
                  {isPaidPro ? (
                    'Pass Pro Status'
                  ) : (
                    <>Offer ₹{payments.passProPrice} → Pay ₹49</>
                  )}
                </span>
                <span className={`text-[10px] font-semibold ${activeTab === 'paid' ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                  {isPaidPro ? 'Active plan and receipt' : '1 Yr + 6M Free (18 Months)'}
                </span>
              </button>
            </div>
            )}

            {/* REFERRAL ENGINE — modal tab, or secondary section below the
                buy flow on the page (order-4, after checkout + toggle). */}
            {(activeTab === 'referral' || (isPage && showReferral)) && (
              <div className={`space-y-4 ${isPage ? 'order-4 mt-5 pt-5 border-t border-[#DFE3E8] dark:border-[#252B3B]' : ''}`}>
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#1E4631]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                      <span>₹40 Signup Bonus + ₹40 Credit Per Friend Who Buys Pass Pro</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white font-black text-[10px] tabular-nums">
                      {campaignActive ? `${seatsLeft} Bonus Seats Left` : 'Wallet Active'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#334155] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    Every student gets <b>₹40 Welcome Bonus</b> on free signup plus a <b>₹40 referral credit</b> for every friend who buys Pass Pro for ₹49 or more — redeem one credit for a <b>free 3-month Pass</b>, no limit!
                  </p>
                </div>

                {!user ? (
                  <div className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-center space-y-3">
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      Create your free student account to claim your <b>₹40 Signup Bonus</b> and get your personal invite link &amp; share poster.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth && onOpenAuth('Please sign in or create a free account to claim your ₹40 bonus and referral link.')}
                      className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In &amp; Claim ₹40 + Invite Link</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="flex items-center justify-between text-xs mb-3">
                        <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#EA580C]" />
                          <span>5-Friend Wallet Progress</span>
                        </span>
                        <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10.5px] font-black text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                          {Math.min(5, refCount)} / 5 Completed
                        </span>
                      </div>

                      <div className="grid grid-cols-5 gap-1.5 mb-2.5 text-center">
                        {[1, 2, 3, 4, 5].map((step) => {
                          const done = refCount >= step;
                          return (
                            <div key={step} className="flex flex-col items-center gap-1">
                              <span
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${
                                  done
                                    ? 'bg-[#16A34A] border-[#16A34A] text-white'
                                    : 'bg-white dark:bg-[#141822] border-dashed border-[#DFE3E8] dark:border-[#334155] text-[#64748B] dark:text-[#94A3B8]'
                                }`}
                              >
                                {done ? <Check className="w-4 h-4" /> : step}
                              </span>
                              <span className="text-[10px] font-bold text-[#111827] dark:text-[#E2E8F0]">
                                {done ? 'Done' : `Friend ${step}`}
                              </span>
                              <span className="text-[10px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
                                '+₹40 credit'
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] text-center">
                        A credit is added when your friend buys Pass Pro for ₹49 or more. Redeem one ₹40 credit for a free 3-month Pass — no limit.
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                          Your invite link (code: <b className="text-[#111827] dark:text-white">{refCode}</b>)
                        </div>
                        <div className="font-mono text-[#EA580C] font-bold truncate mt-0.5">{refLink}</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyRef}
                        className="px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'whatsapp' })}
                        className="min-h-[46px] py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share on WhatsApp</span>
                      </a>
                      <a
                        href={telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'telegram' })}
                        className="min-h-[46px] py-2.5 rounded-xl bg-[#1D6FB8] hover:bg-[#185C99] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Send className="w-4 h-4" />
                        <span>Share on Telegram</span>
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          downloadReferralPosterPng({
                            refCode,
                            refLink,
                            userName: profile?.full_name || user?.user_metadata?.full_name || '',
                          });
                          trackEvent('referral_poster_download', { code: refCode });
                        }}
                        className="min-h-[42px] py-2 px-3 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-[#FF9E5E]" />
                        <span>Download Offer Poster (PNG + QR)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyYtCaption}
                        className="min-h-[42px] py-2 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        {copiedYt ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5 text-[#EA580C]" />}
                        <span>{copiedYt ? 'Caption Copied!' : 'Copy Group / YT Comment Post'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CHECKOUT — modal paid tab; on the page always visible first. */}
            {(activeTab === 'paid' || isPage) && (
              <div className={`space-y-3.5 ${isPage ? 'order-2' : ''}`}>
                {abandonedOrder && !successMsg && (
                  <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-[#9A3412] dark:text-[#FDBA74] text-xs font-bold">
                    Your previous checkout was not completed, so no payment was taken for that order. You can pay again below.
                  </div>
                )}
                {staleRealPending && !successMsg && (
                  <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-[#9A3412] dark:text-[#FDBA74] text-xs font-bold">
                    An older payment ({pendingPayment.utr_or_payment_id}) is still showing as pending. Please email {SUPPORT_EMAIL} with this Payment ID before paying again, so you are not charged twice.
                  </div>
                )}
                {Object.keys(planCatalog).length > 1 && (
                  <div>
                    <p className="text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2">
                      {isPage ? 'Step 1 · Select Membership Plan' : 'Select Membership Plan'}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 text-left" role="radiogroup" aria-label="Choose a plan">
                      {[
                        planCatalog.pass_pro_annual,
                        planCatalog.maha_pack_vip,
                      ]
                        .filter(Boolean)
                        .map((pl) => {
                          const active = selectedPlanKey === pl.key;
                          return (
                            <button
                              key={pl.key}
                              type="button"
                              onClick={() => {
                                trackEvent('pass_pro_click', {
                                  plan: pl.key,
                                  action: 'plan_select',
                                  amount: pl.price,
                                });
                                setSelectedPlanKey(pl.key);
                                if (pl.key === 'cbat_express_15d') {
                                  setAppliedCoupon(null);
                                  setCouponMsg('');
                                }
                              }}
                              role="radio"
                              aria-checked={active}
                              className={`relative min-h-[76px] p-3 rounded-xl border transition-all cursor-pointer ${
                                active
                                  ? 'bg-orange-50/60 dark:bg-orange-950/25 border-2 border-[#EA580C]'
                                  : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                              }`}
                            >
                              {pl.key === 'pass_pro_annual' && (
                                <span className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-black uppercase whitespace-nowrap">
                                  1 Yr + 6M Free
                                </span>
                              )}
                              <div className="text-[11px] font-extrabold leading-tight mt-0.5 text-[#111827] dark:text-[#F8FAFC]">
                                {pl.key === 'maha_pack_vip' ? 'Maha Pack VIP (18M)' : 'Pass Pro (18M)'}
                              </div>
                              <div className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                                {pl.key === 'maha_pack_vip'
                                  ? 'Separate VIP pack · Unlimited AI'
                                  : '547 Days · CBAT Free Inside'}
                              </div>
                              <div className="text-base font-black mt-1 tabular-nums text-[#111827] dark:text-white flex items-baseline gap-1.5">
                                <span>{pl.key === 'maha_pack_vip' ? 'Pay ₹109' : 'Pay ₹49'}</span>
                                <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">base ₹{pl.price}</span>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {isPage && (
                  <section aria-label="Order summary" className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5 text-xs tabular-nums">
                    <p className="text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">Order Summary</p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{activePlan.key === 'maha_pack_vip' ? 'Maha Pack VIP' : 'Pass Pro'} · 18 months (547 days)</span>
                      <span className="font-black">₹{activePlan.price}</span>
                    </div>
                    {checkoutQuote.walletApplied > 0 && (
                      <div className="flex items-center justify-between gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold">
                        <span>Study Wallet</span><span>−₹{checkoutQuote.walletApplied}</span>
                      </div>
                    )}
                    {checkoutQuote.autoCouponApplied > 0 && !checkoutQuote.autoOfferCoversWalletGap && (
                      <div className="flex items-center justify-between gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold">
                        <span>Auto gift</span><span>−₹{checkoutQuote.autoCouponApplied}</span>
                      </div>
                    )}
                    {checkoutQuote.manualCouponApplied > 0 && (
                      <div className="flex items-center justify-between gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold">
                        <span>Coupon</span><span>−₹{checkoutQuote.manualCouponApplied}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#DFE3E8] dark:border-[#252B3B]">
                      <span className="font-black">{checkoutQuote.autoOfferCoversWalletGap ? 'Offer price payable' : 'Total payable'}</span>
                      <span className="text-base font-black">₹{effectivePrice}</span>
                    </div>
                    <p className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8]">One-time payment · No auto-debit · Activates automatically after payment{user ? '' : activePlan.key === 'maha_pack_vip' ? ' · ₹40 wallet applies after free signup' : ' · ₹40 wallet + ₹10 gift apply after free signup'}</p>
                  </section>
                )}

                {abandonedCheckout && !appliedCoupon?.valid && activePlan.key === 'maha_pack_vip' && (
                  <div className="p-2.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60 flex items-center justify-between gap-2 text-[11px] text-[#9A3412] dark:text-[#FDBA74]">
                    <span>Unfinished checkout detected. Apply RAIL10 for ₹10 off.</span>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon('RAIL10')}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#EA580C] text-[#C24E0A] dark:text-[#FB923C] font-bold text-[10px] shrink-0 cursor-pointer"
                    >
                      Apply RAIL10
                    </button>
                  </div>
                )}

                {user && (
                  <div className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between gap-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] shrink-0" />
                        <span>{isPage ? 'Step 2 · ' : ''}Study Wallet: {walletKnown ? `₹${walletBalance}` : '—'}</span>
                      </div>
                      <div className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                        {!walletKnown
                          ? 'Loading your wallet balance… your final payable is confirmed at checkout.'
                          : checkoutQuote.walletAllowedOnPlan
                            ? 'Applied automatically toward your 18-Month Pass Pro or Maha VIP checkout'
                            : `Wallet applies to Pass Pro (₹${payments.passProPrice}) and Maha Pack (₹${mahaPackPrice})`}
                      </div>
                    </div>
                    {checkoutQuote.walletAllowedOnPlan && walletBalance > 0 && (
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-[11px] text-[#111827] dark:text-[#E2E8F0] cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={useWallet}
                          onChange={(e) => setUseWallet(e.target.checked)}
                          className="accent-[#EA580C] rounded"
                        />
                        <span>Use -₹{checkoutQuote.maxWalletUsable}</span>
                      </label>
                    )}
                  </div>
                )}

                {/* Promo / Coupon Code Bar */}
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        if (couponMsg) setCouponMsg('');
                      }}
                      placeholder="Coupon code"
                      className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-mono text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                    />
                    {appliedCoupon?.valid ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput('');
                          setCouponMsg('');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] border border-red-200 dark:border-red-800/60 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-4 py-2 rounded-xl bg-[#181B22] hover:bg-[#242936] text-white font-bold text-xs cursor-pointer shrink-0 transition-colors"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px]">
                    {couponMsg ? (
                      <span className={appliedCoupon?.valid ? 'text-[#16A34A] dark:text-[#4ADE80] font-bold' : 'text-[#B91C1C] dark:text-[#FCA5A5] font-bold'}>
                        {couponMsg}
                      </span>
                    ) : (
                      <span className="text-[#64748B] dark:text-[#94A3B8]">Have a coupon code?</span>
                    )}
                    {!appliedCoupon?.valid && activePlan.key === 'maha_pack_vip' && (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon('RAIL10')}
                        className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 text-[#15803D] dark:text-[#4ADE80] font-mono font-bold cursor-pointer"
                      >
                        Use RAIL10 — ₹10 off
                      </button>
                    )}
                  </div>
                </div>

                {/* Emerald Highlight Net Payable Summary Card */}
                <div className="p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#1E4631] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-lg font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums flex flex-wrap items-baseline gap-1.5">
                        <span>{checkoutQuote.autoOfferCoversWalletGap ? 'Offer price' : 'Total payable'} ₹{effectivePrice}</span>
                        {checkoutQuote.totalDiscount > 0 && (
                          <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                            (base ₹{activePlan.price})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#334155] dark:text-[#CBD5E1]">
                        {activePlan.validityDays} days (1 Year + 6 Months Free) · One-time payment · No auto-debit
                      </p>
                    </div>
                    <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                      {checkoutQuote.autoCouponApplied > 0 ? 'Gift Auto-Applied' : 'No Auto-Debit'}
                    </span>
                  </div>
                  {checkoutQuote.totalDiscount > 0 && checkoutQuote.autoOfferCoversWalletGap && (
                    <div className="text-[11px] font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                      Offer price ₹{effectivePrice} applied on the ₹{activePlan.price} base price
                      {checkoutQuote.walletApplied > 0 ? ` (includes wallet −₹${checkoutQuote.walletApplied})` : ''}
                    </div>
                  )}
                  {checkoutQuote.totalDiscount > 0 && !checkoutQuote.autoOfferCoversWalletGap && (
                    <div className="text-[11px] font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                      You save ₹{checkoutQuote.totalDiscount}
                      {checkoutQuote.walletApplied > 0 ? ` (wallet −₹${checkoutQuote.walletApplied}` : ''}
                      {checkoutQuote.walletApplied > 0 && checkoutQuote.autoCouponApplied > 0 ? ` + auto gift −₹${checkoutQuote.autoCouponApplied}` : ''}
                      {checkoutQuote.walletApplied === 0 && checkoutQuote.autoCouponApplied > 0 ? ` (auto gift −₹${checkoutQuote.autoCouponApplied}` : ''}
                      {checkoutQuote.manualCouponApplied > 0 ? ` + coupon −₹${checkoutQuote.manualCouponApplied}` : ''}
                      {(checkoutQuote.walletApplied > 0 || checkoutQuote.couponApplied > 0) ? ')' : ''}
                      {checkoutQuote.walletApplied > 0 && checkoutQuote.remainingWallet > 0 ? ` · ₹${checkoutQuote.remainingWallet} remains in wallet` : ''}
                    </div>
                  )}
                  {!user && (
                    <div className="text-[11px] font-bold text-[#15803D] dark:text-[#4ADE80]">
                      Sign in free to apply your ₹40 Study Wallet bonus &amp; unlock checkout benefits.
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#141822] text-[#111827] dark:text-[#E2E8F0] border border-[#DFE3E8] dark:border-[#252B3B] text-[10.5px] font-bold">
                    <ShieldOff className="w-3.5 h-3.5 shrink-0 text-[#EA580C]" aria-hidden="true" />
                    <span>{activePlan.tagline}</span>
                  </div>
                  {activePlan.key === 'maha_pack_vip' && (
                    <p className="text-[10.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                      Maha Pack VIP is a separate pack — it is not included in Pass Pro. CBAT practice is free inside Pass Pro.
                    </p>
                  )}
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-bold flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {!user ? (
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3 text-center">
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      Sign in free to claim your ₹40 Study Wallet bonus, unlock checkout offers, and pay securely via Razorpay (UPI, GPay, PhonePe, Cards &amp; NetBanking).
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth && onOpenAuth('Please sign in to unlock Pass Pro via Razorpay.')}
                      className="w-full py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In or Create a Free Account</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                        <CreditCard className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                        <span>Razorpay Secure Checkout</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 text-[10px] font-black text-[#15803D] dark:text-[#4ADE80]">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        Instant Auto-Activation
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10.5px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                      {['UPI / GPay / PhonePe', 'Paytm', 'Debit & Credit Cards', 'NetBanking'].map((m) => (
                        <span
                          key={m}
                          className="px-2 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>

                    {renewConfirm && !successMsg && (
                      <div role="alert" className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-[#9A3412] dark:text-[#FDBA74] text-xs font-bold">
                        Your Pass Pro is already active{activeExpiryLabel ? ` until ${activeExpiryLabel}` : ''}. Renewing adds 547 days from your current expiry date — no days are lost. Tap Pay again to confirm the renewal.
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={checkoutBusy}
                      onClick={handleRazorpayCheckout}
                      className="w-full min-h-[48px] py-3.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white rp-keep-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {checkoutBusy
                          ? 'Processing… please do not close this page'
                          : renewConfirm
                            ? `Confirm Renewal — Pay ₹${effectivePrice} via Razorpay`
                            : `Pay ₹${effectivePrice} Instantly via Razorpay`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <p className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed text-center">
                      Protected by 256-bit TLS encryption via Razorpay. Your 18-Month Pass Pro activates automatically upon payment. Paid but Pass not active?{' '}
                      <a href="/support?cat=payment" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && onNavigateRoute) { e.preventDefault(); if (!isPage && onClose) onClose(); onNavigateRoute('support', '?cat=payment'); } }} className="text-[#EA580C] font-bold hover:underline">Payment help</a>{' '}or email {SUPPORT_EMAIL}.
                    </p>
                    <CheckoutHelpCard onNavigateRoute={onNavigateRoute} onClose={onClose} isPage={isPage} />
                  </div>
                )}

                {/* Policy & Pricing Links */}
                <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] flex flex-wrap items-center justify-center gap-3 text-[10.5px] text-[#64748B] dark:text-[#94A3B8]">
                  <a href="/pricing" onClick={(e) => openPolicyLink(e, 'pricing')} className="text-[#EA580C] font-semibold hover:underline underline-offset-2">
                    Full Pricing
                  </a>
                  <span>•</span>
                  <a href="/refund-policy" onClick={(e) => openPolicyLink(e, 'refund-policy')} className="text-[#EA580C] font-semibold hover:underline underline-offset-2">
                    Refund Policy
                  </a>
                  <span>•</span>
                  <a href="/shipping-policy" onClick={(e) => openPolicyLink(e, 'shipping-policy')} className="text-[#EA580C] font-semibold hover:underline underline-offset-2">
                    Digital Delivery
                  </a>
                  <span>•</span>
                  <a href="/terms-and-conditions" onClick={(e) => openPolicyLink(e, 'terms-and-conditions')} className="text-[#EA580C] font-semibold hover:underline underline-offset-2">
                    Terms
                  </a>
                </div>
              </div>
            )}

            {isPage && (
              <div className="order-3 mt-5 pt-5 border-t border-[#DFE3E8] dark:border-[#252B3B]">
                <button
                  type="button"
                  aria-expanded={showReferral}
                  onClick={() => setShowReferral((v) => !v)}
                  className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] font-bold text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Refer Friends &amp; Earn ₹40 Study Wallet Each
                  </span>
                  <span className="text-[#EA580C]">{showReferral ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
