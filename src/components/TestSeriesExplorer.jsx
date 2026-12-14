import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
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
  FlaskConical,
  Globe,
  LayoutGrid,
  Newspaper,
  Play,
  TrainFront,
  GraduationCap,
  HardHat,
  Wrench,
  Layers,
  ShieldCheck,
  Landmark,
  ClipboardList,
} from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import TestCard from './TestCard';
import ContinueTestsSection from './ContinueTestsSection';
import AdBanner from './AdBanner';
import PassProBanner from './PassProBanner';
import ProgressBar from './ProgressBar';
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

const JE_CBT2_BRANCHES = [
  { key: 'civil', name: 'Civil Engineering', nameHi: 'सिविल इंजीनियरिंग' },
  { key: 'electrical', name: 'Electrical Engineering', nameHi: 'इलेक्ट्रिकल इंजीनियरिंग' },
  { key: 'electronics', name: 'Electronics Engineering', nameHi: 'इलेक्ट्रॉनिक्स इंजीनियरिंग' },
  { key: 'mechanical', name: 'Mechanical Engineering', nameHi: 'मैकेनिकल इंजीनियरिंग' },
  { key: 'cma', name: 'CMA (Chemical & Metallurgical Assistant)', nameHi: 'CMA' },
  { key: 'cms', name: 'CMS (Chemical & Metallurgical Supervisor)', nameHi: 'CMS' },
];

const NestedSubjectDrillPanel = lazyWithRetry(() => import('./NestedSubjectDrillPanel'), lazy);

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

const TILE_TINTS = [
  'bg-[#EEF5FC] text-[#1D6FB8]',
  'bg-[#FFF3EC] text-[#C24E0A]',
  'bg-[#ECFDF5] text-[#1E7A46]',
  'bg-[#F3EEFC] text-[#5B3FA8]',
];

