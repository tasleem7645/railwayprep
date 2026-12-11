import React from 'react';
import { ArrowRight, CheckCircle2, PlayCircle, ShieldCheck } from 'lucide-react';
import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';

// Professional own-value pricing section shared by the homepage and pricing
// page. It presents RailwayPrep's Free plan and Pass Pro on their own merits —
// what is included, what it costs, and how payment and activation work.
export default function PassProValueSection({
  placement = 'home',
  onGetPassPro,
  onStartFreeMock,
  onViewPricing,
  className = '',
}) {
  const { payments } = MONETIZATION_CONFIG;
  const passProPrice = payments.passProPrice;
  const validityDays = payments.passProValidityDays;
  const hasRazorpayKey = !isPlaceholderValue(payments.razorpayKeyId);
  const hasManualUpi = Boolean(
    payments.enableManualUpiFallback && !isPlaceholderValue(payments.upiId),
  );

  const handle = (action, callback) => () => {
    trackEvent('pass_pro_value_click', { placement, action });
    callback?.();
  };

  const freePoints = [
    'Free mock test without login or card',
    'Daily quiz and current-affairs practice',
    'Answer-key checking with score and rank estimate',
    'Study tools, calculators and revision notes',
  ];

  const passProPoints = [
    `All ${TEST_COUNT_LABEL} mock tests, unlocked for ${validityDays} days`,
    `${PYQ_COUNT_LABEL} previous-year questions with solutions`,
    'Complete notes, important points and reading progress',
    'Answer-key analysis: marks distribution, top 10 and PDF report',
    'All study tools without limits, in an ad-free interface',
  ];

  return (
    <section
      id="pass-pro-value"
      aria-labelledby="pass-pro-value-heading"
      className={`overflow-hidden rounded-lg border border-[#DFE3E8] bg-white text-[#1C2733] shadow-[0_1px_2px_rgba(16,42,67,0.06)] ${className}`}
    >
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B34A08]">
              RailwayPrep Pass Pro
            </p>
            <h2
              id="pass-pro-value-heading"
              className="mt-1.5 text-[20px] font-semibold leading-snug tracking-tight text-[#102A43] sm:text-[24px]"
            >
              Everything you need for railway exam preparation, for ₹{passProPrice} a year
            </h2>
            <p className="mt-2 text-[13.5px] leading-6 text-[#3D4A57]">
              Start free, and upgrade only when you are ready. Pass Pro is a single
              one-time payment for {validityDays} days of full access — it does not
              renew automatically, and nothing is debited when it expires.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#DFE3E8] bg-[#F2F4F7] px-2.5 py-1 text-xs font-semibold text-[#102A43]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#1E7A46]" aria-hidden="true" />
              No auto-debit
            </span>
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-[#DFE3E8] bg-[#F2F4F7] px-2.5 py-1 text-xs font-semibold text-[#102A43]">
              <PlayCircle className="h-3.5 w-3.5 text-[#1D6FB8]" aria-hidden="true" />
              Free mock, no login needed
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* Free plan */}
          <div className="rounded-lg border border-[#DFE3E8] bg-white p-4 sm:p-5">
            <h3 className="text-[15px] font-semibold text-[#102A43]">Free Plan</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span className="text-[32px] font-semibold leading-none text-[#102A43]">₹0</span>
              <span className="text-[13px] font-semibold text-[#5B6570]">/ always free</span>
            </p>
            <p className="mt-2 text-[13px] leading-5 text-[#3D4A57]">
              For getting started and practising every day.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5">
              {freePoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E7A46]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pass Pro */}
          <div className="relative rounded-lg border-2 border-[#F06414] bg-[#FFF9F4] p-4 sm:p-5">
            <span className="absolute -top-2.5 left-4 rounded bg-[#F06414] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Recommended
            </span>
            <h3 className="mt-1 text-[15px] font-semibold text-[#102A43]">Pass Pro</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span className="text-[32px] font-semibold leading-none text-[#102A43]">
                ₹{passProPrice}
              </span>
              <span className="text-[13px] font-semibold text-[#5B6570]">
                / year · one-time payment
              </span>
            </p>
            <p className="mt-2 text-[13px] leading-5 text-[#3D4A57]">
              Full access for {validityDays} days, with no auto-renewal.
            </p>
            <ul className="mt-4 space-y-2 text-[13px] leading-5">
              {passProPoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E7A46]" aria-hidden="true" />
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
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-[#F06414] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D9570E] cursor-pointer"
          >
            Get Pass Pro — ₹{passProPrice} / year
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handle('start_free_mock', onStartFreeMock)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#B9C4CE] bg-white px-5 py-2.5 text-sm font-bold text-[#102A43] hover:bg-[#F2F4F7] cursor-pointer"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            Start a free mock — no login
          </button>
          {onViewPricing && (
            <button
              type="button"
              onClick={handle('view_pricing', onViewPricing)}
              className="inline-flex min-h-[44px] items-center justify-center px-2 py-2.5 text-sm font-semibold text-[#1D6FB8] underline decoration-[#B9C4CE] underline-offset-4 hover:text-[#102A43] cursor-pointer"
            >
              View full pricing
            </button>
          )}
        </div>

        <p className="mt-4 text-xs leading-5 text-[#5B6570]">
          {hasManualUpi && !hasRazorpayKey
            ? 'Payment is made by UPI. After paying, submit your 12-digit UTR in the Pass Pro dialog; access is activated on your account after manual verification, so activation is not instant.'
            : hasManualUpi
              ? 'Pay online, or by UPI with your 12-digit UTR for manual verification. UPI activation is completed after verification and is not instant.'
              : 'Access is activated on your account after payment verification.'}{' '}
          Pass Pro is a one-time payment for {validityDays} days — it does not renew
          automatically and no further amount is charged when it expires.
        </p>
      </div>
    </section>
  );
}
