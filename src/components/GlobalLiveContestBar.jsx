import React, { useEffect, useState } from 'react';
import { Award, Clock, Gift, Trophy, X } from 'lucide-react';
import {
  IST_OFFSET_MS,
  LIVE_EXAM_ROTATION,
  LIVE_WINDOW_END_HOUR_IST,
  LIVE_WINDOW_START_HOUR_IST,
  formatLiveCountdownClock as formatCountdown,
  getIstDateParts,
} from '../utils/liveClockConfig';
import { trackEvent } from '../analytics';

const DISMISS_SESSION_KEY = 'railwayprep_live_contest_bar_dismissed_v1';

const EXCLUDED_ROUTES = new Set([
  'live-tests',
  'challenge',
  'admin',
  'not-found',
  'about-us',
  'contact-us',
  'privacy-policy',
  'terms-and-conditions',
  'refund-policy',
  'shipping-policy',
  'disclaimer',
]);

/**
 * Slim global Live Contest highlight strip shown directly below Navbar on
 * portal pages so every visitor discovers Today's Mixed All-India Live Contest,
 * 9 PM Mystery Gift & Verified Winner Certificates without popup clutter.
 */
export default function GlobalLiveContestBar({
  activeTab = 'home',
  suppressed = false,
  onOpenLiveTests,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [dismissed, setDismissed] = useState(() => {
    try {
      const stored = sessionStorage.getItem(DISMISS_SESSION_KEY);
      return stored === getIstDateParts(Date.now()).dateKey;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const baseRoute = String(activeTab || 'home').toLowerCase().replace(/^hi\//, '');
  if (
    suppressed ||
    dismissed ||
    EXCLUDED_ROUTES.has(baseRoute) ||
    baseRoute.startsWith('embed/')
  ) {
    return null;
  }

  const { dayIndex, midnightUtcMs, dateKey } = getIstDateParts(nowMs);
  const startsAtMs = midnightUtcMs + LIVE_WINDOW_START_HOUR_IST * 3600 * 1000;
  const endsAtMs = midnightUtcMs + LIVE_WINDOW_END_HOUR_IST * 3600 * 1000;
  const state = nowMs < startsAtMs ? 'upcoming' : nowMs < endsAtMs ? 'live' : 'closed';
  const exam = LIVE_EXAM_ROTATION[((dayIndex % LIVE_EXAM_ROTATION.length) + LIVE_EXAM_ROTATION.length) % LIVE_EXAM_ROTATION.length];
  const countdownMs = state === 'upcoming' ? startsAtMs - nowMs : state === 'live' ? endsAtMs - nowMs : 0;
  const isHindi = String(activeTab || '').toLowerCase().startsWith('hi');

  const handleOpen = () => {
    trackEvent('global_live_contest_bar_click', {
      route: baseRoute,
      state,
      exam: exam.key,
    });
    onOpenLiveTests?.();
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, dateKey);
    } catch {}
    setDismissed(true);
  };

  // Saturday/Sunday IST check for weekend mega mention
  const dow = new Date(nowMs + IST_OFFSET_MS).getUTCDay();
  const isWeekend = dow === 0 || dow === 6;

  return (
    <div
      role="region"
      aria-label="Live Contest Promotion"
      className="print:hidden rp-keep-dark bg-gradient-to-r from-[#181B22] via-[#1E232E] to-[#181B22] border-b border-[#EA580C]/45 text-white"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2.5 text-xs">
        <button
          type="button"
          onClick={handleOpen}
          className="flex-1 min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-left cursor-pointer group"
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-black uppercase tracking-wider shrink-0 shadow-xs">
            <span aria-hidden="true">🔥</span>
            {state === 'live' ? 'HOT · LIVE CONTEST' : state === 'closed' ? '9 PM REVEAL OUT' : 'HOT CONTEST TODAY'}
          </span>

          <span className="font-bold text-slate-100 truncate max-w-full">
            {state === 'live' ? (
              isHindi
                ? `${exam.label} मिक्स्ड ऑल-इंडिया लाइव टेस्ट चल रहा है — ₹100 वॉलेट, 9 PM गिफ्ट व सर्टिफिकेट!`
                : `${exam.label} Mixed All-India Live Contest — Win ₹100 Wallet, 9 PM Gift & Certificate!`
            ) : state === 'closed' ? (
              isHindi
                ? '9:00 PM लाइव टेस्ट रिजल्ट, AIR रैंक, मिस्ट्री गिफ्ट व विनर सर्टिफिकेट अनलॉक हो गए!'
                : '9:00 PM Live Scorecard, AIR Rank, Mystery Gift & Official Winner Certificates Unlocked!'
            ) : (
              isHindi
                ? `${exam.label} ऑल-इंडिया मिक्स्ड कॉन्टेस्ट सुबह 9 बजे से — टॉप-10 सर्टिफिकेट व ₹100 वॉलेट!`
                : `${exam.label} Mixed All-India Contest Opens 9 AM IST — Top 10 Certificates & Cash Prizes!`
            )}
          </span>

          {isWeekend && (
            <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D97706]/25 border border-[#F59E0B]/40 text-[#FBBF24] text-[10px] font-extrabold shrink-0">
              <Trophy className="w-3 h-3" aria-hidden="true" /> Weekend Mega Live
            </span>
          )}

          {countdownMs > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 text-[#FDBA74] font-mono text-[11px] font-bold tabular-nums shrink-0">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {formatCountdown(countdownMs)}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleOpen}
            className="min-h-[30px] px-3 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition shadow-xs whitespace-nowrap"
          >
            {state === 'closed' ? <Gift className="w-3.5 h-3.5" aria-hidden="true" /> : <Award className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{state === 'live' ? 'Join Free →' : state === 'closed' ? 'Open Result →' : 'Register →'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Hide contest bar for today"
            className="w-7 h-7 rounded-md text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
