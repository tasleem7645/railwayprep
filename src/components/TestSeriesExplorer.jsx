import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import {
  Search,
  X,
  Brain,
  BookOpen,
  Calculator,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Cog,
  FileDown,
  FlaskConical,
  Globe,
  LayoutGrid,
  Newspaper,
  Play,
  Sparkles, Flame, TrainFront, GraduationCap, HardHat, Wrench, Layers,
  Radio, Crown, ShieldCheck, Landmark, ClipboardList } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import TestCard from './TestCard';
import ContinueTestsSection from './ContinueTestsSection';
import AdBanner from './AdBanner';
import PassProBanner from './PassProBanner';
import { CBT2_PART_B_TRADES } from '../data/tradeCatalogMeta';
import { TEST_COUNT_LABEL } from '../constants';
import { lazyWithRetry } from '../utils/chunkRecovery';
import { testBucketProgress, chaptersReadingProgress } from '../utils/progressSummary';
import { loadReadingProgressMap } from '../utils/readingProgress';
import { MATHS_CHAPTER_CATALOG } from '../data/maths/mathsCatalog';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';
import ProgressBar from './ProgressBar';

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

// Checker-tile presentation for every nested level below the exam hub
// (stage -> type -> year -> subject/trade -> test list). Every tile shows
// an icon, a title and one line with the real count and free count; a
// FREE badge appears whenever the bucket contains free tests.
const TILE_TINTS = [
  'bg-[#EEF5FC] text-[#1D6FB8]',
  'bg-[#FFF3EC] text-[#C24E0A]',
  'bg-[#ECFDF5] text-[#1E7A46]',
  'bg-[#F3EEFC] text-[#5B3FA8]',
];
const SELECTED_TILE_TINT = 'bg-[#FFE3D3] text-[#C24E0A]';
const STAGE_TILE_META = {
  all: { icon: Layers, tint: TILE_TINTS[0] },
  cbt1: { icon: ClipboardList, tint: TILE_TINTS[0] },
  'cbt2-a': { icon: GraduationCap, tint: TILE_TINTS[3] },
  'cbt2-b': { icon: Wrench, tint: TILE_TINTS[1] },
  cbat: { icon: Brain, tint: TILE_TINTS[3] },
  level1: { icon: HardHat, tint: TILE_TINTS[2] },
  'gr3-cbt': { icon: Wrench, tint: TILE_TINTS[3] },
};
const TYPE_TILE_META = {
  all: { icon: Layers, tint: TILE_TINTS[0] },
  full: { icon: ClipboardList, tint: TILE_TINTS[1] },
  sectional: { icon: LayoutGrid, tint: TILE_TINTS[2] },
  subject: { icon: BookOpen, tint: TILE_TINTS[3] },
  chapter: { icon: BookOpen, tint: TILE_TINTS[0] },
};
const SUBJECT_TILE_META = {
  all: { icon: LayoutGrid, tint: TILE_TINTS[0] },
  maths: { icon: Calculator, tint: TILE_TINTS[0] },
  reasoning: { icon: Brain, tint: TILE_TINTS[3] },
  science: { icon: FlaskConical, tint: TILE_TINTS[2] },
  bse: { icon: Cog, tint: TILE_TINTS[1] },
  gk: { icon: Landmark, tint: TILE_TINTS[1] },
  ga: { icon: Globe, tint: TILE_TINTS[0] },
  ca: { icon: Newspaper, tint: TILE_TINTS[2] },
  general: { icon: BookOpen, tint: TILE_TINTS[3] },
};

// One-line tile description: selected marker, real count, real free
// count, then the option's own short detail.
const tileDesc = ({ selected, count, countLabel = 'tests', freeCount, detail }) =>
  [
    selected ? 'Selected' : null,
    count != null ? `${count} ${countLabel}` : null,
    freeCount > 0 ? `${freeCount} free` : null,
    detail || null,
  ]
    .filter(Boolean)
    .join(' • ');

