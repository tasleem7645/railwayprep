import React, { useState, useEffect, useRef } from 'react';
import {
  Zap, Clock, ArrowRight, Trophy,
  CheckCircle2, XCircle, RotateCcw,
  Check, X, Flame, Calendar, Share2, Globe, Play, Swords, Send, Newspaper, Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getVisibleDailyQuizzes, istTodayIso } from '../data/dailyQuizzesData';
import { getCurrentAffairsEntries, formatEntryDate } from '../data/currentAffairsData';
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
import { ServiceHub, ServiceBackBar } from './ServiceHub';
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
  // Hub landing first; a tile opens exactly one section with a back bar.
  // The quiz itself starts only from inside Today's Quiz (or a resume deep link).
  const [section, setSection] = useState(null); // 'today' | 'archive' | 'streak' | 'affairs' | 'more'
  const openSection = (next) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [activeQuiz, setActiveQuiz] = useState(null);
  
  // Streak & Stats state
  const [streakData, setStreakData] = useState(() => {
    try {
      const stored = localStorage.getItem('railwayprep_quiz_stats');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return { streak: 0, totalSolved: 0, accuracy: 0, lastAttemptDate: null };
  });

  const saveStats = (newCorrect, total, detail = null) => {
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
      // Record the daily quiz on the server for logged-in students so it
      // counts toward the server-verified streak (test_attempts, IST day).
      if (user?.id && detail?.quiz) {
        const wrong = detail.wrong || 0;
        const attempted = newCorrect + wrong;
        import('../lib/supabaseClient')
          .then(({ supabase }) => supabase.from('test_attempts').insert({
            user_id: user.id,
            test_id: `daily_quiz_${detail.quiz.id}`,
            test_title: detail.quiz.title || 'Daily Railway Quiz',
            score: Math.round((newCorrect - wrong * 0.33) * 100) / 100,
            total_marks: detail.quiz.maxMarks || total,
            correct_count: newCorrect,
            wrong_count: wrong,
            unattempted_count: Math.max(0, total - attempted),
            accuracy: attempted > 0 ? Math.round((newCorrect / attempted) * 1000) / 10 : 0,
            time_taken_seconds: Math.max(0, detail.timeTakenSeconds || 0),
            answers_json: detail.answers || {},
          }))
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
  const openQuiz = (quiz) => {
    setRunnerSavedSession(getSavedSession(dailyQuizSessionId(quiz.id)));
    setActiveQuiz(quiz);
  };
  const resumeSavedQuiz = (sessionId) => {
    const saved = getSavedSession(sessionId);
    const quiz =
      saved?.testSnapshot ||
      getVisibleDailyQuizzes().find((q) => dailyQuizSessionId(q.id) === sessionId);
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
  // Dated sets rotate by IST date: today's set first (TODAY LIVE), past
  // dated sets in Archive, future sets hidden. See dailyQuizzesData.js.
  const visibleQuizzes = getVisibleDailyQuizzes();
  const todayIso = istTodayIso();
  const todayQuizzes = visibleQuizzes.filter(q => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
  const archiveQuizzes = visibleQuizzes.filter(q => q.tag === 'ARCHIVE');
  const quizDateLabel = (quiz) => quiz.date
    ? new Date(`${quiz.date}T00:00:00+05:30`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
    : null;
  const featuredQuiz = todayQuizzes[0] || null;
  const streakDays = studyStreak ? studyStreak.activeStreak : streakData.streak;
  const caPreview = getCurrentAffairsEntries().slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Heading — real format only: question count / duration / marks come
          from the quiz data itself; free for everyone. */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-[26px] leading-tight sm:text-4xl font-extrabold text-[#102A43] tracking-tight">
            {hi ? 'रोज़ का रेलवे डेली क्विज़' : 'Daily Railway Quiz'}
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#D9F2E3] text-[#1E7A46] text-[11px] font-black uppercase tracking-wide">Free</span>
        </div>
        <p className="text-sm sm:text-[15px] font-semibold text-[#5B6570] mt-1.5">
          {new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}
          {featuredQuiz && (
            <> · {featuredQuiz.questionsCount} {hi ? 'प्रश्न' : 'Questions'} · {featuredQuiz.durationMins} {hi ? 'मिनट' : 'Mins'} · {featuredQuiz.maxMarks} {hi ? 'अंक' : 'Marks'} (+1.0, −0.33)</>
          )}
        </p>
        <p className="mt-2 text-sm">
          <span className="font-bold text-[#102A43]">{hi ? 'हिंदी' : 'English'}</span>
          <span className="text-[#5B6570]">{' | '}</span>
          <a
            href={hi ? '/daily-quiz' : '/hi/daily-quiz'}
            onClick={(e) => { if (onNavigateTab && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onNavigateTab(hi ? 'daily-quiz' : 'hi/daily-quiz'); } }}
            className="font-semibold text-[#1D6FB8] hover:underline"
          >
            {hi ? 'English' : 'हिंदी'}
          </a>
        </p>
      </div>

      {section === null ? (
        <>
          <ServiceHub
            title={hi ? 'सभी सेवाएँ' : 'All Services'}
            subtitle={hi ? 'आज का क्विज़, आर्काइव, स्ट्रीक या करंट अफेयर्स चुनें।' : "Choose today's quiz, the archive, your streak or current affairs."}
            ariaLabel={hi ? 'डेली क्विज़ सेवाएँ' : 'Daily quiz services'}
            groups={[
              {
                label: hi ? 'आज' : 'Today',
                tiles: [
                  {
                    icon: Zap, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                    title: hi ? 'आज का क्विज़' : "Today's Quiz",
                    desc: featuredQuiz
                      ? (hi ? `${featuredQuiz.questionsCount} प्रश्न · ${featuredQuiz.durationMins} मिनट · द्विभाषी, तुरंत हल के साथ` : `${featuredQuiz.questionsCount} questions · ${featuredQuiz.durationMins} mins · bilingual, instant solutions`)
                      : (hi ? 'आज का मुफ़्त द्विभाषी क्विज़' : "Today's free bilingual quiz"),
                    badge: featuredQuiz && getSavedSession(dailyQuizSessionId(featuredQuiz.id)) ? (hi ? 'जारी रखें' : 'Resume') : 'Free',
                    onClick: () => openSection('today'),
                  },
                  {
                    icon: Newspaper, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                    title: hi ? 'करंट अफेयर्स' : 'Current Affairs',
                    desc: caPreview[0] ? `${hi ? 'नवीनतम GK कैप्सूल' : 'Latest GK capsule'} · ${caPreview[0].tag}` : (hi ? 'रेलवे GK रिवीज़न कैप्सूल' : 'Railway GK revision capsules'),
                    onClick: () => openSection('affairs'),
                  },
                ],
              },
              {
                label: hi ? 'आपकी प्रगति' : 'Your Progress',
                tiles: [
                  {
                    icon: Flame, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                    title: hi ? 'स्ट्रीक और प्रगति' : 'Streak & Progress',
                    desc: streakDays > 0
                      ? (hi ? `${streakDays} दिन की स्ट्रीक · ${streakData.totalSolved} प्रश्न हल` : `${streakDays}-${streakDays === 1 ? 'day' : 'day'} streak · ${streakData.totalSolved} questions solved`)
                      : (hi ? 'आज Day 1 स्ट्रीक शुरू करें' : 'Start your Day 1 streak today'),
                    onClick: () => openSection('streak'),
                  },
                  {
                    icon: Calendar, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                    title: hi ? 'आर्काइव' : 'Archive',
                    desc: hi ? `${archiveQuizzes.length} पिछले क्विज़ फिर से हल करें` : `${archiveQuizzes.length} past quizzes to re-attempt`,
                    onClick: () => openSection('archive'),
                  },
                ],
              },
              {
                label: hi ? 'और अभ्यास' : 'More Practice',
                tiles: [
                  {
                    icon: Target, tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                    title: hi ? 'और अभ्यास' : 'More Practice',
                    desc: hi ? 'मॉक टेस्ट, PYQ और परीक्षा पेज' : 'Mock tests, PYQs and exam pages',
                    onClick: () => openSection('more'),
                  },
                  {
                    icon: Send, tint: 'bg-[#FFE3D3] text-[#C24E0A]',
                    title: hi ? 'Telegram पर डेली क्विज़' : 'Daily Quiz on Telegram',
                    desc: MONETIZATION_CONFIG.community.telegramChannelName,
                    onClick: () => window.open(MONETIZATION_CONFIG.community.telegramChannelUrl, '_blank', 'noopener,noreferrer'),
                  },
                ],
              },
            ]}
          />
          <div className="mt-6 empty:hidden">
            <ContinueTestsSection
              savedSessions={savedSessions}
              onResumeTest={resumeSavedQuiz}
              onDiscardSavedSession={onDiscardSavedSession}
              filterKinds={['daily_quiz']}
              heading="Continue your daily quiz"
            />
          </div>
        </>
      ) : (
        <div className="mb-6">
          <ServiceBackBar
            title={section === 'today' ? (hi ? 'आज का क्विज़' : "Today's Quiz") : section === 'archive' ? (hi ? 'आर्काइव' : 'Archive') : section === 'streak' ? (hi ? 'स्ट्रीक और प्रगति' : 'Streak & Progress') : section === 'affairs' ? (hi ? 'करंट अफेयर्स' : 'Current Affairs') : (hi ? 'और अभ्यास' : 'More Practice')}
            backLabel={hi ? 'सभी सेवाएँ' : 'All Services'}
            onBack={() => openSection(null)}
          />
        </div>
      )}

      {section === 'today' && (
        <div className="rounded-2xl bg-white border border-[#DFE3E8] border-l-4 border-l-[#C24E0A] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-5 sm:p-8 mb-7">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-display text-[22px] leading-tight sm:text-3xl font-extrabold text-[#102A43] tracking-tight">
              {hi ? 'आज का क्विज़' : "Today's Quiz"}
            </h2>
            <Zap className="w-6 h-6 text-[#C24E0A] shrink-0 mt-1" aria-hidden="true" />
          </div>
          <p className="text-sm text-[#3D4A57] mt-3 max-w-2xl leading-relaxed">
            {hi
              ? 'आज के करंट अफेयर्स, रेलवे GK, विज्ञान के न्यूमेरिकल और अंकगणित के शॉर्टकट के चुने हुए प्रश्न। मुफ़्त, द्विभाषी (हिंदी + English), तुरंत हल के साथ।'
              : 'Handpicked questions covering today’s current affairs, Railway GK, Science numericals and Arithmetic shortcuts. Free, bilingual (Hindi + English), with instant solutions.'}
          </p>
          {/* Streak strip — real streak / solved / accuracy data only */}
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#EAF2FF] px-4 py-3.5">
            <Flame className="w-5 h-5 text-[#C24E0A] shrink-0" aria-hidden="true" />
            <p className="min-w-0 text-sm font-bold text-[#102A43] break-words">
              {streakDays > 0
                ? (hi ? `अपनी स्ट्रीक बनाए रखें — ${streakDays} दिन` : `Keep your streak alive — ${streakDays} ${streakDays === 1 ? 'day' : 'days'}`)
                : (hi ? 'आज का क्विज़ हल करके Day 1 स्ट्रीक शुरू करें' : 'Complete today’s quiz to start your Day 1 streak')}
              {streakData.totalSolved > 0 && (
                <span className="block sm:inline font-semibold text-[#5B6570]">
                  {' '}· {streakData.totalSolved} {hi ? 'प्रश्न हल' : 'questions solved'} · {streakData.accuracy}% {hi ? 'सटीकता' : 'accuracy'}
                </span>
              )}
            </p>
          </div>
          {featuredQuiz && (
            <button
              type="button"
              onClick={() => openQuiz(featuredQuiz)}
              className="mt-5 w-full min-h-[52px] rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>{getSavedSession(dailyQuizSessionId(featuredQuiz.id)) ? (hi ? 'डेली क्विज़ जारी रखें' : 'Resume Daily Quiz') : (hi ? 'डेली क्विज़ शुरू करें' : 'Start Daily Quiz')}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {section === 'streak' && (
        <div className="rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-5 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFE3D3] text-[#C24E0A]">
              <Flame className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-[22px] sm:text-3xl font-extrabold text-[#102A43] tracking-tight">
              {hi ? 'स्ट्रीक और प्रगति' : 'Streak & Progress'}
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-5 text-center">
            <div className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-2 py-4">
              <p className="text-xl sm:text-2xl font-extrabold text-[#102A43] tabular-nums">{streakDays}</p>
              <p className="text-[11px] sm:text-xs font-semibold text-[#5B6570] mt-0.5">{hi ? 'दिन की स्ट्रीक' : 'Day streak'}</p>
            </div>
            <div className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-2 py-4">
              <p className="text-xl sm:text-2xl font-extrabold text-[#102A43] tabular-nums">{streakData.totalSolved}</p>
              <p className="text-[11px] sm:text-xs font-semibold text-[#5B6570] mt-0.5">{hi ? 'प्रश्न हल' : 'Questions solved'}</p>
            </div>
            <div className="rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] px-2 py-4">
              <p className="text-xl sm:text-2xl font-extrabold text-[#102A43] tabular-nums">{streakData.accuracy}%</p>
              <p className="text-[11px] sm:text-xs font-semibold text-[#5B6570] mt-0.5">{hi ? 'सटीकता' : 'Accuracy'}</p>
            </div>
          </div>
          <p className="text-sm text-[#3D4A57] mt-4 leading-relaxed">
            {hi
              ? 'हर दिन डेली क्विज़ पूरा करने से स्ट्रीक बढ़ती है। एक दिन छूटने पर स्ट्रीक Day 1 से फिर शुरू होती है।'
              : 'Complete the daily quiz every day to grow your streak. Missing a day restarts the streak from Day 1.'}
          </p>
          {featuredQuiz && (
            <button
              type="button"
              onClick={() => openSection('today')}
              className="mt-5 w-full min-h-[52px] rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-[15px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>{hi ? 'आज का क्विज़ खोलें' : "Open Today's Quiz"}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {section === 'more' && (
        <nav aria-label="More practice" className="rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-5 sm:p-6 flex flex-col gap-1 text-[15px]">
          <a href="/mock-tests" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">Full CBT mock tests</a>
          <a href="/pyq-explorer" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">Topic-wise PYQs</a>
          <a href="/rrb-alp" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">RRB ALP</a>
          <a href="/rrb-ntpc" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">RRB NTPC</a>
          <a href="/rrb-group-d" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">RRB Group D</a>
          <a href={MONETIZATION_CONFIG.community.telegramChannelUrl} target="_blank" rel="noopener noreferrer" className="min-h-[48px] flex items-center font-semibold text-[#1D6FB8] hover:underline">
            Daily quiz on Telegram ({MONETIZATION_CONFIG.community.telegramChannelName})
          </a>
        </nav>
      )}

      {/* Tab 1: Today's Quizzes */}
      {section === 'today' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {todayQuizzes.map(quiz => (
            <div
              key={quiz.id}
              className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCEBFA] text-[#102A43] text-[10px] font-black uppercase tracking-wide">
                    {quiz.tag}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D9F2E3] text-[#1E7A46] text-[10px] font-black uppercase tracking-wide">Free</span>
                  {quiz.date && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#C24E0A] text-[10px] font-black uppercase tracking-wide">
                      {quiz.date === todayIso ? (hi ? 'आज नया' : 'New today') : quizDateLabel(quiz)}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-[#102A43] leading-snug mb-1 break-words">
                  <button type="button" onClick={() => openQuiz(quiz)} className="text-left cursor-pointer touch-manipulation hover:underline">{quiz.title}</button>
                </h3>
                <p className="text-[13px] leading-relaxed text-[#5B6570] line-clamp-2 mb-4 break-words">
                  {quiz.subTitle}
                </p>

                <button type="button" onClick={() => openQuiz(quiz)} aria-label={quiz.title} className="grid grid-cols-3 gap-2 py-3 px-2 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] text-center mb-4 w-full cursor-pointer touch-manipulation">
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Questions</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.questionsCount} Qs</span>
                  </span>
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Marks</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.maxMarks} Marks</span>
                  </span>
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Time</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.durationMins} Mins</span>
                  </span>
                </button>

                <div className="text-[12px] text-[#3D4A57] space-y-1.5 mb-5">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C24E0A] shrink-0" />
                    <span>Bilingual (English &amp; हिन्दी)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C24E0A] shrink-0" />
                    <span>Instant scorecard and solution review</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => openQuiz(quiz)}
                className="w-full min-h-[48px] py-3 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4 fill-white shrink-0" />
                <span>{getSavedSession(dailyQuizSessionId(quiz.id)) ? `Resume Quiz — Question ${(getSavedSession(dailyQuizSessionId(quiz.id)).currentIndex || 0) + 1}` : 'Start Daily Quiz'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {section === 'today' && todayQuizzes.length === 0 && (
        <p className="text-sm text-[#5B6570]">{hi ? 'आज का क्विज़ अभी उपलब्ध नहीं है। आर्काइव से पिछले क्विज़ हल करें।' : "Today's quiz is not available yet. Re-attempt a past quiz from the Archive."}</p>
      )}

      {/* Tab 2: Archive */}
      {section === 'archive' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {archiveQuizzes.map(quiz => (
            <div
              key={quiz.id}
              className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2F6] text-[#5B6570] text-[10px] font-black uppercase tracking-wide">
                    {quiz.tag}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D9F2E3] text-[#1E7A46] text-[10px] font-black uppercase tracking-wide">Free</span>
                  {quiz.date && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2F6] text-[#5B6570] text-[10px] font-black uppercase tracking-wide">{quizDateLabel(quiz)}</span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-[#102A43] leading-snug mb-1 break-words">
                  <button type="button" onClick={() => openQuiz(quiz)} className="text-left cursor-pointer touch-manipulation hover:underline">{quiz.title}</button>
                </h3>
                <p className="text-[13px] leading-relaxed text-[#5B6570] line-clamp-2 mb-4 break-words">
                  {quiz.subTitle}
                </p>

                <button type="button" onClick={() => openQuiz(quiz)} aria-label={quiz.title} className="grid grid-cols-3 gap-2 py-3 px-2 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] text-center mb-4 w-full cursor-pointer touch-manipulation">
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Questions</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.questionsCount} Qs</span>
                  </span>
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Marks</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.maxMarks} Marks</span>
                  </span>
                  <span className="block min-w-0">
                    <span className="block text-[#5B6570] text-[10px] font-semibold break-words">Time</span>
                    <span className="block font-extrabold text-[#102A43] text-sm mt-0.5">{quiz.durationMins} Mins</span>
                  </span>
                </button>
              </div>

              <button
                onClick={() => openQuiz(quiz)}
                className="w-full min-h-[48px] py-3 rounded-xl bg-white hover:bg-[#FFF3EC] text-[#C24E0A] font-black text-sm flex items-center justify-center gap-2 border border-[#C24E0A] cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{getSavedSession(dailyQuizSessionId(quiz.id)) ? `Resume Quiz — Question ${(getSavedSession(dailyQuizSessionId(quiz.id)).currentIndex || 0) + 1}` : 'Re-attempt Past Quiz'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {section === 'archive' && archiveQuizzes.length === 0 && (
        <p className="text-sm text-[#5B6570]">{hi ? 'आर्काइव में अभी कोई पिछला क्विज़ नहीं है।' : 'No past quizzes in the archive yet.'}</p>
      )}

      {/* Current Affairs preview — real entries only, from currentAffairsData */}
      {section === 'affairs' && (
      <section aria-label={hi ? 'करंट अफेयर्स' : 'Current Affairs'}>
        <div className="flex items-end justify-between gap-3 mb-4">
          <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold text-[#102A43] tracking-tight">
            {hi ? 'करंट अफेयर्स' : 'Current Affairs'}
          </h2>
          <a
            href={hi ? '/hi/current-affairs' : '/current-affairs'}
            onClick={(e) => { if (onNavigateTab && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onNavigateTab(hi ? 'hi/current-affairs' : 'current-affairs'); } }}
            className="shrink-0 text-sm font-bold text-[#C24E0A] hover:underline"
          >
            {hi ? 'सभी देखें' : 'View all'}
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {caPreview.map((cap) => (
            <a
              key={cap.id}
              href={hi ? '/hi/current-affairs' : '/current-affairs'}
              onClick={(e) => { if (onNavigateTab && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onNavigateTab(hi ? 'hi/current-affairs' : 'current-affairs'); } }}
              className="block min-w-0 p-5 rounded-2xl bg-white border border-[#DFE3E8] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] hover:border-[#C24E0A] transition-colors"
            >
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#DCEBFA] text-[#102A43] text-[10px] font-black uppercase tracking-wide">{cap.tag}</span>
              <h3 className="mt-2.5 text-[16px] font-bold text-[#102A43] leading-snug break-words">{hi ? cap.titleHi : cap.titleEn}</h3>
              <p className="mt-1.5 text-[13px] text-[#5B6570] leading-relaxed line-clamp-2 break-words">
                {(hi && cap.pointsHi?.length ? cap.pointsHi : cap.points)?.[0]}
              </p>
              <p className="mt-2.5 text-[11px] font-bold text-[#5B6570]">
                {cap.date ? formatEntryDate(cap, lang) : (hi ? `रिवीज़न कैप्सूल · ${cap.dateLabel}` : `Revision capsule · ${cap.dateLabel}`)}
              </p>
            </a>
          ))}
        </div>
      </section>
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
      onFinishQuiz(correct, questions.length, {
        quiz,
        wrong,
        answers,
        timeTakenSeconds: Math.max(0, (quiz.durationMins || 10) * 60 - timeLeft),
      });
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
    <div className="fixed inset-0 z-50 bg-[#102A43]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="max-w-2xl w-full max-h-[92vh] bg-white border border-[#DFE3E8] rounded-2xl p-5 sm:p-6 shadow-2xl relative flex flex-col overflow-hidden">
        
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DFE3E8]">
          <div>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#DCEBFA] text-[#102A43]">
              {quiz.subject}
            </span>
            <h3 className="font-display text-sm sm:text-base font-bold text-[#102A43] mt-1.5 line-clamp-2 break-words">{quiz.title}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Viral 1-Question Friend Challenge */}
            <button
              type="button"
              onClick={handleShareChallenge}
              title="Copy or Share 1-Question Challenge Link"
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF3EC] border border-[#F0C9A8] text-xs font-bold text-[#C24E0A] hover:bg-[#FFE8D9] cursor-pointer"
            >
              {challengeCopied ? <Check className="w-3.5 h-3.5 text-[#1E7A46]" /> : <Swords className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{challengeCopied ? 'Link Copied!' : 'Challenge'}</span>
            </button>

            {/* Lang switcher */}
            <button
              onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#C3CCD4] text-xs font-semibold text-[#102A43] hover:border-[#102A43] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#C24E0A]" />
              <span>{lang === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Timer */}
            {!isSubmitted && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFF3EC] border border-[#F0C9A8] text-[#C24E0A] font-mono text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
            )}

            <button
              onClick={handleSaveAndExit}
              title="Save & exit — resume anytime"
              aria-label="Save and exit quiz"
              className="p-1.5 rounded-xl text-[#5B6570] hover:text-[#102A43] hover:bg-[#F7F9FB] cursor-pointer"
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
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-[#EAF2FF] border border-[#C9DDF5] text-xs text-[#102A43]">
              <span>Swipe left or right to move between questions. Closing the quiz saves your progress.</span>
              <button type="button" onClick={() => { setShowSwipeHint(false); try { localStorage.setItem('railwayprep_swipe_hint_seen', '1'); } catch {} }} className="font-bold text-[#C24E0A] hover:underline cursor-pointer shrink-0">Got it</button>
            </div>
          )}
          
          {/* Result view if submitted */}
          {isSubmitted && !showReview ? (
            <div className="text-center py-4 space-y-5 animate-in fade-in">
              <div className="w-16 h-16 rounded-2xl bg-[#FFF3EC] text-[#C24E0A] flex items-center justify-center mx-auto ">
                <Trophy className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl sm:text-2xl font-black text-[#102A43]">Quiz Completed</h4>
                <p className="text-xs text-[#5B6570] mt-1">Your response has been evaluated with +1.00 / -0.33 marking.</p>
              </div>

              {/* Scorecard */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl bg-[#F7F9FB] border border-[#DFE3E8] text-center">
                <div>
                  <div className="text-[10px] text-[#5B6570] uppercase font-bold break-words">Score</div>
                  <div className="text-lg sm:text-xl font-black break-all text-[#C24E0A] mt-0.5">{score} <span className="text-xs text-[#5B6570]">/ {questions.length}</span></div>
                </div>
                <div>
                  <div className="text-[10px] text-[#5B6570] uppercase font-bold break-words">Accuracy</div>
                  <div className="text-lg sm:text-xl font-black break-all text-[#102A43] mt-0.5">{accuracy}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#5B6570] uppercase font-bold break-words">Time Taken</div>
                  <div className="text-lg sm:text-xl font-black break-all text-[#102A43] mt-0.5">{formatTimer(quiz.durationMins * 60 - timeLeft)}</div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-semibold">
                <span className="text-[#1E7A46]">✓ {correctCount} Correct</span>
                <span className="text-[#B42318]">✗ {wrongCount} Incorrect</span>
                <span className="text-[#5B6570]">○ {unattemptedCount} Skipped</span>
              </div>

              {wrongCount > 0 && (
                <div className="p-3 rounded-xl bg-[#FFF3EC] border border-[#F0C9A8] text-xs text-[#7A3E0A]">
                  {wrongCount} incorrect {wrongCount === 1 ? 'question was' : 'questions were'} saved to your <strong>Mistake Notebook</strong>.
                </div>
              )}

              {wrongCount > 0 && onOpenMistakes && (
                <button
                  type="button"
                  onClick={() => { onClose?.(); onOpenMistakes(); }}
                  className="w-full py-3 rounded-xl bg-white hover:bg-[#FFF3EC] border border-[#C24E0A] text-[#C24E0A] font-bold text-xs cursor-pointer"
                >
                  Review mistakes — open Mistake Notebook ({wrongCount})
                </button>
              )}

              {/* Share the result while it is fresh, then the dismissible
                  Telegram join CTA for tomorrow's quiz. */}
              <div className="rounded-xl border border-[#DFE3E8] bg-[#F7F9FB] p-4 text-left">
                <h5 className="text-sm font-bold text-[#102A43]">Share your result</h5>
                <p className="mt-0.5 text-xs leading-5 text-[#5B6570]">
                  Send your score to a friend and challenge them to beat it in today&apos;s quiz.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleShareResult('whatsapp')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C24E0A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B34A08] cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareResult('telegram')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C3CCD4] bg-white px-4 py-2.5 text-sm font-bold text-[#102A43] hover:border-[#102A43] cursor-pointer"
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

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => setShowReview(true)}
                  className="flex-1 py-3 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-black text-xs cursor-pointer"
                >
                  Review All Questions & Solutions
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl bg-white hover:bg-[#F7F9FB] text-[#102A43] font-bold text-xs cursor-pointer border border-[#C3CCD4]"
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

                  let btnBg = 'bg-white border-[#DFE3E8] text-[#5B6570]';
                  if (isCurrent) btnBg = 'bg-[#102A43] text-white border-[#102A43] font-black scale-105';
                  else if (isCorrect) btnBg = 'bg-[#D9F2E3] text-[#1E7A46] border-[#1E7A46] font-bold';
                  else if (isWrong) btnBg = 'bg-rose-50 text-[#B42318] border-[#B42318] font-bold';
                  else if (isAnswered) btnBg = 'bg-[#FFF3EC] text-[#C24E0A] border-[#C24E0A] font-bold';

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
              <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#DFE3E8]">
                <div className="flex items-center justify-between text-xs text-[#5B6570] mb-2">
                  <span className="font-bold text-[#C24E0A]">Question {currentIndex + 1} of {questions.length}</span>
                  <span>+1.00 / -0.33</span>
                </div>
                <QuestionContentRenderer
                  text={lang === 'hi' ? (currentQ.question?.hi || currentQ.question?.en) : (currentQ.question?.en || currentQ.question?.hi)}
                  image={getQuestionImage(currentQ, lang)}
                  className="text-sm sm:text-base font-semibold text-[#102A43] leading-relaxed"
                />
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {(lang === 'hi' ? currentQ.options?.hi : currentQ.options?.en)?.map((opt, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;
                  
                  let optStyle = 'bg-white border-[#DFE3E8] text-[#1C2733] hover:border-[#102A43]';
                  if (isSubmitted) {
                    if (isCorrectOpt) optStyle = 'bg-[#EAF7EF] border-[#1E7A46] text-[#1E7A46] font-bold';
                    else if (isSelected && !isCorrectOpt) optStyle = 'bg-rose-50 border-[#B42318] text-[#B42318]';
                  } else if (isSelected) {
                    optStyle = 'bg-[#FFF3EC] border-[#C24E0A] text-[#102A43] font-bold';
                  }

                  return (
                    <div
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer ${optStyle}`}
                    >
                      <div className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 border ${
                        isSelected 
                          ? 'bg-[#C24E0A] text-white border-[#C24E0A]' 
                          : 'bg-[#F7F9FB] border-[#DFE3E8] text-[#5B6570]'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="flex-1 min-w-0 leading-relaxed break-words"><OptionContentRenderer value={opt} /></span>
                      {isSubmitted && isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" />}
                      {isSubmitted && isSelected && !isCorrectOpt && <XCircle className="w-4 h-4 text-[#B42318] shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {/* Solution box in review mode */}
              {isSubmitted && currentQ.solution && (
                <div className="p-4 rounded-xl bg-[#F7F9FB] border border-[#DFE3E8] text-xs space-y-2">
                  <div className="font-bold text-[#102A43]">Solution</div>
                  <div className="text-[#1C2733] leading-relaxed">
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
        <div className="pt-3 border-t border-[#DFE3E8] flex flex-wrap items-center justify-between gap-2">
          {!isSubmitted ? (
            <>
              <button
                onClick={handleClear}
                className="px-3 py-2 rounded-xl bg-white hover:bg-[#F7F9FB] text-[#5B6570] hover:text-[#102A43] text-xs cursor-pointer border border-[#DFE3E8]"
              >
                Clear
              </button>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => prev - 1)}
                  className="px-3 py-2 rounded-xl bg-white disabled:opacity-40 text-[#102A43] text-xs font-bold cursor-pointer border border-[#C3CCD4]"
                >
                  Prev
                </button>
                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(prev => prev + 1)}
                    className="px-4 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-xs font-black cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="px-5 py-2 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-xs font-black cursor-pointer"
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
                  className="px-3 py-1.5 rounded-lg bg-white disabled:opacity-40 text-xs font-bold text-[#102A43] border border-[#C3CCD4] cursor-pointer"
                >
                  ← Previous
                </button>
                <button
                  disabled={currentIndex === questions.length - 1}
                  onClick={() => setCurrentIndex(prev => prev + 1)}
                  className="px-3 py-1.5 rounded-lg bg-white disabled:opacity-40 text-xs font-bold text-[#102A43] border border-[#C3CCD4] cursor-pointer"
                >
                  Next →
                </button>
              </div>

              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-xs cursor-pointer"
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
