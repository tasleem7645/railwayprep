import React, { useEffect, useState } from 'react';
import {
  Flame,
  Bookmark,
  Star,
  CheckCircle2,
  Play,
  ArrowRight,
  Target,
  Zap,
} from 'lucide-react';
import { summarizeMistakeSrs } from '../utils/mistakeSpacedRepetition';
import { loadPyqProgress } from '../utils/pyqProgress';
import { STUDY_SYNC_EVENT } from '../utils/studySyncEvents';
import { RAILWAY_EXAM_GOALS } from '../config/monetizationConfig';
import { aggregateMistakeWeakTopics } from '../utils/weakTopicInsight';
import LeaderboardCard from './LeaderboardCard';

function readLocalRetentionSnapshot() {
  try {
    const rawMistakes = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
    const srs = summarizeMistakeSrs(rawMistakes);
    const pyqProg = loadPyqProgress();
    const bookmarksCount = Object.keys(pyqProg?.bookmarks || {}).length;
    const pyqSolvedCount = Object.keys(pyqProg?.attempts || {}).length;
    return {
      dueMistakes: srs.dueCount,
      totalMistakes: srs.total,
      bookmarksCount,
      pyqSolvedCount,
      weakTopics: aggregateMistakeWeakTopics(rawMistakes, 2),
    };
  } catch {
    return { dueMistakes: 0, totalMistakes: 0, bookmarksCount: 0, pyqSolvedCount: 0, weakTopics: [] };
  }
}

