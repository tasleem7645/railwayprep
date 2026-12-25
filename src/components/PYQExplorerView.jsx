import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Zap, BookOpen, Lock, Check, X, Share2,
  ChevronLeft, ChevronRight, ChevronDown, Layers, Eye, EyeOff, RotateCcw,
  Star, Flag, CheckCircle2, Printer, Flame, Crown,
  ClipboardList, Target, ArrowRight, Sparkles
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
import { EXAM_HIERARCHY, SSC_EXAM_HIERARCHY, classifyQuestionTaxonomy } from '../utils/pyqTaxonomy';
import { isSscPyqKey, prefIdToBoard, prefIdToPyqExamKey } from '../utils/examPreferences';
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
// (also accepts ?subject=mathematics|reasoning|general-awareness|general-science|english|hindi|computer).
const SUBJECT_PARAM_MAP = {
  mathematics: 'Mathematics',
  maths: 'Mathematics',
  reasoning: 'Reasoning & Intelligence',
  'general-awareness': 'General Awareness & GK',
  'general-science': 'General Science',
  english: 'English Language',
  hindi: 'General Hindi',
  computer: 'Computer Fundamentals',
};
const SUBJECT_TO_PARAM = Object.fromEntries(
  Object.entries(SUBJECT_PARAM_MAP).filter(([k]) => k !== 'maths').map(([k, v]) => [v, k])
);
function hierarchyForBoard(board) {
  return board === 'ssc' ? SSC_EXAM_HIERARCHY : EXAM_HIERARCHY;
}
function readDeepLinkFilter() {
  if (typeof window === 'undefined') return null;
  const sp = new URLSearchParams(window.location.search);
  const examParam = String(sp.get('exam') || '').toLowerCase().trim();
  const yearParam = String(sp.get('year') || '').toLowerCase().trim();
  const boardParam = String(sp.get('board') || '').toLowerCase().trim();
  const isRailExam = EXAM_HIERARCHY.some((e) => e.key === examParam);
  const isSscExam = SSC_EXAM_HIERARCHY.some((e) => e.key === examParam);
  const validBoard = isSscExam || boardParam === 'ssc' ? 'ssc' : isRailExam || boardParam === 'railway' ? 'railway' : null;
  const validExam = isRailExam || isSscExam ? examParam : null;
  const matchedExam = validExam ? hierarchyForBoard(validBoard || 'railway').find((e) => e.key === validExam) : null;
  const validYear = matchedExam && matchedExam.years.some((y) => y.key === yearParam) ? yearParam : null;
  const topic = getPyqTopicBySlug(sp.get('topic') || '');
  if (topic) return { subject: topic.explorerSubject, chapter: topic.explorerChapter, topicSlug: topic.slug, examKey: validExam, yearKey: validYear, board: validBoard };
  const subject = SUBJECT_PARAM_MAP[String(sp.get('subject') || '').toLowerCase()];
  if (subject) return { subject, chapter: 'All', topicSlug: null, examKey: validExam, yearKey: validYear, board: validBoard };
  if (validExam || validBoard) return { subject: 'All', chapter: 'All', topicSlug: null, examKey: validExam, yearKey: validYear, board: validBoard };
  return null;
}

const RAILWAY_EXAM_TILE_ORDER = ['ntpc-grad', 'ntpc-ug', 'alp', 'groupd', 'tech3', 'je', 'rpf'];
const SSC_EXAM_TILE_ORDER = [
  'ssc-cgl',
  'ssc-chsl',
  'ssc-gd',
  'ssc-mts',
  'ssc-dp-constable',
  'ssc-selection-post',
  'ssc-stenographer',
  'ssc-je',
  'ssc-si-dp-capf',
  'ssc-jht',
  'ssc-dp-head-constable',
  'ssc-dp-driver',
];

function defaultYearForExam(examKey, board = 'railway') {
  const list = hierarchyForBoard(board);
  const found = list.find((e) => e.key === examKey) || list[0];
  return found?.years?.[0]?.key || '';
}

