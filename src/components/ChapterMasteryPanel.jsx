import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, Lock, Play, RotateCcw, Target } from 'lucide-react';
import TestCard from './TestCard';
import ProgressBar from './ProgressBar';
import {
  buildContinuePracticeTest,
  computeChapterStats,
  getChapterState,
  loadChapterMastery,
} from '../utils/chapterMastery';
import { STUDY_SYNC_EVENT } from '../utils/studySyncEvents';

/**
 * Chapter Mastery for RRB Group D 2024 (34 chapters, 218 fixed 50-Q Part
 * Tests + Continue Practice 25-Q smart sets). Chapter tiles show honest
 * attempted / accuracy / mastery (mastery = correct / chapter total);
 * opening a chapter shows Continue Practice first, then its Part Tests
 * (Part 1 guest-free, Parts 2+ and Continue Practice Pass Pro).
 */
export default function ChapterMasteryPanel({
  partTests = [],
  getTestAccess,
  isGuestDemoTest,
  savedSessions = [],
  attemptSummaries = {},
  participantsCounts = {},
  loadingTestId = null,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  isPaidPro = false,
}) {
  const [masteryState, setMasteryState] = useState(() => loadChapterMastery());
  const [openSlug, setOpenSlug] = useState(null);
  const [launchingSlug, setLaunchingSlug] = useState(null);

  useEffect(() => {
    const refresh = () => setMasteryState(loadChapterMastery());
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener(STUDY_SYNC_EVENT, refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener(STUDY_SYNC_EVENT, refresh);
    };
  }, []);

  const chapters = useMemo(() => {
    const bySlug = new Map();
    for (const test of partTests) {
      if (!test.chapterSlug) continue;
      if (!bySlug.has(test.chapterSlug)) {
        bySlug.set(test.chapterSlug, {
          chapterSlug: test.chapterSlug,
          chapter: test.chapter,
          chapterHi: test.chapterHi,
          chapterTotalQuestions: test.chapterTotalQuestions,
          chapterPartCount: test.chapterPartCount,
          sections: test.sections,
          section: test.sections?.[0],
          parts: [],
        });
      }
      bySlug.get(test.chapterSlug).parts.push(test);
    }
    for (const ch of bySlug.values()) {
      ch.parts.sort((a, b) => a.chapterPartNo - b.chapterPartNo);
    }
    return [...bySlug.values()];
  }, [partTests]);

  const totalParts = chapters.reduce((sum, ch) => sum + ch.parts.length, 0);

  const launchContinue = async (chapter) => {
    if (launchingSlug || loadingTestId) return;
    const probe = { examYear: 'groupd-2024', category: 'chapter-wise', chapterSlug: chapter.chapterSlug, isContinuePractice: true };
    if (getTestAccess && getTestAccess(probe) !== 'open') {
      onOpenPassPro?.();
      return;
    }
    setLaunchingSlug(chapter.chapterSlug);
    try {
      const { loadTestQuestions } = await import('../data/testQuestionLoader');
      const pool = await loadTestQuestions({
        id: `groupd2024-chapter-pool-${chapter.chapterSlug}`,
        questionSource: { file: chapter.parts[0].questionSource.file, reindex: false },
      });
      const test = buildContinuePracticeTest(chapter, pool, loadChapterMastery());
      onStartMock?.(test);
    } catch {
      // Loading failures surface through the normal start flow toast on retry.
    } finally {
      setLaunchingSlug(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-4 sm:p-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">Chapter Mastery</p>
        <h2 className="mt-1 text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
          {chapters.length} Chapters • {totalParts} Part Tests + Continue Practice
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-[#5B6570] dark:text-[#94A3B8]">
          Every chapter has fixed 50-question Part Tests with leaderboard (Part 1 free for everyone)
          and a Continue Practice smart set of 25 questions — unseen questions first, previously
          wrong questions mixed in for revision, no repeats until the chapter pool is finished.
          Mastery % is the share of the chapter you currently answer correctly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {chapters.map((chapter) => {
          const stats = computeChapterStats(
            chapter.chapterTotalQuestions,
            getChapterState(masteryState, chapter.chapterSlug)
          );
          const isOpen = openSlug === chapter.chapterSlug;
          return (
            <div
              key={chapter.chapterSlug}
              className={`min-w-0 bg-white dark:bg-[#141822] border rounded-2xl shadow-xs p-3.5 sm:p-4 transition-colors ${
                isOpen ? 'border-[#EA580C]/70 md:col-span-2' : 'border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenSlug(isOpen ? null : chapter.chapterSlug)}
                aria-expanded={isOpen}
                aria-label={`${chapter.chapter} chapter mastery`}
                className="block w-full text-left cursor-pointer touch-manipulation"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EEF5FC] text-[#1D6FB8] dark:bg-[#16283D] dark:text-[#38BDF8]">
                      <BookOpen className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC] break-words">
                        {chapter.chapter}
                      </span>
                      <span className="block text-[12px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                        {chapter.section} • {stats.total} Qs • {chapter.parts.length} Part Tests
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 flex items-center gap-1.5">
                    {stats.isComplete ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> CHAPTER COMPLETE
                      </span>
                    ) : null}
                    <ChevronDown
                      className={`w-4 h-4 text-[#68707A] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                </span>
                <span className="mt-3 grid grid-cols-4 gap-2 text-center">
                  {[
                    { label: 'Total Qs', value: stats.total },
                    { label: 'Attempted', value: stats.attempted },
                    { label: 'Accuracy', value: stats.attempted > 0 ? `${stats.accuracyPct}%` : '—' },
                    { label: 'Mastery', value: `${stats.masteryPct}%` },
                  ].map((cell) => (
                    <span key={cell.label} className="rounded-lg bg-[#F5F8FC] dark:bg-[#1E2433] px-1 py-2">
                      <span className="block text-[14px] font-extrabold tabular-nums text-[#102A43] dark:text-[#F8FAFC]">{cell.value}</span>
                      <span className="block text-[10px] font-bold uppercase tracking-wide text-[#68707A] dark:text-[#94A3B8]">{cell.label}</span>
                    </span>
                  ))}
                </span>
                <ProgressBar pct={stats.masteryPct} label={`Mastery ${stats.masteryPct}% • ${stats.correct} correct of ${stats.total} chapter questions`} className="mt-2.5" />
              </button>

              {isOpen && (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-[#FED7AA] dark:border-[#5C3218] bg-[#FFF7ED] dark:bg-[#2B1D14] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="flex items-center gap-1.5 text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                        <Target className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                        {stats.isComplete ? 'Revision Round — Continue Practice' : 'Continue Practice'}
                        {!isPaidPro && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] text-[10px] font-extrabold bg-[#EA580C] text-white">
                            <Lock className="w-3 h-3" aria-hidden="true" /> PASS PRO
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-[#5B6570] dark:text-[#CBD5E1]">
                        {stats.isComplete
                          ? 'Chapter pool finished. Smart sets now revise wrong and skipped questions first.'
                          : `25-Q smart set • ${stats.unseen} unseen questions left${stats.wrong > 0 ? ` • ${stats.wrong} wrong questions will return for revision` : ''}. No repeats until the pool is exhausted.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => launchContinue(chapter)}
                      disabled={Boolean(launchingSlug || loadingTestId)}
                      className="shrink-0 min-h-[46px] px-5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer rp-keep-white"
                    >
                      {stats.isComplete ? <RotateCcw className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4 fill-current" aria-hidden="true" />}
                      {launchingSlug === chapter.chapterSlug ? 'Preparing set…' : stats.attempted > 0 || stats.seen > 0 ? 'Continue Practice' : 'Start Practice'}
                    </button>
                  </div>

                  <div>
                    <p className="text-[13px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                      Part Tests ({chapter.parts.length}) — fixed 50-Q sets with leaderboard
                    </p>
                    <p className="text-[12px] font-semibold text-[#5B6570] dark:text-[#94A3B8]">
                      Part 1 is free for everyone. Parts 2+ are Pass Pro.
                    </p>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                      {chapter.parts.map((test) => (
                        <TestCard
                          key={test.id}
                          test={test}
                          accessStatus={getTestAccess ? getTestAccess(test) : 'open'}
                          isGuestDemo={Boolean(isGuestDemoTest?.(test))}
                          savedSession={savedSessions.find((x) => x.testId === test.id) || null}
                          attemptSummary={attemptSummaries[test.id]}
                          participantsCount={participantsCounts[test.id] ?? null}
                          loadingTestId={loadingTestId}
                          onStartMock={onStartMock}
                          onResumeTest={onResumeTest}
                          onDiscardSavedSession={onDiscardSavedSession}
                          onViewAttemptResult={onViewAttemptResult}
                          onOpenPassPro={onOpenPassPro}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
