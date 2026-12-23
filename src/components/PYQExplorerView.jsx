import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Zap, BookOpen, Lock, Check, X,
  ChevronLeft, ChevronRight, Layers, Eye, EyeOff, RotateCcw,
  Star, Flag, CheckCircle2, Printer, Flame, Crown,
  ClipboardList, Target, ArrowRight, Sparkles, SlidersHorizontal, FileText, ChevronDown
} from 'lucide-react';
import { CascadeSelector } from './navigation/CascadeSelector';
import QuestionContentRenderer, { OptionContentRenderer } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import ReportQuestionModal from './ReportQuestionModal';
import ContinueTestsSection from './ContinueTestsSection';
import ProgressBar from './ProgressBar';
import { trackEvent } from '../utils/googleServices';
import { getPyqTopicBySlug, getPyqTopicByExplorerChapter } from '../data/pyqTopicsData';
import { loadTestQuestions } from '../data/testQuestionLoader';
import { fetchCrowdTrapMap } from '../utils/questionTelemetry';
import { EXAM_HIERARCHY, classifyQuestionTaxonomy } from '../utils/pyqTaxonomy';
import {
  getPyqOptions,
  getPyqCorrectIndex,
  getQuestionImage,
  buildCustomTopicQuiz,
} from '../utils/pyqHelper';
import { renderPrintableShiftWindow } from '../utils/shiftPdfGenerator';
import {
  loadPyqProgress,
  savePyqAttempt,
  clearPyqAttempt,
  togglePyqBookmark,
} from '../utils/pyqProgress';

const QUESTIONS_PER_PAGE = 15;
const DEFAULT_BATCH_LIMIT = 5;

// Deep links from topic landing pages: /pyq-explorer?topic=<slug>
// (also accepts ?subject=mathematics|reasoning|general-awareness|general-science).
const SUBJECT_PARAM_MAP = {
  mathematics: 'Mathematics',
  maths: 'Mathematics',
  reasoning: 'Reasoning & Intelligence',
  'general-awareness': 'General Awareness & GK',
  'general-science': 'General Science',
};
const SUBJECT_TO_PARAM = Object.fromEntries(
  Object.entries(SUBJECT_PARAM_MAP).filter(([k]) => k !== 'maths').map(([k, v]) => [v, k])
);
function readDeepLinkFilter() {
  if (typeof window === 'undefined') return null;
  const sp = new URLSearchParams(window.location.search);
  const topic = getPyqTopicBySlug(sp.get('topic') || '');
  if (topic) return { subject: topic.explorerSubject, chapter: topic.explorerChapter, topicSlug: topic.slug };
  const subject = SUBJECT_PARAM_MAP[String(sp.get('subject') || '').toLowerCase()];
  if (subject) return { subject, chapter: 'All', topicSlug: null };
  return null;
}

const EXAM_TILE_ORDER = ['ntpc-grad', 'ntpc-ug', 'alp', 'groupd', 'tech3'];

