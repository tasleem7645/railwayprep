import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, CheckCircle2, XCircle, Clock, Zap, Target, 
  RotateCcw, ArrowRight, Eye, ChevronDown, ChevronUp, Share2, Award,
  Globe, Check, X, HelpCircle, BookOpen, Layers, BarChart3, Filter,
  Printer, Bookmark, Flag, Send, Swords
} from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { buildCbtChallengeUrl } from '../utils/challengeLinkHelper';
import AdBanner from './AdBanner';
import QuestionContentRenderer, { OptionContentRenderer, MathText } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import AiInlineActionCard from './AiInlineActionCard';
import ExpectedCutoffCard from './ExpectedCutoffCard';
import ShiftLeaderboardTab from './ShiftLeaderboardTab';
import ShareScoreCardModal from './ShareScoreCardModal';
import ReportQuestionModal from './ReportQuestionModal';
import { getCutoffBenchmark, evaluateCutoffStatus } from '../utils/cutoffCalculator';
import { renderPrintableShiftWindow } from '../utils/shiftPdfGenerator';
import { getQuestionImage } from '../utils/pyqHelper';
import { fetchCrowdTrapMap, normalizeExamKey } from '../utils/questionTelemetry';
import { supabase } from '../lib/supabaseClient';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import { computeWeakTopics } from '../utils/weakTopicInsight';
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
  } = result;
  
  // Tabs: 'overview' | 'leaderboard' | 'solutions'
  const [activeTab, setActiveTab] = useState('overview');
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
          topic: q.topic || 'Examination Question',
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

  const jumpToQuestionInSolutions = (questionId) => {
    setSolutionFilter('all');
    setSelectedSection('All');
    const targetIdx = test.questions.findIndex((q) => q.id === questionId);
    setReviewIndex(targetIdx >= 0 ? targetIdx : 0);
    setActiveTab('solutions');
  };

  // Deterministic fallback estimate when leaderboard has < 1 recorded attempt
  const estPercentile = Math.min(99.6, Math.max(15, (finalScore / Math.max(1, test.maxMarks)) * 98)).toFixed(1);
  const estRank = Math.max(1, Math.round((1 - (parseFloat(estPercentile) / 100)) * 15400));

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
    if (!test.isCustomTopicQuiz) {
      fetchLeaderboard();
    }
  }, [test.id, finalScore, attemptSyncedAt, test.isCustomTopicQuiz]);

  const hasLiveLeaderboard = Boolean(leaderboard && leaderboard.total_participants >= 1);
  const displayPercentile = hasLiveLeaderboard && leaderboard.user_percentile !== null
    ? Number(leaderboard.user_percentile).toFixed(1)
    : estPercentile;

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

  return (
    <div className="fixed inset-0 z-50 bg-[#102A43]/60 overflow-y-auto p-3 sm:p-6 flex justify-center select-none">
      <div className="w-full max-w-5xl bg-[#F2F4F7] text-[#1C2733] border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-6 my-auto">
        
        {/* Top Header Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#DFE3E8]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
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
                <span className="text-xs text-[#68707A]">{test.shiftDate || 'Examination Paper'}</span>
              </div>
              <h2 className="text-lg font-bold text-[#102A43] mt-0.5">{test.title}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsShareCardOpen(true)}
              className="h-[36px] px-3 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] text-[#102A43] text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Create a score card to share"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Score Card</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const name =
                  profile?.full_name ||
                  user?.user_metadata?.full_name ||
                  (user?.email ? user.email.split('@')[0] : 'Aspirant');
                const url = buildCbtChallengeUrl({
                  testId: test.id,
                  testTitle: test.title,
                  score: finalScore,
                  maxMarks: test.maxMarks,
                  accuracy,
                  challengerName: name,
                });
                const msg = `I scored *${finalScore}/${test.maxMarks}* (${accuracy}% accuracy) in *${test.title}* on RailwayPrep. Try the same test and compare your score:
${url}`;
                window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
              }}
              className="px-3 py-2 rounded-md bg-[#FFF3E8] hover:bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Share a head-to-head score challenge on WhatsApp"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Share Score Challenge</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const msg = `I scored *${finalScore}/${test.maxMarks}* (${accuracy}% accuracy) in *${test.title}* on RailwayPrep. Try a free CBT mock test:`;
                window.open(
                  `https://t.me/share/url?url=${encodeURIComponent('https://railwayprep.com/mock-tests')}&text=${encodeURIComponent(msg)}`,
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
              className="px-3 py-2 rounded-md bg-[#EAF2F8] hover:bg-[#DCEBF6] border border-[#C9DCEC] text-[#1D6FB8] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Share your score on Telegram"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Share on Telegram</span>
            </button>
            <button
              onClick={() =>
                renderPrintableShiftWindow(test, {
                  langMode: reviewLang === 'hi' ? 'bilingual' : 'en',
                  layoutMode: 'solved',
                })
              }
              className="px-3 py-2 rounded-md bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1D6FB8] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-[#DFE3E8]"
              title="Generate an A4 bilingual solved-paper PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Solved Paper PDF</span>
            </button>
            {onOpenMistakes && wrongCount > 0 && (
              <button
                onClick={onOpenMistakes}
                className="px-3 py-2 rounded-md bg-[#FBEDEB] hover:bg-[#FBEDEB] text-[#B42318] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-[#EFC4C0]"
                title="Open your saved Mistake Notebook"
              >
                <Bookmark className="w-3.5 h-3.5 fill-[#FBEDEB]" />
                <span>Review Mistakes ({wrongCount})</span>
              </button>
            )}
            <a
              href={MONETIZATION_CONFIG.community.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-md bg-[#EAF2F8] hover:bg-[#EAF2F8] text-[#1D6FB8] text-xs font-semibold flex items-center gap-1.5 transition-colors border border-[#C9DCEC]"
              title="Join the RailwayPrep Telegram channel for daily PYQ polls and shift PDFs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </a>
            <button
              onClick={onRetake}
              className="px-3 py-2 rounded-md bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1C2733] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake</span>
            </button>
            <button
              onClick={onClose}
              className="h-[36px] px-4 rounded-md bg-[#102A43] hover:bg-[#1B3A5C] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Back to Tests
            </button>
          </div>
        </div>

        {/* Optional 1-vs-1 Friend Duel Result Banner */}
        {test.challengedBy && (
          <div
            className={`mt-5 p-4 rounded-lg border flex flex-wrap items-center justify-between gap-3 ${
              Number(finalScore) > Number(test.challengedBy.score || 0)
                ? 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46]'
                : Number(finalScore) === Number(test.challengedBy.score || 0)
                ? 'bg-[#FFF3E8] border-[#F3C9A8] text-[#B34A08]'
                : 'bg-[#FBEDEB] border-[#EFC4C0] text-[#B42318]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Swords className="w-5 h-5 text-[#B34A08] shrink-0" />
              <div className="text-xs sm:text-sm">
                <div className="font-bold">
                  {Number(finalScore) > Number(test.challengedBy.score || 0)
                    ? `You scored higher than ${test.challengedBy.challengerName}.`
                    : Number(finalScore) === Number(test.challengedBy.score || 0)
                    ? `Your score is tied with ${test.challengedBy.challengerName}.`
                    : `${test.challengedBy.challengerName} leads by ${(Number(test.challengedBy.score || 0) - Number(finalScore)).toFixed(2)} marks.`}
                </div>
                <div className="text-[11px] opacity-85">
                  Your score: <b>{finalScore}/{test.maxMarks} ({accuracy}%)</b> • {test.challengedBy.challengerName}:{' '}
                  <b>{test.challengedBy.score}/{test.challengedBy.maxMarks} ({test.challengedBy.accuracy}%)</b>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4 Key Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          <div className="p-3.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Total Score</div>
            <div className="text-[22px] leading-tight font-bold text-[#102A43] mt-1 tabular-nums">
              {finalScore} <span className="text-xs text-[#68707A] font-normal">/ {test.maxMarks}</span>
            </div>
            <div className="text-[10px] text-[#1D6FB8] font-medium mt-0.5">After −0.33 negative marking</div>
          </div>

          <div className="p-3.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Accuracy</div>
            <div className="text-[22px] leading-tight font-bold text-[#1E7A46] mt-1 tabular-nums">{accuracy}%</div>
            <div className="text-[10px] text-[#1E7A46] font-medium mt-0.5">{correctCount} correct • {wrongCount} incorrect</div>
          </div>

          <div className="p-3.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A] flex items-center gap-1.5">
              <span>{hasLiveLeaderboard ? 'Current Percentile' : 'Estimated All-India Percentile'}</span>
              {hasLiveLeaderboard && (
                <span className="px-1.5 py-0.2 rounded bg-[#E7F3EC] text-[#1E7A46] text-[9px] font-bold uppercase">
                  LIVE
                </span>
              )}
            </div>
            <div className="text-[22px] leading-tight font-bold text-[#102A43] mt-1 tabular-nums">{displayPercentile}th percentile</div>
            <div className="text-[10px] text-[#68707A] font-medium mt-0.5">
              {hasLiveLeaderboard && leaderboard.user_rank
                ? `Current rank #${leaderboard.user_rank} of ${leaderboard.total_participants}`
                : `Estimated rank: approximately ${estRank}`}
            </div>
          </div>

          <div className="p-3.5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A]">Time Taken</div>
            <div className="text-[22px] leading-tight font-bold text-[#102A43] mt-1 tabular-nums">{formatTime(timeTakenSeconds)}</div>
            <div className="text-[10px] text-[#68707A] font-medium mt-0.5">Average: approximately {Math.round(timeTakenSeconds / test.questions.length)} seconds per question</div>
          </div>
        </div>

        {/* High-Converting Monetization / AdSlot */}
        <AdBanner slot="result" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />

        {/* Tab Switcher: Overview vs Live Leaderboard vs Detailed Solutions */}
        <div className="flex border-b border-[#DFE3E8] mb-6 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#F06414] text-[#102A43]'
                : 'border-transparent text-[#68707A] hover:text-[#102A43]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Score and Cutoff</span>
          </button>
          {!test.isCustomTopicQuiz && (
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'leaderboard'
                  ? 'border-[#F06414] text-[#102A43]'
                  : 'border-transparent text-[#68707A] hover:text-[#102A43]'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Live Leaderboard</span>
              {hasLiveLeaderboard && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FFF3E8] text-[#B34A08] text-[10px] font-bold">
                  {leaderboard.total_participants}
                </span>
              )}
            </button>
          )}
          <button
            onClick={() => setActiveTab('solutions')}
            className={`px-4 sm:px-5 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'solutions'
                ? 'border-[#F06414] text-[#102A43]'
                : 'border-transparent text-[#68707A] hover:text-[#102A43]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Detailed Solutions and Review ({test.questions.length})</span>
          </button>
        </div>

        {/* TAB CONTENT 1: OVERVIEW, CUTOFF METER & SECTION BREAKDOWN */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Expected Cutoff Meter */}
            <ExpectedCutoffCard test={test} finalScore={finalScore} />

            {/* Section Breakdown Table */}
            <div className="p-4 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
              <h3 className="text-sm font-bold text-[#1C2733] mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#1D6FB8]" />
                <span>Section-wise Performance</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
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
                            <span className="block mx-auto mt-1 h-1 w-16 rounded-[4px] bg-[#E4E9EF] overflow-hidden">
                              <span className="block h-full rounded-full bg-[#102A43]" style={{ width: `${secAcc}%` }} />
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

            {/* Weak-topic insight from this attempt's actual answers */}
            <div className="p-4 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)]">
              <h3 className="text-sm font-bold text-[#1C2733] mb-1 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#B42318]" />
                <span>Weak Topics from This Test</span>
              </h3>
              {weakInsight.insufficient ? (
                <p className="text-xs text-[#68707A] leading-relaxed">
                  {weakInsight.attemptedTotal < 10
                    ? `You attempted only ${weakInsight.attemptedTotal} questions. Attempt at least 10 questions to identify weak topics reliably. After a full mock test, the chapters with the lowest accuracy will be shown here.`
                    : 'No chapter in this test had two or more incorrect answers. Your accuracy may be strong, or the errors may be spread across chapters. Please review the incorrect questions in your Mistake Notebook.'}
                </p>
              ) : (
                <>
                  <p className="text-[11px] text-[#68707A] mb-3">
                    Start with the chapters where your accuracy was lowest: read the notes, then practise PYQs on the same topic.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {weakInsight.weakest.map((w) => (
                      <div key={`${w.subject}::${w.chapter}`} className="p-3 rounded-md bg-[#FBEDEB] border border-[#EFC4C0]">
                        <div className="text-[11px] font-semibold text-[#68707A]">{w.subject}</div>
                        <div className="text-[13px] font-bold text-[#1C2733] leading-snug mt-0.5">{w.chapter}</div>
                        <div className="text-[11px] text-[#B42318] font-semibold mt-1 tabular-nums">
                          {w.accuracy}% accuracy · {w.correct} correct / {w.wrong} incorrect ({w.attempted} attempted)
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[12px]">
                          {w.notesLink && (
                            <a href={w.notesLink.href} className="font-semibold text-[#1D6FB8] hover:underline">{w.notesLink.label}</a>
                          )}
                          <a href={w.pyqLink.href} className="font-semibold text-[#1D6FB8] hover:underline">{w.pyqLink.label}</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Speed & Silly-Mistake Analytics ("You vs Ideal Benchmark") */}
            <div className="p-5 rounded-lg bg-white border border-[#C9DCEC] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1C2733] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1D6FB8]" />
                    <span>Question-wise Speed and Avoidable Errors</span>
                  </h3>
                  <p className="text-[11px] text-[#68707A] mt-0.5">
                    Target pace: Mathematics and Reasoning, approximately 54 seconds • Science, General Awareness and Trade, approximately 36 seconds
                  </p>
                </div>
                {speedReport.hasRealTiming && (
                  <div className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-[#DFE3E8] text-[#1C2733]">
                    Recorded time: <span className="text-[#1D6FB8]">{formatShortSec(speedReport.totalTrackedSec)}</span>
                  </div>
                )}
              </div>

              {!speedReport.hasRealTiming ? (
                <div className="p-3.5 rounded-md bg-white border border-[#DFE3E8] text-xs text-[#68707A]">
                  Question-wise timing was not recorded for this saved attempt. When you submit a new CBT mock test, your speed and avoidable-error breakdown for each question will appear here automatically.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Average Time (Correct)</div>
                      <div className="text-lg font-bold text-[#1E7A46] mt-0.5">{formatShortSec(speedReport.avgCorrectSec)}</div>
                    </div>
                    <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Average Time (Incorrect)</div>
                      <div className="text-lg font-bold text-[#B42318] mt-0.5">{formatShortSec(speedReport.avgWrongSec)}</div>
                    </div>
                    <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Time on Incorrect or Skipped Questions</div>
                      <div className="text-lg font-bold text-[#B34A08] mt-0.5">{formatShortSec(speedReport.wastedTimeSec)}</div>
                    </div>
                    <div className="p-3 rounded-md bg-white border border-[#DFE3E8]">
                      <div className="text-[11px] text-[#68707A] font-semibold">Fast Correct Answers</div>
                      <div className="text-lg font-bold text-[#1D6FB8] mt-0.5">{speedReport.buckets.superfastRight.length} questions</div>
                    </div>
                  </div>

                  {/* Clickable Speed Buckets (Jump straight to Question Solution) */}
                  {(speedReport.buckets.rushMistakes.length > 0 ||
                    speedReport.buckets.overtimeTraps.length > 0 ||
                    speedReport.buckets.sunkCostSkips.length > 0 ||
                    speedReport.buckets.superfastRight.length > 0) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {speedReport.buckets.rushMistakes.length > 0 && (
                        <div className="p-3.5 rounded-md bg-[#FBEDEB] border border-[#EFC4C0] space-y-2">
                          <div className="font-bold text-[#B42318] flex items-center justify-between">
                            <span>Fast Incorrect Answers (12 seconds or less)</span>
                            <span>{speedReport.buckets.rushMistakes.length} questions</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.rushMistakes.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#FBEDEB] hover:bg-[#FBEDEB] text-[#B42318] border border-[#EFC4C0] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({item.seconds} sec)
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.overtimeTraps.length > 0 && (
                        <div className="p-3.5 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] space-y-2">
                          <div className="font-bold text-[#B34A08] flex items-center justify-between">
                            <span>Slow Incorrect Answers</span>
                            <span>{speedReport.buckets.overtimeTraps.length} questions</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.overtimeTraps.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#FFF3E8] hover:bg-[#FFF3E8] text-[#B34A08] border border-[#F3C9A8] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({formatShortSec(item.seconds)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.sunkCostSkips.length > 0 && (
                        <div className="p-3.5 rounded-md bg-white border border-[#DFE3E8] space-y-2">
                          <div className="font-bold text-[#1C2733] flex items-center justify-between">
                            <span>Skipped After 45 Seconds or More</span>
                            <span>{speedReport.buckets.sunkCostSkips.length} questions</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.sunkCostSkips.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#EEF2F6] hover:bg-[#E2E9F0] text-[#1C2733] border border-[#DFE3E8] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({formatShortSec(item.seconds)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.superfastRight.length > 0 && (
                        <div className="p-3.5 rounded-md bg-[#E7F3EC] border border-[#BFDCCB] space-y-2">
                          <div className="font-bold text-[#1E7A46] flex items-center justify-between">
                            <span>Fast and Accurate Answers</span>
                            <span>{speedReport.buckets.superfastRight.length} questions</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.superfastRight.slice(0, 8).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#E7F3EC] hover:bg-[#E7F3EC] text-[#1E7A46] border border-[#BFDCCB] text-[11px] font-bold cursor-pointer"
                              >
                                Q.{item.qNo} ({item.seconds} sec)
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
                        Section-wise Time Compared with Target Pace
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {speedReport.sectionSpeed.map((s) => {
                          const barCls =
                            s.paceStatus === 'slow'
                              ? 'bg-[#F06414]'
                              : s.paceStatus === 'fast'
                              ? 'bg-[#1E7A46]'
                              : 'bg-[#102A43]';
                          return (
                            <div key={s.section} className="p-2.5 rounded-md bg-white border border-[#DFE3E8] space-y-1.5 text-[11px]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-[#1C2733] truncate">{s.section}</span>
                                <span className="text-[#1C2733] font-semibold shrink-0">
                                  {formatShortSec(s.totalSec)} ({s.sharePct}%) • approximately {s.avgSec} seconds per question
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-[4px] bg-[#EEF2F6] overflow-hidden">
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
              title="AI Weak-Topic Coach and 7-Day Recovery Plan"
              subtitle="A personalised strategy based on your score, errors and question-wise timing."
              buttonLabel="Generate My 7-Day Plan"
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
            <div className="p-4 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-[#1C2733]">Review All Questions with Step-by-Step Solutions</h4>
                <p className="text-xs text-[#68707A] mt-0.5">
                  Review the answer key, your selected answers and bilingual explanations for all {test.questions.length} questions.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('solutions')}
                className="h-[38px] px-5 rounded-md bg-[#F06414] hover:bg-[#D9570F] text-white font-semibold text-[13px] transition-colors flex items-center gap-1.5 cursor-pointer"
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
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg bg-white border border-[#DFE3E8]">
              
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
                    className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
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
                <span className="text-xs text-[#68707A]">View solutions in:</span>
                <button
                  onClick={() => setReviewLang(reviewLang === 'hi' ? 'en' : 'hi')}
                  className="px-3 py-1.5 rounded-lg bg-[#EEF2F6] hover:bg-[#E2E9F0] border border-[#C9DCEC] text-[#1D6FB8] font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#1D6FB8]" />
                  <span>{reviewLang === 'hi' ? 'हिंदी' : 'English'}</span>
                </button>
              </div>
            </div>

            {/* Horizontal Question Quick Jump Bar */}
            <div className="p-3 rounded-lg bg-white border border-[#DFE3E8]">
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
                      className={`w-8 h-8 rounded-lg text-xs font-bold shrink-0 border transition-all ${colorClass} ${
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
                <div className="p-4 sm:p-5 bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] space-y-5">
                  
                  {/* Question Header & Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DFE3E8]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-md bg-[#EAF2F8] text-[#1D6FB8] font-bold text-xs">
                        Question {activeReviewQ.shiftQuestionNo || activeReviewQ.id}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#EEF2F6] text-[#1C2733] text-xs font-medium">
                        {activeReviewQ.section}
                      </span>
                      {activeReviewQ.topic && (
                        <span className="text-xs text-[#68707A] hidden sm:inline">
                          • {activeReviewQ.topic}
                        </span>
                      )}
                      {activeReviewQ.isPredictedNew && (
                        <span className="px-2 py-0.5 rounded-md bg-[#FFF3E8] border border-[#F3C9A8] text-[#B34A08] text-[10px] font-bold">
                          2026 New-Pattern Question
                        </span>
                      )}
                      {(() => {
                        const tUid = activeReviewQ._telemetryUid || activeReviewQ._uid || `${test.id}_${activeReviewQ.originalId || activeReviewQ.id}`;
                        const cStat = crowdMap[tUid];
                        if (!cStat?.badgeText) return null;
                        return (
                          <span className="px-2.5 py-0.5 rounded-md bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] text-[10px] font-bold">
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
                          <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold flex items-center gap-1 ${toneCls}`}>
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
                      {isCorrect ? (
                        <span className="px-3 py-1 rounded-[4px] bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-xs font-bold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 font-bold" />
                          <span>Correct (+{test.positiveMarks} Mark)</span>
                        </span>
                      ) : isAttempted ? (
                        <span className="px-3 py-1 rounded-[4px] bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] text-xs font-bold flex items-center gap-1.5">
                          <X className="w-3.5 h-3.5 font-bold" />
                          <span>Incorrect (-{test.negativeMarks} Mark)</span>
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-[4px] bg-[#EEF2F6] border border-[#DFE3E8] text-[#68707A] text-xs font-medium flex items-center gap-1.5">
                          <span>Not Attempted (0 marks)</span>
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
                        className="px-2.5 py-1 rounded-[4px] bg-[#EEF2F6] hover:bg-[#FFF3E8] border border-[#DFE3E8] hover:border-[#F3C9A8] text-[#1C2733] hover:text-[#B34A08] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        title="Report answer key / diagram / typo issue"
                      >
                        <Flag className="w-3 h-3" />
                        <span>Report an Error</span>
                      </button>
                    </div>
                  </div>

                  {/* Question Statement (Tables, Math & Figures Support) */}
                  <div className="mb-4">
                    <QuestionContentRenderer
                      text={activeReviewQ.question[reviewLang] || activeReviewQ.question['en']}
                      image={getQuestionImage(activeReviewQ, reviewLang)}
                      className="text-[15px] sm:text-base text-[#1C2733] leading-relaxed"
                    />
                  </div>

                  {/* 4 Options with User Response vs Official Answer Highlighting */}
                  <div className="space-y-3">
                    {getOptionsList(activeReviewQ, reviewLang).map((optText, optIdx) => {
                      const isOfficialCorrect = optIdx === activeReviewQ.correctIndex;
                      const isUserSelected = userAns === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);

                      let containerClass = "p-3.5 rounded-md border flex items-center justify-between gap-3 text-sm ";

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
                            <span className={`w-6 h-6 rounded-[4px] flex items-center justify-center font-bold text-xs shrink-0 ${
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
                                <span>Correct Answer</span>
                              </span>
                            )}
                            {isUserSelected && (
                              <span className={`px-2.5 py-0.5 rounded font-bold ${
                                isOfficialCorrect 
                                  ? 'bg-[#E7F3EC] text-[#1E7A46]' 
                                  : 'bg-[#FBEDEB] text-[#B42318]'
                              }`}>
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* DETAILED SOLUTION & EXPLANATION BOX (Prepared for user add-ons) */}
                  <div className="p-4 rounded-lg bg-[#F7F9FB] border border-[#DFE3E8] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[#1D6FB8] font-bold text-sm">
                        <Zap className="w-4 h-4" />
                        <span>Detailed Solution and Explanation</span>
                      </div>
                      <a
                        href={MONETIZATION_CONFIG.community.telegramGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF2F8] hover:bg-[#EAF2F8] border border-[#C9DCEC] text-[#1D6FB8] text-[11px] font-bold transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        <span>Discuss This Question</span>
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
                      className="h-[38px] px-4 rounded-md bg-white hover:bg-[#F7F9FB] border border-[#C9D1D9] disabled:opacity-30 disabled:cursor-not-allowed text-[13px] font-semibold text-[#102A43] transition-colors cursor-pointer"
                    >
                      ← Previous Question
                    </button>
                    <span className="text-xs text-[#68707A]">
                      {reviewIndex + 1} of {filteredQuestions.length}
                    </span>
                    <button
                      onClick={() => setReviewIndex(Math.min(filteredQuestions.length - 1, reviewIndex + 1))}
                      disabled={reviewIndex === filteredQuestions.length - 1}
                      className="h-[38px] px-4 rounded-md bg-[#F06414] hover:bg-[#D9570F] disabled:opacity-30 disabled:cursor-not-allowed text-[13px] font-semibold text-white transition-colors cursor-pointer"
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
        const bench = getCutoffBenchmark(test);
        const catTarget = bench.cutoffs[savedCat] ?? bench.cutoffs.UR;
        const evalRes = evaluateCutoffStatus(finalScore, catTarget, bench.maxMarks);
        const cutoffBadge =
          evalRes.status === 'safe'
            ? bench.mode === 'qualifying'
              ? 'Above the 35% qualifying mark'
              : `${savedCat}: above the estimated cutoff`
            : evalRes.status === 'borderline'
            ? `${savedCat}: near the estimated cutoff`
            : `${savedCat}: below the estimated cutoff`;
        const cutoffShort =
          evalRes.status === 'safe'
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
            rankLabel={
              hasLiveLeaderboard && leaderboard.user_rank
                ? `Current rank #${leaderboard.user_rank} of ${leaderboard.total_participants}`
                : `Estimated rank: approximately ${estRank}`
            }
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
