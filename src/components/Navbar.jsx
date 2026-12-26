import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  ChevronDown,
  Crown,
  Download,
  FileCheck2,
  Flame,
  Keyboard,
  Languages,
  Layers,
  MapPin,
  Menu,
  Moon,
  Play,
  Search,
  Sparkles,
  Sun,
  Trophy,
  Wrench,
} from 'lucide-react';
import NotificationBell from './NotificationBell';
import { resolvePassType } from '../utils/passType';
import { isAndroidApp } from '../utils/appUpdateCheck';
import { NAV_EXAMS, NAV_SSC_EXAMS } from './navigation/navData';

// Single-Row Sticky Glassmorphic Navbar (Linear / Vercel / Shadcn aesthetic):
// Left: RailwayPrep PRO | Center (5 Core Items): Railway Exams (Mega), SSC Corner (Mega),
// PYQ Bank, Free Tools (Mega), Pass Pro ₹49 | Right: EN/हिं, Dark/Light, Search, Login / Start Free Mock.
const RAILWAY_TOOLS_MENU = [
  { label: 'Digialm Answer Key Checker', sub: 'Raw + normalized rank predictor', tab: 'tools/rrb-answer-key-calculator', icon: FileCheck2 },
  { label: 'All 21 RRB Zone Portals', sub: 'Cutoffs, notices & official links', tab: 'rrb', icon: MapPin },
  { label: 'CBAT Psycho Simulator', sub: 'ALP & Station Master aptitude', tab: 'tools/cbat-psycho-simulator', icon: Sparkles },
  { label: 'All-India Live Tests', sub: 'Daily multi-shift contest & ranks', tab: 'live-tests', icon: Trophy },
];

const SSC_TOOLS_MENU = [
  { label: 'SSC GD Answer Key Checker', sub: 'Shift score & rank predictor', tab: 'tools/ssc-gd-answer-key-calculator', icon: FileCheck2 },
  { label: 'SSC MTS Answer Key Checker', sub: 'Session-1 & Session-2 marks', tab: 'tools/ssc-mts-answer-key-calculator', icon: FileCheck2 },
  { label: 'SSC CGL DEST Typing Tool', sub: '2,000 key depressions drill', tab: 'tools/ssc-cgl-dest-typing-test', icon: Keyboard },
  { label: 'SSC Stenographer Skill Tool', sub: 'Dictation & transcription test', tab: 'tools/ssc-stenographer-skill-test', icon: Wrench },
];

const FREE_TOOLS_LEFT = [
  { label: 'RRB Answer Key Calculator', sub: 'NTPC, ALP, Group D, Tech, JE', tab: 'tools/rrb-answer-key-calculator', icon: FileCheck2 },
  { label: 'Cutoff & Score Predictor', sub: 'Zone-wise safe score benchmarks', tab: 'cutoff-predictor', icon: Calculator },
  { label: 'CBSE / NCERT Visual Labs', sub: '26 Class 9–10 Science chapters', tab: 'super-coaching', hubMode: 'ncert', icon: BookOpen },
];

