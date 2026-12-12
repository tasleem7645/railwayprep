import React, { useEffect, useRef } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronRight } from 'lucide-react';

// Shared form-style cascading dropdown selector.
// Tap -> option list (real counts, tick on current choice) -> choosing an
// option updates the next selector's options. Used by Test Series, Notes,
// PYQ Explorer and Tools so every section selects the same systematic way.
export function CascadeSelector({ id, label, value, options, openId, setOpenId, disabled = false }) {
  const open = openId === id;
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpenId(null); };
    const onKey = (e) => { if (e.key === 'Escape') setOpenId(null); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open, setOpenId]);
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpenId(open ? null : id)}
        className={`w-full min-h-[56px] px-3.5 py-2 rounded-2xl border text-left cursor-pointer touch-manipulation transition-colors disabled:opacity-50 disabled:cursor-default ${
          open ? 'bg-white border-[#C24E0A] shadow-[0_0_0_3px_rgba(194,78,10,0.18)]' : 'bg-white border-[#D7E1EC] hover:border-[#102A43]'
        }`}
      >
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5B6570]">{label}</span>
        <span className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-bold text-[#102A43] truncate">{value}</span>
          <ChevronDown className={`w-5 h-5 shrink-0 text-[#C24E0A] transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div role="listbox" aria-label={label} className="absolute z-30 mt-1.5 left-0 right-0 sm:right-auto sm:min-w-[300px] max-h-[340px] overflow-y-auto bg-white border border-[#E3EAF2] rounded-2xl shadow-[0_12px_32px_rgba(16,42,67,0.18)] py-1.5">
          {options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="option"
              aria-selected={Boolean(opt.selected)}
              onClick={() => { setOpenId(null); opt.onSelect(); }}
              className={`w-full min-h-[52px] px-3.5 py-2 flex items-center gap-2.5 text-left cursor-pointer touch-manipulation ${
                opt.selected ? 'bg-[#FFF3EC] ring-1 ring-inset ring-[#F3D9C8]' : 'hover:bg-[#F5F8FC]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${opt.selected ? 'bg-[#C24E0A] text-white' : 'border border-[#D7E1EC] text-transparent'}`}>
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-sm truncate ${opt.selected ? 'font-bold text-[#102A43]' : 'font-semibold text-[#243B53]'}`}>{opt.label}</span>
                {opt.sub && <span className="block text-xs text-[#5B6570] truncate">{opt.sub}</span>}
              </span>
              {opt.count != null && (
                <span className="text-right shrink-0 tabular-nums">
                  <span className="block text-sm font-bold text-[#102A43]">{opt.count}</span>
                  {opt.freeCount != null && <span className="block text-[11px] font-semibold text-[#1E7A46]">{opt.freeCount} free</span>}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Chosen-path summary bar: shows only what the student has selected so far
// (Subject › Class › Chapter) with a Change action to restart the cascade.
export function SelectionPathBar({ steps = [], onChange = null, changeLabel = 'Change' }) {
  const visible = steps.filter(Boolean);
  if (visible.length === 0) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap rounded-2xl border border-[#E3EAF2] bg-[#F5F8FC] px-3 py-1.5" aria-label="Your selection">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6570]">Selected</span>
      {visible.map((step, i) => (
        <React.Fragment key={`${step}-${i}`}>
          {i > 0 && <ChevronRight className="w-4 h-4 text-[#C24E0A] shrink-0" aria-hidden="true" />}
          <span className={`text-sm truncate ${i === visible.length - 1 ? 'font-extrabold text-[#102A43]' : 'font-semibold text-[#5B6570]'}`}>{step}</span>
        </React.Fragment>
      ))}
      {onChange && (
        <button
          type="button"
          onClick={onChange}
          className="ml-auto min-h-[44px] px-3 rounded-2xl border border-[#D7E1EC] bg-white text-[13px] font-bold text-[#102A43] hover:border-[#C24E0A] cursor-pointer touch-manipulation"
        >
          {changeLabel}
        </button>
      )}
    </div>
  );
}

// ---- Step-by-step selector flow -------------------------------------------
// One step visible at a time: Step 1 options -> choose -> parent list hides,
// Step 2 sub-child options show -> choose -> Step 3, and so on. The chosen
// path stays compactly at the top with Back / Change to revisit a step.

// Compact chosen-path bar for step flow. steps: [{ label, value }] for the
// steps already chosen (value = chosen option label). Tapping a path item
// (or Back) returns to that step; Change restarts from step 1.
export function StepPathBar({ steps = [], onBack = null, onChange = null }) {
  const visible = steps.filter((s) => s && s.value);
  if (visible.length === 0 && !onBack) return null;
  return (
    <div className="flex items-center gap-1 flex-wrap rounded-2xl border border-[#E3EAF2] bg-[#F5F8FC] px-2 py-1.5" aria-label="Your selection">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-2xl border border-[#D7E1EC] bg-white text-[13px] font-bold text-[#102A43] hover:border-[#C24E0A] cursor-pointer touch-manipulation"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back
        </button>
      )}
      {visible.map((step, i) => (
        <React.Fragment key={`${step.label}-${i}`}>
          {i > 0 && <ChevronRight className="w-4 h-4 text-[#C24E0A] shrink-0" aria-hidden="true" />}
          {step.onClick ? (
            <button
              type="button"
              onClick={step.onClick}
              title={`Change ${step.label}`}
              className={`text-sm truncate min-h-[44px] px-1.5 rounded-md cursor-pointer touch-manipulation hover:bg-white ${i === visible.length - 1 ? 'font-extrabold text-[#102A43]' : 'font-semibold text-[#5B6570]'}`}
            >
              {step.value}
            </button>
          ) : (
            <span className={`text-sm truncate px-1.5 ${i === visible.length - 1 ? 'font-extrabold text-[#102A43]' : 'font-semibold text-[#5B6570]'}`}>{step.value}</span>
          )}
        </React.Fragment>
      ))}
      {onChange && visible.length > 0 && (
        <button
          type="button"
          onClick={onChange}
          className="ml-auto min-h-[44px] px-3 rounded-2xl border border-[#D7E1EC] bg-white text-[13px] font-bold text-[#102A43] hover:border-[#C24E0A] cursor-pointer touch-manipulation"
        >
          Change
        </button>
      )}
    </div>
  );
}

// Inline option list for the CURRENT step only (parent steps are hidden).
// options: [{ key, label, sub, count, freeCount, selected, onSelect }]
export function StepOptions({ label, options = [], stepNumber = null, totalSteps = null, variant = 'list' }) {
  if (variant === 'cards') {
    return (
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">{label}</span>
          {stepNumber != null && totalSteps != null && (
            <span className="text-[11px] font-semibold text-[#5B6570] tabular-nums">Step {stepNumber} of {totalSteps}</span>
          )}
        </div>
        <div role="listbox" aria-label={label} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {options.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.key}
                type="button"
                role="option"
                aria-selected={Boolean(opt.selected)}
                onClick={opt.onSelect}
                className={`text-left p-4 rounded-2xl bg-white border shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] cursor-pointer touch-manipulation transition-colors min-h-[148px] flex flex-col ${
                  opt.selected ? 'border-[#C24E0A] ring-2 ring-[#C24E0A]/20' : 'border-[#E3EAF2] hover:border-[#C9DCEC]'
                }`}
              >
                {Icon && (
                  <span className={`inline-flex items-center justify-center w-12 h-12 rounded-full shrink-0 ${opt.iconBg || 'bg-[#FFF3EC] text-[#C24E0A]'}`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                )}
                <span className="block mt-3 text-[16px] font-extrabold text-[#102A43] leading-snug">{opt.label}</span>
                {opt.count != null && (
                  <span className="block mt-0.5 text-[13px] font-semibold text-[#5B6570] tabular-nums">
                    {opt.count} {opt.countLabel || 'Chapters'}
                  </span>
                )}
                {opt.sub && <span className="block mt-1 text-xs text-[#5B6570] leading-snug">{opt.sub}</span>}
                {opt.progress != null && opt.progress > 0 ? (
                  <span className="mt-auto pt-3 block">
                    <span className="flex items-center justify-between text-[12px] font-bold">
                      <span className="text-[#5B6570]">Progress</span>
                      <span className="text-[#102A43] tabular-nums">{opt.progress}%</span>
                    </span>
                    <span className="mt-1.5 block h-1.5 rounded-full bg-[#DCE8F5] overflow-hidden" aria-hidden="true">
                      <span className="block h-full rounded-full bg-[#C24E0A]" style={{ width: `${opt.progress}%` }} />
                    </span>
                  </span>
                ) : opt.progress != null ? (
                  <span className="mt-auto pt-3 block text-[12px] font-bold text-[#5B6570]">Not started yet</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-[#E3EAF2] bg-white overflow-hidden animate-[rpStepIn_180ms_ease-out]">
      <style>{'@keyframes rpStepIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'}</style>
      <div className="px-3.5 pt-3 pb-1 flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">{label}</span>
        {stepNumber != null && totalSteps != null && (
          <span className="text-[11px] font-semibold text-[#5B6570] tabular-nums">Step {stepNumber} of {totalSteps}</span>
        )}
      </div>
      <div role="listbox" aria-label={label} className="px-2 pb-2 max-h-[420px] overflow-y-auto">
        {options.map((opt) => (
          <button
            key={opt.key}
            type="button"
            role="option"
            aria-selected={Boolean(opt.selected)}
            onClick={opt.onSelect}
            className={`w-full min-h-[52px] px-3 py-2 rounded-md flex items-center gap-2.5 text-left cursor-pointer touch-manipulation transition-colors ${
              opt.selected ? 'bg-[#FFF3EC] ring-1 ring-inset ring-[#F3D9C8]' : 'hover:bg-[#F5F8FC]'
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${opt.selected ? 'bg-[#C24E0A] text-white' : 'border border-[#D7E1EC] text-transparent'}`}>
              <Check className="w-3.5 h-3.5" />
            </span>
            <span className="flex-1 min-w-0">
              <span className={`block text-[15px] leading-snug ${opt.selected ? 'font-bold text-[#C24E0A]' : 'font-semibold text-[#243B53]'}`}>{opt.label}</span>
              {opt.sub && <span className="block text-xs text-[#5B6570] leading-snug truncate">{opt.sub}</span>}
            </span>
            {opt.count != null && (
              <span className="text-right shrink-0 tabular-nums">
                <span className="block text-sm font-bold text-[#102A43]">{opt.count}</span>
                {opt.freeCount != null && <span className="block text-[11px] font-semibold text-[#1E7A46]">{opt.freeCount} free</span>}
              </span>
            )}
            <ChevronRight className="w-[18px] h-[18px] text-[#5B6570] shrink-0" aria-hidden="true" />
          </button>
        ))}
        {options.length === 0 && (
          <p className="px-3 py-4 text-sm text-[#5B6570]">No options available for this selection.</p>
        )}
      </div>
    </div>
  );
}
