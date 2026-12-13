/**
 * Structured, stage-first & year-consistent classification for RailwayPrep's
 * 1,075+ Official Answer Key Shift Papers, Full Mock Tests, Sectionals,
 * ITI Trade Papers & Interactive CBAT Simulator.
 *
 * Hierarchy (consistent across all exams):
 *   Exam (ALP / NTPC Grad / NTPC UG / Group D / Tech Gr-III)
 *     -> Stage (e.g. ALP: CBT-1 | CBT-2 Part A | CBT-2 Part B | CBAT)
 *     -> Year / CEN Cycle (All Years | specific exam year/cycle)
 *     -> Mode (Full Paper | Sectional | Chapter & Subject Practice)
 *     -> Section / ITI Trade
 */

export const SECTION_LABELS = {
  all: 'All Subjects',
  maths: 'Mathematics',
  reasoning: 'Reasoning & Intelligence',
  science: 'General Science & GK',
  bse: 'Basic Science & Engineering',
  ga: 'General Awareness',
  gk: 'Static GK & Science',
  ca: 'Current Affairs',
};

export const MODE_LABELS = {
  all: 'All Formats',
  full: 'Full Mock Papers',
  sectional: 'Sectional Tests',
  practice: 'Chapter & Subject Practice',
};

export const EXAM_CATALOG_DEFS = [
  {
    key: 'alp',
    title: 'RRB ALP',
    fullTitle: 'RRB Assistant Loco Pilot (ALP)',
    badge: 'CEN 01/2025 & 01/2024',
    sublabel: 'CBT-1, CBT-2 Part A, 15 ITI Trades Part B & CBAT Psycho',
    accent: 'amber',
    years: [
      { key: 'all', label: 'All Years (2025–2026)', shortLabel: 'All Years' },
      { key: '2026', label: '2026 Cycle (Nov 2026 · CEN 01/2025)', shortLabel: '2026 (CEN 01/25)' },
      { key: '2025', label: '2025–26 Cycle (Feb–Jul 2026 · CEN 01/2024)', shortLabel: '2025 (CEN 01/24)' },
    ],
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1',
        fullLabel: 'Stage 1 · CBT-1 Prelims',
        meta: '75 Qs · 60 Mins · 1/3 Negative',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
      {
        key: 'cbt2-a',
        label: 'CBT-2 Part A',
        fullLabel: 'Stage 2 · CBT-2 Part A (Merit)',
        meta: '100 Qs · 90 Mins · Basic Science & Eng.',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
      {
        key: 'cbt2-b',
        label: 'CBT-2 Part B',
        fullLabel: 'Stage 2 · CBT-2 Part B (15 ITI Trades)',
        meta: '75 Qs · 60 Mins · Qualifying Trade Test',
        isTradeStage: true,
        modes: ['all', 'full'],
      },
      {
        key: 'cbat',
        label: 'CBAT',
        fullLabel: 'Stage 3 · CBAT Psychometric Test',
        meta: '5 Test Batteries · Official Time Pressure',
        isInteractiveCbat: true,
        modes: ['all'],
      },
    ],
  },
  {
    key: 'ntpc-grad',
    title: 'RRB NTPC Graduate',
    fullTitle: 'RRB NTPC Graduate Level',
    badge: 'CEN 06/2025 & 05/2024',
    sublabel: 'Station Master, Goods Train Manager, Chief Commercial Cum Ticket Supervisor',
    accent: 'emerald',
    years: [
      { key: 'all', label: 'All Years (2025–2026)', shortLabel: 'All Years' },
      { key: '2026', label: '2026 Shifts (Mar 2026 · CEN 06/2025)', shortLabel: '2026 (CEN 06/25)' },
      { key: '2025', label: '2025 Shifts (Jun 2025 · CEN 05/2024)', shortLabel: '2025 (CEN 05/24)' },
    ],
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1',
        fullLabel: 'CBT-1 Official Shifts & Sectionals',
        meta: '100 Qs · 90 Mins · 1/3 Negative',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
    ],
  },
  {
    key: 'ntpc-ug',
    title: 'RRB NTPC UG (12th)',
    fullTitle: 'RRB NTPC Undergraduate (12th Level)',
    badge: 'CEN 06/2024',
    sublabel: 'Commercial Cum Ticket Clerk, Accounts Clerk, Junior Clerk & Trains Clerk',
    accent: 'cyan',
    years: [
      { key: '2025', label: '2025 Shifts (Aug–Sep 2025 · CEN 06/2024)', shortLabel: '2025 (CEN 06/24)' },
    ],
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1',
        fullLabel: 'CBT-1 (12th Level Official & Sectionals)',
        meta: '100 Qs · 90 Mins · 1/3 Negative',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
    ],
  },
  {
    key: 'groupd',
    title: 'RRB Group D',
    fullTitle: 'RRB Group D (Level-1)',
    badge: 'CEN 08/2024 · Level-1',
    sublabel: 'Track Maintainer, Pointsman, Assistant & Hospital Attendant',
    accent: 'orange',
    years: [
      { key: '2025', label: '2025–26 Cycle (Aug 2026 Shifts · CEN 08/2024)', shortLabel: '2025–26 Cycle' },
    ],
    stages: [
      {
        key: 'level1',
        label: 'Level-1 CBT',
        fullLabel: 'Level-1 CBT Official Papers & Sectionals',
        meta: '100 Qs · 90 Mins · 1/3 Negative',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
    ],
  },
  {
    key: 'tech3',
    title: 'RRB Technician',
    fullTitle: 'RRB Technician Grade-III',
    badge: 'CEN 02/2024',
    sublabel: 'Signal, Telecommunication, Electrical, Track Machine & Fitter',
    accent: 'sky',
    years: [
      { key: '2024', label: '2024 Shifts (Dec 2024 · CEN 02/2024)', shortLabel: '2024 (CEN 02/24)' },
    ],
    stages: [
      {
        key: 'gr3-cbt',
        label: 'Grade-III CBT',
        fullLabel: 'Grade-III Official Papers & Sectionals',
        meta: '100 Qs · 90 Mins · 1/3 Negative',
        modes: ['all', 'full', 'sectional', 'practice'],
      },
    ],
  },
];

