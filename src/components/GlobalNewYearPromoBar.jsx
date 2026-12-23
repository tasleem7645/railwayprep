import React, { useState } from 'react';
import { ArrowRight, Gift, Share2, Sparkles, X } from 'lucide-react';
import { trackEvent } from '../analytics';

const DISMISS_SESSION_KEY = 'railwayprep_ny_promo_bar_dismissed_v1';

const EXCLUDED_ROUTES = new Set([
  'admin',
  'not-found',
  'login',
  'signup',
  'about-us',
  'contact-us',
  'privacy-policy',
  'terms-and-conditions',
  'refund-policy',
  'shipping-policy',
  'disclaimer',
]);

/**
 * Slim New Year Limited-Time Offer Banner displayed across portal pages.
 * Public copy strictly promotes: 1 Year + 6 Months FREE (18M), ₹350 -> ₹99,
 * and ₹40 Signup Bonus + ₹40 referral credit per friend who buys Pass Pro (no limit) without leaking checkout floors.
 */
export default function GlobalNewYearPromoBar({
  activeTab = 'home',
  suppressed = false,
  isPaidPro = false,
  onOpenOffer,
  onOpenRefer,
}) {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const baseRoute = String(activeTab || 'home').toLowerCase().replace(/^hi\//, '');
  if (
    suppressed ||
    dismissed ||
    EXCLUDED_ROUTES.has(baseRoute) ||
    baseRoute.startsWith('embed/')
  ) {
    return null;
  }

  const handleDismiss = (e) => {
    e.stopPropagation();
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
    } catch {}
    setDismissed(true);
  };

  const handlePrimaryClick = () => {
    trackEvent('ny_promo_bar_click', { route: baseRoute, action: isPaidPro ? 'refer' : 'offer' });
    if (isPaidPro) {
      onOpenRefer?.();
    } else {
      onOpenOffer?.();
    }
  };

  return (
    <div
      role="region"
      aria-label="New Year Limited Offer"
      className="print:hidden rp-keep-dark bg-gradient-to-r from-[#141822] via-[#1C212E] to-[#141822] border-b border-[#EA580C]/40 text-white"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2 text-xs">
        <div
          onClick={handlePrimaryClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePrimaryClick();
            }
          }}
          className="flex-1 min-w-0 flex flex-wrap sm:flex-nowrap items-center gap-x-2.5 gap-y-1 cursor-pointer group"
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-black uppercase tracking-wider shrink-0">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>NEW YEAR · 1 YR + 6M FREE</span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-extrabold text-white whitespace-nowrap tabular-nums">
            <span className="text-slate-400 line-through font-semibold">₹350</span>
            <span className="text-[#FF9E5E] text-[13px] font-black">Pay ₹49</span>
            <span className="hidden md:inline text-slate-400 font-normal">· 18 Months Unlimited</span>
          </span>

          <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#16A34A]/20 border border-[#16A34A]/45 text-[#4ADE80] text-[10.5px] font-bold shrink-0">
            <Gift className="w-3 h-3" aria-hidden="true" />
            ₹40 Signup Bonus + Free 3-Month Pass per Friend Who Buys
          </span>

          <span className="sm:hidden text-[11px] font-bold text-[#4ADE80] truncate">
            ₹40 Signup + free 3-month Pass per friend who buys
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isPaidPro && (
            <button
              type="button"
              onClick={() => {
                trackEvent('ny_promo_bar_click', { route: baseRoute, action: 'refer_btn' });
                onOpenRefer?.();
              }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold cursor-pointer transition-colors"
            >
              <Share2 className="w-3 h-3 text-[#4ADE80]" aria-hidden="true" />
              <span>Refer &amp; Earn</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[11px] font-black cursor-pointer transition-colors"
          >
            <span>{isPaidPro ? 'Refer +₹40' : 'Claim ₹49'}</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close promo banner"
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
