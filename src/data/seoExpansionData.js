/**
 * Programmatic SEO Metadata & Lookup Tables for:
 *  1) 26 NCERT Class 9 & 10 Science Chapter Pages (/notes/<slug>)
 *  2) 21 Official RRB Regional Zone Pages (/rrb/<slug>)
 * Shared between runtime SPA (seoConfig.js / App.jsx / views) and static build (generate-seo-pages.mjs).
 */

import { NCERT_CHAPTER_CATALOG } from './ncert/ncertCatalog.js';
import { REASONING_CHAPTER_CATALOG } from './reasoning/reasoningCatalog.js';
import { OFFICIAL_21_RRB_ZONES_LINKS } from './trafficToolsData.js';
import { RRB_ZONES } from '../utils/cutoffCalculator.js';

const NCERT_SLUG_MAP = {
  'c9-bio-ch2': 'ncert-class-9-cell-fundamental-unit-of-life',
  'c9-bio-ch3': 'ncert-class-9-tissues',
  'c9-bio-ch11': 'ncert-class-9-reproduction',
  'c9-bio-ch12': 'ncert-class-9-diversity-living-world',
  'c9-bio-ch13': 'ncert-class-9-earth-as-a-system',
  'c9-phy-ch1': 'ncert-class-9-units-and-measurements',
  'c9-phy-ch4': 'ncert-class-9-motion',
  'c9-phy-ch6': 'ncert-class-9-force-and-laws-of-motion',
  'c9-phy-ch7': 'ncert-class-9-work-energy-simple-machines',
  'c9-phy-ch10': 'ncert-class-9-sound-waves',
  'c9-chem-ch5': 'ncert-class-9-mixtures-and-separation',
  'c9-chem-ch8': 'ncert-class-9-structure-of-atom',
  'c9-chem-ch9': 'ncert-class-9-particulate-nature-of-matter',
  'c10-chem-ch1': 'ncert-class-10-chemical-reactions-equations',
  'c10-chem-ch2': 'ncert-class-10-acids-bases-salts',
  'c10-chem-ch3': 'ncert-class-10-metals-and-non-metals',
  'c10-chem-ch4': 'ncert-class-10-carbon-and-its-compounds',
  'c10-bio-ch5': 'ncert-class-10-life-processes',
  'c10-bio-ch6': 'ncert-class-10-control-and-coordination',
  'c10-bio-ch7': 'ncert-class-10-how-do-organisms-reproduce',
  'c10-bio-ch8': 'ncert-class-10-heredity',
  'c10-bio-ch13': 'ncert-class-10-our-environment',
  'c10-phy-ch9': 'ncert-class-10-light-reflection-refraction',
  'c10-phy-ch10': 'ncert-class-10-human-eye-colourful-world',
  'c10-phy-ch11': 'ncert-class-10-electricity',
  'c10-phy-ch12': 'ncert-class-10-magnetic-effects-electric-current',
};

const SUBJECT_NAMES = {
  biology: 'Biology',
  physics: 'Physics',
  chemistry: 'Chemistry',
};

export const NCERT_SEO_CHAPTERS = NCERT_CHAPTER_CATALOG.map((ch) => {
  const slug = NCERT_SLUG_MAP[ch.id] || ch.id;
  const classNum = ch.classId === 'class9' ? '9' : '10';
  const subjName = SUBJECT_NAMES[ch.subjectId] || 'Science';
  const enTitle = ch.title?.en || '';
  const hiTitle = ch.title?.hi || '';
  const pyqCount = ch.pyqHits || 24;

  return {
    chapterId: ch.id,
    slug,
    routeKey: `notes/${slug}`,
    path: `/notes/${slug}`,
    classId: ch.classId,
    classLabel: `Class ${classNum}`,
    subjectId: ch.subjectId,
    subjectLabel: subjName,
    chapterNumber: ch.chapterNumber,
    titleEn: enTitle,
    titleHi: hiTitle,
    taglineEn: ch.tagline?.en || '',
    taglineHi: ch.tagline?.hi || '',
    pyqHits: pyqCount,
    pages: ch.pages || 15,
    title: `NCERT Class ${classNum} ${enTitle}: Notes & RRB PYQs (Hi/En)`,
    description: `Class ${classNum} ${subjName} Ch ${ch.chapterNumber} (${enTitle} / ${hiTitle}) bilingual notes, ${pyqCount}+ solved RRB ALP, Group D & Technician PYQs & visual labs.`,
    keywords: `NCERT class ${classNum} ${enTitle} notes, ${enTitle} RRB Group D ALP PYQ, NCERT ${subjName} Ch ${ch.chapterNumber} Hindi English, Railway Science notes`,
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'article',
  };
});

