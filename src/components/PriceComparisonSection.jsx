import React from 'react';
import { ArrowRight, CheckCircle2, PlayCircle, ShieldCheck } from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';

/**
 * Shared own-value Free vs Pass Pro comparison card used by PricingPageView and
 * promotional sections. Presents transparent INR pricing with Paper Light +
 * Cool Midnight Dark Mode styling and zero hidden auto-renewal claims.
 */
export default function PassProValueSection({
  placement = 'home',
  annualPriceOverride = null,
  onGetPassPro,
  onStartFreeMock,
  onViewPricing,
  className = '',
}) {
  const { payments } = MONETIZATION_CONFIG;
  const passProPrice = Number(annualPriceOverride) >= 19 ? Number(annualPriceOverride) : payments.passProPrice;
  const regularPrice = payments.passProRegularPrice || 350;
  const validityDays = payments.passProValidityDays || 547;
  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasManualUpi = Boolean(
    payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId),
  );

  const handle = (action, callback) => () => {
    trackEvent('pass_pro_value_click', { placement, action });
    callback?.();
  };

  const freePoints = [
    'Free Shift 1 mock test without login or card',
    'Daily rapid quiz and current-affairs practice',
    'Answer-key checking with score and shift rank estimate',
    'Study tools, calculators and NCERT revision notes',
  ];

  const passProPoints = [
    `All ${TEST_COUNT_LABEL} mock tests unlocked for ${validityDays} days`,
    `${PYQ_COUNT_LABEL} previous-year questions with solutions`,
    'Complete smart notes, formula vault & reading progress',
    'Answer-key analysis: marks distribution, top 10 & PDF export',
    'All 26 NCERT science labs in a 100% ad-free interface',
  ];

  return (
    <section
      id="pass-pro-value"
      aria-labelledby="pass-pro-value-heading"
      className={`overflow-hidden rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] text-[#111827] dark:text-[#F8FAFC] shadow-xs ${className}`}
    >
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">
              RailwayPrep Pass Pro Value Summary
            </p>
            <h2
              id="pass-pro-value-heading"
              className="mt-1.5 font-display text-[20px] sm:text-[24px] font-extrabold leading-snug tracking-tight text-[#111827] dark:text-[#F8FAFC]"
            >
              Everything you need for railway exam preparation — 1 Year + 6 Months FREE for ₹{passProPrice} <span className="text-[#94A3B8] line-through text-[16px]">₹{regularPrice}</span>
            </h2>
            <p className="mt-2 text-[13.5px] leading-6 text-[#475569] dark:text-[#94A3B8]">
              Start free, and upgrade only when you are ready. Pass Pro is a single
              one-time payment for {validityDays} days (18 Months) of full access — it does not
              renew automatically, and nothing is debited when it expires.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-1 text-xs font-bold text-[#111827] dark:text-[#E2E8F0]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
              No auto-debit
            </span>
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-1 text-xs font-bold text-[#111827] dark:text-[#E2E8F0]">
              <PlayCircle className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
              Free mock, no login needed
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Free plan */}
          <div className="rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Free Plan</h3>
              <span className="rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#86EFAC] dark:border-emerald-700/60 px-2.5 py-0.5 text-[10px] font-black uppercase text-[#15803D] dark:text-[#4ADE80]">
                Ad-Supported
              </span>
            </div>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span className="text-[32px] font-black leading-none text-[#111827] dark:text-[#F8FAFC]">₹0</span>
              <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">/ always free</span>
            </p>
            <p className="mt-2 text-[13px] leading-5 text-[#475569] dark:text-[#94A3B8]">
              For getting started and practising Shift 1 &amp; daily quizzes every day.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5 text-[#334155] dark:text-[#CBD5E1]">
              {freePoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pass Pro */}
          <div className="relative rounded-2xl border-2 border-[#EA580C] bg-orange-50/40 dark:bg-orange-950/15 p-4 sm:p-5">
            <span className="absolute -top-2.5 left-4 rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              1 Yr + 6M Free · 100% Ad-Free
            </span>
            <h3 className="mt-1 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Pass Pro (18 Months)</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span className="text-[32px] font-black leading-none text-[#111827] dark:text-[#F8FAFC]">
                ₹{passProPrice}
              </span>
              <span className="text-base font-bold text-[#94A3B8] line-through">
                ₹{regularPrice}
              </span>
              <span className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                / 18 Months · one-time payment
              </span>
            </p>
            <p className="mt-2 text-[13px] leading-5 text-[#475569] dark:text-[#94A3B8]">
              Full access for {validityDays} days, with zero auto-renewal.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5 text-[#111827] dark:text-[#E2E8F0]">
              {passProPoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={handle('get_pass_pro', onGetPassPro)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white cursor-pointer transition-colors"
          >
            Get Pass Pro — ₹{passProPrice} (1 Yr + 6M Free)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handle('start_free_mock', onStartFreeMock)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-5 py-2.5 text-sm font-bold text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer transition-colors"
          >
            <PlayCircle className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
            Start a free mock — no login
          </button>
          {onViewPricing && (
            <button
              type="button"
              onClick={handle('view_pricing', onViewPricing)}
              className="inline-flex min-h-[44px] items-center justify-center px-2 py-2.5 text-sm font-bold text-[#EA580C] hover:underline underline-offset-4 cursor-pointer"
            >
              View full pricing
            </button>
          )}
        </div>

        <p className="mt-4 text-xs leading-5 text-[#64748B] dark:text-[#94A3B8]">
          {hasManualUpi && !hasRazorpayKey
            ? 'Payment is made by UPI. After paying, submit your 12-digit UTR in the Pass Pro dialog; access is activated on your account after manual verification, so activation is not instant.'
            : hasManualUpi
              ? 'Pay online via Razorpay, or directly by UPI with your 12-digit UTR for manual verification. Direct UPI activation is completed after verification and is not instant.'
              : 'Access is activated on your account after payment verification.'}{' '}
          Pass Pro is a one-time payment for {validityDays} days — it does not renew
          automatically and no further amount is charged when it expires.
        </p>
      </div>
    </section>
  );
}
