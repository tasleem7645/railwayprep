import React from 'react';
import {
  ArrowRight,
  Zap,
  Search,
  FileText,
  Bookmark,
  Calculator,
  CheckCircle2,
  BookOpen,
  Play,
  Layers,
  Send,
  Sparkles,
  Gauge,
  FileCheck2,
  BrainCircuit,
  Check,
} from 'lucide-react';
import TestCard from './TestCard';
import ProCarouselSlider from './ProCarouselSlider';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

const SUPER_NOTES_PREVIEW = [
  {
    id: 'science',
    image: '/images/notes-science.webp',
    hubRoute: 'ncert',
    subject: 'General Science (NCERT)',
    badge: '26 Visual Chapters',
    desc: "Ohm's Law, Optics, Periodic Table, Vitamins & Human Systems with interactive SVG diagrams.",
    accentIcon: 'text-[#1D6FB8] bg-[#F2F4F7] border-[#DFE3E8]',
  },
  {
    id: 'maths',
    image: '/images/notes-maths.webp',
    hubRoute: 'maths',
    subject: 'Maths Mastery Pro',
    badge: 'Smart Board + Labs',
    desc: 'Number System, Percentage, Profit/Loss & SI/CI interactive masterclasses + 2-sec ratio tricks.',
    accentIcon: 'text-[#1D6FB8] bg-[#F2F4F7] border-[#DFE3E8]',
  },
  {
    id: 'reasoning',
    image: '/images/notes-reasoning.webp',
    hubRoute: 'shortcuts:reasoning',
    subject: 'Reasoning Mind Maps',
    badge: 'CBT Pattern',
    desc: 'Syllogism 100-50 rules, Coding-Decoding, Mirror & Clock shortcuts with visual infographics.',
    accentIcon: 'text-[#1D6FB8] bg-[#F2F4F7] border-[#DFE3E8]',
  },
  {
    id: 'gk',
    image: '/images/notes-gk.webp',
    hubRoute: 'shortcuts:gk',
    subject: 'Railway Static GK & CA',
    badge: 'High Yield',
    desc: '21 RRB Zones Hub Wheel, Railway History 1853→Kavach timeline, Articles & Vande Bharat updates.',
    accentIcon: 'text-[#B34A08] bg-[#FFE8D9] border-[#F5C6A5]',
  },
];

const FEATURE_WALKTHROUGH_SLIDES = [
  {
    id: 'answer-key-matrix',
    image: '/images/slide-answer-key.webp',
    badge: '⚡ PARAMEDICAL 2026 OUT',
    title: 'Paramedical & Digialm Answer Key + ₹10 Gift',
    desc: 'Enter a CEN 05/2026 Paramedical or any RRB response-sheet URL to see your raw score, TCS-normalised marks and shift rank, plus a ₹10 wallet gift.',
    cta: 'Check Paramedical Answer Key',
    route: 'tools/rrb-paramedical-answer-key-calculator',
    icon: FileCheck2,
  },
  {
    id: 'speed-radar',
    image: '/images/slide-cbt-simulator.webp',
    badge: 'PACE ANALYTICS',
    title: 'Per-Question Speed-Trap Radar',
    desc: 'After every test, identify superfast correct answers, silly mistakes (12 seconds or less) and time-waster traps to reduce negative marking.',
    cta: 'Try Free Shift-1 CBT',
    route: 'mock-tests',
    icon: Gauge,
  },
  {
    id: 'ai-saarthi',
    image: '/images/tool-pyq-radar.webp',
    badge: '✨ AI DOUBT + PHOTO SOLVER',
    title: 'AI Saarthi & 3-Gear Unseen Predictor',
    desc: 'Photograph a question for a step-by-step bilingual explanation and a 5-second shortcut, plus unseen 2026-pattern drills.',
    cta: 'Open AI Photo Doubt',
    route: 'tools/ai-photo-doubt-solver',
    icon: Sparkles,
  },
  {
    id: 'ncert-visual-hub',
    image: '/images/slide-ncert-labs.webp',
    badge: 'SM-2 + VISUAL NOTES',
    title: 'NCERT Visual Labs & Spaced Repetition',
    desc: 'Incorrect questions are scheduled automatically in the Mistake Notebook (Day 1, 3, 7 and 21) for revision with visual notes.',
    cta: 'Open Science & Maths Hub',
    route: 'super-coaching',
    icon: BrainCircuit,
  },
];

