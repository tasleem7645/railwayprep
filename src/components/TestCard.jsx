import React from 'react';
import { Play, Lock, BarChart3, RotateCcw } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { isLoginFreeTest } from '../utils/testAccess';

export default function TestCard({
  test,
  accessStatus,
  isGuestDemo,
  savedSession,
  attemptSummary = null,
  participantsCount = null,
  loadingTestId,
  onStartMock,
  onResumeTest,
  onDiscardSavedSession,
  onViewAttemptResult,
  onOpenPassPro,
  compact = false,
}) {
  const isResumable = savedSession?.testId === test.id;
  const hasAttempt = Boolean(attemptSummary && !isResumable);
  const accuracyPct = hasAttempt
    ? Math.max(0, Math.min(100, Number(attemptSummary.accuracy || 0)))
    : 0;
  const attemptCount = Number(attemptSummary?.attemptCount || 0);
  const resolvedParticipantsCount =
    participantsCount != null ? Number(participantsCount) : Number(test.participantsCount || 0);

  // Tapping the card body (icon, badges, title, facts) performs the same
  // primary action as the main CTA below, so the card is never a dead tap.
  const handleCardPrimary = () => {
    if (loadingTestId) return;
    if (isResumable) onResumeTest?.(test.id);
    else if (accessStatus === 'pass_pro_required') onOpenPassPro?.();
    else if (hasAttempt && onViewAttemptResult) onViewAttemptResult(test, attemptSummary);
    else onStartMock?.(test);
  };

  return (
    <div
      className="min-w-0 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl shadow-xs p-3.5 sm:p-4 flex flex-col justify-between group h-full hover:border-[#EA580C]/60 transition-colors"
    >
      <button type="button" onClick={handleCardPrimary} disabled={Boolean(loadingTestId)} aria-label={test.title} className="block w-full text-left cursor-pointer touch-manipulation disabled:cursor-default">
        <span className="flex justify-between items-center gap-2 mb-2.5">
          <span className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-[4px] max-w-full truncate bg-[#EEF2F6] dark:bg-[#1E2433] text-[#102A43] dark:text-slate-200 border border-[#DFE3E8] dark:border-[#252B3B]">
              {test.badge}
            </span>
            {accessStatus === 'open' ? (
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60">
                {isGuestDemo || isLoginFreeTest(test)
                  ? isGuestDemo && /shift[-_\s]*1\b|set[-_\s]*1\b/i.test(`${test.title || ''} ${test.badge || ''}`)
                    ? '🎯 FREE SHIFT-1'
                    : '🎯 FREE'
                  : 'UNLOCKED'}
              </span>
            ) : accessStatus === 'login_required' ? (
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-sky-50 text-[#1D6FB8] border border-sky-200 dark:bg-sky-950/50 dark:text-[#38BDF8] dark:border-sky-800/60 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>FREE WITH LOGIN</span>
              </span>
            ) : (
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-orange-50 text-[#EA580C] border border-orange-200 dark:bg-orange-950/50 dark:text-[#FB923C] dark:border-orange-800/60 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>PASS PRO</span>
              </span>
            )}
          </span>
        </span>

        <span className="block text-[15px] leading-snug font-bold text-[#102A43] dark:text-[#F8FAFC] line-clamp-2 break-words">
          {test.title}
        </span>

        {/* Test facts — always shown, attempted or not */}
        <span className="block text-[12.5px] text-[#475569] dark:text-[#94A3B8] mt-1.5 tabular-nums truncate">
          {test.totalQuestions} Qs · {test.maxMarks} Marks · {test.durationMinutes} Mins · Hindi/English
          {resolvedParticipantsCount > 0 && (
            <>
              {' • '}
              {resolvedParticipantsCount.toLocaleString('en-IN')}{' '}
              attempted
            </>
          )}
        </span>

        {/* Attempted Score Strip (in addition to the facts above) */}
        {hasAttempt && (
          <span className="block px-3 py-2.5 rounded-md bg-[#F7F9FB] dark:bg-[#0B0E14]/70 border border-[#DFE3E8] dark:border-[#252B3B] mt-2.5 space-y-1.5">
            <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs tabular-nums">
              <span className="font-semibold text-[#102A43] dark:text-[#F8FAFC]">
                Score: {attemptSummary.score} / {attemptSummary.totalMarks || test.maxMarks}
              </span>
              <span className="text-[11px] font-bold text-[#16A34A] dark:text-[#22C55E]">
                {accuracyPct.toFixed(0)}% Accuracy
              </span>
            </span>
            <span className="block w-full h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden">
              <span
                className="block h-full rounded-full bg-[#16A34A] dark:bg-[#22C55E]"
                style={{ width: `${Math.max(4, accuracyPct)}%` }}
              />
            </span>
            <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[#475569] dark:text-[#94A3B8]">
              <span className="tabular-nums">
                ✓ {attemptSummary.correctCount} • ✕ {attemptSummary.wrongCount}
                {attemptCount > 1 && <> • Attempted {attemptCount} times</>}
              </span>
              {attemptSummary.timestamp && (
                <span>
                  Attempted {new Date(attemptSummary.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </span>
          </span>
        )}

      </button>

      {/* Action Buttons */}
      {isResumable ? (
        <div className="space-y-1 pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button type="button" disabled={Boolean(loadingTestId)} onClick={() => onResumeTest(test.id)} className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#EA580C] hover:bg-[#C24E0A] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-white text-center transition-colors">
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loadingTestId === test.id ? 'Loading Questions...' : `Resume Test — Question ${(savedSession.currentIndex || 0) + 1}`}</span>
          </button>
          {onDiscardSavedSession && (
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] px-1 text-[#5B6570]">
              <span>Progress saved • {Object.keys(savedSession.answers || {}).length} answered</span>
              <button type="button" onClick={() => onDiscardSavedSession(test.id)} className="min-h-[44px] px-1 text-[#B42318] font-semibold hover:underline cursor-pointer">Discard &amp; restart</button>
            </div>
          )}
        </div>
      ) : accessStatus === 'login_required' ? (
        <div className="pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            onClick={() => onStartMock(test)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#EAF2F8] border border-[#C7DCEC] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-[#1D6FB8] hover:bg-[#DCEBF6] text-center"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Free Unlock with Login</span>
          </button>
        </div>
      ) : accessStatus === 'pass_pro_required' ? (
        <div className="pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            onClick={onOpenPassPro}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#FFF3EC] border border-[#F3D9C8] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-[#B34A08] hover:bg-[#FFE8D9] text-center"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Unlock with Pass Pro (<span className="line-through opacity-75">₹{MONETIZATION_CONFIG.payments.passProRegularPrice || 350}</span> ₹{MONETIZATION_CONFIG.payments.passProPrice} · 18M)</span>
          </button>
        </div>
      ) : hasAttempt ? (
        <div className="grid grid-cols-2 gap-2 pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() =>
              onViewAttemptResult
                ? onViewAttemptResult(test, attemptSummary)
                : onStartMock(test)
            }
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#EAF2F8] border border-[#C7DCEC] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-[#1D6FB8] hover:bg-[#DCEBF6] text-center"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{loadingTestId === test.id ? 'Loading...' : 'View Results'}</span>
          </button>
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#FFF3EC] border border-[#F3D9C8] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-[#B34A08] hover:bg-[#FFE8D9] text-center"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reattempt →</span>
          </button>
        </div>
      ) : compact ? (
        <div className="pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-2 rounded-[10px] bg-[#FFF3EC] border border-[#F3D9C8] text-[13px] font-bold cursor-pointer disabled:opacity-60 text-[#B34A08] hover:bg-[#FFE8D9] text-center touch-manipulation"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loadingTestId === test.id ? 'Loading Shift...' : 'Start Free Test'}</span>
          </button>
        </div>
      ) : (
        <div className="pt-2.5 mt-3 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test)}
            className="rp-cta-primary bg-[#EA580C] hover:bg-[#C24E0A] inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full px-3 text-sm font-bold cursor-pointer disabled:opacity-60 text-white text-center touch-manipulation rounded-lg"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{loadingTestId === test.id ? 'Loading...' : 'Start Test'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
