// SEO Batch 7 — new page types (syllabus / salary / SSC cutoff / admit &
// result hubs / SSC exam calendar / dated archives).
//
// One shared source for the React view (InfoPageView), the static HTML
// generator and the FAQPage schema, so visible text and schema always
// match. Railway and SSC pages are built from separate configs and never
// mixed. Facts come from data already verified on this site:
//   - Railway pattern/syllabus/pay: src/data/railwaySyllabusData.js
//   - SSC pattern/marking/cutoff basis: src/utils/sscExamRules.js
//     (verified from official SSC notices, see that file's header)
//   - SSC current status: src/data/sscUpdates.js
// Salary in-hand figures are computed estimates (assumptions printed on
// every salary page), never presented as official. Cutoff pages explain
// the official cutoff basis; no previous-year cutoff number is shown
// unless it is already verified in site data.

import { RAILWAY_SYLLABUS } from './railwaySyllabusData.js';
import { EXAM_INFO_EXAMS } from './examInfoData.js';
import { SSC_UPDATES, SSC_UPDATES_VERIFIED_ON } from './sscUpdates.js';

// NOTE: this module is imported by seoConfig (main bundle), so it must
// stay light: no dated-quiz question bank and no answer-key parser chain.
// Archive sections are filled by src/data/infoArchiveData.js, imported
// only by the lazy InfoPageView and the static generator.

export const INFO_PAGES_LAST_VERIFIED = '22 December 2026';
export const INFO_PAGES_LASTMOD = '2026-12-22';

const RRB_OFFICIAL = 'https://rrb.indianrailways.gov.in/';
const SSC_OFFICIAL = 'https://ssc.gov.in/';

// ---------------------------------------------------------------- salary
// 7th CPC entry basic pay by level (official pay matrix). DA 63% from
// 1 July 2026; HRA 30/20/10% for X/Y/Z cities; transport allowance slabs
// Level 1-2 ₹1,350/₹900, Level 3+ ₹3,600/₹1,800 (higher/lower TPTA city),
// plus DA on transport allowance. In-hand estimate deducts NPS at 10% of
// (basic + DA) only; tax, CGHS/CGEGIS and city-specific allowances are
// excluded, which is why every figure is labelled an estimate.
const DA_RATE = 0.63;
const LEVEL_BASIC = { 1: 18000, 2: 19900, 3: 21700, 4: 25500, 5: 29200, 6: 35400, 7: 44900, 8: 47600 };
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

function salaryEstimateRows(level) {
  const basic = LEVEL_BASIC[level];
  const da = basic * DA_RATE;
  const taBase = level <= 2 ? { X: 1350, Y: 900, Z: 900 } : { X: 3600, Y: 1800, Z: 1800 };
  return ['X', 'Y', 'Z'].map((city) => {
    const hra = basic * (city === 'X' ? 0.3 : city === 'Y' ? 0.2 : 0.1);
    const ta = taBase[city] * (1 + DA_RATE);
    const gross = basic + da + hra + ta;
    const inHand = gross - 0.1 * (basic + da);
    return [
      `${city} city (HRA ${city === 'X' ? 30 : city === 'Y' ? 20 : 10}%)`,
      inr(basic), inr(da), inr(hra), inr(ta), inr(gross), `≈ ${inr(inHand)}`,
    ];
  });
}

const SALARY_ASSUMPTIONS =
  'Estimate method: entry basic pay + DA at 63% (from 1 July 2026) + HRA at 30/20/10% for X/Y/Z cities + transport allowance with DA on it, minus NPS at 10% of (basic + DA). Income tax, CGHS/CGEGIS, night-duty/running allowance and other post-specific allowances are not included, so the actual payslip will differ. The official pay level and entry basic pay are from the recruitment notice; the in-hand figure is a RailwayPrep estimate, not an official number.';

function salarySections(posts) {
  // posts: [{ post, level }]
  return posts.map(({ post, level }) => ({
    heading: `${post} — Pay Level ${level} salary estimate`,
    paragraphs: [
      `${post} is in Pay Level ${level} of the 7th CPC pay matrix with an entry basic pay of ${inr(LEVEL_BASIC[level])} per month. Allowances are paid over and above the basic pay, so the monthly gross and in-hand salary depend mainly on the city of posting.`,
    ],
    table: {
      columns: ['Posting city', 'Basic pay', 'DA (63%)', 'HRA', 'Transport allowance', 'Gross (estimate)', 'In-hand (estimate)'],
      rows: salaryEstimateRows(level),
    },
  }));
}

function salaryFaqs(name, posts) {
  const first = posts[0];
  return [
    {
      q: `What is the starting basic pay for ${name}?`,
      a: posts.map((p) => `${p.post} is Pay Level ${p.level} with entry basic pay of ${inr(LEVEL_BASIC[p.level])} per month`).join('; ') +
        '. DA, HRA and transport allowance are paid in addition to the basic pay.',
    },
    {
      q: `What is the in-hand salary of ${name}?`,
      a: `In-hand salary depends on the posting city. For ${first.post} (Level ${first.level}), the estimated in-hand at entry is shown in the table above for X, Y and Z cities. It is an estimate using DA at 63% and NPS deduction only — the actual payslip differs with allowances and deductions.`,
    },
    {
      q: 'Is the salary figure on this page official?',
      a: 'The pay level and entry basic pay are official (7th CPC pay matrix, as printed in the recruitment notice). Gross and in-hand figures are clearly labelled estimates computed from standard allowance rates; always confirm from the official notice and your appointment letter.',
    },
  ];
}

// ------------------------------------------------------- railway syllabus
const RAILWAY_SYLLABUS_PAGES = [
  { base: 'rrb-ntpc', name: 'RRB NTPC', ids: ['rrb-ntpc-grad', 'rrb-ntpc-ug'], hub: 'rrb-ntpc', mockHref: '/mock-tests?exam=ntpc-grad' },
  { base: 'rrb-alp', name: 'RRB ALP', ids: ['rrb-alp'], hub: 'rrb-alp', mockHref: '/mock-tests?exam=alp' },
  { base: 'rrb-group-d', name: 'RRB Group D', ids: ['rrb-group-d'], hub: 'rrb-group-d', mockHref: '/mock-tests?exam=groupd' },
  { base: 'rrb-rpf', name: 'RPF SI & Constable', ids: ['rpf-si-constable'], hub: 'rrb-rpf', mockHref: '/mock-tests' },
  { base: 'rrb-technician', name: 'RRB Technician', ids: ['rrb-technician'], hub: 'rrb-technician', mockHref: '/mock-tests?exam=tech3' },
  { base: 'rrb-je', name: 'RRB JE', ids: ['rrb-je'], hub: 'rrb-je', mockHref: '/mock-tests' },
  { base: 'rrb-station-master', name: 'RRB Station Master', ids: ['rrb-station-master'], hub: 'rrb-station-master', mockHref: '/mock-tests?exam=ntpc-grad' },
];

