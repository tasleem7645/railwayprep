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
    accentIcon: 'text-teal-400 bg-teal-500/12 border-teal-500/25',
  },
  {
    id: 'maths',
    image: '/images/notes-maths.webp',
    hubRoute: 'maths',
    subject: 'Maths Mastery Pro',
    badge: 'Smart Board + Labs',
    desc: 'Number System, Percentage, Profit/Loss & SI/CI interactive masterclasses + 2-sec ratio tricks.',
    accentIcon: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25',
  },
  {
    id: 'reasoning',
    image: '/images/notes-reasoning.webp',
    hubRoute: 'shortcuts:reasoning',
    subject: 'Reasoning Mind Maps',
    badge: 'CBT Pattern',
    desc: 'Syllogism 100-50 rules, Coding-Decoding, Mirror & Clock shortcuts with visual infographics.',
    accentIcon: 'text-sky-400 bg-sky-500/12 border-sky-500/25',
  },
  {
    id: 'gk',
    image: '/images/notes-gk.webp',
    hubRoute: 'shortcuts:gk',
    subject: 'Railway Static GK & CA',
    badge: 'High Yield',
    desc: '21 RRB Zones Hub Wheel, Railway History 1853→Kavach timeline, Articles & Vande Bharat updates.',
    accentIcon: 'text-amber-400 bg-amber-500/12 border-amber-500/25',
  },
];

const FEATURE_WALKTHROUGH_SLIDES = [
  {
    id: 'answer-key-matrix',
    image: '/images/slide-answer-key.webp',
    badge: 'PARAMEDICAL 2026 OUT',
    title: 'Paramedical & Digialm Answer Key + ₹10 Gift',
    desc: 'CEN 05/2026 Paramedical ya kisi bhi RRB response sheet URL se raw score, TCS normalization aur shift rank dekhein + ₹10 Wallet Gift paayein.',
    cta: 'Check Paramedical Answer Key',
    route: 'tools/rrb-paramedical-answer-key-calculator',
    icon: FileCheck2,
  },
  {
    id: 'speed-radar',
    image: '/images/slide-cbt-simulator.webp',
    badge: 'PACE ANALYTICS',
    title: 'Per-Question Speed-Trap Radar',
    desc: 'Har test ke baad Superfast Right, Silly Mistakes (<=12s) aur Time-Waster Traps identify karke negative marking kam karein.',
    cta: 'Try Free Shift-1 CBT',
    route: 'mock-tests',
    icon: Gauge,
  },
  {
    id: 'ai-saarthi',
    image: '/images/tool-pyq-radar.webp',
    badge: 'AI DOUBT + PHOTO SOLVER',
    title: 'AI Saarthi & 3-Gear Unseen Predictor',
    desc: 'Photo snap karke step-by-step bilingual explanation aur 5-second shortcut paayein, plus unseen 2026 pattern drills.',
    cta: 'Open AI Photo Doubt',
    route: 'tools/ai-photo-doubt-solver',
    icon: Sparkles,
  },
  {
    id: 'ncert-visual-hub',
    image: '/images/slide-ncert-labs.webp',
    badge: 'SM-2 + VISUAL NOTES',
    title: 'NCERT Visual Labs & Spaced Repetition',
    desc: 'Galat prashn automatic Mistake Notebook (Day 1 → 3 → 7 → 21) me schedule hote hain aur visual notes se revise karein.',
    cta: 'Open Science & Maths Hub',
    route: 'super-coaching',
    icon: BrainCircuit,
  },
];

