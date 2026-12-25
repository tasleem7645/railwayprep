import React, { useState } from 'react';
import { ArrowRight, BookOpen, FileQuestion, Home, Radio, Search, Timer } from 'lucide-react';

// Option A 404 page for unknown URLs. The search box opens the existing
// Quick Search modal (same as the navbar search); popular destinations are
// listed below so a mistyped or moved link never becomes a dead end.
const POPULAR_LINKS = [
  { route: 'mock-tests', href: '/mock-tests', label: 'Mock Tests', desc: '8,300+ bilingual CBT mock tests', Icon: Timer },
  { route: 'pyq-explorer', href: '/pyq-explorer', label: 'Previous Year Questions', desc: '21,483+ PYQs with solutions', Icon: FileQuestion },
  { route: 'super-coaching', href: '/super-coaching', label: 'Smart Notes', desc: 'Maths, Science and Reasoning notes', Icon: BookOpen },
  { route: 'live-tests', href: '/live-tests', label: 'Live Tests', desc: 'Daily All-India live test, 9 AM–9 PM IST', Icon: Radio },
];

export default function NotFoundView({ onNavigateTab, onOpenSearch }) {
  const [query, setQuery] = useState('');
  const attemptedPath = (() => {
    try {
      const hashPath = window.location.hash.replace(/^#\/?/, '').trim();
      if (hashPath && window.location.pathname === '/') return `/${hashPath}`;
      return window.location.pathname || '';
    } catch {
      return '';
    }
  })();

  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitSearch = (e) => {
    e.preventDefault();
    if (onOpenSearch) onOpenSearch(query);
  };

  return (
    <div className="bg-[#F5F8FC] text-[#1C2733]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <section className="rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-6 text-center shadow-[0_4px_18px_rgba(16,42,67,0.06)] sm:p-10">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#B34A08]">Error 404</p>
          <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight text-[#102A43] sm:text-[36px]">
            This page could not be found
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-[#3D4A57]">
            The page may have moved, or the link may contain a typing mistake.
            <span className="mt-1 block">यह पृष्ठ नहीं मिला। कृपया नीचे दिए गए लिंक से अपनी तैयारी जारी रखें।</span>
          </p>
          {attemptedPath && attemptedPath !== '/' && (
            <p className="mt-4 break-all text-[13px] text-[#5B6570]">
              Requested address: <span className="font-semibold text-[#102A43]">{attemptedPath}</span>
            </p>
          )}

          <form onSubmit={submitSearch} className="mx-auto mt-7 flex max-w-xl flex-col gap-2.5 sm:flex-row" role="search">
            <label className="sr-only" htmlFor="not-found-search">Search RailwayPrep</label>
            <input
              id="not-found-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tests, PYQs, notes and tools"
              className="min-h-[52px] flex-1 rounded-[10px] border border-[#C9DCEC] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 text-[15px] text-[#1C2733] dark:text-[#F8FAFC] outline-none placeholder:text-[#68707A] dark:text-[#94A3B8] focus:border-[#C24E0A]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[10px] bg-[#C24E0A] px-6 text-[15px] font-bold text-white transition-colors hover:bg-[#B34A08] touch-manipulation"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
          </form>

          <a
            href="/"
            onClick={nav('home')}
            className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-[#1D6FB8] hover:underline"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Go to the home page
          </a>
        </section>

        <h2 className="mt-9 text-xl font-extrabold tracking-tight text-[#102A43]">Popular destinations</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {POPULAR_LINKS.map(({ route, href, label, desc, Icon }) => (
            <a
              key={route}
              href={href}
              onClick={nav(route)}
              className="block min-w-0 rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-5 shadow-[0_4px_18px_rgba(16,42,67,0.06)] transition-colors hover:border-[#C24E0A]"
            >
              <span className="flex items-center gap-2 text-[16px] font-bold text-[#102A43]">
                <Icon className="h-5 w-5 shrink-0 text-[#B34A08]" aria-hidden="true" />
                {label}
              </span>
              <span className="mt-1.5 block text-[14px] leading-relaxed text-[#3D4A57]">{desc}</span>
              <span className="mt-2.5 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#1D6FB8]">
                Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
