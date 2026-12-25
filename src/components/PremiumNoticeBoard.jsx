import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Crown, Megaphone, Users } from 'lucide-react';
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
import { noticeBoardOfficialSlide } from '../data/officialUpdates';

// Global on every page (traffic can land anywhere). Exceptions only where
// a sales/notice banner would distract or harm conversion: admin panel,
// login/signup screens, and the Help & Support hub (a student with a
// payment problem must see the support category tiles on the first phone
// screen, not a sales banner). Active test + payment/checkout are
// suppressed via the `suppressed` prop from App (activeTest / Pass Pro
// modal / auth modal).
const EXCLUDED_ROUTES = new Set(['admin', 'login', 'signup', 'support']);

// Single source of truth for whether the notice board will render, so App
// can enforce the one-promo rule (TestSeriesPromo stays hidden while the
// notice board is visible on a landing page).
export function isPremiumNoticeBoardVisible(activeTab = 'home', suppressed = false) {
  const baseRoute = String(activeTab || 'home').toLowerCase().replace(/^hi\//, '');
  return !suppressed && !EXCLUDED_ROUTES.has(baseRoute) && !baseRoute.startsWith('embed/');
}

// Move the stacked banners below main content on high-intent SEO, explorer,
// study, tool, and exam landing pages so the H1, filters, and primary actions
// always render immediately above the fold on mobile & desktop.
export function shouldPlaceNoticeBoardBelowContent(activeTab = 'home') {
  const baseRoute = String(activeTab || 'home').toLowerCase().replace(/^hi\//, '');
  if (!baseRoute || baseRoute === 'home') return false;
  return (
    baseRoute === 'mock-tests' ||
    baseRoute === 'pyq-explorer' ||
    baseRoute.startsWith('pyq/') ||
    baseRoute === 'super-coaching' ||
    baseRoute === 'notes' ||
    baseRoute.startsWith('notes/') ||
    baseRoute === 'free-pdfs' ||
    baseRoute === 'daily-quiz' ||
    baseRoute === 'current-affairs' ||
    baseRoute === 'live-tests' ||
    baseRoute === 'leaderboard' ||
    baseRoute === 'group-test' ||
    baseRoute === 'syllabus' ||
    baseRoute === 'guides' ||
    baseRoute.startsWith('guides/') ||
    baseRoute === 'books' ||
    baseRoute === 'railway-updates' ||
    baseRoute === 'ssc-updates' ||
    baseRoute === 'cutoff-predictor' ||
    baseRoute === 'shift-wise-marks-analysis' ||
    baseRoute === 'ai-personal-mock' ||
    baseRoute === 'tools' ||
    baseRoute.startsWith('tools/') ||
    baseRoute === 'rrb' ||
    baseRoute.startsWith('rrb/') ||
    baseRoute.startsWith('rrb-') ||
    baseRoute.startsWith('ssc-') ||
    baseRoute.includes('answer-key')
  );
}

/**
 * Two separate permanent banners below the navbar (no close buttons):
 *  1. Pass Pro Focus Banner — always visible, never rotates, visually
 *     dominant selling banner (₹350 → ₹49 payable (₹99 base) / 18-month offer copy;
 *     paid PRO users see the Refer & Earn variant).
 *  2. Premium Notice Board — compact navy board below it rotating only
 *     Live Contest + Admin CMS result/important notices every ~5s, pause on
 *     touch/hover, swipe + dot tap, reduced-motion respected.
 *
 * Notice sources (all real, nothing invented):
 *  1. Live Contest — computed from liveClockConfig (today's exam, IST window).
 *  2. Admin CMS — banner_schedule / cms_content(kind=banner) / site_settings
 *     home_banner via fetchActiveHomepageCms. CMS slides that duplicate the
 *     Pass Pro/New Year offer are filtered out so selling stays in banner 1.
 */
export default function PremiumNoticeBoard({
  activeTab = 'home',
  suppressed = false,
  isPaidPro = false,
  placement = 'top',
  variant = 'full',
  onOpenOffer,
  onOpenRefer,
  onOpenLiveTests,
  onNavigateTab,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeIndex, setActiveIndex] = useState(0);
  const [animateSlide, setAnimateSlide] = useState(false);
  const [paused, setPaused] = useState(false);
  const [cmsSlides, setCmsSlides] = useState([]);
  const touchStartX = useRef(null);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    // CMS slides are a nice-to-have rotation extra: defer the Supabase
    // chunk + fetch to idle time so it never competes with first paint /
    // LCP on slow mobile connections (SEO Batch 8 speed).
    let alive = true;
    const load = () => {
      import('../lib/supabaseClient')
        .then(({ supabase }) => fetchActiveHomepageCms(supabase))
        .then((res) => {
          if (alive && res?.customSlides?.length) setCmsSlides(res.customSlides);
        })
        .catch(() => {});
    };
    let idleId = null;
    let t = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(load, { timeout: 4000 });
    } else {
      t = setTimeout(load, 2500);
    }
    return () => {
      alive = false;
      if (idleId != null) window.cancelIdleCallback?.(idleId);
      if (t != null) clearTimeout(t);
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
        // The live contest is a Railway contest — label it clearly so it
        // is never mistaken for an SSC contest on SSC pages.
        category:
          state === 'live'
            ? 'Railway Live Contest'
            : state === 'closed'
              ? 'Railway Live Result'
              : 'Railway Contest Today',
        live: state === 'live',
        timeLabel:
          countdownMs > 0
            ? `${state === 'live' ? 'Ends in' : 'Starts in'} ${formatCountdown(countdownMs)}`
            : '9 PM Reveal Out',
        headline: isHindi
          ? state === 'live'
            ? `रेलवे लाइव कॉन्टेस्ट: ${exam.label} मिक्स्ड ऑल-इंडिया — ₹100 वॉलेट जीतो`
            : state === 'closed'
              ? 'रेलवे लाइव टेस्ट रिजल्ट, AIR रैंक व विनर सर्टिफिकेट अनलॉक'
              : `रेलवे लाइव कॉन्टेस्ट: ${exam.label} मिक्स्ड ऑल-इंडिया सुबह 9 बजे से`
          : state === 'live'
            ? `Railway Live Contest: ${exam.label} Mixed All-India — Win ₹100 Wallet`
            : state === 'closed'
              ? 'Railway Live Scorecard, AIR Rank & Winner Certificates Unlocked'
              : `Railway Live Contest: ${exam.label} Mixed All-India Opens 9 AM IST`,
        subline: isHindi
          ? `9 PM मिस्ट्री गिफ्ट व ऑफिशियल सर्टिफिकेट${isWeekend ? ' · Weekend Mega Live' : ''}`
          : `9 PM Mystery Gift & Official Winner Certificate${isWeekend ? ' · Weekend Mega Live' : ''}`,
        cta: state === 'live' ? 'Join Free' : state === 'closed' ? 'Open Result' : 'Register Free',
        action: 'live',
      });
    }

    // 2) Latest official railway update — derived from the single source
    // of truth (src/data/officialUpdates.js) so the board can never show a
    // stale manual headline. It joins the same rotation; the Pass Pro
    // banner above stays separate (one-promo rule unchanged). Hidden on
    // SSC pages so Railway updates never mix into the SSC section, and on
    // the updates page itself.
    const isSscRoute = /^(ssc-|hi\/ssc-|tools\/ssc-)/.test(String(activeTab || '').toLowerCase());
    if (!isSscRoute && baseRoute !== 'railway-updates') {
      list.push(noticeBoardOfficialSlide(isHindi));
    }

    // 3) Admin CMS notices (banner scheduler / CMS banner / home banner).
    // Skip CMS slides duplicating the Pass Pro offer — selling lives in the
    // separate Pass Pro Focus Banner above, never in this rotation.
    cmsSlides.forEach((s) => {
      if (!s?.title) return;
      if (/pass pro|new year|₹\s?99/i.test(`${s.pill || ''} ${s.title}`)) return;
      if (/ntpc.*city slip|city intimation.*live/i.test(`${s.title}`)) return; // covered by official slide above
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
  }, [baseRoute, cmsSlides, isHindi, nowMs]);

  const safeIndex = notices.length ? activeIndex % notices.length : 0;

  useEffect(() => {
    if (paused || notices.length < 2) return undefined;
    const id = window.setInterval(() => {
      setAnimateSlide(true);
      setActiveIndex((prev) => (prev + 1) % notices.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused, notices.length]);

  if (!isPremiumNoticeBoardVisible(activeTab, suppressed)) {
    return null;
  }

  const notice = notices.length ? notices[safeIndex] : null;

  const handlePassProCta = () => {
    trackEvent('pass_pro_focus_banner_click', {
      route: baseRoute,
      action: isPaidPro ? 'refer' : 'offer',
    });
    if (isPaidPro) onOpenRefer?.();
    else onOpenOffer?.();
  };

  const handleCta = (slide = notice) => {
    if (!slide) return;
    trackEvent('premium_notice_board_click', {
      route: baseRoute,
      notice: slide.id,
      action: slide.action,
    });
    if (slide.action === 'live') onOpenLiveTests?.();
    else if (slide.target?.startsWith('http://') || slide.target?.startsWith('https://')) {
      window.open(slide.target, '_blank', 'noopener,noreferrer');
    } else {
      onNavigateTab?.(slide.target || 'mock-tests');
    }
  };

  const goTo = (idx) => {
    setAnimateSlide(true);
    setActiveIndex(((idx % notices.length) + notices.length) % notices.length);
  };

  const wrapperClass =
    placement === 'below'
      ? 'print:hidden px-3 sm:px-6 lg:px-8 pt-2 pb-5'
      : 'print:hidden px-3 sm:px-6 lg:px-8 pt-3';

  // Slim 1-row Testbook-style top bar for Homepage so the Hero, Search,
  // Exam Picker, Mock Tests & PYQs render cleanly above the fold.
  if (variant === 'slim') {
    return (
      <div
        role="region"
        aria-label={isPaidPro ? 'Refer and Earn' : 'Pass Pro New Year Offer'}
        className="print:hidden rp-keep-dark bg-gradient-to-r from-[#181B22] via-[#1E2330] to-[#181B22] border-b border-[#EA580C]/40 text-white"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={handlePassProCta}
            className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
          >
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EA580C] px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wider text-white rp-keep-white">
              {isPaidPro ? <Users className="w-2.5 h-2.5" aria-hidden="true" /> : <Crown className="w-2.5 h-2.5 text-[#FDE68A]" aria-hidden="true" />}
              {isPaidPro ? 'Refer' : '1 Yr + 6M Free'}
            </span>
            <span className="truncate font-bold text-slate-100 rp-keep-white text-[11.5px] sm:text-[12.5px] tabular-nums">
              {isPaidPro ? (
                'Refer friends & earn a free 3-month Pass'
              ) : (
                <>
                  <span className="line-through text-slate-400 mr-1">₹350</span>
                  <span className="text-[#FDBA74] font-black mr-1">Pay ₹49</span>
                  <span className="hidden sm:inline text-slate-300 font-semibold">· 18M Pass Pro · 8,300+ Mocks &amp; Ad-free</span>
                  <span className="sm:hidden text-slate-300 font-semibold">· 18M Pass Pro</span>
                </>
              )}
            </span>
          </button>
          <button
            type="button"
            onClick={handlePassProCta}
            className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] px-2.5 sm:px-3.5 py-1 text-[11px] font-black text-white rp-keep-white cursor-pointer whitespace-nowrap transition-colors"
          >
            <span>{isPaidPro ? 'Refer' : 'Claim ₹49'}</span>
            <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
        {/* 1) Pass Pro Focus Banner — separate, always visible, no rotation,
            no close button. Selling focus stays constant. */}
        {variant !== 'notice-only' && (
        <section
          role="region"
          aria-label={isPaidPro ? 'Refer and Earn' : 'Pass Pro New Year Offer'}
          className="rp-notice-board rp-keep-dark relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#7C2D12] via-[#C2410C] to-[#102F57] text-white shadow-[0_14px_34px_rgba(194,65,12,0.35)] ring-1 ring-white/20"
        >
          <Crown
            className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 w-40 h-40 text-white/[0.08] rotate-[-8deg] pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative z-[1] flex flex-wrap items-center gap-x-3.5 gap-y-3 md:flex-nowrap md:gap-5 px-4 py-4 sm:px-6 sm:py-5">
            <div className="rp-passpro-price flex-none text-center rounded-2xl bg-[#FFFFFF] dark:bg-[#FFFFFF] text-[#9A3412] px-3 py-2.5 sm:px-4 shadow-[0_10px_24px_rgba(124,45,18,0.35)]">
              {isPaidPro ? (
                <>
                  <div className="text-[9px] font-black uppercase tracking-[0.1em]">Earn</div>
                  <div className="text-[26px] sm:text-[32px] font-black leading-none">₹40</div>
                  <div className="text-[9.5px] font-extrabold">per friend</div>
                </>
              ) : (
                <>
                  <div className="text-[10px] font-bold line-through opacity-60">₹350</div>
                  <div className="text-[28px] sm:text-[34px] font-black leading-none">₹49</div>
                  <div className="text-[9.5px] font-extrabold">18 Months · ₹99 base</div>
                </>
              )}
            </div>
            <div className="min-w-[180px] flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[8.5px] sm:text-[10px] whitespace-nowrap font-black uppercase tracking-[0.05em] sm:tracking-[0.09em] text-white">
                  {isPaidPro ? (
                    <Users className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Crown className="w-3 h-3 text-[#FDE68A]" aria-hidden="true" />
                  )}
                  {isPaidPro ? 'Refer & Earn' : 'New Year · Pass Pro'}
                </span>
                {!isPaidPro && (
                  <span className="rp-expiring-badge inline-flex shrink-0 items-center gap-1 rounded-full bg-[#DC2626] px-2 py-1 text-[8.5px] sm:text-[10px] whitespace-nowrap font-black uppercase tracking-[0.05em] sm:tracking-[0.09em] text-white">
                    <span className="rp-notice-live-dot" aria-hidden="true" />
                    Expiring Soon
                  </span>
                )}
              </span>
              <h2 className="mt-1.5 text-[18px] sm:text-[22px] font-black leading-tight tracking-tight">
                {isPaidPro
                  ? 'Refer Friends & Earn a Free 3-Month Pass'
                  : 'Pass Pro 1 Year + 6 Months FREE'}
              </h2>
              <p className="mt-1 text-[12.5px] sm:text-[13.5px] leading-relaxed text-white/90">
                {isPaidPro
                  ? 'Friend buys Pass Pro, you get a free 3-month Pass. Share your referral link today.'
                  : '8,300+ mocks · 21,483+ PYQs · Ad-free · ₹40 Signup Bonus'}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePassProCta}
              className="w-full basis-full md:w-auto md:basis-auto flex-none inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#FFFFFF] dark:bg-[#FFFFFF] hover:bg-[#FFF7ED] dark:hover:bg-[#FFF7ED] px-4 sm:px-6 py-2.5 text-[13.5px] sm:text-sm font-black text-[#C2410C] dark:text-[#C2410C] cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.25)] transition-colors"
            >
              {isPaidPro ? 'Refer & Earn' : 'Claim ₹49'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
        )}

        {/* 2) Premium Notice Board — separate compact navy board below the
            Pass Pro banner. Rotates Live Contest + CMS notices only. */}
        {notice && (
          <section
            role="region"
            aria-label="RailwayPrep Notice Board"
            aria-live="off"
            className="rp-notice-board rp-notice-board-rotating rp-keep-dark relative overflow-hidden rounded-2xl border-l-[5px] border-l-[#F97316] bg-gradient-to-r from-[#071A33] via-[#102F57] to-[#173F6D] text-white shadow-[0_10px_28px_rgba(15,23,42,0.22)]"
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
              className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 w-28 h-28 text-white/[0.07] rotate-[-8deg] pointer-events-none"
              aria-hidden="true"
            />
            {/* All slides stacked in one grid cell (SEO Batch 8): the
                board height is always the tallest slide, so rotating
                between the short Live slide and the long Official slide
                never pushes the page content up/down (was CLS ~0.07 per
                rotation). Headline/subline are clamped so a late CMS
                slide cannot grow the board beyond the reserved height. */}
            <div className="relative z-[1] grid">
              {notices.map((slide, slideIdx) => {
                const isActive = slideIdx === safeIndex;
                return (
                  <div
                    key={slide.id}
                    aria-hidden={!isActive}
                    inert={!isActive ? true : undefined}
                    className={`${isActive && animateSlide ? 'rp-notice-slide ' : ''}col-start-1 row-start-1 flex flex-col px-4 py-3 sm:px-5 ${isActive ? '' : 'invisible pointer-events-none'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.09em] text-white rp-keep-white">
                        {slide.live ? (
                          <span className="rp-notice-live-dot" aria-hidden="true" />
                        ) : (
                          <Megaphone className="w-3 h-3 text-[#FDBA74]" aria-hidden="true" />
                        )}
                        {slide.category}
                      </span>
                      <span className="text-[11.5px] sm:text-xs font-extrabold text-[#FDE68A] whitespace-nowrap tabular-nums">
                        {slide.timeLabel}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-[15.5px] sm:text-lg font-black leading-snug tracking-tight text-white rp-keep-white line-clamp-3">
                      {slide.headline}
                    </h2>
                    {slide.subline ? (
                      <p className="mt-0.5 text-[12px] sm:text-[12.5px] leading-relaxed text-slate-100 rp-keep-white line-clamp-3">
                        {slide.subline}
                      </p>
                    ) : null}

                    <div className="mt-auto pt-2.5 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleCta(slide)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#C2410C] hover:bg-[#9A3412] px-4 py-1.5 text-[12.5px] font-black text-white rp-keep-white cursor-pointer transition-colors"
                      >
                        {slide.cta}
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
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