function isGoalMatch(packKey, selectedGoal = '') {
  const g = String(selectedGoal || '').toLowerCase();
  if (!g) return false;
  if (g.includes('alp') && (packKey === 'alp-2026-cbt1' || packKey === 'alp-cbt2-a' || packKey === 'alp-cbt2-part-b')) return true;
  if (g.includes('ntpc') && (packKey === 'ntpc-grad-2025' || packKey === 'ntpc-grad-2024' || packKey === 'ntpc-ug-2024' || packKey === 'ntpc-ug-2025')) return true;
  if (g.includes('technician') && packKey === 'tech3-2024') return true;
  if (g.includes('group d') && (packKey === 'groupd-2025' || packKey === 'groupd-2024')) return true;
  return false;
}

export default function HomeShowcaseSections({
  railwayTests,
  catalogCounts = null,
  selectedGoal = '',
  onSelectExamTrack,
  onOpenTab,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenMistakes,
  getTestAccess,
  isGuestDemoTest,
  savedSession,
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId,
}) {
  const countByYear = (fn) => railwayTests.filter(fn).length;
  const totalCatalogCount =
    railwayTests.length >= 100 ? railwayTests.length : (catalogCounts?.total || railwayTests.length);
  const packCount = (key, fn) =>
    railwayTests.length >= 100 ? countByYear(fn) : (catalogCounts?.[key] ?? countByYear(fn));

  const rawExamSeriesPacks = [
    {
      key: 'ntpc-grad-2025',
      image: '/images/track-ntpc.webp',
      tag: 'LATEST • 24 SHIFTS',
      title: 'RRB NTPC Graduate (CEN 06/2025) CBT-1',
      totalTests: packCount('ntpc-grad-2025', (t) => t.examYear === 'ntpc-grad-2025' || t.exam?.includes('CEN 06/2025')),
      bullets: ['24 Official 100-Q Bilingual Shifts • Held in Mar 2026', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 5 Sectionals Free'],
    },
    {
      key: 'alp-2026-cbt1',
      image: '/images/track-alp.webp',
      tag: 'FREE WITH SIGNUP',
      title: 'RRB ALP 2026 CBT-1 (CEN 01/2026) Series',
      totalTests: packCount('alp-2026-cbt1', (t) => t.examYear === 'alp-2026-cbt1'),
      bullets: ['9 Official Full Shifts (75 Qs) • Held in Nov 2026', 'Science, Maths & Reasoning Sectionals', 'English & हिंदी Toggle'],
    },
    {
      key: 'groupd-2025',
      image: '/images/track-groupd.webp',
      tag: '48 OFFICIAL SHIFTS',
      title: 'RRB Group D Level-1 (CEN 09/2025) Series',
      totalTests: packCount('groupd-2025', (t) => t.examYear === 'groupd-2025'),
      bullets: ['48 Official 100-Q Full Papers • Held in Aug 2026', '4 Subject Sectionals Free in Shift 1', 'Expected Cutoff + Live Rank'],
    },
    {
      key: 'groupd-2024',
      image: '/images/track-groupd.webp',
      tag: '101 OFFICIAL SHIFTS',
      title: 'RRB Group D Level-1 (CEN 08/2024) Series',
      totalTests: packCount('groupd-2024', (t) => t.examYear === 'groupd-2024'),
      bullets: ['101 Official 100-Q Full Papers (Nov 2025–Feb 2026)', 'Sectionals + Chapter-wise Sets', 'Shifts 1–3 Free with Signup'],
    },
    {
      key: 'tech3-2024',
      image: '/images/track-tech.webp',
      tag: '23 OFFICIAL SHIFTS',
      title: 'RRB Technician Grade III (CEN 02/2024)',
      totalTests: packCount('tech3-2024', (t) => t.examYear === 'tech3-2024' || t.exam?.includes('Technician')),
      bullets: ['23 Official 100-Q Bilingual Shifts • Held in Dec 2024', 'Science 40 • Maths 25 • Reas 25 • GA 10', 'Shift 1 + 4 Sectionals Free'],
    },
    {
      key: 'ntpc-grad-2024',
      image: '/images/track-ntpc.webp',
      tag: '47 OFFICIAL SHIFTS',
      title: 'RRB NTPC Graduate (CEN 05/2024) CBT-1',
      totalTests: packCount('ntpc-grad-2024', (t) => t.examYear === 'ntpc-grad-2024' || t.exam?.includes('CEN 05/2024')),
      bullets: ['47 Official 100-Q Bilingual Shifts • Held in Jun 2025', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 5 Sectionals Free'],
    },
    {
      key: 'ntpc-ug-2024',
      image: '/images/track-ntpc.webp',
      tag: '57 OFFICIAL SHIFTS',
      title: 'RRB NTPC UG 2024 (CEN 06/2024) CBT-1',
      totalTests: packCount('ntpc-ug-2024', (t) => t.examYear === 'ntpc-ug-2024'),
      bullets: ['57 Official 100-Q Bilingual Shifts • Held in Aug–Sep 2025', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 3 Sectionals Free'],
    },
    {
      key: 'ntpc-ug-2025',
      image: '/images/track-ntpc.webp',
      tag: '32 OFFICIAL SHIFTS',
      title: 'RRB NTPC UG 2025 (CEN 07/2025) CBT-1',
      totalTests: packCount('ntpc-ug-2025', (t) => t.examYear === 'ntpc-ug-2025'),
      bullets: ['32 Official 100-Q Bilingual Shifts • Held in May–Jun 2026', 'GA 40 • Maths 30 • Reasoning 30 + 33 Chapter-wise', 'Shift 1 + 5 Sectionals Free'],
    },
    {
      key: 'alp-cbt2-a',
      image: '/images/track-alp.webp',
      tag: 'STAGE 2 • PART A',
      title: 'RRB ALP CBT-2 Part A (CEN 01/2025 & 01/2024)',
      totalTests: packCount('alp-cbt2-a', (t) => t.examYear === 'alp-2025-cbt2' || t.examYear === 'alp-2024-cbt2'),
      bullets: ['100 Qs • Held in Jul 2026 & May 2025', 'Merit Decider Full Mocks', 'Bilingual Explanations'],
    },
    {
      key: 'alp-cbt2-part-b',
      image: '/images/track-tech.webp',
      tag: '15 TRADES • QUALIFYING',
      title: 'ALP CBT-2 Part B Trades (CEN 01/2025 & 01/2024)',
      totalTests: packCount('alp-cbt2-part-b', (t) => t.category === 'cbt2-part-b'),
      bullets: ['Electrician, Fitter, Mech & 12 More', '75 Technical Qs • 35% Qualifying Gauge', 'Held in Jul 2026 & May 2025 • Chapter-wise Sets'],
    },
    {
      key: 'pyq-explorer',
      isTabNav: true,
      image: '/images/track-pyq.webp',
      tag: '5-LEVEL TOPIC DRILL',
      title: 'Topic-Wise PYQ Bank & Instant CBT',
      totalTests: '21,483+ Qs',
      bullets: ['Exam → Year → Subject → Chapter → Topic', 'Instant Custom 10/15/25 Q Mini CBT', 'Bookmark & Accuracy Tracking'],
    },
  ];

  // Prioritize packs matching the student's selected target exam
  const examSeriesPacks = rawExamSeriesPacks
    // Group D 2024 pack appears only once its tests are actually in the catalog.
    .filter((pack) => pack.key !== 'groupd-2024' || Number(pack.totalTests) > 0)
    .sort((a, b) => {
      const am = isGoalMatch(a.key, selectedGoal) ? 1 : 0;
      const bm = isGoalMatch(b.key, selectedGoal) ? 1 : 0;
      return bm - am;
    });

  const featuredDemos = [
    railwayTests.find((t) => t.examYear === 'ntpc-grad-2025' && t.category !== 'sectional' && isGuestDemoTest(t)),
    railwayTests.find((t) => t.examYear === 'ntpc-grad-2024' && t.category !== 'sectional' && isGuestDemoTest(t)),
    railwayTests.find((t) => t.examYear === 'tech3-2024' && t.category !== 'sectional' && isGuestDemoTest(t)),
    railwayTests.find((t) => t.id === 'rrb-alp-shift-1') || railwayTests[0],
    railwayTests.find((t) => t.examYear === 'groupd-2025' && t.category !== 'sectional' && isGuestDemoTest(t)),
  ].filter(Boolean);

  const quickActions = [
    { label: 'Free Quizzes', badge: '✨ NEW', icon: Zap, color: 'text-[#B34A08] bg-[#FFE8D9] border-[#F5C6A5]', onClick: () => onOpenTab('daily-quiz') },
    { label: 'Topic PYQs', badge: '⚡ 21K+', icon: Search, color: 'text-[#1D6FB8] bg-[#E3EEF9] border-[#B9D2EA]', onClick: () => onOpenTab('pyq-explorer') },
    { label: 'Solved PDFs', badge: 'PDF', icon: FileText, color: 'text-[#1E7A46] bg-[#E2F2E8] border-[#A9D6BC]', onClick: onOpenPdfModal },
    { label: 'गलती डायरी', badge: 'SM-2', icon: Bookmark, color: 'text-[#9A6200] bg-[#FFF1D6] border-[#F0D29A]', onClick: onOpenMistakes },
    { label: 'Paramedical Key', badge: '⚡ OUT', icon: Calculator, color: 'text-[#6D4FC2] bg-[#ECE7FA] border-[#CFC3F2]', onClick: () => onOpenTab('tools/rrb-paramedical-answer-key-calculator') },
    {
      label: 'Telegram',
      badge: 'JOIN',
      icon: Send,
      color: 'text-[#0E7C9B] bg-[#E0F2F7] border-[#A8D8E8]',
      href: MONETIZATION_CONFIG.community.telegramChannelUrl,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 py-6 sm:py-8">
      {/* 1. Illustrated Horizontal Exam Series Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-[3px] h-4 rounded-sm bg-[#C24E0A]" />
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
                Popular Railway Test Series
              </h2>
            </div>
            <p className="text-xs text-[#5B6570] mt-0.5">
              Browse official CEN mock tracks tailored for your goal — swipe or use arrows to explore all 8,300+ tests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="min-h-[36px] text-xs font-bold text-[#1D6FB8] flex items-center gap-1 shrink-0 cursor-pointer text-right"
          >
            <span>View All (8,300+)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <ProCarouselSlider
          variant="cards"
          ariaLabel="Railway Exam Test Series Carousel"
          items={examSeriesPacks}
          slideClassName="flex-[0_0_82vw] sm:flex-[0_0_320px] lg:flex-[0_0_calc(33.333%-11px)]"
          renderItem={(pack) => {
            const matchedGoal = isGoalMatch(pack.key, selectedGoal);
            return (
              <div
                className={`rp-card-lift relative h-full rounded-xl bg-white dark:bg-[#141822] overflow-hidden flex flex-col justify-between group border ${
                  matchedGoal ? 'border-[#C24E0A]' : 'border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE]'
                }`}
              >
                <div>
                  {/* Bespoke Illustrated Card Header */}
                  <div className="relative aspect-[16/8] overflow-hidden bg-[#F2F4F7] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                    <img
                      src={pack.image}
                      alt=""
                      aria-hidden="true"
                      width="640"
                      height="358"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />

                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white dark:bg-[#141822]  border border-[#DFE3E8] dark:border-[#252B3B] text-[#1D6FB8]">
                        {matchedGoal ? 'YOUR GOAL' : pack.tag}
                      </span>
                      <span className="text-[11px] font-mono font-semibold text-[#102A43] dark:text-[#F8FAFC] bg-white dark:bg-[#141822]  px-2.5 py-0.5 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] tabular-nums">
                        {typeof pack.totalTests === 'number' ? `${pack.totalTests} Tests` : pack.totalTests}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-[#102A43] leading-snug mb-2">
                      {pack.title}
                    </h3>

                    <div className="inline-block text-[10px] font-semibold text-[#1D6FB8] bg-[#F2F4F7] border border-[#DFE3E8] px-2 py-0.5 rounded mb-3">
                      English + हिंदी • Bilingual CBT Engine
                    </div>

                    <ul className="space-y-1.5 text-xs text-[#3D4A57]">
                      {pack.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0" />
                          <span className="min-w-0 break-words">{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => (pack.isTabNav ? onOpenTab('pyq-explorer') : onSelectExamTrack(pack.key))}
                    className="rp-press w-full py-2.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] text-[#1D6FB8] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation after:absolute after:inset-0 after:content-['']"
                  >
                    <span>{pack.isTabNav ? 'Explore Topic PYQs' : 'Open Test Series'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          }}
        />
      </section>

      {/* 2. Quick Utility Launchpad */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-3">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
            {quickActions.map((act) => {
              const Icon = act.icon;
              const inner = (
                <>
                  <span className={`relative inline-flex items-center justify-center w-12 h-12 rounded-lg border mb-1.5 ${act.color}`}>
                      <Icon className="w-5 h-5" />
                    <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded bg-[#102A43] text-white text-[10px] font-semibold tracking-wide">
                      {act.badge}
                    </span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#1C2733] group-hover:text-[#1D6FB8] text-center leading-tight break-words max-w-full">
                    {act.label}
                  </span>
                </>
              );

              if (act.href) {
                return (
                  <a
                    key={act.label}
                    href={act.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rp-press group flex flex-col items-center justify-center p-2 rounded-md hover:bg-[#F2F4F7] touch-manipulation"
                  >
                    {inner}
                  </a>
                );
              }
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={act.onClick}
                  className="rp-press group flex flex-col items-center justify-center p-2 rounded-md hover:bg-[#F2F4F7] cursor-pointer touch-manipulation"
                >
                  {inner}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Free Shift-1 Quick Launch Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-[3px] h-4 rounded-sm bg-[#C24E0A]" />
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
                Try Shift-1 Free with Signup
              </h2>
            </div>
            <p className="text-xs text-[#5B6570] mt-0.5">
              Launch an authentic bilingual CBT paper in 1 click, or browse all 8,300+ shifts &amp; sectionals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="min-h-[36px] text-xs font-bold text-[#1D6FB8] flex items-center gap-1 shrink-0 cursor-pointer text-right"
          >
            <span>All 8,300+ Tests</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <ProCarouselSlider
          variant="cards"
          ariaLabel="Free Shift 1 Mock Tests Carousel"
          items={featuredDemos}
          slideClassName="flex-[0_0_84vw] sm:flex-[0_0_320px] md:flex-[0_0_calc(50%-8px)] lg:flex-[0_0_calc(25%-12px)]"
          renderItem={(test) => (
            <TestCard
              test={test}
              compact
              accessStatus={getTestAccess(test)}
              isGuestDemo={isGuestDemoTest(test)}
              savedSession={savedSessions.find((x) => x.testId === test.id) || null}
              attemptSummary={attemptSummaries[test.id]}
              loadingTestId={loadingTestId}
              onStartMock={onStartMock}
              onResumeTest={onResumeTest}
              onDiscardSavedSession={onDiscardSavedSession}
              onViewAttemptResult={onViewAttemptResult}
              onOpenPassPro={onOpenPassPro}
            />
          )}
        />

        {/* Catalog Action Bar */}
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-lg bg-white dark:bg-[#141822] border shadow-[0_1px_2px_rgba(16,42,67,0.06)] border-[#DFE3E8] dark:border-[#252B3B]">
          <button type="button" onClick={() => onOpenTab('mock-tests')} className="flex items-center gap-3 text-center sm:text-left cursor-pointer">
            <div className="w-10 h-10 rounded-md bg-[#F2F4F7] border border-[#DFE3E8] flex items-center justify-center shrink-0 hidden sm:flex">
              <Layers className="w-5 h-5 text-[#1D6FB8]" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#102A43]">
                Explore All 8,300+ Official Shifts, Sectionals &amp; 15 ITI Trades
              </div>
              <div className="text-xs text-[#5B6570] mt-0.5">
                Filter by Exam Cycle, Date Shift, Trade, or Search keyword in the Test Series Explorer.
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0 touch-manipulation text-center"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Open Full Test Catalog →</span>
          </button>
        </div>
      </section>

      {/* 4. High-Yield Study Notes & Visual Labs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-[3px] h-4 rounded-sm bg-[#C24E0A]" />
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
                High-Yield Study Notes &amp; Formula Studio
              </h2>
            </div>
            <p className="text-xs text-[#5B6570] mt-0.5">
              Concise NCERT visual science chapters, 2-second maths shortcuts, and Reasoning mind maps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('super-coaching')}
            className="text-xs font-bold text-[#B34A08] hover:text-[#102A43] flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Open Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUPER_NOTES_PREVIEW.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onOpenTab('super-coaching', n.hubRoute)}
              className="rp-card-lift rp-press rounded-xl bg-white dark:bg-[#141822] hover:bg-white dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155] text-left cursor-pointer flex flex-col justify-between group overflow-hidden touch-manipulation"
            >
              <div>
                <div className="relative aspect-[16/9] overflow-hidden bg-[#F2F4F7] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                  <img
                    src={n.image}
                    alt=""
                    aria-hidden="true"
                    width="768"
                    height="432"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center  bg-[#F2F4F7] ${n.accentIcon}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white dark:bg-[#141822]  text-[#1D6FB8] border border-[#DFE3E8] dark:border-[#252B3B]">
                      {n.badge}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-sm font-semibold text-[#102A43] group-hover:text-[#1D6FB8] transition-colors mb-1">
                    {n.subject}
                  </div>
                  <p className="text-[13px] text-[#5B6570] leading-5 line-clamp-2">{n.desc}</p>
                </div>
              </div>
              <div className="px-4 pb-4 text-[11px] font-bold text-[#1D6FB8] flex items-center gap-1">
                <span>Read Visual Notes</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Visual Feature Walkthrough Slider (Real EdTech Product Capabilities) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 heavy-section-deferred">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-[3px] h-4 rounded-sm bg-[#C24E0A]" />
              <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
                Built Around Real Railway CBT Workflows
              </h2>
            </div>
            <p className="text-xs text-[#5B6570] mt-0.5">
              End-to-end preparation utilities — from Answer Key normalization &amp; AI Photo Doubt to A-1 Eye &amp; DV checks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenTab('tools/rrb-medical-eye-test-simulator')}
              className="px-3 py-1.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155] text-[#1D6FB8] text-xs font-semibold cursor-pointer transition-colors"
            >
              A-1 Eye Test
            </button>
            <button
              type="button"
              onClick={() => onOpenTab('tools/rrb-document-verification-checker')}
              className="px-3 py-1.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155] text-[#1D6FB8] text-xs font-semibold cursor-pointer transition-colors"
            >
              OBC/EWS DV Checker
            </button>
          </div>
        </div>

        <ProCarouselSlider
          variant="cards"
          ariaLabel="Platform Capabilities Walkthrough Slider"
          items={FEATURE_WALKTHROUGH_SLIDES}
          slideClassName="flex-[0_0_84vw] sm:flex-[0_0_420px] md:flex-[0_0_calc(50%-8px)]"
          renderItem={(feat) => {
            const Icon = feat.icon;
            return (
              <div className={`relative h-full rounded-lg bg-white dark:bg-[#141822] shadow-[0_1px_2px_rgba(16,42,67,0.06)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 group ${feat.id === 'answer-key-matrix' ? 'border border-l-[6px] border-[#F0C9A8] dark:border-[#252B3B] border-l-[#B42318] bg-[#FFF7EF]' : 'border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155]'}`}>
                <div className="lg:col-span-5 relative aspect-[16/9] lg:aspect-auto bg-[#F2F4F7] overflow-hidden">
                  <img
                    src={feat.image}
                    alt=""
                    aria-hidden="true"
                    width="640"
                    height="358"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover "
                  />
                </div>

                <div className="lg:col-span-7 p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-3.5 h-3.5 text-[#1D6FB8] shrink-0" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1D6FB8]">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-bold text-[#102A43] leading-snug mb-1.5 break-words">
                      {feat.title}
                    </h3>
                    <p className="text-[13px] text-[#5B6570] leading-5 break-words">
                      {feat.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTab(feat.route)}
                    className={feat.id === 'answer-key-matrix'
                      ? 'mt-4 w-full lg:w-fit min-h-[44px] justify-center px-4 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[13px] font-bold flex items-center gap-1.5 cursor-pointer text-center after:absolute after:inset-0 after:content-[\'\']'
                      : 'mt-4 w-fit min-h-[36px] text-xs font-bold text-[#1D6FB8] flex items-center gap-1 cursor-pointer after:absolute after:inset-0 after:content-[\'\']'}
                  >
                    <span>{feat.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            );
          }}
        />
      </section>

      {/* 6. Pass Pro VIP EdTech Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 heavy-section-deferred">
        <div className="relative rounded-lg bg-[#FFF7EF] border border-l-[6px] shadow-[0_2px_8px_rgba(16,42,67,0.10)] border-[#F0C9A8] border-l-[#C24E0A] overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 relative aspect-[16/9] md:aspect-auto bg-[#F2F4F7] overflow-hidden">
            <img
              src="/images/promo-pass-pro.webp"
              alt="RailwayPrep Pass Pro all-access membership for railway exam preparation"
              width="960"
              height="540"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#102A43] text-white text-[10px] font-semibold uppercase tracking-wider">
                PASS PRO • 1 YR + 6M FREE • Pay ₹{MONETIZATION_CONFIG.payments.passProPayablePrice || 49}
              </span>
            </div>
          </div>

          <div className="md:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B34A08]">
                One Pass • All Railway Exams (ALP, NTPC, Group D, Tech &amp; JE)
              </div>
              <h3 className="text-[18px] sm:text-[20px] font-semibold text-[#102A43] leading-tight">
                Unlock 8,300+ Official Shift Mocks &amp; 26 Visual Labs — All PYQ PDFs Free, No Login
              </h3>
              <p className="text-[13.5px] text-[#3D4A57] leading-6">
                Zero auto-renewal. Use coupon <code className="px-1.5 py-0.5 rounded bg-[#F2F4F7] border border-[#DFE3E8] text-[#102A43] font-semibold">RAIL10</code> or refer a friend who buys Pass Pro for a free 3-month Pass.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#1C2733]">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F2F4F7] border border-[#DFE3E8]"><Check className="w-3.5 h-3.5 text-[#1E7A46]" />15 ITI Trade Tests</span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F2F4F7] border border-[#DFE3E8]"><Check className="w-3.5 h-3.5 text-[#1E7A46]" />21,483+ PYQ Drills</span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#F2F4F7] border border-[#DFE3E8]"><Check className="w-3.5 h-3.5 text-[#1E7A46]" />100% Ad-Free Mode</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenPassPro}
                className="min-h-[48px] justify-center px-5 py-2.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[13px] sm:text-sm flex items-center gap-1.5 cursor-pointer touch-manipulation text-center after:absolute after:inset-0 after:content-['']"
              >
                <span>Unlock 18M Pass Pro (Pay ₹{MONETIZATION_CONFIG.payments.passProPayablePrice || 49})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('pricing')}
                className="rp-press relative z-10 min-h-[44px] px-4 py-2.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#FFF3EC] dark:hover:bg-[#1B2230] border border-[#C3CCD4] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-xs cursor-pointer touch-manipulation text-center"
              >
                Compare All 3 Plans
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
