import React from 'react';
import { PauseCircle, Play, Trash2 } from 'lucide-react';
import { sessionProgress, formatTimeLeft } from '../utils/savedTestSessions';

const KIND_LABELS = {
  mock: 'Mock Test',
  pyq_topic: 'PYQ Topic Quiz',
  daily_quiz: 'Daily Quiz',
  mistake_retest: 'Mistake Re-test',
  adaptive: 'Personalised Mock',
  custom: 'Practice Quiz',
};

/**
 * "Continue where you left off" — every saved-and-exited test with
 * progress, Resume and Discard. Rendered at the top of the homepage,
 * test series and PYQ/daily-quiz sections. Renders nothing when empty.
 */
export default function ContinueTestsSection({
  savedSessions = [],
  railwayTests = [],
  loadingTestId = null,
  onResumeTest,
  onDiscardSavedSession,
  filterKinds = null,
  heading = 'Continue where you left off',
}) {
  const sessions = (savedSessions || []).filter(
    (s) => s?.testId && (!filterKinds || filterKinds.includes(s.kind || 'mock'))
  );
  if (sessions.length === 0) return null;

  const titleFor = (s) =>
    s.testTitle ||
    s.testSnapshot?.title ||
    railwayTests.find((t) => t.id === s.testId)?.title ||
    'Railway Mock Test';

  return (
    <section aria-label={heading} className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <PauseCircle className="w-5 h-5 text-[#B34A08]" />
        <h2 className="text-[17px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
          {heading}
        </h2>
        <span className="text-xs font-semibold px-1.5 py-0.5 rounded-[4px] bg-[#FFF3EC] text-[#B34A08] border border-[#F3D9C8] tabular-nums">
          {sessions.length} saved
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sessions.map((s, idx) => {
          const { answered, total } = sessionProgress(s);
          const pct = total ? Math.min(100, Math.round((answered / total) * 100)) : null;
          const timeLeft = formatTimeLeft(s.timeLeft);
          const loading = loadingTestId === s.testId;
          return (
            <div
              key={s.testId}
              className={`min-w-0 p-4 rounded-2xl bg-[#FFF7EF] dark:bg-[#221712] border-l-4 border-l-[#EA580C] flex flex-col gap-3 ${idx === 0 ? 'border-2 border-[#EA580C] ring-2 ring-[#EA580C]/20 shadow-xs' : 'border border-[#F0C9A8] dark:border-[#4D3022] shadow-xs'}`}
            >
              <button type="button" disabled={Boolean(loadingTestId)} onClick={() => onResumeTest?.(s.testId)} className="min-w-0 block w-full text-left cursor-pointer touch-manipulation disabled:cursor-default">
                <span className="inline-flex flex-wrap gap-1.5">
                  <span className="inline-block px-1.5 py-0.5 rounded-[4px] bg-[#EAF2F8] dark:bg-[#1B2230] text-[#102A43] dark:text-slate-200 text-[10px] font-semibold uppercase tracking-wide">
                    {KIND_LABELS[s.kind] || 'Mock Test'}
                  </span>
                  {idx === 0 && (
                    <span className="inline-block px-1.5 py-0.5 rounded-[4px] bg-[#EA580C] text-white text-[10px] font-black uppercase tracking-wide">
                      Resume • Last Attempted
                    </span>
                  )}
                </span>
                <span className="block text-sm font-semibold text-[#102A43] dark:text-[#F8FAFC] mt-1.5 line-clamp-2 break-words">
                  {titleFor(s)}
                </span>
                <span className="block text-xs text-[#475569] dark:text-[#94A3B8] mt-1 tabular-nums">
                  Question {(s.currentIndex || 0) + 1}
                  {total ? ` of ${total}` : ''} • {answered} answered
                  {timeLeft ? ` • ${timeLeft}` : ''}
                </span>
                {pct != null && (
                  <span
                    className="block w-full h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden mt-2"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${pct}% answered`}
                  >
                    <span className="block h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]" style={{ width: `${Math.max(3, pct)}%` }} />
                  </span>
                )}
              </button>
              <div className="flex flex-wrap items-center gap-2 mt-auto">
                <button
                  type="button"
                  disabled={Boolean(loadingTestId)}
                  onClick={() => onResumeTest?.(s.testId)}
                  className="flex-1 sm:flex-none justify-center min-h-[42px] px-4 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white font-bold text-[13px] flex items-center gap-1.5 cursor-pointer text-center"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{loading ? 'Loading…' : 'Resume Test'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDiscardSavedSession?.(s.testId)}
                  className="justify-center min-h-[44px] px-3 rounded-md bg-white hover:bg-[#FBEDEB] border border-[#E1E9F1] text-[#B42318] font-semibold text-[13px] flex items-center gap-1.5 cursor-pointer"
                  aria-label={`Discard saved progress for ${titleFor(s)}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Discard</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
