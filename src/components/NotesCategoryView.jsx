import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, ClipboardList, FileDown, HelpCircle, Layers, Sparkles, Target, Zap } from 'lucide-react';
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
import ContinueReadingCard from './ContinueReadingCard';
import { loadReadingProgressMap } from '../utils/readingProgress';
import { chapterTileProgress, chaptersReadingProgress } from '../utils/progressSummary';
import { MATHS_CHAPTER_CATALOG } from '../data/maths/mathsCatalog';
import { NCERT_CHAPTER_CATALOG } from '../data/ncert/ncertCatalog';

// Subject notes landing page (/notes/<slug>). Item lists and counts come
// from src/data/notesCategoriesData.js, derived from real repo content.
export default function NotesCategoryView({ slug = '', onNavigateTab = null }) {
  const cat = getNotesCategoryBySlug(slug);
  // Hub landing first; a tile opens exactly one section with a back bar.
  const [section, setSection] = useState(null); // 'notes' | 'pyqs' | 'others' | 'faq'
  const [openFaq, setOpenFaq] = useState(null); // index of the open FAQ tile
  useEffect(() => { setSection(null); setOpenFaq(null); }, [slug]);
  const openSection = (next) => {
    setSection(next);
    setOpenFaq(null);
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

  // Nested checker tiles: every section list is grouped tiles (icon,
  // title, one line with the real count, badge); clicking a tile opens
  // exactly that item, and the back bar returns to the previous level.
  const itemGroup = (item) =>
    item.route === 'free-pdfs' ? { label: 'Formula & Shortcut Sheets', icon: FileDown, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]' }
    : item.route.startsWith('guides/') ? { label: 'Guides', icon: Sparkles, tint: 'bg-[#F3EEFC] dark:bg-purple-500/20 text-[#5B3FA8] dark:text-purple-300' }
    : item.route === 'tools/railway-flashcards' ? { label: 'Flashcards', icon: Layers, tint: 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]' }
    : item.route === 'current-affairs' ? { label: 'Current Affairs', icon: Zap, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]' }
    : { label: 'Chapter Notes', icon: BookOpen, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]' };
  const notesGroups = () => {
    const groups = new Map();
    cat.items.forEach((item) => {
      const meta = itemGroup(item);
      if (!groups.has(meta.label)) groups.set(meta.label, { label: meta.label, tiles: [] });
      groups.get(meta.label).tiles.push({
        icon: meta.icon,
        tint: meta.tint,
        title: item.title,
        desc: item.subtitle,
        badge: item.chapterId && progressMap[`${item.hub}:${item.chapterId}`]?.completed ? 'Completed' : 'Free',
        progress: item.chapterId
          ? chapterTileProgress(progressMap[`${item.hub}:${item.chapterId}`] || null)
          : null,
        onClick: (e) => nav(e, item.route),
      });
    });
    return [...groups.values()];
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

      <header className="rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-5 sm:p-7 text-white shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white rp-keep-white text-[10px] font-black uppercase tracking-wider">
              {cat.nameHi} · {cat.count} Study Items
            </span>
            <h1 className="font-display text-2xl sm:text-[32px] font-extrabold text-white leading-tight">
              {cat.name} Notes for Railway Exams
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-white/75">{cat.blurb}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => nav(e, 'free-pdfs')}
              className="min-h-[40px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black cursor-pointer transition-colors"
            >
              Free Formula PDFs →
            </button>
            <button
              type="button"
              onClick={(e) => nav(e, 'mock-tests')}
              className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              3,060+ CBT Mocks
            </button>
            <button
              type="button"
              onClick={(e) => nav(e, 'tools/rrb-answer-key-calculator')}
              className="min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Answer Key Rank
            </button>
          </div>
        </div>
      </header>

      <div className="empty:hidden">
        <ContinueReadingCard
          onContinue={() => {
            try { sessionStorage.setItem('rp_resume_reading_open', '1'); } catch {}
            if (onNavigateTab) onNavigateTab('super-coaching');
            else window.location.assign('/super-coaching');
          }}
        />
      </div>

      {section === null ? (
        <ServiceHub
          title="All Services"
          subtitle={`Choose what you want to open for ${cat.name}.`}
          ariaLabel={`${cat.name} notes services`}
          groups={[
            {
              label: 'Study',
              tiles: [
                { icon: BookOpen, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]', title: 'Notes & Guides', desc: `${cat.count} study items for ${cat.name}`, badge: 'Free', progress: subjectProgress, onClick: () => openSection('notes') },
                { icon: Target, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', title: `Practise ${cat.name} PYQs`, desc: 'Previous-year questions by topic and exam', onClick: () => openSection('pyqs') },
              ],
            },
            {
              label: 'More Practice',
              tiles: [
                { icon: ClipboardList, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', title: 'Free Mock Tests', desc: 'Full CBT-pattern railway mock tests', onClick: (e) => nav(e, 'mock-tests') },
                { icon: FileDown, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]', title: 'Free Formula PDFs', desc: 'Printable formula and revision sheets', onClick: (e) => nav(e, 'free-pdfs') },
                { icon: Zap, tint: 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]', title: 'Answer Key Rank Checker', desc: 'Check Digialm score & shift rank free', onClick: (e) => nav(e, 'tools/rrb-answer-key-calculator') },
                { icon: Layers, tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]', title: 'Other Subject Notes', desc: 'Maths, Science, Reasoning and GK notes', onClick: () => openSection('others') },
              ],
            },
            {
              label: 'Help',
              tiles: [
                { icon: HelpCircle, tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]', title: 'Frequently Asked Questions', desc: `Common questions about ${cat.name} notes`, onClick: () => openSection('faq') },
              ],
            },
          ]}
        />
      ) : (
        <ServiceBackBar
          title={section === 'faq' && openFaq !== null ? faqs[openFaq].q : section === 'notes' ? `All ${cat.name} Notes & Guides` : section === 'pyqs' ? `Practise ${cat.name} PYQs` : section === 'others' ? 'Other Subject Notes' : 'Frequently Asked Questions'}
          backLabel={section === 'faq' && openFaq !== null ? 'All Questions' : 'All Services'}
          onBack={() => (section === 'faq' && openFaq !== null ? setOpenFaq(null) : openSection(null))}
        />
      )}

      {section === 'notes' && (
        <ServiceHub
          title={`All ${cat.name} Notes & Guides`}
          subtitle={`${cat.count} study items \u2022 Select one to open it.`}
          ariaLabel={`${cat.name} study items`}
          groups={notesGroups()}
        />
      )}

      {section === 'pyqs' && (
        <ServiceHub
          title={`Practise ${cat.name} PYQs`}
          subtitle="Previous-year questions by topic and exam \u2022 Select one to open it."
          ariaLabel={`${cat.name} PYQ topics`}
          groups={[{
            label: 'PYQ Topics',
            tiles: cat.pyqLinks.map((l) => ({
              icon: Target,
              tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
              title: l.label,
              desc: 'Chapter-wise previous-year questions with solutions',
              badge: 'Free',
              onClick: (e) => nav(e, l.route),
            })),
          }]}
        />
      )}

      {section === 'others' && (
        <ServiceHub
          title="Other Subject Notes"
          subtitle="Select a subject to open its notes."
          ariaLabel="Other subject notes"
          groups={[{
            label: 'Subjects',
            tiles: others.map((c) => ({
              icon: Layers,
              tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]',
              title: `${c.name} Notes`,
              desc: `${c.count} study items \u2022 ${c.nameHi}`,
              badge: 'Free',
              onClick: (e) => nav(e, c.routeKey),
            })),
          }]}
        />
      )}

      {section === 'faq' && openFaq === null && (
        <ServiceHub
          title="Frequently Asked Questions"
          subtitle={`Common questions about ${cat.name} notes \u2022 Select one to read the answer.`}
          ariaLabel={`${cat.name} notes questions`}
          groups={[{
            label: 'Questions',
            tiles: faqs.map((f, i) => ({
              icon: HelpCircle,
              tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
              title: f.q,
              desc: 'Tap to read the answer',
              onClick: () => { setOpenFaq(i); window.scrollTo({ top: 0, behavior: 'smooth' }); },
            })),
          }]}
        />
      )}

      {section === 'faq' && openFaq !== null && (
        <section className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-6" aria-label="Answer">
          <h2 className="text-[19px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{faqs[openFaq].q}</h2>
          <p className="text-[15px] text-[#5B6570] dark:text-[#94A3B8] mt-2 leading-relaxed">{faqs[openFaq].a}</p>
        </section>
      )}
      </div>
    </div>
  );
}
