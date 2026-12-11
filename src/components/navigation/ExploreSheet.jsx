import React, { useEffect, useRef, useState } from 'react';
import {
  X, Search, ChevronDown, ChevronRight, Check, Compass,
  Train, Target, Zap, Shield, Wrench, Cog, Crown, LogIn,
} from 'lucide-react';
import { NAV_EXAMS, buildNavMenus, examFromGoal, examQuickLinks } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

const EXAM_ICONS = { ntpc: Target, alp: Train, groupd: Zap, rpf: Shield, technician: Wrench, je: Cog };

// Full-screen Explore selector — the single mobile discovery surface
// (no duplicate hamburger). Search first, then dropdown selectors:
// a full-width "Select Exam" dropdown (tick on the chosen exam), all
// material for that exam, utility rows (Pass Pro / Login), and section
// dropdown-selector rows (Exams / Test Series / Notes / PYQ / Tools /
// More) that expand to nested rail rows, which expand to sub-sections.
export default function ExploreSheet({
  open,
  onClose,
  onNavigate,
  onOpenSearch,
  selectedGoal,
  onSelectExamGoal,
  user = null,
  onOpenAuth = null,
  onOpenDashboard = null,
}) {
  const [openSection, setOpenSection] = useState(null);
  const [openRailKey, setOpenRailKey] = useState(null);
  const [examDropdownOpen, setExamDropdownOpen] = useState(false);
  // 'All Exams' is a local browsing choice in this sheet only: it shows every
  // exam's material grouped by exam without overwriting the saved selected
  // exam (site scoping always needs one specific exam). Choosing a specific
  // exam, or following a link for another exam, updates the saved exam.
  const [browseAllExams, setBrowseAllExams] = useState(false);
  const closeRef = useRef(null);
  const materialHeadingRef = useRef(null);
  const bodyRef = useRef(null);
  const exam = examFromGoal(selectedGoal);
  const menus = buildNavMenus({ testCountLabel: TEST_COUNT_LABEL, pyqCountLabel: PYQ_COUNT_LABEL });

  useEffect(() => {
    if (!open) return undefined;
    setOpenSection(null);
    setOpenRailKey(null);
    setExamDropdownOpen(false);
    setBrowseAllExams(false);
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open, onClose]);

  if (!open) return null;

  const go = (action) => {
    onClose();
    onNavigate(action);
  };

  // After choosing an exam, bring its material into view and move focus
  // there so the next tap is obvious (also for screen-reader users).
  const chooseExam = (e) => {
    onSelectExamGoal?.(e.goal);
    setBrowseAllExams(false);
    setExamDropdownOpen(false);
    requestAnimationFrame(() => {
      materialHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      materialHeadingRef.current?.focus({ preventScroll: true });
    });
  };

  const chooseAllExams = () => {
    setBrowseAllExams(true);
    setExamDropdownOpen(false);
    requestAnimationFrame(() => {
      materialHeadingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      materialHeadingRef.current?.focus({ preventScroll: true });
    });
  };

  const Row = ({ it }) => (
    <button
      type="button"
      onClick={() => go(it.action)}
      className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left bg-white hover:bg-[#FFF3EC] active:bg-[#FFF3EC] border border-[#DFE3E8] rounded-lg cursor-pointer touch-manipulation"
    >
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-[16px] font-bold text-[#1C2733] leading-snug">{it.label}</span>
          {it.badge && (
            <span className="px-1.5 py-0.5 rounded bg-[#F06414] text-white text-[10px] font-bold leading-none">{it.badge}</span>
          )}
        </span>
        <span className="block text-[13.5px] text-[#5B6570] leading-snug mt-0.5">{it.sub}</span>
      </span>
      <ChevronRight className="w-5 h-5 text-[#98A2AD] shrink-0" aria-hidden="true" />
    </button>
  );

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
              <span className="w-10 h-10 rounded-lg bg-[#F06414] flex items-center justify-center shrink-0">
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
            className="mt-4 w-full min-h-[52px] px-4 flex items-center gap-3 rounded-lg bg-white text-left cursor-pointer touch-manipulation"
          >
            <Search className="w-5 h-5 text-[#F06414] shrink-0" aria-hidden="true" />
            <span className="text-[15.5px] text-[#5B6570]">
              Search mock tests, notes, chapters and tools…
            </span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div ref={bodyRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto space-y-7">
              {/* 1. Exam dropdown selector (persistent selected exam) */}
              <section aria-label="Select Exam">
                <h2 className="text-[17px] font-extrabold text-[#102A43] mb-1">
                  1. Select Exam
                </h2>
                <p className="text-[13.5px] text-[#5B6570] mb-3">
                  {browseAllExams
                    ? `Showing material for every exam, grouped by exam. Your saved exam stays ${exam.label} until you choose another.`
                    : 'Your selection is saved — tests and links will match your exam. Choose All Exams to browse every exam.'}
                </p>
                <div className={`bg-white border rounded-lg overflow-hidden ${examDropdownOpen ? 'border-[#F06414]' : 'border-[#DFE3E8]'}`}>
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={examDropdownOpen}
                    aria-controls="explore-exam-dropdown"
                    aria-label={`Select Exam. Currently selected: ${browseAllExams ? 'All Exams' : exam.label}`}
                    onClick={() => setExamDropdownOpen((v) => !v)}
                    className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer touch-manipulation"
                  >
                    <span className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#C24E0A] leading-none">
                        Select Exam
                      </span>
                      <span className="block text-[17px] font-extrabold text-[#102A43] leading-tight truncate">
                        {browseAllExams ? 'All Exams' : exam.label}
                      </span>
                    </span>
                    <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${examDropdownOpen ? 'bg-[#F06414] text-white' : 'bg-[#FFF3EC] text-[#C24E0A]'}`}>
                      <ChevronDown className={`w-5 h-5 transition-transform ${examDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </span>
                  </button>
                  {examDropdownOpen && (
                    <div id="explore-exam-dropdown" role="listbox" aria-label="Select Exam" className="border-t border-[#DFE3E8] px-2 py-2">
                      <button
                        type="button"
                        role="option"
                        aria-selected={browseAllExams}
                        onClick={chooseAllExams}
                        className={`w-full min-h-[56px] px-3 py-2.5 rounded-md flex items-center gap-3 text-left cursor-pointer touch-manipulation ${browseAllExams ? 'bg-[#FFF3EC]' : 'hover:bg-[#F7F9FB]'}`}
                      >
                        <Compass className="w-5 h-5 text-[#F06414] shrink-0" aria-hidden="true" />
                        <span className="flex-1 min-w-0">
                          <span className={`block text-[16px] font-bold leading-snug ${browseAllExams ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>
                            All Exams
                          </span>
                          <span className="block text-[12.5px] text-[#5B6570] leading-snug truncate">
                            Material for every exam, grouped by exam
                          </span>
                        </span>
                        {browseAllExams && (
                          <span className="w-6 h-6 rounded-full bg-[#F06414] flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 text-white" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                      {NAV_EXAMS.map((e) => {
                        const Icon = EXAM_ICONS[e.id] || Train;
                        const selected = !browseAllExams && e.id === exam.id;
                        return (
                          <button
                            key={e.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => chooseExam(e)}
                            className={`w-full min-h-[56px] px-3 py-2.5 rounded-md flex items-center gap-3 text-left cursor-pointer touch-manipulation ${selected ? 'bg-[#FFF3EC]' : 'hover:bg-[#F7F9FB]'}`}
                          >
                            <Icon className="w-5 h-5 text-[#F06414] shrink-0" aria-hidden="true" />
                            <span className="flex-1 min-w-0">
                              <span className={`block text-[16px] font-bold leading-snug ${selected ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>
                                {e.label}
                              </span>
                              <span className="block text-[12.5px] text-[#5B6570] leading-snug truncate">{e.sub}</span>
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
                  )}
                </div>
              </section>

              {/* 2. Everything for chosen exam, or every exam grouped */}
              <section aria-label={browseAllExams ? 'All Material for All Exams' : `All Material for ${exam.label}`}>
                <h2
                  ref={materialHeadingRef}
                  tabIndex={-1}
                  className="text-[17px] font-extrabold text-[#102A43] mb-3 scroll-mt-4 focus:outline-none"
                >
                  {browseAllExams ? '2. All Material for All Exams' : `2. All Material for ${exam.label}`}
                </h2>
                {browseAllExams ? (
                  <div className="space-y-6">
                    {NAV_EXAMS.map((e) => (
                      <div key={e.id}>
                        <h3 className="text-[15.5px] font-extrabold text-[#102A43] leading-snug">
                          {e.label}
                        </h3>
                        <p className="text-[13px] text-[#5B6570] leading-snug mb-2.5">{e.sub}</p>
                        <div className="grid sm:grid-cols-2 gap-2.5">
                          {examQuickLinks(e).map((it) => (
                            <Row key={`${e.id}-${it.label}-${it.action.tab}-${it.action.hubMode || ''}`} it={it} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {examQuickLinks(exam).map((it) => (
                      <Row key={`${it.label}-${it.action.tab}-${it.action.hubMode || ''}`} it={it} />
                    ))}
                  </div>
                )}
              </section>

              {/* Utility rows: pricing + account always visible */}
              <section aria-label="Plans and account">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => go({ tab: 'pricing' })}
                    className="min-h-[56px] px-4 py-3 flex items-center gap-3 text-left bg-[#102A43] text-white rounded-lg cursor-pointer touch-manipulation"
                  >
                    <Crown className="w-5 h-5 text-[#FF9E5E] shrink-0" aria-hidden="true" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[16px] font-bold leading-snug">Pass Pro</span>
                      <span className="block text-[13px] text-slate-300 leading-snug">Plans &amp; pricing — ₹49/year</span>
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
                    className="min-h-[56px] px-4 py-3 flex items-center gap-3 text-left bg-white border border-[#DFE3E8] rounded-lg cursor-pointer touch-manipulation"
                  >
                    <LogIn className="w-5 h-5 text-[#F06414] shrink-0" aria-hidden="true" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[16px] font-bold text-[#1C2733] leading-snug">
                        {user ? 'My Dashboard' : 'Login / Sign Up'}
                      </span>
                      <span className="block text-[13px] text-[#5B6570] leading-snug">
                        {user ? 'Progress, streak and saved tests' : 'Free account — save progress and results'}
                      </span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-[#98A2AD] shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </section>

              {/* 3. Section dropdown selectors: section -> rail -> sub-sections */}
              <section aria-label="Browse by Section">
                <h2 className="text-[17px] font-extrabold text-[#102A43] mb-3">
                  3. Browse by Section
                </h2>
                <div className="space-y-2.5">
                  {menus.map((menu) => {
                    const expanded = openSection === menu.id;
                    return (
                      <div key={menu.id} className={`bg-white border rounded-lg overflow-hidden ${expanded ? 'border-[#F06414]' : 'border-[#DFE3E8]'}`}>
                        <button
                          type="button"
                          aria-haspopup="true"
                          aria-expanded={expanded}
                          aria-controls={`explore-section-${menu.id}`}
                          onClick={() => {
                            setOpenSection(expanded ? null : menu.id);
                            setOpenRailKey(null);
                          }}
                          className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer touch-manipulation"
                        >
                          <span className="text-[17px] font-extrabold text-[#102A43]">{menu.label}</span>
                          <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${expanded ? 'bg-[#F06414] text-white' : 'bg-[#FFF3EC] text-[#C24E0A]'}`}>
                            <ChevronDown className={`w-5 h-5 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                          </span>
                        </button>
                        {expanded && (
                          <div id={`explore-section-${menu.id}`} className="border-t border-[#DFE3E8] px-3 py-3 space-y-2">
                            {menu.rail.map((r) => {
                              const railKey = `${menu.id}:${r.id}`;
                              const railOpen = openRailKey === railKey;
                              return (
                                <div key={r.id} className={`border rounded-lg overflow-hidden ${railOpen ? 'border-[#F06414] bg-white' : 'border-[#DFE3E8] bg-[#F7F9FB]'}`}>
                                  <button
                                    type="button"
                                    aria-haspopup="true"
                                    aria-expanded={railOpen}
                                    aria-controls={`explore-rail-${menu.id}-${r.id}`}
                                    aria-label={`${r.label} — ${railOpen ? 'hide' : 'show'} sub-sections`}
                                    onClick={() => setOpenRailKey(railOpen ? null : railKey)}
                                    className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left cursor-pointer touch-manipulation"
                                  >
                                    <span className="flex-1 min-w-0">
                                      <span className="flex items-center gap-2">
                                        <span className={`text-[15.5px] font-bold leading-snug ${railOpen ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>{r.label}</span>
                                        {r.badge && (
                                          <span className="px-1.5 py-0.5 rounded bg-[#EEF2F6] text-[#5B6570] text-[9px] font-bold leading-none">{r.badge}</span>
                                        )}
                                      </span>
                                      <span className="block text-[12.5px] text-[#5B6570] leading-snug mt-0.5">{r.sub}</span>
                                    </span>
                                    {railOpen ? (
                                      <span className="w-6 h-6 rounded-full bg-[#F06414] flex items-center justify-center shrink-0">
                                        <Check className="w-4 h-4 text-white" aria-hidden="true" />
                                      </span>
                                    ) : (
                                      <ChevronDown className="w-5 h-5 text-[#98A2AD] shrink-0" aria-hidden="true" />
                                    )}
                                  </button>
                                  {railOpen && (
                                    <div id={`explore-rail-${menu.id}-${r.id}`} className="border-t border-[#DFE3E8] px-3 py-3 grid sm:grid-cols-2 gap-2.5">
                                      {r.items.map((it) => (
                                        <Row key={`${it.label}-${it.action.tab}-${it.action.search || ''}-${it.action.hubMode || ''}`} it={it} />
                                      ))}
                                      {r.action && (
                                        <button
                                          type="button"
                                          onClick={() => go(r.action)}
                                          className="sm:col-span-2 w-full min-h-[52px] rounded-lg bg-[#102A43] text-white text-[15px] font-bold cursor-pointer touch-manipulation"
                                        >
                                          {`View all — ${r.label}`}
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
        </div>
      </div>
    </div>
  );
}
