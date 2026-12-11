import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
import {
  Search,
  X,
  ChevronRight,
  ChevronDown,
  Check,
  ArrowLeft,
  FileText,
  BookOpen,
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
  normalizeSelection,
} from '../utils/testSeriesHierarchy';


// Form-style cascading dropdown selector: tap -> option list with real
// counts and a tick on the current choice -> next selector's options update.
function CascadeSelector({ id, label, value, options, openId, setOpenId, disabled = false }) {
  const open = openId === id;
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpenId(null); };
    const onKey = (e) => { if (e.key === 'Escape') setOpenId(null); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open, setOpenId]);
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpenId(open ? null : id)}
        className={`w-full min-h-[56px] px-3.5 py-2 rounded-lg border text-left cursor-pointer touch-manipulation transition-colors disabled:opacity-50 disabled:cursor-default ${
          open ? 'bg-white border-[#F06414] shadow-[0_0_0_3px_rgba(240,100,20,0.15)]' : 'bg-white border-[#C9D1D9] hover:border-[#102A43]'
        }`}
      >
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5B6570]">{label}</span>
        <span className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-bold text-[#102A43] truncate">{value}</span>
          <ChevronDown className={`w-5 h-5 shrink-0 text-[#F06414] transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div role="listbox" aria-label={label} className="absolute z-30 mt-1.5 left-0 right-0 sm:right-auto sm:min-w-[300px] max-h-[320px] overflow-y-auto bg-white border border-[#DFE3E8] rounded-lg shadow-[0_12px_32px_rgba(16,42,67,0.18)] py-1.5">
          {options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="option"
              aria-selected={Boolean(opt.selected)}
              onClick={() => { setOpenId(null); opt.onSelect(); }}
              className={`w-full min-h-[52px] px-3.5 py-2 flex items-center gap-2.5 text-left cursor-pointer touch-manipulation ${
                opt.selected ? 'bg-[#FFF3EC]' : 'hover:bg-[#F7F9FB]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${opt.selected ? 'bg-[#F06414] text-white' : 'border border-[#C9D1D9] text-transparent'}`}>
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-sm truncate ${opt.selected ? 'font-bold text-[#102A43]' : 'font-semibold text-[#1C2733]'}`}>{opt.label}</span>
                {opt.sub && <span className="block text-xs text-[#5B6570] truncate">{opt.sub}</span>}
              </span>
              {opt.count != null && (
                <span className="text-right shrink-0 tabular-nums">
                  <span className="block text-sm font-bold text-[#102A43]">{opt.count}</span>
                  {opt.freeCount != null && <span className="block text-[11px] font-semibold text-[#1E7A46]">{opt.freeCount} free</span>}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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
  const [openSelector, setOpenSelector] = useState(null);
  const [tab, setTab] = useState('mock'); // 'mock' | 'pyp' | 'notes'
  const [drilled, setDrilled] = useState(false);
  // Real participant counts per test ID from get_test_attempt_counts.
  // Empty until the RPC succeeds; cards simply omit the count if unavailable.
  const [participantsCounts, setParticipantsCounts] = useState({});
  const fetchedCountIdsRef = useRef(new Set());

  useLayoutEffect(() => {
    if (!selection?.examKey) return;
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
    if (selection?.modeKey === 'notes') setTab('notes');
  }, [selection?.modeKey]);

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

  const handleBackOneStep = () => {
    if (activeSectionKey || activeTradeKey) {
      onChangeSelection({ ...selection, sectionKey: null, tradeKey: null });
    } else if (activeMode && activeMode !== 'full' && !selectedCbt?.isCbatSimulator) {
      onChangeSelection({ ...selection, modeKey: 'full', sectionKey: null, tradeKey: null });
    } else {
      onChangeSelection({ examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getBackLabel = () => {
    if (activeSectionKey) return 'All Sectionals';
    if (activeTradeKey) return 'All Trades';
    if (activeMode && activeMode !== 'full' && !selectedCbt?.isCbatSimulator) return 'Full Length';
    return 'All Exams';
  };

  // ---- Cascading selectors: Exam -> Stage -> Type -> Year ----
  // Stage options aggregate across years; choosing a stage lands on the
  // latest year that has it, then the Year selector offers only years
  // containing that stage. Every count is a real catalogue count.
  const stageOptions = useMemo(() => {
    if (!selectedExam) return [];
    const map = new Map();
    for (const yr of selectedExam.years) {
      for (const cbt of yr.cbts) {
        const cur = map.get(cbt.key) || { ...cbt, totalCount: 0, freeCount: 0, years: [] };
        cur.totalCount += cbt.totalCount;
        cur.freeCount += cbt.freeCount;
        cur.years.push(yr.key);
        map.set(cbt.key, cur);
      }
    }
    return Array.from(map.values());
  }, [selectedExam]);

  const typeOptions = useMemo(() => {
    if (!selectedCbt || selectedCbt.isCbatSimulator) return [];
    const freeOf = (items) => items.filter((i) => isGuestDemoTest(i.test)).length;
    return [
      { key: 'full', label: selectedCbt.isTradeStage ? 'Trade Papers' : 'Full Length Tests', count: cbtFullItems.length, freeCount: freeOf(cbtFullItems) },
      ...(availableSectionals.length
        ? [{ key: 'sectional', label: 'Sectional Tests', count: cbtSectionalItems.length, freeCount: freeOf(cbtSectionalItems) }]
        : []),
      { key: 'subject', label: 'Subject Practice', sub: 'Subject, chapter and topic wise', count: null, freeCount: null },
    ];
  }, [selectedCbt, cbtFullItems, cbtSectionalItems, availableSectionals, isGuestDemoTest]);

  const chooseExam = (examKey) => {
    setTab('mock');
    setDrilled(false);
    onChangeSelection(examKey ? getInitialSelectionForExam(examKey) : { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null });
  };
  const chooseStage = (stage) => {
    const yearKey = stage.years[0];
    setDrilled(false);
    if (stage.isCbatSimulator) setTab('mock');
    onChangeSelection({ examKey: selectedExam.key, yearKey, cbtKey: stage.key, modeKey: stage.isCbatSimulator ? 'cbat' : 'full', sectionKey: null, tradeKey: null });
  };
  const chooseType = (modeKey) => {
    setTab('mock');
    setDrilled(true);
    onChangeSelection({ ...selection, modeKey, sectionKey: null, tradeKey: null });
  };
  const chooseYear = (yearKey) => {
    setDrilled(false);
    onChangeSelection({ ...selection, yearKey, sectionKey: null, tradeKey: null });
  };
  const chooseTab = (next) => {
    setTab(next);
    setDrilled(next !== 'mock');
    if (next === 'notes') onChangeSelection({ ...selection, modeKey: 'notes', sectionKey: null, tradeKey: null });
    else if (next === 'pyp' || activeMode === 'notes' || activeMode === 'subject') onChangeSelection({ ...selection, modeKey: 'full', sectionKey: null, tradeKey: null });
  };

  const typeLabel = typeOptions.find((t) => t.key === activeMode)?.label
    || (activeMode === 'cbat' ? 'CBAT Simulator' : 'Full Length Tests');
  const yearsForStage = selectedExam
    ? selectedExam.years.filter((yr) => yr.cbts.some((c) => c.key === selectedCbt?.key))
    : [];

  const renderSelectorBar = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5" aria-label="Select exam, stage, type and year">
      <CascadeSelector
        id="exam" label="Select Exam" openId={openSelector} setOpenId={setOpenSelector}
        value={selectedExam ? selectedExam.shortTitle : 'All Exams'}
        options={[
          { key: 'all', label: 'All Exams', sub: 'Browse every exam track', selected: !selectedExam, count: examStats.reduce((n, e) => n + e.totalCount, 0), freeCount: examStats.reduce((n, e) => n + e.freeCount, 0), onSelect: () => chooseExam(null) },
          ...examStats.map((e) => ({
            key: e.key, label: e.title, sub: e.badge, selected: e.key === selectedExam?.key,
            count: e.totalCount, freeCount: e.freeCount, onSelect: () => chooseExam(e.key),
          })),
        ]}
      />
      <CascadeSelector
        id="stage" label="Select Stage" openId={openSelector} setOpenId={setOpenSelector}
        disabled={!selectedExam}
        value={selectedCbt ? selectedCbt.shortLabel : 'Select exam first'}
        options={stageOptions.map((st) => ({
          key: st.key, label: st.label, sub: st.patternInfo, selected: st.key === selectedCbt?.key,
          count: st.isCbatSimulator ? null : st.totalCount,
          freeCount: st.isCbatSimulator ? null : st.freeCount,
          onSelect: () => chooseStage(st),
        }))}
      />
      <CascadeSelector
        id="type" label="Select Type" openId={openSelector} setOpenId={setOpenSelector}
        disabled={!selectedExam || selectedCbt?.isCbatSimulator}
        value={selectedExam ? typeLabel : 'Select exam first'}
        options={typeOptions.map((t) => ({
          ...t, selected: t.key === activeMode && tab === 'mock', onSelect: () => chooseType(t.key),
        }))}
      />
      <CascadeSelector
        id="year" label="Select Year" openId={openSelector} setOpenId={setOpenSelector}
        disabled={!selectedExam || yearsForStage.length <= 1}
        value={selectedYear ? selectedYear.shortLabel : 'Select exam first'}
        options={yearsForStage.map((yr) => ({
          key: yr.key, label: yr.label, sub: yr.subtitle, selected: yr.key === selectedYear?.key,
          count: yr.cbts.find((c) => c.key === selectedCbt?.key)?.totalCount ?? yr.totalCount,
          freeCount: yr.cbts.find((c) => c.key === selectedCbt?.key)?.freeCount ?? null,
          onSelect: () => chooseYear(yr.key),
        }))}
      />
      {activeMode === 'sectional' && availableSectionals.length > 0 && (
        <CascadeSelector
          id="subject" label="Select Subject" openId={openSelector} setOpenId={setOpenSelector}
          value={activeSectionKey ? (SECTION_LABELS[activeSectionKey]?.label || activeSectionKey) : 'All Subjects'}
          options={[
            { key: 'all', label: 'All Subjects', selected: !activeSectionKey, count: cbtSectionalItems.length, onSelect: () => onChangeSelection({ ...selection, sectionKey: null }) },
            ...availableSectionals.map((sec) => ({
              key: sec.key, label: sec.label, selected: activeSectionKey === sec.key,
              count: sec.count, freeCount: sec.freeCount,
              onSelect: () => onChangeSelection({ ...selection, sectionKey: sec.key }),
            })),
          ]}
        />
      )}
      {activeMode === 'full' && selectedCbt?.isTradeStage && (
        <CascadeSelector
          id="trade" label="Select Trade" openId={openSelector} setOpenId={setOpenSelector}
          value={!activeTradeKey || activeTradeKey === 'all' ? 'All Trades' : (CBT2_PART_B_TRADES.find((tr) => tr.key === activeTradeKey)?.name || activeTradeKey)}
          options={[
            { key: 'all', label: 'All Trades', selected: !activeTradeKey || activeTradeKey === 'all', count: cbtFullItems.length, onSelect: () => onChangeSelection({ ...selection, tradeKey: 'all' }) },
            ...CBT2_PART_B_TRADES.map((tr) => ({
              key: tr.key, label: tr.name, selected: activeTradeKey === tr.key,
              count: cbtFullItems.filter((i) => i.test.tradeKey === tr.key).length,
              onSelect: () => onChangeSelection({ ...selection, tradeKey: tr.key }),
            })).filter((o) => o.count > 0),
          ]}
        />
      )}
    </div>
  );

  const renderTabs = () => (
    <div className="flex border-b border-[#DFE3E8]" role="tablist" aria-label="Test sections">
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
          className={`flex-1 sm:flex-none min-h-[52px] px-3 sm:px-5 -mb-px border-b-[3px] text-sm sm:text-[15px] cursor-pointer touch-manipulation transition-colors ${
            tab === t.key
              ? 'border-[#F06414] text-[#102A43] font-bold'
              : 'border-transparent text-[#5B6570] font-semibold hover:text-[#102A43]'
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
    <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#EEF2F6] overflow-hidden">
      {typeOptions.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => chooseType(t.key)}
          className="w-full min-h-[60px] px-4 py-3 flex items-center gap-3 text-left cursor-pointer touch-manipulation hover:bg-[#F7F9FB] group"
        >
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-semibold text-[#1C2733] group-hover:text-[#102A43] truncate">
              {t.count != null ? `${t.count} ` : ''}{t.label}
            </span>
            {t.sub && <span className="block text-xs text-[#5B6570] truncate">{t.sub}</span>}
          </span>
          {t.freeCount != null && t.freeCount > 0 && (
            <span className="text-[13px] font-bold text-[#1E7A46] shrink-0 tabular-nums">{t.freeCount} Free Tests</span>
          )}
          <ChevronRight className="w-5 h-5 text-[#9AA5B1] shrink-0" />
        </button>
      ))}
    </div>
  );

  return (
    <div className="bg-white text-[#1C2733]">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* Clean header: exam title + total/free counts + one search field */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#102A43] break-words">
              {selectedExam ? `${selectedExam.title} Mock Test Series` : 'Railway Mock Test Series'}
            </h1>
            <p className="text-[13px] text-[#5B6570] mt-1">Available in Hindi and English</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            <span className="px-2.5 py-1.5 rounded-md bg-[#102A43] text-white text-[13px] font-bold">
              {selectedExam ? `${selectedExam.totalCount} Total Tests` : `${TEST_COUNT_LABEL} Tests`}
            </span>
            {selectedExam && (
              <span className="px-2.5 py-1.5 rounded-md bg-[#E7F3EC] text-[#1E7A46] text-[13px] font-bold">
                {selectedExam.freeCount} Free Tests
              </span>
            )}
          </div>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-[#5B6570] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search exam, shift date, trade or subject..."
            className="w-full min-h-[52px] pl-9 pr-11 rounded-lg bg-white border border-[#C9D1D9] focus:border-[#1D6FB8] text-[15px] text-[#1C2733] placeholder-[#68707A] focus:outline-none"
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
        {renderSelectorBar()}
        {selectedExam && !searchQuery.trim() && renderTabs()}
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
              className="shrink-0 min-h-[44px] px-4 py-1 rounded-lg bg-[#EEF2F6] text-[#1D6FB8] font-bold cursor-pointer"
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
                      <span>View Mock Tests</span>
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
      ) : activeMode === 'cbat' ? (
        /* CBAT PSYCHOMETRIC SIMULATOR */
        <div className="space-y-4">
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
              className="min-h-[48px] px-5 rounded-md bg-[#F06414] hover:bg-[#D9570F] text-white font-semibold text-[13px] inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Launch CBAT Batteries →</span>
            </button>
          </div>
        </div>
      ) : activeMode === 'subject' ? (
        /* SUBJECT -> CHAPTER -> TOPIC VERTICAL DRILL */
        <div className="space-y-4">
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
        /* STUDY NOTES */
        <div className="space-y-4">
          <div className="rounded-lg bg-white border border-[#DFE3E8] divide-y divide-[#DFE3E8] overflow-hidden shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <button
              type="button"
              onClick={() => onOpenNcertNotes('maths')}
              className="w-full p-4 sm:p-5 hover:bg-[#F7F9FB] min-w-0 flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <div>
                <div className="text-xs font-bold uppercase text-[#B34A08]">Maths Notes</div>
                <div className="text-sm font-semibold text-[#1C2733] mt-0.5 group-hover:text-[#B34A08]">
                  Chapter-wise Maths notes with solved previous-year questions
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
                <div className="text-xs font-bold uppercase text-[#1E7A46]">NCERT Science Notes</div>
                <div className="text-sm font-semibold text-[#1C2733] mt-0.5 group-hover:text-[#1E7A46]">
                  Class 9 and 10 Science notes, chapter by chapter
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
                <div className="text-xs font-bold uppercase text-[#B34A08]">Printable PDF Papers</div>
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
      ) : (
        /* LEAF LEVEL: TEST CARDS INSIDE CHOSEN FOLDER */
        <div className="space-y-4">

          {tab === 'mock' && !drilled ? (
            renderCategoryRows()
          ) : (
          <>
          {tab === 'mock' && (
            <button type="button" onClick={() => setDrilled(false)} className="inline-flex items-center gap-1 min-h-[44px] text-sm font-semibold text-[#1D6FB8] cursor-pointer">
              <ArrowLeft className="w-4 h-4" /> All Categories
            </button>
          )}
          {tab === 'pyp' && sortedDisplayedTests.some((t) => attemptSummaries[t.id]) && (
            <div>
              <h2 className="text-[15px] font-bold text-[#102A43] mb-2.5">Previously Attempted</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedDisplayedTests.filter((t) => attemptSummaries[t.id]).slice(0, 2).map((test) => (
                  <TestCard
                    key={`attempted-${test.id}`}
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
          <p className="text-xs text-[#5B6570] font-semibold tabular-nums">
            Showing {Math.min(visibleCount, sortedDisplayedTests.length)} of {sortedDisplayedTests.length} Tests
          </p>

          {sortedDisplayedTests.length === 0 ? (
            <div className="py-12 text-center rounded-lg bg-white border border-[#DFE3E8] space-y-3">
              <CheckCircle2 className="w-7 h-7 text-[#5B6570] mx-auto" />
              <div className="text-sm font-bold text-[#1C2733]">No tests match this filter yet.</div>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="min-h-[44px] px-4 py-2 rounded-md bg-[#102A43] text-white font-bold text-xs cursor-pointer"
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
                    className="min-h-[48px] px-5 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#1D6FB8] font-semibold text-[13px] cursor-pointer transition-colors"
                  >
                    Show More Tests ({sortedDisplayedTests.length - visibleCount} Remaining)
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
    </div>
  );
}