// Convert one selector option into a checker tile.
const optionTile = (opt) => ({
  icon: opt.icon || Layers,
  tint: opt.selected ? SELECTED_TILE_TINT : opt.tint,
  title: opt.title || opt.label,
  desc: tileDesc(opt),
  badge: opt.badge || (opt.freeCount > 0 ? 'FREE' : undefined),
  progress: opt.progress || null,
  onClick: opt.onSelect,
});

// Grouped tiles for a nested level: the combined 'All' option gets its
// own group, the specific choices form the second group.
const groupedOptionTiles = (options, combinedLabel, choiceLabel) => {
  const combined = options.filter((o) => o.key === 'all');
  const choices = options.filter((o) => o.key !== 'all');
  return [
    ...(combined.length
      ? [{ label: combinedLabel, tiles: combined.map(optionTile) }]
      : []),
    ...(choices.length
      ? [{ label: choiceLabel, tiles: choices.map(optionTile) }]
      : []),
  ];
};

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

  const activeMode = selectedCbt?.isCbatSimulator ? 'cbat' : modeKey;
  const fullItems = useMemo(
    () => scopedItems.filter((item) => item.meta.modeKey === 'full'),
    [scopedItems]
  );
  const sectionalItems = useMemo(
    () => scopedItems.filter((item) => item.meta.modeKey === 'sectional'),
    [scopedItems]
  );
  const chapterItems = useMemo(
    () => scopedItems.filter((item) => item.meta.modeKey === 'chapter'),
    [scopedItems]
  );
  const subjectFilterItems = useMemo(
    () => (activeMode === 'chapter' ? chapterItems : sectionalItems),
    [activeMode, chapterItems, sectionalItems]
  );
  const tradeItems = useMemo(
    () => fullItems.filter((item) => item.test.tradeKey),
    [fullItems]
  );

  const availableSectionals = useMemo(() => {
    const counts = new Map();
    for (const item of (activeMode === 'chapter' ? chapterItems : activeMode === 'all' ? [...sectionalItems, ...chapterItems] : sectionalItems)) {
      const k = item.meta.sectionKey || 'general';
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, count]) => ({
      key,
      count,
      freeCount: (activeMode === 'chapter' ? chapterItems : activeMode === 'all' ? [...sectionalItems, ...chapterItems] : sectionalItems).filter(
        (i) => i.meta.sectionKey === key && isGuestDemoTest(i.test)
      ).length,
      ...(SECTION_LABELS[key] || { label: key, short: key }),
    }));
  }, [sectionalItems, chapterItems, activeMode, isGuestDemoTest]);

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

  // Subject/trade act as filters within Sectional/All Types and Full/All
  // Types respectively. 'All Subjects'/'All Trades' (null or legacy 'all')
  // means no narrowing; a specific choice narrows to that subject's
  // sectional tests or that trade's papers. A choice that no longer exists
  // in the current scope falls back to All instead of an empty list.
  const activeSectionKey =
    ['sectional', 'chapter', 'all'].includes(activeMode) &&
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
  // Real completion progress for any tile bucket, from attempt history
  // (local + cloud-hydrated summaries). 0 attempts = honest 0%.
  const bucketProgress = (items) => testBucketProgress(items, attemptSummaries);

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
        : item.meta?.modeKey === 'chapter'
          ? 'Chapter-wise Set'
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
  // Unfiltered list for the chosen scope; the Show filter chips show
  // real counts from this base before narrowing it.
  const baseItems = useMemo(() => {
    if (!['full', 'sectional', 'chapter', 'all'].includes(activeMode)) return [];

    let base =
      activeMode === 'sectional' ? sectionalItems : activeMode === 'chapter' ? chapterItems : activeMode === 'full' ? fullItems : scopedItems;
    if (activeSectionKey) {
      base = base.filter((i) => i.meta.sectionKey === activeSectionKey);
    }
    if (activeTradeKey) {
      base = base.filter((i) => i.test.tradeKey === activeTradeKey);
    }
    return dedupeItems(base);
  }, [activeMode, activeSectionKey, activeTradeKey, scopedItems, sectionalItems, chapterItems, fullItems]);

  const statusCounts = useMemo(
    () => ({
      all: baseItems.length,
      free: baseItems.filter((i) => getTestAccess(i.test) === 'open').length,
      unattempted: baseItems.filter((i) => !attemptSummaries[i.test.id]).length,
      attempted: baseItems.filter((i) => Boolean(attemptSummaries[i.test.id])).length,
    }),
    [baseItems, getTestAccess, attemptSummaries]
  );

  const displayedItems = useMemo(() => {
    if (statusFilter === 'free') {
      return baseItems.filter((i) => getTestAccess(i.test) === 'open');
    }
    if (statusFilter === 'attempted') {
      return baseItems.filter((i) => Boolean(attemptSummaries[i.test.id]));
    }
    if (statusFilter === 'unattempted') {
      return baseItems.filter((i) => !attemptSummaries[i.test.id]);
    }
    return baseItems;
  }, [baseItems, statusFilter, getTestAccess, attemptSummaries]);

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

  // Back from Subject Practice returns to the category tiles, keeping the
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
        sub: 'Full length, sectional and chapter-wise tests together',
        count: scopedItems.length,
        freeCount: freeCountOf(scopedItems),
      },
      {
        key: 'full',
        label: selectedCbt?.isTradeStage ? 'Trade Papers' : 'Full Length Tests',
        sub: selectedCbt?.isTradeStage
          ? 'Trade-wise CBT-2 Part B papers'
          : 'Complete paper in the official exam pattern',
        count: fullItems.length,
        freeCount: freeCountOf(fullItems),
      },
      ...(sectionalItems.length
        ? [{
            key: 'sectional',
            label: 'Sectional Tests',
            sub: 'Subject-wise tests for focused practice',
            count: sectionalItems.length,
            freeCount: freeCountOf(sectionalItems),
          }]
        : []),
      ...(chapterItems.length
        ? [{
            key: 'chapter',
            label: 'Chapter-wise Sets',
            sub: 'Chapter-wise practice from every shift',
            count: chapterItems.length,
            freeCount: freeCountOf(chapterItems),
          }]
        : []),
      { key: 'subject', label: 'Subject Practice', sub: 'Subject, chapter and topic wise practice', count: null, freeCount: null },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasExamScope, selectedCbt, scopedItems, fullItems, sectionalItems, chapterItems, isGuestDemoTest]);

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
        modeKey: ['full', 'sectional', 'chapter', 'all'].includes(activeMode) ? activeMode : 'all',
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
  const subjectBaseItems = activeMode === 'all' ? scopedItems : activeMode === 'chapter' ? chapterItems : sectionalItems;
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
  // (single-option / irrelevant steps are skipped gracefully). Each step
  // is grouped checker tiles; the chosen path stays as one context line
  // and the back bar returns to the previous shown step.
  const subjectStepApplicable =
    (['sectional', 'all'].includes(activeMode) && sectionalItems.length > 0) || (activeMode === 'chapter' && chapterItems.length > 0);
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
  // exam step is showing, unless the student went back to the hub themselves.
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
    if ((['sectional', 'all'].includes(activeMode) && items.some((i) => i.meta.modeKey === 'sectional')) || (activeMode === 'chapter' && items.some((i) => i.meta.modeKey === 'chapter'))) return 'subject';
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
    if ((['sectional', 'all'].includes(nextModeKey) && sectionalItems.length > 0) || (nextModeKey === 'chapter' && chapterItems.length > 0)) { setStep('subject'); return; }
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
    setDrilled(true);
    setStep(!sectionKey && tradeStepApplicable && activeMode === 'all' ? 'trade' : 'content');
  };
  const chooseTradeStep = (tradeKey) => {
    chooseTrade(tradeKey);
    setDrilled(true);
    setStep('content');
  };

  // ---- Nested checker tiles --------------------------------------------
  // Every level below the exam hub is grouped tiles (icon, title, one
  // line with the real count and free count, FREE badge); clicking a
  // tile opens exactly that level, and each level has its own back bar.
  const stageStepOptions = [
    {
      key: 'all', label: 'All Stages',
      detail: isAllExams ? 'Every stage across all exams' : 'Every stage of this exam',
      ...STAGE_TILE_META.all,
      selected: cbtKey === 'all',
      count: examYearItems.length, freeCount: freeCountOf(examYearItems),
      progress: bucketProgress(examYearItems),
      onSelect: () => chooseStageStep('all'),
    },
    ...stageOptions.map((st) => ({
      key: st.key,
      label: st.label,
      title: st.shortLabel || st.label,
      // Short pattern line for the tile; the full pattern stays in data.
      detail: st.isCbatSimulator
        ? '5 RDSO psychometric batteries'
        : isAllExams
          ? 'Across all exam tracks'
          : (st.patternInfo || '').split(' • ').slice(0, 2).join(' • '),
      ...(STAGE_TILE_META[st.key] || { icon: Layers, tint: TILE_TINTS[0] }),
      badge: st.isCbatSimulator ? 'SIMULATOR' : undefined,
      selected: st.key === cbtKey,
      count: st.isCbatSimulator ? null : st.totalCount,
      freeCount: st.isCbatSimulator ? null : st.freeCount,
      progress: st.isCbatSimulator
        ? null
        : bucketProgress(
            (() => {
              let items = examYearItems.filter((i) => i.meta.cbtKey === st.key);
              if (yearKey !== 'all' && items.length === 0) {
                items = dedupeItems(
                  annotatedCatalog.filter(
                    (i) => (isAllExams || i.meta?.examKey === selectedExam?.key) && i.meta?.cbtKey === st.key
                  )
                );
              }
              return items;
            })()
          ),
      onSelect: () => chooseStageStep(st),
    })),
  ];
  const typeTileOptions = (onSelectType) =>
    typeOptions.map((t) => ({
      ...t,
      progress:
        t.key === 'all' ? bucketProgress(scopedItems)
        : t.key === 'full' ? bucketProgress(fullItems)
        : t.key === 'sectional' ? bucketProgress(sectionalItems)
        : t.key === 'chapter' ? bucketProgress(chapterItems)
        : null,
      detail: t.sub,
      ...(TYPE_TILE_META[t.key] || { icon: Layers, tint: TILE_TINTS[0] }),
      selected: t.key === activeMode && tab === 'mock',
      onSelect: () => onSelectType(t.key),
    }));
  const typeStepOptions = typeTileOptions(chooseTypeStep);
  const yearStepOptions = [
    {
      key: 'all', label: 'All Years', detail: 'Every year cycle together',
      icon: CalendarRange, tint: TILE_TINTS[0],
      selected: yearKey === 'all',
      count: examStageItems.length, freeCount: freeCountOf(examStageItems),
      progress: bucketProgress(examStageItems),
      onSelect: () => chooseYearStep('all'),
    },
    ...yearOptions.map((yr, i) => ({
      key: yr.key, label: yr.label, title: yr.shortLabel || yr.label,
      detail: yr.subtitle,
      icon: CalendarDays, tint: TILE_TINTS[i % TILE_TINTS.length],
      selected: yr.key === yearKey,
      count: yr.totalCount, freeCount: yr.freeCount,
      progress: bucketProgress(examStageItems.filter((i) => i.meta.yearKey === yr.key)),
      onSelect: () => chooseYearStep(yr.key),
    })),
  ];
  const subjectStepOptions = [
    {
      key: 'all', label: 'All Subjects',
      detail: activeMode === 'all' ? 'Full length and sectional tests together' : 'Every subject together',
      ...SUBJECT_TILE_META.all,
      selected: !activeSectionKey,
      count: subjectBaseItems.length, freeCount: freeCountOf(subjectBaseItems),
      progress: bucketProgress(subjectBaseItems),
      onSelect: () => chooseSubjectStep(null),
    },
    ...availableSectionals.map((sec) => ({
      key: sec.key, label: sec.label,
      detail: activeMode === 'chapter' ? 'Chapter-wise sets in this subject' : 'Sectional tests in this subject',
      countLabel: activeMode === 'chapter' ? 'chapter-wise sets' : 'sectional tests',
      ...(SUBJECT_TILE_META[sec.key] || SUBJECT_TILE_META.general),
      selected: activeSectionKey === sec.key,
      count: sec.count, freeCount: sec.freeCount,
      progress: bucketProgress(subjectFilterItems.filter((i) => (i.meta.sectionKey || 'general') === sec.key)),
      onSelect: () => chooseSubjectStep(sec.key),
    })),
  ];
  const tradeStepOptions = [
    {
      key: 'all', label: 'All Trades',
      detail: tradeBaseItems.length !== tradeItems.length ? 'No trade filter' : 'Every trade together',
      icon: LayoutGrid, tint: TILE_TINTS[0],
      selected: !activeTradeKey,
      count: tradeBaseItems.length, freeCount: freeCountOf(tradeBaseItems),
      progress: bucketProgress(tradeBaseItems),
      onSelect: () => chooseTradeStep(null),
    },
    ...CBT2_PART_B_TRADES.map((tr, i) => {
      const items = tradeItems.filter((item) => item.test.tradeKey === tr.key);
      return {
        key: tr.key, label: tr.name,
        detail: 'CBT-2 Part B trade papers',
        countLabel: 'trade papers',
        icon: Wrench, tint: TILE_TINTS[i % TILE_TINTS.length],
        selected: activeTradeKey === tr.key,
        count: items.length, freeCount: freeCountOf(items),
        progress: bucketProgress(items),
        onSelect: () => chooseTradeStep(tr.key),
      };
    }).filter((o) => o.count > 0),
  ];
  // Grouped tiles per nested step, rendered through ServiceHub.
  const stepTileGroups = {
    stage: groupedOptionTiles(stageStepOptions, 'Combined Option', 'Choose a Stage'),
    type: groupedOptionTiles(typeStepOptions, 'Combined Option', 'Choose a Test Type'),
    year: groupedOptionTiles(yearStepOptions, 'Combined Option', 'Choose an Exam Cycle'),
    subject: groupedOptionTiles(subjectStepOptions, 'Combined Option', 'Choose a Subject'),
    trade: groupedOptionTiles(tradeStepOptions, 'Combined Option', 'Choose an ITI Trade'),
  };

  // Chosen path for the steps before the current one (all of them on the
  // content step), shown as one context line under the back bar. The
  // back bar itself returns to the previous level, level by level.
  const pathLabel = stepDefs
    .slice(0, step === 'content' ? stepDefs.length - 1 : stepIndex)
    .filter((d) => d.value)
    .map((d) => d.value)
    .join(' › ');
  const previousStep = [...shownSteps].reverse().find(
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
          const resumeHere = savedSessions.some((s) =>
            annotatedCatalog.some((x) => x.test.id === s.testId && x.meta?.examKey === e.key)
          );
          return {
            icon: meta.icon || Layers,
            tint: meta.tint,
            title: meta.title || e.shortTitle,
            desc: [
              resumeHere ? 'Resume your last test here' : null,
              `${total} tests`,
              free > 0 ? `${free} free` : null,
              attempted > 0 ? `${attempted} completed` : null,
              'Hindi & English',
            ].filter(Boolean).join(' • '),
            badge: resumeHere ? 'RESUME' : free > 0 ? 'FREE' : undefined,
            highlight: resumeHere,
            progress: bucketProgress(
              dedupeItems(annotatedCatalog.filter((x) => x.meta?.examKey === e.key))
            ),
            onClick: () => chooseExamStep(e.key),
          };
        }),
        {
          icon: Layers,
          tint: 'bg-[#EEF4FA] text-[#102A43]',
          title: 'All Exams',
          desc: `${allExamItems.length} tests${allExamFreeCount > 0 ? ` • ${allExamFreeCount} free` : ''} • Every exam track together`,
          badge: allExamFreeCount > 0 ? 'FREE' : undefined,
          progress: bucketProgress(allExamItems),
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

  // Back bar for the current nested level: it always returns exactly
  // one level (test list -> categories/subject/trade -> year -> type ->
  // stage -> exam hub), so no level is a dead end. A deep link lands on
  // the content level and backs through the same levels.
  const examShortTitle = selectedExam ? selectedExam.shortTitle : 'All Exams';
  const levelBack =
    step === 'content' && tab === 'mock' && drilled && ['full', 'sectional', 'chapter', 'all'].includes(activeMode)
      ? activeSectionKey
        ? { label: 'Select Subject', onBack: () => setStep('subject') }
        : activeTradeKey
          ? { label: 'Select Trade', onBack: () => setStep('trade') }
          : { label: 'All Categories', onBack: () => setDrilled(false) }
      : step === 'content' && tab === 'mock' && activeMode === 'subject'
        ? { label: 'All Categories', onBack: handleBackOneStep }
        : previousStep
          ? {
              label: previousStep.key === 'exam' ? 'All Mock Tests' : previousStep.label,
              onBack: goBackStep,
            }
          : { label: 'All Mock Tests', onBack: goToHub };

  const renderStepFlow = () =>
    step === 'exam' ? (
      <div className="space-y-3">
        {hasExamScope && userRestartedRef.current && (
          <ServiceBackBar
            title="All Mock Tests"
            backLabel={`Back to ${examShortTitle} Tests`}
            onBack={() => setStep('content')}
          />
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
          title={`${examShortTitle} Mock Tests`}
          backLabel={levelBack.label}
          onBack={levelBack.onBack}
        />
        {step !== 'content' ? (
          <ServiceHub
            title={stepDefs[stepIndex]?.label || 'Select'}
            subtitle={[
              pathLabel || null,
              hasExamScope
                ? `Step ${shownSteps.findIndex((d) => d.key === step) + 1} of ${shownSteps.length - 1}`
                : null,
            ]
              .filter(Boolean)
              .join(' • ')}
            ariaLabel={stepDefs[stepIndex]?.label || 'Select'}
            groups={stepTileGroups[step] || []}
          />
        ) : pathLabel ? (
          <p aria-label="Your selection" className="text-[13px] font-semibold text-[#5B6570] break-words">
            {pathLabel}
          </p>
        ) : null}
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

  // Category tiles at the content level (deep links and the Mock Tests
  // tab land here): the same grouped checker tiles as the Select Type
  // step, opening that category's test list directly.
  const renderCategoryTiles = () => (
    <ServiceHub
      title="Select Test Type"
      subtitle="Choose a test type to open its tests."
      ariaLabel="Select test type"
      groups={groupedOptionTiles(
        typeTileOptions(chooseType),
        'Combined Option',
        'Choose a Test Type'
      )}
    />
  );

  // Study Notes tiles: chapter notes and printable papers.
  const renderNotesTiles = () => (
    <ServiceHub
      title="Study Notes"
      subtitle="Choose notes or printable papers for this exam."
      ariaLabel="Study notes"
      groups={[
        {
          label: 'Chapter Notes',
          tiles: [
            {
              icon: Calculator,
              tint: TILE_TINTS[0],
              title: 'Maths Notes',
              desc: 'Chapter-wise notes with solved previous-year questions',
              progress: chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, loadReadingProgressMap()),
              onClick: () => onOpenNcertNotes('maths'),
            },
            {
              icon: FlaskConical,
              tint: TILE_TINTS[2],
              title: 'NCERT Science Notes',
              desc: 'Class 9 and 10 Science notes, chapter by chapter',
              progress: chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, loadReadingProgressMap()),
              onClick: () => onOpenNcertNotes('ncert'),
            },
          ],
        },
        {
          label: 'Printable Papers',
          tiles: [
            {
              icon: FileDown,
              tint: TILE_TINTS[1],
              title: 'Printable PDF Papers',
              desc: `Solved ${examShortTitle} papers in English, Hindi or bilingual layout`,
              badge: 'PDF',
              onClick: onOpenPdfModal,
            },
          ],
        },
      ]}
    />
  );

  // Show / Sort filter chips above the test list: compact tiles with
  // real counts, replacing the old dropdown option lists.
  const renderFilterChips = () => {
    const effectiveSort = sortBy === 'attempted' && !hasParticipantsData ? 'default' : sortBy;
    const chip = (selected) =>
      `min-h-[44px] px-3.5 rounded-full border text-[13px] font-bold cursor-pointer touch-manipulation transition-colors tabular-nums ${
        selected
          ? 'bg-[#102A43] border-[#102A43] text-white'
          : 'bg-white border-[#D7E1EC] text-[#102A43] hover:border-[#C24E0A]'
      }`;
    const group = (label, options, value, onChoose) => (
      <div className="min-w-0">
        <span className="block text-[11px] font-black uppercase tracking-wider text-[#5B6570] mb-1.5">
          {label}
        </span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={value === o.key}
              onClick={() => onChoose(o.key)}
              className={chip(value === o.key)}
            >
              {o.label}
              {o.count != null ? ` (${o.count})` : ''}
            </button>
          ))}
        </div>
      </div>
    );
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {group(
          'Show',
          [
            { key: 'all', label: 'All Tests', count: statusCounts.all },
            { key: 'free', label: 'Free Tests', count: statusCounts.free },
            { key: 'unattempted', label: 'Unattempted', count: statusCounts.unattempted },
            { key: 'attempted', label: 'Attempted', count: statusCounts.attempted },
          ],
          statusFilter,
          setStatusFilter
        )}
        {group(
          'Sort By',
          [
            { key: 'default', label: 'Default' },
            ...(hasParticipantsData ? [{ key: 'attempted', label: 'Most Attempted' }] : []),
            { key: 'duration', label: 'Shortest Duration' },
            { key: 'questions', label: 'Most Questions' },
          ],
          effectiveSort,
          (key) => {
            setSortBy(key);
            setVisibleCount(12);
          }
        )}
      </div>
    );
  };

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
          <ServiceBackBar
            title={`Search Results (${globalSearchMatches.length})`}
            backLabel="Clear Search"
            onBack={() => setSearchQuery('')}
          />
          <p className="text-sm text-[#5B6570] break-words">
            Results for <span className="font-bold text-[#102A43]">&ldquo;{searchQuery.trim()}&rdquo;</span> across all exams, stages and years.
          </p>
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
        /* STUDY NOTES TILES */
        renderNotesTiles()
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
            renderCategoryTiles()
          ) : (
          <>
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
          {(() => {
            const sel = bucketProgress(baseItems);
            if (!sel) return null;
            return (
              <div className="rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] p-4" aria-label="Your progress in this selection">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-extrabold text-[#102A43]">Your Progress</p>
                  <p className="text-[13px] font-bold text-[#5B6570] tabular-nums">{sel.label}</p>
                </div>
                <ProgressBar pct={sel.pct} className="mt-2" />
                {sel.note ? <p className="mt-1.5 text-[12px] font-semibold text-[#33506E]">{sel.note}</p> : null}
              </div>
            );
          })()}
          {renderFilterChips()}
          <p className="text-sm text-[#5B6570] font-semibold tabular-nums">
            Showing {Math.min(visibleCount, sortedDisplayedItems.length)} of {sortedDisplayedItems.length} Tests
            {freeCountOf(sortedDisplayedItems) > 0
              ? ` • ${freeCountOf(sortedDisplayedItems)} Free Tests`
              : ''}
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
