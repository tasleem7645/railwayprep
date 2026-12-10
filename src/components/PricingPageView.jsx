import React, { useEffect, useState } from 'react';
import {
  Crown,
  CheckCircle2,
  Gift,
  Sparkles,
  ShieldCheck,
  Lock,
  ArrowRight,
  ChevronDown,
  Truck,
  FileText,
  Zap,
} from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';

const FEATURE_MATRIX = [
  { name: 'Shift 1 Full Papers & NCERT Science Text Notes', free: 'Included Free', pro: 'Included' },
  { name: 'Shifts 2 & 3 Practice Papers (Cloud Account)', free: 'Free After Login', pro: 'Included' },
  { name: `${TEST_COUNT_LABEL} Full Shifts, Sectionals & 15 ITI Trades`, free: 'Shift 1–3 Only', pro: `All ${TEST_COUNT_LABEL} Tests Unlocked` },
  { name: `${PYQ_COUNT_LABEL} Topic-Wise PYQ Bank & Mini CBTs`, free: 'Demo Access', pro: 'Unlimited Custom Drills' },
  { name: '26 NCERT Class 9–10 Animated Pro Science Labs', free: 'Text Only', pro: 'All Interactive Labs + Visuals' },
  { name: 'A4 Bilingual Solved PDF Exports (Offline Study)', free: 'Shift 1 Only', pro: 'Unlimited Downloads' },
  { name: 'Mistake Notebook SRS & Speed Radar Analytics', free: 'Basic Track', pro: 'Full SRS + Priority Support' },
  { name: 'Ad-Free Distraction-Free Interface', free: 'Ad-Supported', pro: '100% Ad-Free (Paid VIP)' },
];

const PRICING_FAQS = [
  {
    q: 'What is the total cost and validity of RailwayPrep Pass Pro?',
    a: `₹${MONETIZATION_CONFIG.payments.passProPrice} poora saal, saare exams, koi auto-debit nahi. Pass Pro is a one-time payment of ₹${MONETIZATION_CONFIG.payments.passProPrice} (INR) for ${MONETIZATION_CONFIG.payments.passProValidityDays} days (1 full year), covering all exams. There are no hidden charges, no auto-renewal and no auto-debit mandate — the plan simply expires at the end of its validity.`,
  },
  {
    q: 'How is Pass Pro delivered after payment?',
    a: !isPlaceholderValue(MONETIZATION_CONFIG.payments.razorpayKeyId)
      ? 'All RailwayPrep products are 100% digital. After successful online checkout and payment verification, access unlocks directly on your logged-in portal account. If you pay by direct UPI instead, submit your 12-digit UTR in the Pass Pro dialog — activation happens after manual UTR verification, not instantly.'
      : `All RailwayPrep products are 100% digital. Card/Razorpay checkout is not live yet, so payment is by manual UPI only: pay to ${MONETIZATION_CONFIG.payments.upiId}, then submit your 12-digit UTR in the Pass Pro dialog. We verify the UTR manually and then activate Pass Pro on your logged-in account, so activation is not instant and we do not promise a fixed activation time. If activation does not happen, report it with your UTR to support@railwayprep.com — see the refund question below for the 24-hour reporting rule.`,
  },
  {
    q: 'Can I unlock Pass Pro without paying?',
    a: `Yes! Shift 1 of every exam and complete NCERT Science chapter text notes are permanently free. During our launch campaign, inviting ${MONETIZATION_CONFIG.referral.requiredCount} verified friends unlocks a 90-day Pass Pro trial free (first ${MONETIZATION_CONFIG.referral.maxSeats} aspirants).`,
  },
  {
    q: 'What happens if money is deducted and Pass Pro is not activated?',
    a: 'If a duplicate or failed transaction occurs without account activation within 24 hours of reporting, email support@railwayprep.com with your UTR / Payment ID for a 100% refund processed within 5–7 business days.',
  },
];

