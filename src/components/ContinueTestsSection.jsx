import React, { useState } from 'react';
import { ChevronDown, ChevronUp, PauseCircle, Play, Trash2, X } from 'lucide-react';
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
 * "Continue where you left off" — compact 1-row bar showing only the most
 * recent paused test so the catalog stays above the fold, plus an expandable
 * "+N Paused" drawer with per-test controls and "Discard All".
 */
export default function ContinueTestsSection({
  savedSessions = [],
  railwayTests = [],
  loadingTestId = null,
  onResumeTest,
  onDiscardSavedSession,
  onDiscardAllSavedSessions,
  filterKinds = null,
  heading = 'Continue where you left off',
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const sessions = (savedSessions || []).filter(
    (s) => s?.testId && (!filterKinds || filterKinds.includes(s.kind || 'mock'))
  );
  if (sessions.length === 0) return null;

  const titleFor = (s) =>
    s.testTitle ||
    s.testSnapshot?.title ||
    railwayTests.find((t) => t.id === s.testId)?.title ||
    'Railway Mock Test';

  const handleDiscardAll = () => {
    const ids = sessions.map((s) => s.testId).filter(Boolean);
    if (typeof onDiscardAllSavedSessions === 'function') {
      onDiscardAllSavedSessions(ids);
    } else if (typeof onDiscardSavedSession === 'function') {
      for (const id of ids) onDiscardSavedSession(id);
    }
    setConfirmClearAll(false);
    setDrawerOpen(false);
  };

  const primary = sessions[0];
  const extraCount = Math.max(0, sessions.length - 1);
  const primaryStats = sessionProgress(primary);
  const primaryPct = primaryStats.total
    ? Math.min(100, Math.round((primaryStats.answered / primaryStats.total) * 100))
    : null;
  const primaryTime = formatTimeLeft(primary.timeLeft);
  const primaryLoading = loadingTestId === primary.testId;

  return (
    <section
      aria-label={heading}
      className="rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] border-l-4 border-l-[#EA580C] shadow-xs overflow-hidden"
    >
      {/* Compact 1-Row Primary Resume Bar */}
      <div className="px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <button
          type="button"
          disabled={Boolean(loadingTestId)}
          onClick={() => onResumeTest?.(primary.testId)}
          className="min-w-0 flex-1 text-left flex items-start sm:items-center gap-2.5 cursor-pointer disabled:cursor-default group"
        >
          <span className="w-8 h-8 rounded-lg bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#C24E0A] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <PauseCircle className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 block">
            <span className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EA580C] text-white rp-keep-white font-black uppercase tracking-wide">
                Resume • Last Attempted
              </span>
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F1F5F9] dark:bg-[#1B2230] text-[#334155] dark:text-slate-200 font-bold uppercase tracking-wide">
                {KIND_LABELS[primary.kind] || 'Mock Test'}
              </span>
              <span className="text-[11px] font-semibold text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                Q{(primary.currentIndex || 0) + 1}
                {primaryStats.total ? `/${primaryStats.total}` : ''} • {primaryStats.answered} ans
                {primaryTime ? ` • ${primaryTime}` : ''}
              </span>
              {primaryPct != null && (
                <span
                  className="hidden sm:inline-block w-14 h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden align-middle"
                  role="progressbar"
                  aria-valuenow={primaryPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${primaryPct}% answered`}
                >
                  <span
                    className="block h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                    style={{ width: `${Math.max(4, primaryPct)}%` }}
                  />
                </span>
              )}
            </span>
            <span className="block text-[13px] sm:text-sm font-bold text-[#102A43] dark:text-[#F8FAFC] truncate mt-0.5 group-hover:text-[#C24E0A] transition-colors">
              {titleFor(primary)}
            </span>
          </span>
        </button>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pl-10 sm:pl-0">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onResumeTest?.(primary.testId)}
            className="min-h-[38px] px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>{primaryLoading ? 'Loading…' : 'Resume Test'}</span>
          </button>

          <button
            type="button"
            onClick={() => onDiscardSavedSession?.(primary.testId)}
            aria-label={`Discard saved progress for ${titleFor(primary)}`}
            title="Discard saved test"
            className="min-h-[38px] px-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1B2230] hover:bg-[#FBEDEB] dark:hover:bg-rose-950/30 border border-[#DFE3E8] dark:border-[#252B3B] text-[#B42318] dark:text-rose-300 font-semibold text-xs inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Discard</span>
          </button>

          {extraCount > 0 && (
            <button
              type="button"
              aria-expanded={drawerOpen}
              onClick={() => {
                setDrawerOpen((prev) => !prev);
                setConfirmClearAll(false);
              }}
              className="min-h-[38px] px-3 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#1B2230] dark:hover:bg-[#252B3B] text-white rp-keep-white border border-[#0F172A] dark:border-[#334155] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{drawerOpen ? 'Hide Paused' : `+${extraCount} Paused`}</span>
              {drawerOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Expandable Paused Tests Drawer (all saved items + Discard All) */}
      {drawerOpen && extraCount > 0 && (
        <div className="border-t border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC]/80 dark:bg-[#0B0E14]/50">
          <div className="px-3 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE3E8] dark:border-[#252B3B] bg-[#F1F5F9]/70 dark:bg-[#141822]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                {heading}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                {sessions.length} saved
              </span>
            </div>

            <div className="flex items-center gap-2">
              {confirmClearAll ? (
                <>
                  <button
                    type="button"
                    onClick={handleDiscardAll}
                    className="min-h-[32px] px-3 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white rp-keep-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Confirm Discard All ({sessions.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="min-h-[32px] px-2.5 rounded-lg bg-white dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="min-h-[32px] px-3 rounded-lg bg-white dark:bg-[#1B2230] hover:bg-[#FBEDEB] dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-[#B42318] dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Discard All</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setConfirmClearAll(false);
                }}
                aria-label="Close paused tests drawer"
                className="min-h-[32px] w-8 rounded-lg bg-white dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="max-h-[320px] overflow-y-auto divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
            {sessions.map((s, idx) => {
              const { answered, total } = sessionProgress(s);
              const pct = total ? Math.min(100, Math.round((answered / total) * 100)) : null;
              const timeLeft = formatTimeLeft(s.timeLeft);
              const loading = loadingTestId === s.testId;
              return (
                <div
                  key={s.testId}
                  className="px-3 py-2.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white dark:hover:bg-[#1B2230]/60 transition-colors"
                >
                  <button
                    type="button"
                    disabled={Boolean(loadingTestId)}
                    onClick={() => onResumeTest?.(s.testId)}
                    className="min-w-0 flex-1 text-left cursor-pointer disabled:cursor-default"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      {idx === 0 && (
                        <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EA580C] text-white rp-keep-white font-black uppercase">
                          Last Attempted
                        </span>
                      )}
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EAF2F8] dark:bg-[#1B2230] text-[#102A43] dark:text-slate-200 font-semibold uppercase">
                        {KIND_LABELS[s.kind] || 'Mock Test'}
                      </span>
                      <span className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                        Q{(s.currentIndex || 0) + 1}
                        {total ? ` of ${total}` : ''} • {answered} answered
                        {timeLeft ? ` • ${timeLeft}` : ''}
                      </span>
                    </div>
                    <div className="text-xs sm:text-[13px] font-semibold text-[#102A43] dark:text-[#F8FAFC] truncate mt-0.5">
                      {titleFor(s)}
                    </div>
                    {pct != null && (
                      <div
                        className="w-full max-w-xs h-1 rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden mt-1.5"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${pct}% answered`}
                      >
                        <div
                          className="h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    )}
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(loadingTestId)}
                      onClick={() => onResumeTest?.(s.testId)}
                      className="min-h-[34px] px-3 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                      <span>{loading ? 'Loading…' : 'Resume'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDiscardSavedSession?.(s.testId)}
                      aria-label={`Discard saved progress for ${titleFor(s)}`}
                      className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#1B2230] hover:bg-[#FBEDEB] dark:hover:bg-rose-950/30 border border-[#DFE3E8] dark:border-[#252B3B] text-[#B42318] dark:text-rose-300 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Discard</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
