import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Lightbulb,
  ListChecks,
  Play,
  Search,
} from 'lucide-react';
import { Chip, StatCard, StatGrid } from './VisualBits';
import { getAllStudyGuides, getStudyGuideBySlug } from '../data/studyGuidesData';
import { trackEvent } from '../utils/googleServices';
import InfographicTemplateSVG from './infographics/InfographicTemplateSVG';
import { STUDY_GUIDE_INFOGRAPHICS, RRB_PIPELINE_INFOGRAPHIC } from '../data/infographics/portalInfographicsData';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';

// Colour-coding per guide category (presentation only).
const CATEGORY_TONES = {
  'Exam Blueprint': 'navy',
  'Formulas & Notes': 'orange',
  'Maths Mastery': 'blue',
  'NCERT Science': 'green',
  'Cutoff & Strategy': 'amber',
  'General Awareness': 'blue',
  'Reasoning Mastery': 'orange',
};
const categoryTone = (cat) => CATEGORY_TONES[cat] || 'navy';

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
      <div className={SEO_PAGE}>
        <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 min-w-0 break-words">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href="/guides"
              onClick={(e) => {
                e.preventDefault();
                handleOpenGuide(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Exam &amp; Formula Study Guides</span>
            </a>
            <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8] font-semibold">
              <Chip tone={categoryTone(activeGuide.category)}>{activeGuide.category}</Chip>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {activeGuide.readTime}
              </span>
              <span>Updated {activeGuide.updatedAt}</span>
            </div>
          </div>

          {/* Option 1 Charcoal Guide Masthead Hero */}
          <header className={SEO_HERO}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                {activeGuide.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#FDBA74]" /> {activeGuide.readTime}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-black text-white leading-tight tracking-tight max-w-4xl">
              {activeGuide.title}
            </h1>
            <p className="mt-2.5 text-[14px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
              {activeGuide.description}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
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
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Play className="w-4 h-4 fill-white" />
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
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#FDBA74]" />
                  <span>{activeGuide.secondaryAction.label}</span>
                </button>
              )}
            </div>
          </header>

          <StatGrid cols={3}>
            <StatCard icon={Layers} tone={categoryTone(activeGuide.category)} label="Category" value={activeGuide.category} />
            <StatCard icon={ListChecks} tone="orange" label="Sections in this guide" value={activeGuide.sections.length} sub="Jump via Table of Contents" />
            <StatCard icon={Clock} tone="blue" label="Reading time" value={activeGuide.readTime} sub={`Updated ${activeGuide.updatedAt}`} />
          </StatGrid>

          {/* Option 1 Asymmetric Sticky Left TOC + Editorial Reading Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-5">
              <nav aria-label="Guide contents" className={`${SEO_CARD} p-4 sm:p-5`}>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                  <h2 className="text-[12.5px] font-black uppercase tracking-wider text-[#111827] dark:text-[#F8FAFC]">
                    Table of Contents
                  </h2>
                  <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                    {activeGuide.sections.length} Sections
                  </span>
                </div>
                <ol className="mt-3 space-y-2 list-none">
                  {activeGuide.sections.map((sec, i) => (
                    <li key={sec.heading}>
                      <a
                        href={`#guide-section-${i + 1}`}
                        className="flex items-start gap-2.5 px-2.5 py-1.5 rounded-xl text-[13.5px] font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] hover:text-[#EA580C] transition-colors"
                      >
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white text-[10.5px] font-extrabold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-snug">{sec.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              {guideInfographic && (
                <div className={`${SEO_CARD} p-3`}>
                  <InfographicTemplateSVG
                    spec={guideInfographic}
                    lang="hi"
                    badgeLabel="Exam Visual Blueprint & Flowchart"
                  />
                </div>
              )}
            </aside>

            <div className="lg:col-span-8 space-y-6">
              {activeGuide.sections.map((sec, secIndex) => (
                <section
                  key={sec.heading}
                  id={`guide-section-${secIndex + 1}`}
                  className={`${SEO_CARD} p-5 sm:p-7 space-y-4 scroll-mt-24`}
                >
                  <h2 className="flex items-start gap-3 text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#EA580C] text-white rp-keep-white text-[13px] font-extrabold shrink-0">
                      {secIndex + 1}
                    </span>
                    <span className="pt-0.5">{sec.heading}</span>
                  </h2>

                  {sec.paragraphs?.length > 0 && (
                    <div className="space-y-3 text-[14.5px] sm:text-[15.5px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}

                  {sec.bullets?.length > 0 && (
                    <ul className="space-y-2 text-[14.5px] sm:text-[15px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed list-none">
                      {sec.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-1" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.table?.rows?.length > 0 && (
                    <div className={SEO_TABLE_WRAP}>
                      <table className="w-full min-w-[520px] text-left border-collapse text-xs sm:text-[13px]">
                        <thead>
                          <tr className="bg-[#F8FAFC] dark:bg-[#1A202C] border-b border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8] font-black">
                            {sec.table.headers.map((h) => (
                              <th key={h} className="px-3.5 py-2.5 whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#252B3B] text-[#111827] dark:text-[#F8FAFC]">
                          {sec.table.rows.map((row, ri) => (
                            <tr key={ri} className="hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                              {row.map((cell, ci) => (
                                <td key={ci} className={`px-3.5 py-2.5 align-top ${ci === 0 ? 'font-bold text-[#111827] dark:text-[#F8FAFC]' : 'text-[#475569] dark:text-[#CBD5E1]'}`}>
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
                    <div className="p-4 rounded-2xl bg-orange-50/80 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/60 border-l-4 border-l-[#EA580C] text-[13.5px] text-[#7C2D12] dark:text-[#FDBA74] flex items-start gap-2.5">
                      <Lightbulb className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-medium">{sec.callout}</span>
                    </div>
                  )}
                </section>
              ))}

              {/* Contextual Answer Key & Zone Rank Internal Links */}
              <section className={`${SEO_CARD} p-5 sm:p-6 space-y-3 border-l-4 border-l-[#EA580C]`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
                    Verify Your RRB Answer Key Score, Normalized Marks &amp; Live Shift Rank
                  </h3>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80] border border-emerald-200 dark:border-emerald-800/60">
                    Zero Ads • 100% Private
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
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
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#2A3244] hover:border-[#EA580C] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] hover:text-[#EA580C] transition-colors"
                    >
                      {item.label} →
                    </a>
                  ))}
                </div>
              </section>

              {/* Related Guides */}
              <aside className={`${SEO_CARD} p-5 sm:p-6 space-y-4`}>
                <h3 className="text-sm font-black text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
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
                      className={`${SEO_MUTED} p-4 hover:border-[#EA580C] transition-colors flex flex-col justify-between gap-2 group`}
                    >
                      <div>
                        <Chip tone={categoryTone(rel.category)}>{rel.category}</Chip>
                        <div className="text-xs sm:text-sm font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#EA580C] mt-2 line-clamp-2">
                          {rel.title}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#C24E0A] dark:text-[#FB923C] inline-flex items-center gap-1">
                        Read Guide <ArrowRight className="w-3 h-3" />
                      </span>
                    </a>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Guides Directory Index View
  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-7">
        <header className={SEO_HERO}>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider mb-3">
            <FileText className="w-3.5 h-3.5" />
            <span>Verified Railway Study Guides &amp; Formula Compendium</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight max-w-3xl">
            Railway Exam Syllabi, Formula Handbooks &amp; Strategy Guides
          </h1>
          <p className="text-[14px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl mt-2">
            Complete, verified reference guides directly from our CEN 2025/2026 official recruitment syllabi, Maths Ch 1–4 shortcuts, 26-chapter NCERT Science catalog, and 21-RRB zone cutoff metrics.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ALP, NTPC, Physics, Cutoff..."
                aria-label="Search study guides"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white rp-keep-white placeholder:text-slate-400 focus:outline-none focus:border-[#EA580C]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                      : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </header>

        <StatGrid>
          <StatCard icon={BookOpen} tone="navy" label="Study guides" value={allGuides.length} sub="Syllabi, formulas and strategy" />
          <StatCard icon={Layers} tone="orange" label="Categories" value={categories.length - 1} sub={categories.slice(1, 4).join(' · ')} />
          <StatCard icon={ListChecks} tone="blue" label="Guide sections" value={allGuides.reduce((sum, g) => sum + (g.sections?.length || 0), 0)} sub="Across all guides" />
          <StatCard icon={CalendarDays} tone="green" label="Showing" value={filteredGuides.length} sub={selectedCategory === 'All' ? 'All categories' : selectedCategory} />
        </StatGrid>

        {filteredGuides.length === 0 && (
          <div className={`${SEO_CARD} px-5 py-10 text-center`}>
            <p className="text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">No guides match your search</p>
            <p className="mt-1 text-[13.5px] text-[#475569] dark:text-[#94A3B8]">Try a different keyword or choose another category.</p>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGuides.map((g) => (
            <a
              key={g.slug}
              href={g.path}
              onClick={(e) => {
                e.preventDefault();
                handleOpenGuide(g.slug);
              }}
              className={`${SEO_CARD} hover:border-[#EA580C] p-5 flex flex-col justify-between gap-4 transition-colors group`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Chip tone={categoryTone(g.category)}>{g.category}</Chip>
                  <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {g.readTime}
                  </span>
                </div>
                <h2 className="text-base font-black text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#EA580C] leading-snug">
                  {g.title}
                </h2>
                <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] leading-relaxed line-clamp-3">
                  {g.description}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#252B3B] flex items-center justify-between text-xs font-bold text-[#C24E0A] dark:text-[#FB923C]">
                <span>Read Full Guide · {g.sections?.length || 0} sections</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
