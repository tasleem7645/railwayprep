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

const GOAL_OPTIONS = [
  'RRB ALP (Loco Pilot 2025–26)',
  'RRB NTPC Graduate & UG (CEN 06/2024)',
  'RRB Technician Grade III (CEN 02/2024)',
  'RRB Group D (Level-1)',
  'RRB JE & DMS (CEN 04/2026)',
  'RPF SI & Constable',
];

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
    };
  } catch {
    return { dueMistakes: 0, totalMistakes: 0, bookmarksCount: 0, pyqSolvedCount: 0 };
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
  const hasAnyProgress =
    activeStreak > 0 ||
    attemptsList.length > 0 ||
    snapshot.totalMistakes > 0 ||
    snapshot.bookmarksCount > 0 ||
    snapshot.pyqSolvedCount > 0;

  return (
    <section
      aria-label="Personal Daily Study Tracker"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5"
    >
      <div className="rounded-2xl bg-slate-900/75 border border-slate-800/90 p-3.5 sm:p-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Personalized Status & Inline Exam Goal Personalizer */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                practicedToday
                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                  : 'bg-amber-500/12 border-amber-500/35 text-amber-300'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${activeStreak > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>
                {practicedToday
                  ? `आज का लक्ष्य सक्रिय (${activeStreak}d Streak)`
                  : activeStreak > 0
                  ? `${activeStreak}d Streak बचाएँ — 1 Quiz हल करें`
                  : 'Daily Study Target शुरू करें'}
              </span>
            </span>

            {onSelectGoal ? (
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-teal-500/40 text-[11px] font-semibold text-slate-300 transition-colors cursor-pointer">
                <Target className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <select
                  aria-label="Select Target Railway Exam"
                  value={selectedGoal}
                  onChange={(e) => onSelectGoal(e.target.value)}
                  className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer max-w-[180px] sm:max-w-xs truncate"
                >
                  {GOAL_OPTIONS.map((g) => (
                    <option key={g} value={g} className="bg-slate-900 text-white">
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] font-semibold text-slate-300">
                <Target className="w-3.5 h-3.5 text-teal-400" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{selectedGoal}</span>
              </span>
            )}
          </div>

          {/* Right: Smart Retention Quick Jumps */}
          <div className="flex flex-wrap items-center gap-2">
            {!practicedToday && (
              <button
                type="button"
                onClick={onOpenDailyQuiz}
                className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <Zap className="w-3.5 h-3.5 fill-slate-950" />
                <span>2-Min Daily Quiz</span>
              </button>
            )}

            {snapshot.dueMistakes > 0 ? (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="px-3 py-1.5 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/35 text-rose-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{snapshot.dueMistakes} गलतियाँ Revision बाकी</span>
              </button>
            ) : snapshot.totalMistakes > 0 ? (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mistake Notebook ({snapshot.totalMistakes})</span>
              </button>
            ) : null}

            {snapshot.bookmarksCount > 0 && (
              <button
                type="button"
                onClick={onOpenPyqBank}
                className="px-3 py-1.5 rounded-xl bg-sky-500/12 hover:bg-sky-500/20 border border-sky-500/35 text-sky-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-sky-400 text-sky-400" />
                <span>{snapshot.bookmarksCount} Starred PYQs</span>
              </button>
            )}

            {latestTestObj && latestAttempt && onViewAttemptResult && (
              <button
                type="button"
                onClick={() => onViewAttemptResult(latestTestObj)}
                className="px-3 py-1.5 rounded-xl bg-teal-500/12 hover:bg-teal-500/20 border border-teal-500/35 text-teal-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors max-w-[230px] tabular-nums"
              >
                <Play className="w-3 h-3 shrink-0" />
                <span className="truncate">Last Score: {latestAttempt.score}/{latestAttempt.totalMarks}</span>
              </button>
            )}

            {!hasAnyProgress && (
              <button
                type="button"
                onClick={onOpenTestCatalog}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-teal-500/35 text-teal-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Step 1: Try Free Shift-1 CBT</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