export const REASONING_SEO_CHAPTERS = REASONING_CHAPTER_CATALOG.map((ch) => ({
  chapterId: ch.id,
  slug: ch.slug,
  routeKey: `notes/${ch.slug}`,
  path: `/notes/${ch.slug}`,
  trackId: ch.trackId,
  chapterNumber: ch.chapterNumber,
  titleEn: ch.title?.en || '',
  titleHi: ch.title?.hi || '',
  taglineEn: ch.tagline?.en || '',
  taglineHi: ch.tagline?.hi || '',
  pyqHits: ch.pyqHits || 50,
  title: `Reasoning Ch ${ch.chapterNumber}: ${ch.title?.en} — Notes, 3D Diagrams & Tricks (Hi/En)`,
  description: `Railway Reasoning Chapter ${ch.chapterNumber} (${ch.title?.en} / ${ch.title?.hi}) bilingual notes, flowcharts, 3D labs, formulas & 2-3 solved PYQ patterns per type.`,
  keywords: `${ch.title?.en} tricks RRB ALP, ${ch.title?.hi} नोट्स, Railway Reasoning chapterwise notes Hindi English`,
  changefreq: 'weekly',
  priority: '0.88',
  ogType: 'article',
}));

export const REASONING_QUICK_REVISION_ROUTE = {
  routeKey: 'notes/reasoning-quick-revision',
  path: '/notes/reasoning-quick-revision',
  title: 'All 19 Reasoning Chapters Quick Formula & Concept Revision Sheet | RailwayPrep PRO',
  description: 'Exam-eve rapid revision vault covering formulas, EJOTY, 100-50 Syllogism, Ranking overlap, Direction shadow & Critical rules across all 19 Railway Reasoning chapters.',
  keywords: 'Railway reasoning formula sheet, ALP reasoning quick revision, 100 50 syllogism rules, reasoning all formulas Hindi English',
  changefreq: 'weekly',
  priority: '0.90',
  ogType: 'article',
};

