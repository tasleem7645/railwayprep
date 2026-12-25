import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  FileText,
  Layers,
  Play,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import TestCard from './TestCard';
import ContinueTestsSection from './ContinueTestsSection';
import AdBanner from './AdBanner';
import ProgressBar from './ProgressBar';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../constants';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { HOME_EXAM_TEST_COUNTS } from '../data/featuredHomeTests';
import { CBT2_PART_B_TRADES } from '../data/tradeCatalogMeta';
import { lazyWithRetry } from '../utils/chunkRecovery';
import { testBucketProgress } from '../utils/progressSummary';
import {
  EXAM_CATALOG_DEFS,
  SECTION_LABELS,
  UPCOMING_SYLLABUS_EXAMS,
  buildAnnotatedCatalog,
  normalizeSelection,
} from '../utils/testSeriesHierarchy';
import {
  EXAM_BOARDS,
  EXAM_CATALOG,
  mockExamKeyToPyqKey,
  prefIdToMockExamKey,
  saveExamPreferences,
} from '../utils/examPreferences';

const JE_CBT2_BRANCHES = [
  { key: 'civil', name: 'Civil Engineering' },
  { key: 'electrical', name: 'Electrical Engineering' },
  { key: 'electronics', name: 'Electronics Engineering' },
  { key: 'mechanical', name: 'Mechanical Engineering' },
  { key: 'cma', name: 'CMA (Chemical & Metallurgical Assistant)' },
  { key: 'cms', name: 'CMS (Chemical & Metallurgical Supervisor)' },
];

const NestedSubjectDrillPanel = lazyWithRetry(() => import('./NestedSubjectDrillPanel'), lazy);
const ChapterMasteryPanel = lazyWithRetry(() => import('./ChapterMasteryPanel'), lazy);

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

const MODE_LABELS = {
  full: 'Full Mock',
  sectional: 'Sectional',
  chapter: 'Chapter-wise',
  subject: 'Subject Practice',
};

const pillCls = (active) =>
  `min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
    active
      ? 'bg-[#EA580C] text-white border-[#EA580C] shadow-xs'
      : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
  }`;

