import React from 'react';
import { FileCheck2, Layers, Radio } from 'lucide-react';
import { TEST_COUNT_LABEL } from '../constants';

/**
 * Shared Flagship Paper Light + Cool Midnight Dark Mode cross-promotion row
 * highlighting All-India Mixed Live Contest (🔥 HOT), 5,280+ CBT Mock Series,
 * and Digialm Answer Key Checker across portal views.
 */
export default function DailyCrossPromoStrip({ onNavigateTab = null, onStartMock = null, hi = false }) {
  const openLiveContest = () => {
    if (onNavigateTab) onNavigateTab('live-tests');
    else if (typeof window !== 'undefined') window.location.assign('/live-tests');
  };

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
    <section aria-label="More preparation tools" className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
      <button
        type="button"
        onClick={openLiveContest}
        className="text-left rounded-2xl bg-gradient-to-br from-[#FFF7EF] to-white dark:from-[#211813] dark:to-[#141822] border-2 border-[#EA580C]/55 hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
      >
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-black uppercase tracking-wider rp-keep-white">
            <span aria-hidden="true">🔥</span> {hi ? 'हॉट कॉन्टेस्ट' : 'HOT CONTEST'}
          </span>
          <div className="mt-1 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            {hi ? 'ऑल-इंडिया मिक्स्ड लाइव टेस्ट' : 'All-India Live Test Contest'}
          </div>
          <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
            {hi
              ? '9 PM रिजल्ट, ₹100 वॉलेट, मिस्ट्री गिफ्ट व ऑफिशियल विनर सर्टिफिकेट!'
              : 'Anti-cheat mixed CBT · Win ₹100 Wallet, 9 PM Gift & Winner Certificate!'}
          </p>
        </div>
        <Radio className="w-6 h-6 text-[#DC2626] shrink-0" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={openMocks}
        className="text-left rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 cursor-pointer transition shadow-xs"
      >
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[10px] font-black uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
            {hi ? '🎯 फ्री शिफ्ट-1 · फुल टेस्ट सीरीज़' : '🎯 FREE SHIFT-1 · FULL TEST SERIES'}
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
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/60 text-[10px] font-black uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
            {hi ? '⚡ ट्रेंडिंग · तुरंत रैंक टूल' : '⚡ TRENDING · INSTANT URL PARSER'}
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
