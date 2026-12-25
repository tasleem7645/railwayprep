import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Trophy, CheckCircle2, XCircle, Clock, Zap, Target,
  RotateCcw, ArrowRight, Eye, Share2, Award,
  Check, X, BookOpen, Layers, BarChart3, Filter,
  Printer, Bookmark, Flag, Send, Swords, ChevronLeft, ChevronRight,
  Menu, Sun, Moon, Table2, LayoutGrid, ShieldCheck, Lock
} from 'lucide-react';
import { getLiveLockState, formatLockCountdown } from '../utils/liveMixedPaper';
import { deriveWinnerTier } from '../utils/winnerCertificateGenerator';
import WinnerCertificateModal from './WinnerCertificateModal';
import LiveSurpriseScratchCard from './LiveSurpriseScratchCard';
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
import QuestionContentRenderer, { OptionContentRenderer } from './QuestionContentRenderer';
import MultiMethodSolutionBox from './MultiMethodSolutionBox';
import AiTrickTutorBox from './AiTrickTutorBox';
import AiInlineActionCard from './AiInlineActionCard';
import ExpectedCutoffCard from './ExpectedCutoffCard';
import ShiftLeaderboardTab from './ShiftLeaderboardTab';
import ShareScoreCardModal from './ShareScoreCardModal';
import TelegramCta from './TelegramCta';
import ReportQuestionModal from './ReportQuestionModal';
import { ResultFeedbackCard } from './SupportAccess';
import { getCutoffBenchmark, evaluateCutoffStatus } from '../utils/cutoffCalculator';
import { renderPrintableShiftWindow } from '../utils/shiftPdfGenerator';
import { getQuestionImage } from '../utils/pyqHelper';
import { fetchCrowdTrapMap, normalizeExamKey } from '../utils/questionTelemetry';
import { supabase } from '../lib/supabaseClient';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';
import { computeWeakTopics } from '../utils/weakTopicInsight';
import { computeAdvancedResultAnalysis } from '../utils/advancedResultAnalysis';
import { computeTestScore, exactNegativeMarks, mtsQualifyingPct } from '../utils/testScoring';
import {
  computeTestSpeedReport,
  classifyQuestionSpeed,
  formatShortSec,
} from '../utils/speedAnalytics';
import { getStoredTheme, setTheme, THEME_EVENT } from '../utils/theme';

const SECTION_SHORT = (name = '') => String(name || 'General').replace(/^General\s+/i, '');

