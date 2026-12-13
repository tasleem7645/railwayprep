import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  EXAM_CATALOG_DEFS,
  MODE_LABELS,
  SECTION_LABELS,
  UPCOMING_SYLLABUS_EXAMS,
  buildAnnotatedCatalog,
  getExamCatalogStats,
  normalizeSelection,
} from '../utils/testSeriesHierarchy';
import ContinueTestsSection from './ContinueTestsSection';
import NestedSubjectDrillPanel from './NestedSubjectDrillPanel';

const PAGE_SIZE = 24;

function extractTradeLabel(test) {
  if (!test) return 'Trade Paper';
  if (test.tradeName) return test.tradeName;
  const m = String(test.exam || '').match(/\(([^)]+)\)/);
  if (m?.[1]) return m[1];
  return test.tradeType || 'Trade Paper';
}

export default function TestSeriesExplorer({
  railwayTests = [],
  selection = null,
  onChangeSelection,
  getTestAccess,
  isGuestDemoTest,
  savedSession = null,
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId = null,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenCbatSimulator,
  onOpenSyllabus,
  onOpenNcertNotes,
  onStartTopicQuiz,
  onNavigateTab = null,
  lang = 'hi',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState('all'); // 'all' | 'free' | 'attempted'
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const currentSel = useMemo(() => normalizeSelection(selection), [selection]);
  const updateSel = (patch) => {
    const next = normalizeSelection({ ...currentSel, ...patch });
    onChangeSelection?.(next);
  };

  const annotatedTests = useMemo(() => buildAnnotatedCatalog(railwayTests), [railwayTests]);
  const examStats = useMemo(() => getExamCatalogStats(annotatedTests), [annotatedTests]);

  const activeExam = useMemo(
    () => EXAM_CATALOG_DEFS.find((e) => e.key === currentSel.examKey) || EXAM_CATALOG_DEFS[0],
    [currentSel.examKey]
  );
  const activeStage = useMemo(
    () => activeExam.stages.find((s) => s.key === currentSel.cbtKey) || activeExam.stages[0],
    [activeExam, currentSel.cbtKey]
  );

  // Reset search/pagination when switching exam/stage/year/mode
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [currentSel.examKey, currentSel.cbtKey, currentSel.yearKey, currentSel.modeKey, currentSel.sectionKey, currentSel.tradeKey, accessFilter, searchQuery]);

  // Saved session lookup per test
  const savedById = useMemo(() => {
    const map = {};
    const list = Array.isArray(savedSessions) && savedSessions.length > 0
      ? savedSessions
      : savedSession ? [savedSession] : [];
    for (const s of list) {
      if (s?.testId) map[s.testId] = s;
    }
    return map;
  }, [savedSessions, savedSession]);

  // All tests belonging to the selected Exam + Stage
  const examTests = useMemo(
    () => annotatedTests.filter((t) => t.meta?.examKey === activeExam.key),
    [annotatedTests, activeExam.key]
  );

  const stageTests = useMemo(() => {
    if (activeStage?.isInteractiveCbat) return [];
    return examTests.filter((t) => t.meta?.cbtKey === activeStage.key);
  }, [examTests, activeStage]);

  // Year pills strictly relevant to the current Stage (plus All Years when >1 year has tests)
  const yearOptionsForStage = useMemo(() => {
    const opts = activeExam.years.filter((yr) => {
      if (yr.key === 'all') return false;
      return stageTests.some((t) => t.meta?.yearKey === yr.key);
    });
    if (opts.length > 1) {
      return [activeExam.years.find((y) => y.key === 'all') || { key: 'all', label: 'All Years', shortLabel: 'All Years' }, ...opts];
    }
    return opts.length ? opts : activeExam.years.filter((y) => y.key !== 'all');
  }, [activeExam.years, stageTests]);

  const effectiveYearKey = useMemo(() => {
    if (yearOptionsForStage.some((y) => y.key === currentSel.yearKey)) return currentSel.yearKey;
    return yearOptionsForStage[0]?.key || 'all';
  }, [yearOptionsForStage, currentSel.yearKey]);

  const yearFilteredTests = useMemo(() => {
    if (effectiveYearKey === 'all') return stageTests;
    return stageTests.filter((t) => t.meta?.yearKey === effectiveYearKey);
  }, [stageTests, effectiveYearKey]);

  // Available trades inside CBT-2 Part B
  const tradeOptions = useMemo(() => {
    if (!activeStage?.isTradeStage) return [];
    const counts = new Map();
    for (const t of yearFilteredTests) {
      const k = t.tradeType || t.meta?.sectionKey || 'trade';
      const label = extractTradeLabel(t);
      const prev = counts.get(k);
      counts.set(k, { key: k, label, count: (prev?.count || 0) + 1 });
    }
    return Array.from(counts.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [activeStage, yearFilteredTests]);

  // Available sections when Sectional mode is chosen
  const sectionOptions = useMemo(() => {
    const counts = {};
    for (const t of yearFilteredTests) {
      if (t.meta?.modeKey !== 'sectional') continue;
      const sk = t.meta?.sectionKey || 'general';
      counts[sk] = (counts[sk] || 0) + 1;
    }
    return Object.entries(counts).map(([key, count]) => ({
      key,
      label: SECTION_LABELS[key] || key,
      count,
    }));
  }, [yearFilteredTests]);

  // Counts for Mode pills
  const modeCounts = useMemo(() => {
    const full = yearFilteredTests.filter((t) => t.meta?.modeKey === 'full').length;
    const sectional = yearFilteredTests.filter((t) => t.meta?.modeKey === 'sectional').length;
    return {
      all: yearFilteredTests.length,
      full,
      sectional,
    };
  }, [yearFilteredTests]);

  // Final filtered test list
  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return yearFilteredTests.filter((t) => {
      if (currentSel.modeKey === 'full' && t.meta?.modeKey !== 'full') return false;
      if (currentSel.modeKey === 'sectional' && t.meta?.modeKey !== 'sectional') return false;
      if (currentSel.modeKey === 'sectional' && currentSel.sectionKey && t.meta?.sectionKey !== currentSel.sectionKey) {
        return false;
      }
      if (activeStage?.isTradeStage && currentSel.tradeKey) {
        const k = t.tradeType || t.meta?.sectionKey;
        if (k !== currentSel.tradeKey) return false;
      }
      if (accessFilter === 'free') {
        const access = getTestAccess ? getTestAccess(t) : 'open';
        if (access !== 'open' && !isGuestDemoTest?.(t)) return false;
      } else if (accessFilter === 'attempted') {
        if (!attemptSummaries?.[t.id]) return false;
      }
      if (q) {
        const hay = `${t.title || ''} ${t.shiftDate || ''} ${t.shiftName || ''} ${t.exam || ''} ${extractTradeLabel(t)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [yearFilteredTests, currentSel.modeKey, currentSel.sectionKey, currentSel.tradeKey, activeStage, accessFilter, searchQuery, getTestAccess, isGuestDemoTest, attemptSummaries]);

  const displayedTests = useMemo(
    () => filteredTests.slice(0, visibleCount),
    [filteredTests, visibleCount]
  );

  const openRoute = (tab) => {
    if (onNavigateTab) {
      onNavigateTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'tools/alp-cbat-psycho-test') {
      onOpenCbatSimulator?.();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5 text-[#1C2733]">
      {/* Page Header: Clear, Sober, Direct */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-[#E3EAF2]">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#102A43] tracking-tight leading-tight">
            Railway CBT Test Series
          </h1>
          <p className="mt-1 text-[13.5px] sm:text-sm text-[#5B6570]">
            Select your exam, choose the exact CBT stage &amp; year cycle, and start Full or Sectional papers immediately in {lang === 'hi' ? 'Hindi & English' : 'English & Hindi'}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onNavigateTab && (
            <>
              <button
                type="button"
                onClick={() => openRoute('pyq-explorer')}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white border border-[#DFE3E8] hover:border-[#1D6FB8]/50 text-[#102A43] text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#1D6FB8]" aria-hidden="true" />
                PYQ Bank (21,483+)
              </button>
              <button
                type="button"
                onClick={() => openRoute('tools/rrb-answer-key-calculator')}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#FFF7EF] border border-[#F0C9A8] hover:border-[#C24E0A] text-[#B34A08] text-xs sm:text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Answer Key Checker
              </button>
            </>
          )}
        </div>
      </div>

      {/* Saved / In-Progress Resume Banner (only shows if user has active attempt) */}
      <ContinueTestsSection
        savedSessions={savedSessions}
        railwayTests={railwayTests}
        onResume={onResumeTest}
        onDiscard={onDiscardSavedSession}
        loadingTestId={loadingTestId}
      />

      {/* Step 1: Persistent Exam Tabs Bar (1-click switching across all 5 RRB Exams) */}
      <section aria-label="Select Railway Exam">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {EXAM_CATALOG_DEFS.map((exam) => {
            const active = exam.key === activeExam.key;
            const st = examStats[exam.key];
            const totalCount = exam.key === 'alp' && st ? `${st.total}+` : `${st?.total || 0}`;
            return (
              <button
                key={exam.key}
                type="button"
                aria-pressed={active}
                onClick={() => updateSel({
                  examKey: exam.key,
                  yearKey: exam.years[0]?.key || 'all',
                  cbtKey: exam.stages[0]?.key || 'cbt1',
                  modeKey: 'all',
                  sectionKey: null,
                  tradeKey: null,
                })}
                className={`text-left rounded-xl px-3.5 py-3 border transition-colors cursor-pointer touch-manipulation ${
                  active
                    ? 'bg-[#102A43] text-white border-[#102A43] rp-keep-dark shadow-sm'
                    : 'bg-white text-[#102A43] border-[#DFE3E8] hover:border-[#BFD9F2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[14px] sm:text-[15px] font-extrabold leading-tight ${active ? 'text-white' : 'text-[#102A43]'}`}>
                    {exam.title}
                  </span>
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                    active ? 'bg-white/15 text-white' : 'bg-[#EEF5FC] text-[#1D6FB8]'
                  }`}>
                    {totalCount}
                  </span>
                </div>
                <span className={`mt-1 block text-[11px] leading-snug truncate ${active ? 'text-slate-300' : 'text-[#68707A]'}`}>
                  {exam.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Clean Linear Filter Box for Selected Exam -> Stage -> Format -> Year */}
      <section
        aria-label={`${activeExam.fullTitle} test stages and filters`}
        className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-4 sm:p-5 space-y-4"
      >
        {/* Selected Exam Info Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#EDF2F7]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">
                {activeExam.fullTitle}
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-[#F2F6FA] border border-[#E1E9F1] text-[11px] font-bold text-[#33506E]">
                {activeExam.badge}
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-[13px] text-[#5B6570]">
              {activeExam.sublabel}
            </p>
          </div>
          {onOpenSyllabus && (
            <button
              type="button"
              onClick={() => onOpenSyllabus()}
              className="self-start sm:self-center text-xs font-bold text-[#1D6FB8] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" /> Exam Syllabus &amp; Pattern
            </button>
          )}
        </div>

        {/* Stage Selector (e.g. ALP: CBT-1 | CBT-2 Part A | CBT-2 Part B | CBAT) */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#68707A]">
            1. Exam Stage
          </p>
          <div className="flex flex-wrap gap-2">
            {activeExam.stages.map((st) => {
              const selected = st.key === activeStage.key;
              const stCount = examStats[activeExam.key]?.byStage?.[st.key]?.total;
              return (
                <button
                  key={st.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateSel({
                    cbtKey: st.key,
                    modeKey: 'all',
                    sectionKey: null,
                    tradeKey: null,
                  })}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left transition-colors cursor-pointer touch-manipulation flex items-center gap-2 ${
                    selected
                      ? 'bg-[#FFF3EC] border-[#C24E0A] text-[#102A43] ring-1 ring-[#C24E0A]/30'
                      : 'bg-[#F8FAFC] border-[#DFE3E8] text-[#33475C] hover:border-[#BFD9F2]'
                  }`}
                >
                  <span className="text-[13.5px] font-extrabold">{st.label}</span>
                  {st.isInteractiveCbat ? (
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${selected ? 'bg-[#C24E0A] text-white' : 'bg-[#E7F8EE] text-[#14532D]'}`}>
                      5 Batteries
                    </span>
                  ) : (
                    <span className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums ${selected ? 'bg-[#C24E0A] text-white' : 'bg-white border border-[#DFE3E8] text-[#5B6570]'}`}>
                      {stCount ?? 0}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {activeStage && (
            <p className="text-xs text-[#5B6570]">
              <strong className="text-[#102A43]">{activeStage.fullLabel}:</strong> {activeStage.meta}
            </p>
          )}
        </div>

        {/* Non-CBAT Stages: Format + Year + Search */}
        {!activeStage?.isInteractiveCbat && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* Test Format Selector */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#68707A]">
                2. Test Format
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(activeStage?.modes || ['all', 'full', 'sectional']).map((mk) => {
                  const selected = currentSel.modeKey === mk;
                  let countBadge = null;
                  if (mk === 'all') countBadge = modeCounts.all;
                  if (mk === 'full') countBadge = modeCounts.full;
                  if (mk === 'sectional') countBadge = modeCounts.sectional;
                  if (mk === 'sectional' && modeCounts.sectional === 0) return null;
                  return (
                    <button
                      key={mk}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateSel({ modeKey: mk, sectionKey: null })}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        selected
                          ? 'bg-[#102A43] text-white border-[#102A43] rp-keep-dark'
                          : 'bg-white text-[#33475C] border-[#DFE3E8] hover:bg-[#F5F8FC]'
                      }`}
                    >
                      <span>{mk === 'all' ? 'All Papers' : mk === 'full' ? (activeStage.isTradeStage ? 'Full Trade Papers' : 'Full Mock Papers') : mk === 'sectional' ? 'Sectional Tests' : 'Subject / Chapter Practice'}</span>
                      {countBadge !== null && (
                        <span className={`text-[11px] tabular-nums ${selected ? 'text-slate-300' : 'text-[#68707A]'}`}>
                          ({countBadge})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Year / Cycle Filter */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#68707A]">
                3. Exam Year / Cycle
              </p>
              <div className="flex flex-wrap gap-1.5">
                {yearOptionsForStage.map((yr) => {
                  const selected = yr.key === effectiveYearKey;
                  const count = yr.key === 'all'
                    ? stageTests.length
                    : stageTests.filter((t) => t.meta?.yearKey === yr.key).length;
                  return (
                    <button
                      key={yr.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateSel({ yearKey: yr.key })}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        selected
                          ? 'bg-[#1D6FB8] text-white border-[#1D6FB8] rp-keep-white'
                          : 'bg-white text-[#33475C] border-[#DFE3E8] hover:bg-[#F5F8FC]'
                      }`}
                    >
                      <span>{yr.shortLabel || yr.label}</span>
                      <span className={`text-[11px] tabular-nums ${selected ? 'text-blue-100' : 'text-[#68707A]'}`}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
              {activeExam.key === 'alp' && (activeStage.key === 'cbt2-a' || activeStage.key === 'cbt2-b') && (
                <p className="text-[11.5px] text-[#5B6570]">
                  Official Jul 2026 CBT-2 shift papers (CEN 01/2024 cycle). New cycle CBT-2 papers will appear here once released.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Trade Filter (ONLY on CBT-2 Part B) */}
        {activeStage?.isTradeStage && tradeOptions.length > 0 && (
          <div className="pt-2 border-t border-[#EDF2F7] space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#68707A]">
              4. Select Your ITI Trade ({tradeOptions.length} Trades)
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={!currentSel.tradeKey}
                onClick={() => updateSel({ tradeKey: null })}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  !currentSel.tradeKey
                    ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white'
                    : 'bg-[#F8FAFC] text-[#33475C] border-[#DFE3E8] hover:border-[#BFD9F2]'
                }`}
              >
                All 15 Trades ({yearFilteredTests.length})
              </button>
              {tradeOptions.map((tr) => {
                const selected = currentSel.tradeKey === tr.key;
                return (
                  <button
                    key={tr.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateSel({ tradeKey: tr.key })}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                      selected
                        ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white'
                        : 'bg-white text-[#33475C] border-[#DFE3E8] hover:border-[#BFD9F2]'
                    }`}
                  >
                    {tr.label} ({tr.count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Section / Subject Filter (ONLY when Sectional mode is selected) */}
        {!activeStage?.isInteractiveCbat && currentSel.modeKey === 'sectional' && sectionOptions.length > 0 && (
          <div className="pt-2 border-t border-[#EDF2F7] space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#68707A]">
              4. Filter by Subject
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={!currentSel.sectionKey}
                onClick={() => updateSel({ sectionKey: null })}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  !currentSel.sectionKey
                    ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white'
                    : 'bg-[#F8FAFC] text-[#33475C] border-[#DFE3E8] hover:border-[#BFD9F2]'
                }`}
              >
                All Subjects ({modeCounts.sectional})
              </button>
              {sectionOptions.map((sec) => {
                const selected = currentSel.sectionKey === sec.key;
                return (
                  <button
                    key={sec.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateSel({ sectionKey: sec.key })}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                      selected
                        ? 'bg-[#C24E0A] text-white border-[#C24E0A] rp-keep-white'
                        : 'bg-white text-[#33475C] border-[#DFE3E8] hover:border-[#BFD9F2]'
                    }`}
                  >
                    {sec.label} ({sec.count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search & Quick Filter Row (only for test card views) */}
        {!activeStage?.isInteractiveCbat && currentSel.modeKey !== 'practice' && (
          <div className="pt-2 border-t border-[#EDF2F7] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#7A8A99] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeStage.isTradeStage ? 'Search trade name or shift...' : 'Search by shift date, Shift 1/2/3, or subject...'}
                aria-label="Filter test papers"
                className="w-full h-10 pl-9 pr-8 rounded-lg bg-[#F8FAFC] border border-[#DFE3E8] text-xs sm:text-[13px] text-[#102A43] placeholder:text-[#7A8A99] focus:outline-none focus:border-[#1D6FB8]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#68707A] hover:text-[#102A43] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { key: 'all', label: `All (${filteredTests.length})` },
                { key: 'free', label: 'Free Available' },
                { key: 'attempted', label: 'Attempted' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={accessFilter === opt.key}
                  onClick={() => setAccessFilter(opt.key)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    accessFilter === opt.key
                      ? 'bg-[#EEF5FC] text-[#1D6FB8] border-[#1D6FB8]/40'
                      : 'bg-white text-[#5B6570] border-[#DFE3E8] hover:bg-[#F5F8FC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Step 3: Stage Content */}
      {activeStage?.isInteractiveCbat ? (
        <section className="rounded-2xl bg-white border border-[#DFE3E8] shadow-sm p-5 sm:p-7 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[11px] font-extrabold">
                FREE STAGE-3 SIMULATOR · NO LOGIN NEEDED
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A43]">
                RRB ALP CBAT Psychometric Test Simulator
              </h3>
              <p className="text-sm text-[#5B6570] leading-relaxed">
                Real-time timed psychometric practice for Stage-3 ALP selection. Minimum T-Score 42 required in each of the 5 test batteries with no negative marking.
              </p>
            </div>
            <button
              type="button"
              onClick={() => (onOpenCbatSimulator ? onOpenCbatSimulator() : openRoute('tools/alp-cbat-psycho-test'))}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 rp-keep-white"
            >
              Launch CBAT Simulator <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2">
            {[
              ['1. Memory Test', 'Track-station & building memorisation recall'],
              ['2. Following Directions', 'Clock-face & table direction agility'],
              ['3. Depth Perception', '3D Brick-counting spatial judgment'],
              ['4. Concentration Test', 'Yes/No fast digit comparison'],
              ['5. Perceptual Speed', 'Quick identical-figure hexagon match'],
            ].map(([name, sub]) => (
              <div key={name} className="rounded-xl bg-[#F8FAFC] border border-[#E3EAF2] p-3">
                <p className="text-xs font-extrabold text-[#102A43]">{name}</p>
                <p className="mt-1 text-[11.5px] text-[#5B6570] leading-snug">{sub}</p>
              </div>
            ))}
          </div>
        </section>
      ) : currentSel.modeKey === 'practice' ? (
        <section aria-label="Chapter and subject practice">
          <NestedSubjectDrillPanel
            cbtTests={yearFilteredTests.filter((t) => t.meta?.modeKey === 'full')}
            getTestAccess={getTestAccess}
            examTitle={activeExam.fullTitle}
            yearLabel={yearOptionsForStage.find((y) => y.key === effectiveYearKey)?.shortLabel || ''}
            cbtLabel={activeStage?.label || 'CBT'}
            onBackToCategories={() => updateSel({ modeKey: 'all' })}
            onStartTopicQuiz={onStartTopicQuiz}
            onOpenNcertNotes={onOpenNcertNotes}
            onOpenPassPro={onOpenPassPro}
            lang={lang}
          />
        </section>
      ) : filteredTests.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DFE3E8] p-8 text-center space-y-3">
          <p className="text-base font-bold text-[#102A43]">No mock tests match this filter combination.</p>
          <p className="text-sm text-[#5B6570]">Reset the search filter or view all papers in {activeStage?.label}.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setAccessFilter('all');
              updateSel({ modeKey: 'all', sectionKey: null, tradeKey: null });
            }}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-[#102A43] text-white text-xs font-bold cursor-pointer rp-keep-dark"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section aria-label="Available mock tests" className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5B6570]">
            <span>
              Showing <strong className="text-[#102A43] tabular-nums">{displayedTests.length}</strong> of{' '}
              <strong className="text-[#102A43] tabular-nums">{filteredTests.length}</strong> tests in{' '}
              <strong className="text-[#102A43]">{activeExam.title} · {activeStage.label}</strong>
            </span>
            {currentSel.modeKey === 'all' && modeCounts.sectional > 0 && (
              <span className="hidden sm:inline">
                Tip: Switch Format above to <strong className="text-[#102A43]">Full Mock Papers</strong> or <strong className="text-[#102A43]">Sectional Tests</strong> for focused view.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {displayedTests.map((test) => {
              const access = getTestAccess ? getTestAccess(test) : 'open';
              const isFree = access === 'open';
              const isDemo = Boolean(isGuestDemoTest?.(test));
              const saved = savedById[test.id];
              const summary = attemptSummaries?.[test.id];
              const isLoading = loadingTestId === test.id;
              const isSectional = test.meta?.modeKey === 'sectional';
              const secLabel = SECTION_LABELS[test.meta?.sectionKey] || '';
              const savedPct = saved && test.totalQuestions
                ? Math.min(100, Math.round((Object.keys(saved.answers || {}).length / test.totalQuestions) * 100))
                : 0;

              return (
                <article
                  key={test.id}
                  className="rounded-2xl bg-white border border-[#DFE3E8] hover:border-[#BFD9F2] shadow-sm p-4 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isFree ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[10.5px] font-extrabold tracking-wide">
                            {isDemo ? 'FREE DEMO' : 'FREE'}
                          </span>
                        ) : access === 'login_required' ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#EEF5FC] text-[#1D6FB8] text-[10.5px] font-extrabold">
                            FREE LOGIN
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF7EF] text-[#B34A08] border border-[#F0C9A8] text-[10.5px] font-extrabold inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" aria-hidden="true" /> PASS PRO
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-[#F2F6FA] text-[#33506E] text-[10.5px] font-bold">
                          {activeStage.isTradeStage
                            ? extractTradeLabel(test)
                            : isSectional
                              ? (secLabel || 'Sectional')
                              : 'Full Shift'}
                        </span>
                      </div>
                      {test.shiftDate && (
                        <span className="text-[11px] font-semibold text-[#68707A] tabular-nums">
                          {test.shiftDate}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[14.5px] sm:text-[15px] font-extrabold text-[#102A43] leading-snug line-clamp-2">
                      {test.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B6570] tabular-nums">
                      <span><strong className="text-[#102A43]">{test.totalQuestions}</strong> Qs</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#7A8A99]" aria-hidden="true" />
                        <strong className="text-[#102A43]">{test.durationMinutes}</strong> Mins
                      </span>
                      <span aria-hidden="true">·</span>
                      <span><strong className="text-[#102A43]">{test.maxMarks}</strong> Marks</span>
                    </div>

                    {summary && (
                      <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1.5 flex items-center justify-between text-xs text-[#14532D] font-bold tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Score: {Number(summary.score || 0).toFixed(1)}/{summary.totalMarks || test.maxMarks}
                        </span>
                        {summary.accuracy != null && <span>{Math.round(summary.accuracy)}% Acc</span>}
                      </div>
                    )}

                    {!summary && saved && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#B34A08]">
                          <span>In Progress</span>
                          <span className="tabular-nums">{savedPct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#EDF2F7] overflow-hidden">
                          <div className="h-full rounded-full bg-[#C24E0A]" style={{ width: `${Math.max(5, savedPct)}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-1 flex items-center gap-2">
                    {saved ? (
                      <>
                        <button
                          type="button"
                          disabled={Boolean(loadingTestId)}
                          onClick={() => onResumeTest?.(test.id)}
                          className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 rp-keep-white"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          {isLoading ? 'Loading…' : 'Resume Test'}
                        </button>
                        {onDiscardSavedSession && (
                          <button
                            type="button"
                            onClick={() => onDiscardSavedSession(test.id)}
                            title="Restart saved test"
                            aria-label="Discard saved progress"
                            className="min-h-[42px] w-10 rounded-xl border border-[#DFE3E8] text-[#5B6570] hover:text-[#102A43] inline-flex items-center justify-center cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </>
                    ) : summary ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onViewAttemptResult?.(test.id)}
                          className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#102A43] hover:bg-[#1B3A5C] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer rp-keep-dark"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Analysis
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(loadingTestId)}
                          onClick={() => onStartMock?.({ ...test, forceRestart: true })}
                          className="min-h-[42px] px-3.5 rounded-xl bg-white border border-[#DFE3E8] hover:border-[#C24E0A] text-[#102A43] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> Re-attempt
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(loadingTestId)}
                        onClick={() => onStartMock?.(test)}
                        className={`w-full min-h-[42px] px-4 rounded-xl text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-colors ${
                          isFree
                            ? 'bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white'
                            : access === 'login_required'
                              ? 'bg-[#102A43] hover:bg-[#1B3A5C] text-white rp-keep-dark'
                              : 'bg-white border border-[#C24E0A] text-[#C24E0A] hover:bg-[#FFF7EF]'
                        }`}
                      >
                        {isLoading
                          ? 'Loading Paper…'
                          : isFree
                            ? (<><Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" /> Start Mock Test</>)
                            : access === 'login_required'
                              ? 'Login Free to Start'
                              : (<><Lock className="w-3.5 h-3.5" aria-hidden="true" /> Unlock with Pass Pro</>)}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filteredTests.length > displayedTests.length && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="min-h-[44px] px-6 rounded-xl bg-white border border-[#DFE3E8] hover:border-[#1D6FB8] text-sm font-bold text-[#102A43] cursor-pointer"
              >
                Show Next {Math.min(PAGE_SIZE, filteredTests.length - displayedTests.length)} Tests
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filteredTests.length)}
                className="min-h-[44px] px-4 rounded-xl text-xs font-bold text-[#1D6FB8] hover:underline cursor-pointer"
              >
                View All {filteredTests.length}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Clean Footer Strip inside Test Explorer: Other Exams + Quick Access to PYQs & Answer Key */}
      <section className="rounded-2xl bg-[#F8FAFC] border border-[#E3EAF2] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B6570]">
            Preparing for RRB JE or RPF SI/Constable? Or want Answer Key / PYQ Bank?
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#1D6FB8]">
            {UPCOMING_SYLLABUS_EXAMS.map((u) => (
              <button
                key={u.key}
                type="button"
                onClick={() => openRoute(u.routeTab)}
                className="hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" aria-hidden="true" /> {u.title} ({u.badge})
              </button>
            ))}
            {onOpenPdfModal && (
              <button
                type="button"
                onClick={() => onOpenPdfModal()}
                className="hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" /> Printable PDF Bundles
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onNavigateTab && (
            <>
              <button
                type="button"
                onClick={() => openRoute('pyq-explorer')}
                className="min-h-[40px] px-4 rounded-lg bg-white border border-[#DFE3E8] text-xs font-bold text-[#102A43] hover:border-[#1D6FB8] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#1D6FB8]" aria-hidden="true" /> Practice 21,483+ PYQs
              </button>
              <button
                type="button"
                onClick={() => openRoute('tools/rrb-answer-key-calculator')}
                className="min-h-[40px] px-4 rounded-lg bg-[#102A43] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer rp-keep-dark"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" /> Check Official Answer Key
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
