import React, { useEffect, useRef, useState } from 'react';
import {
  X, Search, ChevronDown, ChevronRight, Check, Compass,
  Train, Target, Zap, Shield, Wrench, Cog,
} from 'lucide-react';
import { NAV_EXAMS, buildNavMenus, examFromGoal, examQuickLinks } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

const EXAM_ICONS = { ntpc: Target, alp: Train, groupd: Zap, rpf: Shield, technician: Wrench, je: Cog };

// Full-screen Explore selector (mobile-first, also works on desktop):
// search at top, exam selector first, everything for the
// chosen exam, then big accordion sections for Tests / Notes / PYQ / Tools.
export default function ExploreSheet({
  open,
  onClose,
  onNavigate,
  onOpenSearch,
  selectedGoal,
  onSelectExamGoal,
  lang = 'hi',
}) {
  const hi = lang !== 'en';
  const [openSection, setOpenSection] = useState('tests');
  const closeRef = useRef(null);
  const exam = examFromGoal(selectedGoal);
  const menus = buildNavMenus({ testCountLabel: TEST_COUNT_LABEL, pyqCountLabel: PYQ_COUNT_LABEL })
    .filter((m) => m.id !== 'exams');

  useEffect(() => {
    if (!open) return undefined;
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

  const Row = ({ it }) => (
    <button
      type="button"
      onClick={() => go(it.action)}
      className="w-full min-h-[56px] px-4 py-3 flex items-center gap-3 text-left bg-white hover:bg-[#FFF3EC] active:bg-[#FFF3EC] border border-[#DFE3E8] rounded-lg cursor-pointer touch-manipulation"
    >
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-[16px] font-bold text-[#1C2733] leading-snug">{hi ? it.labelHi : it.label}</span>
          {it.badge && (
            <span className="px-1.5 py-0.5 rounded bg-[#F06414] text-white text-[10px] font-bold leading-none">{it.badge}</span>
          )}
        </span>
        <span className="block text-[13.5px] text-[#5B6570] leading-snug mt-0.5">{hi ? it.subHi : it.sub}</span>
      </span>
      <ChevronRight className="w-5 h-5 text-[#98A2AD] shrink-0" aria-hidden="true" />
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-[var(--rp-z-drawer,60)] bg-[#F7F8F9] flex flex-col print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={hi ? 'सभी विकल्प — अध्ययन सामग्री खोजें' : 'All options — find study material'}
    >
      {/* Header */}
      <div className="bg-[#102A43] text-white px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-4 shrink-0">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 rounded-lg bg-[#F06414] flex items-center justify-center shrink-0">
                <Compass className="w-5.5 h-5.5 text-white" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[19px] font-extrabold leading-tight">
                  {hi ? 'अध्ययन विकल्प' : 'Study Options'}
                </div>
                <div className="text-[13px] text-slate-300 leading-tight">
                  {hi ? 'मॉक टेस्ट, नोट्स, PYQ व उपकरण — सभी एक ही स्थान पर' : 'Mock tests, notes, PYQs and tools — all in one place'}
                </div>
              </div>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={hi ? 'बंद करें' : 'Close'}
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
              {hi ? 'खोजें: मॉक टेस्ट, नोट्स, अध्याय, उपकरण…' : 'Search mock tests, notes, chapters and tools…'}
            </span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto space-y-7">
          {/* 1. Exam selector */}
          <section aria-label={hi ? 'अपनी परीक्षा चुनें' : 'Choose your exam'}>
            <h2 className="text-[17px] font-extrabold text-[#102A43] mb-1">
              {hi ? '1. अपनी परीक्षा चुनें' : '1. Choose Your Exam'}
            </h2>
            <p className="text-[13.5px] text-[#5B6570] mb-3">
              {hi
                ? 'आपका चयन सहेजा जाएगा — मॉक टेस्ट व लिंक उसी परीक्षा के अनुसार दिखेंगे।'
                : 'Your selection is saved — tests and links will match your exam.'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {NAV_EXAMS.map((e) => {
                const Icon = EXAM_ICONS[e.id] || Train;
                const selected = e.id === exam.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectExamGoal?.(e.goal)}
                    className={`relative min-h-[72px] px-3 py-3 rounded-lg border-2 text-left cursor-pointer touch-manipulation transition-colors ${
                      selected
                        ? 'bg-[#102A43] border-[#102A43] text-white'
                        : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:border-[#F06414]'
                    }`}
                  >
                    {selected && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#F06414] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                      </span>
                    )}
                    <Icon className={`w-5 h-5 mb-1.5 ${selected ? 'text-[#FF9E5E]' : 'text-[#F06414]'}`} aria-hidden="true" />
                    <span className="block text-[15.5px] font-extrabold leading-tight">{hi ? e.labelHi : e.label}</span>
                    <span className={`block text-[12px] leading-tight mt-0.5 ${selected ? 'text-slate-300' : 'text-[#5B6570]'}`}>
                      {hi ? e.subHi : e.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Everything for chosen exam */}
          <section aria-label={hi ? `${exam.labelHi} के लिए सभी सामग्री` : `All material for ${exam.label}`}>
            <h2 className="text-[17px] font-extrabold text-[#102A43] mb-3">
              {hi ? `2. ${exam.labelHi} के लिए सभी सामग्री` : `2. All Material for ${exam.label}`}
            </h2>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {examQuickLinks(exam).map((it) => (
                <Row key={`${it.label}-${it.action.tab}`} it={it} />
              ))}
            </div>
          </section>

          {/* 3. Accordion sections */}
          <section aria-label={hi ? 'सभी विकल्प' : 'All options'}>
            <h2 className="text-[17px] font-extrabold text-[#102A43] mb-3">
              {hi ? '3. अन्य विकल्प चुनें' : '3. Choose from Other Options'}
            </h2>
            <div className="space-y-2.5">
              {menus.map((menu) => {
                const expanded = openSection === menu.id;
                return (
                  <div key={menu.id} className="bg-white border border-[#DFE3E8] rounded-lg overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenSection(expanded ? null : menu.id)}
                      className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 cursor-pointer touch-manipulation"
                    >
                      <span className="text-[17px] font-extrabold text-[#102A43]">
                        {hi ? menu.labelHi : menu.label}
                      </span>
                      <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${expanded ? 'bg-[#F06414] text-white' : 'bg-[#FFF3EC] text-[#C24E0A]'}`}>
                        <ChevronDown className={`w-5 h-5 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                      </span>
                    </button>
                    {expanded && (
                      <div className="px-3 pb-3 space-y-4">
                        {menu.columns.map((col) => (
                          <div key={col.heading}>
                            <div className="px-1 pb-2 text-[12px] font-bold uppercase tracking-wider text-[#5B6570]">
                              {hi ? col.headingHi : col.heading}
                            </div>
                            <div className="grid sm:grid-cols-2 gap-2">
                              {col.items.map((it) => (
                                <Row key={`${it.label}-${it.action.tab}-${it.action.search || ''}-${it.action.hubMode || ''}`} it={it} />
                              ))}
                            </div>
                          </div>
                        ))}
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
