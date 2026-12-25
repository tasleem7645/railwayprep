import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { EXAM_BOARDS, EXAM_CATALOG } from '../utils/examPreferences';

// Multi-select exam preference picker (signup + account settings).
// Students preparing for several exams choose all of them; the homepage
// is then ordered around the chosen exams.
export default function ExamPreferencePicker({ value = [], onChange, compact = false }) {
  const selected = new Set(value);
  const toggle = (id) => {
    const next = selected.has(id) ? value.filter((x) => x !== id) : [...value, id];
    onChange?.(next);
  };

  return (
    <div>
      <div className="flex items-start gap-2.5 rounded-2xl bg-[#EEF4FB] border border-[#D7E6F5] px-4 py-3">
        <Sparkles className="w-5 h-5 shrink-0 text-[#1D6FB8] mt-0.5" aria-hidden="true" />
        <p className="text-[13px] leading-snug text-[#33506E]">
          <strong className="text-[#102A43]">Select every exam you are preparing for.</strong>{' '}
          Your homepage will be designed around your chosen exams — mock tests, notes, answer key
          checkers and shortcuts for those exams will appear first. You can change this anytime
          from your account settings.
        </p>
      </div>

      {EXAM_BOARDS.map((board) => (
        <div key={board} className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C24E0A]">{board}</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`${board} exams`}>
            {EXAM_CATALOG.filter((e) => e.board === board).map((exam) => {
              const active = selected.has(exam.id);
              return (
                <button
                  key={exam.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(exam.id)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-[13px] font-extrabold cursor-pointer border transition touch-manipulation ${active ? 'bg-[#102A43] text-white border-[#102A43]' : 'bg-white dark:bg-[#141822] text-[#33506E] dark:text-[#CBD5E1] border-[#DCE6F0] dark:border-[#252B3B] hover:border-[#B9C9DA]'}`}
                >
                  {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  {exam.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <p className="mt-3 text-[12.5px] font-semibold text-[#5B6570]" aria-live="polite">
        {value.length === 0
          ? 'No exam selected yet — you can also choose later from your account.'
          : `${value.length} exam${value.length > 1 ? 's' : ''} selected. Your homepage will put ${value.length > 1 ? 'these exams' : 'this exam'} first.`}
      </p>
      {!compact && value.length > 0 && (
        <button
          type="button"
          onClick={() => onChange?.([])}
          className="mt-1 text-[12.5px] font-bold text-[#B34A08] hover:underline underline-offset-2 cursor-pointer"
        >
          Clear selection
        </button>
      )}
    </div>
  );
}