function railwaySyllabusPage(cfg) {
  const entries = cfg.ids.map((id) => RAILWAY_SYLLABUS.find((s) => s.id === id)).filter(Boolean);
  const firstStage = entries[0]?.stages?.[0];
  const sections = [];
  for (const entry of entries) {
    for (const stage of entry.stages || []) {
      sections.push({
        heading: `${entry.name} — ${stage.stageName}`,
        paragraphs: [
          `Duration: ${stage.duration}. Total questions: ${stage.totalQuestions}, total marks: ${stage.totalMarks}. Marking: ${stage.marking}. Qualifying: ${stage.passPercentage}.`,
        ],
        table: {
          columns: ['Subject', 'Questions', 'Marks'],
          rows: (stage.table || []).map((r) => [r.subject, String(r.questions), String(r.marks)]),
        },
      });
    }
    for (const subj of entry.subjectBreakdown || []) {
      sections.push({
        heading: `${subj.subject} — topics`,
        bullets: subj.topics,
      });
    }
  }
  const patternSummary = entries
    .map((e) => `${e.name}: ${(e.stages || []).map((s) => s.stageName).join('; ')}`)
    .join('. ');
  return {
    routeKey: `${cfg.base}-syllabus`,
    board: 'railway',
    kind: 'syllabus',
    examName: cfg.name,
    hubRoute: cfg.hub,
    mockHref: cfg.mockHref,
    title: `${cfg.name} Syllabus 2026: Exam Pattern, Subject-Wise Topics & Marking | RailwayPrep`,
    description: `${cfg.name} syllabus 2026 with stage-wise exam pattern table, subject-wise topics, negative marking and qualifying marks, plus free bilingual mock tests.`,
    keywords: `${cfg.name} syllabus, ${cfg.name} exam pattern, ${cfg.name} syllabus 2026, railway syllabus pdf`,
    question: `What is the ${cfg.name} syllabus and exam pattern?`,
    answer: `${patternSummary}. The tables below give the subject-wise question split, marking scheme and topic list for every stage, taken from the official CEN pattern.`,
    facts: [
      ['Exam', entries.map((e) => e.name).join(' + ')],
      ['Notification', entries.map((e) => e.notificationNo).filter(Boolean).join('; ') || 'See official RRB website'],
      ['First stage', firstStage ? `${firstStage.stageName} — ${firstStage.duration}` : 'See pattern tables below'],
      ['Marking (first stage)', firstStage ? firstStage.marking : 'See pattern tables below'],
      ['Official source', 'Railway Recruitment Boards — rrb.indianrailways.gov.in'],
    ],
    sections,
    faqs: [
      {
        q: `Is this the official ${cfg.name} syllabus?`,
        a: `The pattern, subject split and topics on this page follow the official CEN notification pattern for ${cfg.name}. Always cross-check the detailed syllabus PDF in the official CEN on the RRB website before the exam, as the Board can revise it by corrigendum.`,
      },
      {
        q: `How should I prepare the ${cfg.name} syllabus?`,
        a: `Cover the subject topics listed above, then practise shift-wise previous-year papers and free bilingual mock tests on RailwayPrep in the same pattern and timer as the real CBT. Topic-wise PYQ weightage helps you prioritise high-yield chapters first.`,
      },
      {
        q: `Where can I practise ${cfg.name} pattern mock tests free?`,
        a: `RailwayPrep has free bilingual ${cfg.name} pattern mock tests with instant result and solutions. The first shift test is free without login; more free tests open after a free signup.`,
      },
    ],
    officialUrl: RRB_OFFICIAL,
    officialLabel: 'Official RRB website',
  };
}

// -------------------------------------------------------- railway salary
const RAILWAY_SALARY_PAGES = [
  {
    base: 'rrb-ntpc', name: 'RRB NTPC', hub: 'rrb-ntpc',
    posts: [
      { post: 'Station Master / Chief Commercial cum Ticket Supervisor (Graduate)', level: 6 },
      { post: 'Goods Train Manager / Senior Clerk cum Typist / Junior Accounts Assistant (Graduate)', level: 5 },
      { post: 'Commercial cum Ticket Clerk (Undergraduate)', level: 3 },
      { post: 'Junior Clerk cum Typist / Accounts Clerk / Trains Clerk (Undergraduate)', level: 2 },
    ],
  },
  { base: 'rrb-alp', name: 'RRB ALP', hub: 'rrb-alp', posts: [{ post: 'Assistant Loco Pilot', level: 2 }], note: 'ALP also earns running allowance based on kilometres run, which is not included in the estimate below, so actual monthly pay is usually higher.' },
  { base: 'rrb-group-d', name: 'RRB Group D', hub: 'rrb-group-d', posts: [{ post: 'Group D Level-1 posts (Track Maintainer, Pointsman, Helper etc.)', level: 1 }] },
  {
    base: 'rrb-rpf', name: 'RPF SI & Constable', hub: 'rrb-rpf',
    posts: [
      { post: 'RPF Sub-Inspector (Executive)', level: 6 },
      { post: 'RPF Constable (Executive)', level: 3 },
    ],
  },
  {
    base: 'rrb-technician', name: 'RRB Technician', hub: 'rrb-technician',
    posts: [
      { post: 'Technician Grade-I (Signal)', level: 5 },
      { post: 'Technician Grade-III', level: 2 },
    ],
  },
  { base: 'rrb-je', name: 'RRB JE', hub: 'rrb-je', posts: [{ post: 'Junior Engineer (JE)', level: 6 }] },
  { base: 'rrb-station-master', name: 'RRB Station Master', hub: 'rrb-station-master', posts: [{ post: 'Station Master', level: 6 }], note: 'Station Masters also get night-duty allowance for night shifts, which is not included in the estimate below.' },
];

function railwaySalaryPage(cfg) {
  const top = cfg.posts[0];
  return {
    routeKey: `${cfg.base}-salary`,
    board: 'railway',
    kind: 'salary',
    examName: cfg.name,
    hubRoute: cfg.hub,
    mockHref: '/mock-tests',
    title: `${cfg.name} Salary 2026: Pay Level, Basic Pay & In-Hand Estimate | RailwayPrep`,
    description: `${cfg.name} salary 2026: official pay level and entry basic pay post-wise, with X/Y/Z city in-hand salary estimates and allowance breakup.`,
    keywords: `${cfg.name} salary, ${cfg.name} in hand salary, ${cfg.name} pay level, railway salary`,
    question: `What is the ${cfg.name} salary?`,
    answer: `${cfg.posts.map((p) => `${p.post} is Pay Level ${p.level} with entry basic pay of ${inr(LEVEL_BASIC[p.level])}`).join('; ')}. DA, HRA and transport allowance are paid over the basic pay, so in-hand salary depends on the posting city — the labelled estimates are in the tables below.`,
    facts: [
      ['Pay structure', '7th CPC pay matrix (official)'],
      ...cfg.posts.map((p) => [p.post, `Level ${p.level} — basic ${inr(LEVEL_BASIC[p.level])}`]),
      ['DA rate used', '63% of basic (from 1 July 2026)'],
      ['In-hand figures', 'Estimate — method printed below'],
    ],
    sections: [
      ...salarySections(cfg.posts),
      {
        heading: 'How the estimate is calculated',
        paragraphs: [SALARY_ASSUMPTIONS, ...(cfg.note ? [cfg.note] : [])],
      },
    ],
    faqs: salaryFaqs(cfg.name, cfg.posts),
    officialUrl: RRB_OFFICIAL,
    officialLabel: 'Official RRB website',
  };
}


