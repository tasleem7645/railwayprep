import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles, Crown, Search, ChevronDown,
  Menu, X, BookOpen, CheckSquare, Zap, Flame, FileText, ShoppingBag,
  Calculator, Bookmark, LogIn, Send, Home, ChevronRight, ShieldCheck, Smartphone, BarChart3,
  Eye, Timer, Sun, Moon, MapPin, Compass
} from 'lucide-react';
import { MONETIZATION_CONFIG, RAILWAY_EXAM_GOALS } from '../config/monetizationConfig';
import { LEGAL_PAGE_KEYS } from '../utils/seoConfig';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';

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
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [goalDropdownOpen, setGoalDropdownOpen] = useState(false);
  const [exploreMenuOpen, setExploreMenuOpen] = useState(false);
  const closeBtnRef = useRef(null);
  const exploreRef = useRef(null);
  const goalRef = useRef(null);

  const GOALS = RAILWAY_EXAM_GOALS;

  useEffect(() => {
    if (!drawerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => closeBtnRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (exploreMenuOpen && exploreRef.current && !exploreRef.current.contains(e.target)) {
        setExploreMenuOpen(false);
      }
      if (goalDropdownOpen && goalRef.current && !goalRef.current.contains(e.target)) {
        setGoalDropdownOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setExploreMenuOpen(false);
        setGoalDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [exploreMenuOpen, goalDropdownOpen]);

  const handleNav = (tab) => {
    setActiveTab(tab);
    setDrawerOpen(false);
    setGoalDropdownOpen(false);
    setExploreMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoalSelect = (goal) => {
    if (onSelectGoal) onSelectGoal(goal);
    setGoalDropdownOpen(false);
  };

  const drawerSections = [
    {
      heading: 'LEARN',
      items: [
        { label: 'Home', icon: Home, onClick: () => handleNav('home'), active: activeTab === 'home' },
        { label: 'Maths & Science Pro Studio', badge: 'PRO STUDIO', badgeColor: 'bg-white/10 text-slate-200', icon: BookOpen, onClick: () => handleNav('super-coaching'), active: activeTab === 'super-coaching' },
        { label: 'Free Formula & Notes PDFs', badge: 'FREE A4', badgeColor: 'bg-white/10 text-slate-200', icon: FileText, onClick: () => handleNav('free-pdfs'), active: activeTab === 'free-pdfs' },
        { label: 'Daily Current Affairs & GK', badge: 'DAILY', badgeColor: 'bg-white/10 text-slate-200', icon: Flame, onClick: () => handleNav('current-affairs'), active: activeTab === 'current-affairs' },
        { label: 'Exam & Formula Study Guides', badge: 'GUIDES', badgeColor: 'bg-white/10 text-slate-200', icon: FileText, onClick: () => handleNav('guides'), active: activeTab === 'guides' || String(activeTab).startsWith('guides/') },
        { label: '26 NCERT Chapter PYQ Quiz', badge: '624 PYQs', badgeColor: 'bg-white/10 text-slate-200', icon: Zap, onClick: () => handleNav('tools/ncert-chapter-quiz'), active: activeTab === 'tools/ncert-chapter-quiz' },
        { label: 'All 21 RRB Regional Portals', badge: 'ZONES', badgeColor: 'bg-white/10 text-slate-200', icon: MapPin, onClick: () => handleNav('rrb'), active: activeTab === 'rrb' || String(activeTab).startsWith('rrb/') },
        { label: 'Syllabus & Vacancies', icon: FileText, onClick: () => handleNav('syllabus'), active: activeTab === 'syllabus' },
        { label: 'Recommended Books', icon: ShoppingBag, onClick: () => handleNav('books'), active: activeTab === 'books' },
      ],
    },
    {
      heading: 'TESTS & PRACTICE',
      items: [
        { label: `Test Series (${TEST_COUNT_LABEL} Mocks)`, badge: 'LIVE', badgeColor: 'bg-white/10 text-slate-200', icon: CheckSquare, onClick: () => handleNav('mock-tests'), active: activeTab === 'mock-tests' },
        { label: 'Topic-Wise PYQ Bank', badge: 'NEW', badgeColor: 'bg-white/10 text-slate-200', icon: Search, onClick: () => handleNav('pyq-explorer'), active: activeTab === 'pyq-explorer' },
        { label: 'Daily Rapid Quiz', badge: 'STREAK', badgeColor: 'bg-white/10 text-slate-200', icon: Zap, onClick: () => handleNav('daily-quiz'), active: activeTab === 'daily-quiz' },
        { label: 'गलती डायरी (Mistake CBT)', icon: Bookmark, onClick: () => { setDrawerOpen(false); onOpenMistakes?.(); } },
        { label: 'Solved Shift PDFs', icon: FileText, onClick: () => { setDrawerOpen(false); onOpenPdfModal?.(); } },
      ],
    },
    {
      heading: 'TOOLS & COMMUNITY',
      items: [
        { label: 'Paramedical 2026 Answer Key', badge: 'OUT', badgeColor: 'bg-white/10 text-slate-200', icon: FileText, onClick: () => handleNav('tools/rrb-paramedical-answer-key-calculator'), active: activeTab === 'tools/rrb-paramedical-answer-key-calculator' },
        { label: 'Answer Key Score Checker', badge: 'HOT', badgeColor: 'bg-white/10 text-slate-200', icon: FileText, onClick: () => handleNav('tools/rrb-answer-key-calculator'), active: activeTab === 'tools/rrb-answer-key-calculator' || (String(activeTab).startsWith('tools/') && String(activeTab).includes('answer-key') && activeTab !== 'tools/rrb-paramedical-answer-key-calculator') },
        { label: 'AI Photo Doubt Solver', badge: 'AI', badgeColor: 'bg-white/10 text-slate-200', icon: Sparkles, onClick: () => handleNav('tools/ai-photo-doubt-solver'), active: activeTab === 'tools/ai-photo-doubt-solver' },
        { label: 'PYQ Weightage & Repeats', badge: 'NEW', badgeColor: 'bg-white/10 text-slate-200', icon: BarChart3, onClick: () => handleNav('tools/railway-pyq-weightage-repeated'), active: activeTab === 'tools/railway-pyq-weightage-repeated' },
        { label: 'Admit Card & 21 RRB Links', badge: 'LIVE', badgeColor: 'bg-white/10 text-slate-200', icon: Zap, onClick: () => handleNav('tools/rrb-admit-card-links'), active: activeTab === 'tools/rrb-admit-card-links' },
        { label: 'Photo & Sign KB Resizer', badge: 'FORM', badgeColor: 'bg-white/10 text-slate-200', icon: Smartphone, onClick: () => handleNav('tools/rrb-photo-signature-resizer'), active: activeTab === 'tools/rrb-photo-signature-resizer' },
        { label: 'Form Rejection Pre-Check', badge: 'AUDIT', badgeColor: 'bg-white/10 text-slate-200', icon: ShieldCheck, onClick: () => handleNav('tools/rrb-form-rejection-checker'), active: activeTab === 'tools/rrb-form-rejection-checker' },
        { label: 'Syllabus & Weightage Tracker', badge: 'TRACK', badgeColor: 'bg-white/10 text-slate-200', icon: CheckSquare, onClick: () => handleNav('tools/syllabus-tracker'), active: activeTab === 'tools/syllabus-tracker' },
        { label: 'Age & 7th CPC Salary Tool', badge: 'NEW', badgeColor: 'bg-white/10 text-slate-200', icon: Calculator, onClick: () => handleNav('tools/rrb-age-salary-calculator'), active: activeTab === 'tools/rrb-age-salary-calculator' },
        { label: 'Rapid GK/Science Flashcards', badge: 'QUIK', badgeColor: 'bg-white/10 text-slate-200', icon: Zap, onClick: () => handleNav('tools/railway-flashcards'), active: activeTab === 'tools/railway-flashcards' },
        { label: 'A-1/A-2 Medical Eye Test', badge: 'EYE', badgeColor: 'bg-white/10 text-slate-200', icon: Eye, onClick: () => handleNav('tools/rrb-medical-eye-test-simulator'), active: activeTab === 'tools/rrb-medical-eye-test-simulator' },
        { label: 'DV & Caste Date Checker', badge: 'DV', badgeColor: 'bg-white/10 text-slate-200', icon: ShieldCheck, onClick: () => handleNav('tools/rrb-document-verification-checker'), active: activeTab === 'tools/rrb-document-verification-checker' },
        { label: 'Score & Cutoff Predictor', badge: 'HOT', badgeColor: 'bg-white/10 text-slate-200', icon: Calculator, onClick: () => handleNav('tools'), active: activeTab === 'tools' },
        { label: 'Plans & Pricing', badge: hasPassPro ? 'ACTIVE' : `₹${MONETIZATION_CONFIG.payments.passProPrice}`, badgeColor: 'bg-white/10 text-slate-200', icon: Crown, onClick: () => handleNav('pricing'), active: activeTab === 'pricing' },
        { label: 'Pass Pro Checkout', badge: hasPassPro ? 'VIP' : 'PRO', badgeColor: 'bg-white/10 text-slate-200', icon: Sparkles, onClick: () => { setDrawerOpen(false); onOpenPassPro(); } },
        { label: 'About, Privacy & Policies', icon: ShieldCheck, onClick: () => handleNav('privacy-policy'), active: LEGAL_PAGE_KEYS.includes(activeTab) },
        { label: `RRB Alerts (${MONETIZATION_CONFIG.community.telegramAlertsChannelName || '@RRB_Alerts_Official'})`, badge: 'LIVE', badgeColor: 'bg-white/10 text-slate-200', icon: Send, href: MONETIZATION_CONFIG.community.telegramAlertsChannelUrl || 'https://t.me/RRB_Alerts_Official' },
        { label: `Study Hub (${MONETIZATION_CONFIG.community.telegramChannelName})`, icon: Send, href: MONETIZATION_CONFIG.community.telegramChannelUrl },
        { label: `Doubt Group (${MONETIZATION_CONFIG.community.telegramGroupName})`, icon: Sparkles, href: MONETIZATION_CONFIG.community.telegramGroupUrl },
      ],
    },
  ];

  // Clean 5-item primary desktop nav (secondary routes live inside Explore Mega-Menu)
  const desktopLinks = [
    { id: 'home', href: '/', label: 'Home' },
    { id: 'mock-tests', href: '/mock-tests', label: 'Test Series' },
    { id: 'tools/rrb-answer-key-calculator', href: '/tools/rrb-answer-key-calculator', label: 'Answer Key' },
    { id: 'pyq-explorer', href: '/pyq-explorer', label: 'PYQ Bank' },
    { id: 'super-coaching', href: '/super-coaching', label: 'Maths & Notes' },
  ];

  const isExploreActive =
    activeTab === 'daily-quiz' ||
    activeTab === 'pricing' ||
    activeTab === 'books' ||
    activeTab === 'syllabus' ||
    activeTab === 'free-pdfs' ||
    activeTab === 'current-affairs' ||
    activeTab === 'rrb' ||
    String(activeTab).startsWith('rrb/') ||
    String(activeTab).startsWith('guides') ||
    (String(activeTab).startsWith('tools') && !String(activeTab).includes('answer-key'));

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
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="railwayprep-drawer"
                className="lg:hidden w-10 h-10 -ml-1 flex items-center justify-center rounded-md text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer touch-manipulation shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => handleNav('home')}
                aria-label="RailwayPrep PRO home"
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
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/15 hover:border-white/40 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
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
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer ${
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

            {/* Center: Crisp Focused Navigation + Explore Mega-Dropdown */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
              {desktopLinks.map((lnk) => {
                const isAnswerKeyRoute =
                  activeTab === 'tools/rrb-answer-key-calculator' ||
                  (String(activeTab).startsWith('tools/') && String(activeTab).includes('answer-key'));
                const isActive =
                  activeTab === lnk.id ||
                  (lnk.id === 'tools/rrb-answer-key-calculator' && isAnswerKeyRoute);
                return (
                  <a
                    key={lnk.id}
                    href={lnk.href}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        handleNav(lnk.id);
                      }
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rp-press relative min-h-[44px] px-2.5 xl:px-3 py-2 rounded-md text-[13px] xl:text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center ${
                      isActive
                        ? 'text-white bg-white/10 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {lnk.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-[#F06414]"
                      />
                    )}
                  </a>
                );
              })}

              {/* Explore Tools & Guides Mega-Menu */}
              <div ref={exploreRef} className="relative">
                <button
                  type="button"
                  onClick={() => setExploreMenuOpen((prev) => !prev)}
                  aria-haspopup="true"
                  aria-expanded={exploreMenuOpen}
                  className={`min-h-[44px] px-2.5 xl:px-3 py-2 rounded-md text-[13px] xl:text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    isExploreActive || exploreMenuOpen
                      ? 'text-white bg-white/10 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>Tools</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exploreMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {exploreMenuOpen && (
                  <div className="absolute left-1/2 -translate-x-1/2 mt-2.5 w-[520px] rounded-lg bg-[#16324F] border border-white/15 shadow-lg p-4 z-50 grid grid-cols-2 gap-4">
                    <div>
                      <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Smart Aspirant Tools
                      </div>
                      <div className="space-y-0.5">
                        {[
                          { tab: 'tools/rrb-paramedical-answer-key-calculator', label: 'Paramedical 2026 Key (OUT)', sub: 'CEN 05/2026 Marks & ₹10 Gift', icon: FileText },
                          { tab: 'tools/ai-photo-doubt-solver', label: 'AI Photo Doubt Solver', sub: 'Snap Q → Instant Trick', icon: Sparkles },
                          { tab: 'tools/railway-pyq-weightage-repeated', label: 'PYQ Weightage Matrix', sub: `${PYQ_COUNT_LABEL} Qs Trend Radar`, icon: BarChart3 },
                          { tab: 'tools/alp-cbat-psycho-test', label: 'ALP CBAT Psycho Simulator', sub: '5 Batteries • T-Score 42+', icon: Zap },
                          { tab: 'tools/rrb-medical-eye-test-simulator', label: 'A-1 / A-2 Medical Eye Test', sub: 'Ishihara & 6/6 Acuity', icon: Eye },
                          { tab: 'tools/rrb-document-verification-checker', label: 'DV & Caste Date Checker', sub: 'OBC-NCL & EWS Rules', icon: ShieldCheck },
                          { tab: 'tools', label: 'View All 17+ Free Tools', sub: 'Cutoffs, Resizer & Salary', icon: Calculator },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.tab}
                              type="button"
                              onClick={() => handleNav(item.tab)}
                              aria-current={activeTab === item.tab ? 'page' : undefined}
                              className="w-full text-left px-2.5 py-2 rounded-md hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                            >
                              <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 text-[#FF9E5E] flex items-center justify-center shrink-0">
                                <Icon className="w-3.5 h-3.5" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">{item.label}</div>
                                <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Study, Zones &amp; Plans
                      </div>
                      <div className="space-y-0.5">
                        {[
                          { tab: 'daily-quiz', label: 'Daily Rapid Quiz', sub: '10 Qs • Build Study Streak', icon: Flame },
                          { tab: 'current-affairs', label: 'Daily Railway GK & CA', sub: 'Vande Bharat & Kavach', icon: Compass },
                          { tab: 'rrb', label: 'All 21 RRB Zone Portals', sub: 'Admit Cards & Cutoffs', icon: MapPin },
                          { tab: 'guides', label: 'Exam & Formula Guides', sub: '9 In-Depth Handbooks', icon: BookOpen },
                          { tab: 'free-pdfs', label: 'Free Formula & Notes PDFs', sub: 'Printable A4 Packs', icon: FileText },
                          { tab: 'pricing', label: `Plans & Pricing (₹${MONETIZATION_CONFIG.payments.passProPrice})`, sub: 'Compare Free vs Pass Pro', icon: Crown },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.tab}
                              type="button"
                              onClick={() => handleNav(item.tab)}
                              aria-current={activeTab === item.tab ? 'page' : undefined}
                              className="w-full text-left px-2.5 py-2 rounded-md hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                            >
                              <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 text-[#FF9E5E] flex items-center justify-center shrink-0">
                                <Icon className="w-3.5 h-3.5" />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">{item.label}</div>
                                <div className="text-[10px] text-slate-400 truncate">{item.sub}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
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
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center gap-1.5 px-0 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer touch-manipulation"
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
                  className="hidden min-[430px]:flex items-center justify-center min-w-[40px] min-h-[40px] p-2 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-slate-200 transition-colors cursor-pointer touch-manipulation"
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
                aria-label={selectedLang === 'hi' ? 'Switch language to English' : 'भाषा हिंदी में बदलें (Switch language to Hindi)'}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 text-[11px] font-bold text-slate-200 hover:border-white/40 transition-colors cursor-pointer touch-manipulation"
                title="Switch Language (हिंदी / English)"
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
                  className="hidden sm:flex items-center justify-center min-w-[40px] min-h-[40px] p-2 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-white transition-colors cursor-pointer touch-manipulation"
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
                className="hidden sm:flex items-center justify-center gap-1 min-h-[40px] px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/20 hover:border-white/40 text-[11px] font-bold text-slate-200 transition-colors cursor-pointer tabular-nums"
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
                className="min-w-[40px] min-h-[42px] flex items-center justify-center gap-1 px-2 min-[560px]:px-2.5 sm:px-3.5 py-1.5 rounded-md bg-white hover:bg-slate-100 text-[#102A43] text-[11px] sm:text-xs font-bold cursor-pointer shrink-0 touch-manipulation"
              >
                <Crown className="w-4 h-4 min-[560px]:w-3.5 min-[560px]:h-3.5 text-[#C24E0A] shrink-0" />
                <span className="hidden md:inline">{hasPassPro ? 'PRO' : 'PASS PRO'}</span>
                <span className="hidden min-[560px]:inline md:hidden">PRO</span>
              </button>

              {/* Login / Student Account CTA */}
              {user ? (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  aria-label="Open student dashboard"
                  className="rp-press min-w-[40px] min-h-[40px] flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-md bg-[#16324F] border border-white/40 hover:border-white/60 text-xs font-bold text-white cursor-pointer shrink-0 touch-manipulation"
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
                  className="rp-cta-primary min-h-[42px] flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 min-[430px]:px-3 sm:px-4 py-1.5 text-[12.5px] sm:text-sm font-bold cursor-pointer shrink-0 touch-manipulation"
                >
                  <LogIn className="hidden min-[430px]:block w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Categorized Left Slide-Over Drawer (Mobile/Tablet) */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-[var(--rp-z-drawer)] flex"
          role="dialog"
          aria-modal="true"
          aria-label="RailwayPrep Navigation Menu"
          id="railwayprep-drawer"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setDrawerOpen(false)}
          />

          <aside className="rp-navy-chrome relative z-10 w-[82vw] max-w-[310px] h-[100svh] border-r border-white/15 shadow-lg flex flex-col overflow-y-auto overscroll-contain no-scrollbar">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/15 sticky top-0 bg-[#102A43] z-10">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.webp"
                  alt=""
                  aria-hidden="true"
                  className="w-8 h-8 rounded-lg object-cover border border-white/25"
                />
                <span className="font-display text-base font-extrabold text-white">RailwayPrep PRO</span>
              </div>
              <div className="flex items-center gap-1.5">
                {onToggleTheme && (
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label="Toggle Light or Dark theme"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-md bg-[#16324F] text-slate-300 border border-white/15 cursor-pointer"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4 text-slate-200" /> : <Sun className="w-4 h-4 text-[#FF9E5E]" />}
                  </button>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center p-2 rounded-md bg-[#16324F] text-slate-300 hover:text-white border border-white/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 border-b border-white/15 space-y-3 bg-white/5">
              {user ? (
                <button
                  type="button"
                  onClick={() => { setDrawerOpen(false); onOpenDashboard(); }}
                  className="w-full p-3 rounded-lg bg-[#16324F] border border-white/25 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-md bg-white text-[#102A43] font-extrabold flex items-center justify-center uppercase shrink-0">
                      {(profile?.full_name || user?.email || 'U').charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {profile?.full_name || user?.email?.split('@')[0]}
                      </div>
                      <div className="text-[10px] text-white font-semibold">
                        {hasPassPro ? 'Pass Pro Active ✓' : 'Free Member'} • {studyStreak?.activeStreak || 0}d Streak
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => { setDrawerOpen(false); onOpenAuth(); }}
                  className="rp-cta-primary w-full p-3 font-bold text-xs flex items-center justify-between cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <LogIn className="w-4 h-4 stroke-[2.5]" />
                    <span>Login / Free Sign Up (Unlock Shifts 2 &amp; 3)</span>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}

              <div>
                <label htmlFor="railwayprep-target-exam" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Target Railway Exam
                </label>
                <select
                  id="railwayprep-target-exam"
                  value={selectedGoal}
                  onChange={(e) => handleGoalSelect(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-md bg-[#16324F] border border-white/15 focus:border-white/50 text-xs text-white font-semibold focus:outline-none cursor-pointer"
                >
                  {GOALS.map((goal) => (
                    <option key={goal} value={goal} className="bg-[#102A43] text-white">
                      {goal}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 space-y-5 flex-1">
              {canInstallApp && onInstallApp && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onInstallApp();
                  }}
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/25 text-slate-200 font-bold text-xs flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#FF9E5E]" />
                    <span>Install Mobile App (Fast Access)</span>
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}
              {drawerSections.map((section) => (
                <div key={section.heading}>
                  <div className="px-3 mb-1.5 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    {section.heading}
                  </div>
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const baseCls = `w-full min-h-[40px] px-3 py-2.5 rounded-md text-xs font-semibold flex items-center justify-between gap-2 transition-colors ${
                        item.active
                          ? 'bg-white/10 text-white font-bold border border-white/25'
                          : 'text-slate-200 hover:bg-white/10'
                      }`;
                      if (item.href) {
                        return (
                          <a
                            key={item.label}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setDrawerOpen(false)}
                            className={baseCls}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 text-slate-300 shrink-0" />
                              <span>{item.label}</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                          </a>
                        );
                      }
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          aria-current={item.active ? 'page' : undefined}
                          className={`${baseCls} cursor-pointer text-left`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className={`w-4 h-4 shrink-0 ${item.active ? 'text-[#FF9E5E]' : 'text-slate-400'}`} />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${item.badgeColor}`}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
