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
  'rrb', 'rrb-', 'tools', 'notes', 'super-coaching', 'pyq-explorer',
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

  const exam = EXAM_CONTEXTS.find((e) => e.match.some((m) => base.includes(m))) || null;
  let pageType = 'content';
  if (base === 'rrb' || base.startsWith('rrb/')) pageType = 'zone';
  else if (base.startsWith('rrb-')) pageType = 'exam';
  else if (base.startsWith('tools')) pageType = 'tools';
  else if (base.startsWith('notes') || base === 'super-coaching') pageType = 'notes';
  else if (base.startsWith('pyq')) pageType = 'pyq';
  else if (base.includes('current-affairs')) pageType = 'current-affairs';

  return {
    pageType,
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
    ? 'मुफ़्त टेस्ट सीरीज़ से अभ्यास शुरू करें'
    : ctx.examLabel
      ? `Practise Free ${ctx.examLabel} Mock Tests`
      : 'Start Free Railway Mock Tests';
  const body = ctx.hindi
    ? '3,110+ द्विभाषी CBT मॉक टेस्ट और 21,483+ PYQ — Shift-1 मुफ़्त शुरू करें, Google लॉगिन से रैंक व Shifts 2–3 सेव करें।'
    : '3,110+ bilingual CBT mock tests and 21,483+ solved PYQs with All-India rank. Try Shift-1 free — 1-tap Google login saves your progress & Shifts 2–3.';
  const cta = ctx.hindi ? 'मुफ़्त टेस्ट सीरीज़ खोलें' : 'View Free Test Series';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 print:hidden">
      <div className="relative p-4 pr-12 rounded-2xl border border-l-[6px] border-[#F0C9A8] border-l-[#C24E0A] bg-[#FFF3EC] shadow-[0_1px_3px_rgba(16,42,67,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-2 right-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full text-[#5B6570] hover:text-[#102A43] hover:bg-white/60 cursor-pointer touch-manipulation"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="space-y-1 min-w-0">
          <p className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#C24E0A]">
            <Play className="w-4 h-4" aria-hidden="true" />
            Free Test Series
          </p>
          <p className="text-[17px] sm:text-[19px] font-extrabold tracking-tight leading-snug text-[#102A43]">
            {heading}
          </p>
          <p className="text-[13.5px] leading-relaxed text-[#3D4A57]">{body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onNavigateTab && (
            <a
              href="/live-tests"
              onClick={(e) => { e.preventDefault(); onNavigateTab('live-tests'); }}
              className="min-h-[46px] px-4 rounded-[10px] bg-[#181B22] hover:bg-[#252936] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 touch-manipulation rp-keep-white border border-[#EA580C]/60"
            >
              <span aria-hidden="true">🔥</span>
              {ctx.hindi ? 'लाइव कॉन्टेस्ट (इनाम व सर्टिफिकेट)' : 'HOT Live Contest & Prizes'}
            </a>
          )}
          <a
            href={href}
            onClick={open}
            className="min-h-[46px] px-5 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[14.5px] font-bold inline-flex items-center justify-center gap-2 shrink-0 text-center touch-manipulation rp-keep-white"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            {cta}
          </a>
          {onNavigateTab && (
            <>
              <a
                href="/pyq-explorer"
                onClick={(e) => { e.preventDefault(); onNavigateTab('pyq-explorer'); }}
                className="min-h-[46px] px-4 rounded-[10px] bg-white border border-[#DFE3E8] hover:border-[#1D6FB8] text-[#102A43] text-[13.5px] font-bold inline-flex items-center justify-center shrink-0 touch-manipulation"
              >
                {ctx.hindi ? 'PYQ बैंक' : 'PYQ Bank'}
              </a>
              <a
                href={`/${ctx.akTab}`}
                onClick={(e) => { e.preventDefault(); onNavigateTab(ctx.akTab); }}
                className="min-h-[46px] px-4 rounded-[10px] bg-white border border-[#DFE3E8] hover:border-[#C24E0A] text-[#102A43] text-[13.5px] font-bold inline-flex items-center justify-center shrink-0 touch-manipulation"
              >
                {ctx.hindi ? 'आंसर की चेकर' : 'Answer Key'}
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
