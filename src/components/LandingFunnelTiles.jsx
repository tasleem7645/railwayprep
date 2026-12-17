import React from 'react';
import { ArrowRight, Award, CalendarCheck2, Play, UserPlus } from 'lucide-react';
import { trackEvent } from '../analytics';
import { TEST_COUNT_LABEL } from '../constants';

// Compact grouped landing-funnel tiles (Answer Key Checker tile style):
// free mock + free signup + Pass Pro, for content landings where that trio
// is not already near the top. One row of three even on mobile (sub-copy
// hidden on small screens) so it never buries the page content under a
// promo stack — the global Pass banner / Notice Board and the landing
// free-test strip already sit above this.
//
// Real hrefs stay for crawlers / open-in-new-tab; plain clicks SPA-navigate
// through onNavigate(routeKey) when the host page provides it. Hosts that
// already know the auth state pass user/hasPassPro (+ onOpenAuth /
// onOpenPassPro) so signed-in / Pro students never see a signup or buy
// tile; hosts without those props fall back to /signup and /pricing links.
export default function LandingFunnelTiles({
  onNavigate = null,
  onOpenAuth = null,
  onOpenPassPro = null,
  user = null,
  hasPassPro = false,
  lang = 'en',
  mockHref = '/mock-tests',
  mockRoute = 'mock-tests',
  mockLabel = null,
  source = 'landing',
  className = '',
}) {
  const hi = lang === 'hi';
  const go = (route) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const track = (tile) => trackEvent('landing_funnel_tile_click', { source, tile });

  const tileBase =
    'group flex items-start gap-2.5 sm:gap-3 rounded-2xl border p-3 sm:p-4 text-left transition-colors min-h-[64px] sm:min-h-[76px] w-full cursor-pointer min-w-0';
  const tileLight =
    'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 shadow-xs';
  const titleCls =
    'block text-[12.5px] sm:text-[15px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC] break-words';
  const subCls =
    'mt-0.5 hidden sm:block text-[12.5px] leading-snug text-[#5B6570] dark:text-[#94A3B8]';

  const iconBox = (tone) =>
    `shrink-0 hidden min-[420px]:inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border ${tone}`;

  return (
    <div
      className={`grid grid-cols-3 gap-2 sm:gap-3 ${className}`}
      aria-label={hi ? 'अभ्यास विकल्प' : 'Practice options'}
    >
      <a
        href={mockHref}
        onClick={(e) => { track('free_mock'); go(mockRoute)(e); }}
        className={`${tileBase} bg-[#EA580C] border-[#EA580C] hover:bg-[#C24E0A]`}
      >
        <span className={iconBox('bg-white/15 border-white/25 text-white')} aria-hidden="true">
          <Play className="w-5 h-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-[12.5px] sm:text-[15px] font-extrabold leading-snug text-white rp-keep-white break-words">
            {mockLabel || (hi ? 'मुफ़्त मॉक टेस्ट' : 'Free Mock Test')}
          </span>
          <span className="mt-0.5 hidden sm:block text-[12.5px] leading-snug text-orange-50 rp-keep-white">
            {hi
              ? `Shift-1 बिना लॉगिन मुफ़्त · ${TEST_COUNT_LABEL} टेस्ट`
              : `Shift-1 free, no login · ${TEST_COUNT_LABEL} CBT tests`}
          </span>
        </span>
        <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-white mt-1 hidden sm:block" aria-hidden="true" />
      </a>

      {user ? (
        <a
          href={hi ? '/hi/daily-quiz' : '/daily-quiz'}
          onClick={(e) => { track('daily_quiz'); go(hi ? 'hi/daily-quiz' : 'daily-quiz')(e); }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-[#B45309] dark:text-[#FBBF24]')} aria-hidden="true">
            <CalendarCheck2 className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'आज का डेली क्विज़' : "Today's Daily Quiz"}</span>
            <span className={subCls}>
              {hi ? '10 प्रश्न · स्ट्रीक और रैंक सेव रखें' : '10 questions · keep your streak and rank saved'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </a>
      ) : onOpenAuth ? (
        <button
          type="button"
          onClick={() => {
            track('signup');
            onOpenAuth(
              hi
                ? 'मुफ़्त अकाउंट बनाएँ — प्रोग्रेस, रैंक और ₹40 वॉलेट बोनस सेव करें'
                : 'Create your free account — save progress and rank, get ₹40 wallet bonus'
            );
          }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80]')} aria-hidden="true">
            <UserPlus className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'मुफ़्त अकाउंट बनाएँ' : 'Create Free Account'}</span>
            <span className={subCls}>
              {hi ? 'प्रोग्रेस व रैंक सेव · ₹40 वॉलेट बोनस' : 'Save progress & rank · ₹40 wallet bonus'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </button>
      ) : (
        <a
          href="/signup"
          onClick={(e) => { track('signup'); go('signup')(e); }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80]')} aria-hidden="true">
            <UserPlus className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'मुफ़्त अकाउंट बनाएँ' : 'Create Free Account'}</span>
            <span className={subCls}>
              {hi ? 'प्रोग्रेस व रैंक सेव · ₹40 वॉलेट बोनस' : 'Save progress & rank · ₹40 wallet bonus'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </a>
      )}

      {hasPassPro ? (
        <a
          href={mockHref}
          onClick={(e) => { track('pro_mocks'); go(mockRoute)(e); }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]')} aria-hidden="true">
            <Award className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'Pass Pro सक्रिय है' : 'Pass Pro Active'}</span>
            <span className={subCls}>
              {hi ? 'सभी मॉक, PYQ और PDF अनलॉक हैं' : 'All mocks, PYQs and PDFs are unlocked'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </a>
      ) : onOpenPassPro ? (
        <button
          type="button"
          onClick={() => { track('pass_pro'); onOpenPassPro('paid'); }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]')} aria-hidden="true">
            <Award className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'Pass Pro — ₹49 देय' : 'Pass Pro — Pay ₹49'}</span>
            <span className={subCls}>
              {hi ? '₹99 बेस · 18 महीने · सभी मॉक व PYQ अनलॉक' : '₹99 base · 18 months · all mocks & PYQs unlocked'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </button>
      ) : (
        <a
          href="/pricing"
          onClick={(e) => { track('pass_pro'); go('pricing')(e); }}
          className={`${tileBase} ${tileLight}`}
        >
          <span className={iconBox('bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]')} aria-hidden="true">
            <Award className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className={titleCls}>{hi ? 'Pass Pro — ₹49 देय' : 'Pass Pro — Pay ₹49'}</span>
            <span className={subCls}>
              {hi ? '₹99 बेस · 18 महीने · सभी मॉक व PYQ अनलॉक' : '₹99 base · 18 months · all mocks & PYQs unlocked'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 ml-auto shrink-0 text-[#EA580C] mt-1 hidden sm:block" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