export default function StudentRetentionHub({
  selectedGoal,
  onSelectGoal,
  studyStreak,
  attemptSummaries = {},
  railwayTests = [],
  onOpenDailyQuiz,
  onOpenMistakes,
  onOpenPyqBank,
  onOpenTestCatalog,
  onViewAttemptResult,
}) {
  const [snapshot, setSnapshot] = useState(() => readLocalRetentionSnapshot());

  useEffect(() => {
    const refresh = () => setSnapshot(readLocalRetentionSnapshot());
    refresh();
    window.addEventListener(STUDY_SYNC_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(STUDY_SYNC_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [studyStreak, attemptSummaries]);

  const attemptsList = Object.values(attemptSummaries || {}).filter(Boolean);
  const latestAttempt = attemptsList.sort((a, b) => (b.attemptedAt || 0) - (a.attemptedAt || 0))[0] || null;
  const latestTestObj = latestAttempt ? railwayTests.find((t) => t.id === latestAttempt.testId) : null;

  const activeStreak = Number(studyStreak?.activeStreak || 0);
  const practicedToday = Boolean(studyStreak?.practicedToday);
  const streakBonusActive = Boolean(studyStreak?.streakBonusActive);
  const cycleDay = activeStreak > 0 && activeStreak % 7 === 0 && practicedToday ? 7 : activeStreak % 7;
  const hasAnyProgress =
    activeStreak > 0 ||
    attemptsList.length > 0 ||
    snapshot.totalMistakes > 0 ||
    snapshot.bookmarksCount > 0 ||
    snapshot.pyqSolvedCount > 0;

  return (
    <section
      aria-label="Personal Daily Study Tracker"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4"
    >
      <div className="rounded-lg bg-white dark:bg-[#141822] border shadow-[0_1px_2px_rgba(16,42,67,0.06)] border-[#DFE3E8] dark:border-[#252B3B] p-3.5 sm:p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Personalized Status & Inline Exam Goal Personalizer */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 min-w-0 max-w-full">
            <button
              type="button"
              onClick={onOpenDailyQuiz}
              className={`inline-flex items-center gap-1.5 min-h-[40px] max-w-full px-3 py-1.5 rounded-md border text-xs font-bold cursor-pointer touch-manipulation ${
                practicedToday
                  ? 'bg-[#F2F4F7] border-[#DFE3E8] text-[#1E7A46]'
                  : 'bg-[#FFF3EC] border-[#DFE3E8] text-[#102A43]'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${activeStreak > 0 ? 'fill-[#C24E0A] text-[#B34A08]' : ''}`} />
              <span>
                {practicedToday
                  ? `आज का लक्ष्य सक्रिय (${activeStreak}d Streak)`
                  : activeStreak > 0
                  ? `${activeStreak}d Streak बचाएँ — 1 Quiz हल करें`
                  : 'Daily Study Target शुरू करें'}
              </span>
            </button>

            <span
              className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-md border text-[11px] font-bold tabular-nums ${
                streakBonusActive
                  ? 'bg-[#FFF3E8] border-[#F0C9A8] text-[#B34A08]'
                  : 'bg-[#F5F8FC] border-[#DFE3E8] text-[#3D4A57]'
              }`}
              title="Complete 7 consecutive study days to unlock 48 Hours Free Pass Pro automatically"
            >
              <span>{streakBonusActive ? '⚡ 48h Free Pro Active' : `${cycleDay}/7d → Free Pro`}</span>
            </span>

            {onSelectGoal ? (
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155] text-[11px] font-semibold text-[#3D4A57] dark:text-[#CBD5E1] transition-colors cursor-pointer">
                <Target className="w-3.5 h-3.5 text-[#1D6FB8] shrink-0" />
                <select
                  aria-label="Select Target Railway Exam"
                  value={selectedGoal}
                  onChange={(e) => onSelectGoal(e.target.value)}
                  className="bg-transparent text-[#1C2733] font-semibold focus:outline-none cursor-pointer min-w-0 max-w-[150px] min-[430px]:max-w-[200px] sm:max-w-xs truncate"
                >
                  {RAILWAY_EXAM_GOALS.map((g) => (
                    <option key={g} value={g} className="bg-white dark:bg-[#141822] text-[#1C2733] dark:text-[#F8FAFC]">
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-semibold text-[#3D4A57] dark:text-[#CBD5E1]">
                <Target className="w-3.5 h-3.5 text-[#1D6FB8]" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{selectedGoal}</span>
              </span>
            )}
          </div>

          {/* Right: Smart Retention Quick Jumps */}
          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {!practicedToday && (
              <button
                type="button"
                onClick={onOpenDailyQuiz}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer touch-manipulation"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>2-Min Daily Quiz</span>
              </button>
            )}

            {snapshot.dueMistakes > 0 ? (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#F2F4F7] hover:bg-[#F2F4F7] border border-[#DFE3E8] text-[#B42318] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{snapshot.dueMistakes} गलतियाँ Revision बाकी</span>
              </button>
            ) : snapshot.totalMistakes > 0 ? (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#1C2733] dark:text-[#F8FAFC] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46]" />
                <span>Mistake Notebook ({snapshot.totalMistakes})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Incorrect questions are saved here automatically for later revision"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span className="text-left break-words">गलती डायरी (0) — गलत सवाल यहाँ जमा होंगे</span>
              </button>
            )}

            {(snapshot.weakTopics || []).map((w) => (
              <a
                key={`${w.subject}::${w.chapter}`}
                href={w.pyqLink.href}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] font-semibold text-xs flex items-center gap-1.5 transition-colors max-w-full sm:max-w-[260px]"
                title={`${w.wrong} incorrect questions from this chapter are in your mistake diary — practise its PYQs`}
              >
                <Target className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">कमज़ोर: {w.chapter} ({w.wrong})</span>
              </a>
            ))}

            {snapshot.bookmarksCount > 0 && (
              <button
                type="button"
                onClick={onOpenPyqBank}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#F2F4F7] hover:bg-[#F2F4F7] border border-[#DFE3E8] text-[#1D6FB8] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-[#1D6FB8] text-[#1D6FB8]" />
                <span>{snapshot.bookmarksCount} Starred PYQs</span>
              </button>
            )}

            {latestTestObj && latestAttempt && onViewAttemptResult && (
              <button
                type="button"
                onClick={() => onViewAttemptResult(latestTestObj)}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#F2F4F7] hover:bg-[#F2F4F7] border border-[#DFE3E8] text-[#1D6FB8] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors max-w-full sm:max-w-[230px] tabular-nums"
              >
                <Play className="w-3 h-3 shrink-0" />
                <span className="truncate">Last Score: {latestAttempt.score}/{latestAttempt.totalMarks}</span>
              </button>
            )}

            {!hasAnyProgress && (
              <button
                type="button"
                onClick={onOpenTestCatalog}
                className="min-h-[40px] max-w-full px-3 py-1.5 rounded-md bg-[#F2F4F7] hover:bg-[#E8ECF0] border border-[#DFE3E8] text-[#1D6FB8] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Step 1: Try Free Shift-1 CBT</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
      <LeaderboardCard limit={10} />
    </section>
  );
}