// Kept for upcoming syllabus track references where full CBT sets are not yet published
export const UPCOMING_SYLLABUS_EXAMS = [
  {
    key: 'je',
    title: 'RRB JE & DMS (CEN 04/2026)',
    badge: 'Syllabus + PYQ Sets',
    examId: 'je_dms_04_2026',
    routeTab: 'rrb-je',
    sublabel: 'CBT-1 + Technical CBT-2 syllabus, cutoffs & PYQ bank',
  },
  {
    key: 'rpf',
    title: 'RPF SI & Constable',
    badge: 'Syllabus + PYQ Sets',
    examId: 'rpf_constable',
    routeTab: 'rrb-rpf',
    sublabel: 'CBT pattern, physical standards & GA/Maths/Reasoning PYQs',
  },
];

export function resolveSectionKey(test) {
  if (!test) return 'general';
  if (test.stage === 'CBT-2 Part B' || test.category === 'cbt2-part-b') {
    return test.tradeType || 'trade';
  }
  if (test.category !== 'sectional') {
    return 'full';
  }
  const id = String(test.id || '').toLowerCase();
  const title = String(test.title || '').toLowerCase();
  const sec = String(test.section || test.sections?.[0]?.name || '').toLowerCase();

  if (id.includes('sec-bse') || title.includes('basic science')) return 'bse';
  if (id.includes('maths') || title.includes('mathematics') || sec.includes('math')) return 'maths';
  if (id.includes('reasoning') || title.includes('reasoning') || sec.includes('reason') || sec.includes('intelligence')) return 'reasoning';
  if (
    id.includes('sec-gk') ||
    id.includes('-gk') ||
    title.includes('gk & general science') ||
    sec.includes('static gk')
  ) {
    return 'gk';
  }
  if (
    id.includes('sec-ca') ||
    id.includes('-ca') ||
    id.includes('-ca-master-') ||
    title.includes('current affairs') ||
    sec.includes('current affairs')
  ) {
    return 'ca';
  }
  if (
    id.includes('sec-ga') ||
    id.includes('-ga') ||
    title.includes('general awareness') ||
    sec.includes('general awareness')
  ) {
    return 'ga';
  }
  if (id.includes('science') || title.includes('general science') || sec.includes('science')) return 'science';
  return 'general';
}