export default function TestSeriesExplorer({
  railwayTests = [],
  examPreferences = [],
  selection = null,
  onChangeSelection,
  getTestAccess,
  isGuestDemoTest,
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId = null,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onDiscardAllSavedSessions,
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenCbatSimulator,
  onOpenSyllabus,
  onOpenNcertNotes,
  onStartTopicQuiz,
  onNavigateTab,
  isPaidPro = false,
  lang = 'hi',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'free' | 'attempted'
  const [visibleCount, setVisibleCount] = useState(24);
  const [participantsCounts, setParticipantsCounts] = useState({});
  const fetchedCountIdsRef = useRef(new Set());
  const [customTests, setCustomTests] = useState([]);
  const [showAllExamGroups, setShowAllExamGroups] = useState(false);
  const [showExamPrefEditor, setShowExamPrefEditor] = useState(false);
  const [prefEditorBoard, setPrefEditorBoard] = useState('Railway (RRB)');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [catalogBoard, setCatalogBoard] = useState(null);
  const [shareFeedback, setShareFeedback] = useState(false);

  const currentSel = useMemo(() => normalizeSelection(selection), [selection]);
  const updateSel = (patch, { scroll = false } = {}) => {
    const next = normalizeSelection({ ...currentSel, ...patch });
    onChangeSelection?.(next);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const annotatedCatalog = useMemo(() => buildAnnotatedCatalog(railwayTests), [railwayTests]);

  const freeCountOf = (items) =>
    items.filter((i) => (isGuestDemoTest ? isGuestDemoTest(i.test) : i.test?.isFreeDemo)).length;
  const bucketProgress = (items) => testBucketProgress(items, attemptSummaries);

  const isCatalogLoading = railwayTests.length <= 20;

  // Per-exam test counts for Exam pills (seeded with stable full counts so pills never jump height on hydration)
  const examCounts = useMemo(() => {
    const map = {};
    for (const ex of EXAM_CATALOG_DEFS) {
      const count = dedupeItems(annotatedCatalog.filter((i) => i.meta?.examKey === ex.key)).length;
      map[ex.key] = isCatalogLoading ? (HOME_EXAM_TEST_COUNTS[ex.key] || count) : count;
    }
    return map;
  }, [annotatedCatalog, isCatalogLoading]);

  // SSC and Railway stay in separate sections — no mixed 'All Exams' list.
  const isAllExams = false;
  const effectiveExam = useMemo(() => {
    if (isAllExams) return null;
    if (currentSel.examKey) {
      return EXAM_CATALOG_DEFS.find((e) => e.key === currentSel.examKey)
        || EXAM_CATALOG_DEFS.find((e) => e.key === 'ntpc-grad')
        || EXAM_CATALOG_DEFS[0];
    }
    // Generic "Mock Tests" entry: never silently preselect ALP. Default to
    // the first Railway exam (NTPC Graduate); the student can switch above.
    return EXAM_CATALOG_DEFS.find((e) => e.key === 'ntpc-grad') || EXAM_CATALOG_DEFS[0];
  }, [currentSel.examKey, isAllExams]);

  // Stages for effectiveExam
  const stageOptions = useMemo(() => {
    if (!effectiveExam) return [];
    return effectiveExam.stages.map((st) => {
      const items = (st.isCbatSimulator || st.isDestTool || st.isComingSoon)
        ? []
        : dedupeItems(
            annotatedCatalog.filter(
              (i) => i.meta?.examKey === effectiveExam.key && i.meta?.cbtKey === st.key
            )
          );
      return {
        ...st,
        totalCount: items.length,
        freeCount: freeCountOf(items),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveExam, annotatedCatalog]);

  const effectiveStage = useMemo(() => {
    if (!effectiveExam || !stageOptions.length) return null;
    if (currentSel.cbtKey && currentSel.cbtKey !== 'all') {
      return stageOptions.find((s) => s.key === currentSel.cbtKey) || stageOptions[0];
    }
    return stageOptions[0];
  }, [effectiveExam, stageOptions, currentSel.cbtKey]);

  const effectiveCbtKey = effectiveStage?.key || null;

  // All tests matching Exam + Stage
  const examStageItems = useMemo(() => {
    return dedupeItems(
      annotatedCatalog.filter((item) => {
        if (!isAllExams && effectiveExam && item.meta?.examKey !== effectiveExam.key) return false;
        if (effectiveCbtKey && effectiveCbtKey !== 'all' && item.meta?.cbtKey !== effectiveCbtKey) return false;
        return true;
      })
    );
  }, [annotatedCatalog, isAllExams, effectiveExam, effectiveCbtKey]);

  // Available Years for Exam + Stage
  const yearOptions = useMemo(() => {
    if (!effectiveExam) {
      const yrs = ['2026', '2025', '2024'];
      return yrs
        .map((yk) => {
          const items = examStageItems.filter((i) => i.meta?.yearKey === yk);
          return { key: yk, shortLabel: `Year ${yk}`, label: `Year ${yk}`, totalCount: items.length };
        })
        .filter((y) => y.totalCount > 0);
    }
    const allowedYears = effectiveStage?.years;
    return effectiveExam.years
      .filter((yr) => !allowedYears || allowedYears.includes(yr.key))
      .map((yr) => ({
        ...yr,
        totalCount: examStageItems.filter((i) => i.meta?.yearKey === yr.key).length,
      }));
  }, [effectiveExam, effectiveStage, examStageItems]);

  const effectiveYearKey = useMemo(() => {
    if (effectiveStage?.isCbatSimulator || effectiveStage?.isDestTool || effectiveStage?.isComingSoon) return null;
    if (currentSel.yearKey && currentSel.yearKey !== 'all' && yearOptions.some((y) => y.key === currentSel.yearKey)) {
      return currentSel.yearKey;
    }
    return yearOptions[0]?.key || null;
  }, [effectiveStage, currentSel.yearKey, yearOptions]);

  // Scoped items for Exam + Stage + Year
  const scopedItems = useMemo(() => {
    if (!effectiveYearKey || effectiveYearKey === 'all') return examStageItems;
    return examStageItems.filter((i) => i.meta?.yearKey === effectiveYearKey);
  }, [effectiveYearKey, examStageItems]);

  const fullItems = useMemo(() => scopedItems.filter((i) => i.meta?.modeKey === 'full'), [scopedItems]);
  const sectionalItems = useMemo(() => scopedItems.filter((i) => i.meta?.modeKey === 'sectional'), [scopedItems]);
  const chapterItems = useMemo(() => scopedItems.filter((i) => i.meta?.modeKey === 'chapter'), [scopedItems]);
  const tradeItems = useMemo(() => [...fullItems, ...chapterItems].filter((i) => i.test?.tradeKey), [fullItems, chapterItems]);
  const chapterMasterySlugs = useMemo(
    () => new Set(chapterItems.map((i) => i.test?.chapterSlug).filter(Boolean)),
    [chapterItems]
  );
  const isChapterMastery = chapterMasterySlugs.size > 0;

  const availableModes = useMemo(() => {
    if (effectiveStage?.isCbatSimulator || effectiveStage?.isDestTool || effectiveStage?.isComingSoon) return [];
    const allowed = effectiveStage?.modes || ['full', 'sectional', 'subject'];
    const isCatalogWarming = railwayTests.length <= 20;
    return allowed.filter((m) => {
      if (m === 'full') return fullItems.length > 0 || isCatalogWarming;
      if (m === 'sectional') return sectionalItems.length > 0 || isCatalogWarming;
      if (m === 'chapter') return chapterItems.length > 0;
      if (m === 'subject') return fullItems.length > 0 || isCatalogWarming;
      return false;
    });
  }, [effectiveStage, railwayTests.length, fullItems.length, sectionalItems.length, chapterItems.length]);

  const effectiveModeKey = useMemo(() => {
    if (effectiveStage?.isDestTool) return 'dest';
    if (effectiveStage?.isCbatSimulator) return 'cbat';
    if (currentSel.modeKey && currentSel.modeKey !== 'all' && availableModes.includes(currentSel.modeKey)) {
      return currentSel.modeKey;
    }
    if (availableModes.includes('full')) return 'full';
    return availableModes[0] || 'full';
  }, [effectiveStage, currentSel.modeKey, availableModes]);

  const tradeModeItems = useMemo(() => {
    if (effectiveStage?.branchStage) {
      const pool = effectiveModeKey === 'chapter' ? chapterItems
        : effectiveModeKey === 'sectional' ? sectionalItems
        : effectiveModeKey === 'full' ? fullItems
        : scopedItems;
      return pool.filter((i) => i.test?.tradeKey);
    }
    if (effectiveModeKey === 'chapter') return chapterItems.filter((i) => i.test?.tradeKey);
    if (effectiveModeKey === 'full') return fullItems.filter((i) => i.test?.tradeKey);
    return tradeItems;
  }, [effectiveStage, effectiveModeKey, chapterItems, sectionalItems, fullItems, scopedItems, tradeItems]);

  const subjectFilterItems = effectiveModeKey === 'chapter' ? chapterItems : sectionalItems;

  const availableSectionals = useMemo(() => {
    const counts = new Map();
    const chapterSlugsBySection = new Map();
    for (const item of subjectFilterItems) {
      const k = item.meta?.sectionKey || 'general';
      counts.set(k, (counts.get(k) || 0) + 1);
      if (item.test?.chapterSlug) {
        if (!chapterSlugsBySection.has(k)) chapterSlugsBySection.set(k, new Set());
        chapterSlugsBySection.get(k).add(item.test.chapterSlug);
      }
    }
    return Array.from(counts.entries()).map(([key, count]) => ({
      key,
      count,
      chapterCount: chapterSlugsBySection.get(key)?.size || 0,
      ...(SECTION_LABELS[key] || { label: key, short: key }),
    }));
  }, [subjectFilterItems]);

  const effectiveSectionKey = currentSel.sectionKey || 'all';

  const availableTrades = useMemo(() => {
    if (effectiveStage?.branchStage) {
      return JE_CBT2_BRANCHES.map((tr) => ({
        ...tr,
        count: scopedItems.filter((i) => i.test?.tradeKey === tr.key).length,
      })).filter((tr) => tr.count > 0);
    }
    if (!effectiveStage?.isTradeStage && tradeModeItems.length === 0) return [];
    return CBT2_PART_B_TRADES.map((tr) => ({
      ...tr,
      count: tradeModeItems.filter((i) => i.test?.tradeKey === tr.key).length,
    })).filter((tr) => tr.count > 0);
  }, [effectiveStage, scopedItems, tradeModeItems]);

  const effectiveTradeKey =
    currentSel.tradeKey && currentSel.tradeKey !== 'all' && availableTrades.some((tr) => tr.key === currentSel.tradeKey)
      ? currentSel.tradeKey
      : (availableTrades[0]?.key || null);

  useEffect(() => {
    setVisibleCount(24);
  }, [effectiveExam?.key, effectiveCbtKey, effectiveYearKey, effectiveModeKey, effectiveSectionKey, effectiveTradeKey]);

  const baseContentItems = useMemo(() => {
    if (effectiveStage?.isCbatSimulator || effectiveStage?.isDestTool || effectiveModeKey === 'subject') return [];
    if (effectiveStage?.branchStage) {
      const branchItems = effectiveTradeKey
        ? tradeModeItems.filter((i) => i.test?.tradeKey === effectiveTradeKey)
        : tradeModeItems;
      if ((effectiveModeKey === 'sectional' || effectiveModeKey === 'chapter') && effectiveSectionKey !== 'all') {
        return branchItems.filter((i) => (i.meta?.sectionKey || 'general') === effectiveSectionKey);
      }
      return branchItems;
    }
    if (effectiveStage?.isTradeStage || tradeItems.length > 0) {
      if (!effectiveTradeKey) return tradeModeItems;
      return tradeModeItems.filter((i) => i.test?.tradeKey === effectiveTradeKey);
    }
    if (effectiveModeKey === 'full') return fullItems;
    if (effectiveModeKey === 'sectional' || effectiveModeKey === 'chapter') {
      if (effectiveSectionKey === 'all') return subjectFilterItems;
      return subjectFilterItems.filter((i) => (i.meta?.sectionKey || 'general') === effectiveSectionKey);
    }
    return scopedItems;
  }, [effectiveStage, effectiveModeKey, tradeItems.length, tradeModeItems, effectiveTradeKey, fullItems, subjectFilterItems, effectiveSectionKey, scopedItems]);

  const pausedTestIds = useMemo(() => {
    const set = new Set();
    for (const s of Array.isArray(savedSessions) ? savedSessions : []) {
      if (s?.testId) set.add(s.testId);
    }
    return set;
  }, [savedSessions]);

  const accessOf = (test) => (getTestAccess ? getTestAccess(test) : 'open');
  const displayedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = baseContentItems.filter(({ test }) => {
      if (statusFilter === 'free') {
        const acc = getTestAccess ? getTestAccess(test) : 'open';
        if (acc !== 'open' && !isGuestDemoTest?.(test)) return false;
      } else if (statusFilter === 'attempted') {
        if (!attemptSummaries?.[test.id]) return false;
      } else if (statusFilter === 'pending') {
        if (attemptSummaries?.[test.id] || pausedTestIds.has(test.id)) return false;
      } else if (statusFilter === 'paused') {
        if (!pausedTestIds.has(test.id)) return false;
      }
      if (q) {
        const hay = `${test.title || ''} ${test.shiftDate || ''} ${test.shiftName || ''} ${test.badge || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    // Free tests first (guest-free, then free-with-login, then Pass Pro),
    // stable within each tier so shift order is preserved.
    const rank = (test) => {
      const acc = accessOf(test);
      if (acc === 'open') return 0;
      if (acc === 'login_required') return 1;
      return 2;
    };
    return filtered
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => rank(a.item.test) - rank(b.item.test) || a.idx - b.idx)
      .map(({ item }) => item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseContentItems, statusFilter, searchQuery, getTestAccess, isGuestDemoTest, attemptSummaries, pausedTestIds]);

  const guestFreeCount = displayedItems.filter(({ test }) => isGuestDemoTest?.(test)).length;
  const loginFreeCount = displayedItems.filter(({ test }) => accessOf(test) === 'login_required').length;
  const hasActiveListFilter = statusFilter !== 'all' || searchQuery.trim().length > 0;
  const resetListFilters = () => {
    setStatusFilter('all');
    setSearchQuery('');
  };

  // Fetch participant counts lazily for displayed cards
  const countFetchIds = useMemo(
    () => displayedItems.slice(0, visibleCount).map((i) => i.test?.id).filter(Boolean).join(','),
    [displayedItems, visibleCount]
  );

  useEffect(() => {
    if (!countFetchIds) return undefined;
    const ids = countFetchIds.split(',').filter((id) => !fetchedCountIdsRef.current.has(id));
    if (ids.length === 0) return undefined;
    ids.forEach((id) => fetchedCountIdsRef.current.add(id));
    (async () => {
      try {
        const { supabase } = await import('../lib/supabaseClient');
        if (!supabase) return;
        const { data, error } = await supabase.rpc('get_test_attempt_counts', { p_test_ids: ids });
        if (error || !Array.isArray(data)) return;
        const next = {};
        for (const id of ids) next[id] = 0;
        for (const row of data) {
          if (row?.test_id != null) next[row.test_id] = Number(row.participants || 0);
        }
        setParticipantsCounts((prev) => ({ ...prev, ...next }));
      } catch (_) {}
    })();
    return undefined;
  }, [countFetchIds]);

  // Admin custom curated tests
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const [{ supabase }, { fetchAdminCustomTestsAndQuestions }] = await Promise.all([
          import('../lib/supabaseClient'),
          import('../utils/cmsBridge'),
        ]);
        const res = await fetchAdminCustomTestsAndQuestions(supabase);
        const tests = Array.isArray(res) ? res : res?.customTests || [];
        if (active && tests.length > 0) setCustomTests(tests.slice(0, 24));
      } catch (_) {}
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, []);

  // Exam-level progress for Right Utility Card
  const examProgress = useMemo(() => {
    const pool = isAllExams
      ? annotatedCatalog
      : dedupeItems(annotatedCatalog.filter((i) => i.meta?.examKey === effectiveExam?.key));
    return bucketProgress(pool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annotatedCatalog, isAllExams, effectiveExam?.key, attemptSummaries]);

  const primarySaved = useMemo(() => {
    if (!Array.isArray(savedSessions) || !savedSessions.length) return null;
    return savedSessions[0];
  }, [savedSessions]);

  const primarySavedTest = useMemo(() => {
    if (!primarySaved) return null;
    return railwayTests.find((t) => t.id === primarySaved.testId) || null;
  }, [primarySaved, railwayTests]);

  const firstActionableItem = useMemo(() => {
    return (
      displayedItems.find(({ test }) => {
        const acc = getTestAccess ? getTestAccess(test) : 'open';
        return (acc === 'open' || isGuestDemoTest?.(test)) && !attemptSummaries?.[test.id];
      }) || displayedItems[0] || null
    );
  }, [displayedItems, getTestAccess, isGuestDemoTest, attemptSummaries]);

  const selectedYearObj = yearOptions.find((y) => y.key === effectiveYearKey) || null;
  const annualPrice = MONETIZATION_CONFIG.payments?.plans?.pass_pro_annual?.price || 99;

  // Map user's chosen examPreferences to EXAM_CATALOG_DEFS keys (preserving order).
  const pinnedExams = useMemo(() => {
    if (!Array.isArray(examPreferences) || !examPreferences.length) return [];
    const seen = new Set();
    const list = [];
    for (const prefId of examPreferences) {
      const key = prefIdToMockExamKey(prefId);
      if (!key || seen.has(key)) continue;
      const def = EXAM_CATALOG_DEFS.find((e) => e.key === key);
      if (def) {
        seen.add(key);
        list.push(def);
      }
    }
    return list;
  }, [examPreferences]);

  const isActiveExamPinned = pinnedExams.some((e) => e.key === effectiveExam?.key);
  const shouldShowAllExamGroups =
    pinnedExams.length === 0 || showAllExamGroups || !isActiveExamPinned;

  const togglePrefExam = (prefId) => {
    const cur = Array.isArray(examPreferences) ? examPreferences : [];
    const next = cur.includes(prefId)
      ? cur.filter((id) => id !== prefId)
      : [...cur, prefId];
    saveExamPreferences(next);
  };

  // Railway and SSC exams are separate sections (user rule 2026-12-17):
  // same flow/design, but the two boards' lists never mix.
  // Board separation (Bug 20): only the active board's exams/content show.
  // A clear Railway | SSC switch is the way across — never a mixed list.
  const isSscExam = Boolean(effectiveExam?.key?.startsWith('ssc-'));
  const activeBoard = catalogBoard || (isSscExam ? 'ssc' : 'railway');
  useEffect(() => {
    setCatalogBoard(isSscExam ? 'ssc' : 'railway');
  }, [isSscExam]);
  const examGroups = [
    {
      label: activeBoard === 'ssc' ? 'SSC Exams' : 'Railway Exams',
      exams: EXAM_CATALOG_DEFS.filter((e) =>
        activeBoard === 'ssc' ? e.key.startsWith('ssc-') : !e.key.startsWith('ssc-')
      ).sort((a, b) => {
        const rank = (k) => (k === 'ntpc-grad' ? 0 : k === 'ntpc-ug' ? 1 : 2);
        return rank(a.key) - rank(b.key);
      }),
    },
  ];
  const switchBoard = (board) => {
    if (board === activeBoard) return;
    setCatalogBoard(board);
    resetListFilters();
    const first = EXAM_CATALOG_DEFS.find((e) =>
      board === 'ssc' ? e.key === 'ssc-gd' : e.key === 'ntpc-grad'
    ) || EXAM_CATALOG_DEFS.find((e) => (board === 'ssc') === e.key.startsWith('ssc-'));
    if (first) {
      updateSel({ examKey: first.key, cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    }
  };

  const handleShareFilteredTests = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    if (effectiveExam?.key) sp.set('exam', effectiveExam.key);
    if (effectiveCbtKey) sp.set('cbt', effectiveCbtKey);
    if (effectiveYearKey) sp.set('year', effectiveYearKey);
    if (effectiveModeKey && effectiveModeKey !== 'cbat' && effectiveModeKey !== 'dest') sp.set('mode', effectiveModeKey);
    if ((effectiveStage?.isTradeStage || effectiveStage?.branchStage) && effectiveTradeKey) sp.set('trade', effectiveTradeKey);
    if (['sectional', 'chapter'].includes(effectiveModeKey) && effectiveSectionKey !== 'all') sp.set('section', effectiveSectionKey);
    const shareUrl = `${window.location.origin}/mock-tests?${sp.toString()}`;
    const shareTitle = [effectiveExam?.shortTitle, effectiveStage?.shortLabel, selectedYearObj?.shortLabel, MODE_LABELS[effectiveModeKey]].filter(Boolean).join(' • ');
    try {
      if (navigator.share) {
        await navigator.share({ title: `${shareTitle} | RailwayPrep`, url: shareUrl });
        return;
      }
    } catch {
      // User cancelled share sheet or browser denied it; fallback silently to copy if clipboard allowed.
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2000);
    } catch {
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2000);
    }
  };

  const activeBoardExams = useMemo(() => examGroups[0]?.exams || [], [examGroups]);
  const mobilePinnedBoardExams = useMemo(
    () => pinnedExams.filter((e) => (activeBoard === 'ssc') === e.key.startsWith('ssc-')),
    [pinnedExams, activeBoard]
  );
  const mobileOtherBoardExams = useMemo(
    () => activeBoardExams.filter((e) => !mobilePinnedBoardExams.some((p) => p.key === e.key)),
    [activeBoardExams, mobilePinnedBoardExams]
  );
  const selectBoxCls =
    'appearance-none w-full min-h-[42px] rounded-xl bg-white dark:bg-[#141822] border border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#EA580C] focus:outline-none px-3 pr-8 text-[12.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer';
  const renderExamPill = (ex) => {
    const active = effectiveExam?.key === ex.key;
    const cnt = examCounts[ex.key] || 0;
    return (
      <button
        key={ex.key}
        type="button"
        onClick={() => {
          // Exam switch resets list filters (Bug 17): a Free/Attempted
          // filter from the previous exam must not hide this exam's tests.
          resetListFilters();
          setCatalogBoard(ex.key.startsWith('ssc-') ? 'ssc' : 'railway');
          updateSel({
            examKey: ex.key,
            cbtKey: null,
            yearKey: null,
            modeKey: null,
            sectionKey: null,
            tradeKey: null,
          });
        }}
        className={pillCls(active)}
      >
        <span>{ex.shortTitle.replace('RRB ', '')}</span>
        {cnt > 0 && (
          <span className={`text-[10px] font-bold tabular-nums ${active ? 'text-white/90' : 'text-[#5B6570] dark:text-[#94A3B8]'}`}>
            ({cnt})
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="bg-[#FAF9F6] dark:bg-[#0B0E14] min-h-[85vh] text-[#111827] dark:text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-7 space-y-3 sm:space-y-5">
        {/* Saved In-Progress Tests (Compact 1-Row Strip + Expandable Drawer) */}
        <ContinueTestsSection
          savedSessions={savedSessions}
          railwayTests={railwayTests}
          onResumeTest={onResumeTest}
          onDiscardSavedSession={onDiscardSavedSession}
          onDiscardAllSavedSessions={onDiscardAllSavedSessions}
          loadingTestId={loadingTestId}
        />

        {/* NTPC exam-week strip: compact on mobile, Railway view only (Bug 20) */}
        {!isSscExam && (
        <section
          aria-label="NTPC exam week"
          className="rounded-xl border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF] dark:bg-[#1D1712] px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2"
        >
          <p className="flex-1 min-w-[200px] text-[12px] sm:text-[13px] font-semibold leading-snug text-[#102A43] dark:text-[#F8FAFC]">
            <span className="mr-1.5 inline-block px-1.5 py-0.5 rounded-full bg-[#EA580C] text-white rp-keep-white text-[9.5px] font-black uppercase tracking-wider align-middle">
              Exam Week
            </span>
            NTPC Grad CBT-1: 23, 24, 28–31 Dec — Shift-1 free with signup; PDFs free.
          </p>
          <button
            type="button"
            onClick={() => updateSel({ examKey: 'ntpc-grad', cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null }, { scroll: true })}
            className="shrink-0 inline-flex items-center justify-center gap-1 min-h-[34px] px-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[12px] font-extrabold cursor-pointer transition-colors"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            NTPC Mocks
          </button>
        </section>
        )}

        {/* OPTION 5: ASYMMETRIC BENTO TOP ROW (68% Hierarchy Control Hub / 32% Readiness & Strengths) */}
        <section aria-label="Mock Tests Catalog Filter Hub" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT 68% (8/12 cols): 4-Row Labeled Bento Control Box */}
          <div className="lg:col-span-8 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-3.5 sm:p-5 shadow-xs space-y-2.5 sm:space-y-3 lg:min-h-[340px]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h1 className="font-display text-[20px] sm:text-[23px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight">
                  Mock Tests Catalog
                </h1>
                <p className="hidden sm:block text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                  Select exam, CBT stage, notification year, and paper format — 1-click instant switching
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {mockExamKeyToPyqKey(effectiveExam?.key) && (
                  <div className="inline-flex rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-0.5" role="group" aria-label="Switch between Mock Tests and PYQs">
                    <span className="px-2.5 py-1 rounded-md bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white text-[11px] font-extrabold">
                      Mocks
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigateTab?.(`pyq-explorer?exam=${mockExamKeyToPyqKey(effectiveExam.key)}`)}
                      className="px-2.5 py-1 rounded-md text-[11px] font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#EA580C] cursor-pointer transition-colors"
                    >
                      PYQs
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleShareFilteredTests}
                  aria-label="Send or share this exact exam mock list"
                  className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] dark:border-[#2E3648] bg-white dark:bg-[#1C2230] hover:border-[#EA580C]/60 px-2.5 py-1 text-[11px] font-bold text-[#102A43] dark:text-[#E2E8F0] cursor-pointer transition-colors"
                >
                  {shareFeedback ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />}
                  <span>{shareFeedback ? 'Copied' : 'Send'}</span>
                </button>
                <span className="rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1C2230] px-2.5 py-1 text-[11px] font-extrabold text-[#102A43] dark:text-[#E2E8F0] tabular-nums">
                  {TEST_COUNT_LABEL} CBT
                </span>
              </div>
            </div>

            {/* Mobile: ALWAYS-VISIBLE interactive selectors + Send/Share button (zero confusion, zero mixed stages/years/formats) */}
            <div className="space-y-2.5 lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <div className="flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden shrink-0" role="tablist" aria-label="Exam board">
                  {[['railway', 'Railway'], ['ssc', 'SSC']].map(([board, label]) => (
                    <button
                      key={board}
                      type="button"
                      role="tab"
                      aria-selected={activeBoard === board}
                      onClick={() => switchBoard(board)}
                      className={`min-h-[38px] px-4 text-[12.5px] font-extrabold cursor-pointer ${activeBoard === board ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1]'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleShareFilteredTests}
                  aria-label="Send or share filtered mock test link"
                  className="shrink-0 min-h-[38px] px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#2E3648] bg-white dark:bg-[#1C2230] hover:border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC] text-[12.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {shareFeedback ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Share2 className="w-4 h-4 text-[#EA580C]" />}
                  <span>{shareFeedback ? 'Link Copied' : 'Send Link'}</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#252B3B] p-2.5 space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {/* 1. EXAM */}
                  <label className="block space-y-1 min-w-0">
                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
                      1. Exam
                    </span>
                    <div className="relative">
                      <select
                        value={effectiveExam?.key || ''}
                        onChange={(e) => {
                          const nextKey = e.target.value;
                          if (!nextKey) return;
                          resetListFilters();
                          setCatalogBoard(nextKey.startsWith('ssc-') ? 'ssc' : 'railway');
                          updateSel({
                            examKey: nextKey,
                            cbtKey: null,
                            yearKey: null,
                            modeKey: null,
                            sectionKey: null,
                            tradeKey: null,
                          });
                        }}
                        className={selectBoxCls}
                      >
                        {mobilePinnedBoardExams.length > 0 && (
                          <optgroup label="My Target Exams">
                            {mobilePinnedBoardExams.map((ex) => (
                              <option key={ex.key} value={ex.key}>
                                {ex.shortTitle.replace('RRB ', '')} ({examCounts[ex.key] || 0})
                              </option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label={activeBoard === 'ssc' ? 'SSC Exams' : 'Railway Exams'}>
                          {(mobilePinnedBoardExams.length > 0 ? mobileOtherBoardExams : activeBoardExams).map((ex) => (
                            <option key={ex.key} value={ex.key}>
                              {ex.shortTitle.replace('RRB ', '')} ({examCounts[ex.key] || 0})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    </div>
                  </label>

                  {/* 2. STAGE */}
                  {stageOptions.length > 0 && (
                    <label className="block space-y-1 min-w-0">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
                        2. Stage
                      </span>
                      <div className="relative">
                        <select
                          value={effectiveCbtKey || ''}
                          onChange={(e) => {
                            const st = stageOptions.find((s) => s.key === e.target.value);
                            if (!st) return;
                            updateSel({
                              examKey: effectiveExam.key,
                              cbtKey: st.key,
                              yearKey: null,
                              modeKey: st.isDestTool ? 'dest' : st.isCbatSimulator ? 'cbat' : null,
                              sectionKey: null,
                              tradeKey: null,
                            });
                          }}
                          className={selectBoxCls}
                        >
                          {stageOptions.map((st) => (
                            <option key={st.key} value={st.key}>
                              {st.shortLabel}{st.totalCount > 0 ? ` (${st.totalCount})` : ''}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      </div>
                    </label>
                  )}

                  {/* 3. YEAR / CYCLE (strictly single year, never mixed) */}
                  {!effectiveStage?.isCbatSimulator && !effectiveStage?.isDestTool && !effectiveStage?.isComingSoon && yearOptions.length > 0 && (
                    <label className="block space-y-1 min-w-0">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
                        3. Year / Cycle
                      </span>
                      <div className="relative">
                        <select
                          value={effectiveYearKey || ''}
                          onChange={(e) => updateSel({
                            examKey: effectiveExam?.key || 'alp',
                            cbtKey: effectiveCbtKey,
                            yearKey: e.target.value,
                            modeKey: null,
                            sectionKey: null,
                            tradeKey: null,
                          })}
                          className={selectBoxCls}
                        >
                          {yearOptions.map((yr) => (
                            <option key={yr.key} value={yr.key}>
                              {yr.shortLabel}{yr.totalCount > 0 ? ` (${yr.totalCount})` : ''}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      </div>
                    </label>
                  )}

                  {/* 4. FORMAT (strictly single format: Full / Sectional / Chapter / Subject) */}
                  {!effectiveStage?.isCbatSimulator && !effectiveStage?.isDestTool && availableModes.length > 0 && (
                    <label className="block space-y-1 min-w-0">
                      <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
                        4. Format
                      </span>
                      <div className="relative">
                        <select
                          value={effectiveModeKey || ''}
                          onChange={(e) => updateSel({
                            examKey: effectiveExam?.key || 'alp',
                            cbtKey: effectiveCbtKey,
                            yearKey: effectiveYearKey,
                            modeKey: e.target.value,
                            sectionKey: null,
                            tradeKey: (effectiveStage?.isTradeStage || effectiveStage?.branchStage) ? effectiveTradeKey : null,
                          })}
                          className={selectBoxCls}
                        >
                          {availableModes.map((m) => (
                            <option key={m} value={m}>
                              {effectiveStage?.isTradeStage && m === 'full' ? 'Trade Papers' : (m === 'chapter' && isChapterMastery ? 'Chapter Mastery' : (MODE_LABELS[m] || m))}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                      </div>
                    </label>
                  )}
                </div>

                {/* Dynamic Trade / Branch Selector (CBT-2 Part B / JE CBT-2) */}
                {!effectiveStage?.isCbatSimulator && availableTrades.length > 0 && (
                  <label className="block space-y-1">
                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C] px-0.5">
                      {effectiveStage?.branchStage ? 'Branch (Separate)' : 'ITI Trade (Separate)'}
                    </span>
                    <div className="relative">
                      <select
                        value={effectiveTradeKey || ''}
                        onChange={(e) => updateSel({
                          examKey: effectiveExam?.key || 'alp',
                          cbtKey: effectiveCbtKey,
                          yearKey: effectiveYearKey,
                          modeKey: effectiveModeKey,
                          sectionKey: null,
                          tradeKey: e.target.value,
                        })}
                        className={selectBoxCls}
                      >
                        {availableTrades.map((tr) => (
                          <option key={tr.key} value={tr.key}>
                            {tr.name} ({tr.count})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    </div>
                  </label>
                )}

                {/* Dynamic Subject Selector (Sectional / Chapter mode) */}
                {['sectional', 'chapter'].includes(effectiveModeKey) && !effectiveStage?.isTradeStage && availableSectionals.length > 1 && (
                  <label className="block space-y-1">
                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
                      Subject
                    </span>
                    <div className="relative">
                      <select
                        value={effectiveSectionKey}
                        onChange={(e) => updateSel({
                          examKey: effectiveExam?.key || 'alp',
                          cbtKey: effectiveCbtKey,
                          yearKey: effectiveYearKey,
                          modeKey: effectiveModeKey,
                          sectionKey: e.target.value,
                        })}
                        className={selectBoxCls}
                      >
                        <option value="all">All Subjects</option>
                        {availableSectionals.map((sec) => (
                          <option key={sec.key} value={sec.key}>
                            {sec.short || sec.label} ({sec.count})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    </div>
                  </label>
                )}

                {/* Clean count + More Search/Status toggle */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E2E8F0] dark:border-[#252B3B]">
                  <span className="text-[12px] font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                    {displayedItems.length} {effectiveStage?.isTradeStage && effectiveModeKey === 'full' ? 'Trade Papers' : (MODE_LABELS[effectiveModeKey] || 'Tests')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen((v) => !v)}
                    aria-expanded={filtersOpen}
                    className="min-h-[34px] px-3 rounded-lg border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF] dark:bg-[#221712] text-[#C24E0A] dark:text-[#FB923C] text-[11.5px] font-extrabold cursor-pointer"
                  >
                    {filtersOpen ? 'Hide Search ▲' : 'Search & Free Filter ▾'}
                  </button>
                </div>
              </div>
            </div>

            <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block space-y-2.5 lg:min-h-[260px]`}>
              {/* ROW 1: EXAM (Desktop pills; mobile uses always-visible 2x2 selector grid above) */}
              <div className="hidden lg:flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/60 p-2.5 flex-col sm:flex-row sm:items-start gap-2">
                <span className="w-16 shrink-0 pt-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                  Exam
                </span>
                <div className="flex-1 min-w-0 space-y-2">
                  {pinnedExams.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pb-1.5 border-b border-[#E2E8F0] dark:border-[#252B3B]">
                      <span className="w-full sm:w-auto text-[10px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C] sm:mr-1">
                        My Exams
                      </span>
                      {pinnedExams.filter((e) => (activeBoard === 'ssc') === e.key.startsWith('ssc-')).map(renderExamPill)}
                      <button
                        type="button"
                        onClick={() => setShowExamPrefEditor((v) => !v)}
                        className="min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold border border-dashed border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] cursor-pointer transition-colors"
                      >
                        {showExamPrefEditor ? 'Done' : 'Edit'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAllExamGroups((v) => !v)}
                        className="min-h-[30px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer"
                      >
                        {shouldShowAllExamGroups ? 'Hide Other Exams' : `+ All Exams (${EXAM_CATALOG_DEFS.length})`}
                      </button>
                    </div>
                  )}

                  {pinnedExams.length === 0 && (
                    <div className="flex items-center justify-between gap-2 pb-1">
                      <span className="text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                        Showing all exams — pin only the ones you prepare for:
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowExamPrefEditor((v) => !v)}
                        className="min-h-[28px] px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[#FFF7EF] dark:bg-[#221712] text-[#C24E0A] dark:text-[#FB923C] border border-[#F0C9A8] dark:border-[#EA580C]/40 cursor-pointer shrink-0"
                      >
                        {showExamPrefEditor ? 'Close' : 'Pin My Exams'}
                      </button>
                    </div>
                  )}

                  {showExamPrefEditor && (
                    <div className="rounded-lg border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF]/60 dark:bg-[#1A1512] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {EXAM_BOARDS.filter((b) => b !== 'Other Exams').map((board) => (
                          <button
                            key={board}
                            type="button"
                            onClick={() => setPrefEditorBoard(board)}
                            className={`px-2.5 py-1 rounded-md text-[10.5px] font-extrabold cursor-pointer transition ${
                              prefEditorBoard === board
                                ? 'bg-[#181B22] text-white dark:bg-[#EA580C]'
                                : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border border-[#DFE3E8] dark:border-[#252B3B]'
                            }`}
                          >
                            {board}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {EXAM_CATALOG.filter((item) => item.board === prefEditorBoard && prefIdToMockExamKey(item.id)).map((item) => {
                          const checked = Array.isArray(examPreferences) && examPreferences.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => togglePrefExam(item.id)}
                              className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                                checked
                                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                                  : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                              }`}
                            >
                              {checked ? '✓ ' : '+ '}{item.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden w-fit" role="tablist" aria-label="Exam board">
                    {[['railway', 'Railway Exams'], ['ssc', 'SSC Exams']].map(([board, label]) => (
                      <button
                        key={board}
                        type="button"
                        role="tab"
                        aria-selected={activeBoard === board}
                        onClick={() => switchBoard(board)}
                        className={`min-h-[36px] px-3.5 text-xs font-extrabold cursor-pointer ${activeBoard === board ? 'bg-[#EA580C] text-white rp-keep-white' : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1]'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {shouldShowAllExamGroups && examGroups.map((group) => (
                    <div key={group.label} className="flex flex-wrap items-center gap-1.5">
                      <span className="w-full sm:w-auto text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] sm:mr-1">
                        {group.label}
                      </span>
                      {group.exams.map(renderExamPill)}
                    </div>
                  ))}
                </div>
              </div>

              {/* ROW 2: STAGE (+ pattern info bar, desktop pills) */}
              {effectiveExam && stageOptions.length > 0 && (
                <div className="hidden lg:flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/60 p-2.5 flex-col sm:flex-row sm:items-start gap-2">
                  <span className="w-16 shrink-0 pt-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                    Stage
                  </span>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      {stageOptions.map((st) => {
                        const active = effectiveCbtKey === st.key;
                        return (
                          <button
                            key={st.key}
                            type="button"
                            onClick={() => updateSel({
                              examKey: effectiveExam.key,
                              cbtKey: st.key,
                              yearKey: null,
                              modeKey: st.isDestTool ? 'dest' : st.isCbatSimulator ? 'cbat' : null,
                              sectionKey: null,
                              tradeKey: null,
                            })}
                            className={pillCls(active)}
                          >
                            <span>{st.shortLabel}</span>
                            {st.totalCount > 0 && (
                              <span className={`text-[10px] tabular-nums ${active ? 'text-white/90' : 'text-[#5B6570] dark:text-[#94A3B8]'}`}>
                                ({st.totalCount})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {effectiveStage?.patternInfo && (
                      <p className="text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8] flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#1D6FB8] dark:text-[#38BDF8] shrink-0" />
                        <span>{effectiveStage.patternInfo} • Bilingual EN/HI</span>
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* ROW 3: YEAR (desktop pills; single year only) */}
              {!effectiveStage?.isCbatSimulator && !effectiveStage?.isDestTool && !effectiveStage?.isComingSoon && yearOptions.length > 0 && (
                <div className="hidden lg:flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/60 p-2.5 flex-col sm:flex-row sm:items-center gap-2">
                  <span className="w-16 shrink-0 text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                    Year
                  </span>
                  <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                    {yearOptions.map((yr) => (
                      <button
                        key={yr.key}
                        type="button"
                        onClick={() => updateSel({
                          examKey: effectiveExam?.key || 'all',
                          cbtKey: effectiveCbtKey,
                          yearKey: yr.key,
                          modeKey: null,
                          sectionKey: null,
                          tradeKey: null,
                        })}
                        className={pillCls(effectiveYearKey === yr.key)}
                      >
                        {yr.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* DYNAMIC ROW: ITI TRADES (when CBT-2 Part B active — desktop pills, strictly separate) */}
              {!effectiveStage?.isCbatSimulator && availableTrades.length > 0 && (
                <div className="hidden lg:flex rounded-xl border border-[#EA580C]/35 dark:border-[#EA580C]/45 bg-[#FFF7ED]/70 dark:bg-[#161B26] p-2.5 flex-col sm:flex-row sm:items-start gap-2">
                  <span className="w-16 shrink-0 pt-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">
                    {effectiveStage?.branchStage ? 'Branch' : 'Trade'}
                  </span>
                  <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                    {availableTrades.map((tr) => (
                      <button
                        key={tr.key}
                        type="button"
                        onClick={() => updateSel({ examKey: effectiveExam?.key || 'alp', cbtKey: effectiveCbtKey, yearKey: effectiveYearKey, modeKey: effectiveModeKey, sectionKey: null, tradeKey: tr.key })}
                        className={pillCls(effectiveTradeKey === tr.key)}
                      >
                        <span>{tr.name}</span>
                        <span className="text-[10px] opacity-80">({tr.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ROW 4: FORMAT (Desktop pills + Search / Free Only / Attempted inline; mobile opens just Search/Status) */}
              {!effectiveStage?.isCbatSimulator && (
                <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/60 p-2.5 flex flex-col sm:flex-row sm:items-start gap-2">
                  <span className="hidden lg:inline w-16 shrink-0 pt-1.5 text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                    Format
                  </span>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="hidden lg:flex flex-wrap gap-1.5">
                      {availableModes.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateSel({
                            examKey: effectiveExam?.key || 'all',
                            cbtKey: effectiveCbtKey,
                            yearKey: effectiveYearKey,
                            modeKey: m,
                            sectionKey: null,
                            tradeKey: (effectiveStage?.isTradeStage || effectiveStage?.branchStage) ? effectiveTradeKey : null,
                          })}
                          className={pillCls(effectiveModeKey === m)}
                        >
                          {effectiveStage?.isTradeStage && m === 'full' ? 'Trade Papers' : (m === 'chapter' && isChapterMastery ? 'Chapter Mastery' : (MODE_LABELS[m] || m))}
                        </button>
                      ))}
                    </div>

                    {effectiveModeKey !== 'subject' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[180px]">
                          <Search className="w-3.5 h-3.5 text-[#7A8A99] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search shift or topic..."
                            aria-label="Filter tests in current selection"
                            className="w-full h-9 pl-8 pr-7 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#102A43] dark:text-[#F8FAFC] placeholder:text-[#7A8A99] focus:outline-none focus:border-[#EA580C]"
                          />
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              aria-label="Clear search"
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#68707A] dark:text-slate-400 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStatusFilter((prev) => (prev === 'free' ? 'all' : 'free'))}
                          className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            statusFilter === 'free'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[10px] ${statusFilter === 'free' ? 'bg-white text-emerald-700 border-white' : 'border-[#CBD5E1] dark:border-[#475569]'}`}>
                            {statusFilter === 'free' ? '✓' : ''}
                          </span>
                          Free Only
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFilter((prev) => (prev === 'attempted' ? 'all' : 'attempted'))}
                          className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            statusFilter === 'attempted'
                              ? 'bg-[#EA580C] text-white border-[#EA580C]'
                              : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[10px] ${statusFilter === 'attempted' ? 'bg-white text-[#EA580C] border-white' : 'border-[#CBD5E1] dark:border-[#475569]'}`}>
                            {statusFilter === 'attempted' ? '✓' : ''}
                          </span>
                          Attempted
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFilter((prev) => (prev === 'pending' ? 'all' : 'pending'))}
                          className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            statusFilter === 'pending'
                              ? 'bg-[#181B22] text-white border-[#181B22] dark:bg-[#2563EB] dark:border-[#2563EB]'
                              : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[10px] ${statusFilter === 'pending' ? 'bg-white text-[#181B22] border-white' : 'border-[#CBD5E1] dark:border-[#475569]'}`}>
                            {statusFilter === 'pending' ? '✓' : ''}
                          </span>
                          Not Started
                        </button>
                        {pausedTestIds.size > 0 && (
                          <button
                            type="button"
                            onClick={() => setStatusFilter((prev) => (prev === 'paused' ? 'all' : 'paused'))}
                            className={`h-9 px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              statusFilter === 'paused'
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-amber-500/60'
                            }`}
                          >
                            <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[10px] ${statusFilter === 'paused' ? 'bg-white text-amber-700 border-white' : 'border-[#CBD5E1] dark:border-[#475569]'}`}>
                              {statusFilter === 'paused' ? '✓' : ''}
                            </span>
                            In Progress ({pausedTestIds.size})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DYNAMIC ROW: SUBJECT (desktop pills) */}
              {['sectional', 'chapter'].includes(effectiveModeKey) && !effectiveStage?.isTradeStage && availableSectionals.length > 1 && (
                <div className="hidden lg:flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/60 p-2.5 flex-col sm:flex-row sm:items-center gap-2">
                  <span className="w-16 shrink-0 text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                    Subject
                  </span>
                  <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => updateSel({ examKey: effectiveExam?.key || 'all', cbtKey: effectiveCbtKey, yearKey: effectiveYearKey, modeKey: effectiveModeKey, sectionKey: 'all' })}
                      className={pillCls(effectiveSectionKey === 'all')}
                    >
                      All Subjects
                    </button>
                    {availableSectionals.map((sec) => (
                      <button
                        key={sec.key}
                        type="button"
                        onClick={() => updateSel({ examKey: effectiveExam?.key || 'all', cbtKey: effectiveCbtKey, yearKey: effectiveYearKey, modeKey: effectiveModeKey, sectionKey: sec.key })}
                        className={pillCls(effectiveSectionKey === sec.key)}
                      >
                        <span>{sec.short || sec.label}</span>
                        <span className="text-[10px] opacity-80">
                          {effectiveModeKey === 'chapter' && sec.chapterCount > 0
                            ? `(${sec.chapterCount} chapters • ${sec.count} part tests)`
                            : `(${sec.count})`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 32% (4/12 cols): Progress & Resume Card + Core Strengths */}
          <div className="hidden lg:flex lg:col-span-4 flex-col gap-3">
            <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 shadow-xs flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-snug">
                    {effectiveExam ? `${effectiveExam.shortTitle} Progress` : 'Overall Progress'} &amp; Resume
                  </h2>
                  <span className="shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-extrabold tabular-nums bg-emerald-50 text-[#16A34A] border border-emerald-200 dark:bg-emerald-950/60 dark:text-[#4ADE80] dark:border-emerald-800/60">
                    {examProgress.pct}% Done
                  </span>
                </div>
                <ProgressBar pct={examProgress.pct} tone="green" className="mt-2.5" />
                <div className="mt-2 flex items-center justify-between text-xs text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                  <span>{examProgress.label}</span>
                  {examProgress.pct > 0 && <span className="font-bold text-[#16A34A] dark:text-[#4ADE80]">Active Track</span>}
                </div>
              </div>

              {primarySavedTest ? (
                <button
                  type="button"
                  onClick={() => onResumeTest?.(primarySaved.testId)}
                  disabled={loadingTestId === primarySaved.testId}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="truncate">Resume: {primarySavedTest.title}</span>
                </button>
              ) : firstActionableItem ? (
                <button
                  type="button"
                  onClick={() => {
                    const acc = getTestAccess ? getTestAccess(firstActionableItem.test) : 'open';
                    if (acc === 'pass_pro_required') onOpenPassPro?.();
                    else onStartMock?.(firstActionableItem.test);
                  }}
                  disabled={Boolean(loadingTestId)}
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span className="truncate">Start Next Mock Test</span>
                </button>
              ) : null}
            </div>

            {/* Core Strengths & Tools Card */}
            <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 shadow-xs space-y-2">
              <p className="text-[10.5px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                Core Strengths &amp; Tools
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab?.(
                  isSscExam
                    ? `tools/${({ 'ssc-gd': 'ssc-gd', 'ssc-mts': 'ssc-mts', 'ssc-cgl': 'ssc-cgl', 'ssc-chsl': 'ssc-chsl', 'ssc-je': 'ssc-je', 'ssc-selection-post': 'ssc-selection-post', 'ssc-stenographer': 'ssc-stenographer', 'ssc-jht': 'ssc-jht', 'ssc-dp-constable': 'ssc-delhi-police-constable', 'ssc-si-dp-capf': 'ssc-cpo-si', 'ssc-dp-head-constable': 'ssc-delhi-police-head-constable', 'ssc-dp-driver': 'ssc-delhi-police-driver' }[effectiveExam?.key] || 'ssc-gd')}-answer-key-calculator`
                    : 'tools/rrb-answer-key-calculator'
                )}
                className="w-full rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C]/60 px-3 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-[#EA580C] dark:text-[#FB923C] flex items-center justify-center shrink-0">
                    <FileCheck2 className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">
                    {isSscExam
                      ? `${effectiveExam?.shortTitle || 'SSC'} Answer Key Checker (Free)`
                      : 'Digialm Answer Key Checker — choose your RRB exam (Free Rank)'}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const pk = mockExamKeyToPyqKey(effectiveExam?.key);
                  onNavigateTab?.(pk ? `pyq-explorer?exam=${pk}` : 'pyq-explorer');
                }}
                className="w-full rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C]/60 px-3 py-2.5 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">
                    {isSscExam
                      ? `${effectiveExam?.shortTitle || 'SSC'} Topic-Wise Shift PYQs`
                      : `${PYQ_COUNT_LABEL} Official Shift PYQs`}
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#5B6570] shrink-0" />
              </button>
            </div>
          </div>
        </section>

        {/* MAIN TEST GRID OR SPECIAL STAGE CONTENT (CBAT / Subject Practice) — rendered ABOVE Pass Pro strip so real test cards show on first phone screen */}
        {effectiveStage?.isDestTool ? (
          effectiveExam?.key === 'ssc-chsl' ? (
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-5 sm:p-7 space-y-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-[#14532D] dark:text-[#4ADE80] text-[11px] font-extrabold">
              FREE · QUALIFYING · LDC/JSA + DEO
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              SSC CHSL Tier-II Typing / Skill Practice
            </h2>
            <p className="text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
              Typing/Skill is qualifying only and never adds to the Tier-II merit /360. LDC/JSA: English typing 35 wpm or Hindi typing 30 wpm in Mangal font, 10 minutes. DEO: 8,000 key depressions per hour, and 15,000 per hour for the specified departments, 15 minutes. Practice free with passages, timer, speed and error percentage — SSC fixes the final qualifying standard.
            </p>
            <a
              href="/tools/ssc-chsl-typing-test"
              className="min-h-[46px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Start Free CHSL Typing Practice
            </a>
          </div>
          ) : (
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-5 sm:p-7 space-y-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-[#14532D] dark:text-[#4ADE80] text-[11px] font-extrabold">
              FREE · QUALIFYING · 15 MINUTES
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              SSC CGL Tier-II DEST Typing Practice
            </h2>
            <p className="text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
              Data Entry Speed Test (Section-IV): about 2,000 key depressions in 15 minutes, qualifying for all posts. Maximum errors allowed: UR 20%, OBC/EWS 25%, all other categories 30%. DEST-prescribed and computer-proficiency posts have a higher standard fixed separately by SSC. Practice with the free DEST tool — passage, 15-minute timer, key-depression count and error percentage.
            </p>
            <a
              href="/tools/ssc-cgl-dest-typing-test"
              className="min-h-[46px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Start Free DEST Typing Practice
            </a>
          </div>
          )
        ) : effectiveStage?.isCbatSimulator ? (
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-5 sm:p-7 space-y-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-[#14532D] dark:text-[#4ADE80] text-[11px] font-extrabold">
              FREE STAGE-3 SIMULATOR · 5 BATTERIES
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              RRB ALP CBAT Psychometric Test Simulator
            </h2>
            <p className="text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed max-w-2xl">
              Practice all 5 official RDSO psychometric batteries (Memory, Following Directions, Depth/Brick Perception, Concentration, Perceptual Speed) under live timer rules. Minimum T-Score 42 in each battery required.
            </p>
            <button
              type="button"
              onClick={() => onOpenCbatSimulator?.()}
              className="min-h-[46px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Launch CBAT Simulator
            </button>
          </div>
        ) : effectiveModeKey === 'subject' ? (
          <Suspense
            fallback={
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-8 text-center text-sm font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                Loading chapter-wise PYQ practice…
              </div>
            }
          >
            <NestedSubjectDrillPanel
              cbtTests={fullItems
                .filter((i) => !effectiveStage?.isTradeStage || effectiveTradeKey === 'all' || i.test?.tradeKey === effectiveTradeKey)
                .map((i) => i.test)}
              getTestAccess={getTestAccess}
              examTitle={effectiveExam?.shortTitle || 'RRB'}
              yearLabel={selectedYearObj?.shortLabel || ''}
              cbtLabel={effectiveStage?.shortLabel || ''}
              onBackToCategories={() => updateSel({ modeKey: 'all' })}
              onStartTopicQuiz={onStartTopicQuiz}
              onOpenNcertNotes={onOpenNcertNotes}
              onOpenPassPro={onOpenPassPro}
              lang={lang}
            />
          </Suspense>
        ) : effectiveModeKey === 'chapter' && baseContentItems.some((i) => i.test?.chapterSlug) ? (
          <section aria-label="Chapter Mastery" className="space-y-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                {[effectiveExam?.shortTitle || 'All RRB', effectiveStage?.shortLabel, selectedYearObj?.shortLabel, 'Chapter Mastery'].filter(Boolean).join(' • ')}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8] font-semibold">
                Chapter-wise practice with Mastery tracking, Part Tests and Continue Practice.
                {' '}{chapterMasterySlugs.size} chapters • {chapterItems.length} part tests + Continue Practice • Part 1 of each chapter free
              </p>
            </div>
            <Suspense
              fallback={
                <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-8 text-center text-sm font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                  Loading Chapter Mastery…
                </div>
              }
            >
              <ChapterMasteryPanel
                partTests={baseContentItems.map((i) => i.test)}
                getTestAccess={getTestAccess}
                isGuestDemoTest={isGuestDemoTest}
                savedSessions={savedSessions}
                attemptSummaries={attemptSummaries}
                participantsCounts={participantsCounts}
                loadingTestId={loadingTestId}
                onStartMock={onStartMock}
                onResumeTest={onResumeTest}
                onDiscardSavedSession={onDiscardSavedSession}
                onViewAttemptResult={onViewAttemptResult}
                onOpenPassPro={onOpenPassPro}
                isPaidPro={isPaidPro}
              />
            </Suspense>
          </section>
        ) : (
          <section aria-label="Filtered Mock Tests" className="space-y-3.5 min-h-[480px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                {[effectiveExam?.shortTitle || 'RRB', effectiveStage?.shortLabel, selectedYearObj?.shortLabel, effectiveStage?.isTradeStage && effectiveModeKey === 'full' ? 'Trade Papers' : MODE_LABELS[effectiveModeKey]].filter(Boolean).join(' • ')}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8] font-semibold tabular-nums">
                {effectiveModeKey === 'sectional' ? 'Sectional tests organized cleanly by subject. ' : ''}
                Showing {Math.min(visibleCount, displayedItems.length)} of {displayedItems.length} tests
                {Math.max(guestFreeCount, loginFreeCount) > 0 ? ` • ${Math.max(guestFreeCount, loginFreeCount)} free tests` : ''}
                {Math.max(guestFreeCount, loginFreeCount) > 0 ? ' • free tests first' : ''}
              </p>
            </div>

            {hasActiveListFilter && displayedItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-[12.5px] font-semibold text-[#92400E] dark:text-[#FCD34D]">
                <span>
                  Filter is on{statusFilter !== 'all' ? `: ${{ free: 'Free Only', attempted: 'Attempted', pending: 'Not Started', paused: 'In Progress' }[statusFilter] || statusFilter}` : ''}{searchQuery.trim() ? ` • search “${searchQuery.trim()}”` : ''} — showing {displayedItems.length} of {baseContentItems.length} tests.
                </span>
                <button type="button" onClick={resetListFilters} className="min-h-[36px] px-3 rounded-lg bg-[#EA580C] text-white rp-keep-white font-extrabold cursor-pointer">
                  Reset Filters
                </button>
              </div>
            )}

            {displayedItems.length === 0 ? (
              <div className="py-10 px-6 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                <CheckCircle2 className="w-7 h-7 text-[#5B6570] dark:text-[#94A3B8] mx-auto" />
                <p className="text-base font-bold text-[#102A43] dark:text-[#F8FAFC]">No tests match this filter combination.</p>
                <p className="text-sm text-[#5B6570] dark:text-[#94A3B8]">
                  {hasActiveListFilter
                    ? `A filter is on${statusFilter !== 'all' ? ` (${{ free: 'Free Only', attempted: 'Attempted', pending: 'Not Started', paused: 'In Progress' }[statusFilter] || statusFilter})` : ''}${searchQuery.trim() ? ` and search “${searchQuery.trim()}”` : ''} for ${effectiveExam?.shortTitle || 'this exam'}. Reset to see all ${baseContentItems.length} tests here.`
                    : `There are no tests in this selection yet. Try another stage or year above.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetListFilters();
                    if (effectiveModeKey !== 'all') updateSel({ modeKey: 'all', sectionKey: null, tradeKey: null });
                  }}
                  className="min-h-[42px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Filters &amp; Show All Tests
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {displayedItems.slice(0, visibleCount).map(({ test }) => (
                    <TestCard
                      key={test.id}
                      test={test}
                      accessStatus={getTestAccess ? getTestAccess(test) : 'open'}
                      isGuestDemo={Boolean(isGuestDemoTest?.(test))}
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

                {visibleCount < displayedItems.length && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 12)}
                      className="min-h-[46px] px-7 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm cursor-pointer hover:border-[#EA580C]/60 transition-colors"
                    >
                      Show More Tests ({displayedItems.length - visibleCount} Remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Admin Curated Custom Tests */}
        {customTests.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                  Special &amp; Admin Curated
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  Special Full &amp; Sectional Mock Tests ({customTests.length})
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF7ED] dark:bg-[#1B2230] text-[#EA580C] border border-[#FED7AA] dark:border-[#EA580C]/40">
                Live Curated Series
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {customTests.map((t) => {
                const saved = Array.isArray(savedSessions)
                  ? savedSessions.find((s) => (s.testId || s.id) === t.id)
                  : savedSessions?.[t.id];
                return (
                  <TestCard
                    key={t.id}
                    test={t}
                    accessStatus="open"
                    isGuestDemo
                    savedSession={saved || null}
                    attemptSummary={attemptSummaries?.[t.id] || null}
                    loadingTestId={loadingTestId}
                    onStartMock={onStartMock}
                    onResumeTest={onResumeTest}
                    onDiscardSavedSession={onDiscardSavedSession}
                    onViewAttemptResult={onViewAttemptResult}
                    onOpenPassPro={onOpenPassPro}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* FULL-WIDTH DISTINCT CHARCOAL-NAVY PASS PRO STRIP (Below Test Grid so real cards appear first on mobile) */}
        {!isPaidPro && (
          <section
            aria-label="Pass Pro Offer Strip"
            className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] px-3.5 py-3 sm:px-6 sm:py-4 text-white shadow-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EA580C] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shrink-0">
                <Sparkles className="w-3 h-3" /> Limited Offer
              </span>
              <p className="text-[12.5px] sm:text-[15px] font-extrabold text-white leading-snug">
                Unlock All {TEST_COUNT_LABEL} CBT Mocks &amp; 15 ITI Trades — Pay ₹49 / 18 Months (base ₹{annualPrice})
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenPassPro?.()}
              className="shrink-0 min-h-[38px] px-3 sm:px-4 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs sm:text-[13px] font-extrabold cursor-pointer transition-colors"
            >
              Unlock Pass Pro — Pay ₹49 →
            </button>
          </section>
        )}

        {/* Upcoming Syllabus & Other Exam Hubs */}
        {!isSscExam && UPCOMING_SYLLABUS_EXAMS.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                More Railway Tracks &amp; Syllabus
              </p>
              <p className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">
                Explore Syllabus &amp; Practice Quizzes for JE/DMS &amp; RPF
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {UPCOMING_SYLLABUS_EXAMS.map((u) => (
                <button
                  key={u.examId}
                  type="button"
                  onClick={() => onNavigateTab?.(u.routeTab)}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C] text-xs font-bold text-[#102A43] dark:text-[#E2E8F0] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#EA580C]" />
                  <span>{u.title}</span>
                </button>
              ))}
              {onOpenSyllabus && (
                <button
                  type="button"
                  onClick={() => onOpenSyllabus()}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C] text-xs font-bold text-[#1D6FB8] dark:text-[#38BDF8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" /> Official Syllabus →
                </button>
              )}
            </div>
          </div>
        )}

        <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} onOpenPdfModal={onOpenPdfModal} hideAds={isPaidPro} />
      </div>
    </div>
  );
}