export default function TestResultModal({
  result,
  defaultLang = 'hi',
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
  onRewardClaimed = null,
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
    reviewStatus = {},
  } = result;

  // Tabs: 'overview' | 'leaderboard' | 'solutions'
  const [activeTab, setActiveTab] = useState('overview');
  const [resultDark, setResultDark] = useState(() => getStoredTheme() === 'dark');
  const [showSectionTable, setShowSectionTable] = useState(false);

  useEffect(() => {
    const onThemeChange = (e) => {
      const next = e?.detail?.theme || getStoredTheme();
      setResultDark(next === 'dark');
    };
    window.addEventListener(THEME_EVENT, onThemeChange);
    return () => window.removeEventListener(THEME_EVENT, onThemeChange);
  }, []);

  const toggleResultTheme = () => {
    const next = resultDark ? 'light' : 'dark';
    setTheme(next);
    setResultDark(next === 'dark');
  };

  const [liveNowMs, setLiveNowMs] = useState(() => Date.now());
  const liveLock = getLiveLockState(test, liveNowMs);

  useEffect(() => {
    if (!liveLock.locked) return undefined;
    const timer = window.setInterval(() => setLiveNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [liveLock.locked]);

  const contributorPanel = useMyContributorPanel(user?.id || profile?.id);
  const [isShareCardOpen, setIsShareCardOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [certEligibility, setCertEligibility] = useState(null);

  // Real-Time Shift Leaderboard State
  const [leaderboard, setLeaderboard] = useState(null);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState(false);

  // Solutions Review Filters & Right-Side Palette Drawer
  const [solutionFilter, setSolutionFilter] = useState('all');
  const [selectedSection, setSelectedSection] = useState('All');
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewLang, setReviewLang] = useState(() => (defaultLang === 'en' ? 'en' : 'hi'));
  const [reportTarget, setReportTarget] = useState(null);
  const [crowdMap, setCrowdMap] = useState({});
  const [isSolutionPaletteOpen, setIsSolutionPaletteOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    let wasWide = typeof window !== 'undefined' ? window.innerWidth >= 1024 : false;
    const onResize = () => {
      const wide = window.innerWidth >= 1024;
      if (wide !== wasWide) {
        wasWide = wide;
        setIsSolutionPaletteOpen(wide);
      }
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Bookmarks persisted in railwayprep_bookmarks_v1
  const [bookmarkMap, setBookmarkMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('railwayprep_bookmarks_v1') || '{}') || {};
    } catch {
      return {};
    }
  });

  const handleToggleSolutionBookmark = (q) => {
    if (!q) return;
    const bk = `${test.id}::${q.id}`;
    setBookmarkMap((prev) => {
      const next = { ...prev };
      if (next[bk]) {
        delete next[bk];
      } else {
        next[bk] = {
          id: bk,
          testId: test.id,
          testTitle: test.title,
          exam: test.exam || null,
          question: q,
          savedAt: Date.now(),
        };
      }
      try {
        localStorage.setItem('railwayprep_bookmarks_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    if (liveLock.locked || activeTab !== 'solutions' || !Array.isArray(test?.questions)) return undefined;
    let active = true;
    const uids = test.questions
      .slice(0, 100)
      .map((q) => q._telemetryUid || q._uid || `${test.id}_${q.originalId || q.id}`);
    fetchCrowdTrapMap(uids).then((m) => {
      if (active && m) setCrowdMap(m);
    });
    return () => {
      active = false;
    };
  }, [activeTab, test, liveLock.locked]);

  // Celebration confetti for fresh unlocked submissions only
  useEffect(() => {
    if (isHistoricalReview || liveLock.locked) return;
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}
  }, [isHistoricalReview, liveLock.locked]);

  // Auto-save incorrect questions to Mistake Notebook (never before live window closes)
  useEffect(() => {
    if (isHistoricalReview || liveLock.locked) return;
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
          solution: q.solution,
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

  // Compute metrics
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  let markedReviewCount = 0;
  const sectionStats = {};

  test.questions.forEach((q) => {
    const userAns = answers[q.id];
    const sec = q.section || 'General';
    if (!sectionStats[sec]) {
      sectionStats[sec] = { total: 0, correct: 0, wrong: 0, unattempted: 0 };
    }
    sectionStats[sec].total++;

    if (reviewStatus[q.id] || bookmarkMap[`${test.id}::${q.id}`]) {
      markedReviewCount++;
    }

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

  const posMarks = test.positiveMarks ?? 1;
  const negMarks = exactNegativeMarks(test.negativeMarks);
  const scored = computeTestScore(test, answers);
  const isChslTier2 = String(test?.id || '').startsWith('ssc-chsl-tier2');
  const finalScore = scored.score;
  const displayMaxMarks = scored.maxMarks;
  const negativeDeducted = scored.negativeDeducted;
  const accuracy =
    correctCount + wrongCount > 0
      ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
      : 0;
  const avgSecPerQ = test.questions?.length ? Math.round(timeTakenSeconds / test.questions.length) : 0;

  const speedReport = computeTestSpeedReport(test.questions, answers, questionTimes);
  const weakInsight = computeWeakTopics(test.questions, answers);
  const advanced = computeAdvancedResultAnalysis({
    questions: test.questions,
    answers,
    confidence,
    questionTimes,
    positiveMarks: posMarks,
    negativeMarks: negMarks,
  });
  const [selectedScenario, setSelectedScenario] = useState(null);

  // Saved Category & Zone Cutoff Evaluation (shared with Hero Card & Share Modal)
  const savedCutoffContext = (() => {
    let savedCat = 'UR';
    let savedZone = '';
    try {
      savedCat = localStorage.getItem('railwayprep_user_category') || 'UR';
      const z = localStorage.getItem('railwayprep_user_rrb_zone');
      savedZone = z && z !== 'ALL' ? z : '';
    } catch {}
    const bench = getCutoffBenchmark({ ...test, maxMarks: displayMaxMarks }, savedZone || 'ALL');
    const needsZone = bench.mode !== 'qualifying' && !savedZone;
    const catTarget = bench.cutoffs[savedCat] ?? bench.cutoffs.UR;
    const evalRes = evaluateCutoffStatus(finalScore, catTarget, bench.maxMarks);
    const cutoffBadge = needsZone
      ? `UR Target: ${bench.cutoffs.UR}`
      : evalRes.status === 'safe'
      ? bench.mode === 'qualifying'
        ? `Qualified (${Math.round((catTarget / bench.maxMarks) * 100)}%+)`
        : `Cutoff Cleared (+${evalRes.delta} above ${savedCat} ${catTarget})`
      : evalRes.status === 'borderline'
      ? `${savedCat} Borderline (${evalRes.delta})`
      : `${savedCat} Needs Boost (${evalRes.delta})`;
    const cutoffShort = needsZone
      ? 'Cutoff is zone-wise'
      : evalRes.status === 'safe'
      ? `+${evalRes.delta} above ${catTarget}`
      : `${evalRes.delta} vs ${catTarget}`;
    return { savedCat, savedZone, bench, needsZone, catTarget, evalRes, cutoffBadge, cutoffShort };
  })();

  // AI Personal Mock metrics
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
  const personalImprovementRows =
    isPersonalMock && !isDiagnosticMock
      ? (Array.isArray(personalMeta.weakTopics) ? personalMeta.weakTopics : [])
          .slice(0, 8)
          .map((weak) => {
            const chapterQuestions = test.questions.filter((q) => questionMatchesWeakTopic(q, weak));
            const attemptedQuestions = chapterQuestions.filter((q) => answers[q.id] !== undefined);
            const correct = attemptedQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
            const currentAccuracy =
              attemptedQuestions.length > 0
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
          accuracy:
            row.correct + row.wrong > 0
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

  const jumpToQuestionInSolutions = (questionId, filterMode = 'all') => {
    setSolutionFilter(filterMode);
    setSelectedSection('All');
    const targetList =
      filterMode === 'incorrect'
        ? test.questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
        : test.questions;
    const targetIdx = targetList.findIndex((q) => q.id === questionId);
    setReviewIndex(targetIdx >= 0 ? targetIdx : 0);
    setActiveTab('solutions');
  };

  // Leaderboard RPC
  const isStableTopicQuiz = String(test.id || '').startsWith('pyq_topic_stable_');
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
    if (showLeaderboard && !liveLock.locked) fetchLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test.id, finalScore, attemptSyncedAt, showLeaderboard, liveLock.locked]);

  useEffect(() => {
    if (liveLock.locked || !liveLock.isLiveEvent || !user) {
      setCertEligibility(null);
      return undefined;
    }
    let cancelled = false;
    supabase
      .rpc('get_live_certificate_eligibility', { p_test_id: test.id })
      .then(({ data, error }) => {
        if (!cancelled && !error && data) setCertEligibility(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [liveLock.locked, liveLock.isLiveEvent, test.id, user, attemptSyncedAt]);

  const totalParticipants =
    leaderboard && leaderboard.total_participants != null
      ? Number(leaderboard.total_participants)
      : null;
  const hasLiveLeaderboard = Boolean(totalParticipants !== null && totalParticipants >= 1);
  const liveRank = leaderboard?.user_rank ?? leaderboard?.my_row?.rank ?? null;
  const topScore = leaderboard?.top_score ?? null;
  const avgScore = leaderboard?.avg_score ?? null;
  const displayPercentile =
    hasLiveLeaderboard && totalParticipants >= 10 && leaderboard.user_percentile != null
      ? Number(leaderboard.user_percentile).toFixed(1)
      : null;
  const rankLabel = displayPercentile
    ? liveRank
      ? `Rank #${liveRank} of ${totalParticipants}`
      : `${totalParticipants} students attempted`
    : hasLiveLeaderboard && totalParticipants < 10
    ? `Among the first ${totalParticipants} students`
    : 'Leaderboard rank unavailable';

  const getOptionsList = (q, lang) => {
    if (!q || !q.options) return [];
    if (Array.isArray(q.options)) {
      return q.options.map((o) =>
        typeof o === 'object' && o !== null ? o[lang] || o['en'] || '' : String(o)
      );
    }
    return q.options[lang] || q.options['en'] || q.options['hi'] || [];
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  // Sections & filtered list for Solutions tab
  const availableSections = ['All', ...Object.keys(sectionStats)];
  const filteredQuestions = test.questions.filter((q) => {
    const userAns = answers[q.id];
    const isCorrect = userAns !== undefined && userAns === q.correctIndex;
    const isAttempted = userAns !== undefined;
    const isMarked = Boolean(reviewStatus[q.id] || bookmarkMap[`${test.id}::${q.id}`]);

    if (selectedSection !== 'All' && q.section !== selectedSection) return false;
    if (solutionFilter === 'correct') return isCorrect;
    if (solutionFilter === 'incorrect') return isAttempted && !isCorrect;
    if (solutionFilter === 'unattempted') return !isAttempted;
    if (solutionFilter === 'marked') return isMarked;
    return true;
  });

  const safeReviewIdx = Math.min(reviewIndex, Math.max(0, filteredQuestions.length - 1));
  const activeReviewQ = filteredQuestions[safeReviewIdx] || null;
  const reviewQLang = activeReviewQ?.partDVariant || reviewLang;

  // Challenge builder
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

  const handleShareChallenge = () => shareChallengeOnWhatsApp(buildMyChallenge().message);
  const handleShareTelegram = () => {
    const { url, message } = buildMyChallenge();
    shareChallengeOnTelegram(url, message);
  };
  const handleCopyChallenge = async () => {
    const { url } = buildMyChallenge();
    const ok = await copyChallengeLink(url);
    setCopyFeedback(ok ? 'Challenge link copied ✓' : 'Copy failed — long-press to copy');
    window.setTimeout(() => setCopyFeedback(''), 3000);
  };

  // Section-speed lookup helper
  const sectionSpeedMap = new Map(
    (speedReport?.sectionSpeed || []).map((s) => [s.section, s])
  );

  // Helper for Solutions Right Palette Content
  const renderSolutionPalette = () => (
    <div className="flex flex-col flex-1 min-h-0 justify-between">
      <div className="space-y-3 overflow-y-auto overscroll-contain min-h-0 pr-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#102A43] dark:text-[#F8FAFC]">
            Question Palette
          </span>
          <span className="text-xs font-bold tabular-nums text-[#5B6B7C] dark:text-[#94A3B8]">
            {filteredQuestions.length ? `${safeReviewIdx + 1} / ${filteredQuestions.length}` : '0'}
          </span>
        </div>

        {/* Status Filter Pills inside Palette */}
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {[
            { key: 'all', label: `All (${test.questions.length})`, dot: 'bg-[#102A43] dark:bg-[#94A3B8]' },
            { key: 'correct', label: `Correct (${correctCount})`, dot: 'bg-[#16A34A]' },
            { key: 'incorrect', label: `Wrong (${wrongCount})`, dot: 'bg-[#DC2626]' },
            { key: 'unattempted', label: `Skipped (${unattemptedCount})`, dot: 'bg-[#94A3B8]' },
          ].map((pill) => {
            const active = solutionFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => {
                  setSolutionFilter(pill.key);
                  setReviewIndex(0);
                }}
                className={`px-2.5 py-1.5 rounded-full border text-left font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#181B22] dark:bg-[#EA580C] text-white border-transparent'
                    : 'bg-white dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#E2E8F0] hover:border-[#EA580C]/60'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${active ? 'bg-white' : pill.dot}`} />
                <span className="truncate">{pill.label}</span>
              </button>
            );
          })}
          {markedReviewCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSolutionFilter('marked');
                setReviewIndex(0);
              }}
              className={`col-span-2 px-2.5 py-1.5 rounded-full border text-left font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                solutionFilter === 'marked'
                  ? 'bg-[#7C3AED] text-white border-transparent'
                  : 'bg-white dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#6D28D9] dark:text-[#C4B5FD] hover:border-[#7C3AED]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full shrink-0 ${solutionFilter === 'marked' ? 'bg-white' : 'bg-[#7C3AED]'}`} />
              <span>Marked / Bookmarked ({markedReviewCount})</span>
            </button>
          )}
        </div>

        {/* 5-Column Question Grid */}
        {filteredQuestions.length === 0 ? (
          <div className="p-4 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-center text-xs text-[#5B6B7C] dark:text-[#94A3B8]">
            No questions match this filter.
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5 max-h-[42dvh] sm:max-h-[46vh] overflow-y-auto overscroll-contain no-scrollbar p-1.5 rounded-2xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
            {filteredQuestions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns !== undefined && userAns === q.correctIndex;
              const isAttempted = userAns !== undefined;
              const isMarked = Boolean(reviewStatus[q.id] || bookmarkMap[`${test.id}::${q.id}`]);
              const isSelected = idx === safeReviewIdx;

              let tileCls =
                'h-9 rounded-lg text-xs font-bold border transition-all cursor-pointer relative flex items-center justify-center tabular-nums ';
              if (isCorrect) {
                tileCls += 'bg-[#16A34A] text-white border-[#15803D]';
              } else if (isAttempted) {
                tileCls += 'bg-[#DC2626] text-white border-[#B91C1C]';
              } else {
                tileCls +=
                  'bg-white dark:bg-[#1B2230] text-[#475569] dark:text-[#94A3B8] border-[#DFE3E8] dark:border-[#2A3347] hover:bg-[#F5F8FC] dark:hover:bg-[#232B3E]';
              }
              if (isSelected) {
                tileCls +=
                  ' ring-2 ring-[#EA580C] ring-offset-2 ring-offset-white dark:ring-offset-[#0B0E14] z-10';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setReviewIndex(idx);
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      setIsSolutionPaletteOpen(false);
                    }
                  }}
                  className={tileCls}
                  title={`Q.${q.shiftQuestionNo || q.id} - ${isCorrect ? 'Correct' : isAttempted ? 'Incorrect' : 'Unattempted'}`}
                >
                  {q.shiftQuestionNo || q.id}
                  {isMarked && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#7C3AED] border-2 border-white dark:border-[#0B0E14]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Palette Footer Actions */}
      <div className="pt-3 mt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('overview');
            setIsSolutionPaletteOpen(false);
          }}
          className="w-full min-h-[40px] rounded-full bg-white dark:bg-[#1B2230] hover:bg-[#F5F8FC] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#2A3347] text-[#102A43] dark:text-[#F8FAFC] text-xs font-bold cursor-pointer transition-colors"
        >
          Back to Scorecard Overview
        </button>
        {wrongCount > 0 && onOpenMistakes && (
          <button
            type="button"
            onClick={onOpenMistakes}
            className="w-full min-h-[42px] rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Practice {wrongCount} Mistakes</span>
          </button>
        )}
      </div>
    </div>
  );

  const resolvedWinnerTier =
    (certEligibility?.eligible &&
      deriveWinnerTier({
        rank: certEligibility.rank,
        totalParticipants: certEligibility.total_participants,
        percentile: certEligibility.percentile,
      })) ||
    (liveLock.isLiveEvent && !liveLock.locked
      ? deriveWinnerTier({
          rank: liveRank,
          totalParticipants,
          percentile: displayPercentile,
        })
      : null);

  if (liveLock.locked) {
    const sealedAttempted =
      typeof result.sealedAttempted === 'number'
        ? result.sealedAttempted
        : Object.keys(answers || {}).length;
    const ringFraction = Math.max(0, Math.min(1, liveLock.remainingMs / (12 * 3600 * 1000)));
    const ringCircumference = 2 * Math.PI * 52;
    const sealedUnattempted = Math.max(0, (test.questions?.length || 0) - sealedAttempted);
    const liveInviteText = `I just submitted "${test.title}" on RailwayPrep!\n\nEvery question is mixed from multiple official shifts. Scorecard, All-India Rank & 9 PM Mystery Gift unlock at ${liveLock.unlockLabel} — attempt before closing:\n${window.location.origin}/live-tests`;

    return (
      <div
        className={`fixed inset-0 z-[70] ${
          resultDark ? 'dark bg-[#0B0E14] text-[#F8FAFC]' : 'bg-[#F5F8FC] text-[#102A43]'
        } flex flex-col overflow-hidden`}
      >
        <header className="bg-[#181B22] border-b border-[#2A303E] px-4 sm:px-6 pt-[max(0.6rem,env(safe-area-inset-top))] pb-3 text-white shrink-0">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1 basis-48">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back to tests"
                className="h-9 px-3 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FDBA74] text-[10px] font-black uppercase tracking-wider">
                  <Lock className="w-3 h-3" /> Response Sheet Sealed
                </span>
                <h1 className="text-sm sm:text-base font-extrabold text-white truncate mt-0.5">
                  {test.title}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleResultTheme}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-[#242936] border border-[#323949] text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              {resultDark ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-2xl mx-auto space-y-5">
            {/* Result Awaiting — Option 1 Hero Countdown (Stitch, user-approved) */}
            <div className="rounded-3xl overflow-hidden shadow-lg border border-[#1E2A4A]">
              <div className="bg-gradient-to-br from-[#0B1F4B] via-[#102A5E] to-[#1D3A7A] text-white px-5 sm:px-8 py-7 text-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-[10px] font-black uppercase tracking-widest text-[#FDBA74]">
                  <Lock className="w-3 h-3" /> Result Awaiting
                </span>
                <h2 className="mt-3 text-xl sm:text-2xl font-extrabold leading-snug">
                  Your result will be declared at {liveLock.unlockLabel}
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-300 max-w-md mx-auto">
                  Your submission is recorded safely. To keep the Live Test fair for every
                  aspirant, your score, rank, solutions and analysis stay sealed until the
                  result time. One official attempt only — no reattempt.
                </p>
                <div className="relative mx-auto mt-5 w-[132px] h-[132px]">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="9" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#F97316" strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - ringFraction)} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#FDBA74]">Result in</span>
                    <span className="text-xl font-black tabular-nums">{formatLockCountdown(liveLock.remainingMs)}</span>
                  </div>
                </div>
                {String(test.id || '').startsWith('live_daily_') && (
                  <p className="mt-3 text-[11px] font-bold text-slate-300">
                    Rank #1 wins ₹100 Wallet · Rank #2 wins ₹50 Wallet
                  </p>
                )}
              </div>
              <div className="bg-white dark:bg-[#141822] p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  {['Score', 'All-India Rank', 'Solutions', 'Analysis'].map((label) => (
                    <div key={label} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3">
                      <Lock className="w-4 h-4 mx-auto text-[#EA580C]" aria-hidden="true" />
                      <div className="mt-1 text-[11px] font-extrabold text-[#475569] dark:text-[#94A3B8]">{label} Locked</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3">
                    <div className="text-[10.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">Attempted</div>
                    <div className="text-lg font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{sealedAttempted}</div>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3">
                    <div className="text-[10.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">Skipped</div>
                    <div className="text-lg font-black text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{sealedUnattempted}</div>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3">
                    <div className="text-[10.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">Time Taken</div>
                    <div className="text-lg font-black text-[#EA580C] tabular-nums">{formatTime(timeTakenSeconds)}</div>
                  </div>
                </div>
              </div>
            </div>

            <LiveSurpriseScratchCard
              testId={test.id}
              user={user}
              isLocked
              unlockLabel={liveLock.unlockLabel}
              attemptedQuestions={sealedAttempted}
              onOpenAuth={onOpenAuth}
            />

            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  Invite Friends Before Closing Time
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                  Send this sealed live test link — friends won&rsquo;t see your answers or marks until 9 PM!
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => shareChallengeOnWhatsApp(liveInviteText)}
                  className="min-h-[40px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>WhatsApp Invite</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 rounded-xl bg-[#181B22] dark:bg-[#252B3B] text-white text-xs font-extrabold cursor-pointer"
                >
                  Back to Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[70] ${
        resultDark ? 'dark bg-[#0B0E14] text-[#F8FAFC]' : 'bg-[#F5F8FC] text-[#102A43]'
      } flex flex-col overflow-hidden select-none`}
    >
      {/* 1. FLAGSHIP CHARCOAL HEADER (#181B22) */}
      <header className="bg-[#181B22] border-b border-[#2A303E] px-3 sm:px-6 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2.5 text-white shrink-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
          {/* Left: Back + Title + Shift Meta */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 w-full sm:w-auto sm:flex-1">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to tests"
              className="h-9 px-2.5 sm:px-3 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Tests</span>
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FB923C] text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0">
                  {isHistoricalReview ? 'Saved Attempt' : 'Test Completed'}
                </span>
                <span className="text-[11px] text-[#94A3B8] truncate hidden sm:inline">
                  {test.shiftDate || test.exam || 'Official CBT Paper'}
                </span>
                {test.partDVariant && (
                  <span className="px-2 py-0.5 rounded-md bg-[#242936] border border-[#323949] text-[#E2E8F0] text-[10px] font-extrabold uppercase tracking-wider">
                    Part-D {test.partDVariant === 'hi' ? 'Hindi' : 'English'}
                  </span>
                )}
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-white truncate max-w-full sm:max-w-md lg:max-w-xl leading-tight mt-0.5">
                {test.title}
              </h1>
            </div>
          </div>

          {/* Right Action Strip */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 self-end sm:self-auto">
            {/* Compact inline Score strip on desktop when viewing Solutions / Leaderboard */}
            {activeTab !== 'overview' && (
              <div className="hidden xl:flex items-center gap-2.5 h-9 px-3.5 rounded-full bg-[#242936] border border-[#323949] text-xs font-bold tabular-nums mr-1">
                <span>
                  Score <strong className="text-[#4ADE80]">{finalScore}/{displayMaxMarks}</strong>
                </span>
                {liveRank && (
                  <>
                    <span className="text-[#475569]">·</span>
                    <span>
                      Rank <strong className="text-[#FB923C]">#{liveRank}</strong>
                    </span>
                  </>
                )}
                <span className="text-[#475569]">·</span>
                <span>{accuracy}% Acc</span>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                renderPrintableShiftWindow(test, {
                  langMode: reviewLang === 'hi' ? 'bilingual' : 'en',
                  layoutMode: 'solved',
                })
              }
              title="Download Solved Paper PDF"
              className="h-9 px-2.5 sm:px-3 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span className="hidden md:inline">Solved PDF</span>
            </button>

            <button
              type="button"
              onClick={onRetake}
              title="Retake this test"
              className="h-9 px-2.5 sm:px-3 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Retake</span>
            </button>

            {activeTab !== 'solutions' && (
              <button
                type="button"
                onClick={() => {
                  setSolutionFilter(wrongCount > 0 ? 'incorrect' : 'all');
                  setSelectedSection('All');
                  setReviewIndex(0);
                  setActiveTab('solutions');
                }}
                className="h-9 px-3 sm:px-4 rounded-full bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{wrongCount > 0 ? `Review ${wrongCount} Wrong` : 'Solutions'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleResultTheme}
              aria-label={resultDark ? 'Switch to Light Mode' : 'Switch to Cool Midnight Dark Mode'}
              title={resultDark ? 'Switch to Light Mode' : 'Switch to Cool Midnight Dark Mode'}
              className="h-9 w-9 rounded-full bg-[#242936] hover:bg-[#2F3647] border border-[#323949] text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              {resultDark ? <Sun className="w-4 h-4 text-[#FBBF24]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. ATTACHED TAB BAR */}
      <nav
        aria-label="Test result views"
        className="bg-white dark:bg-[#141822] border-b border-[#DFE3E8] dark:border-[#252B3B] px-3 sm:px-6 shrink-0"
      >
        <div className={`max-w-7xl mx-auto grid ${showLeaderboard ? 'grid-cols-3' : 'grid-cols-2'} sm:flex sm:items-center sm:gap-3`}>
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`min-h-[44px] px-1 sm:px-4 text-[11px] sm:text-[13px] font-bold border-b-2 flex items-center justify-center sm:justify-start gap-1 sm:gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'overview'
                ? 'border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC]'
                : 'border-transparent text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-[#EA580C]" />
            <span className="sm:hidden">Overview</span><span className="hidden sm:inline">Overview Analytics</span>
          </button>

          {showLeaderboard && (
            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className={`min-h-[44px] px-1 sm:px-4 text-[11px] sm:text-[13px] font-bold border-b-2 flex items-center justify-center sm:justify-start gap-1 sm:gap-2 whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'leaderboard'
                  ? 'border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC]'
                  : 'border-transparent text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white'
              }`}
            >
              <Trophy className="w-4 h-4 text-[#EA580C]" />
              <span className="sm:hidden">Leaderboard</span><span className="hidden sm:inline">Live Shift Leaderboard</span>
              {hasLiveLeaderboard && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FFF3EC] dark:bg-[#1B2230] text-[#C24E0A] dark:text-[#FB923C] text-[10px] font-bold tabular-nums">
                  {totalParticipants}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('solutions')}
            className={`min-h-[44px] px-1 sm:px-4 text-[11px] sm:text-[13px] font-bold border-b-2 flex items-center justify-center sm:justify-start gap-1 sm:gap-2 whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === 'solutions'
                ? 'border-[#EA580C] text-[#102A43] dark:text-[#F8FAFC]'
                : 'border-transparent text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#EA580C]" />
            <span className="sm:hidden">Solutions</span><span className="hidden sm:inline">Detailed Solutions</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#EEF2F6] dark:bg-[#1B2230] text-[#102A43] dark:text-[#CBD5E1] text-[10px] font-bold tabular-nums">
              {test.questions.length}
            </span>
          </button>
        </div>
      </nav>

      {/* 3. SCROLLABLE BODY */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="max-w-7xl mx-auto p-3 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5">

          {/* =========================================================== */}
          {/* TAB 1: OVERVIEW (Option 1 Bento + Option 2 Cutoff/Speed + Option 4 Recovery) */}
          {/* =========================================================== */}
          {activeTab === 'overview' && (
            <>
              {/* Friend Challenge Win/Loss Banner if opened via 1v1 challenge link */}
              {test.challengedBy && (
                <section
                  aria-label="Friend challenge result"
                  className={`p-4 sm:p-5 rounded-2xl border ${
                    Number(finalScore) > Number(test.challengedBy.score || 0)
                      ? 'bg-[#E7F3EC] dark:bg-[#0F2419] border-[#BFDCCB] dark:border-[#16A34A]/40'
                      : Number(finalScore) === Number(test.challengedBy.score || 0)
                      ? 'bg-[#FFF3E8] dark:bg-[#231912] border-[#F3C9A8] dark:border-[#EA580C]/40'
                      : 'bg-[#FBEDEB] dark:bg-[#241316] border-[#EFC4C0] dark:border-[#DC2626]/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Swords className="w-5 h-5 text-[#EA580C] shrink-0" />
                      <h2 className="font-bold text-sm sm:text-[15px] text-[#102A43] dark:text-[#F8FAFC]">
                        {Number(finalScore) > Number(test.challengedBy.score || 0)
                          ? `You win! Beat ${test.challengedBy.challengerName} by ${(Number(finalScore) - Number(test.challengedBy.score || 0)).toFixed(2)} marks`
                          : Number(finalScore) === Number(test.challengedBy.score || 0)
                          ? `Tie with ${test.challengedBy.challengerName}!`
                          : `${test.challengedBy.challengerName} leads by ${(Number(test.challengedBy.score || 0) - Number(finalScore)).toFixed(2)} marks`}
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleShareChallenge}
                        className="min-h-[38px] px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" /> WhatsApp Reply
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyChallenge}
                        className="min-h-[38px] px-3.5 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-xs cursor-pointer"
                      >
                        Challenge Back
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-center text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] font-bold uppercase text-[#5B6570] dark:text-[#94A3B8]">You</div>
                      <div className="text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                        {finalScore} <span className="text-xs font-normal text-[#68707A]">/ {test.maxMarks}</span>
                      </div>
                      <div className="text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                        {accuracy}% acc{formatChallengeTime(timeTakenSeconds) ? ` · ${formatChallengeTime(timeTakenSeconds)}` : ''}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="text-[10px] font-bold uppercase text-[#5B6570] dark:text-[#94A3B8] truncate">
                        {test.challengedBy.challengerName}
                      </div>
                      <div className="text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                        {test.challengedBy.score} <span className="text-xs font-normal text-[#68707A]">/ {test.challengedBy.maxMarks}</span>
                      </div>
                      <div className="text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                        {test.challengedBy.accuracy}% acc
                        {formatChallengeTime(test.challengedBy.timeTakenSeconds)
                          ? ` · ${formatChallengeTime(test.challengedBy.timeTakenSeconds)}`
                          : ''}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Shift-level note (full mocks with shift-wise difficulty):
                  revealed only after submit, like a real shift's level is
                  known only after the paper. */}
              {test.shiftLevel && (
                <section
                  aria-label="Shift level"
                  className="p-4 sm:p-5 rounded-2xl border bg-[#FFF8EC] dark:bg-[#1F1A10] border-[#F0D9AE] dark:border-[#B45309]/40"
                >
                  <h2 className="font-bold text-sm sm:text-[15px] text-[#102A43] dark:text-[#F8FAFC]">
                    Shift Level: {test.shiftLevel.charAt(0).toUpperCase() + test.shiftLevel.slice(1)}
                    {test.toughPortion ? ` — ${test.toughPortion} portion was the toughest in this shift` : ''}
                  </h2>
                  <p className="mt-1 text-xs sm:text-[13px] text-[#5B6570] dark:text-[#CBD5E1]">
                    Judge your score keeping this shift level in mind. In the real exam too, some shifts are easy,
                    some moderate and some tough — and in every shift a different portion carries the toughest
                    questions.
                  </p>
                </section>
              )}

              {/* ROW 1 (OPTION 1 BENTO TOP): 60% Score & Cutoff Progress | 40% Live Rank & Benchmark */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left 60% Score Card */}
                <div className="lg:col-span-7 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                        {scored.isGroupScored ? (isChslTier2 ? 'Tier-II Merit Score (Section-I + Section-II)' : 'Paper-I Merit Score (Section-I + Section-II)') : scored.sessionI && scored.sessionII ? 'Session-II Merit Score' : 'Total Score'}
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="font-display text-4xl sm:text-[42px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums leading-none">
                          {finalScore}
                        </span>
                        <span className="text-base font-bold text-[#68707A] dark:text-[#94A3B8] tabular-nums">
                          /{displayMaxMarks}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-extrabold ${
                        savedCutoffContext.evalRes.status === 'safe'
                          ? 'bg-[#DCFCE7] dark:bg-[#16A34A]/20 text-[#15803D] dark:text-[#4ADE80] border-[#86EFAC] dark:border-[#16A34A]/40'
                          : savedCutoffContext.evalRes.status === 'borderline'
                          ? 'bg-[#FEF3C7] dark:bg-[#D97706]/20 text-[#B45309] dark:text-[#FBBF24] border-[#FCD34D] dark:border-[#D97706]/40'
                          : 'bg-[#FEE2E2] dark:bg-[#DC2626]/20 text-[#B91C1C] dark:text-[#F87171] border-[#FCA5A5] dark:border-[#DC2626]/40'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{savedCutoffContext.cutoffBadge}</span>
                    </span>
                  </div>

                  {/* Cutoff Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
                      <span className="text-[#5B6570] dark:text-[#94A3B8]">0.00</span>
                      <span className="text-[#16A34A] dark:text-[#4ADE80]">
                        {savedCutoffContext.savedCat} Target: {savedCutoffContext.catTarget}
                      </span>
                      <span className="text-[#5B6570] dark:text-[#94A3B8]">{displayMaxMarks}</span>
                    </div>
                    <div className="relative h-3 rounded-full bg-[#EEF2F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] overflow-visible">
                      <div
                        className="h-full rounded-full bg-[#16A34A] transition-all duration-500"
                        style={{ width: `${Math.max(3, Math.min(100, savedCutoffContext.evalRes.scorePct))}%` }}
                      />
                      <div
                        className="absolute -top-1 -bottom-1 w-0.5 bg-[#102A43] dark:bg-white rounded-full"
                        style={{ left: `calc(${Math.min(99, savedCutoffContext.evalRes.cutoffPct)}% - 1px)` }}
                        title={`Expected Cutoff: ${savedCutoffContext.catTarget}`}
                      />
                    </div>
                  </div>

                  {/* 5 Crisp Score Metrics Strip */}
                  <div className="pt-3 border-t border-[#DFE3E8] dark:border-[#252B3B] grid grid-cols-3 sm:grid-cols-5 gap-2.5 text-center sm:text-left">
                    <div>
                      <div className="text-[10.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Accuracy</div>
                      <div className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{accuracy}%</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Correct</div>
                      <div className="text-base sm:text-lg font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{correctCount}</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Wrong</div>
                      <div className="text-base sm:text-lg font-extrabold text-[#DC2626] dark:text-[#F87171] tabular-nums">{wrongCount}</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Skipped</div>
                      <div className="text-base sm:text-lg font-extrabold text-[#5B6570] dark:text-[#CBD5E1] tabular-nums">{unattemptedCount}</div>
                    </div>
                    <div>
                      <div className="text-[10.5px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Neg. Marks</div>
                      <div className="text-base sm:text-lg font-extrabold text-[#DC2626] dark:text-[#F87171] tabular-nums">-{negativeDeducted}</div>
                    </div>
                  </div>
                </div>

                {/* Right 40% Live AIR & Benchmark Card */}
                <div className="lg:col-span-5 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                        {showLeaderboard ? 'Live All-India Rank' : 'Speed & Pace'}
                      </span>
                      {displayPercentile ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EAF2F8] dark:bg-[#1B2230] text-[#1D6FB8] dark:text-[#38BDF8] text-[11px] font-extrabold tabular-nums">
                          {displayPercentile}%ile
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2F6] dark:bg-[#1B2230] text-[#5B6570] dark:text-[#94A3B8] text-[11px] font-bold tabular-nums">
                          {formatTime(timeTakenSeconds)}
                        </span>
                      )}
                    </div>

                    {showLeaderboard ? (
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-display text-3xl sm:text-[38px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums leading-none">
                          {hasLiveLeaderboard && liveRank ? `#${liveRank}` : loadingLeaderboard ? '…' : '—'}
                        </span>
                        <span className="text-xs font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                          {totalParticipants !== null ? `/ ${totalParticipants} Aspirants` : rankLabel}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-display text-3xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums leading-none">
                          {avgSecPerQ}s
                        </span>
                        <span className="text-xs font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                          avg per question • {correctCount + wrongCount} attempted
                        </span>
                      </div>
                    )}
                  </div>

                  {/* You vs Average vs Topper Horizontal Benchmark Bars */}
                  <div className="space-y-2 text-xs">
                    {[
                      {
                        label: 'You',
                        val: finalScore,
                        color: 'bg-[#EA580C]',
                        textCls: 'text-[#102A43] dark:text-[#F8FAFC] font-extrabold',
                      },
                      ...(avgScore !== null
                        ? [
                            {
                              label: 'Average',
                              val: Number(avgScore),
                              color: 'bg-[#CBD5E1] dark:bg-[#334155]',
                              textCls: 'text-[#5B6570] dark:text-[#94A3B8] font-semibold',
                            },
                          ]
                        : []),
                      ...(topScore !== null
                        ? [
                            {
                              label: 'Topper',
                              val: Number(topScore),
                              color: 'bg-[#16A34A]',
                              textCls: 'text-[#16A34A] dark:text-[#4ADE80] font-bold',
                            },
                          ]
                        : []),
                    ].map((row) => {
                      const pct = Math.min(100, Math.max(4, (row.val / Math.max(1, test.maxMarks)) * 100));
                      return (
                        <div key={row.label} className="space-y-1">
                          <div className="flex items-center justify-between tabular-nums">
                            <span className={row.textCls}>{row.label}</span>
                            <span className={row.textCls}>{row.val.toFixed(2)}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#EEF2F6] dark:bg-[#0B0E14] overflow-hidden">
                            <div className={`h-full rounded-full ${row.color}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsShareCardOpen(true)}
                      className="min-h-[42px] px-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Share Score Card</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareChallenge}
                      className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-[#1B2230] hover:bg-[#FFF3EC] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#2A3347] text-[#102A43] dark:text-[#F8FAFC] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Swords className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                      <span>1v1 WhatsApp</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* Unlocked Live Test Rewards: Official Winner Certificate + 9 PM Mystery Surprise */}
              {resolvedWinnerTier && (
                <section
                  aria-label="Official Winner Certificate Earned"
                  className="rounded-2xl border-2 border-[#F59E0B]/60 bg-gradient-to-r from-[#FFFBEB] via-white to-[#FFF7ED] dark:from-[#1F1A10] dark:via-[#141822] dark:to-[#1C1510] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Award className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-amber-950/70 text-[#B45309] dark:text-[#FBBF24] text-[10px] font-black uppercase tracking-wider border border-amber-300/70">
                        {resolvedWinnerTier.badge}
                      </span>
                      <h2 className="mt-1 text-[15.5px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                        Congratulations! You Qualified for an Official Merit Certificate
                      </h2>
                      <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                        Download your verified certificate with unique QR verification ID &amp; rank badge.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCertModalOpen(true)}
                    className="shrink-0 min-h-[42px] px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Award className="w-4 h-4" />
                    <span>Download Certificate</span>
                  </button>
                </section>
              )}

              {liveLock.isLiveEvent && (
                <LiveSurpriseScratchCard
                  testId={test.id}
                  user={user}
                  isLocked={false}
                  attemptedQuestions={correctCount + wrongCount}
                  onOpenAuth={onOpenAuth}
                  onRewardClaimed={onRewardClaimed}
                />
              )}

              {!user && onOpenAuth && (
                <section
                  aria-label="Save score and unlock free shifts"
                  className="p-4 sm:p-5 rounded-2xl bg-[#FFF3EA] dark:bg-[#141822] border border-l-[6px] border-[#F0C9A8] border-l-[#EA580C] dark:border-[#EA580C]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#EA580C]/15 text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                        {wrongCount > 0
                          ? `Save ${wrongCount} Mistakes & Score (${finalScore}/${displayMaxMarks}) + Unlock Shifts 2–3 FREE`
                          : `Save Your Score (${finalScore}/${displayMaxMarks}) & Track All-India Rank FREE`}
                      </div>
                      <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
                        Sign in free with Google in 1 tap so your Mistake Notebook, study streak &amp; shift rank stay synced across devices.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAuth(
                        wrongCount > 0
                          ? `Save your ${wrongCount} mistakes & score (${finalScore}/${displayMaxMarks}) + unlock Shifts 2 and 3 FREE!`
                          : `Save your score (${finalScore}/${displayMaxMarks}) & unlock Shifts 2 and 3 FREE!`
                      )
                    }
                    className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 rp-keep-white"
                  >
                    <span>Save Free with Google</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </section>
              )}

              {/* AI Personal Mock Breakdown if applicable */}
              {isPersonalMock && (
                <section
                  aria-label={isDiagnosticMock ? 'Diagnostic subject breakdown' : 'Weak-topic improvement'}
                  className="rounded-2xl border border-[#EA580C]/40 bg-white dark:bg-[#141822] p-5 space-y-3"
                >
                  <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#EA580C]" />
                    <span>{isDiagnosticMock ? 'Diagnostic Breakdown' : 'Weak-Topic Improvement'}</span>
                  </h2>
                  {isDiagnosticMock ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {diagnosticSubjectRows.map((row) => (
                          <div key={row.subject} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F5F8FC] dark:bg-[#0B0E14] px-3.5 py-3">
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">{row.subject}</span>
                              <span className="text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                                {row.accuracy === null ? 'Not attempted' : `${row.accuracy}%`} ({row.correct}/{row.attempted})
                              </span>
                            </div>
                            <span className="mt-2 block h-1.5 w-full rounded-full bg-[#E4E9EF] dark:bg-[#1B2230] overflow-hidden">
                              <span
                                className={`block h-full rounded-full ${(row.accuracy ?? 0) >= 75 ? 'bg-[#16A34A]' : (row.accuracy ?? 0) >= 50 ? 'bg-[#1D6FB8]' : 'bg-[#EA580C]'}`}
                                style={{ width: `${row.accuracy ?? 0}%` }}
                              />
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs leading-5 text-[#1C2733] dark:text-[#CBD5E1] bg-[#FFF3E8] dark:bg-[#1B2230] border border-[#F3C9A8] dark:border-[#EA580C]/40 rounded-xl px-3.5 py-2.5">
                        <strong>Next Personal Mock Focus:</strong>{' '}
                        {diagnosticTargetTopics.length > 0
                          ? diagnosticTargetTopics.map((t) => `${t.topic} (${t.accuracy}%)`).join(' · ')
                          : 'Generated automatically from your weakest areas in this attempt.'}
                      </p>
                    </>
                  ) : personalImprovementRows.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {personalImprovementRows.map((row) => (
                        <div key={`${row.subject}::${row.topic}`} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F5F8FC] dark:bg-[#0B0E14] px-3.5 py-3 text-xs">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">{row.topic}</span>
                            {row.delta !== null && (
                              <span className={`font-bold tabular-nums ${row.delta > 0 ? 'text-[#16A34A]' : row.delta < 0 ? 'text-[#DC2626]' : 'text-[#68707A]'}`}>
                                {row.delta > 0 ? `▲ +${row.delta}%` : row.delta < 0 ? `▼ ${row.delta}%` : 'Same'}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 text-[11px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                            Before: {row.beforeAccuracy}% → This mock: {row.currentAccuracy === null ? '—' : `${row.currentAccuracy}%`} ({row.correct}/{row.attempted})
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </section>
              )}

              {scored.sessionI && scored.sessionII && (
                <section className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs" aria-label="SSC MTS session scores">
                  <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">SSC MTS Session Scores</h2>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[scored.sessionI, scored.sessionII].map((sess) => {
                      const pct = mtsQualifyingPct(savedCutoffContext.savedCat);
                      const need = Math.ceil((sess.maxMarks * pct) / 100);
                      const qualified = sess.score >= need;
                      return (
                        <div key={sess.key} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">{sess.label}</div>
                          <div className="mt-1 text-2xl font-extrabold tabular-nums text-[#102A43] dark:text-[#F8FAFC]">{sess.score}<span className="text-sm text-[#68707A]">/{sess.maxMarks}</span></div>
                          <div className="mt-1 text-xs text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                            Correct {sess.correct} · Wrong {sess.wrong} · Skipped {sess.unattempted}
                            {sess.key === 'I' ? ' · No negative marking' : ` · Negative deducted ${sess.negativeDeducted}`}
                          </div>
                          <div className={`mt-2 inline-flex px-2.5 py-1 rounded-full text-[11px] font-extrabold ${qualified ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#16A34A]/20 dark:text-[#4ADE80]' : 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#DC2626]/20 dark:text-[#F87171]'}`}>
                            {qualified ? `Qualifying ${pct}% cleared (${savedCutoffContext.savedCat} needs ${need})` : `Below qualifying ${pct}% (${savedCutoffContext.savedCat} needs ${need})`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5B6570] dark:text-[#94A3B8]">
                    Merit is decided on Session-II only. Session-I is qualifying, and the minimum qualifying percentage applies to both sessions. The final cutoff is state-wise — check it with the{' '}
                    <a href="/tools/ssc-mts-answer-key-calculator" className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">SSC MTS Answer Key Checker</a>.
                    {' '}Combined total: {scored.totalScore}/{scored.totalMaxMarks}.
                  </p>
                </section>
              )}

              {scored.isGroupScored && (
                <section className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs" aria-label={isChslTier2 ? 'SSC CHSL Tier-II section scores' : 'SSC CGL Tier-II section scores'}>
                  <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{isChslTier2 ? 'SSC CHSL Tier-II — Merit /360 + Computer Qualifying' : 'SSC CGL Tier-II Paper-I — Merit /390 + Computer Qualifying'}</h2>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {scored.scoringGroups.map((grp) => {
                      const pct = mtsQualifyingPct(savedCutoffContext.savedCat);
                      const need = Math.ceil((grp.maxMarks * pct) / 100);
                      const qualified = grp.score >= need;
                      return (
                        <div key={grp.key} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-3.5">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">{grp.label}{grp.merit ? '' : ' — not in merit'}</div>
                          <div className="mt-1 text-2xl font-extrabold tabular-nums text-[#102A43] dark:text-[#F8FAFC]">{grp.score}<span className="text-sm text-[#68707A]">/{grp.maxMarks}</span></div>
                          <div className="mt-1 text-xs text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                            Correct {grp.correct} · Wrong {grp.wrong} · Skipped {grp.unattempted} · Negative deducted {grp.negativeDeducted}
                          </div>
                          <div className={`mt-2 inline-flex px-2.5 py-1 rounded-full text-[11px] font-extrabold ${qualified ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#16A34A]/20 dark:text-[#4ADE80]' : 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#DC2626]/20 dark:text-[#F87171]'}`}>
                            {qualified ? `Qualifying ${pct}% cleared (${savedCutoffContext.savedCat} needs ${need})` : `Below qualifying ${pct}% (${savedCutoffContext.savedCat} needs ${need})`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#5B6570] dark:text-[#94A3B8]">
                    {isChslTier2
                      ? 'Merit is Section-I Maths + Reasoning (180) + Section-II English + General Awareness (180) = 360. Computer Knowledge and the Typing / Skill Test are qualifying only, and every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%). Check cutoffs with the '
                      : 'Merit is Section-I (180) + Section-II (210) = 390. Computer Knowledge (Section-III) and DEST are qualifying only, and every section must be qualified separately (UR 30%, OBC/EWS 25%, others 20%). JSO/AAO combined merit is /590. Check cutoffs with the '}
                    <a href={isChslTier2 ? '/tools/ssc-chsl-answer-key-calculator' : '/tools/ssc-cgl-answer-key-calculator'} className="font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">{isChslTier2 ? 'SSC CHSL Answer Key Checker' : 'SSC CGL Answer Key Checker'}</a>.
                    {' '}Paper total including Computer: {scored.totalScore}/{scored.totalMaxMarks}.
                  </p>
                </section>
              )}

              {/* ROW 2 (OPTION 2 DUAL SPLIT): Category Expected Cutoff | Section Mastery & Toggleable Table */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-6">
                  <ExpectedCutoffCard test={{ ...test, maxMarks: displayMaxMarks }} finalScore={finalScore} />
                </div>

                {/* Section Mastery Bento Card + Option 5 Table Switch */}
                <div className="lg:col-span-6 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8]" />
                        <span>Section Mastery</span>
                      </h2>
                      <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                        {Object.keys(sectionStats).length} Sections · {test.questions.length} Questions
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSectionTable((p) => !p)}
                      className="h-8 px-2.5 rounded-lg bg-[#F5F8FC] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#2A3347] text-[11px] font-bold text-[#102A43] dark:text-[#E2E8F0] flex items-center gap-1 cursor-pointer"
                    >
                      {showSectionTable ? <LayoutGrid className="w-3.5 h-3.5" /> : <Table2 className="w-3.5 h-3.5" />}
                      <span>{showSectionTable ? 'Cards' : 'Table'}</span>
                    </button>
                  </div>

                  {!showSectionTable ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {Object.entries(sectionStats).map(([sec, stats]) => {
                        const secMax = parseFloat((stats.total * posMarks).toFixed(2));
                        const secMarks = Math.max(0, stats.correct * posMarks - stats.wrong * negMarks).toFixed(2);
                        const secAcc = stats.correct + stats.wrong > 0 ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100) : 0;
                        // Bar shows MARKS scored in the section (secMarks/secMax),
                        // not accuracy — a 0.67/10 section must not look half full.
                        const secScorePct = secMax > 0 ? Math.min(100, Math.max(0, (parseFloat(secMarks) / secMax) * 100)) : 0;
                        const spd = sectionSpeedMap.get(sec);
                        const barCls =
                          secScorePct >= 80
                            ? 'bg-[#16A34A]'
                            : secScorePct >= 65
                            ? 'bg-[#1D6FB8]'
                            : secScorePct >= 45
                            ? 'bg-[#D97706]'
                            : 'bg-[#DC2626]';
                        return (
                          <div key={sec} className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span className="font-bold text-[#102A43] dark:text-[#F8FAFC] truncate">{SECTION_SHORT(sec)}</span>
                              <span className="font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums shrink-0">
                                {secMarks}<span className="text-[10px] font-semibold text-[#68707A]">/{secMax}</span>
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#E4E9EF] dark:bg-[#1B2230] overflow-hidden">
                              <div className={`h-full rounded-full ${barCls}`} style={{ width: `${secScorePct > 0 ? Math.max(2, secScorePct) : 0}%` }} />
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                              <span>Accuracy: <strong className="text-[#102A43] dark:text-[#E2E8F0]">{secAcc}%</strong></span>
                              <span>{spd?.avgSec ? `Avg: ${spd.avgSec}s/Q` : `${stats.correct}R / ${stats.wrong}W`}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-w-full">
                      <table className="w-full min-w-[460px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8]">
                            <th className="pb-2 font-bold">Section</th>
                            <th className="pb-2 font-bold text-center text-[#16A34A]">R</th>
                            <th className="pb-2 font-bold text-center text-[#DC2626]">W</th>
                            <th className="pb-2 font-bold text-center">Skip</th>
                            <th className="pb-2 font-bold text-center">Acc</th>
                            <th className="pb-2 font-bold text-right">Marks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                          {Object.entries(sectionStats).map(([sec, stats]) => {
                            const secMarks = Math.max(0, stats.correct * posMarks - stats.wrong * negMarks).toFixed(2);
                            const secAcc = stats.correct + stats.wrong > 0 ? Math.round((stats.correct / (stats.correct + stats.wrong)) * 100) : 0;
                            return (
                              <tr key={sec}>
                                <td className="py-2 font-bold text-[#102A43] dark:text-[#F8FAFC]">{SECTION_SHORT(sec)}</td>
                                <td className="py-2 text-center font-bold text-[#16A34A]">{stats.correct}</td>
                                <td className="py-2 text-center font-bold text-[#DC2626]">{stats.wrong}</td>
                                <td className="py-2 text-center text-[#5B6570] dark:text-[#94A3B8]">{stats.unattempted}</td>
                                <td className="py-2 text-center font-bold tabular-nums">{secAcc}%</td>
                                <td className="py-2 text-right font-extrabold text-[#1D6FB8] dark:text-[#38BDF8] tabular-nums">+{secMarks}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              {/* ROW 3 (OPTION 1 + OPTION 2 + OPTION 4): Confidence ROI | Speed & Trap Radar | Charcoal Recovery Card */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                {/* 1. Speed & Confidence ROI + What-If Simulator */}
                <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between shadow-xs">
                  <div className="space-y-3">
                    <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#EA580C]" />
                      <span>Confidence &amp; What-If ROI</span>
                    </h2>

                    {!advanced.guessAnalysis.hasConfidenceData ? (
                      <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] leading-relaxed p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                        Tip: In your next CBT test, mark <strong className="text-[#16A34A]">Sure</strong> or <strong className="text-[#EA580C]">Guess</strong> below options to unlock exact Blind Guess vs Sure ROI here.
                      </p>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="p-3 rounded-xl bg-[#DCFCE7]/60 dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#16A34A]/40">
                            <div className="text-[10.5px] font-extrabold uppercase text-[#15803D] dark:text-[#4ADE80]">Sure Attempts</div>
                            <div className="text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums mt-0.5">
                              {advanced.guessAnalysis.sure.accuracy ?? '—'}%
                            </div>
                            <div className="text-[10.5px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                              {advanced.guessAnalysis.sure.netMarks >= 0 ? '+' : ''}{advanced.guessAnalysis.sure.netMarks} marks
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-[#FEE2E2]/60 dark:bg-[#241316] border border-[#FCA5A5] dark:border-[#DC2626]/40">
                            <div className="text-[10.5px] font-extrabold uppercase text-[#B91C1C] dark:text-[#F87171]">Guess Attempts</div>
                            <div className="text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums mt-0.5">
                              {advanced.guessAnalysis.guess.accuracy ?? '—'}%
                            </div>
                            <div className="text-[10.5px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                              {advanced.guessAnalysis.guess.netMarks >= 0 ? '+' : ''}{advanced.guessAnalysis.guess.netMarks} marks
                            </div>
                          </div>
                        </div>
                        {advanced.guessAnalysis.advice && (
                          <p className="text-[11.5px] leading-relaxed text-[#1C2733] dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] rounded-xl p-2.5">
                            {advanced.guessAnalysis.advice}
                          </p>
                        )}
                      </>
                    )}

                    {/* Compact What-If Simulator */}
                    {advanced.whatIf.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-[#5B6570] dark:text-[#94A3B8]">
                          What-If Score Simulator
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {advanced.whatIf.slice(0, 3).map((sc) => {
                            const active = selectedScenario === sc.id;
                            return (
                              <button
                                key={sc.id}
                                type="button"
                                onClick={() => setSelectedScenario(active ? null : sc.id)}
                                className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#EA580C] bg-[#FFF3EC] dark:bg-[#EA580C]/15'
                                    : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14]'
                                }`}
                              >
                                <div className="text-[10px] font-bold text-[#5B6570] dark:text-[#94A3B8] line-clamp-1">
                                  {sc.label}
                                </div>
                                <div className="text-xs font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums mt-0.5">
                                  {Math.max(0, sc.score)}
                                  <span className={`ml-1 text-[10px] ${sc.delta > 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                                    {sc.delta > 0 ? '+' : ''}{sc.delta}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                        {selectedScenario && (
                          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
                            {advanced.whatIf.find((s) => s.id === selectedScenario)?.note}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Per-Question Speed & Clickable Trap Chips (Option 2 Signature) */}
                <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#1D6FB8] dark:text-[#38BDF8]" />
                      <span>Question Speed Diagnostics</span>
                    </h2>
                    {speedReport.hasRealTiming && (
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EEF2F6] dark:bg-[#1B2230] text-[#102A43] dark:text-[#CBD5E1] tabular-nums">
                        {formatShortSec(speedReport.totalTrackedSec)}
                      </span>
                    )}
                  </div>

                  {!speedReport.hasRealTiming ? (
                    <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] leading-relaxed p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                      Per-question timing was not recorded for this older saved attempt. Submit a live mock to see Overtime Traps &amp; Superfast Wins chips here.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                          <div className="text-[10px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Avg Right Pace</div>
                          <div className="text-base font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                            {formatShortSec(speedReport.avgCorrectSec)}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B]">
                          <div className="text-[10px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">Wasted Wrong/Skip</div>
                          <div className="text-base font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums">
                            {formatShortSec(speedReport.wastedTimeSec)}
                          </div>
                        </div>
                      </div>

                      {speedReport.buckets.overtimeTraps.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#DC2626] dark:text-[#F87171]">
                            Overtime Traps (Slow Wrong · {speedReport.buckets.overtimeTraps.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.overtimeTraps.slice(0, 6).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#FEE2E2]/80 dark:bg-[#241316] border border-[#FCA5A5] dark:border-[#DC2626]/40 text-[#B91C1C] dark:text-[#F87171] text-[11px] font-bold cursor-pointer hover:opacity-85 tabular-nums"
                              >
                                Q.{item.qNo} ({formatShortSec(item.seconds)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.rushMistakes.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#B45309] dark:text-[#FBBF24]">
                            Rush Silly Mistakes (&le;12s · {speedReport.buckets.rushMistakes.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.rushMistakes.slice(0, 6).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#FEF3C7]/80 dark:bg-[#231912] border border-[#FCD34D] dark:border-[#D97706]/40 text-[#B45309] dark:text-[#FBBF24] text-[11px] font-bold cursor-pointer hover:opacity-85 tabular-nums"
                              >
                                Q.{item.qNo} ({item.seconds}s)
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {speedReport.buckets.superfastRight.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#16A34A] dark:text-[#4ADE80]">
                            Superfast Wins ({speedReport.buckets.superfastRight.length})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {speedReport.buckets.superfastRight.slice(0, 6).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => jumpToQuestionInSolutions(item.id)}
                                className="px-2 py-1 rounded-lg bg-[#DCFCE7]/80 dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#16A34A]/40 text-[#15803D] dark:text-[#4ADE80] text-[11px] font-bold cursor-pointer hover:opacity-85 tabular-nums"
                              >
                                Q.{item.qNo} ({item.seconds}s)
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* 3. Flagship Charcoal #181B22 Weak-Topic Recovery Card (Option 1 + Option 4) */}
                <div className="rp-keep-dark rounded-2xl bg-gradient-to-br from-[#181B22] to-[#252936] border border-[#2A303E] p-5 text-white flex flex-col justify-between gap-4 shadow-sm">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FB923C] text-[10px] font-extrabold uppercase tracking-wider">
                      Score Recovery Plan
                    </span>
                    <h2 className="font-display text-lg font-extrabold text-white leading-snug">
                      {weakInsight.insufficient || weakInsight.weakest.length === 0
                        ? wrongCount > 0
                          ? `Turn ${wrongCount} Mistakes into Sure Marks`
                          : 'Strong Accuracy — Ready for Next CBT!'
                        : `Boost ${weakInsight.weakest[0].chapter} (${weakInsight.weakest[0].accuracy}%)`}
                    </h2>

                    {!weakInsight.insufficient && weakInsight.weakest.length > 0 ? (
                      <div className="space-y-1.5 pt-1">
                        {weakInsight.weakest.slice(0, 2).map((w) => (
                          <div key={`${w.subject}::${w.chapter}`} className="flex items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                            <span className="font-semibold text-white/95 truncate">{w.chapter}</span>
                            <span className="text-[#FB923C] font-bold shrink-0 tabular-nums">{w.accuracy}%</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#CBD5E1] leading-relaxed">
                        {wrongCount > 0
                          ? `Review your ${wrongCount} incorrect answers first to recover +${negativeDeducted} negative marks right away.`
                          : 'Zero negative marks lost in this test. Attempt the next full shift mock to test speed.'}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    {wrongCount > 0 && onOpenMistakes ? (
                      <button
                        type="button"
                        onClick={onOpenMistakes}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Start Mistake Re-Test ({wrongCount})</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSolutionFilter('all');
                          setSelectedSection('All');
                          setReviewIndex(0);
                          setActiveTab('solutions');
                        }}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Open Detailed Solutions ({test.questions.length})</span>
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {!weakInsight.insufficient && weakInsight.weakest[0]?.pyqLink ? (
                        <a
                          href={weakInsight.weakest[0].pyqLink.href}
                          className="min-h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1 text-center"
                        >
                          <Target className="w-3 h-3 shrink-0 text-[#38BDF8]" />
                          <span className="truncate">Practice PYQs</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab('solutions')}
                          className="min-h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>Solutions</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => (onNextMock ? onNextMock() : onClose())}
                        className="min-h-[38px] px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>Next Mock</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Why Marks Were Lost (when recorded data highlights causes) */}
              {advanced.errorReasons.length > 0 && (
                <section className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                  <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                    Why Marks Were Lost
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {advanced.errorReasons.map((cat) => (
                      <div key={cat.id} className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold text-[#102A43] dark:text-[#F8FAFC]">{cat.label}</span>
                          <span className="font-bold text-[#DC2626] dark:text-[#F87171] tabular-nums">
                            {cat.count} Qs · {cat.marksAtStake} marks
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">{cat.description}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.items.slice(0, 8).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => jumpToQuestionInSolutions(item.id)}
                              className="px-2 py-1 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C] cursor-pointer tabular-nums"
                            >
                              Q.{item.qNo}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Share, Telegram, AI Recovery Coach & Guest Auth Capture */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      Challenge Friends (1v1 CBT)
                    </h2>
                    <span className="text-xs font-bold text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                      {finalScore}/{displayMaxMarks} · {accuracy}%
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={challengerName}
                      onChange={(e) => setChallengerName(e.target.value.slice(0, 40))}
                      maxLength={40}
                      aria-label="Your name on the challenge"
                      placeholder="Your name on challenge link"
                      className="flex-1 min-h-[40px] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] px-3 text-xs font-semibold text-[#102A43] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]"
                    />
                    <button
                      type="button"
                      onClick={handleCopyChallenge}
                      className="min-h-[40px] px-4 rounded-xl bg-[#181B22] dark:bg-[#242936] hover:bg-[#252936] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Copy Link
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsShareCardOpen(true)}
                      className="min-h-[40px] px-3 rounded-xl bg-[#FFF3EC] dark:bg-[#1B2230] border border-[#F3C9A8] dark:border-[#EA580C]/40 text-[#C24E0A] dark:text-[#FB923C] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Score Card
                    </button>
                    <button
                      type="button"
                      onClick={handleShareChallenge}
                      className="min-h-[40px] px-3 rounded-xl bg-[#DCFCE7] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#16A34A]/40 text-[#15803D] dark:text-[#4ADE80] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Swords className="w-3.5 h-3.5" /> WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleShareTelegram}
                      className="col-span-2 sm:col-span-1 min-h-[40px] px-3 rounded-xl bg-[#EAF2F8] dark:bg-[#1B2230] border border-[#C9DCEC] dark:border-[#38BDF8]/30 text-[#1D6FB8] dark:text-[#38BDF8] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Telegram
                    </button>
                  </div>
                  {copyFeedback && (
                    <p className="text-xs font-semibold text-[#16A34A]" role="status">
                      {copyFeedback}
                    </p>
                  )}
                  <TelegramCta
                    placement="test-result"
                    className="mt-1"
                    title="Keep the practice going on Telegram"
                    subtitle={`Join ${MONETIZATION_CONFIG.community.telegramChannelName} free for daily quizzes & updates.`}
                  />
                  <a
                    href="/daily-quiz"
                    className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-2.5 text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#EA580C]/60 transition-colors"
                  >
                    Play Today's Daily Quiz — 10 questions, free
                  </a>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <AiInlineActionCard
                    title="AI Weakness Coach & 7-Day Recovery Plan"
                    subtitle="Personalised study plan from your score, speed timing & errors"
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
                </div>
              </section>

              {/* Pass Pro & Result AdSlot */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wide text-[#5B6B7C] dark:text-[#94A3B8]">
                  <span>Your Pass</span>
                  <PassTypeBadge profile={hasPassPro ? profile : { pass_type: 'free' }} />
                  <ContributorRoleBadge role={contributorPanel?.role} badge={contributorPanel?.badge} short />
                </div>
                <PassProBanner
                  variant={resultDark ? 'dark' : 'light'}
                  onOpenPassPro={onOpenPassPro}
                  hide={hideAds}
                  profile={profile}
                />
                <AdBanner slot="result" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />
              </div>
              <ResultFeedbackCard user={user} testTitle={test.title || ''} />
            </>
          )}

          {/* =========================================================== */}
          {/* TAB 2: LIVE SHIFT LEADERBOARD */}
          {/* =========================================================== */}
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

          {/* =========================================================== */}
          {/* TAB 3: DETAILED SOLUTIONS STUDIO (Option 3 + Single Lang + Mobile Slider) */}
          {/* =========================================================== */}
          {activeTab === 'solutions' && (
            <div className="space-y-4">
              {/* Top Solutions Controls Strip */}
              <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="text-xs font-bold text-[#5B6570] dark:text-[#94A3B8] mr-1 flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Filter:</span>
                  </span>
                  {[
                    { key: 'all', label: `All (${test.questions.length})` },
                    { key: 'correct', label: `Correct (${correctCount})` },
                    { key: 'incorrect', label: `Wrong (${wrongCount})` },
                    { key: 'unattempted', label: `Skipped (${unattemptedCount})` },
                    ...(markedReviewCount > 0 ? [{ key: 'marked', label: `Marked (${markedReviewCount})` }] : []),
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => {
                        setSolutionFilter(f.key);
                        setReviewIndex(0);
                      }}
                      className={`min-h-[34px] px-3 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        solutionFilter === f.key
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-[#F5F8FC] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#CBD5E1] hover:border-[#EA580C]/60'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}

                  {availableSections.length > 2 && (
                    <select
                      aria-label="Filter solutions by section"
                      value={selectedSection}
                      onChange={(e) => {
                        setSelectedSection(e.target.value);
                        setReviewIndex(0);
                      }}
                      className="h-[34px] px-3 rounded-full bg-[#F5F8FC] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] outline-none cursor-pointer"
                    >
                      {availableSections.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec === 'All' ? 'All Sections' : SECTION_SHORT(sec)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Right: Strict Single-Language Toggle + Mobile Palette Switch */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setReviewLang(reviewLang === 'hi' ? 'en' : 'hi')}
                    aria-label="Toggle single-language view"
                    className="h-9 px-3 rounded-full bg-[#181B22] dark:bg-[#1B2230] border border-[#2A303E] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    title="Switch Question & Solution Language"
                  >
                    <span className={reviewLang === 'en' ? 'text-[#FB923C] font-bold underline underline-offset-2' : 'text-[#94A3B8]'}>E</span>
                    <span className="text-[#475569]">|</span>
                    <span className={reviewLang === 'hi' ? 'text-[#FB923C] font-bold underline underline-offset-2' : 'text-[#94A3B8]'}>अ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsSolutionPaletteOpen((p) => !p)}
                    className="lg:hidden h-9 px-3 rounded-full bg-[#F5F8FC] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Menu className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      {filteredQuestions.length ? `${safeReviewIdx + 1}/${filteredQuestions.length}` : '0'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Split Solutions Studio Workspace */}
              <div className="flex items-start gap-4 relative">
                {/* LEFT: Active Solution Inspector Card */}
                <div className="flex-1 min-w-0 pr-5 lg:pr-0">
                  {!activeReviewQ ? (
                    <div className="p-8 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-center space-y-2">
                      <p className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">
                        No questions match this filter combination.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSolutionFilter('all');
                          setSelectedSection('All');
                          setReviewIndex(0);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-bold cursor-pointer"
                      >
                        Reset Solution Filter
                      </button>
                    </div>
                  ) : (() => {
                    const userAns = answers[activeReviewQ.id];
                    const isCorrect = userAns !== undefined && userAns === activeReviewQ.correctIndex;
                    const isAttempted = userAns !== undefined;
                    const isBookmarked = Boolean(bookmarkMap[`${test.id}::${activeReviewQ.id}`]);
                    const tUid =
                      activeReviewQ._telemetryUid ||
                      activeReviewQ._uid ||
                      `${test.id}_${activeReviewQ.originalId || activeReviewQ.id}`;
                    const cStat = crowdMap[tUid];

                    return (
                      <div className="p-4 sm:p-6 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl shadow-xs space-y-5">
                        {/* Question Meta Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-[#181B22] dark:bg-[#1B2230] text-white font-bold text-xs tabular-nums">
                              Question {activeReviewQ.shiftQuestionNo || activeReviewQ.id}
                            </span>
                            <span className="px-2.5 py-1 rounded-full bg-[#EEF2F6] dark:bg-[#1B2230] text-[#102A43] dark:text-[#CBD5E1] text-xs font-semibold">
                              {SECTION_SHORT(activeReviewQ.section)}
                            </span>
                            {activeReviewQ.topic && (
                              <span className="text-xs text-[#5B6570] dark:text-[#94A3B8] hidden sm:inline">
                                • {activeReviewQ.topic}
                              </span>
                            )}
                            {cStat?.badgeText && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] dark:bg-[#241316] border border-[#FCA5A5] dark:border-[#DC2626]/40 text-[#B91C1C] dark:text-[#F87171] text-[10px] font-bold">
                                {cStat.badgeText}
                              </span>
                            )}
                            {speedReport.hasRealTiming && (() => {
                              const qSpeed = classifyQuestionSpeed(
                                activeReviewQ,
                                questionTimes?.[activeReviewQ.id] || 0,
                                userAns
                              );
                              const toneCls =
                                qSpeed.tone === 'emerald'
                                  ? 'bg-[#DCFCE7] dark:bg-[#0F2419] text-[#15803D] dark:text-[#4ADE80] border-[#86EFAC] dark:border-[#16A34A]/40'
                                  : qSpeed.tone === 'rose'
                                  ? 'bg-[#FEE2E2] dark:bg-[#241316] text-[#B91C1C] dark:text-[#F87171] border-[#FCA5A5] dark:border-[#DC2626]/40'
                                  : 'bg-[#FEF3C7] dark:bg-[#231912] text-[#B45309] dark:text-[#FBBF24] border-[#FCD34D] dark:border-[#D97706]/40';
                              return (
                                <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold flex items-center gap-1 tabular-nums ${toneCls}`}>
                                  <Clock className="w-3 h-3" />
                                  <span>
                                    {formatShortSec(qSpeed.seconds)} / {formatShortSec(qSpeed.idealSeconds)} · {qSpeed.label}
                                  </span>
                                </span>
                              );
                            })()}
                          </div>

                          {/* Status Pill + Bookmark + Report */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {activeReviewQ._replacement && (
                              <span className="px-2.5 py-1 rounded-full bg-[#FFF3EC] dark:bg-[#1B2230] border border-[#F5C6A8] dark:border-[#EA580C]/40 text-[#B34700] dark:text-[#FB923C] text-[11px] font-bold">
                                Practice Replacement
                              </span>
                            )}
                            {isCorrect ? (
                              <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#16A34A]/40 text-[#15803D] dark:text-[#4ADE80] text-xs font-bold flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Correct (+{posMarks})
                              </span>
                            ) : isAttempted ? (
                              <span className="px-2.5 py-1 rounded-full bg-[#FEE2E2] dark:bg-[#241316] border border-[#FCA5A5] dark:border-[#DC2626]/40 text-[#B91C1C] dark:text-[#F87171] text-xs font-bold flex items-center gap-1">
                                <X className="w-3.5 h-3.5" /> Wrong (-{negMarks})
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-[#EEF2F6] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] text-xs font-semibold">
                                Skipped (0.0)
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => handleToggleSolutionBookmark(activeReviewQ)}
                              aria-label="Bookmark this question"
                              aria-pressed={isBookmarked}
                              className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                                isBookmarked
                                  ? 'bg-[#FFF3EC] dark:bg-[#EA580C]/20 border-[#EA580C] text-[#EA580C]'
                                  : 'bg-[#F5F8FC] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#EA580C]'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                            </button>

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
                                      ? activeReviewQ.question?.[reviewQLang] ||
                                        activeReviewQ.question?.en ||
                                        activeReviewQ.question?.hi ||
                                        ''
                                      : String(activeReviewQ.question || ''),
                                })
                              }
                              aria-label="Report question issue"
                              className="w-8 h-8 rounded-full bg-[#F5F8FC] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#94A3B8] hover:text-[#EA580C] flex items-center justify-center cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* STRICT SINGLE-LANGUAGE QUESTION STATEMENT */}
                        <div>
                          <QuestionContentRenderer
                            text={activeReviewQ.question[reviewQLang] || activeReviewQ.question['en'] || activeReviewQ.question['hi']}
                            image={getQuestionImage(activeReviewQ, reviewQLang)}
                            imageCaption={activeReviewQ._replacement ? 'Practice question figure — tap to zoom' : undefined}
                            className="text-[15px] sm:text-base text-[#102A43] dark:text-[#F8FAFC] font-medium leading-relaxed"
                          />
                        </div>

                        {/* STRICT SINGLE-LANGUAGE OPTION DIFF CARDS */}
                        <div className="space-y-2.5">
                          {getOptionsList(activeReviewQ, reviewQLang).map((optText, optIdx) => {
                            const isOfficialCorrect = optIdx === activeReviewQ.correctIndex;
                            const isUserSelected = userAns === optIdx;
                            const letter = String.fromCharCode(65 + optIdx);

                            let containerClass =
                              'p-3.5 sm:p-4 rounded-xl border-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm ';
                            if (isOfficialCorrect) {
                              containerClass +=
                                'bg-[#DCFCE7]/65 dark:bg-[#0F2419] border-[#16A34A] text-[#102A43] dark:text-[#F8FAFC]';
                            } else if (isUserSelected) {
                              containerClass +=
                                'bg-[#FEE2E2]/65 dark:bg-[#241316] border-[#DC2626] text-[#102A43] dark:text-[#F8FAFC]';
                            } else {
                              containerClass +=
                                'bg-white dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-[#CBD5E1]';
                            }

                            return (
                              <div key={optIdx} className={containerClass}>
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                      isOfficialCorrect
                                        ? 'bg-[#16A34A] text-white'
                                        : isUserSelected
                                        ? 'bg-[#DC2626] text-white'
                                        : 'bg-[#EEF2F6] dark:bg-[#1B2230] text-[#5B6570] dark:text-[#94A3B8]'
                                    }`}
                                  >
                                    {letter}
                                  </span>
                                  <span className="min-w-0 flex-1 break-words">
                                    <OptionContentRenderer value={optText} />
                                  </span>
                                </div>

                                <div className="shrink-0 ml-auto flex flex-wrap items-center gap-1.5 text-[11px]">
                                  {isOfficialCorrect && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-white font-bold flex items-center gap-1">
                                      <Check className="w-3 h-3" />
                                      <span>Correct Answer</span>
                                    </span>
                                  )}
                                  {isUserSelected && !isOfficialCorrect && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#DC2626] text-white font-bold">
                                      Your Choice
                                    </span>
                                  )}
                                  {isUserSelected && isOfficialCorrect && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-[#16A34A]/25 text-[#15803D] dark:text-[#4ADE80] font-bold">
                                      Your Choice
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* STRUCTURED SOLUTION + AI SAARTHII TUTOR */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-[#1D6FB8] dark:text-[#38BDF8] font-bold text-sm">
                              <Zap className="w-4 h-4" />
                              <span>{activeReviewQ.solution ? 'Structured Solution & Doubt Help' : 'Answer Verification & Doubt Help'}</span>
                            </div>
                            <a
                              href={MONETIZATION_CONFIG.community.telegramGroupUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF2F8] dark:bg-[#1B2230] border border-[#C9DCEC] dark:border-[#38BDF8]/30 text-[#1D6FB8] dark:text-[#38BDF8] text-[11px] font-bold"
                            >
                              <Send className="w-3 h-3" /> Discuss Doubt
                            </a>
                          </div>

                          {activeReviewQ.solution && (
                            <MultiMethodSolutionBox solution={activeReviewQ.solution} lang={reviewQLang} />
                          )}

                          <AiTrickTutorBox
                            question={
                              typeof activeReviewQ.question === 'object'
                                ? activeReviewQ.question?.[reviewQLang] ||
                                  activeReviewQ.question?.en ||
                                  activeReviewQ.question?.hi ||
                                  ''
                                : String(activeReviewQ.question || '')
                            }
                            options={getOptionsList(activeReviewQ, reviewQLang)}
                            correctOption={getOptionsList(activeReviewQ, reviewQLang)[activeReviewQ.correctIndex] || ''}
                            userWrongOption={
                              userAns !== undefined && userAns !== activeReviewQ.correctIndex
                                ? getOptionsList(activeReviewQ, reviewQLang)[userAns] || ''
                                : ''
                            }
                            questionImage={getQuestionImage(activeReviewQ, reviewQLang)}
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
                            questionId={
                              activeReviewQ._telemetryUid ||
                              `${test.id}_${activeReviewQ.originalId || activeReviewQ.id}`
                            }
                            subject={activeReviewQ.subject || activeReviewQ.section || 'General Science'}
                            topic={activeReviewQ.topic || activeReviewQ.section || test.title}
                            targetExam={normalizeExamKey(profile?.target_exam || test.exam || 'all')}
                            lang={reviewLang}
                            fallbackHint={
                              typeof activeReviewQ.solution === 'object'
                                ? activeReviewQ.solution?.trick?.[reviewLang] ||
                                  activeReviewQ.solution?.[reviewLang] ||
                                  activeReviewQ.solution?.en ||
                                  ''
                                : String(activeReviewQ.solution || '')
                            }
                            user={user}
                            hasPassPro={Boolean(hasPassPro || profile?.is_pass_pro)}
                            onOpenAuth={onOpenAuth}
                            onOpenPassPro={onOpenPassPro}
                          />
                        </div>

                        {/* Prev / Next Navigation Footer */}
                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setReviewIndex(Math.max(0, safeReviewIdx - 1))}
                            disabled={safeReviewIdx === 0}
                            className="min-h-[44px] px-4 rounded-xl bg-[#F5F8FC] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#2A3347] disabled:opacity-40 text-xs sm:text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Prev Question</span>
                          </button>

                          <span className="text-xs font-bold text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                            {safeReviewIdx + 1} of {filteredQuestions.length}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setReviewIndex(Math.min(filteredQuestions.length - 1, safeReviewIdx + 1))
                            }
                            disabled={safeReviewIdx >= filteredQuestions.length - 1}
                            className="min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-40 text-xs sm:text-[13px] font-bold text-white flex items-center gap-1 cursor-pointer"
                          >
                            <span>Next Question</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* MOBILE RIGHT-EDGE SLIDER PULL TAB (when palette closed on < 1024px) */}
                {!isSolutionPaletteOpen && (
                  <button
                    type="button"
                    onClick={() => setIsSolutionPaletteOpen(true)}
                    aria-label="Slide open solution palette"
                    className="lg:hidden fixed right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center justify-center gap-1.5 w-11 sm:w-12 min-h-[128px] py-3.5 px-1.5 rounded-l-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white rp-keep-white border-2 border-r-0 border-[#EA580C]/85 hover:border-[#EA580C] shadow-[-6px_6px_22px_rgba(15,23,42,0.38)] cursor-pointer transition-all"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#FB923C] shrink-0" />
                    <span className="text-[10px] font-black tracking-[0.15em] uppercase [writing-mode:vertical-rl] rotate-180 text-slate-200 rp-keep-white leading-none">
                      FILTER
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#EA580C] text-white rp-keep-white text-[11px] font-black tabular-nums leading-none">
                      {filteredQuestions.length ? `${safeReviewIdx + 1}/${filteredQuestions.length}` : '0'}
                    </span>
                  </button>
                )}

                {/* RIGHT STICKY (DESKTOP) / SLIDE-OVER (MOBILE) QUESTION FILTER PALETTE */}
                <aside
                  className={`
                    fixed lg:sticky top-0 right-0 bottom-0 lg:top-4 z-40 lg:z-10
                    w-[min(20rem,82vw)] lg:w-76 shrink-0
                    bg-white dark:bg-[#141822] border-l lg:border border-[#DFE3E8] dark:border-[#252B3B] lg:rounded-2xl
                    p-4 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pb-4
                    flex flex-col justify-between
                    transition-transform duration-300 ease-in-out shadow-[-8px_0_30px_rgba(11,14,20,0.28)] lg:shadow-xs
                    ${isSolutionPaletteOpen ? 'translate-x-0' : 'translate-x-full lg:hidden'}
                  `}
                >
                  {isSolutionPaletteOpen && (
                    <button
                      type="button"
                      onClick={() => setIsSolutionPaletteOpen(false)}
                      aria-label="Collapse solution palette slider"
                      className="lg:hidden absolute -left-11 top-1/2 -translate-y-1/2 w-11 h-24 rounded-l-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white rp-keep-white border-2 border-r-0 border-[#EA580C]/85 hover:border-[#EA580C] shadow-[-6px_6px_20px_rgba(15,23,42,0.32)] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all"
                    >
                      <ChevronRight className="w-5 h-5 text-[#FB923C] shrink-0" />
                      <span className="text-[10px] font-black tracking-[0.15em] uppercase [writing-mode:vertical-rl] rotate-180 text-slate-200 rp-keep-white leading-none">
                        HIDE
                      </span>
                    </button>
                  )}

                  <div className="lg:hidden flex justify-between items-center pb-2.5 mb-2.5 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                    <span className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Solutions Filter</span>
                    <button
                      type="button"
                      onClick={() => setIsSolutionPaletteOpen(false)}
                      aria-label="Close solutions palette"
                      className="w-9 h-9 rounded-full bg-[#F5F8FC] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {renderSolutionPalette()}
                </aside>

                {isSolutionPaletteOpen && (
                  <div
                    onClick={() => setIsSolutionPaletteOpen(false)}
                    className="fixed inset-0 bg-[#0B0E14]/65 backdrop-blur-[2px] z-30 lg:hidden"
                  />
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Shareable Score Card Modal */}
      {isShareCardOpen && (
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
            badge: savedCutoffContext.cutoffBadge,
            shortText: savedCutoffContext.cutoffShort,
            status: savedCutoffContext.evalRes.status,
          }}
          user={user}
          profile={profile}
          studyStreak={studyStreak}
          onClose={() => setIsShareCardOpen(false)}
        />
      )}

      {isCertModalOpen && resolvedWinnerTier && (
        <WinnerCertificateModal
          studentName={
            certEligibility?.student_name ||
            profile?.full_name ||
            user?.user_metadata?.full_name ||
            user?.email?.split('@')[0] ||
            'Railway Aspirant'
          }
          eventTitle={test.title}
          targetExam={certEligibility?.target_exam || test.exam || 'Railway CBT'}
          rrbZone={certEligibility?.rrb_zone || profile?.rrb_zone || ''}
          rank={certEligibility?.rank || liveRank || 1}
          totalParticipants={certEligibility?.total_participants || totalParticipants || 1}
          scoreDisplay={`${finalScore}/${displayMaxMarks}`}
          accuracy={accuracy}
          percentile={certEligibility?.percentile || displayPercentile}
          certCode={certEligibility?.cert_code || ''}
          tierKey={resolvedWinnerTier.key}
          onClose={() => setIsCertModalOpen(false)}
        />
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
