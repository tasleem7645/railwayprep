// Single source of truth for site navigation (desktop mega-menus, mobile
// Explore sheet, homepage quick selector). Every item points at a real
// route/view in App.jsx — no dead links.
//
// Nested structure (same hierarchy on desktop and mobile):
//   menu -> rail (category / exam) -> items (sub-sections)
// Desktop renders rail on the left + items on the right; mobile Explore
// drills into the same rail groups with a breadcrumb/back row.
//
// Action shape: { tab, search?, hubMode?, examId? }
// - tab: App activeTab route key (path is `/${tab}`, home is `/`)
// - search: query string for filtered views (mock-tests / pyq-explorer)
// - hubMode: notes hub mode for SuperCoachingView (home/maths/ncert/...)
// - examId: also persist this exam as the student's chosen exam

export const NAV_EXAMS = [
  {
    id: 'ntpc',
    label: 'RRB NTPC',
    labelHi: 'RRB NTPC',
    sub: 'Graduate & 12th level',
    subHi: 'स्नातक व 12वीं स्तर',
    goal: 'RRB NTPC Graduate & UG (CEN 06/2024)',
    landing: 'rrb-ntpc',
    testSearch: '?exam=ntpc-grad',
    answerKey: 'tools/rrb-ntpc-answer-key-calculator',
    cutoff: 'rrb-ntpc-cutoff',
    studyPlan: 'study-plan/rrb-ntpc',
  },
  {
    id: 'alp',
    label: 'RRB ALP',
    labelHi: 'RRB ALP',
    sub: 'Assistant Loco Pilot · CBT 1 & 2',
    subHi: 'सहायक लोको पायलट · CBT 1 व 2',
    goal: 'RRB ALP (Loco Pilot 2025–26)',
    landing: 'rrb-alp',
    testSearch: '?exam=alp',
    answerKey: 'tools/rrb-alp-answer-key-calculator',
    cutoff: 'rrb-alp-cutoff',
    studyPlan: 'study-plan/rrb-alp',
  },
  {
    id: 'groupd',
    label: 'Group D / Level-1',
    labelHi: 'ग्रुप D / लेवल-1',
    sub: 'CBT pattern & mocks',
    subHi: 'CBT पैटर्न व मॉक टेस्ट',
    goal: 'RRB Group D (Level-1)',
    landing: 'rrb-group-d',
    testSearch: '?exam=groupd',
    answerKey: 'tools/rrb-group-d-answer-key-calculator',
    cutoff: 'rrb-group-d-cutoff',
  },
  {
    id: 'rpf',
    label: 'RPF SI & Constable',
    labelHi: 'RPF SI व कॉन्स्टेबल',
    sub: 'SI & Constable · 366 official CBT tests',
    subHi: 'SI व कॉन्स्टेबल · 366 CBT मॉक टेस्ट',
    goal: 'RPF SI & Constable',
    landing: 'rrb-rpf',
    testSearch: '?exam=rpf',
    answerKey: 'tools/rrb-answer-key-calculator',
    cutoff: null,
  },
  {
    id: 'technician',
    label: 'Technician I / III',
    labelHi: 'टेक्नीशियन I / III',
    sub: 'Grade I Signal & Grade III',
    subHi: 'ग्रेड I सिग्नल व ग्रेड III',
    goal: 'RRB Technician Grade III (CEN 02/2024)',
    landing: 'rrb-technician',
    testSearch: '?exam=tech3',
    answerKey: 'tools/rrb-technician-je-answer-key-calculator',
    cutoff: 'rrb-technician-cutoff',
  },
  {
    id: 'je',
    label: 'RRB JE',
    labelHi: 'RRB JE',
    sub: 'Junior Engineer · CBT-1 & CBT-2 (274 tests)',
    subHi: 'जूनियर इंजीनियर · CBT 1 व 2 (274 टेस्ट)',
    goal: 'RRB JE & DMS (CEN 04/2026)',
    landing: 'rrb-je',
    testSearch: '?exam=je',
    answerKey: 'tools/rrb-technician-je-answer-key-calculator',
    cutoff: null,
  },
];

