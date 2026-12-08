import React, { useState } from 'react';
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

const FEATURE_MATRIX = [
  { name: 'Shift 1 Full Papers & NCERT Science Text Notes', free: 'Included Free', pro: 'Included Forever' },
  { name: 'Shifts 2 & 3 Practice Papers (Cloud Account)', free: 'Free After Login', pro: 'Unlocked Instantly' },
  { name: '1,075+ Full Shifts, Sectionals & 15 ITI Trades', free: 'Shift 1–3 Only', pro: 'All 1,075+ Tests Unlocked' },
  { name: '21,483+ Topic-Wise PYQ Bank & Mini CBTs', free: 'Demo Access', pro: 'Unlimited Custom Drills' },
  { name: '26 NCERT Class 9–10 Animated Pro Science Labs', free: 'Text Only', pro: 'All Interactive Labs + Visuals' },
  { name: 'A4 Bilingual Solved PDF Exports (Offline Study)', free: 'Shift 1 Only', pro: 'Unlimited Downloads' },
  { name: 'Mistake Notebook SRS & Speed Radar Analytics', free: 'Basic Track', pro: 'Full SRS + Priority Support' },
  { name: 'Ad-Free Distraction-Free Interface', free: 'Ad-Supported', pro: '100% Ad-Free (Paid VIP)' },
];

