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
    item.route === 'free-pdfs' ? { label: 'Formula & Shortcut Sheets', icon: FileDown, tint: 'bg-[#FFE3D3] text-[#C24E0A]' }
    : item.route.startsWith('guides/') ? { label: 'Guides', icon: Sparkles, tint: 'bg-[#F3EEFC] text-[#5B3FA8]' }
    : item.route === 'tools/railway-flashcards' ? { label: 'Flashcards', icon: Layers, tint: 'bg-[#ECFDF5] text-[#1E7A46]' }
    : item.route === 'current-affairs' ? { label: 'Current Affairs', icon: Zap, tint: 'bg-[#EEF5FC] text-[#1D6FB8]' }
    : { label: 'Chapter Notes', icon: BookOpen, tint: 'bg-[#FFE3D3] text-[#C24E0A]' };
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

      <header className="max-w-3xl">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#102A43] leading-tight">
          {cat.name} Notes for Railway Exams
        </h1>
        <p className="text-[15px] text-[var(--rp-text-muted)] mt-2">{cat.nameHi} · {cat.count} study items</p>
        <p className="text-[15px] leading-relaxed text-[var(--rp-text)] mt-3">{cat.blurb}</p>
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
                { icon: BookOpen, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Notes & Guides', desc: `${cat.count} study items for ${cat.name}`, badge: 'Free', progress: subjectProgress, onClick: () => openSection('notes') },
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
              tint: 'bg-[#FFE3D3] text-[#C24E0A]',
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
        <section className={`p-4 sm:p-6 ${SEO_CARD}`} aria-label="Answer">
          <h2 className="text-[19px] font-extrabold text-[#102A43]">{faqs[openFaq].q}</h2>
          <p className="text-[15px] text-[var(--rp-text-muted)] mt-2 leading-relaxed">{faqs[openFaq].a}</p>
        </section>
      )}
      </div>
    </div>
  );
}
