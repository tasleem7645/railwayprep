import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, Calculator, CheckCircle2, ChevronDown, CircleHelp, Coins,
  Crown, Gift, Lock, ShieldCheck, Sparkles, Tag, Ticket, Wallet, Zap,
} from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';
import { computeWalletCheckoutQuote, getEffectiveWalletBalance, WALLET_WELCOME_GIFT_INR } from '../utils/studyWallet';
import { isAdFreeUser } from '../utils/passType';
import PassProValueSection from './PriceComparisonSection';
import PassDaysRemaining from './PassDaysRemaining';
import PassTypeBadge from './PassTypeBadge';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

const FEATURE_MATRIX = [
  { name: 'Shift 1 Full Papers & NCERT Science Text Notes', free: 'Included Free', pro: 'Included Forever', maha: 'Included Forever', freeCheck: true },
  { name: 'Shifts 2 & 3 Practice Papers (Cloud Account)', free: 'Free After Login', pro: 'Unlocked Instantly', maha: 'Unlocked Instantly', freeCheck: true },
  { name: `${TEST_COUNT_LABEL} Full Shifts, Sectionals & 15 ITI Trades`, free: 'Shift 1–3 Only', pro: `All ${TEST_COUNT_LABEL} Unlocked`, maha: `All ${TEST_COUNT_LABEL} Unlocked` },
  { name: `${PYQ_COUNT_LABEL} Topic-Wise PYQ Bank & Mini CBTs`, free: 'Demo Access', pro: 'Unlimited Custom Drills', maha: 'Unlimited Custom Drills' },
  { name: '26 NCERT Class 9–10 Animated Pro Science Labs', free: 'Text Only', pro: 'All Interactive Labs', maha: 'All Interactive Labs' },
  { name: 'A4 Bilingual Solved PDF Exports (Offline Study)', free: 'Shift 1 Only', pro: 'Unlimited Downloads', maha: 'Unlimited + Crash PDFs' },
  { name: 'Mistake Notebook SRS & Speed Radar Analytics', free: 'Basic Track', pro: 'Full SRS + Analytics', maha: 'Full SRS + AI Plan' },
  { name: 'Unlimited AI Trick Tutor & Doubt Solver', free: 'Daily Quota', pro: 'Standard Access', maha: 'Unlimited AI Tutor' },
  { name: 'Ad-Free Interface (Paid Plan Only)', free: 'Ad-Supported', pro: '100% Ad-Free', maha: '100% Ad-Free VIP' },
];

const PRICING_TABS = [
  { key: 'all', label: 'Overview & All' },
  { key: 'plans', label: 'Plans (₹0–₹149)' },
  { key: 'earn', label: 'Earn Free Pro' },
  { key: 'compare', label: 'Feature Matrix (9)' },
  { key: 'faqs', label: 'Billing, UPI & FAQs' },
];

/**
 * Flagship Paper Light + Cool Midnight Dark Mode Pricing & Membership Hub (/pricing).
 * Combines Hero Live Savings Calculator, Direct 3-Tier Cards, Earn Free PRO Paths,
 * Full Side-by-Side Feature Matrix, Trust Compliance & Expandable FAQs with zero hub walls.
 */