// SSC exam pattern snapshot, copied 22 Dec 2026 from
// src/utils/sscExamRules.js (verified from official SSC notices there).
// Kept as plain data here so seoConfig does not pull the answer-key
// parser chain into the main bundle. If SSC changes a pattern, update
// sscExamRules.js first, then refresh this snapshot.
const SSC_PATTERN = {
 "ssc-gd": {
  "label": "SSC GD Constable",
  "totalQuestions": 80,
  "meritMaxMarks": 160,
  "cutoffBasis": "State/UT × Area (General/Border/Naxal) × Gender × Category",
  "cutoffNote": "SSC GD cutoff is decided state-wise (domicile), separately for area, gender and category. There is no All-India cutoff except SSF.",
  "route": "/tools/ssc-gd-answer-key-calculator",
  "sections": [
   {
    "name": "Part A — General Intelligence & Reasoning",
    "questions": 20,
    "positive": 2,
    "negative": 0.25,
    "merit": true
   },
   {
    "name": "Part B — General Knowledge & Awareness",
    "questions": 20,
    "positive": 2,
    "negative": 0.25,
    "merit": true
   },
   {
    "name": "Part C — Elementary Mathematics",
    "questions": 20,
    "positive": 2,
    "negative": 0.25,
    "merit": true
   },
   {
    "name": "Part D — English / Hindi",
    "questions": 20,
    "positive": 2,
    "negative": 0.25,
    "merit": true
   }
  ]
 },
 "ssc-mts": {
  "label": "SSC MTS & Havaldar",
  "totalQuestions": 90,
  "meritMaxMarks": 150,
  "cutoffBasis": "State/UT × Category × Age Group (Havaldar: CCA × Category)",
  "cutoffNote": "SSC MTS cutoff is decided state-wise and age-group-wise on Session-II marks only. There is no All-India cutoff. Session-I is qualifying only.",
  "route": "/tools/ssc-mts-answer-key-calculator",
  "sections": [
   {
    "name": "Session-I — Numerical & Mathematical Ability",
    "questions": 20,
    "positive": 3,
    "negative": 0,
    "merit": false,
    "session": "I"
   },
   {
    "name": "Session-I — Reasoning & Problem Solving",
    "questions": 20,
    "positive": 3,
    "negative": 0,
    "merit": false,
    "session": "I"
   },
   {
    "name": "Session-II — General Awareness",
    "questions": 25,
    "positive": 3,
    "negative": 1,
    "merit": true,
    "session": "II"
   },
   {
    "name": "Session-II — English Language & Comprehension",
    "questions": 25,
    "positive": 3,
    "negative": 1,
    "merit": true,
    "session": "II"
   }
  ]
 },
 "ssc-cgl": {
  "label": "SSC CGL",
  "cutoffBasis": "Category × Post List (All India; no region/state cutoff)",
  "cutoffNote": "SSC CGL cutoff is category-wise and post-list-wise (List-1 JSO, List-2 Statistical Investigator, List-3 all other posts) on an All-India basis. There is no region or state cutoff. Tier-I is qualifying/shortlisting only; final merit is Tier-II Paper-I Section-I + Section-II out of 390 (590 for JSO/SI with Paper-II). Computer Knowledge and DEST are qualifying only.",
  "route": "/tools/ssc-cgl-answer-key-calculator",
  "stages": {
   "tier1": {
    "stageId": "tier1",
    "stageLabel": "Tier-I (Qualifying)",
    "preset": "ssc-cgl-tier1-2026",
    "totalQuestions": 100,
    "meritMaxMarks": 200,
    "meritNote": "Tier-I score (qualifying/shortlisting only; not counted in final merit)",
    "sections": [
     {
      "name": "General Intelligence & Reasoning",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "General Awareness",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "Quantitative Aptitude",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "English Comprehension",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     }
    ]
   },
   "tier2": {
    "stageId": "tier2",
    "stageLabel": "Tier-II Paper-I (Merit /390)",
    "preset": "ssc-cgl-tier2-2026",
    "totalQuestions": 150,
    "meritMaxMarks": 390,
    "meritNote": "Final merit score — Section-I + Section-II only (Computer Knowledge is qualifying; DEST is a separate qualifying test)",
    "sections": [
     {
      "name": "Section-I — Mathematical Abilities",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-I — Reasoning & General Intelligence",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-II — English Language & Comprehension",
      "questions": 45,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-II — General Awareness",
      "questions": 25,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-III — Computer Knowledge (Qualifying)",
      "questions": 20,
      "positive": 3,
      "negative": 1,
      "merit": false,
      "group": "Computer Knowledge (Qualifying)"
     }
    ]
   },
   "tier2-aao": {
    "stageId": "tier2-aao",
    "stageLabel": "Tier-II Paper-I + Paper-III AAO (Merit /590)",
    "preset": "ssc-cgl-tier2-aao-2026",
    "totalQuestions": 250,
    "meritMaxMarks": 590,
    "meritNote": "AAO merit score — Paper-I Section-I + Section-II (390) + Paper-III Finance/Economics (200). Computer Knowledge and DEST are qualifying only.",
    "sections": [
     {
      "name": "Section-I — Mathematical Abilities",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-I — Reasoning & General Intelligence",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-II — English Language & Comprehension",
      "questions": 45,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-II — General Awareness",
      "questions": 25,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-III — Computer Knowledge (Qualifying)",
      "questions": 20,
      "positive": 3,
      "negative": 1,
      "merit": false,
      "group": "Computer Knowledge (Qualifying)"
     },
     {
      "name": "Paper-III Part A — Finance & Accounts",
      "questions": 40,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Paper-III AAO"
     },
     {
      "name": "Paper-III Part B — Economics & Governance",
      "questions": 60,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Paper-III AAO"
     }
    ]
   },
   "tier2-jso": {
    "stageId": "tier2-jso",
    "stageLabel": "Tier-II Paper-I + Paper-II JSO/SI (Merit /590)",
    "preset": "ssc-cgl-tier2-jso-2026",
    "totalQuestions": 250,
    "meritMaxMarks": 590,
    "meritNote": "JSO/SI merit score — Paper-I Section-I + Section-II (390) + Paper-II Statistics (200). Computer Knowledge and DEST are qualifying only.",
    "sections": [
     {
      "name": "Section-I — Mathematical Abilities",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-I — Reasoning & General Intelligence",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-II — English Language & Comprehension",
      "questions": 45,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-II — General Awareness",
      "questions": 25,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-III — Computer Knowledge (Qualifying)",
      "questions": 20,
      "positive": 3,
      "negative": 1,
      "merit": false,
      "group": "Computer Knowledge (Qualifying)"
     },
     {
      "name": "Paper-II — Statistics",
      "questions": 100,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Paper-II Statistics"
     }
    ]
   }
  }
 },
 "ssc-chsl": {
  "label": "SSC CHSL",
  "cutoffBasis": "Category × Post Group / Department (All India; no state cutoff)",
  "cutoffNote": "SSC CHSL cutoff is category-wise and post-group/department-wise (LDC/JSA, DEO Science stream, DEO other stream) on an All-India basis. There is no state cutoff. Tier-I is shortlisting only; final merit is Tier-II Section-I + Section-II out of 360. Computer Knowledge and the Typing/Skill Test are qualifying only.",
  "route": "/tools/ssc-chsl-answer-key-calculator",
  "stages": {
   "tier1": {
    "stageId": "tier1",
    "stageLabel": "Tier-I (Qualifying)",
    "preset": "ssc-chsl-tier1-2026",
    "totalQuestions": 100,
    "meritMaxMarks": 200,
    "meritNote": "Tier-I score (shortlisting only; not counted in final merit)",
    "sections": [
     {
      "name": "English Language",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "General Intelligence",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "Quantitative Aptitude",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     },
     {
      "name": "General Awareness",
      "questions": 25,
      "positive": 2,
      "negative": 0.5,
      "merit": true,
      "group": "Tier-I"
     }
    ]
   },
   "tier2": {
    "stageId": "tier2",
    "stageLabel": "Tier-II (Merit /360)",
    "preset": "ssc-chsl-tier2-2026",
    "totalQuestions": 135,
    "meritMaxMarks": 360,
    "meritNote": "Final merit score — Section-I + Section-II only (Computer Knowledge and Typing/Skill Test are qualifying)",
    "sections": [
     {
      "name": "Section-I — Mathematical Abilities",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-I — Reasoning & General Intelligence",
      "questions": 30,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-I"
     },
     {
      "name": "Section-II — English Language & Comprehension",
      "questions": 40,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-II — General Awareness",
      "questions": 20,
      "positive": 3,
      "negative": 1,
      "merit": true,
      "group": "Section-II"
     },
     {
      "name": "Section-III — Computer Knowledge (Qualifying)",
      "questions": 15,
      "positive": 3,
      "negative": 1,
      "merit": false,
      "group": "Computer Knowledge (Qualifying)"
     }
    ]
   }
  }
 },
 "ssc-steno": {
  "label": "SSC Stenographer Grade C & D",
  "totalQuestions": 200,
  "meritMaxMarks": 200,
  "cutoffBasis": "Grade (C / D) × Category (All India; final department post-code-wise)",
  "cutoffNote": "SSC Stenographer cutoff is grade-wise and category-wise on an All-India basis. The stenography skill test (Grade C 100 wpm, Grade D 80 wpm) is qualifying only; merit is the CBE score out of 200.",
  "route": "/tools/ssc-stenographer-answer-key-calculator",
  "sections": [
   {
    "name": "Part-I — General Intelligence & Reasoning",
    "questions": 50,
    "positive": 1,
    "negative": 0.25,
    "merit": true
   },
   {
    "name": "Part-II — General Awareness",
    "questions": 50,
    "positive": 1,
    "negative": 0.25,
    "merit": true
   },
   {
    "name": "Part-III — English Language & Comprehension",
    "questions": 100,
    "positive": 1,
    "negative": 0.25,
    "merit": true
   }
  ]
 },
 "ssc-je": {
  "label": "SSC Junior Engineer (JE)",
  "cutoffBasis": "Branch / Part × Category (All India; final department post-code-wise)",
  "cutoffNote": "SSC JE cutoff is branch-wise and category-wise on an All-India basis; there is no region or state cutoff. From the 2026 cycle Paper-I is qualifying/shortlisting only and final merit is the normalised Paper-II score out of 300.",
  "route": "/tools/ssc-je-answer-key-calculator",
  "stages": {
   "paper1": {
    "stageId": "paper1",
    "stageLabel": "Paper-I (Qualifying)",
    "preset": "ssc-je-paper1-2026",
    "totalQuestions": 200,
    "meritMaxMarks": 200,
    "meritNote": "Paper-I score (qualifying/shortlisting only from 2026; not counted in final merit)",
    "sections": [
     {
      "name": "General Intelligence & Reasoning",
      "questions": 50,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "General Awareness",
      "questions": 50,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "Engineering Part (branch opted)",
      "questions": 100,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     }
    ]
   },
   "paper2": {
    "stageId": "paper2",
    "stageLabel": "Paper-II (Merit /300)",
    "preset": "ssc-je-paper2-2026",
    "totalQuestions": 100,
    "meritMaxMarks": 300,
    "meritNote": "Final merit score — Paper-II engineering part only (normalised by SSC)",
    "sections": [
     {
      "name": "Engineering Part (branch opted)",
      "questions": 100,
      "positive": 3,
      "negative": 1,
      "merit": true
     }
    ]
   }
  }
 },
 "ssc-cpo-si": {
  "label": "SSC SI Delhi Police & CAPF (CPO)",
  "cutoffBasis": "Force / Post × Category × Gender (All India)",
  "cutoffNote": "SSC SI (Delhi Police & CAPF) cutoff is force-wise, category-wise and gender-wise. In the 2026 pattern Paper-I is shortlisting only and final merit is the normalised Paper-II score out of 320; PET/PST and medical are qualifying. The 2025 pattern (Paper-I + Paper-II English, merit /400) was different.",
  "route": "/tools/ssc-cpo-si-answer-key-calculator",
  "stages": {
   "paper1": {
    "stageId": "paper1",
    "stageLabel": "Paper-I (Shortlisting)",
    "preset": "ssc-cpo-si-paper1-2026",
    "totalQuestions": 100,
    "meritMaxMarks": 100,
    "meritNote": "Paper-I score (shortlisting for PET/PST only in 2026; not counted in final merit)",
    "sections": [
     {
      "name": "General Intelligence & Reasoning",
      "questions": 25,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "General Knowledge & Awareness",
      "questions": 25,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "Quantitative Aptitude",
      "questions": 25,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "English Comprehension",
      "questions": 25,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     }
    ]
   },
   "paper2": {
    "stageId": "paper2",
    "stageLabel": "Paper-II (Merit /320)",
    "preset": "ssc-cpo-si-paper2-2026",
    "totalQuestions": 160,
    "meritMaxMarks": 320,
    "meritNote": "Final merit score — Paper-II only (normalised by SSC, plus NCC bonus where applicable)",
    "sections": [
     {
      "name": "General Intelligence & Reasoning",
      "questions": 20,
      "positive": 2,
      "negative": 0.5,
      "merit": true
     },
     {
      "name": "General Knowledge & Awareness",
      "questions": 20,
      "positive": 2,
      "negative": 0.5,
      "merit": true
     },
     {
      "name": "Quantitative Aptitude",
      "questions": 20,
      "positive": 2,
      "negative": 0.5,
      "merit": true
     },
     {
      "name": "English Comprehension",
      "questions": 100,
      "positive": 2,
      "negative": 0.5,
      "merit": true
     }
    ]
   }
  }
 },
 "ssc-jht": {
  "label": "SSC JHT (Hindi Translator)",
  "totalQuestions": 200,
  "meritMaxMarks": 200,
  "cutoffBasis": "Post × Category (All India)",
  "cutoffNote": "SSC Combined Hindi Translators cutoff is post-wise and category-wise. Paper-I is the objective CBE checked here; Paper-II is a descriptive translation and essay paper with no answer key, and final merit combines both papers.",
  "route": "/tools/ssc-jht-answer-key-calculator",
  "stages": {
   "paper1": {
    "stageId": "paper1",
    "stageLabel": "Paper-I (CBE)",
    "preset": "ssc-jht-paper1-2026",
    "totalQuestions": 200,
    "meritMaxMarks": 200,
    "meritNote": "Paper-I score (Paper-II descriptive marks are added for final merit)",
    "sections": [
     {
      "name": "General Hindi",
      "questions": 100,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     },
     {
      "name": "General English",
      "questions": 100,
      "positive": 1,
      "negative": 0.25,
      "merit": true
     }
    ]
   }
  }
 }
}
;

