import React, { useState } from 'react';
import {
  Zap, Layers, Sparkles, AlertTriangle, CheckCircle2, Eye, Clock, BookOpen, Calculator
} from 'lucide-react';
import { MathText, RichFormatText } from './QuestionContentRenderer';

const TONE_CLASSES = {
  teal: {
    tabActive: 'bg-[#C24E0A] text-white border-[#C9DCEC] shadow-sm ',
    box: 'bg-[#EEF3F9] border-[#C9DCEC]',
    badge: 'bg-[#EEF3F9] text-[#102A43] border-[#C9DCEC]',
    heading: 'text-[#102A43]',
  },
  amber: {
    tabActive: 'bg-[#C24E0A] text-white border-[#F5C6A8] shadow-sm ',
    box: 'bg-[#FFF3EC] border-[#F5C6A8]',
    badge: 'bg-[#FFF3EC] text-[#B34700] border-[#F5C6A8]',
    heading: 'text-[#B34700]',
  },
  emerald: {
    tabActive: 'bg-[#1E7A46] text-white border-[#BFDCCB] shadow-sm ',
    box: 'bg-[#E7F3EC] border-[#BFDCCB]',
    badge: 'bg-[#E7F3EC] text-[#1E7A46] border-[#BFDCCB]',
    heading: 'text-[#1E7A46]',
  },
  violet: {
    tabActive: 'bg-[#5B4CAD] text-white border-[#D6D0F5] shadow-sm ',
    box: 'bg-[#EFEDFB] border-[#D6D0F5]',
    badge: 'bg-[#EFEDFB] text-[#5B4CAD] border-[#D6D0F5]',
    heading: 'text-[#5B4CAD]',
  },
};

function getMethodIcon(id, idx) {
  if (id === 'basic' || idx === 0) return BookOpen;
  if (id === 'smart' || idx === 1) return Zap;
  return Calculator;
}

/**
 * Unified Multi-Method Solution Renderer for CBSE/RRB Maths & All Subjects.
 * Supports rich `methods[]` (Basic Step-by-Step, Smart Exam-Hall, Option Elimination / C9 / Unit Digit),
 * 5-Sec Elimination Hints, RRB Trap Alerts, AND falls back cleanly to legacy `{ approach, keyConcept, en, hi }`.
 */
