import React, { useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import { trackEvent } from '../analytics';

// Inline free test-series promo shown at the top of the page a visitor
// lands on (search, shared link, AI assistant), so the free mock tests are
// among the first things they see, with a direct option to open the free
// test series from there. It is an inline card in the site's existing card
// style — not a pop-up — so it never stacks with the cookie banner or the
// app-download pop-up. It only renders on the landing route: internal
// navigation hides it, so it does not repeat on every page. Dismissing it
// hides it for 7 days (same pattern as the app pop-up). It also shows
// inside the Android app, where it is not redundant: it promotes tests,
// not the app download.
//
// Excluded landings: home / Hindi home (the hero already promotes tests),
// the mock-tests page itself, pricing, admin, live/group/personal test
// flows, legal pages, 404 and embeds. Test/payment/login flows suppress
// it via the `suppressed` prop, like the other banners.

const DISMISS_KEY = 'railwayprep_test_promo_dismissed_at';
const DAY = 24 * 3600 * 1000;

const EXCLUDED_EXACT = new Set([
  'home', 'hi', 'mock-tests', 'pricing', 'admin', 'not-found',
  'leaderboard', 'live-tests', 'challenge', 'group-test',
  'ai-personal-mock', 'about-us', 'contact-us', 'privacy-policy',
  'terms-and-conditions', 'refund-policy', 'shipping-policy', 'disclaimer',
]);

const INCLUDED_PREFIXES = [
  'rrb', 'rrb-', 'ssc-gd', 'ssc-mts', 'ssc-cgl-tier-1', 'ssc-cgl-tier-2', 'ssc-chsl', 'ssc-delhi-police-constable', 'ssc-selection-post', 'tools', 'notes', 'super-coaching', 'pyq-explorer',
  'pyq/', 'current-affairs', 'daily-quiz', 'syllabus', 'books',
  'free-pdfs', 'guides', 'cutoff-predictor', 'shift-wise-marks-analysis',
  'toughest-questions', 'shift-questions', 'study-plan/',
  'contribute', 'open-question-bank', 'daily-quiz-widget',
  'telegram-daily-question',
];

// Exam context -> free test series deep link (same exam params the exam
// landing pages already use in examInfoData mockHref values).
const EXAM_CONTEXTS = [
  { match: ['ntpc'], label: 'RRB NTPC', search: '?exam=ntpc-grad', ak: 'tools/rrb-ntpc-answer-key-calculator' },
  { match: ['alp'], label: 'RRB ALP', search: '?exam=alp', ak: 'tools/rrb-alp-answer-key-calculator' },
  { match: ['group-d', 'groupd'], label: 'RRB Group D', search: '?exam=groupd', ak: 'tools/rrb-group-d-answer-key-calculator' },
  { match: ['technician', 'tech3'], label: 'RRB Technician', search: '?exam=tech3', ak: 'tools/rrb-technician-je-answer-key-calculator' },
  { match: ['rpf'], label: 'RRB RPF', search: '', ak: 'tools/rrb-answer-key-calculator' },
  { match: ['rrb-je'], label: 'RRB JE', search: '', ak: 'tools/rrb-technician-je-answer-key-calculator' },
];

function promoContext(routeKey = '') {
  const key = String(routeKey || '').toLowerCase();
  const base = key.replace(/^hi\//, '');
  if (EXCLUDED_EXACT.has(base) || base.startsWith('embed/')) return null;
  if (!INCLUDED_PREFIXES.some((p) => base === p || base.startsWith(p))) return null;

  // SSC routes (ssc-gd / ssc-mts / tools/ssc-*) get SSC copy, never the
  // Railway promo. Anchored so bssc/upsssc tool pages do not match.
  const sscExam = base === 'ssc-gd' || base === 'ssc-mts' || base === 'ssc-cgl-tier-1' || base === 'ssc-cgl-tier-2' || base === 'ssc-chsl' || base === 'ssc-delhi-police-constable' || base === 'ssc-selection-post' || base === 'ssc-stenographer' || base === 'ssc-je' || base.startsWith('tools/ssc-')
    ? base === 'ssc-je'
      ? { label: 'SSC JE (Civil)', search: '?exam=ssc-je', count: '174' }
      : base.includes('ssc-stenographer')
      ? { label: 'SSC Stenographer Grade C & D', search: '?exam=ssc-stenographer', count: '187' }
      : base.includes('ssc-selection-post')
      ? { label: 'SSC Selection Post', search: '?exam=ssc-selection-post', count: '201' }
      : base.includes('ssc-delhi-police-constable')
      ? { label: 'SSC Delhi Police Constable', search: '?exam=ssc-dp-constable', count: '383' }
      : base.includes('ssc-chsl')
      ? { label: 'SSC CHSL (Tier-I + Tier-II)', search: '?exam=ssc-chsl', count: '532' }
      : base.includes('ssc-cgl')
      ? base.includes('tier-1')
        ? { label: 'SSC CGL Tier-I', search: '?exam=ssc-cgl-tier1', count: '498' }
        : { label: 'SSC CGL Tier-II', search: '?exam=ssc-cgl', count: '160' }
      : base.includes('ssc-mts')
        ? { label: 'SSC MTS', search: '?exam=ssc-mts', count: '409' }
        : { label: 'SSC GD', search: '?exam=ssc-gd', count: '567' }
    : null;
  const exam = sscExam || EXAM_CONTEXTS.find((e) => e.match.some((m) => base.includes(m))) || null;
  let pageType = 'content';
  if (base === 'rrb' || base.startsWith('rrb/')) pageType = 'zone';
  else if (base.startsWith('rrb-')) pageType = 'exam';
  else if (base.startsWith('tools')) pageType = 'tools';
  else if (base.startsWith('notes') || base === 'super-coaching') pageType = 'notes';
  else if (base.startsWith('pyq')) pageType = 'pyq';
  else if (base.includes('current-affairs')) pageType = 'current-affairs';

  return {
    pageType: sscExam ? 'ssc' : pageType,
    isSsc: Boolean(sscExam),
    examCount: sscExam?.count || null,
    examLabel: exam?.label || null,
    search: exam?.search || '',
    akTab: exam?.ak || 'tools/rrb-answer-key-calculator',
    hindi: key.startsWith('hi/'),
  };
}

function wasDismissedRecently() {
  try {
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Date.now() - dismissedAt < 7 * DAY;
  } catch {
    return false;
  }
}

export default function TestSeriesPromo({ activeTab, suppressed = false, onOpenFreeTests, onNavigateTab = null }) {
  // The landing route is whatever the visitor first arrived on; the promo
  // belongs to that page only and hides on internal navigation.
  const landingTabRef = useRef(activeTab);
  const [dismissed, setDismissed] = useState(wasDismissedRecently);

  const ctx = promoContext(landingTabRef.current);
  if (!ctx || dismissed || suppressed) return null;
  if (activeTab !== landingTabRef.current) return null;

  const href = `/mock-tests${ctx.search}`;
  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setDismissed(true);
  };
  const open = (event) => {
    trackEvent('test_series_promo_click', {
      landing_page_type: ctx.pageType,
      exam: ctx.examLabel || 'all',
    });
    if (onOpenFreeTests) {
      event.preventDefault();
      onOpenFreeTests(ctx.search);
    }
  };

  const heading = ctx.hindi
    ? ctx.examLabel
      ? `मुफ़्त ${ctx.examLabel} मॉक टेस्ट${ctx.examCount ? ` — ${ctx.examCount} टेस्ट` : ''}`
      : 'मुफ़्त टेस्ट सीरीज़ से अभ्यास शुरू करें'
    : ctx.examLabel
      ? `Free ${ctx.examLabel} Mock Tests${ctx.examCount ? ` — ${ctx.examCount} Tests` : ''}`
      : 'Free Railway Mock Tests';

  // Compact single-row strip: the global Pass Pro banner + Notice Board
  // already sit above this on inner pages, so a tall promo card would push
  // the real page content below the first screen. Keep only the free-test
  // heading + CTA here.
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 print:hidden">
      <div className="relative flex items-center gap-3 rounded-2xl border border-l-[6px] border-[#F0C9A8] border-l-[#C24E0A] bg-[#FFF3EC] shadow-[0_1px_3px_rgba(16,42,67,0.08)] px-4 py-2.5 pr-11">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C24E0A]">
            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {ctx.isSsc ? 'SSC Free Test Series' : 'Free Test Series'}
          </p>
          <p className="truncate text-[14.5px] sm:text-[16px] font-extrabold tracking-tight leading-snug text-[#102A43]">
            {heading}
          </p>
        </div>
        <a
          href={href}
          onClick={open}
          className="min-h-[42px] px-4 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[13px] sm:text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap touch-manipulation rp-keep-white"
        >
          <Play className="w-4 h-4" aria-hidden="true" />
          {ctx.hindi ? 'टेस्ट खोलें' : 'View Free'}
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-1/2 -translate-y-1/2 right-1.5 min-w-[32px] min-h-[36px] inline-flex items-center justify-center rounded-full text-[#5B6570] hover:text-[#102A43] hover:bg-white/60 cursor-pointer touch-manipulation"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
