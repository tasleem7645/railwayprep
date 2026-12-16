import React, { useState, useEffect, useMemo } from 'react';
import {
  X, Crown, CheckCircle2, Copy, Check, Smartphone,
  ArrowRight, Clock, AlertCircle, ShieldCheck, LogIn, Gift,
  Share2, Send, Users, ShieldOff, Lock,
  Download, Printer, FileText, Wallet
} from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue, resolvePassProCoupon } from '../config/monetizationConfig';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance } from '../utils/studyWallet';
import { supabase } from '../lib/supabaseClient';
import { loadRazorpayCheckout } from '../utils/razorpayLoader';
import { drawQrCodeOnCanvas } from '../utils/qrCanvas';
import {
  generateOrderCode,
  buildUpiPaymentUri,
  downloadPaymentReceiptPng,
  printPaymentReceiptPdf,
} from '../utils/paymentReceiptGenerator';
import {
  buildReferralShareMessage,
  downloadReferralPosterPng,
} from '../utils/referralPosterGenerator';
import { trackEvent } from '../analytics';
import { TEST_COUNT_LABEL } from '../constants';
import { isAdFreeUser } from '../utils/passType';

export default function PassProModal({
  user,
  profile,
  hasPassPro,
  campaignStatus,
  sitePricing = null,
  initialTab = null,
  initialPlanKey = 'pass_pro_annual',
  onClose,
  onOpenAuth,
  onUnlockSuccess,
  onNavigateRoute,
}) {
  const { payments, referral, community } = MONETIZATION_CONFIG;
  const rawPlanCatalog = payments.plans || {};
  const planCatalog = useMemo(() => {
    const next = { ...rawPlanCatalog };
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
  const isPaidPro = isAdFreeUser(profile, hasPassPro);
  const resolvedDefaultTab =
    initialTab === 'paid' || initialTab === 'referral'
      ? initialTab
      : isPaidPro
      ? 'paid'
      : campaignStatus?.is_active !== false
      ? 'referral'
      : 'paid';
  const [activeTab, setActiveTab] = useState(resolvedDefaultTab); // 'referral' | 'paid'
  // Explicit referral intent: every "Refer and Earn" entry point (side panel,
  // pricing tracker, in-modal buttons) must land on the referral view for
  // every user type. Without this, the paid-user status screen and the
  // pending-payment screen below blocked the referral tab completely.
  const [referralIntent, setReferralIntent] = useState(initialTab === 'referral');
  const openReferralTab = () => {
    setReferralIntent(true);
    setActiveTab('referral');
  };
  const openPaidTab = () => {
    setReferralIntent(false);
    setActiveTab('paid');
  };
  const [selectedPlanKey, setSelectedPlanKey] = useState(
    planCatalog[initialPlanKey] ? initialPlanKey : 'pass_pro_annual'
  );
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedYt, setCopiedYt] = useState(false);
  const [showQR, setShowQR] = useState(true);
  const [qrMode, setQrMode] = useState('dynamic'); // 'dynamic' | 'payzapp'
  const [qrImgFailed, setQrImgFailed] = useState(false);
  const [refreshingPayment, setRefreshingPayment] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [useWallet, setUseWallet] = useState(true);
  const [abandonedCheckout, setAbandonedCheckout] = useState(() => {
    try {
      const ts = Number(localStorage.getItem('railwayprep_checkout_started_ts') || 0);
      return ts > 0 && Date.now() - ts > 15000 && Date.now() - ts < 48 * 3600 * 1000;
    } catch {
      return false;
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pendingPayment, setPendingPayment] = useState(null);
  const utrInputRef = React.useRef(null);
  const dynamicCanvasRef = React.useRef(null);

  const activePlan = planCatalog[selectedPlanKey] || {
    key: 'pass_pro_annual',
    name: 'RailwayPrep Pass Pro (18M)',
    price: payments.passProPrice,
    regularPrice: payments.passProRegularPrice,
    validityDays: payments.passProValidityDays,
    tagNote: '[NEW YEAR 18M]',
    tagline: `1 Year + 6 Months FREE (547 Days) · All ${TEST_COUNT_LABEL} mock tests, NCERT labs and solved PDFs`,
  };

  const markCheckoutIntentStarted = () => {
    try {
      localStorage.setItem('railwayprep_checkout_started_ts', String(Date.now()));
    } catch {}
  };

  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasRealUpi = Boolean(
    payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId)
  );
  const walletBalance = getEffectiveWalletBalance(profile, user);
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
    return resolvePassProCoupon(appliedCoupon.code, activePlan.price);
  }, [activePlan.key, activePlan.price, appliedCoupon]);
  const checkoutQuote = computeWalletCheckoutQuote({
    planKey: activePlan.key,
    basePrice: activePlan.price,
    walletBalance,
    couponDiscountInr: couponRes.discountInr || 0,
    useWallet: Boolean(user && useWallet),
    referralCount: Number(profile?.referral_count || 0),
    autoCheckoutOffer: Boolean(user && activeTab === 'paid'),
  });
  const effectivePrice = checkoutQuote.finalPayable;
  const orderCode = generateOrderCode(user, profile?.referral_code || 'VIP99');
  const upiIntentUrl = hasRealUpi
    ? buildUpiPaymentUri({
        upiId: payments.upiId,
        payeeName: payments.payeeName,
        amount: effectivePrice,
        orderNote: appliedCoupon?.valid ? `${orderCode}-${appliedCoupon.code}` : orderCode,
        appScheme: 'upi',
      })
    : '';
  const qrImgSrc = payments.upiQrImage || '';

  useEffect(() => {
    if (initialTab === 'paid' || initialTab === 'referral') {
      setActiveTab(initialTab);
      setReferralIntent(initialTab === 'referral');
    }
  }, [initialTab]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!showQR || !upiIntentUrl || activeTab !== 'paid') return;
    if (qrMode !== 'dynamic' && !qrImgFailed) return;
    const canvas = dynamicCanvasRef.current;
    if (!canvas) return;
    try {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawQrCodeOnCanvas(ctx, upiIntentUrl, 0, 0, canvas.width, '#0F172A', '#FFFFFF');
      }
    } catch {}
  }, [qrMode, qrImgFailed, showQR, upiIntentUrl, activeTab, user?.id]);

  const handleApplyCoupon = async (rawCode) => {
    if (activePlan.key === 'cbat_express_15d') {
      setAppliedCoupon(null);
      setCouponMsg(`Coupons apply to the ₹${payments.passProPrice} Pass Pro (18M) and ₹149 Maha Pack plans.`);
      return;
    }
    const codeToCheck = typeof rawCode === 'string' ? rawCode : couponInput;
    if (typeof rawCode === 'string') setCouponInput(rawCode);
    const res = resolvePassProCoupon(codeToCheck, activePlan.price);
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

  const handleDownloadCurrentQr = () => {
    markCheckoutIntentStarted();
    if (qrMode === 'dynamic' || qrImgFailed) {
      const canvas = dynamicCanvasRef.current;
      if (!canvas) return;
      const a = document.createElement('a');
      a.download = `RailwayPrep-UPI-Rs${effectivePrice}-${orderCode}.png`;
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      trackEvent('upi_qr_downloaded', { mode: 'dynamic', amount: effectivePrice });
      return;
    }
    if (qrImgSrc) {
      const a = document.createElement('a');
      a.download = 'RailwayPrep-PayZapp-QR.jpg';
      a.href = qrImgSrc;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      trackEvent('upi_qr_downloaded', { mode: 'payzapp', amount: effectivePrice });
    }
  };

  const refCode = profile?.referral_code || '';
  const refLink = refCode ? `${window.location.origin}/?ref=${refCode}` : window.location.origin;
  const refCount = profile?.referral_count || 0;
  const seatsLeft = campaignStatus?.seats_left ?? referral.maxSeats;
  const maxSeats = campaignStatus?.max_seats ?? referral.maxSeats;
  const campaignActive = campaignStatus?.is_active !== false && seatsLeft > 0;

  const fetchLatestPayment = React.useCallback(async () => {
    if (!user?.id) return;
    const { data } = await supabase
      .from('pass_pro_payments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);
    if (data && data.length > 0) {
      setPendingPayment(data[0]);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    fetchLatestPayment();
  }, [user?.id, fetchLatestPayment]);

  const handleCopyUPI = () => {
    if (!hasRealUpi) return;
    markCheckoutIntentStarted();
    navigator.clipboard?.writeText(payments.upiId);
    trackEvent('upi_id_copied', { upi_id: payments.upiId, amount: effectivePrice });
    setCopiedUPI(true);
    setTimeout(() => setCopiedUPI(false), 2500);
  };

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
    setErrorMsg('');
    setSuccessMsg('');
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in to your free account to unlock Pass Pro.');
      return;
    }
    if (!hasRazorpayKey) {
      setErrorMsg('Online card checkout is not available yet. You can pay by UPI below and submit your UTR, or unlock 90 days free by referring 4 friends.');
      return;
    }

    trackEvent('pass_pro_click', {
      plan: activePlan.key,
      action: 'checkout_start',
      method: 'razorpay',
      amount: effectivePrice,
    });
    setCheckoutBusy(true);
    try {
      const RazorpaySDK = await loadRazorpayCheckout();
      let orderPayload = null;

      // Try server-side authoritative Razorpay Order creation first
      try {
        const { data: orderData, error: fnErr } = await supabase.functions.invoke('create-razorpay-order', {
          body: {
            planKey: activePlan.key,
            couponCode: activePlan.key !== 'cbat_express_15d' && appliedCoupon?.valid ? appliedCoupon.code : '',
            useWallet: Boolean(user && useWallet),
          },
        });
        if (!fnErr && orderData?.order_id) {
          orderPayload = orderData;
        }
      } catch (edgeErr) {
        console.warn('Edge function create-razorpay-order unavailable, using standard checkout:', edgeErr);
      }

      // Never open an unverifiable checkout: without a server-created order
      // there is no signature to verify, so payment would strand in manual
      // pending. Fail closed and point the student at the UPI/UTR path.
      if (!orderPayload?.order_id) {
        setErrorMsg(
          'Online checkout is not available right now. Please pay by UPI below and submit your UTR — Pass Pro is activated after manual verification.'
        );
        return;
      }

      const options = {
        key: orderPayload?.key_id || payments.razorpayKeyId,
        amount: orderPayload?.amount || effectivePrice * 100,
        currency: orderPayload?.currency || 'INR',
        ...(orderPayload?.order_id ? { order_id: orderPayload.order_id } : {}),
        name: payments.payeeName || 'RailwayPrep PRO',
        description: orderPayload?.description || 'RailwayPrep Pass Pro — 1 Year',
        prefill: {
          name: profile?.full_name || '',
          email: user.email || '',
        },
        theme: { color: '#C24E0A' },
        handler: async function (response) {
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
              setSuccessMsg('Payment verified. Your 18-Month Pass Pro (1 Year + 6 Months Free) is now active.');
              if (onUnlockSuccess) onUnlockSuccess();
              return;
            }
          }

          if (response?.razorpay_payment_id) {
            const planNotePrefix = activePlan.tagNote ? `${activePlan.tagNote} ` : '';
            const walletTag = checkoutQuote.walletApplied > 0 ? `Wallet -₹${checkoutQuote.walletApplied} | ` : '';
            const autoCouponTag = checkoutQuote.autoCouponApplied > 0 ? `Auto ${checkoutQuote.autoCouponCode} (-₹${checkoutQuote.autoCouponApplied}) | ` : '';
            const manualCouponTag = checkoutQuote.manualCouponApplied > 0 && appliedCoupon?.valid ? `Coupon: ${appliedCoupon.code} (-₹${checkoutQuote.manualCouponApplied}) | ` : '';
            const payNotes = `${planNotePrefix}${walletTag}${manualCouponTag}${autoCouponTag}Ref: ${orderCode}`;
            const { data: insRow } = await supabase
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
              .select()
              .single();
            if (insRow) {
              setPendingPayment(insRow);
              supabase.functions.invoke('sheets-sync', { body: { mode: 'payment', payment_id: insRow.id } }).catch(() => {});
              supabase.functions.invoke('telegram-notify', { body: { mode: 'payment_alert', payment_id: insRow.id } }).catch(() => {});
            }
            if (onUnlockSuccess) onUnlockSuccess();
          }
        },
      };

      const rzp = new RazorpaySDK(options);
      rzp.on('payment.failed', (resp) => {
        setErrorMsg(resp?.error?.description || 'The payment failed or was cancelled. No amount was deducted.');
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(err?.message || 'We could not open the checkout. Please try the UPI option below.');
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleVerifyUTR = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      if (onOpenAuth) onOpenAuth('Please sign in to your free account before submitting your payment reference.');
      return;
    }

    const cleanUTR = utrInput.replace(/\s+/g, '').trim();
    if (cleanUTR.length < 10 || !/^[A-Za-z0-9]{10,24}$/.test(cleanUTR)) {
      setErrorMsg('Please enter the correct 12-digit UPI UTR / transaction reference number (letters and digits only, at least 10 characters).');
      utrInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const planNotePrefix = activePlan.tagNote ? `${activePlan.tagNote} ` : '';
      const walletTag = checkoutQuote.walletApplied > 0 ? `Wallet -₹${checkoutQuote.walletApplied} | ` : '';
      const autoCouponTag = checkoutQuote.autoCouponApplied > 0 ? `Auto ${checkoutQuote.autoCouponCode} (-₹${checkoutQuote.autoCouponApplied}) | ` : '';
      const manualCouponTag = checkoutQuote.manualCouponApplied > 0 && appliedCoupon?.valid ? `Coupon: ${appliedCoupon.code} (-₹${checkoutQuote.manualCouponApplied}) | ` : '';
      const payNotes = `${planNotePrefix}${walletTag}${manualCouponTag}${autoCouponTag}Ref: ${orderCode}`;
      const basePaymentPayload = {
        user_id: user.id,
        user_email: user.email,
        amount: effectivePrice,
        payment_method: 'upi_utr',
        utr_or_payment_id: cleanUTR,
        notes: payNotes,
        status: 'pending',
      };
      let { data, error } = await supabase
        .from('pass_pro_payments')
        .insert({
          ...basePaymentPayload,
          plan_key: activePlan.key,
          wallet_used_inr: checkoutQuote.walletApplied,
        })
        .select()
        .single();

      // Schema-lag fallback so Personal UPI UTR submission succeeds even if wallet columns are still propagating
      if (
        error &&
        (error.code === '42703' ||
          error.code === 'PGRST204' ||
          /wallet_used_inr|plan_key|schema cache/i.test(String(error.message || '')))
      ) {
        ({ data, error } = await supabase
          .from('pass_pro_payments')
          .insert(basePaymentPayload)
          .select()
          .single());
      }

      if (error) {
        if (error.code === '23505') {
          throw new Error('This UTR number has already been submitted. If you have paid again, please submit the new transaction reference.');
        }
        throw error;
      }

      try {
        localStorage.removeItem('railwayprep_checkout_started_ts');
      } catch {}
      setAbandonedCheckout(false);

      // Funnel key event — plan/amount only, NEVER the UTR value.
      trackEvent('payment_utr_submit', {
        plan: activePlan.key,
        amount: effectivePrice,
      });
      trackEvent('upi_utr_submitted', {
        amount: effectivePrice,
        upi_id: payments.upiId,
        coupon: appliedCoupon?.valid ? appliedCoupon.code : '',
      });
      if (data?.id) {
        supabase.functions.invoke('sheets-sync', { body: { mode: 'payment', payment_id: data.id } }).catch(() => {});
        supabase.functions.invoke('telegram-notify', { body: { mode: 'payment_alert', payment_id: data.id } }).catch(() => {});
      }
      setPendingPayment(data);
      setUtrInput('');
    } catch (err) {
      setErrorMsg(err.message || 'We could not submit your UTR. Please try again.');
      utrInputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const openPolicyLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onClose();
      onNavigateRoute(routeKey);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="passpro-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      className="fixed inset-0 z-[70] bg-[#0B0E14]/75 backdrop-blur-xs flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overscroll-contain"
    >
      <div className="max-w-lg w-full max-h-[calc(100dvh-1.5rem)] rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-2xl overflow-y-auto overscroll-contain custom-scrollbar text-[#111827] dark:text-[#F8FAFC] relative">
        {/* Sticky Charcoal Masthead (Option 4 Flagship) */}
        <div className="rp-keep-dark sticky top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-r from-[#181B22] to-[#242936] px-4 sm:px-6 py-3.5 border-b border-[#2A303E] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#EA580C]">
              <Crown className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-black text-white truncate">RailwayPrep Pass Pro</div>
              <div className="text-[10.5px] font-bold text-[#FDBA74] truncate">
                {campaignActive
                  ? 'Active Referral & Wallet Discount Available'
                  : 'One-Time Payment · Zero Auto-Renewal'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Pass Pro dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {isPaidPro && !referralIntent ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 flex items-center justify-center mx-auto">
              <Crown className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-2xl font-black text-[#111827] dark:text-[#F8FAFC]">
              Your Pass Pro Is Active
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-sm mx-auto">
              All {TEST_COUNT_LABEL} CBT mock tests, NCERT Science labs and solved PDFs are unlocked on your account ({user?.email}){profile?.pass_pro_plan === 'paid' ? ', with a 100% ad-free experience' : '. Ads still show on points/referral PRO — paid Pass Pro removes them'}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'approved' });
                }}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#0EA5E9] border border-[#DFE3E8] dark:border-[#252B3B] text-[#0284C7] dark:text-[#38BDF8] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs cursor-pointer transition-colors"
              >
                Start Practising Now
              </button>
            </div>
          </div>
        ) : pendingPayment?.status === 'pending' && !referralIntent ? (
          <div className="text-center py-5 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
              Payment Verification Pending
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-sm mx-auto">
              We have received your payment reference <b className="text-[#111827] dark:text-white font-mono">{pendingPayment.utr_or_payment_id}</b> (₹{pendingPayment.amount}). Pass Pro will be activated once manual verification is complete. You can check the status here at any time.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'pending' });
                }}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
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
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#0EA5E9] border border-[#DFE3E8] dark:border-[#252B3B] text-[#0284C7] dark:text-[#38BDF8] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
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
                className="px-4 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-950/60 border border-sky-200 dark:border-sky-800/60 text-[#0284C7] dark:text-[#38BDF8] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Contact Support on Telegram</span>
              </a>
              <button
                type="button"
                onClick={openReferralTab}
                className="px-4 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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
          <>
            {/* Intro Summary + Active Notice */}
            <div className="pb-3">
              <h2 id="passpro-modal-title" className="font-display text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                Unlock All {TEST_COUNT_LABEL} Mocks &amp; PYQs
              </h2>
              <p className="text-[12.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8] mt-1">
                New Year Limited Offer: 1 Year + 6 Months FREE (547 Days) — 21,483+ PYQs, 26 NCERT labs &amp; A4 solved PDFs, 100% ad-free on paid plans.
              </p>
              {isPaidPro && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Your Pass Pro is active. Refer friends to earn ₹40 Study Wallet bonus per invite.</span>
                </div>
              )}
              {hasPassPro && profile?.pass_pro_plan === 'referral_trial' && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>90-day referral pass active. Upgrade for ₹{payments.passProPrice} (was ₹{payments.passProRegularPrice || 350}) for 18 months ad-free.</span>
                </div>
              )}
            </div>

            {/* Option 4 Segmented Pill Tab Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] mb-4" role="tablist" aria-label="Pass Pro options">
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
                  <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-black uppercase ${activeTab === 'referral' ? 'bg-[#16A34A] text-white' : 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'}`}>
                    +₹40 Each
                  </span>
                </span>
                <span className={`text-[10px] font-semibold ${activeTab === 'referral' ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                  ₹40 signup + ₹40/refer (max 5)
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
                    <>
                      Offer <span className="line-through opacity-75">₹{payments.passProRegularPrice || 350}</span> ₹{payments.passProPrice}
                    </>
                  )}
                </span>
                <span className={`text-[10px] font-semibold ${activeTab === 'paid' ? 'text-white/90' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                  {isPaidPro ? 'Active plan and receipt' : '1 Yr + 6M Free (18 Months)'}
                </span>
              </button>
            </div>

            {/* TAB 1: REFERRAL ENGINE (5-Friend ₹40+₹40 Circle Progress UI + Poster Studio) */}
            {activeTab === 'referral' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#1E4631]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                      <span>₹40 Signup + ₹40 Per Refer (Up to 5 Friends)</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white font-black text-[10px] tabular-nums">
                      {campaignActive ? `${seatsLeft} Bonus Seats Left` : 'Wallet Active'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#334155] dark:text-[#CBD5E1] mt-1.5 leading-relaxed">
                    Every student gets <b>₹40 Welcome Bonus</b> on free signup plus <b>₹40 Study Wallet credit</b> per verified friend referral (up to 5 friends = <b>₹240 total wallet</b>) + 90-day Pro bonus at 4 referrals!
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
                              <span className="text-[9.5px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
                                {step === 4 ? '+₹40+90d' : '+₹40'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] text-center">
                        Verified sign-ups credit ₹40 immediately. {refCount >= 5 ? 'Maximum 5-friend reward unlocked (₹240 total wallet)!' : `${5 - refCount} more verified ${5 - refCount === 1 ? 'friend' : 'friends'} to earn ₹${(5 - refCount) * 40} extra wallet credit.`}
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

            {/* TAB 2: TIERED PASS PRO CHECKOUT (Option 4 Flagship) */}
            {activeTab === 'paid' && (
              <div className="space-y-3.5">
                {Object.keys(planCatalog).length > 1 && (
                  <div>
                    <p className="text-[10.5px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2">
                      Select Membership Plan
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
                                <span className="absolute -top-2.5 left-3 px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[9px] font-black uppercase whitespace-nowrap">
                                  1 Yr + 6M Free
                                </span>
                              )}
                              <div className="text-[11px] font-extrabold leading-tight mt-0.5 text-[#111827] dark:text-[#F8FAFC]">
                                {pl.key === 'maha_pack_vip' ? 'Maha Pack VIP (18M)' : 'Pass Pro (18M)'}
                              </div>
                              <div className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                                {pl.key === 'maha_pack_vip' ? 'All Exams + Unlimited AI' : '547 Days · CBAT Free'}
                              </div>
                              <div className="text-base font-black mt-1 tabular-nums text-[#111827] dark:text-white flex items-baseline gap-1.5">
                                <span>₹{pl.price}</span>
                                {pl.regularPrice > pl.price && (
                                  <span className="text-[11px] font-bold text-[#94A3B8] line-through">₹{pl.regularPrice}</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {abandonedCheckout && !appliedCoupon?.valid && activePlan.key !== 'cbat_express_15d' && (
                  <div className="p-2.5 rounded-xl bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60 flex items-center justify-between gap-2 text-[11px] text-[#9A3412] dark:text-[#FDBA74]">
                    <span>Unfinished checkout detected. Apply RAIL10 for ₹10 off.</span>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon('RAIL10')}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#EA580C] text-[#EA580C] font-bold text-[10px] shrink-0 cursor-pointer"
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
                        <span>Study Wallet: ₹{walletBalance}</span>
                      </div>
                      <div className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                        {checkoutQuote.walletAllowedOnPlan
                          ? 'Applied automatically toward your 18-Month Pass Pro or Maha VIP checkout'
                          : `Wallet applies to Pass Pro (₹${payments.passProPrice}) and Maha Pack (₹149)`}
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
                      placeholder="Coupon code (e.g. RAIL10)"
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
                    {!appliedCoupon?.valid && (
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
                        <span>Total payable ₹{effectivePrice}</span>
                        {activePlan.regularPrice > effectivePrice && (
                          <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] line-through">
                            ₹{activePlan.regularPrice}
                          </span>
                        )}
                        {checkoutQuote.totalDiscount > 0 && (
                          <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                            (offer ₹{activePlan.price})
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#334155] dark:text-[#CBD5E1]">
                        {activePlan.validityDays} days (1 Year + 6 Months Free) · One-time payment · No auto-debit
                      </p>
                    </div>
                    <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-white">
                      {checkoutQuote.autoCouponApplied > 0 ? 'Gift Auto-Applied' : 'No Auto-Debit'}
                    </span>
                  </div>
                  {checkoutQuote.totalDiscount > 0 && (
                    <div className="text-[11px] font-extrabold text-[#15803D] dark:text-[#4ADE80]">
                      You save ₹{checkoutQuote.totalDiscount}
                      {checkoutQuote.walletApplied > 0 ? ` (wallet −₹${checkoutQuote.walletApplied}` : ''}
                      {checkoutQuote.walletApplied > 0 && checkoutQuote.autoCouponApplied > 0 ? ` + New Year gift ${checkoutQuote.autoCouponCode} −₹${checkoutQuote.autoCouponApplied}` : ''}
                      {checkoutQuote.walletApplied === 0 && checkoutQuote.autoCouponApplied > 0 ? ` (New Year gift ${checkoutQuote.autoCouponCode} −₹${checkoutQuote.autoCouponApplied}` : ''}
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
                </div>

                {successMsg && (
                  <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#1E4631] text-[#15803D] dark:text-[#4ADE80] text-xs font-bold flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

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

                {pendingPayment?.status === 'rejected' && !errorMsg && (
                  <div className="p-3 rounded-xl bg-orange-50/80 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-[#9A3412] dark:text-[#FDBA74] text-[11px] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
                    <span>
                      Your previous UTR (<b className="font-mono">{pendingPayment.utr_or_payment_id}</b>) could not be verified. Please check the amount paid and submit the correct 12-digit UTR again.
                    </span>
                  </div>
                )}

                {!user ? (
                  <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3 text-center">
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {hasRealUpi ? (
                        <>
                          Sign in free to claim your ₹40 Study Wallet bonus, unlock checkout offers, and activate 18-Month Pass Pro via UPI (<b className="text-[#111827] dark:text-white font-mono">{payments.upiId}</b>).
                        </>
                      ) : (
                        <>Sign in to unlock Pass Pro (1 Year + 6 Months Free) on your account.</>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth && onOpenAuth('Please sign in to purchase Pass Pro.')}
                      className="w-full py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In or Create a Free Account</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hasRazorpayKey && (
                      <button
                        type="button"
                        disabled={checkoutBusy}
                        onClick={handleRazorpayCheckout}
                        className="w-full py-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
                      >
                        <Lock className="w-4 h-4" />
                        <span>
                          {checkoutBusy
                            ? 'Opening Secure Checkout…'
                            : `Pay ₹${effectivePrice} Instantly via Razorpay`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    {hasRealUpi && (
                      <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
                              Step 1 — Pay via UPI QR ({payments.upiId})
                            </h3>
                            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                              Pay fixed amount ₹{effectivePrice} using QR code or UPI app.
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#141822] text-[#111827] dark:text-[#E2E8F0] border border-[#DFE3E8] dark:border-[#252B3B] text-[10px] font-mono font-bold">
                            Ref: {orderCode}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px]">
                          <button
                            type="button"
                            onClick={() => { setQrMode('dynamic'); setShowQR(true); }}
                            className={`py-1.5 px-2 rounded-lg font-bold cursor-pointer transition-all ${
                              qrMode === 'dynamic'
                                ? 'bg-[#EA580C] text-white'
                                : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                            }`}
                          >
                            Dynamic ₹{effectivePrice} QR
                          </button>
                          <button
                            type="button"
                            onClick={() => { setQrMode('payzapp'); setShowQR(true); }}
                            className={`py-1.5 px-2 rounded-lg font-bold cursor-pointer transition-all ${
                              qrMode === 'payzapp'
                                ? 'bg-[#EA580C] text-white'
                                : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                            }`}
                          >
                            PayZapp QR
                          </button>
                        </div>

                        {showQR && (
                          <div className="p-3.5 rounded-xl bg-white border border-[#DFE3E8] text-slate-950 text-center max-w-[248px] mx-auto shadow-xs">
                            {qrMode === 'payzapp' && qrImgSrc && !qrImgFailed ? (
                              <img
                                src={qrImgSrc}
                                alt="PayZapp UPI QR Code for railwayprep@pz"
                                onError={() => setQrImgFailed(true)}
                                className="w-44 h-44 mx-auto object-contain rounded-lg"
                              />
                            ) : (
                              <canvas
                                ref={dynamicCanvasRef}
                                width={184}
                                height={184}
                                aria-label={`Dynamic UPI QR Code for ₹${effectivePrice} to ${payments.upiId}`}
                                className="w-44 h-44 mx-auto"
                              />
                            )}
                            <div className="text-xs font-extrabold mt-1.5 text-slate-900">
                              {qrMode === 'dynamic'
                                ? `Scan with any UPI app — ₹${effectivePrice}`
                                : `Scan and pay ₹${effectivePrice}`}
                            </div>
                            <div className="text-[11px] font-mono text-slate-600 break-all">{payments.upiId}</div>
                            <button
                              type="button"
                              onClick={handleDownloadCurrentQr}
                              className="mt-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#181B22] text-white rp-keep-white text-[10px] font-bold hover:bg-[#252936] cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Save QR Image</span>
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs gap-2">
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase text-[#64748B] dark:text-[#94A3B8]">UPI ID</div>
                            <div className="font-mono text-[#111827] dark:text-[#F8FAFC] font-extrabold text-sm break-all">{payments.upiId}</div>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyUPI}
                            className="px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/50 hover:bg-orange-100 text-[#EA580C] border border-orange-200 dark:border-orange-800/60 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            {copiedUPI ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedUPI ? 'Copied' : 'Copy UPI'}</span>
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[10px] font-extrabold text-[#64748B] dark:text-[#94A3B8] uppercase tracking-wide">
                            Pay ₹{effectivePrice} directly in your UPI app
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {[
                              { id: 'gpay', label: `GPay ₹${effectivePrice}`, scheme: 'gpay' },
                              { id: 'phonepe', label: `PhonePe ₹${effectivePrice}`, scheme: 'phonepe' },
                              { id: 'paytm', label: `Paytm ₹${effectivePrice}`, scheme: 'paytm' },
                              { id: 'upi', label: 'Any UPI App', scheme: 'upi', accent: true },
                            ].map((app) => (
                              <a
                                key={app.id}
                                href={buildUpiPaymentUri({
                                  upiId: payments.upiId,
                                  payeeName: payments.payeeName,
                                  amount: effectivePrice,
                                  orderNote: appliedCoupon?.valid ? `${orderCode}-${appliedCoupon.code}` : orderCode,
                                  appScheme: app.scheme,
                                })}
                                onClick={() => {
                                  markCheckoutIntentStarted();
                                  trackEvent('pass_pro_click', {
                                    plan: activePlan.key,
                                    action: 'checkout_start',
                                    method: 'upi_app',
                                    amount: effectivePrice,
                                  });
                                  trackEvent('upi_intent_click', {
                                    app: app.id,
                                    upi_id: payments.upiId,
                                    amount: effectivePrice,
                                    plan: activePlan.key,
                                  });
                                }}
                                className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                                  app.accent
                                    ? 'bg-orange-50 dark:bg-orange-950/40 border-[#EA580C] text-[#EA580C]'
                                    : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]'
                                }`}
                              >
                                <Smartphone className="w-3 h-3 shrink-0" />
                                <span>{app.label}</span>
                              </a>
                            ))}
                          </div>
                        </div>

                        <p className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                          If your UPI app warns on the fixed-amount QR, switch to <b className="text-[#111827] dark:text-white">PayZapp QR</b> or pay <b className="text-[#111827] dark:text-white">{payments.upiId}</b> manually.
                        </p>

                        <form
                          onSubmit={handleVerifyUTR}
                          aria-label="Submit UPI Transaction Reference Number"
                          className="pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2"
                        >
                          <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC]">Step 2 — Verify 12-Digit UTR</h3>
                          <label
                            htmlFor="passpro-utr-input"
                            className="block text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]"
                          >
                            12-digit UPI UTR / transaction reference <span aria-hidden="true" className="text-[#EA580C]">*</span>
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              ref={utrInputRef}
                              id="passpro-utr-input"
                              name="utr"
                              type="text"
                              inputMode="numeric"
                              autoCorrect="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              enterKeyHint="done"
                              value={utrInput}
                              onChange={(e) => {
                                setUtrInput(e.target.value);
                                if (errorMsg) setErrorMsg('');
                              }}
                              placeholder="Enter 12-Digit UTR / Ref No."
                              required
                              minLength={10}
                              maxLength={24}
                              aria-invalid={Boolean(errorMsg)}
                              aria-describedby="passpro-utr-help"
                              className="flex-1 min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#2A3347] text-sm font-mono text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C]"
                            />
                            <button
                              type="submit"
                              disabled={submitting}
                              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white rp-keep-white font-extrabold text-xs shrink-0 cursor-pointer disabled:opacity-60 transition-colors"
                            >
                              {submitting ? 'Submitting…' : 'Verify UTR'}
                            </button>
                          </div>
                          <p id="passpro-utr-help" className="text-[10.5px] text-[#64748B] dark:text-[#94A3B8]">
                            Enter the 12-digit UTR shown on your payment receipt. Activation happens after manual verification (not instant).
                          </p>
                        </form>
                      </div>
                    )}

                    {!hasRazorpayKey && !hasRealUpi && (
                      <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3 text-center">
                        <div className="text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center justify-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                          <span>Online Payment Is Temporarily Unavailable</span>
                        </div>
                        <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                          Card and UPI checkout will be enabled soon. You can unlock 90 days of Pass Pro free by{' '}
                          <strong className="text-[#111827] dark:text-white">referring 4 friends</strong>, or contact us at{' '}
                          <span className="font-mono text-[#EA580C]">{community.emailContact}</span>.
                        </p>
                        {campaignActive && (
                          <button
                            type="button"
                            onClick={openReferralTab}
                            className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs cursor-pointer"
                          >
                            Refer 4 Friends to Unlock Free
                          </button>
                        )}
                      </div>
                    )}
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
          </>
        )}
        </div>
      </div>
    </div>
  );
}
