import React from 'react';
import { GitBranch, ArrowDown, ArrowUpRight, Compass } from 'lucide-react';
import { ReasoningRichText } from './ReasoningRichText';

const NODE_TONES = {
  saffron: {
    ring: 'border-[#EA580C]/40 dark:border-[#EA580C]/50',
    badge: 'bg-[#EA580C] text-white rp-keep-white',
    chip: 'bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA] dark:bg-[#431407]/60 dark:text-[#FDBA74] dark:border-[#9A3412]',
  },
  emerald: {
    ring: 'border-[#16A34A]/40 dark:border-[#22C55E]/40',
    badge: 'bg-[#16A34A] text-white rp-keep-white',
    chip: 'bg-[#ECFDF5] text-[#166534] border-[#BBF7D0] dark:bg-[#052E16]/70 dark:text-[#86EFAC] dark:border-[#166534]',
  },
  sky: {
    ring: 'border-[#1D6FB8]/40 dark:border-[#38BDF8]/40',
    badge: 'bg-[#1D6FB8] text-white rp-keep-white',
    chip: 'bg-[#EEF5FC] text-[#075985] border-[#BAE6FD] dark:bg-[#082F49]/70 dark:text-[#7DD3FC] dark:border-[#0369A1]',
  },
  violet: {
    ring: 'border-[#7C3AED]/40 dark:border-[#A855F7]/40',
    badge: 'bg-[#7C3AED] text-white rp-keep-white',
    chip: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE] dark:bg-[#2E1065]/70 dark:text-[#D8B4FE] dark:border-[#6D28D9]',
  },
};

const TONE_ORDER = ['saffron', 'emerald', 'sky', 'violet'];

/**
 * Interactive Chapter Decision Flowchart & Pattern Pipeline.
 * Clicking any branch card smoothly scrolls & highlights the corresponding study module or PYQ type.
 */
export default function ReasoningFlowchart({ flowchart, lang = 'hi', onJumpNode }) {
  if (!flowchart || !Array.isArray(flowchart.nodes) || flowchart.nodes.length === 0) return null;
  const isHi = lang !== 'en';
  const pick = (v) => (typeof v === 'object' && v !== null ? v[lang] || v.hi || v.en || '' : String(v || ''));

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#181B22] text-[#FF8A3D] rp-keep-dark">
            <GitBranch className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
              {pick(flowchart.title) || (isHi ? 'एग्ज़ाम-हॉल डिसीजन फ़्लोचार्ट (Tap to Jump)' : 'Exam-Hall Decision Flowchart (Tap to Jump)')}
            </h2>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
              {pick(flowchart.subtitle) || (isHi ? 'प्रश्न का पैटर्न पहचानें → सही नियम चुनें → सीधे उस स्लाइड पर जाएं' : 'Spot trigger → pick exact shortcut → tap any node to jump')}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80] text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1">
          <Compass className="w-3 h-3" aria-hidden="true" />
          {isHi ? 'इंटरैक्टिव फ़्लोचार्ट' : 'Interactive Flow'}
        </span>
      </div>

      {/* Start Root Node */}
      <div className="flex flex-col items-center">
        <div className="rp-keep-dark px-4 py-2 rounded-xl bg-[#181B22] border border-[#2A303E] text-white text-xs sm:text-[13px] font-black shadow-sm text-center">
          {pick(flowchart.rootLabel) || (isHi ? 'STEP 1: प्रश्न का टाइप पहचानें' : 'STEP 1: Identify Question Pattern')}
        </div>
        <ArrowDown className="w-4 h-4 text-[#94A3B8] my-1.5" aria-hidden="true" />
      </div>

      {/* Connected Decision Branches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 relative">
        {flowchart.nodes.map((node, idx) => {
          const tone = NODE_TONES[node.tone || TONE_ORDER[idx % TONE_ORDER.length]] || NODE_TONES.saffron;
          return (
            <button
              key={node.id || idx}
              type="button"
              onClick={() => onJumpNode?.(node)}
              className={`group text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border-2 ${tone.ring} hover:border-[#EA580C] dark:hover:border-[#EA580C] transition-all cursor-pointer flex flex-col justify-between gap-2.5 shadow-2xs hover:-translate-y-0.5`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${tone.badge}`}>
                    {node.step || `TYPE ${idx + 1}`}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#64748B] group-hover:text-[#EA580C] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </div>
                <div className="text-xs sm:text-[13.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                  <ReasoningRichText text={pick(node.trigger)} />
                </div>
                <div className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  → <ReasoningRichText text={pick(node.action)} />
                </div>
              </div>
              {node.formulaChip && (
                <div className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold truncate ${tone.chip}`}>
                  <ReasoningRichText text={pick(node.formulaChip)} />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
