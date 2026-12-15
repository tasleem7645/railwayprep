// Subject notes landing pages (/notes/<slug>).
// Only categories backed by real content in this repo are listed; every
// count is derived from the underlying data files, never hand-typed.

import { CHEATSHEETS_DATA } from './cheatsheetsData.js';
import { NCERT_SEO_CHAPTERS, REASONING_SEO_CHAPTERS, REASONING_QUICK_REVISION_ROUTE } from './seoExpansionData.js';
import { MATHS_CHAPTER_CATALOG } from './maths/mathsCatalog.js';
import { RAILWAY_FLASHCARDS } from './railwayFlashcardsData.js';
import { CURRENT_AFFAIRS_ENTRIES } from './currentAffairsData.js';

const cheatItems = (key, href, route) =>
  (CHEATSHEETS_DATA[key] || []).map((t) => ({
    title: t.topic,
    subtitle: `${(t.formulas || []).length} formulas / rules${t.examTip ? ' · exam tip included' : ''}`,
    href,
    route,
  }));

const liveMathsChapters = MATHS_CHAPTER_CATALOG.filter((c) => c.status === 'live');

const flashcardGroups = [...new Set(RAILWAY_FLASHCARDS.map((c) => c.category))].map((cat) => ({
  title: `${cat[0].toUpperCase()}${cat.slice(1)} flashcards`,
  subtitle: `${RAILWAY_FLASHCARDS.filter((c) => c.category === cat).length} bilingual fact cards`,
  href: '/tools/railway-flashcards',
  route: 'tools/railway-flashcards',
}));