// SSC exams live in their own list, deliberately NOT inside NAV_EXAMS:
// NAV_EXAMS drives the saved Railway exam goal / site scoping, and SSC
// must stay a clearly separate section (homepage brand stays Railway).
export const NAV_SSC_EXAMS = [
  {
    id: 'ssc-gd',
    label: 'SSC GD Constable',
    labelHi: 'SSC GD कॉन्स्टेबल',
    sub: '102 shifts · 965 tests',
    subHi: '2026 · 60 शिफ्ट · 567 टेस्ट',
    landing: 'ssc-gd',
    testSearch: '?exam=ssc-gd',
    answerKey: 'tools/ssc-gd-answer-key-calculator',
  },
  {
    id: 'ssc-mts',
    label: 'SSC MTS & Havaldar',
    labelHi: 'SSC MTS व हवलदार',
    sub: '2025 · 36 shifts · 409 tests',
    subHi: '2025 · 36 शिफ्ट · 409 टेस्ट',
    landing: 'ssc-mts',
    testSearch: '?exam=ssc-mts',
    answerKey: 'tools/ssc-mts-answer-key-calculator',
  },
  {
    id: 'ssc-cgl',
    label: 'SSC CGL (Tier-I + Tier-II)',
    labelHi: 'SSC CGL (Tier-I + Tier-II)',
    sub: 'Tier-I 53 shifts + Tier-II Paper-I/JSO/AAO/DEST · 658 tests',
    subHi: 'Tier-I 53 शिफ्ट + Tier-II Paper-I/JSO/AAO/DEST · 658 टेस्ट',
    landing: 'ssc-cgl-tier-1',
    testSearch: '?exam=ssc-cgl',
    answerKey: 'tools/ssc-cgl-answer-key-calculator',
  },
  {
    id: 'ssc-chsl',
    label: 'SSC CHSL (Tier-I + Tier-II)',
    labelHi: 'SSC CHSL (Tier-I + Tier-II)',
    sub: 'Tier-I 126 shifts + Tier-II PYQ + Typing · 1,261 tests',
    subHi: 'Tier-I 126 शिफ्ट + Tier-II PYQ + टाइपिंग · 532 टेस्ट',
    landing: 'ssc-chsl',
    testSearch: '?exam=ssc-chsl',
    answerKey: 'tools/ssc-chsl-answer-key-calculator',
  },
  {
    id: 'ssc-dp-constable',
    label: 'SSC Delhi Police Constable',
    labelHi: 'SSC Delhi Police कांस्टेबल',
    sub: '2025 · 39 shifts · 383 tests',
    subHi: '2025 · 39 शिफ्ट · 383 टेस्ट',
    landing: 'ssc-delhi-police-constable',
    testSearch: '?exam=ssc-dp-constable',
    answerKey: 'tools/ssc-delhi-police-constable-answer-key-calculator',
  },
  {
    id: 'ssc-selection-post',
    label: 'SSC Selection Post',
    labelHi: 'SSC Selection Post',
    sub: 'Phase-13 · 20 papers · 201 tests',
    subHi: 'Phase-13 · 20 पेपर · 201 टेस्ट',
    landing: 'ssc-selection-post',
    testSearch: '?exam=ssc-selection-post',
    answerKey: 'tools/ssc-selection-post-answer-key-calculator',
  },
  {
    id: 'ssc-stenographer',
    label: 'SSC Stenographer Grade C & D',
    labelHi: 'SSC Stenographer Grade C & D',
    sub: '2025 + 2024 · 15 papers · 187 tests + Skill Tool',
    subHi: '2025 + 2024 · 15 पेपर · 187 टेस्ट + स्किल टूल',
    landing: 'ssc-stenographer',
    testSearch: '?exam=ssc-stenographer',
    answerKey: 'tools/ssc-stenographer-answer-key-calculator',
  },
  {
    id: 'ssc-je',
    label: 'SSC JE (Junior Engineer)',
    labelHi: 'SSC JE (Junior Engineer)',
    sub: 'Civil + Electrical + Mechanical Paper-I + Paper-II · 31 papers · 411 tests',
    subHi: 'Civil + Electrical + Mechanical Paper-I + Paper-II · 31 पेपर · 411 टेस्ट',
    landing: 'ssc-je',
    testSearch: '?exam=ssc-je',
    answerKey: 'tools/ssc-je-answer-key-calculator',
  },
  {
    id: 'ssc-si-dp-capf',
    label: 'SSC SI Delhi Police & CAPF',
    labelHi: 'SSC SI Delhi Police & CAPF',
    sub: 'Paper-I 20 shifts + Paper-II · 294 tests',
    subHi: 'Paper-I 20 शिफ्ट + Paper-II · 294 टेस्ट',
    landing: 'ssc-si-delhi-police-capf',
    testSearch: '?exam=ssc-si-dp-capf',
    answerKey: 'tools/ssc-cpo-si-answer-key-calculator',
  },
  {
    id: 'ssc-jht',
    label: 'SSC JHT (Hindi Translators)',
    labelHi: 'SSC JHT (Hindi Translators)',
    sub: 'Paper-I 8 papers + Descriptive tool · 106 tests',
    subHi: 'Paper-I 8 पेपर + Descriptive tool · 106 टेस्ट',
    landing: 'ssc-jht',
    testSearch: '?exam=ssc-jht',
    answerKey: 'tools/ssc-jht-answer-key-calculator',
  },
  {
    id: 'ssc-dp-head-constable',
    label: 'SSC Delhi Police Head Constable',
    labelHi: 'SSC Delhi Police Head Constable',
    sub: 'Ministerial 23 + AWO/TPO 6 shifts · 303 tests',
    subHi: 'Ministerial 23 + AWO/TPO 6 शिफ्ट · 303 टेस्ट',
    landing: 'ssc-delhi-police-head-constable',
    testSearch: '?exam=ssc-dp-head-constable',
    answerKey: 'tools/ssc-delhi-police-head-constable-answer-key-calculator',
  },
  {
    id: 'ssc-dp-driver',
    label: 'SSC Delhi Police Driver',
    labelHi: 'SSC Delhi Police Driver',
    sub: '3 shifts · 29 tests',
    subHi: '3 शिफ्ट · 29 टेस्ट',
    landing: 'ssc-delhi-police-driver',
    testSearch: '?exam=ssc-dp-driver',
    answerKey: 'tools/ssc-delhi-police-driver-answer-key-calculator',
  },
];