export default function PYQExplorerView({
  railwayTests,
  examPreferences = [],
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
  // Resolve initial board & exam from ?exam= query param first, then the student's
  // pinned exam preferences (SSC-only students open the SSC board directly).
  const [deepLink] = useState(readDeepLinkFilter);
  const initialPrefRailwayKey = useMemo(() => {
    for (const pid of Array.isArray(examPreferences) ? examPreferences : []) {
      const k = prefIdToPyqExamKey(pid);
      if (k && !isSscPyqKey(k) && EXAM_HIERARCHY.some((e) => e.key === k)) return k;
    }
    return null;
  }, [examPreferences]);
  const initialPrefSscKey = useMemo(() => {
    for (const pid of Array.isArray(examPreferences) ? examPreferences : []) {
      const k = prefIdToPyqExamKey(pid);
      if (k && isSscPyqKey(k) && SSC_EXAM_HIERARCHY.some((e) => e.key === k)) return k;
    }
    return null;
  }, [examPreferences]);
  const initialBoard = (() => {
    if (deepLink?.board) return deepLink.board;
    if (deepLink?.examKey && isSscPyqKey(deepLink.examKey)) return 'ssc';
    const hasRailway = (Array.isArray(examPreferences) ? examPreferences : []).some((pid) => prefIdToBoard(pid) === 'railway');
    if (!hasRailway && initialPrefSscKey) return 'ssc';
    return 'railway';
  })();
  const initialExamKey = (() => {
    if (deepLink?.examKey) {
      const list = hierarchyForBoard(initialBoard);
      if (list.some((e) => e.key === deepLink.examKey)) return deepLink.examKey;
    }
    return initialBoard === 'ssc' ? initialPrefSscKey || 'ssc-cgl' : initialPrefRailwayKey || 'alp';
  })();

  // Separate board switch ('railway' | 'ssc') keeps Railway and SSC lists strictly separated.
  const [activeBoard, setActiveBoard] = useState(initialBoard);
  const currentHierarchy = useMemo(() => hierarchyForBoard(activeBoard), [activeBoard]);

  // Strictly single Exam + single Stage/Year (never mixes CBT-1, CBT-2, Trades, or Years).
  const [selectedExamKey, setSelectedExamKey] = useState(initialExamKey);
  const [selectedYearKey, setSelectedYearKey] = useState(
    () => deepLink?.yearKey || defaultYearForExam(initialExamKey, initialBoard)
  );
  const [selectedTradeKey, setSelectedTradeKey] = useState('electrician');
  const [loadAllShifts, setLoadAllShifts] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(false);

  const [loadedQuestions, setLoadedQuestions] = useState([]);
  const [loadingPack, setLoadingPack] = useState(false);
  const [loadedShiftCount, setLoadedShiftCount] = useState(0);

  // Level 3: Subject -> Level 4: Chapter -> Level 5: Specific Topic + Status + Search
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

  // Persistent Mastery & Bookmarks + Solution Toggle + Report Modal
  const [progress, setProgress] = useState(() => loadPyqProgress());
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [quizSize, setQuizSize] = useState(15);
  const [reportTarget, setReportTarget] = useState(null);
  const [crowdMap, setCrowdMap] = useState({});

  const isAllExams = false;
  const isAllYears = false;

  const activeExam = useMemo(
    () => currentHierarchy.find((e) => e.key === selectedExamKey) || currentHierarchy[0],
    [currentHierarchy, selectedExamKey]
  );

  const yearOptions = useMemo(
    () =>
      activeExam.years.map((yr) => ({
        ...yr,
        examKey: activeExam.key,
        examShortLabel: activeExam.shortLabel,
      })),
    [activeExam]
  );

  const activeYear = useMemo(
    () => yearOptions.find((y) => y.key === selectedYearKey) || yearOptions[0],
    [yearOptions, selectedYearKey]
  );

  const yearDisplayLabel = activeYear?.shortLabel || '';
  const scopeYears = useMemo(() => (activeYear ? [activeYear] : []), [activeYear]);
  const includesTradeStage = scopeYears.some((y) => y.key === 'alp-cbt2-b' || y.key === 'alp-cbt2-b-2024');

  const tradeOptions = useMemo(() => {
    if (!includesTradeStage || !activeYear) return [];
    const tradeTests = railwayTests.filter((t) => activeYear.filter(t) && t.tradeKey);
    const seen = new Map();
    tradeTests.forEach((t) => {
      if (t.tradeKey && !seen.has(t.tradeKey)) {
        seen.set(t.tradeKey, t.trade || t.tradeKey);
      }
    });
    return Array.from(seen.entries()).map(([key, name]) => ({ key, name }));
  }, [railwayTests, includesTradeStage, activeYear]);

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
    const years = (currentHierarchy.find((e) => e.key === examKey)?.years || []).map((yr) => ({
      ...yr,
      examKey,
    }));
    const scoped = yearKey ? years.filter((y) => y.key === yearKey) : years;
    const seen = new Set();
    let count = 0;
    railwayTests.forEach((t) => {
      if (seen.has(t.id)) return;
      if (!scoped.some((y) => y.filter(t))) return;
      if (
        t.stage === 'CBT-2 Part B' &&
        selectedTradeKey &&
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
      // Browsing questions is public content; attempting needs login.
      if (getTestAccess(t) !== 'pass_pro_required') unlocked.push(t);
      else locked.push(t);
    });
    return { unlockedTests: unlocked, lockedTests: locked };
  }, [packTests, getTestAccess]);

  // Progressive lazy loading of unlocked shift chunks for selected Exam -> Year
  useEffect(() => {
    let cancelled = false;
    const targetTests = loadAllShifts
      ? unlockedTests
      : unlockedTests.slice(0, DEFAULT_BATCH_LIMIT);

    setLoadingPack(true);
    const loadScopeKey = `${selectedExamKey}|${selectedYearKey}|${selectedTradeKey}|${loadAllShifts}`;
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
            _shiftName: test.shiftName || test.badge || test.title,
            _examName: test.exam,
            _stageLabel: yr ? `${yr.examShortLabel} · ${yr.shortLabel}` : test.exam,
            _positiveMarks: Number(test.positiveMarks) || (activeBoard === 'ssc' ? 2 : 1),
            _negativeMarks: Number(test.negativeMarks) >= 0 && test.negativeMarks !== undefined ? Number(test.negativeMarks) : (activeBoard === 'ssc' ? 0.5 : 0.33),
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
  }, [activeBoard, selectedExamKey, selectedYearKey, selectedTradeKey, loadAllShifts, unlockedTests.length]);

  const handleSwitchBoard = (nextBoard) => {
    if (nextBoard === activeBoard) return;
    const nextHierarchy = hierarchyForBoard(nextBoard);
    const preferred = nextBoard === 'ssc' ? initialPrefSscKey : initialPrefRailwayKey;
    const nextExam =
      preferred && nextHierarchy.some((e) => e.key === preferred)
        ? preferred
        : nextBoard === 'ssc'
        ? 'ssc-cgl'
        : 'alp';
    setActiveBoard(nextBoard);
    setSelectedExamKey(nextExam);
    setSelectedYearKey(defaultYearForExam(nextExam, nextBoard));
    setSelectedSubject('All');
    setSelectedChapter('All');
    setSelectedTopic('All');
    setStatusFilter('all');
    setLoadAllShifts(false);
    setSearchQuery('');
  };

  const handleSelectExam = (examKey) => {
    const targetExam = currentHierarchy.find((e) => e.key === examKey) || currentHierarchy[0];
    setSelectedExamKey(targetExam.key);
    setSelectedYearKey(targetExam.years[0].key);
    setLoadAllShifts(false);
    setSearchQuery('');
  };

  const handleSelectYear = (yearKey) => {
    setSelectedYearKey(yearKey);
    setLoadAllShifts(false);
    setSearchQuery('');
  };

  const handleShareFilteredPyqs = async () => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    sp.set('exam', activeExam.key);
    if (activeYear?.key) sp.set('year', activeYear.key);
    if (selectedSubject !== 'All' && SUBJECT_TO_PARAM[selectedSubject]) {
      sp.set('subject', SUBJECT_TO_PARAM[selectedSubject]);
    }
    const shareUrl = `${window.location.origin}/pyq-explorer?${sp.toString()}`;
    const shareTitle = `${activeExam.shortLabel} • ${yearDisplayLabel} PYQs | RailwayPrep`;
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      }
    } catch { /* fallback to clipboard */ }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2000);
    } catch {
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2000);
    }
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
  }, [loadedQuestions, selectedSubject, selectedChapter, selectedTopic, searchQuery]);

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
    setPage(1);
  }, [selectedSubject, selectedChapter, selectedTopic, searchQuery, statusFilter]);

  // Re-apply deep link if navigation happens while already mounted
  // (e.g. site search selecting a topic page CTA).
  const pyqPopRef = useRef(false);
  useEffect(() => {
    const onPop = () => {
      pyqPopRef.current = true;
      const dl = readDeepLinkFilter();
      const nextBoard = dl?.board || (dl?.examKey && isSscPyqKey(dl.examKey) ? 'ssc' : 'railway');
      setActiveBoard(nextBoard);
      if (dl?.examKey) {
        setSelectedExamKey(dl.examKey);
        setSelectedYearKey(dl.yearKey || defaultYearForExam(dl.examKey, nextBoard));
      }
      setSelectedSubject(dl?.subject || 'All');
      setSelectedChapter(dl?.chapter || 'All');
      setSelectedTopic('All');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keep the URL shareable: reflect board/exam/year/subject/chapter selection as
  // ?exam=<key>&year=<key>&topic=<slug> (known topic chapter) or ?subject=<slug>.
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.pathname !== '/pyq-explorer') return;
    const sp = new URLSearchParams(window.location.search);
    sp.delete('topic');
    sp.delete('subject');
    sp.delete('board');
    sp.set('exam', activeExam.key);
    if (activeYear?.key) sp.set('year', activeYear.key);
    else sp.delete('year');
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
  }, [activeBoard, activeExam.key, activeYear?.key, selectedSubject, selectedChapter]);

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
    const sampleQ = pool[0];
    const customQuiz = buildCustomTopicQuiz({
      examLabel: `${activeExam.shortLabel} • ${yearDisplayLabel}`,
      subjectLabel: selectedSubject,
      chapterLabel: selectedChapter,
      topicLabel: selectedTopic !== 'All' ? selectedTopic : searchQuery.trim() || 'All',
      questions: pool,
      maxQuestions: effectiveSize,
      positiveMarks: sampleQ?._positiveMarks || (activeBoard === 'ssc' ? 2 : 1),
      negativeMarks: sampleQ?._negativeMarks ?? (activeBoard === 'ssc' ? 0.5 : 0.33),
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
    const fallbackExam =
      activeBoard === 'ssc' ? initialPrefSscKey || 'ssc-cgl' : initialPrefRailwayKey || 'alp';
    setSelectedExamKey(fallbackExam);
    setSelectedYearKey(defaultYearForExam(fallbackExam, activeBoard));
    setSelectedTradeKey('electrician');
    setSelectedSubject('All');
    setSelectedChapter('All');
    setSelectedTopic('All');
    setSearchQuery('');
    setStatusFilter('all');
    setLoadAllShifts(false);
    setPage(1);
  };

  const activeAnswerKeyRoute =
    activeBoard === 'ssc'
      ? activeExam?.answerKey || 'tools/ssc-gd-answer-key-calculator'
      : 'tools/rrb-answer-key-calculator';

  const goRoute = (route) => {
    if (onNavigateTab) {
      onNavigateTab(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.assign(`/${route}`);
    }
  };

  const tileOrder = activeBoard === 'ssc' ? SSC_EXAM_TILE_ORDER : RAILWAY_EXAM_TILE_ORDER;
  const orderedExams = [...currentHierarchy].sort((a, b) => {
    const ia = tileOrder.indexOf(a.key);
    const ib = tileOrder.indexOf(b.key);
    return (ia === -1 ? tileOrder.length : ia) - (ib === -1 ? tileOrder.length : ib);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-5 min-w-0">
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

      {/* Option 1 + Option 5 Top 60/40 Command Bento Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Flagship Charcoal Hero + Search + Quick Strength Links */}
        <div className="lg:col-span-7 rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white rp-keep-white text-[10px] font-black uppercase tracking-wider">
                {activeBoard === 'ssc' ? 'SSC OFFICIAL SHIFT PYQs · FREE' : '21,483+ BILINGUAL OFFICIAL PYQs'}
              </span>

              <div
                className="inline-flex items-center rounded-xl bg-white/10 border border-white/15 p-0.5 text-[11px] font-bold"
                role="group"
                aria-label="Question language"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                    lang === 'en' ? 'bg-[#EA580C] text-white rp-keep-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                    lang === 'hi' ? 'bg-[#EA580C] text-white rp-keep-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-[30px] font-extrabold text-white tracking-tight leading-tight">
                {activeBoard === 'ssc' ? 'Topic-Wise SSC PYQ Explorer' : 'Topic-Wise Railway PYQ Explorer'}
              </h1>
              <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
                {activeBoard === 'ssc'
                  ? 'CGL, CHSL, GD, MTS, Delhi Police, JE, Steno & JHT ke official shift PYQs topic-wise practice karein — instant timed CBT ya solved PDF export karein.'
                  : 'Exam, year/stage, subject aur chapter ke hisaab se official shift PYQs practice karein — bookmark karein ya instant timed CBT launch karein.'}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="text-white/90">
                  {totalSolvedCount > 0
                    ? `${totalSolvedCount.toLocaleString('en-IN')} / 21,483 PYQs Practiced · ${overallAccPct}% Accuracy`
                    : 'Track Your PYQ Mastery (Attempt any question below to start)'}
                </span>
                <span className="text-[#4ADE80] tabular-nums">{totalBookmarkCount} Bookmarked</span>
              </div>
              <ProgressBar pct={totalSolvedCount > 0 ? Math.max(3, overallAccPct) : 0} tone="green" />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="relative">
              <label htmlFor="pyq-search" className="sr-only">Search PYQs</label>
              <Search className="w-4 h-4 text-white/55 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="pyq-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeBoard === 'ssc' ? 'Search topic, chapter or SSC shift...' : 'Search topic, chapter or shift...'}
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-xl bg-white/10 border border-white/15 focus:border-[#EA580C] focus:bg-[#0B0E14] text-sm text-white placeholder:text-white/55 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-white/55 font-semibold mr-1">Trending:</span>
              {['Percentage', 'Ohm', 'Train', 'Polity', 'Optics'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white/90 font-semibold cursor-pointer transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => goRoute(selectedExamKey && selectedExamKey !== 'all' ? `mock-tests?exam=${selectedExamKey}` : 'mock-tests')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black cursor-pointer transition-colors"
            >
              {activeBoard === 'ssc' ? `${activeExam.shortLabel} CBT Mocks →` : '8,300+ CBT Mocks →'}
            </button>
            <button
              type="button"
              onClick={() => goRoute(activeAnswerKeyRoute)}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {activeBoard === 'ssc' ? 'SSC Answer Key Checker →' : 'Digialm Answer Key Rank →'}
            </button>
            <button
              type="button"
              onClick={() => goRoute('toughest-questions')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Flame className="w-3.5 h-3.5 text-[#FF8A3D]" />
              <span>Toughest PYQs</span>
            </button>
          </div>
        </div>

        {/* Right Timed Mini-CBT & Export Studio Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                Timed Mini-CBT &amp; Export Studio
              </h2>
              <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                Launch a simulated TCS timer mock or export a solved A4 PDF from your current filters.
              </p>
            </div>
            <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] border border-[#16A34A]/25 text-[11px] font-black tabular-nums">
              {filteredQuestions.length} Qs
            </span>
          </div>

          <div className="space-y-2.5">
            <CascadeSelector
              id="quiz-size"
              label="Test Length"
              value={quizSize === 'all' ? 'Up to 50 questions' : `${quizSize} questions`}
              openId={openId}
              setOpenId={setOpenId}
              options={[10, 15, 25, 'all'].map((cnt) => ({
                key: String(cnt),
                label: cnt === 'all' ? 'Up to 50 questions' : `${cnt} questions`,
                selected: quizSize === cnt,
                onSelect: () => setQuizSize(cnt),
              }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={filteredQuestions.length === 0 || loadingPack}
                onClick={() => handleLaunchTopicQuiz()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>
                  Start {quizSize === 'all' ? Math.min(50, filteredQuestions.length) : Math.min(quizSize, filteredQuestions.length || quizSize)}-Q CBT
                </span>
              </button>
              <button
                type="button"
                disabled={filteredQuestions.length === 0 || loadingPack}
                onClick={handleExportChapterPdf}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#252B3B] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Printer className="w-4 h-4 text-[#1D6FB8] dark:text-[#60A5FA]" />
                <span>Export 50-Q PDF</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#DFE3E8] dark:border-[#252B3B] text-[11px]">
            {scopeStats.solved > 0 && (
              <span className="text-[#16A34A] dark:text-[#4ADE80] font-bold flex items-center gap-1 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {scopeStats.accuracy}% Acc ({scopeStats.correct}/{scopeStats.solved})
              </span>
            )}
            {scopeStats.wrong > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleLaunchTopicQuiz(
                    taxonomyAndSearchMatched.filter((q) => progress.attempts[q._uid] && !progress.attempts[q._uid].isCorrect)
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-[#FFF1F2] dark:bg-rose-500/15 hover:bg-[#FFE4E6] text-[#BE123C] dark:text-[#FB7185] border border-rose-500/30 font-bold cursor-pointer"
              >
                Re-test {scopeStats.wrong} Wrong
              </button>
            )}
            {scopeStats.starred > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleLaunchTopicQuiz(
                    taxonomyAndSearchMatched.filter((q) => Boolean(progress.bookmarks[q._uid]))
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] border border-[#EA580C]/30 font-bold cursor-pointer"
              >
                Test {scopeStats.starred} Starred
              </button>
            )}
            {scopeStats.wrong === 0 && scopeStats.starred === 0 && scopeStats.solved === 0 && (
              <span className="text-[#5B6570] dark:text-[#94A3B8]">
                Selected: <b className="text-[#102A43] dark:text-[#F8FAFC]">{activeExam.shortLabel}</b> · {yearDisplayLabel}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Option 1: Board Switch + 4-Row Hierarchy Control Box (strictly separate Exam -> Stage & Year -> Trade -> Subject) */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-3.5 sm:p-5 space-y-3.5">
        {/* Board Switch + Send Link button */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <div className="inline-flex rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F4F7FA] dark:bg-[#0B0E14] p-0.5" role="tablist" aria-label="PYQ Exam Board">
            {[
              ['railway', 'Railway (RRB) · 7'],
              ['ssc', 'SSC · 12'],
            ].map(([board, label]) => (
              <button
                key={board}
                type="button"
                role="tab"
                aria-selected={activeBoard === board}
                onClick={() => handleSwitchBoard(board)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                  activeBoard === board
                    ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white shadow-xs'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#102A43] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
              {activeBoard === 'ssc' ? 'Official SSC Shift Papers (Single Stage)' : 'Official RRB Shift Papers (Single Stage & Year)'}
            </span>
            <button
              type="button"
              onClick={handleShareFilteredPyqs}
              aria-label="Send or share filtered PYQ link"
              className="min-h-[34px] px-3 rounded-lg border border-[#CBD5E1] dark:border-[#2E3648] bg-white dark:bg-[#1C2230] hover:border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {shareFeedback ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Share2 className="w-3.5 h-3.5 text-[#EA580C]" />}
              <span>{shareFeedback ? 'Copied' : 'Send'}</span>
            </button>
          </div>
        </div>

        {/* Mobile <lg: always-visible 2-col interactive selectors (never mixed, zero truncation) */}
        <div className="grid grid-cols-2 gap-2 lg:hidden pb-2 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <label className="block space-y-1 min-w-0">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
              1. Exam
            </span>
            <div className="relative">
              <select
                value={activeExam.key}
                onChange={(e) => handleSelectExam(e.target.value)}
                className="appearance-none w-full min-h-[42px] rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#EA580C] focus:outline-none px-3 pr-8 text-[12.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
              >
                {orderedExams.map((ex) => (
                  <option key={ex.key} value={ex.key}>
                    {ex.shortLabel} ({shiftCountForScope(ex.key, ex.years[0]?.key)})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            </div>
          </label>

          <label className="block space-y-1 min-w-0">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
              2. Stage &amp; Year
            </span>
            <div className="relative">
              <select
                value={activeYear?.key || ''}
                onChange={(e) => handleSelectYear(e.target.value)}
                className="appearance-none w-full min-h-[42px] rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#EA580C] focus:outline-none px-3 pr-8 text-[12.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
              >
                {yearOptions.map((yr) => (
                  <option key={yr.key} value={yr.key}>
                    {yr.shortLabel}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            </div>
          </label>

          {includesTradeStage && tradeOptions.length > 0 && (
            <label className="col-span-2 block space-y-1 min-w-0">
              <span className="block text-[10px] font-black uppercase tracking-wider text-[#1D6FB8] dark:text-[#60A5FA] px-0.5">
                ITI Trade (Separate)
              </span>
              <div className="relative">
                <select
                  value={selectedTradeKey}
                  onChange={(e) => setSelectedTradeKey(e.target.value)}
                  className="appearance-none w-full min-h-[42px] rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#1D6FB8] focus:outline-none px-3 pr-8 text-[12.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
                >
                  {tradeOptions.map((tr) => (
                    <option key={tr.key} value={tr.key}>
                      {tr.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>
          )}

          <label className="col-span-2 block space-y-1 min-w-0">
            <span className="block text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] px-0.5">
              3. Subject
            </span>
            <div className="relative">
              <select
                value={selectedSubject}
                onChange={(e) => handleSelectSubject(e.target.value)}
                className="appearance-none w-full min-h-[42px] rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#EA580C] focus:outline-none px-3 pr-8 text-[12.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
              >
                {subjectsList.map((sub) => (
                  <option key={sub.name} value={sub.name}>
                    {sub.name === 'All' ? 'All Subjects' : sub.name} ({sub.count})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#5B6570] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            </div>
          </label>
        </div>

        {/* Desktop lg+: Row 1 EXAM (single exam only, no mixed All Exams) */}
        <div className="hidden lg:flex sm:items-center gap-4 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] w-28 shrink-0">
            1. EXAM
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {orderedExams.map((ex) => {
              const active = activeExam.key === ex.key;
              const cnt = shiftCountForScope(
                ex.key,
                ex.years.some((y) => y.key === selectedYearKey)
                  ? selectedYearKey
                  : ex.years[0]?.key
              );
              return (
                <button
                  key={ex.key}
                  type="button"
                  onClick={() => handleSelectExam(ex.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-transparent'
                      : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#EA580C]/50'
                  }`}
                >
                  {ex.shortLabel} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop lg+: Row 2 YEAR & STAGE (single stage/year only — never mixes CBT-1/CBT-2/Trades/Years) */}
        <div className="hidden lg:flex sm:items-center gap-4 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] w-28 shrink-0">
            2. YEAR &amp; STAGE
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {yearOptions.map((yr) => {
              const active = activeYear?.key === yr.key;
              return (
                <button
                  key={yr.key}
                  type="button"
                  onClick={() => handleSelectYear(yr.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                      : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] hover:border-[#EA580C]/50'
                  }`}
                >
                  {yr.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop lg+: Dynamic ITI Trade Row (single trade only for ALP CBT-2 Part B) */}
        {includesTradeStage && (
          <div className="hidden lg:flex sm:items-center gap-4 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] w-28 shrink-0">
              ITI TRADE
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {tradeOptions.map((tr) => (
                <button
                  key={tr.key}
                  type="button"
                  onClick={() => setSelectedTradeKey(tr.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    selectedTradeKey === tr.key
                      ? 'bg-[#1D6FB8] text-white rp-keep-white border-transparent'
                      : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                  }`}
                >
                  {tr.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Desktop lg+: Row 3 SUBJECT */}
        <div className="hidden lg:flex sm:items-center gap-4 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] w-28 shrink-0">
            3. SUBJECT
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
              label="4. Chapter"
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
              label="5. Specific Topic"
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
      </div>

      {/* Option 4 Asymmetric Studio Split: 68% Interactive Question Stream + 32% Sticky Navigator Studio */}
      {loadingPack ? (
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
                  onClick={() => goRoute(selectedExamKey && selectedExamKey !== 'all' ? `mock-tests?exam=${selectedExamKey}` : 'mock-tests')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>{activeBoard === 'ssc' ? `${activeExam.shortLabel} CBT Mock Tests` : '8,300+ CBT Mock Tests'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goRoute(activeAnswerKeyRoute)}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>{activeBoard === 'ssc' ? 'SSC Answer Key Checker' : 'Digialm Answer Key Checker'}</span>
                  <Target className="w-4 h-4 text-[#FF8A3D]" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Right-Edge Vertical Pull Handle & Slide-Over Question Navigator Drawer */}
      {pagedQuestions.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open PYQ Question Navigator"
            className="lg:hidden fixed right-0 top-[32%] -translate-y-1/2 z-40 w-10 min-h-[104px] py-3 px-1 rounded-l-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white rp-keep-white border-2 border-r-0 border-[#EA580C]/85 hover:border-[#EA580C] shadow-[-6px_6px_22px_rgba(15,23,42,0.38)] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <ChevronLeft className="w-5 h-5 text-[#FB923C] shrink-0" />
            <span className="text-[11px] font-black tracking-[0.16em] [writing-mode:vertical-rl] rotate-180 text-white rp-keep-white leading-none">
              Q-GRID
            </span>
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
                      goRoute(activeAnswerKeyRoute);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#181B22] text-white rp-keep-white text-xs font-bold cursor-pointer"
                  >
                    {activeBoard === 'ssc' ? 'SSC Answer Key Checker →' : 'Digialm Answer Key Checker →'}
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
