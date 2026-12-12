import React, { useEffect } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  NOTES_CATEGORIES,
  getNotesCategoryBySlug,
  notesCategoryFaqs,
} from '../data/notesCategoriesData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD } from './SeoTemplateShell';

// Subject notes landing page (/notes/<slug>). Item lists and counts come
// from src/data/notesCategoriesData.js, derived from real repo content.
export default function NotesCategoryView({ slug = '', onNavigateTab = null }) {
  const cat = getNotesCategoryBySlug(slug);

  useEffect(() => {
    if (!cat) return undefined;
    return injectPageJsonLd([
      buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'Notes', path: '/notes' },
        { name: `${cat.name} Notes`, path: cat.path },
      ]),
      buildFaqPageSchema(notesCategoryFaqs(cat)),
    ]);
  }, [cat]);

  if (!cat) return null;
  const faqs = notesCategoryFaqs(cat);
  const others = NOTES_CATEGORIES.filter((c) => c.slug !== cat.slug);

  const nav = (e, route) => {
    if (!onNavigateTab || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigateTab(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[var(--rp-text-muted)]" aria-label="Breadcrumb">
        <a href="/" onClick={(e) => nav(e, 'home')} className="text-[var(--rp-link)] hover:underline">Home</a>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <a href="/notes" onClick={(e) => nav(e, 'notes')} className="text-[var(--rp-link)] hover:underline">Notes</a>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="text-[var(--rp-text)] font-semibold">{cat.name} Notes</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#102A43] leading-tight">
          {cat.name} Notes for Railway Exams
        </h1>
        <p className="text-[15px] text-[var(--rp-text-muted)] mt-2">{cat.nameHi} · {cat.count} study items</p>
        <p className="text-[15px] leading-relaxed text-[var(--rp-text)] mt-3">{cat.blurb}</p>
        <div className="flex flex-col min-[430px]:flex-row min-[430px]:flex-wrap gap-2.5 mt-5">
          <a
            href="/mock-tests"
            onClick={(e) => nav(e, 'mock-tests')}
            className="min-h-[48px] justify-center px-5 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[15px] inline-flex items-center gap-1.5 text-center"
          >
            Free mock tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="/free-pdfs"
            onClick={(e) => nav(e, 'free-pdfs')}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-[10px] bg-white border border-[#C3CCD4] hover:border-[#102A43] transition-colors text-[#102A43] font-bold text-[15px] text-center"
          >
            Free formula PDF sheets
          </a>
          <a
            href="/daily-quiz"
            onClick={(e) => nav(e, 'daily-quiz')}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-[10px] bg-white border border-[#C3CCD4] hover:border-[#102A43] transition-colors text-[#102A43] font-bold text-[15px] text-center"
          >
            Daily quiz
          </a>
        </div>
      </header>

      <section aria-label={`${cat.name} study items`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">All {cat.name} notes &amp; guides ({cat.count})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {cat.items.map((item) => (
            <a
              key={`${item.href}-${item.title}`}
              href={item.href}
              onClick={(e) => nav(e, item.route)}
              className={`min-w-0 p-4 ${SEO_CARD} hover:border-[#C24E0A] block break-words`}
            >
              <div className="font-bold text-[15px] text-[#102A43] leading-snug">{item.title}</div>
              <div className="text-[13px] text-[var(--rp-text-muted)] mt-1">{item.subtitle}</div>
            </a>
          ))}
        </div>
      </section>

      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Practise {cat.name} PYQs</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {cat.pyqLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => nav(e, l.route)} className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1D6FB8] font-semibold text-[14px] hover:border-[#102A43] transition-colors">
              {l.label}
            </a>
          ))}
        </div>
        <h3 className="text-[15px] font-bold text-[#102A43] mt-5">Other subject notes</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {others.map((c) => (
            <a key={c.slug} href={c.path} onClick={(e) => nav(e, c.routeKey)} className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1D6FB8] font-semibold text-[14px] hover:border-[#102A43] transition-colors">
              {c.name} notes ({c.count})
            </a>
          ))}
        </div>
      </section>

      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Frequently asked questions</h2>
        <div className="mt-3 divide-y divide-[#EEF1F4]">
          {faqs.map((f) => (
            <details key={f.q} className="py-3">
              <summary className="font-bold text-[15px] text-[#102A43] cursor-pointer marker:text-[#B34A08]">{f.q}</summary>
              <p className="text-[15px] text-[var(--rp-text-muted)] mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
