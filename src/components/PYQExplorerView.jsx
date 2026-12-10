import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Zap, Filter, Globe, BookOpen, Lock, Check, X,
  ChevronLeft, ChevronRight, Sparkles, Layers, Eye, EyeOff, RotateCcw,
  Star, FolderTree, Flag, CheckCircle2, Printer
} from 'lucide-react';
import QuestionContentRenderer, { OptionContentRenderer, MathText } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import ReportQuestionModal from './ReportQuestionModal';
import ContinueTestsSection from './ContinueTestsSection';
import { trackEvent } from '../utils/googleServices';
import { PYQ_TOPICS, getPyqTopicBySlug, getPyqTopicByExplorerChapter } from '../data/pyqTopicsData';
import { loadTestQuestions } from '../data/testQuestionLoader';
import { fetchCrowdTrapMap } from '../utils/questionTelemetry';
import { EXAM_HIERARCHY, classifyQuestionTaxonomy } from '../utils/pyqTaxonomy';
import {
  HOT_PYQ_KEYWORDS,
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
}) {
  // Level 1: Exam ('alp' | 'groupd') & Level 2: Year / Stage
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
  const [selectedSubject, setSelectedSubject] = useState(deepLink?.subject || 'All');
  const [selectedChapter, setSelectedChapter] = useState(deepLink?.chapter || 'All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unattempted' | 'wrong' | 'solved' | 'starred'
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [lang, setLang] = useState('hi');
  const [page, setPage] = useState(1);

  // Persistent Mastery & Bookmarks + Solution Toggle + Report Modal
  const [progress, setProgress] = useState(() => loadPyqProgress());
  const [revealedSolutions, setRevealedSolutions] = useState({});
  const [quizSize, setQuizSize] = useState(10);
  const [reportTarget, setReportTarget] = useState(null);
  const [crowdMap, setCrowdMap] = useState({});

  const activeExam = useMemo(
    () => EXAM_HIERARCHY.find((e) => e.key === selectedExamKey) || EXAM_HIERARCHY[0],
    [selectedExamKey]
  );

  const activeYear = useMemo(
    () => activeExam.years.find((y) => y.key === selectedYearKey) || activeExam.years[0],
    [activeExam, selectedYearKey]
  );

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

  const packTests = useMemo(() => {
    let list = railwayTests.filter(activeYear.filter);
    if (activeYear.key === 'alp-cbt2-b') {
      list = list.filter((t) => t.tradeKey === selectedTradeKey);
    }
    return list;
  }, [railwayTests, activeYear, selectedTradeKey]);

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
    if (pendingDeepLinkRef.current) {
      // First load after a topic deep link: keep the pre-filter instead of
      // resetting it away; later exam/year changes reset normally.
      setSelectedSubject(pendingDeepLinkRef.current.subject);
      setSelectedChapter(pendingDeepLinkRef.current.chapter);
      pendingDeepLinkRef.current = null;
    } else {
      setSelectedSubject('All');
      setSelectedChapter('All');
    }
    setSelectedTopic('All');
    setPage(1);

    Promise.all(
      targetTests.map(async (test) => {
        const qs = await loadTestQuestions(test);
        return qs.map((q, idx) => {
          const tax = classifyQuestionTaxonomy(q);
          return {
            ...q,
            _uid: `${test.id}_${q.id || idx}`,
            _shiftName: test.shiftName || test.badge || test.title,
            _examName: test.exam,
            _subject: tax.subject,
            _chapter: tax.chapter,
            _topic: tax.topic,
          };
        });
      })
    )
      .then((chunks) => {
        if (cancelled) return;
        setLoadedQuestions(chunks.flat());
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
  }, [activeYear.key, selectedTradeKey, loadAllShifts, unlockedTests.length]);

  const handleSelectExam = (examKey) => {
    const targetExam = EXAM_HIERARCHY.find((e) => e.key === examKey) || EXAM_HIERARCHY[0];
    setSelectedExamKey(targetExam.key);
    setSelectedYearKey(targetExam.years[0].key);
    setLoadAllShifts(false);
    setSearchQuery('');
    setShowAllChapters(false);
  };

  const handleSelectYear = (yearKey) => {
    setSelectedYearKey(yearKey);
    setLoadAllShifts(false);
    setSearchQuery('');
    setShowAllChapters(false);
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
        map.set(q._chapter, { name: q._chapter, total: 0, solved: 0, correct: 0 });
      }
      const entry = map.get(q._chapter);
      entry.total++;
      const att = progress.attempts[q._uid];
      if (att) {
        entry.solved++;
        if (att.isCorrect) entry.correct++;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [loadedQuestions, selectedSubject, progress.attempts]);

  // Level 5: Specific Topics inside selected Chapter
  const topicsList = useMemo(() => {
    const counts = new Map();
    loadedQuestions.forEach((q) => {
      if (selectedSubject !== 'All' && q._subject !== selectedSubject) return;
      if (selectedChapter !== 'All' && q._chapter !== selectedChapter) return;
      counts.set(q._topic, (counts.get(q._topic) || 0) + 1);
    });
    const sorted = Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    return [{ name: 'All', count: sorted.reduce((acc, t) => acc + t.count, 0) }, ...sorted];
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
      examLabel: `${activeExam.shortLabel} • ${activeYear.shortLabel}`,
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
        : `${activeExam.shortLabel} (${activeYear.shortLabel})`;
    renderPrintableShiftWindow(
      {
        id: `pyq_${activeYear.key}_${chapterHeading}`,
        title: `Chapter PYQ Solved PDF: ${chapterHeading} (${picked.length} Qs)`,
        subTitle: `${activeExam.label} • ${activeYear.label} • Curated Bilingual PYQs`,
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

  const visibleChapters = showAllChapters ? chaptersList : chaptersList.slice(0, 12);
  const hasMoreUnlockedToLoad = !loadAllShifts && unlockedTests.length > DEFAULT_BATCH_LIMIT;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <ContinueTestsSection
        savedSessions={savedSessions}
        railwayTests={railwayTests}
        loadingTestId={loadingTestId}
        onResumeTest={onResumeTest}
        onDiscardSavedSession={onDiscardSavedSession}
        filterKinds={['pyq_topic', 'custom', 'adaptive', 'mistake_retest']}
        heading="Continue your PYQ practice"
      />
      {/* Topic-wise PYQ landing pages (real chapter weightage) */}
      <nav aria-label="Topic-wise PYQ pages" className="flex flex-wrap items-center gap-2 text-[13px]">
        <span className="font-bold text-[var(--rp-text)]">Topic PYQs:</span>
        {PYQ_TOPICS.map((t) => (
          <a key={t.slug} href={t.path} className="px-2.5 py-1 rounded-md border border-[var(--rp-border)] bg-white text-[var(--rp-link)] font-semibold hover:border-[#F06414]">
            {t.name} ({t.count.toLocaleString('en-IN')})
          </a>
        ))}
      </nav>
      {/* Top Hero & Instant Quiz Box */}
      <div className="rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] p-5 sm:p-7 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1D6FB8]/10 text-[var(--rp-link)] border border-[#1D6FB8]/40 text-xs font-bold uppercase mb-3">
              <FolderTree className="w-3.5 h-3.5" />
              <span>5-Level Smart PYQ Drill: Exam → Year → Subject → Chapter → Topic</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--rp-text)] tracking-tight">
              Topic-Wise Railway PYQ Explorer &amp; Quiz Engine
            </h1>
            <p className="text-xs sm:text-sm text-[var(--rp-text)] mt-2 leading-relaxed">
              Apne target <b>Exam</b> aur <b>Year</b> ke andar kisi bhi <b>Subject → Chapter → Specific Topic</b> par click karke practice karein, chapter mastery track karein, bookmark karein aur instant CBT Mock test lagayein.
            </p>
          </div>

          {/* Dynamic Instant Quiz Launch Card */}
          <div className="p-4 sm:p-5 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] shrink-0 space-y-3 min-w-[270px] lg:max-w-[320px]">
            <div className="rp-keep-dark relative rounded-lg overflow-hidden aspect-[16/6] border border-[var(--rp-border)]">
              <img
                src="/images/track-pyq.webp"
                alt="PYQ Explorer Vault"
                width="640"
                height="358"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-white rp-keep-white font-semibold">Selected Pool Ready:</span>
                <span className="font-bold text-white rp-keep-white">{filteredQuestions.length} PYQs</span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[10, 15, 25, 'all'].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuizSize(cnt)}
                  className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-all tabular-nums ${
                    quizSize === cnt
                      ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                      : 'bg-[var(--rp-surface-elevated)] text-[var(--rp-text)] border-[var(--rp-border)] hover:border-[#1D6FB8]'
                  }`}
                >
                  {cnt === 'all' ? 'Max 50' : `${cnt} Qs`}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={filteredQuestions.length === 0 || loadingPack}
              onClick={() => handleLaunchTopicQuiz()}
              className="w-full py-3 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>
                Start {quizSize === 'all' ? Math.min(50, filteredQuestions.length) : Math.min(quizSize, filteredQuestions.length || quizSize)}-Q Topic CBT Quiz
              </span>
            </button>
            <button
              type="button"
              disabled={filteredQuestions.length === 0 || loadingPack}
              onClick={handleExportChapterPdf}
              className="w-full py-2.5 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] text-[var(--rp-link)] border border-[var(--rp-border)] hover:border-[#1D6FB8] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Export Chapter PDF (Up to 50 Qs)</span>
            </button>
          </div>
        </div>
      </div>

      {/* LEVEL 1 & LEVEL 2: EXAM -> YEAR / STAGE NAVIGATOR */}
      <div className="p-4 sm:p-5 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-4">
        {/* Step 1: Exam Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rp-text-muted)] mr-1">
            1. Exam:
          </span>
          {EXAM_HIERARCHY.map((ex) => (
            <button
              key={ex.key}
              type="button"
              onClick={() => handleSelectExam(ex.key)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedExamKey === ex.key
                  ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                  : 'bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-text)] hover:text-[var(--rp-text)]'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Step 2: Year / Cycle Selector inside Selected Exam */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--rp-border)]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rp-text-muted)] mr-1">
            2. Year / Stage:
          </span>
          {activeExam.years.map((yr) => (
            <button
              key={yr.key}
              type="button"
              onClick={() => handleSelectYear(yr.key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                activeYear.key === yr.key
                  ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)] font-bold'
                  : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text)] hover:text-[var(--rp-text)]'
              }`}
            >
              {yr.label}
            </button>
          ))}
        </div>

        {/* Optional Trade Sub-Selector when CBT-2 Part B selected */}
        {activeYear.key === 'alp-cbt2-b' && (
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[var(--rp-border)]">
            <span className="text-[11px] font-bold text-[var(--rp-link)] mr-1">Trade:</span>
            {tradeOptions.map((tr) => (
              <button
                key={tr.key}
                type="button"
                onClick={() => setSelectedTradeKey(tr.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  selectedTradeKey === tr.key
                    ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                    : 'bg-[var(--rp-canvas)] text-[var(--rp-text)] border-[var(--rp-border)] hover:text-[var(--rp-text)]'
                }`}
              >
                {tr.name}
              </button>
            ))}
          </div>
        )}

        {/* Shift Load / Unlock Status Bar */}
        <div className="p-3 rounded-lg bg-[var(--rp-canvas)] border border-[var(--rp-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[var(--rp-text)]">
            <Layers className="w-4 h-4 text-[var(--rp-link)] shrink-0" />
            <span>
              Loaded <b className="text-[var(--rp-text)]">{loadedShiftCount}</b> / {packTests.length} shifts ({loadedQuestions.length} official PYQs)
            </span>
            {hasMoreUnlockedToLoad && (
              <button
                type="button"
                disabled={loadingPack}
                onClick={() => setLoadAllShifts(true)}
                className="px-3 py-1 rounded-lg bg-[#1D6FB8]/10 hover:bg-[#1D6FB8]/15 text-[var(--rp-link)] border border-[#1D6FB8]/40 font-bold cursor-pointer"
              >
                Load All {unlockedTests.length} Unlocked Shifts ({unlockedTests.length * (['groupd', 'ntpc-ug', 'ntpc-grad', 'tech3'].includes(activeExam.key) ? 100 : 75)} Qs)
              </button>
            )}
          </div>

          {lockedTests.length > 0 && (
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-[var(--rp-amber)] flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" />
                <span>{lockedTests.length} more shifts locked</span>
              </span>
              {!session?.user ? (
                <button
                  type="button"
                  onClick={() => onOpenAuth('Login karke Shifts 2–3 ke PYQs free mein unlock karein!')}
                  className="px-2.5 py-1 rounded-lg bg-[var(--rp-surface)] border border-[#1D6FB8] text-[var(--rp-link)] font-bold cursor-pointer"
                >
                  Free Login
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenPassPro}
                  className="px-2.5 py-1 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold cursor-pointer"
                >
                  Unlock All (₹49 / 4 Referrals)
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* LEVEL 3: SUBJECT -> LEVEL 4: CHAPTER GRID -> LEVEL 5: TOPIC DRILLDOWN */}
      <div className="p-4 sm:p-5 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-4">
        {/* Live Breadcrumb Path */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rp-border)] text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-[var(--rp-text)]">
            <span className="font-bold text-[var(--rp-link)]">{activeExam.shortLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 text-[var(--rp-text-muted)]" />
            <span className="font-bold text-[var(--rp-amber)]">{activeYear.shortLabel}</span>
            {selectedSubject !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--rp-text-muted)]" />
                <button
                  type="button"
                  onClick={() => { setSelectedChapter('All'); setSelectedTopic('All'); }}
                  className="font-bold text-[var(--rp-text)] hover:text-[var(--rp-link)] cursor-pointer"
                >
                  {selectedSubject}
                </button>
              </>
            )}
            {selectedChapter !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--rp-text-muted)]" />
                <button
                  type="button"
                  onClick={() => setSelectedTopic('All')}
                  className="font-bold text-[var(--rp-green)] hover:underline cursor-pointer"
                >
                  {selectedChapter}
                </button>
              </>
            )}
            {selectedTopic !== 'All' && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--rp-text-muted)]" />
                <span className="font-bold text-[var(--rp-link)]">{selectedTopic}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
            className="px-3 py-1.5 rounded-lg bg-[var(--rp-canvas)] border border-[#1D6FB8]/40 text-[var(--rp-link)] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[var(--rp-link)]" />
            <span>{lang === 'hi' ? 'हिंदी' : 'English'}</span>
          </button>
        </div>

        {/* Step 3: Subject Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rp-text-muted)] mr-1">
            3. Subject:
          </span>
          {subjectsList.map((sub) => (
            <button
              key={sub.name}
              type="button"
              onClick={() => {
                setSelectedSubject(sub.name);
                setSelectedChapter('All');
                setSelectedTopic('All');
                setShowAllChapters(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                selectedSubject === sub.name
                  ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)] font-bold'
                  : 'bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-text)] hover:text-[var(--rp-text)]'
              }`}
            >
              {sub.name} ({sub.count})
            </button>
          ))}
        </div>

        {/* Step 4: Chapter Cards Grid with Mastery Progress */}
        <div className="space-y-2.5 pt-2 border-t border-[var(--rp-border)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rp-text-muted)]">
              4. Choose Chapter ({chaptersList.length} Chapters):
            </span>
            <div className="flex items-center gap-2">
              {selectedChapter !== 'All' && (
                <button
                  type="button"
                  onClick={() => { setSelectedChapter('All'); setSelectedTopic('All'); }}
                  className="text-xs font-bold text-[var(--rp-link)] hover:underline cursor-pointer"
                >
                  Show All Chapters
                </button>
              )}
              {chaptersList.length > 12 && (
                <button
                  type="button"
                  onClick={() => setShowAllChapters(!showAllChapters)}
                  className="text-xs font-bold text-[var(--rp-amber)] hover:underline cursor-pointer"
                >
                  {showAllChapters ? 'Collapse Chapters ▲' : `+${chaptersList.length - 12} More Chapters ▼`}
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {visibleChapters.map((ch) => {
              const isSelected = selectedChapter === ch.name;
              const pct = ch.total > 0 ? Math.round((ch.solved / ch.total) * 100) : 0;
              return (
                <button
                  key={ch.name}
                  type="button"
                  onClick={() => {
                    setSelectedChapter(isSelected ? 'All' : ch.name);
                    setSelectedTopic('All');
                  }}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-[#F06414]/10 border-[#F06414]'
                      : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] hover:border-[#1D6FB8] hover:bg-[var(--rp-surface)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-xs font-bold line-clamp-2 ${isSelected ? 'text-[var(--rp-text)]' : 'text-[var(--rp-text)]'}`}>
                      {ch.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[10px] font-bold text-[var(--rp-amber)] shrink-0">
                      {ch.total} Qs
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 rounded-full bg-[var(--rp-border)] overflow-hidden">
                      <div
                        className="h-full bg-[#1E7A46] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-[var(--rp-text-muted)]">
                      <span>{ch.solved}/{ch.total} Practiced</span>
                      {ch.solved > 0 && (
                        <span className="text-[var(--rp-green)] font-bold">
                          {Math.round((ch.correct / ch.solved) * 100)}% Acc
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 5: Specific Topic Pills inside Selected Chapter */}
        {selectedChapter !== 'All' && topicsList.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[var(--rp-border)]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--rp-link)] mr-1">
              5. Specific Topic:
            </span>
            {topicsList.map((tp) => (
              <button
                key={tp.name}
                type="button"
                onClick={() => setSelectedTopic(tp.name)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-all ${
                  selectedTopic === tp.name
                    ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                    : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text)] hover:border-[#1D6FB8]'
                }`}
              >
                {tp.name} ({tp.count})
              </button>
            ))}
          </div>
        )}

        {/* Keyword Search + Hot Keywords */}
        <div className="pt-3 border-t border-[var(--rp-border)] space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--rp-link)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search keyword inside selected Exam / Chapter (e.g. Ohm, LCM, Train, प्रतिशत)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] focus:border-[#1D6FB8] text-xs sm:text-sm text-[var(--rp-text)] placeholder:text-[var(--rp-text-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-[var(--rp-text-muted)] font-bold mr-1">Quick Search:</span>
            {HOT_PYQ_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => setSearchQuery(searchQuery === kw ? '' : kw)}
                className={`px-2.5 py-0.5 rounded-lg border font-semibold cursor-pointer transition-colors ${
                  searchQuery.toLowerCase() === kw.toLowerCase()
                    ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                    : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text)] hover:border-[#1D6FB8]'
                }`}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SMART STATUS FILTER & MASTERY SUMMARY BAR */}
      <div className="p-3.5 sm:p-4 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `All (${scopeStats.total})` },
            { key: 'unattempted', label: `Unattempted (${scopeStats.unattempted})` },
            { key: 'wrong', label: `Wrong (${scopeStats.wrong})` },
            { key: 'solved', label: `Solved (${scopeStats.solved})` },
            { key: 'starred', label: `Starred (${scopeStats.starred})` },
          ].map((st) => (
            <button
              key={st.key}
              type="button"
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer border transition-all ${
                statusFilter === st.key
                  ? 'bg-[#F06414]/10 border border-[#F06414] text-[var(--rp-text)]'
                  : 'bg-[var(--rp-canvas)] text-[var(--rp-text)] border-[var(--rp-border)] hover:text-[var(--rp-text)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {scopeStats.solved > 0 && (
            <span className="text-[var(--rp-green)] font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Scope Mastery: {scopeStats.accuracy}% ({scopeStats.correct}/{scopeStats.solved})</span>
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
              className="px-3 py-1.5 rounded-lg bg-[#D92D20]/10 hover:bg-[#D92D20]/15 text-[#D92D20] border border-[#D92D20]/40 font-bold cursor-pointer"
            >
              Re-Test {scopeStats.wrong} Wrong Qs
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
              className="px-3 py-1.5 rounded-lg bg-[#F06414]/10 hover:bg-[#F06414]/15 text-[var(--rp-amber)] border border-[#F06414]/40 font-bold cursor-pointer"
            >
              Quiz {scopeStats.starred} Starred
            </button>
          )}
        </div>
      </div>

      {/* INLINE QUESTION PRACTICE FEED */}
      {loadingPack ? (
        <div className="py-16 text-center rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-3">
          <div className="w-7 h-7 border-2 border-[#F06414] border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-bold text-[var(--rp-text)]">
            Loading {activeExam.shortLabel} ({activeYear.shortLabel}) Official PYQs...
          </div>
        </div>
      ) : pagedQuestions.length === 0 ? (
        <div className="py-14 px-4 text-center rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-3">
          <BookOpen className="w-8 h-8 text-[var(--rp-text-muted)] mx-auto" />
          <div className="text-sm font-bold text-[var(--rp-text)]">Is filter ke liye koi PYQ nahi mila</div>
          <p className="text-xs text-[var(--rp-text-muted)]">
            Koi aur Chapter/Topic ya Status filter select karein.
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
            className="px-4 py-2 rounded-lg bg-[#F06414] hover:bg-[#D3540E] text-white rp-keep-white font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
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
                className="p-5 sm:p-6 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] space-y-4"
              >
                {/* Header Badges + Bookmark Star + Provenance */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rp-border)]">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#102A43] text-white rp-keep-white font-bold">
                      Q.{qNum}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[var(--rp-text)] font-semibold">
                      {q._subject}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F06414]/10 text-[var(--rp-amber)] font-semibold">
                      {q._chapter}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#1D6FB8]/10 text-[var(--rp-link)] font-semibold">
                      {q._topic}
                    </span>
                    {crowdMap[q._uid]?.badgeText && (
                      <span className="px-2 py-0.5 rounded-md bg-[#D92D20]/10 border border-[#D92D20]/40 text-[#D92D20] font-bold">
                        {crowdMap[q._uid].badgeText}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[var(--rp-text-muted)] font-medium hidden sm:inline">
                      {q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
                    </span>
                    <button
                      type="button"
                      onClick={() => setProgress(togglePyqBookmark(q._uid))}
                      title={isStarred ? 'Remove Bookmark' : 'Star for Revision'}
                      className={`p-1.5 rounded-lg border cursor-pointer transition-colors ${
                        isStarred
                          ? 'bg-[#F06414]/10 border-[#F06414] text-[var(--rp-amber)]'
                          : 'bg-[var(--rp-canvas)] border-[var(--rp-border)] text-[var(--rp-text-muted)] hover:text-[var(--rp-amber)]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-[#F06414]' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Mobile Shift Source */}
                <div className="text-[10px] text-[var(--rp-text-muted)] sm:hidden">
                  {q._examName} • {q._shiftName} (Q.{q.shiftQuestionNo || q.id})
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
                      'p-3 rounded-lg border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-all cursor-pointer ';
                    if (!hasAnswered) {
                      cls +=
                        'bg-[var(--rp-surface)] border-[var(--rp-border)] hover:border-[#1D6FB8] hover:bg-[var(--rp-surface-elevated)] text-[var(--rp-text)]';
                    } else if (isCorrect) {
                      cls += 'bg-[#1E7A46]/10 border-[#1E7A46] text-[var(--rp-text)] font-semibold';
                    } else if (isPicked) {
                      cls += 'bg-[#D92D20]/10 border-[#D92D20] text-[var(--rp-text)] font-semibold';
                    } else {
                      cls += 'bg-[var(--rp-surface-elevated)] border-[var(--rp-border)] text-[var(--rp-text-muted)]';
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
                                : 'bg-[var(--rp-canvas)] border border-[var(--rp-border)] text-[var(--rp-text-muted)]'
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
                  <div className="p-4 rounded-lg bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] space-y-2">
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
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] text-xs">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-lg bg-[var(--rp-surface-elevated)] hover:bg-[var(--rp-canvas)] disabled:opacity-40 text-[var(--rp-text)] font-bold flex items-center gap-1 cursor-pointer"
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
                className="px-4 py-2 rounded-lg bg-[#102A43] hover:bg-[#1B3A5C] disabled:opacity-40 text-white rp-keep-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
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
