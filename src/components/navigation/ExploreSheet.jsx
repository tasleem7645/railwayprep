import React, { useEffect, useRef, useState } from 'react';
import { X, Search, ChevronRight, Compass, Crown, LogIn } from 'lucide-react';
import { NAV_EXAMS, NAV_SSC_EXAMS, buildNavMenus, examFromGoal, examSubSections, sscExamSubSections } from './navData';
import { examById, prefIdToBoard, prefIdToMockExamKey } from '../../utils/examPreferences';
import { StepOptions, StepPathBar } from './CascadeSelector';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

// Full-screen Explore selector — the single mobile discovery surface
// (no duplicate hamburger). Search first, then a step-by-step flow with
// only one step visible at a time:
//   Step 1: Select Exam — 'Railway Exams' group (incl. All Railway Exams,
//   tick on the current exam) and a separate labeled 'SSC Exams' group
//   Step 2: only that exam's sections / categories (exam list hidden)
//   Step 3: only the chosen category's sub-items
// A path bar (Back / Change, tappable path items) sits on top of Steps 2
// and 3. Pass Pro / Login stay in a footer that is always accessible.
//
// 'All Railway Exams' is a local browsing choice in this sheet only:
// Step 2 then offers each Railway exam's material as its own category
// plus every section, without overwriting the saved selected exam (site
// scoping always needs one specific exam). Choosing a specific Railway
// exam, or following a link for another exam, updates the saved exam.
// SSC exams are a separate labeled group and open their own landing page
// directly — they never overwrite the saved Railway exam.
export default function ExploreSheet({
  open,
  onClose,
  onNavigate,
  onOpenSearch,
  selectedGoal,
  examPreferences = [],
  onSelectExamGoal,
  user = null,
  onOpenAuth = null,
  onOpenDashboard = null,
}) {
  const [step, setStep] = useState(1);
  // 'all' for All Railway Exams, an exam id (Railway OR SSC) for a specific exam.
  const [chosenExamId, setChosenExamId] = useState(null);
  const [chosenBoard, setChosenBoard] = useState('railway');
  const [category, setCategory] = useState(null);
  const closeRef = useRef(null);
  const bodyRef = useRef(null);
  const stepRegionRef = useRef(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const exam = examFromGoal(selectedGoal);
  const browseAllExams = chosenExamId === 'all';
  const chosenExam = browseAllExams
    ? null
    : chosenBoard === 'ssc'
      ? NAV_SSC_EXAMS.find((e) => e.id === chosenExamId) || null
      : NAV_EXAMS.find((e) => e.id === chosenExamId) || null;
  const chosenLabel = browseAllExams ? 'All Railway Exams' : chosenExam?.label;

  const pinnedPrefOptions = (Array.isArray(examPreferences) ? examPreferences : [])
    .map((pid) => {
      const meta = examById(pid);
      if (!meta) return null;
      const board = prefIdToBoard(pid);
      const mockKey = prefIdToMockExamKey(pid);
      return { pid, meta, board, mockKey };
    })
    .filter(Boolean);

  useEffect(() => {
    // Reset to Step 1 only when the sheet actually opens. The parent
    // passes an inline onClose, so keying the reset off callback identity
    // would bounce the student back to Step 1 whenever choosing an exam
    // re-renders the parent.
    if (open && !wasOpenRef.current) {
      setStep(1);
      setChosenExamId(null);
      setCategory(null);
    }
    wasOpenRef.current = open;
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open]);

  if (!open) return null;

  const go = (action) => {
    onClose();
    onNavigate(action);
  };

  // After moving to a new step, scroll back to the top and move focus to
  // the step region so the next tap (and screen-reader position) is clear.
  const showStep = (nextStep) => {
    setStep(nextStep);
    requestAnimationFrame(() => {
      bodyRef.current?.scrollTo({ top: 0 });
      stepRegionRef.current?.focus({ preventScroll: true });
    });
  };

  const chooseExam = (e) => {
    onSelectExamGoal?.(e.goal);
    setChosenBoard('railway');
    setChosenExamId(e.id);
    setCategory(null);
    showStep(2);
  };

  const chooseSscExam = (e) => {
    // SSC stays separate from saved Railway goal, and opens its own Step 2
    // sections (Mocks / Answer Key / Syllabus) instead of closing abruptly.
    setChosenBoard('ssc');
    setChosenExamId(e.id);
    setCategory(null);
    showStep(2);
  };

  const chooseAllExams = () => {
    setChosenBoard('railway');
    setChosenExamId('all');
    setCategory(null);
    showStep(2);
  };

  const chooseCategory = (cat) => {
    setCategory(cat);
    showStep(3);
  };

  // Step 2 categories: the chosen exam's material first (one category per
  // exam when browsing All Exams), then every browse-by-section category
  // (Test Series / Notes / PYQ / Tools / More rails). The Exams menu is
  // not repeated here — Step 1 already chose the exam.
  const materialItems = (e) =>
    chosenBoard === 'ssc'
      ? [
          { label: `${e.label} — Syllabus & Pattern`, sub: e.sub, action: { tab: e.landing } },
          { label: `${e.label} — Mock Tests`, sub: 'Full, sectional & chapter tests', action: { tab: 'mock-tests', search: e.testSearch } },
          ...sscExamSubSections(e),
        ]
      : [
          { label: `${e.label} — Syllabus & Pattern`, sub: e.sub, action: { tab: e.landing, examId: e.id } },
          ...examSubSections(e, { testCountLabel: TEST_COUNT_LABEL, pyqCountLabel: PYQ_COUNT_LABEL }),
        ];
  const categories = [];
  if (browseAllExams) {
    NAV_EXAMS.forEach((e) => {
      categories.push({
        key: `material-${e.id}`,
        group: 'Railway Exams',
        label: `${e.label} Material`,
        sub: e.sub,
        items: materialItems(e),
        viewAll: null,
      });
    });
  } else if (chosenExam) {
    categories.push({
      key: `material-${chosenExam.id}`,
      group: chosenBoard === 'ssc' ? 'Your SSC Exam' : 'Your Railway Exam',
      label: `All Material for ${chosenExam.label}`,
      sub: chosenBoard === 'ssc'
        ? 'Mock tests, SSC Answer Key checker and syllabus'
        : 'Mock tests, PYQ practice, notes, syllabus and more',
      items: materialItems(chosenExam),
      viewAll: null,
    });
  }
  buildNavMenus({ testCountLabel: TEST_COUNT_LABEL, pyqCountLabel: PYQ_COUNT_LABEL })
    .filter((menu) => menu.id !== 'exams')
    .forEach((menu) => {
      menu.rail.forEach((r) => {
        if (chosenBoard === 'ssc' && chosenExam) {
          const isSscRail = /ssc/i.test(`${r.group || ''} ${r.label || ''} ${r.id || ''}`);
          if (!isSscRail) return;
        }
        categories.push({
          key: `${menu.id}:${r.id}`,
          group: r.group || menu.label,
          label: r.label,
          sub: `${menu.label} · ${r.sub}${r.badge ? ` · ${r.badge}` : ''}`,
          items: r.items,
          viewAll: r.action
            ? { label: `View All — ${r.label}`, sub: `Open the full ${menu.label} section`, action: r.action }
            : null,
        });
      });
    });

  // Labeled groups in menu order (Railway Test Series / SSC Test Series /
  // SSC Tools / ...); consecutive categories with the same group share one
  // heading so Railway and SSC entries never mix in an unlabeled list.
  const categoryGroups = [];
  categories.forEach((cat) => {
    const label = cat.group || 'Sections and Categories';
    const last = categoryGroups[categoryGroups.length - 1];
    if (last && last.label === label) last.cats.push(cat);
    else categoryGroups.push({ label, cats: [cat] });
  });

  const stepHeading =
    step === 1
      ? '1. Select Exam'
      : step === 2
        ? '2. Select Section or Category'
        : `3. ${category?.label || ''}`;
  const stepHelp =
    step === 1
      ? 'Your Railway selection is saved — tests and links will match your exam. Choose All Railway Exams to browse every Railway exam without changing your saved exam. SSC exams are listed separately below.'
      : step === 2
        ? browseAllExams
          ? `Showing material for every Railway exam, grouped by exam, plus all sections (SSC is in its own labeled groups). Your saved exam stays ${exam.label} until you choose another.`
          : `Showing only ${chosenLabel} sections and categories. Use Back or Change to choose a different exam.`
        : 'Choose an item to open it. Use Back to return to sections and categories.';

  return (
    <div
      className="fixed inset-0 z-[var(--rp-z-drawer,60)] bg-[#F7F8F9] flex flex-col print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Explore — find study material"
    >
      {/* Header: search first */}
      <div className="bg-[#102A43] text-white px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-4 shrink-0">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 rounded-lg bg-[#C24E0A] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[19px] font-extrabold leading-tight">Explore</div>
                <div className="text-[13px] text-slate-300 leading-tight">
                  Mock Tests, Notes, PYQ Practice and Tools — All in One Place
                </div>
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer touch-manipulation shrink-0"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => { onClose(); onOpenSearch?.(); }}
            className="mt-4 w-full min-h-[52px] px-4 flex items-center gap-3 rounded-lg bg-white dark:bg-[#141822] text-left cursor-pointer touch-manipulation"
          >
            <Search className="w-5 h-5 text-[#C24E0A] shrink-0" aria-hidden="true" />
            <span className="text-[15.5px] text-[#5B6570]">
              Search mock tests, notes, chapters and tools…
            </span>
          </button>
        </div>
      </div>

      {/* Body: one step at a time */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        <div
          ref={stepRegionRef}
          tabIndex={-1}
          aria-label={`${stepHeading}. Step ${step} of 3`}
          className="max-w-3xl mx-auto space-y-3 focus:outline-none"
        >
          <div>
            <h2 className="text-[17px] font-extrabold text-[#102A43] mb-1">{stepHeading}</h2>
            <p className="text-[13.5px] text-[#5B6570]">{stepHelp}</p>
          </div>

          {step === 1 && (
            <>
              <StepPathBar
                steps={[{
                  label: 'Exam',
                  value: chosenLabel ? `Current: ${chosenLabel}` : pinnedPrefOptions.length ? `My Exams: ${pinnedPrefOptions.length} selected` : `Current: ${exam.label}`,
                }]}
              />
              {pinnedPrefOptions.length > 0 && (
                <StepOptions
                  label="My Target Exams"
                  options={pinnedPrefOptions.map(({ pid, meta, board, mockKey }) => ({
                    key: `pinned-${pid}`,
                    label: meta.label,
                    sub: meta.sub,
                    count: board === 'ssc' ? 'SSC' : board === 'railway' ? 'RRB' : null,
                    selected: true,
                    onSelect: () => {
                      if (mockKey) go({ tab: 'mock-tests', search: `?exam=${mockKey}` });
                      else go({ tab: meta.landing || meta.checker });
                    },
                  }))}
                />
              )}
              <StepOptions
                label="Railway Exams"
                stepNumber={1}
                totalSteps={3}
                options={[
                  {
                    key: 'all',
                    label: 'All Railway Exams',
                    sub: 'Material for every Railway exam, grouped by exam',
                    selected: browseAllExams,
                    onSelect: chooseAllExams,
                  },
                  ...NAV_EXAMS.map((e) => ({
                    key: e.id,
                    label: e.label,
                    sub: e.sub,
                    selected: chosenExamId ? chosenExamId === e.id : e.id === exam.id,
                    onSelect: () => chooseExam(e),
                  })),
                ]}
              />
              <StepOptions
                label="SSC Exams"
                options={NAV_SSC_EXAMS.map((e) => ({
                  key: e.id,
                  label: e.label,
                  sub: e.sub,
                  selected: false,
                  onSelect: () => chooseSscExam(e),
                }))}
              />
            </>
          )}

          {step === 2 && (
            <>
              <StepPathBar
                steps={[{ label: 'Exam', value: chosenLabel, onClick: () => showStep(1) }]}
                onBack={() => showStep(1)}
                onChange={() => showStep(1)}
              />
              {categoryGroups.map((grp, gi) => (
                <StepOptions
                  key={`${grp.label}-${gi}`}
                  label={grp.label}
                  stepNumber={gi === 0 ? 2 : null}
                  totalSteps={gi === 0 ? 3 : null}
                  options={grp.cats.map((cat) => ({
                    key: cat.key,
                    label: cat.label,
                    sub: cat.sub,
                    count: `${cat.items.length} links`,
                    selected: category?.key === cat.key,
                    onSelect: () => chooseCategory(cat),
                  }))}
                />
              ))}
            </>
          )}

          {step === 3 && category && (
            <>
              <StepPathBar
                steps={[
                  { label: 'Exam', value: chosenLabel, onClick: () => showStep(1) },
                  { label: 'Category', value: category.label, onClick: () => showStep(2) },
                ]}
                onBack={() => showStep(2)}
                onChange={() => showStep(1)}
              />
              <StepOptions
                label={category.label}
                stepNumber={3}
                totalSteps={3}
                options={[
                  ...category.items.map((it) => ({
                    key: `${it.label}-${it.action.tab}-${it.action.search || ''}-${it.action.hubMode || ''}`,
                    label: it.label,
                    sub: it.sub,
                    // StepOptions has no badge slot; the badge (e.g. FREE)
                    // rides in the right-hand count position instead.
                    count: it.badge || null,
                    selected: false,
                    onSelect: () => go(it.action),
                  })),
                  ...(category.viewAll
                    ? [{
                        key: `view-all-${category.key}`,
                        label: category.viewAll.label,
                        sub: category.viewAll.sub,
                        selected: false,
                        onSelect: () => go(category.viewAll.action),
                      }]
                    : []),
                ]}
              />
            </>
          )}
        </div>
      </div>

      {/* Footer: plans + account always accessible, at every step */}
      <div className="shrink-0 border-t border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto grid grid-cols-2 gap-2.5" role="group" aria-label="Plans and account">
          <button
            type="button"
            onClick={() => go({ tab: 'pricing' })}
            className="min-h-[56px] px-3.5 py-2.5 flex items-center gap-2.5 text-left bg-[#102A43] text-white rounded-lg cursor-pointer touch-manipulation min-w-0"
          >
            <Crown className="w-5 h-5 text-[#FF9E5E] shrink-0" aria-hidden="true" />
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-bold leading-snug">Pass Pro — Pay ₹49</span>
              <span className="block text-[12px] text-slate-300 leading-snug">1 Yr + 6 Months Free</span>
            </span>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              if (user) onOpenDashboard?.();
              else onOpenAuth?.();
            }}
            className="min-h-[56px] px-3.5 py-2.5 flex items-center gap-2.5 text-left bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-lg cursor-pointer touch-manipulation min-w-0"
          >
            <LogIn className="w-5 h-5 text-[#C24E0A] shrink-0" aria-hidden="true" />
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-bold text-[#1C2733] leading-snug">
                {user ? 'My Dashboard' : 'Login / Sign Up'}
              </span>
              <span className="block text-[12px] text-[#5B6570] leading-snug">
                {user ? 'Progress & saved tests' : 'Free account'}
              </span>
            </span>
            <ChevronRight className="w-5 h-5 text-[#98A2AD] shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