export const NOTES_CATEGORIES = [
  {
    slug: 'maths',
    name: 'Mathematics',
    nameHi: 'गणित',
    blurb:
      'Railway Maths notes built around the chapters that repeat in RRB papers: live Maths Mastery chapters with multi-method solved PYQs, plus printable formula and shortcut sheets.',
    items: [
      ...liveMathsChapters.map((c) => ({
        chapterId: c.id,
        hub: 'maths',
        title: c.title.en,
        subtitle: `${c.title.hi} · ${c.pyqHits}+ PYQ hits mapped`,
        href: '/super-coaching',
        route: 'super-coaching',
      })),
      ...cheatItems('maths', '/free-pdfs', 'free-pdfs'),
      {
        title: 'Maths & Reasoning Formula Guide',
        subtitle: 'CI/SI difference, trigonometry table and clock/mirror-image tricks',
        href: '/guides/maths-reasoning-railway-formulas',
        route: 'guides/maths-reasoning-railway-formulas',
      },
    ],
    pyqLinks: [
      { href: '/pyq/number-system', route: 'pyq/number-system', label: 'Number System PYQs' },
      { href: '/pyq/ratio-proportion-mixture', route: 'pyq/ratio-proportion-mixture', label: 'Ratio & Mixture PYQs' },
      { href: '/pyq/trigonometry', route: 'pyq/trigonometry', label: 'Trigonometry PYQs' },
    ],
  },
  {
    slug: 'science',
    name: 'General Science',
    nameHi: 'सामान्य विज्ञान',
    blurb:
      'NCERT Class 9 and 10 Physics, Chemistry and Biology chapter notes mapped to RRB PYQs, with bilingual revision and printable formula sheets.',
    items: [
      ...NCERT_SEO_CHAPTERS.map((c) => ({
        chapterId: c.chapterId,
        hub: 'ncert',
        title: `${c.classLabel} ${c.subjectLabel} Ch ${c.chapterNumber}: ${c.titleEn}`,
        subtitle: `${c.titleHi} · ${c.pyqHits}+ RRB PYQs mapped`,
        href: c.path,
        route: c.routeKey,
      })),
      ...cheatItems('physics', '/free-pdfs', 'free-pdfs'),
      ...cheatItems('chemistry', '/free-pdfs', 'free-pdfs'),
    ],
    pyqLinks: [
      { href: '/pyq/science-tech-computers', route: 'pyq/science-tech-computers', label: 'Science, Tech & Computers PYQs' },
      { href: '/notes', route: 'notes', label: 'All 26 NCERT chapter notes' },
    ],
  },
  {
    slug: 'reasoning',
    name: 'Reasoning & Intelligence',
    nameHi: 'रीज़निंग',
    blurb:
      'Interactive 19-chapter Railway Reasoning notes with flowcharts, 3D labs, formulas & 2-3 curated PYQs per type — plus the All-19 Exam-Eve Quick Revision Vault for ALP, NTPC, Group D, JE & Technician.',
    items: [
      {
        title: 'Exam-Eve Quick Revision Vault (All 19 Chapters Formulas & Traps)',
        subtitle: 'All concepts, EJOTY/Opposite-27, Syllogism 100-50, Seating/Direction rules & A4 printable PDF',
        href: REASONING_QUICK_REVISION_ROUTE.path,
        route: REASONING_QUICK_REVISION_ROUTE.routeKey,
      },
      ...REASONING_SEO_CHAPTERS.map((c) => ({
        chapterId: c.chapterId,
        hub: 'reasoning',
        title: `Ch ${c.chapterNumber}: ${c.titleEn}`,
        subtitle: `${c.titleHi} · ${c.pyqHits}+ PYQs · Flowchart + 3D Lab + 2-3 Qs/Type`,
        href: c.path,
        route: c.routeKey,
      })),
      ...cheatItems('reasoning', '/free-pdfs', 'free-pdfs'),
      {
        title: 'Reasoning Tricks Guide — Syllogism, Series, Clock, Dice & Coding',
        subtitle: 'Either-or traps, EJOTY coding and clock angle formula',
        href: '/guides/reasoning-tricks-syllogism-coding-series-guide',
        route: 'guides/reasoning-tricks-syllogism-coding-series-guide',
      },
      {
        title: 'Maths & Reasoning Formula Guide',
        subtitle: 'Clock mirror/water image and reasoning shortcuts',
        href: '/guides/maths-reasoning-railway-formulas',
        route: 'guides/maths-reasoning-railway-formulas',
      },
    ],
    pyqLinks: [
      { href: '/pyq/analogy-classification', route: 'pyq/analogy-classification', label: 'Analogy & Classification PYQs' },
      { href: '/pyq/series-missing-numbers', route: 'pyq/series-missing-numbers', label: 'Series & Missing Numbers PYQs' },
      { href: '/pyq/coding-decoding', route: 'pyq/coding-decoding', label: 'Coding-Decoding PYQs' },
      { href: '/pyq/blood-relations-direction', route: 'pyq/blood-relations-direction', label: 'Blood Relations & Direction PYQs' },
    ],
  },
  {
    slug: 'general-awareness',
    name: 'General Awareness & GK',
    nameHi: 'सामान्य जागरूकता',
    blurb:
      'Static GK flashcards, current-affairs capsules and the most-repeated railway GK facts for NTPC, ALP, Group D, Technician and RPF papers.',
    items: [
      ...flashcardGroups,
      ...CURRENT_AFFAIRS_ENTRIES.map((e) => ({
        title: e.titleEn,
        subtitle: `${e.titleHi} · ${e.date ? e.date : 'evergreen revision capsule'}`,
        href: '/current-affairs',
        route: 'current-affairs',
      })),
      {
        title: '100+ Most Repeated Railway Static GK Facts',
        subtitle: 'Railway zone headquarters, constitutional articles and classical dances',
        href: '/guides/static-gk-railway-100-facts',
        route: 'guides/static-gk-railway-100-facts',
      },
    ],
    pyqLinks: [
      { href: '/pyq/indian-polity', route: 'pyq/indian-polity', label: 'Indian Polity PYQs' },
      { href: '/pyq/awards-sports-books', route: 'pyq/awards-sports-books', label: 'Awards, Sports & Books PYQs' },
      { href: '/pyq/economy-banking-schemes', route: 'pyq/economy-banking-schemes', label: 'Economy, Banking & Schemes PYQs' },
      { href: '/current-affairs', route: 'current-affairs', label: 'Current affairs & GK capsules' },
    ],
  },
].map((cat) => ({
  ...cat,
  path: `/notes/${cat.slug}`,
  routeKey: `notes/${cat.slug}`,
  count: cat.items.length,
}));

export function getNotesCategoryBySlug(slug = '') {
  return NOTES_CATEGORIES.find((c) => c.slug === String(slug || '').toLowerCase()) || null;
}

export function notesCategoryFaqs(cat) {
  return [
    {
      q: `What ${cat.name} notes are available on RailwayPrep?`,
      a: `This page lists ${cat.count} ${cat.name} study items available on RailwayPrep, including chapter notes, formula sheets and guides. Each item links to the full bilingual (Hindi + English) material.`,
    },
    {
      q: `Are the ${cat.name} notes useful for RRB NTPC, ALP and Group D?`,
      a: `${cat.name} is part of the CBT syllabus across RRB NTPC, ALP, Group D, Technician and RPF papers, so these notes cover the shared syllabus areas. Check your exam pattern page for exact subject weightage.`,
    },
    {
      q: 'Are the notes available in Hindi?',
      a: 'Yes. The linked notes, guides and PYQ solutions on RailwayPrep support Hindi and English.',
    },
  ];
}
