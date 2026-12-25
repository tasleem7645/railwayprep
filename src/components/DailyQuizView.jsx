import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Globe,
  Newspaper,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Swords,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getVisibleDailyQuizzes, istTodayIso } from '../data/dailyQuizzesData';
import { getCurrentAffairsEntries } from '../data/currentAffairsData';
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
import CmsPublished from './CmsPublished';
import { parseCmsQuizPayload } from '../utils/cmsBridge';
import { filterLiveCmsRows } from '../utils/cmsPublish';
import CurrentAffairsCapsuleCard from './CurrentAffairsCapsuleCard';
import InstantMcqDigestPanel from './InstantMcqDigestPanel';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';
import {
  getSavedSession,
  saveSavedSession,
  removeSavedSession,
} from '../utils/savedTestSessions';

export const dailyQuizSessionId = (quizId) => `daily_quiz_${quizId}`;

const HABIT_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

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
  onDiscardAllSavedSessions = null,
  onSavedSessionsChanged = null,
}) {
  const [section, setSection] = useState('today'); // 'today' | 'affairs' | 'digest' | 'archive'
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [heroChallengeCopied, setHeroChallengeCopied] = useState(false);
  const [caSearch, setCaSearch] = useState('');
  const [caTag, setCaTag] = useState('All');

  const openSection = (next) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Streak & Stats state
  const [streakData, setStreakData] = useState(() => {
    try {
      const stored = localStorage.getItem('railwayprep_quiz_stats');
      if (stored) return JSON.parse(stored);
    } catch {}
    return { streak: 0, totalSolved: 0, accuracy: 0, lastAttemptDate: null };
  });

  const saveStats = (newCorrect, total, detail = null) => {
    try {
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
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
        lastAttemptDate: today,
      };
      setStreakData(updated);
      localStorage.setItem('railwayprep_quiz_stats', JSON.stringify(updated));
      if (onRecordStudy) {
        onRecordStudy({ questionsCount: total, accuracy: Math.round(sessionAcc) });
      }
      if (user?.id && detail?.quiz) {
        const wrong = detail.wrong || 0;
        const attempted = newCorrect + wrong;
        import('../lib/supabaseClient')
          .then(({ supabase }) =>
            supabase.from('test_attempts').insert({
              user_id: user.id,
              test_id: `daily_quiz_${detail.quiz.id}`,
              test_title: detail.quiz.title || 'Daily Railway Quiz',
              score: Math.round((newCorrect - wrong / 3) * 100) / 100,
              total_marks: detail.quiz.maxMarks || total,
              correct_count: newCorrect,
              wrong_count: wrong,
              unattempted_count: Math.max(0, total - attempted),
              accuracy: attempted > 0 ? Math.round((newCorrect / attempted) * 1000) / 10 : 0,
              time_taken_seconds: Math.max(0, detail.timeTakenSeconds || 0),
              answers_json: detail.answers || {},
            })
          )
          .catch(() => {});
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
  // Login wall: daily quiz attempt needs a free account (reading current
  // affairs / quiz list stays public). The tapped quiz auto-opens after
  // signup via pendingQuizRef.
  const pendingQuizRef = useRef(null);
  const gateGuestQuiz = (quiz) => {
    if (user?.id) return false;
    pendingQuizRef.current = quiz || null;
    onOpenAuth?.('Create your free account to attempt the Daily Quiz. Your ₹40 Study Wallet is ready.');
    return true;
  };
  useEffect(() => {
    if (!user?.id || !pendingQuizRef.current) return;
    const quiz = pendingQuizRef.current;
    pendingQuizRef.current = null;
    setRunnerSavedSession(getSavedSession(dailyQuizSessionId(quiz.id)));
    setActiveQuiz(quiz);
  }, [user?.id]);
  const openQuiz = (quiz) => {
    if (gateGuestQuiz(quiz)) return;
    setRunnerSavedSession(getSavedSession(dailyQuizSessionId(quiz.id)));
    setActiveQuiz(quiz);
  };
  const resumeSavedQuiz = (sessionId) => {
    const saved = getSavedSession(sessionId);
    const quiz =
      saved?.testSnapshot ||
      cmsQuizzes.find((q) => dailyQuizSessionId(q.id) === sessionId) ||
      getVisibleDailyQuizzes().find((q) => dailyQuizSessionId(q.id) === sessionId);
    if (!quiz) return;
    if (gateGuestQuiz(quiz)) return;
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
  const [cmsQuizzes, setCmsQuizzes] = useState([]);
  useEffect(() => {
    let alive = true;
    import('../lib/supabaseClient')
      .then(({ supabase }) =>
        supabase
          .from('cms_content')
          .select('id,kind,title,body,publish_date,updated_at')
          .eq('status', 'published')
          .eq('kind', 'daily_quiz')
          .order('updated_at', { ascending: false })
          .limit(10)
      )
      .then(({ data }) => {
        if (!alive) return;
        const parsed = filterLiveCmsRows(data).map(parseCmsQuizPayload).filter(Boolean);
        setCmsQuizzes(parsed);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const visibleQuizzes = useMemo(() => [...cmsQuizzes, ...getVisibleDailyQuizzes()], [cmsQuizzes]);
  const todayQuizzes = useMemo(
    () => visibleQuizzes.filter((q) => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL'),
    [visibleQuizzes]
  );
  const archiveQuizzes = useMemo(
    () => visibleQuizzes.filter((q) => q.tag === 'ARCHIVE'),
    [visibleQuizzes]
  );
  const quizDateLabel = (quiz) =>
    quiz.date
      ? new Date(`${quiz.date}T00:00:00+05:30`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        })
      : null;

  const featuredQuiz = todayQuizzes[0] || visibleQuizzes[0] || null;
  const streakDays = studyStreak ? studyStreak.activeStreak : streakData.streak;
  const filledHabitCount = Math.min(7, Math.max(0, Number(streakDays || 0)));

  const allCapsules = useMemo(() => getCurrentAffairsEntries(), []);
  const caTags = useMemo(() => ['All', ...new Set(allCapsules.map((c) => c.tag))], [allCapsules]);
  const filteredCapsules = useMemo(() => {
    const q = caSearch.trim().toLowerCase();
    return allCapsules.filter((c) => {
      if (caTag !== 'All' && c.tag !== caTag) return false;
      if (!q) return true;
      return (
        String(c.titleEn || '').toLowerCase().includes(q) ||
        String(c.titleHi || '').toLowerCase().includes(q) ||
        String(c.tag || '').toLowerCase().includes(q) ||
        (c.points || []).some((pt) => pt.toLowerCase().includes(q))
      );
    });
  }, [allCapsules, caTag, caSearch]);

  const digestQuestions = useMemo(() => {
    const out = [];
    for (const qz of visibleQuizzes) {
      for (const item of qz.questions || []) {
        out.push({ quizTitle: qz.title, ...item });
        if (out.length >= 5) return out;
      }
    }
    return out;
  }, [visibleQuizzes]);

  const handleShareQuizChallenge = (quiz, e) => {
    e?.stopPropagation?.();
    if (!quiz) return;
    const shareUrl = buildChallengeUrl(quiz.id, 0);
    trackEvent('challenge_share', { quiz_id: quiz.id, q_index: 0, channel: 'daily_hub' });
    navigator.clipboard?.writeText(shareUrl);
    setHeroChallengeCopied(quiz.id);
    setTimeout(() => setHeroChallengeCopied(false), 2000);
  };

  const todayFormatted = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  const renderQuizCard = (quiz, { showArchiveDate = false } = {}) => {
    const saved = getSavedSession(dailyQuizSessionId(quiz.id));
    const answeredCount = saved?.answers ? Object.keys(saved.answers).length : 0;
    const totalCount = quiz.questionsCount || quiz.questions?.length || 10;
    const progressPct = saved ? Math.min(100, Math.round((answeredCount / totalCount) * 100)) : 0;

    return (
      <article
        key={quiz.id}
        className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3.5 transition"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] text-[10px] font-black uppercase tracking-wider">
                FREE
              </span>
              {quiz.tag && (
                <span className="px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-[#C24E0A] dark:text-[#FB923C] text-[10px] font-black uppercase tracking-wider">
                  {quiz.tag}
                </span>
              )}
            </div>
            <span className="text-[11.5px] font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
              {totalCount} Qs · {quiz.durationMins} Mins
            </span>
          </div>

          <h3 className="mt-2.5 text-[16px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug break-words">
            {quiz.title}
          </h3>
          <p className="mt-1 text-[12px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
            {quiz.subTitle || `${quiz.subject} · +1.0 / -0.33 Negative Marking · Bilingual`}
            {(showArchiveDate || quiz.date === istTodayIso()) && quiz.date ? ` · ${quizDateLabel(quiz)}` : ''}
          </p>

          {saved && (
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] tabular-nums">
                <span>
                  {answeredCount}/{totalCount} {hi ? 'हल किए गए' : 'Attempted'}
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#ECEFF4] dark:bg-[#252B3B] overflow-hidden">
                <div className="h-full rounded-full bg-[#EA580C]" style={{ width: `${Math.max(8, progressPct)}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => openQuiz(quiz)}
            className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
          >
            <span>{saved ? (hi ? 'जारी रखें' : 'Resume Quiz') : (hi ? 'क्विज़ शुरू करें' : 'Start Quiz')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => handleShareQuizChallenge(quiz, e)}
            title={hi ? 'दोस्त को चैलेंज करें' : 'Challenge a friend'}
            aria-label={`Challenge a friend on ${quiz.title}`}
            className="min-h-[42px] px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2E3648] hover:border-[#EA580C] text-[#111827] dark:text-[#F8FAFC] text-xs font-bold inline-flex items-center justify-center cursor-pointer transition"
          >
            {heroChallengeCopied === quiz.id ? (
              <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
            ) : (
              <Swords className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      <CmsPublished kinds={['daily_quiz', 'notification']} />

      {/* 1. Flagship Charcoal Split Hero + Option 4 7-Day Visual Habit Tracker */}
      <section
        aria-label={hi ? 'रोज़ का रेलवे डेली क्विज़ और स्ट्रीक' : 'Daily Railway Quiz & Habit Streak'}
        className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" aria-hidden="true" />
                FREE BILINGUAL · {todayFormatted}
              </span>
              {featuredQuiz && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase tracking-wider">
                  {featuredQuiz.questionsCount} Qs · {featuredQuiz.durationMins} Mins
                </span>
              )}
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              {hi ? 'रोज़ का रेलवे डेली क्विज़ व करंट अफेयर्स हब' : 'Daily Railway Quiz & Current Affairs Hub'}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-slate-300 max-w-2xl leading-relaxed">
              {hi
                ? 'आज के करंट अफेयर्स, रेलवे GK, विज्ञान न्यूमेरिकल और गणित शॉर्टकट के चुने हुए प्रश्न। (+1.0 / -0.33 निगेटिव मार्किंग · हिंदी व English)'
                : 'Handpicked Current Affairs, Railway GK, Science numericals & Maths drills with instant Hindi & English solutions (+1.0 / -0.33 marking).'}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {featuredQuiz && (
                <button
                  type="button"
                  onClick={() => openQuiz(featuredQuiz)}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {getSavedSession(dailyQuizSessionId(featuredQuiz.id))
                      ? hi
                        ? 'डेली क्विज़ जारी रखें'
                        : 'Resume Today 10Q Quiz'
                      : hi
                        ? 'आज का 10Q क्विज़ शुरू करें'
                        : 'Start Today 10Q Quiz →'}
                  </span>
                </button>
              )}

              <div className="inline-flex items-center rounded-xl bg-white/10 border border-white/15 p-1 text-[12px] font-bold">
                <a
                  href="/daily-quiz"
                  onClick={(e) => {
                    if (onNavigateTab && !e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigateTab('daily-quiz');
                    }
                  }}
                  aria-current={!hi ? 'true' : undefined}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    !hi ? 'bg-white text-[#111827] font-black' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  English
                </a>
                <a
                  href="/hi/daily-quiz"
                  onClick={(e) => {
                    if (onNavigateTab && !e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      onNavigateTab('hi/daily-quiz');
                    }
                  }}
                  aria-current={hi ? 'true' : undefined}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    hi ? 'bg-white text-[#111827] font-black' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  हिन्दी
                </a>
              </div>
            </div>
          </div>

          {/* Right: Option 1+4 Visual 7-Day Streak Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#11151E] border border-white/15 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-[#4ADE80] flex items-center justify-center">
                  <Flame className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[13px] font-extrabold text-white">
                    {streakDays > 0
                      ? hi
                        ? `${streakDays}-दिन की स्ट्रीक`
                        : `${streakDays}-Day Active Streak`
                      : hi
                        ? 'आज Day 1 स्ट्रीक शुरू करें'
                        : 'Start Your Day 1 Streak'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {streakData.totalSolved} {hi ? 'प्रश्न हल' : 'Qs Solved'} · {streakData.accuracy}% {hi ? 'सटीकता' : 'Accuracy'}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[#4ADE80] text-[10px] font-black uppercase">
                {streakDays > 0 ? 'ACTIVE' : 'READY'}
              </span>
            </div>

            {/* 7-Day Habit Dots */}
            <div className="grid grid-cols-7 gap-1.5 pt-1 text-center">
              {HABIT_DAYS.map((dayLbl, idx) => {
                const done = idx < filledHabitCount;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black border ${
                        done
                          ? 'bg-[#16A34A] border-[#22C55E] text-white'
                          : 'bg-white/5 border-white/15 text-slate-400'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">{dayLbl}</span>
                  </div>
                );
              })}
            </div>

            {featuredQuiz && (
              <button
                type="button"
                onClick={(e) => handleShareQuizChallenge(featuredQuiz, e)}
                className="w-full min-h-[38px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-extrabold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {heroChallengeCopied === featuredQuiz.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                    <span>{hi ? 'चैलेंज लिंक कॉपी हुआ!' : '1-Q Challenge Link Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Swords className="w-3.5 h-3.5 text-[#FB923C]" />
                    <span>{hi ? 'दोस्त को 1-Q चैलेंज भेजें' : 'Send 1-Question Friend Challenge'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Unified 4-Tab Navigation Bar */}
      <nav
        aria-label={hi ? 'डेली क्विज़ सेक्शन' : 'Daily Quiz Workspace Tabs'}
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-1.5 shadow-xs"
      >
        {[
          { id: 'today', label: hi ? 'आज के क्विज़ व कैप्सूल' : "Today's Quizzes & Digest", icon: Zap },
          { id: 'affairs', label: hi ? 'करंट अफेयर्स कैप्सूल' : 'Current Affairs Capsules', icon: Newspaper },
          { id: 'digest', label: hi ? 'तुरंत 5-MCQ अभ्यास' : 'Instant 5-MCQ Practice', icon: CheckCircle2 },
          { id: 'archive', label: hi ? 'आर्काइव व स्ट्रीक' : 'Archive & Streaks', icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => openSection(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Resumable Saved Daily Quizzes */}
      <div className="empty:hidden">
        <ContinueTestsSection
          savedSessions={savedSessions}
          onResumeTest={resumeSavedQuiz}
          onDiscardSavedSession={onDiscardSavedSession}
          onDiscardAllSavedSessions={onDiscardAllSavedSessions}
          filterKinds={['daily_quiz']}
          heading={hi ? 'अपना सहेजा गया डेली क्विज़ जारी रखें' : 'Continue Your Saved Daily Quiz'}
        />
      </div>

      {/* TAB 1: EXECUTIVE 60/40 BENTO WORKSPACE */}
      {section === 'today' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] sm:text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                {hi ? 'आज के सक्रिय रैपिड क्विज़' : 'Today Active Rapid Quizzes'}
              </h2>
              <span className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                {todayQuizzes.length} {hi ? 'क्विज़ उपलब्ध' : 'Quizzes Available'}
              </span>
            </div>

            {todayQuizzes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {todayQuizzes.map((q) => renderQuizCard(q))}
              </div>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                {hi
                  ? 'आज का क्विज़ अभी उपलब्ध नहीं है। आर्काइव से पिछले क्विज़ हल करें।'
                  : "Today's quiz is not available yet. Re-attempt past quizzes from Archive & Streaks."}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[17px] sm:text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                {hi ? 'आज के करंट अफेयर्स' : 'High-Yield Current Affairs'}
              </h2>
              <a
                href={hi ? '/hi/current-affairs' : '/current-affairs'}
                onClick={(e) => {
                  if (onNavigateTab && !e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                    onNavigateTab(hi ? 'hi/current-affairs' : 'current-affairs');
                  }
                }}
                className="text-xs font-extrabold text-[#C24E0A] dark:text-[#FB923C] hover:underline shrink-0"
              >
                {hi ? 'पूरा हब खोलें →' : 'View All Hub →'}
              </a>
            </div>

            <div className="space-y-3.5">
              {allCapsules.slice(0, 2).map((cap) => (
                <CurrentAffairsCapsuleCard
                  key={cap.id}
                  cap={cap}
                  lang={lang}
                  compact
                  user={user}
                  onOpenAuth={onOpenAuth}
                  onOpenPassPro={onOpenPassPro}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CURRENT AFFAIRS CAPSULES EXPLORER */}
      {section === 'affairs' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {caTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCaTag(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                    caTag === t
                      ? 'bg-[#EA580C] border-[#EA580C] text-white'
                      : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={caSearch}
                onChange={(e) => setCaSearch(e.target.value)}
                placeholder={hi ? 'कैप्सूल खोजें (Kavach, ISRO...)' : 'Search capsules (IRFC, ISRO...)'}
                className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] text-xs text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCapsules.map((cap) => (
              <CurrentAffairsCapsuleCard
                key={cap.id}
                cap={cap}
                lang={lang}
                user={user}
                onOpenAuth={onOpenAuth}
                onOpenPassPro={onOpenPassPro}
              />
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INSTANT 5-MCQ INTERACTIVE PRACTICE */}
      {section === 'digest' && (
        <InstantMcqDigestPanel
          questions={digestQuestions}
          lang={lang}
          onStartFullQuiz={featuredQuiz ? () => openQuiz(featuredQuiz) : null}
          fullQuizLabel={hi ? 'पूरा 10Q डेली क्विज़ दें' : 'Start Full 10Q Timed Quiz'}
        />
      )}

      {/* TAB 4: PAST QUIZ ARCHIVE & DETAILED STREAK STATS */}
      {section === 'archive' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] flex items-center justify-center">
                  <Flame className="w-6 h-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                    {hi ? 'आपकी स्ट्रीक और प्रगति' : 'Your Study Streak & Habit Accuracy'}
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {hi
                      ? 'रोज़ एक क्विज़ पूरा करने से स्ट्रीक बढ़ती है।'
                      : 'Complete 1 daily quiz every IST day to grow your verified streak.'}
                  </p>
                </div>
              </div>
              {featuredQuiz && (
                <button
                  type="button"
                  onClick={() => openQuiz(featuredQuiz)}
                  className="min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold cursor-pointer"
                >
                  {hi ? 'आज का क्विज़ हल करें →' : "Attempt Today's Quiz →"}
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5">
                <p className="text-2xl font-black text-[#EA580C] tabular-nums">{streakDays}</p>
                <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] mt-0.5">{hi ? 'दिन की स्ट्रीक' : 'Day Streak'}</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5">
                <p className="text-2xl font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">{streakData.totalSolved}</p>
                <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] mt-0.5">{hi ? 'प्रश्न हल' : 'Questions Solved'}</p>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5">
                <p className="text-2xl font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{streakData.accuracy}%</p>
                <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] mt-0.5">{hi ? 'सटीकता' : 'Accuracy'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              {hi ? `आर्काइव क्विज़ (${archiveQuizzes.length})` : `Past Archive Quizzes (${archiveQuizzes.length})`}
            </h2>
            {archiveQuizzes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {archiveQuizzes.map((q) => renderQuizCard(q, { showArchiveDate: true }))}
              </div>
            ) : (
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                {hi ? 'आर्काइव में अभी कोई पिछला क्विज़ नहीं है।' : 'No past quizzes in the archive yet.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Persistent Cross-Promotion & Telegram Strip */}
      <DailyCrossPromoStrip onNavigateTab={onNavigateTab} hi={hi} />

      <TelegramCta
        compact
        placement="daily-quiz-hub"
        lang={lang}
        title={hi ? 'रोज़ सुबह Telegram पर डेली क्विज़ व GK कैप्सूल पाएँ' : 'Get Today’s Daily Quiz & Morning GK Capsule on Telegram'}
        subtitle={MONETIZATION_CONFIG.community.telegramChannelName}
      />

      {activeQuiz && (
        <RapidQuizRunnerModal
          quiz={activeQuiz}
          savedSession={runnerSavedSession}
          onSavedSessionsChanged={onSavedSessionsChanged}
          user={user}
          hasPassPro={hasPassPro}
          onOpenAuth={onOpenAuth}
          onOpenPassPro={onOpenPassPro}
          onClose={() => {
            setActiveQuiz(null);
            setRunnerSavedSession(null);
            onSavedSessionsChanged?.();
          }}
          onFinishQuiz={saveStats}
          onOpenMistakes={onOpenMistakes}
        />
      )}
    </div>
  );
}

// Built-in Rapid Quiz Runner Modal (Flagship Paper Light + Cool Midnight Dark Mode)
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

  const questions = quiz.questions || [];
  const currentQ = questions[currentIndex] || questions[0];

  const handleShareChallenge = () => {
    const shareUrl = buildChallengeUrl(quiz.id, currentIndex);
    trackEvent('challenge_share', { quiz_id: quiz.id, q_index: currentIndex, channel: 'quiz_modal' });
    navigator.clipboard?.writeText(shareUrl);
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 2000);
    const qPreview = String(currentQ?.question?.hi || currentQ?.question?.en || 'Railway CBT PYQ').slice(0, 100);
    const waText = `⚔️ *RailwayPrep MCQ Challenge!*\nक्या तुम इस सवाल का सही जवाब दे सकते हो?\n"${qPreview}"\n👇 अभी जवाब दो:\n${shareUrl}`;
    if (typeof window !== 'undefined' && window.RailwayPrepNative?.shareText) {
      window.RailwayPrepNative.shareText('RailwayPrep MCQ Challenge', waText, shareUrl);
    } else if (typeof window !== 'undefined' && navigator.share) {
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
    if (dx < 0) goNext();
    else goPrev();
  };

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.questions?.length]);

  useEffect(() => {
    if (isSubmitted) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isSubmitted]);

  const handleSelectOption = (idx) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: idx,
    }));
  };

  const handleClear = () => {
    if (isSubmitted) return;
    setAnswers((prev) => {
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

    let correct = 0;
    let wrong = 0;
    const wrongList = [];

    questions.forEach((q) => {
      const userAns = answers[q.id];
      if (userAns !== undefined) {
        if (userAns === q.correctIndex) {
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
            solution: q.solution,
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
      accuracy: correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 1000) / 10 : 0,
    });

    if (onFinishQuiz) {
      onFinishQuiz(correct, questions.length, {
        quiz,
        wrong,
        answers,
        timeTakenSeconds: Math.max(0, (quiz.durationMins || 10) * 60 - timeLeft),
      });
    }

    recordMockTopicStats(
      questions.map((q) => ({
        ...q,
        subject: q.subject || quiz.subject,
        topic: q.topic || quiz.title || 'Daily Rapid Quiz',
      })),
      answers
    );

    if (wrongList.length > 0) {
      try {
        const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
        const stored = Array.isArray(parsed) ? parsed : [];
        const existingIds = new Set(stored.map((m) => m.id));
        const toAdd = wrongList.filter((w) => !existingIds.has(w.id));
        if (toAdd.length > 0) {
          localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify([...stored, ...toAdd]));
        }
      } catch {}
    }
    notifyStudyStateChanged();

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {}
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  questions.forEach((q) => {
    const userAns = answers[q.id];
    if (userAns === undefined) unattemptedCount++;
    else if (userAns === q.correctIndex) correctCount++;
    else wrongCount++;
  });
  const score = Math.max(0, correctCount * 1.0 - wrongCount / 3).toFixed(2);
  const accuracy = correctCount + wrongCount > 0 ? ((correctCount / (correctCount + wrongCount)) * 100).toFixed(1) : 0;

  const handleShareResult = (channel) => {
    trackEvent('daily_quiz_share', { quiz_id: quiz.id, channel, score: Number(score), accuracy: Number(accuracy) });
    const url = 'https://railwayprep.com/daily-quiz';
    const text = `I scored ${score}/${questions.length} (${accuracy}% accuracy) in today's RailwayPrep Daily Quiz. Try today's quiz free:`;
    const shareUrl =
      channel === 'telegram'
        ? `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
        : `https://api.whatsapp.com/send?text=${encodeURIComponent(`${text} ${url}`)}`;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0E14]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-2xl w-full max-h-[92vh] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 sm:p-6 shadow-2xl relative flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DFE3E8] dark:border-[#252B3B]">
          <div className="min-w-0">
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-[#C24E0A] dark:text-[#FB923C]">
              {quiz.subject}
            </span>
            <h3 className="font-display text-sm sm:text-base font-extrabold text-[#111827] dark:text-[#F8FAFC] mt-1.5 line-clamp-2 break-words">
              {quiz.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShareChallenge}
              title="Copy or Share 1-Question Challenge Link"
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-xs font-bold text-[#C24E0A] dark:text-[#FB923C] cursor-pointer"
            >
              {challengeCopied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Swords className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{challengeCopied ? 'Link Copied!' : 'Challenge'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2E3648] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>{lang === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>

            {!isSubmitted && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#181B22] text-white font-mono text-xs font-bold tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSaveAndExit}
              title="Save & exit — resume anytime"
              aria-label="Save and exit quiz"
              className="p-1.5 rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className="flex-1 overflow-y-auto custom-scrollbar py-4 space-y-4 touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {showSwipeHint && !isSubmitted && (
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Swipe left or right to switch questions. Closing saves progress automatically.</span>
              <button
                type="button"
                onClick={() => {
                  setShowSwipeHint(false);
                  try { localStorage.setItem('railwayprep_swipe_hint_seen', '1'); } catch {}
                }}
                className="font-bold text-[#EA580C] hover:underline cursor-pointer shrink-0"
              >
                Got it
              </button>
            </div>
          )}

          {isSubmitted && !showReview ? (
            <div className="text-center py-3 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-[#EA580C] flex items-center justify-center mx-auto">
                <Trophy className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC]">Quiz Completed</h4>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Evaluated with RRB +1.00 / -0.33 CBT marking.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-center">
                <div>
                  <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold">Score</div>
                  <div className="text-lg sm:text-xl font-black text-[#EA580C] mt-0.5 tabular-nums">
                    {score} <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">/ {questions.length}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold">Accuracy</div>
                  <div className="text-lg sm:text-xl font-black text-[#16A34A] dark:text-[#4ADE80] mt-0.5 tabular-nums">{accuracy}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold">Time Taken</div>
                  <div className="text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] mt-0.5 tabular-nums">
                    {formatTimer(quiz.durationMins * 60 - timeLeft)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-bold">
                <span className="text-[#16A34A] dark:text-[#4ADE80]">✓ {correctCount} Correct</span>
                <span className="text-[#DC2626] dark:text-[#FCA5A5]">✗ {wrongCount} Incorrect</span>
                <span className="text-[#64748B] dark:text-[#94A3B8]">○ {unattemptedCount} Skipped</span>
              </div>

              {wrongCount > 0 && (
                <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/70 text-xs text-[#9A3412] dark:text-[#FDBA74]">
                  {wrongCount} incorrect {wrongCount === 1 ? 'question was' : 'questions were'} saved to your <strong>Mistake Notebook</strong>.
                </div>
              )}

              {wrongCount > 0 && onOpenMistakes && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onOpenMistakes();
                  }}
                  className="w-full py-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#2E3648] text-[#C24E0A] dark:text-[#FB923C] font-bold text-xs cursor-pointer transition"
                >
                  Review mistakes — open Mistake Notebook ({wrongCount})
                </button>
              )}

              {!user && onOpenAuth && (
                <div className="rounded-xl border border-orange-200 dark:border-orange-800/70 bg-orange-50/70 dark:bg-orange-950/35 p-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                      <span>Save Today&apos;s Streak &amp; {score}/{questions.length} Score FREE</span>
                    </div>
                    <p className="text-[11.5px] text-[#475569] dark:text-[#94A3B8]">
                      Log in free with Google in 1 tap so your daily streak, mistakes &amp; Shifts 2–3 stay synced.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onOpenAuth(`Save your Daily Quiz score (${score}/${questions.length}) & streak FREE!`);
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <span>Save Streak</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-4 text-left">
                <h5 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC]">Share your result</h5>
                <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Challenge friends to beat your score in today&apos;s quiz.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleShareResult('whatsapp')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#C24E0A] cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareResult('telegram')}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-white dark:bg-[#141822] px-4 py-2 text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Share on Telegram
                  </button>
                </div>
              </div>

              <TelegramCta
                placement="daily-quiz-complete"
                className="text-left"
                title="Get tomorrow's quiz on Telegram"
                subtitle="Join free for the daily quiz, GK capsule and RRB exam updates."
              />

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReview(true)}
                  className="flex-1 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-black text-xs cursor-pointer"
                >
                  Review All Questions &amp; Solutions
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] font-bold text-xs cursor-pointer border border-[#DFE3E8] dark:border-[#2E3648]"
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

                  let btnBg = 'bg-white dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]';
                  if (isCurrent) btnBg = 'bg-[#181B22] dark:bg-[#EA580C] text-white border-[#181B22] dark:border-[#EA580C] font-black scale-105';
                  else if (isCorrect) btnBg = 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80] border-[#16A34A] font-bold';
                  else if (isWrong) btnBg = 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] border-[#DC2626] font-bold';
                  else if (isAnswered) btnBg = 'bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-[#FB923C] border-[#EA580C] font-bold';

                  return (
                    <button
                      type="button"
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-8 h-8 rounded-lg text-xs border shrink-0 transition cursor-pointer flex items-center justify-center ${btnBg}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8] mb-2">
                  <span className="font-extrabold text-[#EA580C]">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span className="tabular-nums">+1.00 / -0.33</span>
                </div>
                <QuestionContentRenderer
                  text={lang === 'hi' ? currentQ.question?.hi || currentQ.question?.en : currentQ.question?.en || currentQ.question?.hi}
                  image={getQuestionImage(currentQ, lang)}
                  className="text-sm sm:text-base font-bold text-[#111827] dark:text-[#F8FAFC] leading-relaxed"
                />
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {(lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en)?.map((opt, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;

                  let optStyle = 'bg-white dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]';
                  if (isSubmitted) {
                    if (isCorrectOpt) optStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-[#16A34A] text-[#15803D] dark:text-[#4ADE80] font-bold';
                    else if (isSelected && !isCorrectOpt) optStyle = 'bg-red-50 dark:bg-red-950/50 border-[#DC2626] text-[#B91C1C] dark:text-[#FCA5A5]';
                  } else if (isSelected) {
                    optStyle = 'bg-orange-50/70 dark:bg-orange-950/40 border-[#EA580C] text-[#111827] dark:text-[#F8FAFC] font-bold';
                  }

                  return (
                    <div
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-3 transition cursor-pointer ${optStyle}`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isSelected
                            ? 'bg-[#EA580C] text-white border-[#EA580C]'
                            : 'bg-[#FAF9F6] dark:bg-[#141822] border-[#DFE3E8] dark:border-[#2E3648] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="flex-1 min-w-0 leading-relaxed break-words">
                        <OptionContentRenderer value={opt} />
                      </span>
                      {isSubmitted && isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />}
                      {isSubmitted && isSelected && !isCorrectOpt && <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {isSubmitted && currentQ.solution && (
                <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs space-y-2">
                  <div className="font-extrabold text-[#111827] dark:text-[#F8FAFC]">Solution</div>
                  <div className="text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                    <MathText text={lang === 'hi' ? currentQ.solution?.hi || currentQ.solution?.en : currentQ.solution?.en || currentQ.solution?.hi} />
                  </div>
                  <AiTrickTutorBox
                    question={
                      lang === 'hi'
                        ? currentQ.question?.hi || currentQ.question?.en || ''
                        : currentQ.question?.en || currentQ.question?.hi || ''
                    }
                    options={(lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || []}
                    correctOption={((lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || [])[currentQ.correctIndex] || ''}
                    userWrongOption={
                      answers[currentQ.id] !== undefined && answers[currentQ.id] !== currentQ.correctIndex
                        ? ((lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en) || [])[answers[currentQ.id]] || ''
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

        {/* Footer Controls */}
        <div className="pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2">
          {!isSubmitted ? (
            <>
              <button
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white text-xs font-bold cursor-pointer border border-[#DFE3E8] dark:border-[#2E3648]"
              >
                Clear
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                  className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] disabled:opacity-40 text-[#111827] dark:text-[#F8FAFC] text-xs font-bold cursor-pointer border border-[#DFE3E8] dark:border-[#2E3648]"
                >
                  Prev
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => prev + 1)}
                    className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-black cursor-pointer"
                  >
                    Next →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-black cursor-pointer"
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
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((prev) => prev - 1)}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#0B0E14] disabled:opacity-40 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#2E3648] cursor-pointer"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex((prev) => prev + 1)}
                  className="px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#0B0E14] disabled:opacity-40 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] border border-[#DFE3E8] dark:border-[#2E3648] cursor-pointer"
                >
                  Next →
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs cursor-pointer"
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
