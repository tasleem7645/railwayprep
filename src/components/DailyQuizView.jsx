import React, { useState, useEffect, useRef } from 'react';
import {
  Zap, Clock, Users, ArrowRight, Award, Trophy, Sparkles,
  CheckCircle2, XCircle, RotateCcw, ChevronRight, Bookmark,
  Check, X, HelpCircle, Flame, Calendar, Share2, Globe, Play, Swords, Send
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DAILY_QUIZZES } from '../data/dailyQuizzesData';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import { recordMockTopicStats } from '../utils/topicPerformance';
import QuestionContentRenderer, { OptionContentRenderer, MathText } from './QuestionContentRenderer';
import { getQuestionImage } from '../utils/pyqHelper';
import { trackEvent } from '../analytics';
import { buildChallengeUrl } from '../utils/challengeLinkHelper';
import AiTrickTutorBox from './AiTrickTutorBox';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import TelegramCta from './TelegramCta';
import ContinueTestsSection from './ContinueTestsSection';
import {
  getSavedSession,
  saveSavedSession,
  removeSavedSession,
} from '../utils/savedTestSessions';

export const dailyQuizSessionId = (quizId) => `daily_quiz_${quizId}`;

export default function DailyQuizView({
  lang = 'en',
  onNavigateTab = null,
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro,
  onOpenMistakes,
  onRecordStudy,
  studyStreak = null,
  savedSessions = [],
  resumeQuizId = null,
  onResumeConsumed = null,
  onDiscardSavedSession = null,
  onSavedSessionsChanged = null,
}) {
  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'archive' | 'leaderboard'
  const [activeQuiz, setActiveQuiz] = useState(null);
  
  // Streak & Stats state
  const [streakData, setStreakData] = useState(() => {
    try {
      const stored = localStorage.getItem('railwayprep_quiz_stats');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return { streak: 0, totalSolved: 0, accuracy: 0, lastAttemptDate: null };
  });

  const saveStats = (newCorrect, total) => {
    try {
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      // Streak only continues on consecutive calendar days; a gap resets to Day 1.
      const updatedStreak =
        streakData.lastAttemptDate === today
          ? Math.max(1, streakData.streak)
          : streakData.lastAttemptDate === yesterday
          ? streakData.streak + 1
          : 1;
      const updatedTotal = streakData.totalSolved + total;
      const sessionAcc = total > 0 ? (newCorrect / total) * 100 : 0;
      const newAcc = updatedTotal > 0
        ? (((streakData.accuracy * streakData.totalSolved) + (sessionAcc * total)) / updatedTotal).toFixed(1)
        : 0;
      
      const updated = {
        streak: updatedStreak,
        totalSolved: updatedTotal,
        accuracy: parseFloat(newAcc) || 0,
        lastAttemptDate: today
      };
      setStreakData(updated);
      localStorage.setItem('railwayprep_quiz_stats', JSON.stringify(updated));
      if (onRecordStudy) {
        onRecordStudy({ questionsCount: total, accuracy: Math.round(sessionAcc) });
      }
      trackEvent('daily_quiz_complete', {
        questions_count: total,
        correct_count: newCorrect,
        accuracy: Math.round(sessionAcc),
        streak_days: updatedStreak,
      });
    } catch (e) {
      console.warn('Failed to save quiz stats:', e);
    }
  };

  const [runnerSavedSession, setRunnerSavedSession] = useState(null);
  const openQuiz = (quiz) => {
    setRunnerSavedSession(getSavedSession(dailyQuizSessionId(quiz.id)));
    setActiveQuiz(quiz);
  };
  const resumeSavedQuiz = (sessionId) => {
    const saved = getSavedSession(sessionId);
    const quiz =
      saved?.testSnapshot ||
      DAILY_QUIZZES.find((q) => dailyQuizSessionId(q.id) === sessionId);
    if (!quiz) return;
    setRunnerSavedSession(saved);
    setActiveQuiz(quiz);
  };
  useEffect(() => {
    if (!resumeQuizId) return;
    resumeSavedQuiz(resumeQuizId);
    onResumeConsumed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeQuizId]);

  const hi = lang === 'hi';
  const todayQuizzes = DAILY_QUIZZES.filter(q => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
  const archiveQuizzes = DAILY_QUIZZES.filter(q => q.tag === 'ARCHIVE');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="mb-7">
        <ContinueTestsSection
          savedSessions={savedSessions}
          onResumeTest={resumeSavedQuiz}
          onDiscardSavedSession={onDiscardSavedSession}
          filterKinds={['daily_quiz']}
          heading="Continue your daily quiz"
        />
      </div>
      
      {/* Top Header Banner with Streak Counter */}
      <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 sm:p-8 shadow-lg relative overflow-hidden mb-7">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/12 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase mb-3">
              <Zap className="w-3.5 h-3.5 fill-amber-300" />
              <span>{hi ? 'मुफ़्त रोज़ अभ्यास स्ट्रीक' : 'Free Daily Practice Streak'}</span>
            </div>

            <p className="mb-2 text-sm">
              <span className="font-semibold text-white">{hi ? 'हिंदी' : 'English'}</span>
              <span className="text-slate-400">{' | '}</span>
              <a
                href={hi ? '/daily-quiz' : '/hi/daily-quiz'}
                onClick={(e) => { if (onNavigateTab && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onNavigateTab(hi ? 'daily-quiz' : 'hi/daily-quiz'); } }}
                className="font-semibold text-teal-300 hover:underline"
              >
                {hi ? 'English' : 'हिंदी'}
              </a>
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {hi ? 'रोज़ का रेलवे डेली क्विज़' : 'Daily Railway Quiz'} — {new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
{hi
                ? 'विज्ञान के न्यूमेरिकल, अंकगणित के शॉर्टकट और रेलवे GK के 10 चुने हुए प्रश्न। अपनी रोज़ की स्टडी स्ट्रीक बनाए रखने के लिए 10 मिनट में हल करें। मुफ़्त, द्विभाषी (हिंदी + English), तुरंत हल के साथ।'
                : '10 handpicked questions covering Science numericals, Arithmetic shortcuts, and Railway GK. Solve in 10 minutes to maintain your daily study streak. Free, bilingual (Hindi + English), with instant solutions.'}
            </p>

            <div className="grid grid-cols-1 min-[430px]:grid-cols-3 gap-2 text-xs text-slate-200 mt-4 tabular-nums">
              <span className="flex items-center justify-center gap-1.5 bg-slate-950 px-2 py-2 rounded-xl border border-slate-700 text-center break-words">
                <Clock className="w-4 h-4 text-teal-400" /> {hi ? '10 मिनट का समय' : '10 Mins Duration'}
              </span>
              <span className="flex items-center justify-center gap-1.5 bg-slate-950 px-2 py-2 rounded-xl border border-slate-700 text-center break-words">
                <Award className="w-4 h-4 text-amber-400" /> {hi ? '10 अंक (+1.0, -0.33)' : '10 Marks (+1.0, -0.33)'}
              </span>
              <span className="flex items-center justify-center gap-1.5 bg-slate-950 px-2 py-2 rounded-xl border border-slate-700 text-center break-words">
                <Users className="w-4 h-4 text-emerald-400" /> Bilingual (हिंदी + English)
              </span>
            </div>
          </div>

          {/* Streak Box */}
          <div className="flex items-center gap-3 sm:gap-4 w-full lg:w-auto min-w-0 bg-slate-950 border border-slate-700 rounded-2xl p-4 sm:p-5 shrink-0 shadow-sm tabular-nums">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
              <Flame className="w-6 h-6 fill-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Your Daily Streak</div>
              <div className="font-display text-2xl sm:text-3xl font-extrabold text-amber-300">
                {studyStreak ? studyStreak.activeStreak : streakData.streak} Days
              </div>
              <div className="text-[11px] text-emerald-300 font-semibold mt-0.5 break-words">
                {streakData.totalSolved > 0
                  ? `${streakData.totalSolved} Questions Solved \u2022 ${streakData.accuracy}% Acc.`
                  : (hi ? 'आज का क्विज़ हल करके Day 1 स्ट्रीक शुरू करें' : 'Complete today\u2019s quiz to start your Day 1 streak')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="grid grid-cols-2 gap-2 border-b border-[#DFE3E8] pb-4 mb-7">
        <button
          onClick={() => setActiveTab('today')}
          className={`min-h-[48px] px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold leading-tight text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeTab === 'today'
              ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
              : 'bg-white border border-[#C3CCD4] text-[#3D4A57] hover:border-[#102A43] hover:text-[#102A43]'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Today&apos;s Live Quizzes ({todayQuizzes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`min-h-[48px] px-2 sm:px-4 py-2 rounded-xl text-[11px] sm:text-sm font-bold leading-tight text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 ${
            activeTab === 'archive'
              ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
              : 'bg-white border border-[#C3CCD4] text-[#3D4A57] hover:border-[#102A43] hover:text-[#102A43]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Previous Days Archive ({archiveQuizzes.length})</span>
        </button>

      </div>

      <nav aria-label="More practice" className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] mb-7">
        <a href="/mock-tests" className="font-semibold text-[#1D6FB8] hover:underline">Full CBT mock tests</a>
        <a href="/pyq-explorer" className="font-semibold text-[#1D6FB8] hover:underline">Topic-wise PYQs</a>
        <a href="/rrb-alp" className="font-semibold text-[#1D6FB8] hover:underline">RRB ALP</a>
        <a href="/rrb-ntpc" className="font-semibold text-[#1D6FB8] hover:underline">RRB NTPC</a>
        <a href="/rrb-group-d" className="font-semibold text-[#1D6FB8] hover:underline">RRB Group D</a>
        <a href={MONETIZATION_CONFIG.community.telegramChannelUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D6FB8] hover:underline">
          Daily quiz on Telegram ({MONETIZATION_CONFIG.community.telegramChannelName})
        </a>
      </nav>

      {/* Tab 1: Today's Quizzes */}
      {activeTab === 'today' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {todayQuizzes.map(quiz => (
            <div
              key={quiz.id}
              className="min-w-0 p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-teal-500/50 hover:bg-slate-900 transition-all shadow-xl flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                    quiz.tagColor === 'rose'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      : quiz.tagColor === 'teal'
                      ? 'bg-teal-500/20 text-teal-300 border-teal-500/40'
                      : quiz.tagColor === 'purple'
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}>
                    {quiz.tag}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors mb-1 break-words">
                  <button type="button" onClick={() => openQuiz(quiz)} className="text-left cursor-pointer touch-manipulation">{quiz.title}</button>
                </h3>
                <p className="text-xs leading-relaxed text-slate-300 line-clamp-2 mb-4 break-words">
                  {quiz.subTitle}
                </p>

                <button type="button" onClick={() => openQuiz(quiz)} aria-label={quiz.title} className="grid grid-cols-3 gap-2 py-3 px-2 rounded-xl bg-slate-950 border border-slate-700 text-center text-xs mb-4 w-full cursor-pointer touch-manipulation">
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Questions</span>
                    <span className="font-extrabold text-white mt-0.5">{quiz.questionsCount} Qs</span>
                  </span>
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Marks</span>
                    <span className="font-extrabold text-teal-400 mt-0.5">{quiz.maxMarks} Marks</span>
                  </span>
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Time</span>
                    <span className="font-extrabold text-amber-400 mt-0.5">{quiz.durationMins} Mins</span>
                  </span>
                </button>

                <div className="text-[11px] text-slate-300 space-y-1 mb-5">
                  <div className="flex items-center gap-1.5 text-teal-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>Bilingual (English & हिन्दी)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>Instant Scorecard + Solution Review</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => openQuiz(quiz)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-950 hover:scale-[1.01] active:scale-98 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>{getSavedSession(dailyQuizSessionId(quiz.id)) ? `Resume Quiz — Question ${(getSavedSession(dailyQuizSessionId(quiz.id)).currentIndex || 0) + 1}` : 'Start Rapid Quiz (Free)'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Archive */}
      {activeTab === 'archive' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {archiveQuizzes.map(quiz => (
            <div
              key={quiz.id}
              className="min-w-0 p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-700 hover:border-slate-500 transition-all shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                    {quiz.tag}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-1 break-words">
                  <button type="button" onClick={() => openQuiz(quiz)} className="text-left cursor-pointer touch-manipulation hover:underline">{quiz.title}</button>
                </h3>
                <p className="text-xs leading-relaxed text-slate-300 line-clamp-2 mb-4 break-words">
                  {quiz.subTitle}
                </p>

                <button type="button" onClick={() => openQuiz(quiz)} aria-label={quiz.title} className="grid grid-cols-3 gap-2 py-3 px-2 rounded-xl bg-slate-950 border border-slate-700 text-center text-xs mb-4 w-full cursor-pointer touch-manipulation">
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Questions</span>
                    <span className="font-bold text-white mt-0.5">{quiz.questionsCount} Qs</span>
                  </span>
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Marks</span>
                    <span className="font-bold text-teal-400 mt-0.5">{quiz.maxMarks} Marks</span>
                  </span>
                  <span className="block">
                    <span className="text-slate-300 text-[10px] font-semibold break-words">Time</span>
                    <span className="font-bold text-amber-400 mt-0.5">{quiz.durationMins} Mins</span>
                  </span>
                </button>
              </div>

              <button
                onClick={() => openQuiz(quiz)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{getSavedSession(dailyQuizSessionId(quiz.id)) ? `Resume Quiz — Question ${(getSavedSession(dailyQuizSessionId(quiz.id)).currentIndex || 0) + 1}` : 'Re-attempt Past Quiz'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {activeQuiz && (
        <RapidQuizRunnerModal
          quiz={activeQuiz}
          savedSession={runnerSavedSession}
          onSavedSessionsChanged={onSavedSessionsChanged}
          user={user}
          hasPassPro={hasPassPro}
          onOpenAuth={onOpenAuth}
          onOpenPassPro={onOpenPassPro}
          onClose={() => { setActiveQuiz(null); setRunnerSavedSession(null); onSavedSessionsChanged?.(); }}
          onFinishQuiz={saveStats}
          onOpenMistakes={onOpenMistakes}
        />
      )}
    </div>
  );
}

// Subcomponent: Dedicated In-built 10-Question Quiz Runner Modal
function RapidQuizRunnerModal({
  quiz,
  savedSession = null,
  onSavedSessionsChanged = null,
  user = null,
  hasPassPro = false,
  onOpenAuth = null,
  onOpenPassPro = null,
  onClose,
  onFinishQuiz,
  onOpenMistakes,
}) {
  const [currentIndex, setCurrentIndex] = useState(() => savedSession?.currentIndex ?? 0);
  const [answers, setAnswers] = useState(() => savedSession?.answers ?? {});
  const [timeLeft, setTimeLeft] = useState(() => savedSession?.timeLeft ?? quiz.durationMins * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [lang, setLang] = useState(() => savedSession?.globalLang ?? 'hi');
  const [showReview, setShowReview] = useState(false);
  const [challengeCopied, setChallengeCopied] = useState(false);

  const handleShareChallenge = () => {
    const shareUrl = buildChallengeUrl(quiz.id, currentIndex);
    trackEvent('challenge_share', { quiz_id: quiz.id, q_index: currentIndex, channel: 'quiz_modal' });
    navigator.clipboard?.writeText(shareUrl);
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 2000);
    const qPreview = String(currentQ?.question?.hi || currentQ?.question?.en || 'Railway CBT PYQ').slice(0, 100);
    const waText = `⚔️ *RailwayPrep MCQ Challenge!*\nक्या तुम इस सवाल का सही जवाब दे सकते हो?\n"${qPreview}"\n👇 अभी जवाब दो:\n${shareUrl}`;
    if (typeof window !== 'undefined' && navigator.share) {
      navigator.share({ title: 'RailwayPrep MCQ Challenge', text: waText, url: shareUrl }).catch(() => {});
    }
  };

  const sessionId = dailyQuizSessionId(quiz.id);
  const buildSession = () => ({
    testId: sessionId,
    testTitle: quiz.title,
    kind: 'daily_quiz',
    totalQuestions: quiz.questions?.length || quiz.questionsCount || null,
    durationMinutes: quiz.durationMins,
    hasStarted: true,
    globalLang: lang,
    currentIndex,
    answers,
    timeLeft,
    savedAt: Date.now(),
    testSnapshot: quiz,
  });
  // Autosave progress so closing the quiz keeps it resumable everywhere.
  useEffect(() => {
    if (isSubmitted) return;
    saveSavedSession(buildSession());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, answers, timeLeft, lang, isSubmitted]);

  const handleSaveAndExit = () => {
    if (!isSubmitted) saveSavedSession(buildSession());
    onSavedSessionsChanged?.();
    onClose?.();
  };

  // Swipe left/right between questions; vertical scroll untouched.
  const touchStartRef = useRef(null);
  const [showSwipeHint, setShowSwipeHint] = useState(() => {
    try { return !localStorage.getItem('railwayprep_swipe_hint_seen'); } catch { return false; }
  });
  const goNext = () => setCurrentIndex((i) => Math.min((quiz.questions?.length || 1) - 1, i + 1));
  const goPrev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t || e.target.closest('select, input, textarea, [data-no-swipe]')) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    setShowSwipeHint(false);
    try { localStorage.setItem('railwayprep_swipe_hint_seen', '1'); } catch {}
    if (dx < 0) goNext(); else goPrev();
  };
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.questions?.length]);

  // Timer
  useEffect(() => {
    if (isSubmitted) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  const questions = quiz.questions || [];
  const currentQ = questions[currentIndex] || questions[0];

  const handleSelectOption = (idx) => {
    if (isSubmitted) return;
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: idx
    }));
  };

  const handleClear = () => {
    if (isSubmitted) return;
    setAnswers(prev => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
  };

  const handleSubmit = () => {
    if (isSubmitted) return;
    setIsSubmitted(true);
    removeSavedSession(sessionId);
    onSavedSessionsChanged?.();
    
    // Calculate stats
    let correct = 0;
    let wrong = 0;
    const wrongList = [];

    questions.forEach(q => {
      const userAns = answers[q.id];
      if (userAns !== undefined) {
        const isCorrect = userAns === q.correctIndex;
        if (isCorrect) {
          correct++;
        } else {
          wrong++;
          wrongList.push({
            id: `quiz_${quiz.id}_${q.id}`,
            shiftQuestionNo: q.shiftQuestionNo || q.id,
            subject: q.subject || quiz.subject,
            topic: q.topic || quiz.title || 'Daily Rapid Quiz',
            question: q.question,
            options: q.options,
            ...(q.image ? { image: q.image } : {}),
            correctIndex: q.correctIndex,
            ...(q.correctIndexHi !== undefined ? { correctIndexHi: q.correctIndexHi } : {}),
            userAnswerIndex: userAns,
            solution: q.solution
          });
        }
      }
    });

    trackEvent('daily_quiz_attempt', {
      quiz_id: quiz.id,
      subject: quiz.subject,
      questions_count: questions.length,
      attempted_count: correct + wrong,
      correct_count: correct,
      accuracy: (correct + wrong) > 0 ? Math.round((correct / (correct + wrong)) * 1000) / 10 : 0,
    });

    if (onFinishQuiz) {
      onFinishQuiz(correct, questions.length);
    }

    // Track per-topic accuracy in local analytics radar
    recordMockTopicStats(
      questions.map((q) => ({
        ...q,
        subject: q.subject || quiz.subject,
        topic: q.topic || quiz.title || 'Daily Rapid Quiz',
      })),
      answers
    );

    // Auto-save wrong questions to Mistake Notebook
    if (wrongList.length > 0) {
      try {
        const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
        const stored = Array.isArray(parsed) ? parsed : [];
        const existingIds = new Set(stored.map(m => m.id));
        const toAdd = wrongList.filter(w => !existingIds.has(w.id));
        if (toAdd.length > 0) {
          localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify([...stored, ...toAdd]));
        }
      } catch (e) {}
    }
    notifyStudyStateChanged();

    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Metrics for result
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  questions.forEach(q => {
    const userAns = answers[q.id];
    if (userAns === undefined) unattemptedCount++;
    else if (userAns === q.correctIndex) correctCount++;
    else wrongCount++;
  });
  const score = Math.max(0, (correctCount * 1.0) - (wrongCount * 0.33)).toFixed(2);
  const accuracy = (correctCount + wrongCount) > 0 ? ((correctCount / (correctCount + wrongCount)) * 100).toFixed(1) : 0;

  const handleShareResult = (channel) => {
    trackEvent('daily_quiz_share', { quiz_id: quiz.id, channel, score: Number(score), accuracy: Number(accuracy) });
    const url = 'https://railwayprep.com/daily-quiz';
    const text = `I scored ${score}/${questions.length} (${accuracy}% accuracy) in today's RailwayPrep Daily Quiz. Try today's quiz free:`;
    const shareUrl = channel === 'telegram'
      ? `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text} ${url}`)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-2xl w-full max-h-[92vh] bg-[#090D1A] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl relative flex flex-col overflow-hidden">
        
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-700">
          <div>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
              {quiz.subject}
            </span>
            <h3 className="font-display text-sm sm:text-base font-bold text-white mt-1 line-clamp-2 break-words">{quiz.title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Viral 1-Question Friend Challenge */}
            <button
              type="button"
              onClick={handleShareChallenge}
              title="Copy or Share 1-Question Challenge Link"
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
            >
              {challengeCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Swords className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{challengeCopied ? 'Link Copied!' : 'Challenge'}</span>
            </button>

            {/* Lang switcher */}
            <button
              onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-teal-400" />
              <span>{lang === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Timer */}
            {!isSubmitted && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
            )}

            <button
              onClick={handleSaveAndExit}
              title="Save & exit — resume anytime"
              aria-label="Save and exit quiz"
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div
          className="flex-1 overflow-y-auto custom-scrollbar py-4 space-y-4 touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {showSwipeHint && !isSubmitted && (
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-xs text-teal-200">
              <span>Swipe left or right to move between questions. Closing the quiz saves your progress.</span>
              <button type="button" onClick={() => { setShowSwipeHint(false); try { localStorage.setItem('railwayprep_swipe_hint_seen', '1'); } catch {} }} className="font-bold text-teal-300 hover:underline cursor-pointer shrink-0">Got it</button>
            </div>
          )}
          
          {/* Result view if submitted */}
          {isSubmitted && !showReview ? (
            <div className="text-center py-4 space-y-5 animate-in fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center mx-auto shadow-xl shadow-teal-500/30">
                <Trophy className="w-8 h-8 fill-slate-950" />
              </div>

              <div>
                <h4 className="text-xl sm:text-2xl font-black text-white">Quiz Completed! 🎉</h4>
                <p className="text-xs text-slate-300 mt-1">Your response has been evaluated with +1.00 / -0.33 marking.</p>
              </div>

              {/* Scorecard */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-slate-950 border border-slate-700 text-center">
                <div>
                  <div className="text-[10px] text-slate-300 uppercase font-bold break-words">Score</div>
                  <div className="text-lg sm:text-xl font-black break-all text-teal-400 mt-0.5">{score} <span className="text-xs text-slate-300">/ 10</span></div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-300 uppercase font-bold break-words">Accuracy</div>
                  <div className="text-lg sm:text-xl font-black break-all text-amber-400 mt-0.5">{accuracy}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-300 uppercase font-bold break-words">Time Taken</div>
                  <div className="text-lg sm:text-xl font-black break-all text-emerald-400 mt-0.5">{formatTimer(quiz.durationMins * 60 - timeLeft)}</div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-semibold">
                <span className="text-emerald-400">✓ {correctCount} Correct</span>
                <span className="text-rose-400">✗ {wrongCount} Incorrect</span>
                <span className="text-slate-300">○ {unattemptedCount} Skipped</span>
              </div>

              {wrongCount > 0 && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
                  📌 {wrongCount} गलत सवाल आपकी <strong>'गलती डायरी (Mistake Notebook)'</strong> में ऑटो-सेव हो चुके हैं!
                </div>
              )}

              {wrongCount > 0 && onOpenMistakes && (
                <button
                  type="button"
                  onClick={() => { onClose?.(); onOpenMistakes(); }}
                  className="w-full py-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 font-bold text-xs cursor-pointer"
                >
                  📌 गलतियाँ दोहराएँ — गलती डायरी खोलें ({wrongCount})
                </button>
              )}

              {/* Share the result while it is fresh, then the dismissible
                  Telegram join CTA for tomorrow's quiz. */}
              <div className="rounded-xl border border-amber-500/35 bg-slate-950/70 p-4 text-left">
                <h5 className="text-sm font-bold text-white">Share your result</h5>
                <p className="mt-0.5 text-xs leading-5 text-slate-300">
                  Send your score to a friend and challenge them to beat it in today&apos;s quiz.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleShareResult('whatsapp')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#F06414] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D9570E] cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareResult('telegram')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-4 py-2.5 text-sm font-bold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Share on Telegram
                  </button>
                </div>
              </div>

              <TelegramCta
                placement="daily-quiz-complete"
                variant="dark"
                className="text-left"
                title="Get tomorrow's quiz on Telegram"
                subtitle="Join free for the daily quiz, GK capsule and RRB exam updates."
              />

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => setShowReview(true)}
                  className="flex-1 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs cursor-pointer shadow-lg"
                >
                  Review All Questions & Solutions
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer border border-slate-700"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Question numbers strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = answers[q.id] !== undefined;
                  const isCorrect = isSubmitted && answers[q.id] === q.correctIndex;
                  const isWrong = isSubmitted && isAnswered && answers[q.id] !== q.correctIndex;

                  let btnBg = 'bg-slate-900 border-slate-800 text-slate-400';
                  if (isCurrent) btnBg = 'bg-teal-500 text-slate-950 border-teal-400 font-black scale-105';
                  else if (isCorrect) btnBg = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold';
                  else if (isWrong) btnBg = 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold';
                  else if (isAnswered) btnBg = 'bg-slate-800 text-teal-300 border-teal-500/40 font-bold';

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-8 h-8 rounded-lg text-xs border shrink-0 transition-all cursor-pointer flex items-center justify-center ${btnBg}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="font-bold text-teal-400">Question {currentIndex + 1} of {questions.length}</span>
                  <span>+1.00 / -0.33</span>
                </div>
                <QuestionContentRenderer
                  text={lang === 'hi' ? (currentQ.question?.hi || currentQ.question?.en) : (currentQ.question?.en || currentQ.question?.hi)}
                  image={getQuestionImage(currentQ, lang)}
                  className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed"
                />
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {(lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en)?.map((opt, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;
                  
                  let optStyle = 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700';
                  if (isSubmitted) {
                    if (isCorrectOpt) optStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold';
                    else if (isSelected && !isCorrectOpt) optStyle = 'bg-rose-500/20 border-rose-500 text-rose-200';
                  } else if (isSelected) {
                    optStyle = 'bg-teal-500/20 border-teal-500 text-teal-200 font-bold';
                  }

                  return (
                    <div
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer ${optStyle}`}
                    >
                      <div className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 border ${
                        isSelected 
                          ? 'bg-teal-500 text-slate-950 border-teal-400' 
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="flex-1 min-w-0 leading-relaxed break-words"><OptionContentRenderer value={opt} /></span>
                      {isSubmitted && isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {isSubmitted && isSelected && !isCorrectOpt && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {/* Solution box in review mode */}
              {isSubmitted && currentQ.solution && (
                <div className="p-4 rounded-xl bg-slate-950 border border-teal-500/30 text-xs space-y-2">
                  <div className="font-bold text-teal-400">💡 विस्तृत समाधान (Solution):</div>
                  <div className="text-slate-300 leading-relaxed">
                    <MathText text={lang === 'hi' ? (currentQ.solution?.hi || currentQ.solution?.en) : (currentQ.solution?.en || currentQ.solution?.hi)} />
                  </div>
                  <AiTrickTutorBox
                    question={
                      lang === 'hi'
                        ? currentQ.question?.hi || currentQ.question?.en || ''
                        : currentQ.question?.en || currentQ.question?.hi || ''
                    }
                    options={
                      (lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || []
                    }
                    correctOption={
                      ((lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || [])[
                        currentQ.correctIndex
                      ] || ''
                    }
                    userWrongOption={
                      answers[currentQ.id] !== undefined && answers[currentQ.id] !== currentQ.correctIndex
                        ? ((lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || [])[
                            answers[currentQ.id]
                          ] || ''
                        : ''
                    }
                    questionImage={getQuestionImage(currentQ, lang)}
                    questionId={`dq_${currentQ.id}`}
                    subject={currentQ.subject || quiz.subject || 'Daily Rapid Quiz'}
                    topic={currentQ.topic || quiz.title || 'Daily Rapid Quiz'}
                    lang={lang}
                    fallbackHint={
                      lang === 'hi'
                        ? currentQ.solution?.hi || currentQ.solution?.en || ''
                        : currentQ.solution?.en || currentQ.solution?.hi || ''
                    }
                    user={user}
                    hasPassPro={hasPassPro}
                    onOpenAuth={onOpenAuth}
                    onOpenPassPro={onOpenPassPro}
                  />
                </div>
              )}
            </>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="pt-3 border-t border-slate-700 flex flex-wrap items-center justify-between gap-2">
          {!isSubmitted ? (
            <>
              <button
                onClick={handleClear}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs cursor-pointer border border-slate-800"
              >
                Clear
              </button>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => prev - 1)}
                  className="px-3 py-2 rounded-xl bg-slate-900 disabled:opacity-40 text-slate-300 text-xs font-bold cursor-pointer border border-slate-800"
                >
                  Prev
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(prev => prev + 1)}
                    className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black cursor-pointer shadow"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-black cursor-pointer shadow-lg"
                  >
                    Submit Quiz
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => prev - 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 disabled:opacity-40 text-xs font-bold text-slate-300 border border-slate-800 cursor-pointer"
                >
                  ← Previous
                </button>
                <button
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex(prev => prev + 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 disabled:opacity-40 text-xs font-bold text-slate-300 border border-slate-800 cursor-pointer"
                >
                  Next →
                </button>
              </div>

              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-teal-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Close Review
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
