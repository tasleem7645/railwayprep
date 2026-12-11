import React, { useState, useEffect } from 'react';
import {
  X, Crown, CheckCircle2, QrCode, Copy, Check, Smartphone,
  ArrowRight, Clock, AlertCircle, ShieldCheck, LogIn, Gift,
  Share2, Send, Users, Flame, Sparkles, ShieldOff, Lock,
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
import { trackEvent } from '../analytics';
import { TEST_COUNT_LABEL } from '../constants';

export default function PassProModal({
  user,
  profile,
  hasPassPro,
  campaignStatus,
  initialTab = null,
  initialPlanKey = 'pass_pro_annual',
  onClose,
  onOpenAuth,
  onUnlockSuccess,
  onNavigateRoute,
}) {
  const { payments, referral, community } = MONETIZATION_CONFIG;
  const planCatalog = payments.plans || {};
  const isPaidPro = Boolean(hasPassPro && profile?.pass_pro_plan === 'paid');
  const resolvedDefaultTab =
    initialTab === 'paid' || initialTab === 'referral'
      ? initialTab
      : campaignStatus?.is_active !== false
      ? 'referral'
      : 'paid';
  const [activeTab, setActiveTab] = useState(resolvedDefaultTab); // 'referral' | 'paid'
  const [selectedPlanKey, setSelectedPlanKey] = useState(
    planCatalog[initialPlanKey] ? initialPlanKey : 'pass_pro_annual'
  );
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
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
    name: 'RailwayPrep Pass Pro',
    price: payments.passProPrice,
    regularPrice: payments.passProRegularPrice,
    validityDays: payments.passProValidityDays,
    tagNote: '',
    tagline: `Zero Ads VIP + All ${TEST_COUNT_LABEL} Mocks + NCERT Labs + PDFs`,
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
  const couponRes =
    activePlan.key !== 'cbat_express_15d' && appliedCoupon?.valid
      ? resolvePassProCoupon(appliedCoupon.code, activePlan.price)
      : { valid: false, discountInr: 0 };
  const checkoutQuote = computeWalletCheckoutQuote({
    planKey: activePlan.key,
    basePrice: activePlan.price,
    walletBalance,
    couponDiscountInr: couponRes.discountInr || 0,
    useWallet: Boolean(user && useWallet),
  });
  const effectivePrice = checkoutQuote.finalPayable;
  const orderCode = generateOrderCode(user, profile?.referral_code || 'VIP49');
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

  const handleApplyCoupon = (rawCode) => {
    if (activePlan.key === 'cbat_express_15d') {
      setAppliedCoupon(null);
      setCouponMsg('Coupons apply on ₹49 Pass Pro & ₹149 Maha Pack plans.');
      return;
    }
    const codeToCheck = typeof rawCode === 'string' ? rawCode : couponInput;
    if (typeof rawCode === 'string') setCouponInput(rawCode);
    const res = resolvePassProCoupon(codeToCheck, activePlan.price);
    if (res.valid) {
      setAppliedCoupon(res);
      setAbandonedCheckout(false);
      setCouponMsg(`✅ ${res.message}`);
      trackEvent('promo_coupon_applied', { code: res.code, final_price: res.finalPrice, plan: activePlan.key });
    } else {
      setAppliedCoupon(null);
      setCouponMsg(res.message || 'Invalid coupon code.');
    }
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

  const shareText = `🚂 Bhai Railway ALP / Group D / NTPC ke ${TEST_COUNT_LABEL} Bilingual CBT Mock Tests & NCERT Science Notes FREE practice karne ke liye mere link se join karo 👇\n${refLink}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(`🚂 Railway ALP / Group D / NTPC ${TEST_COUNT_LABEL} CBT Mock Tests Free Practice 👇`)}`;

  const handleRazorpayCheckout = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!user) {
      if (onOpenAuth) onOpenAuth('Pass Pro unlock karne ke liye pehle apna free account login karein.');
      return;
    }
    if (!hasRazorpayKey) {
      setErrorMsg('Online payment gateway verification abhi progress mein hai. Tab tak Refer 4 Friends offer se 90 Days Pass Pro FREE unlock kar sakte hain!');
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
            useWallet: checkoutQuote.walletApplied > 0,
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
          'Online checkout abhi available nahi hai. Kripya neeche Direct UPI se pay karke UTR submit karein — manual verification ke baad Pass Pro activate ho jayega.'
        );
        return;
      }

      const options = {
        key: orderPayload?.key_id || payments.razorpayKeyId,
        amount: orderPayload?.amount || effectivePrice * 100,
        currency: orderPayload?.currency || 'INR',
        ...(orderPayload?.order_id ? { order_id: orderPayload.order_id } : {}),
        name: payments.payeeName || 'RailwayPrep PRO',
        description: orderPayload?.description || '1 Year Ad-Free VIP Pass Pro',
        prefill: {
          name: profile?.full_name || '',
          email: user.email || '',
        },
        theme: { color: '#F06414' },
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
              setSuccessMsg('🎉 Payment verified! Pass Pro 1-Year VIP unlocked.');
              if (onUnlockSuccess) onUnlockSuccess();
              return;
            }
          }

          if (response?.razorpay_payment_id) {
            const planNotePrefix = activePlan.tagNote ? `${activePlan.tagNote} ` : '';
            const walletTag = checkoutQuote.walletApplied > 0 ? `Wallet -₹${checkoutQuote.walletApplied} | ` : '';
            const payNotes =
              activePlan.key !== 'cbat_express_15d' && appliedCoupon?.valid
                ? `${planNotePrefix}${walletTag}Coupon: ${appliedCoupon.code} (-₹${checkoutQuote.couponApplied}) | Ref: ${orderCode}`
                : `${planNotePrefix}${walletTag}Ref: ${orderCode}`;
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
        setErrorMsg(resp?.error?.description || 'Payment failed or cancelled. No amount deducted.');
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(err?.message || 'Razorpay Checkout open karne mein problem aayi.');
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleVerifyUTR = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      if (onOpenAuth) onOpenAuth('Payment verify karne se pehle apna free account login karein.');
      return;
    }

    const cleanUTR = utrInput.replace(/\s+/g, '').trim();
    if (cleanUTR.length < 10 || !/^[A-Za-z0-9]{10,24}$/.test(cleanUTR)) {
      setErrorMsg('Kripya sahi 12-digit UPI UTR / Transaction Reference Number daalein (sirf letters/digits, kam se kam 10 characters).');
      utrInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const planNotePrefix = activePlan.tagNote ? `${activePlan.tagNote} ` : '';
      const walletTag = checkoutQuote.walletApplied > 0 ? `Wallet -₹${checkoutQuote.walletApplied} | ` : '';
      const payNotes =
        activePlan.key !== 'cbat_express_15d' && appliedCoupon?.valid
          ? `${planNotePrefix}${walletTag}Coupon: ${appliedCoupon.code} (-₹${checkoutQuote.couponApplied}) | Ref: ${orderCode}`
          : `${planNotePrefix}${walletTag}Ref: ${orderCode}`;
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
          throw new Error('Yeh UTR number pehle hi submit ho chuka hai.');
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
      setErrorMsg(err.message || 'UTR submit karne mein samasya aayi. Dobara try karein.');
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
      className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overscroll-contain"
    >
      <div className="max-w-lg w-full max-h-[calc(100dvh-1.5rem)] bg-[var(--rp-surface)] border border-[var(--rp-border)] rounded-lg p-4 pt-12 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-7 relative overflow-y-auto overscroll-contain custom-scrollbar text-[var(--rp-text)]">

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Pass Pro dialog"
          className="absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[var(--rp-surface)] text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] hover:bg-[var(--rp-canvas)] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isPaidPro ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 flex items-center justify-center mx-auto">
              <Crown className="w-8 h-8 fill-[#1E7A46]" />
            </div>
            <h2 id="passpro-modal-title" className="text-2xl font-bold text-[var(--rp-text)]">Ad-Free VIP Pass Pro Active!</h2>
            <p className="text-xs text-[var(--rp-text)] max-w-sm mx-auto">
              Aapke account ({user?.email}) par sabhi {TEST_COUNT_LABEL} CBT mock tests, NCERT Science Labs &amp; PDFs unlocked hain — aur 100% Ad-Free VIP mode chalu hai!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'approved' });
                }}
                className="px-4 py-2.5 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[#F06414]/40 text-[var(--rp-amber)] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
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
                className="px-4 py-2.5 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[#1D6FB8]/40 text-[var(--rp-link)] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF Receipt</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs cursor-pointer"
            >
              Start Practicing Now →
            </button>
          </div>
        ) : pendingPayment?.status === 'pending' ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F06414]/10 text-[var(--rp-amber)] border border-[#F06414]/40 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-xl font-bold text-[var(--rp-text)]">Payment Verification Pending</h2>
            <p className="text-xs text-[var(--rp-text)] leading-relaxed max-w-sm mx-auto">
              Aapka Payment Ref <b className="text-[var(--rp-amber)] font-mono">{pendingPayment.utr_or_payment_id}</b> (₹{pendingPayment.amount}) receive ho gaya hai. Manual verification complete hote hi aapka Pass Pro activate ho jayega — status yahin se check kar sakte hain.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadPaymentReceiptPng({ payment: pendingPayment, user, profile });
                  trackEvent('payment_receipt_download', { format: 'png', status: 'pending' });
                }}
                className="px-3.5 py-2 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-amber)] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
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
                className="px-3.5 py-2 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-link)] font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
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
                className="px-4 py-2.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs cursor-pointer disabled:opacity-60"
              >
                {refreshingPayment ? 'Checking...' : 'Check Activation Status'}
              </button>
              <a
                href={community.telegramBotUrl || 'https://t.me/RailwayPrepOfficialBot'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-[#1D6FB8]/10 hover:bg-[#1D6FB8]/15 border border-[var(--rp-border)] text-[var(--rp-link)] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Fast Verify on Telegram</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] text-[var(--rp-text)] font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center pb-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F06414]/10 text-[var(--rp-amber)] border border-[#F06414]/40 text-xs font-bold uppercase mb-2.5">
                <Crown className="w-3.5 h-3.5 fill-[#F06414]" />
                <span>Unlock All {TEST_COUNT_LABEL} Tests &amp; Pro Notes</span>
              </div>
              <h2 id="passpro-modal-title" className="font-display text-2xl font-bold text-[var(--rp-text)] tracking-tight">
                RailwayPrep <span className="text-[var(--rp-amber)]">PASS PRO</span>
              </h2>
              {hasPassPro && profile?.pass_pro_plan === 'referral_trial' && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>90-Day Referral Pass Active • Upgrade to ₹{payments.passProPrice} for Ad-Free 1 Year!</span>
                </div>
              )}
            </div>

            {/* Dual Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('referral')}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center cursor-pointer ${
                  activeTab === 'referral'
                    ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                    : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
                }`}
              >
                <span className="flex items-center gap-1">
                  <Gift className="w-3.5 h-3.5" />
                  <span>Refer 4 = FREE</span>
                </span>
                <span className={`text-[10px] font-bold ${activeTab === 'referral' ? 'text-[var(--rp-amber)]' : 'text-[var(--rp-link)]'}`}>
                  3 Months (First {maxSeats})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('paid')}
                className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all flex flex-col items-center cursor-pointer ${
                  activeTab === 'paid'
                    ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                    : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
                }`}
              >
                <span className="flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" />
                  <span>{hasRazorpayKey ? 'Instant VIP' : 'Pass Pro'} ₹{payments.passProPrice}</span>
                </span>
                <span className={`text-[10px] font-bold ${activeTab === 'paid' ? 'text-[var(--rp-amber)]' : 'text-[var(--rp-amber)]'}`}>
                  1 Year • 100% Ad-Free
                </span>
              </button>
            </div>

            {/* TAB 1: REFERRAL ENGINE */}
            {activeTab === 'referral' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#F06414]/10 border border-[#F06414]/40">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--rp-amber)] flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-[#F06414]" />
                      <span>First-Come-First-Serve Launch Offer</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D92D20]/10 text-[#D92D20] font-bold text-[10px] border border-[#D92D20]/40">
                      {campaignActive ? `${seatsLeft} / ${maxSeats} Seats Left` : 'SLOTS FULL'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--rp-text)] mt-1.5 leading-relaxed">
                    {campaignActive
                      ? `Har verified dost ke signup par aapko +₹5 Study Wallet milta hai + 4 friends poore hone par 90-Day Trial Pass FREE! (1-Yr Pass Pro ₹49 par max ₹20 wallet redeem, min ₹29 pay mandatory)`
                      : `Har verified dost ke signup par +₹5 Study Wallet paayein aur 1-Year VIP Pass Pro par ₹20 tak instant discount use karein!`}
                  </p>
                </div>

                {!user ? (
                  <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-center space-y-3">
                    <p className="text-xs text-[var(--rp-text)]">
                      Apna unique Referral Link paane ke liye pehle 10 second mein apna free Student Account banayein:
                    </p>
                    <button
                      onClick={() => onOpenAuth && onOpenAuth('Apna Referral Link pane ke liye Login / Sign Up karein!')}
                      className="w-full py-3 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Login &amp; Get My Referral Link</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)]">
                      <div className="flex items-center justify-between text-xs mb-2.5">
                        <span className="font-bold text-[var(--rp-text)] flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[var(--rp-link)]" />
                          <span>Your Verified Referrals</span>
                        </span>
                        <span className="font-bold text-[var(--rp-link)]">{Math.min(4, refCount)} / 4 Completed</span>
                      </div>

                      <div className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-2 mb-2">
                        {[1, 2, 3, 4].map((step) => {
                          const done = refCount >= step;
                          return (
                            <div
                              key={step}
                              className={`py-2 rounded-lg text-center text-xs font-bold border transition-all ${
                                done
                                  ? 'bg-[#1E7A46]/10 border-[#1E7A46] text-[var(--rp-green)]'
                                  : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text-muted)]'
                              }`}
                            >
                              {done ? '✓ Done' : `Friend ${step}`}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-[var(--rp-text-muted)] text-center">
                        Note: Sirf verified email wale naye signups count honge. {refCount >= 4 ? 'Target Complete!' : `${4 - refCount} aur invite baki hain!`}
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs">
                      <div className="min-w-0 pr-2">
                        <div className="text-[10px] text-[var(--rp-text-muted)]">Your Personal Invite Link (Code: <b className="text-[var(--rp-link)]">{refCode}</b>):</div>
                        <div className="font-mono text-[var(--rp-link)] font-bold truncate">{refLink}</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyRef}
                        className="px-3 py-1.5 rounded-lg bg-[#1D6FB8]/10 hover:bg-[#1D6FB8]/15 text-[var(--rp-link)] border border-[#1D6FB8]/40 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedRef ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'whatsapp' })}
                        className="min-h-[42px] py-3 rounded-lg bg-[#1E7A46] hover:bg-[#17603A] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share on WhatsApp</span>
                      </a>
                      <a
                        href={telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('referral_share', { channel: 'telegram' })}
                        className="min-h-[42px] py-3 rounded-lg bg-[#1D6FB8] hover:bg-[#185C99] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Send className="w-4 h-4" />
                        <span>Share on Telegram</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TIERED PASS PRO CHECKOUT */}
            {activeTab === 'paid' && (
              <div className="space-y-3">
                {/* 3-Tier Plan Selector */}
                {Object.keys(planCatalog).length > 1 && (
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-center">
                    {[
                      planCatalog.cbat_express_15d,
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
                            className={`py-2 px-1.5 rounded-lg transition-all cursor-pointer ${
                              active
                                ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)] font-bold'
                                : 'text-[var(--rp-text)] hover:bg-[var(--rp-canvas)]'
                            }`}
                          >
                            <div className="text-[10px] font-bold leading-tight">
                              {pl.key === 'cbat_express_15d' ? '15-Day Express' : pl.key === 'maha_pack_vip' ? 'Maha Pack VIP' : 'Pass Pro 1-Yr'}
                            </div>
                            <div className={`text-xs font-bold mt-0.5 ${active ? 'text-[var(--rp-amber)]' : 'text-[var(--rp-text-muted)]'}`}>
                              ₹{pl.price}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}

                {/* Abandoned Checkout Nudge */}
                {abandonedCheckout && !appliedCoupon?.valid && activePlan.key !== 'cbat_express_15d' && (
                  <div className="p-2.5 rounded-lg bg-[#F06414]/10 border border-[#F06414] flex items-center justify-between gap-2 text-[11px] text-[var(--rp-amber)]">
                    <span>Complete your pending checkout — ₹10 off instantly.</span>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon('RAIL10')}
                      className="px-2.5 py-1 rounded-lg bg-[var(--rp-surface)] border border-[#F06414] text-[var(--rp-amber)] font-bold text-[10px] shrink-0 cursor-pointer"
                    >
                      Apply RAIL10
                    </button>
                  </div>
                )}

                {/* Study Wallet Partial Redemption Box */}
                {user && (
                  <div className="p-3 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#1D6FB8]/40 flex items-center justify-between gap-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--rp-link)] flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 shrink-0" />
                        <span>Study Wallet: ₹{walletBalance}</span>
                      </div>
                      <div className="text-[10px] text-[var(--rp-text-muted)] mt-0.5">
                        {checkoutQuote.walletAllowedOnPlan
                          ? `Max ₹${checkoutQuote.maxDiscountInr} total discount allowed (Min ₹${checkoutQuote.minPayableInr} payment required)`
                          : 'Wallet applies on 1-Yr Pass Pro (₹49) & Maha Pack (₹149) only'}
                      </div>
                    </div>
                    {checkoutQuote.walletAllowedOnPlan && walletBalance > 0 && (
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] font-bold text-[11px] text-[var(--rp-green)] cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={useWallet}
                          onChange={(e) => setUseWallet(e.target.checked)}
                          className="accent-[#F06414] rounded"
                        />
                        <span>Use -₹{checkoutQuote.maxWalletUsable}</span>
                      </label>
                    )}
                  </div>
                )}

                {/* Transparent Pricing & Inclusions Card */}
                <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#F06414]/40 text-center space-y-2">
                  <div className="text-xs font-bold text-[var(--rp-text-muted)] line-through">
                    Standard Plan: ₹{activePlan.regularPrice}
                  </div>
                  <div className="text-[28px] font-bold text-[var(--rp-text)] tabular-nums flex items-center justify-center gap-2">
                    <span className="text-[var(--rp-amber)]">₹{effectivePrice}</span>
                    {checkoutQuote.totalDiscount > 0 && (
                      <span className="text-sm text-[var(--rp-text-muted)] line-through font-bold">₹{activePlan.price}</span>
                    )}
                    <span className="text-xs text-[var(--rp-text-muted)] font-normal">
                      INR / {activePlan.validityDays} Days
                    </span>
                  </div>
                  {checkoutQuote.totalDiscount > 0 && (
                    <div className="text-[11px] font-bold text-[var(--rp-green)]">
                      Saved ₹{checkoutQuote.totalDiscount}
                      {checkoutQuote.walletApplied > 0 ? ` (Wallet -₹${checkoutQuote.walletApplied}` : ''}
                      {checkoutQuote.walletApplied > 0 && checkoutQuote.couponApplied > 0 ? ' + ' : ''}
                      {checkoutQuote.couponApplied > 0
                        ? `${checkoutQuote.walletApplied > 0 ? '' : ' ('}Coupon -₹${checkoutQuote.couponApplied}`
                        : ''}
                      {checkoutQuote.walletApplied > 0 || checkoutQuote.couponApplied > 0 ? ')' : ''}
                      {checkoutQuote.walletApplied > 0 ? ` • ₹${checkoutQuote.remainingWallet} left in wallet` : ''}
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 text-[11px] font-bold">
                    <ShieldOff className="w-3.5 h-3.5 shrink-0" />
                    <span>{activePlan.tagline}</span>
                  </div>
                </div>

                {/* Promo / Coupon Code Bar */}
                <div className="p-2.5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        if (couponMsg) setCouponMsg('');
                      }}
                      placeholder="Promo Code (e.g. RAIL10)"
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] text-xs font-mono text-[var(--rp-text)] placeholder:text-[var(--rp-text-muted)] focus:outline-none focus:border-[#1D6FB8]"
                    />
                    {appliedCoupon?.valid ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput('');
                          setCouponMsg('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#D92D20]/10 hover:bg-[#D92D20]/15 text-[#D92D20] border border-[#D92D20]/40 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-3 py-1.5 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] text-white rp-keep-white font-bold text-xs cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                    {couponMsg ? (
                      <span className={appliedCoupon?.valid ? 'text-[var(--rp-green)] font-bold' : 'text-[#D92D20] font-bold'}>
                        {couponMsg}
                      </span>
                    ) : (
                      <span className="text-[var(--rp-text-muted)]">Exam Special Offer available:</span>
                    )}
                    {!appliedCoupon?.valid && (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon('RAIL10')}
                        className="px-2 py-0.5 rounded-md bg-[#F06414]/10 hover:bg-[#F06414]/15 border border-[#F06414]/40 text-[var(--rp-amber)] font-mono font-bold cursor-pointer"
                      >
                        Tap RAIL10 (₹39)
                      </button>
                    )}
                  </div>
                </div>

                {successMsg && (
                  <div className="p-2.5 rounded-lg bg-[#1E7A46]/10 border border-[#1E7A46]/40 text-[var(--rp-green)] text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    aria-live="polite"
                    className="p-2.5 rounded-lg bg-[#D92D20]/10 border border-[#D92D20]/40 text-[#D92D20] text-xs flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {pendingPayment?.status === 'rejected' && !errorMsg && (
                  <div className="p-2.5 rounded-lg bg-[#F06414]/10 border border-[#F06414]/40 text-[var(--rp-amber)] text-[11px] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--rp-amber)]" />
                    <span>
                      Pichhla UTR (<b className="font-mono">{pendingPayment.utr_or_payment_id}</b>) verify nahi ho paya. Kripya sahi amount pay karke sahi 12-digit UTR dobara submit karein.
                    </span>
                  </div>
                )}

                {!user ? (
                  <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#F06414]/40 space-y-3 text-center">
                    <p className="text-xs text-[var(--rp-text)] leading-relaxed">
                      {hasRealUpi ? (
                        <>
                          <b className="text-[var(--rp-amber)] font-mono">{payments.upiId}</b> (PayZapp / GPay / PhonePe) se ₹{payments.passProPrice} pay karne aur apna VIP Pass activate karne ke liye pehle 10-second mein login karein:
                        </>
                      ) : (
                        <>Pass Pro buy karne aur apne account par 1 Year VIP unlock karne ke liye pehle login karein:</>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth && onOpenAuth('Pass Pro buy karne ke liye pehle Login karein')}
                      className="w-full py-3.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Login / Create Free Account to Pay ₹{payments.passProPrice}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hasRazorpayKey && (
                      <button
                        type="button"
                        disabled={checkoutBusy}
                        onClick={handleRazorpayCheckout}
                        className="w-full py-3.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <Lock className="w-4 h-4" />
                        <span>
                          {checkoutBusy
                            ? 'Opening Secure Checkout...'
                            : `Pay ₹${effectivePrice} Securely (UPI / Card / NetBanking)`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    {hasRealUpi && (
                      <div className="p-3.5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#F06414]/40 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[var(--rp-amber)]">
                            Step 1: Pay Fixed ₹{effectivePrice} via UPI QR / App
                            <span className="block text-[10px] font-semibold text-[var(--rp-text-muted)]">
                              Direct UPI payment hai — Step 2 mein UTR submit karne ke baad manual verification par activation hoga.
                            </span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 text-[10px] font-mono font-bold">
                            Ref: {orderCode} • Payee: MD
                          </span>
                        </div>

                        {/* Dual QR Mode Switcher: Dynamic Fixed ₹ QR vs Official PayZapp QR */}
                        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[11px]">
                          <button
                            type="button"
                            onClick={() => { setQrMode('dynamic'); setShowQR(true); }}
                            className={`py-1.5 px-2 rounded-lg font-bold cursor-pointer transition-all ${
                              qrMode === 'dynamic'
                                ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                                : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
                            }`}
                          >
                            Dynamic ₹{effectivePrice} QR
                          </button>
                          <button
                            type="button"
                            onClick={() => { setQrMode('payzapp'); setShowQR(true); }}
                            className={`py-1.5 px-2 rounded-lg font-bold cursor-pointer transition-all ${
                              qrMode === 'payzapp'
                                ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)] font-bold'
                                : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'
                            }`}
                          >
                            Official PayZapp QR
                          </button>
                        </div>

                        {showQR && (
                          <div className="p-3.5 rounded-lg bg-white border border-[var(--rp-border)] text-slate-950 text-center max-w-[248px] mx-auto">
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
                            <div className="text-xs font-bold mt-1.5 text-slate-900">
                              {qrMode === 'dynamic'
                                ? `Fixed Amount: ₹${effectivePrice} • Ref ${orderCode}`
                                : `Scan & Pay ₹${effectivePrice} • MD`}
                            </div>
                            <div className="text-[11px] font-mono text-[#5B6570] break-all">{payments.upiId}</div>
                            <button
                              type="button"
                              onClick={handleDownloadCurrentQr}
                              className="mt-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#102A43] text-white rp-keep-white text-[10px] font-bold hover:bg-[#1B3A5C] cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Save QR (Gallery Scan)</span>
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs">
                          <div>
                            <div className="text-[10px] text-[var(--rp-text-muted)]">Official UPI ID (PayZapp / GPay / PhonePe):</div>
                            <div className="font-mono text-[var(--rp-amber)] font-bold text-sm">{payments.upiId}</div>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyUPI}
                            className="px-3 py-1.5 rounded-lg bg-[#F06414]/10 hover:bg-[#F06414]/15 text-[var(--rp-amber)] border border-[#F06414]/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {copiedUPI ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedUPI ? 'Copied!' : 'Copy UPI'}</span>
                          </button>
                        </div>

                        {/* Quick-Pay Fixed-Amount UPI App Launcher Strip */}
                        <div className="space-y-1.5">
                          <div className="text-[10px] font-bold text-[var(--rp-text-muted)] uppercase tracking-wide">
                            1-Tap Pay Fixed ₹{effectivePrice} Direct App Launcher:
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {[
                              { id: 'gpay', label: `GPay ₹${effectivePrice}`, scheme: 'gpay', cls: 'bg-[var(--rp-surface)] border-[var(--rp-border)] text-[var(--rp-link)] hover:bg-[var(--rp-canvas)]' },
                              { id: 'phonepe', label: `PhonePe ₹${effectivePrice}`, scheme: 'phonepe', cls: 'bg-[var(--rp-surface)] border-[var(--rp-border)] text-[var(--rp-link)] hover:bg-[var(--rp-canvas)]' },
                              { id: 'paytm', label: `Paytm ₹${effectivePrice}`, scheme: 'paytm', cls: 'bg-[var(--rp-surface)] border-[var(--rp-border)] text-[var(--rp-link)] hover:bg-[var(--rp-canvas)]' },
                              { id: 'upi', label: 'Any UPI App', scheme: 'upi', cls: 'bg-[var(--rp-surface)] border-[#F06414] text-[var(--rp-amber)] font-bold' },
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
                                className={`py-2 px-2 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${app.cls}`}
                              >
                                <Smartphone className="w-3 h-3 shrink-0" />
                                <span>{app.label}</span>
                              </a>
                            ))}
                          </div>
                        </div>

                        <p className="text-[10px] text-[var(--rp-text-muted)] leading-relaxed">
                          Tip: Agar aapke UPI app mein Dynamic intent ya Personal UPI warning aaye, to <b className="text-[var(--rp-link)]">Official PayZapp QR</b> tab chunein aur Save QR / <b className="text-[var(--rp-amber)]">{payments.upiId}</b> copy karke ₹{effectivePrice} pay karein.
                        </p>

                        <form
                          onSubmit={handleVerifyUTR}
                          aria-label="Submit UPI Transaction Reference Number"
                          className="pt-3 border-t border-[var(--rp-border)] space-y-2"
                        >
                          <label
                            htmlFor="passpro-utr-input"
                            className="block text-[11px] font-bold text-[var(--rp-text)]"
                          >
                            Step 2: 12-Digit UPI UTR / Ref No. daalein <span aria-hidden="true" className="text-[var(--rp-amber)]">*</span>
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
                              placeholder="e.g. 432918274612"
                              required
                              minLength={10}
                              maxLength={24}
                              aria-invalid={Boolean(errorMsg)}
                              aria-describedby="passpro-utr-help"
                              className="flex-1 px-3 py-2.5 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] text-xs font-mono text-[var(--rp-text)] placeholder:text-[var(--rp-text-muted)] focus:outline-none focus:border-[#1D6FB8]"
                            />
                            <button
                              type="submit"
                              disabled={submitting}
                              className="px-4 py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] text-white rp-keep-white font-bold text-xs shrink-0 cursor-pointer disabled:opacity-60"
                            >
                              {submitting ? 'Verifying...' : 'Submit UTR ✓'}
                            </button>
                          </div>
                          <p id="passpro-utr-help" className="text-[10px] text-[var(--rp-text-muted)]">
                            Payment receipt mein likha 12-digit UTR / UPI Reference ID submit karein. UTR manually verify hone ke baad hi Pass Pro activate hoga — yeh instant activation nahi hai.
                          </p>
                        </form>
                      </div>
                    )}

                    {!hasRazorpayKey && !hasRealUpi && (
                      <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#1D6FB8]/40 space-y-3 text-center">
                        <div className="text-xs font-bold text-[var(--rp-link)] flex items-center justify-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          <span>Online Payment Gateway Integration Under Verification</span>
                        </div>
                        <p className="text-[11px] text-[var(--rp-text)] leading-relaxed">
                          Direct UPI / Card checkout via Razorpay soon enable hoga. Tab tak aap{' '}
                          <strong className="text-[var(--rp-green)]">Refer 4 = FREE Pass Pro</strong> se 90 days VIP unlock kar sakte hain, ya{' '}
                          <span className="font-mono text-[var(--rp-link)]">{community.emailContact}</span> par contact karein.
                        </p>
                        {campaignActive && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('referral')}
                            className="w-full py-2.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs cursor-pointer"
                          >
                            Unlock Free Now via 4 Referrals →
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Policy & Pricing Links */}
                <div className="pt-2 border-t border-[var(--rp-border)] flex flex-wrap items-center justify-center gap-3 text-[10px] text-[var(--rp-text-muted)]">
                  <a href="/pricing" onClick={(e) => openPolicyLink(e, 'pricing')} className="text-[var(--rp-link)] hover:underline underline-offset-2">
                    Full Pricing
                  </a>
                  <span>•</span>
                  <a href="/refund-policy" onClick={(e) => openPolicyLink(e, 'refund-policy')} className="text-[var(--rp-link)] hover:underline underline-offset-2">
                    Refund Policy
                  </a>
                  <span>•</span>
                  <a href="/shipping-policy" onClick={(e) => openPolicyLink(e, 'shipping-policy')} className="text-[var(--rp-link)] hover:underline underline-offset-2">
                    Digital Delivery
                  </a>
                  <span>•</span>
                  <a href="/terms-and-conditions" onClick={(e) => openPolicyLink(e, 'terms-and-conditions')} className="text-[var(--rp-link)] hover:underline underline-offset-2">
                    Terms
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