const RRB_ZONE_REGION_META = {
  ADI: { slug: 'ahmedabad', railwayZone: 'Western Railway (WR)', states: 'Gujarat', aliases: ['ahmedabad'] },
  AII: { slug: 'ajmer', railwayZone: 'North Western Railway (NWR) & WCR', states: 'Rajasthan', aliases: ['ajmer'] },
  PRYJ: { slug: 'prayagraj', railwayZone: 'North Central Railway (NCR) & NR', states: 'Uttar Pradesh (Prayagraj, Kanpur, Agra, Jhansi)', aliases: ['prayagraj', 'allahabad'] },
  SBC: { slug: 'bengaluru', railwayZone: 'South Western Railway (SWR)', states: 'Karnataka', aliases: ['bengaluru', 'bangalore'] },
  BPL: { slug: 'bhopal', railwayZone: 'West Central Railway (WCR) & WR', states: 'Madhya Pradesh', aliases: ['bhopal'] },
  BBS: { slug: 'bhubaneswar', railwayZone: 'East Coast Railway (ECoR)', states: 'Odisha', aliases: ['bhubaneswar'] },
  BSP: { slug: 'bilaspur', railwayZone: 'South East Central Railway (SECR) & CR', states: 'Chhattisgarh & Vidarbha', aliases: ['bilaspur'] },
  CDG: { slug: 'chandigarh', railwayZone: 'Northern Railway (NR)', states: 'Punjab, Haryana, Chandigarh, Himachal & Delhi NCR', aliases: ['chandigarh'] },
  MAS: { slug: 'chennai', railwayZone: 'Southern Railway (SR)', states: 'Tamil Nadu & Puducherry', aliases: ['chennai'] },
  GKP: { slug: 'gorakhpur', railwayZone: 'North Eastern Railway (NER)', states: 'Eastern Uttar Pradesh (Gorakhpur, Lucknow, Varanasi)', aliases: ['gorakhpur'] },
  GHY: { slug: 'guwahati', railwayZone: 'Northeast Frontier Railway (NFR)', states: 'Assam & North-East States', aliases: ['guwahati'] },
  SXR: { slug: 'jammu-srinagar', railwayZone: 'Northern Railway (NR)', states: 'Jammu & Kashmir, Ladakh', aliases: ['jammu', 'srinagar'] },
  KOAA: { slug: 'kolkata', railwayZone: 'Eastern Railway (ER), SER & Metro', states: 'West Bengal', aliases: ['kolkata'] },
  MLDT: { slug: 'malda', railwayZone: 'Eastern Railway (ER) & SER', states: 'Northern West Bengal, Bihar & Jharkhand border', aliases: ['malda'] },
  BB: { slug: 'mumbai', railwayZone: 'Central Railway (CR), WR & SCR', states: 'Maharashtra & Goa', aliases: ['mumbai'] },
  MFP: { slug: 'muzaffarpur', railwayZone: 'East Central Railway (ECR)', states: 'North Bihar', aliases: ['muzaffarpur'] },
  PNBE: { slug: 'patna', railwayZone: 'East Central Railway (ECR)', states: 'Bihar', aliases: ['patna'] },
  RNC: { slug: 'ranchi', railwayZone: 'South Eastern Railway (SER) & ECR', states: 'Jharkhand', aliases: ['ranchi'] },
  SC: { slug: 'secunderabad', railwayZone: 'South Central Railway (SCR) & ECoR', states: 'Telangana & Andhra Pradesh', aliases: ['secunderabad'] },
  SGUJ: { slug: 'siliguri', railwayZone: 'Northeast Frontier Railway (NFR)', states: 'North Bengal & Sikkim', aliases: ['siliguri'] },
  TVC: { slug: 'thiruvananthapuram', railwayZone: 'Southern Railway (SR)', states: 'Kerala', aliases: ['thiruvananthapuram', 'trivandrum'] },
};

function buildRrbZoneSeoTitle(linkItem) {
  const candidates = [
    `${linkItem.name} (${linkItem.code}) Official Website, Notice & Admit Card 2026`,
    `${linkItem.name} (${linkItem.code}) Official Website & Admit Card 2026`,
    `${linkItem.name} Official Website & Admit Card 2026`,
  ];
  return candidates.find((t) => t.length <= 61) || candidates[candidates.length - 1];
}

function buildRrbZoneSeoDescription(linkItem, expectedCutoff) {
  const host = String(linkItem.url || '')
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');
  const full = `Direct ${linkItem.name} official website (${host}) login, today's notice, NTPC/ALP/Group D admit card, result & safe cutoff (${expectedCutoff}+).`;
  if (full.length <= 152) return full;
  return `Direct ${linkItem.name} (${host}) login, notice, NTPC/ALP/Group D admit card, result & safe cutoff (${expectedCutoff}+).`;
}

export const RRB_ZONE_SEO_ENTRIES = OFFICIAL_21_RRB_ZONES_LINKS.map((linkItem) => {
  const region = RRB_ZONE_REGION_META[linkItem.code] || {
    slug: linkItem.code.toLowerCase(),
    railwayZone: 'Indian Railways Regional Board',
    states: 'India',
    aliases: [linkItem.name.toLowerCase()],
  };
  const cutoffZone = RRB_ZONES.find((z) => z.code === linkItem.code) || {
    code: linkItem.code,
    name: linkItem.name.replace(/^RRB\s+/i, ''),
    competition: 'Moderate',
    offsetRatio: 0,
    expectedCutoff: 47,
  };

  return {
    code: linkItem.code,
    slug: region.slug,
    routeKey: `rrb/${region.slug}`,
    path: `/rrb/${region.slug}`,
    name: linkItem.name,
    shortName: cutoffZone.name,
    officialUrl: linkItem.url,
    railwayZone: region.railwayZone,
    states: region.states,
    aliases: region.aliases,
    competition: cutoffZone.competition,
    offsetRatio: cutoffZone.offsetRatio,
    expectedCutoff: cutoffZone.expectedCutoff,
    title: buildRrbZoneSeoTitle(linkItem),
    description: buildRrbZoneSeoDescription(linkItem, cutoffZone.expectedCutoff),
    keywords: `${linkItem.name}, ${linkItem.name} notice today, ${linkItem.name} official website, ${linkItem.name} vacancy, ${linkItem.name} notification, ${linkItem.name} admit card, ${linkItem.name} result, ${linkItem.name} cutoff, RRB ${linkItem.code}`,
    changefreq: 'daily',
    priority: '0.88',
    ogType: 'website',
  };
});