export default function PricingPageView({
  hasPassPro = false,
  onOpenPassPro,
  onStartFreeTest,
  onNavigateRoute,
}) {
  const { payments, referral } = MONETIZATION_CONFIG;
  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasDirectUpi = Boolean(payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId));
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    trackEvent('pricing_view', { has_pass_pro: hasPassPro });
  }, []);
  const expressPlan = payments.plans?.cbat_express_15d || { price: 19, regularPrice: 99, validityDays: 15 };
  const annualPlan = payments.plans?.pass_pro_annual || { price: payments.passProPrice, regularPrice: payments.passProRegularPrice, validityDays: payments.passProValidityDays };
  const mahaPlan = payments.plans?.maha_pack_vip || { price: 149, regularPrice: 999, validityDays: 365 };

  const handleLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(routeKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 text-[#1C2733]">
      {/* Header */}
      <header className="max-w-3xl space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white border border-[#DFE3E8] text-[#102A43] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transparent INR Pricing • No Auto-Renewal</span>
        </div>
        <h1 className="text-[22px] sm:text-[26px] font-semibold text-[#102A43] tracking-tight">
          Affordable Access Built for{' '}
          Indian Railway Aspirants
        </h1>
        <p className="text-[13.5px] text-[#3D4A57] leading-6">
          Start free without credit cards. Upgrade to Pass Pro anytime for{' '}
          <strong className="text-[#102A43] tabular-nums">₹{payments.passProPrice}/Year</strong> (less than ₹1/week) to unlock all {TEST_COUNT_LABEL} bilingual CBT mock tests, NCERT interactive science labs, and printable solved PDFs.
        </p>
        <p className="rounded-md border border-[#F06414] bg-[#FFF3EC] px-3 py-2.5 text-[15px] sm:text-base font-semibold leading-6 text-[#102A43] tabular-nums">
          ₹{payments.passProPrice} poora saal, saare exams, koi auto-debit nahi
          <span className="block text-[13px] font-normal text-[#3D4A57]">
            One-time payment for {payments.passProValidityDays} days. No auto-renewal — plan khatm hone par apne aap paisa nahi katega.
          </span>
        </p>
      </header>

      {/* Visual All-Access Showcase Card */}
      <div className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 relative aspect-[16/9] md:aspect-auto bg-[#F2F4F7] overflow-hidden">
          <img
            src="/images/promo-pass-pro.webp"
            alt="RailwayPrep Pass Pro All-Access Benefits"
            width="960"
            height="540"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-4 flex flex-col justify-center gap-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1D6FB8]">
            All-in-One CBT + NCERT Labs + AI Vault
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
            <div className="p-2.5 rounded-md bg-[#F2F4F7] border border-[#DFE3E8]">
              <div className="text-[15px] font-semibold text-[#102A43]">{TEST_COUNT_LABEL}</div>
              <div className="text-xs text-[#68707A] leading-5">Official Shifts</div>
            </div>
            <div className="p-2.5 rounded-md bg-[#F2F4F7] border border-[#DFE3E8]">
              <div className="text-[15px] font-semibold text-[#102A43]">26 + 13</div>
              <div className="text-xs text-[#68707A] leading-5">NCERT &amp; Maths</div>
            </div>
            <div className="p-2.5 rounded-md bg-[#F2F4F7] border border-[#DFE3E8]">
              <div className="text-[15px] font-semibold text-[#102A43]">{PYQ_COUNT_LABEL}</div>
              <div className="text-xs text-[#68707A] leading-5">Solved PYQs</div>
            </div>
            <div className="p-2.5 rounded-md bg-[#F2F4F7] border border-[#DFE3E8]">
              <div className="text-[15px] font-semibold text-[#102A43]">₹0 Auto</div>
              <div className="text-xs text-[#68707A] leading-5">No Renewal Trap</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Plan 1: Free Forever */}
        <div className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#1D6FB8]">Starter Plan</div>
            <h2 className="text-[15px] font-semibold text-[#102A43] mt-1">Free Aspirant Access</h2>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[26px] font-semibold text-[#102A43]">₹0</span>
              <span className="text-xs text-[#68707A]">/ Forever Free</span>
            </div>
            <p className="text-[13px] text-[#68707A] leading-5 mt-2">
              Ideal for trying our bilingual CBT engine, daily rapid quizzes, and full NCERT Class 9–10 science text notes.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5 text-[#1C2733]">
              {[
                'Shift 1 Full Paper of every exam (No Login Needed)',
                'Shifts 2 & 3 unlocked free after Google/Email Login',
                'Complete NCERT Science Bilingual Notes (Free Text)',
                'Daily Rapid Quizzes, Syllabus & Score Calculators',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={onStartFreeTest}
            className="rp-press mt-5 w-full py-2.5 rounded-md bg-[#F2F4F7] hover:bg-[#E8ECF0] border border-[#DFE3E8] text-[#102A43] font-semibold text-xs cursor-pointer touch-manipulation"
          >
            Start Free Mock Test
          </button>
        </div>

        {/* Plan 2: Pass Pro VIP (Featured) */}
        <div className="rounded-lg bg-white border border-[#F06414] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5 flex flex-col justify-between relative">
          <div className="absolute -top-2.5 left-4 px-2 py-0.5 rounded bg-[#102A43] text-white font-semibold text-[10px] uppercase tracking-wider whitespace-nowrap">
            Most Popular
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#F06414] flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 fill-[#F06414]" />
              <span>Annual All-Access + Maha Pack</span>
            </div>
            <h2 className="text-[15px] font-semibold text-[#102A43] mt-1">RailwayPrep Pass Pro</h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
              <span className="text-[28px] font-semibold text-[#102A43]">₹{payments.passProPrice}</span>
              <span className="text-xs text-[#3D4A57] font-semibold">/ {payments.passProValidityDays} Days (poora saal)</span>
            </div>
            <div className="mt-1 text-xs tabular-nums text-[#68707A]">
              Saare exams included • One-time payment • No auto-renewal, koi auto-debit nahi
            </div>
            <p className="text-[13px] text-[#3D4A57] leading-5 mt-2">
              Complete bilingual CBT &amp; NCERT Science Vault with zero ads and unlimited A4 PDF downloads.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5 text-[#1C2733]">
              {[
                `All ${TEST_COUNT_LABEL} Full-Length Mocks, Pure Sectionals & 15 ITI Trades`,
                `${PYQ_COUNT_LABEL} Topic-Wise PYQs + Unlimited Custom Mini CBTs`,
                'All 26 NCERT Class 9–10 Animated SVG Science Labs',
                'Unlimited A4 Bilingual Solved PDF Exports + AI Tutor (Maha Pack)',
                '100% Ad-Free VIP Reading & Test Mode',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
              className="w-full py-2.5 rounded-md bg-[#F06414] hover:bg-[#D9570E] text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            >
              <Crown className="w-4 h-4 fill-current" />
              <span>{hasPassPro ? 'Pass Pro Active — Manage Plan' : `Get Pass Pro — ₹${payments.passProPrice} / Year`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="divide-y divide-[#DFE3E8] border border-[#DFE3E8] rounded-lg overflow-hidden tabular-nums">
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'cbat_express_15d')}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-white hover:bg-[#F2F4F7] text-left cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full border border-[#B9C4CE] shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-semibold text-[#102A43]">15-Day Express</span>
                  <span className="block text-xs text-[#68707A]">Validity {expressPlan.validityDays} days</span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-sm font-semibold text-[#102A43]">₹{expressPlan.price}</span>
                  <span className="block text-[11px] text-[#68707A]">One-time</span>
                </span>
              </button>
              <div className="flex items-center gap-2.5 px-3 py-2.5 bg-[#FFF3EC]" aria-current="true">
                <span className="w-4 h-4 rounded-full border-[5px] border-[#F06414] bg-white shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-semibold text-[#102A43]">Pass Pro Annual</span>
                  <span className="block text-xs text-[#68707A]">Validity {annualPlan.validityDays} days</span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-sm font-semibold text-[#102A43]">₹{annualPlan.price}</span>
                  <span className="block text-[11px] text-[#68707A]">One-time</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'maha_pack_vip')}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-white hover:bg-[#F2F4F7] text-left cursor-pointer"
              >
                <span className="w-4 h-4 rounded-full border border-[#B9C4CE] shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[13px] font-semibold text-[#102A43]">Maha Pack Bundle (Unlimited AI)</span>
                  <span className="block text-xs text-[#68707A]">Validity {mahaPlan.validityDays} days</span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-sm font-semibold text-[#102A43]">₹{mahaPlan.price}</span>
                  <span className="block text-[11px] text-[#68707A]">One-time</span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Plan 3: Free Referral Trial */}
        <div className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#1D6FB8] flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5" />
              <span>Community Reward</span>
            </div>
            <h2 className="text-[15px] font-semibold text-[#102A43] mt-1">Earn Free Pass Pro</h2>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[26px] font-semibold text-[#102A43]">₹0</span>
              <span className="text-xs text-[#68707A]">/ 90 Days (4 Invites)</span>
            </div>
            <p className="text-[13px] text-[#68707A] leading-5 mt-2">
              Invite {referral.requiredCount} aspirants using your referral link (limited to first {referral.maxSeats} claimers) to unlock full test series & science labs free for 3 months.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5 text-[#1C2733]">
              {[
                `Unlocks All ${TEST_COUNT_LABEL} Mock Shifts & Trades`,
                'Unlocks All NCERT Interactive Pro Labs',
                'Unlocks Solved Shift & Chapter PDF Exports',
                'Activation on 4th verified signup',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onOpenPassPro?.('referral')}
            className="mt-5 w-full py-2.5 rounded-md bg-white hover:bg-[#F2F4F7] border border-[#DFE3E8] text-[#1D6FB8] font-semibold text-xs cursor-pointer transition-colors"
          >
            Open Referral Tracker
          </button>
        </div>
      </div>

      <p className="text-xs text-[#68707A] tabular-nums">
        For comparison: Testbook Pass ₹799/yr • PracticeMock ₹699–1,299 (checked 11 Dec 2026). RailwayPrep Pass Pro is ₹{payments.passProPrice}/yr, one-time — no auto-renewal, no card mandate.
      </p>

      {/* Manual UPI payment steps */}
      <section className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5">
        <h2 className="text-[17px] font-semibold text-[#102A43]">
          Payment kaise hota hai? Manual UPI, step by step
        </h2>
        {!hasRazorpayKey && (
          <p className="mt-1.5 text-[13px] leading-5 text-[#3D4A57]">
            Card / Razorpay checkout abhi live nahi hai. Abhi payment sirf manual UPI se hota hai,
            isliye activation instant nahi hota — pehle hum aapka UTR manually verify karte hain.
          </p>
        )}
        <ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              title: '1. UPI se pay karo',
              body: hasDirectUpi
                ? `Login karke Pass Pro dialog kholo aur wahan diye QR / UPI ID (${payments.upiId}) par Pass Pro ke liye ₹${payments.passProPrice} pay karo (dusra plan chuna ho to dialog me dikha amount) — GPay, PhonePe, Paytm ya kisi bhi UPI app se.`
                : `Login karke Pass Pro dialog kholo aur wahan diye QR / UPI ID par Pass Pro ke liye ₹${payments.passProPrice} pay karo (dusra plan chuna ho to dialog me dikha amount) — GPay, PhonePe, Paytm ya kisi bhi UPI app se.`,
            },
            {
              title: '2. 12-digit UTR submit karo',
              body: 'Payment ke baad UPI app me mila 12-digit UTR (transaction reference number) usi Pass Pro dialog me submit karo. Wahi logged-in account use karo jisme Pass Pro chahiye.',
            },
            {
              title: '3. Manual verification',
              body: 'Hum aapka UTR manually check karte hain. Is step me thoda time lag sakta hai, isliye hum koi instant ya fixed activation time guarantee nahi karte.',
            },
            {
              title: '4. Account par activation',
              body: `Verification complete hote hi Pass Pro aapke logged-in account par ${payments.passProValidityDays} days ke liye activate ho jayega — saare exams, koi auto-debit nahi.`,
            },
          ].map((step) => (
            <li key={step.title} className="rounded-md bg-[#F2F4F7] border border-[#DFE3E8] p-3">
              <div className="text-[13px] font-semibold text-[#102A43]">{step.title}</div>
              <p className="mt-1 text-[13px] leading-5 text-[#3D4A57] break-words">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] leading-5 text-[#3D4A57]">
          Agar payment ho gaya lekin Pass Pro activate nahi dikh raha, to apne 12-digit UTR ke saath{' '}
          <a href="mailto:support@railwayprep.com" className="text-[#1D6FB8] underline break-all">
            support@railwayprep.com
          </a>{' '}
          par report karo. Duplicate/failed payment me reporting ke 24 ghante ke andar activation na ho
          to refund ka rule neeche FAQ me diya hai.
        </p>
      </section>

      {/* Trust & Billing Compliance Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] text-xs">
        <div className="flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#102A43] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#102A43]">
              {hasRazorpayKey
                ? 'Secure Online Checkout'
                : hasDirectUpi
                ? `Direct UPI & PayZapp QR (${payments.upiId})`
                : 'Manual UPI Payment'}
            </div>
            <div className="text-xs text-[#68707A] leading-5">
              {hasRazorpayKey && hasDirectUpi
                ? `Pay via Razorpay (Cards/NetBanking) or directly via UPI/QR (${payments.upiId}) with 12-digit UTR verification.`
                : hasRazorpayKey
                ? 'UPI, Debit/Credit Cards & NetBanking processed via PCI-DSS compliant Razorpay gateway.'
                : hasDirectUpi
                ? `Pay ₹${payments.passProPrice} directly using PayZapp QR, GPay, PhonePe or Paytm (${payments.upiId}), then submit your 12-digit UTR for manual verification and activation.`
                : 'Payment details are shown in the Pass Pro dialog. Activation happens after manual UTR verification, not instantly.'}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#102A43]">Digital Delivery</div>
            <div className="text-xs text-[#68707A] leading-5">
              {hasRazorpayKey
                ? '100% online service; zero shipping charges. '
                : '100% online service; zero shipping charges. Direct UPI payments activate after manual UTR verification. '}
              Read{' '}
              <a href="/shipping-policy" onClick={(e) => handleLink(e, 'shipping-policy')} className="text-[#1D6FB8] underline">
                Digital Delivery Policy
              </a>.
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#102A43]">Clear Refund Protection</div>
            <div className="text-xs text-[#68707A] leading-5">
              Duplicate or failed debits refunded within 5–7 business days.{' '}
              <a href="/refund-policy" onClick={(e) => handleLink(e, 'refund-policy')} className="text-[#1D6FB8] underline">
                Refund Policy
              </a>.
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#102A43]">No Auto-Renewal</div>
            <div className="text-xs text-[#68707A] leading-5">
              One-time payment only. Your plan simply expires at the end of its validity — nothing is charged again.
            </div>
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <section className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DFE3E8] flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-[#102A43]">Free vs Pass Pro Feature Breakdown</h2>
          <span className="text-[11px] font-semibold text-[#68707A]">Currency: INR (₹)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F2F4F7] text-[#102A43]">
                <th className="py-2.5 px-4 font-semibold border border-[#DFE3E8]">Portal Capability</th>
                <th className="py-2.5 px-4 font-semibold border border-[#DFE3E8]">Free Account (₹0)</th>
                <th className="py-2.5 px-4 font-semibold text-[#102A43] border border-[#DFE3E8]">Pass Pro (₹{payments.passProPrice}/Yr)</th>
              </tr>
            </thead>
            <tbody>
              {FEATURE_MATRIX.map((row) => (
                <tr key={row.name} className="hover:bg-[#F2F4F7]">
                  <td className="py-2.5 px-4 font-semibold text-[#102A43] border border-[#DFE3E8]">{row.name}</td>
                  <td className="py-2.5 px-4 text-[#68707A] border border-[#DFE3E8]">{row.free}</td>
                  <td className="py-2.5 px-4 font-semibold text-[#102A43] border border-[#DFE3E8]"><span className="inline-flex items-start gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0 mt-0.5" />{row.pro}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section>
        <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] mb-3">Billing &amp; Subscription FAQs</h2>
        <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] divide-y divide-[#DFE3E8] overflow-hidden">
          {PRICING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-sm font-semibold text-[#102A43] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#68707A] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-3.5 text-[13.5px] text-[#3D4A57] leading-6">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
