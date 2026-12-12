import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, ClipboardList, FileDown, HelpCircle, Layers, Target, Zap } from 'lucide-react';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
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
  // Hub landing first; a tile opens exactly one section with a back bar.
  const [section, setSection] = useState(null); // 'notes' | 'pyqs' | 'others' | 'faq'
  useEffect(() => { setSection(null); }, [slug]);
  const openSection = (next) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
    if (!onNavigateTab) {
      if (e.currentTarget?.tagName === 'BUTTON') window.location.assign(`/${route}`);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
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
      </header>

      {section === null ? (
        <ServiceHub
          title="All Services"
          subtitle={`Choose what you want to open for ${cat.name}.`}
          ariaLabel={`${cat.name} notes services`}
          groups={[
            {
              label: 'Study',
              tiles: [
                { icon: BookOpen, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Notes & Guides', desc: `${cat.count} study items for ${cat.name}`, badge: 'Free', onClick: () => openSection('notes') },
                { icon: Target, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: `Practise ${cat.name} PYQs`, desc: 'Previous-year questions by topic and exam', onClick: () => openSection('pyqs') },
              ],
            },
            {
              label: 'More Practice',
              tiles: [
                { icon: ClipboardList, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Free Mock Tests', desc: 'Full CBT-pattern railway mock tests', onClick: (e) => nav(e, 'mock-tests') },
                { icon: FileDown, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Free Formula PDFs', desc: 'Printable formula and revision sheets', onClick: (e) => nav(e, 'free-pdfs') },
                { icon: Zap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Daily Quiz', desc: 'Today’s free bilingual railway quiz', onClick: (e) => nav(e, 'daily-quiz') },
                { icon: Layers, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Other Subject Notes', desc: 'Maths, Science, Reasoning and GK notes', onClick: () => openSection('others') },
              ],
            },
            {
              label: 'Help',
              tiles: [
                { icon: HelpCircle, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'Frequently Asked Questions', desc: `Common questions about ${cat.name} notes`, onClick: () => openSection('faq') },
              ],
            },
          ]}
        />
      ) : (
        <ServiceBackBar
          title={section === 'notes' ? `All ${cat.name} Notes & Guides` : section === 'pyqs' ? `Practise ${cat.name} PYQs` : section === 'others' ? 'Other Subject Notes' : 'Frequently Asked Questions'}
          onBack={() => openSection(null)}
        />
      )}

      {section === 'notes' && (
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
      )}

      {section === 'pyqs' && (
      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Practise {cat.name} PYQs</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {cat.pyqLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => nav(e, l.route)} className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1D6FB8] font-semibold text-[14px] hover:border-[#102A43] transition-colors">
              {l.label}
            </a>
          ))}
        </div>
      </section>
      )}

      {section === 'others' && (
      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Other subject notes</h2>
        <div className="flex flex-wrap gap-2 mt-2">
          {others.map((c) => (
            <a key={c.slug} href={c.path} onClick={(e) => nav(e, c.routeKey)} className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1D6FB8] font-semibold text-[14px] hover:border-[#102A43] transition-colors">
              {c.name} notes ({c.count})
            </a>
          ))}
        </div>
      </section>
      )}

      {section === 'faq' && (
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
      )}
      </div>
    </div>
  );
}