export const EXPANSION_SEO_ROUTES = [
  {
    routeKey: 'notes',
    path: '/notes',
    title: 'NCERT Class 9 & 10 Science Chapter-Wise Railway Notes (All 26 Chapters) | RailwayPrep PRO',
    description:
      'Browse dedicated bilingual study notes, 60-second revision rules, interactive SVG labs, and verified RRB PYQs across all 26 NCERT Class 9 & Class 10 Physics, Chemistry, and Biology chapters.',
    keywords: 'NCERT class 9 10 science notes railway, RRB Group D science chapter notes Hindi English, NCERT 26 chapters PYQ',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  ...NCERT_SEO_CHAPTERS.map(({ routeKey, path, title, description, keywords, changefreq, priority, ogType }) => ({
    routeKey,
    path,
    title,
    description,
    keywords,
    changefreq,
    priority,
    ogType,
  })),
  REASONING_QUICK_REVISION_ROUTE,
  ...REASONING_SEO_CHAPTERS.map(({ routeKey, path, title, description, keywords, changefreq, priority, ogType }) => ({
    routeKey,
    path,
    title,
    description,
    keywords,
    changefreq,
    priority,
    ogType,
  })),
  {
    routeKey: 'rrb',
    path: '/rrb',
    title: 'All 21 RRB Zones 2026: Official Websites, Notice & Cutoff',
    description:
      'All 21 RRB Zones official website links (Chennai, Ranchi, Patna, Bilaspur, Prayagraj, Gorakhpur, Mumbai & more), admit card, result & safe cutoff.',
    keywords: 'rrb all zone, all 21 RRB zones, RRB official website list, RRB Chennai, RRB Ranchi, RRB Prayagraj, RRB zone wise cutoff, railway recruitment board admit card result',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  ...RRB_ZONE_SEO_ENTRIES.map(({ routeKey, path, title, description, keywords, changefreq, priority, ogType }) => ({
    routeKey,
    path,
    title,
    description,
    keywords,
    changefreq,
    priority,
    ogType,
  })),
];

export function getNcertSeoBySlug(slug = '') {
  const clean = String(slug || '').replace(/^notes\//i, '').trim().toLowerCase();
  return NCERT_SEO_CHAPTERS.find((n) => n.slug === clean) || null;
}

export function getNcertSlugByChapterId(chapterId = '') {
  return NCERT_SLUG_MAP[chapterId] || null;
}

export function getReasoningSeoBySlug(slug = '') {
  const clean = String(slug || '').replace(/^notes\//i, '').trim().toLowerCase();
  return REASONING_SEO_CHAPTERS.find((n) => n.slug === clean) || null;
}

export function getReasoningSlugByChapterId(chapterId = '') {
  return REASONING_CHAPTER_CATALOG.find((c) => c.id === chapterId)?.slug || null;
}

export function getRrbZoneSeoBySlug(slug = '') {
  const clean = String(slug || '').replace(/^rrb\//i, '').trim().toLowerCase();
  return RRB_ZONE_SEO_ENTRIES.find((z) => z.slug === clean) || null;
}

export function getRrbZoneSeoByCode(code = '') {
  const clean = String(code || '').trim().toUpperCase();
  return RRB_ZONE_SEO_ENTRIES.find((z) => z.code === clean) || null;
}

export function matchNoticesForZone(notices = [], zoneEntry) {
  if (!Array.isArray(notices) || !zoneEntry) return [];
  const tokens = [
    zoneEntry.name.toLowerCase(),
    zoneEntry.shortName.toLowerCase(),
    ...(zoneEntry.aliases || []),
  ].filter(Boolean);

  return notices.filter((n) => {
    const hay = `${n.source || ''} ${n.headline || ''}`.toLowerCase();
    return tokens.some((tok) => hay.includes(tok));
  });
}