// ------------------------------------------------------------- SSC pages
const SSC_PAGE_EXAMS = [
  { id: 'ssc-gd', base: 'ssc-gd', name: 'SSC GD Constable', hub: 'ssc-gd', salary: [{ post: 'Constable (GD) in CAPFs, SSF and Rifleman (GD) in Assam Rifles', level: 3 }], cutoff: true },
  { id: 'ssc-mts', base: 'ssc-mts', name: 'SSC MTS & Havaldar', hub: 'ssc-mts', salary: [{ post: 'Multi-Tasking Staff (MTS)', level: 1 }, { post: 'Havaldar (CBIC & CBN)', level: 1 }], cutoff: true },
  {
    id: 'ssc-cgl', base: 'ssc-cgl', name: 'SSC CGL', hub: 'ssc-cgl-tier-1', cutoff: true,
    salary: [
      { post: 'Assistant Audit Officer / Assistant Accounts Officer', level: 8 },
      { post: 'Assistant Section Officer (CSS, MEA, Railways etc.)', level: 7 },
      { post: 'Inspector / Assistant Enforcement Officer / Sub-Inspector (CBI)', level: 7 },
      { post: 'Assistant / Divisional Accountant', level: 6 },
      { post: 'Auditor / Accountant / Junior Statistical Officer', level: 5 },
      { post: 'Tax Assistant / UDC', level: 4 },
    ],
  },
  {
    id: 'ssc-chsl', base: 'ssc-chsl', name: 'SSC CHSL', hub: 'ssc-chsl', cutoff: true,
    salary: [
      { post: 'Data Entry Operator (DEO)', level: 4 },
      { post: 'Lower Division Clerk / Junior Secretariat Assistant (LDC/JSA)', level: 2 },
    ],
  },
  {
    id: 'ssc-steno', base: 'ssc-stenographer', name: 'SSC Stenographer', hub: 'ssc-stenographer',
    salary: [
      { post: 'Stenographer Grade C', level: 6 },
      { post: 'Stenographer Grade D', level: 4 },
    ],
  },
  { id: 'ssc-je', base: 'ssc-je', name: 'SSC JE', hub: 'ssc-je', salary: [{ post: 'Junior Engineer (Civil, Electrical, Mechanical)', level: 6 }] },
  { id: 'ssc-cpo-si', base: 'ssc-si-delhi-police-capf', name: 'SSC SI Delhi Police & CAPF', hub: 'ssc-si-delhi-police-capf' },
  { id: 'ssc-jht', base: 'ssc-jht', name: 'SSC JHT', hub: 'ssc-jht' },
];