const PRICING_FAQS = [
  {
    q: 'What is the total cost and validity of RailwayPrep Pass Pro?',
    a: `Pass Pro costs a transparent one-time fee of ₹${MONETIZATION_CONFIG.payments.passProPrice} (INR) for ${MONETIZATION_CONFIG.payments.passProValidityDays} days (1 full year). There are zero hidden charges or auto-recurring mandates.`,
  },
  {
    q: 'How is Pass Pro delivered after payment?',
    a: 'All RailwayPrep products are 100% digital. Access to mock tests, interactive science labs, and printable solved PDFs unlocks directly on your logged-in portal account immediately upon payment confirmation (within seconds to max 15 minutes).',
  },
  {
    q: 'Can I unlock Pass Pro without paying?',
    a: `Yes! Shift 1 of every exam and complete NCERT Science chapter text notes are permanently free. During our launch campaign, inviting ${MONETIZATION_CONFIG.referral.requiredCount} verified friends unlocks a 90-day Pass Pro trial free (first ${MONETIZATION_CONFIG.referral.maxSeats} aspirants).`,
  },
  {
    q: 'What happens if money is deducted and Pass Pro is not activated?',
    a: 'If a duplicate or failed transaction occurs without account activation within 24 hours, email support@railwayprep.com with your Payment ID / Order ID for a 100% refund processed within 5–7 business days.',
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

  const handleLink = (e, routeKey) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && onNavigateRoute) {
      e.preventDefault();
      onNavigateRoute(routeKey);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Header */}
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Transparent INR Pricing • No Auto-Renewal</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Affordable Access Built for{' '}
          <span className="text-teal-400">Indian Railway Aspirants</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Start free without credit cards. Upgrade to Pass Pro anytime for{' '}
          <strong className="text-white tabular-nums">₹{payments.passProPrice}/Year</strong> (less than ₹1/week) to unlock all 1,075+ bilingual CBT mock tests, NCERT interactive science labs, and printable solved PDFs.
        </p>
      </header>

      {/* Visual All-Access Showcase Card */}
      <div className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xl">
        <div className="rp-keep-dark md:col-span-5 relative aspect-[16/9] md:aspect-auto bg-[#090E1A] overflow-hidden">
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
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent to-[#0F172A]/70 pointer-events-none" />
        </div>
        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-center gap-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-400">
            All-in-One CBT + NCERT Labs + AI Vault
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center tabular-nums">
            <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
              <div className="text-base font-black text-white">1,075+</div>
              <div className="text-[10px] text-slate-400 font-semibold">Official Shifts</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
              <div className="text-base font-black text-teal-300">26 + 13</div>
              <div className="text-[10px] text-slate-400 font-semibold">NCERT &amp; Maths</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
              <div className="text-base font-black text-amber-300">21,483+</div>
              <div className="text-[10px] text-slate-400 font-semibold">Solved PYQs</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800">
              <div className="text-base font-black text-emerald-300">₹0 Auto</div>
              <div className="text-[10px] text-slate-400 font-semibold">No Renewal Trap</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {/* Plan 1: Free Forever */}
        <div className="rp-card-editorial rounded-2xl bg-slate-900/80 border border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-teal-400">Starter Plan</div>
            <h2 className="font-display text-xl font-bold text-white mt-1">Free Aspirant Access</h2>
            <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-extrabold text-white">₹0</span>
              <span className="text-xs text-slate-400">/ Forever Free</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Ideal for trying our bilingual CBT engine, daily rapid quizzes, and full NCERT Class 9–10 science text notes.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
              {[
                'Shift 1 Full Paper of every exam (No Login Needed)',
                'Shifts 2 & 3 unlocked free after Google/Email Login',
                'Complete NCERT Science Bilingual Notes (Free Text)',
                'Daily Rapid Quizzes, Syllabus & Score Calculators',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={onStartFreeTest}
            className="rp-press mt-6 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs cursor-pointer touch-manipulation"
          >
            Start Free Mock Test →
          </button>
        </div>

        {/* Plan 2: Pass Pro VIP (Featured) */}
        <div className="rp-card-editorial rounded-2xl bg-slate-900 border-2 border-amber-400/75 p-6 flex flex-col justify-between shadow-2xl relative glow-gold">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider shadow whitespace-nowrap">
            Most Popular • Launch Price
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 fill-amber-400" />
              <span>Annual All-Access + Maha Pack</span>
            </div>
            <h2 className="font-display text-xl font-bold text-white mt-1">RailwayPrep Pass Pro</h2>
            <div className="mt-4 flex items-baseline gap-2 tabular-nums">
              <span className="font-display text-4xl font-extrabold text-amber-300">₹{payments.passProPrice}</span>
              <span className="text-sm text-slate-500 line-through">₹{payments.passProRegularPrice}</span>
              <span className="text-xs text-slate-300 font-semibold">/ {payments.passProValidityDays} Days</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold tabular-nums">
              <span className="px-2 py-0.5 rounded bg-emerald-500/12 border border-emerald-500/30 text-emerald-300">
                15-Day Express: ₹19
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/12 border border-amber-500/30 text-amber-300">
                Maha Pack VIP (Unlimited AI): ₹149
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-2">
              Complete bilingual CBT &amp; NCERT Science Vault with zero ads, promo coupons (`RAIL10`), and unlimited A4 PDF downloads.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-100">
              {[
                'All 1,075+ Full-Length Mocks, Pure Sectionals & 15 ITI Trades',
                '21,483+ Topic-Wise PYQs + Unlimited Custom Mini CBTs',
                'All 26 NCERT Class 9–10 Animated SVG Science Labs',
                'Unlimited A4 Bilingual Solved PDF Exports + AI Tutor (Maha Pack)',
                '100% Ad-Free VIP Reading & Test Mode',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
              className="rp-cta-amber w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
            >
              <Crown className="w-4 h-4 fill-slate-950" />
              <span>{hasPassPro ? 'Pass Pro Active ✓ Manage Plan' : `Get Pass Pro — ₹${payments.passProPrice} / Year`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <div className="grid grid-cols-2 gap-1.5 tabular-nums">
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'cbat_express_15d')}
                className="py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-teal-300 font-bold text-[11px] cursor-pointer"
              >
                ₹19 • 15-Day Express
              </button>
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'maha_pack_vip')}
                className="py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-amber-500/35 text-amber-300 font-bold text-[11px] cursor-pointer"
              >
                ₹149 • Maha Pack VIP
              </button>
            </div>
          </div>
        </div>

        {/* Plan 3: Free Referral Trial */}
        <div className="rp-card-editorial rounded-2xl bg-slate-900/80 border border-teal-500/35 p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5" />
              <span>Community Reward</span>
            </div>
            <h2 className="font-display text-xl font-bold text-white mt-1">Earn Free Pass Pro</h2>
            <div className="mt-4 flex items-baseline gap-1.5 tabular-nums">
              <span className="font-display text-3xl font-extrabold text-emerald-300">₹0</span>
              <span className="text-xs text-slate-400">/ 90 Days (4 Invites)</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Invite {referral.requiredCount} aspirants using your referral link (limited to first {referral.maxSeats} claimers) to unlock full test series & science labs free for 3 months.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
              {[
                'Unlocks All 1,075+ Mock Shifts & Trades',
                'Unlocks All NCERT Interactive Pro Labs',
                'Unlocks Solved Shift & Chapter PDF Exports',
                'Instant auto-activation on 4th verified signup',
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onOpenPassPro?.('referral')}
            className="mt-6 w-full py-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-black text-xs cursor-pointer transition-colors"
          >
            Open Referral Tracker →
          </button>
        </div>
      </div>

      {/* Trust & Billing Compliance Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
        <div className="flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-white">
              {hasRazorpayKey
                ? 'Secure Online Checkout'
                : hasDirectUpi
                ? `Direct UPI & PayZapp QR (${payments.upiId})`
                : 'Secure Online Checkout'}
            </div>
            <div className="text-[11px] text-slate-400">
              {hasRazorpayKey && hasDirectUpi
                ? `Pay via Razorpay (Cards/NetBanking) or directly via UPI/QR (${payments.upiId}) with 12-digit UTR verification.`
                : hasRazorpayKey
                ? 'UPI, Debit/Credit Cards & NetBanking processed via PCI-DSS compliant Razorpay gateway.'
                : hasDirectUpi
                ? `Pay ₹${payments.passProPrice} directly using PayZapp QR, GPay, PhonePe or Paytm (${payments.upiId}) and submit 12-digit UTR.`
                : 'UPI, Debit/Credit Cards & NetBanking processed securely.'}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-white">Instant Digital Delivery</div>
            <div className="text-[11px] text-slate-400">
              100% online service; zero shipping charges. Read{' '}
              <a href="/shipping-policy" onClick={(e) => handleLink(e, 'shipping-policy')} className="text-teal-300 underline">
                Digital Delivery Policy
              </a>.
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-white">Clear Refund Protection</div>
            <div className="text-[11px] text-slate-400">
              Duplicate or failed debits refunded within 5–7 business days.{' '}
              <a href="/refund-policy" onClick={(e) => handleLink(e, 'refund-policy')} className="text-teal-300 underline">
                Refund Policy
              </a>.
            </div>
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <section className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-bold text-white">Free vs Pass Pro Feature Breakdown</h2>
          <span className="text-[11px] font-semibold text-slate-400">Currency: INR (₹)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
                <th className="py-3 px-5 font-bold">Portal Capability</th>
                <th className="py-3 px-5 font-bold">Free Account (₹0)</th>
                <th className="py-3 px-5 font-black text-amber-300">Pass Pro (₹{payments.passProPrice}/Yr)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {FEATURE_MATRIX.map((row) => (
                <tr key={row.name} className="hover:bg-slate-900/40">
                  <td className="py-3 px-5 font-semibold text-white">{row.name}</td>
                  <td className="py-3 px-5 text-slate-400">{row.free}</td>
                  <td className="py-3 px-5 font-bold text-emerald-300">{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-black text-white">Billing & Subscription FAQs</h2>
        <div className="space-y-2.5">
          {PRICING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-3.5 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-2.5">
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
