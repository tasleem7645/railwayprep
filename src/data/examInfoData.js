// Batch 1 SEO expansion data: exam info pages (vacancy / notification /
// apply online / application status / exam date / city intimation slip /
// admit card / result) and individual PYQ paper pages.
//
// Honesty rule: every vacancy count, CEN number and date shown on these
// pages comes from src/data/railwaySyllabusData.js or
// public/live_notices_cache.json (official RRB notices). Nothing here
// invents a vacancy count, a date or a notification detail. Where the
// current-cycle detail is not in repo data, pages say so plainly and link
// to the official RRB websites.

// Status of every exam-info page was re-verified against official RRB
// notices on this date (official updates batch, 18 Dec 2026). Pages with
// a newer official update show that entry's own date from
// src/data/officialUpdates.js instead.
export const EXAM_INFO_LAST_UPDATED = '18 December 2026';

export const OFFICIAL_RRB_HOME = 'https://rrb.indianrailways.gov.in/';

export const EXAM_INFO_EXAMS = [
  {
    key: 'ntpc',
    slugBase: 'rrb-ntpc',
    name: 'RRB NTPC',
    fullName: 'RRB NTPC Graduate & Undergraduate (12th level)',
    syllabusIds: ['rrb-ntpc-grad', 'rrb-ntpc-ug'],
    landingRoute: 'rrb-ntpc',
    mockHref: '/mock-tests?exam=ntpc-grad',
    mockLabel: 'NTPC mock tests',
    ogImage: '/og/rrb-ntpc.jpg',
    cutoffRoute: 'rrb-ntpc-cutoff',
    answerKeyRoute: 'tools/rrb-ntpc-answer-key-calculator',
  },
  {
    key: 'alp',
    slugBase: 'rrb-alp',
    name: 'RRB ALP',
    fullName: 'RRB ALP (Assistant Loco Pilot)',
    syllabusIds: ['rrb-alp'],
    landingRoute: 'rrb-alp',
    mockHref: '/mock-tests?exam=alp',
    mockLabel: 'ALP mock tests',
    ogImage: '/og/rrb-alp.jpg',
    cutoffRoute: 'rrb-alp-cutoff',
    answerKeyRoute: 'tools/rrb-alp-answer-key-calculator',
  },
  {
    key: 'group-d',
    slugBase: 'rrb-group-d',
    name: 'RRB Group D',
    fullName: 'RRB Group D (Level-1)',
    syllabusIds: ['rrb-group-d'],
    landingRoute: 'rrb-group-d',
    mockHref: '/mock-tests?exam=groupd',
    mockLabel: 'Group D mock tests',
    ogImage: '/og/rrb-group-d.jpg',
    cutoffRoute: 'rrb-group-d-cutoff',
    answerKeyRoute: 'tools/rrb-group-d-answer-key-calculator',
  },
  {
    key: 'rpf',
    slugBase: 'rrb-rpf',
    name: 'RPF SI & Constable',
    fullName: 'RPF Sub-Inspector & Constable',
    syllabusIds: ['rpf-si-constable'],
    landingRoute: 'rrb-rpf',
    mockHref: '/mock-tests',
    mockLabel: 'All railway mock tests',
    ogImage: '/og/rrb-rpf.jpg',
    cutoffRoute: 'rrb-rpf-cutoff',
    answerKeyRoute: 'tools/rrb-answer-key-calculator',
  },
  {
    key: 'technician',
    slugBase: 'rrb-technician',
    name: 'RRB Technician',
    fullName: 'RRB Technician Grade I & III',
    syllabusIds: ['rrb-technician'],
    landingRoute: 'rrb-technician',
    mockHref: '/mock-tests?exam=tech3',
    mockLabel: 'Technician mock tests',
    ogImage: '/og/rrb-technician.jpg',
    cutoffRoute: 'rrb-technician-cutoff',
    answerKeyRoute: 'tools/rrb-technician-je-answer-key-calculator',
  },
  {
    key: 'je',
    slugBase: 'rrb-je',
    name: 'RRB JE',
    fullName: 'RRB JE (Junior Engineer)',
    syllabusIds: ['rrb-je'],
    landingRoute: 'rrb-je',
    mockHref: '/mock-tests',
    mockLabel: 'All railway mock tests',
    ogImage: '/og/rrb-je.jpg',
    cutoffRoute: 'rrb-je-cutoff',
    answerKeyRoute: 'tools/rrb-technician-je-answer-key-calculator',
  },
  {
    key: 'paramedical',
    slugBase: 'rrb-paramedical',
    name: 'RRB Paramedical',
    fullName: 'RRB Paramedical Categories',
    syllabusIds: [],
    landingRoute: 'rrb-paramedical',
    mockHref: '/mock-tests',
    mockLabel: 'All railway mock tests',
    ogImage: '/og/rrb-ntpc.jpg',
    cutoffRoute: null,
    answerKeyRoute: 'tools/rrb-paramedical-answer-key-calculator',
  },
  {
    key: 'station-master',
    slugBase: 'rrb-station-master',
    name: 'RRB Station Master',
    fullName: 'RRB Station Master (Level 6)',
    syllabusIds: ['rrb-station-master'],
    landingRoute: 'rrb-station-master',
    mockHref: '/mock-tests?exam=ntpc-grad',
    mockLabel: 'NTPC-pattern mock tests',
    ogImage: '/og/rrb-ntpc.jpg',
    cutoffRoute: null,
    answerKeyRoute: 'tools/rrb-answer-key-calculator',
  },
  {
    key: 'ministerial',
    slugBase: 'rrb-ministerial',
    name: 'RRB Ministerial & Isolated',
    fullName: 'RRB Ministerial & Isolated Categories',
    syllabusIds: [],
    landingRoute: 'rrb-ministerial',
    mockHref: '/mock-tests',
    mockLabel: 'All railway mock tests',
    ogImage: '/og/rrb-ntpc.jpg',
    cutoffRoute: null,
    answerKeyRoute: 'tools/rrb-answer-key-calculator',
  },
  {
    key: 'section-controller',
    slugBase: 'rrb-section-controller',
    name: 'RRB Section Controller',
    fullName: 'RRB Section Controller (Level 6)',
    syllabusIds: [],
    landingRoute: 'rrb-section-controller',
    mockHref: '/mock-tests',
    mockLabel: 'All railway mock tests',
    ogImage: '/og/rrb-ntpc.jpg',
    cutoffRoute: null,
    answerKeyRoute: 'tools/rrb-answer-key-calculator',
  },
];

