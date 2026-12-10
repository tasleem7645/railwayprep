import React from 'react';
import { Play, Lock, CheckCircle2, Globe, BarChart3, RotateCcw, FileText } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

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

  return (
    <div
      className="bg-white border border-[#DFE3E8] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 flex flex-col justify-between group h-full hover:border-[#C9D1D9] transition-colors"
    >
      <div>
        <div className="flex justify-between items-start gap-2 mb-3">
          <span className="w-9 h-9 rounded-md bg-[#EAF2F8] text-[#102A43] flex items-center justify-center shrink-0">
            <FileText className="w-4.5 h-4.5" />
          </span>
          <div className="flex items-center gap-1.5 flex-wrap flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-[4px] bg-[#EEF2F6] text-[#102A43] border border-[#DFE3E8]">
              {test.badge}
            </span>
            {accessStatus === 'open' ? (
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#E7F3EC] text-[#1E7A46]">
                {isGuestDemo ? 'FREE' : 'UNLOCKED'}
              </span>
            ) : accessStatus === 'login_required' ? (
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#EAF2F8] text-[#1D6FB8] flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>FREE W/ LOGIN</span>
              </span>
            ) : (
              <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#FFF3E8] text-[#B34A08] flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>PASS PRO</span>
              </span>
            )}
          </div>
          <span className="text-xs text-[#68707A] shrink-0 tabular-nums">
            {test.shiftTime || 'CBT Pattern'}
          </span>
        </div>

        <h3 className="text-sm font-semibold text-[#1C2733] line-clamp-2 mb-1">
          {test.title}
        </h3>
        {!compact && test.subTitle && (
          <p className="text-xs text-[#68707A] mb-2 line-clamp-2">{test.subTitle}</p>
        )}

        {/* Test facts — always shown, attempted or not */}
        <div className="text-xs text-[#68707A] my-2.5 tabular-nums">
          {test.totalQuestions} Questions • {test.maxMarks} Marks • {test.durationMinutes} Mins • Hindi, English
          {resolvedParticipantsCount > 0 && (
            <>
              {' • '}
              {resolvedParticipantsCount.toLocaleString('en-IN')}{' '}
              {resolvedParticipantsCount === 1 ? 'student' : 'students'} attempted
            </>
          )}
        </div>

        {/* Attempted Score Strip (in addition to the facts above) */}
        {hasAttempt && (
          <div className="p-3 rounded-md bg-[#F7F9FB] border border-[#DFE3E8] my-3 space-y-2">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-[#102A43]">
                Score: {attemptSummary.score} / {attemptSummary.totalMarks || test.maxMarks}
              </span>
              <span className="text-[11px] font-semibold text-[#1E7A46]">
                {accuracyPct.toFixed(0)}% Accuracy
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#E4E9EF] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1E7A46]"
                style={{ width: `${Math.max(4, accuracyPct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#68707A]">
              <span className="tabular-nums">
                ✓ {attemptSummary.correctCount} • ✕ {attemptSummary.wrongCount}
                {attemptCount > 1 && <> • Attempted {attemptCount} times</>}
              </span>
              {attemptSummary.timestamp && (
                <span>
                  Attempted {new Date(attemptSummary.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Features list */}
        <div className="text-xs text-[#68707A] space-y-1.5 mb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0" />
            <span className="text-[#1C2733] line-clamp-1">
              {test.sectionSummary || 'Real-Exam Railway CBT Pattern'}
            </span>
          </div>
          {!compact && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0" />
              <span>Negative marking: -{test.negativeMarks}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {accessStatus === 'login_required' ? (
        <div className="pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            onClick={() => onStartMock(test)}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#1D6FB8] hover:underline"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Free Unlock with Login</span>
          </button>
        </div>
      ) : accessStatus === 'pass_pro_required' ? (
        <div className="pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            onClick={onOpenPassPro}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#F06414] hover:underline"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Unlock with Pass Pro (₹{MONETIZATION_CONFIG.payments.passProPrice})</span>
          </button>
        </div>
      ) : isResumable ? (
        <div className="space-y-1 pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onResumeTest(test.id)}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#F06414] hover:underline"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {loadingTestId === test.id
                ? 'Loading Questions...'
                : `Resume Test (Q.${(savedSession.currentIndex || 0) + 1} से जारी रखें)`}
            </span>
          </button>
          {onDiscardSavedSession && (
            <div className="flex items-center justify-between text-[10px] px-1 text-[#68707A]">
              <span>प्रगति सुरक्षित • {Object.keys(savedSession.answers || {}).length} हल</span>
              <button type="button" onClick={onDiscardSavedSession} className="text-[#B42318] hover:underline cursor-pointer">
                Restart (शुरू से)
              </button>
            </div>
          )}
        </div>
      ) : hasAttempt ? (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() =>
              onViewAttemptResult
                ? onViewAttemptResult(test, attemptSummary)
                : onStartMock(test)
            }
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#1D6FB8] hover:underline"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{loadingTestId === test.id ? 'Loading...' : 'View Results'}</span>
          </button>
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test)}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#F06414] hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reattempt →</span>
          </button>
        </div>
      ) : compact ? (
        <div className="pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test)}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#F06414] hover:underline touch-manipulation"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loadingTestId === test.id ? 'Loading Shift...' : 'Attempt Free Shift-1 Mock'}</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EEF2F6]">
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test, 'hi')}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#F06414] hover:underline"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{loadingTestId === test.id ? 'Loading...' : 'हिंदी में दें'}</span>
          </button>
          <button
            type="button"
            disabled={Boolean(loadingTestId)}
            onClick={() => onStartMock(test, 'en')}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-[13px] font-semibold cursor-pointer disabled:opacity-60 text-[#1D6FB8] hover:underline"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{loadingTestId === test.id ? 'Loading...' : 'In English'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