export default function MultiMethodSolutionBox({
  solution,
  lang = 'hi',
  compact = false,
  defaultShowAll = false,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showAllMethods, setShowAllMethods] = useState(defaultShowAll);
  const [showHintOnly, setShowHintOnly] = useState(false);

  if (!solution) return null;

  const isHi = lang === 'hi';
  const hasMethods = Array.isArray(solution.methods) && solution.methods.length > 0;
  const pickLang = (obj) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return isHi ? obj.hi || obj.en || '' : obj.en || obj.hi || '';
  };

  if (!hasMethods) {
    return (
      <div className="space-y-2.5 text-xs sm:text-sm text-[#5B6570] leading-relaxed">
        {solution.approach && (
          <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[#243B53] dark:text-[#CBD5E1]">
            <strong className="text-[#102A43]">
              {isHi ? 'उत्तर सारांश: ' : 'Answer Key Verdict: '}
            </strong>
            <MathText text={solution.approach} />
          </div>
        )}
        {solution.keyConcept && (
          <div className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] font-mono text-xs text-[#B34700] font-bold">
            <MathText text={solution.keyConcept} />
          </div>
        )}
        {(solution.hi || solution.en) && (
          <div className="pt-0.5 text-[#5B6570]">
            {!compact && (
              <p className="font-semibold text-[#243B53] mb-1">
                {isHi ? 'विस्तृत व्याख्या:' : 'Step-by-Step Explanation:'}
              </p>
            )}
            <div className="text-[#5B6570] whitespace-pre-line">
              <MathText text={isHi ? solution.hi || solution.en : solution.en || solution.hi} />
            </div>
          </div>
        )}
      </div>
    );
  }

  const methods = solution.methods;
  const safeIdx = Math.min(activeIdx, methods.length - 1);

  return (
    <div className="space-y-3 text-xs sm:text-sm leading-relaxed">
      {/* Top Meta Row: PYQ Type Badge + Key Concept + Multi-Method Count */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {solution.pyqType && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] border border-[#C9DCEC] text-[#102A43] text-[10px] font-extrabold uppercase tracking-wide">
              <MathText text={pickLang(solution.pyqType)} />
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded-full bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-[10px] font-extrabold inline-flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>
              {methods.length} {isHi ? 'विधियाँ (Basic + Smart)' : 'Solving Methods'}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {solution.optionTrick && (
            <button
              type="button"
              onClick={() => setShowHintOnly((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold cursor-pointer transition-all inline-flex items-center gap-1 ${
                showHintOnly
                  ? 'bg-[#1E7A46] text-white border-[#BFDCCB]'
                  : 'bg-[#F5F8FC] border-[#BFDCCB] text-[#1E7A46] hover:bg-[#E7F3EC]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>{isHi ? '5-Sec ट्रिक हिंट' : '5-Sec Trick Hint'}</span>
            </button>
          )}
          {methods.length > 1 && (
            <button
              type="button"
              onClick={() => setShowAllMethods((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-[#F5F8FC] border border-[#E3EAF2] hover:border-[#C9DCEC] text-[#243B53] text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
            >
              <Eye className="w-3 h-3 text-[#102A43]" />
              <span>
                {showAllMethods
                  ? isHi
                    ? 'टैब मोड'
                    : 'Tab View'
                  : isHi
                  ? 'सभी विधियाँ साथ देखें'
                  : 'Compare All Methods'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Verdict & Key Formula */}
      {solution.approach && (
        <div className="px-3 py-2 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] text-[#243B53] text-xs flex flex-wrap items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E7A46] shrink-0" />
          <RichFormatText text={solution.approach} />
        </div>
      )}

      {solution.keyConcept && (
        <div className="px-3 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#F5C6A8] text-[#B34700] font-semibold text-xs">
          <strong className="text-[#B34700] mr-1.5">{isHi ? 'Key Rule:' : 'Core Rule:'}</strong>
          <RichFormatText text={solution.keyConcept} />
        </div>
      )}

      {/* Optional 5-Sec Elimination Quick Hint */}
      {showHintOnly && solution.optionTrick && (
        <div className="p-3 rounded-xl bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-xs space-y-1">
          <div className="font-extrabold text-[#1E7A46] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isHi ? 'Exam-Hall 3–5 Sec Elimination Trick:' : 'Exam-Hall 3–5 Sec Option Elimination:'}</span>
          </div>
          <div className="whitespace-pre-line leading-relaxed">
            <RichFormatText text={pickLang(solution.optionTrick)} />
          </div>
        </div>
      )}

      {/* Method Selector Tabs (when not in Compare-All mode) */}
      {!showAllMethods && (
        <div className="flex flex-wrap gap-1.5">
          {methods.map((m, idx) => {
            const tone = TONE_CLASSES[m.tone] || TONE_CLASSES.teal;
            const active = idx === safeIdx;
            const Icon = getMethodIcon(m.id, idx);
            return (
              <button
                key={m.id || idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-extrabold cursor-pointer transition-all inline-flex items-center gap-1.5 ${
                  active
                    ? tone.tabActive
                    : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:border-[#C9DCEC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span><MathText text={pickLang(m.title).replace(/`([^`]+)`/g, '$1')} /></span>
                {m.timeTag && !pickLang(m.title).includes(m.timeTag) && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${active ? 'bg-black/20 text-white' : 'bg-[#E3EAF2] text-[#5B6570]'}`}>
                    {m.timeTag}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Method Card(s) */}
      <div className="space-y-2.5">
        {(showAllMethods ? methods : [methods[safeIdx]]).map((m, idx) => {
          const tone = TONE_CLASSES[m.tone] || TONE_CLASSES.teal;
          const Icon = getMethodIcon(m.id, idx);
          return (
            <div key={m.id || idx} className={`p-3.5 sm:p-4 rounded-2xl border space-y-2 ${tone.box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className={`text-xs sm:text-[13px] font-extrabold flex items-center gap-1.5 ${tone.heading}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span><RichFormatText text={pickLang(m.title)} /></span>
                </div>
                <div className="flex items-center gap-1.5">
                  {m.audience && (
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${tone.badge}`}>
                      {pickLang(m.audience)}
                    </span>
                  )}
                  {m.timeTag && !pickLang(m.title).includes(m.timeTag) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[10px] font-bold text-[#5B6570]">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{m.timeTag}</span>
                    </span>
                  )}
                </div>
              </div>

              {m.formula && (
                <div className="px-3 py-2 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] text-xs text-[#102A43] overflow-x-auto">
                  <MathText text={m.formula} />
                </div>
              )}

              <div className="text-[13px] sm:text-sm text-[#243B53] leading-relaxed whitespace-pre-line">
                <RichFormatText text={pickLang(m.steps)} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Common Silly Mistake / RRB Trap Warning */}
      {solution.trapAlert && (
        <div className="p-3 rounded-xl bg-[#FBEDEB] border border-[#EFC4C0] text-xs text-[#B42318] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-[#B42318] shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold text-[#B42318] block text-[11px] uppercase">
              {isHi ? '⚠️ RRB Common Trap Alert' : '⚠️ RRB Common Trap Alert'}
            </span>
            <span className="leading-relaxed">
              <RichFormatText text={pickLang(solution.trapAlert)} />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
