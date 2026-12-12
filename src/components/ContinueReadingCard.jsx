import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { getLatestReadingProgress, clearReadingProgress } from '../utils/readingProgress';

/**
 * "Continue Reading" retention card — shown only when the student has
 * actually read part of a notes chapter before. Real progress only,
 * no sample or invented data. Option A light premium style.
 */
export default function ContinueReadingCard({ onContinue }) {
  const [entry, setEntry] = useState(() => getLatestReadingProgress());
  if (!entry) return null;

  const pct = Math.min(100, Math.max(0, entry.progressPct || 0));

  return (
    <div className="relative rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-4 sm:p-5">
      <button
        type="button"
        aria-label="Dismiss continue reading"
        onClick={() => { clearReadingProgress(entry.key); setEntry(null); }}
        className="absolute top-2 right-2 inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5B6570] hover:bg-[#F5F8FC] hover:text-[#102A43] cursor-pointer touch-manipulation"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
      <p className="text-[13px] font-bold text-[#5B6570]">Continue Reading</p>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[17px] sm:text-lg font-extrabold text-[#102A43] leading-snug break-words">
            <button
              type="button"
              onClick={() => onContinue?.(entry)}
              className="text-left cursor-pointer touch-manipulation hover:underline"
            >
              {entry.title}
            </button>
          </p>
          {entry.sectionTitle && (
            <p className="text-[13px] text-[#5B6570] mt-0.5 break-words">
              Last section: {entry.sectionTitle}
            </p>
          )}
          <div className="mt-2.5 flex items-center gap-2.5">
            <div className="flex-1 h-2 rounded-full bg-[#DCE8F5] overflow-hidden" aria-hidden="true">
              <div className="h-full rounded-full bg-[#C24E0A]" style={{ width: `${Math.max(4, pct)}%` }} />
            </div>
            {pct > 0 && (
              <span className="text-[13px] font-extrabold text-[#102A43] tabular-nums">{pct}%</span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onContinue?.(entry)}
          className="shrink-0 inline-flex items-center gap-1.5 min-h-[52px] px-5 rounded-[12px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-[15px] font-extrabold cursor-pointer touch-manipulation transition-colors"
        >
          Resume
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
