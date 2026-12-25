import React from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FileText,
  Newspaper,
  Zap,
} from 'lucide-react';
import { FEATURED_HOME_TESTS } from '../data/featuredHomeTests';

// Option A (Stitch light premium) homepage sections: feature tiles,
// popular mock tests from the real featured catalog, daily quiz / current
// affairs cards and the Pass Pro navy banner. Honest numbers only — no
// attempt counts, no per-exam counts.
export default function HomeDesignASections({
  onOpenTab,
  onStartMock,
  onOpenPassPro,
  onOpenMistakes,
  onExploreNotes,
  getTestAccess,
  loadingTestId,
}) {
  const tiles = [
    {
      id: 'mock-tests',
      icon: ClipboardList,
      title: 'Mock Tests',
      desc: 'Latest CBT pattern mocks',
      iconBg: 'bg-[#FDE8D7] text-[#B34A08]',
      onClick: () => onOpenTab?.('mock-tests'),
    },
    {
      id: 'pyqs',
      icon: FileText,
      title: 'PYQs',
      desc: 'Shift-wise solved papers',
      iconBg: 'bg-[#DCEBFA] text-[#102A43]',
      onClick: () => onOpenTab?.('pyq-explorer'),
    },
    {
      id: 'notes',
      icon: BookOpen,
      title: 'Smart Notes',
      desc: 'Crisp revision capsules',
      iconBg: 'bg-[#C9F5D6] text-[#14532D]',
      onClick: () => (onExploreNotes ? onExploreNotes() : onOpenTab?.('super-coaching')),
    },
    {
      id: 'analysis',
      icon: BarChart3,
      title: 'Analysis',
      desc: 'Weak-topic accuracy insights',
      iconBg: 'bg-[#DCEBFA] text-[#102A43]',
      onClick: () => (onOpenMistakes ? onOpenMistakes() : onOpenTab?.('tools/rrb-answer-key-calculator')),
    },
  ];

  const popular = FEATURED_HOME_TESTS.slice(0, 3);

  return (
    <div className="bg-[#F5F8FC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-8 sm:space-y-10">
        {/* Everything you need — 2x2 tiles on mobile, 4 across on desktop */}
        <section aria-label="Everything you need">
          <h2 className="text-[22px] sm:text-[26px] font-bold text-[#102A43] tracking-tight mb-4">
            Everything You Need
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {tiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={tile.onClick}
                  className="text-left bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 sm:p-5 min-h-[128px] cursor-pointer hover:shadow-[0_6px_20px_rgba(16,42,67,0.09)] hover:-translate-y-0.5 transition-all touch-manipulation"
                >
                  <span className={`inline-flex w-11 h-11 rounded-xl items-center justify-center ${tile.iconBg}`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="mt-3 block text-[17px] sm:text-[18px] font-bold text-[#102A43] leading-snug">
                    {tile.title}
                  </span>
                  <span className="mt-1 block text-[13px] sm:text-[14px] text-[#5B6570] leading-snug">
                    {tile.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular mock tests — real featured papers */}
        <section aria-label="Popular mock tests">
          <div className="flex items-end justify-between gap-3 mb-4">
            <h2 className="text-[22px] sm:text-[26px] font-bold text-[#102A43] tracking-tight">
              Popular Mock Tests
            </h2>
            <button
              type="button"
              onClick={() => onOpenTab?.('mock-tests')}
              className="shrink-0 min-h-[44px] inline-flex items-center gap-1 text-[14px] font-bold text-[#B34A08] hover:underline cursor-pointer touch-manipulation"
            >
              View All <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
            {popular.map((test) => {
              const isFree = test.isFreeDemo || getTestAccess?.(test) === 'open';
              const loading = loadingTestId === test.id;
              return (
                <button
                  key={test.id}
                  type="button"
                  disabled={Boolean(loadingTestId)}
                  onClick={() => onStartMock?.(test)}
                  className="relative text-left bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 sm:p-5 pr-10 cursor-pointer hover:shadow-[0_6px_20px_rgba(16,42,67,0.09)] transition-shadow touch-manipulation disabled:opacity-60"
                >
                  {isFree && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#2EE59D] text-[#06351F] text-[11px] font-extrabold tracking-wide">
                      FREE
                    </span>
                  )}
                  <span className="mt-2 block text-[16px] sm:text-[17px] font-bold text-[#102A43] leading-snug">
                    {test.title}
                  </span>
                  <span className="mt-1.5 block text-[13.5px] text-[#5B6570] tabular-nums">
                    {test.totalQuestions} Qs · {test.maxMarks} Marks · {test.durationMinutes} Mins
                    {loading ? ' · Loading…' : ''}
                  </span>
                  <ChevronRight
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A94A0]"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Daily quiz + current affairs */}
        <section aria-label="Daily practice" className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onOpenTab?.('daily-quiz')}
            className="text-left bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 sm:p-5 min-h-[118px] cursor-pointer hover:shadow-[0_6px_20px_rgba(16,42,67,0.09)] transition-shadow touch-manipulation"
          >
            <span className="inline-flex w-11 h-11 rounded-xl items-center justify-center bg-[#FDE8D7] text-[#B34A08]">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="mt-3 block text-[17px] sm:text-[18px] font-bold text-[#102A43]">Daily Quiz</span>
            <span className="mt-1 block text-[13px] sm:text-[14px] text-[#5B6570]">10 Qs · 5 Mins</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenTab?.('current-affairs')}
            className="text-left bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 sm:p-5 min-h-[118px] cursor-pointer hover:shadow-[0_6px_20px_rgba(16,42,67,0.09)] transition-shadow touch-manipulation"
          >
            <span className="inline-flex w-11 h-11 rounded-xl items-center justify-center bg-[#DCEBFA] text-[#102A43]">
              <Newspaper className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="mt-3 block text-[17px] sm:text-[18px] font-bold text-[#102A43]">Current Affairs</span>
            <span className="mt-1 block text-[13px] sm:text-[14px] text-[#5B6570]">Daily GK capsule</span>
          </button>
        </section>

        {/* Pass Pro navy banner */}
        <section
          aria-label="Pass Pro"
          className="relative overflow-hidden rounded-3xl bg-[#0A2438] shadow-[0_10px_30px_rgba(10,36,56,0.25)] p-5 sm:p-8"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#C24E0A]/15"
            aria-hidden="true"
          />
          <div className="relative lg:flex lg:items-center lg:gap-10">
            <div className="flex-1 min-w-0">
              <span className="inline-block px-3 py-1 rounded-full bg-[#F5C6A5] text-[#7A2E06] text-[11px] font-extrabold tracking-widest">
                ALL RRB EXAMS
              </span>
              <h2 className="mt-3 text-[26px] sm:text-[32px] font-bold leading-tight" style={{ color: '#FFFFFF' }}>
                Pass Pro 1 Yr + 6M Free · Pay ₹49 (Was ₹350)
              </h2>
              <ul className="mt-3 space-y-2 text-[14.5px] sm:text-[15.5px] text-white/90">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#2EE59D]" aria-hidden="true" />
                  Unlock all 8,300+ Mock Tests &amp; 21,483+ PYQs
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#2EE59D]" aria-hidden="true" />
                  Detailed bilingual solutions &amp; weak-topic analysis
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-[#2EE59D]" aria-hidden="true" />
                  No auto-debit — pay once, prepare all year
                </li>
              </ul>
            </div>
            <div className="mt-5 lg:mt-0 lg:shrink-0 lg:w-72">
              <Award className="hidden lg:block w-10 h-10 text-[#F5C6A5] mb-3" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onOpenPassPro?.('paid', 'pass_pro_annual')}
                className="w-full min-h-[52px] px-6 rounded-2xl bg-white text-[#102A43] text-[16px] font-bold cursor-pointer hover:bg-[#FFF3EC] transition-colors touch-manipulation"
              >
                Unlock Pass Pro
              </button>
              <button
                type="button"
                onClick={() => onOpenTab?.('pricing')}
                className="mt-2.5 w-full min-h-[44px] px-6 rounded-2xl border border-white/40 text-[14px] font-semibold cursor-pointer hover:bg-white/10 transition-colors touch-manipulation" style={{ color: '#FFFFFF' }}
              >
                View Plans
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
