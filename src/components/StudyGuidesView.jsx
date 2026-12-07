import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  Lightbulb,
  Play,
  Search,
} from 'lucide-react';
import { getAllStudyGuides, getStudyGuideBySlug } from '../data/studyGuidesData';
import { trackEvent } from '../utils/googleServices';
import InfographicTemplateSVG from './infographics/InfographicTemplateSVG';
import { STUDY_GUIDE_INFOGRAPHICS, RRB_PIPELINE_INFOGRAPHIC } from '../data/infographics/portalInfographicsData';

export default function StudyGuidesView({
  activeGuideSlug = null,
  onSelectGuide,
  onNavigateTab,
}) {
  const allGuides = useMemo(() => getAllStudyGuides(), []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const activeGuide = activeGuideSlug ? getStudyGuideBySlug(activeGuideSlug) : null;

  useEffect(() => {
    if (activeGuide?.slug) {
      trackEvent('guide_open', {
        guide_slug: activeGuide.slug,
        category: activeGuide.category,
      });
    }
  }, [activeGuide?.slug, activeGuide?.category]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(allGuides.map((g) => g.category)))],
    [allGuides]
  );

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allGuides.filter((g) => {
      if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
      if (!q) return true;
      return `${g.title} ${g.description} ${g.category} ${g.keywords}`.toLowerCase().includes(q);
    });
  }, [allGuides, selectedCategory, query]);

  const handleOpenGuide = (slug) => {
    if (onSelectGuide) {
      onSelectGuide(slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (activeGuide) {
    const related = allGuides.filter((g) => g.slug !== activeGuide.slug).slice(0, 3);
    const guideInfographicRaw = STUDY_GUIDE_INFOGRAPHICS[activeGuide.slug] || 'pipeline';
    const guideInfographic =
      guideInfographicRaw === 'pipeline' ? RRB_PIPELINE_INFOGRAPHIC : guideInfographicRaw;
    return (
      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              handleOpenGuide(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-teal-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Exam &amp; Formula Study Guides</span>
          </a>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-semibold">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 font-bold">
              {activeGuide.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {activeGuide.readTime}
            </span>
            <span>Updated {activeGuide.updatedAt}</span>
          </div>
        </div>

        {/* Guide Header Card */}
        <header className="rounded-3xl bg-gradient-to-br from-[#0D1528] via-[#0B1120] to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-2xl space-y-3">
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
            {activeGuide.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {activeGuide.description}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            {activeGuide.ctaAction && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('guide_cta_click', {
                    guide_slug: activeGuide.slug,
                    target_tab: activeGuide.ctaAction.tab,
                  });
                  onNavigateTab?.(activeGuide.ctaAction.tab, activeGuide.ctaAction.search || '');
                }}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:brightness-105 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-teal-950/40"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>{activeGuide.ctaAction.label}</span>
              </button>
            )}
            {activeGuide.secondaryAction && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('guide_cta_click', {
                    guide_slug: activeGuide.slug,
                    target_tab: activeGuide.secondaryAction.tab,
                  });
                  onNavigateTab?.(activeGuide.secondaryAction.tab, '');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-teal-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{activeGuide.secondaryAction.label}</span>
              </button>
            )}
          </div>
        </header>

        {/* Guide Visual Infographic */}
        {guideInfographic && (
          <InfographicTemplateSVG
            spec={guideInfographic}
            lang="hi"
            badgeLabel="Exam Visual Blueprint & Flowchart"
          />
        )}

        {/* Guide Sections */}
        <div className="space-y-6">
          {activeGuide.sections.map((sec) => (
            <section
              key={sec.heading}
              className="rounded-2xl bg-[#0B1120] border border-slate-800/90 p-5 sm:p-7 space-y-4"
            >
              <h2 className="text-lg sm:text-xl font-black text-teal-300 tracking-tight">
                {sec.heading}
              </h2>

              {sec.paragraphs?.length > 0 && (
                <div className="space-y-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {sec.bullets?.length > 0 && (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed list-disc pl-5">
                  {sec.bullets.map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}

              {sec.table?.rows?.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900/95 border-b border-slate-800 text-teal-300 font-black">
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-3.5 py-2.5 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-slate-200">
                      {sec.table.rows.map((row, ri) => (
                        <tr key={ri} className="hover:bg-slate-900/50">
                          {row.map((cell, ci) => (
                            <td key={ci} className={`px-3.5 py-2.5 align-top ${ci === 0 ? 'font-bold text-white' : ''}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.callout && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{sec.callout}</span>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Contextual Answer Key & Zone Rank Internal Links */}
        <section className="rounded-2xl bg-gradient-to-r from-teal-950/35 via-slate-900 to-slate-900 border border-teal-500/30 p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-black text-white">
              Verify Your RRB Answer Key Score, Normalized Marks &amp; Live Shift Rank
            </h3>
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
              Zero Ads • 100% Private
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            आधिकारिक Digialm URL या सेव की गई .HTML शीट से तुरंत Raw व TCS Normalized Rank, विषयवार सटीकता और सभी 21 RRB ज़ोन का कट-ऑफ़ चेक करें:
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/tools/rrb-answer-key-calculator', route: 'tools/rrb-answer-key-calculator', label: 'RRB Answer Key Calculator' },
              { href: '/tools/rrb-alp-answer-key-calculator', route: 'tools/rrb-alp-answer-key-calculator', label: 'ALP CBT-1 / 2 Checker' },
              { href: '/tools/rrb-ntpc-answer-key-calculator', route: 'tools/rrb-ntpc-answer-key-calculator', label: 'NTPC Grad & UG Checker' },
              { href: '/tools/rrb-group-d-answer-key-calculator', route: 'tools/rrb-group-d-answer-key-calculator', label: 'Group D Level-1 Checker' },
              { href: '/tools/rrb-technician-je-answer-key-calculator', route: 'tools/rrb-technician-je-answer-key-calculator', label: 'Tech & JE Checker' },
              { href: '/rrb', route: 'rrb', label: 'All 21 RRB Zone Cutoffs' },
            ].map((item) => (
              <a
                key={item.route}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateTab?.(item.route, '');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/45 text-xs font-bold text-teal-300 transition-colors"
              >
                {item.label} →
              </a>
            ))}
          </div>
        </section>

        {/* Related Guides */}
        <aside className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5 sm:p-6 space-y-4">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">
            Related Railway Exam &amp; Revision Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {related.map((rel) => (
              <a
                key={rel.slug}
                href={rel.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenGuide(rel.slug);
                }}
                className="p-4 rounded-xl bg-[#0B1120] border border-slate-800 hover:border-teal-500/50 transition-colors flex flex-col justify-between gap-2 group"
              >
                <div>
                  <span className="text-[10px] font-black uppercase text-teal-400">
                    {rel.category}
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-white group-hover:text-teal-300 mt-1 line-clamp-2">
                    {rel.title}
                  </div>
                </div>
                <span className="text-[11px] font-bold text-slate-400 group-hover:text-teal-300 inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </aside>
      </article>
    );
  }

  // Guides Directory Index View
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-7">
      <header className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/12 border border-teal-500/30 text-teal-300 text-xs font-bold uppercase">
          <FileText className="w-3.5 h-3.5" />
          <span>Verified Railway Study Guides &amp; Formula Compendium</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Railway Exam Syllabi, Formula Handbooks &amp; Strategy Guides
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Complete, verified reference guides directly from our CEN 2025/2026 official recruitment syllabi, Maths Ch 1–4 shortcuts, 26-chapter NCERT Science catalog, and 21-RRB zone cutoff metrics.
        </p>

        {/* Filter & Search Bar */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ALP, NTPC, Physics, Cutoff..."
              aria-label="Search study guides"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 focus:border-teal-400 text-xs text-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  selectedCategory === cat
                    ? 'bg-teal-500 text-slate-950 font-black'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGuides.map((g) => (
          <a
            key={g.slug}
            href={g.path}
            onClick={(e) => {
              e.preventDefault();
              handleOpenGuide(g.slug);
            }}
            className="rounded-2xl bg-[#0B1120] border border-slate-800 hover:border-teal-500/50 p-5 flex flex-col justify-between gap-4 transition-all group shadow-lg"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 text-[10px] font-black uppercase">
                  {g.category}
                </span>
                <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {g.readTime}
                </span>
              </div>
              <h2 className="text-base font-black text-white group-hover:text-teal-300 leading-snug">
                {g.title}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {g.description}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-bold text-teal-400">
              <span>Read Full Guide</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
