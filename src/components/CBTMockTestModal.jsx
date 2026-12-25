import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  X, Clock, ChevronLeft, ChevronRight, ChevronDown, CheckCircle, AlertCircle, 
  RotateCcw, Bookmark, Send, Globe, HelpCircle, Shield, Award,
  FileText, Info, Layers, Check, AlertTriangle, Pause, Play, AlertOctagon,
  Maximize, Minimize, Star, Sun, Moon, Lock, LayoutGrid
} from 'lucide-react';
import QuestionContentRenderer, { OptionContentRenderer } from './QuestionContentRenderer';
import { getQuestionImage } from '../utils/pyqHelper';
import { trackEvent } from '../analytics';
import { saveSavedSession, removeSavedSession } from '../utils/savedTestSessions';
import { enableExamWakeLock, releaseExamWakeLock, triggerNativeHaptic } from '../utils/nativeAppBridge';
import { getStoredTheme, setTheme, THEME_EVENT } from '../utils/theme';
import { computeTestScore } from '../utils/testScoring';

// Display negative marking the way the exam states it: RRB's one-third
// deduction reads "-1/3", not "-0.33". Other values keep their number.
const formatNegMarks = (v) => {
  const n = Number(v ?? 0.33);
  return Math.abs(n - 1 / 3) < 0.01 ? '1/3' : n;
};