const FREE_TOOLS_RIGHT = [
  { label: 'Typing & DEST Practice', sub: 'CHSL & CGL exam typing speed', tab: 'tools/ssc-chsl-typing-test', icon: Keyboard },
  { label: 'Free A4 Formula & PYQ PDFs', sub: 'Bilingual printable revision packs', tab: 'free-pdfs', icon: Layers },
  { label: 'Browse All Free Tools', sub: 'Age, Medical, Photo Resizer & more', tab: 'tools', icon: Wrench },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenPassPro,
  onStartMock = null,
  selectedLang,
  setSelectedLang,
  user = null,
  profile = null,
  hasPassPro = false,
  onOpenAuth,
  onOpenDashboard,
  onOpenSearch = null,
  onNavigate = null,
  onOpenMenu = null,
  canInstallApp = false,
  onInstallApp = null,
  studyStreak = null,
  theme = 'light',
  onToggleTheme = null,
}) {
  const [openMega, setOpenMega] = useState(null); // 'railway' | 'ssc' | 'tools' | null
  const navRef = useRef(null);

  const go = (tab, extra = {}) => {
    setOpenMega(null);
    if (onNavigate) onNavigate({ tab, ...extra });
    else setActiveTab(tab, extra.search || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!openMega) return undefined;
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMega(null);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMega(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMega]);

  const isRailwayActive =
    activeTab === 'mock-tests' ||
    activeTab === 'live-tests' ||
    activeTab === 'rrb' ||
    String(activeTab).startsWith('rrb/') ||
    String(activeTab).startsWith('rrb-');
  const isSscActive =
    String(activeTab).startsWith('ssc-') || String(activeTab).startsWith('tools/ssc-');
  const isPyqActive =
    activeTab === 'pyq-explorer' || String(activeTab).startsWith('pyq/');
  const isToolsActive =
    activeTab === 'tools' ||
    activeTab === 'cutoff-predictor' ||
    activeTab === 'free-pdfs' ||
    String(activeTab).startsWith('tools/rrb-');

  const navBtnCls = (active) =>
    `relative min-h-[40px] px-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap cursor-pointer touch-manipulation transition-colors inline-flex items-center gap-1 ${
      active
        ? 'text-[#2563EB] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#2563EB]/15'
        : 'text-[#334155] dark:text-[#D4D4D8] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#27272A]'
    }`;

  return (
    <header
      ref={navRef}
      className="rp-app-header rp-sticky-header sticky top-0 z-[var(--rp-z-header)] print:hidden bg-white/85 dark:bg-[#09090B]/85 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#27272A]"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-5 lg:px-8 relative">
        <div className="flex items-center gap-1.5 sm:gap-3 h-14 sm:h-16 min-w-0">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Toggle side panel"
              className="min-w-[38px] min-h-[44px] -ml-0.5 flex items-center justify-center rounded-lg text-[#0F172A] dark:text-[#FAFAFA] hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] cursor-pointer touch-manipulation shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('home')}
            aria-label="RailwayPrep PRO — Home"
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className="flex items-center gap-2 cursor-pointer shrink-0 min-h-[44px]"
          >
            <img
              src="/logo.webp"
              alt=""
              aria-hidden="true"
              width="34"
              height="34"
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="w-8 h-8 rounded-[9px] object-cover shadow-xs ring-1 ring-black/5 dark:ring-white/10"
            />
            <span className={`text-[15px] sm:text-[17px] font-bold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] whitespace-nowrap ${user ? 'hidden min-[430px]:inline' : ''}`}>
              RailwayPrep
              <span className="hidden sm:inline text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#2563EB] text-white rp-keep-white align-middle ml-1.5">
                PRO
              </span>
            </span>
          </button>

          {/* Center: 5 Core Items with Clean 2-Column Mega-Menus */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 ml-3">
            {/* 1. Railway Exams Mega-Menu */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMega('railway')}
              onMouseLeave={() => setOpenMega(null)}
            >
              <button
                type="button"
                aria-expanded={openMega === 'railway'}
                onClick={() => setOpenMega((v) => (v === 'railway' ? null : 'railway'))}
                className={navBtnCls(isRailwayActive || openMega === 'railway')}
              >
                <span>Railway Exams</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMega === 'railway' ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {openMega === 'railway' && (
                <div className="absolute left-0 top-full pt-2 w-[560px] z-50">
                  <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-xl p-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="px-2 pb-2 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
                        RRB Exam Tracks
                      </p>
                      <div className="space-y-1">
                        {NAV_EXAMS.map((ex) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => go('mock-tests', { search: ex.testSearch, examId: ex.id })}
                            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
                              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight">
                                {ex.label}
                              </span>
                              <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                {ex.sub}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="border-l border-[#E2E8F0] dark:border-[#27272A] pl-4 flex flex-col justify-between">
                      <div>
                        <p className="px-2 pb-2 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
                          Answer Keys &amp; Psycho Tools
                        </p>
                        <div className="space-y-1">
                          {RAILWAY_TOOLS_MENU.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => go(item.tab)}
                                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                              >
                                <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] flex items-center justify-center shrink-0 mt-0.5">
                                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                    {item.sub}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => go('mock-tests')}
                        className="mt-3 w-full py-2 px-3 rounded-xl bg-[#0F172A] dark:bg-[#2563EB] hover:bg-[#1E293B] dark:hover:bg-[#1D4ED8] text-white rp-keep-white text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        Browse All 8,300+ Mocks
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. SSC Corner Mega-Menu */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMega('ssc')}
              onMouseLeave={() => setOpenMega(null)}
            >
              <button
                type="button"
                aria-expanded={openMega === 'ssc'}
                onClick={() => setOpenMega((v) => (v === 'ssc' ? null : 'ssc'))}
                className={navBtnCls(isSscActive || openMega === 'ssc')}
              >
                <span>SSC Corner</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMega === 'ssc' ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {openMega === 'ssc' && (
                <div className="absolute left-0 top-full pt-2 w-[560px] z-50">
                  <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-xl p-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="px-2 pb-2 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
                        SSC Exam Tracks
                      </p>
                      <div className="space-y-1">
                        {NAV_SSC_EXAMS.slice(0, 6).map((ex) => (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => go(ex.landing)}
                            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
                              <Award className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight truncate">
                                {ex.label}
                              </span>
                              <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                {ex.sub}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="border-l border-[#E2E8F0] dark:border-[#27272A] pl-4 flex flex-col justify-between">
                      <div>
                        <p className="px-2 pb-2 text-[10.5px] font-bold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
                          Answer Keys &amp; Skill Tools
                        </p>
                        <div className="space-y-1">
                          {SSC_TOOLS_MENU.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => go(item.tab)}
                                className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                              >
                                <span className="w-7 h-7 rounded-lg bg-[#FEF3C7] dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FCD34D] flex items-center justify-center shrink-0 mt-0.5">
                                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight">
                                    {item.label}
                                  </span>
                                  <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                    {item.sub}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => go('ssc-updates')}
                        className="mt-3 w-full py-2 px-3 rounded-xl border border-[#E2E8F0] dark:border-[#27272A] hover:border-[#2563EB] text-[#2563EB] dark:text-[#60A5FA] text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        Latest SSC Updates
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. PYQ Bank */}
            <button
              type="button"
              onClick={() => go('pyq-explorer')}
              aria-current={isPyqActive ? 'page' : undefined}
              className={navBtnCls(isPyqActive)}
            >
              PYQ Bank
            </button>

            {/* 4. Free Tools Mega-Menu */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMega('tools')}
              onMouseLeave={() => setOpenMega(null)}
            >
              <button
                type="button"
                aria-expanded={openMega === 'tools'}
                onClick={() => setOpenMega((v) => (v === 'tools' ? null : 'tools'))}
                className={navBtnCls(isToolsActive || openMega === 'tools')}
              >
                <span>Free Tools</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMega === 'tools' ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {openMega === 'tools' && (
                <div className="absolute left-0 top-full pt-2 w-[520px] z-50">
                  <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-xl p-4 grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      {FREE_TOOLS_LEFT.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => go(item.tab, item.hubMode ? { hubMode: item.hubMode } : {})}
                            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight">
                                {item.label}
                              </span>
                              <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                {item.sub}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="space-y-1 border-l border-[#E2E8F0] dark:border-[#27272A] pl-3">
                      {FREE_TOOLS_RIGHT.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => go(item.tab)}
                            className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] transition-colors cursor-pointer flex items-start gap-2.5"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#34D399] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] leading-tight">
                                {item.label}
                              </span>
                              <span className="block text-[11px] text-[#64748B] dark:text-[#A1A1AA] truncate">
                                {item.sub}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Pass Pro ₹49 Highlighted Pill */}
            <button
              type="button"
              onClick={onOpenPassPro}
              className="ml-1 min-h-[34px] px-3 rounded-full bg-[#FFFBEB] dark:bg-[#F59E0B]/15 border border-[#FCD34D] dark:border-[#F59E0B]/40 text-[#92400E] dark:text-[#FCD34D] hover:bg-[#FEF3C7] dark:hover:bg-[#F59E0B]/25 text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Crown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{hasPassPro ? `${resolvePassType(profile).shortLabel} Active` : 'Pass Pro ₹49'}</span>
            </button>
          </nav>

          {/* Right Controls: Search · Streak · Bell · EN/हिं · Theme · Install · Login / Start Free Mock */}
          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search exams, mock tests, PYQs"
                className="min-w-[36px] min-h-[40px] flex items-center justify-center rounded-lg text-[#334155] dark:text-[#D4D4D8] hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] cursor-pointer touch-manipulation shrink-0"
              >
                <Search className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            )}

            {user && (studyStreak?.activeStreak || 0) > 0 && (
              <button
                type="button"
                onClick={onOpenDashboard}
                aria-label={`${studyStreak.activeStreak}-day study streak`}
                title="Daily study streak"
                className="hidden sm:flex items-center gap-1 h-9 px-2.5 rounded-lg bg-[#FFFBEB] dark:bg-[#27272A] border border-[#FCD34D]/80 dark:border-[#F59E0B]/40 text-[12.5px] font-bold text-[#92400E] dark:text-[#FCD34D] tabular-nums cursor-pointer shrink-0"
              >
                <Flame className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                {studyStreak.activeStreak}
              </button>
            )}

            <NotificationBell user={user} profile={profile} />

            <button
              type="button"
              onClick={() => setSelectedLang(selectedLang === 'hi' ? 'en' : 'hi')}
              aria-label={selectedLang === 'hi' ? 'Switch language to English' : 'Switch language to Hindi'}
              className="hidden sm:flex items-center gap-1 h-9 px-2.5 rounded-lg bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] text-[12px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] hover:border-[#2563EB]/60 cursor-pointer transition-colors"
            >
              <Languages className="w-3.5 h-3.5 text-[#64748B] dark:text-[#A1A1AA]" aria-hidden="true" />
              <span className={selectedLang === 'en' ? 'text-[#2563EB] dark:text-[#60A5FA] font-bold' : 'text-[#64748B] dark:text-[#71717A]'}>EN</span>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#3F3F46]">/</span>
              <span className={selectedLang === 'hi' ? 'text-[#2563EB] dark:text-[#60A5FA] font-bold' : 'text-[#64748B] dark:text-[#71717A]'}>हिं</span>
            </button>

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                aria-pressed={theme === 'dark'}
                className="hidden sm:flex min-w-[36px] min-h-[40px] items-center justify-center rounded-lg text-[#334155] dark:text-[#D4D4D8] hover:bg-[#F1F5F9] dark:hover:bg-[#27272A] cursor-pointer touch-manipulation shrink-0"
              >
                {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" aria-hidden="true" /> : <Moon className="w-[18px] h-[18px]" aria-hidden="true" />}
              </button>
            )}

            {canInstallApp && onInstallApp && !isAndroidApp() && (
              <button
                type="button"
                onClick={onInstallApp}
                aria-label="Install Web App (PWA)"
                className="hidden xl:flex items-center gap-1 h-9 px-2.5 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/15 border border-[#BFDBFE] dark:border-[#2563EB]/40 text-[12px] font-semibold text-[#1D4ED8] dark:text-[#60A5FA] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>PWA</span>
              </button>
            )}

            {user ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                aria-label="Open student dashboard"
                className="flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-lg bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] hover:border-[#2563EB]/60 cursor-pointer"
              >
                <span className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[11px] uppercase shrink-0 ${hasPassPro ? resolvePassType(profile).avatarClass : 'bg-[#2563EB] text-white'}`}>
                  {(profile?.full_name || user?.email || 'U').charAt(0)}
                </span>
                <span className="hidden sm:inline max-w-[84px] truncate">
                  {profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0]}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="h-9 px-2.5 sm:px-3 rounded-lg border border-[#E2E8F0] dark:border-[#27272A] bg-white dark:bg-[#18181B] hover:border-[#94A3B8] text-[12px] sm:text-[12.5px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] cursor-pointer whitespace-nowrap transition-colors"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => (onStartMock ? onStartMock() : go('mock-tests'))}
                  className="h-9 px-2.5 sm:px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Play className="w-3 h-3 fill-current hidden sm:inline" aria-hidden="true" />
                  <span className="sm:hidden">Start</span>
                  <span className="hidden sm:inline">Start Free Mock</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="rp-scroll-progress pointer-events-none h-[2px] w-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#10B981]"
      />
    </header>
  );
}
