import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, CheckCircle2, XCircle, Clock, Zap, Target, 
  RotateCcw, ArrowRight, Eye, ChevronDown, ChevronUp, Share2, Award,
  Globe, Check, X, HelpCircle, BookOpen, Layers, BarChart3, Filter,
  Printer, Bookmark, Flag, Send, Swords
} from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import {
  buildCbtChallengeUrl,
  buildChallengeShareMessage,
  copyChallengeLink,
  formatChallengeTime,
  shareChallengeOnTelegram,
  shareChallengeOnWhatsApp,
} from '../utils/challengeLinkHelper';
import AdBanner from './AdBanner';
import PassProBanner from './PassProBanner';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge, { useMyContributorPanel } from './ContributorRoleBadge';
import QuestionContentRenderer, { OptionContentRenderer, MathText } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import AiInlineActionCard from './AiInlineActionCard';
import ExpectedCutoffCard from './ExpectedCutoffCard';
import ShiftLeaderboardTab from './ShiftLeaderboardTab';
import ShareScoreCardModal from './ShareScoreCardModal';
import TelegramCta from './TelegramCta';
import ReportQuestionModal from './ReportQuestionModal';
import { getCutoffBenchmark, evaluateCutoffStatus } from '../utils/cutoffCalculator';
import { renderPrintableShiftWindow } from '../utils/shiftPdfGenerator';
import { getQuestionImage } from '../utils/pyqHelper';
import { fetchCrowdTrapMap, normalizeExamKey } from '../utils/questionTelemetry';
import { supabase } from '../lib/supabaseClient';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import { computeWeakTopics } from '../utils/weakTopicInsight';
import { computeAdvancedResultAnalysis } from '../utils/advancedResultAnalysis';
import {
  computeTestSpeedReport,
  classifyQuestionSpeed,
  formatShortSec,
} from '../utils/speedAnalytics';

