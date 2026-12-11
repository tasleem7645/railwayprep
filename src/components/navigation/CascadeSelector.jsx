import React, { useEffect, useRef } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';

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
        className={`w-full min-h-[56px] px-3.5 py-2 rounded-lg border text-left cursor-pointer touch-manipulation transition-colors disabled:opacity-50 disabled:cursor-default ${
          open ? 'bg-white border-[#F06414] shadow-[0_0_0_3px_rgba(240,100,20,0.15)]' : 'bg-white border-[#C9D1D9] hover:border-[#102A43]'
        }`}
      >
        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5B6570]">{label}</span>
        <span className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-bold text-[#102A43] truncate">{value}</span>
          <ChevronDown className={`w-5 h-5 shrink-0 text-[#F06414] transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {open && (
        <div role="listbox" aria-label={label} className="absolute z-30 mt-1.5 left-0 right-0 sm:right-auto sm:min-w-[300px] max-h-[340px] overflow-y-auto bg-white border border-[#DFE3E8] rounded-lg shadow-[0_12px_32px_rgba(16,42,67,0.18)] py-1.5">
          {options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              role="option"
              aria-selected={Boolean(opt.selected)}
              onClick={() => { setOpenId(null); opt.onSelect(); }}
              className={`w-full min-h-[52px] px-3.5 py-2 flex items-center gap-2.5 text-left cursor-pointer touch-manipulation ${
                opt.selected ? 'bg-[#FFF3EC]' : 'hover:bg-[#F7F9FB]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${opt.selected ? 'bg-[#F06414] text-white' : 'border border-[#C9D1D9] text-transparent'}`}>
                <Check className="w-3.5 h-3.5" />
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-sm truncate ${opt.selected ? 'font-bold text-[#102A43]' : 'font-semibold text-[#1C2733]'}`}>{opt.label}</span>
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
    <div className="flex items-center gap-2 flex-wrap rounded-lg border border-[#DFE3E8] bg-[#F7F9FB] px-3.5 py-2.5" aria-label="Your selection">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6570]">Selected</span>
      {visible.map((step, i) => (
        <React.Fragment key={`${step}-${i}`}>
          {i > 0 && <ChevronRight className="w-4 h-4 text-[#F06414] shrink-0" aria-hidden="true" />}
          <span className={`text-sm truncate ${i === visible.length - 1 ? 'font-extrabold text-[#102A43]' : 'font-semibold text-[#5B6570]'}`}>{step}</span>
        </React.Fragment>
      ))}
      {onChange && (
        <button
          type="button"
          onClick={onChange}
          className="ml-auto min-h-[36px] px-3 rounded-lg border border-[#C9D1D9] bg-white text-[13px] font-bold text-[#102A43] hover:border-[#F06414] cursor-pointer touch-manipulation"
        >
          {changeLabel}
        </button>
      )}
    </div>
  );
}
