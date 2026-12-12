import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import {
  Search,
  X,
  ChevronRight,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Play,
  Sparkles, Flame, TrainFront, GraduationCap, HardHat, Wrench, Layers,
  Radio, Crown, ShieldCheck, Landmark, ClipboardList } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import TestCard from './TestCard';
import { CascadeSelector, StepPathBar, StepOptions } from './navigation/CascadeSelector';
import ContinueTestsSection from './ContinueTestsSection';
import AdBanner from './AdBanner';
import PassProBanner from './PassProBanner';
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
  normalizeSelection,
} from '../utils/testSeriesHierarchy';

// 'All' selections combine buckets, so the same test must never appear
// twice in a combined list or count. Dedupe by test id, keeping order.
const dedupeItems = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    const id = item.test?.id;
    if (id == null) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};


// Hub tile presentation per exam key (data exams come from examStats;
// JE / RPF / Station Master have syllabus data only, no test catalogue yet).
const EXAM_TILE_META = {
  'ntpc-grad': { title: 'RRB NTPC Graduate', icon: GraduationCap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'ntpc-ug': { title: 'RRB NTPC Undergraduate', icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  alp: { title: 'RRB ALP', icon: TrainFront, tint: 'bg-[#FFF3EC] text-[#C24E0A]' },
  groupd: { title: 'RRB Group D', icon: HardHat, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  tech3: { title: 'RRB Technician', icon: Wrench, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
};
const EXAM_TILE_ORDER = ['ntpc-grad', 'ntpc-ug', 'alp', 'groupd', 'tech3'];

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
  onNavigateTab = null,
  isPaidPro = false,
  lang = 'hi',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'free' | 'unattempted' | 'attempted'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'attempted' | 'duration' | 'questions'
  const [visibleCount, setVisibleCount] = useState(12);
  const [openSelector, setOpenSelector] = useState(null);
  const [tab, setTab] = useState('mock'); // 'mock' | 'pyp' | 'notes'
  const [drilled, setDrilled] = useState(false);
  // Step-by-step selector flow: one step's options visible at a time
  // (Exam -> Stage -> Type -> Year -> Subject/Trade -> test list).
  // A deep link / preselected exam lands directly on the content step
  // with the chosen path shown; Change restarts from Step 1.
  const [step, setStep] = useState(selection?.examKey ? 'content' : 'exam');
  const userRestartedRef = useRef(false);
  // Real participant counts per test ID from get_test_attempt_counts.
  // Empty until the RPC succeeds; cards simply omit the count if unavailable.
  const [participantsCounts, setParticipantsCounts] = useState({});
  const fetchedCountIdsRef = useRef(new Set());

  useLayoutEffect(() => {
    if (!selection?.examKey) return;
    // Explicit 'All' choices (exam/year/stage/type) are valid selections
    // handled by the scoped lists below; normalizeSelection would rewrite
    // them to a single concrete bucket, so leave them untouched. This also
    // keeps shared links such as ?exam=all&cbt=all&mode=all working.
    const hasAllChoice = [selection.examKey, selection.yearKey, selection.cbtKey, selection.modeKey].includes('all');
    if (hasAllChoice) return;
    const normalized = normalizeSelection(selection);
    if (JSON.stringify(normalized) !== JSON.stringify(selection)) {
      onChangeSelection(normalized);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection?.examKey, selection?.yearKey, selection?.cbtKey, selection?.modeKey]);

  const annotatedCatalog = useMemo(() => buildAnnotatedCatalog(railwayTests), [railwayTests]);
  const examStats = useMemo(
    () => getExamCatalogStats(annotatedCatalog, isGuestDemoTest),
    [annotatedCatalog, isGuestDemoTest]
  );

  const selectedExam = useMemo(
    () => examStats.find((e) => e.key === selection?.examKey) || null,
    [examStats, selection?.examKey]
  );

  // ---- Flexible scope: every dimension may be a concrete value or 'all' ----
  // examKey 'all' = All Exams (null still means the exam hub), yearKey 'all'
  // = All Years, cbtKey 'all' = All Stages, modeKey 'all' = All Types.
  // Dimensions combine freely; a dimension set to 'all' simply does not
  // narrow the list. Missing values in an 'All' deep link default to 'all'
  // for year/stage so the link keeps its combined meaning.
  const isAllExams = selection?.examKey === 'all';
  const hasExamScope = Boolean(selectedExam || isAllExams);
  const yearKey = selection?.yearKey || 'all';
  const cbtKey = selection?.cbtKey || 'all';
  const modeKey = selection?.modeKey || (isAllExams ? 'all' : 'full');
  const examScopeStats = useMemo(
    () => (selectedExam ? [selectedExam] : isAllExams ? examStats : []),
    [selectedExam, isAllExams, examStats]
  );

  const selectedYear = useMemo(() => {
    if (!selectedExam || yearKey === 'all') return null;
    return selectedExam.years.find((y) => y.key === yearKey) || null;
  }, [selectedExam, yearKey]);

  const selectedCbt = useMemo(() => {
    if (cbtKey === 'all') return null;
    return (
      examScopeStats
        .flatMap((exam) => exam.years.flatMap((yr) => yr.cbts))
        .find((c) => c.key === cbtKey) || null
    );
  }, [examScopeStats, cbtKey]);

  const matchesExam = (item) => isAllExams || item.meta?.examKey === selectedExam?.key;

  // Scope slices used for the list and for real selector counts:
  // exam+year (All Stages count), exam+stage (All Years count) and the
  // full exam+year+stage intersection actually listed.
  const examYearItems = useMemo(
    () =>
      hasExamScope
        ? dedupeItems(
            annotatedCatalog.filter(
              (item) => matchesExam(item) && (yearKey === 'all' || item.meta?.yearKey === yearKey)
            )
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [annotatedCatalog, hasExamScope, isAllExams, selectedExam, yearKey]
  );
  const examStageItems = useMemo(
    () =>
      hasExamScope
        ? dedupeItems(
            annotatedCatalog.filter(
              (item) => matchesExam(item) && (cbtKey === 'all' || item.meta?.cbtKey === cbtKey)
            )
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [annotatedCatalog, hasExamScope, isAllExams, selectedExam, cbtKey]
  );
  const scopedItems = useMemo(
    () =>
      hasExamScope
        ? dedupeItems(
            annotatedCatalog.filter(
              (item) =>
                matchesExam(item) &&
                (yearKey === 'all' || item.meta?.yearKey === yearKey) &&
                (cbtKey === 'all' || item.meta?.cbtKey === cbtKey)
            )
          )
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [annotatedCatalog, hasExamScope, isAllExams, selectedExam, yearKey, cbtKey]
  );

  const fullItems = useMemo(
    () => scopedItems.filter((item) => item.meta.modeKey === 'full'),
    [scopedItems]
  );
  const sectionalItems = useMemo(
    () => scopedItems.filter((item) => item.meta.modeKey === 'sectional'),
    [scopedItems]
  );
  const tradeItems = useMemo(
    () => fullItems.filter((item) => item.test.tradeKey),
    [fullItems]
  );

  const availableSectionals = useMemo(() => {
    const counts = new Map();
    for (const item of sectionalItems) {
      const k = item.meta.sectionKey || 'general';
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, count]) => ({
      key,
      count,
      freeCount: sectionalItems.filter(
        (i) => i.meta.sectionKey === key && isGuestDemoTest(i.test)
      ).length,
      ...(SECTION_LABELS[key] || { label: key, short: key }),
    }));
  }, [sectionalItems, isGuestDemoTest]);

  // Deduped real totals per exam, and across every exam, for header and
  // selector counts.
  const examCounts = useMemo(() => {
    const map = new Map();
    for (const exam of examStats) {
      const items = dedupeItems(annotatedCatalog.filter((i) => i.meta?.examKey === exam.key));
      map.set(exam.key, {
        total: items.length,
        free: items.filter((i) => isGuestDemoTest(i.test)).length,
      });
    }
    return map;
  }, [examStats, annotatedCatalog, isGuestDemoTest]);
  const allExamItems = useMemo(() => dedupeItems(annotatedCatalog), [annotatedCatalog]);
  const allExamFreeCount = useMemo(
    () => allExamItems.filter((i) => isGuestDemoTest(i.test)).length,
    [allExamItems, isGuestDemoTest]
  );

  const activeMode = selectedCbt?.isCbatSimulator ? 'cbat' : modeKey;

  // Subject/trade act as filters within Sectional/All Types and Full/All
  // Types respectively. 'All Subjects'/'All Trades' (null or legacy 'all')
  // means no narrowing; a specific choice narrows to that subject's
  // sectional tests or that trade's papers. A choice that no longer exists
  // in the current scope falls back to All instead of an empty list.
  const activeSectionKey =
    ['sectional', 'all'].includes(activeMode) &&
    selection?.sectionKey &&
    selection.sectionKey !== 'all' &&
    availableSectionals.some((s) => s.key === selection.sectionKey)
      ? selection.sectionKey
      : null;

  const activeTradeKey =
    ['full', 'all'].includes(activeMode) &&
    selection?.tradeKey &&
    selection.tradeKey !== 'all' &&
    tradeItems.some((i) => i.test.tradeKey === selection.tradeKey)
      ? selection.tradeKey
      : null;

  const freeCountOf = (items) => items.filter((i) => isGuestDemoTest(i.test)).length;

  // Rows in a mixed scope carry an exam/stage/year/type tag so combined
  // lists stay readable.
  const showItemTags = isAllExams || cbtKey === 'all' || yearKey === 'all' || activeMode === 'all';
  const itemTag = (item) => {
    const exam = examStats.find((e) => e.key === item.meta?.examKey);
    const year = exam?.years.find((y) => y.key === item.meta?.yearKey);
    const stage = exam?.years.flatMap((y) => y.cbts).find((c) => c.key === item.meta?.cbtKey);
    const type = item.test.tradeKey
      ? 'Trade Paper'
      : item.meta?.modeKey === 'sectional'
        ? 'Sectional Test'
        : 'Full Length Test';
    return [exam?.shortTitle, stage?.shortLabel, year?.shortLabel, type].filter(Boolean).join(' • ');
  };

  useEffect(() => {
    if (selection?.modeKey === 'notes') setTab('notes');
  }, [selection?.modeKey]);

  useEffect(() => {
    setVisibleCount(12);
    setStatusFilter('all');
  }, [selection?.examKey, selection?.yearKey, selection?.cbtKey, selection?.modeKey, selection?.sectionKey, selection?.tradeKey, searchQuery]);

  const globalSearchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return dedupeItems(annotatedCatalog)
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

  // Items (test + catalogue meta) so combined lists can label each row.
  // All Types is the deduped union of Full Length and Sectional tests in
  // scope; Subject Practice is a drill over those same full tests, so it
  // adds no separate cards to the combined list.
  const displayedItems = useMemo(() => {
    if (!['full', 'sectional', 'all'].includes(activeMode)) return [];

    let base =
      activeMode === 'sectional' ? sectionalItems : activeMode === 'full' ? fullItems : scopedItems;
    if (activeSectionKey) {
      base = base.filter((i) => i.meta.sectionKey === activeSectionKey);
    }
    if (activeTradeKey) {
      base = base.filter((i) => i.test.tradeKey === activeTradeKey);
    }
    base = dedupeItems(base);

    if (statusFilter === 'free') {
      base = base.filter((i) => getTestAccess(i.test) === 'open');
    } else if (statusFilter === 'attempted') {
      base = base.filter((i) => Boolean(attemptSummaries[i.test.id]));
    } else if (statusFilter === 'unattempted') {
      base = base.filter((i) => !attemptSummaries[i.test.id]);
    }
    return base;
  }, [
    activeMode,
    activeSectionKey,
    activeTradeKey,
    scopedItems,
    sectionalItems,
    fullItems,
    statusFilter,
    getTestAccess,
    attemptSummaries,
  ]);

  const hasParticipantsData = useMemo(
    () => displayedItems.some((i) => Number(participantsCounts[i.test.id] || 0) > 0),
    [displayedItems, participantsCounts]
  );

  const sortedDisplayedItems = useMemo(() => {
    if (sortBy === 'default') return displayedItems;
    const list = [...displayedItems];
    if (sortBy === 'attempted') {
      list.sort(
        (a, b) =>
          Number(participantsCounts[b.test.id] || 0) - Number(participantsCounts[a.test.id] || 0)
      );
    } else if (sortBy === 'duration') {
      list.sort((a, b) => Number(a.test.durationMinutes || 0) - Number(b.test.durationMinutes || 0));
    } else if (sortBy === 'questions') {
      list.sort((a, b) => Number(b.test.totalQuestions || 0) - Number(a.test.totalQuestions || 0));
    }
    return list;
  }, [displayedItems, sortBy, participantsCounts]);

  // Batch-fetch participant counts for the tests on screen (leaf list, or
  // the visible slice of search results). Graceful fallback: if the RPC is
  // unavailable, counts stay empty and cards omit them.
  const countFetchIds = useMemo(() => {
    // Only the visible slice: combined 'All' lists can hold the whole
    // catalogue, and participant counts are fetched as more rows show.
    const source = searchQuery.trim()
      ? globalSearchMatches.slice(0, visibleCount)
      : [
          ...sortedDisplayedItems.slice(0, visibleCount),
          ...sortedDisplayedItems.filter((i) => attemptSummaries[i.test.id]).slice(0, 2),
        ].map((i) => i.test);
    return [...new Set(source.map((t) => t.id).filter(Boolean))];
  }, [searchQuery, globalSearchMatches, visibleCount, sortedDisplayedItems, attemptSummaries]);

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

  // Back from Subject Practice returns to the category rows, keeping the
  // current exam/stage/year scope (including any 'All' choices).
  const handleBackOneStep = () => {
    setDrilled(false);
    onChangeSelection({
      ...selection,
      modeKey: isAllExams || cbtKey === 'all' || yearKey === 'all' ? 'all' : 'full',
      sectionKey: null,
      tradeKey: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ---- Cascading selectors: Exam -> Stage -> Type -> Year ----
  // Every selector offers an 'All' option that combines its buckets, and
  // the choices combine freely across selectors. Counts are real deduped
  // catalogue counts for the scope each option would produce.
  const stageOptions = useMemo(() => {
    if (!hasExamScope) return [];
    const map = new Map();
    for (const exam of examScopeStats) {
      for (const yr of exam.years) {
        for (const cbt of yr.cbts) {
          // The CBAT simulator has no test list; it stays an ALP-only stage
          // rather than appearing under All Exams.
          if (isAllExams && cbt.isCbatSimulator) continue;
          if (!map.has(cbt.key)) map.set(cbt.key, { ...cbt, years: [] });
          const cur = map.get(cbt.key);
          if (!cur.years.includes(yr.key)) cur.years.push(yr.key);
        }
      }
    }
    return Array.from(map.values()).map((st) => {
      const years = [...st.years].sort((a, b) => String(b).localeCompare(String(a)));
      // Count within the selected year when the stage exists there; if it
      // does not, choosing it moves to its latest year, so count that scope.
      let items = examYearItems.filter((i) => i.meta.cbtKey === st.key);
      if (yearKey !== 'all' && items.length === 0 && !st.isCbatSimulator) {
        items = dedupeItems(
          annotatedCatalog.filter(
            (i) =>
              (isAllExams || i.meta?.examKey === selectedExam?.key) && i.meta?.cbtKey === st.key
          )
        );
      }
      return { ...st, years, totalCount: items.length, freeCount: freeCountOf(items) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasExamScope, examScopeStats, isAllExams, examYearItems, yearKey, annotatedCatalog, selectedExam, isGuestDemoTest]);

  const yearOptions = useMemo(() => {
    if (!hasExamScope) return [];
    const map = new Map();
    for (const exam of examScopeStats) {
      for (const yr of exam.years) {
        if (cbtKey !== 'all' && !yr.cbts.some((c) => c.key === cbtKey)) continue;
        if (!map.has(yr.key)) {
          map.set(
            yr.key,
            isAllExams
              ? { key: yr.key, label: `Year ${yr.key}`, shortLabel: `Year ${yr.key}`, subtitle: 'All exam tracks' }
              : { key: yr.key, label: yr.label, shortLabel: yr.shortLabel, subtitle: yr.subtitle }
          );
        }
      }
    }
    return Array.from(map.values())
      .sort((a, b) => String(b.key).localeCompare(String(a.key)))
      .map((yr) => {
        const items = examStageItems.filter((i) => i.meta.yearKey === yr.key);
        return { ...yr, totalCount: items.length, freeCount: freeCountOf(items) };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasExamScope, examScopeStats, cbtKey, isAllExams, examStageItems, isGuestDemoTest]);

  const typeOptions = useMemo(() => {
    if (!hasExamScope || selectedCbt?.isCbatSimulator) return [];
    return [
      {
        key: 'all',
        label: 'All Types',
        sub: 'Full length and sectional tests together',
        count: scopedItems.length,
        freeCount: freeCountOf(scopedItems),
      },
      {
        key: 'full',
        label: selectedCbt?.isTradeStage ? 'Trade Papers' : 'Full Length Tests',
        count: fullItems.length,
        freeCount: freeCountOf(fullItems),
      },
      ...(sectionalItems.length
        ? [{ key: 'sectional', label: 'Sectional Tests', count: sectionalItems.length, freeCount: freeCountOf(sectionalItems) }]
        : []),
      { key: 'subject', label: 'Subject Practice', sub: 'Subject, chapter and topic wise', count: null, freeCount: null },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasExamScope, selectedCbt, scopedItems, fullItems, sectionalItems, isGuestDemoTest]);

  const chooseExam = (examKey) => {
    setTab('mock');
    setDrilled(false);
    if (examKey === 'all') {
      // All Exams starts fully combined; stage/type/year can then narrow it.
      onChangeSelection({ examKey: 'all', yearKey: 'all', cbtKey: 'all', modeKey: 'all', sectionKey: null, tradeKey: null });
    } else {
      onChangeSelection(
        examKey
          ? getInitialSelectionForExam(examKey)
          : { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null }
      );
    }
  };
  const chooseStage = (stage) => {
    setDrilled(false);
    if (!['full', 'sectional', 'all'].includes(activeMode)) setTab('mock');
    if (stage === 'all') {
      onChangeSelection({
        ...selection,
        yearKey,
        cbtKey: 'all',
        modeKey: ['full', 'sectional', 'all'].includes(activeMode) ? activeMode : 'all',
        sectionKey: null,
        tradeKey: null,
      });
      return;
    }
    if (stage.isCbatSimulator) setTab('mock');
    // Keep the selected year (or All Years) when the stage exists there;
    // otherwise move to the latest year that has this stage.
    const nextYear = yearKey === 'all' || stage.years.includes(yearKey) ? yearKey : stage.years[0];
    onChangeSelection({
      examKey: selection.examKey,
      yearKey: nextYear,
      cbtKey: stage.key,
      modeKey: stage.isCbatSimulator
        ? 'cbat'
        : ['full', 'sectional', 'all'].includes(activeMode)
          ? activeMode
          : 'full',
      sectionKey: null,
      tradeKey: null,
    });
  };
  const chooseType = (nextModeKey) => {
    setTab('mock');
    setDrilled(true);
    onChangeSelection({ ...selection, modeKey: nextModeKey, sectionKey: null, tradeKey: null });
  };
  const chooseYear = (nextYearKey) => {
    setDrilled(false);
    onChangeSelection({ ...selection, yearKey: nextYearKey, sectionKey: null, tradeKey: null });
  };
  const chooseSubject = (sectionKey) => {
    setDrilled(true);
    // A specific subject and a specific trade together would empty an
    // All Types list, so each specific choice clears the other filter.
    onChangeSelection({ ...selection, sectionKey, tradeKey: sectionKey ? null : selection?.tradeKey ?? null });
  };
  const chooseTrade = (tradeKey) => {
    setDrilled(true);
    onChangeSelection({ ...selection, tradeKey, sectionKey: tradeKey ? null : selection?.sectionKey ?? null });
  };
  const chooseTab = (next) => {
    setTab(next);
    setDrilled(next !== 'mock');
    if (next === 'notes') onChangeSelection({ ...selection, modeKey: 'notes', sectionKey: null, tradeKey: null });
    else if (next === 'pyp' || activeMode === 'notes' || activeMode === 'subject') onChangeSelection({ ...selection, modeKey: 'full', sectionKey: null, tradeKey: null });
  };

  const typeLabel =
    activeMode === 'all'
      ? 'All Types'
      : activeMode === 'cbat'
        ? 'CBAT Simulator'
        : activeMode === 'subject'
          ? 'Subject Practice'
          : activeMode === 'notes'
            ? 'Study Notes'
            : typeOptions.find((t) => t.key === activeMode)?.label || 'Full Length Tests';
  const stageValue = !hasExamScope
    ? 'Select exam first'
    : cbtKey === 'all'
      ? 'All Stages'
      : selectedCbt?.shortLabel || 'Select Stage';
  const yearValue = !hasExamScope
    ? 'Select exam first'
    : yearKey === 'all'
      ? 'All Years'
      : yearOptions.find((y) => y.key === yearKey)?.shortLabel || selectedYear?.shortLabel || 'Select Year';

  // Base list a subject/trade 'All' choice returns to, for honest counts.
  const subjectBaseItems = activeMode === 'all' ? scopedItems : sectionalItems;
  const tradeBaseItems = activeMode === 'all' ? scopedItems : fullItems;

  const renderTestItem = (item, keyPrefix = '') => (
    <div key={`${keyPrefix}${item.test.id}`} className={showItemTags ? 'grid grid-rows-[auto_1fr] gap-2 min-w-0' : 'min-w-0'}>
      {showItemTags && (
        <span className="justify-self-start px-2.5 py-1 rounded-full bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] text-xs font-semibold text-[#102A43] break-words">
          {itemTag(item)}
        </span>
      )}
      <TestCard
        test={item.test}
        accessStatus={getTestAccess(item.test)}
        isGuestDemo={isGuestDemoTest(item.test)}
        savedSession={savedSessions.find((x) => x.testId === item.test.id) || null}
        attemptSummary={attemptSummaries[item.test.id]}
        participantsCount={participantsCounts[item.test.id] ?? null}
        loadingTestId={loadingTestId}
        onStartMock={onStartMock}
        onResumeTest={onResumeTest}
        onDiscardSavedSession={onDiscardSavedSession}
        onViewAttemptResult={onViewAttemptResult}
        onOpenPassPro={onOpenPassPro}
      />
    </div>
  );

  // ---- Step-by-step flow -------------------------------------------------
  // Canonical order; a step is only "shown" when it offers a real choice
  // (single-option / irrelevant steps are skipped gracefully). The chosen
  // path stays in the StepPathBar; Back returns to the previous shown
  // step, tapping a path item revisits that step, Change restarts.
  const subjectStepApplicable =
    ['sectional', 'all'].includes(activeMode) && sectionalItems.length > 0;
  const tradeStepApplicable =
    ['full', 'all'].includes(activeMode) && tradeItems.length > 0;
  const stepDefs = [
    { key: 'exam', label: 'Select Exam', shown: true, value: hasExamScope ? (selectedExam ? selectedExam.shortTitle : 'All Exams') : null },
    { key: 'stage', label: 'Select Stage', shown: hasExamScope && stageOptions.length > 1, value: hasExamScope ? stageValue : null },
    { key: 'type', label: 'Select Type', shown: hasExamScope && activeMode !== 'cbat', value: hasExamScope ? typeLabel : null },
    { key: 'year', label: 'Select Year', shown: hasExamScope && activeMode !== 'cbat' && yearOptions.length > 1, value: hasExamScope && activeMode !== 'cbat' ? yearValue : null },
    { key: 'subject', label: 'Select Subject', shown: subjectStepApplicable, value: subjectStepApplicable ? (activeSectionKey ? (SECTION_LABELS[activeSectionKey]?.label || activeSectionKey) : 'All Subjects') : null },
    // In All Types a specific subject already narrows the list, so the
    // trade step is only offered while All Subjects is chosen.
    { key: 'trade', label: 'Select Trade', shown: tradeStepApplicable && !(activeMode === 'all' && activeSectionKey), value: tradeStepApplicable ? (activeTradeKey ? (CBT2_PART_B_TRADES.find((tr) => tr.key === activeTradeKey)?.name || activeTradeKey) : 'All Trades') : null },
    { key: 'content', label: 'Tests', shown: true, value: null },
  ];
  const shownSteps = stepDefs.filter((d) => d.shown);
  const stepIndex = stepDefs.findIndex((d) => d.key === step);

  // Land on content if an exam arrives externally (deep link) while the
  // exam step is showing, unless the student pressed Change themselves.
  useEffect(() => {
    if (step === 'exam' && hasExamScope && !userRestartedRef.current) setStep('content');
    if (!hasExamScope && step !== 'exam') setStep('exam');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasExamScope, step]);

  // Auto-skip a step that stopped offering a real choice after the
  // previous selection (e.g. the chosen year has no sectional tests).
  useEffect(() => {
    if (!hasExamScope || step === 'exam' || step === 'content') return;
    if (annotatedCatalog.length === 0) return;
    const def = stepDefs.find((d) => d.key === step);
    if (def && !def.shown) {
      const next = shownSteps.find((d) => stepDefs.findIndex((x) => x.key === d.key) > stepIndex);
      setStep(next ? next.key : 'content');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, hasExamScope, stageOptions.length, yearOptions.length, subjectStepApplicable, tradeStepApplicable, activeMode, annotatedCatalog.length]);

  const goBackStep = () => {
    const prev = [...shownSteps].reverse().find(
      (d) => stepDefs.findIndex((x) => x.key === d.key) < stepIndex
    );
    if (prev) {
      if (prev.key === 'exam') userRestartedRef.current = true;
      setStep(prev.key);
    }
  };
  const restartSteps = () => {
    userRestartedRef.current = true;
    setDrilled(false);
    setStep('exam');
  };

  // Subject/trade availability for a year that is about to be chosen
  // (current scoped items still describe the previous year).
  const scopeForYear = (nextYearKey) =>
    dedupeItems(
      annotatedCatalog.filter(
        (item) =>
          matchesExam(item) &&
          (nextYearKey === 'all' || item.meta?.yearKey === nextYearKey) &&
          (cbtKey === 'all' || item.meta?.cbtKey === cbtKey)
      )
    );
  const afterYearStep = (nextYearKey) => {
    const items = scopeForYear(nextYearKey);
    if (['sectional', 'all'].includes(activeMode) && items.some((i) => i.meta.modeKey === 'sectional')) return 'subject';
    if (['full', 'all'].includes(activeMode) && items.some((i) => i.meta.modeKey === 'full' && i.test.tradeKey)) return 'trade';
    return 'content';
  };

  const chooseExamStep = (examKey) => {
    userRestartedRef.current = false;
    chooseExam(examKey);
    const stages =
      examKey === 'all'
        ? new Set(examStats.flatMap((e) => e.years.flatMap((y) => y.cbts.map((c) => c.key))))
        : new Set(
            (examStats.find((e) => e.key === examKey)?.years || []).flatMap((y) =>
              y.cbts.map((c) => c.key)
            )
          );
    setStep(stages.size > 1 ? 'stage' : 'type');
  };
  const chooseStageStep = (stage) => {
    chooseStage(stage);
    setStep(stage !== 'all' && stage.isCbatSimulator ? 'content' : 'type');
  };
  const chooseTypeStep = (nextModeKey) => {
    chooseType(nextModeKey);
    if (yearOptions.length > 1) { setStep('year'); return; }
    if (['sectional', 'all'].includes(nextModeKey) && sectionalItems.length > 0) { setStep('subject'); return; }
    if (['full', 'all'].includes(nextModeKey) && tradeItems.length > 0) { setStep('trade'); return; }
    setStep('content');
  };
  const chooseYearStep = (nextYearKey) => {
    chooseYear(nextYearKey);
    setDrilled(true);
    setStep(afterYearStep(nextYearKey));
  };
  const chooseSubjectStep = (sectionKey) => {
    chooseSubject(sectionKey);
    setStep(!sectionKey && tradeStepApplicable && activeMode === 'all' ? 'trade' : 'content');
  };
  const chooseTradeStep = (tradeKey) => {
    chooseTrade(tradeKey);
    setStep('content');
  };

  const examStepOptions = [
    { key: 'all', label: 'All Exams', sub: 'Browse every exam track together', selected: isAllExams, count: allExamItems.length, freeCount: allExamFreeCount, onSelect: () => chooseExamStep('all') },
    ...examStats.map((e) => {
      const attempted = annotatedCatalog.filter(
        (x) => x.meta?.examKey === e.key && attemptSummaries[x.test.id]
      ).length;
      return {
        key: e.key, label: e.title,
        sub: [e.badge, attempted > 0 ? `${attempted} completed` : null].filter(Boolean).join(' · '),
        selected: e.key === selectedExam?.key,
        count: examCounts.get(e.key)?.total ?? e.totalCount,
        freeCount: examCounts.get(e.key)?.free ?? e.freeCount,
        onSelect: () => chooseExamStep(e.key),
      };
    }),
  ];
  const stageStepOptions = [
    {
      key: 'all', label: 'All Stages',
      sub: isAllExams ? 'Every stage across all exams' : 'Every stage of this exam',
      selected: cbtKey === 'all',
      count: examYearItems.length, freeCount: freeCountOf(examYearItems),
      onSelect: () => chooseStageStep('all'),
    },
    ...stageOptions.map((st) => ({
      key: st.key,
      label: isAllExams ? st.shortLabel : st.label,
      sub: isAllExams ? 'Across all exam tracks' : st.patternInfo,
      selected: st.key === cbtKey,
      count: st.isCbatSimulator ? null : st.totalCount,
      freeCount: st.isCbatSimulator ? null : st.freeCount,
      onSelect: () => chooseStageStep(st),
    })),
  ];
  const typeStepOptions = typeOptions.map((t) => ({
    ...t, selected: t.key === activeMode && tab === 'mock', onSelect: () => chooseTypeStep(t.key),
  }));
  const yearStepOptions = [
    {
      key: 'all', label: 'All Years', sub: 'Every year cycle together',
      selected: yearKey === 'all',
      count: examStageItems.length, freeCount: freeCountOf(examStageItems),
      onSelect: () => chooseYearStep('all'),
    },
    ...yearOptions.map((yr) => ({
      key: yr.key, label: yr.label, sub: yr.subtitle, selected: yr.key === yearKey,
      count: yr.totalCount, freeCount: yr.freeCount,
      onSelect: () => chooseYearStep(yr.key),
    })),
  ];
  const subjectStepOptions = [
    {
      key: 'all', label: 'All Subjects', selected: !activeSectionKey,
      count: subjectBaseItems.length, freeCount: freeCountOf(subjectBaseItems),
      onSelect: () => chooseSubjectStep(null),
    },
    ...availableSectionals.map((sec) => ({
      key: sec.key, label: sec.label, selected: activeSectionKey === sec.key,
      count: sec.count, freeCount: sec.freeCount,
      onSelect: () => chooseSubjectStep(sec.key),
    })),
  ];
  const tradeStepOptions = [
    {
      key: 'all', label: 'All Trades',
      sub: tradeBaseItems.length !== tradeItems.length ? 'No trade filter' : undefined,
      selected: !activeTradeKey,
      count: tradeBaseItems.length, freeCount: freeCountOf(tradeBaseItems),
      onSelect: () => chooseTradeStep(null),
    },
    ...CBT2_PART_B_TRADES.map((tr) => {
      const items = tradeItems.filter((i) => i.test.tradeKey === tr.key);
      return {
        key: tr.key, label: tr.name, selected: activeTradeKey === tr.key,
        count: items.length, freeCount: freeCountOf(items),
        onSelect: () => chooseTradeStep(tr.key),
      };
    }).filter((o) => o.count > 0),
  ];
  const stepOptionsByKey = {
    exam: examStepOptions,
    stage: stageStepOptions,
    type: typeStepOptions,
    year: yearStepOptions,
    subject: subjectStepOptions,
    trade: tradeStepOptions,
  };

  // Chosen path for the steps before the current one (all of them on the
  // content step). Shown steps are tappable to revisit; skipped steps
  // display their implicit value without an action.
  const pathSteps = stepDefs
    .slice(0, step === 'content' ? stepDefs.length - 1 : stepIndex)
    .filter((d) => d.value)
    .map((d) => ({
      label: d.label,
      value: d.value,
      onClick: d.shown
        ? () => {
            if (d.key === 'exam') userRestartedRef.current = true;
            setStep(d.key);
          }
        : undefined,
    }));
  const hasPreviousStep = shownSteps.some(
    (d) => stepDefs.findIndex((x) => x.key === d.key) < stepIndex
  );

  // ---- Section hub (landing) -------------------------------------------
  // Grouped Checker-style tiles. Exam tiles open that exam's existing
  // cascading stage/type/year flow; a deep link (?exam=) still lands
  // directly on the content step, with the back bar returning here.
  const navTile = (tab, href, tile) =>
    onNavigateTab
      ? { ...tile, onClick: () => { onNavigateTab(tab); window.scrollTo({ top: 0, behavior: 'smooth' }); } }
      : { ...tile, href };
  const orderedExams = [...examStats].sort((a, b) => {
    const ia = EXAM_TILE_ORDER.indexOf(a.key);
    const ib = EXAM_TILE_ORDER.indexOf(b.key);
    return (ia === -1 ? EXAM_TILE_ORDER.length : ia) - (ib === -1 ? EXAM_TILE_ORDER.length : ib);
  });
  const hubGroups = [
    {
      label: 'Railway Exams',
      tiles: [
        ...orderedExams.map((e) => {
          const meta = EXAM_TILE_META[e.key] || {};
          const total = examCounts.get(e.key)?.total ?? e.totalCount;
          const free = examCounts.get(e.key)?.free ?? e.freeCount;
          const attempted = annotatedCatalog.filter(
            (x) => x.meta?.examKey === e.key && attemptSummaries[x.test.id]
          ).length;
          return {
            icon: meta.icon || Layers,
            tint: meta.tint,
            title: meta.title || e.shortTitle,
            desc: [
              `${total} tests`,
              free > 0 ? `${free} free` : null,
              attempted > 0 ? `${attempted} completed` : null,
              'Hindi & English',
            ].filter(Boolean).join(' • '),
            badge: free > 0 ? 'FREE' : undefined,
            onClick: () => chooseExamStep(e.key),
          };
        }),
        {
          icon: Layers,
          tint: 'bg-[#EEF4FA] text-[#102A43]',
          title: 'All Exams',
          desc: `${allExamItems.length} tests${allExamFreeCount > 0 ? ` • ${allExamFreeCount} free` : ''} • Every exam track together`,
          badge: allExamFreeCount > 0 ? 'FREE' : undefined,
          onClick: () => chooseExamStep('all'),
        },
      ],
    },
    {
      label: 'More Practice',
      tiles: [
        navTile('toughest-questions', '/toughest-questions', {
          icon: Flame,
          tint: 'bg-[#FDECEC] text-[#B42318]',
          title: 'Toughest Questions Mock',
          desc: 'Toughest 100/150/200 from every shift • Chapter-wise PDF with answers',
          badge: 'FREE',
        }),
        navTile('ai-personal-mock', '/ai-personal-mock', {
          icon: Sparkles,
          tint: 'bg-[#F3EEFC] text-[#5B3FA8]',
          title: 'AI Personal Mock',
          desc: 'Built from your weak topics • Free',
          badge: 'FREE',
        }),
        navTile('live-tests', '/live-tests', {
          icon: Radio,
          tint: 'bg-[#FDECEC] text-[#B42318]',
          title: 'Live Tests',
          desc: 'Daily All-India live test, 9 AM–9 PM IST • Live rank & leaderboard',
          badge: 'FREE',
        }),
        {
          icon: Crown,
          tint: 'bg-[#FFF3EC] text-[#C24E0A]',
          title: 'Pass Pro',
          desc: isPaidPro ? 'Your Pass Pro is active • Every test unlocked' : 'Unlock every test and PYQ • ₹49/year, no auto-debit',
          badge: isPaidPro ? 'ACTIVE' : 'PRO',
          onClick: () => onOpenPassPro?.(),
        },
      ],
    },
    ...(UPCOMING_SYLLABUS_EXAMS.length
      ? [{
          label: 'More Railway Exams',
          desc: 'Syllabus and practice for upcoming exams. Full mock test series will be added as papers are released.',
          tiles: UPCOMING_SYLLABUS_EXAMS.map((u) => ({
            icon: /RPF/i.test(u.title) ? ShieldCheck : Landmark,
            tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
            title: u.title,
            desc: u.tag,
            onClick: () => onOpenSyllabus?.(u.examId),
          })),
        }]
      : []),
  ];

  const goToHub = () => {
    restartSteps();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderStepFlow = () =>
    step === 'exam' ? (
      <div className="space-y-3">
        {hasExamScope && userRestartedRef.current && (
          <button
            type="button"
            onClick={() => setStep('content')}
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#C24E0A] hover:text-[#A84308] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {selectedExam ? selectedExam.shortTitle : 'All Exams'} tests
          </button>
        )}
        <ServiceHub
          title="All Services"
          subtitle="Choose an exam to open its mock tests, or pick a practice service."
          ariaLabel="Mock test services"
          groups={hubGroups}
        />
      </div>
    ) : (
    <div className="space-y-3">
      <ServiceBackBar
        title={selectedExam ? `${selectedExam.shortTitle} Mock Tests` : 'All Exams Mock Tests'}
        backLabel="All Mock Tests"
        onBack={goToHub}
      />
      <StepPathBar
        steps={pathSteps}
        onBack={
          hasPreviousStep
            ? goBackStep
            : step === 'exam' && hasExamScope && userRestartedRef.current
              ? () => setStep('content')
              : null
        }
        onChange={restartSteps}
      />
      {step !== 'content' && (
        <StepOptions
          label={stepDefs[stepIndex]?.label || 'Select'}
          options={stepOptionsByKey[step] || []}
          stepNumber={hasExamScope ? shownSteps.findIndex((d) => d.key === step) + 1 : null}
          totalSteps={hasExamScope ? shownSteps.length - 1 : null}
        />
      )}
    </div>
    );

  const renderTabs = () => (
    <div className="flex gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)]" role="tablist" aria-label="Test sections">
      {[
        { key: 'mock', label: 'Mock Tests' },
        { key: 'pyp', label: 'Previous Year Papers' },
        { key: 'notes', label: 'Study Notes' },
      ].map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={tab === t.key}
          onClick={() => chooseTab(t.key)}
          className={`flex-1 sm:flex-none min-h-[48px] px-3 sm:px-5 rounded-[10px] text-sm sm:text-[15px] cursor-pointer touch-manipulation transition-colors ${
            tab === t.key
              ? 'bg-[#102A43] text-white font-bold'
              : 'text-[#5B6570] font-semibold hover:bg-[#F5F8FC] hover:text-[#102A43]'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  // Clean category rows (count + name + free count + chevron). Tapping a
  // row drills into that category's test list.
  const renderCategoryRows = () => (
    <div className="space-y-3">
      {typeOptions.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => chooseType(t.key)}
          className="w-full min-h-[68px] px-5 py-4 flex items-center gap-3 text-left cursor-pointer touch-manipulation bg-white border border-[#E1E9F1] rounded-2xl shadow-[0_2px_12px_rgba(16,42,67,0.06)] hover:border-[#C24E0A]/40 group transition-colors"
        >
          <span className="flex-1 min-w-0">
            <span className="block text-base font-bold text-[#102A43] truncate">
              {t.count != null ? `${t.count} ` : ''}{t.label}
            </span>
            {t.sub && <span className="block text-[13px] text-[#5B6570] mt-0.5 truncate">{t.sub}</span>}
          </span>
          {t.freeCount != null && t.freeCount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#E7F3EC] text-[13px] font-bold text-[#1E7A46] shrink-0 tabular-nums">{t.freeCount} Free Tests</span>
          )}
          <ChevronRight className="w-5 h-5 text-[#9AA5B1] group-hover:text-[#C24E0A] shrink-0" />
        </button>
      ))}
    </div>
  );

  return (
    <div className="bg-[#F5F8FC] text-[#1C2733]">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 sm:space-y-8">
      {/* Clean header: exam title + total/free counts + one search field */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <span aria-hidden="true" className="block w-10 h-1 rounded-full bg-[#C24E0A] mb-3" />
            <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight leading-tight text-[#102A43] break-words">
              {step === 'exam' || !hasExamScope
                ? 'Railway Mock Test Series'
                : selectedExam
                  ? `${selectedExam.title} Mock Test Series`
                  : 'All Railway Exams Mock Test Series'}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#5B6570] mt-2">Available in Hindi and English</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            <span className="px-3.5 py-2 rounded-full bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] text-[#102A43] text-sm font-bold">
              {step !== 'exam' && selectedExam
                ? `${examCounts.get(selectedExam.key)?.total ?? selectedExam.totalCount} Total Tests`
                : step !== 'exam' && isAllExams
                  ? `${allExamItems.length} Total Tests`
                  : `${TEST_COUNT_LABEL} Tests`}
            </span>
            {hasExamScope && step !== 'exam' && (
              <span className="px-3.5 py-2 rounded-full bg-[#E7F3EC] text-[#1E7A46] text-sm font-bold">
                {selectedExam
                  ? (examCounts.get(selectedExam.key)?.free ?? selectedExam.freeCount)
                  : allExamFreeCount}{' '}
                Free Tests
              </span>
            )}
          </div>
        </div>
        <div className="relative">
          <Search className="w-5 h-5 text-[#5B6570] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exam, shift date, trade or subject..."
            className="w-full min-h-[56px] pl-12 pr-12 rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] focus:border-[#C24E0A] text-base text-[#1C2733] placeholder-[#68707A] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-[#5B6570] hover:text-[#102A43] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {!searchQuery.trim() && renderStepFlow()}
        {hasExamScope && step === 'content' && !searchQuery.trim() && renderTabs()}
      </div>

      {(step === 'exam' || step === 'content' || searchQuery.trim()) && (
        <ContinueTestsSection
          savedSessions={savedSessions}
          railwayTests={railwayTests}
          loadingTestId={loadingTestId}
          onResumeTest={onResumeTest}
          onDiscardSavedSession={onDiscardSavedSession}
        />
      )}

      {/* SEARCH OVERRIDE */}
      {searchQuery.trim() ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] text-sm">
            <span className="font-bold text-[#1C2733] min-w-0 break-words">
              Results for <span className="text-[#102A43]">&ldquo;{searchQuery.trim()}&rdquo;</span> ({globalSearchMatches.length})
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="shrink-0 min-h-[44px] px-4 py-1 rounded-[10px] bg-[#F5F8FC] border border-[#E1E9F1] text-[#102A43] font-bold cursor-pointer hover:text-[#C24E0A]"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
      ) : step !== 'content' ? (
        /* Selector step: only the current step's options (above) plus,
           on the exam step, the suggested test and syllabus shortcuts. */
        step === 'exam' ? (
          <div className="space-y-5">
          {suggestedTest && (
            <div className="p-5 sm:p-6 bg-white border border-[#E1E9F1] rounded-2xl shadow-[0_2px_12px_rgba(16,42,67,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5 min-w-0">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#EEF4FA] text-[#102A43] text-[11px] font-bold uppercase tracking-wider">
                  {suggestedTest.kind === 'resume' ? 'Continue Test' : 'Suggested Free Test'}
                </span>
                <div className="text-base sm:text-lg font-bold text-[#102A43] mt-2 break-words">{suggestedTest.test.title}</div>
                <div className="text-sm text-[#5B6570] mt-1 tabular-nums">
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
                className="min-h-[48px] w-full sm:w-auto px-6 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{suggestedTest.kind === 'resume' ? 'Resume' : 'Start Free'}</span>
              </button>
            </div>
          )}

          </div>
        ) : null
      ) : activeMode === 'cbat' ? (
        /* CBAT PSYCHOMETRIC SIMULATOR */
        <div className="space-y-4">
          <div className="p-6 sm:p-10 bg-white border border-[#E1E9F1] rounded-2xl shadow-[0_2px_12px_rgba(16,42,67,0.06)] space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF4FA] text-[#102A43] flex items-center justify-center mx-auto">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#102A43]">RRB ALP Stage-3 CBAT Psychometric Simulator</h3>
            <p className="text-sm sm:text-base text-[#3D4A57] max-w-xl mx-auto leading-relaxed">
              All 5 RDSO timed psychometric batteries (Memory, Following Directions, Depth Perception, Concentration, Perceptual Speed) with normalized T-Score cutoff gauge.
            </p>
            <button
              type="button"
              onClick={onOpenCbatSimulator}
              className="min-h-[52px] px-7 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-[15px] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch CBAT Batteries →</span>
            </button>
          </div>
        </div>
      ) : activeMode === 'subject' ? (
        /* SUBJECT -> CHAPTER -> TOPIC VERTICAL DRILL */
        <div className="space-y-4">
          <Suspense fallback={<div className="h-64 rounded-2xl rp-shimmer" aria-busy="true" />}>
            <NestedSubjectDrillPanel
              cbtTests={fullItems.map((i) => i.test)}
              getTestAccess={getTestAccess}
              examTitle={selectedExam?.shortTitle || 'All Exams'}
              yearLabel={yearValue}
              cbtLabel={stageValue}
              onBackToCategories={handleBackOneStep}
              onStartTopicQuiz={onStartTopicQuiz}
              onOpenNcertNotes={onOpenNcertNotes}
              onOpenPassPro={onOpenPassPro}
              lang={lang}
            />
          </Suspense>
        </div>
      ) : activeMode === 'notes' ? (
        /* STUDY NOTES */
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-[#E1E9F1] divide-y divide-[#E1E9F1] overflow-hidden shadow-[0_2px_12px_rgba(16,42,67,0.06)]">
            <button
              type="button"
              onClick={() => onOpenNcertNotes('maths')}
              className="w-full p-5 sm:p-6 hover:bg-[#F5F8FC] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group transition-colors"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#C24E0A]">Maths Notes</div>
                <div className="text-base font-bold text-[#102A43] mt-1.5 group-hover:text-[#B34A08]">
                  Chapter-wise Maths notes with solved previous-year questions
                </div>
                <div className="text-sm text-[#5B6570] mt-1 leading-relaxed">
                  Number System, Divisibility, HCF–LCM, VBODMAS, Recurring Decimals &amp; Surds.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onOpenNcertNotes('ncert')}
              className="w-full p-5 sm:p-6 hover:bg-[#F5F8FC] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group transition-colors"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#102A43]">NCERT Science Notes</div>
                <div className="text-base font-bold text-[#102A43] mt-1.5 group-hover:text-[#102A43]">
                  Class 9 and 10 Science notes, chapter by chapter
                </div>
                <div className="text-sm text-[#5B6570] mt-1 leading-relaxed">
                  Physics, Chemistry &amp; Biology complete railway exam hotspot notes.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#102A43] shrink-0" />
            </button>
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="w-full p-5 sm:p-6 hover:bg-[#F5F8FC] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group transition-colors"
            >
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#C24E0A]">Printable PDF Papers</div>
                <div className="text-base font-bold text-[#102A43] mt-1.5 group-hover:text-[#B34A08]">
                  Export Printable {selectedExam?.shortTitle || 'All Exams'} Question &amp; Solution PDFs
                </div>
                <div className="text-sm text-[#5B6570] mt-1 leading-relaxed">
                  Download solved papers in English, हिंदी, or Bilingual layout.
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5B6570] group-hover:text-[#B34A08] shrink-0" />
            </button>
          </div>
        </div>
      ) : (
        /* LEAF LEVEL: TEST CARDS INSIDE CHOSEN FOLDER */
        <div className="space-y-4">
          {showItemTags && tab === 'mock' && (
            <p className="text-sm text-[#5B6570] leading-relaxed">
              Showing tests across{' '}
              {[
                isAllExams && 'all exams',
                cbtKey === 'all' && 'all stages',
                yearKey === 'all' && 'all years',
                activeMode === 'all' && 'all types',
              ]
                .filter(Boolean)
                .join(', ')}
              . Each test is labelled with its exam, stage and year.
            </p>
          )}

          {tab === 'mock' && !drilled ? (
            renderCategoryRows()
          ) : (
          <>
          {tab === 'mock' && (
            <button type="button" onClick={() => setDrilled(false)} className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#C24E0A] hover:text-[#A84308] cursor-pointer">
              <ArrowLeft className="w-4 h-4" /> All Categories
            </button>
          )}
          {tab === 'pyp' && sortedDisplayedItems.some((i) => attemptSummaries[i.test.id]) && (
            <div>
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-[#102A43] mb-4"><span aria-hidden="true" className="w-1 h-5 rounded-full bg-[#C24E0A]" />Previously Attempted</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {sortedDisplayedItems
                  .filter((i) => attemptSummaries[i.test.id])
                  .slice(0, 2)
                  .map((item) => renderTestItem(item, 'attempted-'))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-between">
            <div className="sm:w-56">
              <CascadeSelector
                id="show" label="Show" openId={openSelector} setOpenId={setOpenSelector}
                value={{ all: 'All Tests', free: 'Free Tests', unattempted: 'Unattempted', attempted: 'Attempted' }[statusFilter]}
                options={[
                  { key: 'all', label: 'All Tests', selected: statusFilter === 'all', onSelect: () => setStatusFilter('all') },
                  { key: 'free', label: 'Free Tests', selected: statusFilter === 'free', onSelect: () => setStatusFilter('free') },
                  { key: 'unattempted', label: 'Unattempted', selected: statusFilter === 'unattempted', onSelect: () => setStatusFilter('unattempted') },
                  { key: 'attempted', label: 'Attempted', selected: statusFilter === 'attempted', onSelect: () => setStatusFilter('attempted') },
                ]}
              />
            </div>
            <div className="sm:w-56">
              <CascadeSelector
                id="sort" label="Sort By" openId={openSelector} setOpenId={setOpenSelector}
                value={{ default: 'Default', attempted: 'Most Attempted', duration: 'Shortest Duration', questions: 'Most Questions' }[sortBy === 'attempted' && !hasParticipantsData ? 'default' : sortBy]}
                options={[
                  { key: 'default', label: 'Default', selected: sortBy === 'default', onSelect: () => { setSortBy('default'); setVisibleCount(12); } },
                  ...(hasParticipantsData ? [{ key: 'attempted', label: 'Most Attempted', selected: sortBy === 'attempted', onSelect: () => { setSortBy('attempted'); setVisibleCount(12); } }] : []),
                  { key: 'duration', label: 'Shortest Duration', selected: sortBy === 'duration', onSelect: () => { setSortBy('duration'); setVisibleCount(12); } },
                  { key: 'questions', label: 'Most Questions', selected: sortBy === 'questions', onSelect: () => { setSortBy('questions'); setVisibleCount(12); } },
                ]}
              />
            </div>
          </div>
          <p className="text-sm text-[#5B6570] font-semibold tabular-nums">
            Showing {Math.min(visibleCount, sortedDisplayedItems.length)} of {sortedDisplayedItems.length} Tests
          </p>

          {sortedDisplayedItems.length === 0 ? (
            <div className="py-14 px-6 text-center rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] space-y-4">
              <CheckCircle2 className="w-7 h-7 text-[#5B6570] mx-auto" />
              <div className="text-base font-bold text-[#102A43]">No tests match this selection yet.</div>
              <button
                type="button"
                onClick={() => {
                  if (statusFilter !== 'all') {
                    setStatusFilter('all');
                  } else {
                    setTab('mock');
                    setDrilled(true);
                    onChangeSelection({ examKey: 'all', yearKey: 'all', cbtKey: 'all', modeKey: 'all', sectionKey: null, tradeKey: null });
                  }
                }}
                className="min-h-[48px] px-6 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                {statusFilter !== 'all' ? 'Show All Tests' : 'Browse All Exams, Stages and Years'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {sortedDisplayedItems.slice(0, visibleCount).map((item) => renderTestItem(item))}
              </div>

              {visibleCount < sortedDisplayedItems.length && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="min-h-[52px] px-7 rounded-[10px] bg-white shadow-[0_2px_12px_rgba(16,42,67,0.06)] border border-[#E1E9F1] text-[#102A43] font-bold text-sm cursor-pointer hover:border-[#C24E0A]/50 hover:text-[#C24E0A] transition-colors"
                  >
                    Show More Tests ({sortedDisplayedItems.length - visibleCount} Remaining)
                  </button>
                </div>
              )}
            </>
          )}
          </>
          )}
        </div>
      )}
      <PassProBanner variant="compact" onOpenPassPro={onOpenPassPro} hide={isPaidPro} />
      <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} onOpenPdfModal={onOpenPdfModal} hideAds={isPaidPro} />
    </div>
    </div>
  );
}
