import React from 'react';
import { FileCheck2, Layers } from 'lucide-react';
import { TEST_COUNT_LABEL } from '../constants';

/**
 * Shared Flagship Paper Light + Cool Midnight Dark Mode cross-promotion row
 * highlighting RailwayPrep PRO's flagship 2,700+ CBT Mock Series and
 * Digialm Answer Key Checker across Daily Quiz & Current Affairs pages.
 */
export default function DailyCrossPromoStrip({ onNavigateTab = null, onStartMock = null, hi = false }) {
  const openMocks = () => {
    if (onNavigateTab) onNavigateTab('mock-tests');
    else if (onStartMock) onStartMock();
    else if (typeof window !== 'undefined') window.location.assign('/mock-tests');
  };

  const openAnswerKey = () => {
    if (onNavigateTab) onNavigateTab('cutoff-predictor');
    else if (typeof window !== 'undefined') window.location.assign('/tools/rrb-answer-key-calculator');
  };

  return (
    <section aria-label="More preparation tools" className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
      <button
        type="button"
        onClick={openMocks}
        className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
      >
        <div className="min-w-0">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-[#EA580C]">
            {hi ? 'मुख्य टेस्ट सीरीज़' : 'Full Test Series'}
          </span>
          <div className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {TEST_COUNT_LABEL} CBT Mock Tests &amp; PYQ Shifts
          </div>
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            {hi
              ? 'RRB NTPC, ALP, Group D व Technician के द्विभाषी फुल व सेक्शनल टेस्ट।'
              : 'Bilingual full & sectional tests on exact TCS CBT pattern for RRB ALP, NTPC & Group D.'}
          </p>
        </div>
        <Layers className="w-6 h-6 text-[#EA580C] shrink-0" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={openAnswerKey}
        className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#16A34A] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
      >
        <div className="min-w-0">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-[#16A34A]">
            {hi ? 'तुरंत रैंक टूल' : 'Instant URL Parser'}
          </span>
          <div className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Digialm Answer Key Rank Checker
          </div>
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            {hi
              ? 'आधिकारिक RRB रिस्पॉन्स URL पेस्ट करके 5 सेकंड में स्कोर व कटऑफ देखें।'
              : 'Paste your official RRB response sheet URL to compute normalized score & shift rank.'}
          </p>
        </div>
        <FileCheck2 className="w-6 h-6 text-[#16A34A] shrink-0" aria-hidden="true" />
      </button>
    </section>
  );
}