function sscStages(exam) {
  if (exam.stages) return Object.values(exam.stages);
  return [{
    stageLabel: 'Computer Based Examination',
    totalQuestions: exam.totalQuestions,
    meritMaxMarks: exam.meritMaxMarks,
    sections: exam.sections || [],
  }];
}

function sscSyllabusPage(cfg) {
  const exam = SSC_PATTERN[cfg.id];
  const stages = sscStages(exam);
  const sections = stages.map((stage) => ({
    heading: `${cfg.name} — ${stage.stageLabel} pattern`,
    paragraphs: [
      `Total questions: ${stage.totalQuestions}. Maximum marks: ${stage.meritMaxMarks}. ${stage.meritNote || ''}`.trim(),
    ],
    table: {
      columns: ['Section', 'Questions', 'Marks per question', 'Negative marking', 'Counts in merit'],
      rows: (stage.sections || []).map((s) => [
        s.name, String(s.questions), `+${s.positive}`, s.negative ? `−${s.negative}` : 'None', s.merit ? 'Yes' : 'Qualifying only',
      ]),
    },
  }));
  sections.push({
    heading: 'How the merit and cutoff are decided',
    paragraphs: [exam.cutoffNote],
  });
  return {
    routeKey: `${cfg.base}-syllabus`,
    board: 'ssc',
    kind: 'syllabus',
    examName: cfg.name,
    hubRoute: cfg.hub,
    mockHref: '/mock-tests',
    title: `${cfg.name} Syllabus 2026: Exam Pattern, Sections & Marking Scheme | RailwayPrep`,
    description: `${cfg.name} syllabus 2026 and exam pattern: sections, questions, marks, negative marking, qualifying sections and merit rule, plus free mocks.`,
    keywords: `${cfg.name} syllabus, ${cfg.name} exam pattern, ${cfg.name} syllabus 2026`,
    question: `What is the ${cfg.name} syllabus and exam pattern?`,
    answer: `${cfg.name} pattern: ${stages.map((s) => `${s.stageLabel} has ${s.totalQuestions} questions for ${s.meritMaxMarks} marks`).join('; ')}. The section-wise split, marking scheme and qualifying sections are in the tables below.`,
    facts: [
      ['Exam', exam.label],
      ['Stages', stages.map((s) => s.stageLabel).join(' + ')],
      ['Cutoff basis', exam.cutoffBasis],
      ['Official source', 'Staff Selection Commission — ssc.gov.in'],
    ],
    sections,
    faqs: [
      {
        q: `Is this the official ${cfg.name} syllabus pattern?`,
        a: `The sections, question count and marking on this page follow the official SSC notice pattern for ${cfg.name}. Always cross-check the detailed syllabus in the official notice on ssc.gov.in, as SSC can revise the pattern in a new notification.`,
      },
      {
        q: `How is the ${cfg.name} merit decided?`,
        a: exam.cutoffNote,
      },
      {
        q: `Where can I practise ${cfg.name} pattern mock tests free?`,
        a: `RailwayPrep has free bilingual SSC mock tests in the official pattern with instant result and solutions, kept in the separate SSC section. The first test is free without login; more free tests open after a free signup.`,
      },
    ],
    officialUrl: SSC_OFFICIAL,
    officialLabel: 'Official SSC website (ssc.gov.in)',
  };
}

