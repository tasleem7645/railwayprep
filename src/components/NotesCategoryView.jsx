import React, { useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  ClipboardList,
  FileDown,
  HelpCircle,
  Layers,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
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
import { SEO_PAGE, SEO_CARD, SEO_MUTED } from './SeoTemplateShell';
import { Chip, LinkTile, MiniBar, SectionHeading } from './VisualBits';
import ContinueReadingCard from './ContinueReadingCard';
import LandingFunnelTiles from './LandingFunnelTiles';
import { loadReadingProgressMap } from '../utils/readingProgress';
import { chapterTileProgress, chaptersReadingProgress } from '../utils/progressSummary';
import { MATHS_CHAPTER_CATALOG } from '../data/maths/mathsCatalog';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';

// Subject notes landing page (/notes/<slug>). All items, PYQ links, sibling
// subject notes and FAQs render open in DOM (zero gated click-walls) so
// both students and Google/AdSense/AI search bots see complete content immediately.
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
  const progressMap = loadReadingProgressMap();
  const subjectProgress =
    cat.slug === 'maths'
      ? chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, progressMap)
      : cat.slug === 'science'
        ? chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, progressMap)
        : null;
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

  const itemMeta = (item) =>
    item.route === 'free-pdfs' ? { label: 'Formula & Shortcut Sheets', icon: FileDown, tone: 'orange' }
    : item.route.startsWith('guides/') ? { label: 'Guides', icon: Sparkles, tone: 'amber' }
    : item.route === 'tools/railway-flashcards' ? { label: 'Flashcards', icon: Layers, tone: 'green' }
    : item.route === 'current-affairs' ? { label: 'Current Affairs', icon: Zap, tone: 'blue' }
    : { label: 'Chapter Notes', icon: BookOpen, tone: 'orange' };

  const groupedNotes = new Map();
  cat.items.forEach((item) => {
    const meta = itemMeta(item);
    if (!groupedNotes.has(meta.label)) groupedNotes.set(meta.label, { label: meta.label, items: [] });
    groupedNotes.get(meta.label).items.push({ ...item, meta });
  });

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
        <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => nav(e, 'home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/notes" onClick={(e) => nav(e, 'notes')} className="hover:text-[#EA580C] hover:underline">Notes</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{cat.name} Notes</span>
        </nav>

        {/* Charcoal Masthead */}
        <header className="rp-keep-dark rounded-3xl bg-[#181B22] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] border border-[#2A303E] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-3xl space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
                {cat.nameHi} · {cat.count} Study Items
              </span>
              <h1 className="font-display text-2xl sm:text-[34px] font-black text-white leading-tight">
                {cat.name} Notes for Railway Exams
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300">{cat.blurb}</p>
              {subjectProgress && subjectProgress.total > 0 && (
                <div className="pt-1 max-w-md">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1.5">
                    <span>Subject Reading Mastery</span>
                    <span className="text-[#4ADE80] tabular-nums">{subjectProgress.completed} / {subjectProgress.total} chapters</span>
                  </div>
                  <MiniBar value={subjectProgress.completed} max={subjectProgress.total} tone="green" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={(e) => nav(e, 'free-pdfs')}
                className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-[13px] font-black cursor-pointer transition-colors"
              >
                Free Formula PDFs →
              </button>
              <button
                type="button"
                onClick={(e) => nav(e, 'mock-tests')}
                className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-xs sm:text-[13px] font-bold cursor-pointer transition-colors"
              >
                3,110+ CBT Mocks
              </button>
              <button
                type="button"
                onClick={(e) => nav(e, 'tools/rrb-answer-key-calculator')}
                className="min-h-[42px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-xs sm:text-[13px] font-bold cursor-pointer transition-colors"
              >
                Answer Key Rank
              </button>
            </div>
          </div>
        </header>

        {/* Landing funnel: free mock + signup + Pass Pro near the top */}
        <LandingFunnelTiles
          source="notes_category"
          onNavigate={(route) => {
            if (onNavigateTab) {
              onNavigateTab(route);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              window.location.assign(`/${route}`);
            }
          }}
        />

        <div className="empty:hidden">
          <ContinueReadingCard
            onContinue={() => {
              try { sessionStorage.setItem('rp_resume_reading_open', '1'); } catch {}
              if (onNavigateTab) onNavigateTab('super-coaching');
              else window.location.assign('/super-coaching');
            }}
          />
        </div>

        {/* All Subject Chapters, Formula Sheets & Guides (Open Scroll Layout) */}
        <section className="space-y-5" aria-label={`All ${cat.name} study items`}>
          <SectionHeading
            icon={BookOpen}
            eyebrow={`${cat.count} curated modules`}
            title={`All ${cat.name} Notes, Chapters & Formula Sheets`}
            sub="Open any chapter directly in bilingual Hindi + English reading mode — zero hidden steps."
          />
          {[...groupedNotes.values()].map((grp) => (
            <div key={grp.label} className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">
                {grp.label} ({grp.items.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {grp.items.map((item) => {
                  const prog = item.chapterId ? chapterTileProgress(progressMap[`${item.hub}:${item.chapterId}`] || null) : null;
                  const completed = item.chapterId && progressMap[`${item.hub}:${item.chapterId}`]?.completed;
                  const Icon = item.meta.icon;
                  return (
                    <a
                      key={item.title + item.route}
                      href={`/${item.route}`}
                      onClick={(e) => nav(e, item.route)}
                      className={`${SEO_CARD} p-4 sm:p-5 hover:border-[#EA580C] transition-colors flex flex-col justify-between gap-3 group`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <Chip tone={completed ? 'green' : 'blue'}>{completed ? 'Completed' : 'Free'}</Chip>
                        </div>
                        <h4 className="text-[15.5px] font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#EA580C] leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#252B3B]">
                        {prog && typeof prog.pct === 'number' && prog.pct > 0 && (
                          <MiniBar value={prog.pct} max={100} tone="green" className="mb-2" />
                        )}
                        <span className="text-xs font-extrabold text-[#C24E0A] dark:text-[#FB923C] inline-flex items-center gap-1">
                          Read Now <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Practise Subject PYQs + Tools */}
        <section className={`${SEO_CARD} p-5 sm:p-6 space-y-5`}>
          <SectionHeading
            icon={Target}
            tone="blue"
            eyebrow="Practice & Verification"
            title={`Practise ${cat.name} PYQs & Full Mocks`}
            sub="Apply these chapters directly on previous-year questions and live CBT mocks."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cat.pyqLinks.map((l) => (
              <LinkTile
                key={l.route + l.label}
                href={`/${l.route}`}
                onClick={(e) => nav(e, l.route)}
                icon={Target}
                tone="orange"
                title={l.label}
                sub="Chapter-wise PYQs with bilingual solutions"
              />
            ))}
            <LinkTile href="/mock-tests" onClick={(e) => nav(e, 'mock-tests')} icon={ClipboardList} tone="navy" title="Free Mock Tests" sub="Full CBT-pattern railway mock tests" />
            <LinkTile href="/free-pdfs" onClick={(e) => nav(e, 'free-pdfs')} icon={FileDown} tone="amber" title="Free Formula PDFs" sub="Printable formula and revision sheets" />
            <LinkTile href="/tools/rrb-answer-key-calculator" onClick={(e) => nav(e, 'tools/rrb-answer-key-calculator')} icon={Zap} tone="green" title="Answer Key Rank Checker" sub="Check Digialm score & shift rank free" />
          </div>
        </section>

        {/* Other Subjects */}
        <section className="space-y-3">
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
            Other Subject Notes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {others.map((c) => (
              <a
                key={c.slug}
                href={c.path}
                onClick={(e) => nav(e, c.routeKey)}
                className={`${SEO_CARD} p-4 hover:border-[#EA580C] transition-colors flex items-center justify-between gap-3 group`}
              >
                <div>
                  <div className="text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#EA580C]">
                    {c.name} Notes
                  </div>
                  <div className="text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                    {c.count} items · {c.nameHi}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className={`${SEO_CARD} p-5 sm:p-6`}>
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
            Frequently Asked Questions
          </h2>
          <div className="mt-3 divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0} className="py-3.5">
                <summary className="font-bold text-[15px] text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">
                  {f.q}
                </summary>
                <p className="text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] mt-2 leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
