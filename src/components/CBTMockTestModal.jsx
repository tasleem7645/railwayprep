import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Clock, ChevronLeft, ChevronRight, ChevronDown, CheckCircle, AlertCircle, 
  RotateCcw, Bookmark, Send, Globe, HelpCircle, Shield, Award,
  FileText, Info, Layers, Check, AlertTriangle, Menu, Pause, Play, AlertOctagon,
  Maximize, Minimize, Star, Sun, Moon
} from 'lucide-react';
import QuestionContentRenderer, { OptionContentRenderer } from './QuestionContentRenderer';
import { getQuestionImage } from '../utils/pyqHelper';
import { trackEvent } from '../analytics';
import { saveSavedSession, removeSavedSession } from '../utils/savedTestSessions';

export default function CBTMockTestModal({
  test,
  onClose,
  onSubmitTest,
  onPauseAndExit,
  defaultLang = 'hi',
  savedSession: savedSessionProp = null
}) {
  // Ignore a saved session belonging to a different test.
  const savedSession = savedSessionProp?.testId === test.id ? savedSessionProp : null;
  // Global language default (can be toggled for the whole test)
  const [globalLang, setGlobalLang] = useState(() => savedSession?.globalLang ?? defaultLang);
  
  // Per-question language overrides: { [qId]: 'hi' | 'en' }
  const [questionLangOverrides, setQuestionLangOverrides] = useState(() => savedSession?.questionLangOverrides ?? {});

  const [currentIndex, setCurrentIndex] = useState(() => savedSession?.currentIndex ?? 0);
  const [activeSectionFilter, setActiveSectionFilter] = useState(() => savedSession?.activeSectionFilter ?? 'All Sections');
  const [showSectionMenu, setShowSectionMenu] = useState(false);
  const [answers, setAnswers] = useState(() => savedSession?.answers ?? {}); // { [qId]: selectedOptionIndex }
  // Confidence marks for advanced result analysis: { [qId]: 'sure' | 'guess' }
  // Unset means unmarked; analysis never assumes a mark the student did not make.
  const [confidence, setConfidence] = useState(() => savedSession?.confidence ?? {});
  const [showConfidenceHint, setShowConfidenceHint] = useState(() => {
    try { return !localStorage.getItem('railwayprep_confidence_hint_seen'); } catch { return false; }
  });
  const [reviewStatus, setReviewStatus] = useState(() => savedSession?.reviewStatus ?? {}); // { [qId]: boolean }
  const [visitedStatus, setVisitedStatus] = useState(() => savedSession?.visitedStatus ?? { [test.questions[0]?.id || 1]: true });
  const [hasStarted, setHasStarted] = useState(() => savedSession?.hasStarted ?? false);
  const [timeLeft, setTimeLeft] = useState(() => savedSession?.timeLeft ?? (test.durationMinutes * 60));
  const [isPaused, setIsPaused] = useState(false);
  const mockCompleteFiredRef = useRef(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Time spent per question: { [qId]: seconds }
  const [questionTimes, setQuestionTimes] = useState(() => savedSession?.questionTimes ?? {});

  // Flexible Collapsible Right Palette State (Testbook Standard - Screenshot 2 & 3)
  const [isPaletteOpen, setIsPaletteOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1280;
    }
    return false;
  });

  // Modals & theme inside CBT
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showQuestionPaper, setShowQuestionPaper] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [examLightMode, setExamLightMode] = useState(() => {
    try {
      return localStorage.getItem('railwayprep_cbt_light_theme') === '1';
    } catch {
      return false;
    }
  });

  const toggleExamTheme = () => {
    setExamLightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('railwayprep_cbt_light_theme', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const currentQ = test.questions[currentIndex] || test.questions[0];

  // Helper to construct current session object
  const sessionKind = test.isMistakeReTest
    ? 'mistake_retest'
    : String(test.id || '').startsWith('adaptive_')
      ? 'adaptive'
      : test.isCustomTopicQuiz
        ? 'pyq_topic'
        : 'mock';
  // Custom/ephemeral quizzes are not in the catalog, so their questions
  // must travel with the saved session for resume to work at all.
  const needsSnapshot = sessionKind !== 'mock';

  const getSessionPayload = () => ({
    testId: test.id,
    testTitle: test.title,
    exam: test.exam || null,
    kind: sessionKind,
    totalQuestions: test.questions?.length || null,
    durationMinutes: test.durationMinutes || null,
    hasStarted: true,
    globalLang,
    questionLangOverrides,
    currentIndex,
    activeSectionFilter,
    answers,
    confidence,
    reviewStatus,
    visitedStatus,
    timeLeft,
    questionTimes,
    savedAt: Date.now(),
    ...(needsSnapshot ? { testSnapshot: test } : {}),
  });

  // Auto-save test session to localStorage on any state change
  useEffect(() => {
    if (!test?.id || !hasStarted) return;
    try {
      saveSavedSession(getSessionPayload());
    } catch (e) {
      console.warn('Failed to save test session:', e);
    }
  }, [test.id, hasStarted, globalLang, questionLangOverrides, currentIndex, activeSectionFilter, answers, confidence, reviewStatus, visitedStatus, timeLeft, questionTimes]);

  // Timer countdown
  useEffect(() => {
    if (!hasStarted || isPaused || showPauseModal) return;
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
      if (currentQ?.id) {
        setQuestionTimes(prev => ({
          ...prev,
          [currentQ.id]: (prev[currentQ.id] || 0) + 1
        }));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [hasStarted, timeLeft, isPaused, showPauseModal, currentQ?.id]);

  // Track fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Resolve active language for current question (per-question override takes precedence)
  const currentQLang = questionLangOverrides[currentQ?.id] || globalLang;

  const toggleQuestionLang = (newLang) => {
    if (!currentQ?.id) return;
    setQuestionLangOverrides(prev => ({
      ...prev,
      [currentQ.id]: newLang
    }));
  };

  const handleGlobalLangToggle = (newLang) => {
    setGlobalLang(newLang);
    setQuestionLangOverrides({});
  };

  const handleTriggerPause = () => {
    setIsPaused(true);
    setShowPauseModal(true);
  };

  const handleConfirmSaveAndExit = () => {
    const session = getSessionPayload();
    saveSavedSession(session);
    if (onPauseAndExit) {
      onPauseAndExit(session);
    } else {
      onClose();
    }
  };

  const formatOverallTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')} : ${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  };

  const getOptionsList = (q, lang) => {
    if (!q || !q.options) return [];
    if (Array.isArray(q.options)) {
      return q.options.map(o => (typeof o === 'object' && o !== null ? (o[lang] || o['en'] || '') : String(o)));
    }
    return q.options[lang] || q.options['en'] || q.options['hi'] || [];
  };

  const formatQuestionTime = (seconds = 0) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectOption = (optIndex) => {
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: optIndex
    }));
  };

  const handleSetConfidence = (value) => {
    setShowConfidenceHint(false);
    try { localStorage.setItem('railwayprep_confidence_hint_seen', '1'); } catch {}
    setConfidence(prev => {
      const updated = { ...prev };
      // Tapping the active mark again clears it back to unmarked.
      if (updated[currentQ.id] === value) delete updated[currentQ.id];
      else updated[currentQ.id] = value;
      return updated;
    });
  };

  const handleClearResponse = () => {
    setAnswers(prev => {
      const updated = { ...prev };
      delete updated[currentQ.id];
      return updated;
    });
  };

  const handleMarkForReviewAndNext = () => {
    setReviewStatus(prev => ({
      ...prev,
      [currentQ.id]: true
    }));
    handleNext();
  };

  const handleSaveAndNext = () => {
    setReviewStatus(prev => {
      const updated = { ...prev };
      delete updated[currentQ.id];
      return updated;
    });
    handleNext();
  };

  const handleNext = () => {
    if (currentIndex < test.questions.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setVisitedStatus(prev => ({ ...prev, [test.questions[nextIdx].id]: true }));
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Swipe left/right to move between questions (touch only).
  // Horizontal-dominant swipes past a threshold navigate; vertical
  // scrolling of long questions and taps on options are untouched
  // because we only act on touchend with a large horizontal delta.
  const touchStartRef = useRef(null);
  const [showSwipeHint, setShowSwipeHint] = useState(() => {
    try { return !localStorage.getItem('railwayprep_swipe_hint_seen'); } catch { return false; }
  });
  const dismissSwipeHint = () => {
    setShowSwipeHint(false);
    try { localStorage.setItem('railwayprep_swipe_hint_seen', '1'); } catch {}
  };
  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    // Don't hijack swipes starting on horizontally scrollable areas,
    // form controls, or the palette drawer.
    if (e.target.closest('select, input, textarea, [data-no-swipe]')) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  };
  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || showPauseModal || showConfirmSubmit) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    dismissSwipeHint();
    if (dx < 0) handleNext();
    else handlePrev();
  };

  // Arrow-key navigation (desktop), ignored while typing/selecting.
  useEffect(() => {
    if (!hasStarted) return undefined;
    const onKey = (e) => {
      if (showPauseModal || showConfirmSubmit || showQuestionPaper || showInstructions) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); handleNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); handlePrev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleJumpToQuestion = (targetIdx) => {
    setCurrentIndex(targetIdx);
    setVisitedStatus(prev => ({ ...prev, [test.questions[targetIdx].id]: true }));
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsPaletteOpen(false);
    }
  };

  const handleSectionTabClick = (sectionName) => {
    setActiveSectionFilter(sectionName);
    if (sectionName !== 'All Sections') {
      const sectionIndices = test.questions
        .map((q, idx) => ({ q, idx }))
        .filter(item => item.q.section === sectionName);
      
      if (sectionIndices.length > 0) {
        const firstUnattempted = sectionIndices.find(item => answers[item.q.id] === undefined);
        const targetIdx = firstUnattempted ? firstUnattempted.idx : sectionIndices[0].idx;
        handleJumpToQuestion(targetIdx);
      }
    }
  };

  // Auto-sync active section tab with currently viewed question
  useEffect(() => {
    if (currentQ?.section) {
      if (activeSectionFilter !== 'All Sections' && activeSectionFilter !== currentQ.section) {
        setActiveSectionFilter(currentQ.section);
      }
    }
  }, [currentIndex, currentQ?.section]);

  const handleFinalSubmit = () => {
    if (!mockCompleteFiredRef.current) {
      mockCompleteFiredRef.current = true;
      let correctCount = 0;
      let wrongCount = 0;
      (test.questions || []).forEach((q) => {
        const userAns = answers[q.id];
        if (userAns === undefined) return;
        if (userAns === q.correctIndex) correctCount += 1;
        else wrongCount += 1;
      });
      const attemptedCount = correctCount + wrongCount;
      const score =
        correctCount * (test.positiveMarks || 1) -
        wrongCount * (test.negativeMarks || 0.33);
      trackEvent('mock_complete', {
        exam: test.exam,
        test_id: test.id,
        test_title: test.title,
        questions_count: test.questions?.length,
        attempted_count: attemptedCount,
        correct_count: correctCount,
        score: Math.round(score * 100) / 100,
        accuracy: attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 1000) / 10 : 0,
        time_taken_seconds: (test.durationMinutes * 60) - timeLeft,
      });
    }
    removeSavedSession(test.id);
    setIsPaletteOpen(false);
    onSubmitTest({
      test,
      answers,
      confidence,
      reviewStatus,
      questionTimes,
      timeTakenSeconds: (test.durationMinutes * 60) - timeLeft
    });
  };

  // Distinct Testbook / TCS Palette States
  const answeredCount = Object.keys(answers).length;
  const markedOnlyCount = Object.keys(reviewStatus).filter(k => reviewStatus[k] && answers[k] === undefined).length;
  const answeredAndMarkedCount = Object.keys(reviewStatus).filter(k => reviewStatus[k] && answers[k] !== undefined).length;
  const visitedCount = Object.keys(visitedStatus).length;
  const notVisitedCount = Math.max(0, test.questions.length - visitedCount);
  const notAnsweredCount = Math.max(0, visitedCount - answeredCount);

  // Styling for question palette buttons (Testbook & TCS iON standard)
  const getPaletteClass = (q, idx) => {
    const isCurrent = idx === currentIndex;
    const isAnswered = answers[q.id] !== undefined;
    const isMarked = reviewStatus[q.id];
    const isVisited = visitedStatus[q.id];

    let base = "h-9 rounded-md text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer relative ";

    if (isAnswered && isMarked) {
      base += "bg-[#1E7A46] text-white border-2 border-[#C24E0A]";
    } else if (isMarked) {
      base += "bg-white text-[#B34A08] border-2 border-[#C24E0A]";
    } else if (isAnswered) {
      base += "bg-[#1E7A46] text-white border border-[#1E7A46]";
    } else if (isVisited) {
      base += "bg-[#B42318] text-white border border-[#B42318]";
    } else {
      base += "bg-white text-[#68707A] border border-[#C9D1D9] hover:bg-[#F7F9FB]";
    }

    if (isCurrent) {
      base += " ring-2 ring-[#102A43] ring-offset-1 z-10";
    }

    return base;
  };

  const availableSections = test.sections || ['All Sections'];

  // Palette Inner Content Component (Matches Testbook Drawer Screenshot 3)
  const renderPaletteContent = () => (
    <div className="flex flex-col flex-1 min-h-0 justify-between select-none">
      <div className="overflow-y-auto overscroll-contain min-h-0 pr-0.5">
        {/* User Profile Header (Indian Flag + Aspirant Name - Testbook Style) */}
        <div className="flex items-center gap-3 p-3 rounded-lg bg-white border border-[#DFE3E8] mb-3">
          <span className="w-9 h-9 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
            <Shield className="w-4.5 h-4.5" />
          </span>
          <div className="text-xs min-w-0">
            <div className="font-semibold text-[#1C2733] truncate">Railway Aspirant</div>
            <div className="text-[#68707A] text-[11px] truncate">Roll: {test.exam || 'RRB ALP 2026'}</div>
          </div>
        </div>

        {/* 5 Distinct Status Legend Pills (Exact Testbook Screenshot 3) */}
        <div className="grid grid-cols-2 gap-1.5 text-[11px] mb-3">
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#1C2733]">
            <span className="w-3 h-3 rounded-[4px] bg-[#1E7A46] shrink-0"></span>
            <span className="truncate">{answeredCount} Answered</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#1C2733]">
            <span className="w-3 h-3 rounded-[4px] bg-white border-2 border-[#C24E0A] shrink-0"></span>
            <span className="truncate">{markedOnlyCount} Marked</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#1C2733]">
            <span className="w-3 h-3 rounded-[4px] bg-white border border-[#C9D1D9] shrink-0"></span>
            <span className="truncate">{notVisitedCount} Not Visited</span>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#1C2733]">
            <span className="w-3 h-3 rounded-[4px] bg-[#1E7A46] border-2 border-[#C24E0A] shrink-0"></span>
            <span className="truncate">{answeredAndMarkedCount} Marked & Ans</span>
          </div>

          <div className="col-span-2 flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white border border-[#DFE3E8] text-[#1C2733]">
            <span className="w-3 h-3 rounded-[4px] bg-[#B42318] shrink-0"></span>
            <span className="truncate">{notAnsweredCount} Not Answered</span>
          </div>
        </div>

        {/* Section Title Banner in Palette */}
        <div className="px-2.5 py-1.5 rounded-md bg-[#F7F9FB] border border-[#DFE3E8] text-xs font-semibold text-[#102A43] mb-2 flex items-center justify-between">
          <span>SECTION : {activeSectionFilter}</span>
          <span className="text-[#68707A] font-normal">
            ({activeSectionFilter === 'All Sections' ? test.questions.length : test.questions.filter(q => q.section === activeSectionFilter).length} Qs)
          </span>
        </div>

        {/* 5-Column Question Grid */}
        <div className="grid grid-cols-5 gap-1.5 max-h-[42dvh] sm:max-h-[50vh] overflow-y-auto overscroll-contain pr-1 no-scrollbar p-1.5 rounded-lg bg-white border border-[#DFE3E8]">
          {test.questions.map((q, idx) => {
            if (activeSectionFilter !== 'All Sections' && q.section !== activeSectionFilter) {
              return null;
            }
            return (
              <button
                key={q.id}
                onClick={() => handleJumpToQuestion(idx)}
                className={getPaletteClass(q, idx)}
                title={`Question ${idx + 1} (${q.section})`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Drawer Action Buttons: Paper + Instructions + Submit Test (Exact Testbook Drawer Screenshot 3) */}
      <div className="pt-3 pb-[env(safe-area-inset-bottom)] border-t border-[#DFE3E8] mt-2 space-y-2 shrink-0 bg-white">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setShowQuestionPaper(true)}
            className="h-[36px] px-2 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#1D6FB8] font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Question Paper</span>
          </button>
          <button
            onClick={() => setShowInstructions(true)}
            className="h-[36px] px-2 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#1D6FB8] font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Instructions</span>
          </button>
        </div>

        {/* Big Submit Test Button inside Palette Drawer */}
        <button
          onClick={() => setShowConfirmSubmit(true)}
          className="w-full h-[38px] rounded-md bg-[#102A43] hover:bg-[#1B3A5C] text-white font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Submit Test</span>
        </button>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // PRE-TEST INSTRUCTIONS SCREEN (Exact Testbook Screenshot 10)
  // -------------------------------------------------------------
  if (!hasStarted) {
    const totalQuestions = test.questions?.length || 75;
    const maxMarks = test.maxMarks || 75.0;
    const posMarks = test.positiveMarks || 1.0;
    const negMarks = test.negativeMarks || 0.33;

    return (
      <div className="fixed inset-0 z-[70] bg-[#F2F4F7] flex flex-col justify-between text-[#1C2733] overflow-y-auto overscroll-contain">
        {/* Header Bar */}
        <header className="bg-[#102A43] px-4 sm:px-8 py-3 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-white font-semibold text-sm cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Your Tests</span>
          </button>
          <div className="text-xs text-[#C7D2DE] hidden sm:block">
            CBT Examination Pattern
          </div>
        </header>

        {/* Main Instructions Card */}
        <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
          <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-6">
            <h1 className="text-[17px] sm:text-lg font-bold text-[#102A43] mb-2 leading-snug">
              {test.title}
            </h1>

            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#68707A] pb-4 border-b border-[#DFE3E8] mb-6">
              <span>Duration: <strong className="text-[#1C2733]">{test.durationMinutes} Mins.</strong></span>
              <span>Maximum Marks: <strong className="text-[#1C2733]">{maxMarks}</strong></span>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm text-[#1C2733] leading-relaxed font-normal">
              <div className="flex items-start gap-2.5">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>The test contains <strong>{totalQuestions} total questions</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>Each question has <strong>4 options</strong> out of which only one is correct.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>You have to finish the test in <strong>{test.durationMinutes} minutes</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>
                  You will be awarded <strong className="text-[#1E7A46]">+{posMarks} mark</strong> for each correct answer and{' '}
                  <strong className="text-[#B42318]">-{negMarks}</strong> will be deducted for each wrong answer.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>There is no negative marking for the questions that you have not attempted.</span>
              </div>
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#DFE3E8] text-[#68707A] text-[11px] sm:text-xs">
                <span className="text-[#1D6FB8] text-lg leading-none shrink-0">•</span>
                <span>
                  I have read all the instructions carefully and have understood them. I agree not to cheat or use unfair means in this examination. I understand that using unfair means of any sort for my own or someone else's advantage will lead to my immediate disqualification. The decision of RailwayPrep will be final in these matters and cannot be appealed.
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* Bottom Sticky Action Bar */}
        <footer className="sticky bottom-0 bg-white border-t border-[#DFE3E8] px-4 sm:px-8 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shrink-0">
          <div className="max-w-3xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="w-full sm:w-auto flex-1 max-w-sm">
              <label className="text-[10px] text-[#68707A] font-bold block mb-1 uppercase tracking-wider">
                Choose your Default Language:
              </label>
              <div className="relative">
                <select
                  value={globalLang}
                  onChange={(e) => handleGlobalLangToggle(e.target.value)}
                  className="w-full h-[38px] bg-white border border-[#C9D1D9] hover:border-[#1D6FB8] text-[#1C2733] font-semibold text-sm rounded-md px-3 cursor-pointer outline-none transition-colors appearance-none pr-8"
                >
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="en">English</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-[#68707A]">
                  ▼
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                trackEvent('mock_start', {
                  exam: test.exam,
                  test_id: test.id,
                  test_title: test.title,
                  questions_count: test.questions?.length,
                  duration_minutes: test.durationMinutes,
                });
                setHasStarted(true);
              }}
              className="w-full sm:w-auto h-[38px] px-6 rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1 sm:mt-4"
            >
              <span>Agree and Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------
  // ACTIVE CBT EXAM INTERFACE (Matches Testbook Screenshot 2)
  // -------------------------------------------------------------
  return (
    <div className="fixed inset-0 z-[70] bg-[#F2F4F7] flex flex-col overflow-hidden text-[#1C2733] select-none">
      
      {/* 1. TESTBOOK TOP BAR (Exact Testbook Screenshot 2: Pause Icon + Timer + Title + Lang + Menu) */}
      <header className="bg-[#102A43] px-3 sm:px-5 py-2 flex items-center justify-between shrink-0 z-30">
        
        {/* Left: Pause Icon + Overall Timer + Exam/Section Subtitle */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          {/* Pause Button / Circle */}
          <button
            onClick={handleTriggerPause}
            className="w-8 h-8 rounded-md border border-[#DFE3E8] hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            title="Pause & Save Test"
          >
            <Pause className="w-3.5 h-3.5 fill-current" />
          </button>

          {/* Bold Digital Countdown Timer + Test Title Underneath */}
          <div className="min-w-0">
            <div className="font-mono font-bold text-sm sm:text-base text-white tracking-wide tabular-nums whitespace-nowrap">
              {formatOverallTime(timeLeft)}
            </div>
            <div className="text-[11px] sm:text-xs text-[#C7D2DE] truncate max-w-[104px] min-[420px]:max-w-[170px] sm:max-w-md">
              {test.title}
            </div>
          </div>
        </div>

        {/* Right: Daylight Theme Toggle + Language Switcher [E | अ] + Palette Hamburger Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleExamTheme}
            title={examLightMode ? 'Switch to Study Dark Mode' : 'Switch to TCS Exam-Hall White Mode'}
            className={`h-[32px] px-2 rounded-md border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              examLightMode
                ? 'bg-white text-[#102A43] border-white'
                : 'bg-transparent hover:bg-white/10 border-[#DFE3E8] text-white'
            }}`}
          >
            {examLightMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{examLightMode ? 'Hall Light' : 'Theme'}</span>
          </button>

          {/* Language Toggle Button [E | अ] */}
          <button
            onClick={() => handleGlobalLangToggle(globalLang === 'hi' ? 'en' : 'hi')}
            className="h-[32px] px-2.5 rounded-md bg-transparent hover:bg-white/10 border border-[#DFE3E8] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer text-white"
            title="Toggle Test Language"
          >
            <span className={globalLang === 'en' ? 'text-white font-bold underline underline-offset-2' : 'text-[#9FB3C8]'}>E</span>
            <span className="text-[#1C2733]/40">|</span>
            <span className={globalLang === 'hi' ? 'text-white font-bold underline underline-offset-2' : 'text-[#9FB3C8]'}>अ</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullScreen}
            title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
            className="hidden sm:flex h-[32px] w-[32px] items-center justify-center rounded-md bg-transparent hover:bg-white/10 border border-[#DFE3E8] text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>

          {/* Hamburger Menu ≡ to open Question Palette Drawer */}
          <button
            onClick={() => setIsPaletteOpen(!isPaletteOpen)}
            className={`h-[32px] px-2 sm:px-2.5 rounded-md border transition-colors flex items-center gap-1 cursor-pointer ${
              isPaletteOpen
                ? 'bg-white text-[#102A43] border-white'
                : 'bg-transparent text-white border-white/30 hover:bg-white/10'
            }`}
            title="Toggle Question Palette"
          >
            <Menu className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline">{isPaletteOpen ? 'Close Grid' : 'Questions'}</span>
          </button>

          <button
            onClick={() => setShowConfirmSubmit(true)}
            className="h-[32px] px-3 sm:px-4 rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            Submit
          </button>
        </div>
      </header>

      {/* 2. TESTBOOK SECTIONS BAR (Matches Testbook Section Switching) */}
      <div className="bg-white border-b border-[#DFE3E8] px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] sm:text-xs font-bold text-[#68707A] uppercase tracking-wider shrink-0">
            SECTIONS:
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {availableSections.map((sec) => {
              const totalSec = sec === 'All Sections' 
                ? test.questions.length 
                : (test.sectionDistribution?.[sec] || test.questions.filter(q => q.section === sec).length);
              const ansSec = sec === 'All Sections'
                ? answeredCount
                : test.questions.filter(q => q.section === sec && answers[q.id] !== undefined).length;
              const isSelected = activeSectionFilter === sec;
              const isCurrentActive = currentQ?.section === sec;
              return (
                <button
                  key={sec}
                  onClick={() => handleSectionTabClick(sec)}
                  className={`h-[30px] px-2.5 rounded-md text-xs whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#102A43] text-white border-[#102A43] font-semibold'
                      : isCurrentActive
                      ? 'bg-white text-[#102A43] border-[#102A43] font-semibold'
                      : 'bg-white hover:bg-[#F7F9FB] text-[#68707A] border-[#DFE3E8]'
                  }`}
                  title={`Click to switch to ${sec}`}
                >
                  <span>{sec === 'All Sections' ? 'All' : sec.replace('General ', '')}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-[4px] font-semibold tabular-nums ${
                    isSelected ? 'bg-white/15 text-white' : 'bg-[#EEF2F6] text-[#102A43]'
                  }}`}>
                    {ansSec}/{totalSec}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Header Links */}
        <div className="flex items-center gap-2 sm:gap-3 text-xs shrink-0">
          <button
            onClick={() => setShowQuestionPaper(true)}
            className="text-[#1D6FB8] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Paper</span>
          </button>
          <span className="text-[#1C2733] hidden md:inline">•</span>
          <button
            onClick={() => setShowInstructions(true)}
            className="text-[#1D6FB8] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Instructions</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE: Dynamic Full-Width Question View + Collapsible Right Palette */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT: QUESTION WORKSPACE (Auto-expands to 100% when palette is collapsed) */}
        <main
          className="flex-1 min-w-0 flex flex-col justify-between overflow-y-auto overscroll-contain p-3 pb-2 sm:p-5 bg-[#F2F4F7] text-[#1C2733] touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-3.5 sm:p-5 min-w-0 overflow-x-hidden">
            {/* SUBHEADER (Exact Testbook Screenshot 2: [1] | ⏱ 00:06  +1.0  -0.33  ⚠  Bookmark) */}
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 pb-3 border-b border-[#EEF2F6] mb-4 text-xs">
              
              {/* Question Number Pill + Vertical Separator + Per-Question Timer + Marks Pills */}
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Question Number Pill [1] */}
                <div className="w-7 h-7 rounded-md bg-[#102A43] text-white font-semibold flex items-center justify-center text-xs tabular-nums">
                  {currentIndex + 1}
                </div>

                <span className="text-[#C9D1D9]">|</span>

                {/* Per-Question Elapsed Timer */}
                <div className="flex items-center gap-1 font-mono text-xs text-[#68707A] tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatQuestionTime(questionTimes[currentQ.id])}</span>
                </div>

                {/* Marks Pills: +1.0 in Green, -0.33 in Maroon (Exact Testbook Screenshot 2) */}
                <div className="flex items-center gap-1.5 font-mono font-bold text-xs">
                  <span className="px-1.5 py-0.5 rounded-[4px] bg-[#E7F3EC] text-[#1E7A46]">
                    +{test.positiveMarks}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FBEDEB] text-[#B42318]">
                    -{test.negativeMarks}
                  </span>
                </div>
              </div>

              {/* Right Icons: Report Triangle + Bookmark Ribbon + Star (Exact Testbook Screenshot 2) */}
              <div className="flex items-center gap-2.5 text-[#68707A]">
                {/* Per-question Language Toggle */}
                <div className="relative">
                  <select
                    value={currentQLang}
                    onChange={(e) => toggleQuestionLang(e.target.value)}
                    className="h-[32px] bg-white border border-[#C9D1D9] hover:border-[#1D6FB8] text-xs font-semibold rounded-md px-2 pr-5 cursor-pointer outline-none transition-colors text-[#1C2733]"
                  >
                    <option value="hi">हिन्दी</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <button
                  title="Report question"
                  onClick={() => alert('Question marked for reporting/verification.')}
                  className="hover:text-[#C24E0A] transition-colors p-1 cursor-pointer"
                >
                  <AlertTriangle className="w-4 h-4" />
                </button>
                <button
                  title="Bookmark question"
                  onClick={() => setReviewStatus(prev => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))}
                  className={`transition-colors p-1 cursor-pointer ${reviewStatus[currentQ.id] ? 'text-[#C24E0A]' : 'hover:text-[#C24E0A]'}`}
                >
                  <Bookmark className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>

            {/* QUESTION CONTENT (Renderer with Tables, KaTeX Math & Figures/Diagrams) */}
            <div className="mb-6 min-w-0 break-words [overflow-wrap:anywhere]">
              <QuestionContentRenderer
                text={currentQ.question[currentQLang] || currentQ.question['en']}
                image={getQuestionImage(currentQ, currentQLang)}
className="text-[15px] sm:text-base font-normal leading-relaxed text-[#1C2733]"
              />
            </div>

            {/* 4 NUMBERED OPTIONS CARDS (Exact Testbook Screenshot 2: 1.  2.  3.  4. with clean border, NO radio bullets) */}
            <div className="space-y-2.5 max-w-4xl">
              {getOptionsList(currentQ, currentQLang).map((optText, optIdx) => {
                const isSelected = answers[currentQ.id] === optIdx;
                return (
                  <div
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`p-3.5 rounded-md border transition-colors cursor-pointer flex items-center gap-3 select-none min-h-[48px] min-w-0 ${
                      isSelected
                        ? 'bg-[#EAF2F8] border-[#102A43] ring-1 ring-[#102A43] text-[#1C2733]'
                        : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:bg-[#F7F9FB] hover:border-[#C9D1D9]'
                    }`}
                  >
                    {/* Option Serial Number: 1., 2., 3., 4. (Muted gray or vibrant blue when selected) */}
                    <span className={`text-sm font-semibold min-w-[20px] shrink-0 tabular-nums ${
                      isSelected ? 'text-[#102A43]' : 'text-[#68707A]'
                    }`}>
                      {optIdx + 1}.
                    </span>

                    {/* Option Text Statement */}
                    <span className="text-sm font-normal leading-relaxed text-[#1C2733] min-w-0 break-words [overflow-wrap:anywhere]">
                      <OptionContentRenderer value={optText} />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Confidence marking: feeds guess analysis in the result.
                Optional and unobtrusive; unset stays unmarked. */}
            <div data-no-swipe className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-xs font-semibold text-[#68707A]">How confident are you?</span>
              <div className="inline-flex rounded-md border border-[#C9D1D9] overflow-hidden" role="group" aria-label="Mark confidence for this question">
                <button
                  type="button"
                  onClick={() => handleSetConfidence('sure')}
                  aria-pressed={confidence[currentQ.id] === 'sure'}
                  className={`min-h-[40px] px-4 text-xs font-bold transition-colors cursor-pointer ${
                    confidence[currentQ.id] === 'sure'
                      ? 'bg-[#1E7A46] text-white'
                      : 'bg-white text-[#102A43] hover:bg-[#F7F9FB]'
                  }`}
                >
                  Sure
                </button>
                <button
                  type="button"
                  onClick={() => handleSetConfidence('guess')}
                  aria-pressed={confidence[currentQ.id] === 'guess'}
                  className={`min-h-[40px] px-4 text-xs font-bold border-l border-[#C9D1D9] transition-colors cursor-pointer ${
                    confidence[currentQ.id] === 'guess'
                      ? 'bg-[#C24E0A] text-white'
                      : 'bg-white text-[#102A43] hover:bg-[#F7F9FB]'
                  }`}
                >
                  Guess
                </button>
              </div>
              {showConfidenceHint && (
                <span className="text-[11px] leading-4 text-[#68707A]">
                  Optional — your result will show whether guessing helps or hurts your score.
                </span>
              )}
            </div>
          </div>

          {showSwipeHint && (
            <div className="mt-3 flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[#EAF2F8] border border-[#C9DCEC] text-xs text-[#102A43]">
              <span>Swipe left or right to move between questions.</span>
              <button type="button" onClick={dismissSwipeHint} className="font-semibold text-[#1D6FB8] hover:underline cursor-pointer shrink-0">
                Got it
              </button>
            </div>
          )}

          {/* FIXED BOTTOM ACTION BAR (Exact Testbook Screenshot 2: Mark & Next | Clear | Save & Next) */}
          <footer data-no-swipe className="sticky bottom-0 z-20 mt-3 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:px-3 sm:py-2.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_-2px_10px_rgba(16,42,67,0.10)] flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
            {/* 1. Mark & Next Button (Outlined) */}
            <button
              onClick={handleMarkForReviewAndNext}
              className="min-h-[42px] px-2 sm:px-4 rounded-md border border-[#C9D1D9] bg-white hover:bg-[#F7F9FB] text-[#102A43] font-semibold text-xs sm:text-[13px] whitespace-nowrap transition-colors cursor-pointer"
            >
              Mark &amp; Next
            </button>

            {/* Center: Previous Navigation (for desktop/tablet convenience) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="flex min-h-[42px] px-2 sm:px-3 rounded-md border border-[#C9D1D9] bg-white hover:bg-[#F7F9FB] disabled:opacity-40 text-xs sm:text-[13px] font-semibold text-[#102A43] items-center gap-0.5 sm:gap-1 whitespace-nowrap cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {/* 2. Clear Response Button (Outlined) */}
              <button
                onClick={handleClearResponse}
                className="min-h-[42px] px-2 sm:px-4 rounded-md border border-[#C9D1D9] bg-white hover:bg-[#F7F9FB] text-[#102A43] font-semibold text-xs sm:text-[13px] whitespace-nowrap transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>

            {/* 3. Save & Next Button (Solid Vibrant Blue #2563eb - Exact Testbook Screenshot 2) */}
            <button
              onClick={handleSaveAndNext}
              className="min-h-[42px] px-3 sm:px-7 rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white font-semibold text-xs sm:text-[13px] whitespace-nowrap transition-colors cursor-pointer"
            >
              Save & Next
            </button>
          </footer>
        </main>

        {/* RIGHT PALETTE DRAWER (Testbook Drawer Screenshot 3) */}
        {/* On Mobile: Slide-over backdrop drawer. On Desktop: Seamless collapsible column */}
        <aside
          className={`
            fixed lg:static top-0 right-0 bottom-0 z-40
            w-[min(20rem,88vw)] sm:w-88 lg:w-80 shrink-0
            bg-white border-l border-[#DFE3E8] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pb-4
            flex flex-col justify-between 
            transition-transform duration-300 ease-in-out shadow-[0_1px_2px_rgba(16,42,67,0.06)]
            ${isPaletteOpen ? 'translate-x-0' : 'translate-x-full lg:hidden'}
          `}
        >
          {/* Mobile Close Button for Palette */}
          <div className="lg:hidden flex justify-between items-center pb-2 mb-2 border-b border-[#DFE3E8]">
            <span className="text-xs font-bold text-[#1C2733]">Question Palette</span>
            <button
              onClick={() => setIsPaletteOpen(false)}
              aria-label="Close question palette"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-[#EEF2F6] text-[#1C2733] hover:text-[#102A43] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {renderPaletteContent()}
        </aside>

        {/* Mobile Backdrop Overlay when Palette is open */}
        {isPaletteOpen && (
          <div 
            onClick={() => setIsPaletteOpen(false)}
            className="fixed inset-0 bg-[#102A43]/50 z-30 lg:hidden"
          />
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* PAUSE & EXIT CONFIRMATION MODAL (Testbook & Student Flexibility) */}
      {/* ------------------------------------------------------------- */}
      {showPauseModal && (
        <div className="fixed inset-0 z-[80] bg-[#102A43]/60 flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 text-center my-auto">
            <div className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center mx-auto mb-3">
              <Pause className="w-5 h-5 fill-current" />
            </div>
            <h3 className="text-lg font-bold text-[#1C2733]">Test Paused — Progress Saved</h3>
            <p className="text-xs text-[#1C2733] mt-2 leading-relaxed">
              Your answers and remaining time have been saved. You can resume this test from question {currentIndex + 1} at any time from the homepage or the test series section.
            </p>

            <div className="grid grid-cols-2 gap-3 my-4 p-3 rounded-md bg-white border border-[#DFE3E8] text-xs text-center">
              <div>
                <div className="text-[#68707A] text-[11px]">Questions answered</div>
                <div className="text-[#1E7A46] font-bold mt-0.5">{answeredCount} / {test.questions.length}</div>
              </div>
              <div>
                <div className="text-[#68707A] text-[11px]">Time remaining</div>
                <div className="text-[#B34A08] font-bold font-mono mt-0.5">{formatOverallTime(timeLeft)}</div>
              </div>
            </div>

            <div className="space-y-2 mt-5">
              <button
                onClick={() => {
                  setIsPaused(false);
                  setShowPauseModal(false);
                }}
                className="w-full h-[38px] rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white font-semibold text-[13px] transition-colors cursor-pointer"
              >
                टेस्ट जारी रखें (Resume Test Now)
              </button>
              <button
                onClick={handleConfirmSaveAndExit}
                className="w-full h-[38px] rounded-md bg-white hover:bg-[#F7F9FB] text-[#102A43] font-semibold text-[13px] border border-[#C9D1D9] transition-colors cursor-pointer"
              >
                डैशबोर्ड पर जाएँ (Save & Exit to Dashboard)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* FINAL SUBMIT CONFIRMATION MODAL */}
      {/* ------------------------------------------------------------- */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-[80] bg-[#102A43]/60 flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 text-center my-auto">
            <div className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#1C2733]">Submit CBT Mock Test?</h3>
            <p className="text-xs text-[#1C2733] mt-1">
              Are you sure you want to finalize and submit your test?
            </p>

            {/* Quick summary grid */}
            <div className="grid grid-cols-2 gap-2 my-4 p-3 rounded-md bg-white border border-[#DFE3E8] text-xs">
              <div>
                <div className="text-[#68707A] text-[10px]">Attempted</div>
                <div className="text-[#1D6FB8] font-bold mt-0.5">{answeredCount} Qs</div>
              </div>
              <div>
                <div className="text-[#68707A] text-[10px]">Unattempted</div>
                <div className="text-[#B42318] font-bold mt-0.5">{test.questions.length - answeredCount} Qs</div>
              </div>
              <div>
                <div className="text-[#68707A] text-[10px]">Marked for Review</div>
                <div className="text-[#1D6FB8] font-bold mt-0.5">{markedOnlyCount + answeredAndMarkedCount} Qs</div>
              </div>
              <div>
                <div className="text-[#68707A] text-[10px]">Time Left</div>
                <div className="text-[#B34A08] font-bold mt-0.5">{formatOverallTime(timeLeft)}</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 h-[38px] rounded-md bg-white hover:bg-[#F7F9FB] text-[#102A43] font-semibold text-[13px] border border-[#C9D1D9] cursor-pointer"
              >
                No, Continue Test
              </button>
              <button
                onClick={handleFinalSubmit}
                className="flex-1 h-[38px] rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white font-semibold text-[13px] cursor-pointer"
              >
                Yes, Submit Final
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* QUESTION PAPER FULL MODAL */}
      {/* ------------------------------------------------------------- */}
      {showQuestionPaper && (
        <div className="fixed inset-0 z-[80] bg-[#102A43]/60 flex flex-col p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-6 overflow-hidden">
          <div className="max-w-4xl w-full mx-auto bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-[#DFE3E8] flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1C2733] flex items-center gap-2 min-w-0 break-words">
                  <FileText className="w-4 h-4 text-[#1D6FB8]" />
                  <span>Question Paper View • {test.title}</span>
                </h3>
                <p className="text-[11px] text-[#68707A]">Total {test.questions.length} Questions</p>
              </div>
              <button
                onClick={() => setShowQuestionPaper(false)}
                className="p-1 rounded-lg bg-[#EEF2F6] text-[#68707A] hover:text-[#102A43]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {test.questions.map((q, idx) => (
                <div key={q.id} className="p-3.5 rounded-md bg-white border border-[#DFE3E8] text-xs sm:text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-[#1D6FB8]">Q.{idx + 1} ({q.section})</span>
                    <span className="text-[10px] text-[#68707A]">+1.0 / -0.33</span>
                  </div>
                  <QuestionContentRenderer
                    text={q.question[globalLang] || q.question['en']}
                    image={getQuestionImage(q, globalLang)}
                    className="text-[#1C2733] mb-2"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#1C2733] pl-2">
                    {getOptionsList(q, globalLang).map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-start gap-1">
                        <span className="font-bold text-[#68707A] shrink-0">{oIdx + 1}.</span>
                        <OptionContentRenderer value={opt} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 border-t border-[#DFE3E8] text-right">
              <button
                onClick={() => setShowQuestionPaper(false)}
                className="px-5 py-2 rounded-md bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1C2733] font-bold text-xs"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* INSTRUCTIONS MODAL */}
      {/* ------------------------------------------------------------- */}
      {showInstructions && (
        <div className="fixed inset-0 z-[80] bg-[#102A43]/60 flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="max-w-xl w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-5 space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-[#DFE3E8] pb-3">
              <h3 className="text-base font-bold text-[#1C2733] flex items-center gap-2">
                <Info className="w-4 h-4 text-[#1D6FB8]" />
                <span>Test Instructions & Rules</span>
              </h3>
              <button
                onClick={() => setShowInstructions(false)}
                className="p-1 rounded-lg bg-[#EEF2F6] text-[#68707A] hover:text-[#102A43]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#1C2733] space-y-2.5 leading-relaxed">
              <p>• <strong>Bilingual Toggle:</strong> You can toggle individual question language anytime using the dropdown or toggle the entire test from the top bar.</p>
              <p>• <strong>Marking Scheme:</strong> +{test.positiveMarks} mark for each correct answer; -{test.negativeMarks} mark for each wrong answer.</p>
              <p>• <strong>Color Palette:</strong> Green = Answered, Red = Not Answered, Orange outline = Marked for Review, White = Not Visited.</p>
              <p>• <strong>Save & Exit:</strong> You can pause and exit anytime using the Pause icon; all your answers and remaining time are preserved.</p>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setShowInstructions(false)}
                className="h-[38px] px-5 rounded-md bg-[#C24E0A] hover:bg-[#D9570F] text-white font-semibold text-[13px] cursor-pointer"
              >
                Understood, Return to Test
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
