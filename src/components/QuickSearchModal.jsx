import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  ArrowRight,
  FileCheck2,
  BookOpen,
  MapPin,
  Wrench,
  CheckSquare,
  Sparkles,
  Bookmark,
  Compass,
} from 'lucide-react';
import { TOOL_SUBROUTES, SEO_ROUTES } from '../utils/seoConfig';
import { NCERT_SEO_CHAPTERS, RRB_ZONE_SEO_ENTRIES } from '../data/seoExpansionData';
import { getAllStudyGuides } from '../data/studyGuidesData';
import { PYQ_TOPICS } from '../data/pyqTopicsData';
import { NOTES_CATEGORIES } from '../data/notesCategoriesData';

// Hindi / Hinglish aliases so queries like "ntpc syllabus hindi",
// "alp cutoff", "ganit notes" or "roz ka quiz" find the right page.
const ROUTE_ALIASES = [
  [/^hi\//, 'hindi hindi mein hindi me'],
  [/^rrb-/, 'railway bharti exam syllabus pattern mock test'],
  [/cutoff$/, 'cutoff katof safe score marks'],
  [/^daily-quiz$/, 'daily quiz roz ka quiz aaj ka quiz'],
  [/^hi\/daily-quiz$/, 'daily quiz hindi roz ka quiz aaj ka quiz hindi'],
  [/current-affairs$/, 'current affairs karant afeyars gk samanya gyan'],
  [/^notes\//, 'notes nots pdf formula sheet'],
  [/^pyq\//, 'pyq previous year questions purane sawal topic wise'],
  [/^pyq-explorer$/, 'pyq previous year questions purane sawal'],
  [/^mock-tests$/, 'mock test practice set cbt test series'],
  [/^free-pdfs$/, 'free pdf notes formula sheet download'],
  [/^pricing$/, 'price pass pro plan fees kitne ka'],
];
function aliasesFor(routeKey) {
  return ROUTE_ALIASES.filter(([re]) => re.test(routeKey)).map(([, a]) => a).join(' ');
}
const QUERY_SYNONYMS = {
  ganit: 'mathematics maths',
  vigyan: 'science',
  reasoning: 'reasoning tark',
  tark: 'reasoning',
  samanya: 'general awareness gk',
  gyan: 'general awareness gk',
  katof: 'cutoff',
  nots: 'notes',
  bharti: 'railway exam',
  roz: 'daily',
  aaj: 'daily today',
};

export default function QuickSearchModal({
  isOpen,
  onClose,
  railwayTests = [],
  onSelectTab,
  onStartMock,
  onOpenMistakes,
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery('');
    setSelectedIndex(0);
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const searchIndex = useMemo(() => {
    const items = [];

    // 1. Core Destinations & Tools
    TOOL_SUBROUTES.forEach((t) => {
      items.push({
        id: `tool:${t.routeKey}`,
        category: 'Tool',
        title: t.title.replace(/\s*\|\s*RailwayPrep PRO$/i, ''),
        subtitle: t.description.slice(0, 95) + '...',
        keywords: `${t.keywords || ''} ${t.path}`,
        icon: t.routeKey.includes('answer-key') ? FileCheck2 : t.routeKey.includes('photo-doubt') ? Sparkles : Wrench,
        accent: 'text-teal-400 bg-teal-500/15 border-teal-500/30',
        action: () => onSelectTab(t.routeKey),
      });
    });

    // 2. Study Guides
    try {
      const guides = getAllStudyGuides();
      guides.forEach((g) => {
        items.push({
          id: `guide:${g.slug}`,
          category: 'Guide',
          title: g.title,
          subtitle: g.description?.slice(0, 95) || 'Official Railway Study Guide',
          keywords: `${g.keywords || ''} ${g.slug}`,
          icon: Compass,
          accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
          action: () => onSelectTab(`guides/${g.slug}`),
        });
      });
    } catch {}

    // 3. 26 NCERT Class 9 & 10 Science Chapters
    NCERT_SEO_CHAPTERS.forEach((ch) => {
      items.push({
        id: `ncert:${ch.slug}`,
        category: `${ch.classLabel} ${ch.subjectLabel}`,
        title: `Ch ${ch.chapterNumber}: ${ch.titleEn} (${ch.titleHi})`,
        subtitle: `${ch.pyqHits}+ RRB PYQs • Bilingual Visual Notes & Quiz`,
        keywords: `${ch.keywords} ${ch.slug} ncert science`,
        icon: BookOpen,
        accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
        action: () => onSelectTab(`notes/${ch.slug}`),
      });
    });

    // 4. 21 RRB Zones
    RRB_ZONE_SEO_ENTRIES.forEach((z) => {
      items.push({
        id: `rrb:${z.slug}`,
        category: `RRB ${z.code}`,
        title: `${z.name} (${z.code}) — Cutoff & Notices`,
        subtitle: `${z.railwayZone} • ${z.states} • Competition: ${z.competition}`,
        keywords: `${z.keywords} ${z.states} ${z.slug}`,
        icon: MapPin,
        accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
        action: () => onSelectTab(`rrb/${z.slug}`),
      });
    });

    // 5. Core Routes
    SEO_ROUTES.filter((r) => !r.routeKey.startsWith('legal') && !r.routeKey.startsWith('pyq/') && !NOTES_CATEGORIES.some((c) => c.routeKey === r.routeKey)).forEach((r) => {
      if (items.some((x) => x.id.endsWith(r.routeKey))) return;
      items.push({
        id: `route:${r.routeKey}`,
        category: 'Section',
        title: r.title.replace(/\s*\|\s*RailwayPrep PRO$/i, ''),
        subtitle: r.description.slice(0, 95) + '...',
        keywords: `${r.keywords || ''} ${r.path} ${aliasesFor(r.routeKey)}`,
        icon: CheckSquare,
        accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
        action: () => onSelectTab(r.routeKey),
      });
    });

    // 5b. Topic PYQ pages (deep-link into pre-filtered explorer) + notes categories
    PYQ_TOPICS.forEach((t) => {
      items.push({
        id: `pyq-topic:${t.slug}`,
        category: 'Topic PYQs',
        title: `${t.name} PYQs (${t.count.toLocaleString('en-IN')})`,
        subtitle: `${t.nameHi} · about ${t.avgPerShift} questions per shift`,
        keywords: `${t.name} ${t.nameHi} ${t.subject} pyq previous year questions purane sawal ${t.slug}`,
        icon: BookOpen,
        accent: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
        action: () => onSelectTab('pyq-explorer', { search: `?topic=${t.slug}` }),
      });
    });
    NOTES_CATEGORIES.forEach((c) => {
      items.push({
        id: `notes-cat:${c.slug}`,
        category: 'Subject Notes',
        title: `${c.name} Notes (${c.count} items)`,
        subtitle: `${c.nameHi} notes · Hindi + English`,
        keywords: `${c.name} ${c.nameHi} notes nots pdf ${c.slug}`,
        icon: BookOpen,
        accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
        action: () => onSelectTab(c.routeKey),
      });
    });

    // 6. Mock Tests (Top representative & full list)
    railwayTests.forEach((test) => {
      items.push({
        id: `test:${test.id}`,
        category: test.stage || test.exam || 'CBT Mock',
        title: test.title,
        subtitle: `${test.totalQuestions} Qs • ${test.durationMinutes} Min • ${test.shiftTime || 'Official Pattern'}`,
        keywords: `${test.exam || ''} ${test.subTitle || ''} ${test.badge || ''} ${test.trade || ''}`,
        icon: CheckSquare,
        accent: 'text-teal-400 bg-teal-500/15 border-teal-500/30',
        action: () => onStartMock(test),
      });
    });

    return items;
  }, [railwayTests, onSelectTab, onStartMock]);

  const curatedFeatured = useMemo(() => {
    const picks = [
      searchIndex.find((x) => x.id === 'tool:tools/rrb-paramedical-answer-key-calculator'),
      searchIndex.find((x) => x.id === 'tool:tools/rrb-answer-key-calculator'),
      searchIndex.find((x) => x.id === 'tool:tools/ai-photo-doubt-solver'),
      searchIndex.find((x) => x.id === 'tool:tools/railway-pyq-weightage-repeated'),
      searchIndex.find((x) => x.id === 'tool:tools/alp-cbat-psycho-test'),
      searchIndex.find((x) => x.id === 'route:super-coaching'),
      searchIndex.find((x) => x.id === 'route:pyq-explorer'),
      {
        id: 'action:mistakes',
        category: 'Revision',
        title: 'गलती डायरी (Mistake Notebook & Spaced Repetition)',
        subtitle: 'Revise wrong mock questions via Day 1 → 3 → 7 → 21 CBT Re-Test',
        icon: Bookmark,
        accent: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
        action: () => onOpenMistakes?.(),
      },
      searchIndex.find((x) => x.id.startsWith('test:')),
    ].filter(Boolean);
    return picks;
  }, [searchIndex, onOpenMistakes]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return curatedFeatured;
    const rawTokens = q.split(/\s+/).filter(Boolean);
    const tokens = [...new Set(rawTokens.flatMap((tok) => [tok, ...(QUERY_SYNONYMS[tok] || '').split(/\s+/).filter(Boolean)]))];
    const wantsHindi = rawTokens.includes('hindi');
    const scored = [];
    for (const item of searchIndex) {
      const titleLow = item.title.toLowerCase();
      const hay = `${titleLow} ${item.category.toLowerCase()} ${item.subtitle.toLowerCase()} ${(item.keywords || '').toLowerCase()}`;
      // Every raw token (or one of its synonyms) must match somewhere.
      const tokenOk = rawTokens.every((tok) => {
        if (hay.includes(tok)) return true;
        return (QUERY_SYNONYMS[tok] || '').split(/\s+/).filter(Boolean).some((syn) => hay.includes(syn));
      });
      if (!tokenOk) continue;
      let score = 0;
      if (titleLow.startsWith(q)) score += 100;
      else if (titleLow.includes(q)) score += 60;
      if (item.category === 'Tool' || item.category === 'Guide') score += 20;
      if (item.category === 'Topic PYQs' || item.category === 'Subject Notes') score += 25;
      if (wantsHindi && (item.id.includes('hi/') || item.id === 'route:hi')) score += 40;
      if (tokens.some((tok) => titleLow.includes(tok))) score += 10;
      scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 14).map((s) => s.item);
  }, [query, searchIndex, curatedFeatured]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectItem = (item) => {
    if (!item) return;
    onClose();
    item.action?.();
  };

  const handleInputKeyDown = (e) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectItem(results[selectedIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[4dvh] sm:pt-[12vh] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-4 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Global RailwayPrep Search"
    >
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl bg-slate-900 border border-slate-700/90 shadow-2xl overflow-hidden">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="w-4 h-4 text-teal-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search mocks, NTPC syllabus Hindi, cutoff, notes, PYQ topics..."
            className="w-full min-w-0 bg-transparent text-base sm:text-sm text-white placeholder:text-slate-400 focus:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="quick-search-results"
            aria-activedescendant={results[selectedIndex] ? `quick-search-${results[selectedIndex].id}` : undefined}
            aria-label="Search RailwayPrep"
          />
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono font-bold cursor-pointer shrink-0 flex items-center gap-1"
            aria-label="Close search"
          >
            <span>ESC</span>
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Results List */}
        <div id="quick-search-results" role="listbox" aria-label="Search results" className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {query.trim() ? `Matches (${results.length})` : 'Quick Jump Destinations'}
          </div>

          {results.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <p className="text-sm font-semibold text-slate-300">
                No direct matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Try searching &ldquo;ALP&rdquo;, &ldquo;NTPC&rdquo;, &ldquo;Answer Key&rdquo;, &ldquo;Cell&rdquo;, &ldquo;Prayagraj&rdquo;, or &ldquo;CBAT&rdquo;.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon || Search;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelectItem(item)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-teal-500/15 border border-teal-500/35'
                      : 'border border-transparent hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                          {item.category}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-teal-400' : 'text-slate-400'}`} />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Legend */}
        <div className="px-4 py-2 border-t border-slate-800 bg-slate-950/60 hidden min-[420px]:flex items-center justify-between gap-2 text-[10px] text-slate-400 shrink-0">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-slate-800 font-mono">↵</kbd> Open</span>
          </div>
          <span>RailwayPrep Instant Spotlight</span>
        </div>
      </div>
    </div>
  );
}