export default function CBTMockTestModal({
  test,
  onClose,
  onSubmitTest,
  onPauseAndExit,
  defaultLang = 'hi',
  savedSession: savedSessionProp = null,
  candidateName = ''
}) {
  // Ignore a saved session belonging to a different test.
  const savedSession = savedSessionProp?.testId === test.id ? savedSessionProp : null;
  // Global language default (can be toggled for the whole test)
  const [globalLang, setGlobalLang] = useState(() => savedSession?.globalLang ?? defaultLang);
  // SSC GD Part-D: English/Hindi are different question sets. The choice is
  // made on the start screen and locked for the whole attempt (real exam
  // behaviour); Parts A-C still follow the language toggle.
  const hasPartDChoice = Boolean(test.questionSource?.partDVariantChoice);
  const [partDVariant, setPartDVariant] = useState(() => savedSession?.partDVariant ?? test.partDVariant ?? 'en');
  const questions = useMemo(() => {
    const all = test.questions;
    if (!hasPartDChoice) return all;
    return all.filter((q) => !q.partDVariant || q.partDVariant === partDVariant);
  }, [test.questions, hasPartDChoice, partDVariant]);
  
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
  const [visitedStatus, setVisitedStatus] = useState(() => savedSession?.visitedStatus ?? { [questions[0]?.id || 1]: true });
  const [hasStarted, setHasStarted] = useState(() => savedSession?.hasStarted ?? false);
  // SSC CGL Tier-II Paper-I sectional hard-split timer (30/30/40/20/15):
  // timeLeft is the CURRENT section countdown; unused time does not carry.
  const sectionTimers = Array.isArray(test.sectionTimers) && test.sectionTimers.length ? test.sectionTimers : null;
  const sectionRanges = sectionTimers ? sectionTimers.map((st) => {
    const secs = st.sections || [st.section];
    const idxs = questions.map((q, i) => (secs.includes(q.section) ? i : -1)).filter((i) => i >= 0);
    return { ...st, start: idxs[0] ?? 0, end: idxs[idxs.length - 1] ?? 0 };
  }) : null;
  const [sectionIdx, setSectionIdx] = useState(() => savedSession?.sectionIdx ?? 0);
  const [timeLeft, setTimeLeft] = useState(() => savedSession?.timeLeft ?? (sectionTimers ? sectionTimers[savedSession?.sectionIdx ?? 0].minutes * 60 : test.durationMinutes * 60));
  const [isPaused, setIsPaused] = useState(false);
  const mockCompleteFiredRef = useRef(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Time spent per question: { [qId]: seconds }
  const [questionTimes, setQuestionTimes] = useState(() => savedSession?.questionTimes ?? {});

  // TCS-style question palette: right panel default OPEN on desktop,
  // closed on mobile/tablet where it opens as a drawer from the header
  // palette button. No floating pull-tab over the options.
  const [isPaletteOpen, setIsPaletteOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [paletteView, setPaletteView] = useState('grid');

  useEffect(() => {
    const onResize = () => setIsDesktopViewport(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Modals, zoom & theme inside CBT
  const [fontScale, setFontScale] = useState(0);
  const adjustFontScale = (delta) => {
    setFontScale((prev) => Math.max(-1, Math.min(2, prev + delta)));
  };
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [showSectionSubmit, setShowSectionSubmit] = useState(false);
  // In-app toast (replaces native alert); fixed-position so it never shifts layout.
  const [reportToast, setReportToast] = useState('');
  const reportToastTimerRef = useRef(null);
  const showReportToast = (message) => {
    setReportToast(message);
    if (reportToastTimerRef.current) clearTimeout(reportToastTimerRef.current);
    reportToastTimerRef.current = setTimeout(() => setReportToast(''), 4000);
  };
  useEffect(() => () => {
    if (reportToastTimerRef.current) clearTimeout(reportToastTimerRef.current);
  }, []);
  const [showQuestionPaper, setShowQuestionPaper] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [cbtDark, setCbtDark] = useState(() => getStoredTheme() === 'dark');

  useEffect(() => {
    const onThemeChange = (e) => {
      const next = e?.detail?.theme || getStoredTheme();
      setCbtDark(next === 'dark');
    };
    window.addEventListener(THEME_EVENT, onThemeChange);
    return () => window.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  const toggleExamTheme = () => {
    const next = cbtDark ? 'light' : 'dark';
    setTheme(next);
    setCbtDark(next === 'dark');
  };

  const currentQ = questions[currentIndex] || questions[0];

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
    totalQuestions: questions?.length || null,
    durationMinutes: test.durationMinutes || null,
    hasStarted: true,
    globalLang,
    partDVariant: hasPartDChoice ? partDVariant : null,
    questionLangOverrides,
    currentIndex,
    activeSectionFilter,
    answers,
    confidence,
    reviewStatus,
    visitedStatus,
    timeLeft,
    sectionIdx,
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
  }, [test.id, hasStarted, globalLang, partDVariant, questionLangOverrides, currentIndex, activeSectionFilter, answers, confidence, reviewStatus, visitedStatus, timeLeft, sectionIdx, questionTimes]);

  // Timer countdown — wall-clock based so tab-switch throttling,
  // rotation and resize never steal or gift time.
  const currentQIdRef = useRef(null);
  currentQIdRef.current = currentQ?.id;
  useEffect(() => {
    if (!hasStarted || isPaused || showPauseModal) return undefined;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - last) / 1000);
      if (elapsed < 1) return;
      last += elapsed * 1000;
      setTimeLeft(prev => Math.max(0, prev - elapsed));
      const qid = currentQIdRef.current;
      if (qid) {
        setQuestionTimes(prev => ({ ...prev, [qid]: (prev[qid] || 0) + elapsed }));
      }
    }, 500);
    return () => clearInterval(timer);
  }, [hasStarted, isPaused, showPauseModal]);
  useEffect(() => {
    if (!hasStarted || isPaused || showPauseModal) {
      releaseExamWakeLock();
      return undefined;
    }
    enableExamWakeLock();
    return () => releaseExamWakeLock();
  }, [hasStarted, isPaused, showPauseModal]);

  // Sectional-timer advance, shared by timer expiry and the manual
  // "Submit Section" flow: the previous section locks permanently and
  // the next section starts with its own full time — leftover time
  // from the submitted section is never carried forward.
  const isSectionalTest = Boolean(sectionRanges && sectionRanges.length > 1);
  const isLastSection = !isSectionalTest || sectionIdx >= sectionRanges.length - 1;
  // Finish boundary: the last question of the whole test, or — in a
  // sectional-timer test — the last question of the current section.
  // Save/Mark/swipe/ArrowRight here must open the existing submit
  // summary (or Submit Section warning), never silently do nothing.
  const sectionEndIndex = sectionRanges ? sectionRanges[sectionIdx].end : questions.length - 1;
  const isFinishBoundary = currentIndex >= sectionEndIndex;
  const openFinishModal = () => {
    if (isSectionalTest && !isLastSection) {
      setShowSectionSubmit(true);
    } else {
      setShowConfirmSubmit(true);
    }
  };

  // Every question change starts at the top of the scroll area, so a
  // long question scrolled down never leaves the next (short) question
  // showing a blank area with the header/footer seemingly gone.
  const mainScrollRef = useRef(null);
  useEffect(() => {
    const el = mainScrollRef.current;
    if (el) {
      el.scrollTop = 0;
      el.scrollLeft = 0;
    }
  }, [currentIndex]);
  const advanceToNextSection = (reason) => {
    if (!isSectionalTest || sectionIdx >= sectionRanges.length - 1) return;
    const next = sectionIdx + 1;
    setShowSectionSubmit(false);
    setSectionIdx(next);
    setTimeLeft(sectionRanges[next].minutes * 60);
    setCurrentIndex(sectionRanges[next].start);
    setActiveSectionFilter(sectionRanges[next].sections?.length > 1 ? 'All Sections' : sectionRanges[next].section);
    setVisitedStatus(prev => ({ ...prev, [questions[sectionRanges[next].start]?.id]: true }));
    showReportToast(reason === 'manual'
      ? `Section submitted. Now: ${sectionRanges[next].section} (${sectionRanges[next].minutes} mins). Previous section is locked.`
      : `Section time over. Now: ${sectionRanges[next].section} (${sectionRanges[next].minutes} mins). Previous section is locked.`);
  };

  useEffect(() => {
    if (!hasStarted || isPaused || timeLeft > 0) return;
    if (isSectionalTest && sectionIdx < sectionRanges.length - 1) {
      advanceToNextSection('expiry');
    } else {
      handleFinalSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, hasStarted, isPaused]);

  // Resume safety: a restored session must land inside its saved
  // section range, so already-submitted sections stay locked.
  useEffect(() => {
    if (!hasStarted || !isSectionalTest) return;
    const range = sectionRanges[sectionIdx];
    if (range && (currentIndex < range.start || currentIndex > range.end)) {
      setCurrentIndex(range.start);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStarted, sectionIdx]);

  // Save instantly when page is hidden/unloaded (desktop-mode toggle
  // reload, tab switch, app switch) so nothing is lost.
  const sessionPayloadRef = useRef(null);
  sessionPayloadRef.current = hasStarted ? getSessionPayload() : null;
  useEffect(() => {
    const save = () => {
      if (sessionPayloadRef.current) {
        try { saveSavedSession(sessionPayloadRef.current); } catch {}
      }
    };
    const onVis = () => { if (document.visibilityState === 'hidden') save(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', save);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', save);
    };
  }, []);

  // Back navigation (23 Dec audit): ONE trap history entry for the whole
  // test modal, pushed on mount so the instructions screen is covered too.
  // Back order: instructions -> close to the list; running test -> close
  // the top-most inner modal first, then pause dialog; pause dialog ->
  // resume. Exit/submit consumes the trap entry (exitTestHistory) so no
  // dead back-press is left behind for the result screen.
  const backStateRef = useRef({});
  backStateRef.current = {
    hasStarted, showPauseModal, showConfirmSubmit, showSectionSubmit,
    showQuestionPaper, showInstructions, isPaletteOpen, isDesktopViewport,
  };
  const exitingTestRef = useRef(false);
  const exitTestHistory = (done) => {
    if (exitingTestRef.current) { done?.(); return; }
    exitingTestRef.current = true;
    if (window.history.state?.rpTest === test.id) {
      const onPop = () => {
        window.removeEventListener('popstate', onPop);
        done?.();
      };
      window.addEventListener('popstate', onPop);
      window.history.back();
      window.setTimeout(() => {
        window.removeEventListener('popstate', onPop);
        if (exitingTestRef.current) { exitingTestRef.current = false; done?.(); }
      }, 350);
    } else {
      done?.();
    }
  };
  useEffect(() => {
    try { window.history.pushState({ ...(window.history.state || {}), rpTest: test.id }, ''); } catch {}
    const onPop = () => {
      if (exitingTestRef.current) return;
      const st = backStateRef.current;
      if (!st.hasStarted) {
        onClose();
        return;
      }
      try { window.history.pushState({ ...(window.history.state || {}), rpTest: test.id }, ''); } catch {}
      if (st.showConfirmSubmit) setShowConfirmSubmit(false);
      else if (st.showSectionSubmit) setShowSectionSubmit(false);
      else if (st.showQuestionPaper) setShowQuestionPaper(false);
      else if (st.showInstructions) setShowInstructions(false);
      else if (st.isPaletteOpen && !st.isDesktopViewport) setIsPaletteOpen(false);
      else if (st.showPauseModal) { setShowPauseModal(false); setIsPaused(false); }
      else { setIsPaused(true); setShowPauseModal(true); }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test.id]);

  // Refresh / tab-close warning while a test is running (attempt is
  // auto-saved, this only stops accidental loss of the live screen).
  useEffect(() => {
    if (!hasStarted) return undefined;
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasStarted]);

  // Palette follows breakpoint crossings (mobile<->desktop resize)
  // without remounting or losing state.
  useEffect(() => {
    let wasWide = window.innerWidth >= 1024;
    const onResize = () => {
      const wide = window.innerWidth >= 1024;
      if (wide !== wasWide) { wasWide = wide; setIsPaletteOpen(wide); }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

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
  const currentQLang = currentQ?.partDVariant || questionLangOverrides[currentQ?.id] || globalLang;

  const toggleQuestionLang = (newLang) => {
    if (!currentQ?.id || currentQ.partDVariant) return;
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
    exitTestHistory(() => {
      if (onPauseAndExit) onPauseAndExit(session);
      else onClose();
    });
  };

  const formatOverallTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, '0')} : ${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  };

  // Compact timer-pill label (MM:SS under an hour, as in the design reference).
  const formatTimerPill = (seconds) => {
    const total = Math.max(0, seconds);
    const hours = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return hours > 0
      ? `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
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
    triggerNativeHaptic('tap');
    setReviewStatus(prev => ({
      ...prev,
      [currentQ.id]: true
    }));
    handleNext();
  };

  const handleSaveAndNext = () => {
    triggerNativeHaptic('tap');
    setReviewStatus(prev => {
      const updated = { ...prev };
      delete updated[currentQ.id];
      return updated;
    });
    handleNext();
  };

  const handleNext = () => {
    const maxIdx = sectionRanges ? sectionRanges[sectionIdx].end : questions.length - 1;
    if (currentIndex < maxIdx) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setVisitedStatus(prev => ({ ...prev, [questions[nextIdx].id]: true }));
    } else {
      // Last question (or last of the current sectional-timer section):
      // open the submit summary / Submit Section warning instead of a
      // dead Save & Next. Never submits directly.
      openFinishModal();
    }
  };

  const handlePrev = () => {
    const minIdx = sectionRanges ? sectionRanges[sectionIdx].start : 0;
    if (currentIndex > minIdx) {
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
    if (!start || showPauseModal || showConfirmSubmit || showSectionSubmit) return;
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
      if (showPauseModal || showConfirmSubmit || showSectionSubmit || showQuestionPaper || showInstructions) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); handleNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); handlePrev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleJumpToQuestion = (targetIdx) => {
    if (sectionRanges && (targetIdx < sectionRanges[sectionIdx].start || targetIdx > sectionRanges[sectionIdx].end)) {
      showReportToast('Sectional timer: you can move only within the current section. Other sections unlock when their time starts.');
      return;
    }
    setCurrentIndex(targetIdx);
    setVisitedStatus(prev => ({ ...prev, [questions[targetIdx].id]: true }));
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsPaletteOpen(false);
    }
  };

  const handleSectionTabClick = (sectionName) => {
    if (sectionRanges && !(sectionRanges[sectionIdx].sections || [sectionRanges[sectionIdx].section]).includes(sectionName)) {
      showReportToast(`Sectional timer running: ${sectionRanges[sectionIdx].section} only. ${sectionName} will open in its own time slot.`);
      return;
    }
    setActiveSectionFilter(sectionName);
    if (sectionName !== 'All Sections') {
      const sectionIndices = questions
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
      (questions || []).forEach((q) => {
        const userAns = answers[q.id];
        if (userAns === undefined) return;
        if (userAns === q.correctIndex) correctCount += 1;
        else wrongCount += 1;
      });
      const attemptedCount = correctCount + wrongCount;
      const score = computeTestScore({ ...test, questions }, answers).score;
      trackEvent('mock_complete', {
        exam: test.exam,
        test_id: test.id,
        test_title: test.title,
        questions_count: questions?.length,
        attempted_count: attemptedCount,
        correct_count: correctCount,
        score: Math.round(score * 100) / 100,
        accuracy: attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 1000) / 10 : 0,
        time_taken_seconds: (test.durationMinutes * 60) - timeLeft,
      });
    }
    removeSavedSession(test.id);
    setIsPaletteOpen(false);
    exitTestHistory(() => onSubmitTest({
      test: { ...test, questions, totalQuestions: questions.length, partDVariant: hasPartDChoice ? partDVariant : test.partDVariant },
      answers,
      confidence,
      reviewStatus,
      questionTimes,
      lang: globalLang,
      timeTakenSeconds: (test.durationMinutes * 60) - timeLeft
    }));
  };

  // Every Submit entry point routes here: in a sectional-timer test
  // the student submits the CURRENT section first (with a warning);
  // only the last section opens the final whole-test submit flow.
  const handleSubmitClick = () => {
    triggerNativeHaptic('tap');
    if (isSectionalTest && !isLastSection) {
      setShowSectionSubmit(true);
    } else {
      setShowConfirmSubmit(true);
    }
  };

  const currentSectionStats = (() => {
    if (!isSectionalTest) return null;
    const range = sectionRanges[sectionIdx];
    const rangeQuestions = questions.slice(range.start, range.end + 1);
    const answered = rangeQuestions.filter((q) => answers[q.id] !== undefined).length;
    const marked = rangeQuestions.filter((q) => reviewStatus[q.id]).length;
    return {
      name: range.section,
      total: rangeQuestions.length,
      answered,
      unanswered: rangeQuestions.length - answered,
      marked,
      nextName: sectionRanges[sectionIdx + 1]?.section,
      nextMinutes: sectionRanges[sectionIdx + 1]?.minutes,
    };
  })();

  // Distinct Testbook / TCS Palette States
  const answeredCount = Object.keys(answers).length;
  const markedOnlyCount = Object.keys(reviewStatus).filter(k => reviewStatus[k] && answers[k] === undefined).length;
  const answeredAndMarkedCount = Object.keys(reviewStatus).filter(k => reviewStatus[k] && answers[k] !== undefined).length;
  const unattemptedCount = Math.max(0, questions.length - answeredCount);
  const markedCount = markedOnlyCount + answeredAndMarkedCount;
  // "Review Unattempted / Marked" target inside the submit summary:
  // first such question the student can still open (in a sectional
  // test, only the current section is reachable).
  const reviewRangeStart = sectionRanges ? sectionRanges[sectionIdx].start : 0;
  const reviewRangeEnd = sectionRanges ? sectionRanges[sectionIdx].end : questions.length - 1;
  const firstUnattemptedIdx = questions.findIndex(
    (q, idx) => idx >= reviewRangeStart && idx <= reviewRangeEnd && answers[q.id] === undefined
  );
  const firstMarkedIdx = questions.findIndex(
    (q, idx) => idx >= reviewRangeStart && idx <= reviewRangeEnd && reviewStatus[q.id]
  );
  const reviewTarget = firstUnattemptedIdx >= 0
    ? { idx: firstUnattemptedIdx, label: 'Review Unattempted' }
    : firstMarkedIdx >= 0
      ? { idx: firstMarkedIdx, label: 'Review Marked' }
      : null;


  const stemFontClass =
    fontScale <= -1
      ? 'text-[15px] sm:text-base'
      : fontScale === 1
        ? 'text-[17px] sm:text-[19px]'
        : fontScale >= 2
          ? 'text-lg sm:text-[21px]'
          : 'text-base sm:text-[17px]';

  const optionFontClass =
    fontScale <= -1
      ? 'text-[13.5px] sm:text-sm'
      : fontScale === 1
        ? 'text-[15.5px] sm:text-[17px]'
        : fontScale >= 2
          ? 'text-[16.5px] sm:text-[18.5px]'
          : 'text-[14.5px] sm:text-[15.5px]';

  // Clean professional palette (reference design): plain circles —
  // blue = attempted, grey = unattempted (seen, no answer), white
  // with grey border = unseen, pink star badge = marked for review.
  // Sectional-timer tests: palette counts/grid show the CURRENT
  // section only (the only part the student can still open), so
  // Attempted + Unattempted + Unseen always adds up to that
  // section's question count. Marked (star) overlaps those three.
  const paletteQuestions = questions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q, idx }) =>
      isSectionalTest
        ? idx >= sectionRanges[sectionIdx].start && idx <= sectionRanges[sectionIdx].end
        : activeSectionFilter === 'All Sections' || q.section === activeSectionFilter
    );
  const paletteAttempted = paletteQuestions.filter(({ q }) => answers[q.id] !== undefined).length;
  const paletteVisited = Math.min(
    paletteQuestions.length,
    Math.max(paletteAttempted, paletteQuestions.filter(({ q }) => visitedStatus[q.id]).length)
  );
  const paletteUnattempted = Math.max(0, paletteVisited - paletteAttempted);
  const paletteUnseen = Math.max(0, paletteQuestions.length - paletteVisited);
  const paletteMarked = paletteQuestions.filter(({ q }) => reviewStatus[q.id]).length;
  const paletteProgress = paletteQuestions.length
    ? Math.round((paletteAttempted / paletteQuestions.length) * 100)
    : 0;

  const getQuestionStatus = (q) => {
    if (answers[q.id] !== undefined) return 'attempted';
    if (visitedStatus[q.id]) return 'unattempted';
    return 'unseen';
  };

  const renderStatusDot = (status) => {
    if (status === 'marked') return <Star aria-hidden="true" className="w-4 h-4 shrink-0 fill-[#F43F5E] text-[#F43F5E]" />;
    if (status === 'attempted') return <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full bg-[#2F80ED] shrink-0" />;
    if (status === 'unattempted') return <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full bg-[#808A94] shrink-0" />;
    return <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full bg-white dark:bg-transparent border border-[#B6BEC7] shrink-0" />;
  };

  const availableSections = test.sections || ['All Sections'];

  // Palette panel: Grid/List tabs, instructions, legend, section
  // progress, counts, circles/list, submit — clean reference layout.
  const renderPaletteContent = () => (
    <div className="flex flex-col flex-1 min-h-0 select-none">
      {/* Grid View / List View tabs */}
      <div className="flex items-stretch border-b border-[#E5E9EE] dark:border-[#252B3B] shrink-0" role="tablist" aria-label="Question palette view">
        {[['grid', 'Grid View'], ['list', 'List View']].map(([view, label]) => (
          <button
            key={view}
            type="button"
            role="tab"
            aria-selected={paletteView === view}
            onClick={() => setPaletteView(view)}
            className={`flex-1 min-h-[44px] text-sm cursor-pointer transition-colors ${
              paletteView === view
                ? 'font-bold text-[#111827] dark:text-white shadow-[inset_0_-2px_0_#111827] dark:shadow-[inset_0_-2px_0_#F8FAFC]'
                : 'font-medium text-[#8A94A6] dark:text-[#94A3B8] hover:text-[#334155] dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsPaletteOpen(false)}
          aria-label="Close question palette"
          className="lg:hidden min-w-[40px] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* View Instructions + Question Paper */}
      <div className="flex items-center gap-2 py-3 border-b border-[#E5E9EE] dark:border-[#252B3B] shrink-0">
        <button
          type="button"
          onClick={() => setShowInstructions(true)}
          className="flex items-center gap-2.5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] cursor-pointer min-h-[40px]"
        >
          <Info className="w-5 h-5 shrink-0" />
          <span>View Instructions</span>
        </button>
        <button
          type="button"
          onClick={() => setShowQuestionPaper(true)}
          className="ml-auto flex items-center gap-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-[#2F80ED] cursor-pointer min-h-[40px] px-1"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Paper</span>
        </button>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 py-4 text-[13px] font-medium text-[#1F2937] dark:text-[#E2E8F0] shrink-0">
        <span className="flex items-center gap-2.5">{renderStatusDot('marked')}Marked for Review</span>
        <span className="flex items-center gap-2.5">{renderStatusDot('unattempted')}Unattempted</span>
        <span className="flex items-center gap-2.5">{renderStatusDot('unseen')}Unseen</span>
        <span className="flex items-center gap-2.5">{renderStatusDot('attempted')}Attempted</span>
      </div>

      {/* Section name + progress */}
      <div className="shrink-0">
        <div className="text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] break-words leading-snug">
          {isSectionalTest
            ? `${sectionRanges[sectionIdx].section} (current section)`
            : activeSectionFilter === 'All Sections'
              ? (test.title || 'All Sections')
              : activeSectionFilter}
        </div>
        <div className="mt-2.5 h-[3px] rounded-full bg-[#E5E9EE] dark:bg-[#252B3B] overflow-hidden" aria-hidden="true">
          <div className="h-full rounded-full bg-[#2F80ED] transition-all" style={{ width: `${paletteProgress}%` }} />
        </div>
        <div className="flex items-center gap-5 py-3 text-[13px] font-semibold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
          <span className="flex items-center gap-1.5">{renderStatusDot('marked')}{paletteMarked}</span>
          <span className="flex items-center gap-1.5">{renderStatusDot('attempted')}{paletteAttempted}</span>
          <span className="flex items-center gap-1.5">{renderStatusDot('unattempted')}{paletteUnattempted}</span>
          <span className="flex items-center gap-1.5">{renderStatusDot('unseen')}{paletteUnseen}</span>
        </div>
        <p className="-mt-1 pb-2 text-[11px] text-[#8A94A6] dark:text-[#94A3B8]">
          Attempted + Unattempted + Unseen = {paletteQuestions.length} questions. Star-marked questions are counted in those three as well.
        </p>
      </div>

      {/* Grid / List */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain no-scrollbar">
        {paletteView === 'grid' ? (
          <div className="grid grid-cols-7 gap-x-1 gap-y-2.5 px-1 pb-2">
            {paletteQuestions.map(({ q, idx }) => {
              const status = getQuestionStatus(q);
              const isCurrent = idx === currentIndex;
              const isMarked = Boolean(reviewStatus[q.id]);
              const isLocked = sectionRanges && (idx < sectionRanges[sectionIdx].start || idx > sectionRanges[sectionIdx].end);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleJumpToQuestion(idx)}
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`Question ${idx + 1}, ${status}${isMarked ? ', marked for review' : ''}`}
                  title={`Question ${idx + 1} (${q.section})`}
                  className={`relative h-10 flex items-center justify-center cursor-pointer tabular-nums ${isLocked ? 'opacity-45 saturate-50' : ''}`}
                >
                  <span
                    className={`relative w-[34px] h-[34px] rounded-full flex items-center justify-center text-[13px] font-semibold ${
                      status === 'attempted'
                        ? 'bg-[#2F80ED] text-white rp-keep-white'
                        : status === 'unattempted'
                          ? 'bg-[#808A94] text-white rp-keep-white'
                          : 'bg-white dark:bg-transparent border-[1.5px] border-[#9AA5B1] dark:border-[#475569] text-[#111827] dark:text-[#E2E8F0]'
                    } ${isCurrent ? 'ring-2 ring-[#2F80ED] ring-offset-2 ring-offset-white dark:ring-offset-[#141822]' : ''}`}
                  >
                    {idx + 1}
                    {isMarked && (
                      <Star aria-hidden="true" className="absolute -bottom-1 -right-1 w-3.5 h-3.5 fill-[#F43F5E] text-[#F43F5E] drop-shadow-[0_0_1.5px_rgba(255,255,255,0.95)]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#EEF1F4] dark:divide-[#252B3B] pb-2">
            {paletteQuestions.map(({ q, idx }) => {
              const status = getQuestionStatus(q);
              const isCurrent = idx === currentIndex;
              const isMarked = Boolean(reviewStatus[q.id]);
              const isLocked = sectionRanges && (idx < sectionRanges[sectionIdx].start || idx > sectionRanges[sectionIdx].end);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleJumpToQuestion(idx)}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`w-full flex items-center gap-2.5 px-2 py-2.5 text-left cursor-pointer rounded-md ${isCurrent ? 'bg-[#EEF5FE] dark:bg-[#1B2230]' : 'hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230]'} ${isLocked ? 'opacity-45 saturate-50' : ''}`}
                >
                  <span className="w-11 shrink-0 text-sm font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">Q.{idx + 1}</span>
                  <span className="flex-1 min-w-0 truncate text-[13px] text-[#64748B] dark:text-[#94A3B8]">{q.section}</span>
                  {isMarked && <Star aria-hidden="true" className="w-3.5 h-3.5 shrink-0 fill-[#F43F5E] text-[#F43F5E]" />}
                  <span className={`shrink-0 text-xs font-semibold capitalize ${
                    status === 'attempted' ? 'text-[#2F80ED]' : status === 'unattempted' ? 'text-[#808A94]' : 'text-[#B6BEC7] dark:text-[#64748B]'
                  }`}>
                    {status}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="pt-3 pb-[env(safe-area-inset-bottom)] shrink-0 bg-white dark:bg-[#141822]">
        <button
          onClick={handleSubmitClick}
          className="w-full min-h-[50px] rounded-lg bg-[#7D9DAB] hover:bg-[#6E8C9A] text-white rp-keep-white font-bold text-sm tracking-[0.08em] uppercase transition-colors cursor-pointer"
        >
          {isSectionalTest && !isLastSection ? 'Submit Section' : 'Submit Test'}
        </button>
      </div>
    </div>
  );

  // -------------------------------------------------------------
  // PRE-TEST INSTRUCTIONS SCREEN
  // -------------------------------------------------------------
  if (!hasStarted) {
    const totalQuestions = questions?.length || 75;
    const maxMarks = test.maxMarks || 75.0;
    const posMarks = test.positiveMarks ?? 1.0;
    const negMarks = test.negativeMarks ?? 0.33;
    const isMts = test.examYear === 'ssc-mts-2025';
    const isCgl = test.examYear === 'ssc-cgl-tier2';
    const isChsl = test.examYear === 'ssc-chsl-2025';
    const isChsl2 = test.examYear === 'ssc-chsl-tier2';
    const isDpConstable = test.examYear === 'ssc-dp-constable-2025';
    const isSelectionPost = String(test.examYear || '').startsWith('ssc-selection-post-');
    const isStenographer = test.examYear === 'ssc-stenographer';
    const isSscJeCivil = String(test.examYear || '').startsWith('ssc-je-civil-') || String(test.examYear || '').startsWith('ssc-je-electrical-') || String(test.examYear || '').startsWith('ssc-je-mechanical-');

    return (
      <div className={`fixed inset-0 z-[70] ${cbtDark ? 'dark bg-[#0B0E14] text-[#F8FAFC]' : 'bg-[#F5F8FC] text-[#1C2733]'} flex flex-col justify-between overflow-y-auto overscroll-contain`}>
        {/* Header Bar (Distraction-Free Slate #181B22) */}
        <header className="bg-[#181B22] border-b border-[#2A303E] px-4 sm:px-8 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between shrink-0 text-white">
          <button
            onClick={() => exitTestHistory(onClose)}
            className="flex items-center gap-2 text-white font-bold text-sm cursor-pointer min-h-[40px] hover:text-[#FB923C] transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Your Tests</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#94A3B8] hidden sm:inline">
              TCS iON CBT Pattern
            </span>
            <button
              type="button"
              onClick={toggleExamTheme}
              title={cbtDark ? 'Switch to Hall Light Mode' : 'Switch to Cool Night Mode'}
              className="w-9 h-9 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white flex items-center justify-center cursor-pointer"
            >
              {cbtDark ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Instructions Card */}
        <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-8 flex flex-col justify-center">
          <div className="bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_8px_30px_rgba(16,42,67,0.06)] dark:shadow-none p-5 sm:p-7">
            <h1 className="text-[17px] sm:text-lg font-bold text-[#102A43] dark:text-[#F8FAFC] mb-2 leading-snug">
              {test.title}
            </h1>

            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#5B6B7C] dark:text-[#94A3B8] pb-4 border-b border-[#E1E9F1] dark:border-[#252B3B] mb-6">
              <span>Duration: <strong className="text-[#1C2733] dark:text-[#F8FAFC]">{test.durationMinutes} Mins.</strong></span>
              <span>Maximum Marks: <strong className="text-[#1C2733] dark:text-[#F8FAFC]">{maxMarks}</strong></span>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm text-[#1C2733] dark:text-[#E2E8F0] leading-relaxed font-normal">
              <div className="flex items-start gap-2.5">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>The test contains <strong>{totalQuestions} total questions</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>Each question has <strong>4 options</strong> out of which only one is correct.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>You have to finish the test in <strong>{test.durationMinutes} minutes</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>
                  {isChsl2 ? (
                    <>SSC CHSL Tier-II marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+3</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-1</strong> for each wrong answer. Merit is <strong>360</strong> (Section-I Maths + Reasoning 180 + Section-II English + General Awareness 180); Computer Knowledge and Typing/Skill are <strong>qualifying only</strong> and every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%). The English section is in English only, like the real exam; other sections can be switched between Hindi and English.{sectionTimers ? <> <strong>Sectional timer:</strong> Maths 30, Reasoning 30, English 40, General Awareness 20, Computer 15 minutes — each section locks when its time ends and unused time does not carry forward.</> : null}</>
                  ) : isChsl ? (
                    <>SSC CHSL Tier-I marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+2</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-0.50</strong> for each wrong answer. Tier-I is <strong>shortlisting only</strong> — final merit is decided in Tier-II (360 marks), with Computer Knowledge and Typing/Skill qualifying separately. The English section is in English only, like the real exam; other sections can be switched between Hindi and English.{sectionTimers ? <> <strong>Sectional timer (2026 pattern):</strong> English 15, General Intelligence 15, Quantitative Aptitude 15, General Awareness 15 minutes — each section locks when its time ends and unused time does not carry forward.</> : null}</>
                  ) : isCgl ? (
                    <>SSC CGL Tier-II marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+{posMarks}</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-{formatNegMarks(negMarks)}</strong> for each wrong answer. Paper-I merit is <strong>390</strong> (Section-I 180 + Section-II 210); Computer Knowledge is <strong>qualifying only</strong> and every section must be qualified separately. The English section is in English only, like the real exam; other sections can be switched between Hindi and English. DEST is a separate qualifying typing test.{sectionTimers ? <> <strong>Sectional timer:</strong> Maths 30, Reasoning 30, English 40, General Awareness 20, Computer 15 minutes — each section locks when its time ends and unused time does not carry forward.</> : null}</>
                  ) : isSelectionPost ? (
                    <>SSC Selection Post marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+2</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-0.50</strong> for each wrong answer. Part-A General Intelligence 25, Part-B General Awareness 25, Part-C Quantitative Aptitude 25, Part-D English Language 25 — 100 questions, 200 marks, 60 minutes. Part-D is in English only, like the real exam; other parts can be switched between Hindi and English.{sectionTimers ? <> <strong>Sectional timer (current pattern):</strong> 15 minutes per part — each part locks when its time ends and unused time does not carry forward. Phase-13 itself had a single 60-minute timer; this is the present pattern from Phase-14 onwards.</> : null}</>
                  ) : isSscJeCivil ? (
                    <>SSC JE {String(test.examYear || '').includes('electrical') ? 'Electrical' : String(test.examYear || '').includes('mechanical') ? 'Mechanical' : 'Civil'} marking: {String(test.examYear || '').endsWith('-p2') ? <><strong className="text-[#16A34A] dark:text-[#4ADE80]">+3</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-1</strong> for each wrong answer. Paper-II is 100 branch technical questions for 300 marks in 120 minutes and alone decides final merit.</> : <><strong className="text-[#16A34A] dark:text-[#4ADE80]">+1</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-0.25</strong> for each wrong answer. Paper-I is 200 questions for 200 marks in 120 minutes — Reasoning 50, General Awareness 50, Branch Technical 100 — with a single timer and no sectional split. Paper-I is qualifying only; Paper-II decides merit.</>} Hindi and English can be switched anytime. This is SSC JE, separate from RRB JE.</>
                  ) : isStenographer ? (
                    <>SSC Stenographer Grade C &amp; D marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+1</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-0.25</strong> for each wrong answer. Part-A General Intelligence &amp; Reasoning 50, Part-B General Awareness 50, Part-C English Language &amp; Comprehension 100 — 200 questions, 200 marks, 120 minutes. Part-C is in English only, like the real exam; Parts A–B can be switched between Hindi and English. Merit is the CBE score; the dictation skill test (Grade C 100 wpm / Grade D 80 wpm) is qualifying only.{sectionTimers ? <> <strong>Sectional timer:</strong> Part-A 30, Part-B 30, Part-C 60 minutes — each part locks when its time ends and unused time does not carry forward.</> : null}</>
                  ) : isDpConstable ? (
                    <>SSC Delhi Police Constable marking: <strong className="text-[#16A34A] dark:text-[#4ADE80]">+1</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-0.25</strong> for each wrong answer. Part-A General Knowledge &amp; Current Affairs 50, Part-B Reasoning 25, Part-C Numerical Ability 15, Part-D Computer Fundamentals 10 — 100 questions, 100 marks, 90 minutes. <strong>No sectional timer</strong> and no language lock: move between parts freely and switch Hindi/English anytime.</>
                  ) : isMts ? (
                    <>Session-I (Maths + Reasoning) is <strong>qualifying only — +3 for correct, no negative marking</strong>. Session-II (General Awareness + English) decides merit — <strong className="text-[#16A34A] dark:text-[#4ADE80]">+3</strong> for correct and <strong className="text-[#DC2626] dark:text-[#F87171]">-1</strong> for each wrong answer. The English section is in English only, like the real exam; other sections can be switched between Hindi and English.</>
                  ) : (
                    <>You will be awarded <strong className="text-[#16A34A] dark:text-[#4ADE80]">+{posMarks} mark</strong> for each correct answer and{' '}
                    <strong className="text-[#DC2626] dark:text-[#F87171]">-{formatNegMarks(negMarks)}</strong> will be deducted for each wrong answer.</>
                  )}
                </span>
              </div>
              {isSectionalTest && !(isChsl2 || isChsl || isCgl || isSelectionPost || isStenographer) && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#F5C6A8] dark:border-[#EA580C]/40 bg-[#FFF7ED] dark:bg-[#231912] px-3 py-2.5">
                  <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                  <span>
                    <strong>Sectional timer:</strong> each section has its own time —{' '}
                    {sectionRanges.map((r) => `${r.section} ${r.minutes} mins`).join(', ')}.
                    When a section's time ends (or you submit it), that section <strong>locks and you cannot return to it</strong>,
                    and its remaining time <strong>does not carry forward</strong> to the next section.
                  </span>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>There is no negative marking for the questions that you have not attempted.</span>
              </div>
              {hasPartDChoice && (
                <div className="flex items-start gap-2.5">
                  <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                  <span><strong>Part-D choice:</strong> English and Hindi are different question sets in SSC GD. Choose one below — it stays locked for this attempt, like the real exam. Parts A–C can still be switched between English and Hindi.</span>
                </div>
              )}
              <div className="flex items-start gap-2.5 pt-2 border-t border-[#E1E9F1] dark:border-[#252B3B] text-[#5B6B7C] dark:text-[#94A3B8] text-[11px] sm:text-xs">
                <span className="text-[#C24E0A] text-lg leading-none shrink-0">•</span>
                <span>
                  I have read all the instructions carefully and have understood them. I agree not to cheat or use unfair means in this examination. I understand that using unfair means of any sort for my own or someone else's advantage will lead to my immediate disqualification. The decision of RailwayPrep will be final in these matters and cannot be appealed.
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* Bottom Sticky Action Bar */}
        <footer className="sticky bottom-0 bg-white dark:bg-[#141822] border-t border-[#E1E9F1] dark:border-[#252B3B] px-4 sm:px-8 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shrink-0">
          <div className="max-w-3xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="w-full sm:w-auto flex-1 max-w-sm">
              <label className="text-[10px] text-[#5B6B7C] dark:text-[#94A3B8] font-bold block mb-1 uppercase tracking-wider">
                Choose your Default Language:
              </label>
              <div className="relative">
                <select
                  value={globalLang}
                  onChange={(e) => handleGlobalLangToggle(e.target.value)}
                  className="w-full min-h-[48px] bg-white dark:bg-[#1B2230] border border-[#D7E2EE] dark:border-[#2A3347] hover:border-[#EA580C] focus:border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC] font-semibold text-sm rounded-full px-4 cursor-pointer outline-none transition-colors appearance-none pr-9"
                >
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="en">English</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-[#5B6B7C] dark:text-[#94A3B8]">
                  ▼
                </div>
              </div>
            </div>

            {hasPartDChoice && (
              <div className="w-full sm:w-auto flex-1 max-w-sm">
                <label className="text-[10px] text-[#5B6B7C] dark:text-[#94A3B8] font-bold block mb-1 uppercase tracking-wider">
                  Choose Part-D Language (locked):
                </label>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Part-D language choice">
                  {[{ v: 'en', label: 'English' }, { v: 'hi', label: 'हिन्दी (Hindi)' }].map((opt) => (
                    <button
                      key={opt.v}
                      type="button"
                      aria-pressed={partDVariant === opt.v}
                      onClick={() => setPartDVariant(opt.v)}
                      className={`min-h-[48px] px-3 rounded-full border-2 text-sm font-bold cursor-pointer transition-colors ${partDVariant === opt.v ? 'bg-[#EA580C] border-[#EA580C] text-white' : 'bg-white dark:bg-[#1B2230] border-[#D7E2EE] dark:border-[#2A3347] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C]'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                trackEvent('mock_start', {
                  exam: test.exam,
                  test_id: test.id,
                  test_title: test.title,
                  questions_count: questions?.length,
                  duration_minutes: test.durationMinutes,
                });
                setHasStarted(true);
              }}
              className="w-full sm:w-auto min-h-[48px] px-7 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1 sm:mt-4"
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
  // ACTIVE CBT EXAM INTERFACE (TCS Option 2 Final + Mobile Slider)
  // -------------------------------------------------------------
  return (
    <div className={`fixed inset-0 z-[70] ${cbtDark ? 'dark bg-[#0B0E14] text-[#F8FAFC]' : 'bg-[#F5F8FC] text-[#1C2733]'} flex flex-col overflow-hidden overflow-x-clip max-w-full touch-pan-y select-none`}>
      {/* 1. DISTRACTION-FREE DARK SLATE TOP BAR (#181B22) */}
      <header className="bg-[#181B22] border-b border-[#2A303E] px-2.5 sm:px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 z-30 text-white">
        
        {/* Left: Pause + RP Badge + Title + Monospace Timer & Auto-saved */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={handleTriggerPause}
            aria-label="Pause and save test"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#323949] bg-[#242936] hover:bg-[#2F3647] flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
            title="Pause & Save Test"
          >
            <Pause className="w-4 h-4 fill-current" />
          </button>
          <span aria-hidden="true" className="hidden sm:flex w-9 h-9 rounded-xl bg-[#EA580C] text-white text-xs font-extrabold items-center justify-center shrink-0">RP</span>

          <div className="min-w-0 shrink hidden lg:block">
            <div className="text-sm font-bold text-white truncate max-w-xs xl:max-w-md leading-tight">
              {test.title}
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate max-w-xs xl:max-w-md">
              {test.exam || 'RailwayPrep Mock Test'}
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 min-w-[78px] h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-[#242936] border border-[#323949] text-white font-mono font-bold text-xs sm:text-sm tabular-nums whitespace-nowrap shrink-0" aria-label="Time remaining">
            <Clock className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
            <span>{sectionRanges ? <span className="hidden min-[480px]:inline">{({ 'Mathematical Abilities': 'Maths', 'Quantitative Aptitude': 'Maths', 'Reasoning and General Intelligence': 'Reasoning', 'General Intelligence': 'Reasoning', 'English Language and Comprehension': 'English', 'English Language': 'English', 'General Awareness': 'GA', 'Computer Knowledge': 'Computer' }[sectionRanges[sectionIdx].section] || sectionRanges[sectionIdx].section)} • </span> : null}{formatTimerPill(timeLeft)}</span>
            <span className="hidden min-[480px]:inline-flex items-center gap-1 ml-1 pl-1.5 border-l border-[#374054] font-sans text-[10px] font-semibold text-[#4ADE80]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="hidden sm:inline">Auto-saved</span>
            </span>
          </div>
        </div>

        {/* Right: Font Zoom [A- / A+] + Lang [E | अ] + Theme + Fullscreen + Palette + Submit */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center rounded-full bg-[#242936] border border-[#323949] p-0.5 text-[11px] font-bold" role="group" aria-label="Question text size">
            <button
              type="button"
              onClick={() => adjustFontScale(-1)}
              disabled={fontScale <= -1}
              aria-label="Decrease question text size"
              title="Smaller text"
              className="h-8 px-2 rounded-full hover:bg-[#2F3647] disabled:opacity-40 text-white cursor-pointer transition-colors"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => adjustFontScale(1)}
              disabled={fontScale >= 2}
              aria-label="Increase question text size"
              title="Larger text"
              className="h-8 px-2 rounded-full hover:bg-[#2F3647] disabled:opacity-40 text-white cursor-pointer transition-colors"
            >
              A+
            </button>
          </div>

          <button
            onClick={() => handleGlobalLangToggle(globalLang === 'hi' ? 'en' : 'hi')}
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer text-white"
            title="Toggle Test Language"
          >
            <span className={globalLang === 'en' ? 'text-[#FB923C] font-bold underline underline-offset-2' : 'text-[#94A3B8]'}>E</span>
            <span className="text-[#475569]">|</span>
            <span className={globalLang === 'hi' ? 'text-[#FB923C] font-bold underline underline-offset-2' : 'text-[#94A3B8]'}>अ</span>
          </button>

          <button
            type="button"
            onClick={toggleExamTheme}
            aria-label={cbtDark ? 'Switch to Hall Light Mode' : 'Switch to Cool Night Mode'}
            title={cbtDark ? 'Switch to Hall Light Mode' : 'Switch to Cool Night Mode'}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-[#323949] bg-[#242936] hover:bg-[#2F3647] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {cbtDark ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleFullScreen}
            title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
            className="hidden lg:flex h-10 w-10 items-center justify-center rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setIsPaletteOpen(!isPaletteOpen)}
            className={`h-9 sm:h-10 px-2.5 sm:px-3 rounded-full border transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 ${
              isPaletteOpen
                ? 'bg-[#EA580C]/20 text-white border-[#EA580C]'
                : 'bg-[#242936] text-white border-[#323949] hover:bg-[#2F3647]'
            }`}
            title="Toggle Question Palette"
            aria-label="Toggle Question Palette"
            aria-expanded={isPaletteOpen}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="text-[11px] sm:text-xs font-bold tabular-nums">
              {answeredCount}/{questions.length}
            </span>
          </button>

          <button
            onClick={handleSubmitClick}
            className="h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs sm:text-[13px] font-bold transition-colors cursor-pointer shrink-0"
            title={isSectionalTest && !isLastSection ? 'Submit this section and move to the next section' : 'Submit test'}
          >
            Submit
          </button>
        </div>
      </header>

      {/* 2. SECTIONS BAR */}
      <div className="bg-white dark:bg-[#141822] border-b border-[#E1E9F1] dark:border-[#252B3B] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex flex-1 min-w-0 items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <span className="sr-only">Sections</span>
          <div className="flex items-center gap-1.5 shrink-0">
            {availableSections.map((sec) => {
              const totalSec = sec === 'All Sections' 
                ? questions.length 
                : (test.sectionDistribution?.[sec] || questions.filter(q => q.section === sec).length);
              const ansSec = sec === 'All Sections'
                ? answeredCount
                : questions.filter(q => q.section === sec && answers[q.id] !== undefined).length;
              const isSelected = activeSectionFilter === sec;
              const isCurrentActive = currentQ?.section === sec;
              const isLockedSection = isSectionalTest && sec !== 'All Sections'
                && !(sectionRanges[sectionIdx].sections || [sectionRanges[sectionIdx].section]).includes(sec);
              return (
                <button
                  key={sec}
                  onClick={() => handleSectionTabClick(sec)}
                  aria-disabled={isLockedSection || undefined}
                  className={`min-h-[38px] px-3.5 rounded-full text-[13px] whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer border ${isLockedSection ? 'opacity-55 ' : ''}${
                    isSelected
                      ? 'bg-[#102A43] dark:bg-[#EA580C] text-white border-[#102A43] dark:border-[#EA580C] font-bold'
                      : isCurrentActive
                      ? 'bg-white dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] border-[#102A43] dark:border-[#FB923C] font-bold'
                      : 'bg-[#EEF4FB] dark:bg-[#1B2230] hover:bg-[#E1E9F1] dark:hover:bg-[#252B3B] text-[#5B6B7C] dark:text-[#94A3B8] border-transparent font-semibold'
                  }`}
                  title={`Click to switch to ${sec}`}
                >
                  {isLockedSection && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                  <span>{sec === 'All Sections' ? 'All' : sec.replace('General ', '')}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-white dark:bg-[#141822] text-[#102A43] dark:text-[#E2E8F0]'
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
          {isSectionalTest && (
            <button
              onClick={handleSubmitClick}
              className="min-h-[38px] px-3 sm:px-4 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs sm:text-[13px] font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
              title={isLastSection ? 'Submit the full test' : 'Finish this section and move to the next section'}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isLastSection ? 'Submit Test' : 'Submit Section'}</span>
            </button>
          )}
          <button
            onClick={() => setShowQuestionPaper(true)}
            className="text-[#102A43] dark:text-[#E2E8F0] font-semibold hover:text-[#C24E0A] dark:hover:text-[#FB923C] flex items-center gap-1 cursor-pointer min-h-[38px] px-1"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Paper</span>
          </button>
          <span className="text-[#CBD5E1] dark:text-[#334155] hidden md:inline">•</span>
          <button
            onClick={() => setShowInstructions(true)}
            className="text-[#102A43] dark:text-[#E2E8F0] font-semibold hover:text-[#C24E0A] dark:hover:text-[#FB923C] flex items-center gap-1 cursor-pointer min-h-[38px] px-1"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Instructions</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN WORKSPACE: Dynamic Full-Width Question View + Collapsible Right Palette */}
      <div className="flex-1 flex overflow-hidden overflow-x-clip max-w-full relative">

        {/* LEFT COLUMN: Scrollable Question Area above Fixed Action Footer */}
        <div className="flex-1 min-w-0 max-w-full flex flex-col overflow-hidden overflow-x-clip bg-[#F5F8FC] dark:bg-[#0B0E14] text-[#1C2733] dark:text-[#F8FAFC]">
          <main
            ref={mainScrollRef}
            className="flex-1 min-w-0 max-w-full overflow-y-auto overflow-x-hidden overscroll-contain p-3 pb-6 sm:p-5 sm:pb-6 touch-pan-y"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="w-full max-w-4xl mx-auto min-w-0 overflow-x-hidden shrink-0">
              {/* SUBHEADER: Question X of Y | Timer | +1 -0.33 | View in Language | Report | Bookmark */}
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 mb-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <h2 className="text-[15px] sm:text-base font-bold text-[#102A43] dark:text-[#F8FAFC] tabular-nums whitespace-nowrap">
                    Question {currentIndex + 1} of {questions.length}
                  </h2>

                  <div className="flex items-center justify-center gap-1 min-w-[60px] h-7 sm:h-8 px-2 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] font-mono text-xs font-semibold text-[#5B6B7C] dark:text-[#94A3B8] tabular-nums" title="Time spent on this question">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatQuestionTime(questionTimes[currentQ.id])}</span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono font-bold text-xs">
                    <span className="min-w-[40px] text-center px-2 py-0.5 rounded-full bg-[#DFF2E4] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] tabular-nums" title="Marks for a correct answer">
                      +{test.positiveMarks}
                    </span>
                    <span className="min-w-[46px] text-center px-2 py-0.5 rounded-full bg-[#FBE3E0] dark:bg-[#DC2626]/20 text-[#DC2626] dark:text-[#F87171] tabular-nums" title="Marks deducted for a wrong answer">
                      {currentQ.session === 1 ? 'No negative' : `-${formatNegMarks(test.negativeMarks)}`}
                    </span>
                    {currentQ._replacement && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] dark:bg-[#EA580C]/20 text-[#B34700] dark:text-[#FB923C] border border-[#F5C6A8] dark:border-[#EA580C]/40 font-sans font-bold whitespace-nowrap" title="Original question was missing from the source paper; this is a labelled practice question on the same topic">
                        Practice Replacement
                      </span>
                    )}
                  </div>
                </div>

                {/* Right Controls: one-tap language toggle + Report + Bookmark.
                    ml-auto keeps this group right-aligned even when it wraps
                    to its own row on mobile. */}
                <div className="ml-auto flex items-center gap-1.5 text-[#5B6B7C] dark:text-[#94A3B8]">
                  <button
                    type="button"
                    aria-label={currentQ.partDVariant ? 'Language locked for this section' : (globalLang === 'hi' ? 'Switch test to English' : 'Switch test to Hindi')}
                    disabled={Boolean(currentQ.partDVariant)}
                    title={currentQ.partDVariant ? ((test.examYear === 'ssc-mts-2025' || test.examYear === 'ssc-cgl-tier1-2026' || test.examYear === 'ssc-cgl-tier2' || test.examYear === 'ssc-chsl-2025' || test.examYear === 'ssc-chsl-tier2' || String(test.examYear || '').startsWith('ssc-selection-post-') || test.examYear === 'ssc-stenographer' || test.examYear === 'ssc-si-p1' || test.examYear === 'ssc-si-p2') ? 'English section is in English only, like the real exam' : 'Part-D language is locked for this attempt') : (globalLang === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें')}
                    onClick={() => handleGlobalLangToggle(globalLang === 'hi' ? 'en' : 'hi')}
                    className="h-9 px-3 rounded-full bg-white dark:bg-[#141822] border border-[#D7E2EE] dark:border-[#252B3B] hover:border-[#EA580C] focus-visible:border-[#EA580C] text-xs font-bold cursor-pointer outline-none transition-colors text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
                    {currentQ.partDVariant
                      ? (currentQLang === 'hi' ? 'हिन्दी' : 'English')
                      : (globalLang === 'hi' ? 'English' : 'हिन्दी')}
                  </button>

                  <button
                    type="button"
                    aria-label="Report this question"
                    title="Report question"
                    onClick={() => showReportToast('This question has been marked for reporting and verification.')}
                    className="w-9 h-9 rounded-full hover:bg-[#FFF3EC] dark:hover:bg-[#EA580C]/15 hover:text-[#C24E0A] transition-colors flex items-center justify-center cursor-pointer"
                  >
                    <AlertTriangle className="w-[17px] h-[17px]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Bookmark this question"
                    aria-pressed={!!reviewStatus[currentQ.id]}
                    title="Bookmark question"
                    onClick={() => {
                      const next = !reviewStatus[currentQ.id];
                      setReviewStatus(prev => ({ ...prev, [currentQ.id]: next }));
                      try {
                        const key = 'railwayprep_bookmarks_v1';
                        const map = JSON.parse(localStorage.getItem(key) || '{}');
                        const bk = `${test.id}::${currentQ.id}`;
                        if (next) map[bk] = { id: bk, testId: test.id, testTitle: test.title, exam: test.exam || null, question: currentQ, savedAt: Date.now() };
                        else delete map[bk];
                        localStorage.setItem(key, JSON.stringify(map));
                      } catch {}
                      showReportToast(next ? 'Question bookmarked for revision.' : 'Bookmark removed.');
                    }}
                    className={`w-9 h-9 rounded-full transition-colors flex items-center justify-center cursor-pointer ${
                      reviewStatus[currentQ.id]
                        ? 'bg-[#FFF3EC] dark:bg-[#EA580C]/20 text-[#C24E0A]'
                        : 'hover:bg-[#EEF4FB] dark:hover:bg-[#1B2230] hover:text-[#C24E0A]'
                    }`}
                  >
                    <Bookmark className={`w-[18px] h-[18px] ${reviewStatus[currentQ.id] ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              {/* STRICT SINGLE-LANGUAGE QUESTION CONTENT */}
              <div className="mb-3.5 bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_8px_30px_rgba(16,42,67,0.05)] dark:shadow-none p-4 sm:p-6 min-w-0 break-words [overflow-wrap:anywhere]">
                <QuestionContentRenderer
                  text={currentQ.question[currentQLang] || currentQ.question['en'] || currentQ.question['hi']}
                  image={getQuestionImage(currentQ, currentQLang)}
                  imageCaption={currentQ._replacement ? 'Practice question figure — tap to zoom · select your answer from the options below' : 'Question figure — tap to zoom · select your answer from the options below'}
                  className={`${stemFontClass} font-medium leading-relaxed text-[#102A43] dark:text-[#F8FAFC]`}
                />
              </div>

              {/* STRICT SINGLE-LANGUAGE 4 OPTION CARDS */}
              <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-[#5B6B7C] dark:text-[#94A3B8]">Select your answer</p>
              <div className="space-y-2.5 sm:space-y-3">
                {getOptionsList(currentQ, currentQLang).map((optText, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  return (
                    <button
                      type="button"
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      aria-pressed={isSelected}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-2xl border-2 transition-colors cursor-pointer flex items-center gap-3.5 select-none min-h-[58px] sm:min-h-[64px] min-w-0 ${
                        isSelected
                          ? 'bg-[#FFF3EC] dark:bg-[#EA580C]/15 border-[#EA580C] text-[#102A43] dark:text-white'
                          : 'bg-white dark:bg-[#141822] border-[#D7E2EE] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:bg-[#F5F8FC] dark:hover:bg-[#1B2230] hover:border-[#B9C9DA] dark:hover:border-[#364156]'
                      }`}
                    >
                      <span aria-hidden="true" className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#EA580C] text-white' : 'bg-[#EEF4FB] dark:bg-[#1B2230] text-[#102A43] dark:text-[#E2E8F0]'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </span>

                      <span className={`${optionFontClass} leading-relaxed min-w-0 break-words [overflow-wrap:anywhere] ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                        <OptionContentRenderer value={optText} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* UNCLIPPED CONFIDENCE BAR */}
              <div data-no-swipe className="mt-3.5 bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span className="text-xs sm:text-sm font-semibold text-[#5B6B7C] dark:text-[#94A3B8]">Confidence</span>
                <div className="inline-flex rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] p-1" role="group" aria-label="Mark confidence for this question">
                  <button
                    type="button"
                    onClick={() => handleSetConfidence('sure')}
                    aria-pressed={confidence[currentQ.id] === 'sure'}
                    className={`min-h-[38px] min-w-[74px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      confidence[currentQ.id] === 'sure'
                        ? 'bg-[#102A43] dark:bg-[#16A34A] text-white'
                        : 'bg-transparent text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white'
                    }`}
                  >
                    Sure
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetConfidence('guess')}
                    aria-pressed={confidence[currentQ.id] === 'guess'}
                    className={`min-h-[38px] min-w-[74px] px-4 sm:px-5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      confidence[currentQ.id] === 'guess'
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-transparent text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white'
                    }`}
                  >
                    Guess
                  </button>
                </div>
                {showConfidenceHint && (
                  <span className="w-full text-[11px] leading-4 text-[#5B6B7C] dark:text-[#94A3B8]">
                    Optional — your result will show whether guessing helps or hurts your score.
                  </span>
                )}
              </div>

              {showSwipeHint && (
                <div className="mt-3 sticky bottom-2 z-10 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#EEF4FB] dark:bg-[#1B2230] border border-[#E1E9F1] dark:border-[#252B3B] shadow-[0_6px_18px_rgba(16,42,67,0.14)] text-xs text-[#102A43] dark:text-[#E2E8F0]">
                  <span>Swipe left or right to move between questions.</span>
                  <button type="button" onClick={dismissSwipeHint} className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline cursor-pointer shrink-0 min-h-[40px] px-3 rounded-full bg-white dark:bg-[#141822] border border-[#F5C6A8] dark:border-[#EA580C]/40">
                    Got it
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* PINNED BOTTOM ACTION BAR */}
          <footer data-no-swipe className="shrink-0 z-20 px-2.5 sm:px-5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] bg-[#F5F8FC] dark:bg-[#0B0E14] border-t border-[#E1E9F1] dark:border-[#252B3B]">
            <div className="w-full max-w-4xl mx-auto px-2 py-2 bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-2xl shadow-[0_-4px_20px_rgba(16,42,67,0.06)] dark:shadow-none flex items-center justify-between gap-1.5 sm:gap-2">
              <button
                onClick={handleMarkForReviewAndNext}
                className="min-h-[44px] sm:min-h-[46px] px-2.5 sm:px-4 rounded-full border border-[#7C3AED]/40 dark:border-[#7C3AED]/60 bg-white dark:bg-[#1B2230] hover:bg-[#7C3AED]/10 text-[#6D28D9] dark:text-[#C4B5FD] font-bold text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer"
              >
                {isFinishBoundary ? (
                  <span>Mark &amp; Finish</span>
                ) : (
                  <>Mark<span className="hidden sm:inline"> for Review</span><span className="sm:hidden"> &amp; Next</span></>
                )}
              </button>

              {/* TCS order: Mark & Next | Clear Response | Previous | Save & Next */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={handleClearResponse}
                  className="min-h-[44px] sm:min-h-[46px] px-2.5 sm:px-4 rounded-full border border-[#D7E2EE] dark:border-[#2A3347] bg-white dark:bg-[#1B2230] hover:bg-[#EEF4FB] dark:hover:bg-[#252B3B] text-[#5B6B7C] dark:text-[#94A3B8] font-bold text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer"
                >
                  Clear
                </button>

                <button
                  onClick={handlePrev}
                  disabled={currentIndex === (sectionRanges ? sectionRanges[sectionIdx].start : 0)}
                  className="flex min-h-[44px] sm:min-h-[46px] px-2.5 sm:px-4 rounded-full border border-[#D7E2EE] dark:border-[#2A3347] bg-white dark:bg-[#1B2230] hover:bg-[#EEF4FB] dark:hover:bg-[#252B3B] disabled:opacity-40 text-xs sm:text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] items-center gap-0.5 sm:gap-1 whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
              </div>

              <button
                onClick={handleSaveAndNext}
                className="min-h-[44px] sm:min-h-[46px] flex-1 min-w-0 sm:flex-none px-3 sm:px-8 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs sm:text-sm whitespace-nowrap transition-colors cursor-pointer flex items-center justify-center gap-1"
              >
                <span>{isFinishBoundary ? 'Save & Finish' : 'Save & Next'}</span>
                {!isFinishBoundary && <ChevronRight className="w-4 h-4 hidden sm:inline" />}
              </button>
            </div>
          </footer>
        </div>

        {/* TCS-style slim expand arrow: the way back to the palette when
            it is closed (header grid button is the second way). */}
        {!isPaletteOpen && (
          <button
            type="button"
            onClick={() => setIsPaletteOpen(true)}
            aria-label="Open question palette"
            title="Open palette"
            data-no-swipe
            className="fixed right-0 top-1/2 -translate-y-1/2 z-30 w-7 h-14 rounded-l-lg bg-[#0F172A] hover:bg-[#1E293B] text-white rp-keep-white border border-r-0 border-[#323949] shadow-[-4px_4px_14px_rgba(15,23,42,0.28)] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-[#FB923C] shrink-0" />
          </button>
        )}

        {/* RIGHT PALETTE PANEL (TCS style: desktop side panel, mobile drawer) */}
        <aside
          className={`
            fixed lg:relative top-0 right-0 bottom-0 z-40
            w-[min(21rem,82vw)] sm:w-88 lg:w-80 shrink-0
            bg-white dark:bg-[#141822] border-l border-[#E1E9F1] dark:border-[#252B3B]
            p-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] lg:pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] lg:pb-3.5
            flex flex-col justify-between
            transition-transform duration-300 ease-in-out shadow-[-8px_0_30px_rgba(11,14,20,0.25)] lg:shadow-none
            ${isPaletteOpen ? 'translate-x-0' : 'translate-x-full lg:hidden'}
          `}
        >
          {/* TCS-style small collapse arrow on the panel's left edge */}
          {isPaletteOpen && (
            <button
              type="button"
              onClick={() => setIsPaletteOpen(false)}
              aria-label="Collapse question palette"
              title="Collapse palette"
              className="absolute -left-7 top-1/2 -translate-y-1/2 w-7 h-14 rounded-l-lg bg-[#0F172A] hover:bg-[#1E293B] text-white rp-keep-white border border-r-0 border-[#323949] shadow-[-4px_4px_14px_rgba(15,23,42,0.28)] flex items-center justify-center cursor-pointer transition-colors z-10"
            >
              <ChevronRight className="w-4 h-4 text-[#FB923C] shrink-0" />
            </button>
          )}

          {renderPaletteContent()}
        </aside>

        {/* Mobile Backdrop Overlay */}
        {isPaletteOpen && !isDesktopViewport && (
          <div 
            onClick={() => setIsPaletteOpen(false)}
            className="fixed inset-0 bg-[#0B0E14]/65 backdrop-blur-[2px] z-30 lg:hidden"
          />
        )}
      </div>

      {reportToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[75] w-[calc(100%-2rem)] max-w-md flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#181B22] border border-[#2A303E] text-white text-sm font-medium shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
        >
          <CheckCircle className="w-5 h-5 text-[#22C55E] shrink-0" />
          <span className="flex-1 leading-snug">{reportToast}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setReportToast('')}
            className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* PAUSE & EXIT CONFIRMATION MODAL */}
      {/* ------------------------------------------------------------- */}
      {showPauseModal && (
        <div className="fixed inset-0 z-[80] bg-[#0B0E14]/70 backdrop-blur-[2px] flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_16px_48px_rgba(16,42,67,0.18)] max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 text-center my-auto">
            <div className="w-12 h-12 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] flex items-center justify-center mx-auto mb-3">
              <Pause className="w-5 h-5 fill-current" />
            </div>
            <h3 className="text-lg font-bold text-[#102A43] dark:text-[#F8FAFC]">Test Paused — Progress Saved</h3>
            <p className="text-xs text-[#5B6B7C] dark:text-[#94A3B8] mt-2 leading-relaxed">
              Your answers and remaining time have been saved. You can resume this test from question {currentIndex + 1} at any time from the homepage or the test series section.
            </p>

            <div className="grid grid-cols-2 gap-3 my-4 p-3.5 rounded-2xl bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#E1E9F1] dark:border-[#252B3B] text-xs text-center">
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[11px]">Questions answered</div>
                <div className="text-[#16A34A] dark:text-[#4ADE80] font-bold mt-0.5">{answeredCount} / {questions.length}</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[11px]">Time remaining</div>
                <div className="text-[#C24E0A] dark:text-[#FB923C] font-bold font-mono mt-0.5">{formatOverallTime(timeLeft)}</div>
              </div>
            </div>

            <div className="space-y-2 mt-5">
              <button
                onClick={() => {
                  setIsPaused(false);
                  setShowPauseModal(false);
                }}
                className="w-full min-h-[48px] rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Resume Test
              </button>
              <button
                onClick={handleConfirmSaveAndExit}
                className="w-full min-h-[48px] rounded-full bg-white dark:bg-[#1B2230] hover:bg-[#EEF4FB] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm border border-[#D7E2EE] dark:border-[#2A3347] transition-colors cursor-pointer"
              >
                Save and Exit to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* SECTION SUBMIT WARNING MODAL (sectional-timer tests) */}
      {/* ------------------------------------------------------------- */}
      {showSectionSubmit && currentSectionStats && (
        <div className="fixed inset-0 z-[80] bg-[#0B0E14]/70 backdrop-blur-[2px] flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div role="alertdialog" aria-modal="true" aria-labelledby="section-submit-title" className="bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_16px_48px_rgba(16,42,67,0.18)] max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 my-auto">
            <div className="w-12 h-12 rounded-full bg-[#FFF1E6] dark:bg-[#2A1D12] text-[#C24E0A] dark:text-[#FB923C] flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 id="section-submit-title" className="text-lg font-bold text-center text-[#102A43] dark:text-[#F8FAFC]">Submit this section?</h3>
            <p className="text-xs text-center text-[#5B6B7C] dark:text-[#94A3B8] mt-1">
              You are about to finish <strong className="text-[#102A43] dark:text-[#F8FAFC]">{currentSectionStats.name}</strong> and move to <strong className="text-[#102A43] dark:text-[#F8FAFC]">{currentSectionStats.nextName}</strong>.
            </p>

            <div className="grid grid-cols-2 gap-2 my-4 p-3.5 rounded-2xl bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#E1E9F1] dark:border-[#252B3B] text-xs text-center">
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Answered in this section</div>
                <div className="text-[#16A34A] dark:text-[#4ADE80] font-bold mt-0.5 tabular-nums">{currentSectionStats.answered} / {currentSectionStats.total} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Unanswered</div>
                <div className="text-[#DC2626] dark:text-[#F87171] font-bold mt-0.5 tabular-nums">{currentSectionStats.unanswered} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Marked for Review</div>
                <div className="text-[#7C3AED] dark:text-[#C4B5FD] font-bold mt-0.5 tabular-nums">{currentSectionStats.marked} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Time left in section</div>
                <div className="text-[#C24E0A] dark:text-[#FB923C] font-bold mt-0.5 font-mono tabular-nums">{formatOverallTime(timeLeft)}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#FDBA74] dark:border-[#7C4A1E] bg-[#FFF7ED] dark:bg-[#221709] p-3.5 text-xs leading-relaxed text-[#7C4A1E] dark:text-[#FDBA74] space-y-1.5">
              <p>• After submitting, you <strong>cannot come back</strong> to this section and answers cannot be changed.</p>
              <p>• The remaining <strong>{formatOverallTime(timeLeft)}</strong> will end here — it will <strong>not carry forward</strong> to the next section.</p>
              <p>• {currentSectionStats.nextName} will start with its own full <strong>{currentSectionStats.nextMinutes} minutes</strong>.</p>
              {globalLang === 'hi' && (
                <p className="pt-1 border-t border-[#FDBA74]/60 dark:border-[#7C4A1E]">ध्यान दें: सेक्शन सबमिट करने के बाद आप इस सेक्शन में वापस नहीं आ सकेंगे और बचा हुआ समय अगले सेक्शन में नहीं जुड़ेगा।</p>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowSectionSubmit(false)}
                className="flex-1 min-h-[48px] rounded-full bg-white dark:bg-[#1B2230] hover:bg-[#EEF4FB] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm border border-[#D7E2EE] dark:border-[#2A3347] cursor-pointer"
              >
                Stay in Section
              </button>
              <button
                onClick={() => advanceToNextSection('manual')}
                className="flex-1 min-h-[48px] px-2 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer"
              >
                Submit &amp; Next Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* FINAL SUBMIT CONFIRMATION MODAL */}
      {/* ------------------------------------------------------------- */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-[80] bg-[#0B0E14]/70 backdrop-blur-[2px] flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_16px_48px_rgba(16,42,67,0.18)] max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-5 text-center my-auto">
            <div className="w-12 h-12 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#102A43] dark:text-[#F8FAFC]">Submit this test?</h3>
            <p className="text-xs text-[#5B6B7C] dark:text-[#94A3B8] mt-1">
              Please confirm that you are ready to submit your answers for evaluation.
            </p>

            {/* Quick summary grid */}
            <div className="grid grid-cols-2 gap-2 my-4 p-3.5 rounded-2xl bg-[#F5F8FC] dark:bg-[#0B0E14] border border-[#E1E9F1] dark:border-[#252B3B] text-xs">
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Attempted</div>
                <div className="text-[#16A34A] dark:text-[#4ADE80] font-bold mt-0.5 tabular-nums">{answeredCount} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Unattempted</div>
                <div className="text-[#DC2626] dark:text-[#F87171] font-bold mt-0.5 tabular-nums">{unattemptedCount} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Marked for Review</div>
                <div className="text-[#7C3AED] dark:text-[#C4B5FD] font-bold mt-0.5 tabular-nums">{markedCount} Qs</div>
              </div>
              <div>
                <div className="text-[#5B6B7C] dark:text-[#94A3B8] text-[10px]">Time Left</div>
                <div className="text-[#C24E0A] dark:text-[#FB923C] font-bold mt-0.5 font-mono">{formatOverallTime(timeLeft)}</div>
              </div>
            </div>

            {(unattemptedCount > 0 || markedCount > 0) && (
              <div className="rounded-2xl border border-[#FDBA74] dark:border-[#7C4A1E] bg-[#FFF7ED] dark:bg-[#221709] p-3.5 mb-3 text-xs leading-relaxed text-[#7C4A1E] dark:text-[#FDBA74] text-left">
                <p>
                  <strong>Please check before submitting:</strong>{' '}
                  {unattemptedCount > 0 && (
                    <>{unattemptedCount} question{unattemptedCount === 1 ? ' is' : 's are'} still unattempted</>
                  )}
                  {unattemptedCount > 0 && markedCount > 0 && ' and '}
                  {markedCount > 0 && (
                    <>{markedCount} question{markedCount === 1 ? ' is' : 's are'} marked for review</>
                  )}
                  . Once submitted, answers cannot be changed.
                </p>
              </div>
            )}

            {reviewTarget && (
              <button
                onClick={() => {
                  setShowConfirmSubmit(false);
                  handleJumpToQuestion(reviewTarget.idx);
                }}
                className="w-full min-h-[48px] mb-2 rounded-full bg-[#FFF3EC] dark:bg-[#EA580C]/15 hover:bg-[#FFE7D6] dark:hover:bg-[#EA580C]/25 text-[#B34700] dark:text-[#FB923C] font-bold text-sm border border-[#F5C6A8] dark:border-[#EA580C]/40 cursor-pointer"
              >
                {reviewTarget.label} (Q.{reviewTarget.idx + 1})
              </button>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 min-h-[48px] rounded-full bg-white dark:bg-[#1B2230] hover:bg-[#EEF4FB] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm border border-[#D7E2EE] dark:border-[#2A3347] cursor-pointer"
              >
                Continue Test
              </button>
              <button
                onClick={handleFinalSubmit}
                className="flex-1 min-h-[48px] rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer"
              >
                Submit Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* QUESTION PAPER FULL MODAL */}
      {/* ------------------------------------------------------------- */}
      {showQuestionPaper && (
        <div className="fixed inset-0 z-[80] bg-[#0B0E14]/70 backdrop-blur-[2px] flex flex-col p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-6 overflow-hidden">
          <div className="max-w-4xl w-full mx-auto bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_16px_48px_rgba(16,42,67,0.18)] flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-[#E1E9F1] dark:border-[#252B3B] flex items-center justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-2 min-w-0 break-words">
                  <FileText className="w-4 h-4 text-[#C24E0A]" />
                  <span>Question Paper View • {test.title}</span>
                </h3>
                <p className="text-[11px] text-[#5B6B7C] dark:text-[#94A3B8]">{isSectionalTest ? `Current section only: ${sectionRanges[sectionIdx].section} (${sectionRanges[sectionIdx].end - sectionRanges[sectionIdx].start + 1} Questions). Submitted sections stay locked.` : `Total ${questions.length} Questions`}</p>
              </div>
              <button
                onClick={() => setShowQuestionPaper(false)}
                className="w-10 h-10 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {(isSectionalTest ? questions.slice(sectionRanges[sectionIdx].start, sectionRanges[sectionIdx].end + 1) : questions).map((q, sliceIdx) => {
                const idx = isSectionalTest ? sectionRanges[sectionIdx].start + sliceIdx : sliceIdx;
                return (
                <div key={q.id} className="p-4 rounded-2xl bg-white dark:bg-[#0B0E14] border border-[#E1E9F1] dark:border-[#252B3B] text-xs sm:text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">Q.{idx + 1} ({q.section})</span>
                    <span className="text-[11px] font-semibold text-[#5B6B7C] dark:text-[#94A3B8] tabular-nums">+{test.positiveMarks} / {q.session === 1 ? 'No negative' : `-${formatNegMarks(test.negativeMarks)}`}</span>
                  </div>
                  <QuestionContentRenderer
                    text={q.question[q.partDVariant || globalLang] || q.question['en'] || q.question['hi']}
                    image={getQuestionImage(q, q.partDVariant || globalLang)}
                    className="text-[#1C2733] dark:text-[#F8FAFC] mb-2"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#1C2733] dark:text-[#CBD5E1] pl-2">
                    {getOptionsList(q, q.partDVariant || globalLang).map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-start gap-1">
                        <span className="font-bold text-[#C24E0A] dark:text-[#FB923C] shrink-0">{String.fromCharCode(65 + oIdx)}.</span>
                        <OptionContentRenderer value={opt} />
                      </div>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>

            <div className="p-3 border-t border-[#E1E9F1] dark:border-[#252B3B] text-right">
              <button
                onClick={() => setShowQuestionPaper(false)}
                className="min-h-[44px] px-6 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] hover:bg-[#E1E9F1] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm cursor-pointer"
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
        <div className="fixed inset-0 z-[80] bg-[#0B0E14]/70 backdrop-blur-[2px] flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="max-w-xl w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-white dark:bg-[#141822] border border-[#E1E9F1] dark:border-[#252B3B] rounded-[20px] shadow-[0_16px_48px_rgba(16,42,67,0.18)] p-5 space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-[#E1E9F1] dark:border-[#252B3B] pb-3">
              <h3 className="text-base font-bold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-2">
                <Info className="w-4 h-4 text-[#C24E0A]" />
                <span>Test Instructions &amp; Rules</span>
              </h3>
              <button
                onClick={() => setShowInstructions(false)}
                className="w-10 h-10 rounded-full bg-[#EEF4FB] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-[#1C2733] dark:text-[#CBD5E1] space-y-2.5 leading-relaxed">
              <p>• <strong>Single-Language View:</strong> Like official TCS exams, one question displays in one language at a time. Switching via <strong>View in</strong> or top bar <strong>E | अ</strong> changes the language for the whole test.</p>
              <p>• <strong>Marking Scheme:</strong> {test.examYear === 'ssc-chsl-tier2' ? 'Tier-II merit 360 (Section-I 180 + Section-II 180), +3 / -1, sectional timer 30/30/40/20/15. Computer Knowledge and Typing/Skill qualifying only; every section must be qualified separately. English section is in English only.' : test.examYear === 'ssc-cgl-tier1-2026' ? 'Tier-I shortlisting only, +2 / -0.50, 15+15+15+15 sectional timer (Reasoning, General Awareness, Quantitative Aptitude, English). Final merit is Tier-II Paper-I /390; Computer and DEST qualifying separately. English section is in English only.' : test.examYear === 'ssc-chsl-2025' ? 'Tier-I shortlisting only, +2 / -0.50, 15+15+15+15 sectional timer. Final merit is Tier-II /360; Computer and Typing/Skill qualifying separately. English section is in English only.' : test.examYear === 'ssc-cgl-tier2' ? 'Paper-I merit 390 (Section-I 180 + Section-II 210), +3 / -1. Computer Knowledge qualifying only; every section must be qualified separately. English section is in English only. JSO/AAO papers: +2 / -0.50, combined merit /590.' : String(test.examYear || '').startsWith('ssc-selection-post-') ? 'Part-A General Intelligence 25 + Part-B General Awareness 25 + Part-C Quantitative Aptitude 25 + Part-D English Language 25 = 100 questions / 200 marks in 60 minutes, +2 / -0.50. 15+15+15+15 sectional timer (current pattern; Phase-13 had a single timer). Part-D English only.' : test.examYear === 'ssc-dp-constable-2025' ? 'Part-A GK & Current Affairs 50 + Part-B Reasoning 25 + Part-C Numerical Ability 15 + Part-D Computer Fundamentals 10 = 100 questions / 100 marks in 90 minutes, +1 / -0.25. No sectional timer and no language lock.' : test.examYear === 'ssc-mts-2025' ? 'Session-I (Maths + Reasoning) qualifying, +3 / no negative. Session-II (GA + English) merit, +3 / -1. English section is in English only.' : `+${test.positiveMarks} mark for each correct answer; -${test.negativeMarks ?? 0.33} mark for each wrong answer.`}</p>
              <p>• <strong>Question Palette:</strong> Blue circle = Attempted, Grey circle = Unattempted (seen, no answer), White circle = Unseen, Pink star = Marked for Review. Attempted + Unattempted + Unseen = total questions; star-marked questions are counted in those three as well.</p>
              {isSectionalTest && (
                <p>• <strong>Sectional Timer:</strong> Each section has its own time. You may press <strong>Submit Section</strong> to finish a section early and move to the next — after that you cannot return to it, and its remaining time does not carry forward. The next section always starts with its full time.</p>
              )}
              <p>• <strong>Save &amp; Exit:</strong> You can pause and exit anytime using the Pause icon; all your answers and remaining time are preserved.</p>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setShowInstructions(false)}
                className="min-h-[48px] px-6 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-sm cursor-pointer"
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
