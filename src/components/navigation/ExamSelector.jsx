import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { NAV_EXAMS, examSubSections } from './navData';
import { StepOptions, StepPathBar } from './CascadeSelector';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

// 'All Exams' is a browse entry only, not the saved goal: site scoping
// (header, bottom nav, homepage, mock-test routing) resolves the saved
// goal to one specific exam and falls back to RRB ALP for an unrecognised
// goal, so persisting 'All Exams' would silently scope the site to ALP.
// Its Step 2 therefore shows the all-exams sections and leaves the
// selected exam unchanged.
const ALL_EXAMS = { id: 'all', label: 'All Exams' };
const ALL_EXAMS_SECTIONS = [
  { label: 'Syllabus & Vacancies', sub: 'Pattern, stages & CEN notices', action: { tab: 'syllabus' } },
  { label: 'All 21 RRB Zones', sub: 'Zone portals, mocks & cutoffs', action: { tab: 'rrb' } },
  { label: 'Admit Card & Result Links', sub: 'All 21 RRB official portals', action: { tab: 'tools/rrb-admit-card-links' }, badge: 'FREE' },
  { label: 'Cutoff Estimates', sub: 'NTPC, ALP, Group D, Technician', action: { tab: 'rrb-ntpc-cutoff' } },
  { label: '30-Day Study Plans', sub: 'NTPC & ALP day-by-day plan', action: { tab: 'study-plan/rrb-ntpc' } },
];

// Header exam picker as a step-by-step flow — only one step is visible at
// a time. Step 1: exam options only (tick on the current exam, path bar
// shows it). Choosing an exam hides the exam list and Step 2 shows only
// that exam's sections, with a Back / Change path bar on top. Choosing a
// section navigates and closes. Reopening always starts at Step 1 so the
// student can change exam; the current exam stays ticked there.
export default function ExamSelector({
  selectedExam,
  onSelectGoal,
  onNavigate,
  variant = 'desktop',
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [chosenExam, setChosenExam] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const stepRegionRef = useRef(null);
  const mobile = variant === 'mobile';

  const close = () => {
    setOpen(false);
    setStep(1);
    setChosenExam(null);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) close();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        close();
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

  const toggle = () => {
    if (open) {
      close();
    } else {
      setStep(1);
      setChosenExam(null);
      setOpen(true);
    }
  };

  // Move focus to the new step so keyboard / screen-reader users land on
  // the options that just replaced the previous list.
  const focusStep = () => {
    requestAnimationFrame(() => stepRegionRef.current?.focus({ preventScroll: true }));
  };

  const chooseExam = (exam) => {
    onSelectGoal?.(exam.goal);
    setChosenExam(exam);
    setStep(2);
    focusStep();
  };

  const chooseAllExams = () => {
    setChosenExam(ALL_EXAMS);
    setStep(2);
    focusStep();
  };

  const backToExams = () => {
    setStep(1);
    setChosenExam(null);
    focusStep();
  };

  const sections = !chosenExam
    ? []
    : chosenExam.id === 'all'
      ? ALL_EXAMS_SECTIONS
      : examSubSections(chosenExam, {
          testCountLabel: TEST_COUNT_LABEL,
          pyqCountLabel: PYQ_COUNT_LABEL,
        });

  return (
    <div ref={rootRef} className={`relative ${mobile ? 'w-full' : 'shrink-0'}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select Exam. Currently selected: ${selectedExam.label}`}
        className={
          mobile
            ? `w-full min-h-[46px] px-3 py-1.5 rounded-lg border flex items-center justify-between gap-3 cursor-pointer touch-manipulation text-left transition-colors ${
                open ? 'bg-white dark:bg-[#141822] border-[#C24E0A]' : 'bg-[#16324F] border-white/25 hover:border-white/50'
              }`
            : `min-h-[48px] px-3 py-1.5 rounded-lg border flex items-center gap-2.5 cursor-pointer touch-manipulation text-left transition-colors ${
                open ? 'bg-white dark:bg-[#141822] border-[#C24E0A]' : 'bg-[#16324F] border-white/25 hover:border-white/50'
              }`
        }
      >
        <span className="min-w-0">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider leading-none ${mobile ? 'block' : 'hidden xl:block'} ${
              open ? 'text-[#C24E0A]' : 'text-slate-400'
            }`}
          >
            Select Exam
          </span>
          <span
            className={`block font-extrabold leading-tight truncate ${
              mobile ? 'text-[15px]' : 'text-[13px] xl:text-[14px]'
            } ${open ? 'text-[#102A43]' : 'text-white'}`}
          >
            {selectedExam.label}
          </span>
        </span>
        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
            open ? 'bg-[#C24E0A] text-white' : 'bg-white/10 text-slate-200'
          }`}
        >
          <ChevronDown
            className={`w-[18px] h-[18px] transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-2 rounded-lg bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_16px_40px_rgba(16,42,67,0.25)] overflow-hidden ${
            mobile ? 'left-0 right-0' : 'left-0 w-[340px]'
          }`}
        >
          <div
            ref={stepRegionRef}
            tabIndex={-1}
            aria-label={
              step === 1
                ? 'Step 1 of 2: Select Exam'
                : `Step 2 of 2: ${chosenExam?.label} Sections`
            }
            className="max-h-[calc(100svh-9rem)] overflow-y-auto p-2.5 space-y-2.5 focus:outline-none"
          >
            {step === 1 ? (
              <>
                <StepPathBar
                  steps={[{ label: 'Exam', value: `Current: ${selectedExam.label}` }]}
                />
                <StepOptions
                  label="Select Exam"
                  stepNumber={1}
                  totalSteps={2}
                  options={[
                    {
                      key: 'all',
                      label: 'All Exams',
                      sub: 'Browse every exam — your selected exam stays unchanged',
                      selected: false,
                      onSelect: chooseAllExams,
                    },
                    ...NAV_EXAMS.map((exam) => ({
                      key: exam.id,
                      label: exam.label,
                      sub: exam.sub,
                      selected: exam.id === selectedExam.id,
                      onSelect: () => chooseExam(exam),
                    })),
                  ]}
                />
              </>
            ) : (
              <>
                <StepPathBar
                  steps={[{ label: 'Exam', value: chosenExam.label, onClick: backToExams }]}
                  onBack={backToExams}
                  onChange={backToExams}
                />
                <StepOptions
                  label={`${chosenExam.label} Sections`}
                  stepNumber={2}
                  totalSteps={2}
                  options={sections.map((it) => ({
                    key: `${it.label}-${it.action.tab}-${it.action.hubMode || ''}`,
                    label: it.label,
                    sub: it.sub,
                    // StepOptions has no badge slot; the badge (e.g. FREE)
                    // rides in the right-hand count position instead.
                    count: it.badge || null,
                    selected: false,
                    onSelect: () => {
                      close();
                      onNavigate?.(it.action);
                    },
                  }))}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
