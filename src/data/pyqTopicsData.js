// Topic-wise PYQ landing pages (/pyq/<slug>).
//
// Counts are NOT hand-written: each topic maps to a real chapter in
// PYQ_WEIGHTAGE_STATS (analysed from 220 official RRB shift papers by
// scripts/build_pyq_analytics.py), and count / avg-per-shift / subtopics are
// derived from that data at runtime. If a chapter disappears from the stats,
// the topic is dropped automatically instead of showing a stale number.

// Light summary only (12 topic chapters). The full 116 KB weightage stats
// stay out of the entry bundle; regenerate with scripts/build-light-seo-data.mjs
import { PYQ_WEIGHTAGE_STATS } from './pyqWeightageStatsLight.js';

// slug -> { chapter (exact name in stats), subject, nameHi, blurb }
// Only high-volume chapters with genuine data are listed (12 topics).
export const TOPIC_DEFS = [
  {
    slug: 'awards-sports-books',
    chapter: 'Awards, Sports, Books & Summits',
    subject: 'General Awareness & GK',
    explorerSubject: 'General Awareness & GK', explorerChapter: 'Awards, Honors & Sports',
    nameHi: 'पुरस्कार, खेल, पुस्तकें और सम्मेलन',
    blurb: 'Awards, sports events, books & authors and summits are the single biggest General Awareness block in recent RRB papers. These questions reward daily current-affairs revision more than any other GK area.',
  },
  {
    slug: 'number-system',
    chapter: 'Number System, HCF/LCM & Simplification',
    subject: 'Mathematics',
    explorerSubject: 'Mathematics', explorerChapter: 'Number System, HCF/LCM & Simplification',
    nameHi: 'संख्या पद्धति, HCF/LCM और सरलीकरण',
    blurb: 'Divisibility, HCF/LCM, unit digit and simplification form the largest Mathematics chapter in RRB papers. Most questions are speed-based, so short methods matter as much as concepts.',
  },
  {
    slug: 'science-tech-computers',
    chapter: 'Science, Tech & Computers',
    subject: 'General Awareness & GK',
    explorerSubject: 'General Awareness & GK', explorerChapter: 'ISRO, Defence & Science Tech',
    nameHi: 'विज्ञान, तकनीक और कंप्यूटर',
    blurb: 'Space missions, defence, everyday technology and computer basics appear in almost every RRB shift under General Awareness, separate from the NCERT science section.',
  },
  {
    slug: 'analogy-classification',
    chapter: 'Analogy & Classification (Odd One Out)',
    subject: 'Reasoning & Intelligence',
    explorerSubject: 'Reasoning & Intelligence', explorerChapter: 'Analogy & Classification (Odd One Out)',
    nameHi: 'सादृश्यता और वर्गीकरण (विषम चुनें)',
    blurb: 'Analogy and odd-one-out are the highest-volume Reasoning chapter in RRB papers and among the fastest marks available if pattern types are practised chapter-wise.',
  },
  {
    slug: 'series-missing-numbers',
    chapter: 'Series & Missing Numbers',
    subject: 'Reasoning & Intelligence',
    explorerSubject: 'Reasoning & Intelligence', explorerChapter: 'Series & Missing Numbers',
    nameHi: 'श्रृंखला और लुप्त संख्या',
    blurb: 'Number and letter series repeat with the same few pattern families across shifts. PYQ practice here directly builds pattern recognition speed.',
  },
  {
    slug: 'indian-polity',
    chapter: 'Indian Polity & Constitution',
    subject: 'General Awareness & GK',
    explorerSubject: 'General Awareness & GK', explorerChapter: 'Indian Polity & Constitution',
    nameHi: 'भारतीय राजव्यवस्था और संविधान',
    blurb: 'Constitutional articles, schedules, amendments and constitutional bodies are a fixed, high-yield GK block in NTPC, ALP and Group D papers.',
  },
  {
    slug: 'mathematical-operations',
    chapter: 'Mathematical Operations & Sets',
    subject: 'Reasoning & Intelligence',
    explorerSubject: 'Reasoning & Intelligence', explorerChapter: 'Mathematical Operations & Sets',
    nameHi: 'गणितीय संक्रियाएँ और समुच्चय',
    blurb: 'Sign-interchange, BODMAS-order and set-based questions are short, frequent Reasoning questions where most errors come from rushing, not difficulty.',
  },
  {
    slug: 'trigonometry',
    chapter: 'Trigonometry & Heights',
    subject: 'Mathematics',
    explorerSubject: 'Mathematics', explorerChapter: 'Trigonometry & Heights',
    nameHi: 'त्रिकोणमिति और ऊँचाई-दूरी',
    blurb: 'Trigonometric identities, standard values and heights-and-distances form a large, formula-driven Mathematics chapter in ALP, Technician and NTPC papers.',
  },
  {
    slug: 'blood-relations-direction',
    chapter: 'Blood Relations & Direction Sense',
    subject: 'Reasoning & Intelligence',
    explorerSubject: 'Reasoning & Intelligence', explorerChapter: 'Blood Relations & Direction Sense',
    nameHi: 'रक्त संबंध और दिशा ज्ञान',
    blurb: 'Blood-relation puzzles and direction/distance questions repeat in every RRB shift and are fully solvable with a fixed diagram method.',
  },
  {
    slug: 'ratio-proportion-mixture',
    chapter: 'Ratio, Proportion & Mixture',
    subject: 'Mathematics',
    explorerSubject: 'Mathematics', explorerChapter: 'Ratio, Proportion & Mixture',
    nameHi: 'अनुपात, समानुपात और मिश्रण',
    blurb: 'Ratio sharing, proportion and mixture/alligation questions underpin many other Maths chapters (percentage, profit-loss, partnership), so PYQ mastery here pays off twice.',
  },
  {
    slug: 'economy-banking-schemes',
    chapter: 'Economy, Banking & Schemes',
    subject: 'General Awareness & GK',
    explorerSubject: 'General Awareness & GK', explorerChapter: 'Schemes, Economy & Reports',
    nameHi: 'अर्थव्यवस्था, बैंकिंग और योजनाएँ',
    blurb: 'Government schemes, banking terms, budget and economy basics are a steady General Awareness block, especially in NTPC papers.',
  },
  {
    slug: 'coding-decoding',
    chapter: 'Coding-Decoding & Letter Patterns',
    subject: 'Reasoning & Intelligence',
    explorerSubject: 'Reasoning & Intelligence', explorerChapter: 'Coding-Decoding & Letter Patterns',
    nameHi: 'कूटलेखन (Coding-Decoding) और अक्षर पैटर्न',
    blurb: 'Letter-position coding, cluster patterns and word codes repeat with predictable rules across RRB shifts; PYQs expose every rule family used so far.',
  },
];

