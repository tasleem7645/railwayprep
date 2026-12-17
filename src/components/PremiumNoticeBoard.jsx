import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Megaphone } from 'lucide-react';
import {
  IST_OFFSET_MS,
  LIVE_EXAM_ROTATION,
  LIVE_WINDOW_END_HOUR_IST,
  LIVE_WINDOW_START_HOUR_IST,
  formatLiveCountdownClock as formatCountdown,
  getIstDateParts,
} from '../utils/liveClockConfig';
import { fetchActiveHomepageCms } from '../utils/cmsBridge';
import { trackEvent } from '../analytics';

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
 * Premium Notice Board (Option 1) — one permanent broad navy board below the
 * navbar replacing the two thin dismissible strips (New Year offer + Live
 * Contest). No close button: notices auto-rotate every ~5s, pause on
 * touch/hover, support swipe + dot tap, and respect reduced motion.
 *
 * Notice sources (all real, nothing invented):
 *  1. Live Contest — computed from liveClockConfig (today's exam, IST window).
 *  2. New Year offer — existing Pass Pro copy (₹350 → ₹99, 18 months).
 *  3. Admin CMS — banner_schedule / cms_content(kind=banner) / site_settings
 *     home_banner via fetchActiveHomepageCms, so future offer/result/notice
 *     entries added in Admin appear here automatically with their schedule.
 */
export default function PremiumNoticeBoard({
  activeTab = 'home',
  suppressed = false,
  isPaidPro = false,
  onOpenOffer,
  onOpenRefer,
  onOpenLiveTests,
  onNavigateTab,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cmsSlides, setCmsSlides] = useState([]);
  const touchStartX = useRef(null);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => {
      import('../lib/supabaseClient')
        .then(({ supabase }) => fetchActiveHomepageCms(supabase))
        .then((res) => {
          if (alive && res?.customSlides?.length) setCmsSlides(res.customSlides);
        })
        .catch(() => {});
    }, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, []);

  const baseRoute = String(activeTab || 'home').toLowerCase().replace(/^hi\//, '');
  const isHindi = String(activeTab || '').toLowerCase().startsWith('hi');

  const notices = useMemo(() => {
    const list = [];

    // 1) Live Contest (hidden on the live-tests page itself to avoid noise)
    if (baseRoute !== 'live-tests' && baseRoute !== 'challenge') {
      const { dayIndex, midnightUtcMs } = getIstDateParts(nowMs);
      const startsAtMs = midnightUtcMs + LIVE_WINDOW_START_HOUR_IST * 3600 * 1000;
      const endsAtMs = midnightUtcMs + LIVE_WINDOW_END_HOUR_IST * 3600 * 1000;
      const state = nowMs < startsAtMs ? 'upcoming' : nowMs < endsAtMs ? 'live' : 'closed';
      const exam =
        LIVE_EXAM_ROTATION[
          ((dayIndex % LIVE_EXAM_ROTATION.length) + LIVE_EXAM_ROTATION.length) %
            LIVE_EXAM_ROTATION.length
        ];
      const countdownMs =
        state === 'upcoming' ? startsAtMs - nowMs : state === 'live' ? endsAtMs - nowMs : 0;
      const dow = new Date(nowMs + IST_OFFSET_MS).getUTCDay();
      const isWeekend = dow === 0 || dow === 6;
      list.push({
        id: 'live-contest',
        category:
          state === 'live'
            ? 'Live Contest'
            : state === 'closed'
              ? 'Result Out'
              : 'Contest Today',
        live: state === 'live',
        timeLabel:
          countdownMs > 0
            ? `${state === 'live' ? 'Ends in' : 'Starts in'} ${formatCountdown(countdownMs)}`
            : '9 PM Reveal Out',
        headline: isHindi
          ? state === 'live'
            ? `${exam.label} मिक्स्ड ऑल-इंडिया लाइव कॉन्टेस्ट — ₹100 वॉलेट जीतो`
            : state === 'closed'
              ? 'लाइव टेस्ट रिजल्ट, AIR रैंक व विनर सर्टिफिकेट अनलॉक'
              : `${exam.label} मिक्स्ड ऑल-इंडिया कॉन्टेस्ट सुबह 9 बजे से`
          : state === 'live'
            ? `${exam.label} Mixed All-India Live Contest — Win ₹100 Wallet`
            : state === 'closed'
              ? 'Live Scorecard, AIR Rank & Winner Certificates Unlocked'
              : `${exam.label} Mixed All-India Contest Opens 9 AM IST`,
        subline: isHindi
          ? `9 PM मिस्ट्री गिफ्ट व ऑफिशियल सर्टिफिकेट${isWeekend ? ' · Weekend Mega Live' : ''}`
          : `9 PM Mystery Gift & Official Winner Certificate${isWeekend ? ' · Weekend Mega Live' : ''}`,
        cta: state === 'live' ? 'Join Free' : state === 'closed' ? 'Open Result' : 'Register Free',
        action: 'live',
      });
    }

    // 2) New Year offer (existing copy; paid PRO users see the refer variant)
    list.push({
      id: 'new-year-offer',
      category: 'New Year Offer',
      live: false,
      timeLabel: '₹350 → ₹99',
      headline: isPaidPro
        ? 'Refer Friends & Earn ₹40 Wallet Each'
        : 'Pass Pro 1 Year + 6 Months FREE — ₹99 Only',
      subline: isPaidPro
        ? '₹40 per friend, up to 5 friends. Share your referral link today.'
        : '18 Months Unlimited · ₹40 Signup Bonus + ₹40/Refer (Upto 5 Friends)',
      cta: isPaidPro ? 'Refer & Earn' : 'Claim ₹99',
      action: isPaidPro ? 'refer' : 'offer',
    });

    // 3) Admin CMS notices (banner scheduler / CMS banner / home banner)
    cmsSlides.forEach((s) => {
      if (!s?.title) return;
      list.push({
        id: s.id || `cms-${s.title}`,
        category: s.pill || 'Announcement',
        live: false,
        timeLabel: 'Notice',
        headline: s.title,
        subline: s.desc || '',
        cta: s.cta || 'Open Now',
        action: 'cms',
        target: s.target || 'mock-tests',
      });
    });

    return list;
    // nowMs drives the live countdown; rebuild each second is cheap here.
  }, [baseRoute, cmsSlides, isHindi, isPaidPro, nowMs]);

  const safeIndex = notices.length ? activeIndex % notices.length : 0;

  useEffect(() => {
    if (paused || notices.length < 2) return undefined;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % notices.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused, notices.length]);

  if (suppressed || EXCLUDED_ROUTES.has(baseRoute) || baseRoute.startsWith('embed/')) {
    return null;
  }
  if (!notices.length) return null;

  const notice = notices[safeIndex];

  const handleCta = () => {
    trackEvent('premium_notice_board_click', {
      route: baseRoute,
      notice: notice.id,
      action: notice.action,
    });
    if (notice.action === 'live') onOpenLiveTests?.();
    else if (notice.action === 'refer') onOpenRefer?.();
    else if (notice.action === 'offer') onOpenOffer?.();
    else if (notice.target?.startsWith('http://') || notice.target?.startsWith('https://')) {
      window.open(notice.target, '_blank', 'noopener,noreferrer');
    } else {
      onNavigateTab?.(notice.target || 'mock-tests');
    }
  };

  const goTo = (idx) => setActiveIndex(((idx % notices.length) + notices.length) % notices.length);

  return (
    <div className="print:hidden px-3 sm:px-6 lg:px-8 pt-3">
      <section
        role="region"
        aria-label="RailwayPrep Notice Board"
        aria-live="off"
        className="rp-notice-board rp-keep-dark relative overflow-hidden rounded-2xl border-l-[5px] border-l-[#F97316] bg-gradient-to-r from-[#071A33] via-[#102F57] to-[#173F6D] text-white shadow-[0_10px_28px_rgba(15,23,42,0.22)] max-w-7xl mx-auto"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          setPaused(true);
          touchStartX.current = e.touches?.[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartX.current;
          const endX = e.changedTouches?.[0]?.clientX ?? null;
          touchStartX.current = null;
          if (startX != null && endX != null && Math.abs(endX - startX) > 42) {
            goTo(safeIndex + (endX < startX ? 1 : -1));
          }
          window.setTimeout(() => setPaused(false), 2500);
        }}
      >
        <Megaphone
          className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 w-36 h-36 text-white/[0.07] rotate-[-8deg] pointer-events-none"
          aria-hidden="true"
        />
        <div key={notice.id} className="rp-notice-slide relative z-[1] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.09em] text-white">
              {notice.live ? (
                <span className="rp-notice-live-dot" aria-hidden="true" />
              ) : (
                <Megaphone className="w-3 h-3 text-[#FDBA74]" aria-hidden="true" />
              )}
              {notice.category}
            </span>
            <span className="text-[11.5px] sm:text-xs font-extrabold text-[#FDE68A] whitespace-nowrap tabular-nums">
              {notice.timeLabel}
            </span>
          </div>

          <h2 className="mt-2 text-[17px] sm:text-xl font-black leading-snug tracking-tight">
            {notice.headline}
          </h2>
          {notice.subline ? (
            <p className="mt-1 text-[12.5px] sm:text-[13px] leading-relaxed text-white/85">
              {notice.subline}
            </p>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCta}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] px-4 py-2 text-[13px] font-black text-white rp-keep-white cursor-pointer transition-colors"
            >
              {notice.cta}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {notices.length > 1 && (
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Notices">
                {notices.map((n, idx) => (
                  <button
                    key={n.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`Notice ${idx + 1}: ${n.category}`}
                    onClick={() => goTo(idx)}
                    className={`h-2 rounded-full cursor-pointer transition-all ${
                      idx === safeIndex ? 'w-5 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
