import React, { useEffect, useState } from 'react';
import {
  Crown,
  CheckCircle2,
  Gift,
  Sparkles,
  ShieldCheck,
  Lock,
  ArrowRight,
  Zap,
  CircleHelp,
  GitCompareArrows,
  Coins,
} from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';
import PassProValueSection from './PriceComparisonSection';
import PassDaysRemaining from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';
import { passTypeFromKey } from '../utils/passType';

const FEATURE_MATRIX = [
  { name: 'Shift 1 Full Papers & NCERT Science Text Notes', free: 'Included Free', pro: 'Included Forever' },
  { name: 'Shifts 2 & 3 Practice Papers (Cloud Account)', free: 'Free After Login', pro: 'Unlocked Instantly' },
  { name: `${TEST_COUNT_LABEL} Full Shifts, Sectionals & 15 ITI Trades`, free: 'Shift 1–3 Only', pro: `All ${TEST_COUNT_LABEL} Tests Unlocked` },
  { name: `${PYQ_COUNT_LABEL} Topic-Wise PYQ Bank & Mini CBTs`, free: 'Demo Access', pro: 'Unlimited Custom Drills' },
  { name: '26 NCERT Class 9–10 Animated Pro Science Labs', free: 'Text Only', pro: 'All Interactive Labs + Visuals' },
  { name: 'A4 Bilingual Solved PDF Exports (Offline Study)', free: 'Shift 1 Only', pro: 'Unlimited Downloads' },
  { name: 'Mistake Notebook SRS & Speed Radar Analytics', free: 'Basic Track', pro: 'Full SRS + Priority Support' },
  { name: 'Ad-Free Interface', free: 'Ad-Supported (free & points PRO)', pro: '100% Ad-Free (Paid Pass Pro only)' },
  { name: 'Points PRO (100 points = 7 days, once a month)', free: 'All mocks & PYQs unlocked, ads shown', pro: 'Included + ad-free' },
];

const PRICING_FAQS = [
  {
    q: 'What is the total cost and validity of RailwayPrep Pass Pro?',
    a: `Pass Pro costs a transparent one-time fee of ₹${MONETIZATION_CONFIG.payments.passProPrice} (INR) for ${MONETIZATION_CONFIG.payments.passProValidityDays} days (1 full year). There are zero hidden charges or auto-recurring mandates.`,
  },
  {
    q: 'How is Pass Pro delivered after payment?',
    a: !isPlaceholderValue(MONETIZATION_CONFIG.payments.razorpayKeyId)
      ? 'All RailwayPrep products are 100% digital. After successful online checkout and payment verification, access unlocks directly on your logged-in portal account. If you pay by direct UPI instead, submit your 12-digit UTR in the Pass Pro dialog — activation happens after manual UTR verification, not instantly.'
      : `All RailwayPrep products are 100% digital. Pay by direct UPI (${MONETIZATION_CONFIG.payments.upiId}) and submit your 12-digit UTR in the Pass Pro dialog; access unlocks on your logged-in account after manual UTR verification. Direct UPI activation is not instant.`,
  },
  {
    q: 'Can I unlock Pass Pro without paying?',
    a: `Yes! Shift 1 of every exam and complete NCERT Science chapter text notes are permanently free. Inviting ${MONETIZATION_CONFIG.referral.requiredCount} verified friends unlocks a 90-day referral pass (first ${MONETIZATION_CONFIG.referral.maxSeats} aspirants), and 100 contribution points redeem 7 days of PRO once a month. Referral and points PRO unlock all tests but keep ads; only paid Pass Pro is ad-free.`,
  },
  {
    q: 'What happens if money is deducted and Pass Pro is not activated?',
    a: 'If a duplicate or failed transaction occurs without account activation within 24 hours of reporting, email support@railwayprep.com with your UTR / Payment ID for a 100% refund processed within 5–7 business days.',
  },
];

