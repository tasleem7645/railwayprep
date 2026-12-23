import React, { useMemo } from 'react';
import { Clock, FileText, Play } from 'lucide-react';
import { pickFirstFreeTest } from '../utils/firstFreePick';
import { examById } from '../utils/examPreferences';

/**
 * One-tap first free full paper for the student's chosen exam.
 * Board-guarded pick (see utils/firstFreePick): an SSC preference never
 * surfaces a Railway paper. Hidden entirely when a saved session exists
 * (Continue/Resume takes that spot) or the paper was already attempted.
 */
export default function FirstFreeTestSection({
  prefId,
  tests = [],
  savedSessions = [],
  attemptSummaries = {},
  loadingTestId = null,
  onStartMock,
  heading = null,
  pyqAction = null,
}) {
  const test = useMemo(
    () => pickFirstFreeTest({ prefId, tests, savedSessions, attemptSummaries }),
    [prefId, tests, savedSessions, attemptSummaries]
  );
  if (!test) return null;
  const meta = examById(prefId);
  const loading = loadingTestId === test.id;

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 sm:p-4">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-black uppercase tracking-wider">
          Free · No Login
        </span>
        <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
          {heading || `Start your first ${meta?.label || ''} full paper`}
        </span>
      </div>
      <p className="mt-1.5 text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">
        {test.title}
      </p>
      <p className="mt-1 flex items-center gap-3 text-[12px] font-semibold text-[#475569] dark:text-[#94A3B8]">
        <span className="inline-flex items-center gap-1">
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          {test.totalQuestions} Questions
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          {test.durationMinutes} Minutes
        </span>
        {test.stage ? <span>{test.stage}</span> : null}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={Boolean(loadingTestId)}
          onClick={() => onStartMock?.(test)}
          className="flex-1 min-w-[150px] min-h-[44px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          {loading ? 'Opening…' : 'Start Free Mock'}
        </button>
        {pyqAction}
      </div>
    </div>
  );
}
