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
    tagline: `Ad-free access, all ${TEST_COUNT_LABEL} mock tests, NCERT labs and PDFs`,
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
      setCouponMsg('Coupons apply to the ₹49 Pass Pro and ₹149 Premium Pack plans.');
      return;
    }
    const codeToCheck = typeof rawCode === 'string' ? rawCode : couponInput;
    if (typeof rawCode === 'string') setCouponInput(rawCode);
    const res = resolvePassProCoupon(codeToCheck, activePlan.price);
    if (res.valid) {
      setAppliedCoupon(res);
      setAbandonedCheckout(false);
      setCouponMsg(String(res.message || '').replace(/Maha Pack VIP|Maha Pack/gi, 'Premium Pack').replace(/\bVIP\b/g, 'Premium'));
      trackEvent('promo_coupon_applied', { code: res.code, final_price: res.finalPrice, plan: activePlan.key });
    } else {
      setAppliedCoupon(null);
      setCouponMsg(String(res.message || 'Invalid coupon code.').replace(/Maha Pack VIP|Maha Pack/gi, 'Premium Pack').replace(/\bVIP\b/g, 'Premium'));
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

  const shareText = `Join RailwayPrep using my link to practise ${TEST_COUNT_LABEL} bilingual CBT mock tests and NCERT science notes for Railway ALP, Group D and NTPC free of charge:
${refLink}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(`Practise ${TEST_COUNT_LABEL} bilingual CBT mock tests for Railway ALP, Group D and NTPC free of charge on RailwayPrep.`)}`;

  const handleRazorpayCheckout = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!user) {
      if (onOpenAuth) onOpenAuth('Please log in to your free account to unlock Pass Pro.');
      return;
    }
    if (!hasRazorpayKey) {
      setErrorMsg('Online payment gateway verification is still in progress. In the meantime, you can unlock 90 days of Pass Pro free through the Refer 4 Friends offer.');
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
          'Online checkout is not available yet. Please pay by direct UPI below and submit the UTR; Pass Pro will be activated after manual verification.'
        );
        return;
      }

      const options = {
        key: orderPayload?.key_id || payments.razorpayKeyId,
        amount: orderPayload?.amount || effectivePrice * 100,
        currency: orderPayload?.currency || 'INR',
        ...(orderPayload?.order_id ? { order_id: orderPayload.order_id } : {}),
        name: payments.payeeName || 'RailwayPrep PRO',
        description: orderPayload?.description || 'Pass Pro: one year of ad-free access',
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
              setSuccessMsg('Payment verified. Your one-year Pass Pro access is now active.');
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
        setErrorMsg(resp?.error?.description || 'The payment failed or was cancelled. No amount has been deducted.');
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(err?.message || 'Razorpay Checkout could not be opened. Please try again.');
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handleVerifyUTR = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!user) {
      if (onOpenAuth) onOpenAuth('Please log in to your free account before verifying a payment.');
      return;
    }

    const cleanUTR = utrInput.replace(/\s+/g, '').trim();
    if (cleanUTR.length < 10 || !/^[A-Za-z0-9]{10,24}$/.test(cleanUTR)) {
      setErrorMsg('Please enter the correct 12-digit UPI UTR or transaction reference number (letters and digits only, at least 10 characters).');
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
          throw new Error('This UTR number has already been submitted.');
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
      setErrorMsg(err.message || 'The UTR could not be submitted. Please try again.');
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
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4"
    >
      <div className="max-w-lg w-full max-h-[92vh] bg-[var(--rp-surface)] border border-[var(--rp-border)] rounded-lg p-5 sm:p-7 relative overflow-y-auto custom-scrollbar text-[var(--rp-text)]">

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Pass Pro dialog"
          className="absolute top-5 right-5 p-2 rounded-lg text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] hover:bg-[var(--rp-canvas)] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isPaidPro ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 flex items-center justify-center mx-auto">
              <Crown className="w-8 h-8 fill-[#1E7A46]" />
            </div>
            <h2 id="passpro-modal-title" className="text-2xl font-bold text-[var(--rp-text)]">Your Ad-Free Pass Pro Is Active</h2>
            <p className="text-xs text-[var(--rp-text)] max-w-sm mx-auto">
              All {TEST_COUNT_LABEL} CBT mock tests, NCERT Science labs and PDFs are unlocked on your account ({user?.email}), with ad-free access enabled.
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
              Start Practising
            </button>
          </div>
        ) : pendingPayment?.status === 'pending' ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F06414]/10 text-[var(--rp-amber)] border border-[#F06414]/40 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h2 id="passpro-modal-title" className="font-display text-xl font-bold text-[var(--rp-text)]">Payment Verification Pending</h2>
            <p className="text-xs text-[var(--rp-text)] leading-relaxed max-w-sm mx-auto">
              We have received your payment reference <b className="text-[var(--rp-amber)] font-mono">{pendingPayment.utr_or_payment_id}</b> (₹{pendingPayment.amount}). Pass Pro will be activated once manual verification is complete. You can check the status here.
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
                <span>Acknowledgement (PNG)</span>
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
                <span>Print / PDF Acknowledgement</span>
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
                <span>Contact Us on Telegram</span>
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
                <span>Access All {TEST_COUNT_LABEL} Tests and Study Notes</span>
              </div>
              <h2 id="passpro-modal-title" className="font-display text-2xl font-bold text-[var(--rp-text)] tracking-tight">
                RailwayPrep <span className="text-[var(--rp-amber)]">PASS PRO</span>
              </h2>
              {hasPassPro && profile?.pass_pro_plan === 'referral_trial' && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>90-day referral pass active. Upgrade for ₹{payments.passProPrice} for one year of ad-free access.</span>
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
                  <span>Refer 4 Friends: Free Pass</span>
                </span>
                <span className={`text-[10px] font-bold ${activeTab === 'referral' ? 'text-[var(--rp-amber)]' : 'text-[var(--rp-link)]'}`}>
                  90 days (first {maxSeats} participants)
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
                  <span>Pass Pro ₹{payments.passProPrice}</span>
                </span>
                <span className={`text-[10px] font-bold ${activeTab === 'paid' ? 'text-[var(--rp-amber)]' : 'text-[var(--rp-amber)]'}`}>
                  One year • Ad-free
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
                      <span>Introductory Referral Offer</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#D92D20]/10 text-[#D92D20] font-bold text-[10px] border border-[#D92D20]/40">
                      {campaignActive ? `${seatsLeft} of ${maxSeats} places remaining` : 'Offer fully subscribed'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--rp-text)] mt-1.5 leading-relaxed">
                    {campaignActive
                      ? `Receive ₹5 in your Study Wallet for each verified referral. After four verified referrals, you will receive a free 90-day trial pass. (On the one-year ₹49 Pass Pro plan, up to ₹20 of wallet balance may be redeemed; a minimum payment of ₹29 applies.)`
                      : `Receive ₹5 in your Study Wallet for each verified referral and use up to ₹20 as a discount on the one-year Pass Pro plan.`}
                  </p>
                </div>

                {!user ? (
                  <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-center space-y-3">
                    <p className="text-xs text-[var(--rp-text)]">
                      Create a free student account to receive your unique referral link:
                    </p>
                    <button
                      onClick={() => onOpenAuth && onOpenAuth('Please log in or sign up to receive your referral link.')}
                      className="w-full py-3 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Log In to Get My Referral Link</span>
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
                        <span className="font-bold text-[var(--rp-link)]">{Math.min(4, refCount)} of 4 completed</span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 mb-2">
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
                              {done ? '✓ Completed' : `Referral ${step}`}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-[var(--rp-text-muted)] text-center">
                        Note: Only new sign-ups with a verified email address count. {refCount >= 4 ? 'Referral target completed.' : `${4 - refCount} more verified referral${4 - refCount === 1 ? '' : 's'} required.`}
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs">
                      <div className="min-w-0 pr-2">
                        <div className="text-[10px] text-[var(--rp-text-muted)]">Your personal invite link (code: <b className="text-[var(--rp-link)]">{refCode}</b>):</div>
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
                              {pl.key === 'cbat_express_15d' ? '15-Day Plan' : pl.key === 'maha_pack_vip' ? 'Premium Pack' : 'Pass Pro (1 Year)'}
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
                    <span>Complete your checkout with ₹10 off.</span>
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
                          ? `Maximum total discount: ₹${checkoutQuote.maxDiscountInr} (minimum payment: ₹${checkoutQuote.minPayableInr})`
                          : 'Wallet balance can be used only on the one-year Pass Pro (₹49) and Premium Pack (₹149) plans.'}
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
                    Regular price: ₹{activePlan.regularPrice}
                  </div>
                  <div className="text-[28px] font-bold text-[var(--rp-text)] tabular-nums flex items-center justify-center gap-2">
                    <span className="text-[var(--rp-amber)]">₹{effectivePrice}</span>
                    {checkoutQuote.totalDiscount > 0 && (
                      <span className="text-sm text-[var(--rp-text-muted)] line-through font-bold">₹{activePlan.price}</span>
                    )}
                    <span className="text-xs text-[var(--rp-text-muted)] font-normal">
                      for {activePlan.validityDays} days
                    </span>
                  </div>
                  {checkoutQuote.totalDiscount > 0 && (
                    <div className="text-[11px] font-bold text-[var(--rp-green)]">
                      You save ₹{checkoutQuote.totalDiscount}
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
                    <span>{String(activePlan.tagline || '').replace(/Maha Pack VIP|Maha Pack/gi, 'Premium Pack').replace(/\bVIP\b/g, 'Premium')}</span>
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
                      placeholder="Enter promo code (e.g. RAIL10)"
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
                      <span className="text-[var(--rp-text-muted)]">Available offer:</span>
                    )}
                    {!appliedCoupon?.valid && (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon('RAIL10')}
                        className="px-2 py-0.5 rounded-md bg-[#F06414]/10 hover:bg-[#F06414]/15 border border-[#F06414]/40 text-[var(--rp-amber)] font-mono font-bold cursor-pointer"
                      >
                        Use RAIL10 (₹39)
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
                      Your previous UTR (<b className="font-mono">{pendingPayment.utr_or_payment_id}</b>) could not be verified. Please pay the correct amount and submit the correct 12-digit UTR again.
                    </span>
                  </div>
                )}

                {!user ? (
                  <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#F06414]/40 space-y-3 text-center">
                    <p className="text-xs text-[var(--rp-text)] leading-relaxed">
                      {hasRealUpi ? (
                        <>
                          Please log in before paying ₹{payments.passProPrice} to <b className="text-[var(--rp-amber)] font-mono">{payments.upiId}</b> (PayZapp, Google Pay or PhonePe) and activating your Pass Pro:
                        </>
                      ) : (
                        <>Please log in before purchasing Pass Pro and activating one year of access on your account:</>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth && onOpenAuth('Please log in before purchasing Pass Pro.')}
                      className="w-full py-3.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Log In or Create a Free Account to Pay ₹{payments.passProPrice}</span>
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
                            ? 'Opening secure checkout...'
                            : `Pay ₹${effectivePrice} Securely (UPI / Card / NetBanking)`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    {hasRealUpi && (
                      <div className="p-3.5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#F06414]/40 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[var(--rp-amber)]">
                            Step 1: Pay ₹{effectivePrice} by UPI QR code or app
                            <span className="block text-[10px] font-semibold text-[var(--rp-text-muted)]">
                              This is a direct UPI payment. Activation follows manual verification after you submit the UTR in Step 2.
                            </span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#1E7A46]/10 text-[var(--rp-green)] border border-[#1E7A46]/40 text-[10px] font-mono font-bold">
                            Ref: {orderCode} • Payee: MD
                          </span>
                        </div>

                        {/* Dual QR Mode Switcher: Dynamic Fixed ₹ QR vs PayZapp QR Code */}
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
                            Amount-specific QR (₹{effectivePrice})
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
                            PayZapp QR Code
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
                                ? `Amount: ₹${effectivePrice} • Reference ${orderCode}`
                                : `Scan to pay ₹${effectivePrice}`}
                            </div>
                            <div className="text-[10px] font-mono text-slate-600">{payments.upiId}</div>
                            <button
                              type="button"
                              onClick={handleDownloadCurrentQr}
                              className="mt-2 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#102A43] text-white rp-keep-white text-[10px] font-bold hover:bg-[#1B3A5C] cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Save QR Code</span>
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-xs">
                          <div>
                            <div className="text-[10px] text-[var(--rp-text-muted)]">UPI ID (PayZapp, Google Pay or PhonePe):</div>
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
                            Pay ₹{effectivePrice} using a UPI app:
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
                          Tip: If your UPI app shows a warning for the amount-specific or personal UPI option, select the <b className="text-[var(--rp-link)]">PayZapp QR code</b> tab, save the QR code or copy <b className="text-[var(--rp-amber)]">{payments.upiId}</b>, and pay ₹{effectivePrice}.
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
                            Step 2: Enter the 12-digit UPI UTR / reference number <span aria-hidden="true" className="text-[var(--rp-amber)]">*</span>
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
                              {submitting ? 'Submitting...' : 'Submit UTR'}
                            </button>
                          </div>
                          <p id="passpro-utr-help" className="text-[10px] text-[var(--rp-text-muted)]">
                            Enter the 12-digit UTR or UPI reference ID shown on your payment receipt. Pass Pro will be activated after manual verification; activation is not immediate.
                          </p>
                        </form>
                      </div>
                    )}

                    {!hasRazorpayKey && !hasRealUpi && (
                      <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[#1D6FB8]/40 space-y-3 text-center">
                        <div className="text-xs font-bold text-[var(--rp-link)] flex items-center justify-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          <span>Online Payment Gateway Verification in Progress</span>
                        </div>
                        <p className="text-[11px] text-[var(--rp-text)] leading-relaxed">
                          Direct UPI and card checkout through Razorpay will be enabled soon. In the meantime, you can unlock 90 days of Pass Pro through the{' '}
                          <strong className="text-[var(--rp-green)]">Refer 4 Friends offer</strong>, or contact us at{' '}
                          <span className="font-mono text-[var(--rp-link)]">{community.emailContact}</span>.
                        </p>
                        {campaignActive && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('referral')}
                            className="w-full py-2.5 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs cursor-pointer"
                          >
                            View the Four-Referral Offer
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