export default function PricingPageView({
  hasPassPro = false,
  profile = null,
  user = null,
  sitePricing = null,
  onOpenPassPro,
  onStartFreeTest,
  onNavigateRoute,
}) {
  const { payments, referral } = MONETIZATION_CONFIG;
  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasDirectUpi = Boolean(payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId));
  const isPaidAdFree = isAdFreeUser(profile, hasPassPro);

  const annualPrice = sitePricing?.active && Number(sitePricing.passProPrice) >= 19
    ? Number(sitePricing.passProPrice)
    : Number(payments.plans?.pass_pro_annual?.price || payments.passProPrice);
  const annualValidity = payments.plans?.pass_pro_annual?.validityDays || payments.passProValidityDays || 547;
  const mahaPrice = sitePricing?.active && Number(sitePricing.mahaPackPrice) >= 49
    ? Number(sitePricing.mahaPackPrice)
    : Number(payments.plans?.maha_pack_vip?.price || 149);
  const mahaValidity = payments.plans?.maha_pack_vip?.validityDays || 547;
  const regularAnnualPrice = Number(payments.plans?.pass_pro_annual?.regularPrice || payments.passProRegularPrice || 350);

  const [activeSection, setActiveSection] = useState('all');
  const [openFaq, setOpenFaq] = useState(0);
  const [calcPlanKey, setCalcPlanKey] = useState('pass_pro_annual');
  const [applyRail10, setApplyRail10] = useState(false);
  const [applyWallet, setApplyWallet] = useState(true);

  useEffect(() => {
    trackEvent('pricing_view', { has_pass_pro: hasPassPro });
  }, [hasPassPro]);

  const actualWallet = user ? getEffectiveWalletBalance(profile, user) : WALLET_WELCOME_GIFT_INR;
  const calcQuote = useMemo(() => {
    const base = calcPlanKey === 'maha_pack_vip' ? mahaPrice : annualPrice;
    return computeWalletCheckoutQuote({
      planKey: calcPlanKey,
      basePrice: base,
      walletBalance: actualWallet,
      couponDiscountInr: applyRail10 ? 10 : 0,
      useWallet: applyWallet,
    });
  }, [calcPlanKey, annualPrice, mahaPrice, actualWallet, applyRail10, applyWallet]);

  const faqs = useMemo(() => [
    {
      q: 'What is the total cost and validity of RailwayPrep Pass Pro?',
      a: `New Year Limited Offer: Pass Pro costs ₹${annualPrice} (regular ₹${regularAnnualPrice}) for ${annualValidity} days (1 Year + 6 Months FREE = 18 Months full access). Zero hidden charges or auto-recurring mandates.`,
    },
    {
      q: 'How is Pass Pro delivered after payment?',
      a: hasRazorpayKey
        ? 'All RailwayPrep products are 100% digital. After successful online checkout and payment verification, access unlocks directly on your logged-in portal account. If you pay by direct UPI instead, submit your 12-digit UTR in the Pass Pro dialog — activation happens after manual UTR verification, not instantly.'
        : `All RailwayPrep products are 100% digital. Pay by direct UPI (${payments.upiId}) and submit your 12-digit UTR in the Pass Pro dialog; access unlocks on your logged-in account after manual UTR verification. Direct UPI activation is not instant.`,
    },
    {
      q: 'Can I unlock Pass Pro without paying?',
      a: `Yes! Shift 1 of every exam and complete NCERT Science chapter text notes are permanently free. Inviting ${referral.requiredCount} verified friends unlocks a 90-day referral pass (first ${referral.maxSeats} aspirants), and 100 contribution points redeem 7 days of PRO once a month. Referral and points PRO unlock all tests but keep ads; only paid Pass Pro is ad-free.`,
    },
    {
      q: 'What happens if money is deducted and Pass Pro is not activated?',
      a: 'If a duplicate or failed transaction occurs without account activation within 24 hours of reporting, email support@railwayprep.com with your UTR / Payment ID for a 100% refund processed within 5–7 business days.',
    },
  ], [annualPrice, annualValidity, hasRazorpayKey, payments.upiId, referral.requiredCount, referral.maxSeats]);

  const handleLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(routeKey);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const showBlock = (key) => activeSection === 'all' || activeSection === key;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        {/* 60/40 Charcoal Hero Masthead + Live Savings Calculator */}
        <section
          aria-label="RailwayPrep Pricing Hero"
          className="rp-keep-dark relative overflow-hidden rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-5 sm:p-8 text-white shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-8 items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#4ADE80]">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Transparent INR Pricing · Zero Auto-Renewal
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EA580C] px-2.5 py-1 text-[10.5px] font-black uppercase tracking-wider text-white">
                  <Tag className="w-3 h-3" aria-hidden="true" />
                  1 Yr + 6M FREE · ₹350 → ₹{annualPrice}
                </span>
              </div>

              <h1 className="mt-4 font-display text-[28px] sm:text-[38px] font-black tracking-tight text-white leading-[1.12]">
                1 Year + 6 Months FREE — Just ₹{annualPrice} <span className="text-slate-400 line-through text-[22px] sm:text-[26px]">₹{regularAnnualPrice}</span>
              </h1>
              <p className="mt-3 text-[14px] sm:text-[15px] leading-relaxed text-slate-300 max-w-2xl">
                Limited-Time New Year Offer: unlock all {TEST_COUNT_LABEL} bilingual CBT mocks, {PYQ_COUNT_LABEL} PYQs, 26 NCERT labs &amp; A4 PDFs for{' '}
                <strong className="text-white tabular-nums">18 Months ({annualValidity} Days)</strong> — plus{' '}
                <strong className="text-[#4ADE80]">₹40 Signup Bonus + ₹40 per Refer (up to 5 friends)</strong>.
              </p>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5 tabular-nums">
                {[
                  { value: TEST_COUNT_LABEL, label: 'CBT Mock Shifts' },
                  { value: PYQ_COUNT_LABEL, label: 'Solved PYQs' },
                  { value: '26 + 13', label: 'NCERT & Maths Labs' },
                  { value: '₹0 Auto', label: 'No Renewal Trap', green: true },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5"
                  >
                    <div className={`text-[16px] sm:text-[18px] font-black ${stat.green ? 'text-[#4ADE80]' : 'text-white'}`}>
                      {stat.value}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-300 truncate">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Live Savings Calculator (Option 3 Studio Card) */}
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 text-[#111827] dark:text-[#F8FAFC] shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#EA580C] flex items-center gap-1">
                    <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                    Live Savings &amp; Wallet Estimator
                  </p>
                  <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                    Preview exact one-time payable before checkout
                  </p>
                </div>
                {calcQuote.totalDiscount > 0 && (
                  <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10.5px] font-black text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                    Save ₹{calcQuote.totalDiscount}
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Estimator plan selection">
                {[
                  { key: 'pass_pro_annual', title: 'Pass Pro (18M)', price: annualPrice, regular: regularAnnualPrice, tag: '1Yr+6M Free' },
                  { key: 'maha_pack_vip', title: 'Maha Pack VIP', price: mahaPrice, regular: 999, tag: 'Unlimited AI' },
                ].map((opt) => {
                  const active = calcPlanKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setCalcPlanKey(opt.key)}
                      className={`rounded-xl border p-2.5 text-left cursor-pointer transition-all tabular-nums ${
                        active
                          ? 'border-2 border-[#EA580C] bg-orange-50/70 dark:bg-orange-950/25'
                          : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-[#475569] dark:text-[#94A3B8] truncate">{opt.title}</span>
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${active ? 'bg-[#EA580C] text-white' : 'bg-[#DFE3E8] dark:bg-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'}`}>
                          {opt.tag}
                        </span>
                      </div>
                      <div className="mt-1 text-[18px] font-black text-[#111827] dark:text-[#F8FAFC] flex items-baseline gap-1">
                        <span>₹{opt.price}</span>
                        {opt.regular > opt.price && (
                          <span className="text-[11px] font-semibold text-[#94A3B8] line-through">₹{opt.regular}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 space-y-2 text-[12px]">
                <label className="flex items-center justify-between gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 font-bold text-[#111827] dark:text-[#E2E8F0]">
                    <input
                      type="checkbox"
                      checked={applyRail10}
                      onChange={(e) => setApplyRail10(e.target.checked)}
                      className="accent-[#EA580C] rounded"
                    />
                    <Ticket className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    Coupon: RAIL10
                  </span>
                  <span className="font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">-₹10</span>
                </label>

                <label className="flex items-center justify-between gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 font-bold text-[#111827] dark:text-[#E2E8F0]">
                    <input
                      type="checkbox"
                      checked={applyWallet}
                      onChange={(e) => setApplyWallet(e.target.checked)}
                      className="accent-[#EA580C] rounded"
                    />
                    <Wallet className="w-3.5 h-3.5 text-[#0EA5E9]" aria-hidden="true" />
                    <span>{user ? `Study Wallet (₹${actualWallet})` : `Welcome Wallet (₹${actualWallet})`}</span>
                  </span>
                  <span className="font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                    -₹{calcQuote.walletApplied}
                  </span>
                </label>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#86EFAC] dark:border-[#1E4631] bg-[#ECFDF5] dark:bg-[#0F2419] px-3.5 py-2.5 tabular-nums">
                <div>
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-[#15803D] dark:text-[#4ADE80]">
                    Estimated Net Payable
                  </span>
                  <div className="text-[24px] font-black leading-none text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                    ₹{calcQuote.finalPayable}
                    <span className="ml-1.5 text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                      for 18 Months · final savings apply at checkout
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', calcPlanKey)}
                className="mt-3 w-full min-h-[46px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>
                  {isPaidAdFree
                    ? 'Pass Pro Active — Manage Plan'
                    : `Proceed to Checkout — ₹${calcQuote.finalPayable}`}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Active Pass Days Remaining Banner (if unlocked) */}
        {hasPassPro && (
          <section
            aria-label="Your Pass Pro days remaining"
            className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[17px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Your Active Pass</h2>
              <PassTypeBadge profile={profile} />
              {!isPaidAdFree && (
                <span className="rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  Ads shown on non-paid PRO · Upgrade to ₹{annualPrice}/yr for 100% Ad-Free
                </span>
              )}
            </div>
            <div className="mt-3 max-w-xl">
              <PassDaysRemaining profile={profile} fetchOwn={!profile} onRenew={() => onOpenPassPro?.('paid', 'pass_pro_annual')} />
            </div>
          </section>
        )}

        {/* Option 5 Direct Section Switcher (Zero Click-Walls) */}
        <nav aria-label="Pricing sections" className="flex flex-wrap gap-2">
          {PRICING_TABS.map((tab) => {
            const active = activeSection === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveSection(tab.key)}
                aria-pressed={active}
                className={`min-h-[40px] rounded-full px-4 py-2 text-[13px] font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#181B22] text-white dark:bg-[#EA580C] dark:text-white shadow-xs'
                    : 'bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Section 1: Direct 3-Column Tier Grid (Option 1) */}
        {showBlock('plans') && (
          <section aria-label="Membership plans" className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {/* Tier 1: Free Forever */}
            <article className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Starter Access
                  </span>
                  <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#15803D] dark:text-[#4ADE80]">
                    Free
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">Free Plan</h2>
                <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-[36px] font-black tracking-tight text-[#111827] dark:text-[#F8FAFC]">₹0</span>
                  <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">/ Forever</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  Start practising immediately for RRB NTPC, ALP, Technician &amp; Group D without any card.
                </p>
                <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#334155] dark:text-[#CBD5E1]">
                  {[
                    'Shift 1 Full Paper of every exam (No Login)',
                    'Shifts 2 & 3 unlocked free after account login',
                    'Complete NCERT Science bilingual text notes',
                    'Daily rapid quiz, answer key rank & calculators',
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={onStartFreeTest}
                className="mt-6 w-full min-h-[46px] rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] text-[#111827] dark:text-[#F8FAFC] text-sm font-extrabold cursor-pointer transition-colors"
              >
                Start Free Mock
              </button>
            </article>

            {/* Tier 2: Pass Pro Annual (Highlighted Recommended) */}
            <article className="relative rounded-2xl bg-white dark:bg-[#141822] border-2 border-[#EA580C] p-6 flex flex-col justify-between shadow-md">
              <span className="absolute -top-3 left-6 rounded-full bg-[#EA580C] px-3 py-0.5 text-[10.5px] font-black uppercase tracking-wider text-white">
                Most Popular · 100% Ad-Free
              </span>
              <div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <PassTypeBadge passType="pass_pro_annual" short />
                  <span className="text-[11px] font-black uppercase text-[#16A34A] dark:text-[#4ADE80]">
                    Best Value
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  Pass Pro (1 Yr + 6M Free)
                </h2>
                <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                  <span className="text-[36px] font-black tracking-tight text-[#111827] dark:text-[#F8FAFC]">
                    ₹{annualPrice}
                  </span>
                  <span className="text-lg font-bold text-[#94A3B8] line-through">
                    ₹{regularAnnualPrice}
                  </span>
                  <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    / 18 Months ({annualValidity}d)
                  </span>
                </div>
                <p className="mt-1 text-[12px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
                  Limited New Year Offer · ₹40 Signup + ₹40/Refer · Zero auto-debit
                </p>
                <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#111827] dark:text-[#E2E8F0]">
                  {[
                    `All ${TEST_COUNT_LABEL} Bilingual CBT Mocks & 15 ITI Trades`,
                    `${PYQ_COUNT_LABEL} Topic-Wise PYQs + Unlimited Mini CBTs`,
                    'All 26 NCERT Class 9–10 Animated Pro Science Labs',
                    'Unlimited A4 Bilingual Solved PDF Exports',
                    '100% Ad-Free experience (coupon RAIL10 accepted)',
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
                className="mt-6 w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>{isPaidAdFree ? 'Manage Pass Pro' : `Get 18-Month Pass Pro — ₹${annualPrice}`}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>

            {/* Tier 3: Maha Pack VIP */}
            <article className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 flex flex-col justify-between shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <PassTypeBadge passType="maha_pack_vip" short />
                  <span className="rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-800 dark:text-amber-300">
                    All-In-One VIP
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  Maha Pack VIP
                </h2>
                <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-[36px] font-black tracking-tight text-[#111827] dark:text-[#F8FAFC]">
                    ₹{mahaPrice}
                  </span>
                  <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                    / 18 Months · {mahaValidity} Days
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                  For aspirants targeting ALP, JE, Technician &amp; Station Master with unlimited AI guidance.
                </p>
                <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#334155] dark:text-[#CBD5E1]">
                  {[
                    'Includes everything unlocked in Pass Pro (18M)',
                    'Unlimited AI Trick Tutor & Question Doubt Solver',
                    'CBAT Psycho Test Suite & Priority Shift Crash PDFs',
                    `Use Study Wallet balance (up to ₹240 earned) + RAIL10`,
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'maha_pack_vip')}
                className="mt-6 w-full min-h-[46px] rounded-xl bg-[#181B22] hover:bg-[#242936] dark:bg-[#1C2230] dark:hover:bg-[#262E40] dark:border dark:border-[#334155] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                <span>Unlock Maha Pack — ₹{mahaPrice}</span>
              </button>
            </article>
          </section>
        )}

        {/* Section 2: Dual Bento Earn Free PRO (Referral + Points) */}
        {showBlock('earn') && (
          <section aria-label="Earn Free Pass Pro" className="space-y-3">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              <h2 className="font-display text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
                Earn Pass Pro Free (Zero Cash Required)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-6 flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10.5px] font-black uppercase text-[#15803D] dark:text-[#4ADE80]">
                      Referral Reward
                    </span>
                    <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                      First {referral.maxSeats} Aspirants
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    ₹40 Signup Bonus + ₹40 Per Refer (Up to 5 Friends)
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    Claim ₹40 in your Study Wallet on signup and earn +₹40 per verified friend (up to 5 friends = ₹240 total wallet!). Invite {referral.requiredCount} friends to also unlock a 90-day PRO bonus (paid Pass Pro removes ads).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenPassPro?.('referral')}
                  className="mt-5 w-full sm:w-auto self-start min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Open Referral Tracker</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-6 flex flex-col justify-between shadow-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 px-2.5 py-0.5 text-[10.5px] font-black uppercase text-[#EA580C]">
                      Community Points
                    </span>
                    <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">
                      Once Every Month
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    100 Contribution Points = 7 Days PRO
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                    Submit verified shift memory questions, report typos, or complete daily study streaks to earn points. Redeem 100 points anytime for 7 days of full mock &amp; PYQ access (ads shown on points PRO).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateRoute?.('shift-questions')}
                  className="mt-5 w-full sm:w-auto self-start min-h-[42px] rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] px-5 py-2.5 text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Coins className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span>Contribute Questions &amp; Earn</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Section 3: Direct Side-by-Side Feature Matrix + Value Card (Zero Click-Walls) */}
        {showBlock('compare') && (
          <section aria-label="Side-by-side feature comparison" className="space-y-5">
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-[#DFE3E8] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
                    Side-by-Side Feature Comparison
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                    Transparent INR plan breakdown across Free, Pass Pro (₹{annualPrice}), and Maha Pack VIP (₹{mahaPrice}).
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-[#FAF9F6] dark:bg-[#0B0E14] border-b border-[#DFE3E8] dark:border-[#252B3B] text-[11.5px] font-black uppercase tracking-wide text-[#475569] dark:text-[#94A3B8]">
                      <th className="py-3 px-4 sm:px-5">Platform Feature</th>
                      <th className="py-3 px-4 text-center">Free (₹0)</th>
                      <th className="py-3 px-4 text-center text-[#EA580C]">Pass Pro (₹{annualPrice})</th>
                      <th className="py-3 px-4 text-center">Maha Pack (₹{mahaPrice})</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                    {FEATURE_MATRIX.map((row) => (
                      <tr key={row.name} className="hover:bg-[#FAF9F6]/70 dark:hover:bg-[#1C2230]/50 transition-colors">
                        <td className="py-3.5 px-4 sm:px-5 font-bold text-[#111827] dark:text-[#F8FAFC]">{row.name}</td>
                        <td className="py-3.5 px-4 text-center text-[#64748B] dark:text-[#94A3B8]">
                          {row.freeCheck ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                              {row.free}
                            </span>
                          ) : row.free}
                        </td>
                        <td className="py-3.5 px-4 text-center font-semibold text-[#111827] dark:text-[#E2E8F0]">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
                            <span>{row.pro}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-semibold text-[#111827] dark:text-[#E2E8F0]">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
                            <span>{row.maha}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <PassProValueSection
              placement="pricing"
              annualPriceOverride={annualPrice}
              onGetPassPro={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
              onStartFreeMock={onStartFreeTest}
            />
          </section>
        )}

        {/* Section 4: 4 Compliance Trust Cards + Expandable FAQs Accordion */}
        {showBlock('faqs') && (
          <section aria-label="Trust & Billing FAQs" className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                </span>
                <div className="mt-3 font-extrabold text-[13.5px] text-[#111827] dark:text-[#F8FAFC] break-all">
                  {hasDirectUpi ? `Direct UPI (${payments.upiId})` : 'Secure Online Checkout'}
                </div>
                <p className="mt-1 text-xs leading-5 text-[#475569] dark:text-[#94A3B8]">
                  {hasRazorpayKey && hasDirectUpi
                    ? `Pay via Razorpay (Cards/UPI) or directly via PayZapp QR (${payments.upiId}) with 12-digit UTR.`
                    : hasDirectUpi
                    ? `Pay ₹${annualPrice} via GPay, PhonePe, Paytm or PayZapp (${payments.upiId}) and submit 12-digit UTR for manual verification.`
                    : 'Secure online payment verification with zero hidden surcharges.'}
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-center">
                  <Zap className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                </span>
                <div className="mt-3 font-extrabold text-[13.5px] text-[#111827] dark:text-[#F8FAFC]">100% Digital Delivery</div>
                <p className="mt-1 text-xs leading-5 text-[#475569] dark:text-[#94A3B8]">
                  Zero shipping fees. Direct UPI orders unlock after UTR verification.{' '}
                  <a href="/shipping-policy" onClick={(e) => handleLink(e, 'shipping-policy')} className="text-[#EA580C] font-bold underline">
                    Delivery Policy
                  </a>
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                </span>
                <div className="mt-3 font-extrabold text-[13.5px] text-[#111827] dark:text-[#F8FAFC]">5–7 Day Refund Protection</div>
                <p className="mt-1 text-xs leading-5 text-[#475569] dark:text-[#94A3B8]">
                  Duplicate or failed debits refunded within 5–7 business days.{' '}
                  <a href="/refund-policy" onClick={(e) => handleLink(e, 'refund-policy')} className="text-[#EA580C] font-bold underline">
                    Refund Policy
                  </a>
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-xs min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                </span>
                <div className="mt-3 font-extrabold text-[13.5px] text-[#111827] dark:text-[#F8FAFC]">No Auto-Renewal</div>
                <p className="mt-1 text-xs leading-5 text-[#475569] dark:text-[#94A3B8]">
                  One-time payment only. Your plan expires cleanly after {annualValidity} days — nothing debits automatically.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-6 shadow-xs">
              <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <CircleHelp className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                Billing &amp; Membership FAQs
              </h2>
              <div className="mt-4 space-y-2.5">
                {faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <span className="text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] dark:text-[#94A3B8] shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#EA580C]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#CBD5E1] border-t border-[#DFE3E8]/70 dark:border-[#252B3B] pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        <DailyCrossPromoStrip onNavigateTab={onNavigateRoute} onStartMock={onStartFreeTest} />
      </div>
    </div>
  );
}
