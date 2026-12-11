import React from 'react';
import { ArrowRight, CheckCircle2, PlayCircle, ShieldCheck } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { trackEvent } from '../analytics';

// Honest, neutral price comparison shared by the homepage and pricing page.
// Competitor figures are approximate annual-plan prices supplied for this
// comparison (checked Dec 2026); we make no claims about competitor features,
// content or quality — plans differ, and the footnote says so plainly.
const COMPETITORS = [
  { name: 'Adda247', approxAnnualPrice: 399 },
  { name: 'Testbook', approxAnnualPrice: 699 },
];

export default function PriceComparisonSection({
  placement = 'home',
  onGetPassPro,
  onStartFreeMock,
  onViewPricing,
  className = '',
}) {
  const passProPrice = MONETIZATION_CONFIG.payments.passProPrice;
  const maxPrice = Math.max(passProPrice, ...COMPETITORS.map((c) => c.approxAnnualPrice));
  const barWidth = (price) => `${Math.max(4, Math.round((price / maxPrice) * 100))}%`;

  const handle = (action, callback) => () => {
    trackEvent('price_comparison_click', { placement, action });
    callback?.();
  };

  return (
    <section
      id="price-comparison"
      aria-labelledby="price-comparison-heading"
      className={`overflow-hidden rounded-lg bg-[#102A43] text-white shadow-[0_2px_12px_rgba(16,42,67,0.18)] ${className}`}
    >
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5A26B]">
              Pass Pro pricing in context
            </p>
            <h2
              id="price-comparison-heading"
              className="mt-1.5 text-[20px] font-semibold leading-snug tracking-tight sm:text-[24px]"
            >
              One year of RailwayPrep Pass Pro costs ₹{passProPrice}
            </h2>
            <p className="mt-2 text-[13.5px] leading-6 text-slate-200">
              Here is how that compares with the approximate annual-plan prices of two
              well-known preparation platforms. Plans, content and features differ between
              providers, so compare what each plan includes for your exam.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5A26B]" aria-hidden="true" />
              No auto-debit
            </span>
            <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
              <PlayCircle className="h-3.5 w-3.5 text-[#F5A26B]" aria-hidden="true" />
              Free mock, no login needed
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* RailwayPrep — highlighted */}
          <div className="relative rounded-lg border-2 border-[#F06414] bg-white p-4 text-[#1C2733] sm:p-5">
            <span className="absolute -top-2.5 left-4 rounded bg-[#F06414] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              RailwayPrep
            </span>
            <h3 className="mt-1 text-[15px] font-semibold text-[#102A43]">Pass Pro</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span className="text-[32px] font-semibold leading-none text-[#102A43]">
                ₹{passProPrice}
              </span>
              <span className="text-[13px] font-semibold text-[#5B6570]">/ year</span>
            </p>
            <div
              className="mt-3 h-2 overflow-hidden rounded bg-[#E8ECF0]"
              role="img"
              aria-label={`Price bar: ₹${passProPrice} per year, the lowest of the three prices shown`}
            >
              <div className="h-full rounded bg-[#F06414]" style={{ width: barWidth(passProPrice) }} />
            </div>
            <ul className="mt-4 space-y-2 text-[13px] leading-5">
              {[
                'One-time payment — no auto-debit, no card mandate',
                `All ${TEST_COUNT_LABEL} mock tests and ${PYQ_COUNT_LABEL} previous-year questions`,
                'Start with a free mock test, without login',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E7A46]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {COMPETITORS.map((competitor) => (
            <div
              key={competitor.name}
              className="rounded-lg border border-white/15 bg-white/5 p-4 sm:p-5"
            >
              <h3 className="mt-1 text-[15px] font-semibold text-white">{competitor.name}</h3>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
                <span className="text-[32px] font-semibold leading-none text-white">
                  ~₹{competitor.approxAnnualPrice}
                </span>
                <span className="text-[13px] font-semibold text-slate-300">/ year</span>
              </p>
              <div
                className="mt-3 h-2 overflow-hidden rounded bg-white/15"
                role="img"
                aria-label={`Price bar: approximately ₹${competitor.approxAnnualPrice} per year`}
              >
                <div
                  className="h-full rounded bg-slate-300"
                  style={{ width: barWidth(competitor.approxAnnualPrice) }}
                />
              </div>
              <p className="mt-4 text-[13px] leading-5 text-slate-300">
                Approximate annual-plan price. Included content, validity and offers are set
                by {competitor.name} and may differ from RailwayPrep.
              </p>
            </div>
          ))}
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
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/30 bg-transparent px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10 cursor-pointer"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            Start a free mock — no login
          </button>
          {onViewPricing && (
            <button
              type="button"
              onClick={handle('view_pricing', onViewPricing)}
              className="inline-flex min-h-[44px] items-center justify-center px-2 py-2.5 text-sm font-semibold text-slate-200 underline decoration-white/40 underline-offset-4 hover:text-white cursor-pointer"
            >
              View full pricing
            </button>
          )}
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-300">
          Competitor prices checked Dec 2026 and may change. Figures are approximate
          annual-plan prices; current pricing, validity, offers and included content are
          confirmed on each provider&apos;s own website. RailwayPrep Pass Pro is a one-time
          payment for one year — it does not renew automatically and nothing is debited
          again when it expires.
        </p>
      </div>
    </section>
  );
}
