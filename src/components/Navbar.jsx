import React, { useState, useEffect, useRef } from 'react';
import {
  Crown, Search, ChevronDown, ChevronRight,
  Flame, LogIn, Smartphone, Timer, Sun, Moon,
} from 'lucide-react';
import { RAILWAY_EXAM_GOALS } from '../config/monetizationConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';
import { buildNavMenus, examFromGoal } from './navigation/navData';

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenPassPro,
  onStartMock,
  onOpenMistakes,
  onOpenPdfModal,
  selectedLang,
  setSelectedLang,
  selectedGoal = 'RRB ALP (Loco Pilot 2026)',
  onSelectGoal,
  user = null,
  profile = null,
  hasPassPro = false,
  studyStreak = null,
  onOpenAuth,
  onOpenDashboard,
  canInstallApp = false,
  onInstallApp,
  onToggleFocusTimer = null,
  theme = 'dark',
  onToggleTheme = null,
  onOpenSearch = null,
  onNavigate = null,
  onOpenExplore = null,
}) {
  const [goalDropdownOpen, setGoalDropdownOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [activeRailId, setActiveRailId] = useState(null);
  const goalRef = useRef(null);
  const menuTimerRef = useRef(null);
  const menuTriggerRefs = useRef({});
  const menuPanelRefs = useRef({});

  const selectedExam = examFromGoal(selectedGoal);
  const menus = buildNavMenus({ testCountLabel: TEST_COUNT_LABEL, pyqCountLabel: PYQ_COUNT_LABEL });

  // Clicking a top-level menu navigates to its section landing (hover /
  // focus only opens the mega-menu), so hover and click never fight.
  const menuLanding = (menu) => {
    switch (menu.id) {
      case 'exams': return { tab: selectedExam.landing, examId: selectedExam.id };
      case 'tests': return selectedExam.testSearch
        ? { tab: 'mock-tests', search: selectedExam.testSearch, examId: selectedExam.id }
        : { tab: selectedExam.landing, examId: selectedExam.id };
      case 'notes': return { tab: 'super-coaching', hubMode: 'home' };
      case 'pyq': return { tab: 'pyq-explorer', search: '' };
      case 'tools': return { tab: 'tools' };
      default: return { tab: 'pricing' };
    }
  };

  const defaultRailId = (menu) => {
    if (menu.id === 'exams') return selectedExam.id;
    if (menu.id === 'tests') {
      const track = { ntpc: 'ntpc-grad', alp: 'alp', groupd: 'groupd', technician: 'tech3' }[selectedExam.id];
      return track || 'all-tests';
    }
    return menu.rail[0]?.id;
  };

  const openMenu = (menu) => {
    clearTimeout(menuTimerRef.current);
    setOpenMenuId(menu.id);
    setActiveRailId((cur) => (menu.rail.some((r) => r.id === cur) ? cur : defaultRailId(menu)));
  };
  const scheduleOpen = (menu) => {
    clearTimeout(menuTimerRef.current);
    menuTimerRef.current = setTimeout(() => openMenu(menu), 120);
  };
  const scheduleClose = () => {
    clearTimeout(menuTimerRef.current);
    menuTimerRef.current = setTimeout(() => setOpenMenuId(null), 180);
  };
  const closeMenu = (refocusId = null) => {
    clearTimeout(menuTimerRef.current);
    setOpenMenuId(null);
    if (refocusId) menuTriggerRefs.current[refocusId]?.focus();
  };
  const goAction = (action) => {
    closeMenu();
    if (onNavigate) onNavigate(action);
    else handleNav(action.tab);
  };

  // Arrow-key movement inside an open mega-menu panel.
  const onPanelKeyDown = (menu) => (e) => {
    const panel = menuPanelRefs.current[menu.id];
    if (!panel) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(menu.id); return; }
    const focusables = Array.from(panel.querySelectorAll('[data-menu-focusable]'));
    const idx = focusables.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown'
        ? focusables[(idx + 1) % focusables.length]
        : focusables[(idx - 1 + focusables.length) % focusables.length];
      next?.focus();
    } else if (e.key === 'ArrowRight' && document.activeElement?.dataset.menuRail) {
      e.preventDefault();
      panel.querySelector('[data-menu-item]')?.focus();
    } else if (e.key === 'ArrowLeft' && document.activeElement?.dataset.menuItem) {
      e.preventDefault();
      panel.querySelector('[data-menu-rail][aria-current="true"]')?.focus();
    }
  };

  const GOALS = RAILWAY_EXAM_GOALS;

  useEffect(() => {
    const onDocClick = (e) => {
      
      if (goalDropdownOpen && goalRef.current && !goalRef.current.contains(e.target)) {
        setGoalDropdownOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setGoalDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [goalDropdownOpen]);

  const handleNav = (tab) => {
    setActiveTab(tab);
    setGoalDropdownOpen(false);
    setOpenMenuId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoalSelect = (goal) => {
    if (onSelectGoal) onSelectGoal(goal);
    setGoalDropdownOpen(false);
  };

  return (
    <>
      {/* Clean Single-Row Sticky Header with Scroll Elevation & Reading Hairline */}
      <header className="rp-sticky-header rp-navy-chrome sticky top-0 z-[var(--rp-z-header)] print:hidden border-b border-[#0D2238] relative">
        <div
          aria-hidden="true"
          className="rp-scroll-progress pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#F06414]"
        />
        <div className="max-w-7xl mx-auto px-2 min-[430px]:px-2.5 sm:px-5 lg:px-6 xl:px-8">
          <div className="flex items-center justify-between gap-1 min-[430px]:gap-1.5 sm:gap-2 h-16 min-w-0">
            {/* Left: Mobile Drawer Trigger + Brand Identity + Exam Goal Switcher */}
            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0 min-w-0">

              <button
                type="button"
                onClick={() => handleNav('home')}
                aria-label="RailwayPrep PRO — Home"
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className="min-h-[40px] flex items-center gap-1 sm:gap-2 cursor-pointer group shrink-0 text-left"
              >
                <img
                  src="/logo.webp"
                  alt=""
                  aria-hidden="true"
                  width="36"
                  height="36"
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className="w-6 h-6 min-[430px]:w-7 min-[430px]:h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-md object-cover border border-white/25 shadow-sm shrink-0"
                />
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span className="font-display text-[13px] min-[430px]:text-[15px] sm:text-[17px] font-extrabold tracking-tight text-white">
                    RailwayPrep
                  </span>
                  <span className="hidden sm:inline-block text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border border-white/30 text-slate-200 leading-none shrink-0">
                    PRO
                  </span>
                </div>
              </button>

              {/* Desktop Exam Goal Switcher */}
              <div ref={goalRef} className="relative hidden 2xl:block ml-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setGoalDropdownOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={goalDropdownOpen}
                  aria-label={`Target exam: ${selectedGoal}. Change target exam`}
                  className="flex items-center gap-1.5 min-h-[44px] px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/15 hover:border-white/40 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F06414] shrink-0" />
                  <span className="font-semibold text-white truncate max-w-[125px]">{selectedGoal}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                {goalDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-64 rounded-lg bg-[#16324F] border border-white/20 shadow-lg py-1.5 z-50">
                    <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Select Target Railway Exam
                    </div>
                    {GOALS.map((goal) => (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => handleGoalSelect(goal)}
                        aria-pressed={selectedGoal === goal}
                        className={`w-full min-h-[44px] text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer ${
                          selectedGoal === goal ? 'text-[#FF9E5E] font-bold bg-white/10' : 'text-slate-300'
                        }`}
                      >
                        <span>{goal}</span>
                        {selectedGoal === goal && <span className="text-[#FF9E5E]" aria-hidden="true">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Center: Dropdown selector menus — Exams / Tests / Notes / PYQ / Tools / More */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0 xl:gap-0.5">
              <a
                href="/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    handleNav('home');
                  }
                }}
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={`rp-press relative hidden xl:flex min-h-[44px] px-2.5 xl:px-3 py-2 rounded-md text-[13px] xl:text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap items-center ${
                  activeTab === 'home' ? 'text-white bg-white/10 font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Home
              </a>
              {menus.map((menu) => {
                const menuTabs = menu.rail.flatMap((r) => [r.action?.tab, ...r.items.map((i) => i.action.tab)]).filter(Boolean);
                const isActive = menuTabs.some(
                  (t) => activeTab === t || (t !== 'home' && String(activeTab).startsWith(`${t}/`))
                );
                const open = openMenuId === menu.id;
                const activeRail = menu.rail.find((r) => r.id === activeRailId) || menu.rail[0];
                return (
                  <div
                    key={menu.id}
                    className="relative"
                    onMouseEnter={() => scheduleOpen(menu)}
                    onMouseLeave={scheduleClose}
                    onFocus={() => openMenu(menu)}
                    onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeMenu(); }}
                  >
                    <button
                      ref={(el) => { menuTriggerRefs.current[menu.id] = el; }}
                      type="button"
                      onClick={() => goAction(menuLanding(menu))}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          openMenu(menu);
                          requestAnimationFrame(() => menuPanelRefs.current[menu.id]?.querySelector('[data-menu-focusable]')?.focus());
                        } else if (e.key === 'Escape') {
                          closeMenu(menu.id);
                        }
                      }}
                      aria-haspopup="true"
                      aria-expanded={open}
                      aria-controls={`mega-menu-${menu.id}`}
                      title={`${menu.label} — open section`}
                      className={`relative min-h-[44px] px-2 xl:px-3 py-2 rounded-md text-[13px] xl:text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-0.5 xl:gap-1 ${
                        isActive || open ? 'text-white bg-white/10 font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span>{menu.label}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                      {isActive && (
                        <span aria-hidden="true" className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-[#F06414]" />
                      )}
                    </button>
                    {open && activeRail && (
                      <div className="fixed left-1/2 -translate-x-1/2 top-16 pt-2 z-50 w-[min(760px,94vw)]">
                        <div
                          id={`mega-menu-${menu.id}`}
                          ref={(el) => { menuPanelRefs.current[menu.id] = el; }}
                          role="menu"
                          aria-label={menu.label}
                          onKeyDown={onPanelKeyDown(menu)}
                          className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_16px_40px_rgba(16,42,67,0.22)] overflow-hidden grid grid-cols-[230px_1fr] max-h-[calc(100svh-5.5rem)]"
                        >
                          {/* Left rail: categories / exams */}
                          <div className="bg-[#F7F9FB] border-r border-[#DFE3E8] p-2 overflow-y-auto" aria-label={`${menu.label} categories`}>
                            {menu.rail.map((r) => {
                              const railActive = r.id === activeRail.id;
                              return (
                                <button
                                  key={r.id}
                                  type="button"
                                  data-menu-focusable
                                  data-menu-rail
                                  aria-current={railActive ? 'true' : undefined}
                                  onMouseEnter={() => setActiveRailId(r.id)}
                                  onFocus={() => setActiveRailId(r.id)}
                                  onClick={() => setActiveRailId(r.id)}
                                  className={`w-full min-h-[52px] text-left px-3 py-2 rounded-md cursor-pointer flex items-center justify-between gap-2 ${
                                    railActive ? 'bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)]' : 'border border-transparent hover:bg-white'
                                  }`}
                                >
                                  <span className="min-w-0">
                                    <span className={`flex items-center gap-1.5 text-[14px] font-bold leading-snug ${railActive ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>
                                      {r.label}
                                      {r.badge && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#EEF2F6] text-[#5B6570] text-[8.5px] font-bold leading-none">{r.badge}</span>
                                      )}
                                    </span>
                                    <span className="block text-[11.5px] text-[#5B6570] leading-snug mt-0.5 truncate">{r.sub}</span>
                                  </span>
                                  <ChevronRight className={`w-4 h-4 shrink-0 ${railActive ? 'text-[#F06414]' : 'text-[#98A2AD]'}`} aria-hidden="true" />
                                </button>
                              );
                            })}
                          </div>
                          {/* Right pane: sub-sections of the selected rail entry */}
                          <div className="p-4 overflow-y-auto">
                            <div className="flex items-center justify-between gap-3 pb-2">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5B6570]">
                                {activeRail.label}
                              </div>
                              {activeRail.action && (
                                <button
                                  type="button"
                                  data-menu-focusable
                                  data-menu-item
                                  onClick={() => goAction(activeRail.action)}
                                  className="min-h-[44px] px-2 -my-2 inline-flex items-center gap-1 text-[13px] font-bold text-[#1D6FB8] hover:underline cursor-pointer"
                                >
                                  View all <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              {activeRail.items.map((it) => (
                                <button
                                  key={`${it.label}-${it.action.tab}-${it.action.search || ''}-${it.action.hubMode || ''}`}
                                  type="button"
                                  role="menuitem"
                                  data-menu-focusable
                                  data-menu-item
                                  onClick={() => goAction(it.action)}
                                  aria-current={activeTab === it.action.tab ? 'page' : undefined}
                                  className="min-h-[56px] text-left px-3 py-2.5 rounded-md hover:bg-[#FFF3EC] transition-colors cursor-pointer"
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="text-[14.5px] font-bold text-[#1C2733] leading-snug">{it.label}</span>
                                    {it.badge && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#F06414] text-white text-[9px] font-bold leading-none">{it.badge}</span>
                                    )}
                                  </span>
                                  <span className="block text-[12.5px] text-[#5B6570] leading-snug mt-0.5">{it.sub}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right: Search + Theme Toggle + Language + Streak + Pass Pro + Account */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
              {canInstallApp && onInstallApp && (
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="hidden 2xl:flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/10 border border-white/25 hover:bg-white/15 text-[11px] font-bold text-slate-200 transition-colors cursor-pointer shrink-0"
                  title="Install RailwayPrep App"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>App</span>
                </button>
              )}

              {/* Global Quick Search Trigger */}
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search tests, tools, NCERT chapters, and RRB zones"
                  title="Search (⌘K or /)"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-0 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer touch-manipulation"
                >
                  <Search className="w-4 h-4 text-[#FF9E5E]" />
                  <span className="hidden 2xl:inline text-[11px] font-medium text-slate-400">Search</span>
                  <kbd className="hidden 2xl:inline px-1.5 py-0.2 rounded-sm bg-white/10 text-[10px] font-mono text-slate-300">
                    ⌘K
                  </kbd>
                </button>
              )}

              {/* Light / Dark Theme Toggle */}
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={theme === 'light' ? 'Switch to Dark Night Study Theme' : 'Switch to Light Paper Theme'}
                  title={theme === 'light' ? 'Night Study (Dark Mode)' : 'Paper Mode (Light Theme)'}
                  className="hidden min-[430px]:flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-slate-200 transition-colors cursor-pointer touch-manipulation"
                >
                  {theme === 'light' ? (
                    <Moon className="w-4 h-4 text-slate-200" />
                  ) : (
                    <Sun className="w-4 h-4 text-[#FF9E5E]" />
                  )}
                </button>
              )}

              {/* Language Switch */}
              <button
                type="button"
                onClick={() => setSelectedLang(selectedLang === 'hi' ? 'en' : 'hi')}
                aria-label={selectedLang === 'hi' ? 'Switch study content language to English' : 'Switch study content language to Hindi'}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 text-[11px] font-bold text-slate-200 hover:border-white/40 transition-colors cursor-pointer touch-manipulation"
                title="Study Content Language (English / Hindi)"
              >
                <span className="sm:hidden text-white font-bold">{selectedLang === 'hi' ? 'हिंदी' : 'EN'}</span>
                <span className="hidden sm:flex items-center gap-1">
                  <span className={selectedLang === 'en' ? 'text-white font-bold' : 'text-slate-400'}>EN</span>
                  <span aria-hidden="true" className="text-slate-500">|</span>
                  <span className={selectedLang === 'hi' ? 'text-white font-bold' : 'text-slate-400'}>हिंदी</span>
                </span>
              </button>

              {/* Focus Pomodoro Toggle */}
              {onToggleFocusTimer && (
                <button
                  type="button"
                  onClick={onToggleFocusTimer}
                  className="hidden xl:flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-white transition-colors cursor-pointer touch-manipulation"
                  title="Library Focus Pomodoro Timer"
                  aria-label="Open Library Focus Timer"
                >
                  <Timer className="w-4 h-4" />
                </button>
              )}

              {/* Streak Pill */}
              <button
                type="button"
                onClick={() => (user ? onOpenDashboard() : handleNav('daily-quiz'))}
                aria-label={`Daily study streak: ${studyStreak?.activeStreak || 0} days. ${user ? 'Open student dashboard' : 'Open daily quiz'}`}
                className="hidden xl:flex items-center justify-center gap-1 min-h-[40px] px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-[11px] font-bold text-slate-200 transition-colors cursor-pointer tabular-nums"
                title={`Daily Study Streak: ${studyStreak?.activeStreak || 0} Days`}
              >
                <Flame
                  className={`w-3.5 h-3.5 ${
                    (studyStreak?.activeStreak || 0) > 0 ? 'fill-[#F06414] text-[#F06414]' : 'text-slate-400'
                  }`}
                />
                <span>{studyStreak?.activeStreak || 0}d</span>
              </button>

              {/* Pass Pro Pill */}
              <button
                type="button"
                onClick={onOpenPassPro}
                aria-label={hasPassPro ? 'Pass Pro active' : 'Pass Pro plans'}
                title="Pass Pro"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center gap-1 px-2 min-[560px]:px-2.5 sm:px-3.5 py-1.5 rounded-md bg-white hover:bg-slate-100 text-[#102A43] text-[11px] sm:text-xs font-bold cursor-pointer shrink-0 touch-manipulation"
              >
                <Crown className="w-4 h-4 min-[560px]:w-3.5 min-[560px]:h-3.5 text-[#C24E0A] shrink-0" />
                <span className="hidden xl:inline">{hasPassPro ? 'PRO' : 'PASS PRO'}</span>
                <span className="hidden min-[560px]:inline md:hidden">PRO</span>
              </button>

              {/* Login / Student Account CTA */}
              {user ? (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  aria-label="Open student dashboard"
                  className="rp-press min-w-[44px] min-h-[44px] flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/40 hover:border-white/60 text-xs font-bold text-white cursor-pointer shrink-0 touch-manipulation"
                  title={user.email}
                >
                  <span className="w-5 h-5 rounded-full bg-white text-[#102A43] font-extrabold flex items-center justify-center text-[10px] uppercase shrink-0">
                    {(profile?.full_name || user?.email || 'U').charAt(0)}
                  </span>
                  <span className="hidden sm:inline max-w-[80px] truncate">
                    {profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0]}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="rp-cta-primary min-h-[44px] flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 min-[430px]:px-3 sm:px-4 py-1.5 text-[12.5px] sm:text-sm font-bold cursor-pointer shrink-0 touch-manipulation"
                >
                  <LogIn className="hidden min-[430px]:block w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

    </>
  );
}