function sscSalaryPage(cfg) {
  return {
    routeKey: `${cfg.base}-salary`,
    board: 'ssc',
    kind: 'salary',
    examName: cfg.name,
    hubRoute: cfg.hub,
    mockHref: '/mock-tests',
    title: `${cfg.name} Salary 2026: Pay Level, Basic Pay & In-Hand Estimate | RailwayPrep`,
    description: `${cfg.name} salary 2026: official pay level and entry basic pay post-wise, with X/Y/Z city in-hand salary estimates and allowance breakup.`,
    keywords: `${cfg.name} salary, ${cfg.name} in hand salary, ${cfg.name} pay level`,
    question: `What is the ${cfg.name} salary?`,
    answer: `${cfg.salary.map((p) => `${p.post} is Pay Level ${p.level} with entry basic pay of ${inr(LEVEL_BASIC[p.level])}`).join('; ')}. DA, HRA and transport allowance are paid over the basic pay, so in-hand salary depends on the posting city — the labelled estimates are in the tables below.`,
    facts: [
      ['Pay structure', '7th CPC pay matrix (official)'],
      ...cfg.salary.map((p) => [p.post, `Level ${p.level} — basic ${inr(LEVEL_BASIC[p.level])}`]),
      ['DA rate used', '63% of basic (from 1 July 2026)'],
      ['In-hand figures', 'Estimate — method printed below'],
    ],
    sections: [
      ...salarySections(cfg.salary),
      { heading: 'How the estimate is calculated', paragraphs: [SALARY_ASSUMPTIONS] },
    ],
    faqs: salaryFaqs(cfg.name, cfg.salary),
    officialUrl: SSC_OFFICIAL,
    officialLabel: 'Official SSC website (ssc.gov.in)',
  };
}

