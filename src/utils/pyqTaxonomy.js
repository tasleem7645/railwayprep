/**
 * 5-Level Railway PYQ Taxonomy Classifier:
 * Exam -> Year / Stage -> Subject -> Chapter -> Specific Topic
 * Works across granular Group D / ALP S1 topics AND auto-classifies
 * untagged ALP 2025 / ALP 2026 S2-9 / CBT-2 / Trade shifts using keyword matching.
 */

export const EXAM_HIERARCHY = [
  {
    key: 'alp',
    label: 'RRB ALP (Loco Pilot)',
    shortLabel: 'RRB ALP',
    years: [
      {
        key: 'alp-2026',
        label: '2026 CBT-1 (CEN 01/2026) • Held in Nov 2026 (9 Shifts)',
        shortLabel: '2026 CBT-1',
        filter: (t) => t.examYear === 'alp-2026-cbt1' && t.category !== 'sectional',
      },
      {
        key: 'alp-2025',
        label: '2025 CBT-1 (CEN 01/2025) • Held in Feb 2026 (10 Shifts)',
        shortLabel: '2025 CBT-1',
        filter: (t) => t.examYear === 'alp-2025-cbt1' && t.category !== 'sectional',
      },
      {
        key: 'alp-2024',
        label: '2024 CBT-1 (CEN 01/2024) • Held in Nov 2024 (15 Shifts)',
        shortLabel: '2024 CBT-1',
        filter: (t) => t.examYear === 'alp-2024-cbt1' && t.category === 'official',
      },
      {
        key: 'alp-cbt2-a',
        label: '2025 CBT-2 Part A (CEN 01/2025) • Held in Jul 2026 (2 Shifts)',
        shortLabel: 'CBT-2 Part A',
        filter: (t) => t.examYear === 'alp-2025-cbt2' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'alp-cbt2-a-2024',
        label: '2024 CBT-2 Part A (CEN 01/2024) • Held in May 2025 (4 Shifts)',
        shortLabel: 'CBT-2 Part A 2024',
        filter: (t) => t.examYear === 'alp-2024-cbt2' && t.category === 'official',
      },
      {
        key: 'alp-cbt2-b',
        label: '2025 CBT-2 Part B (CEN 01/2025) • Held in Jul 2026 • 15 ITI Trades',
        shortLabel: 'CBT-2 Trades',
        filter: (t) => t.examYear === 'alp-2025-cbt2-part-b',
      },
      {
        key: 'alp-cbt2-b-2024',
        label: '2024 CBT-2 Part B (CEN 01/2024) • Held in May 2025 (47 Trade Papers)',
        shortLabel: 'CBT-2 Part B 2024',
        filter: (t) => t.examYear === 'alp-2024-cbt2-part-b' && t.category === 'cbt2-part-b',
      },
    ],
  },
  {
    key: 'groupd',
    label: 'RRB Group D (Level-1)',
    shortLabel: 'RRB Group D',
    years: [
      {
        key: 'groupd-2025',
        label: '2025 Level-1 (CEN 09/2025) • Held in Aug 2026 (48 Shifts)',
        shortLabel: '2025 (CEN 09/25)',
        filter: (t) => t.examYear === 'groupd-2025' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'groupd-2024',
        label: '2024 Level-1 (CEN 08/2024) • Held in Nov 2025–Feb 2026 (101 Shifts)',
        shortLabel: '2024 (CEN 08/24)',
        filter: (t) => t.examYear === 'groupd-2024' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
    ],
  },
  {
    key: 'ntpc-grad',
    label: 'RRB NTPC Graduate (CEN 06/2025 & CEN 05/2024)',
    shortLabel: 'RRB NTPC Grad',
    years: [
      {
        key: 'ntpc-grad-2025',
        label: '2025 CBT-1 (CEN 06/2025) • Held in Mar 2026 (24 Shifts)',
        shortLabel: '2025 (CEN 06/25)',
        filter: (t) => t.examYear === 'ntpc-grad-2025' && t.category !== 'sectional',
      },
      {
        key: 'ntpc-grad-2024',
        label: '2024 CBT-1 (CEN 05/2024) • Held in Jun 2025 (47 Shifts)',
        shortLabel: '2024 CBT-1',
        filter: (t) => t.examYear === 'ntpc-grad-2024' && t.category !== 'sectional',
      },
      {
        key: 'ntpc-grad-2025-cbt2',
        label: '2025 CBT-2 (CEN 06/2025) • Official Papers (1 Shift)',
        shortLabel: '2025 CBT-2',
        filter: (t) => t.examYear === 'ntpc-grad-2025-cbt2' && t.category === 'official',
      },
      {
        key: 'ntpc-grad-2024-cbt2',
        label: '2024 CBT-2 (CEN 05/2024) • Official Papers (2 Shifts)',
        shortLabel: '2024 CBT-2',
        filter: (t) => t.examYear === 'ntpc-grad-2024-cbt2' && t.category === 'official',
      },
    ],
  },
  {
    key: 'ntpc-ug',
    label: 'RRB NTPC UG 12th Level (CEN 07/2025 & CEN 06/2024)',
    shortLabel: 'RRB NTPC UG',
    years: [
      {
        key: 'ntpc-ug-2025',
        label: '2025 CBT-1 (CEN 07/2025) • Held in May–Jun 2026 (32 Shifts)',
        shortLabel: '2025 CBT-1',
        filter: (t) => t.examYear === 'ntpc-ug-2025' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'ntpc-ug-2024',
        label: '2024 CBT-1 (CEN 06/2024) • Held in Aug–Sep 2025 (57 Shifts)',
        shortLabel: '2024 CBT-1',
        filter: (t) => t.examYear === 'ntpc-ug-2024' && t.category !== 'sectional',
      },
      {
        key: 'ntpc-ug-2025-cbt2',
        label: '2025 CBT-2 (CEN 07/2025) • Official Papers (1 Shift)',
        shortLabel: '2025 CBT-2',
        filter: (t) => t.examYear === 'ntpc-ug-2025-cbt2' && t.category === 'official',
      },
      {
        key: 'ntpc-ug-2024-cbt2',
        label: '2024 CBT-2 (CEN 06/2024) • Official Papers (1 Shift)',
        shortLabel: '2024 CBT-2',
        filter: (t) => t.examYear === 'ntpc-ug-2024-cbt2' && t.category === 'official',
      },
    ],
  },
  {
    key: 'tech3',
    label: 'RRB Technician Grade I & III (CEN 02/2024)',
    shortLabel: 'RRB Technician',
    years: [
      {
        key: 'tech3-2024',
        label: '2024 Grade-III CBT (CEN 02/2024) • Held in Dec 2024 (23 Shifts)',
        shortLabel: 'Gr-III 2024 (CEN 02/24)',
        filter: (t) => t.examYear === 'tech3-2024' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'tech1-2024',
        label: '2024 Grade-I Signal CBT (CEN 02/2024) • Held in Dec 2024 (4 Shifts)',
        shortLabel: 'Gr-I 2024 (CEN 02/24)',
        filter: (t) => t.examYear === 'tech1-2024' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
    ],
  },
  {
    key: 'je',
    label: 'RRB JE (Junior Engineer — CBT-1 & CBT-2)',
    shortLabel: 'RRB JE',
    years: [
      {
        key: 'je-2025-cbt1',
        label: '2025 CBT-1 (CEN 05/2025) • Official Papers',
        shortLabel: '2025 CBT-1',
        filter: (t) => t.examYear === 'je-2025-cbt1' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'je-2024-cbt1',
        label: '2024 CBT-1 (CEN 03/2024) • Official Papers',
        shortLabel: '2024 CBT-1',
        filter: (t) => t.examYear === 'je-2024-cbt1' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'je-2024-cbt2',
        label: '2024 CBT-2 (CEN 03/2024) • Branch Papers',
        shortLabel: '2024 CBT-2',
        filter: (t) => t.examYear === 'je-2024-cbt2' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
    ],
  },
  {
    key: 'rpf',
    label: 'RRB RPF (SI & Constable)',
    shortLabel: 'RRB RPF',
    years: [
      {
        key: 'rpf-2024-constable',
        label: '2024 Constable (CEN RPF 02/2024) • Held Mar 2025 (36 Shifts)',
        shortLabel: 'Constable 2024',
        filter: (t) => t.examYear === 'rpf-2024-constable' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
      {
        key: 'rpf-2024-si',
        label: '2024 Sub-Inspector (CEN RPF 01/2024) • Held Dec 2024 (15 Shifts)',
        shortLabel: 'SI 2024',
        filter: (t) => t.examYear === 'rpf-2024-si' && t.category !== 'sectional' && t.category !== 'chapter-wise',
      },
    ],
  },
];

// Strictly separate SSC hierarchy so Railway and SSC exam pills never mix.
// Uses category === 'full-mock' so sectional/chapter pools never double-count.
export const SSC_EXAM_HIERARCHY = [
  {
    key: 'ssc-cgl',
    label: 'SSC CGL (Tier-I & Tier-II)',
    shortLabel: 'SSC CGL',
    answerKey: 'tools/ssc-cgl-answer-key-calculator',
    years: [
      {
        key: 'ssc-cgl-tier1-2026',
        label: '2026 Tier-I • Official Shifts (53 Shifts)',
        shortLabel: 'Tier-I 2026',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-cgl-tier1-2026',
      },
      {
        key: 'ssc-cgl-tier2-p1',
        label: 'Tier-II Paper-I • Merit (8 Papers)',
        shortLabel: 'Tier-II Paper-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-cgl-tier2' && t.stage === 'Paper-I',
      },
      {
        key: 'ssc-cgl-tier2-p2',
        label: 'Tier-II Paper-II • JSO Statistics (3 Papers)',
        shortLabel: 'Tier-II JSO',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-cgl-tier2' && t.stage === 'Paper-II (JSO Statistics)',
      },
      {
        key: 'ssc-cgl-tier2-p3',
        label: 'Tier-II Paper-III • AAO (2 Papers)',
        shortLabel: 'Tier-II AAO',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-cgl-tier2' && t.stage === 'Paper-III (AAO)',
      },
    ],
  },
  {
    key: 'ssc-chsl',
    label: 'SSC CHSL (10+2 • Tier-I & Tier-II)',
    shortLabel: 'SSC CHSL',
    answerKey: 'tools/ssc-chsl-answer-key-calculator',
    years: [
      {
        key: 'ssc-chsl-2025',
        label: '2025 Tier-I • Official Shifts (50 Shifts)',
        shortLabel: 'Tier-I 2025',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-chsl-2025',
      },
      {
        key: 'ssc-chsl-2024',
        label: '2024 Tier-I • Official Shifts (36 Shifts)',
        shortLabel: 'Tier-I 2024',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-chsl-2024',
      },
      {
        key: 'ssc-chsl-2023',
        label: '2023 Tier-I • Official Shifts (40 Shifts)',
        shortLabel: 'Tier-I 2023',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-chsl-2023',
      },
      {
        key: 'ssc-chsl-tier2',
        label: 'Tier-II • Official Papers (5 Papers)',
        shortLabel: 'Tier-II',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-chsl-tier2',
      },
    ],
  },
  {
    key: 'ssc-gd',
    label: 'SSC GD Constable (2026 & 2025)',
    shortLabel: 'SSC GD',
    answerKey: 'tools/ssc-gd-answer-key-calculator',
    years: [
      {
        key: 'ssc-gd-2026',
        label: '2026 CBT • Official Shifts (60 Shifts)',
        shortLabel: '2026 CBT',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-gd-2026',
      },
      {
        key: 'ssc-gd-2025',
        label: '2025 CBT • Official Shifts (42 Shifts)',
        shortLabel: '2025 CBT',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-gd-2025',
      },
    ],
  },
  {
    key: 'ssc-mts',
    label: 'SSC MTS & Havaldar (2025)',
    shortLabel: 'SSC MTS',
    answerKey: 'tools/ssc-mts-answer-key-calculator',
    years: [
      {
        key: 'ssc-mts-2025',
        label: '2025 CBT • Official Shifts (36 Shifts)',
        shortLabel: '2025 CBT',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-mts-2025',
      },
    ],
  },
  {
    key: 'ssc-dp-constable',
    label: 'SSC Delhi Police Constable (Executive)',
    shortLabel: 'DP Constable',
    answerKey: 'tools/ssc-delhi-police-constable-answer-key-calculator',
    years: [
      {
        key: 'ssc-dp-constable-2025',
        label: '2025 CBE • Official Shifts (39 Shifts)',
        shortLabel: '2025 CBE',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-dp-constable-2025',
      },
    ],
  },
  {
    key: 'ssc-selection-post',
    label: 'SSC Selection Post (Phase-13)',
    shortLabel: 'Selection Post',
    answerKey: 'tools/ssc-selection-post-answer-key-calculator',
    years: [
      {
        key: 'ssc-selection-post-matric',
        label: 'Matriculation Level (7 Papers)',
        shortLabel: 'Matriculation',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-selection-post-matric',
      },
      {
        key: 'ssc-selection-post-hs',
        label: 'Higher Secondary 10+2 (7 Papers)',
        shortLabel: 'Higher Sec.',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-selection-post-hs',
      },
      {
        key: 'ssc-selection-post-grad',
        label: 'Graduation & Above (6 Papers)',
        shortLabel: 'Graduation',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-selection-post-grad',
      },
    ],
  },
  {
    key: 'ssc-stenographer',
    label: 'SSC Stenographer Grade C & D',
    shortLabel: 'Stenographer',
    answerKey: 'tools/ssc-stenographer-answer-key-calculator',
    years: [
      {
        key: 'ssc-stenographer',
        label: '2025 + 2024 CBE • Official Papers (15 Papers)',
        shortLabel: 'CBE 2024–25',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-stenographer',
      },
    ],
  },
  {
    key: 'ssc-je',
    label: 'SSC JE (Civil, Electrical & Mechanical)',
    shortLabel: 'SSC JE',
    answerKey: 'tools/ssc-je-answer-key-calculator',
    years: [
      {
        key: 'ssc-je-civil-p1',
        label: 'Civil Paper-I (12 Papers)',
        shortLabel: 'Civil P-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-civil-p1',
      },
      {
        key: 'ssc-je-civil-p2',
        label: 'Civil Paper-II (2 Papers)',
        shortLabel: 'Civil P-II',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-civil-p2',
      },
      {
        key: 'ssc-je-electrical-p1',
        label: 'Electrical Paper-I (7 Papers)',
        shortLabel: 'Electrical P-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-electrical-p1',
      },
      {
        key: 'ssc-je-electrical-p2',
        label: 'Electrical Paper-II (2 Papers)',
        shortLabel: 'Electrical P-II',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-electrical-p2',
      },
      {
        key: 'ssc-je-mechanical-p1',
        label: 'Mechanical Paper-I (6 Papers)',
        shortLabel: 'Mech P-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-mechanical-p1',
      },
      {
        key: 'ssc-je-mechanical-p2',
        label: 'Mechanical Paper-II (2 Papers)',
        shortLabel: 'Mech P-II',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-je-mechanical-p2',
      },
    ],
  },
  {
    key: 'ssc-si-dp-capf',
    label: 'SSC SI Delhi Police & CAPF (CPO)',
    shortLabel: 'SI DP & CAPF',
    answerKey: 'tools/ssc-cpo-si-answer-key-calculator',
    years: [
      {
        key: 'ssc-si-p1',
        label: 'Paper-I • Official Shifts (20 Shifts)',
        shortLabel: 'Paper-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-si-p1',
      },
      {
        key: 'ssc-si-p2',
        label: 'Paper-II • English (2 Papers)',
        shortLabel: 'Paper-II',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-si-p2',
      },
    ],
  },
  {
    key: 'ssc-jht',
    label: 'SSC JHT (Combined Hindi Translators)',
    shortLabel: 'SSC JHT',
    answerKey: 'tools/ssc-jht-answer-key-calculator',
    years: [
      {
        key: 'ssc-jht-p1',
        label: 'Paper-I • Official Papers (8 Papers)',
        shortLabel: 'Paper-I',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-jht-p1',
      },
    ],
  },
  {
    key: 'ssc-dp-head-constable',
    label: 'SSC Delhi Police Head Constable (Min. & AWO)',
    shortLabel: 'DP Head Const.',
    answerKey: 'tools/ssc-delhi-police-head-constable-answer-key-calculator',
    years: [
      {
        key: 'ssc-dp-hc-ministerial',
        label: 'Ministerial CBE (23 Shifts)',
        shortLabel: 'Ministerial',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-dp-hc-ministerial',
      },
      {
        key: 'ssc-dp-hc-awo',
        label: 'AWO / TPO CBE (6 Shifts)',
        shortLabel: 'AWO / TPO',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-dp-hc-awo',
      },
    ],
  },
  {
    key: 'ssc-dp-driver',
    label: 'SSC Delhi Police Constable (Driver)',
    shortLabel: 'DP Driver',
    answerKey: 'tools/ssc-delhi-police-driver-answer-key-calculator',
    years: [
      {
        key: 'ssc-dp-driver',
        label: 'CBE • Official Shifts (3 Shifts)',
        shortLabel: 'CBE Shifts',
        filter: (t) => t.category === 'full-mock' && t.examYear === 'ssc-dp-driver',
      },
    ],
  },
];

export function normalizeSubjectName(section = '') {
  const s = String(section || '').trim();
  if (!s) return 'General';
  if (s.startsWith('Part B:')) return s;
  const low = s.replace(/^part[-_\s]?[a-e1-9i]+\s+/i, '').trim().toLowerCase();
  if (
    low === 'mathematics' ||
    low === 'elementary mathematics' ||
    low === 'quantitative aptitude' ||
    low === 'numerical ability' ||
    low === 'numerical & mathematical ability' ||
    low === 'mathematical abilities'
  ) {
    return 'Mathematics';
  }
  if (
    low === 'general intelligence & reasoning' ||
    low === 'general intelligence and reasoning' ||
    low === 'reasoning and general intelligence' ||
    low === 'reasoning ability & problem solving' ||
    low === 'general intelligence' ||
    low === 'reasoning' ||
    low === 'logical & analytical reasoning'
  ) {
    return 'Reasoning & Intelligence';
  }
  if (
    low === 'general awareness' ||
    low === 'general awareness & current affairs' ||
    low === 'general knowledge & general awareness' ||
    low === 'general knowledge / current affairs'
  ) {
    return 'General Awareness & GK';
  }
  if (low === 'general science') return 'General Science';
  if (low.includes('english')) return 'English Language';
  if (low.includes('hindi')) return 'General Hindi';
  if (low.includes('computer')) return 'Computer Fundamentals';
  if (low.includes('road sense') || low.includes('traffic')) return 'Road Sense & Traffic';
  return s;
}

export function cleanRawTopic(rawTopic, fallbackSection = 'General') {
  if (!rawTopic || typeof rawTopic !== 'string') return '';
  let cleaned = rawTopic.split('•')[0].trim();
  cleaned = cleaned.replace(/\s*\(\d{1,2}\s+\w+\s+\d{4}[^)]*\)?$/i, '').trim();
  cleaned = cleaned.replace(/\s*-\s*Shift\s*\d+$/i, '').trim();

  // Check if cleaned is just a generic section name rather than a specific topic
  const genericNames = new Set([
    'mathematics',
    'elementary mathematics',
    'quantitative aptitude',
    'numerical ability',
    'numerical & mathematical ability',
    'mathematical abilities',
    'general science',
    'general intelligence',
    'general intelligence & reasoning',
    'general intelligence and reasoning',
    'reasoning',
    'reasoning and general intelligence',
    'reasoning ability & problem solving',
    'logical & analytical reasoning',
    'general awareness',
    'general awareness & current affairs',
    'general knowledge & general awareness',
    'general knowledge / current affairs',
    'english language',
    'english comprehension',
    'english language & comprehension',
    'english language and comprehension',
    'general hindi',
    'hindi language',
    'computer fundamentals',
    'computer knowledge',
    'basic science & engineering',
    'road sense & traffic',
    (fallbackSection || '').toLowerCase(),
    normalizeSubjectName(fallbackSection).toLowerCase(),
  ]);
  if (!cleaned || genericNames.has(cleaned.toLowerCase()) || /trade$/i.test(cleaned)) {
    return '';
  }
  return cleaned;
}

const SUBJECT_CHAPTER_RULES = {
  Mathematics: [
    {
      chapter: 'Trigonometry & Heights',
      regex: /\bsin\b|\bcos\b|\btan\b|\bcot\b|\bsec\b|\bcosec\b|\bcsc\b|\bsin[²2]|\bcos[²2]|\btan[²2]|\bcot[²2]|\bsec[²2]|\bcosec[²2]|trigonometr|angle of elevation|angle of depression|त्रिकोणमिति|उन्नयन कोण|अवनमन कोण/i,
      defaultTopic: 'Trigonometric Ratios & Heights',
    },
    {
      chapter: 'Statistics & Data Interpretation',
      regex: /\bmedian\b|\bmode\b|arithmetic mean\b|\bmean marks\b|\bmean of\b|mean score|standard deviation|variance|frequency distribution|histogram|pie chart|bar graph|cumulative frequency|ogive|class interval|माध्यिका|बहुलक|माध्य|बारंबारता|मानक विचलन|प्रसरण|पाई चार्ट/i,
      defaultTopic: 'Mean, Median, Mode & DI',
    },
    {
      chapter: 'Simple & Compound Interest',
      regex: /simple interest|compound interest|\bs\.?i\.?\b|\bc\.?i\.?\b|compounded annually|compounded half-yearly|compounded quarterly|rate of interest|interest.*per annum|\bp\.a\.?\b.*(?:interest|invest|sum|principal|amount)|simple rate|installment|साधारण ब्याज|चक्रवृद्धि ब्याज|ब्याज दर|चक्रवृद्धि|मूलधन/i,
      defaultTopic: 'Simple & Compound Interest',
    },
    {
      chapter: 'Profit, Loss & Discount',
      regex: /profit|loss|discount|cost price|selling price|marked price|list price|\bcp\b|\bsp\b|\bmp\b|gain\s*%|gain percent|dishonest|false weight|markup|successive discount|लाभ|हानि|बट्टा|छूट|क्रय मूल्य|विक्रय मूल्य|अंकित मूल्य/i,
      defaultTopic: 'CP, SP, Profit, Loss & Discount',
    },
    {
      chapter: 'Geometry',
      regex: /\btriangle\b|congruen|similar triangles|\bsss\b|\bsas\b|\basa\b|\brhs\b|pythagoras|hypotenuse|altitude|median of triangle|centroid|incentre|orthocentre|circumcentre|\bcircle\b|\bchord\b|\btangent\b|\bsecant\b|cyclic quadrilateral|supplementary angle|complementary angle|transversal|parallel lines|exterior angle|interior angle|angle bisector|bisector of|regular polygon|diagonals of|Δ\s*[A-Z]{2,3}|∠|त्रिभुज|सर्वांगसम|समरूप|वृत्त|जीवा|स्पर्श रेखा|चक्रीय चतुर्भुज|कोण|बहुभुज/i,
      defaultTopic: 'Triangles, Circles, Tangents & Angles',
    },
    {
      chapter: 'Mensuration 2D & 3D',
      regex: /\bperimeter\b|\bcircumference\b|\barea\b|\bvolume\b|surface area|\btsa\b|\bcsa\b|\blsa\b|curved surface|total surface|lateral surface|\bcube\b|\bcuboid\b|\bcylinder\b|\bcone\b|\bsphere\b|\bhemisphere\b|\bfrustum\b|\bprism\b|\bpyramid\b|\bsquare\b.*side|\brectangle\b|\brhombus\b|\btrapezium\b|\bparallelogram\b|\bsector\b|\barc length\b|slant height|\bradius\b|\bdiameter\b|recast|melted.*(?:sphere|cone|cube|cylinder)|क्षेत्रफल|परिमाप|परिधि|आयतन|पृष्ठीय क्षेत्रफल|बेलन|शंकु|गोला|अर्धगोला|घन|घनाभ|समचतुर्भुज|समलंब/i,
      defaultTopic: '2D Area & 3D Volume / Surface Area',
    },
    {
      chapter: 'Time, Work & Pipes',
      regex: /time.*work|piece of work|complete.*work|work in \d+\s*days|days to complete|alone can do|together.*complete|work.*efficiency|\bpipe\b|\bpipes\b|\bcistern\b|\btank\b.*(?:fill|empty)|leak.*tank|inlet|outlet|men.*days|women.*days|boys.*days|wages.*work|कार्य.*समय|काम.*दिनों में|दिनों में पूरा|कार्यक्षमता|पाइप|टंकी|निकासी|मजदूरी/i,
      defaultTopic: 'Work, Efficiency & Pipes/Cisterns',
    },
    {
      chapter: 'Time, Speed, Distance & Trains',
      regex: /\bspeed\b|\bvelocity\b|\bdistance\b|\btrain\b|\btrains\b|\bplatform\b|\bboat\b|\bstream\b|\bupstream\b|\bdownstream\b|\btsd\b|km\/h|m\/s|relative speed|circular track|earlier.*late.*minute|average speed|रेलगाड़ी|चाल|दूरी|प्लेटफार्म|नाव|धारा|अनुप्रवाह|ऊर्ध्वप्रवाह/i,
      defaultTopic: 'Speed, Trains & Boats/Streams',
    },
    {
      chapter: 'Algebra & Equations',
      regex: /\balgebra\b|\bpolynomial\b|\bquadratic\b|\bdiscriminant\b|\broots of\b|linear equation|unique solution|no solution|infinitely many|coincident lines|factor(?:s|ize)? of.*x|\b[a-z]\s*\+\s*1\/(?:\(?\d*[a-z]\)?)|[a-z]\s*-\s*1\/(?:\(?\d*[a-z]\)?)|[a-z][²2]\s*[+\-]\s*1\/|a\s*\+\s*b\s*\+\s*c\s*=\s*0|\b[a-z][²³23]\s*[+\-]\s*[a-z][²³23]|\([a-z0-9]+pq|xz\s*=\s*y|बीजगणित|बहुपद|द्विघात समीकरण|मूल|समीकरण|रैखिक समीकरण/i,
      defaultTopic: 'Polynomials, Equations & Identities',
    },
    {
      chapter: 'Ratio, Proportion & Mixture',
      regex: /\bratio\b|\bproportion\b|\b[A-Za-z]\s*:\s*[A-Za-z]\b|\d+\s*:\s*\d+\b|mean proportional|third proportional|fourth proportional|\bmixture\b|\balligation\b|\bpartnership\b|invested.*business|present age|\bages\b|father.*son|years ago|years hence|अनुपात|समानुपात|मिश्रण|साझेदारी|आयु|वर्तमान आयु/i,
      defaultTopic: 'Ratio, Proportion, Partnership & Ages',
    },
    {
      chapter: 'Average & Weighted Mean',
      regex: /\baverage\b|औसत/i,
      defaultTopic: 'Average & Deviation Problems',
    },
    {
      chapter: 'Percentage',
      regex: /percent|%|\bpercentage\b|प्रतिशत|election|voter|population|depreciat|income.*spent|expenditure.*savings|marks.*scored.*passed|failed by|जनसंख्या|चुनाव|मतदाता|मूल्यह्रास/i,
      defaultTopic: 'Percentage & Successive Applications',
    },
    {
      chapter: 'Number System, HCF/LCM & Simplification',
      regex: /\bhcf\b|\blcm\b|\bgcd\b|greatest common|least common|divisible|divisibility|\bremainder\b|unit[’']?s? digit|units['’]? place|\bsimplif|\bbodmas\b|vinculum|\bfraction\b|\brecurring\b|\u0304|overline|repeating decimal|terminating decimal|\bsquare root\b|\bcube root\b|\bsurd|\bindices\b|\bexponent\b|laws of indices|rationali|irrational|\bprime\b|co-?prime|composite number|twin prime|face value|place value|trailing zero|number of factors|prime factors|divisors of|consecutive (?:even|odd|natural|whole|positive|integer|multiple)?\s*numbers?|two-digit number|interchang.*digits|natural number|whole number|sum of squares of|√|∛|∜|evaluate\b|value of.*(?:\[|\{|\÷|\/.*\/|[⁰¹²³⁴⁵⁶⁷⁸⁹]|[\d.]+\s*[×÷*/])|संख्या पद्धति|ल\.स\.|म\.स\.|लघुत्तम|महत्तम|सरलीकरण|मान ज्ञात|शेषफल|इकाई अंक|अभाज्य|सह-अभाज्य|विभाज्य|वर्गमूल|घनमूल|दशमलव|भिन्न|क्रमागत.*संख्या|प्राकृत संख्या|अंकों का योग|गुणनखंड/i,
      defaultTopic: 'Number System, Divisibility, HCF/LCM & BODMAS',
    },
  ],

  'General Science': [
    {
      chapter: 'Physics: Light, Optics & Spectrum',
      regex: /light|mirror|lens|refract|reflect|focal|concave|convex|prism|spectrum|dispersion|eye|myopia|hypermetropia|snell|प्रकाश|दर्पण|लेंस|अपवर्तन/i,
      defaultTopic: 'Optics, Mirrors & Lenses',
    },
    {
      chapter: 'Physics: Electricity & Magnetism',
      regex: /ohm|resistan|current|ampere|volt|circuit|series|parallel|watt|electric|magnet|solenoid|fleming|faraday|galvanometer|विद्युत|प्रतिरोध|धारा|चुंबक/i,
      defaultTopic: "Ohm's Law, Circuits & Magnetism",
    },
    {
      chapter: 'Physics: Mechanics, Motion & Energy',
      regex: /newton|force|motion|velocity|accelerat|momentum|inertia|work|energy|power|kinetic|potential|gravitat|pressure|buoyancy|archimedes|बल|गति|कार्य|ऊर्जा|गुरुत्वाकर्षण/i,
      defaultTopic: 'Motion, Laws & Work-Energy',
    },
    {
      chapter: 'Physics: Sound, Heat & Units',
      regex: /sound|ultrasound|frequency|decibel|wave|acoustic|heat|temperature|celsius|kelvin|latent|unit|instrument|ध्वनि|ऊष्मा|तापमान|मात्रक/i,
      defaultTopic: 'Sound Waves, Heat & SI Units',
    },
    {
      chapter: 'Chemistry: Atoms & Periodic Table',
      regex: /atom|molecule|electron|proton|neutron|isotope|isobar|periodic|mendeleev|moseley|valency|atomic number|noble gas|halogen|परमाणु|आवर्त सारणी|तत्व/i,
      defaultTopic: 'Atomic Structure & Periodic Table',
    },
    {
      chapter: 'Chemistry: Reactions, Acids, Bases & Salts',
      regex: /acid|base|alkali|ph\b|salt|litmus|neutrali|reaction|displacement|decomposition|redox|oxida|reduc|mixture|colloid|solution|अम्ल|क्षार|अभिक्रिया|विलयन/i,
      defaultTopic: 'Chemical Reactions, Acids & pH',
    },
    {
      chapter: 'Chemistry: Metals, Non-Metals & Organic',
      regex: /metal|metallurg|alloy|brass|bronze|steel|ore|carbon|hydrocarbon|alkane|alkene|functional group|ethanol|bleaching|plaster of paris|baking soda|धातु|मिश्रधातु|कार्बन|प्लास्टर/i,
      defaultTopic: 'Metals, Alloys & Carbon Compounds',
    },
    {
      chapter: 'Biology: Human Body, Health & Nutrition',
      regex: /human|heart|blood|brain|nervous|kidney|nephron|digesti|enzyme|hormone|vitamin|disease|deficiency|vaccine|antibiotic|respirat|रक्त|मस्तिष्क|विटामिन|रोग|पाचन/i,
      defaultTopic: 'Human Anatomy, Vitamins & Diseases',
    },
    {
      chapter: 'Biology: Plants, Cell & Ecosystem',
      regex: /plant|photosynthesis|xylem|phloem|chlorophyll|cell|mitochondria|ribosome|dna|rna|genetics|mendel|ecosystem|food chain|biodiversity|climate|कोशिका|पादप|प्रकाश संश्लेषण|पारिस्थितिकी/i,
      defaultTopic: 'Plant Biology, Cell & Ecology',
    },
  ],

  'Reasoning & Intelligence': [
    {
      chapter: 'Coding-Decoding & Letter Patterns',
      regex: /code|coded|coding|alphabet|letter-cluster|word.*sequence|meaningful word|mirror.*letter|कूट|अक्षर/i,
      defaultTopic: 'Coding-Decoding & Letter Clusters',
    },
    {
      chapter: 'Series & Missing Numbers',
      regex: /series|next in|missing number|question mark \(\?\)|alpha-numeric|शृंखला|लुप्त संख्या/i,
      defaultTopic: 'Number & Alphabet Series',
    },
    {
      chapter: 'Analogy & Classification (Odd One Out)',
      regex: /analog|related to|odd one|alike in|three of the following|triangle.*pair|सादृश्य|भिन्न/i,
      defaultTopic: 'Number & Word Analogy',
    },
    {
      chapter: 'Syllogism & Logical Statements',
      regex: /syllogism|statement.*conclusion|all .* are|some .* are|data.*sufficient|both needed|course of action|कथन|निष्कर्ष/i,
      defaultTopic: 'Syllogism & Conclusions',
    },
    {
      chapter: 'Seating Arrangement & Puzzles',
      regex: /sitting|seating|circular|facing center|facing north|floor|building|row|rank|tallest|sitting around|बैठक|पंक्ति|मंजिल/i,
      defaultTopic: 'Seating Arrangement & Floors',
    },
    {
      chapter: 'Blood Relations & Direction Sense',
      regex: /father|mother|sister|brother|son|daughter|wife|husband|relation|north|south|east|west|turns left|turns right|रक्त संबंध|दिशा/i,
      defaultTopic: 'Blood Relations & Directions',
    },
    {
      chapter: 'Mathematical Operations & Sets',
      regex: /interchange|signs.*numbers|mathematical operation|sets of numbers|bracket|चिह्न|गणितीय संक्रिया/i,
      defaultTopic: 'Operator Interchange & Sets',
    },
    {
      chapter: 'Clock, Calendar, Venn & Visual',
      regex: /calendar|day of.*week|leap year|monday|tuesday|clock|angle between hands|venn diagram|mirror image|paper fold|dice|cube|कैलेंडर|घड़ी|वेन आरेख/i,
      defaultTopic: 'Calendar, Clock & Venn Diagrams',
    },
  ],

  'General Awareness & GK': [
    {
      chapter: 'Awards, Honors & Sports',
      regex: /award|prize|nobel|padma|bharat ratna|gallantry|cricket|ipl|olympic|asian games|hockey|football|tennis|badminton|medal|championship|पुरस्कार|खेल/i,
      defaultTopic: 'Awards & Sports Updates',
    },
    {
      chapter: 'Indian Polity & Constitution',
      regex: /article|constitution|parliament|supreme court|president|prime minister|governor|election|panchayat|fundamental right|niti aayog|finance commission|संविधान|अनुच्छेद|संसद/i,
      defaultTopic: 'Articles, Polity & Governance',
    },
    {
      chapter: 'Schemes, Economy & Reports',
      regex: /scheme|yojana|budget|rbi|repo rate|gdp|tax|index|ranking|ayushman|digital india|ministry|योजना|बजट|अर्थव्यवस्था/i,
      defaultTopic: 'Govt Schemes, Budget & RBI',
    },
    {
      chapter: 'ISRO, Defence & Science Tech',
      regex: /isro|satellite|missile|drdo|space mission|defence|exercise|vaccine|artificial intelligence|quantum|इसरो|रक्षा|उपग्रह/i,
      defaultTopic: 'Space, Defence & Tech',
    },
    {
      chapter: 'International, Geography & Environment',
      regex: /g20|g7|brics|sco|summit|un\b|treaty|paris|cop|park|reserve|species|river|mountain|climate|foreign|शिखर सम्मेलन|नदी|अभयारण्य/i,
      defaultTopic: 'Summits, Geography & Ecology',
    },
    {
      chapter: 'History, Books, Days & Static GK',
      regex: /author|book|novel|day\b|festival|dance|temple|dynasty|freedom|gandhi|mughal|ancient|harappa|पुस्तक|दिवस|इतिहास|नृत्य/i,
      defaultTopic: 'Books, Days & Static GK',
    },
  ],

  'Basic Science & Engineering': [
    {
      chapter: 'Engineering Drawing & Views',
      regex: /drawing|projection|orthographic|isometric|title block|line|hatching|compass|scale|pencil|ड्राइंग|प्रक्षेप/i,
      defaultTopic: 'Engineering Drawing Instruments & Views',
    },
    {
      chapter: 'Work, Power, Energy & Motion',
      regex: /work|power|energy|kinetic|potential|speed|velocity|accelerat|mass|weight|density|gravity|momentum|torque|friction|pressure|watt|joule|force|कार्य|शक्ति|ऊर्जा|घनत्व|बल/i,
      defaultTopic: 'Work, Power, Energy & Density',
    },
    {
      chapter: 'Simple Machines & Levers',
      regex: /lever|fulcrum|pulley|mechanical advantage|velocity ratio|efficiency|effort|load|inclined|screw|wedge|उत्तोलक|घिरनी/i,
      defaultTopic: 'Levers & Simple Machines',
    },
    {
      chapter: 'Heat, Temperature & Units',
      regex: /heat|temperature|specific heat|latent|conduction|convection|radiation|thermometer|kelvin|celsius|fahrenheit|si unit|measurement|caliper|micrometer|vernier|ऊष्मा|ताप|मात्रक/i,
      defaultTopic: 'Heat Transfer & Measurements',
    },
    {
      chapter: 'Basic Electricity, IT & Safety (OHS)',
      regex: /ohm|voltage|current|ampere|resistan|circuit|conductor|insulator|battery|fuse|computer|binary|ram|cpu|software|internet|safety|fire extinguisher|ppe|hazard|environment|pollution|first aid|विद्युत|कंप्यूटर|सुरक्षा/i,
      defaultTopic: 'Basic Electricity, IT & Safety',
    },
  ],

  'English Language': [
    {
      chapter: 'Reading Comprehension & Cloze Test',
      regex: /passage|comprehension|cloze|following blank|read the following|according to the passage/i,
      defaultTopic: 'Passage & Cloze Test',
    },
    {
      chapter: 'Vocabulary (Synonyms, Antonyms & Idioms)',
      regex: /synonym|antonym|idiom|phrase|one-word|one word|closest in meaning|opposite in meaning|meaning of the/i,
      defaultTopic: 'Synonyms, Antonyms & Idioms',
    },
    {
      chapter: 'Spelling & Word Usage',
      regex: /spelt|spelling|misspelt|incorrectly spelt|correctly spelt|homonym|fill in the blank/i,
      defaultTopic: 'Spelling & Fill in the Blanks',
    },
    {
      chapter: 'Grammar (Error Spotting, Voice & Speech)',
      regex: /grammatical error|error|segment|improve the|active|passive|indirect|direct speech|narration|tense|preposition|article|adverb|adjective|subject-verb|clause/i,
      defaultTopic: 'Error Spotting, Voice & Narration',
    },
    {
      chapter: 'Sentence Rearrangement (Para Jumbles)',
      regex: /jumbled|rearrange|meaningful order|correct order|pqrs|four parts marked/i,
      defaultTopic: 'Para Jumbles & Ordering',
    },
  ],

  'General Hindi': [
    {
      chapter: 'विलोम, पर्यायवाची व शब्दार्थ',
      regex: /विलोम|पर्यायवाची|समानार्थी|अनेकार्थी|अर्थ|शब्द/i,
      defaultTopic: 'विलोम व पर्यायवाची शब्द',
    },
    {
      chapter: 'मुहावरे एवं लोकोक्तियाँ',
      regex: /मुहावर|लोकोक्ति|कहावत/i,
      defaultTopic: 'मुहावरे व लोकोक्तियाँ',
    },
    {
      chapter: 'वर्तनी, वाक्य शुद्धि एवं रिक्त स्थान',
      regex: /वर्तनी|शुद्ध|अशुद्ध|त्रुटि|रिक्त स्थान|प्रतिस्थापित/i,
      defaultTopic: 'वर्तनी व वाक्य शुद्धि',
    },
    {
      chapter: 'गद्यांश एवं व्याकरण',
      regex: /गद्यांश|समास|संधि|उपसर्ग|प्रत्यय|कारक|लिंग|वचन|काल/i,
      defaultTopic: 'गद्यांश व हिंदी व्याकरण',
    },
  ],

  'Computer Fundamentals': [
    {
      chapter: 'MS Office (Word, Excel & PowerPoint)',
      regex: /excel|word\b|powerpoint|ms[\s-]?office|spreadsheet|formula|shortcut|ctrl\+|cell|slide|margin|header|footer/i,
      defaultTopic: 'MS Excel, Word & Shortcuts',
    },
    {
      chapter: 'Internet, Email & Networking',
      regex: /internet|email|e-mail|browser|http|https|url|ip\b|lan|wan|tcp|ftp|protocol|router|modem|wifi|firewall|cookie/i,
      defaultTopic: 'Internet, Email & Protocols',
    },
    {
      chapter: 'Hardware, Memory & Operating System',
      regex: /cpu|ram|rom|cache|hard disk|ssd|keyboard|printer|monitor|os\b|windows|linux|boot|binary|byte|bit|malware|virus/i,
      defaultTopic: 'Hardware, Memory & OS',
    },
  ],

  'Road Sense & Traffic': [
    {
      chapter: 'Traffic Signs & Road Signals',
      regex: /sign|signal|symbol|marking|arrow|mandatory|cautionary|informatory|zebra|roundabout|traffic light/i,
      defaultTopic: 'Traffic Signs & Signals',
    },
    {
      chapter: 'Motor Vehicles Act & Penalties',
      regex: /motor vehicle|act\b|licence|license|fine|penalty|challan|section\s*\d+|permit|registration|insurance|puc/i,
      defaultTopic: 'MV Act, Licence & Fines',
    },
    {
      chapter: 'Vehicle Maintenance & Safe Driving',
      regex: /engine|brake|tyre|tire|clutch|gear|headlight|overtak|speed limit|seat belt|helmet|first aid|accident|braking/i,
      defaultTopic: 'Maintenance & Safe Driving',
    },
  ],
};

function classifyTradeChapter(searchBlob, tradeSubject) {
  if (/safety|fire|ppe|extinguisher|first aid|hazard|precaution/i.test(searchBlob)) {
    return { chapter: 'Workshop Safety & PPE', topic: 'Safety Signs & Fire Extinguishers' };
  }
  if (/multimeter|ammeter|voltmeter|megger|ohmmeter|wattmeter|cro|caliper|micrometer|gauge|vernier/i.test(searchBlob)) {
    return { chapter: 'Measuring & Precision Instruments', topic: 'Gauges, Meters & Testing Tools' };
  }
  if (/motor|generator|transformer|alternator|armature|winding|commutator|induction|rotor|stator/i.test(searchBlob)) {
    return { chapter: 'Electrical Machines & Transformers', topic: 'Motors, Alternators & Transformers' };
  }
  if (/diode|transistor|rectifier|resistor|capacitor|semiconductor|logic gate|led|scr|ic\b|amplifier|oscillator/i.test(searchBlob)) {
    return { chapter: 'Electronics & Semiconductors', topic: 'Diodes, Transistors & Circuits' };
  }
  if (/wiring|earthing|fuse|mcb|cable|insulat|ohm|voltage|current|circuit|battery|cell/i.test(searchBlob)) {
    return { chapter: 'Circuits, Wiring & Earthing', topic: 'AC/DC Circuits, Wiring & Cells' };
  }
  if (/engine|piston|crankshaft|valve|diesel|carburetor|cooling|lubricat|clutch|gearbox|brake|refrigerant|compressor/i.test(searchBlob)) {
    return { chapter: 'Engines, RAC & Auto Systems', topic: 'IC Engines, Cooling & Transmission' };
  }
  if (/lathe|drill|chisel|file|saw|welding|thread|tap|die|bearing|heat treatment|annealing|tempering/i.test(searchBlob)) {
    return { chapter: 'Machining, Fitting & Welding', topic: 'Tools, Lathe, Threads & Welding' };
  }
  return { chapter: `${tradeSubject.replace('Part B: ', '')} Core Concepts`, topic: 'Technical Trade Practice' };
}

export function classifyQuestionTaxonomy(q) {
  const subject = normalizeSubjectName(q.section);
  const existingTopic = cleanRawTopic(q.topic, q.section);
  const existingChapter = cleanRawTopic(q.chapter, q.section);
  const enQ = q.question?.en || '';
  const hiQ = q.question?.hi || '';
  const approach = q.solution?.approach || '';
  const searchBlob = `${existingTopic} ${enQ} ${hiQ} ${approach}`;

  if (subject.startsWith('Part B:')) {
    const res = classifyTradeChapter(searchBlob, subject);
    return {
      subject,
      chapter: existingChapter || res.chapter,
      topic: existingTopic || res.topic,
    };
  }

  // Respect curated chapter tags already present on SSC official shift JSONs.
  if (existingChapter && !/general mix|general practice/i.test(existingChapter)) {
    return {
      subject,
      chapter: existingChapter,
      topic: existingTopic || existingChapter,
    };
  }

  const rules = SUBJECT_CHAPTER_RULES[subject] || [];
  for (const rule of rules) {
    if (rule.regex.test(searchBlob)) {
      return {
        subject,
        chapter: rule.chapter,
        topic: existingTopic || rule.defaultTopic,
      };
    }
  }

  return {
    subject,
    chapter: existingTopic ? `${subject}: Additional Chapters` : `${subject}: General Mix`,
    topic: existingTopic || `${subject} Practice`,
  };
}
