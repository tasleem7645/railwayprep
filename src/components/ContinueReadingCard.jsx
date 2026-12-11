import React, { useState } from 'react';
import { BookOpen, ArrowRight, X } from 'lucide-react';
import { getLatestReadingProgress, clearReadingProgress } from '../utils/readingProgress';

/**
 * "Continue reading" retention card — shown only when the student has
 * actually read part of a notes chapter before. No fake data.
 */
export default function ContinueReadingCard({ onContinue, lang = 'hi' }) {
  const [entry, setEntry] = useState(() => getLatestReadingProgress());
  if (!entry) return null;

  const pct = Math.min(100, Math.max(0, entry.progressPct || 0));
  const isHi = (entry.lang || lang) === 'hi';

  return (
    <div className="relative rounded-2xl border border-teal-600/40 bg-teal-50 p-4 sm:p-5 shadow-sm">
      <button
        type="button"
        aria-label={isHi ? 'हटाएँ' : 'Dismiss'}
        onClick={() => { clearReadingProgress(entry.key); setEntry(null); }}
        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-slate-500 hover:bg-teal-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-start gap-3 pr-8">
        <button type="button" onClick={() => onContinue?.(entry)} aria-label={entry.title} className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-teal-600 text-white shrink-0 cursor-pointer touch-manipulation">
          <BookOpen className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
            {isHi ? 'पढ़ना जारी रखें' : 'Continue reading'}
          </p>
          <p className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug break-words">
            <button type="button" onClick={() => onContinue?.(entry)} className="text-left cursor-pointer touch-manipulation hover:underline">{entry.title}</button>
          </p>
          {entry.sectionTitle && (
            <p className="text-sm text-slate-600 mt-0.5 break-words">
              {isHi ? 'अंतिम भाग: ' : 'Last section: '}{entry.sectionTitle}
            </p>
          )}
          <div className="mt-2.5 h-2 rounded-full bg-teal-100 overflow-hidden" aria-hidden="true">
            <div className="h-full rounded-full bg-teal-600" style={{ width: `${Math.max(4, pct)}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onContinue?.(entry)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F06414] hover:bg-[#D3540E] text-white text-sm font-bold cursor-pointer"
            >
              {isHi ? 'वहीं से जारी रखें' : 'Resume reading'}
              <ArrowRight className="w-4 h-4" />
            </button>
            {pct > 0 && (
              <span className="text-xs font-bold text-slate-500">
                {pct}% {isHi ? 'पढ़ा हुआ' : 'read'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
