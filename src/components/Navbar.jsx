import React from 'react';
import { Download, Flame, Languages, Menu, Moon, Search, Sun } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { resolvePassType } from '../utils/passType';
import { isAndroidApp } from '../utils/appUpdateCheck';

// Stitch Option A light header:
// logo + RailwayPrep | Mock Tests PYQs Answer Key Live Tests Notes Tools |
// search box | EN/HI pill | Login | Get Pass Pro.
// Side-panel drawer stays reachable via a discreet hamburger.
const NAV_LINKS = [
  { label: 'Mock Tests', tab: 'mock-tests', match: ['mock-tests'] },
  { label: 'PYQs', tab: 'pyq-explorer', match: ['pyq-explorer'] },
  {
    label: 'Answer Key',
    tab: 'tools/rrb-answer-key-calculator',
    match: [
      'tools/rrb-answer-key-calculator',
      'tools/rrb-alp-answer-key-calculator',
      'tools/rrb-ntpc-answer-key-calculator',
      'tools/rrb-group-d-answer-key-calculator',
      'tools/rrb-technician-je-answer-key-calculator',
      'tools/rrb-paramedical-answer-key-calculator',
    ],
    promoBadge: '⚡ TRENDING',
  },
  { label: 'Live Tests', tab: 'live-tests', match: ['live-tests'], hotBadge: '🔥 HOT' },
  { label: 'Notes', tab: 'super-coaching', match: ['super-coaching', 'notes'] },
  { label: 'Tools', tab: 'tools', match: ['tools'], excludeAnswerKey: true },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  onOpenPassPro,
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
  const go = (tab) => {
    if (onNavigate) onNavigate({ tab });
    else setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const isActive = (link) => {
    if (link.excludeAnswerKey && String(activeTab).includes('answer-key-calculator')) return false;
    return link.match.some((t) => activeTab === t || String(activeTab).startsWith(`${t}/`));
  };

  return (
    <header className="rp-app-header rp-sticky-header sticky top-0 z-[var(--rp-z-header)] print:hidden bg-white/95 dark:bg-[#12151C]/95 backdrop-blur-md border-b border-[#E4EAF1] dark:border-[#252B3B]">
      <div className="max-w-7xl mx-auto px-2 sm:px-5 lg:px-8">
        <div className="flex items-center gap-1.5 sm:gap-3 h-14 sm:h-16 min-w-0">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Toggle side panel"
              className="min-w-[36px] sm:min-w-[40px] min-h-[44px] -ml-0.5 sm:-ml-1 flex items-center justify-center rounded-lg text-[#102A43] dark:text-[#E2E8F0] hover:bg-[#EEF3F8] dark:hover:bg-[#1B2230] cursor-pointer touch-manipulation shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => go('home')}
            aria-label="RailwayPrep — Home"
            aria-current={activeTab === 'home' ? 'page' : undefined}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 min-h-[44px]"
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
              className="w-7 h-7 sm:w-[34px] sm:h-[34px] rounded-[9px] object-cover shadow-sm"
            />
            <span className={`font-display text-[15px] sm:text-[18px] font-extrabold tracking-tight text-[#102A43] dark:text-[#F8FAFC] whitespace-nowrap ${user ? 'hidden min-[430px]:inline' : ''}`}>
              RailwayPrep
            </span>
          </button>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1 ml-2 xl:ml-5">
            {NAV_LINKS.map((link) => (
              <button
                key={link.tab}
                type="button"
                onClick={() => go(link.tab)}
                aria-current={isActive(link) ? 'page' : undefined}
                className={`relative min-h-[44px] px-2 xl:px-2.5 text-[13px] xl:text-[14px] font-semibold whitespace-nowrap cursor-pointer touch-manipulation transition-colors inline-flex items-center gap-1.5 ${
                  isActive(link)
                    ? 'text-[#C24E0A] dark:text-[#FB923C]'
                    : 'text-[#33475C] dark:text-[#CBD5E1] hover:text-[#102A43] dark:hover:text-white'
                }`}
              >
                <span>{link.label}</span>
                {link.hotBadge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold leading-none tracking-tight rp-keep-white">
                    {link.hotBadge}
                  </span>
                )}
                {link.promoBadge && (
                  <span className="hidden xl:inline-flex items-center px-1.5 py-0.5 rounded-full bg-sky-50 text-[#0369A1] border border-sky-200 dark:bg-sky-950/60 dark:text-[#38BDF8] dark:border-sky-800/60 text-[10px] font-bold leading-none tracking-tight">
                    {link.promoBadge}
                  </span>
                )}
                {isActive(link) && (
                  <span aria-hidden="true" className="absolute left-2 right-2 bottom-1.5 h-[2px] rounded-full bg-[#C24E0A] dark:bg-[#FB923C]" />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
            {onOpenSearch && (
              <>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search RRB exams, PYQs"
                  className="hidden min-[1380px]:flex items-center gap-2 w-[200px] h-10 px-3 rounded-[10px] bg-[#F2F6FA] dark:bg-[#1B2230] border border-[#E1E9F1] dark:border-[#2E3648] text-[13px] text-[#5B6570] dark:text-[#94A3B8] hover:border-[#C9D6E2] dark:hover:border-[#475569] cursor-pointer text-left transition-colors"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Search exams, PYQs...</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search RRB exams, PYQs"
                  className="flex min-[1380px]:hidden min-w-[38px] min-h-[44px] items-center justify-center rounded-lg text-[#102A43] dark:text-[#E2E8F0] hover:bg-[#EEF3F8] dark:hover:bg-[#1B2230] cursor-pointer touch-manipulation shrink-0"
                >
                  <Search className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}

            {user && (studyStreak?.activeStreak || 0) > 0 && (
              <button
                type="button"
                onClick={onOpenDashboard}
                aria-label={`${studyStreak.activeStreak}-day study streak`}
                title="Daily study streak"
                className="flex items-center gap-1 h-10 px-2.5 rounded-[10px] bg-[#FFF3EA] dark:bg-[#1B2230] border border-[#F0C9A8] dark:border-[#FB923C]/45 text-[13px] font-extrabold text-[#B34A08] dark:text-[#FDBA74] tabular-nums cursor-pointer touch-manipulation shrink-0"
              >
                <Flame className="w-4 h-4 fill-[#C24E0A] text-[#C24E0A]" aria-hidden="true" />
                {studyStreak.activeStreak}
              </button>
            )}

            <NotificationBell user={user} profile={profile} />

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                aria-pressed={theme === 'dark'}
                title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
                className="hidden sm:flex min-w-[40px] min-h-[44px] items-center justify-center rounded-lg text-[#102A43] dark:text-[#E2E8F0] hover:bg-[#EEF3F8] dark:hover:bg-[#1B2230] cursor-pointer touch-manipulation shrink-0"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" aria-hidden="true" /> : <Moon className="w-5 h-5" aria-hidden="true" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => setSelectedLang(selectedLang === 'hi' ? 'en' : 'hi')}
              aria-label={selectedLang === 'hi' ? 'Switch study content language to English' : 'Switch study content language to Hindi'}
              title="Study Content Language (English / Hindi)"
              className="hidden sm:flex items-center gap-1.5 h-10 px-3 rounded-[10px] bg-white dark:bg-[#1B2230] border border-[#DFE7EF] dark:border-[#2E3648] text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C9D6E2] dark:hover:border-[#475569] cursor-pointer touch-manipulation"
            >
              <Languages className="w-4 h-4 text-[#5B6570] dark:text-[#94A3B8]" aria-hidden="true" />
              <span className={selectedLang === 'en' ? 'text-[#102A43] dark:text-[#F8FAFC]' : 'text-[#98A2AD] dark:text-[#64748B]'}>EN</span>
              <span aria-hidden="true" className="text-[#C9D6E2] dark:text-[#475569]">/</span>
              <span className={selectedLang === 'hi' ? 'text-[#102A43] dark:text-[#F8FAFC]' : 'text-[#98A2AD] dark:text-[#64748B]'}>HI</span>
            </button>

            {canInstallApp && onInstallApp && !isAndroidApp() && (
              <button
                type="button"
                onClick={onInstallApp}
                aria-label="Install RailwayPrep Web App"
                title="Install RailwayPrep App"
                className="flex items-center gap-1 h-10 px-2.5 sm:px-3 rounded-[10px] bg-[#EAF2F8] hover:bg-[#DCEBFA] dark:bg-[#1B2230] dark:hover:bg-[#252B3B] border border-[#C7DCEC] dark:border-[#38BDF8]/40 text-[12.5px] font-bold text-[#1D6FB8] dark:text-[#7DD3FC] cursor-pointer touch-manipulation whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden min-[400px]:inline">Install</span>
              </button>
            )}

            {user ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                aria-label="Open student dashboard"
                title={user.email}
                className="flex items-center gap-2 h-10 pl-1.5 pr-3 rounded-[10px] bg-white dark:bg-[#1B2230] border border-[#DFE7EF] dark:border-[#2E3648] text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C9D6E2] dark:hover:border-[#475569] cursor-pointer touch-manipulation"
              >
                <span className={`w-7 h-7 rounded-full font-extrabold flex items-center justify-center text-[11px] uppercase shrink-0 ${hasPassPro ? resolvePassType(profile).avatarClass : 'bg-[#102A43] text-white'}`}>
                  {(profile?.full_name || user?.email || 'U').charAt(0)}
                </span>
                <span className="hidden sm:inline max-w-[90px] truncate">
                  {profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0]}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="h-10 px-2.5 sm:px-3.5 rounded-[10px] bg-[#FFF8F4] hover:bg-[#FFF0E6] dark:bg-[#1B2230] dark:hover:bg-[#252B3B] border border-[#F0C9A8] dark:border-[#FB923C]/50 text-[13px] sm:text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FDBA74] cursor-pointer touch-manipulation whitespace-nowrap"
              >
                <span className="min-[430px]:hidden">Login</span>
                <span className="hidden min-[430px]:inline">Free Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenPassPro}
              aria-label={hasPassPro ? `${resolvePassType(profile).label} active` : 'Get Pass Pro'}
              className="flex items-center h-10 px-2 sm:px-4 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[12.5px] sm:text-[13.5px] font-bold shadow-[0_4px_14px_rgba(194,78,10,0.28)] cursor-pointer touch-manipulation whitespace-nowrap shrink-0"
            >
              {hasPassPro ? (
                <>
                  <span className="sm:hidden">{resolvePassType(profile).shortLabel}</span>
                  <span className="hidden sm:inline">{`${resolvePassType(profile).shortLabel} Active`}</span>
                </>
              ) : 'Get Pass Pro'}
            </button>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="rp-scroll-progress pointer-events-none h-[2px] w-full bg-gradient-to-r from-[#C24E0A] via-[#EA580C] to-[#D97706]"
      />
    </header>
  );
}
