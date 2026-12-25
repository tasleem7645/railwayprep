import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  ChevronRight,
  FileCheck2,
  BookOpen,
  MapPin,
  Wrench,
  CheckSquare,
  Sparkles,
  Bookmark,
  Compass,
  Clock,
  TrendingUp,
  TrainFront,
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
  [/^(hi\/)?ssc-/, 'ssc gd mts cgl chsl delhi police constable selection post phase matriculation higher secondary graduation havaldar exam syllabus pattern mock test'],
  [/^tools\/ssc-/, 'ssc answer key checker cutoff score'],
  [/^tools\/(rrb|alp|ntpc)/, 'railway rrb answer key checker cutoff score'],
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
  ssc: 'ssc gd mts cgl chsl delhi police selection post',
  selection: 'ssc selection post phase',
  phase: 'ssc selection post phase',
  delhi: 'ssc delhi police constable',
  police: 'ssc delhi police constable',
  cgl: 'ssc cgl tier-2 dest jso aao',
  dest: 'ssc cgl dest typing',
  constable: 'ssc gd delhi police constable',
  havaldar: 'ssc mts',
  roz: 'daily',
  aaj: 'daily today',
};

const RECENT_KEY = 'railwayprep_recent_searches';
const TRENDING_RAILWAY_TERMS = [
  'NTPC CBT 1 mock test',
  'ALP CBT-1 mock test',
  'ALP CBT-2 full mock test',
  'Group D mock test',
  'RRB JE mock test',
  'Technician mock test',
  'RPF Constable mock test',
  'Answer Key Checker',
  'Railway salary calculator',
  'Current affairs today',
];
const TRENDING_SSC_TERMS = [
  'SSC GD mock test',
  'SSC CGL Tier-II mock test',
  'SSC CHSL Tier-I mock test',
  'SSC CHSL Tier-II mock test',
  'SSC CHSL typing test',
  'SSC Delhi Police Constable mock test',
  'SSC Selection Post mock test',
  'SSC Stenographer mock test',
  'SSC SI Delhi Police mock test',
  'SSC CAPF Sub Inspector Paper 1',
  'SSC JE Civil mock test',
  'SSC JE Electrical mock test',
  'SSC JE Paper-II Civil previous year paper',
  'SSC Stenographer dictation skill test',
];
const GROUP_ORDER = ['Exams', 'Tests', 'Notes', 'Tools'];

function loadRecentSearches() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()).slice(0, 6) : [];
  } catch {
    return [];
  }
}