const EXAM_TILE_META = {
  alp: { title: 'RRB ALP', icon: TrainFront, tint: 'bg-[#FFF3EC] text-[#C24E0A]' },
  'ntpc-grad': { title: 'RRB NTPC Graduate', icon: GraduationCap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'ntpc-ug': { title: 'RRB NTPC Undergraduate', icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  groupd: { title: 'RRB Group D', icon: HardHat, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  tech3: { title: 'RRB Technician', icon: Wrench, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
  je: { title: 'RRB JE', icon: Cog, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
};

const STAGE_TILE_META = {
  cbt1: { icon: ClipboardList, tint: TILE_TINTS[0] },
  'cbt2-a': { icon: GraduationCap, tint: TILE_TINTS[3] },
  'cbt2-b': { icon: Wrench, tint: TILE_TINTS[1] },
  cbat: { icon: Brain, tint: TILE_TINTS[3] },
  cbt2: { icon: Cog, tint: TILE_TINTS[2] },
  level1: { icon: HardHat, tint: TILE_TINTS[2] },
  'gr3-cbt': { icon: Wrench, tint: TILE_TINTS[3] },
};

const TYPE_TILE_META = {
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

const tileDesc = ({ count, countLabel = 'tests', freeCount, detail }) =>
  [
    count != null ? `${count} ${countLabel}` : null,
    freeCount > 0 ? `${freeCount} free` : null,
    detail || null,
  ]
    .filter(Boolean)
    .join(' • ');

export default function TestSeriesExplorer({
  railwayTests = [],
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
  onViewAttemptResult,
  onOpenPassPro,
  onOpenPdfModal,
  onOpenCbatSimulator,
  onOpenSyllabus,
  onOpenNcertNotes,
  onStartTopicQuiz,
  isPaidPro = false,
  lang = 'hi',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'free' | 'attempted'
  const [visibleCount, setVisibleCount] = useState(24);
  const [participantsCounts, setParticipantsCounts] = useState({});
  const fetchedCountIdsRef = useRef(new Set());

  const currentSel = useMemo(() => normalizeSelection(selection), [selection]);
  const updateSel = (patch) => {
    const next = normalizeSelection({ ...currentSel, ...patch });
    onChangeSelection?.(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    setVisibleCount(24);
    setSearchQuery('');
    setStatusFilter('all');
  }, [currentSel.examKey, currentSel.cbtKey, currentSel.yearKey, currentSel.modeKey, currentSel.sectionKey, currentSel.tradeKey]);

  const annotatedCatalog = useMemo(() => buildAnnotatedCatalog(railwayTests), [railwayTests]);

  const freeCountOf = (items) =>
    items.filter((i) => (isGuestDemoTest ? isGuestDemoTest(i.test) : i.test?.isFreeDemo)).length;
  const bucketProgress = (items) => testBucketProgress(items, attemptSummaries);

  const selectedExam = useMemo(
    () => (currentSel.examKey && currentSel.examKey !== 'all'
      ? EXAM_CATALOG_DEFS.find((e) => e.key === currentSel.examKey) || null
      : null),
    [currentSel.examKey]
  );
  const isAllExams = currentSel.examKey === 'all';

  const matchesExam = (item) => isAllExams || (selectedExam && item.meta?.examKey === selectedExam.key);

  const stageOptions = useMemo(() => {
    if (!selectedExam) return [];
    return selectedExam.stages.map((st) => {
      const items = st.isCbatSimulator
        ? []
        : dedupeItems(
            annotatedCatalog.filter(
              (i) => i.meta?.examKey === selectedExam.key && i.meta?.cbtKey === st.key
            )
          );
      return {
        ...st,
        totalCount: items.length,
        freeCount: freeCountOf(items),
        progress: st.isCbatSimulator ? null : bucketProgress(items),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExam, annotatedCatalog, attemptSummaries]);

  const selectedStage = useMemo(() => {
    if (!selectedExam || !currentSel.cbtKey || currentSel.cbtKey === 'all') return null;
    return selectedExam.stages.find((s) => s.key === currentSel.cbtKey) || null;
  }, [selectedExam, currentSel.cbtKey]);

  // All tests in the chosen Exam (+ Stage)
  const examStageItems = useMemo(() => {
    if (!currentSel.examKey) return [];
    return dedupeItems(
      annotatedCatalog.filter(
        (item) =>
          matchesExam(item) &&
          (!currentSel.cbtKey || currentSel.cbtKey === 'all' || item.meta?.cbtKey === currentSel.cbtKey)
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annotatedCatalog, currentSel.examKey, currentSel.cbtKey, isAllExams, selectedExam]);

  // Available Year options strictly for the active Exam (+ Stage)
  const yearOptions = useMemo(() => {
    if (!selectedExam) {
      if (!isAllExams) return [];
      const yrs = ['2026', '2025', '2024'];
      return yrs
        .map((yk) => {
          const items = examStageItems.filter((i) => i.meta?.yearKey === yk);
          return {
            key: yk,
            label: `Year ${yk}`,
            shortLabel: `Year ${yk}`,
            subtitle: 'All exam stages in this year',
            totalCount: items.length,
            freeCount: freeCountOf(items),
            progress: bucketProgress(items),
          };
        })
        .filter((y) => y.totalCount > 0);
    }
    const allowedYears = selectedStage?.years;
    return selectedExam.years
      .filter((yr) => !allowedYears || allowedYears.includes(yr.key))
      .map((yr) => {
        const items = examStageItems.filter((i) => i.meta?.yearKey === yr.key);
        return {
          ...yr,
          totalCount: items.length,
          freeCount: freeCountOf(items),
          progress: bucketProgress(items),
        };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedExam, isAllExams, examStageItems, attemptSummaries]);

  const selectedYear = useMemo(() => {
    if (!currentSel.yearKey || currentSel.yearKey === 'all') return null;
    return yearOptions.find((y) => y.key === currentSel.yearKey) || null;
  }, [yearOptions, currentSel.yearKey]);

  // Scoped items for Exam + Stage + Year
  const scopedItems = useMemo(() => {
    if (!currentSel.examKey) return [];
    if (!currentSel.yearKey || currentSel.yearKey === 'all') return examStageItems;
    return examStageItems.filter((i) => i.meta?.yearKey === currentSel.yearKey);
  }, [currentSel.examKey, currentSel.yearKey, examStageItems]);

  const branchScopedItems = useMemo(
    () => (selectedStage?.branchStage && currentSel.tradeKey && currentSel.tradeKey !== 'all'
      ? scopedItems.filter((i) => i.test?.tradeKey === currentSel.tradeKey)
      : scopedItems),
    [scopedItems, selectedStage, currentSel.tradeKey]
  );
  const fullItems = useMemo(
    () => branchScopedItems.filter((i) => i.meta?.modeKey === 'full'),
    [branchScopedItems]
  );
  const sectionalItems = useMemo(
    () => branchScopedItems.filter((i) => i.meta?.modeKey === 'sectional'),
    [branchScopedItems]
  );
  const chapterItems = useMemo(
    () => branchScopedItems.filter((i) => i.meta?.modeKey === 'chapter'),
    [branchScopedItems]
  );
  const subjectFilterItems = currentSel.modeKey === 'chapter' ? chapterItems : sectionalItems;
  const tradeItems = useMemo(
    () => fullItems.filter((i) => i.test?.tradeKey),
    [fullItems]
  );
  // Trade-stage items for the chosen format (full trade papers vs chapter-wise)
  const tradeModeItems = useMemo(
    () => (currentSel.modeKey === 'chapter' ? chapterItems : currentSel.modeKey === 'sectional' ? sectionalItems : fullItems).filter((i) => i.test?.tradeKey),
    [currentSel.modeKey, chapterItems, sectionalItems, fullItems]
  );

  // Available subjects inside sectionalTests
  const availableSectionals = useMemo(() => {
    const counts = new Map();
    for (const item of subjectFilterItems) {
      const k = item.meta?.sectionKey || 'general';
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, count]) => {
      const subItems = subjectFilterItems.filter((i) => (i.meta?.sectionKey || 'general') === key);
      return {
        key,
        count,
        freeCount: freeCountOf(subItems),
        progress: bucketProgress(subItems),
        ...(SECTION_LABELS[key] || { label: key, short: key }),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectFilterItems, attemptSummaries]);

  // Trade options inside CBT-2 Part B
  const availableTrades = useMemo(() => {
    if (!selectedStage?.isTradeStage && !selectedStage?.branchStage) return [];
    const list = selectedStage?.branchStage ? JE_CBT2_BRANCHES : CBT2_PART_B_TRADES;
    const pool = selectedStage?.branchStage ? scopedItems : tradeModeItems;
    return list.map((tr) => {
      const items = pool.filter((i) => i.test?.tradeKey === tr.key);
      return {
        ...tr,
        count: items.length,
        freeCount: freeCountOf(items),
        progress: bucketProgress(items),
      };
    }).filter((tr) => tr.count > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStage, tradeModeItems, scopedItems, attemptSummaries]);

  // Exact current step derived strictly from currentSel:
  //   exam -> stage -> year -> type -> (subject | trade) -> content
  const step = useMemo(() => {
    if (!currentSel.examKey) return 'exam';
    if (selectedExam && (selectedExam.stages.length > 1 || selectedExam.forceStageStep) && !currentSel.cbtKey) return 'stage';
    if (selectedStage?.isCbatSimulator) return 'content';
    if ((yearOptions.length > 1 || selectedExam?.forceYearStep) && !currentSel.yearKey) return 'year';
    if (selectedStage?.branchStage) {
      if (!currentSel.tradeKey) return 'trade';
      if (!currentSel.modeKey) return 'type';
      if (['sectional', 'chapter'].includes(currentSel.modeKey) && availableSectionals.length > 1 && !currentSel.sectionKey) return 'subject';
      return 'content';
    }
    if (selectedStage?.isTradeStage || tradeItems.length > 0) {
      // Years with chapter-wise sets (2024 Part B) choose format before trade;
      // full-only years (2025 Part B) keep the direct trade step.
      if (chapterItems.length > 0 && !currentSel.modeKey) return 'type';
      if (!currentSel.tradeKey) return 'trade';
      return 'content';
    }
    if (!currentSel.modeKey) return 'type';
    if (['sectional', 'chapter'].includes(currentSel.modeKey) && availableSectionals.length > 1 && !currentSel.sectionKey) {
      return 'subject';
    }
    return 'content';
  }, [
    currentSel.examKey,
    currentSel.cbtKey,
    currentSel.yearKey,
    currentSel.modeKey,
    currentSel.sectionKey,
    currentSel.tradeKey,
    selectedExam,
    selectedStage,
    yearOptions.length,
    tradeItems.length,
    chapterItems.length,
    availableSectionals.length,
  ]);

  // Final filtered test list ONLY for `step === 'content'`
  const baseContentItems = useMemo(() => {
    if (step !== 'content') return [];
    if (selectedStage?.isCbatSimulator || currentSel.modeKey === 'subject') return [];
    if (selectedStage?.branchStage) {
      const modeItems = currentSel.modeKey === 'full' ? fullItems : subjectFilterItems;
      if (currentSel.modeKey === 'full') return modeItems;
      if (!currentSel.sectionKey || currentSel.sectionKey === 'all') return modeItems;
      return modeItems.filter((i) => i.meta?.sectionKey === currentSel.sectionKey);
    }
    if (selectedStage?.isTradeStage || tradeItems.length > 0) {
      if (!currentSel.tradeKey || currentSel.tradeKey === 'all') return tradeModeItems;
      return tradeModeItems.filter((i) => i.test?.tradeKey === currentSel.tradeKey);
    }
    if (currentSel.modeKey === 'full') return fullItems;
    if (currentSel.modeKey === 'sectional' || currentSel.modeKey === 'chapter') {
      if (!currentSel.sectionKey || currentSel.sectionKey === 'all') return subjectFilterItems;
      return subjectFilterItems.filter((i) => i.meta?.sectionKey === currentSel.sectionKey);
    }
    return scopedItems;
  }, [step, selectedStage, tradeItems, tradeModeItems, currentSel.tradeKey, currentSel.modeKey, currentSel.sectionKey, fullItems, subjectFilterItems, scopedItems]);

  const displayedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseContentItems.filter(({ test }) => {
      if (statusFilter === 'free') {
        const acc = getTestAccess ? getTestAccess(test) : 'open';
        if (acc !== 'open' && !isGuestDemoTest?.(test)) return false;
      } else if (statusFilter === 'attempted') {
        if (!attemptSummaries?.[test.id]) return false;
      }
      if (q) {
        const hay = `${test.title || ''} ${test.shiftDate || ''} ${test.shiftName || ''} ${test.badge || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseContentItems, statusFilter, searchQuery, getTestAccess, isGuestDemoTest, attemptSummaries]);

  // Fetch participant counts lazily for displayed test cards
  const countFetchIds = useMemo(
    () => displayedItems.slice(0, visibleCount).map((i) => i.test?.id).filter(Boolean).join(','),
    [displayedItems, visibleCount]
  );

  useEffect(() => {
    if (step !== 'content' || !countFetchIds) return undefined;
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
      } catch {
        // Non-blocking telemetry count
      }
    })();
    return undefined;
  }, [step, countFetchIds]);

  // Clean one-step-back handler respecting Exam -> Stage -> Year -> Type -> Subject/Trade -> Tests
  const handleBackStep = () => {
    if (step === 'content') {
      if (selectedStage?.isCbatSimulator) {
        updateSel({ cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
        return;
      }
      if (selectedStage?.branchStage) {
        if (['sectional', 'chapter'].includes(currentSel.modeKey) && availableSectionals.length > 1 && currentSel.sectionKey) {
          updateSel({ sectionKey: null });
        } else {
          updateSel({ modeKey: null, sectionKey: null });
        }
        return;
      }
      if (selectedStage?.isTradeStage || tradeItems.length > 0) {
        updateSel({ tradeKey: null });
        return;
      }
      if (['sectional', 'chapter'].includes(currentSel.modeKey) && availableSectionals.length > 1) {
        updateSel({ sectionKey: null });
        return;
      }
      updateSel({ modeKey: null, sectionKey: null });
      return;
    }
    if (step === 'subject') {
      updateSel({ modeKey: null, sectionKey: null });
      return;
    }
    if (step === 'trade') {
      if (selectedStage?.branchStage) {
        updateSel({ yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
        return;
      }
      if (chapterItems.length > 0 && currentSel.modeKey) {
        updateSel({ modeKey: null, tradeKey: null });
        return;
      }
      if (selectedExam && selectedExam.stages.length > 1) {
        updateSel({ cbtKey: null, yearKey: null, modeKey: null, tradeKey: null });
      } else {
        updateSel({ examKey: null, cbtKey: null, yearKey: null, modeKey: null, tradeKey: null });
      }
      return;
    }
    if (step === 'type') {
      if (selectedStage?.branchStage) {
        updateSel({ modeKey: null, sectionKey: null, tradeKey: null });
        return;
      }
      if (yearOptions.length > 1 || selectedExam?.forceYearStep) {
        updateSel({ yearKey: null, modeKey: null, sectionKey: null });
        return;
      }
      if (selectedExam && selectedExam.stages.length > 1) {
        updateSel({ cbtKey: null, yearKey: null, modeKey: null, sectionKey: null });
        return;
      }
      updateSel({ examKey: null, cbtKey: null, yearKey: null, modeKey: null, sectionKey: null });
      return;
    }
    if (step === 'year') {
      if (selectedExam && (selectedExam.stages.length > 1 || selectedExam.forceStageStep)) {
        updateSel({ cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
      } else {
        updateSel({ examKey: null, cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
      }
      return;
    }
    if (step === 'stage') {
      updateSel({ examKey: null, cbtKey: null, yearKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    }
  };

  const backButtonLabel = useMemo(() => {
    if (step === 'stage') return 'All Exams';
    if (step === 'year') return selectedExam && (selectedExam.stages.length > 1 || selectedExam.forceStageStep) ? 'Select Stage' : 'All Exams';
    if (step === 'trade') {
      if (selectedStage?.branchStage) return 'Select Year';
      if (chapterItems.length > 0 && currentSel.modeKey) return 'Select Test Type';
      return selectedExam && selectedExam.stages.length > 1 ? 'Select Stage' : 'All Exams';
    }
    if (step === 'type') {
      if (selectedStage?.branchStage) return 'Select Branch';
      if (yearOptions.length > 1 || selectedExam?.forceYearStep) return 'Select Year';
      if (selectedExam && selectedExam.stages.length > 1) return 'Select Stage';
      return 'All Exams';
    }
    if (step === 'subject') return 'Select Test Type';
    if (step === 'content') {
      if (selectedStage?.isCbatSimulator) return 'Select Stage';
      if (selectedStage?.branchStage) return 'Select Test Type';
      if (selectedStage?.branchStage) return 'Select Branch';
    if (selectedStage?.isTradeStage || tradeItems.length > 0) return 'Select Trade';
      if (['sectional', 'chapter'].includes(currentSel.modeKey) && availableSectionals.length > 1) return 'Select Subject';
      return 'Select Test Type';
    }
    return 'All Exams';
  }, [step, selectedExam, selectedStage, yearOptions.length, tradeItems.length, chapterItems.length, currentSel.modeKey, availableSectionals.length]);

  const pathCrumbs = useMemo(() => {
    const parts = [];
    if (isAllExams) parts.push('All Exams');
    else if (selectedExam) parts.push(selectedExam.shortTitle);
    if (selectedStage) parts.push(selectedStage.shortLabel);
    if (currentSel.yearKey === 'all' && yearOptions.length > 1) parts.push('All Years');
    else if (selectedYear) parts.push(selectedYear.shortLabel || selectedYear.label);
    if (currentSel.modeKey === 'full') parts.push(selectedStage?.isTradeStage ? 'Trade Papers' : 'Full Mock Papers');
    else if (currentSel.modeKey === 'sectional') parts.push('Sectional Tests');
    else if (currentSel.modeKey === 'chapter') parts.push('Chapter-wise Sets');
    else if (currentSel.modeKey === 'subject') parts.push('Subject / Chapter Practice');
    if (currentSel.sectionKey === 'all') parts.push('All Subjects');
    else if (currentSel.sectionKey) parts.push(SECTION_LABELS[currentSel.sectionKey]?.label || currentSel.sectionKey);
    if (currentSel.tradeKey === 'all') parts.push(selectedStage?.branchStage ? 'All Branches' : 'All 15 Trades');
    else if (currentSel.tradeKey) {
      parts.push([...JE_CBT2_BRANCHES, ...CBT2_PART_B_TRADES].find((t) => t.key === currentSel.tradeKey)?.name || currentSel.tradeKey);
    }
    return parts.join(' › ');
  }, [isAllExams, selectedExam, selectedStage, currentSel, yearOptions.length, selectedYear]);

  // Step 1 Groups: Exam Boxes
  const examHubGroups = useMemo(() => {
    const examTiles = EXAM_CATALOG_DEFS.map((exam) => {
      const items = dedupeItems(annotatedCatalog.filter((i) => i.meta?.examKey === exam.key));
      const meta = EXAM_TILE_META[exam.key] || { title: exam.shortTitle, icon: Layers, tint: TILE_TINTS[0] };
      return {
        icon: meta.icon,
        tint: meta.tint,
        title: meta.title,
        badge: exam.key === 'ntpc-grad' ? 'NEW' : undefined,
        desc: tileDesc({
          count: items.length,
          freeCount: freeCountOf(items),
          detail: exam.sublabel,
        }),
        progress: bucketProgress(items),
        onClick: () => updateSel({
          examKey: exam.key,
          cbtKey: null,
          yearKey: null,
          modeKey: null,
          sectionKey: null,
          tradeKey: null,
        }),
      };
    });

    const groups = [
      {
        label: 'Choose Your Railway Exam',
        desc: 'Pick your target exam to browse stages, years, full papers & sectional tests.',
        tiles: examTiles,
      },
      {
        label: 'Upcoming Exams (Syllabus & Practice)',
        desc: 'Exam pattern, chapter breakdown & previous-year practice quizzes.',
        tiles: UPCOMING_SYLLABUS_EXAMS.map((u) => ({
          icon: /RPF/i.test(u.title) ? ShieldCheck : Landmark,
          tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
          title: u.title,
          desc: u.tag,
          onClick: () => onOpenSyllabus?.(u.examId),
        })),
      },
    ];
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annotatedCatalog, attemptSummaries]);

  // Step 2 Groups: Stage Boxes (e.g. ALP -> CBT-1 | CBT-2 Part A | CBT-2 Part B | CBAT)
  const stageHubGroups = useMemo(() => [
    {
      label: `Exam Stages in ${selectedExam?.shortTitle || ''}`,
      desc: 'Select the CBT stage first; year & test format follow inside.',
      tiles: stageOptions.map((st) => ({
        icon: (STAGE_TILE_META[st.key] || { icon: Layers }).icon,
        tint: (STAGE_TILE_META[st.key] || { tint: TILE_TINTS[0] }).tint,
        title: st.label,
        badge: st.isCbatSimulator ? 'SIMULATOR' : undefined,
        desc: st.isCbatSimulator
          ? st.patternInfo
          : tileDesc({
              count: st.totalCount,
              freeCount: st.freeCount,
              detail: st.patternInfo.split(' • ').slice(0, 2).join(' • '),
            }),
        progress: st.progress,
        onClick: () => updateSel({
          cbtKey: st.key,
          yearKey: null,
          modeKey: st.isCbatSimulator ? 'cbat' : null,
          sectionKey: null,
          tradeKey: null,
        }),
      })),
    },
  ], [selectedExam, stageOptions]);

  // Step 3 Groups: Year / Cycle Boxes (AFTER Stage, BEFORE Test Format!)
  const yearHubGroups = useMemo(() => {
    const groups = [
      {
        label: 'Select Exam Year / CEN Cycle',
        desc: 'Choose an exam cycle to open Full Papers, Sectionals & Subject Practice.',
        tiles: yearOptions.map((yr, i) => ({
          icon: CalendarDays,
          tint: TILE_TINTS[i % TILE_TINTS.length],
          title: yr.label,
          desc: tileDesc({
            count: yr.totalCount,
            freeCount: yr.freeCount,
            detail: yr.subtitle,
          }),
          progress: yr.progress,
          onClick: () => updateSel({
            yearKey: yr.key,
            modeKey: null,
            sectionKey: null,
            tradeKey: null,
          }),
        })),
      },
    ];
    if (yearOptions.length > 1 && !selectedStage?.isTradeStage) {
      groups.push({
        label: 'Combined Option',
        desc: 'Browse all exam years together in one combined track.',
        tiles: [
          {
            icon: CalendarRange,
            tint: TILE_TINTS[0],
            title: 'All Years Combined',
            desc: tileDesc({
              count: examStageItems.length,
              freeCount: freeCountOf(examStageItems),
              detail: 'Every shift cycle together',
            }),
            progress: bucketProgress(examStageItems),
            onClick: () => updateSel({
              yearKey: 'all',
              modeKey: null,
              sectionKey: null,
              tradeKey: null,
            }),
          },
        ],
      });
    }
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearOptions, examStageItems, attemptSummaries]);

  // Step 4 Groups: Test Type Boxes (Strict separation: Full vs Sectional vs Subject Practice)
  const typeHubGroups = useMemo(() => {
    const allowed = selectedStage?.modes || ['full', 'sectional', 'subject'];
    const tiles = [];

    const isCatalogWarming = railwayTests.length <= 20;
    if (allowed.includes('full') && (fullItems.length > 0 || isCatalogWarming)) {
      tiles.push({
        icon: TYPE_TILE_META.full.icon,
        tint: TYPE_TILE_META.full.tint,
        title: selectedStage?.isTradeStage ? 'Trade Papers' : 'Full Mock Papers',
        desc: isCatalogWarming && fullItems.length === 0
          ? 'Loading full-length official shift papers…'
          : tileDesc({
              count: fullItems.length,
              countLabel: 'full papers',
              freeCount: freeCountOf(fullItems),
              detail: selectedStage?.branchStage ? 'Complete 150-Q branch papers' : selectedStage?.isTradeStage ? 'Complete 75-Q qualifying trade papers' : 'Complete timed CBT exam shifts',
            }),
        progress: bucketProgress(fullItems),
        onClick: () => updateSel({ modeKey: 'full', sectionKey: null, tradeKey: selectedStage?.branchStage ? currentSel.tradeKey : null }),
      });
    }

    if (allowed.includes('sectional') && (sectionalItems.length > 0 || isCatalogWarming)) {
      tiles.push({
        icon: TYPE_TILE_META.sectional.icon,
        tint: TYPE_TILE_META.sectional.tint,
        title: 'Sectional Tests',
        desc: isCatalogWarming && sectionalItems.length === 0
          ? 'Loading subject-wise sectional tests…'
          : tileDesc({
              count: sectionalItems.length,
              countLabel: 'sectional tests',
              freeCount: freeCountOf(sectionalItems),
              detail: selectedStage?.branchStage ? 'General Abilities or Technical Abilities' : 'Choose Maths, Reasoning, Science or GK',
            }),
        progress: bucketProgress(sectionalItems),
        onClick: () => updateSel({
          modeKey: 'sectional',
          sectionKey: availableSectionals.length === 1 ? availableSectionals[0].key : null,
        }),
      });
    }

    if (allowed.includes('chapter') && chapterItems.length > 0) {
      tiles.push({
        icon: TYPE_TILE_META.chapter.icon,
        tint: TYPE_TILE_META.chapter.tint,
        title: 'Chapter-wise Sets',
        desc: tileDesc({
          count: chapterItems.length,
          countLabel: 'chapter-wise sets',
          freeCount: freeCountOf(chapterItems),
          detail: selectedStage?.branchStage ? 'Chapter-wise sets inside your own branch only' : selectedStage?.isTradeStage ? 'Chapter-wise sets inside your own trade only' : 'Chapter-wise practice from every shift',
        }),
        progress: bucketProgress(chapterItems),
        onClick: () => updateSel({
          modeKey: 'chapter',
          sectionKey: null,
          tradeKey: selectedStage?.branchStage ? currentSel.tradeKey : null,
        }),
      });
    }

    if (allowed.includes('subject') && (fullItems.length > 0 || isCatalogWarming)) {
      tiles.push({
        icon: TYPE_TILE_META.subject.icon,
        tint: TYPE_TILE_META.subject.tint,
        title: 'Subject / Chapter Practice',
        badge: 'TOPIC WISE',
        desc: selectedStage?.isTradeStage
          ? 'Practice chapter-by-chapter inside your own trade only'
          : 'Practice chapter-by-chapter PYQs inside this stage & year',
        onClick: () => updateSel({ modeKey: 'subject', sectionKey: null, tradeKey: null }),
      });
    }

    return [
      {
        label: 'Choose Test Type',
        desc: 'Pick Full Mock Papers, Sectional Tests, or Chapter-wise Practice (never mixed).',
        tiles,
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStage, fullItems, sectionalItems, chapterItems, availableSectionals, attemptSummaries]);

  // Step 5A Groups: Subject Boxes (for Sectional Tests)
  const subjectHubGroups = useMemo(() => {
    const groups = [
      {
        label: 'Select Subject',
        desc: currentSel.modeKey === 'chapter'
          ? 'Each box opens only chapter-wise sets for that subject.'
          : 'Each box opens only sectional tests for that subject.',
        tiles: availableSectionals.map((sec) => ({
          icon: (SUBJECT_TILE_META[sec.key] || SUBJECT_TILE_META.general).icon,
          tint: (SUBJECT_TILE_META[sec.key] || SUBJECT_TILE_META.general).tint,
          title: sec.label,
          desc: tileDesc({
            count: sec.count,
            countLabel: currentSel.modeKey === 'chapter' ? 'chapter-wise sets' : 'sectional tests',
            freeCount: sec.freeCount,
          }),
          progress: sec.progress,
          onClick: () => updateSel({ sectionKey: sec.key }),
        })),
      },
    ];
    if (availableSectionals.length > 1) {
      groups.push({
        label: 'Combined Option',
        tiles: [
          {
            icon: SUBJECT_TILE_META.all.icon,
            tint: SUBJECT_TILE_META.all.tint,
            title: currentSel.modeKey === 'chapter' ? 'All Chapter-wise Subjects' : 'All Sectional Subjects',
            desc: tileDesc({
              count: subjectFilterItems.length,
              countLabel: currentSel.modeKey === 'chapter' ? 'chapter-wise sets' : 'sectional tests',
              freeCount: freeCountOf(subjectFilterItems),
            }),
            progress: bucketProgress(subjectFilterItems),
            onClick: () => updateSel({ sectionKey: 'all' }),
          },
        ],
      });
    }
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableSectionals, subjectFilterItems, currentSel.modeKey, attemptSummaries]);

  // Step 5B Groups: 15 ITI Trade Boxes (for ALP CBT-2 Part B)
  const tradeHubGroups = useMemo(() => {
    const groups = [
      {
        label: selectedStage?.branchStage ? `Select Your Branch (${availableTrades.length} Branches)` : `Select ITI Trade (${availableTrades.length} Trades)`,
        desc: selectedStage?.branchStage
          ? 'Jo jis branch ka hai, wahi usi branch mein — full, sectional & chapter-wise sets.'
          : currentSel.modeKey === 'chapter'
            ? 'Chapter-wise sets are built only from your own trade papers.'
            : 'Qualifying Part-B technical papers (75 Qs • 60 Mins).',
        tiles: availableTrades.map((tr, i) => ({
          icon: Wrench,
          tint: TILE_TINTS[i % TILE_TINTS.length],
          title: tr.name,
          desc: tileDesc({
            count: tr.count,
            countLabel: selectedStage?.branchStage ? 'tests' : currentSel.modeKey === 'chapter' ? 'chapter-wise sets' : 'trade papers',
            freeCount: tr.freeCount,
            detail: lang === 'hi' ? tr.nameHi : null,
          }),
          progress: tr.progress,
          onClick: () => updateSel({ tradeKey: tr.key }),
        })),
      },
    ];
    if (availableTrades.length > 1) {
      groups.push({
        label: 'Combined Option',
        tiles: [
          {
            icon: LayoutGrid,
            tint: TILE_TINTS[0],
            title: selectedStage?.branchStage ? 'All Branches' : 'All 15 ITI Trades',
            desc: tileDesc({
              count: selectedStage?.branchStage ? scopedItems.length : tradeModeItems.length,
              countLabel: currentSel.modeKey === 'chapter' ? 'chapter-wise sets' : 'trade papers',
              freeCount: freeCountOf(selectedStage?.branchStage ? scopedItems : tradeModeItems),
            }),
            progress: bucketProgress(selectedStage?.branchStage ? scopedItems : tradeModeItems),
            onClick: () => updateSel({ tradeKey: 'all' }),
          },
        ],
      });
    }
    return groups;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableTrades, tradeModeItems, currentSel.modeKey, lang, attemptSummaries]);

  const progressSummary = useMemo(() => bucketProgress(baseContentItems), [baseContentItems, attemptSummaries]);

  const [customTests, setCustomTests] = useState([]);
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
        if (active && tests.length > 0) {
          setCustomTests(tests.slice(0, 24));
        }
      } catch (_) {}
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[70vh] text-[#1C2733] dark:text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Saved In-Progress Tests */}
        <ContinueTestsSection
          savedSessions={savedSessions}
          railwayTests={railwayTests}
          onResume={onResumeTest}
          onDiscard={onDiscardSavedSession}
          loadingTestId={loadingTestId}
        />

        {/* Step 1: Unified Header Strip + Exam Hub Boxes */}
        {step === 'exam' && (
          <div className="space-y-5">
            <div className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] p-5 sm:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  1,272 OFFICIAL &amp; PATTERN MOCKS
                </span>
                <h1 className="mt-2 text-[22px] sm:text-[26px] font-extrabold text-white tracking-tight">
                  Railway Online Test Series Hub
                </h1>
                <p className="mt-1 text-xs sm:text-[13.5px] text-slate-300 max-w-2xl">
                  Structured in clean Exam → Stage → Year → Test Format hierarchy — zero clutter, instant free demo access.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('pyq-explorer')}
                  className="h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition"
                >
                  21,483+ Solved PYQs →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('tools/rrb-answer-key-calculator')}
                  className="h-9 px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold cursor-pointer transition"
                >
                  Digialm Answer Key →
                </button>
              </div>
            </div>

            <ServiceHub
              title="Choose Your Railway Exam"
              subtitle="Boxes inside boxes guide you cleanly step-by-step from stage to year and shift papers."
              ariaLabel="Railway mock test exams"
              groups={examHubGroups}
            />

            {customTests.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                      Special &amp; Admin Curated
                    </div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">
                      Special Full &amp; Sectional Mock Tests ({customTests.length})
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FFF7ED] dark:bg-[#2B1D14] text-[#EA580C] border border-[#FED7AA] dark:border-[#5C3218]">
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
          </div>
        )}

        {/* Nested Steps (Stage -> Year -> Type -> Subject / Trade -> Tests) */}
        {step !== 'exam' && (
          <div className="space-y-4">
            <ServiceBackBar
              title={selectedExam ? selectedExam.shortTitle : 'Mock Tests'}
              backLabel={backButtonLabel}
              onBack={handleBackStep}
            />

            {pathCrumbs && (
              <p aria-label="Selected path" className="text-[13px] font-semibold text-[#5B6570] break-words">
                {pathCrumbs}
              </p>
            )}

            {step === 'stage' && (
              <ServiceHub
                title="Select Stage"
                subtitle={`${selectedExam?.shortTitle} has ${stageOptions.length} stages. Pick one to continue.`}
                ariaLabel="Select exam stage"
                groups={stageHubGroups}
              />
            )}

            {step === 'year' && (
              <ServiceHub
                title="Select Exam Year"
                subtitle={`${selectedStage?.shortLabel || ''} • Choose exam year / CEN cycle`}
                ariaLabel="Select exam year"
                groups={yearHubGroups}
              />
            )}

            {step === 'type' && (
              <ServiceHub
                title="Select Test Type"
                subtitle={
                  [
                    selectedStage?.shortLabel,
                    selectedYear?.shortLabel || (currentSel.yearKey === 'all' ? 'All Years' : null),
                  ]
                    .filter(Boolean)
                    .join(' • ')
                }
                ariaLabel="Select test type"
                groups={typeHubGroups}
              />
            )}

            {step === 'subject' && (
              <ServiceHub
                title="Select Subject"
                subtitle="Sectional tests organized cleanly by subject."
                ariaLabel="Select sectional subject"
                groups={subjectHubGroups}
              />
            )}

            {step === 'trade' && (
              <ServiceHub
                title={selectedStage?.branchStage ? "Select Your Branch" : "Select ITI Trade"}
                subtitle={selectedStage?.branchStage ? "JE CBT-2 branch papers — jo jis branch ka hai, wahi usi branch mein." : "CBT-2 Part B qualifying technical papers (15 Official ITI Trades)."}
                ariaLabel="Select ITI trade"
                groups={tradeHubGroups}
              />
            )}

            {/* Final Step: Clean Tests / CBAT / Subject Practice */}
            {step === 'content' && (
              <div className="space-y-5">
                {selectedStage?.isCbatSimulator ? (
                  <div className="rounded-2xl bg-white border border-[#E1E9F1] shadow-[0_2px_12px_rgba(16,42,67,0.06)] p-5 sm:p-7 space-y-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[11px] font-extrabold">
                      FREE STAGE-3 SIMULATOR · 5 BATTERIES
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#102A43]">
                      RRB ALP CBAT Psychometric Test Simulator
                    </h3>
                    <p className="text-sm text-[#5B6570] leading-relaxed max-w-2xl">
                      Practice all 5 official RDSO psychometric batteries (Memory, Following Directions, Depth/Brick Perception, Concentration, Perceptual Speed) under live timer rules. Minimum T-Score 42 in each battery required.
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenCbatSimulator?.()}
                      className="min-h-[46px] px-6 py-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer rp-keep-white"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      Launch CBAT Simulator
                    </button>
                  </div>
                ) : currentSel.modeKey === 'subject' ? (
                  <Suspense
                    fallback={
                      <div className="rounded-2xl bg-white border border-[#E1E9F1] p-8 text-center text-sm font-semibold text-[#5B6570]">
                        Loading chapter-wise PYQ practice…
                      </div>
                    }
                  >
                    <NestedSubjectDrillPanel
                      cbtTests={fullItems
                        .filter((i) => !selectedStage?.isTradeStage || !currentSel.tradeKey || currentSel.tradeKey === 'all' || i.test?.tradeKey === currentSel.tradeKey)
                        .map((i) => i.test)}
                      getTestAccess={getTestAccess}
                      examTitle={selectedExam?.shortTitle || ''}
                      yearLabel={selectedYear?.shortLabel || ''}
                      cbtLabel={selectedStage?.shortLabel || ''}
                      onBackToCategories={() => updateSel(selectedStage?.isTradeStage ? { tradeKey: null } : { modeKey: null })}
                      onStartTopicQuiz={onStartTopicQuiz}
                      onOpenNcertNotes={onOpenNcertNotes}
                      onOpenPassPro={onOpenPassPro}
                      lang={lang}
                    />
                  </Suspense>
                ) : (
                  <>
                    {progressSummary && (
                      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-4" aria-label="Your progress in this selection">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Your Progress</p>
                          <p className="text-[13px] font-bold text-[#475569] dark:text-[#94A3B8] tabular-nums">{progressSummary.label}</p>
                        </div>
                        <ProgressBar pct={progressSummary.pct} tone="green" className="mt-2" />
                        {progressSummary.note ? <p className="mt-1.5 text-[12px] font-semibold text-[#1D6FB8] dark:text-[#38BDF8]">{progressSummary.note}</p> : null}
                      </div>
                    )}

                    {/* Search & status filters inside final test list */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-[#7A8A99] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search shift date, Shift 1/2/3..."
                          aria-label="Filter tests in current category"
                          className="w-full h-10 pl-9 pr-8 rounded-lg bg-white border border-[#DFE3E8] text-xs sm:text-[13px] text-[#102A43] placeholder:text-[#7A8A99] focus:outline-none focus:border-[#1D6FB8]"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#68707A] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { key: 'all', label: `All (${baseContentItems.length})` },
                          { key: 'free', label: 'Free' },
                          { key: 'attempted', label: 'Attempted' },
                        ].map((chip) => (
                          <button
                            key={chip.key}
                            type="button"
                            onClick={() => setStatusFilter(chip.key)}
                            className={`min-h-[38px] px-3.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                              statusFilter === chip.key
                                ? 'bg-[#EA580C] text-white border-[#EA580C]'
                                : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-slate-300 border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
                            }`}
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-[#5B6570] font-semibold tabular-nums">
                      Showing {Math.min(visibleCount, displayedItems.length)} of {displayedItems.length} Tests
                      {freeCountOf(displayedItems) > 0 ? ` • ${freeCountOf(displayedItems)} Free` : ''}
                    </p>

                    {displayedItems.length === 0 ? (
                      <div className="py-12 px-6 text-center rounded-2xl bg-white border border-[#E1E9F1] space-y-3">
                        <CheckCircle2 className="w-7 h-7 text-[#5B6570] mx-auto" />
                        <p className="text-base font-bold text-[#102A43]">No tests match this filter.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter('all');
                            setSearchQuery('');
                          }}
                          className="min-h-[42px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer rp-keep-white"
                        >
                          Show All {baseContentItems.length} Tests
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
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
                          <div className="mt-4 text-center">
                            <button
                              type="button"
                              onClick={() => setVisibleCount((c) => c + 12)}
                              className="min-h-[48px] px-7 rounded-[10px] bg-white border border-[#E1E9F1] text-[#102A43] font-bold text-sm cursor-pointer hover:border-[#C24E0A]/50 hover:text-[#C24E0A] transition-colors"
                            >
                              Show More Tests ({displayedItems.length - visibleCount} Remaining)
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <PassProBanner variant="compact" onOpenPassPro={onOpenPassPro} hide={isPaidPro} />
        <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} onOpenPdfModal={onOpenPdfModal} hideAds={isPaidPro} />
      </div>
    </div>
  );
}
