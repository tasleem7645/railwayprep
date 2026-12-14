import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Zap, BookOpen, Lock, Check, X,
  ChevronLeft, ChevronRight, Layers, Eye, EyeOff, RotateCcw,
  Star, Flag, CheckCircle2, Printer, TrainFront, GraduationCap, HardHat,
  Wrench, Calculator, Brain, FlaskConical, Globe, Flame, Crown,
  ClipboardList, Target
} from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { CascadeSelector, StepPathBar } from './navigation/CascadeSelector';
import QuestionContentRenderer, { OptionContentRenderer } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import ReportQuestionModal from './ReportQuestionModal';
import ContinueTestsSection from './ContinueTestsSection';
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

// Hub tile presentation per exam / subject (exams and papers come from
// EXAM_HIERARCHY, so tiles always match the PYQ data actually available).
const EXAM_TILE_META = {
  'ntpc-grad': { title: 'RRB NTPC Graduate', icon: GraduationCap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  'ntpc-ug': { title: 'RRB NTPC Undergraduate', icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' },
  alp: { title: 'RRB ALP', icon: TrainFront, tint: 'bg-[#FFF3EC] text-[#C24E0A]' },
  groupd: { title: 'RRB Group D', icon: HardHat, tint: 'bg-[#ECFDF5] text-[#1E7A46]' },
  tech3: { title: 'RRB Technician', icon: Wrench, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' },
};
const EXAM_TILE_ORDER = ['ntpc-grad', 'ntpc-ug', 'alp', 'groupd', 'tech3'];
const SUBJECT_TILES = [
  { subject: 'Mathematics', title: 'Mathematics', icon: Calculator, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', desc: 'Arithmetic, algebra, geometry & more • Chapter-wise PYQs' },
  { subject: 'Reasoning & Intelligence', title: 'Reasoning', icon: Brain, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', desc: 'Coding, series, blood relations & more • Chapter-wise PYQs' },
  { subject: 'General Science', title: 'General Science', icon: FlaskConical, tint: 'bg-[#ECFDF5] text-[#1E7A46]', desc: 'Physics, Chemistry & Biology • Chapter-wise PYQs' },
  { subject: 'General Awareness & GK', title: 'General Awareness & GK', icon: Globe, tint: 'bg-[#FFF3EC] text-[#C24E0A]', desc: 'Current affairs, polity, history & more • Chapter-wise PYQs' },
];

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
  loadingTestId,
  onNavigateTab = null,
}) {
  // Level 1: Exam (a hierarchy key, or 'all' for All Exams) &
  // Level 2: Year / Stage (a year key, or 'all' for All Years / Stages).
  // Trade is likewise a trade key or 'all' for All Trades.
  const [selectedExamKey, setSelectedExamKey] = useState('alp');
  const [selectedYearKey, setSelectedYearKey] = useState('alp-2026');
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
  // Step-by-step selector flow: one step's options visible at a time
  // (Exam -> Year / Stage -> Trade -> Subject -> Chapter -> Specific
  // Topic -> questions). Deep links land on the content step.
  const [step, setStep] = useState(deepLink ? 'content' : 'exam');
  const userRestartedRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState(null); // which cascade selector is open
  const [lang, setLang] = useState('hi');
  const [page, setPage] = useState(1);

  // Persistent Mastery & Bookmarks + Solution Toggle + Report Modal
  const [progress, setProgress] = useState(() => loadPyqProgress());
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [quizSize, setQuizSize] = useState(10);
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
  }, [selectedExamKey, selectedYearKey, selectedTradeKey, loadAllShifts, unlockedTests.length]);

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
  };

  const handleSelectYear = (yearKey) => {
    setSelectedYearKey(yearKey);
    // All Years / Stages means every trade too, until narrowed explicitly.
    if (yearKey === 'all') setSelectedTradeKey('all');
    setLoadAllShifts(false);
    setSearchQuery('');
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
  useEffect(() => {
    const onPop = () => {
      const dl = readDeepLinkFilter();
      if (dl) {
        setSelectedSubject(dl.subject);
        setSelectedChapter(dl.chapter);
        setSelectedTopic('All');
        setStep('content');
      }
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
      window.history.replaceState({ tab: 'pyq-explorer' }, '', next);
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

  // --- Cascade selection handlers: each choice loads the next step's options
  // and opens it, so the student only ever sees the next decision. ---
  const topicsForChapter = (chapterName) => {
    const names = new Set();
    loadedQuestions.forEach((q) => {
      if (selectedSubject !== 'All' && q._subject !== selectedSubject) return;
      if (chapterName !== 'All' && q._chapter !== chapterName) return;
      names.add(q._topic);
    });
    return names.size;
  };
  const handleSelectSubject = (name) => {
    setSelectedSubject(name);
    setSelectedChapter('All');
    setSelectedTopic('All');
    // Chapters are selectable under All Subjects too, labelled by subject.
    setStep('chapter');
  };
  const handleSelectChapter = (name) => {
    setSelectedChapter(name);
    setSelectedTopic('All');
    // Specific topics are selectable under All Chapters too; a chapter
    // with a single topic goes straight to its questions.
    setStep(topicsForChapter(name) > 1 ? 'topic' : 'content');
  };
  const resetSelection = () => {
    setSelectedSubject('All');
    setSelectedChapter('All');
    setSelectedTopic('All');
    setSearchQuery('');
    setStatusFilter('all');
    userRestartedRef.current = true;
    setStep('exam');
  };
  const chapterTotal = chaptersList.reduce((acc, ch) => acc + ch.total, 0);

  // ---- Step-by-step flow -------------------------------------------------
  // Canonical order; a step is only "shown" when it offers a real choice
  // (single-option / irrelevant steps are skipped gracefully). The chosen
  // path stays in the StepPathBar; Back returns to the previous shown
  // step, tapping a path item revisits that step, Change restarts.
  const tradeValue =
    selectedTradeKey === 'all'
      ? 'All Trades'
      : tradeOptions.find((tr) => tr.key === selectedTradeKey)?.name || 'Select Trade';
  const stepDefs = [
    { key: 'exam', label: 'Select Exam', shown: true, value: activeExam.shortLabel },
    { key: 'year', label: 'Select Year / Stage', shown: yearOptions.length > 1, value: yearDisplayLabel },
    { key: 'trade', label: 'Select Trade', shown: includesTradeStage, value: includesTradeStage ? tradeValue : null },
    { key: 'subject', label: 'Select Subject', shown: loadingPack || loadedQuestions.length === 0 || subjectsList.length > 2, value: selectedSubject === 'All' ? 'All Subjects' : selectedSubject },
    { key: 'chapter', label: 'Select Chapter / Topic', shown: chaptersList.length > 1, value: selectedChapter === 'All' ? 'All Chapters' : selectedChapter },
    { key: 'topic', label: 'Select Specific Topic', shown: topicsList.length > 2, value: selectedTopic === 'All' ? 'All Topics' : selectedTopic },
    { key: 'content', label: 'Questions', shown: true, value: null },
  ];
  const shownSteps = stepDefs.filter((d) => d.shown);
  const stepIndex = stepDefs.findIndex((d) => d.key === step);

  // Auto-skip a step that stopped offering a real choice after the
  // previous selection (e.g. one subject, or no loaded questions at all,
  // which lands on the content step with its load/unlock status).
  useEffect(() => {
    if (step === 'exam' || step === 'content' || loadingPack) return;
    if (step === 'subject' && loadedQuestions.length === 0) { setStep('content'); return; }
    const def = stepDefs.find((d) => d.key === step);
    if (def && !def.shown) {
      const next = shownSteps.find((d) => stepDefs.findIndex((x) => x.key === d.key) > stepIndex);
      setStep(next ? next.key : 'content');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, loadingPack, loadedQuestions.length, subjectsList.length, chaptersList.length, topicsList.length, includesTradeStage, yearOptions.length]);

  const goBackStep = () => {
    const prev = [...shownSteps].reverse().find(
      (d) => stepDefs.findIndex((x) => x.key === d.key) < stepIndex
    );
    if (prev) setStep(prev.key);
  };
  const hasPreviousStep = shownSteps.some(
    (d) => stepDefs.findIndex((x) => x.key === d.key) < stepIndex
  );
  // Chosen path for the steps before the current one (all of them on the
  // content step). Shown steps are tappable to revisit; skipped steps
  // display their implicit value without an action.
  const pathSteps = stepDefs
    .slice(0, step === 'content' ? stepDefs.length - 1 : stepIndex)
    .filter((d) => d.value)
    .map((d) => ({
      label: d.label,
      value: d.value,
      onClick: d.shown ? () => setStep(d.key) : undefined,
    }));

  const chooseExamStep = (examKey) => {
    userRestartedRef.current = false;
    handleSelectExam(examKey);
    const years =
      examKey === 'all'
        ? allYearDescriptors.length
        : (EXAM_HIERARCHY.find((e) => e.key === examKey)?.years.length ?? 0);
    // A single-cycle exam has no real Year / Stage choice to make.
    setStep(years > 1 ? 'year' : 'subject');
  };
  const chooseYearStep = (yearKey) => {
    handleSelectYear(yearKey);
    const withTrade =
      yearKey === 'alp-cbt2-b' || yearKey === 'alp-cbt2-b-2024' ||
      (yearKey === 'all' && (isAllExams || selectedExamKey === 'alp'));
    setStep(withTrade ? 'trade' : 'subject');
  };
  const chooseTradeStep = (tradeKey) => {
    setSelectedTradeKey(tradeKey);
    setStep('subject');
  };

  const examStepOptions = [
    {
      key: 'all',
      label: 'All Exams',
      sub: 'Every exam in the PYQ bank · shifts',
      count: shiftCountForScope('all', selectedYearKey),
      selected: isAllExams,
      onSelect: () => chooseExamStep('all'),
    },
    ...EXAM_HIERARCHY.map((ex) => ({
      key: ex.key,
      label: ex.shortLabel,
      sub: `${ex.years.length === 1 ? '1 cycle available' : `${ex.years.length} cycles available`} · shifts`,
      count: shiftCountForScope(
        ex.key,
        isAllYears
          ? 'all'
          : ex.years.some((y) => y.key === selectedYearKey)
            ? selectedYearKey
            : ex.years[0].key
      ),
      selected: selectedExamKey === ex.key,
      onSelect: () => chooseExamStep(ex.key),
    })),
  ];
  const yearStepOptions = [
    {
      key: 'all',
      label: 'All Years / Stages',
      sub: isAllExams
        ? 'Every cycle and stage of every exam · shifts'
        : `Every cycle and stage of ${activeExam.shortLabel} · shifts`,
      count: shiftCountForScope(selectedExamKey, 'all'),
      selected: isAllYears,
      onSelect: () => chooseYearStep('all'),
    },
    ...yearOptions.map((yr) => ({
      key: yr.key,
      label: isAllExams ? `${yr.examShortLabel} · ${yr.shortLabel}` : yr.shortLabel,
      sub: yr.label,
      count: shiftCountForScope(selectedExamKey, yr.key),
      selected: !isAllYears && activeYear.key === yr.key,
      onSelect: () => chooseYearStep(yr.key),
    })),
  ];
  const tradeStepOptions = [
    {
      key: 'all',
      label: 'All Trades',
      sub: 'Every ITI trade (CBT-2 Part B) · shifts',
      count: railwayTests.filter((t) => t.stage === 'CBT-2 Part B').length,
      selected: selectedTradeKey === 'all',
      onSelect: () => chooseTradeStep('all'),
    },
    ...tradeOptions.map((tr) => ({
      key: tr.key,
      label: tr.name,
      count: railwayTests.filter((t) => t.stage === 'CBT-2 Part B' && t.tradeKey === tr.key).length,
      selected: selectedTradeKey === tr.key,
      onSelect: () => chooseTradeStep(tr.key),
    })),
  ];
  const subjectStepOptions = subjectsList.map((sub) => ({
    key: sub.name,
    label: sub.name === 'All' ? 'All Subjects' : sub.name,
    sub: sub.name === 'All' ? 'Every subject in the loaded questions' : 'Questions loaded',
    count: sub.count,
    selected: selectedSubject === sub.name,
    onSelect: () => handleSelectSubject(sub.name),
  }));
  const chapterStepOptions = [
    {
      key: 'All',
      label: 'All Chapters',
      sub:
        selectedSubject === 'All'
          ? 'Every chapter across all subjects'
          : `Every chapter in ${selectedSubject}`,
      count: chapterTotal,
      selected: selectedChapter === 'All',
      onSelect: () => handleSelectChapter('All'),
    },
    ...chaptersList.map((ch) => ({
      key: ch.name,
      label: ch.name,
      sub: [
        selectedSubject === 'All' ? ch.subjects.join(' · ') : null,
        ch.solved > 0
          ? `${ch.solved}/${ch.total} practised · ${Math.round((ch.correct / ch.solved) * 100)}% accuracy`
          : 'Not practised yet',
      ]
        .filter(Boolean)
        .join(' · '),
      count: ch.total,
      selected: selectedChapter === ch.name,
      onSelect: () => handleSelectChapter(ch.name),
    })),
  ];
  const topicStepOptions = topicsList.map((tp) => ({
    key: tp.name,
    label: tp.name === 'All' ? 'All Topics' : tp.name,
    sub:
      tp.name === 'All'
        ? selectedChapter === 'All'
          ? 'Every topic across all chapters'
          : `Every topic in ${selectedChapter}`
        : [
            selectedSubject === 'All' ? tp.subjects.join(' · ') : null,
            selectedChapter === 'All' ? tp.chapters.join(' · ') : null,
            'Questions loaded',
          ]
            .filter(Boolean)
            .join(' · '),
    count: tp.count,
    selected: selectedTopic === tp.name,
    onSelect: () => { setSelectedTopic(tp.name); setStep('content'); },
  }));
  const stepOptionsByKey = {
    exam: examStepOptions,
    year: yearStepOptions,
    trade: tradeStepOptions,
    subject: subjectStepOptions,
    chapter: chapterStepOptions,
    topic: topicStepOptions,
  };

  // ---- Nested checker tiles -------------------------------------------
  // Every nested level (paper -> trade -> subject -> chapter -> topic)
  // is a grouped ServiceHub of tiles: icon, title, one line with the
  // real count, and a badge. Clicking a tile opens exactly that level;
  // the ServiceBackBar above returns to the previous level. The final
  // questions list stays as practice cards (content step).
  const subjectTileMeta = (name) =>
    SUBJECT_TILES.find((t) => t.subject === name) || { icon: BookOpen, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' };
  const optionTile = (opt, { icon, tint, unit, badge }) => ({
    icon,
    tint,
    title: opt.label,
    desc: `${opt.count} ${unit}${opt.sub ? ` \u2022 ${opt.sub.replace(/\s*\u00b7\s*shifts$/, '')}` : ''}`,
    badge: opt.selected ? 'Selected' : badge,
    onClick: () => { opt.onSelect(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  });
  const nestedTileGroups = () => {
    if (step === 'year') {
      const [all, ...papers] = yearStepOptions;
      return [
        { label: 'All Papers', tiles: [optionTile(all, { icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', unit: 'shifts', badge: 'Free' })] },
        { label: `${activeExam.shortLabel} Papers by Cycle / Stage`, tiles: papers.map((o) => optionTile(o, { icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', unit: 'shifts' })) },
      ];
    }
    if (step === 'trade') {
      const [all, ...trades] = tradeStepOptions;
      return [
        { label: 'All Trades', tiles: [optionTile(all, { icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', unit: 'shifts', badge: 'Free' })] },
        { label: 'ITI Trades (CBT-2 Part B)', tiles: trades.map((o) => optionTile(o, { icon: Wrench, tint: 'bg-[#F3EEFC] text-[#5B3FA8]', unit: 'shifts' })) },
      ];
    }
    if (step === 'subject') {
      const [all, ...subjects] = subjectStepOptions;
      return [
        { label: 'All Subjects', tiles: [optionTile(all, { icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', unit: 'questions loaded', badge: 'Free' })] },
        {
          label: 'Subjects',
          tiles: subjects.map((o) => {
            const meta = subjectTileMeta(o.key);
            return optionTile({ ...o, sub: null }, { icon: meta.icon, tint: meta.tint, unit: 'questions loaded' });
          }),
        },
      ];
    }
    if (step === 'chapter') {
      const [all] = chapterStepOptions;
      const chapterTile = (ch) => ({
        icon: BookOpen,
        tint: 'bg-[#FFF3EC] text-[#C24E0A]',
        title: ch.name,
        desc: `${ch.total} questions${ch.solved > 0 ? ` \u2022 ${ch.solved}/${ch.total} practised \u2022 ${Math.round((ch.correct / ch.solved) * 100)}% accuracy` : ' \u2022 Not practised yet'}`,
        badge: selectedChapter === ch.name ? 'Selected' : ch.solved > 0 ? `${ch.solved}/${ch.total}` : undefined,
        onClick: () => { handleSelectChapter(ch.name); window.scrollTo({ top: 0, behavior: 'smooth' }); },
      });
      const groups = [
        { label: 'All Chapters', tiles: [optionTile({ ...all, sub: null }, { icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', unit: 'questions', badge: 'Free' })] },
      ];
      if (selectedSubject === 'All') {
        // Group chapters under their subject so the combined list stays labelled.
        const bySubject = new Map();
        chaptersList.forEach((ch) => {
          const key = ch.subjects[0] || 'Other';
          if (!bySubject.has(key)) bySubject.set(key, []);
          bySubject.get(key).push(ch);
        });
        bySubject.forEach((chs, subject) => groups.push({ label: `${subject} Chapters`, tiles: chs.map(chapterTile) }));
      } else {
        groups.push({ label: `${selectedSubject} Chapters`, tiles: chaptersList.map(chapterTile) });
      }
      return groups;
    }
    if (step === 'topic') {
      const [all, ...topics] = topicStepOptions;
      return [
        { label: 'All Topics', tiles: [optionTile({ ...all, sub: null }, { icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', unit: 'questions', badge: 'Free' })] },
        {
          label: selectedChapter === 'All' ? 'Topics' : `${selectedChapter} Topics`,
          tiles: topics.map((o) => optionTile(
            { ...o, sub: selectedChapter === 'All' ? (o.sub || '').replace(/ \u2022 Questions loaded$/, '') : null },
            { icon: Target, tint: 'bg-[#ECFDF5] text-[#1E7A46]', unit: 'questions' }
          )),
        },
      ];
    }
    return [];
  };
  const nestedStepMeta = {
    year: { title: `Select Paper \u2022 ${activeExam.shortLabel}`, subtitle: 'Choose a cycle or stage to open its subjects.', backLabel: 'All PYQs' },
    trade: { title: 'Select Trade', subtitle: 'Choose your ITI trade to open its subjects.', backLabel: 'Select Paper' },
    subject: { title: `Select Subject \u2022 ${activeExam.shortLabel}`, subtitle: `${yearDisplayLabel} \u2022 Choose a subject to open its chapters.`, backLabel: includesTradeStage ? 'Select Trade' : 'Select Paper' },
    chapter: { title: `Select Chapter \u2022 ${selectedSubject === 'All' ? 'All Subjects' : selectedSubject}`, subtitle: 'Choose a chapter to open its topics and questions.', backLabel: 'Select Subject' },
    topic: { title: `Select Topic \u2022 ${selectedChapter === 'All' ? 'All Chapters' : selectedChapter}`, subtitle: 'Choose a topic to open its questions.', backLabel: 'Select Chapter' },
    content: {
      title: selectedTopic !== 'All' ? selectedTopic : selectedChapter !== 'All' ? selectedChapter : selectedSubject !== 'All' ? selectedSubject : `${activeExam.shortLabel} PYQs`,
      backLabel: topicsList.length > 2 ? 'Select Topic' : chaptersList.length > 1 ? 'Select Chapter' : 'Select Subject',
    },
  };

  // ---- Section hub (landing) -------------------------------------------
  // Grouped Checker-style tiles by exam, subject and paper. Exam/paper
  // tiles open the existing cascading flow for that scope; subject tiles
  // open the explorer across all exams filtered to that subject (the
  // pending-filter ref makes the pack loader keep the filter, exactly
  // like a ?subject= deep link). Deep links still land on content.
  const hubShiftStats = (years) => {
    const seen = new Set();
    let total = 0;
    let free = 0;
    railwayTests.forEach((t) => {
      if (seen.has(t.id) || !years.some((y) => y.filter(t))) return;
      seen.add(t.id);
      total++;
      if (getTestAccess(t) === 'open') free++;
    });
    return { total, free };
  };
  const openSubjectTile = (subject) => {
    const scopeAlreadyAll = isAllExams && isAllYears && selectedTradeKey === 'all' && !loadAllShifts;
    if (!scopeAlreadyAll) pendingDeepLinkRef.current = { subject, chapter: 'All' };
    setSelectedExamKey('all');
    setSelectedYearKey('all');
    setSelectedTradeKey('all');
    setLoadAllShifts(false);
    setSelectedSubject(subject);
    setSelectedChapter('All');
    setSelectedTopic('All');
    setSearchQuery('');
    setStatusFilter('all');
    userRestartedRef.current = false;
    setStep('content');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openPaperTile = (exam, yr) => {
    setSelectedExamKey(exam.key);
    setSelectedYearKey(yr.key);
    if (yr.key === 'alp-cbt2-b' || yr.key === 'alp-cbt2-b-2024') setSelectedTradeKey('all');
    setLoadAllShifts(false);
    setSearchQuery('');
    userRestartedRef.current = false;
    setStep(yr.key === 'alp-cbt2-b' || yr.key === 'alp-cbt2-b-2024' ? 'trade' : 'subject');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goToHub = () => {
    userRestartedRef.current = true;
    setStep('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const orderedExams = [...EXAM_HIERARCHY].sort((a, b) => {
    const ia = EXAM_TILE_ORDER.indexOf(a.key);
    const ib = EXAM_TILE_ORDER.indexOf(b.key);
    return (ia === -1 ? EXAM_TILE_ORDER.length : ia) - (ib === -1 ? EXAM_TILE_ORDER.length : ib);
  });
  const allExamStats = hubShiftStats(allYearDescriptors);
  const hubGroups = [
    {
      label: 'PYQs by Exam',
      tiles: [
        ...orderedExams.map((ex) => {
          const meta = EXAM_TILE_META[ex.key] || {};
          const stats = hubShiftStats(ex.years);
          return {
            icon: meta.icon || Layers,
            tint: meta.tint,
            title: meta.title || ex.shortLabel,
            desc: `${stats.total} previous-year shifts • ${ex.years.length === 1 ? '1 cycle' : `${ex.years.length} cycles`}`,
            badge: stats.free > 0 ? 'FREE' : undefined,
            onClick: () => { chooseExamStep(ex.key); window.scrollTo({ top: 0, behavior: 'smooth' }); },
          };
        }),
        {
          icon: Layers,
          tint: 'bg-[#EEF4FA] text-[#102A43]',
          title: 'All Exams',
          desc: `${allExamStats.total} previous-year shifts • Every exam together`,
          badge: allExamStats.free > 0 ? 'FREE' : undefined,
          onClick: () => { chooseExamStep('all'); window.scrollTo({ top: 0, behavior: 'smooth' }); },
        },
      ],
    },
    {
      label: 'PYQs by Subject',
      desc: 'Questions from every exam, filtered to one subject. Chapter and topic filters stay available inside.',
      tiles: SUBJECT_TILES.map((t) => ({
        icon: t.icon,
        tint: t.tint,
        title: t.title,
        desc: t.desc,
        onClick: () => openSubjectTile(t.subject),
      })),
    },
    {
      label: 'PYQs by Paper',
      tiles: orderedExams.flatMap((ex) =>
        ex.years.map((yr) => {
          const meta = EXAM_TILE_META[ex.key] || {};
          const stats = hubShiftStats([yr]);
          return {
            icon: meta.icon || Layers,
            tint: meta.tint,
            title: `${ex.shortLabel} ${yr.shortLabel}`,
            desc: `${stats.total} shifts • ${yr.label}`,
            badge: stats.free > 0 ? 'FREE' : undefined,
            onClick: () => openPaperTile(ex, yr),
          };
        })
      ),
    },
    {
      label: 'More Practice',
      tiles: [
        onNavigateTab
          ? {
              icon: Flame,
              tint: 'bg-[#FDECEC] text-[#B42318]',
              title: 'Toughest Questions Mock',
              desc: 'Toughest 100/150/200 from every shift • Chapter-wise PDF with answers',
              badge: 'FREE',
              onClick: () => { onNavigateTab('toughest-questions'); window.scrollTo({ top: 0, behavior: 'smooth' }); },
            }
          : {
              icon: Flame,
              tint: 'bg-[#FDECEC] text-[#B42318]',
              title: 'Toughest Questions Mock',
              desc: 'Toughest 100/150/200 from every shift • Chapter-wise PDF with answers',
              badge: 'FREE',
              href: '/toughest-questions',
            },
        {
          icon: Crown,
          tint: 'bg-[#FFF3EC] text-[#C24E0A]',
          title: 'Pass Pro',
          desc: hasPassPro ? 'Your Pass Pro is active • Every shift unlocked' : 'Unlock every locked shift and PYQ • ₹49/year, no auto-debit',
          badge: hasPassPro ? 'ACTIVE' : 'PRO',
          onClick: () => onOpenPassPro?.(),
        },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {(step === 'exam' || step === 'content') && (
        <ContinueTestsSection
          savedSessions={savedSessions}
          railwayTests={railwayTests}
          loadingTestId={loadingTestId}
          onResumeTest={onResumeTest}
          onDiscardSavedSession={onDiscardSavedSession}
          filterKinds={['pyq_topic', 'custom', 'adaptive', 'mistake_retest']}
          heading="Continue your PYQ practice"
        />
      )}
      {/* Header */}
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
              21,483+ BILINGUAL OFFICIAL PYQs
            </span>
            <h1 className="font-display text-[24px] sm:text-[30px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] tracking-tight mt-2.5">
              Topic-Wise Railway PYQ Explorer
            </h1>
            <p className="text-[13.5px] text-[#475569] dark:text-[#94A3B8] mt-1 leading-relaxed">
              Filter exam, year/stage, subject &amp; chapter — bookmark tough questions or launch a timed mini-mock from any topic.
            </p>
          </div>
          {step !== 'exam' && (
            <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-300 tabular-nums bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] rounded-full px-4 py-2" aria-live="polite">
              <b className="text-[#102A43] dark:text-[#F8FAFC]">{filteredQuestions.length}</b>{' '}
              {filteredQuestions.length === 1 ? 'question' : 'questions'} in your selection
            </p>
          )}
        </div>

        {/* Real PYQ Practice Progress Bar */}
        {(() => {
          const attList = Object.values(progress?.attempts || {});
          const solvedCount = attList.length;
          const correctCount = attList.filter((a) => a?.isCorrect).length;
          const accPct = solvedCount ? Math.round((correctCount / solvedCount) * 100) : 0;
          return (
            <div className="pt-3 border-t border-[#ECEFF4] dark:border-[#232938]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold mb-1.5">
                <span className="text-[#102A43] dark:text-slate-200">
                  {solvedCount > 0
                    ? `${solvedCount.toLocaleString('en-IN')} / 21,483 PYQs Practiced · ${accPct}% Accuracy`
                    : 'Track Your PYQ Mastery (Attempt any question below to start)'}
                </span>
                <span className="text-[#16A34A] dark:text-[#22C55E] tabular-nums">
                  {Object.keys(progress?.bookmarks || {}).length} Bookmarked
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#1E2433] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E] transition-all duration-300"
                  style={{ width: `${Math.min(100, solvedCount > 0 ? Math.max(2, accPct) : 0)}%` }}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Landing hub: grouped exam / subject / paper tiles. */}
      {step === 'exam' && (
        <div className="space-y-3">
          {userRestartedRef.current && (
            <button
              type="button"
              onClick={() => setStep('content')}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#C24E0A] hover:text-[#A84308] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Back to your questions
            </button>
          )}
          <ServiceHub
            title="All Services"
            subtitle="Choose an exam, subject or paper to open its previous-year questions."
            ariaLabel="PYQ services"
            groups={hubGroups}
          />
        </div>
      )}

      {/* Step-by-step selectors: Exam -> Year / Stage -> Trade ->
          Subject -> Chapter -> Specific Topic -> questions. Only the
          current step's options show; the chosen path stays on top. */}
      {step !== 'exam' && (
      <>
      {/* Back bar at every nested level: returns to the previous level
          (paper / trade / subject / chapter / topic), or to the hub
          from the first nested level. */}
      <ServiceBackBar
        title={nestedStepMeta[step]?.title}
        backLabel={(() => {
          const prev = [...shownSteps].reverse().find(
            (d) => stepDefs.findIndex((x) => x.key === d.key) < stepIndex
          );
          return { exam: 'All PYQs', year: 'Select Paper', trade: 'Select Trade', subject: 'Select Subject', chapter: 'Select Chapter', topic: 'Select Topic' }[prev?.key] || 'All PYQs';
        })()}
        onBack={hasPreviousStep ? goBackStep : goToHub}
      />
      {step !== 'content' &&
        (loadingPack && ['subject', 'chapter', 'topic'].includes(step) ? (
          <div className="py-10 text-center rounded-2xl bg-white border border-[#E3EAF2] space-y-3" aria-busy="true">
            <div className="w-7 h-7 border-2 border-[#C24E0A] border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="text-xs font-bold text-[var(--rp-text)]">
              Loading {activeExam.shortLabel} ({yearDisplayLabel}) previous-year questions…
            </div>
          </div>
        ) : (
          <ServiceHub
            title={stepDefs[stepIndex]?.label || 'Select'}
            subtitle={nestedStepMeta[step]?.subtitle}
            ariaLabel={stepDefs[stepIndex]?.label || 'Select'}
            groups={nestedTileGroups()}
          />
        ))}
      {step === 'content' && (
      <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-4">
        <StepPathBar
          steps={pathSteps}
          onBack={hasPreviousStep ? goBackStep : null}
          onChange={resetSelection}
        />
        {/* Search, status and language (content step) */}
        {step === 'content' && (
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px_180px] gap-2.5">
          <div className="relative">
            <label htmlFor="pyq-search" className="sr-only">Search questions</label>
            <Search className="w-4 h-4 text-[var(--rp-link)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="pyq-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search within your selection (e.g. Ohm, LCM, Train)…"
              className="w-full min-h-[56px] pl-10 pr-9 py-2.5 rounded-[10px] bg-[#F5F8FC] border border-[#D7E1EC] focus:border-[#C24E0A] focus:bg-white focus:ring-2 focus:ring-[#C24E0A]/20 text-sm text-[#102A43] placeholder:text-[#5B6570] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <CascadeSelector
            id="status"
            label="Show"
            value={{ all: 'All Questions', unattempted: 'Unattempted', wrong: 'Answered Incorrectly', solved: 'Attempted', starred: 'Bookmarked' }[statusFilter]}
            openId={openId}
            setOpenId={setOpenId}
            options={[
              { key: 'all', label: 'All Questions', count: scopeStats.total },
              { key: 'unattempted', label: 'Unattempted', count: scopeStats.unattempted },
              { key: 'wrong', label: 'Answered Incorrectly', count: scopeStats.wrong },
              { key: 'solved', label: 'Attempted', count: scopeStats.solved },
              { key: 'starred', label: 'Bookmarked', count: scopeStats.starred },
            ].map((st) => ({
              ...st,
              selected: statusFilter === st.key,
              onSelect: () => setStatusFilter(st.key),
            }))}
          />
          <CascadeSelector
            id="language"
            label="Question Language"
            value={lang === 'hi' ? 'Hindi' : 'English'}
            openId={openId}
            setOpenId={setOpenId}
            options={[
              { key: 'hi', label: 'Hindi', selected: lang === 'hi', onSelect: () => setLang('hi') },
              { key: 'en', label: 'English', selected: lang === 'en', onSelect: () => setLang('en') },
            ]}
          />
        </div>
        )}

        {/* Pack loading / unlock status */}
        {['subject', 'chapter', 'topic', 'content'].includes(step) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--rp-text)]">
          <div className="flex flex-wrap items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--rp-link)] shrink-0" />
            <span className="tabular-nums">
              Loaded <b>{loadedShiftCount}</b> of {packTests.length} shifts ({loadedQuestions.length} questions)
              {scopeYears.length > 1 && hasMoreUnlockedToLoad
                ? ' · first batch spans your selection'
                : ''}
            </span>
            {hasMoreUnlockedToLoad && (
              <button
                type="button"
                disabled={loadingPack}
                onClick={() => setLoadAllShifts(true)}
                className="min-h-[36px] px-3 rounded-[10px] bg-[#EAF2F8] hover:bg-[#DCEBF6] text-[var(--rp-link)] border border-[#1D6FB8]/40 font-bold cursor-pointer"
              >
                Load all {unlockedTests.length} unlocked shifts
              </button>
            )}
          </div>
          {lockedTests.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-[var(--rp-amber)] flex items-center gap-1 font-semibold">
                <Lock className="w-3.5 h-3.5" />
                {lockedTests.length} more {lockedTests.length === 1 ? 'shift' : 'shifts'} locked
              </span>
              {!session?.user ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth('Log in free to unlock more shifts in this pack.')}
                  className="min-h-[36px] px-3 rounded-[10px] bg-white border border-[#1D6FB8] text-[var(--rp-link)] font-bold cursor-pointer"
                >
                  Log in free
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPassPro}
                  className="min-h-[36px] px-3 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-bold cursor-pointer"
                >
                  Unlock all with Pass Pro
                </button>
              )}
            </div>
          )}
        </div>
        )}
      </div>
      )}
      </>
      )}

      {/* Start a test from the current selection (content step) */}
      {step === 'content' && (
      <div className="p-4 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex flex-col lg:flex-row lg:items-end gap-3">
        <div className="w-full sm:w-52 shrink-0">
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
        </div>
        <button
          type="button"
          disabled={filteredQuestions.length === 0 || loadingPack}
          onClick={() => handleLaunchTopicQuiz()}
          className="min-h-[52px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
        >
          <Zap className="w-4 h-4 fill-white" />
          <span>
            Start {quizSize === 'all' ? Math.min(50, filteredQuestions.length) : Math.min(quizSize, filteredQuestions.length || quizSize)}-question test
          </span>
        </button>
        <button
          type="button"
          disabled={filteredQuestions.length === 0 || loadingPack}
          onClick={handleExportChapterPdf}
          className="min-h-[56px] px-5 rounded-[10px] bg-white hover:bg-[#F5F8FC] text-[var(--rp-link)] border border-[var(--rp-border)] hover:border-[#1D6FB8] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>Export PDF (up to 50 questions)</span>
        </button>
        <div className="flex flex-wrap items-center gap-2 lg:ml-auto text-xs">
          {scopeStats.solved > 0 && (
            <span className="text-[var(--rp-green)] font-bold flex items-center gap-1 tabular-nums">
              <CheckCircle2 className="w-4 h-4" />
              Accuracy {scopeStats.accuracy}% ({scopeStats.correct}/{scopeStats.solved} attempted)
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
              className="min-h-[40px] px-3 rounded-[10px] bg-[#D92D20]/10 hover:bg-[#D92D20]/15 text-[#D92D20] border border-[#D92D20]/40 font-bold cursor-pointer"
            >
              Re-test {scopeStats.wrong} incorrect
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
              className="min-h-[40px] px-3 rounded-[10px] bg-[#FFF3EC] hover:bg-[#C24E0A]/15 text-[var(--rp-amber)] border border-[#C24E0A]/40 font-bold cursor-pointer"
            >
              Test {scopeStats.starred} bookmarked
            </button>
          )}
        </div>
      </div>
      )}

      {/* INLINE QUESTION PRACTICE FEED (content step) */}
      {step === 'content' && (loadingPack ? (
        <div className="py-16 text-center rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-3">
          <div className="w-7 h-7 border-2 border-[#C24E0A] border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-bold text-[var(--rp-text)]">
            Loading {activeExam.shortLabel} ({yearDisplayLabel}) previous-year questions…
          </div>
        </div>
      ) : pagedQuestions.length === 0 ? (
        <div className="py-14 px-4 text-center rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-3">
          <BookOpen className="w-8 h-8 text-[var(--rp-text-muted)] mx-auto" />
          <div className="text-sm font-bold text-[var(--rp-text)]">No questions match your selection</div>
          <p className="text-xs text-[var(--rp-text-muted)]">
            Try a different subject, chapter or topic, or clear your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('All');
              setSelectedChapter('All');
              setSelectedTopic('All');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset selection</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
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
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs space-y-4"
              >
                {/* Header Badges + Bookmark Star + Provenance */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rp-border)]">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#181B22] text-white rp-keep-white font-bold">
                      Q.{qNum}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] border border-[#E3EAF2] text-[var(--rp-text)] font-semibold">
                      {q._subject}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[var(--rp-amber)] font-semibold">
                      {q._chapter}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EAF2F8] text-[var(--rp-link)] font-semibold">
                      {q._topic}
                    </span>
                    {crowdMap[q._uid]?.badgeText && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FBEDEB] border border-[#D92D20]/40 text-[#D92D20] font-bold">
                        {crowdMap[q._uid].badgeText}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--rp-text-muted)] font-medium hidden sm:inline">
                      {q._stageLabel || q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
                    </span>
                    <button
                      type="button"
                      onClick={() => setProgress(togglePyqBookmark(q._uid))}
                      title={isStarred ? 'Remove Bookmark' : 'Star for Revision'}
                      className={`p-1.5 rounded-[8px] border cursor-pointer transition-colors ${
                        isStarred
                          ? 'bg-[#C24E0A]/10 border-[#C24E0A] text-[var(--rp-amber)]'
                          : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text-muted)] hover:text-[var(--rp-amber)]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-[#C24E0A]' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Mobile Shift Source */}
                <div className="text-[10px] text-[var(--rp-text-muted)] sm:hidden">
                  {q._stageLabel || q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
                </div>

                {/* Question Body */}
                <QuestionContentRenderer
                  text={q.question?.[lang] || q.question?.en || q.question?.hi}
                  image={getQuestionImage(q, lang)}
                  className="text-sm sm:text-base font-medium text-[var(--rp-text)] leading-relaxed"
                />

                {/* 4 Clickable Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {opts.map((optText, optIdx) => {
                    const isCorrect = optIdx === correctIdx;
                    const isPicked = optIdx === pickedIdx;
                    const letter = String.fromCharCode(65 + optIdx);

                    let cls =
                      'p-3.5 rounded-[10px] border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-all cursor-pointer ';
                    if (!hasAnswered) {
                      cls +=
                        'bg-white border-[#D7E1EC] hover:border-[#102A43] hover:bg-[#F5F8FC] text-[#1C2733]';
                    } else if (isCorrect) {
                      cls += 'bg-[#1E7A46]/10 border-[#1E7A46] text-[var(--rp-text)] font-semibold';
                    } else if (isPicked) {
                      cls += 'bg-[#D92D20]/10 border-[#D92D20] text-[var(--rp-text)] font-semibold';
                    } else {
                      cls += 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]';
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
                                ? 'bg-[#1E7A46] text-white rp-keep-white'
                                : hasAnswered && isPicked
                                ? 'bg-[#D92D20] text-white rp-keep-white'
                                : 'bg-[#EEF3F9] border border-[#E3EAF2] text-[#5B6570]'
                            }`}
                          >
                            {letter}
                          </span>
                          <OptionContentRenderer value={optText} />
                        </div>
                        {hasAnswered && isCorrect && (
                          <Check className="w-4 h-4 text-[var(--rp-green)] shrink-0" />
                        )}
                        {hasAnswered && isPicked && !isCorrect && (
                          <X className="w-4 h-4 text-[#D92D20] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Action Footer: View Solution / Clear / Report Issue */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSolutions((prev) => ({ ...prev, [q._uid]: !isSolShown }))
                    }
                    className="font-bold text-[var(--rp-link)] hover:text-[var(--rp-link)] flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSolShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isSolShown ? 'Hide Solution' : 'View Official Solution'}</span>
                  </button>

                  <div className="flex items-center gap-3 text-[11px]">
                    {hasAnswered && (
                      <button
                        type="button"
                        onClick={() => setProgress(clearPyqAttempt(q._uid))}
                        className="text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] cursor-pointer"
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
                      className="text-[var(--rp-text-muted)] hover:text-[var(--rp-amber)] flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Flag className="w-3 h-3" />
                      <span>Report Issue</span>
                    </button>
                  </div>
                </div>

                {isSolShown && (
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2] space-y-2">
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
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] text-xs">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-[10px] bg-[#F5F8FC] hover:bg-[#EAF0F7] disabled:opacity-40 text-[var(--rp-text)] font-bold flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="font-bold text-[var(--rp-text)]">
                Page <b className="text-[var(--rp-link)]">{page}</b> of {totalPages} ({filteredQuestions.length} PYQs)
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] disabled:opacity-40 text-white rp-keep-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ))}

      {reportTarget && (
        <ReportQuestionModal
          targetQuestion={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