const allProfile =
  PYQ_WEIGHTAGE_STATS.examProfiles.find((p) => p.key === 'all') ||
  PYQ_WEIGHTAGE_STATS.examProfiles[0];

function chapterStats(subjectName, chapterName) {
  const subject = (allProfile.subjects || []).find((s) => s.subject === subjectName);
  if (!subject) return null;
  const chapter = (subject.chapters || []).find((c) => c.chapter === chapterName);
  if (!chapter) return null;
  return { subject, chapter };
}

export const PYQ_TOPICS = TOPIC_DEFS.map((def) => {
  const hit = chapterStats(def.subject, def.chapter);
  if (!hit) return null;
  return {
    ...def,
    name: def.chapter,
    path: `/pyq/${def.slug}`,
    routeKey: `pyq/${def.slug}`,
    count: hit.chapter.count,
    avgPerShift: hit.chapter.avgPerShift,
    pctInSubject: hit.chapter.pctInSubject,
    tier: hit.chapter.tier,
    subtopics: (hit.chapter.topTopics || []).filter(Boolean),
    subjectTotal: hit.subject.totalCount,
  };
}).filter(Boolean);

export const PYQ_ANALYSED_SHIFTS = PYQ_WEIGHTAGE_STATS.summary?.totalShifts || 220;

export function getPyqTopicBySlug(slug = '') {
  return PYQ_TOPICS.find((t) => t.slug === String(slug || '').toLowerCase()) || null;
}

export function getPyqTopicByExplorerChapter(subject, chapter) {
  return PYQ_TOPICS.find((t) => t.explorerSubject === subject && t.explorerChapter === chapter) || null;
}

export function getRelatedPyqTopics(topic, limit = 4) {
  if (!topic) return [];
  const sameSubject = PYQ_TOPICS.filter((t) => t.slug !== topic.slug && t.subject === topic.subject);
  const others = PYQ_TOPICS.filter((t) => t.slug !== topic.slug && t.subject !== topic.subject);
  return [...sameSubject, ...others].slice(0, limit);
}
