import React, { useState } from 'react';
import { ChevronRight, History } from 'lucide-react';
import { loadReadingProgressMap } from '../utils/readingProgress';
import { revisionDueChapters } from '../utils/progressSummary';

/**
 * "Revision Due" card (Stitch design): chapters the student completed
 * more than 7 days ago and has not opened since. Real reading data
 * only; renders nothing when nothing is due.
 */
export default function RevisionDueCard({ onOpenChapter }) {
  const [due] = useState(() => revisionDueChapters(loadReadingProgressMap()));
  if (!due.length) return null;

  return (
    <section
      aria-label="Revision due"
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
          <History className="w-4.5 h-4.5 text-[#EA580C]" aria-hidden="true" />
          Revision Due
        </h3>
        <span className="rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#C24E0A] dark:text-[#FF8A3D] text-[11px] font-extrabold px-2.5 py-0.5 tabular-nums">
          {due.length} {due.length === 1 ? 'chapter' : 'chapters'} due for revision
        </span>
      </div>
      <div className="mt-2 divide-y divide-[#EDF2F7] dark:divide-[#252B3B]">
        {due.map((entry) => (
          <button
            key={entry.key}
            type="button"
            onClick={() => onOpenChapter?.(entry)}
            className="w-full min-h-[50px] py-2.5 px-2 -mx-2 rounded-xl hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230] flex items-center gap-3 text-left cursor-pointer touch-manipulation transition-colors"
          >
            <span className="flex-1 min-w-0">
              <span className="block text-[14.5px] font-bold text-[#102A43] dark:text-[#F8FAFC] leading-snug break-words">
                {entry.title}
              </span>
              <span className="block text-[12.5px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                Completed • last read {entry.daysAgo} days ago
              </span>
            </span>
            <ChevronRight className="w-4 h-4 shrink-0 text-[#7A8794] dark:text-[#94A3B8]" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
