import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Search,
  X,
  ChevronRight,
  ArrowLeft,
  Calendar,
  Layers,
  FileText,
  Zap,
  BookOpen,
  Wrench,
  Brain,
  CheckCircle2,
  Play,
} from 'lucide-react';
import TestCard from './TestCard';
import ContinueTestsSection from './ContinueTestsSection';
import AdBanner from './AdBanner';
import { CBT2_PART_B_TRADES } from '../data/tradeCatalogMeta';
import { TEST_COUNT_LABEL } from '../constants';
import { lazyWithRetry } from '../utils/chunkRecovery';

const NestedSubjectDrillPanel = lazyWithRetry(() => import('./NestedSubjectDrillPanel'), lazy);
import {
  SECTION_LABELS,
  UPCOMING_SYLLABUS_EXAMS,
  buildAnnotatedCatalog,
  getExamCatalogStats,
  getInitialSelectionForExam,
} from '../utils/testSeriesHierarchy';

export default function TestSeriesExplorer({
  railwayTests = [],
  selection,
  onChangeSelection,
  getTestAccess,
  isGuestDemoTest,
  savedSession,
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenCbatSimulator,
  onOpenNcertNotes,
  onOpenSyllabus,
  onStartTopicQuiz,
  isPaidPro = false,
  lang = 'hi',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'free' | 'unattempted' | 'attempted'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'attempted' | 'duration' | 'questions'
  const [visibleCount, setVisibleCount] = useState(12);
  // Real participant counts per test ID from get_test_attempt_counts.
  // Empty until the RPC succeeds; cards simply omit the count if unavailable.
  const [participantsCounts, setParticipantsCounts] = useState({});
  const fetchedCountIdsRef = useRef(new Set());

  const annotatedCatalog = useMemo(() => buildAnnotatedCatalog(railwayTests), [railwayTests]);
  const examStats = useMemo(
    () => getExamCatalogStats(annotatedCatalog, isGuestDemoTest),
    [annotatedCatalog, isGuestDemoTest]
  );

  const selectedExam = useMemo(
    () => examStats.find((e) => e.key === selection?.examKey) || null,
    [examStats, selection?.examKey]
  );

  const selectedYear = useMemo(() => {
    if (!selectedExam || !selection?.yearKey) return null;
    return selectedExam.years.find((y) => y.key === selection.yearKey) || null;
  }, [selectedExam, selection?.yearKey]);

  const selectedCbt = useMemo(() => {
    if (!selectedYear || !selection?.cbtKey) return null;
    return selectedYear.cbts.find((c) => c.key === selection.cbtKey) || null;
  }, [selectedYear, selection?.cbtKey]);

  // All tests strictly inside selected Exam -> Year -> CBT
  const cbtScopedItems = useMemo(() => {
    if (!selectedExam || !selectedYear || !selectedCbt) return [];
    return annotatedCatalog.filter(
      (item) =>
        item.meta?.examKey === selectedExam.key &&
        item.meta?.yearKey === selectedYear.key &&
        item.meta?.cbtKey === selectedCbt.key
    );
  }, [annotatedCatalog, selectedExam, selectedYear, selectedCbt]);

  const cbtFullItems = useMemo(
    () => cbtScopedItems.filter((item) => item.meta.modeKey === 'full'),
    [cbtScopedItems]
  );
  const cbtSectionalItems = useMemo(
    () => cbtScopedItems.filter((item) => item.meta.modeKey === 'sectional'),
    [cbtScopedItems]
  );

  const availableSectionals = useMemo(() => {
    const counts = new Map();
    for (const item of cbtSectionalItems) {
      const k = item.meta.sectionKey || 'general';
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, count]) => ({
      key,
      count,
      freeCount: cbtSectionalItems.filter(
        (i) => i.meta.sectionKey === key && isGuestDemoTest(i.test)
      ).length,
      ...(SECTION_LABELS[key] || { label: key, short: key }),
    }));
  }, [cbtSectionalItems, isGuestDemoTest]);

  const activeMode = selectedCbt?.isCbatSimulator
    ? 'cbat'
    : selection?.modeKey || null;

  const activeSectionKey =
    activeMode === 'sectional' && selection?.sectionKey && availableSectionals.some((s) => s.key === selection.sectionKey)
      ? selection.sectionKey
      : null;

  const activeTradeKey =
    activeMode === 'full' && selectedCbt?.isTradeStage && selection?.tradeKey && selection.tradeKey !== 'all'
      ? selection.tradeKey
      : selection?.tradeKey === 'all'
      ? 'all'
      : null;

  useEffect(() => {
    setVisibleCount(12);
    setStatusFilter('all');
  }, [selectedExam?.key, selectedYear?.key, selectedCbt?.key, activeMode, activeSectionKey, activeTradeKey, searchQuery]);

  const globalSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return annotatedCatalog
      .filter((item) => {
        const t = item.test;
        return [
          t.title,
          t.subTitle,
          t.shiftName,
          t.trade,
          t.exam,
          t.badge,
          t.subject,
          t.sectionSummary,
          t.stage,
          t.category,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
      .map((item) => item.test);
  }, [annotatedCatalog, searchQuery]);

  const displayedTests = useMemo(() => {
    if (!activeMode || !['full', 'sectional'].includes(activeMode)) return [];
    if (activeMode === 'sectional' && !activeSectionKey) return [];
    if (activeMode === 'full' && selectedCbt?.isTradeStage && !activeTradeKey) return [];

    let base = activeMode === 'sectional' ? cbtSectionalItems : cbtFullItems;
    if (activeMode === 'sectional' && activeSectionKey) {
      base = base.filter((i) => i.meta.sectionKey === activeSectionKey);
    }
    if (selectedCbt?.isTradeStage && activeTradeKey && activeTradeKey !== 'all') {
      base = base.filter((i) => i.test.tradeKey === activeTradeKey);
    }

    let list = base.map((i) => i.test);
    if (statusFilter === 'free') {
      list = list.filter((t) => getTestAccess(t) === 'open');
    } else if (statusFilter === 'attempted') {
      list = list.filter((t) => Boolean(attemptSummaries[t.id]));
    } else if (statusFilter === 'unattempted') {
      list = list.filter((t) => !attemptSummaries[t.id]);
    }
    return list;
  }, [
    activeMode,
    activeSectionKey,
    activeTradeKey,
    selectedCbt,
    cbtSectionalItems,
    cbtFullItems,
    statusFilter,
    getTestAccess,
    attemptSummaries,
  ]);

  const hasParticipantsData = useMemo(
    () => displayedTests.some((t) => Number(participantsCounts[t.id] || 0) > 0),
    [displayedTests, participantsCounts]
  );

  const sortedDisplayedTests = useMemo(() => {
    if (sortBy === 'default') return displayedTests;
    const list = [...displayedTests];
    if (sortBy === 'attempted') {
      list.sort(
        (a, b) => Number(participantsCounts[b.id] || 0) - Number(participantsCounts[a.id] || 0)
      );
    } else if (sortBy === 'duration') {
      list.sort((a, b) => Number(a.durationMinutes || 0) - Number(b.durationMinutes || 0));
    } else if (sortBy === 'questions') {
      list.sort((a, b) => Number(b.totalQuestions || 0) - Number(a.totalQuestions || 0));
    }
    return list;
  }, [displayedTests, sortBy, participantsCounts]);

  // Batch-fetch participant counts for the tests on screen (leaf list, or
  // the visible slice of search results). Graceful fallback: if the RPC is
  // unavailable, counts stay empty and cards omit them.
  const countFetchIds = useMemo(() => {
    const source = searchQuery.trim()
      ? globalSearchMatches.slice(0, visibleCount)
      : displayedTests;
    return source.map((t) => t.id).filter(Boolean);
  }, [searchQuery, globalSearchMatches, visibleCount, displayedTests]);

  useEffect(() => {
    const missing = countFetchIds.filter((id) => !fetchedCountIdsRef.current.has(id));
    if (missing.length === 0) return undefined;
    missing.forEach((id) => fetchedCountIdsRef.current.add(id));
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        const chunks = [];
        for (let i = 0; i < missing.length; i += 200) {
          chunks.push(missing.slice(i, i + 200));
        }
        const results = await Promise.all(
          chunks.map(async (chunk) => ({
            chunk,
            ...(await supabase.rpc('get_test_attempt_counts', { p_test_ids: chunk })),
          }))
        );
        const next = {};
        for (const { chunk, data, error } of results) {
          if (error || !Array.isArray(data)) {
            // RPC unavailable for this chunk: allow a later retry.
            chunk.forEach((id) => fetchedCountIdsRef.current.delete(id));
            continue;
          }
          // Tests with no recorded attempts return no row; record 0 so we
          // do not refetch them, while cards only display counts above 0.
          for (const id of chunk) next[id] = 0;
          for (const row of data) {
            if (row?.test_id != null) {
              next[row.test_id] = Number(row.participants || 0);
            }
          }
        }
        if (Object.keys(next).length > 0) {
          setParticipantsCounts((prev) => ({ ...prev, ...next }));
        }
      } catch {
        missing.forEach((id) => fetchedCountIdsRef.current.delete(id));
      }
    })();
    return undefined;
  }, [countFetchIds]);

  const suggestedTest = useMemo(() => {
    const latestSaved = savedSessions.find((x) => railwayTests.some((t) => t.id === x.testId));
    if (latestSaved) {
      return { kind: 'resume', test: railwayTests.find((t) => t.id === latestSaved.testId) };
    }
    const pool = railwayTests;
    const unattemptedFree =
      pool.find((t) => getTestAccess(t) === 'open' && !attemptSummaries[t.id]) ||
      pool.find((t) => getTestAccess(t) === 'open') ||
      railwayTests[0];
    return unattemptedFree ? { kind: 'suggested', test: unattemptedFree } : null;
  }, [savedSessions, railwayTests, getTestAccess, attemptSummaries]);

  // Step Up (One Folder Level Back)
  const handleBackOneStep = () => {
    if (activeSectionKey) {
      onChangeSelection({ ...selection, sectionKey: null });
    } else if (activeTradeKey) {
      onChangeSelection({ ...selection, tradeKey: null });
    } else if (activeMode && !selectedCbt?.isCbatSimulator) {
      onChangeSelection({ ...selection, modeKey: null, sectionKey: null, tradeKey: null });
    } else if (selectedCbt) {
      onChangeSelection({ examKey: selectedExam.key, yearKey: selectedYear.key, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    } else if (selectedYear) {
      onChangeSelection({ examKey: selectedExam.key, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    } else {
      onChangeSelection({ examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getBackLabel = () => {
    if (activeSectionKey) return 'Sectionals';
    if (activeTradeKey) return 'All 15 Trades';
    if (activeMode && !selectedCbt?.isCbatSimulator) return selectedCbt?.shortLabel || 'Categories';
    if (selectedCbt) return selectedYear?.shortLabel || 'CBT Stages';
    if (selectedYear) return selectedExam?.shortTitle || 'Year Cycles';
    return 'All Exams';
  };

  const renderStickyNavHeader = () => (
    <div className="sticky top-14 sm:top-16 z-20 px-3 py-2.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={handleBackOneStep}
          className="inline-flex items-center gap-1 h-[32px] px-3 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#102A43] font-semibold cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{getBackLabel()}</span>
        </button>

        {/* Clickable Trail */}
        <div className="flex flex-wrap items-center gap-1 text-[#5B6570] text-[11px] sm:text-xs">
          <button
            type="button"
            onClick={() => onChangeSelection(getInitialSelectionForExam(selectedExam.key))}
            className="text-[#1D6FB8] hover:underline font-semibold cursor-pointer"
          >
            {selectedExam.shortTitle}
          </button>
          {selectedYear && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <button
                type="button"
                onClick={() =>
                  onChangeSelection({
                    examKey: selectedExam.key,
                    yearKey: selectedYear.key,
                    cbtKey: null,
                    modeKey: null,
                    sectionKey: null,
                    tradeKey: null,
                  })
                }
                className="text-[#1D6FB8] hover:underline font-semibold cursor-pointer"
              >
                {selectedYear.shortLabel}
              </button>
            </>
          )}
          {selectedCbt && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <button
                type="button"
                onClick={() =>
                  onChangeSelection({
                    examKey: selectedExam.key,
                    yearKey: selectedYear.key,
                    cbtKey: selectedCbt.key,
                    modeKey: selectedCbt.isCbatSimulator ? 'cbat' : null,
                    sectionKey: null,
                    tradeKey: null,
                  })
                }
                className="text-[#1D6FB8] hover:underline font-semibold cursor-pointer"
              >
                {selectedCbt.shortLabel}
              </button>
            </>
          )}
          {activeMode && !selectedCbt?.isCbatSimulator && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="font-bold text-[#1C2733] capitalize">
                {activeMode === 'subject' ? 'Subject → Chapter → Topic' : `${activeMode}`}
              </span>
            </>
          )}
          {activeSectionKey && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="font-bold text-[#1D6FB8]">
                {SECTION_LABELS[activeSectionKey]?.short || activeSectionKey}
              </span>
            </>
          )}
          {activeTradeKey && activeTradeKey !== 'all' && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <span className="font-bold text-[#1D6FB8]">
                {CBT2_PART_B_TRADES.find((tr) => tr.key === activeTradeKey)?.name || activeTradeKey}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white text-[#1C2733]">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* Catalog Hero Header + Search */}
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs text-[#5B6570] flex items-center gap-1.5">
          <span>RailwayPrep</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#102A43] font-semibold">Test Series</span>
        </nav>
        <h1 className="text-xl font-bold text-[#102A43]">
          Railway Online Test Series
        </h1>
        <p className="text-[13px] text-[#5B6570] tabular-nums">
          {TEST_COUNT_LABEL} bilingual CBT tests. Pick your CEN exam track, filter by CBT stage or ITI trade, or search any shift date.
        </p>
        <div className="relative max-w-xl pt-1">
          <Search className="w-4 h-4 text-[#5B6570] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exam, shift date, trade or subject..."
            className="w-full h-[38px] pl-9 pr-9 rounded-md bg-white border border-[#C9D1D9] focus:border-[#1D6FB8] text-sm text-[#1C2733] placeholder-[#68707A] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6570] hover:text-[#102A43] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <ContinueTestsSection
        savedSessions={savedSessions}
        railwayTests={railwayTests}
        loadingTestId={loadingTestId}
        onResumeTest={onResumeTest}
        onDiscardSavedSession={onDiscardSavedSession}
      />

      {/* SEARCH OVERRIDE */}
      {searchQuery.trim() ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-lg bg-white border border-[#DFE3E8] text-xs">
            <span className="font-bold text-[#1C2733] min-w-0 break-words">
              Results for <span className="text-[#1D6FB8]">&ldquo;{searchQuery.trim()}&rdquo;</span> ({globalSearchMatches.length})
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="shrink-0 min-h-[36px] px-3 py-1 rounded-lg bg-[#EEF2F6] text-[#1D6FB8] font-bold cursor-pointer"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {globalSearchMatches.slice(0, visibleCount).map((test) => (
              <TestCard
                key={test.id}
                test={test}
                accessStatus={getTestAccess(test)}
                isGuestDemo={isGuestDemoTest(test)}
                savedSession={savedSessions.find((x) => x.testId === test.id) || null}
                attemptSummary={attemptSummaries[test.id]}
                participantsCount={participantsCounts[test.id] ?? null}
                loadingTestId={loadingTestId}
                onStartMock={onStartMock}
                onResumeTest={onResumeTest}
                onDiscardSavedSession={onDiscardSavedSession}
                onViewAttemptResult={onViewAttemptResult}
                onOpenPassPro={onOpenPassPro}
              />
            ))}
          </div>
        </div>
      ) : !selectedExam ? (
        /* =========================================================
           LEVEL 0: EXAMS VERTICAL LIST HUB
           ========================================================= */
        <div className="space-y-5">
          {suggestedTest && (
            <div className="p-4 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <span className="inline-block px-1.5 py-0.5 rounded-[4px] bg-[#EAF2F8] text-[#102A43] text-[10px] font-semibold uppercase">
                  {suggestedTest.kind === 'resume' ? 'Continue Test' : 'Suggested Free Test'}
                </span>
                <div className="text-sm font-semibold text-[#1C2733] mt-1 break-words">{suggestedTest.test.title}</div>
                <div className="text-xs text-[#5B6570] tabular-nums">
                  {suggestedTest.test.totalQuestions} Questions • {suggestedTest.test.durationMinutes} Mins • Hindi, English
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  suggestedTest.kind === 'resume'
                    ? onResumeTest(suggestedTest.test.id)
                    : onStartMock(suggestedTest.test)
                }
                className="min-h-[44px] w-full sm:w-auto px-4 rounded-md bg-[#F06414] hover:bg-[#D9570F] text-white font-bold text-[13px] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{suggestedTest.kind === 'resume' ? 'Resume' : 'Start Free'}</span>
              </button>
            </div>
          )}

          {/* Illustrated Exam Series Grid */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 mb-3 px-1">
              <h2 className="text-[17px] font-bold text-[#102A43]">
                Select Exam Track ({examStats.length})
              </h2>
              <span className="text-xs text-[#5B6570]">Shift-1 free on every track</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {examStats.map((exam) => {
                const examItems = annotatedCatalog.filter((x) => x.meta?.examKey === exam.key);
                const attemptedCount = examItems.filter((x) => Boolean(attemptSummaries[x.test.id])).length;

                return (
                  <button
                    key={exam.key}
                    type="button"
                    onClick={() => onChangeSelection(getInitialSelectionForExam(exam.key))}
                    className="min-w-0 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] hover:border-[#C9D1D9] text-left cursor-pointer group transition-colors flex flex-col justify-between p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="w-9 h-9 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                          <FileText className="w-4.5 h-4.5" />
                        </span>
                        <span className="flex flex-wrap justify-end items-center gap-1.5 tabular-nums min-w-0">
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#E7F3EC] text-[10px] font-semibold text-[#1E7A46]">
                            {exam.freeCount} FREE
                          </span>
                          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EEF2F6] border border-[#DFE3E8] text-[10px] font-semibold text-[#102A43]">
                            {exam.totalCount} Tests
                          </span>
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#1C2733] mt-3 break-words">
                        {exam.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6570] mt-1 tabular-nums">
                        <span>{exam.years.length} Year Cycle{exam.years.length > 1 ? 's' : ''}</span>
                        <span>•</span>
                        <span>Hindi, English</span>
                        {attemptedCount > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-[#1E7A46] font-semibold">{attemptedCount} Completed</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-[#EEF2F6] flex items-center justify-between text-[13px] font-semibold text-[#1D6FB8]">
                      <span>Explore Shifts &amp; Sectionals</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllabus & Prep List Rows */}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden">
            <div className="px-5 py-3 bg-[#F7F9FB] text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">
              Syllabus &amp; Other Railway Exams
            </div>
            {UPCOMING_SYLLABUS_EXAMS.map((u) => (
              <button
                key={u.examId}
                type="button"
                onClick={() => onOpenSyllabus?.(u.examId)}
                className="w-full px-4 sm:px-5 py-3.5 hover:bg-[#F7F9FB] flex items-center justify-between gap-3 text-left cursor-pointer group"
              >
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#1C2733] group-hover:text-[#1D6FB8]">
                    {u.title}
                  </div>
                  <div className="text-[11px] text-[#1D6FB8]">{u.tag}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ) : !selectedYear ? (
        /* =========================================================
           LEVEL 1: CHOOSE YEAR FIRST (VERTICAL LIST ROWS >)
           ========================================================= */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="px-4 sm:px-5 py-3.5 bg-[#F7F9FB] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-wider text-[#1D6FB8]">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Step 1: Choose Exam Year ({selectedExam.shortTitle})
              </span>
              <span className="text-[#5B6570]">{selectedExam.totalCount} Tests</span>
            </div>
            {selectedExam.years.map((yr) => (
              <button
                key={yr.key}
                type="button"
                onClick={() =>
                  onChangeSelection({
                    examKey: selectedExam.key,
                    yearKey: yr.key,
                    cbtKey: null,
                    modeKey: null,
                    sectionKey: null,
                    tradeKey: null,
                  })
                }
                className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#1D6FB8] transition-colors">
                    {yr.label}
                  </div>
                  <div className="text-xs text-[#5B6570] mt-0.5">{yr.subtitle}</div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="px-2.5 py-1 rounded-md bg-white border border-[#DFE3E8] text-[#1D6FB8] text-xs font-bold">
                    {yr.totalCount} Tests
                  </span>
                  <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : !selectedCbt ? (
        /* =========================================================
           LEVEL 2: CHOOSE CBT STAGE INSIDE CHOSEN YEAR
           ========================================================= */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="px-4 sm:px-5 py-3.5 bg-[#F7F9FB] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-wider text-[#B34A08]">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Step 2: Choose CBT Stage ({selectedYear.shortLabel})
              </span>
              <span className="text-[#5B6570]">{selectedYear.totalCount} Tests</span>
            </div>
            {selectedYear.cbts.map((cbt) => (
              <button
                key={cbt.key}
                type="button"
                onClick={() =>
                  onChangeSelection({
                    examKey: selectedExam.key,
                    yearKey: selectedYear.key,
                    cbtKey: cbt.key,
                    modeKey: cbt.isCbatSimulator ? 'cbat' : null,
                    sectionKey: null,
                    tradeKey: null,
                  })
                }
                className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#B34A08] transition-colors">
                    {cbt.label}
                  </div>
                  <div className="text-xs text-[#5B6570] mt-0.5">{cbt.patternInfo}</div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {cbt.isCbatSimulator ? (
                    <span className="px-2.5 py-1 rounded-md bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] text-xs font-bold">
                      5 Batteries
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#DFE3E8] text-[#B34A08] text-xs font-bold">
                      {cbt.totalCount} Tests
                    </span>
                  )}
                  <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : !activeMode ? (
        /* =========================================================
           LEVEL 3: CHOOSE MODE / CATEGORY LIST INSIDE CBT (TESTBOOK STYLE >)
           ========================================================= */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="px-5 py-3.5 bg-[#F7F9FB] flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#1D6FB8]">
              <span>{selectedExam.shortTitle} • {selectedYear.shortLabel} • {selectedCbt.shortLabel}</span>
              <span className="text-[#5B6570] font-semibold normal-case">{selectedCbt.patternInfo}</span>
            </div>

            {/* Folder 1: Full Tests / ITI Trades */}
            <button
              type="button"
              onClick={() =>
                onChangeSelection({
                  ...selection,
                  modeKey: 'full',
                  sectionKey: null,
                  tradeKey: null,
                })
              }
              className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                  {selectedCbt.isTradeStage ? <Wrench className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#1D6FB8]">
                    {selectedCbt.isTradeStage ? 'ITI Trade Papers (15 Trades)' : 'Full Length Mock Tests'}
                  </div>
                  <div className="text-xs text-[#5B6570] mt-0.5">
                    {cbtFullItems.length} Full Papers • {selectedCbt.freeCount} Free
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
            </button>

            {/* Folder 2: Sectional Tests */}
            {availableSectionals.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onChangeSelection({
                    ...selection,
                    modeKey: 'sectional',
                    sectionKey: null,
                    tradeKey: null,
                  })
                }
                className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#B34A08]">
                      Sectional Tests ({cbtSectionalItems.length})
                    </div>
                    <div className="text-xs text-[#5B6570] mt-0.5">
                      {availableSectionals.map((s) => s.short).join(' • ')}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
              </button>
            )}

            {/* Folder 3: Subject -> Chapter -> Topic Tests */}
            <button
              type="button"
              onClick={() =>
                onChangeSelection({
                  ...selection,
                  modeKey: 'subject',
                  sectionKey: null,
                  tradeKey: null,
                })
              }
              className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#1D6FB8]">
                    Subject-Wise → Chapter → Topic Tests
                  </div>
                  <div className="text-xs text-[#5B6570] mt-0.5">
                    Pick Subject → Chapter → Topic Custom Timed CBT &amp; Practice
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
            </button>

            {/* Folder 4: Study Notes & PDFs */}
            <button
              type="button"
              onClick={() =>
                onChangeSelection({
                  ...selection,
                  modeKey: 'notes',
                  sectionKey: null,
                  tradeKey: null,
                })
              }
              className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#1E7A46]">
                    Study Notes &amp; Printable Solved PDFs
                  </div>
                  <div className="text-xs text-[#5B6570] mt-0.5">
                    NCERT Class 9–10 Visual Science Notes &amp; Shift PDF Studio
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1E7A46] shrink-0" />
            </button>
          </div>

          <AdBanner slot="header" onOpenPassPro={onOpenPassPro} onOpenPdfModal={onOpenPdfModal} hideAds={isPaidPro} />
        </div>
      ) : activeMode === 'cbat' ? (
        /* CBAT PSYCHOMETRIC SIMULATOR */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="p-5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] space-y-3 text-center">
            <div className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center mx-auto">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-[17px] font-bold text-[#102A43]">RRB ALP Stage-3 CBAT Psychometric Simulator</h3>
            <p className="text-xs sm:text-sm text-[#1C2733] max-w-xl mx-auto leading-relaxed">
              All 5 RDSO timed psychometric batteries (Memory, Following Directions, Depth Perception, Concentration, Perceptual Speed) with normalized T-Score cutoff gauge.
            </p>
            <button
              type="button"
              onClick={onOpenCbatSimulator}
              className="h-[38px] px-5 rounded-md bg-[#F06414] hover:bg-[#D9570F] text-white font-semibold text-[13px] inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch CBAT Batteries →</span>
            </button>
          </div>
        </div>
      ) : activeMode === 'subject' ? (
        /* SUBJECT -> CHAPTER -> TOPIC VERTICAL DRILL */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <Suspense fallback={<div className="h-64 rounded-lg rp-shimmer" aria-busy="true" />}>
            <NestedSubjectDrillPanel
              cbtTests={cbtFullItems.map((i) => i.test)}
              getTestAccess={getTestAccess}
              examTitle={selectedExam.shortTitle}
              yearLabel={selectedYear.shortLabel}
              cbtLabel={selectedCbt.shortLabel}
              onBackToCategories={handleBackOneStep}
              onStartTopicQuiz={onStartTopicQuiz}
              onOpenNcertNotes={onOpenNcertNotes}
              onOpenPassPro={onOpenPassPro}
              lang={lang}
            />
          </Suspense>
        </div>
      ) : activeMode === 'notes' ? (
        /* STUDY NOTES & PDF STUDIO */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <button
              type="button"
              onClick={() => onOpenNcertNotes('maths')}
              className="w-full p-4 sm:p-5 hover:bg-[#F7F9FB] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div>
                <div className="text-xs font-bold uppercase text-[#B34A08]">Maths Mastery Pro (Zero-to-Topper)</div>
                <div className="text-sm font-semibold text-[#1C2733] mt-0.5 group-hover:text-[#B34A08]">
                  Visual Maths Deep-Dive, 5 SVG Labs &amp; 2–4 Method PYQs (Ch 1 Live!)
                </div>
                <div className="text-xs text-[#5B6570] mt-1">
                  Number System, Divisibility, HCF–LCM, VBODMAS, Recurring Decimals &amp; Surds.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onOpenNcertNotes('ncert')}
              className="w-full p-4 sm:p-5 hover:bg-[#F7F9FB] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div>
                <div className="text-xs font-bold uppercase text-[#1E7A46]">NCERT Class 9 &amp; 10 Pro Vault</div>
                <div className="text-sm font-semibold text-[#1C2733] mt-0.5 group-hover:text-[#1E7A46]">
                  Visual Science Notes &amp; Animated SVG Labs (26 Chapters)
                </div>
                <div className="text-xs text-[#5B6570] mt-1">
                  Physics, Chemistry &amp; Biology complete railway exam hotspot notes.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1E7A46] shrink-0" />
            </button>
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="w-full p-4 sm:p-5 hover:bg-[#F7F9FB] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div>
                <div className="text-xs font-bold uppercase text-[#B34A08]">A4 Bilingual Shift PDF Studio</div>
                <div className="text-sm font-semibold text-[#1C2733] mt-0.5 group-hover:text-[#B34A08]">
                  Export Printable {selectedExam.shortTitle} Question &amp; Solution PDFs
                </div>
                <div className="text-xs text-[#5B6570] mt-1">
                  Download solved papers in English, हिंदी, or Bilingual layout.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
            </button>
          </div>
        </div>
      ) : activeMode === 'sectional' && !activeSectionKey ? (
        /* SECTIONAL LEVEL 4A: VERTICAL SUBJECT LIST ROWS */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="px-5 py-3.5 bg-white text-[11px] font-bold uppercase tracking-wider text-[#B34A08]">
              Select Sectional Subject ({availableSectionals.length})
            </div>
            {availableSectionals.map((sec) => (
              <button
                key={sec.key}
                type="button"
                onClick={() => onChangeSelection({ ...selection, sectionKey: sec.key })}
                className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0"><BookOpen className="w-4.5 h-4.5" /></span>
                  <div>
                    <div className="text-sm font-semibold text-[#1C2733] group-hover:text-[#1D6FB8]">
                      {sec.label}
                    </div>
                    <div className="text-xs text-[#5B6570]">
                      {sec.count} Tests{sec.freeCount > 0 ? ` • ${sec.freeCount} Free` : ''}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ) : activeMode === 'full' && selectedCbt.isTradeStage && !activeTradeKey ? (
        /* CBT-2 PART B LEVEL 4B: 15 ITI TRADES VERTICAL LIST ROWS */
        <div className="space-y-4">
          {renderStickyNavHeader()}
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="px-5 py-3.5 bg-white text-[11px] font-bold uppercase tracking-wider text-[#1D6FB8]">
              Select Your Technical Trade (15 Trades • 35% Qualifying)
            </div>
            {CBT2_PART_B_TRADES.map((tr) => {
              const cnt = cbtFullItems.filter((i) => i.test.tradeKey === tr.key).length;
              if (!cnt) return null;
              return (
                <button
                  key={tr.key}
                  type="button"
                  onClick={() => onChangeSelection({ ...selection, tradeKey: tr.key })}
                  className="w-full p-4 sm:px-6 hover:bg-[#F7F9FB] min-w-0 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer group"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C2733] group-hover:text-[#1D6FB8]">
                      {tr.name} <span className="text-xs font-normal text-[#5B6570]">({tr.nameHi})</span>
                    </div>
                    <div className="text-[11px] text-[#5B6570] mt-0.5">{cnt} Mock Shifts • Shift 1 Free</div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#1D6FB8] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* LEAF LEVEL: TEST CARDS INSIDE CHOSEN FOLDER */
        <div className="space-y-4">
          {renderStickyNavHeader()}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[#DFE3E8]">
            <div className="flex flex-wrap items-center">
              {[
                { key: 'all', label: 'All' },
                { key: 'free', label: 'Free Unlocked' },
                { key: 'unattempted', label: 'Unattempted' },
                { key: 'attempted', label: 'Attempted' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setStatusFilter(f.key)}
                  className={`px-3 py-2 -mb-px border-b-2 text-[13px] cursor-pointer transition-colors ${
                    statusFilter === f.key
                      ? 'border-[#F06414] text-[#102A43] font-semibold'
                      : 'border-transparent text-[#5B6570] hover:text-[#102A43]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 pb-1.5">
              <label className="flex items-center gap-1.5 text-[11px] text-[#5B6570] font-semibold">
                <span>Sort</span>
                <select
                  value={sortBy === 'attempted' && !hasParticipantsData ? 'default' : sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setVisibleCount(12);
                  }}
                  className="h-[30px] rounded-md bg-white border border-[#C9D1D9] text-xs font-semibold text-[#102A43] px-1.5 focus:outline-none focus:border-[#1D6FB8] cursor-pointer"
                >
                  <option value="default">Default</option>
                  {hasParticipantsData && <option value="attempted">Most attempted</option>}
                  <option value="duration">Shortest duration</option>
                  <option value="questions">Most questions</option>
                </select>
              </label>
              <span className="text-[11px] text-[#5B6570] font-semibold tabular-nums">
                Showing {Math.min(visibleCount, sortedDisplayedTests.length)} of {sortedDisplayedTests.length} Tests
              </span>
            </div>
          </div>

          {sortedDisplayedTests.length === 0 ? (
            <div className="py-12 text-center rounded-lg bg-white border border-[#DFE3E8] space-y-3">
              <CheckCircle2 className="w-7 h-7 text-[#5B6570] mx-auto" />
              <div className="text-sm font-bold text-[#1C2733]">No tests match this filter yet.</div>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="px-4 py-2 rounded-md bg-[#102A43] text-white font-bold text-xs cursor-pointer"
              >
                Show All Tests
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedDisplayedTests.slice(0, visibleCount).map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    accessStatus={getTestAccess(test)}
                    isGuestDemo={isGuestDemoTest(test)}
                    savedSession={savedSessions.find((x) => x.testId === test.id) || null}
                    attemptSummary={attemptSummaries[test.id]}
                    participantsCount={participantsCounts[test.id] ?? null}
                    loadingTestId={loadingTestId}
                    onStartMock={onStartMock}
                    onResumeTest={onResumeTest}
                    onDiscardSavedSession={onDiscardSavedSession}
                    onViewAttemptResult={onViewAttemptResult}
                    onOpenPassPro={onOpenPassPro}
                  />
                ))}
              </div>

              {visibleCount < sortedDisplayedTests.length && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="h-[38px] px-5 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#1D6FB8] font-semibold text-[13px] cursor-pointer transition-colors"
                  >
                    Show More Tests ({sortedDisplayedTests.length - visibleCount} Remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
    </div>
  );
}