export function classifyCatalogTest(test) {
  if (!test) return null;
  const ey = String(test.examYear || '');
  const examName = String(test.exam || '');
  const stage = String(test.stage || '');
  const isSectional = test.category === 'sectional';
  const modeKey = isSectional ? 'sectional' : 'full';
  const sectionKey = resolveSectionKey(test);

  if (ey === 'groupd-2025' || examName.includes('Group D')) {
    return { examKey: 'groupd', yearKey: '2025', cbtKey: 'level1', modeKey, sectionKey };
  }
  if (ey === 'tech3-2024' || examName.includes('Technician')) {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr3-cbt', modeKey, sectionKey };
  }
  if (ey === 'ntpc-ug-2025' || examName.includes('NTPC UG')) {
    return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (ey === 'ntpc-grad-2025' || examName.includes('CEN 06/2025')) {
    return { examKey: 'ntpc-grad', yearKey: '2026', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (ey === 'ntpc-grad-2024' || examName.includes('NTPC Graduate')) {
    return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (stage === 'CBT-2 Part B' || ey === 'cbt2-part-b') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-b', modeKey: 'full', sectionKey };
  }
  if (stage === 'CBT-2' || ey === 'cbt2') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-a', modeKey, sectionKey };
  }
  if (ey === '2025' || examName === 'RRB ALP 2025') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  // Default: RRB ALP 2026 (CEN 01/2025 CBT-1 shifts)
  return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt1', modeKey, sectionKey };
}

export function buildAnnotatedCatalog(railwayTests = []) {
  return railwayTests.map((t) => ({
    ...t,
    meta: classifyCatalogTest(t),
  }));
}

export function getExamCatalogStats(annotatedTests = []) {
  const stats = {};
  for (const exam of EXAM_CATALOG_DEFS) {
    const examTests = annotatedTests.filter((t) => t.meta?.examKey === exam.key);
    const byYear = {};
    for (const yr of exam.years) {
      const yTests = yr.key === 'all' ? examTests : examTests.filter((t) => t.meta?.yearKey === yr.key);
      byYear[yr.key] = {
        total: yTests.length,
        full: yTests.filter((t) => t.meta?.modeKey === 'full').length,
        sectional: yTests.filter((t) => t.meta?.modeKey === 'sectional').length,
      };
    }
    const byStage = {};
    for (const st of exam.stages) {
      const sTests = st.isInteractiveCbat ? [] : examTests.filter((t) => t.meta?.cbtKey === st.key);
      byStage[st.key] = {
        total: sTests.length,
        full: sTests.filter((t) => t.meta?.modeKey === 'full').length,
        sectional: sTests.filter((t) => t.meta?.modeKey === 'sectional').length,
      };
    }
    stats[exam.key] = {
      total: examTests.length,
      full: examTests.filter((t) => t.meta?.modeKey === 'full').length,
      sectional: examTests.filter((t) => t.meta?.modeKey === 'sectional').length,
      byYear,
      byStage,
    };
  }
  return stats;
}

/**
 * Resolve deep-links (`?exam=...`, navbar tracks, home exam cards) to the clean
 * normalized selection state.
 */
export function mapTrackKeyToNestedState(trackKey) {
  const k = String(trackKey || '').toLowerCase();
  if (k === 'ntpc-grad' || k === 'ntpc-grad-2025') {
    return { examKey: 'ntpc-grad', yearKey: 'all', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-grad-2024') {
    return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-ug' || k === 'ntpc-ug-2025' || k === 'ntpc-ug-2024') {
    return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'groupd' || k === 'groupd-2025') {
    return { examKey: 'groupd', yearKey: '2025', cbtKey: 'level1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'tech3' || k === 'tech3-2024') {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr3-cbt', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'cbt2-part-b' || k === 'alp-cbt2-b') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-b', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'cbt2' || k === 'alp-cbt2-a') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-a', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === 'cbat' || k === 'alp-cbat') {
    return { examKey: 'alp', yearKey: 'all', cbtKey: 'cbat', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === '2025' || k === 'alp-2025') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  if (k === '2026' || k === 'alp-2026') {
    return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
  }
  // Default (including trackKey='alp' or null): clean RRB ALP CBT-1 across all years
  return { examKey: 'alp', yearKey: 'all', cbtKey: 'cbt1', modeKey: 'all', sectionKey: null, tradeKey: null };
}

export function getInitialSelectionForExam(examKey) {
  const def = EXAM_CATALOG_DEFS.find((e) => e.key === examKey) || EXAM_CATALOG_DEFS[0];
  const defaultYear = def.years[0]?.key || 'all';
  const defaultStage = def.stages[0]?.key || 'cbt1';
  return {
    examKey: def.key,
    yearKey: defaultYear,
    cbtKey: defaultStage,
    modeKey: 'all',
    sectionKey: null,
    tradeKey: null,
  };
}

export function normalizeSelection(raw) {
  if (!raw || !raw.examKey) return getInitialSelectionForExam('alp');
  const def = EXAM_CATALOG_DEFS.find((e) => e.key === raw.examKey) || EXAM_CATALOG_DEFS[0];

  // Year normalization (supports legacy links like ?exam=ntpc-ug&year=2024)
  let yearKey = raw.yearKey || def.years[0]?.key || 'all';
  if (def.key === 'ntpc-ug' && (yearKey === '2024' || yearKey === 'all')) yearKey = '2025';
  if (def.key === 'groupd' && (yearKey === '2026' || yearKey === 'all')) yearKey = '2025';
  if (def.key === 'tech3' && yearKey === 'all') yearKey = '2024';
  if (!def.years.some((y) => y.key === yearKey)) {
    yearKey = def.years[0]?.key || 'all';
  }

  // Stage normalization (allows 'all' or any valid stage key for this exam)
  let cbtKey = raw.cbtKey || def.stages[0]?.key || 'cbt1';
  if (cbtKey !== 'all' && !def.stages.some((s) => s.key === cbtKey)) {
    cbtKey = def.stages[0]?.key || 'cbt1';
  }

  // Auto-prevent empty screen if user chose CBT-2 Part A / Part B while Year was locked to '2026'
  if (def.key === 'alp' && (cbtKey === 'cbt2-a' || cbtKey === 'cbt2-b') && yearKey === '2026') {
    yearKey = '2025';
  }

  const stageObj = def.stages.find((s) => s.key === cbtKey) || def.stages[0];
  const allowedModes = cbtKey === 'all' ? ['all', 'full', 'sectional'] : (stageObj?.modes || ['all', 'full', 'sectional']);
  const modeKey = allowedModes.includes(raw.modeKey) ? raw.modeKey : 'all';

  return {
    examKey: def.key,
    yearKey,
    cbtKey,
    modeKey,
    sectionKey: modeKey === 'sectional' ? raw.sectionKey || null : null,
    tradeKey: cbtKey === 'cbt2-b' ? raw.tradeKey || null : null,
  };
}