function groupForRoute(routeKey) {
  const k = String(routeKey || '').replace(/^hi\//, '');
  if (/^(tools|pricing|about-us|contact-us)/.test(k)) return 'Tools';
  if (/mock|live-test|daily-quiz|pyq|challenge/.test(k)) return 'Tests';
  if (/notes|free-pdf|guide|syllabus|study|super-coaching|books|current-affairs|ncert/.test(k)) return 'Notes';
  return 'Exams';
}

// Board separation: Exams/Tests/Tools results are sub-headed Railway vs SSC
// (generic items with no board signal stay unbadged under their group).
const BOARD_GROUPS = ['Exams', 'Tests', 'Tools'];
function boardForItem(item) {
  const hay = `${item.id || ''} ${item.title || ''} ${item.category || ''} ${item.keywords || ''}`.toLowerCase();
  if (/\bssc\b|ssc-|ssc\//.test(hay)) return 'SSC';
  if (/\brrb\b|railway|\balp\b|\bntpc\b|group d|technician|rpf|cbat/.test(hay)) return 'Railway';
  return null;
}
const BOARD_RANK = { Railway: 0, SSC: 1 };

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
  const [recentSearches, setRecentSearches] = useState(loadRecentSearches);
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
        group: 'Tools',
        title: t.title.replace(/\s*\|\s*RailwayPrep PRO$/i, ''),
        subtitle: t.description.slice(0, 95) + '...',
        keywords: `${t.keywords || ''} ${t.path}`,
        icon: t.routeKey.includes('answer-key') ? FileCheck2 : t.routeKey.includes('photo-doubt') ? Sparkles : Wrench,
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
        group: 'Notes',
          title: g.title,
          subtitle: g.description?.slice(0, 95) || 'Railway exam study guide',
          keywords: `${g.keywords || ''} ${g.slug}`,
          icon: Compass,
          action: () => onSelectTab(`guides/${g.slug}`),
        });
      });
    } catch {}

    // 3. 26 NCERT Class 9 & 10 Science Chapters
    NCERT_SEO_CHAPTERS.forEach((ch) => {
      items.push({
          id: `ncert:${ch.slug}`,
        category: `${ch.classLabel} ${ch.subjectLabel}`,
        group: 'Notes',
        title: `Ch ${ch.chapterNumber}: ${ch.titleEn} (${ch.titleHi})`,
        subtitle: `${ch.classLabel} ${ch.subjectLabel} · Bilingual notes and quiz`,
        keywords: `${ch.keywords} ${ch.slug} ncert science`,
        icon: BookOpen,
        action: () => onSelectTab(`notes/${ch.slug}`),
      });
    });

    // 4. 21 RRB Zones
    RRB_ZONE_SEO_ENTRIES.forEach((z) => {
      items.push({
          id: `rrb:${z.slug}`,
        category: `RRB ${z.code}`,
        group: 'Exams',
        title: `${z.name} (${z.code}) — Cutoff and Notices`,
        subtitle: `${z.railwayZone} • ${z.states} • Competition: ${z.competition}`,
        keywords: `${z.keywords} ${z.states} ${z.slug}`,
        icon: MapPin,
        action: () => onSelectTab(`rrb/${z.slug}`),
      });
    });

    // 5. Core Routes
    SEO_ROUTES.filter((r) => !r.routeKey.startsWith('legal') && !r.routeKey.startsWith('pyq/') && !NOTES_CATEGORIES.some((c) => c.routeKey === r.routeKey)).forEach((r) => {
      if (items.some((x) => x.id.endsWith(r.routeKey))) return;
      items.push({
        id: `route:${r.routeKey}`,
        category: 'Section',
        group: groupForRoute(r.routeKey),
        title: r.title.replace(/\s*\|\s*RailwayPrep PRO$/i, ''),
        subtitle: r.description.slice(0, 95) + '...',
        keywords: `${r.keywords || ''} ${r.path} ${aliasesFor(r.routeKey)}`,
        icon: CheckSquare,
        action: () => onSelectTab(r.routeKey),
      });
    });

    // 5b. Topic PYQ pages (deep-link into pre-filtered explorer) + notes categories
    PYQ_TOPICS.forEach((t) => {
      items.push({
        id: `pyq-topic:${t.slug}`,
        category: 'Topic PYQs',
        group: 'Tests',
        title: `${t.name} PYQs (${t.count.toLocaleString('en-IN')})`,
        subtitle: `${t.nameHi} · about ${t.avgPerShift} questions per shift`,
        keywords: `${t.name} ${t.nameHi} ${t.subject} pyq previous year questions purane sawal ${t.slug}`,
        icon: BookOpen,
        action: () => onSelectTab('pyq-explorer', { search: `?topic=${t.slug}` }),
      });
    });
    NOTES_CATEGORIES.forEach((c) => {
      items.push({
        id: `notes-cat:${c.slug}`,
        category: 'Subject Notes',
        group: 'Notes',
        title: `${c.name} Notes (${c.count} items)`,
        subtitle: `${c.nameHi} notes · Hindi + English`,
        keywords: `${c.name} ${c.nameHi} notes nots pdf ${c.slug}`,
        icon: BookOpen,
        action: () => onSelectTab(c.routeKey),
      });
    });

    // 6. Mock Tests (Top representative & full list)
    railwayTests.forEach((test) => {
      items.push({
        id: `test:${test.id}`,
        category: test.stage || test.exam || 'CBT Mock',
        group: 'Tests',
        free: Boolean(test.isFreeDemo) || /free/i.test(test.badge || ''),
        title: test.title,
        subtitle: `${test.totalQuestions} questions · ${test.durationMinutes} minutes`,
        keywords: `${test.exam || ''} ${test.subTitle || ''} ${test.badge || ''} ${test.trade || ''}`,
        icon: CheckSquare,
        action: () => onStartMock(test),
      });
    });

    // 7. Mistake Diary (also shown in curated picks below)
    items.push({
      id: 'action:mistakes',
      category: 'Revision',
      group: 'Tools',
      title: 'Mistake Diary',
      subtitle: 'Revise wrong answers with spaced repetition',
      keywords: 'mistake diary notebook galti revision wrong answers spaced repetition',
      icon: Bookmark,
      action: () => onOpenMistakes?.(),
    });

    return items;
  }, [railwayTests, onSelectTab, onStartMock, onOpenMistakes]);

  const curatedFeatured = useMemo(() => {
    const picks = [
      searchIndex.find((x) => x.id === 'tool:tools/rrb-paramedical-answer-key-calculator'),
      searchIndex.find((x) => x.id === 'tool:tools/rrb-answer-key-calculator'),
      searchIndex.find((x) => x.id === 'tool:tools/ai-photo-doubt-solver'),
      searchIndex.find((x) => x.id === 'tool:tools/railway-pyq-weightage-repeated'),
      searchIndex.find((x) => x.id === 'tool:tools/alp-cbat-psycho-test'),
      searchIndex.find((x) => x.id === 'route:ssc-gd'),
      searchIndex.find((x) => x.id === 'route:super-coaching'),
      searchIndex.find((x) => x.id === 'route:pyq-explorer'),
      searchIndex.find((x) => x.id === 'action:mistakes'),
      searchIndex.find((x) => x.id.startsWith('test:') && x.free) || searchIndex.find((x) => x.id.startsWith('test:')),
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

  // Group-ordered view of the same results, so keyboard order matches the screen.
  const displayResults = useMemo(
    () =>
      GROUP_ORDER.flatMap((g) => {
        const inGroup = results.filter((r) => (r.group || 'Exams') === g);
        if (!BOARD_GROUPS.includes(g)) return inGroup;
        // Railway rows first, then SSC, then board-neutral — screen order and
        // keyboard order stay identical because both read displayResults.
        return [...inGroup].sort(
          (a, b) => (BOARD_RANK[boardForItem(a)] ?? 2) - (BOARD_RANK[boardForItem(b)] ?? 2)
        );
      }),
    [results]
  );

  if (!isOpen) return null;

  const rememberSearch = (term) => {
    const t = String(term || '').trim();
    if (!t) return;
    setRecentSearches((prev) => {
      const next = [t, ...prev.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSelectItem = (item) => {
    if (!item) return;
    rememberSearch(query);
    onClose();
    item.action?.();
  };

  const handleInputKeyDown = (e) => {
    if (displayResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % displayResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + displayResults.length) % displayResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectItem(displayResults[selectedIndex]);
    }
  };

  const queryActive = query.trim().length > 0;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[3dvh] sm:pt-[10vh] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-4 overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label="Search RailwayPrep"
    >
      <div
        className="fixed inset-0 bg-[#102A43]/45 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex flex-col rounded-3xl bg-[#F5F8FC] border border-[#DCE6F0] shadow-2xl overflow-hidden">
        {/* Search box + Cancel (single close affordance) */}
        <div className="flex items-center gap-2.5 px-3.5 py-3 bg-white dark:bg-[#141822] border-b border-[#E3EAF2] dark:border-[#252B3B]">
          <div className="flex-1 min-w-0 flex items-center gap-2 px-3.5 rounded-2xl bg-[#F5F8FC] border border-[#DCE6F0] focus-within:border-[#C24E0A]">
            <Search className="w-4.5 h-4.5 text-[#5B6B7C] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search tests, notes, tools…"
              className="w-full min-w-0 min-h-[44px] bg-transparent text-base sm:text-sm font-semibold text-[#102A43] placeholder:font-normal placeholder:text-[#8CA0B5] focus:outline-none"
              role="combobox"
              aria-expanded="true"
              aria-controls="quick-search-results"
              aria-activedescendant={displayResults[selectedIndex] ? `quick-search-${displayResults[selectedIndex].id}` : undefined}
              aria-label="Search RailwayPrep"
              style={{ outline: 'none', boxShadow: 'none' }}
            />
            {queryActive && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search text"
                className="min-w-[32px] min-h-[32px] rounded-full text-[#5B6B7C] hover:bg-[#EEF3F9] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-1 text-sm font-bold text-[#C24E0A] cursor-pointer shrink-0"
          >
            Cancel
          </button>
        </div>

        <div id="quick-search-results" role="listbox" aria-label="Search results" className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-3 space-y-4">
          {!queryActive && recentSearches.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[15px] font-extrabold text-[#102A43]">Recent searches</h3>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([]);
                    try {
                      localStorage.removeItem(RECENT_KEY);
                    } catch {}
                  }}
                  className="text-xs font-bold text-[#5B6B7C] hover:text-[#C24E0A] cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-2 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[13px] text-[#102A43] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C24E0A]"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#5B6B7C]" />
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {!queryActive && (
            <section>
              <h3 className="text-[15px] font-extrabold text-[#102A43] mb-2">Trending — Railway</h3>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING_RAILWAY_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-2 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[13px] text-[#102A43] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C24E0A]"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-[#C24E0A]" />
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {!queryActive && (
            <section>
              <h3 className="text-[15px] font-extrabold text-[#102A43] mb-2">Trending — SSC</h3>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING_SSC_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-2 rounded-full bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] text-[13px] text-[#102A43] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C24E0A]"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-[#1D6FB8]" />
                    {term}
                  </button>
                ))}
              </div>
            </section>
          )}

          {displayResults.length === 0 ? (
            <div className="py-10 px-4 text-center bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B]">
              <p className="text-sm font-bold text-[#102A43]">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#5B6B7C] mt-1">
                Try &ldquo;ALP&rdquo;, &ldquo;NTPC&rdquo;, &ldquo;SSC GD&rdquo;, &ldquo;SSC MTS&rdquo;, &ldquo;SSC CGL&rdquo;, &ldquo;SSC CHSL&rdquo;, &ldquo;DEST&rdquo;, &ldquo;Answer Key&rdquo; or &ldquo;CBAT&rdquo;.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold text-[#5B6B7C]">
                {queryActive ? `Results for '${query.trim()}'` : 'Popular on RailwayPrep'}
              </p>
              {GROUP_ORDER.map((group) => {
                const groupItems = displayResults
                  .map((item, idx) => ({ item, idx }))
                  .filter(({ item }) => (item.group || 'Exams') === group);
                if (groupItems.length === 0) return null;
                return (
                  <section key={group} className="bg-white dark:bg-[#141822] rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] shadow-sm px-3.5 py-3">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#102A43] mb-1">
                      {group}
                    </h3>
                    <div className="divide-y divide-[#EEF3F9]">
                      {groupItems.map(({ item, idx }, pos) => {
                        const board = BOARD_GROUPS.includes(group) ? boardForItem(item) : null;
                        const prevBoard = pos > 0 ? boardForItem(groupItems[pos - 1].item) : null;
                        const showBoardHeading = board && board !== prevBoard;
                        const Icon = item.icon || (group === 'Exams' ? TrainFront : Search);
                        const isSelected = idx === selectedIndex;
                        return (
                          <React.Fragment key={item.id}>
                          {showBoardHeading && (
                            <p className="pt-2.5 pb-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#C24E0A]">
                              {board}
                            </p>
                          )}
                          <button
                            key={item.id}
                            id={`quick-search-${item.id}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            onClick={() => handleSelectItem(item)}
                            className={`w-full text-left py-2.5 px-1.5 -mx-1.5 rounded-xl flex items-center gap-3 cursor-pointer ${
                              isSelected ? 'bg-[#FFF3EC]' : 'hover:bg-[#F5F8FC]'
                            }`}
                          >
                            <span className="w-10 h-10 rounded-full bg-[#EAF2FB] text-[#102A43] flex items-center justify-center shrink-0">
                              <Icon className="w-4.5 h-4.5" />
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="flex items-center gap-2 min-w-0">
                                <span className="text-sm font-bold text-[#102A43] truncate">{item.title}</span>
                                {board && (
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide shrink-0 ${board === 'SSC' ? 'bg-[#E0EAFF] text-[#1D4ED8]' : 'bg-[#FFF3EC] text-[#C24E0A]'}`}>
                                    {board}
                                  </span>
                                )}
                                {item.free && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#DFF2E4] text-[#1E7A46] text-[10px] font-extrabold tracking-wide shrink-0">
                                    FREE
                                  </span>
                                )}
                              </span>
                              <span className="block text-xs text-[#5B6B7C] truncate mt-0.5">{item.subtitle}</span>
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#5B6570] dark:text-[#94A3B8] shrink-0" />
                          </button>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </>
          )}
        </div>

        <div className="px-3.5 pb-3.5 pt-1 bg-[#F5F8FC] shrink-0">
          <p className="hidden sm:flex items-center justify-center gap-3 text-[10px] text-[#5B6570] dark:text-[#94A3B8] pb-2">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
            <span>Esc Close</span>
          </p>
          <div className="rounded-2xl bg-[#102A43] text-white text-center text-[13px] font-bold px-4 py-3">
            Search across 8,300+ tests and 21,483+ PYQs
          </div>
        </div>
      </div>
    </div>
  );
}
