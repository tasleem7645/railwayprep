import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { getLatestReadingProgress, clearReadingProgress } from '../utils/readingProgress';
import ProgressBar from './ProgressBar';

const HUB_LABELS = { maths: 'Maths', ncert: 'NCERT Science', shortcut: 'Smart Notes' };

/**
 * "Continue Reading" retention card (Stitch Study & Practice Hub design) —
 * shown only when the student has actually read part of a notes chapter
 * before. Real progress only, no sample or invented data. Used on the
 * homepage and the notes hub; resuming reopens the exact chapter and the
 * reader restores the saved section/scroll position.
 */
export default function ContinueReadingCard({ onContinue }) {
  const [entry, setEntry] = useState(() => getLatestReadingProgress());
  if (!entry) return null;

  const pct = Math.min(100, Math.max(0, Math.round(entry.progressPct || 0)));
  const hubLabel = HUB_LABELS[entry.hub];

  return (
    <section
      aria-label="Continue reading"
      className="relative rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 pr-8">
        <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#EA580C]">Continue Reading</p>
        {hubLabel ? (
          <span className="shrink-0 rounded-full bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA] text-[11px] font-bold px-2 py-0.5">
            {hubLabel}
          </span>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Dismiss continue reading"
        onClick={() => { clearReadingProgress(entry.key); setEntry(null); }}
        className="absolute top-2 right-2 inline-flex items-center justify-center w-9 h-9 rounded-full text-[#5B6570] dark:text-[#94A3B8] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230] hover:text-[#102A43] dark:hover:text-[#F8FAFC] cursor-pointer touch-manipulation"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
      <p className="mt-1.5 text-[17px] sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-snug break-words">
        <button
          type="button"
          onClick={() => onContinue?.(entry)}
          className="text-left cursor-pointer touch-manipulation hover:underline"
        >
          {entry.title}
        </button>
      </p>
      {entry.sectionTitle && (
        <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5 break-words">
          Last section: {entry.sectionTitle}
        </p>
      )}
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar pct={pct} tone="green" className="flex-1" />
        <span className="shrink-0 text-[13px] font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">{pct}% read</span>
      </div>
      <button
        type="button"
        onClick={() => onContinue?.(entry)}
        className="mt-3.5 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[46px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold cursor-pointer touch-manipulation transition-colors"
      >
        Resume
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </section>
  );
}