export const EXAM_INFO_KINDS = [
  { kind: 'vacancy', label: 'Vacancy', heading: 'Vacancy — Posts, Eligibility & Pay' },
  { kind: 'notification', label: 'Notification', heading: 'Notification — CEN, Dates & How to Apply' },
  { kind: 'apply-online', label: 'Apply Online', heading: 'Apply Online — Official Application Process' },
  { kind: 'application-status', label: 'Application Status', heading: 'Application Status — How to Check' },
  { kind: 'exam-date', label: 'Exam Date', heading: 'Exam Date — Schedule & City Intimation' },
  { kind: 'city-intimation-slip', label: 'City Intimation Slip', heading: 'City Intimation Slip — How to Check Exam City' },
  { kind: 'admit-card', label: 'Admit Card', heading: 'Admit Card — E-Call Letter & City Intimation' },
  { kind: 'result', label: 'Result', heading: 'Result — Scorecard, Cutoff & Next Stage' },
  { kind: 'answer-key', label: 'Answer Key', heading: 'Answer Key — Response Sheet, Objection & Score Check' },
];

export function examInfoRouteKey(exam, kind) {
  return `${exam.slugBase}-${kind}`;
}

export function getExamInfoPage(routeKey = '') {
  const k = String(routeKey || '').toLowerCase().replace(/^hi\//, '');
  for (const exam of EXAM_INFO_EXAMS) {
    for (const { kind, label, heading } of EXAM_INFO_KINDS) {
      if (k === examInfoRouteKey(exam, kind)) return { exam, kind, label, heading };
    }
  }
  return null;
}

export function isExamInfoRoute(routeKey = '') {
  return getExamInfoPage(routeKey) !== null;
}

// CEN numbers mentioned in a syllabus entry, e.g. "CEN No. 06/2026" -> "06/2026".
export function cenNumbersForExam(exam, syllabus) {
  const cens = new Set();
  for (const id of exam.syllabusIds) {
    const entry = (syllabus || []).find((e) => e.id === id);
    const text = `${entry?.notificationNo || ''} ${entry?.name || ''}`;
    for (const m of text.matchAll(/CEN(?:\s*No\.?)?\s*(\d{2}\/\d{4})/gi)) cens.add(m[1]);
  }
  return [...cens];
}

// Individual PYQ paper pages. Every paper below exists in repo data
// (src/data/ntpcGradTestsData.js / src/data/groupDTestsData.js full-mock
// entries and their question JSON files). Dates/shift labels are copied
// from those entries; question counts are verified at build time.
const ntpcPaper = (n, date, shift) => ({
  slug: `rrb-ntpc-graduate-2025-shift-${n}`,
  examKey: 'ntpc',
  examLabel: 'RRB NTPC Graduate',
  title: `RRB NTPC Graduate 2025 Previous Year Paper — ${date} Shift ${shift}`,
  shiftLabel: `${date} Shift ${shift}`,
  cen: 'CEN 06/2025',
  totalQuestions: 100,
  durationMinutes: 90,
  sectionSummary: 'General Awareness 40 | Mathematics 30 | Reasoning 30',
  file: `ntpcgrad/rrbNtpcGrad2025_shift${n}.json`,
  testId: `rrb-ntpc-grad-2025-shift${n}`,
  mockHref: '/mock-tests?exam=ntpc-grad',
  ogImage: '/og/rrb-ntpc.jpg',
  landingRoute: 'rrb-ntpc',
});

// Honest per-shift question counts: a few source questions were
// unrecoverable (formula images lost in OCR) and are not replaced with
// filler, so some papers carry fewer than the official 100 questions.
const GROUPD_2025_QUESTION_COUNTS = { 1: 100, 2: 98, 3: 99, 4: 100, 5: 99, 6: 99, 7: 100, 8: 98 };
const groupDPaper = (n, date, shift) => ({
  slug: `rrb-group-d-2025-shift-${n}`,
  examKey: 'group-d',
  examLabel: 'RRB Group D Level-1',
  title: `RRB Group D 2025 Previous Year Paper — ${date} Shift ${shift}`,
  shiftLabel: `${date} Shift ${shift}`,
  cen: 'CEN 09/2025',
  totalQuestions: GROUPD_2025_QUESTION_COUNTS[n] ?? 100,
  durationMinutes: 90,
  sectionSummary: `Reasoning 30 | Mathematics ${(GROUPD_2025_QUESTION_COUNTS[n] ?? 100) - 75} | General Science 25 | General Awareness 20`,
  file: `groupd/rrbGroupD2025_shift${n}.json`,
  testId: `rrb-groupd-2025-shift${n}`,
  mockHref: '/mock-tests?exam=groupd',
  ogImage: '/og/rrb-group-d.jpg',
  landingRoute: 'rrb-group-d',
});

export const PYQ_PAPERS = [
  ntpcPaper(1, '16 Mar 2026', 1),
  ntpcPaper(2, '16 Mar 2026', 2),
  ntpcPaper(3, '16 Mar 2026', 3),
  ntpcPaper(4, '17 Mar 2026', 1),
  ntpcPaper(5, '17 Mar 2026', 2),
  ntpcPaper(6, '17 Mar 2026', 3),
  ntpcPaper(7, '18 Mar 2026', 1),
  ntpcPaper(8, '18 Mar 2026', 2),
  groupDPaper(1, '03 Aug 2026', 1),
  groupDPaper(2, '03 Aug 2026', 2),
  groupDPaper(3, '03 Aug 2026', 3),
  groupDPaper(4, '04 Aug 2026', 1),
  groupDPaper(5, '04 Aug 2026', 2),
  groupDPaper(6, '04 Aug 2026', 3),
  groupDPaper(7, '05 Aug 2026', 1),
  groupDPaper(8, '05 Aug 2026', 2),
];

export function pyqPaperRouteKey(paper) {
  return `pyq/${paper.slug}`;
}

export function getPyqPaper(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return PYQ_PAPERS.find((p) => pyqPaperRouteKey(p) === k) || null;
}

export function isPyqPaperRoute(routeKey = '') {
  return getPyqPaper(routeKey) !== null;
}