export default function TestResultModal({
  result,
  user = null,
  profile = null,
  hasPassPro = false,
  studyStreak = null,
  onClose,
  onNextMock = null,
  onRetake,
  onOpenPassPro,
  onOpenMistakes,
  onOpenAuth,
  hideAds = false,
}) {
  const {
    test,
    answers,
    timeTakenSeconds,
    attemptSyncedAt,
    isHistoricalReview = false,
    questionTimes = {},
    confidence = {},
  } = result;
  
  // Tabs: 'overview' | 'leaderboard' | 'solutions'
  const [activeTab, setActiveTab] = useState('overview');
  const contributorPanel = useMyContributorPanel(user?.id || profile?.id);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);

  // Real-Time Shift Leaderboard State
  const [leaderboard, setLeaderboard] = useState(null);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState(false);
  
  // Solutions Review Filters: 'all' | 'correct' | 'incorrect' | 'unattempted' | 'marked'
  const [solutionFilter, setSolutionFilter] = useState('all');
  const [selectedSection, setSelectedSection] = useState('All');
  
  // Currently inspected question in detailed review
  const [reviewIndex, setReviewIndex] = useState(0);
  
  // Language in review mode: 'hi' | 'en'
  const [reviewLang, setReviewLang] = useState('hi');
  const [reportTarget, setReportTarget] = useState(null);
  const [crowdMap, setCrowdMap] = useState({});

  useEffect(() => {
    if (activeTab !== 'solutions' || !Array.isArray(test?.questions)) return undefined;
    let active = true;
    const uids = test.questions.slice(0, 100).map((q) => q._telemetryUid || q._uid || `${test.id}_${q.originalId || q.id}`);
    fetchCrowdTrapMap(uids).then((m) => {
      if (active && m) setCrowdMap(m);
    });
    return () => {
      active = false;
    };
  }, [activeTab, test]);

  // Trigger celebration confetti for fresh submissions only
  useEffect(() => {
    if (isHistoricalReview) return;
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  }, [isHistoricalReview]);

  // Auto-save incorrect questions to Mistake Notebook (skip when reviewing past history)
  useEffect(() => {
    if (isHistoricalReview) return;
    try {
      const wrongQuestions = test.questions
        .filter((q) => {
          const userAns = answers[q.id];
          const isCorrectAns = userAns === q.correctIndex;
          return userAns !== undefined && !isCorrectAns;
        })
        .map((q) => ({
          id: q.mistakeId || `${test.id}_${q.id}`,
          shiftQuestionNo: q.shiftQuestionNo || q.id,
          subject: q.subject || q.section || 'General Science',
          topic: q.topic || 'Official Question',
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          ...(q.correctIndexHi !== undefined ? { correctIndexHi: q.correctIndexHi } : {}),
          ...(q.image ? { image: q.image } : {}),
          ...(q.image_hi ? { image_hi: q.image_hi } : {}),
          userAnswerIndex: answers[q.id],
          solution: q.solution
        }));

      if (wrongQuestions.length > 0) {
        const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
        const existing = Array.isArray(parsed) ? parsed : [];
        const existingIds = new Set(existing.map((m) => m.id));
        const toAdd = wrongQuestions.filter((w) => !existingIds.has(w.id));
        if (toAdd.length > 0) {
          localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify([...existing, ...toAdd]));
          notifyStudyStateChanged();
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [test, answers, isHistoricalReview]);

  // Compute test metrics
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;

  // Section-wise metrics accumulator
  const sectionStats = {};

  test.questions.forEach((q) => {
    const userAns = answers[q.id];
    const sec = q.section || 'General';

    if (!sectionStats[sec]) {
      sectionStats[sec] = { total: 0, correct: 0, wrong: 0, unattempted: 0 };
    }
    sectionStats[sec].total++;

    const isCorrect = userAns !== undefined && userAns === q.correctIndex;

    if (userAns === undefined) {
      unattemptedCount++;
      sectionStats[sec].unattempted++;
    } else if (isCorrect) {
      correctCount++;
      sectionStats[sec].correct++;
    } else {
      wrongCount++;
      sectionStats[sec].wrong++;
    }
  });

  const rawScore = (correctCount * test.positiveMarks) - (wrongCount * test.negativeMarks);
  const finalScore = Math.max(0, parseFloat(rawScore.toFixed(2)));
  const accuracy = (correctCount + wrongCount) > 0 
    ? Math.round((correctCount / (correctCount + wrongCount)) * 100) 
    : 0;
  const speedReport = computeTestSpeedReport(test.questions, answers, questionTimes);
  const weakInsight = computeWeakTopics(test.questions, answers);
  const advanced = computeAdvancedResultAnalysis({
    questions: test.questions,
    answers,
    confidence,
    questionTimes,
    positiveMarks: test.positiveMarks || 1,
    negativeMarks: test.negativeMarks ?? 0.33,
  });
  const [selectedScenario, setSelectedScenario] = useState(null);

  // AI Personal Mock: before-vs-now accuracy per targeted weak topic, or a
  // subject breakdown for a Diagnostic Mock. Computed only from this test's
  // questions (_chapter/_subject) and answers; no leaderboard is involved.
  const isPersonalMock = Boolean(test.isPersonalMock);
  const personalMeta = test.personalMockMeta || {};
  const isDiagnosticMock = isPersonalMock && personalMeta.mode === 'diagnostic';
  const normalizeTopicText = (raw = '') =>
    String(raw || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
  const questionMatchesWeakTopic = (q, weak) => {
    const topic = normalizeTopicText(weak?.topic);
    if (!topic) return false;
    const chapter = normalizeTopicText(q._chapter);
    if (chapter && (chapter === topic || chapter.includes(topic) || topic.includes(chapter))) return true;
    return normalizeTopicText(q._topic) === topic;
  };
  const personalImprovementRows = isPersonalMock && !isDiagnosticMock
    ? (Array.isArray(personalMeta.weakTopics) ? personalMeta.weakTopics : [])
        .slice(0, 8)
        .map((weak) => {
          const chapterQuestions = test.questions.filter((q) => questionMatchesWeakTopic(q, weak));
          const attemptedQuestions = chapterQuestions.filter((q) => answers[q.id] !== undefined);
          const correct = attemptedQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
          const currentAccuracy = attemptedQuestions.length > 0
            ? Math.round((correct / attemptedQuestions.length) * 100)
            : null;
          const beforeAccuracy = Math.round(Number(weak.accuracy || 0));
          return {
            subject: weak.subject || 'General',
            topic: weak.topic || 'Topic',
            beforeAccuracy,
            beforeTotal: Number(weak.total || 0),
            inMock: chapterQuestions.length,
            attempted: attemptedQuestions.length,
            correct,
            currentAccuracy,
            delta: currentAccuracy === null ? null : currentAccuracy - beforeAccuracy,
          };
        })
    : [];
  const diagnosticSubjectRows = isDiagnosticMock
    ? Object.values(
        test.questions.reduce((acc, q) => {
          const subject = q._subject || q.section || 'General';
          if (!acc[subject]) acc[subject] = { subject, total: 0, correct: 0, wrong: 0, unattempted: 0 };
          acc[subject].total += 1;
          if (answers[q.id] === undefined) acc[subject].unattempted += 1;
          else if (answers[q.id] === q.correctIndex) acc[subject].correct += 1;
          else acc[subject].wrong += 1;
          return acc;
        }, {})
      )
        .map((row) => ({
          ...row,
          attempted: row.correct + row.wrong,
          accuracy: row.correct + row.wrong > 0
            ? Math.round((row.correct / (row.correct + row.wrong)) * 100)
            : null,
        }))
        .sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101))
    : [];
  const diagnosticTargetTopics = isDiagnosticMock
    ? Object.values(
        test.questions.reduce((acc, q) => {
          if (answers[q.id] === undefined || !q._chapter) return acc;
          const key = `${q._subject || q.section || 'General'}::${q._chapter}`;
          if (!acc[key]) {
            acc[key] = { subject: q._subject || q.section || 'General', topic: q._chapter, attempted: 0, correct: 0 };
          }
          acc[key].attempted += 1;
          if (answers[q.id] === q.correctIndex) acc[key].correct += 1;
          return acc;
        }, {})
      )
        .map((row) => ({ ...row, accuracy: Math.round((row.correct / row.attempted) * 100) }))
        .filter((row) => row.accuracy < 100)
        .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
        .slice(0, 5)
    : [];

  const jumpToQuestionInSolutions = (questionId) => {
    setSolutionFilter('all');
    setSelectedSection('All');
    const targetIdx = test.questions.findIndex((q) => q.id === questionId);
    setReviewIndex(targetIdx >= 0 ? targetIdx : 0);
    setActiveTab('solutions');
  };

  // Stable topic quizzes have a fixed ID, so their attempts aggregate into
  // a per-quiz leaderboard. Other custom quizzes are one-off drills.
  const isStableTopicQuiz = String(test.id || '').startsWith('pyq_topic_stable_');
  // Personal mocks are recorded for the student's own history only and
  // never join a leaderboard (enforced in the database RPCs as well).
  const showLeaderboard = !test.isPersonalMock && (!test.isCustomTopicQuiz || isStableTopicQuiz);

  const fetchLeaderboard = async () => {
    setLoadingLeaderboard(true);
    setLeaderboardError(false);
    try {
      const { data, error } = await supabase.rpc('get_shift_leaderboard', {
        p_test_id: test.id,
        p_user_score: finalScore,
      });
      if (error) throw error;
      if (data) setLeaderboard(data);
    } catch (e) {
      console.warn('Leaderboard fetch notice:', e);
      setLeaderboardError(true);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    if (showLeaderboard) {
      fetchLeaderboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test.id, finalScore, attemptSyncedAt, showLeaderboard]);

  // Rank/percentile come only from recorded attempts. A percentile needs a
  // meaningful sample, so below 10 participants we say so plainly instead.
  const totalParticipants =
    leaderboard && leaderboard.total_participants != null
      ? Number(leaderboard.total_participants)
      : null;
  const hasLiveLeaderboard = Boolean(totalParticipants !== null && totalParticipants >= 1);
  const liveRank = leaderboard?.user_rank ?? leaderboard?.my_row?.rank ?? null;
  const displayPercentile =
    hasLiveLeaderboard && totalParticipants >= 10 && leaderboard.user_percentile != null
      ? Number(leaderboard.user_percentile).toFixed(1)
      : null;
  const rankLabel = displayPercentile
    ? liveRank
      ? `Rank #${liveRank} of ${totalParticipants}`
      : `${totalParticipants} students attempted`
    : hasLiveLeaderboard && totalParticipants < 10
    ? `Among the first ${totalParticipants} students on this test`
    : 'Leaderboard rank unavailable';

  const getOptionsList = (q, lang) => {
    if (!q || !q.options) return [];
    if (Array.isArray(q.options)) {
      return q.options.map(o => (typeof o === 'object' && o !== null ? (o[lang] || o['en'] || '') : String(o)));
    }
    return q.options[lang] || q.options['en'] || q.options['hi'] || [];
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  // Filter questions for the solutions review list
  const filteredQuestions = test.questions.filter((q) => {
    const userAns = answers[q.id];
    const isCorrect = userAns === q.correctIndex;
    const isAttempted = userAns !== undefined;

    if (selectedSection !== 'All' && q.section !== selectedSection) {
      return false;
    }

    if (solutionFilter === 'correct') return isCorrect;
    if (solutionFilter === 'incorrect') return isAttempted && !isCorrect;
    if (solutionFilter === 'unattempted') return !isAttempted;
    return true; // 'all'
  });

  const activeReviewQ = filteredQuestions[reviewIndex] || filteredQuestions[0] || test.questions[0];

  const [challengerName, setChallengerName] = useState(() => {
    try {
      return (
        localStorage.getItem('railwayprep_challenger_name') ||
        profile?.full_name ||
        user?.user_metadata?.full_name ||
        (user?.email ? user.email.split('@')[0] : 'A RailwayPrep student')
      );
    } catch {
      return profile?.full_name || 'A RailwayPrep student';
    }
  });
  const [copyFeedback, setCopyFeedback] = useState('');

  const buildMyChallenge = () => {
    const name = (challengerName || '').trim() || 'A RailwayPrep student';
    try {
      localStorage.setItem('railwayprep_challenger_name', name);
    } catch {}
    // Challenge the same paper: for live/mega payloads the catalog id is the
    // base paper, so the friend's link always resolves to a real test.
    const url = buildCbtChallengeUrl({
      testId: test.baseTestId || test.id,
      testTitle: test.title,
      score: finalScore,
      maxMarks: test.maxMarks,
      accuracy,
      challengerName: name,
      timeTakenSeconds,
    });
    const message = buildChallengeShareMessage({
      challengerName: name,
      score: finalScore,
      maxMarks: test.maxMarks,
      accuracy,
      testTitle: test.title,
      url,
    });
    return { url, message };
  };

  const handleShareChallenge = () => {
    const { message } = buildMyChallenge();
    shareChallengeOnWhatsApp(message);
  };

  const handleShareTelegram = () => {
    const { url, message } = buildMyChallenge();
    shareChallengeOnTelegram(url, message);
  };

  const handleCopyChallenge = async () => {
    const { url } = buildMyChallenge();
    const ok = await copyChallengeLink(url);
    setCopyFeedback(ok ? 'Challenge link copied ✓' : 'Copy failed — long-press the link to copy');
    window.setTimeout(() => setCopyFeedback(''), 3000);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#102A43]/60 overflow-y-auto overscroll-contain p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:p-6 flex justify-center select-none">
      <div className="w-full max-w-5xl min-w-0 bg-[#F5F8FC] text-[#1C2733] border border-[#E3EAF2] rounded-2xl shadow-[0_8px_32px_rgba(16,42,67,0.18)] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-7 my-auto">
        
        {/* Top Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#DFE3E8]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-[10px] bg-[#EEF3F9] border border-[#E3EAF2] text-[#102A43] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                  isHistoricalReview
                    ? 'bg-[#EAF2F8] text-[#1D6FB8] border border-[#C9DCEC]'
                    : 'bg-[#EAF2F8] text-[#1D6FB8]'
                }`}>
                  {isHistoricalReview ? 'SAVED ATTEMPT REVIEW' : 'TEST COMPLETED'}
                </span>
                <span className="text-xs text-[#68707A]">{test.shiftDate || 'Official Paper'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#102A43] tracking-tight mt-1 break-words">{test.title}</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() =>
                renderPrintableShiftWindow(test, {
                  langMode: reviewLang === 'hi' ? 'bilingual' : 'en',
                  layoutMode: 'solved',
                })
              }
              className="min-h-[44px] px-3 py-2 rounded-[10px] justify-center text-center bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1D6FB8] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-[#DFE3E8]"
              title="Generate A4 Bilingual Solved Paper PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Solved Paper PDF</span>
            </button>
            {onOpenMistakes && wrongCount > 0 && (
              <button
                onClick={onOpenMistakes}
                className="min-h-[44px] px-3 py-2 rounded-[10px] justify-center text-center bg-[#FBEDEB] hover:bg-[#FBEDEB] text-[#B42318] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-[#EFC4C0]"
                title="Open Saved Mistake Notebook"
              >
                <Bookmark className="w-3.5 h-3.5 fill-[#FBEDEB]" />
                <span>Review mistakes ({wrongCount})</span>
              </button>
            )}
            <button
              onClick={onRetake}
              className="min-h-[44px] px-3 py-2 rounded-[10px] justify-center text-center bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1C2733] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake</span>
            </button>
            <button
              onClick={onClose}
              className="col-span-2 order-first sm:order-none min-h-[44px] px-4 rounded-[10px] bg-[#102A43] hover:bg-[#1B3A5C] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Exit to Tests
            </button>
          </div>
        </div>

        {/* Daily Live Test strip: rank comes only from recorded attempts */}
        {test.isLiveDaily && (
          <div className="mt-5 p-4 sm:p-5 rounded-2xl border border-[#F0C9A8] bg-white shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Trophy className="w-5 h-5 text-[#B42318] shrink-0" aria-hidden="true" />
              <div className="text-[13px] text-[#3D4A57]">
                <div className="font-bold text-[#102A43]">Daily All-India Live Test submitted</div>
                <div>
                  {displayPercentile
                    ? `Live rank ${liveRank ? `#${liveRank}` : ''} · ${displayPercentile} percentile among ${totalParticipants} recorded attempts.`
                    : hasLiveLeaderboard
                      ? `Among the first ${totalParticipants} recorded attempt${totalParticipants === 1 ? '' : 's'} on today's live test. Percentile appears after 10 attempts.`
                      : 'Your live rank will appear here once recorded attempts are available. Log in with a free account to record your rank against your name.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className="min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[#102A43] hover:bg-[#1B3A5C] text-white font-bold text-[13px] cursor-pointer touch-manipulation"
            >
              View Live Leaderboard
            </button>
          </div>
        )}

        {/* Friend Challenge comparison: both scores, accuracy and time */}
        {test.challengedBy && (
          <section
            aria-label="Friend challenge result"
            className={`mt-5 p-4 sm:p-5 rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] border ${
              Number(finalScore) > Number(test.challengedBy.score || 0)
                ? 'bg-[#E7F3EC] border-[#BFDCCB]'
                : Number(finalScore) === Number(test.challengedBy.score || 0)
                ? 'bg-[#FFF3E8] border-[#F3C9A8]'
                : 'bg-[#FBEDEB] border-[#EFC4C0]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Swords className="w-5 h-5 text-[#B34A08] shrink-0" aria-hidden="true" />
              <h3 className="font-bold text-[15px] text-[#102A43]">
                {Number(finalScore) > Number(test.challengedBy.score || 0)
                  ? `You win! You beat ${test.challengedBy.challengerName} by ${(Number(finalScore) - Number(test.challengedBy.score || 0)).toFixed(2)} marks`
                  : Number(finalScore) === Number(test.challengedBy.score || 0)
                  ? `It is a tie with ${test.challengedBy.challengerName}!`
                  : `${test.challengedBy.challengerName} wins by ${(Number(test.challengedBy.score || 0) - Number(finalScore)).toFixed(2)} marks — challenge back!`}
              </h3>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-[12px] bg-white border border-[#E3EAF2] text-center">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">You</div>
                <div className="text-[22px] font-bold text-[#102A43] tabular-nums">
                  {finalScore} <span className="text-xs font-normal text-[#68707A]">/ {test.maxMarks}</span>
                </div>
                <div className="text-[12px] text-[#5B6570] tabular-nums">
                  {accuracy}% accuracy{formatChallengeTime(timeTakenSeconds) ? ` · ${formatChallengeTime(timeTakenSeconds)}` : ''}
                </div>
              </div>
              <div className="p-3.5 rounded-[12px] bg-white border border-[#E3EAF2] text-center">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A] truncate">
                  {test.challengedBy.challengerName}
                </div>
                <div className="text-[22px] font-bold text-[#102A43] tabular-nums">
                  {test.challengedBy.score} <span className="text-xs font-normal text-[#68707A]">/ {test.challengedBy.maxMarks}</span>
                </div>
                <div className="text-[12px] text-[#5B6570] tabular-nums">
                  {test.challengedBy.accuracy}% accuracy
                  {formatChallengeTime(test.challengedBy.timeTakenSeconds)
                    ? ` · ${formatChallengeTime(test.challengedBy.timeTakenSeconds)}`
                    : ''}
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleShareChallenge}
                className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-bold text-[13px] cursor-pointer flex items-center gap-1.5 touch-manipulation transition-colors"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" /> Share Result on WhatsApp
              </button>
              <button
                type="button"
                onClick={handleCopyChallenge}
                className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#FFF3EC] border border-[#C3CCD4] text-[#102A43] font-bold text-[13px] cursor-pointer touch-manipulation"
              >
                Challenge Back / Another Friend
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('solutions')}
                className="flex-1 sm:flex-none justify-center min-h-[48px] px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] font-bold text-[13px] cursor-pointer touch-manipulation"
              >
                View Solutions
              </button>
            </div>
            {copyFeedback && <p className="mt-2 text-[12.5px] font-semibold text-[#1E7A46]" role="status">{copyFeedback}</p>}
          </section>
        )}

        {/* 4 Key Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Total Score</div>
            <div className="text-[26px] leading-tight font-extrabold text-[#102A43] mt-1 tabular-nums">
              {finalScore} <span className="text-xs text-[#68707A] font-normal">/ {test.maxMarks}</span>
            </div>
            <div className="text-[10px] text-[#1D6FB8] font-medium mt-0.5">With -0.33 negative marking</div>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Accuracy</div>
            <div className="text-[26px] leading-tight font-extrabold text-[#102A43] mt-1 tabular-nums">{accuracy}%</div>
            <div className="text-[11px] font-semibold mt-0.5"><span className="text-[#1E7A46]">{correctCount} Correct</span><span className="text-[#68707A]"> • {wrongCount} Wrong</span></div>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A] flex items-center gap-1.5">
              <span>{displayPercentile ? 'Live Percentile' : 'Leaderboard'}</span>
              {hasLiveLeaderboard && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#B42318] text-white text-[9px] font-bold uppercase tracking-wide">
                  LIVE
                </span>
              )}
            </div>
            <div className="text-[26px] leading-tight font-extrabold text-[#102A43] mt-1 tabular-nums">
              {displayPercentile
                ? `${displayPercentile}%ile`
                : hasLiveLeaderboard && liveRank
                ? `#${liveRank}`
                : showLeaderboard && loadingLeaderboard
                ? '…'
                : '—'}
            </div>
            <div className="text-[10px] text-[#68707A] font-medium mt-0.5">
              {!showLeaderboard
                ? isPersonalMock
                  ? 'Personal mock — saved to your history, no leaderboard'
                  : 'Practice quiz — no leaderboard'
                : displayPercentile
                ? liveRank
                  ? `Rank #${liveRank} of ${totalParticipants} students`
                  : `${totalParticipants} students attempted`
                : hasLiveLeaderboard && totalParticipants < 10
                ? `You are among the first ${totalParticipants} students to attempt this test`
                : hasLiveLeaderboard && liveRank
                ? `Rank #${liveRank} of ${totalParticipants} students`
                : loadingLeaderboard
                ? 'Loading live leaderboard…'
                : totalParticipants === 0
                ? 'No recorded attempts on this test yet'
                : 'Leaderboard unavailable right now'}
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Time Taken</div>
            <div className="text-[26px] leading-tight font-extrabold text-[#102A43] mt-1 tabular-nums">{formatTime(timeTakenSeconds)}</div>
            <div className="text-[10px] text-[#68707A] font-medium mt-0.5">Avg ~{Math.round(timeTakenSeconds / test.questions.length)}s / question</div>
          </div>
        </div>

        {/* AI Personal Mock: weak-topic improvement / diagnostic breakdown */}
        {isPersonalMock && (
          <section
            aria-label={isDiagnosticMock ? 'Diagnostic subject breakdown' : 'Weak-topic improvement'}
            className="mb-6 rounded-2xl border border-[#F0C9A8] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] sm:p-5"
          >
            <h3 className="text-[15px] font-extrabold text-[#102A43] flex items-center gap-2">
              <Target className="w-4 h-4 text-[#C24E0A]" aria-hidden="true" />
              <span>{isDiagnosticMock ? 'Diagnostic Breakdown' : 'Weak-Topic Improvement'}</span>
            </h3>
            {isDiagnosticMock ? (
              <>
                <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
                  Your subject-wise accuracy in this diagnostic mock, weakest first.
                </p>
                <div className="mt-3 space-y-2.5">
                  {diagnosticSubjectRows.map((row) => (
                    <div key={row.subject} className="rounded-[12px] border border-[#E3EAF2] bg-[#F5F8FC] px-3.5 py-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="text-[13px] font-bold text-[#1C2733]">{row.subject}</span>
                        <span className="text-[12px] font-semibold text-[#5B6570] tabular-nums">
                          {row.accuracy === null ? 'Not attempted' : `${row.accuracy}% accuracy`}
                          {' · '}{row.correct} correct / {row.wrong} wrong
                          {row.unattempted > 0 ? ` / ${row.unattempted} skipped` : ''}
                        </span>
                      </div>
                      <span className="mt-2 block h-1.5 w-full rounded-full bg-[#E4E9EF] overflow-hidden">
                        <span
                          className={`block h-full rounded-full ${(row.accuracy ?? 0) >= 75 ? 'bg-[#1E7A46]' : (row.accuracy ?? 0) >= 50 ? 'bg-[#102A43]' : 'bg-[#C24E0A]'}`}
                          style={{ width: `${row.accuracy ?? 0}%` }}
                        />
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[13px] leading-5 text-[#1C2733] bg-[#FFF3E8] border border-[#F3C9A8] rounded-[12px] px-3.5 py-2.5">
                  <strong>Your next Personal Mock will target these topics</strong>
                  {diagnosticTargetTopics.length > 0 ? (
                    <>
                      {': '}
                      {diagnosticTargetTopics
                        .map((t) => `${t.topic} (${t.subject}, ${t.accuracy}%)`)
                        .join(' · ')}
                      {'. It will be built automatically from this result.'}
                    </>
                  ) : (
                    ' based on this diagnostic result.'
                  )}
                </p>
              </>
            ) : personalImprovementRows.length > 0 ? (
              <>
                <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
                  Accuracy on each targeted weak topic before this mock, compared with your
                  accuracy on that chapter in this mock.
                </p>
                <div className="mt-3 space-y-2.5">
                  {personalImprovementRows.map((row) => (
                    <div
                      key={`${row.subject}::${row.topic}`}
                      className="rounded-[12px] border border-[#E3EAF2] bg-[#F5F8FC] px-3.5 py-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="text-[13px] font-bold text-[#1C2733]">
                          {row.topic}
                          <span className="ml-2 text-[11px] font-semibold text-[#68707A]">{row.subject}</span>
                        </span>
                        {row.delta === null ? (
                          <span className="text-[12px] font-semibold text-[#68707A]">
                            {row.inMock === 0 ? 'Not covered in this mock' : 'Not attempted in this mock'}
                          </span>
                        ) : (
                          <span
                            className={`text-[12px] font-bold tabular-nums ${
                              row.delta > 0 ? 'text-[#1E7A46]' : row.delta < 0 ? 'text-[#B42318]' : 'text-[#68707A]'
                            }`}
                          >
                            {row.delta > 0 ? `▲ +${row.delta}` : row.delta < 0 ? `▼ ${row.delta}` : 'No change'}
                            {row.delta !== 0 ? ' pts' : ''}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-3 text-[12px] tabular-nums">
                        <div>
                          <div className="font-semibold text-[#68707A]">
                            Before · {row.beforeAccuracy}%
                            {row.beforeTotal > 0 ? ` (${row.beforeTotal} answered)` : ''}
                          </div>
                          <span className="mt-1.5 block h-1.5 w-full rounded-full bg-[#E4E9EF] overflow-hidden">
                            <span className="block h-full rounded-full bg-[#68707A]" style={{ width: `${Math.min(100, Math.max(0, row.beforeAccuracy))}%` }} />
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold text-[#102A43]">
                            This mock · {row.currentAccuracy === null ? '—' : `${row.currentAccuracy}%`}
                            {row.attempted > 0 ? ` (${row.correct}/${row.attempted} correct)` : ''}
                          </div>
                          <span className="mt-1.5 block h-1.5 w-full rounded-full bg-[#E4E9EF] overflow-hidden">
                            <span
                              className={`block h-full rounded-full ${(row.currentAccuracy ?? 0) >= 75 ? 'bg-[#1E7A46]' : (row.currentAccuracy ?? 0) >= 50 ? 'bg-[#102A43]' : 'bg-[#C24E0A]'}`}
                              style={{ width: `${row.currentAccuracy ?? 0}%` }}
                            />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
                This mock was built from your recent performance. Your next Personal Mock will
                keep targeting the topics where your accuracy is lowest.
              </p>
            )}
            {wrongCount > 0 && onOpenMistakes && (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="mt-3 inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-[10px] border border-[#EFC4C0] bg-[#FBEDEB] px-4 py-2.5 text-sm font-bold text-[#B42318] hover:bg-[#FBEDEB] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {`Re-attempt wrong questions (${wrongCount}) in Mistake Diary`}
              </button>
            )}
          </section>
        )}

        {/* Primary next step for learning, directly under the score and
            before any share/Telegram ask. */}
        <section
          aria-label="What to do next"
          className="mb-6 rounded-2xl border border-[#E3EAF2] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] sm:p-5"
        >
          <h3 className="text-[15px] font-extrabold text-[#102A43]">What to do next</h3>
          <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
            {wrongCount > 0
              ? `Review your ${wrongCount} wrong answer${wrongCount === 1 ? '' : 's'} first — that is where the next marks come from.`
              : 'No wrong answers in this attempt. Keep the momentum with the next mock.'}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {wrongCount > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSolutionFilter('incorrect');
                  setSelectedSection('All');
                  setReviewIndex(0);
                  setActiveTab('solutions');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] bg-[#C24E0A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B34A08] cursor-pointer"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                {`Review wrong answers (${wrongCount})`}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => (onNextMock ? onNextMock() : onClose())}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] bg-[#C24E0A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#B34A08] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                Next mock
              </button>
            )}
            {!weakInsight.insufficient && weakInsight.weakest[0]?.pyqLink ? (
              <a
                href={weakInsight.weakest[0].pyqLink.href}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#C9DCEC] bg-[#EAF2F8] px-4 py-2.5 text-sm font-bold text-[#1D6FB8] hover:bg-[#DCEBF6] text-center"
              >
                <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
                {`Practise weakest topic: ${weakInsight.weakest[0].chapter}`}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSolutionFilter('all');
                  setSelectedSection('All');
                  setReviewIndex(0);
                  setActiveTab('solutions');
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#C9DCEC] bg-[#EAF2F8] px-4 py-2.5 text-sm font-bold text-[#1D6FB8] hover:bg-[#DCEBF6] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Review all solutions
              </button>
            )}
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={() => (onNextMock ? onNextMock() : onClose())}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#DFE3E8] bg-white px-4 py-2.5 text-sm font-bold text-[#102A43] hover:bg-[#F7F9FB] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                Next mock
              </button>
            )}
          </div>
        </section>

        {/* Share your result + Telegram: after the learning next step.
            These actions previously sat as small buttons in the crowded header;
            they now have one prominent, labelled home (no duplicates). */}
        <section
          aria-label="Share your result"
          className="mb-6 rounded-2xl border border-[#F0C9A8] bg-white p-4 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] sm:p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-extrabold text-[#102A43]">Share your result</h3>
            <p className="text-[13px] tabular-nums text-[#5B6570]">
              Score <strong className="text-[#102A43]">{finalScore} / {test.maxMarks}</strong>
              {' · '}Accuracy <strong className="text-[#102A43]">{accuracy}%</strong>
            </p>
          </div>
          <p className="mt-1 text-[13px] leading-5 text-[#5B6570]">
            Challenge a friend to attempt the same test and beat your score — the link carries your
            score, accuracy and time taken.
          </p>
          <label className="mt-3 flex flex-col gap-1 text-[12px] font-semibold text-[#5B6570]">
            Your name on the challenge
            <input
              type="text"
              value={challengerName}
              onChange={(e) => setChallengerName(e.target.value.slice(0, 40))}
              maxLength={40}
              className="min-h-[44px] rounded-[10px] border border-[#C3CCD4] bg-white px-3 py-2 text-sm font-semibold text-[#102A43] outline-none focus:border-[#C24E0A] focus:ring-2 focus:ring-[#C24E0A]/25"
              placeholder="A RailwayPrep student"
            />
          </label>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setIsShareCardOpen(true)}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#F3C9A8] bg-[#FFF3E8] px-4 py-2.5 text-sm font-bold text-[#B34A08] hover:bg-[#FFE8D6] cursor-pointer"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share score card
            </button>
            <button
              type="button"
              onClick={handleShareChallenge}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#F3C9A8] bg-white px-4 py-2.5 text-sm font-bold text-[#B34A08] hover:bg-[#FFF3E8] cursor-pointer"
            >
              <Swords className="h-4 w-4" aria-hidden="true" />
              Challenge on WhatsApp
            </button>
            <button
              type="button"
              onClick={handleShareTelegram}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#C9DCEC] bg-white px-4 py-2.5 text-sm font-bold text-[#1D6FB8] hover:bg-[#EAF2F8] cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Challenge on Telegram
            </button>
            <button
              type="button"
              onClick={handleCopyChallenge}
              className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-[10px] border border-[#C3CCD4] bg-white px-4 py-2.5 text-sm font-bold text-[#102A43] hover:bg-[#F6F8F9] cursor-pointer"
            >
              Copy challenge link
            </button>
          </div>
          {copyFeedback && <p className="mt-2 text-[12.5px] font-semibold text-[#1E7A46]" role="status">{copyFeedback}</p>}
          <TelegramCta
            placement="test-result"
            className="mt-3"
            title="Keep the practice going on Telegram"
            subtitle={`Join ${MONETIZATION_CONFIG.community.telegramChannelName} free for the daily quiz, GK capsule and exam updates.`}
          />
        </section>

        {/* High-Converting Monetization / AdSlot */}
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-wide text-[#5B6B7C]">Your Pass <PassTypeBadge profile={hasPassPro ? profile : { pass_type: 'free' }} /><ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short /></div>
          <PassProBanner variant="light" onOpenPassPro={onOpenPassPro} hide={hideAds} profile={profile} />
        </div>
        <AdBanner slot="result" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />

        {/* Guest Effort Capture Card (First "Aha!" Moment -> Permanent Cloud User) */}
        {!user && onOpenAuth && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#FFF3EA] border border-[#F0C9A8] shadow-[0_1px_3px_rgba(16,42,67,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#F0C9A8] text-[#B34A08] text-[10px] font-black uppercase">
                <Zap className="w-3 h-3" />
                <span>Free Cloud Sync • Unlock Shifts 2 &amp; 3</span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#102A43]">
                {wrongCount > 0
                  ? `Apni ${wrongCount} Galatiyan SM-2 Revision Queue me Save Karein + Shifts 2 & 3 FREE Kholen`
                  : `Score (${finalScore}/${test.maxMarks}) Cloud Sync Karein + Sabhi Exams ke Shifts 2 & 3 FREE Kholen`}
              </h3>
              <p className="text-xs text-[#3D4A57] leading-relaxed">
                Browser close hone par aapka Mistake Notebook aur All-India Rank history gayab na ho — 10 second me free account se save karein.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenAuth(
                  wrongCount > 0
                    ? `Save your ${wrongCount} mistakes to Mistake Notebook & unlock Shifts 2 & 3 FREE!`
                    : `Save your score (${finalScore}/${test.maxMarks}) & unlock Shifts 2 & 3 FREE!`
                )
              }
              className="min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white rp-keep-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
            >
              <span>Save Progress &amp; Unlock Shifts FREE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Switcher: Overview vs Live Leaderboard vs Detailed Solutions */}
        <div className="flex bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] px-2 mb-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#C24E0A] text-[#102A43]'
                : 'border-transparent text-[#68707A] hover:text-[#102A43]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Scorecard & Cutoff</span>
          </button>
          {showLeaderboard && (
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'leaderboard'
                  ? 'border-[#C24E0A] text-[#102A43]'
                  : 'border-transparent text-[#68707A] hover:text-[#102A43]'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Live Leaderboard</span>
              {hasLiveLeaderboard && (
                <span className="px-1.5 py-0.5 rounded-[8px] bg-[#FFF3E8] text-[#B34A08] text-[10px] font-bold">
                  {totalParticipants}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActiveTab('solutions')}
            className={`min-h-[44px] px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'solutions'
                ? 'border-[#C24E0A] text-[#102A43]'
                : 'border-transparent text-[#68707A] hover:text-[#102A43]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Detailed Solutions & Review ({test.questions.length})</span>
          </button>
        </div>

        {/* TAB CONTENT 1: OVERVIEW, CUTOFF METER & SECTION BREAKDOWN */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Expected Cutoff Meter */}
            <ExpectedCutoffCard test={test} finalScore={finalScore} />

            {/* Section Breakdown Table */}
            <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
              <h3 className="text-[15px] font-extrabold text-[#102A43] mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#1D6FB8]" />
                <span>Section-Wise Performance Breakdown</span>
              </h3>
              <div className="overflow-x-auto max-w-full">
                <table className="w-full min-w-[580px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] text-[#68707A]">
                      <th className="pb-2.5 font-semibold">Section</th>
                      <th className="pb-2.5 font-semibold text-center">Questions</th>
                      <th className="pb-2.5 font-semibold text-center text-[#1E7A46]">Correct</th>
                      <th className="pb-2.5 font-semibold text-center text-[#B42318]">Incorrect</th>
                      <th className="pb-2.5 font-semibold text-center text-[#68707A]">Unattempted</th>
                      <th className="pb-2.5 font-semibold text-center">Accuracy</th>
                      <th className="pb-2.5 font-semibold text-right text-[#1D6FB8]">Net Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFE3E8]">
                    {Object.entries(sectionStats).map(([sec, stats]) => {
                      const secMarks = Math.max(0, (stats.correct * test.positiveMarks) - (stats.wrong * test.negativeMarks)).toFixed(2);
                      const secAcc = (stats.correct + stats.wrong) > 0 ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100) : 0;
                      return (
                        <tr key={sec} className="hover:bg-[#F7F9FB]">
                          <td className="py-3 font-semibold text-[#1C2733]">{sec}</td>
                          <td className="py-3 text-center text-[#1C2733]">{stats.total}</td>
                          <td className="py-3 text-center text-[#1E7A46] font-bold">{stats.correct}</td>
                          <td className="py-3 text-center text-[#B42318] font-bold">{stats.wrong}</td>
                          <td className="py-3 text-center text-[#68707A]">{stats.unattempted}</td>
                          <td className="py-3 text-center font-semibold text-[#1C2733]">
                            <span className="tabular-nums">{secAcc}%</span>
                            <span className="block mx-auto mt-1.5 h-1.5 w-16 rounded-full bg-[#E4E9EF] overflow-hidden">
                              <span className={`block h-full rounded-full ${secAcc >= 75 ? 'bg-[#1E7A46]' : secAcc >= 50 ? 'bg-[#102A43]' : 'bg-[#C24E0A]'}`} style={{ width: `${secAcc}%` }} />
                            </span>
                          </td>
                          <td className="py-3 text-right font-bold text-[#1D6FB8]">+{secMarks}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Advanced analysis: guess analysis, likely error reasons, what-if */}
            <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
              <h3 className="text-[15px] font-extrabold text-[#102A43] mb-1 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#C24E0A]" />
                <span>Guess Analysis — Did Guessing Help or Hurt?</span>
              </h3>
              {!advanced.guessAnalysis.hasConfidenceData ? (
                <p className="text-xs text-[#68707A] leading-relaxed">
                  In your next test, mark each answer <strong className="text-[#1E7A46]">Sure</strong> or{' '}
                  <strong className="text-[#B34A08]">Guess</strong> on the question screen. Your result will then
                  show exactly how many marks guessing added or cost you — no guesswork in the analysis itself.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="p-3.5 rounded-[12px] bg-[#E7F3EC] border border-[#BFDCCB]">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#1E7A46]">Sure answers</div>
                      <div className="text-lg font-bold text-[#102A43] mt-0.5 tabular-nums">
                        {advanced.guessAnalysis.sure.accuracy ?? '—'}%
                        <span className="text-[11px] font-semibold text-[#68707A]"> accuracy</span>
                      </div>
                      <div className="text-[11px] text-[#5B6570] tabular-nums">
                        {advanced.guessAnalysis.sure.correct} correct · {advanced.guessAnalysis.sure.wrong} wrong ·{' '}
                        {advanced.guessAnalysis.sure.netMarks >= 0 ? '+' : ''}{advanced.guessAnalysis.sure.netMarks} marks
                      </div>
                    </div>
                    <div className="p-3.5 rounded-[12px] bg-[#FFF3E8] border border-[#F3C9A8]">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#B34A08]">Marked guesses</div>
                      <div className="text-lg font-bold text-[#102A43] mt-0.5 tabular-nums">
                        {advanced.guessAnalysis.guess.accuracy ?? '—'}%
                        <span className="text-[11px] font-semibold text-[#68707A]"> accuracy</span>
                      </div>
                      <div className="text-[11px] text-[#5B6570] tabular-nums">
                        {advanced.guessAnalysis.guess.correct} correct · {advanced.guessAnalysis.guess.wrong} wrong ·{' '}
                        {advanced.guessAnalysis.guess.netMarks >= 0 ? '+' : ''}{advanced.guessAnalysis.guess.netMarks} marks
                      </div>
                    </div>
                  </div>
                  {advanced.guessAnalysis.advice && (
                    <p className="mt-3 text-[13px] leading-5 text-[#1C2733] bg-[#F5F8FC] border border-[#E3EAF2] rounded-[12px] px-3.5 py-2.5">
                      {advanced.guessAnalysis.advice}
                    </p>
                  )}
                  {advanced.guessAnalysis.unmarkedAttempted > 0 && (
                    <p className="mt-2 text-[11px] text-[#68707A]">
                      {advanced.guessAnalysis.unmarkedAttempted} attempted question
                      {advanced.guessAnalysis.unmarkedAttempted === 1 ? ' was' : 's were'} not marked Sure or Guess,
                      so {advanced.guessAnalysis.unmarkedAttempted === 1 ? 'it is' : 'they are'} not counted above.
                    </p>
                  )}
                </>
              )}

              {advanced.errorReasons.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-[13px] font-bold text-[#102A43]">Why Marks Were Lost</h4>
                  <p className="text-[11px] text-[#68707A] mt-0.5">
                    Likely reasons from your recorded time, confidence marks and answer pattern. Tap a question
                    number to see its solution.
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {advanced.errorReasons.map((cat) => (
                      <div key={cat.id} className="p-3.5 rounded-[12px] border border-[#E3EAF2] bg-[#F5F8FC]">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span className="text-[13px] font-bold text-[#1C2733]">{cat.label}</span>
                          <span className="text-[11px] font-bold text-[#B42318] tabular-nums">
                            {cat.count} Qs · {cat.marksAtStake} marks at stake
                          </span>
                        </div>
                        <p className="text-[11px] leading-4 text-[#68707A] mt-1">{cat.description}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {cat.items.slice(0, 12).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => jumpToQuestionInSolutions(item.id)}
                              className="min-h-[36px] px-2.5 rounded-[8px] bg-white hover:bg-[#EEF3F9] text-[#102A43] border border-[#D7E1EC] text-[11px] font-bold cursor-pointer tabular-nums"
                            >
                              Q.{item.qNo}
                            </button>
                          ))}
                          {cat.items.length > 12 && (
                            <span className="inline-flex items-center text-[11px] font-semibold text-[#68707A]">
                              +{cat.items.length - 12} more
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {advanced.whatIf.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-[13px] font-bold text-[#102A43]">What-If Simulator</h4>
                  <p className="text-[11px] text-[#68707A] mt-0.5">
                    Your actual score is <strong className="text-[#102A43] tabular-nums">{finalScore}</strong>. Tap a
                    scenario to compare.
                  </p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {advanced.whatIf.map((scenario) => {
                      const isSelected = selectedScenario === scenario.id;
                      return (
                        <button
                          key={scenario.id}
                          type="button"
                          onClick={() => setSelectedScenario(isSelected ? null : scenario.id)}
                          aria-pressed={isSelected}
                          className={`min-h-[44px] text-left p-3.5 rounded-[12px] border transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#C24E0A] bg-[#FFF3E8]'
                              : 'border-[#DFE3E8] bg-white hover:bg-[#F7F9FB]'
                          }`}
                        >
                          <span className="block text-[12px] font-bold leading-4 text-[#1C2733]">
                            {scenario.label}
                            {scenario.estimate && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#EEF2F6] text-[#68707A] text-[9px] font-bold uppercase">
                                Estimate
                              </span>
                            )}
                          </span>
                          <span className="block mt-1.5 text-lg font-bold text-[#102A43] tabular-nums">
                            {Math.max(0, scenario.score)}
                            <span
                              className={`ml-2 text-[12px] font-bold ${
                                scenario.delta > 0
                                  ? 'text-[#1E7A46]'
                                  : scenario.delta < 0
                                  ? 'text-[#B42318]'
                                  : 'text-[#68707A]'
                              }`}
                            >
                              {scenario.delta > 0 ? '+' : ''}{scenario.delta}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {selectedScenario && (
                    <p className="mt-2.5 text-[12px] leading-5 text-[#5B6570] bg-[#F5F8FC] border border-[#E3EAF2] rounded-[12px] px-3.5 py-2.5">
                      {advanced.whatIf.find((s) => s.id === selectedScenario)?.note}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Weak-topic insight from this attempt's actual answers */}
            <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
              <h3 className="text-[15px] font-extrabold text-[#102A43] mb-1 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#B42318]" />
                <span>Weak Topics from This Test</span>
              </h3>
              {weakInsight.insufficient ? (
                <p className="text-xs text-[#68707A] leading-relaxed">
                  {weakInsight.attemptedTotal < 10
                    ? `Only ${weakInsight.attemptedTotal} questions were attempted — attempt at least 10 questions to identify weak topics. After a full mock, your lowest-accuracy chapters will appear here.`
                    : 'No chapter in this test has 2 or more wrong answers — either your accuracy is strong, or the mistakes are spread across chapters. Revise the wrong questions in your mistake diary.'}
                </p>
              ) : (
                <>
                  <p className="text-[11px] text-[#68707A] mb-3">
                    Lowest-accuracy chapters first — read the notes, then solve PYQs from the same topic.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {weakInsight.weakest.map((w) => (
                      <div key={`${w.subject}::${w.chapter}`} className="p-3.5 rounded-[12px] bg-[#FBEDEB] border border-[#EFC4C0]">
                        <div className="text-[11px] font-semibold text-[#68707A]">{w.subject}</div>
                        <div className="text-[13px] font-bold text-[#1C2733] leading-snug mt-0.5">{w.chapter}</div>
                        <div className="text-[11px] text-[#B42318] font-semibold mt-1 tabular-nums">
                          {w.accuracy}% accuracy · {w.correct} correct / {w.wrong} wrong ({w.attempted} attempted)
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[12px]">
                          {w.notesLink && (
                            <a href={w.notesLink.href} className="inline-flex min-h-[44px] items-center font-semibold text-[#1D6FB8] hover:underline">{w.notesLink.label}</a>
                          )}
                          <a href={w.pyqLink.href} className="inline-flex min-h-[44px] items-center font-semibold text-[#1D6FB8] hover:underline">{w.pyqLink.label}</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Speed & Silly-Mistake Analytics ("You vs Ideal Benchmark") */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-[15px] font-extrabold text-[#102A43] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1D6FB8]" />
                    <span>Per-Question Speed & Silly-Mistake Radar (You vs Ideal Pace)</span>
                  </h3>
                  <p className="text-[11px] text-[#68707A] mt-0.5">
                    Target benchmark: Math/Reasoning ~54s • Science/GA/Trade ~36s
                  </p>
                </div>
                {speedReport.hasRealTiming && (
                  <div className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1C2733]">
                    Tracked: <span className="text-[#1D6FB8]">{formatShortSec(speedReport.totalTrackedSec)}</span>
                  </div>
                )}
              </div>

              {!speedReport.hasRealTiming ? (
                <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2] text-xs text-[#68707A]">
                  Per-question timing was not recorded for this saved attempt. Submit a new CBT mock and the speed and silly-mistake breakdown for every question will appear here automatically.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Avg Speed (Right Qs)</div>
                      <div className="text-lg font-bold text-[#1E7A46] mt-0.5">{formatShortSec(speedReport.avgCorrectSec)}</div>
                    </div>
                    <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Avg Speed (Wrong Qs)</div>
                      <div className="text-lg font-bold text-[#B42318] mt-0.5">{formatShortSec(speedReport.avgWrongSec)}</div>
                    </div>
                    <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Time Wasted (Wrong/Skip)</div>
                      <div className="text-lg font-bold text-[#B34A08] mt-0.5">{formatShortSec(speedReport.wastedTimeSec)}</div>
                    </div>
                    <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Superfast Right</div>
                      <div className="text-lg font-bold text-[#1D6FB8] mt-0.5">{speedReport.buckets.superfastRight.length} Qs</div>
                    </div>
                  </div>

                  {/* Clickable Speed Buckets (Jump straight to Question Solution) */}
                  {(speedReport.buckets.rushMistakes.length > 0 ||
                    speedReport.buckets.overtimeTraps.length > 0 ||
                    speedReport.buckets.sunkCostSkips.length > 0 ||
                    speedReport.buckets.superfastRight.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {speedReport.buckets.rushMistakes.length > 0 && (
                        <div className="p-3.5 rounded-[12px] bg-[#FBEDEB] border border-[#EFC4C0] space-y-2">
                          <div className="font-bold text-[#B42318] flex items-center justify-between">
                            <span>Speed / Silly Mistakes (&le;12s Wrong)</span>
                            <span>{speedReport.buckets.rushMistakes.length} Qs</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.rushMistakes.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-[8px] bg-white hover:bg-[#FBEDEB] text-[#B42318] border border-[#EFC4C0] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({item.seconds}s)
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.overtimeTraps.length > 0 && (
                        <div className="p-3.5 rounded-[12px] bg-[#FFF3E8] border border-[#F3C9A8] space-y-2">
                          <div className="font-bold text-[#B34A08] flex items-center justify-between">
                            <span>Time-Waster Traps (Slow Wrong)</span>
                            <span>{speedReport.buckets.overtimeTraps.length} Qs</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.overtimeTraps.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-[8px] bg-white hover:bg-[#FFF3E8] text-[#B34A08] border border-[#F3C9A8] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({formatShortSec(item.seconds)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.sunkCostSkips.length > 0 && (
                        <div className="p-3.5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2] space-y-2">
                          <div className="font-bold text-[#1C2733] flex items-center justify-between">
                            <span>Sunk-Cost Skips (&ge;45s Skipped)</span>
                            <span>{speedReport.buckets.sunkCostSkips.length} Qs</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.sunkCostSkips.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-[8px] bg-white hover:bg-[#EEF3F9] text-[#1C2733] border border-[#DFE3E8] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({formatShortSec(item.seconds)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.superfastRight.length > 0 && (
                        <div className="p-3.5 rounded-[12px] bg-[#E7F3EC] border border-[#BFDCCB] space-y-2">
                          <div className="font-bold text-[#1E7A46] flex items-center justify-between">
                            <span>Superfast Accuracy Wins</span>
                            <span>{speedReport.buckets.superfastRight.length} Qs</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.superfastRight.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-[8px] bg-white hover:bg-[#E7F3EC] text-[#1E7A46] border border-[#BFDCCB] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({item.seconds}s)
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Section-Wise Time Share Bars */}
                  {speedReport.sectionSpeed.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-[11px] font-bold text-[#1C2733] uppercase tracking-wide">
                        Section-Wise Time Spent vs Ideal Pace
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {speedReport.sectionSpeed.map((s) => {
                          const barCls =
                            s.paceStatus === 'slow'
                              ? 'bg-[#C24E0A]'
                              : s.paceStatus === 'fast'
                              ? 'bg-[#1E7A46]'
                              : 'bg-[#102A43]';
                          return (
                            <div key={s.section} className="p-3 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2] space-y-1.5 text-[11px]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#1C2733] truncate">{s.section}</span>
                                <span className="text-[#1C2733] font-semibold shrink-0">
                                  {formatShortSec(s.totalSec)} ({s.sharePct}%) • ~{s.avgSec}s/Q
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[#E4E9EF] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${barCls}`}
                                  style={{ width: `${Math.max(8, Math.min(100, s.sharePct))}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <AiInlineActionCard
              title="AI Weakness Coach & 7-Day Recovery Plan"
              subtitle="A personalised strategy based on your score, negative-marking errors and speed timing"
              buttonLabel="Generate 7-Day AI Plan"
              payloadBuilder={() => ({
                mode: 'test_recovery',
                testSummary: {
                  testTitle: test?.title,
                  finalScore,
                  correctCount,
                  wrongCount,
                  unattemptedCount,
                  accuracy,
                  slowSections:
                    speedReport?.sectionSpeed
                      ?.filter((s) => s.paceStatus === 'slow')
                      ?.map((s) => s.section) || [],
                  speedBuckets: speedReport?.hasRealTiming
                    ? {
                        superfastRight: speedReport?.buckets?.superfastRight?.length || 0,
                        rushMistakes: speedReport?.buckets?.rushMistakes?.length || 0,
                        overtimeTraps: speedReport?.buckets?.overtimeTraps?.length || 0,
                        sunkCostSkips: speedReport?.buckets?.sunkCostSkips?.length || 0,
                      }
                    : undefined,
                },
              })}
              lang={reviewLang}
              user={user}
              onOpenAuth={onOpenAuth}
              onOpenPassPro={onOpenPassPro}
              allowWhatsApp
            />

            {/* Quick Action to jump to Solutions */}
            <div className="p-4 sm:p-5 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-[15px] font-extrabold text-[#102A43]">Review All Questions with Step-by-Step Solutions</h4>
                <p className="text-xs text-[#68707A] mt-0.5">
                  Check the answer key, your chosen answers, and bilingual explanations for all {test.questions.length} questions.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('solutions')}
                className="min-h-[48px] px-5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-semibold text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>Open Detailed Solutions</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* TAB CONTENT 2: LIVE SHIFT LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <ShiftLeaderboardTab
            test={test}
            finalScore={finalScore}
            user={user}
            leaderboard={leaderboard}
            loading={loadingLeaderboard}
            error={leaderboardError}
            onRefresh={fetchLeaderboard}
            onOpenAuth={onOpenAuth}
          />
        )}

        {/* TAB CONTENT 3: DETAILED SOLUTIONS & REVIEW MODE */}
        {activeTab === 'solutions' && (
          <div className="space-y-5">
            
            {/* Top Review Controls: Filters & Review Language Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
              
              {/* Status Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-xs text-[#68707A] font-semibold mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filter:</span>
                </span>
                {[
                  { key: 'all', label: `All (${test.questions.length})` },
                  { key: 'correct', label: `Correct (${correctCount})`, color: 'text-[#1E7A46]' },
                  { key: 'incorrect', label: `Incorrect (${wrongCount})`, color: 'text-[#B42318]' },
                  { key: 'unattempted', label: `Unattempted (${unattemptedCount})`, color: 'text-[#68707A]' }
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => { setSolutionFilter(f.key); setReviewIndex(0); }}
                    className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      solutionFilter === f.key
                        ? 'bg-[#102A43] text-white font-semibold'
                        : 'bg-white border border-[#DFE3E8] text-[#1C2733] hover:bg-[#F7F9FB]'
                    }`}
                  >
                    <span className={solutionFilter !== f.key ? f.color : ''}>{f.label}</span>
                  </button>
                ))}
              </div>

              {/* Review Language Switcher (Bilingual on the fly) */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#68707A]">View Solution in:</span>
                <button
                  onClick={() => setReviewLang(reviewLang === 'hi' ? 'en' : 'hi')}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#EEF3F9] hover:bg-[#E2E9F0] border border-[#C9DCEC] text-[#1D6FB8] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1D6FB8]" />
                  <span>{reviewLang === 'hi' ? 'हिंदी' : 'English'}</span>
                </button>
              </div>
            </div>

            {/* Horizontal Question Quick Jump Bar */}
            <div className="p-3 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {filteredQuestions.map((q, idx) => {
                  const userAns = answers[q.id];
                  const isCorrect =
                    userAns !== undefined && userAns === q.correctIndex;
                  const isAttempted = userAns !== undefined;
                  const isSelected = idx === reviewIndex;

                  let colorClass = 'bg-white text-[#68707A] border-[#C9D1D9]';
                  if (isCorrect) colorClass = 'bg-[#1E7A46] text-white border-[#1E7A46]';
                  else if (isAttempted) colorClass = 'bg-[#B42318] text-white border-[#B42318]';

                  return (
                    <button
                      key={q.id}
                      onClick={() => setReviewIndex(idx)}
                      className={`w-8 h-8 rounded-[8px] text-xs font-bold shrink-0 border transition-all cursor-pointer ${colorClass} ${
                        isSelected ? 'ring-2 ring-[#102A43] ring-offset-1' : 'hover:opacity-80'
                      }`}
                      title={`Q.${q.shiftQuestionNo || q.id} - ${isCorrect ? 'Correct' : isAttempted ? 'Incorrect' : 'Unattempted'}`}
                    >
                      {q.shiftQuestionNo || q.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ACTIVE QUESTION SOLUTION CARD */}
            {activeReviewQ && (() => {
              const userAns = answers[activeReviewQ.id];
              const isCorrect =
                userAns !== undefined && userAns === activeReviewQ.correctIndex;
              const isAttempted = userAns !== undefined;

              return (
                <div className="p-4 sm:p-6 bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-5">
                  
                  {/* Question Header & Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DFE3E8]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-[10px] bg-[#EAF2F8] text-[#1D6FB8] font-bold text-xs">
                        Question {activeReviewQ.shiftQuestionNo || activeReviewQ.id}
                      </span>
                      <span className="px-2.5 py-1 rounded-[10px] bg-[#EEF2F6] text-[#1C2733] text-xs font-medium">
                        {activeReviewQ.section}
                      </span>
                      {activeReviewQ.topic && (
                        <span className="text-xs text-[#68707A] hidden sm:inline">
                          • {activeReviewQ.topic}
                        </span>
                      )}
                      {activeReviewQ.isPredictedNew && (
                        <span className="px-2 py-0.5 rounded-[10px] bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] text-[10px] font-bold">
                          2026 Unseen Pattern
                        </span>
                      )}
                      {(() => {
                        const tUid = activeReviewQ._telemetryUid || activeReviewQ._uid || `${test.id}_${activeReviewQ.originalId || activeReviewQ.id}`;
                        const cStat = crowdMap[tUid];
                        if (!cStat?.badgeText) return null;
                        return (
                          <span className="px-2.5 py-0.5 rounded-[10px] bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] text-[10px] font-bold">
                            {cStat.badgeText}
                          </span>
                        );
                      })()}
                      {speedReport.hasRealTiming && (() => {
                        const qSpeed = classifyQuestionSpeed(
                          activeReviewQ,
                          questionTimes?.[activeReviewQ.id] || 0,
                          userAns
                        );
                        const toneCls =
                          qSpeed.tone === 'emerald'
                            ? 'bg-[#E7F3EC] text-[#1E7A46] border-[#BFDCCB]'
                            : qSpeed.tone === 'rose'
                            ? 'bg-[#FBEDEB] text-[#B42318] border-[#EFC4C0]'
                            : qSpeed.tone === 'orange' || qSpeed.tone === 'amber'
                            ? 'bg-[#FFF3E8] text-[#B34A08] border-[#F3C9A8]'
                            : 'bg-[#EAF2F8] text-[#1D6FB8] border-[#C9DCEC]';
                        return (
                          <span className={`px-2.5 py-1 rounded-[10px] border text-[11px] font-bold flex items-center gap-1 ${toneCls}`}>
                            <Clock className="w-3 h-3" />
                            <span>
                              {formatShortSec(qSpeed.seconds)} / {formatShortSec(qSpeed.idealSeconds)} • {qSpeed.label}
                            </span>
                          </span>
                        );
                      })()}
                    </div>

                    {/* Result Badge + Report Error Button */}
                    <div className="flex items-center gap-2">
                      {activeReviewQ._replacement && (
                        <span className="px-3 py-1 rounded-[8px] bg-[#FFF3EC] border border-[#F5C6A8] text-[#B34700] text-xs font-bold" title="Original question was missing from the source paper; this is a labelled practice question on the same topic">
                          Practice Replacement
                        </span>
                      )}
                      {isCorrect ? (
                        <span className="px-3 py-1 rounded-[8px] bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-xs font-bold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 font-bold" />
                          <span>Correct (+{test.positiveMarks} Mark)</span>
                        </span>
                      ) : isAttempted ? (
                        <span className="px-3 py-1 rounded-[8px] bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] text-xs font-bold flex items-center gap-1.5">
                          <X className="w-3.5 h-3.5 font-bold" />
                          <span>Incorrect (-{test.negativeMarks} Mark)</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-[8px] bg-[#EEF2F6] border border-[#DFE3E8] text-[#68707A] text-xs font-medium flex items-center gap-1.5">
                          <span>Not Attempted (0.0 Marks)</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            uid: activeReviewQ.mistakeId || `${test.id}_${activeReviewQ.id}`,
                            testId: test.id,
                            shiftTitle: test.title,
                            questionNo: activeReviewQ.shiftQuestionNo || activeReviewQ.id,
                            previewText:
                              typeof activeReviewQ.question === 'object'
                                ? activeReviewQ.question?.[reviewLang] ||
                                  activeReviewQ.question?.en ||
                                  activeReviewQ.question?.hi ||
                                  ''
                                : String(activeReviewQ.question || ''),
                          })
                        }
                        className="px-2.5 py-1 rounded-[8px] bg-[#EEF2F6] hover:bg-[#FFF3E8] border border-[#DFE3E8] hover:border-[#F3C9A8] text-[#1C2733] hover:text-[#B34A08] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        title="Report answer key / diagram / typo issue"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report an issue</span>
                      </button>
                    </div>
                  </div>

                  {/* Question Statement (Tables, Math & Figures Support) */}
                  <div className="mb-4">
                    <QuestionContentRenderer
                      text={activeReviewQ.question[reviewLang] || activeReviewQ.question['en']}
                      image={getQuestionImage(activeReviewQ, reviewLang)}
                      imageCaption={activeReviewQ._replacement ? 'Practice question figure — tap to zoom' : undefined}
                      className="text-[15px] sm:text-base text-[#1C2733] leading-relaxed"
                    />
                  </div>

                  {/* 4 Options with User Response vs Official Answer Highlighting */}
                  <div className="space-y-3">
                    {getOptionsList(activeReviewQ, reviewLang).map((optText, optIdx) => {
                      const isOfficialCorrect = optIdx === activeReviewQ.correctIndex;
                      const isUserSelected = userAns === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);

                      let containerClass = "p-3.5 sm:p-4 rounded-[12px] border flex items-center justify-between gap-3 text-sm ";

                      if (isOfficialCorrect) {
                        // Official Correct Answer: Vibrant Emerald
                        containerClass += "bg-[#E7F3EC] border-[#1E7A46] text-[#1C2733]";
                      } else if (isUserSelected && !isOfficialCorrect) {
                        // User selected wrong option: Rose Red
                        containerClass += "bg-[#FBEDEB] border-[#B42318] text-[#1C2733]";
                      } else {
                        // Other neutral options
                        containerClass += "bg-white border-[#DFE3E8] text-[#68707A]";
                      }

                      return (
                        <div key={optIdx} className={containerClass}>
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-[8px] flex items-center justify-center font-bold text-xs shrink-0 ${
                              isOfficialCorrect 
                                ? 'bg-[#1E7A46] text-white' 
                                : isUserSelected 
                                ? 'bg-[#B42318] text-white' 
                                : 'bg-[#EEF2F6] text-[#68707A]'
                            }`}>
                              {letter}
                            </span>
                            <OptionContentRenderer value={optText} />
                          </div>

                          {/* Status Tag */}
                          <div className="shrink-0 flex items-center gap-2 text-xs">
                            {isOfficialCorrect && (
                              <span className="px-2.5 py-0.5 rounded bg-[#E7F3EC] text-[#1E7A46] font-bold flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Official Answer</span>
                              </span>
                            )}
                            {isUserSelected && (
                              <span className={`px-2.5 py-0.5 rounded font-bold ${
                                isOfficialCorrect 
                                  ? 'bg-[#E7F3EC] text-[#1E7A46]' 
                                  : 'bg-[#FBEDEB] text-[#B42318]'
                              }`}>
                                Your Choice
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* DETAILED SOLUTION & EXPLANATION BOX (Prepared for user add-ons) */}
                  <div className="p-4 sm:p-5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[#1D6FB8] font-bold text-sm">
                        <Zap className="w-4 h-4" />
                        <span>Detailed Solution & Explanation</span>
                      </div>
                      <a
                        href={MONETIZATION_CONFIG.community.telegramGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF2F8] hover:bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] text-[11px] font-bold transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        <span>Discuss Doubt in Group</span>
                      </a>
                    </div>

                    {activeReviewQ.solution && (
                      <MultiMethodSolutionBox solution={activeReviewQ.solution} lang={reviewLang} />
                    )}

                    <AiTrickTutorBox
                      question={
                        typeof activeReviewQ.question === 'object'
                          ? activeReviewQ.question?.[reviewLang] || activeReviewQ.question?.en || activeReviewQ.question?.hi || ''
                          : String(activeReviewQ.question || '')
                      }
                      options={getOptionsList(activeReviewQ, reviewLang)}
                      correctOption={getOptionsList(activeReviewQ, reviewLang)[activeReviewQ.correctIndex] || ''}
                      userWrongOption={
                        userAns !== undefined && userAns !== activeReviewQ.correctIndex
                          ? getOptionsList(activeReviewQ, reviewLang)[userAns] || ''
                          : ''
                      }
                      questionImage={getQuestionImage(activeReviewQ, reviewLang)}
                      timeSpentSeconds={
                        speedReport.hasRealTiming ? Number(questionTimes?.[activeReviewQ.id] || 0) : 0
                      }
                      idealSeconds={
                        classifyQuestionSpeed(
                          activeReviewQ,
                          questionTimes?.[activeReviewQ.id] || 0,
                          userAns
                        ).idealSeconds
                      }
                      paceLabel={
                        speedReport.hasRealTiming
                          ? classifyQuestionSpeed(
                              activeReviewQ,
                              questionTimes?.[activeReviewQ.id] || 0,
                              userAns
                            ).label
                          : ''
                      }
                      questionId={activeReviewQ._telemetryUid || `${test.id}_${activeReviewQ.originalId || activeReviewQ.id}`}
                      subject={activeReviewQ.subject || activeReviewQ.section || 'General Science'}
                      topic={activeReviewQ.topic || activeReviewQ.section || test.title}
                      targetExam={normalizeExamKey(profile?.target_exam || test.exam || 'all')}
                      lang={reviewLang}
                      fallbackHint={
                        typeof activeReviewQ.solution === 'object'
                          ? activeReviewQ.solution?.trick?.[reviewLang] || activeReviewQ.solution?.[reviewLang] || activeReviewQ.solution?.en || ''
                          : String(activeReviewQ.solution || '')
                      }
                      user={user}
                      hasPassPro={Boolean(hasPassPro || profile?.is_pass_pro)}
                      onOpenAuth={onOpenAuth}
                      onOpenPassPro={onOpenPassPro}
                    />
                  </div>

                  {/* Previous / Next Review Question Buttons */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setReviewIndex(Math.max(0, reviewIndex - 1))}
                      disabled={reviewIndex === 0}
                      className="min-h-[48px] px-4 rounded-[10px] bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] disabled:opacity-30 disabled:cursor-not-allowed text-[13px] font-semibold text-[#102A43] transition-colors cursor-pointer"
                    >
                      ← Previous Question
                    </button>
                    <span className="text-xs text-[#68707A]">
                      {reviewIndex + 1} of {filteredQuestions.length}
                    </span>
                    <button
                      onClick={() => setReviewIndex(Math.min(filteredQuestions.length - 1, reviewIndex + 1))}
                      disabled={reviewIndex === filteredQuestions.length - 1}
                      className="min-h-[48px] px-4 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] disabled:opacity-30 disabled:cursor-not-allowed text-[13px] font-semibold text-white transition-colors cursor-pointer"
                    >
                      Next Question →
                    </button>
                  </div>

                </div>
              );
            })()}

          </div>
        )}

      </div>

      {/* Shareable WhatsApp Status Score Card Modal */}
      {isShareCardOpen && (() => {
        const savedCat = (() => {
          try {
            return localStorage.getItem('railwayprep_user_category') || 'UR';
          } catch {
            return 'UR';
          }
        })();
        const savedZone = (() => {
          try {
            const z = localStorage.getItem('railwayprep_user_rrb_zone');
            return z && z !== 'ALL' ? z : '';
          } catch { return ''; }
        })();
        const bench = getCutoffBenchmark(test, savedZone || 'ALL');
        const needsZone = bench.mode !== 'qualifying' && !savedZone;
        const catTarget = bench.cutoffs[savedCat] ?? bench.cutoffs.UR;
        const evalRes = evaluateCutoffStatus(finalScore, catTarget, bench.maxMarks);
        const cutoffBadge = needsZone
          ? 'SELECT YOUR RRB ZONE'
          : evalRes.status === 'safe'
            ? bench.mode === 'qualifying'
              ? 'QUALIFIED (35%+) ✓'
              : `${savedCat} ABOVE ZONE CUTOFF EST. ✓`
            : evalRes.status === 'borderline'
            ? `${savedCat} BORDERLINE`
            : `${savedCat} NEEDS BOOST`;
        const cutoffShort = needsZone
          ? 'Cutoff is zone-wise'
          : evalRes.status === 'safe'
            ? `+${evalRes.delta} above ${catTarget}`
            : `${evalRes.delta} vs ${catTarget}`;

        return (
          <ShareScoreCardModal
            test={test}
            score={finalScore}
            accuracy={accuracy}
            correctCount={correctCount}
            wrongCount={wrongCount}
            timeTakenText={formatTime(timeTakenSeconds)}
            percentile={displayPercentile}
            rankLabel={rankLabel}
            cutoffInfo={{
              badge: cutoffBadge,
              shortText: cutoffShort,
              status: evalRes.status,
            }}
            user={user}
            profile={profile}
            studyStreak={studyStreak}
            onClose={() => setIsShareCardOpen(false)}
          />
        );
      })()}

      {reportTarget && (
        <ReportQuestionModal
          targetQuestion={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}