export default function PYQExplorerView({
  railwayTests,
  getTestAccess,
  session,
  hasPassPro = false,
  onOpenAuth,
  onOpenPassPro,
  onStartTopicQuiz,
  savedSessions = [],
  onResumeTest,
  onDiscardSavedSession,
  onDiscardAllSavedSessions,
  loadingTestId,
  onNavigateTab = null,
}) {
  // Level 1: Exam (a hierarchy key, or 'all' for All Exams) &
  // Level 2: Year / Stage (a year key, or 'all' for All Years / Stages).
  // Deep link: /pyq-explorer?exam=<hierarchy key> opens that Railway exam
  // (homepage Exam Home + cockpit PYQ buttons). Unknown/SSC keys fall
  // back to ALP — SSC PYQ papers live in the SSC mock series, not here.
  const [selectedExamKey, setSelectedExamKey] = useState(() => {
    try {
      const ex = new URLSearchParams(window.location.search).get('exam');
      return EXAM_HIERARCHY.some((e) => e.key === ex) ? ex : 'alp';
    } catch {
      return 'alp';
    }
  });
  const [selectedYearKey, setSelectedYearKey] = useState(() => {
    try {
      const ex = new URLSearchParams(window.location.search).get('exam');
      const target = EXAM_HIERARCHY.find((e) => e.key === ex);
      return target ? target.years[0].key : 'alp-2026';
    } catch {
      return 'alp-2026';
    }
  });
  const [selectedTradeKey, setSelectedTradeKey] = useState('electrician');
  const [loadAllShifts, setLoadAllShifts] = useState(false);

  const [loadedQuestions, setLoadedQuestions] = useState([]);
  const [loadingPack, setLoadingPack] = useState(false);
  const [loadedShiftCount, setLoadedShiftCount] = useState(0);

  // Level 3: Subject -> Level 4: Chapter -> Level 5: Specific Topic + Status + Search
  const [deepLink] = useState(readDeepLinkFilter);
  const pendingDeepLinkRef = useRef(deepLink);
  const lastLoadScopeRef = useRef(null);
  const [selectedSubject, setSelectedSubject] = useState(deepLink?.subject || 'All');
  const [selectedChapter, setSelectedChapter] = useState(deepLink?.chapter || 'All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unattempted' | 'wrong' | 'solved' | 'starred'
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState(null); // which cascade selector is open
  const [lang, setLang] = useState('hi');
  const [page, setPage] = useState(1);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [practiceStarted, setPracticeStarted] = useState(Boolean(deepLink));
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedPaperId, setSelectedPaperId] = useState('all');
  const [showAllPapers, setShowAllPapers] = useState(false);

  // Persistent Mastery & Bookmarks + Solution Toggle + Report Modal
  const [progress, setProgress] = useState(() => loadPyqProgress());
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [quizSize, setQuizSize] = useState(15);
  const [reportTarget, setReportTarget] = useState(null);
  const [crowdMap, setCrowdMap] = useState({});

  const isAllExams = selectedExamKey === 'all';
  const isAllYears = selectedYearKey === 'all';

  // Every Year / Stage descriptor across the hierarchy, tagged with its exam
  // so combined (All Exams) options and question rows stay labelled.
  const allYearDescriptors = useMemo(
    () =>
      EXAM_HIERARCHY.flatMap((ex) =>
        ex.years.map((yr) => ({ ...yr, examKey: ex.key, examShortLabel: ex.shortLabel }))
      ),
    []
  );

  const activeExam = useMemo(
    () =>
      isAllExams
        ? { key: 'all', label: 'All Exams', shortLabel: 'All Exams', years: allYearDescriptors }
        : EXAM_HIERARCHY.find((e) => e.key === selectedExamKey) || EXAM_HIERARCHY[0],
    [isAllExams, selectedExamKey, allYearDescriptors]
  );

  const yearOptions = useMemo(
    () =>
      isAllExams
        ? allYearDescriptors
        : activeExam.years.map((yr) => ({
            ...yr,
            examKey: activeExam.key,
            examShortLabel: activeExam.shortLabel,
          })),
    [isAllExams, activeExam, allYearDescriptors]
  );

  const activeYear = useMemo(
    () =>
      isAllYears
        ? {
            key: 'all',
            label: 'All Years / Stages',
            shortLabel: 'All Years / Stages',
            examKey: selectedExamKey,
            examShortLabel: activeExam.shortLabel,
          }
        : yearOptions.find((y) => y.key === selectedYearKey) || yearOptions[0],
    [isAllYears, yearOptions, selectedYearKey, selectedExamKey, activeExam.shortLabel]
  );

  // Display label for the Year / Stage selector; prefixed with the exam when
  // All Exams is selected so a specific stage is never ambiguous.
  const yearDisplayLabel = isAllYears
    ? 'All Years / Stages'
    : isAllExams
      ? `${activeYear.examShortLabel} · ${activeYear.shortLabel}`
      : activeYear.shortLabel;

  // Year / Stage groups actually in scope for the current selection.
  const scopeYears = useMemo(
    () => (isAllYears ? yearOptions : [activeYear]),
    [isAllYears, yearOptions, activeYear]
  );
  const includesTradeStage = scopeYears.some((y) => y.key === 'alp-cbt2-b' || y.key === 'alp-cbt2-b-2024');

  const tradeOptions = useMemo(() => {
    const tradeTests = railwayTests.filter((t) => t.stage === 'CBT-2 Part B');
    const seen = new Map();
    tradeTests.forEach((t) => {
      if (t.tradeKey && !seen.has(t.tradeKey)) {
        seen.set(t.tradeKey, t.trade || t.tradeKey);
      }
    });
    return Array.from(seen.entries()).map(([key, name]) => ({ key, name }));
  }, [railwayTests]);

  // Combined pack for the selection: union of every in-scope Year / Stage,
  // de-duplicated by test id. A specific trade narrows only the CBT-2 Part B
  // shifts in scope; 'all' keeps every trade. When several Year / Stage
  // groups are combined, shifts are interleaved round-robin across groups so
  // the existing first-batch limit still spans the whole selection instead
  // of only its first group.
  const packTests = useMemo(() => {
    const seen = new Set();
    const buckets = new Map(scopeYears.map((y) => [y.key, []]));
    railwayTests.forEach((t) => {
      if (seen.has(t.id)) return;
      const yr = scopeYears.find((y) => y.filter(t));
      if (!yr) return;
      if (
        selectedTradeKey !== 'all' &&
        t.stage === 'CBT-2 Part B' &&
        t.tradeKey !== selectedTradeKey
      ) {
        return;
      }
      seen.add(t.id);
      buckets.get(yr.key).push(t);
    });
    if (scopeYears.length === 1) return buckets.get(scopeYears[0].key);
    const interleaved = [];
    let added = true;
    while (added) {
      added = false;
      scopeYears.forEach((yr) => {
        const bucket = buckets.get(yr.key);
        if (bucket.length > 0) {
          interleaved.push(bucket.shift());
          added = true;
        }
      });
    }
    return interleaved;
  }, [railwayTests, scopeYears, selectedTradeKey]);

  // Real shift count for an Exam + Year / Stage scope (de-duplicated union,
  // current trade filter applied to Part B shifts), used for selector counts.
  const shiftCountForScope = (examKey, yearKey) => {
    const years =
      examKey === 'all'
        ? allYearDescriptors
        : (EXAM_HIERARCHY.find((e) => e.key === examKey)?.years || []).map((yr) => ({
            ...yr,
            examKey,
          }));
    const scoped = yearKey === 'all' ? years : years.filter((y) => y.key === yearKey);
    const seen = new Set();
    let count = 0;
    railwayTests.forEach((t) => {
      if (seen.has(t.id)) return;
      if (!scoped.some((y) => y.filter(t))) return;
      if (
        selectedTradeKey !== 'all' &&
        t.stage === 'CBT-2 Part B' &&
        t.tradeKey !== selectedTradeKey
      ) {
        return;
      }
      seen.add(t.id);
      count++;
    });
    return count;
  };

  const { unlockedTests, lockedTests } = useMemo(() => {
    const unlocked = [];
    const locked = [];
    packTests.forEach((t) => {
      if (getTestAccess(t) === 'open') unlocked.push(t);
      else locked.push(t);
    });
    return { unlockedTests: unlocked, lockedTests: locked };
  }, [packTests, getTestAccess]);

  // Progressive lazy loading of unlocked shift chunks for selected Exam -> Year
  useEffect(() => {
    let cancelled = false;
    const selectedPaper = selectedPaperId !== 'all'
      ? unlockedTests.find((t) => t.id === selectedPaperId)
      : null;
    const targetTests = selectedPaper
      ? [selectedPaper]
      : loadAllShifts
        ? unlockedTests
        : unlockedTests.slice(0, DEFAULT_BATCH_LIMIT);

    setLoadingPack(true);
    const loadScopeKey = `${selectedExamKey}|${selectedYearKey}|${selectedTradeKey}|${loadAllShifts}|${selectedPaperId}`;
    if (pendingDeepLinkRef.current) {
      // First load after a topic deep link (or a hub subject tile): keep
      // the pre-filter instead of resetting it away.
      setSelectedSubject(pendingDeepLinkRef.current.subject);
      setSelectedChapter(pendingDeepLinkRef.current.chapter);
      pendingDeepLinkRef.current = null;
      setSelectedTopic('All');
    } else if (lastLoadScopeRef.current !== loadScopeKey) {
      // Real exam/year/trade scope change resets the taxonomy filter;
      // a same-scope reload (catalogue still loading) preserves it, so
      // deep-link and hub subject selections are never wiped mid-load.
      setSelectedSubject('All');
      setSelectedChapter('All');
      setSelectedTopic('All');
    }
    lastLoadScopeRef.current = loadScopeKey;
    setPage(1);

    Promise.all(
      targetTests.map(async (test) => {
        const qs = await loadTestQuestions(test);
        const yr = scopeYears.find((y) => y.filter(test));
        return qs.map((q, idx) => {
          const tax = classifyQuestionTaxonomy(q);
          return {
            ...q,
            _uid: `${test.id}_${q.id || idx}`,
            _testId: test.id,
            _shiftName: test.shiftName || test.badge || test.title,
            _examName: test.exam,
            _stageLabel: yr ? `${yr.examShortLabel} · ${yr.shortLabel}` : test.exam,
            _subject: tax.subject,
            _chapter: tax.chapter,
            _topic: tax.topic,
          };
        });
      })
    )
      .then((chunks) => {
        if (cancelled) return;
        // De-duplicate the combined pool by question identity (test + id),
        // so overlapping scopes never show the same question twice.
        const seenUids = new Set();
        const deduped = chunks.flat().filter((q) => {
          if (seenUids.has(q._uid)) return false;
          seenUids.add(q._uid);
          return true;
        });
        setLoadedQuestions(deduped);
        setLoadedShiftCount(targetTests.length);
      })
      .catch((err) => {
        console.warn('PYQ pack load warning:', err);
      })
      .finally(() => {
        if (!cancelled) setLoadingPack(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedExamKey, selectedYearKey, selectedTradeKey, loadAllShifts, selectedPaperId, unlockedTests.length]);

  const handleSelectExam = (examKey) => {
    if (examKey === 'all') {
      // All Exams keeps the current Year / Stage choice (specific or All).
      setSelectedExamKey('all');
      if (isAllYears) setSelectedTradeKey('all');
    } else {
      const targetExam = EXAM_HIERARCHY.find((e) => e.key === examKey) || EXAM_HIERARCHY[0];
      setSelectedExamKey(targetExam.key);
      // Keep All Years / Stages if chosen; otherwise start at the exam's
      // first cycle, as before.
      if (!isAllYears) setSelectedYearKey(targetExam.years[0].key);
    }
    setLoadAllShifts(false);
    setSearchQuery('');
    setSelectedPaperId('all');
    setShowAllPapers(false);
    setPracticeStarted(false);
  };

  const handleSelectYear = (yearKey) => {
    setSelectedYearKey(yearKey);
    // All Years / Stages means every trade too, until narrowed explicitly.
    if (yearKey === 'all') setSelectedTradeKey('all');
    setLoadAllShifts(false);
    setSearchQuery('');
    setSelectedPaperId('all');
    setShowAllPapers(false);
    setPracticeStarted(false);
  };

  // Level 3: Subjects inside selected Exam -> Year
  const subjectsList = useMemo(() => {
    const counts = new Map();
    loadedQuestions.forEach((q) => {
      counts.set(q._subject, (counts.get(q._subject) || 0) + 1);
    });
    return [
      { name: 'All', count: loadedQuestions.length },
      ...Array.from(counts.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    ];
  }, [loadedQuestions]);

  // Level 4: Chapters inside selected Subject (+ live mastery progress)
  const chaptersList = useMemo(() => {
    const map = new Map();
    loadedQuestions.forEach((q) => {
      if (selectedSubject !== 'All' && q._subject !== selectedSubject) return;
      if (!map.has(q._chapter)) {
        map.set(q._chapter, { name: q._chapter, total: 0, solved: 0, correct: 0, subjects: new Set() });
      }
      const entry = map.get(q._chapter);
      entry.subjects.add(q._subject);
      entry.total++;
      const att = progress.attempts[q._uid];
      if (att) {
        entry.solved++;
        if (att.isCorrect) entry.correct++;
      }
    });
    return Array.from(map.values())
      .map((ch) => ({ ...ch, subjects: Array.from(ch.subjects) }))
      .sort((a, b) => b.total - a.total);
  }, [loadedQuestions, selectedSubject, progress.attempts]);

  // Level 5: Specific Topics inside selected Chapter
  const topicsList = useMemo(() => {
    const map = new Map();
    loadedQuestions.forEach((q) => {
      if (selectedSubject !== 'All' && q._subject !== selectedSubject) return;
      if (selectedChapter !== 'All' && q._chapter !== selectedChapter) return;
      if (!map.has(q._topic)) {
        map.set(q._topic, { name: q._topic, count: 0, chapters: new Set(), subjects: new Set() });
      }
      const entry = map.get(q._topic);
      entry.count++;
      entry.chapters.add(q._chapter);
      entry.subjects.add(q._subject);
    });
    const sorted = Array.from(map.values())
      .map((tp) => ({
        ...tp,
        chapters: Array.from(tp.chapters),
        subjects: Array.from(tp.subjects),
      }))
      .sort((a, b) => b.count - a.count);
    return [{ name: 'All', count: sorted.reduce((acc, t) => acc + t.count, 0), chapters: [], subjects: [] }, ...sorted];
  }, [loadedQuestions, selectedSubject, selectedChapter]);

  // Filtered Questions before Status Filter (for mastery summary)
  const taxonomyAndSearchMatched = useMemo(() => {
    const qText = searchQuery.trim().toLowerCase();
    return loadedQuestions.filter((q) => {
      if (selectedPaperId !== 'all' && q._testId !== selectedPaperId) return false;
      if (selectedSubject !== 'All' && q._subject !== selectedSubject) return false;
      if (selectedChapter !== 'All' && q._chapter !== selectedChapter) return false;
      if (selectedTopic !== 'All' && q._topic !== selectedTopic) return false;
      if (!qText) return true;

      const enText = String(q.question?.en || '').toLowerCase();
      const hiText = String(q.question?.hi || '').toLowerCase();
      const chapText = q._chapter.toLowerCase();
      const topText = q._topic.toLowerCase();
      const enOpts = getPyqOptions(q, 'en').join(' ').toLowerCase();
      const hiOpts = getPyqOptions(q, 'hi').join(' ').toLowerCase();
      return (
        enText.includes(qText) ||
        hiText.includes(qText) ||
        chapText.includes(qText) ||
        topText.includes(qText) ||
        q._subject.toLowerCase().includes(qText) ||
        String(q._examName || '').toLowerCase().includes(qText) ||
        String(q._stageLabel || '').toLowerCase().includes(qText) ||
        String(q._shiftName || '').toLowerCase().includes(qText) ||
        enOpts.includes(qText) ||
        hiOpts.includes(qText)
      );
    });
  }, [loadedQuestions, selectedPaperId, selectedSubject, selectedChapter, selectedTopic, searchQuery]);

  // Apply Status Filter ('all' | 'unattempted' | 'wrong' | 'solved' | 'starred')
  const { filteredQuestions, scopeStats } = useMemo(() => {
    let solved = 0;
    let correct = 0;
    let wrong = 0;
    let starred = 0;

    const filtered = taxonomyAndSearchMatched.filter((q) => {
      const att = progress.attempts[q._uid];
      const isStar = Boolean(progress.bookmarks[q._uid]);
      if (att) {
        solved++;
        if (att.isCorrect) correct++;
        else wrong++;
      }
      if (isStar) starred++;

      if (statusFilter === 'unattempted') return !att;
      if (statusFilter === 'wrong') return Boolean(att && !att.isCorrect);
      if (statusFilter === 'solved') return Boolean(att);
      if (statusFilter === 'starred') return isStar;
      return true;
    });

    return {
      filteredQuestions: filtered,
      scopeStats: {
        total: taxonomyAndSearchMatched.length,
        solved,
        correct,
        wrong,
        unattempted: Math.max(0, taxonomyAndSearchMatched.length - solved),
        starred,
        accuracy: solved > 0 ? Math.round((correct / solved) * 100) : 0,
      },
    };
  }, [taxonomyAndSearchMatched, progress, statusFilter]);

  useEffect(() => {
    if (!practiceStarted) return undefined;
    const t = setTimeout(() => document.getElementById('pyq-practice')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    return () => clearTimeout(t);
  }, [practiceStarted, selectedPaperId]);

  useEffect(() => {
    setPage(1);
  }, [selectedSubject, selectedChapter, selectedTopic, searchQuery, statusFilter]);

  // Re-apply deep link if navigation happens while already mounted
  // (e.g. site search selecting a topic page CTA).
  const pyqPopRef = useRef(false);
  useEffect(() => {
    const onPop = () => {
      pyqPopRef.current = true;
      const dl = readDeepLinkFilter();
      setSelectedSubject(dl?.subject || 'All');
      setSelectedChapter(dl?.chapter || 'All');
      setSelectedTopic('All');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keep the URL shareable: reflect subject/chapter selection as
  // ?topic=<slug> (known topic chapter) or ?subject=<slug>.
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.pathname !== '/pyq-explorer') return;
    const sp = new URLSearchParams(window.location.search);
    sp.delete('topic');
    sp.delete('subject');
    const topic = selectedChapter !== 'All'
      ? getPyqTopicByExplorerChapter(selectedSubject, selectedChapter)
      : null;
    if (topic) sp.set('topic', topic.slug);
    else if (selectedSubject !== 'All' && SUBJECT_TO_PARAM[selectedSubject]) {
      sp.set('subject', SUBJECT_TO_PARAM[selectedSubject]);
    }
    const qs = sp.toString();
    const next = qs ? `/pyq-explorer?${qs}` : '/pyq-explorer';
    if (`${window.location.pathname}${window.location.search}` !== next) {
      // Push like mock-tests drill-down: back = one step up. A popstate
      // restore must not push again (that would kill forward).
      if (pyqPopRef.current) pyqPopRef.current = false;
      else window.history.pushState({ tab: 'pyq-explorer' }, '', next);
    } else {
      pyqPopRef.current = false;
    }
  }, [selectedSubject, selectedChapter]);

  useEffect(() => {
    const cleanQ = searchQuery.trim();
    if (cleanQ.length < 3 || loadingPack || filteredQuestions.length > 0) return undefined;
    const t = setTimeout(() => {
      trackEvent('pyq_zero_result_search', {
        query: cleanQ.slice(0, 60),
        exam: selectedExamKey,
        subject: selectedSubject,
      });
    }, 750);
    return () => clearTimeout(t);
  }, [searchQuery, filteredQuestions.length, loadingPack, selectedExamKey, selectedSubject]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / QUESTIONS_PER_PAGE));
  const pagedQuestions = useMemo(() => {
    const start = (page - 1) * QUESTIONS_PER_PAGE;
    return filteredQuestions.slice(start, start + QUESTIONS_PER_PAGE);
  }, [filteredQuestions, page]);

  useEffect(() => {
    if (pagedQuestions.length === 0) return undefined;
    let active = true;
    const uids = pagedQuestions.map((q) => q._uid).filter(Boolean);
    fetchCrowdTrapMap(uids).then((m) => {
      if (active && m && Object.keys(m).length > 0) {
        setCrowdMap((prev) => ({ ...prev, ...m }));
      }
    });
    return () => {
      active = false;
    };
  }, [pagedQuestions]);

  const handleLaunchTopicQuiz = (overridePool = null) => {
    const pool = Array.isArray(overridePool) ? overridePool : filteredQuestions;
    if (pool.length === 0 || !onStartTopicQuiz) return;

    const effectiveSize = quizSize === 'all' ? Math.min(50, pool.length) : quizSize;
    const customQuiz = buildCustomTopicQuiz({
      examLabel: `${activeExam.shortLabel} • ${yearDisplayLabel}`,
      subjectLabel: selectedSubject,
      chapterLabel: selectedChapter,
      topicLabel: selectedTopic !== 'All' ? selectedTopic : searchQuery.trim() || 'All',
      questions: pool,
      maxQuestions: effectiveSize,
    });
    onStartTopicQuiz(customQuiz);
  };

  const handleExportChapterPdf = () => {
    if (filteredQuestions.length === 0) return;
    const picked = filteredQuestions.slice(0, 50).map((q, idx) => ({
      ...q,
      id: idx + 1,
      shiftQuestionNo: idx + 1,
    }));
    const chapterHeading =
      selectedTopic !== 'All'
        ? selectedTopic
        : selectedChapter !== 'All'
        ? selectedChapter
        : selectedSubject !== 'All'
        ? selectedSubject
        : `${activeExam.shortLabel} (${yearDisplayLabel})`;
    renderPrintableShiftWindow(
      {
        id: `pyq_${selectedExamKey}_${selectedYearKey}_${selectedTradeKey}_${chapterHeading}`,
        title: `Chapter PYQ Solved PDF: ${chapterHeading} (${picked.length} Qs)`,
        subTitle: `${activeExam.shortLabel} • ${yearDisplayLabel} • Curated Bilingual PYQs`,
        maxMarks: picked.length,
        shiftTime: `${picked.length} Questions`,
        questions: picked,
      },
      { langMode: lang === 'hi' ? 'bilingual' : 'en', layoutMode: 'solved' }
    );
  };

  const handlePickOption = (q, optIdx) => {
    const correctIdx = getPyqCorrectIndex(q, lang);
    const updated = savePyqAttempt(q._uid, optIdx, optIdx === correctIdx, {
      subject: q._subject,
      chapter: q._chapter,
      topic: q._topic,
    });
    setProgress(updated);
  };

  const hasMoreUnlockedToLoad = !loadAllShifts && unlockedTests.length > DEFAULT_BATCH_LIMIT;

  const handleSelectSubject = (name) => {
    setSelectedSubject(name);
    setSelectedChapter('All');
    setSelectedTopic('All');
  };

  const handleSelectChapter = (name) => {
    setSelectedChapter(name);
    setSelectedTopic('All');
  };

  const resetSelection = () => {
    setSelectedExamKey('alp');
    setSelectedYearKey('alp-2026');
    setSelectedTradeKey('electrician');
    setSelectedSubject('All');
    setSelectedChapter('All');
    setSelectedTopic('All');
    setSearchQuery('');
    setStatusFilter('all');
    setLoadAllShifts(false);
    setSelectedPaperId('all');
    setPracticeStarted(false);
    setFiltersOpen(false);
    setPage(1);
  };

  const goRoute = (route) => {
    if (onNavigateTab) {
      onNavigateTab(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.assign(`/${route}`);
    }
  };

  const orderedExams = [...EXAM_HIERARCHY].sort((a, b) => {
    const ia = EXAM_TILE_ORDER.indexOf(a.key);
    const ib = EXAM_TILE_ORDER.indexOf(b.key);
    return (ia === -1 ? EXAM_TILE_ORDER.length : ia) - (ib === -1 ? EXAM_TILE_ORDER.length : ib);
  });

  const attList = Object.values(progress?.attempts || {});
  const totalSolvedCount = attList.length;
  const totalCorrectCount = attList.filter((a) => a?.isCorrect).length;
  const overallAccPct = totalSolvedCount ? Math.round((totalCorrectCount / totalSolvedCount) * 100) : 0;
  const totalBookmarkCount = Object.keys(progress?.bookmarks || {}).length;

  const scrollToQuestion = (qNum) => {
    setMobileNavOpen(false);
    document.getElementById(`pyq-q-${qNum}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };


  const accessLabel = (test) => {
    const access = getTestAccess ? getTestAccess(test) : 'open';
    if (access === 'login_required') return { label: 'Free after login', access };
    if (access === 'pass_pro_required') return { label: 'Pass Pro', access };
    return { label: test.isFreeDemo ? 'Free' : 'Open', access };
  };
  const visiblePapers = showAllPapers ? packTests : packTests.slice(0, 6);
  const selectedPaper = selectedPaperId === 'all' ? null : packTests.find((t) => t.id === selectedPaperId);
  const choosePaper = (test) => {
    if (!test) {
      setSelectedPaperId('all');
      setPracticeStarted(true);
      return;
    }
    const { access } = accessLabel(test);
    setSelectedPaperId(test.id);
    if (access === 'open') {
      setPracticeStarted(true);
    } else {
      setPracticeStarted(false);
      if (access === 'login_required') onOpenAuth?.('Log in free to open this previous-year paper.');
      else onOpenPassPro?.();
    }
  };

  const renderNavigatorGrid = () => (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {pagedQuestions.map((q, idx) => {
          const qNum = (page - 1) * QUESTIONS_PER_PAGE + idx + 1;
          const att = progress.attempts[q._uid];
          const isStar = Boolean(progress.bookmarks[q._uid]);
          let btnCls =
            'bg-[#F4F7FA] dark:bg-[#1B2230] text-[#3D4A57] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]';
          if (att?.isCorrect) {
            btnCls = 'bg-[#16A34A] text-white rp-keep-white border-[#16A34A]';
          } else if (att && !att.isCorrect) {
            btnCls = 'bg-rose-500 text-white rp-keep-white border-rose-500';
          } else if (isStar) {
            btnCls = 'bg-[#EA580C]/15 text-[#EA580C] dark:text-[#FF8A3D] border-[#EA580C]';
          }
          return (
            <button
              key={q._uid}
              type="button"
              onClick={() => scrollToQuestion(qNum)}
              className={`h-9 rounded-lg border text-xs font-extrabold tabular-nums cursor-pointer transition-colors ${btnCls}`}
              title={`Jump to Q.${qNum}`}
            >
              {qNum}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#16A34A] inline-block" /> Correct
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Wrong
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#EA580C]/30 border border-[#EA580C] inline-block" /> Starred
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] inline-block" /> Pending
        </span>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-5 min-w-0">
      <ContinueTestsSection
        savedSessions={savedSessions}
        railwayTests={railwayTests}
        loadingTestId={loadingTestId}
        onResumeTest={onResumeTest}
        onDiscardSavedSession={onDiscardSavedSession}
        onDiscardAllSavedSessions={onDiscardAllSavedSessions}
        filterKinds={['pyq_topic', 'custom', 'adaptive', 'mistake_retest']}
        heading="Continue your PYQ practice"
      />

      {/* Mobile-first PYQ chooser: exam -> stage -> paper, then practice.
          Questions never dump onto the first screen. */}
      <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#EA580C]">Railway Previous Year Papers</p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102A43] dark:text-[#F8FAFC]">Choose your PYQ paper</h1>
            <p className="mt-1 text-sm text-[#5B6570] dark:text-[#94A3B8]">Pick your exam and shift first. Practice questions or start a timed CBT when you are ready.</p>
            <p className="mt-2 text-xs font-bold text-[#475569] dark:text-slate-300">{activeExam.shortLabel} · {yearDisplayLabel} · {packTests.length} papers{totalSolvedCount ? ` · ${totalSolvedCount.toLocaleString('en-IN')} practised · ${overallAccPct}% accuracy` : ''}</p>
          </div>
          <div className="inline-flex rounded-full border border-[#DFE3E8] dark:border-[#252B3B] p-1" role="group" aria-label="Question language">
            <button type="button" onClick={() => setLang('hi')} className={`min-h-[34px] px-3 rounded-full text-xs font-extrabold cursor-pointer ${lang === 'hi' ? 'bg-[#EA580C] text-white' : 'text-[#475569] dark:text-slate-300'}`}>हिन्दी</button>
            <button type="button" onClick={() => setLang('en')} className={`min-h-[34px] px-3 rounded-full text-xs font-extrabold cursor-pointer ${lang === 'en' ? 'bg-[#EA580C] text-white' : 'text-[#475569] dark:text-slate-300'}`}>English</button>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">1. Exam</h2>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {orderedExams.map((ex) => (
              <button key={ex.key} type="button" onClick={() => handleSelectExam(ex.key)} aria-pressed={selectedExamKey === ex.key} className={`min-h-[52px] rounded-xl border px-3 py-2 text-left cursor-pointer ${selectedExamKey === ex.key ? 'border-[#EA580C] bg-[#FFF3EC] dark:bg-[#2A1A10] text-[#C24E0A] dark:text-[#FB923C]' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC]'}`}>
                <span className="block text-[13px] font-extrabold leading-tight">{ex.shortLabel}</span>
                <span className="mt-0.5 block text-[11px] font-semibold opacity-70">{shiftCountForScope(ex.key, 'all')} papers</span>
              </button>
            ))}
            <button type="button" onClick={() => handleSelectExam('all')} aria-pressed={isAllExams} className={`min-h-[52px] rounded-xl border px-3 py-2 text-left cursor-pointer ${isAllExams ? 'border-[#EA580C] bg-[#FFF3EC] dark:bg-[#2A1A10] text-[#C24E0A] dark:text-[#FB923C]' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC]'}`}>
              <span className="block text-[13px] font-extrabold leading-tight">All Railway</span>
              <span className="mt-0.5 block text-[11px] font-semibold opacity-70">Topic practice</span>
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xs font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">2. Year / Stage</h2>
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" onClick={() => handleSelectYear('all')} className={`shrink-0 min-h-[40px] px-3.5 rounded-full border text-xs font-extrabold cursor-pointer ${isAllYears ? 'bg-[#102A43] text-white border-[#102A43]' : 'border-[#DFE3E8] dark:border-[#252B3B] text-[#334155] dark:text-slate-200'}`}>All years</button>
            {yearOptions.map((yr) => (
              <button key={yr.key} type="button" onClick={() => handleSelectYear(yr.key)} className={`shrink-0 min-h-[40px] px-3.5 rounded-full border text-xs font-extrabold cursor-pointer ${!isAllYears && activeYear.key === yr.key ? 'bg-[#EA580C] text-white border-[#EA580C]' : 'border-[#DFE3E8] dark:border-[#252B3B] text-[#334155] dark:text-slate-200'}`}>{isAllExams ? `${yr.examShortLabel} · ${yr.shortLabel}` : yr.shortLabel}</button>
            ))}
          </div>
          {includesTradeStage && (
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="ITI trade">
              <button type="button" onClick={() => { setSelectedTradeKey('all'); setSelectedPaperId('all'); setPracticeStarted(false); }} className={`shrink-0 min-h-[38px] px-3 rounded-full border text-xs font-bold cursor-pointer ${selectedTradeKey === 'all' ? 'bg-[#1D6FB8] text-white border-[#1D6FB8]' : 'border-[#DFE3E8] dark:border-[#252B3B]'}`}>All trades</button>
              {tradeOptions.map((tr) => (
                <button key={tr.key} type="button" onClick={() => { setSelectedTradeKey(tr.key); setSelectedPaperId('all'); setPracticeStarted(false); }} className={`shrink-0 min-h-[38px] px-3 rounded-full border text-xs font-bold cursor-pointer ${selectedTradeKey === tr.key ? 'bg-[#1D6FB8] text-white border-[#1D6FB8]' : 'border-[#DFE3E8] dark:border-[#252B3B]'}`}>{tr.name}</button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">3. Paper / Shift</h2>
            <span className="text-[11px] font-bold text-[#64748B] dark:text-slate-400">{unlockedTests.length} open · {lockedTests.length} locked</span>
          </div>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            <button type="button" onClick={() => choosePaper(null)} aria-pressed={selectedPaperId === 'all'} className={`min-h-[76px] rounded-xl border p-3 text-left cursor-pointer ${selectedPaperId === 'all' ? 'border-[#EA580C] bg-[#FFF3EC] dark:bg-[#2A1A10]' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1B2230]'}`}>
              <span className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]"><Layers className="w-4 h-4 text-[#EA580C]" /> All open papers</span>
              <span className="mt-1 block text-[11px] font-semibold text-[#64748B] dark:text-slate-400">Topic-wise practice across shifts</span>
            </button>
            {visiblePapers.map((test) => {
              const badge = accessLabel(test);
              const active = selectedPaperId === test.id;
              return (
                <button key={test.id} type="button" onClick={() => choosePaper(test)} aria-pressed={active} className={`min-h-[76px] rounded-xl border p-3 text-left cursor-pointer ${active ? 'border-[#EA580C] bg-[#FFF3EC] dark:bg-[#2A1A10]' : 'border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#1B2230]'}`}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">{test.shiftName || test.badge || test.title}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${badge.access === 'open' ? 'bg-emerald-100 text-emerald-700' : badge.access === 'login_required' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>{badge.label}</span>
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold text-[#64748B] dark:text-slate-400">{test.totalQuestions ? `${test.totalQuestions} questions` : 'Full paper'}{test.durationMinutes ? ` · ${test.durationMinutes} min` : ''}{test.stage ? ` · ${test.stage}` : ''}</span>
                </button>
              );
            })}
          </div>
          {packTests.length > 6 && (
            <button type="button" onClick={() => setShowAllPapers((v) => !v)} className="mt-2 min-h-[40px] px-3 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer">
              {showAllPapers ? 'Show fewer papers' : `Show all ${packTests.length} papers`} <ChevronDown className={`w-4 h-4 ${showAllPapers ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button type="button" disabled={loadingPack || filteredQuestions.length === 0} onClick={() => setPracticeStarted(true)} className="min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-50 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"><BookOpen className="w-4 h-4" /> Practice Questions</button>
          <button type="button" disabled={loadingPack || filteredQuestions.length === 0} onClick={() => handleLaunchTopicQuiz()} className="min-h-[48px] rounded-xl bg-[#102A43] hover:bg-[#1B3A5C] disabled:opacity-50 text-white text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer"><Zap className="w-4 h-4" /> Start Timed CBT</button>
          <button type="button" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen} className="min-h-[48px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"><SlidersHorizontal className="w-4 h-4 text-[#EA580C]" /> Topic Filters</button>
        </div>
        <p className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">{selectedPaper ? `Selected: ${selectedPaper.shiftName || selectedPaper.title}` : 'Selected: all open papers'} · {loadingPack ? 'Loading questions…' : `${filteredQuestions.length} questions ready`}</p>
      </section>

      {filtersOpen && (
        <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5 space-y-4" aria-label="Topic filters">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Topic-wise practice</h2>
            <div className="flex gap-2">
              <button type="button" disabled={filteredQuestions.length === 0 || loadingPack} onClick={handleExportChapterPdf} className="min-h-[38px] px-3 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"><Printer className="w-4 h-4" /> Export PDF</button>
              <button type="button" onClick={() => setFiltersOpen(false)} className="min-h-[38px] px-3 rounded-xl bg-[#102A43] text-white text-xs font-extrabold cursor-pointer">Done</button>
            </div>
          </div>
          <div className="relative">
            <label htmlFor="pyq-search" className="sr-only">Search PYQs</label>
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input id="pyq-search" type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPracticeStarted(true); }} placeholder="Search topic, chapter or question" className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#1B2230] text-sm focus:outline-none focus:border-[#EA580C]" />
            {searchQuery && <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"><X className="w-4 h-4" /></button>}
          </div>
        {/* Row 3: SUBJECT */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] sm:w-28 shrink-0">
            Subject
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {subjectsList.map((sub) => {
              const active = selectedSubject === sub.name;
              return (
                <button
                  key={sub.name}
                  type="button"
                  onClick={() => handleSelectSubject(sub.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-transparent'
                      : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#EA580C]/50'
                  }`}
                >
                  {sub.name === 'All' ? 'All Subjects' : sub.name} ({sub.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: CHAPTER, SPECIFIC TOPIC & STATUS */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
            <CascadeSelector
              id="chapter-pick"
              label="Chapter"
              value={selectedChapter === 'All' ? 'All Chapters' : selectedChapter}
              openId={openId}
              setOpenId={setOpenId}
              options={[
                {
                  key: 'All',
                  label: 'All Chapters',
                  count: loadedQuestions.filter((q) => selectedSubject === 'All' || q._subject === selectedSubject).length,
                  selected: selectedChapter === 'All',
                  onSelect: () => handleSelectChapter('All'),
                },
                ...chaptersList.map((ch) => ({
                  key: ch.name,
                  label: ch.name,
                  sub: ch.solved > 0 ? `${ch.solved}/${ch.total} solved` : `${ch.subjects.join(', ')}`,
                  count: ch.total,
                  selected: selectedChapter === ch.name,
                  onSelect: () => handleSelectChapter(ch.name),
                })),
              ]}
            />

            <CascadeSelector
              id="topic-pick"
              label="Specific Topic"
              value={selectedTopic === 'All' ? 'All Topics' : selectedTopic}
              openId={openId}
              setOpenId={setOpenId}
              options={topicsList.map((tp) => ({
                key: tp.name,
                label: tp.name === 'All' ? 'All Topics' : tp.name,
                count: tp.count,
                selected: selectedTopic === tp.name,
                onSelect: () => setSelectedTopic(tp.name),
              }))}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'all', label: 'All', count: scopeStats.total },
              { key: 'unattempted', label: 'Unattempted', count: scopeStats.unattempted },
              { key: 'wrong', label: 'Wrong', count: scopeStats.wrong },
              { key: 'solved', label: 'Solved', count: scopeStats.solved },
              { key: 'starred', label: 'Starred', count: scopeStats.starred },
            ].map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setStatusFilter(st.key)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors ${
                  statusFilter === st.key
                    ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                    : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                }`}
              >
                {st.label} ({st.count})
              </button>
            ))}

            <button
              type="button"
              onClick={resetSelection}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
              title="Reset Filters"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Pack batch loader & Unlock status bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#3D4A57] dark:text-[#CBD5E1]">
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA] shrink-0" />
            <span className="tabular-nums">
              Loaded <b>{loadedShiftCount}</b> of {packTests.length} shifts ({loadedQuestions.length} questions)
            </span>
            {hasMoreUnlockedToLoad && (
              <button
                type="button"
                disabled={loadingPack}
                onClick={() => setLoadAllShifts(true)}
                className="px-3 py-1 rounded-lg bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 hover:bg-[#DCECF9] dark:hover:bg-[#1D6FB8]/30 text-[#1D6FB8] dark:text-[#60A5FA] border border-[#BFD9F2] dark:border-[#1D6FB8]/30 font-bold cursor-pointer"
              >
                Load all {unlockedTests.length} unlocked shifts
              </button>
            )}
          </div>
          {lockedTests.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[#EA580C] dark:text-[#FF8A3D] flex items-center gap-1 font-bold">
                <Lock className="w-3.5 h-3.5" />
                {lockedTests.length} more {lockedTests.length === 1 ? 'shift' : 'shifts'} locked
              </span>
              {!session?.user ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth('Log in free to unlock more shifts in this pack.')}
                  className="px-3 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#1D6FB8] text-[#1D6FB8] dark:text-[#60A5FA] font-bold cursor-pointer"
                >
                  Log in free
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPassPro}
                  className="px-3 py-1 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold cursor-pointer"
                >
                  Unlock all with Pass Pro
                </button>
              )}
            </div>
          )}
        </div>
        </section>
      )}

      {/* Question stream Asymmetric Studio Split: 68% Interactive Question Stream + 32% Sticky Navigator Studio */}
      <div id="pyq-practice" className="scroll-mt-24">
      {!practiceStarted ? (
        <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B0E14] px-4 py-6 text-center">
          <FileText className="w-7 h-7 mx-auto text-[#EA580C]" />
          <p className="mt-2 text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Your questions will open here</p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">Choose a paper above, then tap Practice Questions or Start Timed CBT.</p>
        </div>
      ) : loadingPack ? (
        <div className="py-16 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm space-y-3">
          <div className="w-7 h-7 border-2 border-[#EA580C] border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-bold text-[#102A43] dark:text-[#F8FAFC]">
            Loading {activeExam.shortLabel} ({yearDisplayLabel}) previous-year questions…
          </div>
        </div>
      ) : pagedQuestions.length === 0 ? (
        <div className="py-14 px-4 text-center rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm space-y-3">
          <BookOpen className="w-8 h-8 text-[#5B6570] dark:text-[#94A3B8] mx-auto" />
          <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">No questions match your selection</div>
          <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
            Try a different subject, chapter or topic, or reset filters.
          </p>
          <button
            type="button"
            onClick={resetSelection}
            className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 68% Question Stream */}
          <div className="lg:col-span-8 space-y-4">
            {pagedQuestions.map((q, idx) => {
              const qNum = (page - 1) * QUESTIONS_PER_PAGE + idx + 1;
              const opts = getPyqOptions(q, lang);
              const correctIdx = getPyqCorrectIndex(q, lang);
              const attempt = progress.attempts[q._uid];
              const pickedIdx = attempt?.pickedOpt;
              const hasAnswered = pickedIdx !== undefined;
              const isStarred = Boolean(progress.bookmarks[q._uid]);
              const isSolShown = Boolean(revealedSolutions[q._uid] || hasAnswered);

              return (
                <div
                  key={q._uid}
                  id={`pyq-q-${qNum}`}
                  className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm space-y-4 scroll-mt-24"
                >
                  {/* Header Badges + Telemetry + Bookmark Star */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#181B22] text-white rp-keep-white font-black">
                        Q.{qNum}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-semibold">
                        {q._subject}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] font-bold">
                        {q._chapter}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA] font-semibold">
                        {q._topic}
                      </span>
                      {crowdMap[q._uid]?.badgeText && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF1F2] dark:bg-rose-500/15 border border-rose-500/30 text-[#BE123C] dark:text-[#FB7185] font-bold">
                          {crowdMap[q._uid].badgeText}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] font-medium hidden sm:inline">
                        {q._stageLabel || q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
                      </span>
                      <button
                        type="button"
                        onClick={() => setProgress(togglePyqBookmark(q._uid))}
                        title={isStarred ? 'Remove Bookmark' : 'Star for Revision'}
                        className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                          isStarred
                            ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border-[#EA580C] text-[#EA580C]'
                            : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#EA580C]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-[#EA580C]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="text-[10px] text-[#5B6570] dark:text-[#94A3B8] sm:hidden">
                    {q._stageLabel || q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
                  </div>

                  {/* Question Body */}
                  <QuestionContentRenderer
                    text={q.question?.[lang] || q.question?.en || q.question?.hi}
                    image={getQuestionImage(q, lang)}
                    className="text-sm sm:text-base font-medium text-[#102A43] dark:text-[#F8FAFC] leading-relaxed"
                  />

                  {/* 4 Clickable Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {opts.map((optText, optIdx) => {
                      const isCorrect = optIdx === correctIdx;
                      const isPicked = optIdx === pickedIdx;
                      const letter = String.fromCharCode(65 + optIdx);

                      let cls =
                        'p-3.5 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-all cursor-pointer ';
                      if (!hasAnswered) {
                        cls +=
                          'bg-white dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC]';
                      } else if (isCorrect) {
                        cls += 'bg-[#16A34A]/10 dark:bg-[#16A34A]/20 border-[#16A34A] text-[#102A43] dark:text-[#F8FAFC] font-semibold';
                      } else if (isPicked) {
                        cls += 'bg-rose-500/10 dark:bg-rose-500/20 border-rose-500 text-[#102A43] dark:text-[#F8FAFC] font-semibold';
                      } else {
                        cls += 'bg-[#F4F7FA] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8]';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handlePickOption(q, optIdx)}
                          className={cls}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                hasAnswered && isCorrect
                                  ? 'bg-[#16A34A] text-white rp-keep-white'
                                  : hasAnswered && isPicked
                                  ? 'bg-rose-500 text-white rp-keep-white'
                                  : 'bg-[#EEF5FC] dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8]'
                              }`}
                            >
                              {letter}
                            </span>
                            <OptionContentRenderer value={optText} />
                          </div>
                          {hasAnswered && isCorrect && (
                            <Check className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0" />
                          )}
                          {hasAnswered && isPicked && !isCorrect && (
                            <X className="w-4 h-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Action Footer */}
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSolutions((prev) => ({ ...prev, [q._uid]: !isSolShown }))
                      }
                      className="font-bold text-[#1D6FB8] dark:text-[#60A5FA] hover:underline flex items-center gap-1.5 cursor-pointer"
                    >
                      {isSolShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isSolShown ? 'Hide Solution' : 'View Official Solution & AI Trick'}</span>
                    </button>

                    <div className="flex items-center gap-3 text-[11px]">
                      {hasAnswered && (
                        <button
                          type="button"
                          onClick={() => setProgress(clearPyqAttempt(q._uid))}
                          className="text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white cursor-pointer"
                        >
                          Reset Answer
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            uid: q._uid,
                            testId: q._testId || null,
                            shiftTitle: `${q._examName || ''} - ${q._shiftName || ''}`,
                            questionNo: q.shiftQuestionNo || q.id,
                            previewText:
                              typeof q.question === 'object'
                                ? q.question?.[lang] || q.question?.en || q.question?.hi || ''
                                : String(q.question || ''),
                          })
                        }
                        className="text-[#5B6570] dark:text-[#94A3B8] hover:text-[#EA580C] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report Issue</span>
                      </button>
                    </div>
                  </div>

                  {isSolShown && (
                    <div className="p-4 sm:p-5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5">
                      {q.solution && <MultiMethodSolutionBox solution={q.solution} lang={lang} compact />}
                      <AiTrickTutorBox
                        question={
                          typeof q.question === 'object'
                            ? q.question?.[lang] || q.question?.en || q.question?.hi || ''
                            : String(q.question || '')
                        }
                        options={opts}
                        correctOption={opts[correctIdx] || ''}
                        questionImage={getQuestionImage(q, lang)}
                        questionId={q._uid || q.id}
                        subject={q._subject || 'Railway PYQ'}
                        topic={`${q._subject} • ${q._topic}`}
                        targetExam={selectedExamKey || 'all'}
                        lang={lang}
                        fallbackHint={
                          typeof q.solution === 'object'
                            ? q.solution?.trick?.[lang] || q.solution?.[lang] || q.solution?.en || ''
                            : String(q.solution || '')
                        }
                        user={session?.user || null}
                        hasPassPro={hasPassPro}
                        onOpenAuth={onOpenAuth}
                        onOpenPassPro={onOpenPassPro}
                      />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm text-xs">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] disabled:opacity-40 text-[#102A43] dark:text-[#F8FAFC] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">
                  Page <b className="text-[#EA580C]">{page}</b> of {totalPages} ({filteredQuestions.length} PYQs)
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-40 text-white rp-keep-white font-black flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right 32% Sticky Page Question Navigator & Studio Dock (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  Page Question Navigator
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-[#F4F7FA] dark:bg-[#1B2230] text-[10px] font-extrabold text-[#5B6570] dark:text-[#94A3B8]">
                  {pagedQuestions.length} Qs
                </span>
              </div>

              {renderNavigatorGrid()}

              <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#5B6570] dark:text-[#94A3B8]">Selection Accuracy</span>
                  <span className="text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{scopeStats.accuracy}%</span>
                </div>
                <ProgressBar pct={scopeStats.accuracy} tone="green" />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleLaunchTopicQuiz()}
                  className="py-2 px-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black cursor-pointer transition-colors"
                >
                  Start Timed CBT
                </button>
                <button
                  type="button"
                  onClick={handleExportChapterPdf}
                  className="py-2 px-3 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] text-xs font-bold cursor-pointer transition-colors"
                >
                  Export PDF
                </button>
              </div>
            </div>

            <div className="rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-5 text-white space-y-3">
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EA580C] text-white rp-keep-white text-[10px] font-black uppercase">
                EXAM DAY SIMULATOR
              </span>
              <h3 className="text-base font-extrabold text-white leading-snug">
                Full Test Series &amp; Digialm Rank Predictor
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                Practice full 75/100-Q bilingual TCS mocks or check normalized score from your official response URL.
              </p>
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => goRoute('mock-tests')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>8,300+ CBT Mock Tests</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goRoute('tools/rrb-answer-key-calculator')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Digialm Answer Key Checker</span>
                  <Target className="w-4 h-4 text-[#FF8A3D]" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      </div>

      {/* Mobile question navigator & Slide-Over Question Navigator Drawer */}
      {practiceStarted && pagedQuestions.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open PYQ Question Navigator"
            className="lg:hidden fixed right-3 bottom-24 z-40 min-h-[44px] px-3.5 rounded-full bg-[#0F172A] text-white rp-keep-white border border-[#EA580C]/70 shadow-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#FB923C] shrink-0" />
<span className="text-[11px] font-black text-white rp-keep-white leading-none">Questions</span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#EA580C] text-white rp-keep-white text-[10px] font-black tabular-nums leading-none">
              {pagedQuestions.length}
            </span>
          </button>

          {mobileNavOpen && (
            <div className="lg:hidden fixed inset-0 z-[75] bg-[#0B0E14]/70 backdrop-blur-xs flex justify-end">
              <div className="w-[82%] max-w-xs h-full bg-white dark:bg-[#141822] border-l border-[#DFE3E8] dark:border-[#252B3B] p-4 flex flex-col justify-between gap-4 overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                    <span className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      Question Navigator
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileNavOpen(false)}
                      aria-label="Close navigator"
                      className="p-1.5 rounded-lg bg-[#F4F7FA] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  {renderNavigatorGrid()}
                </div>

                <div className="space-y-2 pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      handleLaunchTopicQuiz();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#EA580C] text-white rp-keep-white text-xs font-black cursor-pointer"
                  >
                    Start Timed CBT →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      goRoute('tools/rrb-answer-key-calculator');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#181B22] text-white rp-keep-white text-xs font-bold cursor-pointer"
                  >
                    Digialm Answer Key Checker →
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {reportTarget && (
        <ReportQuestionModal
          targetQuestion={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