function sscCutoffPage(cfg) {
  const exam = SSC_PATTERN[cfg.id];
  const checker = exam.route;
  return {
    routeKey: `${cfg.base}-cutoff`,
    board: 'ssc',
    kind: 'cutoff',
    examName: cfg.name,
    hubRoute: cfg.hub,
    mockHref: '/mock-tests',
    title: `${cfg.name} Cutoff 2026: Cutoff Basis, Qualifying Marks & How to Check | RailwayPrep`,
    description: `${cfg.name} cutoff explained: official cutoff basis, minimum qualifying percentage by category, how merit is decided and how to check your score free.`,
    keywords: `${cfg.name} cutoff, ${cfg.name} expected cutoff, ${cfg.name} qualifying marks`,
    question: `How is the ${cfg.name} cutoff decided?`,
    answer: `${exam.cutoffNote} The minimum qualifying percentage is separate from the cutoff: UR 30%, OBC/EWS 25%, SC/ST and other categories 20% in the Computer Based Examination.`,
    facts: [
      ['Cutoff basis', exam.cutoffBasis],
      ['Minimum qualifying (UR)', '30%'],
      ['Minimum qualifying (OBC/EWS)', '25%'],
      ['Minimum qualifying (SC/ST/others)', '20%'],
      ['Official source', 'Staff Selection Commission — ssc.gov.in'],
    ],
    sections: [
      {
        heading: 'Cutoff basis — read this before comparing marks',
        paragraphs: [
          exam.cutoffNote,
          'Any expected-cutoff number circulating on social media is an estimate, not an official figure. SSC publishes the actual cutoff only with the result on ssc.gov.in, category-wise as per the basis above.',
        ],
      },
      {
        heading: 'Qualifying marks vs cutoff',
        table: {
          columns: ['Category', 'Minimum qualifying percentage'],
          rows: [['UR', '30%'], ['OBC / EWS', '25%'], ['SC / ST / PwBD / ESM / others', '20%']],
        },
        paragraphs: [
          'Scoring above the qualifying percentage does not guarantee selection — the cutoff is set by vacancies, the number of candidates and paper difficulty, and is always at or above the qualifying floor.',
        ],
      },
      {
        heading: 'Check your own score first',
        paragraphs: [
          `Use the free ${cfg.name} Answer Key Checker on RailwayPrep to calculate your exact score from the official response sheet, then compare it with the cutoff basis for your category. The checker applies the official marking scheme section-wise.`,
        ],
      },
    ],
    faqs: [
      {
        q: `What is the ${cfg.name} expected cutoff?`,
        a: `There is no official expected cutoff. SSC declares the cutoff only with the result, on the basis of ${exam.cutoffBasis}. Treat any number shared before the result as an unofficial estimate and first calculate your exact score with the free answer key checker.`,
      },
      {
        q: `What are the minimum qualifying marks for ${cfg.name}?`,
        a: 'UR candidates need 30%, OBC/EWS 25%, and SC/ST and other categories 20% in the Computer Based Examination to be considered. The actual cutoff can be higher than this floor.',
      },
      {
        q: `Where is the official ${cfg.name} cutoff published?`,
        a: 'SSC publishes the cutoff in the result write-up on ssc.gov.in. RailwayPrep updates the SSC result pages from the official write-up after every result.',
      },
    ],
    officialUrl: SSC_OFFICIAL,
    officialLabel: 'Official SSC website (ssc.gov.in)',
    checkerRoute: checker.replace(/^\//, ''),
  };
}

// ------------------------------------------------------------------ hubs
function hubPage({ routeKey, board, kind, name, title, description, question, answer, facts, sections, faqs }) {
  return {
    routeKey, board, kind, examName: name, hubRoute: null, mockHref: '/mock-tests',
    title, description,
    keywords: `${name.toLowerCase()}, ${routeKey.replaceAll('-', ' ')}`,
    question, answer, facts, sections, faqs,
    officialUrl: board === 'ssc' ? SSC_OFFICIAL : RRB_OFFICIAL,
    officialLabel: board === 'ssc' ? 'Official SSC website (ssc.gov.in)' : 'Official RRB website',
  };
}

const railwayAdmitHub = hubPage({
  routeKey: 'rrb-admit-card', board: 'railway', kind: 'hub', name: 'RRB Admit Card',
  title: 'RRB Admit Card 2026: City Slip & E-Call Letter for All Railway Exams | RailwayPrep',
  description: 'RRB admit card and city slip status for NTPC, ALP, Group D, Technician, JE and RPF, with official RRB download guidance and free mocks.',
  question: 'Where can I download my RRB admit card?',
  answer: 'RRB admit cards (e-call letters) are downloaded only from the official RRB website where you applied, using your registration number and date of birth. The city intimation slip is released before the e-call letter so you know your exam city and date in advance. Check the exam-wise status pages below for the current stage of your exam.',
  facts: [
    ['Download source', 'Official RRB website of your applied zone only'],
    ['Login needed', 'Registration number + date of birth'],
    ['City slip', 'Released before the e-call letter'],
    ['Official source', 'Railway Recruitment Boards — rrb.indianrailways.gov.in'],
  ],
  sections: [{
    heading: 'Exam-wise admit card status',
    table: {
      columns: ['Exam', 'Status page'],
      rows: EXAM_INFO_EXAMS.map((e) => [e.name, `/${e.slugBase}-admit-card`]),
    },
    paragraphs: ['Open your exam page above for the current city-slip and e-call letter status, important dates and the official download guidance. Never download an admit card from an unofficial website or pay anyone for it — it is free on the official RRB portal.'],
  }],
  faqs: [
    { q: 'How do I download my RRB admit card?', a: 'Go to the official website of the RRB you applied to, open the admit card / e-call letter link for your CEN, and login with your registration number and date of birth. Print the e-call letter and carry it with a valid photo ID to the exam centre.' },
    { q: 'What is the difference between city slip and admit card?', a: 'The city intimation slip only tells your exam city, date and shift in advance for travel planning. The e-call letter (admit card) is the actual entry document with centre address and reporting time, released closer to the exam.' },
    { q: 'My admit card link is not working. What should I do?', a: 'Check that you are on the correct RRB zone website and entering the exact registration number and date of birth. If the link is not live yet, your exam stage may not have reached the admit-card release — check the exam-wise status page above.' },
  ],
});

const railwayResultHub = hubPage({
  routeKey: 'rrb-result', board: 'railway', kind: 'hub', name: 'RRB Result',
  title: 'RRB Result 2026: NTPC, ALP, Group D, JE Scorecard & Merit List | RailwayPrep',
  description: 'RRB result status for NTPC, ALP, Group D, Technician, JE and RPF: scorecard, zone-wise cutoff, merit list and next stage from official notices.',
  question: 'Where can I check my RRB result?',
  answer: 'RRB results and scorecards are published only on the official RRB websites, zone-wise. Your scorecard is checked by login with registration number and date of birth; merit lists and cutoff marks are published as PDF notices. Open your exam page below for the current result status and next stage.',
  facts: [
    ['Result source', 'Official RRB websites (zone-wise)'],
    ['Scorecard login', 'Registration number + date of birth'],
    ['Cutoff', 'Zone-wise and category-wise — never All-India'],
    ['Official source', 'Railway Recruitment Boards — rrb.indianrailways.gov.in'],
  ],
  sections: [{
    heading: 'Exam-wise result status',
    table: {
      columns: ['Exam', 'Result page'],
      rows: EXAM_INFO_EXAMS.map((e) => [e.name, `/${e.slugBase}-result`]),
    },
    paragraphs: ['Each exam page above carries the latest verified result status, shortlisted counts where officially published, scorecard guidance and the next stage (CBAT, DV, medical or panel). Circulating lists are labelled as such until the official notice is confirmed.'],
  }],
  faqs: [
    { q: 'How do I check my RRB scorecard?', a: 'Open the official website of your RRB zone, click the scorecard link for your CEN and login with your registration number and date of birth. The scorecard shows your normalised marks and shortlisting status.' },
    { q: 'Is RRB cutoff All-India or zone-wise?', a: 'RRB cutoff is zone-wise and category-wise, because vacancies and competition differ by zone. There is no single All-India RRB cutoff.' },
    { q: 'Where is the RRB merit list published?', a: 'Merit lists are published as PDF notices on the official RRB zone websites with roll numbers of shortlisted candidates. RailwayPrep links the official notice on each exam result page after verification.' },
  ],
});

const sscAdmitHub = hubPage({
  routeKey: 'ssc-admit-card', board: 'ssc', kind: 'hub', name: 'SSC Admit Card',
  title: 'SSC Admit Card 2026: GD, MTS, CGL, CHSL Hall Ticket Status | RailwayPrep',
  description: 'SSC admit card status for GD, MTS, CGL, CHSL, Stenographer, JE and all SSC exams, with official ssc.gov.in download guidance and free mock tests.',
  question: 'Where can I download my SSC admit card?',
  answer: 'SSC admit cards are downloaded only from ssc.gov.in by logging in with your registration number and password. SSC first releases the exam city and date intimation, and the admit card with centre details closer to the exam. Check the current SSC exam status below before searching for a download link.',
  facts: [
    ['Download source', 'ssc.gov.in (candidate login) only'],
    ['Login needed', 'Registration number + password'],
    ['City intimation', 'Released before the admit card'],
    ['Official source', 'Staff Selection Commission — ssc.gov.in'],
  ],
  sections: [{
    heading: 'Current SSC exam status',
    table: {
      columns: ['Exam / update', 'Status'],
      rows: SSC_UPDATES.map((u) => [u.headline.split(':')[0], u.statusLabel]),
    },
    paragraphs: [`Status last checked on ${SSC_UPDATES_VERIFIED_ON} from official SSC notices. If your exam is not in the admit-card stage yet, no genuine download link exists — avoid unofficial websites claiming early admit cards.`],
  }],
  faqs: [
    { q: 'How do I download my SSC admit card?', a: 'Login on ssc.gov.in with your registration number and password, open the admit card section for your exam, and download the hall ticket. Carry a printout with a valid photo ID to the centre.' },
    { q: 'When does SSC release the admit card?', a: 'SSC releases exam city and date intimation first, and the admit card with centre address a few days before the exam date. The exact schedule is announced in the official notice on ssc.gov.in.' },
    { q: 'Can I download the SSC admit card from another website?', a: 'No. The admit card is available only through your candidate login on ssc.gov.in. Unofficial websites cannot issue it and may misuse your registration details.' },
  ],
});

const sscResultHub = hubPage({
  routeKey: 'ssc-result', board: 'ssc', kind: 'hub', name: 'SSC Result',
  title: 'SSC Result 2026: GD, MTS, CGL, CHSL Result & Cutoff Status | RailwayPrep',
  description: 'SSC result status for GD, MTS, CGL, CHSL, Delhi Police and JHT: latest results, shortlisted counts and cutoff from official SSC write-ups.',
  question: 'Where can I check my SSC result?',
  answer: 'SSC results are declared on ssc.gov.in with a result write-up containing category-wise cutoff marks and the list of shortlisted roll numbers. Marks and scorecards are checked through candidate login. The latest verified SSC result status is listed below.',
  facts: [
    ['Result source', 'ssc.gov.in result write-up (official)'],
    ['Cutoff', 'Published category-wise in the write-up'],
    ['Last checked', SSC_UPDATES_VERIFIED_ON],
    ['Official source', 'Staff Selection Commission — ssc.gov.in'],
  ],
  sections: [{
    heading: 'Latest SSC result status',
    table: {
      columns: ['Exam / update', 'Status'],
      rows: SSC_UPDATES.map((u) => [u.headline.split(':')[0], u.statusLabel]),
    },
    paragraphs: ['Open the SSC Updates page for the full verified detail of each result, including shortlisted counts from the official write-up and the next stage.'],
  }],
  faqs: [
    { q: 'How do I check my SSC result and marks?', a: 'SSC publishes the result write-up and shortlisted roll numbers on ssc.gov.in. Your individual marks are available through candidate login on ssc.gov.in after the result declaration.' },
    { q: 'Where is the SSC cutoff published?', a: 'The category-wise cutoff is printed in the official result write-up on ssc.gov.in. Any cutoff shared before the result is an unofficial estimate.' },
    { q: 'What happens after the SSC result?', a: 'It depends on the exam — document verification, skill/typing test, PET/PST, medical or final allocation. The next stage for each declared result is given on the SSC Updates page.' },
  ],
});

const sscCalendarHub = hubPage({
  routeKey: 'ssc-exam-calendar', board: 'ssc', kind: 'hub', name: 'SSC Exam Calendar',
  title: 'SSC Exam Calendar 2026: GD, MTS, CGL, CHSL Exam Dates & Status | RailwayPrep',
  description: 'SSC exam calendar 2026 with the current verified status of GD, MTS, CGL, CHSL, Stenographer, JE, Delhi Police and JHT exams from official SSC notices.',
  question: 'What is the SSC exam calendar for 2026?',
  answer: `SSC publishes exam schedules notice-wise on ssc.gov.in rather than one fixed calendar. The table below shows the current verified stage of every major SSC exam as checked on ${SSC_UPDATES_VERIFIED_ON}, so you can see which exams are running, which results are awaited and which notifications are yet to come.`,
  facts: [
    ['Calendar source', 'Official SSC notices on ssc.gov.in'],
    ['Last checked', SSC_UPDATES_VERIFIED_ON],
    ['Exams covered', 'GD, MTS, CGL, CHSL, Stenographer, JE, Delhi Police, SI, JHT'],
    ['Official source', 'Staff Selection Commission — ssc.gov.in'],
  ],
  sections: [{
    heading: 'SSC exams — current stage',
    table: {
      columns: ['Exam / update', 'Current status'],
      rows: SSC_UPDATES.map((u) => [u.headline.split(':')[0], u.statusLabel]),
    },
    paragraphs: ['Dates marked awaited have no official announcement yet. RailwayPrep updates this calendar from official SSC notices only — tentative dates circulating on social media are not shown as confirmed.'],
  }],
  faqs: [
    { q: 'Does SSC publish one exam calendar for the year?', a: 'SSC announces each exam through its own notification and notices on ssc.gov.in. Tentative schedules are sometimes shared in advance, but the notification and admit-card notices carry the final dates.' },
    { q: 'How do I know my SSC exam date?', a: 'After applying, SSC releases exam city and date intimation in your candidate login on ssc.gov.in, followed by the admit card with centre details. Check the SSC Updates page for the current stage of your exam.' },
    { q: 'Are the dates on this page official?', a: `Every status here is taken from official SSC notices and was last checked on ${SSC_UPDATES_VERIFIED_ON}. Where SSC has not announced a date, this page says awaited instead of guessing.` },
  ],
});

// -------------------------------------------------------------- archives
// Sections/facts for the two archive pages are filled at render time by
// withArchiveSections() in src/data/infoArchiveData.js (lazy/generator
// only) so the dated question bank stays out of the main bundle.
const quizArchive = hubPage({
  routeKey: 'daily-quiz-archive', board: 'railway', kind: 'archive', name: 'Daily Quiz Archive',
  title: 'Daily Quiz Archive: Date-Wise Railway GK & Current Affairs Quizzes | RailwayPrep',
  description: 'Date-wise archive of RailwayPrep daily quizzes with current affairs and railway GK questions, answers and explanations in Hindi and English.',
  question: 'Where can I attempt previous daily quizzes?',
  answer: 'Every dated daily quiz set stays available in the archive after its day. Open the Daily Quiz page and choose an archive set below to attempt it with answers and explanations in Hindi and English.',
  facts: [['Languages', 'Hindi + English, same option order'], ['Cost', 'Free']],
  sections: [],
  faqs: [
    { q: 'Are previous daily quizzes free?', a: 'Yes. All dated daily quiz sets in the archive are free to attempt with answers and explanations in Hindi and English.' },
    { q: 'Where is today’s daily quiz?', a: 'Today’s set is shown first on the Daily Quiz page. Previous sets move to this archive automatically after their date.' },
  ],
});

const caArchive = hubPage({
  routeKey: 'current-affairs-archive', board: 'railway', kind: 'archive', name: 'Current Affairs Archive',
  title: 'Current Affairs Archive: Date-Wise GK Capsules for Railway & SSC | RailwayPrep',
  description: 'Date-wise archive of daily current affairs capsules for railway and SSC exams, with verified points in Hindi and English and linked daily quiz sets.',
  question: 'Where can I revise previous current affairs capsules?',
  answer: 'Daily current affairs capsules are archived date-wise so you can revise any day before your exam. Open the Current Affairs page to read the full points in Hindi and English.',
  facts: [['Languages', 'Hindi + English'], ['Cost', 'Free']],
  sections: [],
  faqs: [
    { q: 'Are previous current affairs capsules free?', a: 'Yes. All dated capsules in the archive are free to read in Hindi and English on the Current Affairs page.' },
    { q: 'How are these capsules verified?', a: 'Points are taken from official sources such as PIB and government releases for that date. If a day has no capsule yet, the page says so instead of inventing content.' },
    { q: 'How should I revise current affairs for RRB/SSC?', a: 'Revise the last 3–6 months of capsules date-wise, then attempt the matching daily quiz sets to check retention. General Awareness carries fixed weightage in NTPC, Group D, ALP and SSC papers.' },
  ],
});

// ----------------------------------------------------------------- export
export const INFO_PAGES = [
  ...RAILWAY_SYLLABUS_PAGES.map(railwaySyllabusPage),
  ...RAILWAY_SALARY_PAGES.map(railwaySalaryPage),
  ...SSC_PAGE_EXAMS.map(sscSyllabusPage),
  ...SSC_PAGE_EXAMS.filter((c) => c.salary).map(sscSalaryPage),
  ...SSC_PAGE_EXAMS.filter((c) => c.cutoff).map(sscCutoffPage),
  railwayAdmitHub,
  railwayResultHub,
  sscAdmitHub,
  sscResultHub,
  sscCalendarHub,
  quizArchive,
  caArchive,
];

export function getInfoPage(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return INFO_PAGES.find((p) => p.routeKey === k) || null;
}

export function isInfoPageRoute(routeKey = '') {
  return getInfoPage(routeKey) !== null;
}

// Sibling info pages of the same exam (for internal linking).
export function infoPagesForHub(hubRoute) {
  return INFO_PAGES.filter((p) => p.hubRoute === hubRoute);
}