// Sub-sections shown for one SSC exam (Exams menu / Explore SSC group).
export function sscExamSubSections(exam) {
  return [
    item('Mock Tests', `${exam.label} full, sectional and chapter tests — free to start`, { tab: exam.landing }, 'FREE'),
    item('PYQ Practice', `${exam.label} topic-wise previous-year shift questions`, { tab: 'pyq-explorer', search: `?exam=${exam.id}` }),
    item('SSC Answer Key Checker', 'Score, rank and cutoff estimate', { tab: exam.answerKey }, 'FREE'),
    item('Syllabus & Pattern', `${exam.label} stages, subjects and marks`, { tab: exam.landing }),
  ];
}

export function examFromGoal(goal = '') {
  const g = String(goal);
  if (g.includes('NTPC')) return NAV_EXAMS[0];
  if (g.includes('ALP')) return NAV_EXAMS[1];
  if (g.includes('Group D')) return NAV_EXAMS[2];
  if (g.includes('RPF')) return NAV_EXAMS[3];
  if (g.includes('Technician')) return NAV_EXAMS[4];
  if (g.includes('JE')) return NAV_EXAMS[5];
  return NAV_EXAMS[1];
}

const item = (label, sub, action, badge) => ({ label, sub, action, badge });
// `group` labels the board section a rail belongs to (e.g. 'Railway Test
// Series' vs 'SSC Test Series') so renderers can show labeled groups and
// Railway / SSC entries never mix in one unlabeled list.
const rail = (id, label, sub, action, items, badge, group) => ({ id, label, sub, action, items, badge, group });

// Sub-sections shown for one exam (Exams mega-menu right pane, and the
// "All Material for <exam>" block in Explore).
export function examSubSections(exam, { testCountLabel, pyqCountLabel } = {}) {
  const links = [];
  if (exam.testSearch) {
    links.push(item(
      'Mock Tests',
      `${exam.label} full-length mocks${testCountLabel ? ` · ${testCountLabel} tests on the site` : ''} — free to start`,
      { tab: 'mock-tests', search: exam.testSearch, examId: exam.id },
      'FREE'
    ));
  } else {
    links.push(item(
      'Practice Sets',
      `${exam.label} PYQ practice sets by subject — no dedicated mock track yet`,
      { tab: exam.landing, examId: exam.id },
      'FREE'
    ));
  }
  const pyqExamKey = exam.id === 'ntpc' ? 'ntpc-grad' : exam.id === 'technician' ? 'tech3' : exam.id;
  links.push(
    item('PYQ Practice', `Topic-wise previous-year questions${pyqCountLabel ? ` · ${pyqCountLabel} questions` : ''}`, { tab: 'pyq-explorer', search: `?exam=${pyqExamKey}`, examId: exam.id }),
    item('Syllabus & Pattern', `${exam.label} stages, subjects and marks`, { tab: exam.landing, examId: exam.id }),
    item('RRB Answer Key Checker', 'Score, rank and cutoff estimate', { tab: exam.answerKey, examId: exam.id }, 'FREE'),
    item('Notes', 'Maths and NCERT Science chapters', { tab: 'super-coaching', hubMode: 'home', examId: exam.id })
  );
  if (exam.cutoff) {
    links.push(item('Cutoff Estimate', `Expected ${exam.label} cutoff range`, { tab: exam.cutoff, examId: exam.id }));
  }
  if (exam.studyPlan) {
    links.push(item('30-Day Study Plan', 'Day-by-day checklist', { tab: exam.studyPlan, examId: exam.id }));
  }
  if (exam.id === 'alp') {
    links.push(item('CBAT Simulator', 'Stage-3 psychometric batteries with T-score', { tab: 'tools/alp-cbat-psycho-test', examId: exam.id }, 'FREE'));
  }
  links.push(item('Daily Quiz', "Today's 10 questions", { tab: 'daily-quiz', examId: exam.id }, 'FREE'));
  links.push(item('All-India Live Contest', 'Mixed multi-shift test • Win ₹100 + Certificate', { tab: 'live-tests', examId: exam.id }, '🔥 HOT'));
  return links;
}

