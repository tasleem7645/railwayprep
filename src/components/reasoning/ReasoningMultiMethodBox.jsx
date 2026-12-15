import React, { useState } from 'react';
import { BookOpen, Zap, Layers, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ReasoningRichText } from './ReasoningRichText';

/**
 * Light + Cool Midnight Navy Dark Mode Multi-Method Solution Box
 * for Reasoning chapter notes & worked examples (Basic Step-by-Step + Smart Shortcut Trick).
 */
export default function ReasoningMultiMethodBox({ solution, lang = 'hi', defaultShowAll = false }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showAll, setShowAll] = useState(defaultShowAll);
  if (!solution) return null;

  const isHi = lang !== 'en';
  const pick = (v) => (typeof v === 'object' && v !== null ? v[lang] || v.hi || v.en || '' : String(v || ''));
  const methods = Array.isArray(solution.methods) ? solution.methods : [];

  if (methods.length === 0) {
    return (
      <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs sm:text-sm text-[#334155] dark:text-[#CBD5E1]">
        <ReasoningRichText text={pick(solution)} />
      </div>
    );
  }

  const safeIdx = Math.min(activeIdx, methods.length - 1);

  return (
    <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {solution.pyqType && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 border border-[#BAE6FD] dark:border-[#1D6FB8]/40 text-[#075985] dark:text-[#7DD3FC] text-[10px] font-black uppercase">
              {pick(solution.pyqType)}
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 border border-[#BBF7D0] dark:border-[#16A34A]/40 text-[#166534] dark:text-[#4ADE80] text-[10px] font-extrabold inline-flex items-center gap-1">
            <Layers className="w-3 h-3" aria-hidden="true" />
            {methods.length} {isHi ? 'विधियाँ (Basic + Shortcut)' : 'Methods'}
          </span>
        </div>

        {methods.length > 1 && (
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="px-2.5 py-1 rounded-lg bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-bold text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
          >
            {showAll ? (isHi ? 'टैब व्यू' : 'Tab View') : isHi ? 'दोनों एक साथ देखें' : 'Compare Side-by-Side'}
          </button>
        )}
      </div>

      {!showAll ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {methods.map((m, idx) => {
              const Icon = idx === 0 ? BookOpen : Zap;
              const active = idx === safeIdx;
              return (
                <button
                  key={m.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                      : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#334155] dark:text-[#CBD5E1]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pick(m.label)}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#1E293B] dark:text-[#E2E8F0] whitespace-pre-line space-y-2">
            <ReasoningRichText text={pick(methods[safeIdx]?.steps)} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {methods.map((m, idx) => (
            <div
              key={m.id || idx}
              className={`p-3.5 rounded-xl border whitespace-pre-line space-y-1.5 ${
                idx === 1
                  ? 'bg-[#ECFDF5]/60 dark:bg-[#16A34A]/10 border-[#BBF7D0] dark:border-[#16A34A]/35 text-[#14532D] dark:text-[#DCFCE7]'
                  : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#1E293B] dark:text-[#E2E8F0]'
              }`}
            >
              <div className="text-xs font-black flex items-center gap-1.5">
                {idx === 0 ? <BookOpen className="w-3.5 h-3.5 text-[#1D6FB8]" /> : <Zap className="w-3.5 h-3.5 text-[#16A34A]" />}
                <span>{pick(m.label)}</span>
              </div>
              <div>
                <ReasoningRichText text={pick(m.steps)} />
              </div>
            </div>
          ))}
        </div>
      )}

      {solution.trap && (
        <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs font-bold text-rose-800 dark:text-rose-200 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <span><ReasoningRichText text={pick(solution.trap)} /></span>
        </div>
      )}

      {solution.takeaway && (
        <div className="px-3 py-2 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/15 border border-[#BBF7D0] dark:border-[#16A34A]/35 text-xs font-bold text-[#166534] dark:text-[#86EFAC] flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span><ReasoningRichText text={pick(solution.takeaway)} /></span>
        </div>
      )}
    </div>
  );
}