function isGoalMatch(packKey, selectedGoal = '') {
  const g = String(selectedGoal || '').toLowerCase();
  if (!g) return false;
  if (g.includes('alp') && (packKey === '2026' || packKey === 'cbt2' || packKey === 'cbt2-part-b')) return true;
  if (g.includes('ntpc') && (packKey === 'ntpc-grad-2025' || packKey === 'ntpc-grad-2024' || packKey === 'ntpc-ug-2025')) return true;
  if (g.includes('technician') && packKey === 'tech3-2024') return true;
  if (g.includes('group d') && packKey === 'groupd-2025') return true;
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
      bullets: ['24 Official 100-Q Bilingual Shifts (Mar 2026)', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 5 Sectionals Free'],
    },
    {
      key: '2026',
      image: '/images/track-alp.webp',
      tag: 'TRENDING • SHIFT 1 FREE',
      title: 'RRB ALP 2026 CBT-1 Complete Series',
      totalTests: packCount('2026', (t) => t.examYear !== '2025' && t.exam !== 'RRB ALP 2025' && !t.stage?.includes('CBT-2') && t.examYear !== 'groupd-2025' && t.examYear !== 'ntpc-ug-2025' && t.examYear !== 'ntpc-grad-2025' && t.examYear !== 'ntpc-grad-2024' && t.examYear !== 'tech3-2024'),
      bullets: ['9 Official Full Shifts (75 Qs)', 'Science, Maths & Reasoning Sectionals', 'English & हिंदी Toggle'],
    },
    {
      key: 'groupd-2025',
      image: '/images/track-groupd.webp',
      tag: '48 OFFICIAL SHIFTS',
      title: 'RRB Group D Level-1 (CEN 09/2025) Series',
      totalTests: packCount('groupd-2025', (t) => t.examYear === 'groupd-2025' || t.exam?.includes('Group D')),
      bullets: ['48 Official 100-Q Full Papers', '4 Subject Sectionals Free in Shift 1', 'Expected Cutoff + Live Rank'],
    },
    {
      key: 'tech3-2024',
      image: '/images/track-tech.webp',
      tag: '23 OFFICIAL SHIFTS',
      title: 'RRB Technician Grade III (CEN 02/2024)',
      totalTests: packCount('tech3-2024', (t) => t.examYear === 'tech3-2024' || t.exam?.includes('Technician')),
      bullets: ['23 Official 100-Q Bilingual Shifts', 'Science 40 • Maths 25 • Reas 25 • GA 10', 'Shift 1 + 4 Sectionals Free'],
    },
    {
      key: 'ntpc-grad-2024',
      image: '/images/track-ntpc.webp',
      tag: '47 OFFICIAL SHIFTS',
      title: 'RRB NTPC Graduate (CEN 05/2024) CBT-1',
      totalTests: packCount('ntpc-grad-2024', (t) => t.examYear === 'ntpc-grad-2024' || t.exam?.includes('CEN 05/2024')),
      bullets: ['47 Official 100-Q Bilingual Shifts (Jun 2025)', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 5 Sectionals Free'],
    },
    {
      key: 'ntpc-ug-2025',
      image: '/images/track-ntpc.webp',
      tag: '57 OFFICIAL SHIFTS',
      title: 'RRB NTPC UG 2024 CBT-1 (All 57 Shifts)',
      totalTests: packCount('ntpc-ug-2025', (t) => t.examYear === 'ntpc-ug-2025' || (t.exam?.includes('NTPC') && !t.exam?.includes('Graduate'))),
      bullets: ['57 Official 100-Q Bilingual Shifts', 'GA 40 • Maths 30 • Reasoning 30', 'Shift 1 + 3 Sectionals Free'],
    },
    {
      key: 'cbt2',
      image: '/images/track-alp.webp',
      tag: 'STAGE 2 • PART A',
      title: 'RRB ALP CBT-2 Part A Mock Series',
      totalTests: packCount('cbt2', (t) => (t.examYear === 'cbt2' || t.stage === 'CBT-2') && t.stage !== 'CBT-2 Part B'),
      bullets: ['100 Qs • Basic Science & Engg Included', 'Merit Decider Full Mocks', 'Bilingual Explanations'],
    },
    {
      key: 'cbt2-part-b',
      image: '/images/track-tech.webp',
      tag: '15 TRADES • QUALIFYING',
      title: 'ALP CBT-2 Part B Technical Trades',
      totalTests: packCount('cbt2-part-b', (t) => t.stage === 'CBT-2 Part B' || t.examYear === 'cbt2-part-b'),
      bullets: ['Electrician, Fitter, Mech & 12 More', '75 Technical Qs • 35% Qualifying Gauge', 'Official ITI Syllabus Match'],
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
  const examSeriesPacks = [...rawExamSeriesPacks].sort((a, b) => {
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
    { label: 'Free Quizzes', badge: 'FREE', icon: Zap, color: 'text-amber-400 bg-amber-500/12 border-amber-500/25', onClick: () => onOpenTab('daily-quiz') },
    { label: 'Topic PYQs', badge: '21K+', icon: Search, color: 'text-sky-400 bg-sky-500/12 border-sky-500/25', onClick: () => onOpenTab('pyq-explorer') },
    { label: 'Solved PDFs', badge: 'PDF', icon: FileText, color: 'text-emerald-400 bg-emerald-500/12 border-emerald-500/25', onClick: onOpenPdfModal },
    { label: 'गलती डायरी', badge: 'SM-2', icon: Bookmark, color: 'text-rose-400 bg-rose-500/12 border-rose-500/25', onClick: onOpenMistakes },
    { label: 'Paramedical Key', badge: 'OUT', icon: Calculator, color: 'text-rose-400 bg-rose-500/12 border-rose-500/25', onClick: () => onOpenTab('tools/rrb-paramedical-answer-key-calculator') },
    {
      label: 'Telegram',
      badge: 'LIVE',
      icon: Send,
      color: 'text-sky-400 bg-sky-500/12 border-sky-500/25',
      href: MONETIZATION_CONFIG.community.telegramChannelUrl,
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-14 py-6 sm:py-9">
      {/* 1. Illustrated Horizontal Exam Series Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-4 rounded-full bg-teal-400" />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                Popular Railway Test Series
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Browse official CEN mock tracks tailored for your goal — swipe or use arrows to explore all {totalCatalogCount} tests.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>View All ({totalCatalogCount})</span>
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
                className={`rp-card-editorial h-full rounded-2xl bg-slate-900/80 border overflow-hidden flex flex-col justify-between group ${
                  matchedGoal ? 'border-teal-500/50' : 'border-slate-800/90 hover:border-teal-500/60'
                }`}
              >
                <div>
                  {/* Bespoke Illustrated Card Header */}
                  <div className="rp-keep-dark relative aspect-[16/8] overflow-hidden bg-[#0B1120] border-b border-slate-800/80">
                    <img
                      src={pack.image}
                      alt={pack.title}
                      width="640"
                      height="358"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/30 to-transparent pointer-events-none" />

                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-md border border-white/15 text-teal-300">
                        {matchedGoal ? '★ YOUR GOAL' : pack.tag}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-white bg-slate-950/85 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/15 tabular-nums">
                        {typeof pack.totalTests === 'number' ? `${pack.totalTests} Tests` : pack.totalTests}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug mb-2">
                      {pack.title}
                    </h3>

                    <div className="inline-block text-[10px] font-semibold text-teal-300 bg-teal-500/10 border border-teal-500/20 px-2 py-0.5 rounded mb-3">
                      English + हिंदी • Bilingual CBT Engine
                    </div>

                    <ul className="space-y-1.5 text-[11px] text-slate-300">
                      {pack.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                  <button
                    type="button"
                    onClick={() => (pack.isTabNav ? onOpenTab('pyq-explorer') : onSelectExamTrack(pack.key))}
                    className="rp-press w-full py-2.5 rounded-xl bg-slate-950/80 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border border-teal-500/35 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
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
        <div className="rounded-2xl bg-slate-900/65 border border-slate-800/90 p-3 sm:p-4">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
            {quickActions.map((act) => {
              const Icon = act.icon;
              const inner = (
                <>
                  <span className="relative inline-flex items-center justify-center w-11 h-11 rounded-2xl border transition-transform group-hover:scale-105 mb-1.5 bg-slate-950/80 border-slate-800">
                    <span className={`w-8 h-8 rounded-xl border flex items-center justify-center ${act.color}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="absolute -top-1.5 -right-2 px-1.5 py-0.2 rounded bg-teal-500 text-slate-950 text-[8px] font-extrabold tracking-wide">
                      {act.badge}
                    </span>
                  </span>
                  <span className="text-[11px] font-semibold text-slate-200 group-hover:text-teal-300 text-center leading-tight">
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
                    className="rp-press group flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-800/50 touch-manipulation"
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
                  className="rp-press group flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-800/50 cursor-pointer touch-manipulation"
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
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-4 rounded-full bg-emerald-400" />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                Try Shift-1 Free Without Login
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Launch an authentic bilingual CBT paper in 1 click, or browse all {totalCatalogCount} shifts &amp; sectionals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>All {totalCatalogCount} Tests</span>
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
              savedSession={savedSession}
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
        <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/75 border border-slate-800/90">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-xl bg-teal-500/12 border border-teal-500/25 flex items-center justify-center shrink-0 hidden sm:flex">
              <Layers className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white">
                Explore All {totalCatalogCount} Official Shifts, Sectionals &amp; 15 ITI Trades
              </div>
              <div className="text-xs text-slate-400">
                Filter by Exam Cycle, Date Shift, Trade, or Search keyword in the Test Series Explorer.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('mock-tests')}
            className="rp-cta-primary w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 touch-manipulation"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            <span>Open Full Test Catalog →</span>
          </button>
        </div>
      </section>

      {/* 4. High-Yield Study Notes & Visual Labs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-4 rounded-full bg-amber-400" />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                High-Yield Study Notes &amp; Formula Studio
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Concise NCERT visual science chapters, 2-second maths shortcuts, and Reasoning mind maps.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('super-coaching')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 shrink-0 cursor-pointer"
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
              className="rp-card-editorial rp-press rounded-2xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-teal-500/50 text-left cursor-pointer flex flex-col justify-between group overflow-hidden touch-manipulation"
            >
              <div>
                <div className="rp-keep-dark relative aspect-[16/9] overflow-hidden bg-[#0B1120] border-b border-slate-800/80">
                  <img
                    src={n.image}
                    alt={n.subject}
                    width="768"
                    height="432"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/25 to-transparent pointer-events-none" />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center backdrop-blur-md bg-slate-950/80 ${n.accentIcon}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-950/85 backdrop-blur-md text-teal-300 border border-white/15">
                      {n.badge}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="font-display text-sm sm:text-base font-bold text-white group-hover:text-teal-300 transition-colors mb-1">
                    {n.subject}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{n.desc}</p>
                </div>
              </div>
              <div className="px-4 pb-4 text-[11px] font-bold text-teal-400 flex items-center gap-1">
                <span>Read Visual Notes</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Visual Feature Walkthrough Slider (Real EdTech Product Capabilities) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 heavy-section-deferred">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4 sm:mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1 h-4 rounded-full bg-sky-400" />
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                Built Around Real Railway CBT Workflows
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              End-to-end preparation utilities — from Answer Key normalization &amp; AI Photo Doubt to A-1 Eye &amp; DV checks.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenTab('tools/rrb-medical-eye-test-simulator')}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-teal-300 text-xs font-semibold cursor-pointer transition-colors"
            >
              A-1 Eye Test
            </button>
            <button
              type="button"
              onClick={() => onOpenTab('tools/rrb-document-verification-checker')}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-emerald-300 text-xs font-semibold cursor-pointer transition-colors"
            >
              OBC/EWS DV Checker
            </button>
          </div>
        </div>

        <ProCarouselSlider
          variant="cards"
          ariaLabel="Platform Capabilities Walkthrough Slider"
          items={FEATURE_WALKTHROUGH_SLIDES}
          slideClassName="flex-[0_0_84vw] sm:flex-[0_0_330px] lg:flex-[0_0_calc(50%-8px)]"
          renderItem={(feat) => {
            const Icon = feat.icon;
            return (
              <div className="rp-card-editorial h-full rounded-2xl bg-slate-900/75 border border-slate-800/90 overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-teal-500/45 group">
                <div className="rp-keep-dark sm:col-span-5 relative aspect-[16/9] sm:aspect-auto bg-[#0B1120] overflow-hidden">
                  <img
                    src={feat.image}
                    alt={feat.title}
                    width="640"
                    height="358"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-transparent to-[#0B1120]/40 pointer-events-none" />
                </div>

                <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                        {feat.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug mb-1.5">
                      {feat.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTab(feat.route)}
                    className="mt-4 w-fit text-xs font-bold text-teal-400 hover:text-teal-300 flex items-center gap-1 cursor-pointer"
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
        <div className="rp-card-editorial rounded-3xl bg-slate-900/85 border border-amber-500/35 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="rp-keep-dark lg:col-span-5 relative aspect-[16/9] lg:aspect-auto bg-[#090E1A] overflow-hidden">
            <img
              src="/images/promo-pass-pro.webp"
              alt="RailwayPrep Pass Pro All-Access Membership"
              width="960"
              height="540"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-transparent to-[#0F172A]/80 pointer-events-none" />
            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow">
                PASS PRO • ₹{MONETIZATION_CONFIG.payments.passProPrice}/YR
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                One Pass • All Railway Exams (ALP, NTPC, Group D, Tech &amp; JE)
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight">
                Unlock 1,075+ Official Shift Mocks, 26 Visual Labs &amp; Unlimited A4 PDFs
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Zero auto-renewal. Use coupon <code className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">RAIL10</code> or invite 4 friends for a free 90-day unlock.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-200">
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800">✓ 15 ITI Trade Tests</span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800">✓ 21,483+ PYQ Drills</span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800">✓ 100% Ad-Free Mode</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenPassPro}
                className="rp-cta-amber px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer touch-manipulation"
              >
                <span>Unlock Pass Pro (₹{MONETIZATION_CONFIG.payments.passProPrice})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenTab('pricing')}
                className="rp-press px-4 py-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs cursor-pointer touch-manipulation"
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