// Test-series tracks (exam -> CBT stage / full / sectional / daily).
// `board` keeps Railway and SSC tracks in separate labeled groups.
const TEST_TRACKS = [
  { id: 'ntpc-grad', board: 'railway', examId: 'ntpc', label: 'RRB NTPC Graduate', sub: 'CBT-1 · Graduate level', search: '?exam=ntpc-grad' },
  { id: 'ntpc-ug', board: 'railway', examId: 'ntpc', label: 'RRB NTPC Undergraduate', sub: 'CBT-1 · 12th level', search: '?exam=ntpc-ug' },
  { id: 'alp', board: 'railway', examId: 'alp', label: 'RRB ALP', sub: 'CBT-1, CBT-2 & trades', search: '?exam=alp' },
  { id: 'groupd', board: 'railway', examId: 'groupd', label: 'Group D / Level-1', sub: 'Single-stage CBT', search: '?exam=groupd' },
  { id: 'tech3', board: 'railway', examId: 'technician', label: 'Technician Grade III', sub: 'Single CBT', search: '?exam=tech3' },
  { id: 'tech1', board: 'railway', examId: 'technician', label: 'Technician Grade I (Signal)', sub: 'CEN 02/2024 · Held Dec 2024', search: '?exam=tech3&cbt=gr1-cbt&year=2024' },
  { id: 'ssc-gd', board: 'ssc', label: 'SSC GD Constable', sub: '102 shifts · 965 tests', search: '?exam=ssc-gd', landing: 'ssc-gd', answerKey: 'tools/ssc-gd-answer-key-calculator' },
  { id: 'ssc-mts', board: 'ssc', label: 'SSC MTS & Havaldar', sub: '2025 · 36 shifts · 409 tests', search: '?exam=ssc-mts', landing: 'ssc-mts', answerKey: 'tools/ssc-mts-answer-key-calculator' },
  { id: 'ssc-cgl', board: 'ssc', label: 'SSC CGL (Tier-I + Tier-II)', sub: 'Tier-I 53 shifts + Tier-II PYQ + DEST · 658 tests', search: '?exam=ssc-cgl', landing: 'ssc-cgl-tier-1', answerKey: 'tools/ssc-cgl-answer-key-calculator' },
  { id: 'ssc-chsl', board: 'ssc', label: 'SSC CHSL (Tier-I + Tier-II)', sub: 'Tier-I 126 shifts + Tier-II PYQ + Typing · 1,261 tests', search: '?exam=ssc-chsl', landing: 'ssc-chsl', answerKey: 'tools/ssc-chsl-answer-key-calculator' },
  { id: 'ssc-dp-constable', board: 'ssc', label: 'SSC Delhi Police Constable', sub: '2025 · 39 shifts · 383 tests', search: '?exam=ssc-dp-constable', landing: 'ssc-delhi-police-constable', answerKey: 'tools/ssc-delhi-police-constable-answer-key-calculator' },
  { id: 'ssc-selection-post', board: 'ssc', label: 'SSC Selection Post', sub: 'Phase-13 · 20 papers · 201 tests', search: '?exam=ssc-selection-post', landing: 'ssc-selection-post', answerKey: 'tools/ssc-selection-post-answer-key-calculator' },
  { id: 'ssc-stenographer', board: 'ssc', label: 'SSC Stenographer Grade C & D', sub: '2025 + 2024 · 15 papers · 187 tests', search: '?exam=ssc-stenographer', landing: 'ssc-stenographer', answerKey: 'tools/ssc-stenographer-answer-key-calculator' },
  { id: 'ssc-je', board: 'ssc', label: 'SSC JE (Junior Engineer)', sub: 'Civil + Electrical + Mechanical Paper-I + Paper-II · 31 papers · 411 tests', search: '?exam=ssc-je', landing: 'ssc-je', answerKey: 'tools/ssc-je-answer-key-calculator' },
  { id: 'ssc-si-dp-capf', board: 'ssc', label: 'SSC SI Delhi Police & CAPF', sub: 'Paper-I 20 shifts + Paper-II · 294 tests', search: '?exam=ssc-si-dp-capf', landing: 'ssc-si-delhi-police-capf', answerKey: 'tools/ssc-cpo-si-answer-key-calculator' },
  { id: 'ssc-jht', board: 'ssc', label: 'SSC JHT (Hindi Translators)', sub: 'Paper-I 8 papers + Descriptive tool · 106 tests', search: '?exam=ssc-jht', landing: 'ssc-jht', answerKey: 'tools/ssc-jht-answer-key-calculator' },
  { id: 'ssc-dp-head-constable', board: 'ssc', label: 'SSC Delhi Police Head Constable', sub: 'Ministerial 23 + AWO/TPO 6 shifts · 303 tests', search: '?exam=ssc-dp-head-constable', landing: 'ssc-delhi-police-head-constable', answerKey: 'tools/ssc-delhi-police-head-constable-answer-key-calculator' },
  { id: 'ssc-dp-driver', board: 'ssc', label: 'SSC Delhi Police Driver', sub: '3 shifts · 29 tests', search: '?exam=ssc-dp-driver', landing: 'ssc-delhi-police-driver', answerKey: 'tools/ssc-delhi-police-driver-answer-key-calculator' },
];

const RAILWAY_TEST_TRACKS = TEST_TRACKS.filter((t) => t.board === 'railway');
const SSC_TEST_TRACKS = TEST_TRACKS.filter((t) => t.board === 'ssc');

function testTrackItems(track) {
  const base = track.search;
  if (track.board === 'ssc') {
    // SSC tracks link only SSC material — scoped directly to this SSC exam.
    return [
      item('Full Length Mock Tests', `${track.label} complete CBT papers`, { tab: 'mock-tests', search: `${base}&mode=full` }, 'FREE'),
      item('Sectional Tests', 'Subject-wise timed practice', { tab: 'mock-tests', search: `${base}&mode=sectional` }),
      item('Subject → Chapter → Topic', 'Chapter and topic drills', { tab: 'mock-tests', search: `${base}&mode=subject` }),
      item('PYQ Practice', `${track.label} topic-wise previous-year shift questions`, { tab: 'pyq-explorer', search: base }),
      item('SSC Answer Key Checker', 'Score, rank and cutoff estimate', { tab: track.answerKey }, 'FREE'),
      item(`${track.label} — Syllabus & Pattern`, 'Stages, subjects and marks', { tab: track.landing }),
    ];
  }
  const items = [
    item('Full Length Mock Tests', `${track.label} complete CBT papers`, { tab: 'mock-tests', search: `${base}&mode=full`, examId: track.examId }, 'FREE'),
    item('Sectional Tests', 'Subject-wise timed practice', { tab: 'mock-tests', search: `${base}&mode=sectional`, examId: track.examId }),
    item('Subject → Chapter → Topic', 'Chapter and topic drills', { tab: 'mock-tests', search: `${base}&mode=subject`, examId: track.examId }),
    item('Daily Quiz', "Today's 10 questions", { tab: 'daily-quiz', examId: track.examId }, 'FREE'),
    item('PYQ Practice', 'Previous-year questions with solutions', { tab: 'pyq-explorer', search: `?exam=${track.id === 'tech1' ? 'tech3' : track.id}`, examId: track.examId }),
  ];
  if (track.id === 'alp') {
    items.splice(1, 0,
      item('CBT-2 Part A Mock Tests', 'Merit-stage papers', { tab: 'mock-tests', search: '?exam=alp&year=2025&cbt=cbt2-a&mode=full', examId: 'alp' }),
      item('CBT-2 Part B Trade Tests', '15 ITI trades, qualifying stage', { tab: 'mock-tests', search: '?exam=alp&year=2025&cbt=cbt2-b&mode=full', examId: 'alp' }),
      item('CBAT Simulator', 'Stage-3 psychometric batteries', { tab: 'tools/alp-cbat-psycho-test', examId: 'alp' }, 'FREE')
    );
  }
  return items;
}

