import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { NAV_EXAMS, examSubSections } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

// Dropdown-selector style exam picker (like a select box): button shows
// the current exam with a chevron; clicking opens a dropdown list of the
// 6 exams with a tick on the selected one. Selecting an exam scopes the
// whole site to it (saved goal) and the panel then shows that exam's
// sections, so the next tap goes straight to its tests/notes/etc.
//
// 'All Exams' is offered as a browse entry only, not as the saved goal:
// site scoping (header, bottom nav, homepage, mock-test routing) resolves
// the saved goal to one specific exam and falls back to RRB ALP for an
// unrecognised goal, so persisting 'All Exams' would silently scope the
// site to ALP. Browsing all exams therefore goes to the all-exams page and
// leaves the selected exam unchanged; Explore offers the grouped
// all-exams material view.
export default function ExamSelector({
  selectedExam,
  onSelectGoal,
  onNavigate,
  variant = 'desktop',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const mobile = variant === 'mobile';

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const sections = examSubSections(selectedExam, {
    testCountLabel: TEST_COUNT_LABEL,
    pyqCountLabel: PYQ_COUNT_LABEL,
  });

  return (
    <div ref={rootRef} className={`relative ${mobile ? 'w-full' : 'shrink-0'}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select Exam. Currently selected: ${selectedExam.label}`}
        className={
          mobile
            ? `w-full min-h-[52px] px-3.5 py-2 rounded-lg border flex items-center justify-between gap-3 cursor-pointer touch-manipulation text-left transition-colors ${
                open ? 'bg-white border-[#F06414]' : 'bg-[#16324F] border-white/25 hover:border-white/50'
              }`
            : `min-h-[48px] px-3 py-1.5 rounded-lg border flex items-center gap-2.5 cursor-pointer touch-manipulation text-left transition-colors ${
                open ? 'bg-white border-[#F06414]' : 'bg-[#16324F] border-white/25 hover:border-white/50'
              }`
        }
      >
        <span className="min-w-0">
          <span
            className={`text-[9.5px] font-bold uppercase tracking-wider leading-none ${mobile ? 'block' : 'hidden xl:block'} ${
              open ? 'text-[#C24E0A]' : 'text-slate-400'
            }`}
          >
            Select Exam
          </span>
          <span
            className={`block font-extrabold leading-tight truncate ${
              mobile ? 'text-[16px]' : 'text-[13px] xl:text-[14px]'
            } ${open ? 'text-[#102A43]' : 'text-white'}`}
          >
            {selectedExam.label}
          </span>
        </span>
        <span
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
            open ? 'bg-[#F06414] text-white' : 'bg-white/10 text-slate-200'
          }`}
        >
          <ChevronDown
            className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 rounded-lg bg-white border border-[#DFE3E8] shadow-[0_16px_40px_rgba(16,42,67,0.25)] overflow-hidden ${
            mobile ? 'left-0 right-0' : 'left-0 w-[340px]'
          }`}
        >
          <div className="max-h-[calc(100svh-9rem)] overflow-y-auto">
            <div className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">
              Select Exam
            </div>
            <div role="listbox" aria-label="Select Exam" className="px-2 pb-2">
              <button
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.({ tab: 'syllabus' });
                }}
                className="w-full min-h-[52px] px-3 py-2 rounded-md flex items-center gap-3 text-left cursor-pointer touch-manipulation transition-colors hover:bg-[#F7F9FB]"
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-bold leading-snug text-[#102A43]">
                    All Exams
                  </span>
                  <span className="block text-[12.5px] text-[#5B6570] leading-snug truncate">
                    Browse every exam — your selected exam stays unchanged
                  </span>
                </span>
                <ChevronRight className="w-[18px] h-[18px] text-[#98A2AD] shrink-0" aria-hidden="true" />
              </button>
              {NAV_EXAMS.map((exam) => {
                const selected = exam.id === selectedExam.id;
                return (
                  <button
                    key={exam.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => onSelectGoal?.(exam.goal)}
                    className={`w-full min-h-[52px] px-3 py-2 rounded-md flex items-center gap-3 text-left cursor-pointer touch-manipulation transition-colors ${
                      selected ? 'bg-[#FFF3EC]' : 'hover:bg-[#F7F9FB]'
                    }`}
                  >
                    <span className="flex-1 min-w-0">
                      <span
                        className={`block text-[15px] font-bold leading-snug ${
                          selected ? 'text-[#C24E0A]' : 'text-[#102A43]'
                        }`}
                      >
                        {exam.label}
                      </span>
                      <span className="block text-[12.5px] text-[#5B6570] leading-snug truncate">
                        {exam.sub}
                      </span>
                    </span>
                    {selected && (
                      <span className="w-6 h-6 rounded-full bg-[#F06414] flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 text-white" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#DFE3E8] bg-[#F7F9FB] px-2 py-2">
              <div className="px-2 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">
                {`${selectedExam.label} Sections`}
              </div>
              {sections.map((it) => (
                <button
                  key={`${it.label}-${it.action.tab}-${it.action.hubMode || ''}`}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.(it.action);
                  }}
                  className="w-full min-h-[48px] px-3 py-2 rounded-md flex items-center gap-3 text-left hover:bg-white cursor-pointer touch-manipulation transition-colors"
                >
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="text-[14.5px] font-bold text-[#1C2733] leading-snug">
                        {it.label}
                      </span>
                      {it.badge && (
                        <span className="px-1.5 py-0.5 rounded bg-[#F06414] text-white text-[9px] font-bold leading-none">
                          {it.badge}
                        </span>
                      )}
                    </span>
                    <span className="block text-[12.5px] text-[#5B6570] leading-snug truncate">
                      {it.sub}
                    </span>
                  </span>
                  <ChevronRight className="w-[18px] h-[18px] text-[#98A2AD] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