export default function PricingPageView({
  hasPassPro = false,
  profile = null,
  onOpenPassPro,
  onStartFreeTest,
  onNavigateRoute,
}) {
  const { payments, referral } = MONETIZATION_CONFIG;
  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasDirectUpi = Boolean(payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId));
  const [openFaq, setOpenFaq] = useState(-1); // nested FAQ tile open, -1 = question tiles
  const [nestedFeature, setNestedFeature] = useState(null);
  // Hub flow: landing shows plan tiles; clicking one opens exactly that
  // section, and the back bar returns to the hub. Buy flow is unchanged.
  const [section, setSection] = useState(null); // null | 'pass-pro' | 'free' | 'earn' | 'compare' | 'faqs'
  const openSection = (key) => {
    setSection(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const backToHub = () => {
    setSection(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    trackEvent('pricing_view', { has_pass_pro: hasPassPro });
  }, []);
  const annualPlan = payments.plans?.pass_pro_annual || { price: payments.passProPrice, validityDays: payments.passProValidityDays };
  const mahaPlan = payments.plans?.maha_pack_vip || { price: 149, validityDays: 365 };

  const handleLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(routeKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#F5F8FC]">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 text-[#1C2733]">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] text-[12px] font-bold text-[#102A43]">
          <span className="w-2 h-2 rounded-full bg-[#C24E0A]" aria-hidden="true" />
          <Sparkles className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
          Transparent INR Pricing · No Auto-Renewal
        </p>
        <h1 className="mt-4 text-[30px] sm:text-[40px] font-extrabold tracking-tight text-[#102A43] leading-[1.12]">
          Affordable Access Built for Indian Railway Aspirants
        </h1>
        <p className="mt-3.5 text-[15px] sm:text-base leading-relaxed text-[#3D4A57]">
          Start free without credit cards. Upgrade to Pass Pro anytime for{' '}
          <strong className="text-[#102A43] tabular-nums">₹{payments.passProPrice}/Year</strong> (less than ₹1/week) to unlock all {TEST_COUNT_LABEL} bilingual CBT mock tests, NCERT interactive science labs, and printable solved PDFs.
        </p>
      </header>

      {hasPassPro && (
        <section aria-label="Your Pass Pro days remaining" className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-5">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-[18px] font-extrabold text-[#102A43]">Your Pass</h2><PassTypeBadge profile={profile} /></div>
          <div className="mt-3 max-w-xl">
            <PassDaysRemaining profile={profile} fetchOwn={!profile} onRenew={() => onOpenPassPro?.('paid', 'pass_pro_annual')} />
          </div>
        </section>
      )}

      {section === null ? (
        <ServiceHub
          title="Plans & Pricing"
          subtitle="Start free, earn free PRO, or upgrade — one-time payment, no auto-renewal."
          ariaLabel="Plans and pricing sections"
          groups={[
            {
              label: 'Plans',
              tiles: [
                { icon: Crown, tint: 'bg-[#FFF3EA] text-[#C24E0A]', title: 'Pass Pro', desc: `All tests, PYQs and labs for ₹${payments.passProPrice}/year`, badge: hasPassPro ? 'Active' : 'Most Popular', onClick: () => openSection('pass-pro') },
                { icon: Sparkles, tint: 'bg-[#ECFDF5] text-[#1E7A46]', title: 'Free Access', desc: 'Shift 1 of every exam and NCERT notes, ₹0 forever', badge: 'Free', onClick: () => openSection('free') },
                { icon: Gift, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', title: 'Earn Free Pro', desc: 'Referral invites and contribution points', badge: 'Free', onClick: () => openSection('earn') },
              ],
            },
            {
              label: 'Details',
              tiles: [
                { icon: GitCompareArrows, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Compare Features', desc: 'Free account vs Pass Pro, feature by feature', onClick: () => openSection('compare') },
                { icon: CircleHelp, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'FAQs', desc: 'Billing, delivery, refunds and free PRO answers', onClick: () => openSection('faqs') },
              ],
            },
          ]}
        />
      ) : (
        <ServiceBackBar backLabel="Plans & Pricing" onBack={backToHub} />
      )}

      {section === 'pass-pro' && (<>
      {/* Pass Pro hero plan — Slate-Charcoal banner, matching Homepage Flagship */}
      <section aria-label="RailwayPrep Pass Pro" className="rp-keep-dark relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] shadow-sm p-6 sm:p-9">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-10 items-center">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white text-[10.5px] font-extrabold tracking-[0.12em] uppercase">
              <Crown className="w-3.5 h-3.5" aria-hidden="true" />
              All-Access Annual Plan · Most Popular
            </span>
            <h2 className="mt-4 text-[28px] sm:text-[34px] font-extrabold leading-tight tabular-nums" style={{ color: '#FFFFFF' }}>
              Pass Pro — ₹{payments.passProPrice}/year
            </h2>
            <p className="mt-1.5 text-[13.5px] text-white/80 tabular-nums">
              Validity {annualPlan.validityDays} days · One-time payment · No auto-renewal · No hidden charges
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-white/85">
              Complete bilingual CBT &amp; NCERT Science Vault with zero ads on the paid plan, promo coupons (`RAIL10`), and unlimited A4 PDF downloads.
            </p>
            <ul className="mt-5 space-y-2.5 text-[14.5px] text-white/90">
              {[
                `All ${TEST_COUNT_LABEL} Full-Length Mocks, Pure Sectionals & 15 ITI Trades`,
                `${PYQ_COUNT_LABEL} Topic-Wise PYQs + Unlimited Custom Mini CBTs`,
                'All 26 NCERT Class 9–10 Animated SVG Science Labs',
                'Unlimited A4 Bilingual Solved PDF Exports + AI Tutor (Maha Pack)',
                '100% Ad-Free with Paid Pass Pro (points/referral PRO keeps ads)',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#F5C6A5]" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
              className="mt-7 w-full sm:w-auto min-h-[50px] px-8 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors touch-manipulation"
            >
              <span>{hasPassPro ? 'Pass Pro Active — Manage Plan' : `Get Pass Pro — ₹${payments.passProPrice} / Year`}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Plan selector */}
          <div className="bg-white rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.18)] p-5 sm:p-6">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#5B6570]">Choose Your Plan</p>
            <div className="mt-3.5 grid grid-cols-1 gap-2.5 tabular-nums" role="group" aria-label="Choose your plan">
              {[
                { key: 'pass_pro_annual', icon: Crown, tint: passTypeFromKey('pass_pro_annual').tintClass, title: 'Pass Pro Annual', desc: `Validity ${annualPlan.validityDays} days · CBAT Psycho included free · one-time payment`, price: annualPlan.price, badge: 'Most Popular' },
                { key: 'maha_pack_vip', icon: Sparkles, tint: passTypeFromKey('maha_pack_vip').tintClass, title: 'Maha Pack VIP (Unlimited AI)', desc: `Validity ${mahaPlan.validityDays} days · one-time payment`, price: mahaPlan.price },
              ].map((plan) => (
                <button
                  key={plan.key}
                  type="button"
                  onClick={() => onOpenPassPro?.('paid', plan.key)}
                  className={`rounded-2xl border p-3.5 text-left w-full min-w-0 cursor-pointer transition-transform hover:-translate-y-0.5 ${passTypeFromKey(plan.key).rowClass}`}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${plan.tint}`}>
                      <plan.icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block text-[16px] font-extrabold text-[#102A43]">₹{plan.price}</span>
                      {plan.badge ? <span className="inline-block rounded-full bg-[#ECFDF5] text-[#1E7A46] text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5">{plan.badge}</span> : null}
                    </span>
                  </span>
                  <span className="mt-2.5 flex flex-wrap items-center gap-2"><span className="text-[14px] font-extrabold leading-snug text-[#102A43]">{plan.title}</span><PassTypeBadge passType={plan.key} short /></span><span className={`block mt-1 text-[11px] font-black uppercase tracking-wide ${passTypeFromKey(plan.key).accentClass}`}>{passTypeFromKey(plan.key).tierLabel}</span>
                  <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{plan.desc}</span>
                </button>
              ))}
            </div>
            <p className="mt-3.5 text-xs leading-5 text-[#5B6570]">
              One-time payment only. Your plan simply expires at the end of its validity — nothing is charged again.
            </p>
          </div>
        </div>
      </section>

      {/* All-access stats (content kept from the former showcase card) */}
      <section aria-label="What Pass Pro includes">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C24E0A]">All-in-One CBT + NCERT Labs + AI Vault</p>
        <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          {[
            { value: TEST_COUNT_LABEL, label: 'Official Shifts' },
            { value: '26 + 13', label: 'NCERT & Maths' },
            { value: PYQ_COUNT_LABEL, label: 'Solved PYQs' },
            { value: '₹0 Auto', label: 'No Renewal Trap' },
          ].map((stat) => (
            <div key={stat.label} className="min-w-0 bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5">
              <div className="text-[22px] font-extrabold tracking-tight text-[#102A43]">{stat.value}</div>
              <div className="mt-0.5 text-[13px] text-[#5B6570] break-words">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>
      </>)}

      {/* Free plan */}
      {section === 'free' && (
      <div className="grid grid-cols-1 gap-5 items-stretch max-w-2xl">
        <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#5B6570]">Starter Plan</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[10.5px] font-extrabold tracking-wide text-[#1E7A46]">FREE</span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#102A43] mt-2">Free Aspirant Access</h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="text-[32px] font-extrabold tracking-tight text-[#102A43]">₹0</span>
              <span className="text-[13px] text-[#5B6570]">/ Forever Free</span>
            </div>
            <p className="text-[13.5px] text-[#5B6570] leading-6 mt-2">
              Ideal for trying our bilingual CBT engine, daily rapid quizzes, and full NCERT Class 9–10 science text notes.
            </p>
            <ul className="mt-5 space-y-2.5 text-[13.5px] leading-5 text-[#1C2733]">
              {[
                'Shift 1 Full Paper of every exam (No Login Needed)',
                'Shifts 2 & 3 unlocked free after Google/Email Login',
                'Complete NCERT Science Bilingual Notes (Free Text)',
                'Daily Rapid Quizzes, Syllabus & Score Calculators',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-[18px] h-[18px] text-[#C24E0A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={onStartFreeTest}
            className="rp-press mt-6 w-full min-h-[50px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer touch-manipulation transition-colors"
          >
            Start Free Mock Test
          </button>
        </div>

      </div>
      )}

      {/* Earn Free Pro: referral card + contribution points */}
      {section === 'earn' && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#5B6570] inline-flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
                Community Reward
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[10.5px] font-extrabold tracking-wide text-[#1E7A46]">FREE</span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#102A43] mt-2">Earn Free Pass Pro</h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="text-[32px] font-extrabold tracking-tight text-[#102A43]">₹0</span>
              <span className="text-[13px] text-[#5B6570]">/ 90 Days (4 Invites)</span>
            </div>
            <p className="text-[13.5px] text-[#5B6570] leading-6 mt-2">
              Invite {referral.requiredCount} aspirants using your referral link (limited to first {referral.maxSeats} claimers) to unlock full test series &amp; science labs free for 3 months.
            </p>
            <ul className="mt-5 space-y-2.5 text-[13.5px] leading-5 text-[#1C2733]">
              {[
                `Unlocks All ${TEST_COUNT_LABEL} Mock Shifts & Trades`,
                'Unlocks All NCERT Interactive Pro Labs',
                'Unlocks Solved Shift & Chapter PDF Exports',
                'Instant auto-activation on 4th verified signup',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-[18px] h-[18px] text-[#C24E0A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onOpenPassPro?.('referral')}
            className="mt-6 w-full min-h-[52px] px-6 py-3 rounded-[10px] bg-white hover:bg-[#EFF5FB] border border-[#D7E2EE] text-[#102A43] font-bold text-sm cursor-pointer touch-manipulation transition-colors"
          >
            Open Referral Tracker
          </button>
        </div>
        <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#5B6570] inline-flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
                Contribution Points
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[10.5px] font-extrabold tracking-wide text-[#1E7A46]">FREE</span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#102A43] mt-2">Earn Points, Get PRO</h2>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="text-[32px] font-extrabold tracking-tight text-[#102A43]">100 points</span>
              <span className="text-[13px] text-[#5B6570]">= 7 days of PRO</span>
            </div>
            <p className="text-[13.5px] text-[#5B6570] leading-6 mt-2">
              Report and fix question errors to earn contribution points. Points PRO unlocks all mocks
              and PYQs for 7 days, redeemable once a month; ads are shown on points PRO — only paid
              Pass Pro is ad-free.
            </p>
            <ul className="mt-5 space-y-2.5 text-[13.5px] leading-5 text-[#1C2733]">
              {[
                '100 points redeem 7 days of PRO, once a month',
                'All mocks and PYQs unlocked during points PRO',
                'Daily study streaks also earn points',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-[18px] h-[18px] text-[#C24E0A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      )}

      {section === 'compare' && (<>
      {/* Pass Pro value: Free plan vs Pass Pro */}
      <PassProValueSection
        placement="pricing"
        onGetPassPro={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
        onStartFreeMock={onStartFreeTest}
      />

      {/* Trust & Billing Compliance Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 min-w-0">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center"><Lock className="w-[18px] h-[18px] text-[#102A43]" aria-hidden="true" /></span>
          <div className="mt-3 font-bold text-[13px] text-[#102A43] break-all">
            {hasRazorpayKey
              ? 'Secure Online Checkout'
              : hasDirectUpi
              ? `Direct UPI & PayZapp QR (${payments.upiId})`
              : 'Secure Online Checkout'}
          </div>
          <div className="mt-1 text-xs text-[#5B6570] leading-5 break-words">
            {hasRazorpayKey && hasDirectUpi
              ? `Pay via Razorpay (Cards/NetBanking) or directly via UPI/QR (${payments.upiId}) with 12-digit UTR verification.`
              : hasRazorpayKey
              ? 'UPI, Debit/Credit Cards & NetBanking processed via PCI-DSS compliant Razorpay gateway.'
              : hasDirectUpi
              ? `Pay ₹${payments.passProPrice} directly using PayZapp QR, GPay, PhonePe or Paytm (${payments.upiId}), then submit your 12-digit UTR for manual verification and activation.`
              : 'UPI, Debit/Credit Cards & NetBanking processed securely.'}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 min-w-0">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center"><Zap className="w-[18px] h-[18px] text-[#102A43]" aria-hidden="true" /></span>
          <div className="mt-3 font-bold text-[13px] text-[#102A43]">Digital Delivery</div>
          <div className="mt-1 text-xs text-[#5B6570] leading-5 break-words">
            {hasRazorpayKey
              ? '100% online service; zero shipping charges. '
              : '100% online service; zero shipping charges. Direct UPI payments activate after manual UTR verification. '}
            Read{' '}
            <a href="/shipping-policy" onClick={(e) => handleLink(e, 'shipping-policy')} className="text-[#C24E0A] font-semibold underline">
              Digital Delivery Policy
            </a>.
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 min-w-0">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center"><ShieldCheck className="w-[18px] h-[18px] text-[#102A43]" aria-hidden="true" /></span>
          <div className="mt-3 font-bold text-[13px] text-[#102A43]">Clear Refund Protection</div>
          <div className="mt-1 text-xs text-[#5B6570] leading-5 break-words">
            Duplicate or failed debits refunded within 5–7 business days.{' '}
            <a href="/refund-policy" onClick={(e) => handleLink(e, 'refund-policy')} className="text-[#C24E0A] font-semibold underline">
              Refund Policy
            </a>.
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-[#E3EAF2] shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 min-w-0">
          <span className="w-9 h-9 rounded-[10px] bg-[#EFF5FB] flex items-center justify-center"><CheckCircle2 className="w-[18px] h-[18px] text-[#102A43]" aria-hidden="true" /></span>
          <div className="mt-3 font-bold text-[13px] text-[#102A43]">No Auto-Renewal</div>
          <div className="mt-1 text-xs text-[#5B6570] leading-5 break-words">
            One-time payment only. Your plan simply expires at the end of its validity — nothing is charged again.
          </div>
        </div>
      </div>

      {/* Feature comparison as grouped checker tiles */}
      {nestedFeature ? (
        <div className="space-y-4">
          <ServiceBackBar backLabel="All Features" title="Feature Detail" onBack={() => setNestedFeature(null)} />
          <div className="bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 sm:p-6">
            <h3 className="text-[16px] font-extrabold text-[#102A43]">{nestedFeature.name}</h3>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F7F9FB] border border-[#DFE3E8] p-4">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#5B6570]">Free Account (₹0)</p>
                <p className="mt-1.5 text-[14px] font-semibold text-[#102A43]">{nestedFeature.free}</p>
              </div>
              <div className="rounded-2xl bg-[#FFF7F0] border border-[#F0C9A8] p-4">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A]">Pass Pro (₹{payments.passProPrice}/Year)</p>
                <p className="mt-1.5 text-[14px] font-semibold text-[#102A43]">{nestedFeature.pro}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ServiceHub
          title="Free vs Pass Pro Feature Breakdown"
          subtitle="Currency: INR (₹) · Free account (₹0) compared with Pass Pro, feature by feature."
          ariaLabel="Free versus Pass Pro features"
          groups={[{ label: 'Features', tiles: FEATURE_MATRIX.map((row) => ({
            icon: CheckCircle2,
            tint: 'bg-[#FFF3EA] text-[#C24E0A]',
            title: row.name,
            desc: `Free: ${row.free} · Pass Pro: ${row.pro}`,
            onClick: () => setNestedFeature(row),
          })) }]}
        />
      )}

      </>)}

      {/* FAQs */}
      {section === 'faqs' && (
      <section>
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#102A43] mb-4">Billing &amp; Subscription FAQs</h2>
        {openFaq >= 0 && PRICING_FAQS[openFaq] ? (
          <div className="space-y-4">
            <ServiceBackBar backLabel="All Questions" onBack={() => setOpenFaq(-1)} />
            <div className="bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_4px_18px_rgba(16,42,67,0.06)] p-5 sm:p-6">
              <h3 className="text-[15px] font-bold text-[#102A43]">{PRICING_FAQS[openFaq].q}</h3>
              <p className="mt-2 text-[13.5px] text-[#3D4A57] leading-6">{PRICING_FAQS[openFaq].a}</p>
            </div>
          </div>
        ) : (
          <ServiceHub
            title="Choose a Question"
            subtitle={`${PRICING_FAQS.length} billing, delivery, refund and free PRO answers.`}
            ariaLabel="Pricing questions"
            groups={[{ label: 'Questions', tiles: PRICING_FAQS.map((item, idx) => ({
              icon: CircleHelp,
              tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
              title: item.q,
              desc: 'Tap to read the answer',
              onClick: () => setOpenFaq(idx),
            })) }]}
          />
        )}
      </section>
      )}
    </div>
    </div>
  );
}