export function buildNavMenus({ testCountLabel, pyqCountLabel } = {}) {
  const counts = { testCountLabel, pyqCountLabel };
  return [
    {
      id: 'exams',
      label: 'Exams',
      rail: [
        ...NAV_EXAMS.map((e) => rail(
          e.id, e.label, e.sub,
          { tab: e.landing, examId: e.id },
          examSubSections(e, counts),
          e.testSearch ? null : 'PRACTICE SETS',
          'Railway Exams'
        )),
        rail('all-railway-exams', 'All Railway Exams & Zones', 'Syllabus, zones and official links', { tab: 'syllabus' }, [
          item('Syllabus & Vacancies', 'Pattern, stages & CEN notices', { tab: 'syllabus' }),
          item('All 21 RRB Zones', 'Zone portals, mocks & cutoffs', { tab: 'rrb' }),
          item('Admit Card & Result Links', 'All 21 RRB official portals', { tab: 'tools/rrb-admit-card-links' }, 'FREE'),
          item('Cutoff Estimates', 'NTPC, ALP, Group D, Technician', { tab: 'rrb-ntpc-cutoff' }),
          item('30-Day Study Plans', 'NTPC & ALP day-by-day plan', { tab: 'study-plan/rrb-ntpc' }),
        ], null, 'Railway Exams'),
        ...NAV_SSC_EXAMS.map((e) => rail(
          e.id, e.label, e.sub,
          { tab: e.landing },
          sscExamSubSections(e),
          '✨ NEW',
          'SSC Exams'
        )),
      ],
    },
    {
      id: 'tests',
      label: 'Test Series',
      rail: [
        rail('all-railway-tests', 'All Railway Mock Tests', `${testCountLabel || ''} tests — free to start`, { tab: 'mock-tests', search: '' }, [
          item('Railway All-India Live Contest (9 AM–9 PM)', 'Mixed multi-shift CBT · Prizes & Certificates', { tab: 'live-tests' }, '🔥 HOT'),
          item('Railway Mock Tests', 'Your selected exam, full-length papers first', { tab: 'mock-tests', search: '' }, '🎯 FREE'),
          item('Daily Quiz', "Today's 10 questions", { tab: 'daily-quiz' }, '✨ NEW'),
          item('PYQ Practice', `${pyqCountLabel || ''} previous-year questions`, { tab: 'pyq-explorer', search: '' }),
          item('RRB Answer Key Checker', 'Score, rank & cutoff estimate', { tab: 'tools/rrb-answer-key-calculator' }, '⚡ TRENDING'),
        ], null, 'Railway Test Series'),
        ...RAILWAY_TEST_TRACKS.map((t) => rail(
          t.id, t.label, t.sub,
          { tab: 'mock-tests', search: t.search, examId: t.examId },
          testTrackItems(t),
          null,
          'Railway Test Series'
        )),
        rail('je-rpf-mocks', 'RRB JE & RPF Mock Tests', '274 JE + 366 RPF official shift tests', { tab: 'mock-tests', search: '?exam=je' }, [
          item('RRB JE Mock Tests', 'CBT-1 & CBT-2 (Civil, Elec, Mech, Electronics, CMA, CMS) · 274 tests', { tab: 'mock-tests', search: '?exam=je', examId: 'je' }, 'FREE'),
          item('RPF SI & Constable Mock Tests', 'SI 113 + Constable 253 · 366 official tests', { tab: 'mock-tests', search: '?exam=rpf', examId: 'rpf' }, 'FREE'),
          item('RRB JE PYQ Practice', 'Topic-wise JE previous-year questions', { tab: 'pyq-explorer', search: '?exam=je', examId: 'je' }),
          item('RPF PYQ Practice', 'Topic-wise RPF previous-year questions', { tab: 'pyq-explorer', search: '?exam=rpf', examId: 'rpf' }),
        ], null, 'Railway Test Series'),
        rail('ssc-mock-tests', 'SSC Mock Tests', 'SSC GD, MTS, CGL Tier-I + Tier-II, CHSL Tier-I + Tier-II, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical & Mechanical, SI Delhi Police & CAPF, JHT — free to start', { tab: 'ssc-gd' }, [
          item('SSC GD Mock Tests', '102 shifts · 965 tests · 121 free', { tab: 'ssc-gd' }, '✨ NEW'),
          item('SSC MTS Mock Tests', '36 shifts (2025) · 409 tests · 72 free', { tab: 'ssc-mts' }, '✨ NEW'),
          item('SSC CGL Tier-I Mock Tests', '53 shifts (2026) · 498 tests · 77 free', { tab: 'ssc-cgl-tier-1' }, '✨ NEW'),
          item('SSC CGL Tier-II Mock Tests', 'Paper-I + JSO + AAO + DEST · 160 tests · 86 free', { tab: 'ssc-cgl-tier-2' }, '✨ NEW'),
          item('SSC CHSL Mock Tests', 'Tier-I 1,183 + Tier-II 78 tests · 205 free · Typing practice', { tab: 'ssc-chsl' }, '✨ NEW'),
          item('SSC Delhi Police Constable Mock Tests', '39 shifts (2025) · 383 tests · 60 free', { tab: 'ssc-delhi-police-constable' }, '✨ NEW'),
          item('SSC Selection Post Mock Tests', 'Phase-13 · 20 papers · 201 tests · 61 free', { tab: 'ssc-selection-post' }, '✨ NEW'),
          item('SSC Stenographer Answer Key Checker', 'CBE score (+1 / -0.25), grade and category-wise cutoff estimate', { tab: 'tools/ssc-stenographer-answer-key-calculator' }, 'FREE'),
          item('SSC Stenographer Mock Tests', '2025 + 2024 · 15 papers · 187 tests · 37 free + Dictation Skill Tool', { tab: 'ssc-stenographer' }, '✨ NEW'),
          item('SSC Stenographer Dictation Skill Tool', 'Free 80/100 wpm dictation + transcription practice', { tab: 'tools/ssc-stenographer-skill-test' }, 'FREE'),
          item('SSC SI Delhi Police & CAPF Mock Tests', 'Paper-I 20 shifts + Paper-II · 294 tests · 38 free', { tab: 'ssc-si-delhi-police-capf' }, '✨ NEW'),
          item('SSC JHT Mock Tests', 'Paper-I 8 papers · 106 tests · 44 free + Descriptive tool', { tab: 'ssc-jht' }, '✨ NEW'),
          item('SSC JHT Descriptive Practice Tool', 'Free translation + essay practice · 10 sets', { tab: 'tools/ssc-jht-descriptive-practice' }, 'FREE'),
          item('SSC Answer Key Checker', 'Score, rank & cutoff estimate', { tab: 'tools/ssc-gd-answer-key-calculator' }, 'FREE'),
        ], null, 'SSC Test Series'),
        ...SSC_TEST_TRACKS.map((t) => rail(
          t.id, t.label, t.sub,
          { tab: t.landing },
          testTrackItems(t),
          null,
          'SSC Test Series'
        )),
      ],
    },
    {
      id: 'notes',
      label: 'Notes',
      rail: [
        rail('notes-home', 'Notes Home', 'Maths & NCERT chapters in one place', { tab: 'super-coaching', hubMode: 'home' }, [
          item('Notes', 'Choose Maths or NCERT Science chapters', { tab: 'super-coaching', hubMode: 'home' }, 'FREE'),
          item('My Important Points', 'Your saved points for last-night revision', { tab: 'super-coaching', hubMode: 'important' }),
          item('Free Notes PDFs', 'Printable A4 packs', { tab: 'free-pdfs' }, 'FREE'),
        ]),
        rail('notes-maths', 'Mathematics', 'Chapters, formulas & PYQs', { tab: 'super-coaching', hubMode: 'maths' }, [
          item('Maths Chapters', 'Short methods with PYQ practice', { tab: 'super-coaching', hubMode: 'maths' }),
          item('Mathematics Notes', 'Formulas & chapter notes', { tab: 'notes/maths' }),
          item('Maths PYQ Practice', 'Chapter-wise previous-year questions', { tab: 'pyq-explorer', search: '?subject=mathematics' }),
        ]),
        rail('notes-science', 'NCERT Science', 'Class 9–10 Physics, Chemistry, Biology', { tab: 'super-coaching', hubMode: 'ncert' }, [
          item('NCERT Science Chapters', 'Class 9–10, Hindi + English', { tab: 'super-coaching', hubMode: 'ncert' }),
          item('General Science Notes', 'Physics, Chemistry, Biology', { tab: 'notes/science' }),
          item('NCERT Chapter Quiz', 'Chapter-wise PYQ practice', { tab: 'tools/ncert-chapter-quiz' }, 'FREE'),
          item('Science PYQ Practice', 'Chapter-wise previous-year questions', { tab: 'pyq-explorer', search: '?subject=general-science' }),
        ]),
        rail('notes-reasoning', 'Reasoning', 'Simple methods and practice', { tab: 'notes/reasoning' }, [
          item('Reasoning Notes', 'Simple methods and practice sets', { tab: 'notes/reasoning' }),
          item('Reasoning PYQ Practice', 'Chapter-wise previous-year questions', { tab: 'pyq-explorer', search: '?subject=reasoning' }),
        ]),
        rail('notes-ga', 'General Awareness', 'GK & current affairs', { tab: 'notes/general-awareness' }, [
          item('General Awareness Notes', 'GK & current affairs', { tab: 'notes/general-awareness' }),
          item('Daily Current Affairs', 'Railway GK capsule in Hindi and English', { tab: 'current-affairs' }, '✨ NEW'),
          item('GA PYQ Practice', 'General awareness previous-year questions', { tab: 'pyq-explorer', search: '?subject=general-awareness' }),
        ]),
      ],
    },
    {
      id: 'pyq',
      label: 'PYQ',
      rail: [
        rail('pyq-all', 'All PYQs', `${pyqCountLabel || ''} questions with solutions`, { tab: 'pyq-explorer', search: '' }, [
          item('Topic-Wise PYQ Bank', 'Filter by subject, chapter and topic', { tab: 'pyq-explorer', search: '' }, 'FREE'),
          item('PYQ Weightage', 'Most frequently repeated topics', { tab: 'tools/railway-pyq-weightage-repeated' }, '⚡ TRENDING'),
          item('Daily Quiz', "Today's 10 questions", { tab: 'daily-quiz' }, '✨ NEW'),
        ]),
        rail('pyq-maths', 'Mathematics PYQs', 'Chapter-wise practice', { tab: 'pyq-explorer', search: '?subject=mathematics' }, [
          item('Maths PYQ Practice', 'All mathematics chapters', { tab: 'pyq-explorer', search: '?subject=mathematics' }),
          item('Number System PYQs', 'HCF/LCM & simplification topic page', { tab: 'pyq/number-system' }),
          item('Trigonometry PYQs', 'Heights, distances & identities', { tab: 'pyq/trigonometry' }),
          item('Ratio & Proportion PYQs', 'Ratio, mixture & partnership', { tab: 'pyq/ratio-proportion-mixture' }),
        ]),
        rail('pyq-reasoning', 'Reasoning PYQs', 'Chapter-wise practice', { tab: 'pyq-explorer', search: '?subject=reasoning' }, [
          item('Reasoning PYQ Practice', 'All reasoning chapters', { tab: 'pyq-explorer', search: '?subject=reasoning' }),
          item('Analogy & Classification PYQs', 'High-frequency reasoning topic', { tab: 'pyq/analogy-classification' }),
          item('Series & Missing Numbers PYQs', 'Number and letter series', { tab: 'pyq/series-missing-numbers' }),
          item('Blood Relations & Direction PYQs', 'Family and direction questions', { tab: 'pyq/blood-relations-direction' }),
        ]),
        rail('pyq-science', 'Science PYQs', 'Chapter-wise practice', { tab: 'pyq-explorer', search: '?subject=general-science' }, [
          item('Science PYQ Practice', 'Physics, Chemistry, Biology', { tab: 'pyq-explorer', search: '?subject=general-science' }),
          item('NCERT Chapter Quiz', 'Chapter-wise PYQ practice', { tab: 'tools/ncert-chapter-quiz' }, 'FREE'),
          item('NCERT Science Notes', 'Class 9–10 chapters', { tab: 'super-coaching', hubMode: 'ncert' }),
        ]),
        rail('pyq-ga', 'General Awareness PYQs', 'GK practice', { tab: 'pyq-explorer', search: '?subject=general-awareness' }, [
          item('GA PYQ Practice', 'All general awareness chapters', { tab: 'pyq-explorer', search: '?subject=general-awareness' }),
          item('Awards, Sports & Books PYQs', 'Biggest GA block in recent papers', { tab: 'pyq/awards-sports-books' }),
          item('Indian Polity PYQs', 'Constitution and governance', { tab: 'pyq/indian-polity' }),
          item('Daily Current Affairs', 'Railway GK capsule', { tab: 'current-affairs' }, 'FREE'),
        ]),
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      rail: [
        rail('tools-score', 'Score & Selection', 'Answer key, marks and cutoff', { tab: 'tools' }, [
          item('RRB Answer Key Checker', 'Free — no login required', { tab: 'tools/rrb-answer-key-calculator' }, '⚡ TRENDING'),
          item('Paramedical Answer Key', 'Score & rank estimate', { tab: 'tools/rrb-paramedical-answer-key-calculator' }, '⚡ TRENDING'),
          item('Marks Calculator', 'Raw score with negative marking', { tab: 'tools/rrb-score-calculator' }, 'FREE'),
          item('Normalisation Calculator', 'Shift-wise score estimate', { tab: 'tools/rrb-normalization-calculator' }, 'FREE'),
          item('Cutoff Estimates', 'NTPC, ALP, Group D, Technician', { tab: 'rrb-ntpc-cutoff' }),
        ], null, 'Railway Tools'),
        rail('tools-ssc', 'SSC Tools', 'SSC answer key and score tools', { tab: 'tools' }, [
          item('SSC GD Answer Key Checker', 'Score, rank & cutoff estimate', { tab: 'tools/ssc-gd-answer-key-calculator' }, 'FREE'),
          item('SSC MTS Answer Key Checker', 'Session-I status, Session-II merit score & cutoff', { tab: 'tools/ssc-mts-answer-key-calculator' }, 'FREE'),
          item('SSC CGL Answer Key Checker', 'Tier-II merit /390, JSO/AAO /590 & cutoff', { tab: 'tools/ssc-cgl-answer-key-calculator' }, 'FREE'),
          item('SSC CGL DEST Typing Practice', '2,000 key depressions · 15 mins · error caps', { tab: 'tools/ssc-cgl-dest-typing-test' }, 'FREE'),
          item('SSC CHSL Answer Key Checker', 'Tier-I qualifying, Tier-II merit /360 & cutoff', { tab: 'tools/ssc-chsl-answer-key-calculator' }, 'FREE'),
          item('SSC CHSL Typing / Skill Practice', 'LDC/JSA 35/30 wpm · DEO 8,000/15,000 key depressions', { tab: 'tools/ssc-chsl-typing-test' }, 'FREE'),
          item('SSC GD Mock Tests', '102 shifts · 965 tests · 121 free', { tab: 'ssc-gd' }, '✨ NEW'),
          item('SSC MTS Mock Tests', '36 shifts (2025) · 409 tests · 72 free', { tab: 'ssc-mts' }, '✨ NEW'),
          item('SSC CGL Tier-I Mock Tests', '53 shifts (2026) · 498 tests · 77 free', { tab: 'ssc-cgl-tier-1' }, '✨ NEW'),
          item('SSC CGL Tier-II Mock Tests', 'Paper-I + JSO + AAO + DEST · 160 tests · 86 free', { tab: 'ssc-cgl-tier-2' }, '✨ NEW'),
          item('SSC CHSL Mock Tests', 'Tier-I 1,183 + Tier-II 78 tests · 205 free · Typing practice', { tab: 'ssc-chsl' }, '✨ NEW'),
          item('SSC Delhi Police Constable Answer Key Checker', 'CBE score, rank & cutoff estimate', { tab: 'tools/ssc-delhi-police-constable-answer-key-calculator' }, 'FREE'),
          item('SSC Selection Post Answer Key Checker', 'CBE score (+2 / -0.50), level and post-wise cutoff estimate', { tab: 'tools/ssc-selection-post-answer-key-calculator' }, 'FREE'),
          item('SSC Selection Post Mock Tests', 'Phase-13 · 20 papers · 201 tests · 61 free', { tab: 'ssc-selection-post' }, '✨ NEW'),
          item('SSC Delhi Police Constable Mock Tests', '39 shifts (2025) · 383 tests · 60 free', { tab: 'ssc-delhi-police-constable' }, '✨ NEW'),
        ], null, 'SSC Tools'),
        rail('tools-apply', 'Application & Exam Day', 'Forms, photos and eligibility', { tab: 'tools' }, [
          item('Age & Eligibility Checker', 'Check if you can apply', { tab: 'tools/rrb-eligibility-age-checker' }, 'FREE'),
          item('Salary Calculator', '7th CPC in-hand estimate', { tab: 'tools/rrb-age-salary-calculator' }, 'FREE'),
          item('Photo & Signature Resizer', 'Correct KB size for forms', { tab: 'tools/rrb-photo-signature-resizer' }, 'FREE'),
          item('Form Rejection Pre-Check', 'Avoid common application errors', { tab: 'tools/rrb-form-rejection-checker' }, 'FREE'),
          item('Admit Card Links', 'All 21 RRB portals', { tab: 'tools/rrb-admit-card-links' }, 'FREE'),
          item('NTPC Post Preference', 'Recommended preference order', { tab: 'tools/rrb-ntpc-post-preference-generator' }, 'FREE'),
        ], null, 'Railway Tools'),
        rail('tools-study', 'Study Tools', 'Practice and revision helpers', { tab: 'tools' }, [
          item('CBAT Simulator', 'ALP Stage-3 psychometric batteries', { tab: 'tools/alp-cbat-psycho-test' }, 'FREE'),
          item('AI Photo Doubt Solver', 'Photograph a question to get its solution', { tab: 'tools/ai-photo-doubt-solver' }, '✨ NEW'),
          item('Flashcards', 'Quick GK and science revision', { tab: 'tools/railway-flashcards' }, 'FREE'),
          item('Syllabus Tracker', 'Track chapter completion', { tab: 'tools/syllabus-tracker' }, 'FREE'),
          item('All Free Tools', 'Complete tools hub', { tab: 'tools' }, 'FREE'),
        ], null, 'Railway Tools'),
      ],
    },
    {
      id: 'more',
      label: 'More',
      rail: [
        rail('more-learn', 'Learn', 'Guides, books and daily GK', { tab: 'guides' }, [
          item('Daily Current Affairs', 'Railway GK capsule in Hindi and English', { tab: 'current-affairs' }, '✨ NEW'),
          item('Exam Guides', 'Pattern & formula handbooks', { tab: 'guides' }),
          item('Recommended Books', 'Books for railway exams', { tab: 'books' }),
          item('Free Notes PDFs', 'Printable A4 packs', { tab: 'free-pdfs' }, 'FREE'),
        ]),
        rail('more-plans', 'Plans & Account', 'Pass Pro and pricing', { tab: 'pricing' }, [
          item('All-India Live Contest', '9 PM Results, Mystery Gifts & Certificates', { tab: 'live-tests' }, '🔥 HOT'),
          item('Pass Pro (1 Yr + 6M Free)', 'Limited offer — Pay ₹49 (was ₹350)', { tab: 'pricing' }),
          item('RRB Answer Key Checker', 'Free — no login required', { tab: 'tools/rrb-answer-key-calculator' }, '⚡ TRENDING'),
          item('All 21 RRB Zones', 'Zone portals, mocks & cutoffs', { tab: 'rrb' }),
        ]),
      ],
    },
  ];
}

// "Everything for my exam" links shown after choosing an exam in Explore.
export function examQuickLinks(exam) {
  return [
    item(`${exam.label} — Syllabus & Pattern`, exam.sub, { tab: exam.landing, examId: exam.id }),
    ...examSubSections(exam),
  ];
}
