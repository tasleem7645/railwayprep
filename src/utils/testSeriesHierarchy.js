/**
 * Structured, Box-by-Box Test Series Hierarchy:
 *   Level 1: Exam (RRB ALP / NTPC Graduate / NTPC UG / Group D / Technician Gr-III)
 *   Level 2: Stage (e.g. ALP: CBT-1 | CBT-2 Part A | CBT-2 Part B | CBAT)
 *   Level 3: Year / Cycle (CEN year, e.g. 2025 CEN 06/2025, held Mar 2026)
 *   Level 4: Format / Mode (Full Mock Papers | Sectional Tests | Subject Practice)
 *   Level 5: Subject (for Sectionals) / ITI Trade (for CBT-2 Part B)
 *   Level 6: Exact Filtered Test List
 */

export const SECTION_LABELS = {
  maths: { label: 'Mathematics', short: 'Maths' },
  reasoning: { label: 'Reasoning & Intelligence', short: 'Reasoning' },
  science: { label: 'General Science & GK', short: 'Science & GK' },
  bse: { label: 'Basic Science & Engineering', short: 'BSE & Drawing' },
  gk: { label: 'Static GK & Science', short: 'GK & Science' },
  ga: { label: 'General Awareness', short: 'General Awareness' },
  ca: { label: 'Current Affairs Express', short: 'Current Affairs' },
  general: { label: 'General Sectional', short: 'Sectional' },
  'general-abilities': { label: 'General Abilities', short: 'General Abilities' },
  technical: { label: 'Technical Abilities', short: 'Technical' },
  computers: { label: 'Basics of Computers', short: 'Computers' },
  'gd-reasoning': { label: 'General Intelligence & Reasoning', short: 'Reasoning' },
  'gd-gk': { label: 'General Knowledge & General Awareness', short: 'GK & GA' },
  'gd-maths': { label: 'Elementary Mathematics', short: 'Maths' },
  'gd-english': { label: 'English Language (Part-D)', short: 'English' },
  'gd-hindi': { label: 'Hindi Language (Part-D)', short: 'Hindi' },
  'gd-partd': { label: 'English / Hindi (Part-D)', short: 'Part-D' },
  'mts-session1': { label: 'Session-I (Qualifying)', short: 'Session-I' },
  'mts-session2': { label: 'Session-II (Merit)', short: 'Session-II' },
  'mts-maths': { label: 'Numerical & Mathematical Ability', short: 'Maths' },
  'mts-reasoning': { label: 'Reasoning Ability & Problem Solving', short: 'Reasoning' },
  'mts-ga': { label: 'General Awareness', short: 'General Awareness' },
  'mts-english': { label: 'English Language & Comprehension', short: 'English' },
  'cgl-maths': { label: 'Mathematical Abilities', short: 'Maths' },
  'cgl-reasoning': { label: 'Reasoning & General Intelligence', short: 'Reasoning' },
  'cgl-english': { label: 'English Language & Comprehension', short: 'English' },
  'cgl-ga': { label: 'General Awareness', short: 'General Awareness' },
  'cgl-computer': { label: 'Computer Knowledge (Qualifying)', short: 'Computer' },
  'cgl-statistics': { label: 'Statistics (JSO Paper-II)', short: 'Statistics' },
  'cgl-finance': { label: 'Finance & Accounts (AAO Paper-III)', short: 'Finance' },
  'cgl-economics': { label: 'Economics & Governance (AAO Paper-III)', short: 'Economics' },
  'chsl-english': { label: 'English Language', short: 'English' },
  'chsl-reasoning': { label: 'General Intelligence', short: 'Reasoning' },
  'chsl-maths': { label: 'Quantitative Aptitude', short: 'Maths' },
  'chsl-ga': { label: 'General Awareness', short: 'General Awareness' },
  'chsl2-maths': { label: 'Mathematical Abilities', short: 'Maths' },
  'chsl2-reasoning': { label: 'Reasoning & General Intelligence', short: 'Reasoning' },
  'chsl2-english': { label: 'English Language & Comprehension', short: 'English' },
  'chsl2-ga': { label: 'General Awareness', short: 'General Awareness' },
  'chsl2-computer': { label: 'Computer Knowledge (Qualifying)', short: 'Computer' },
  'dp-gk': { label: 'General Knowledge & Current Affairs (Part-A)', short: 'GK & CA' },
  'dp-reasoning': { label: 'Reasoning (Part-B)', short: 'Reasoning' },
  'dp-numerical': { label: 'Numerical Ability (Part-C)', short: 'Numerical' },
  'dp-computer': { label: 'Computer Fundamentals (Part-D)', short: 'Computer' },
  'sp-gi': { label: 'General Intelligence (Part-A)', short: 'Intelligence' },
  'sp-ga': { label: 'General Awareness (Part-B)', short: 'General Awareness' },
  'sp-quant': { label: 'Quantitative Aptitude (Part-C)', short: 'Quant' },
  'sp-english': { label: 'English Language (Part-D, English only)', short: 'English' },
  'steno-reasoning': { label: 'General Intelligence & Reasoning (Part-A)', short: 'Reasoning' },
  'steno-ga': { label: 'General Awareness (Part-B)', short: 'General Awareness' },
  'steno-english': { label: 'English Language & Comprehension (Part-C, English only)', short: 'English' },
  'sscje-reasoning': { label: 'General Intelligence & Reasoning', short: 'Reasoning' },
  'sscje-ga': { label: 'General Awareness', short: 'General Awareness' },
  'sscje-civil': { label: 'Civil Engineering (Technical)', short: 'Civil Technical' },
  'sscje-electrical': { label: 'Electrical Engineering (Technical)', short: 'Electrical Technical' },
  'sscje-mechanical': { label: 'Mechanical Engineering (Technical)', short: 'Mechanical Technical' },
  'si-reasoning': { label: 'General Intelligence & Reasoning (Part-A)', short: 'Reasoning' },
  'si-ga': { label: 'General Knowledge & General Awareness (Part-B)', short: 'General Awareness' },
  'si-quant': { label: 'Quantitative Aptitude (Part-C)', short: 'Quant' },
  'si-english': { label: 'English Language & Comprehension (English only)', short: 'English' },
  'jht-hindi': { label: 'Part-I General Hindi (Hindi only)', short: 'General Hindi' },
  'jht-english': { label: 'Part-II General English (English only)', short: 'General English' },
};

export const EXAM_CATALOG_DEFS = [
  {
    key: 'alp',
    title: 'RRB ALP (Assistant Loco Pilot)',
    shortTitle: 'RRB ALP',
    badge: 'CEN 01/2026, 01/2025 & 01/2024',
    sublabel: 'CBT-1, CBT-2 Part A, 15 ITI Trades Part B & CBAT Psycho',
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1 (Stage 1 Prelims)',
        shortLabel: 'CBT-1',
        patternInfo: '75 Qs • 60 Mins • -1/3 Negative Marking (Qualifying)',
        years: ['2026', '2025', '2024'],
        modes: ['full', 'sectional', 'chapter', 'subject'],
      },
      {
        key: 'cbt2-a',
        label: 'CBT-2 Part A (Merit Decider)',
        shortLabel: 'CBT-2 Part A',
        patternInfo: '100 Qs • 90 Mins • Basic Science & Engg + Maths + Reasoning',
        years: ['2026', '2025', '2024'],
        modes: ['full', 'sectional', 'chapter', 'subject'],
      },
      {
        key: 'cbt2-b',
        label: 'CBT-2 Part B (15 ITI Trades)',
        shortLabel: 'CBT-2 Part B',
        patternInfo: '75 Technical Qs • 60 Mins • Qualifying Trade Test',
        years: ['2026', '2025', '2024'],
        isTradeStage: true,
        modes: ['full', 'chapter', 'subject'],
      },
      {
        key: 'cbat',
        label: 'CBAT / Psycho (Stage 3)',
        shortLabel: 'CBAT Psycho',
        patternInfo: '5 RDSO Psychometric Batteries • No Negative Marking',
        years: [],
        isCbatSimulator: true,
        modes: ['cbat'],
      },
    ],
    years: [
      {
        key: '2026',
        label: '2026 Exam Cycle (CEN 01/2026)',
        shortLabel: '2026 (CEN 01/26)',
        subtitle: 'CBT-1 held in Nov 2026 • CBT-2 Full Mocks (2026 Pattern)',
      },
      {
        key: '2025',
        label: '2025 Exam Cycle (CEN 01/2025)',
        shortLabel: '2025 (CEN 01/25)',
        subtitle: 'Held in Feb–Jul 2026 • CBT-1, CBT-2 Part A & 15 ITI Trades',
      },
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 01/2024)',
        shortLabel: '2024 (CEN 01/24)',
        subtitle: 'Held in Nov 2024 (CBT-1, 15 Shifts) + May 2025 (CBT-2) • Part A 4 Shifts + Part B 47 Trade Papers + Chapter-wise Sets',
      },
    ],
  },
  {
    key: 'ntpc-grad',
    title: 'RRB NTPC Graduate (CEN 06/2025 & CEN 05/2024)',
    shortTitle: 'RRB NTPC Graduate',
    badge: '459 Tests · CEN 06/2025 & CEN 05/2024',
    sublabel: 'Station Master, Goods Train Manager, Chief Commercial Supervisor',
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1 Official Answer Keys & Sectionals',
        shortLabel: 'CBT-1',
        patternInfo: '100 Qs • 90 Mins • GA 40 • Maths 30 • Reasoning 30',
        years: ['2025', '2024'],
        modes: ['full', 'sectional', 'subject'],
      },
      {
        key: 'cbt2',
        label: 'CBT-2 Official Papers, Sectionals & Chapter-wise',
        shortLabel: 'CBT-2',
        patternInfo: '120 Qs • 90 Mins • GA 50 • Maths 35 • Reasoning 35',
        years: ['2025', '2024', 'chapter-pool'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle (CEN 06/2025)',
        shortLabel: '2025 (CEN 06/25)',
        subtitle: 'CBT-1 Held in Mar 2026 • CBT-2 Held in Jul 2026 • 24+1 Full Shifts',
      },
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 05/2024)',
        shortLabel: '2024 (CEN 05/24)',
        subtitle: 'CBT-1 Held in Jun 2025 • CBT-2 Held in Oct 2025 • 47+2 Full Shifts',
      },
      {
        key: 'chapter-pool',
        label: 'Chapter-wise Sets (All CBT-2 Shifts)',
        shortLabel: 'Chapter-wise Pool',
        subtitle: 'CEN 05/2024 & CEN 06/2025 • Held in Oct 2025 & Jul 2026 • 15 Chapter Sets',
      },
    ],
  },
  {
    key: 'ntpc-ug',
    title: 'RRB NTPC Undergraduate (CEN 07/2025 & CEN 06/2024)',
    shortTitle: 'RRB NTPC UG',
    badge: '620 Tests · CEN 07/2025 & CEN 06/2024',
    sublabel: 'Clerk & Trains Clerk · CBT-1 + CBT-2',
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1 (12th Level)',
        shortLabel: 'CBT-1',
        patternInfo: '100 Qs • 90 Mins • GA 40 • Maths 30 • Reasoning 30',
        years: ['2025', '2024'],
        modes: ['full', 'sectional', 'chapter', 'subject'],
      },
      {
        key: 'cbt2',
        label: 'CBT-2 Official Papers, Sectionals & Chapter-wise',
        shortLabel: 'CBT-2',
        patternInfo: '120 Qs • 90 Mins • GA 50 • Maths 35 • Reasoning 35',
        years: ['2025', '2024', 'chapter-pool'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle (CEN 07/2025)',
        shortLabel: '2025 (CEN 07/25)',
        subtitle: 'CBT-1 Held in May–Jun 2026 • CBT-2 Held in Sep 2026 • 32+1 Full Shifts',
      },
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 06/2024)',
        shortLabel: '2024 (CEN 06/24)',
        subtitle: 'CBT-1 Held in Aug–Sep 2025 • CBT-2 Held in Dec 2025 • 57+1 Full Shifts',
      },
      {
        key: 'chapter-pool',
        label: 'Chapter-wise Sets (All CBT-2 Shifts)',
        shortLabel: 'Chapter-wise Pool',
        subtitle: 'CEN 06/2024 & CEN 07/2025 • Held in Dec 2025 & Sep 2026 • 15 Chapter Sets',
      },
    ],
  },
  {
    key: 'groupd',
    title: 'RRB Group D (Level-1)',
    shortTitle: 'RRB Group D',
    badge: 'CEN 09/2025 & CEN 08/2024',
    sublabel: 'Level-1 2025 & 2024 Cycles · Track Maintainer, Pointsman & Helper',
    stages: [
      {
        key: 'level1',
        label: 'Level-1 Single Stage CBT',
        shortLabel: 'Level-1 CBT',
        patternInfo: '100 Qs • 90 Mins • Science 25 • Maths 25 • Reas 30 • GA 20',
        years: ['2026', '2025', '2024'],
        modes: ['full', 'sectional', 'chapter', 'subject'],
      },
    ],
    years: [
      {
        key: '2026',
        label: 'Full Mocks (2026 Pattern)',
        shortLabel: 'Full Mocks 2026',
        subtitle: 'Exam-pattern full mocks • Latest current affairs • Bilingual with solutions',
      },
      {
        key: '2025',
        label: '2025 Exam Cycle (CEN 09/2025)',
        shortLabel: '2025 (CEN 09/25)',
        subtitle: 'Held in Aug 2026 • 48 Official Level-1 Shifts + 4 Sectionals',
      },
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 08/2024)',
        shortLabel: '2024 (CEN 08/24)',
        subtitle: 'Held in Nov 2025–Feb 2026 • 101 Full Shifts + 404 Sectionals + 34 Chapters (218 Part Tests + Continue Practice)',
      },
    ],
  },
  {
    key: 'tech3',
    title: 'RRB Technician Grade I & III',
    shortTitle: 'RRB Technician',
    badge: '164 Tests · CEN 02/2024',
    sublabel: 'Grade-I Signal + Grade-III · Held in Dec 2024',
    forceStageStep: true,
    stages: [
      {
        key: 'gr3-cbt',
        label: 'Technician Grade-III CBT',
        shortLabel: 'Grade-III CBT',
        patternInfo: '100 Qs • 90 Mins • Science 40 • Maths 25 • Reas 25 • GA 10',
        years: ['2024'],
        modes: ['full', 'sectional', 'subject'],
      },
      {
        key: 'gr1-cbt',
        label: 'Technician Grade-I Signal CBT',
        shortLabel: 'Grade-I Signal CBT',
        patternInfo: '100 Qs • 90 Mins • BSE 35 • Computers 20 • Maths 20 • Reasoning 15 • GA 10',
        years: ['2024'],
        modes: ['full', 'sectional', 'chapter', 'subject'],
      },
    ],
    years: [
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 02/2024)',
        shortLabel: '2024 (CEN 02/24)',
        subtitle: 'Held in Dec 2024 • Grade-III 23 Full Shifts + 92 Sectionals • Grade-I Signal 4 Full Shifts + 20 Sectionals + 25 Chapter-wise Sets',
      },
    ],
  },
  {
    key: 'je',
    title: 'RRB JE (Junior Engineer)',
    shortTitle: 'RRB JE',
    badge: 'CEN 05/2025 & 03/2024',
    sublabel: 'CBT-1 2025 & 2024 + CBT-2 2024 Branch-wise: Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    forceYearStep: true,
    stages: [
      {
        key: 'cbt1',
        label: 'CBT-1 (Stage 1)',
        shortLabel: 'CBT-1',
        patternInfo: '100 Qs • 90 Mins • Maths 30 • Reasoning 25 • GA 15 • Science 30',
        years: ['2025', '2024'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'cbt2',
        label: 'CBT-2 (Stage 2 · Branch-wise)',
        shortLabel: 'CBT-2',
        patternInfo: '150 Qs • 120 Mins • General Abilities 50 • Technical 100 (Branch)',
        years: ['2024'],
        branchStage: true,
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle (CEN 05/2025)',
        shortLabel: '2025 (CEN 05/25)',
        subtitle: 'Held in Feb 2026 (19-25 Feb) • 7 Full Shifts + Sectionals + Chapter-wise Sets',
      },
      {
        key: '2024',
        label: '2024 Exam Cycle (CEN 03/2024)',
        shortLabel: '2024 (CEN 03/24)',
        subtitle: 'Held in Dec 2024 (CBT-1) + Apr–Jun 2025 (CBT-2 Branch-wise) • Full + Sectional + Chapter-wise',
      },
    ],
  },
  {
    key: 'rpf',
    title: 'RRB RPF (SI & Constable)',
    shortTitle: 'RRB RPF',
    badge: 'CEN RPF 01/2024 & 02/2024',
    sublabel: 'SI + Constable: Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    forceYearStep: true,
    stages: [
      { key: 'si', label: 'Sub-Inspector (Executive)', shortLabel: 'RPF SI', patternInfo: '120 Qs • 90 Mins • Arithmetic 35 • Reasoning 35 • GA 50', years: ['2024'], modes: ['full','sectional','chapter'] },
      { key: 'constable', label: 'Constable (Executive)', shortLabel: 'RPF Constable', patternInfo: '120 Qs • 90 Mins • Arithmetic 35 • Reasoning 35 • GA 50', years: ['2024'], modes: ['full','sectional','chapter'] },
    ],
    years: [
      { key: '2024', label: '2024 Exam Cycle (CEN RPF 01/2024 & 02/2024)', shortLabel: '2024 (CEN RPF)', subtitle: 'SI Held in Dec 2024 (15 Shifts) • Constable Held in Mar 2025 (36 Shifts) • Full + Sectional + Chapter-wise' },
    ],
  },
  {
    key: 'ssc-gd',
    title: 'SSC GD Constable',
    shortTitle: 'SSC GD',
    badge: '965 Tests · 2026 + 2025 Cycles',
    sublabel: 'Constable (GD) 2026 + 2025 · Full, Sectional & Chapter-wise Sets',
    stages: [
      {
        key: 'cbt',
        label: 'Computer Based Test (CBT)',
        shortLabel: 'CBT',
        patternInfo: '80 Qs • 60 Mins • Reasoning 20 • GK 20 • Maths 20 • English/Hindi 20 • +2 / −0.25',
        years: ['2026', '2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2026',
        label: '2026 Exam Cycle',
        shortLabel: '2026',
        subtitle: 'Held Apr–May 2026 • 60 Shifts • Full + Sectional + Chapter-wise',
      },
      {
        key: '2025',
        label: '2025 Exam Cycle',
        shortLabel: '2025',
        subtitle: '42 Shifts (Feb 2025) • Full + Sectional + Chapter-wise',
      },
    ],
  },
  {
    key: 'ssc-mts',
    title: 'SSC MTS & Havaldar',
    shortTitle: 'SSC MTS',
    badge: '409 Tests · 36 Shifts (2025)',
    sublabel: 'MTS 2025 (Held Feb 2026) · Full, Session, Sectional & Chapter-wise Sets',
    stages: [
      {
        key: 'cbt',
        label: 'Computer Based Test (CBT)',
        shortLabel: 'CBT',
        patternInfo: '90 Qs • 90 Mins • Session-I Maths 20 + Reasoning 20 (qualifying, no negative) • Session-II GA 25 + English 25 (merit, +3/−1)',
        years: ['2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle (Held Feb 2026)',
        shortLabel: '2025',
        subtitle: 'Held Feb 2026 • 36 Shifts • Full + Session + Sectional + Chapter-wise',
      },
    ],
  },
  {
    key: 'ssc-cgl',
    title: 'SSC CGL (Tier-I + Tier-II)',
    shortTitle: 'SSC CGL',
    badge: '658 Tests · Tier-I 53 Shifts + Tier-II Paper-I/JSO/AAO/DEST',
    sublabel: 'Tier-I 2026 (53 shifts) · Tier-II Paper-I (8 papers), JSO Statistics, AAO Paper-III & DEST typing practice',
    forceStageStep: true,
    stages: [
      {
        key: 'tier1',
        label: 'Tier-I (Shortlisting)',
        shortLabel: 'Tier-I',
        patternInfo: '100 Qs • 200 Marks • Reasoning 25 + General Awareness 25 + Quantitative Aptitude 25 + English 25 • +2 / −0.50 • 15+15+15+15 sectional timer • English section English only',
        years: ['2026', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'paper1',
        label: 'Tier-II Paper-I (All Posts)',
        shortLabel: 'Paper-I',
        patternInfo: '150 Qs • Merit 390 • Maths 30 + Reasoning 30 + English 45 + GA 25 (+3/−1) • Computer 20 qualifying • Sectional timer 30/30/40/20/15',
        years: ['2025', '2024', '2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'jso',
        label: 'Tier-II Paper-II — JSO / Statistical Investigator (Statistics)',
        shortLabel: 'JSO Paper-II',
        patternInfo: '100 Qs • 120 Mins • Statistics • +2/−0.50 • Combined merit with Paper-I /590',
        years: ['2024', '2023', '2022', 'pooled'],
        modes: ['full', 'chapter'],
      },
      {
        key: 'aao',
        label: 'Tier-II Paper-III — AAO / Assistant Accounts Officer',
        shortLabel: 'AAO Paper-III',
        patternInfo: '100 Qs • 120 Mins • Finance & Accounts 40 + Economics & Governance 60 • +2/−0.50 • Combined merit with Paper-I /590',
        years: ['2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'dest',
        label: 'Section-IV DEST — Data Entry Speed Test (Typing Practice)',
        shortLabel: 'DEST Typing',
        patternInfo: '~2,000 key depressions • 15 Mins • Qualifying • Error caps UR 20% / OBC-EWS 25% / others 30%',
        years: [],
        isDestTool: true,
        modes: ['dest'],
      },
    ],
    years: [
      { key: '2026', label: '2026 Exam Cycle — Tier-I (Held Sep–Oct 2026)', shortLabel: '2026 Tier-I', subtitle: 'Held 30 Sep–28 Oct 2026 • 53 Shifts (30 Sep Shift 1 not included) • Full + Sectional + Chapter-wise' },
      { key: '2025', label: '2025 Exam Cycle', shortLabel: '2025', subtitle: 'Paper-I held on 19 Jan 2026 • 2025 JSO Statistics paper is not available from any free source, so it is not included' },
      { key: '2024', label: '2024 Exam Cycle', shortLabel: '2024', subtitle: 'Paper-I held on 18 & 20 Jan 2025 • JSO held on 19 Jan 2025' },
      { key: '2023', label: '2023 Exam Cycle', shortLabel: '2023', subtitle: 'Paper-I held on 26 Oct 2023 • JSO & AAO held on 27 Oct 2023' },
      { key: '2022', label: '2022 Exam Cycle', shortLabel: '2022', subtitle: 'Paper-I held on 2, 3, 6 & 7 Mar 2023 • JSO & AAO held on 4 Mar 2023' },
      { key: 'pooled', label: 'Chapter-wise (All Cycles 2022–2025)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools combined across all cycles — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-chsl',
    title: 'SSC CHSL (10+2)',
    shortTitle: 'SSC CHSL',
    badge: '1,261 Tests · Tier-I 1,183 + Tier-II 78 + Typing',
    sublabel: 'Tier-I 2025/2024/2023 · Tier-II PYQ papers 2025/2024/2023/2022 (merit 360) · Typing/Skill practice',
    forceStageStep: true,
    stages: [
      {
        key: 'tier1',
        label: 'Tier-I (Shortlisting)',
        shortLabel: 'Tier-I',
        patternInfo: '100 Qs • 200 Marks • English 25 + General Intelligence 25 + Quantitative Aptitude 25 + General Awareness 25 • +2 / −0.50 • 15+15+15+15 sectional timer',
        years: ['2025', '2024', '2023'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'tier2',
        label: 'Tier-II (Merit 360)',
        shortLabel: 'Tier-II',
        patternInfo: '135 Qs • Maths 30 + Reasoning 30 + English 40 + GA 20 (+3/−1) • Merit 360 • Computer 15 qualifying • Sectional timer 30/30/40/20/15',
        years: ['2025', '2024', '2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'typing',
        label: 'Tier-II Typing / Skill Test (Qualifying Practice)',
        shortLabel: 'Typing Practice',
        patternInfo: 'LDC/JSA English 35 wpm / Hindi 30 wpm (10 mins) • DEO 8,000 / 15,000 key depressions per hour (15 mins) • Qualifying',
        years: [],
        isDestTool: true,
        modes: ['dest'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle — Tier-I + Tier-II',
        shortLabel: '2025',
        subtitle: 'Tier-I held 12–30 Nov 2025 (50 Shifts, 12 Nov Shift 1 not included) • Tier-II held 10 Apr 2026 • Full + Sectional + Chapter-wise',
      },
      { key: '2024', label: '2024 Exam Cycle — Tier-I + Tier-II', shortLabel: '2024', subtitle: 'Tier-I PYQ papers + Tier-II held on 18 Nov 2024 • Full + Sectional + Chapter-wise' },
      { key: '2023', label: '2023 Exam Cycle — Tier-I + Tier-II', shortLabel: '2023', subtitle: 'Tier-I PYQ papers + Tier-II held on 2 Nov 2023 & 10 Jan 2024 • Full + Sectional + Chapter-wise' },
      { key: '2022', label: '2022 Exam Cycle — Tier-II', shortLabel: '2022', subtitle: 'Tier-II PYQ held on 26 Jun 2023 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (Tier-II Cycles 2022–2025)', shortLabel: 'Chapter-wise Pool', subtitle: 'Tier-II chapter pools combined across 2022–2025 cycles — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-dp-constable',
    title: 'SSC Delhi Police Constable',
    shortTitle: 'SSC DP Constable',
    badge: '383 Tests · 39 Shifts (2025)',
    sublabel: 'Constable (Executive) 2025 · Full, Sectional & Chapter-wise Sets',
    stages: [
      {
        key: 'cbe',
        label: 'Computer Based Exam (CBE)',
        shortLabel: 'CBE',
        patternInfo: '100 Qs • 100 Marks • 90 Mins • GK & Current Affairs 50 • Reasoning 25 • Numerical 15 • Computer 10 • +1 / −0.25 • No sectional timer',
        years: ['2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: '2025 Exam Cycle',
        shortLabel: '2025',
        subtitle: '39 Shifts (some shifts not available) • Full + Sectional + Chapter-wise',
      },
    ],
  },
  {
    key: 'ssc-selection-post',
    title: 'SSC Selection Post (Phase-13)',
    shortTitle: 'SSC Selection Post',
    badge: '201 Tests · 20 Papers (Phase-13, 2025)',
    sublabel: 'Matriculation, Higher Secondary & Graduation levels — kept separate · Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    stages: [
      {
        key: 'matric',
        label: 'Matriculation Level (10th)',
        shortLabel: 'Matriculation',
        patternInfo: '100 Qs • 200 Marks • 60 Mins • General Intelligence 25 • General Awareness 25 • Quantitative Aptitude 25 • English Language 25 (English only) • +2 / −0.50 • 15+15+15+15 sectional timer (current pattern)',
        years: ['2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'hs',
        label: 'Higher Secondary Level (10+2)',
        shortLabel: 'Higher Secondary',
        patternInfo: '100 Qs • 200 Marks • 60 Mins • General Intelligence 25 • General Awareness 25 • Quantitative Aptitude 25 • English Language 25 (English only) • +2 / −0.50 • 15+15+15+15 sectional timer (current pattern)',
        years: ['2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'grad',
        label: 'Graduation Level (Graduation & Above)',
        shortLabel: 'Graduation',
        patternInfo: '100 Qs • 200 Marks • 60 Mins • General Intelligence 25 • General Awareness 25 • Quantitative Aptitude 25 • English Language 25 (English only) • +2 / −0.50 • 15+15+15+15 sectional timer (current pattern)',
        years: ['2025'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      {
        key: '2025',
        label: 'Phase-13 (2025)',
        shortLabel: 'Phase-13',
        subtitle: '20 Papers held 24–31 Jul 2025 (Matriculation 7, Higher Secondary 7, Graduation 6) • Full + Sectional + Chapter-wise',
      },
    ],
  },
  {
    key: 'ssc-stenographer',
    title: 'SSC Stenographer Grade C & D',
    shortTitle: 'SSC Stenographer',
    badge: '187 Tests · 15 Papers (2025 + 2024)',
    sublabel: 'Grade C & D CBE + Free Dictation Skill Tool · Full, Sectional & Chapter-wise Sets',
    stages: [
      {
        key: 'cbe',
        label: 'Computer Based Exam (CBE)',
        shortLabel: 'CBE',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Reasoning 50 • General Awareness 50 • English 100 (English only) • +1 / −0.25 • 30+30+60 sectional timer',
        years: ['2025', '2024', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      { key: '2025', label: '2025 Exam Cycle', shortLabel: '2025', subtitle: '9 Shifts held 6–8 Aug 2025 (11 Aug shifts not available) • Full + Sectional' },
      { key: '2024', label: '2024 Exam Cycle', shortLabel: '2024', subtitle: '6 Shifts held 10–11 Dec 2024 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (2025 + 2024 Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools combined across 2025 and 2024 papers — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-je',
    title: 'SSC JE (Junior Engineer)',
    shortTitle: 'SSC JE',
    badge: '411 Tests · Civil + Electrical + Mechanical Paper-I + Paper-II',
    sublabel: 'All three branches live — Civil, Electrical & Mechanical · Paper-I qualifying, Paper-II merit · Separate from RRB JE',
    forceStageStep: true,
    stages: [
      {
        key: 'civil-p1',
        label: 'Civil Engineering — Paper-I (Qualifying)',
        shortLabel: 'Civil Paper-I',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Reasoning 50 • General Awareness 50 • Civil Technical 100 • +1 / −0.25 • Single timer, no sectional split • Qualifying only',
        years: ['2024', '2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'civil-p2',
        label: 'Civil Engineering — Paper-II (Merit /300)',
        shortLabel: 'Civil Paper-II',
        patternInfo: '100 Qs • 300 Marks • 120 Mins • Civil Technical only • +3 / −1 • Paper-II alone decides final merit',
        years: ['2024', '2023'],
        modes: ['full'],
      },
      {
        key: 'electrical-p1',
        label: 'Electrical Engineering — Paper-I (Qualifying)',
        shortLabel: 'Electrical Paper-I',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Reasoning 50 • General Awareness 50 • Electrical Technical 100 • +1 / −0.25 • Single timer, no sectional split • Qualifying only',
        years: ['2024', '2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'electrical-p2',
        label: 'Electrical Engineering — Paper-II (Merit /300)',
        shortLabel: 'Electrical Paper-II',
        patternInfo: '100 Qs • 300 Marks • 120 Mins • Electrical Technical only • +3 / −1 • Paper-II alone decides final merit',
        years: ['2024', '2023'],
        modes: ['full'],
      },
      {
        key: 'mechanical-p1',
        label: 'Mechanical Engineering — Paper-I (Qualifying)',
        shortLabel: 'Mechanical Paper-I',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Reasoning 50 • General Awareness 50 • Mechanical Technical 100 • +1 / −0.25 • Single timer, no sectional split • Qualifying only',
        years: ['2024', '2023', '2022', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'mechanical-p2',
        label: 'Mechanical Engineering — Paper-II (Merit /300)',
        shortLabel: 'Mechanical Paper-II',
        patternInfo: '100 Qs • 300 Marks • 120 Mins • Mechanical Technical only • +3 / −1 • Paper-II alone decides final merit',
        years: ['2024', '2023'],
        modes: ['full'],
      },
    ],
    years: [
      { key: '2024', label: '2024 Exam Cycle', shortLabel: '2024', subtitle: 'Civil Paper-I 4 shifts 5–7 Jun + Electrical Paper-I 5 Jun Shift 3 + Mechanical Paper-I 5 & 7 Jun Shift 2 + Paper-II 6 Nov 2024 • Full + Sectional' },
      { key: '2023', label: '2023 Exam Cycle', shortLabel: '2023', subtitle: 'Civil Paper-I 4 shifts + Electrical Paper-I 3 shifts + Mechanical Paper-I 2 shifts 9–11 Oct + Paper-II 4 Dec 2023 • Full + Sectional' },
      { key: '2022', label: '2022 Exam Cycle', shortLabel: '2022', subtitle: 'Civil Paper-I 4 shifts + Electrical Paper-I 3 shifts + Mechanical Paper-I 2 shifts 14–16 Nov 2022 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (Civil + Electrical + Mechanical Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools combined across Civil, Electrical and Mechanical Paper-I + Paper-II papers — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-si-dp-capf',
    title: 'SSC SI Delhi Police & CAPF',
    shortTitle: 'SSC SI Delhi Police',
    badge: '294 Tests · Paper-I 20 Shifts + Paper-II (2025/2024/2023)',
    sublabel: 'Paper-I Reasoning/GA/Quant/English + Paper-II English · 2026 new pattern note inside · Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    stages: [
      {
        key: 'paper1',
        label: 'Paper-I (Reasoning + GA + Quant + English)',
        shortLabel: 'Paper-I',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Reasoning 50 • General Awareness 50 • Quantitative Aptitude 50 • English 50 (English only) • +1 / −0.25 • Single timer (papers held on this pattern; 2026 Paper-I is 100 Qs with 15+15+15+15 sectional timer, shortlisting only)',
        years: ['2025', '2024', '2023', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
      {
        key: 'paper2',
        label: 'Paper-II (English Language & Comprehension)',
        shortLabel: 'Paper-II English',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • English only • +1 / −0.25 • Single timer (2026 Paper-II is 160 Qs / 320 marks and alone decides merit)',
        years: ['2024', '2023'],
        modes: ['full', 'sectional'],
      },
    ],
    years: [
      { key: '2025', label: '2025 Exam Cycle', shortLabel: '2025', subtitle: 'Paper-I 2 genuine shifts held 9 Dec 2025 (10–12 Dec Similar Papers rejected) • Full + Sectional' },
      { key: '2024', label: '2024 Exam Cycle', shortLabel: '2024', subtitle: 'Paper-I 9 shifts 27–29 Jun 2024 + Paper-II held 8 Mar 2025 • Full + Sectional' },
      { key: '2023', label: '2023 Exam Cycle', shortLabel: '2023', subtitle: 'Paper-I 9 shifts 3–5 Oct 2023 + Paper-II held 8 Jan 2024 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (Paper-I + Paper-II Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools combined across Paper-I and Paper-II papers — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-jht',
    title: 'SSC JHT (Combined Hindi Translators)',
    shortTitle: 'SSC JHT',
    badge: '106 Tests · Paper-I 8 Papers (2025–2017) + Descriptive Tool',
    sublabel: 'Paper-I General Hindi 100 + General English 100 · 60+60 sectional timer · Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    stages: [
      {
        key: 'paper1',
        label: 'Paper-I (General Hindi + General English)',
        shortLabel: 'Paper-I',
        patternInfo: '200 Qs • 200 Marks • 120 Mins • Part-I General Hindi 100 (Hindi only) • Part-II General English 100 (English only) • +1 / −0.25 • 60+60 sectional timer with Submit Section',
        years: ['2025', '2024', '2023', '2022', '2020', '2019', '2018', '2017', 'pooled'],
        modes: ['full', 'sectional', 'chapter'],
      },
    ],
    years: [
      { key: '2025', label: '2025 Exam Cycle', shortLabel: '2025', subtitle: 'Paper-I held 12 Aug 2025 • Full + Sectional (FREE)' },
      { key: '2024', label: '2024 Exam Cycle', shortLabel: '2024', subtitle: 'Paper-I held 9 Dec 2024 • Full + Sectional (FREE)' },
      { key: '2023', label: '2023 Exam Cycle', shortLabel: '2023', subtitle: 'Paper-I held 16 Oct 2023 • Full + Sectional' },
      { key: '2022', label: '2022 Exam Cycle', shortLabel: '2022', subtitle: 'Paper-I held 1 Oct 2022 • Full + Sectional' },
      { key: '2020', label: '2020 Exam Cycle', shortLabel: '2020', subtitle: 'Paper-I held 19 Nov 2020 • Full + Sectional' },
      { key: '2019', label: '2019 Exam Cycle', shortLabel: '2019', subtitle: 'Paper-I held 26 Nov 2019 • Full + Sectional' },
      { key: '2018', label: '2018 Exam Cycle', shortLabel: '2018', subtitle: 'Paper-I held 13 Jan 2019 • Full + Sectional' },
      { key: '2017', label: '2017 Exam Cycle', shortLabel: '2017', subtitle: 'Paper-I held 15 Jun 2017 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (All 8 Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Hindi 21 + English 17 chapter pools across all 8 papers — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-dp-head-constable',
    title: 'SSC Delhi Police Head Constable (Ministerial + AWO/TPO)',
    shortTitle: 'SSC DP Head Constable',
    badge: '303 Tests · Ministerial 23 Shifts + AWO/TPO 6 Shifts (2022)',
    sublabel: 'Ministerial GA/Quant/GI/English/Computer + AWO/TPO GA/Science/Maths/Reasoning/Computer · Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    stages: [
      { key: 'ministerial', label: 'Head Constable (Ministerial)', shortLabel: 'Ministerial', patternInfo: '100 Qs • 100 Marks • 90 Mins • GA 20 • Quant 20 • GI 25 • English 25 (English only) • Computer 10 • +1 / −0.25 • Typing stage follows', years: ['2022','pooled'], modes: ['full','sectional','chapter'] },
      { key: 'awo', label: 'Head Constable (AWO/TPO)', shortLabel: 'AWO/TPO', patternInfo: '100 Qs • 100 Marks • 90 Mins • GA 20 • Science 25 • Maths 25 • Reasoning 20 • Computer 10 • +1 / −0.25 • Dictation/trade stage follows', years: ['2022','pooled'], modes: ['full','sectional','chapter'] },
    ],
    years: [
      { key: '2022', label: '2022 Exam Cycle', shortLabel: '2022', subtitle: 'Ministerial 23 shifts 10–20 Oct + AWO/TPO 6 shifts 27–28 Oct 2022 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (Ministerial + AWO/TPO Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools across Ministerial and AWO/TPO papers — pick Chapter-wise mode' },
    ],
  },
  {
    key: 'ssc-dp-driver',
    title: 'SSC Delhi Police Constable (Driver)',
    shortTitle: 'SSC DP Driver',
    badge: '29 Tests · 3 Shifts (2022)',
    sublabel: 'GA 20 + GI 20 + Numerical 10 + Road Sense & Traffic 50 · Full, Sectional & Chapter-wise Sets',
    forceStageStep: true,
    stages: [
      { key: 'cbe', label: 'Constable (Driver) CBE', shortLabel: 'Driver CBE', patternInfo: '100 Qs • 100 Marks • 90 Mins • GA 20 • GI 20 • Numerical 10 • Road Sense/Traffic 50 • +1 / −0.25 • Driving/trade test follows', years: ['2022','pooled'], modes: ['full','sectional','chapter'] },
    ],
    years: [
      { key: '2022', label: '2022 Exam Cycle', shortLabel: '2022', subtitle: '3 shifts held 21 Oct 2022 • Full + Sectional' },
      { key: 'pooled', label: 'Chapter-wise (All 3 Papers)', shortLabel: 'Chapter-wise Pool', subtitle: 'Chapter pools across all 3 Driver papers — pick Chapter-wise mode' },
    ],
  },
];

export const UPCOMING_SYLLABUS_EXAMS = [
  { examId: 'je_dms_04_2026', title: 'RRB JE & DMS (CEN 04/2026)', tag: 'Syllabus & Practice Quizzes', routeTab: 'rrb-je' },
  { examId: 'rpf_si_constable', title: 'RPF SI & Constable', tag: 'Syllabus & PYQ Practice Sets', routeTab: 'rrb-rpf' },
];

export function resolveSectionKey(test) {
  if (!test) return 'general';
  if (test.stage === 'CBT-2 Part B' || test.category === 'cbt2-part-b') {
    return test.tradeKey || test.tradeType || 'trade';
  }
  if (test.category !== 'sectional' && test.category !== 'chapter-wise') {
    return 'full';
  }
  const id = String(test.id || '').toLowerCase();
  if (id.startsWith('ssc-chsl-tier2-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('computer')) return 'chsl2-computer';
    if (s.includes('english')) return 'chsl2-english';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'chsl2-reasoning';
    if (s.includes('mathematical')) return 'chsl2-maths';
    if (s.includes('general awareness')) return 'chsl2-ga';
    return 'general';
  }
  if (id.startsWith('ssc-chsl-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english')) return 'chsl-english';
    if (s.includes('intelligence')) return 'chsl-reasoning';
    if (s.includes('quantitative')) return 'chsl-maths';
    if (s.includes('general awareness')) return 'chsl-ga';
    return 'general';
  }
  if (id.startsWith('ssc-cgl-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('computer')) return 'cgl-computer';
    if (s.includes('statistics')) return 'cgl-statistics';
    if (s.includes('finance')) return 'cgl-finance';
    if (s.includes('economics')) return 'cgl-economics';
    if (s.includes('english')) return 'cgl-english';
    if (s.includes('reasoning')) return 'cgl-reasoning';
    if (s.includes('mathematical') || s.includes('quantitative')) return 'cgl-maths';
    if (s.includes('general awareness')) return 'cgl-ga';
    return 'general';
  }
  if (id.startsWith('ssc-mts-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('session-i')) return 'mts-session1';
    if (s.includes('session-ii')) return 'mts-session2';
    if (s.includes('english')) return 'mts-english';
    if (s.includes('reasoning') || s.includes('problem solving')) return 'mts-reasoning';
    if (s.includes('numerical') || s.includes('mathematical')) return 'mts-maths';
    if (s.includes('general awareness')) return 'mts-ga';
    return 'general';
  }
  if (id.startsWith('ssc-selection-post-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english')) return 'sp-english';
    if (s.includes('quantitative')) return 'sp-quant';
    if (s.includes('general awareness')) return 'sp-ga';
    if (s.includes('intelligence')) return 'sp-gi';
    return 'general';
  }
  if (id.startsWith('ssc-stenographer-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english')) return 'steno-english';
    if (s.includes('general awareness')) return 'steno-ga';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'steno-reasoning';
    return 'general';
  }
  if (id.startsWith('ssc-je-electrical-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('electrical')) return 'sscje-electrical';
    if (s.includes('general awareness')) return 'sscje-ga';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'sscje-reasoning';
    return 'general';
  }
  if (id.startsWith('ssc-je-mechanical-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('mechanical')) return 'sscje-mechanical';
    if (s.includes('general awareness')) return 'sscje-ga';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'sscje-reasoning';
    return 'general';
  }
  if (id.startsWith('ssc-je-civil-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('civil')) return 'sscje-civil';
    if (s.includes('general awareness')) return 'sscje-ga';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'sscje-reasoning';
    return 'general';
  }
  if (id.startsWith('ssc-dp-hc-') || id.startsWith('ssc-dp-driver-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('road') || s.includes('traffic')) return 'dp-driver-road';
    if (s.includes('science')) return 'dp-hc-science';
    if (s.includes('computer')) return 'dp-hc-computer';
    if (s.includes('english')) return 'dp-hc-english';
    if (s.includes('quantitative') || s.includes('mathematics') || s.includes('numerical')) return 'dp-hc-maths';
    if (s.includes('intelligence') || s.includes('reasoning')) return 'dp-hc-reasoning';
    if (s.includes('awareness')) return 'dp-hc-ga';
    return 'general';
  }
  if (id.startsWith('ssc-jht-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english')) return 'jht-english';
    if (s.includes('hindi')) return 'jht-hindi';
    return 'general';
  }
  if (id.startsWith('ssc-si-dp-capf-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english')) return 'si-english';
    if (s.includes('quantitative')) return 'si-quant';
    if (s.includes('general knowledge') || s.includes('general awareness')) return 'si-ga';
    if (s.includes('reasoning') || s.includes('intelligence')) return 'si-reasoning';
    return 'general';
  }
  if (id.startsWith('ssc-dp-constable-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('computer')) return 'dp-computer';
    if (s.includes('numerical') || s.includes('math')) return 'dp-numerical';
    if (s.includes('reason') || s.includes('intelligence')) return 'dp-reasoning';
    if (s.includes('general knowledge') || s.includes('current affairs') || s.includes('general awareness') || s.includes('gk')) return 'dp-gk';
    return 'general';
  }
  if (id.startsWith('ssc-gd-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('english / hindi')) return 'gd-partd';
    if (s.includes('english')) return 'gd-english';
    if (s.includes('hindi')) return 'gd-hindi';
    if (s.includes('reason') || s.includes('intelligence')) return 'gd-reasoning';
    if (s.includes('general knowledge')) return 'gd-gk';
    if (s.includes('math')) return 'gd-maths';
    return 'general';
  }
  // JE chapter titles can contain other subjects' keywords (e.g. GA
  // "Current Affairs..."); resolve JE strictly from its section.
  if (id.startsWith('rrb-tech1-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('basic science')) return 'bse';
    if (s.includes('computer')) return 'computers';
    if (s.includes('math')) return 'maths';
    if (s.includes('reason') || s.includes('intelligence')) return 'reasoning';
    if (s.includes('general awareness')) return 'ga';
    return 'general';
  }
  if (id.startsWith('rrb-rpf-') || id.startsWith('rrb-je-') || id.startsWith('rrb-groupd-') || id.startsWith('rrb-ntpc-ug-2025-cbt1-chapter-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('math') || s.includes('arithmetic')) return 'maths';
    if (s.includes('reason') || s.includes('intelligence')) return 'reasoning';
    if (s.includes('general awareness')) return 'ga';
    if (s.includes('general abilities')) return 'general-abilities';
    if (s.includes('technical')) return 'technical';
    if (s.includes('science')) return 'science';
  }
  // ALP 2024 CBT-1 chapter titles can contain other subjects' keywords;
  // resolve strictly from its section like JE.
  if (id.includes('-cbt2-') && id.startsWith('rrb-ntpc-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (id.includes('-gk')) return 'gk';
    if (id.includes('-ca')) return 'ca';
    if (s.includes('math') || s.includes('arithmetic')) return 'maths';
    if (s.includes('reason') || s.includes('intelligence')) return 'reasoning';
    if (s.includes('general awareness')) return 'ga';
  }
  if (id.startsWith('rrb-alp-2024-cbt1-')) {
    const s = String(test.sections?.[0] || '').toLowerCase();
    if (s.includes('math') || s.includes('arithmetic')) return 'maths';
    if (s.includes('reason') || s.includes('intelligence')) return 'reasoning';
    if (s.includes('general awareness')) return 'ga';
    if (s.includes('general abilities')) return 'general-abilities';
    if (s.includes('technical')) return 'technical';
    if (s.includes('science')) return 'science';
  }
  const title = String(test.title || '').toLowerCase();
  const sec = String(test.section || test.sections?.[0]?.name || test.sections?.[0] || '').toLowerCase();

  if (id.includes('sec-bse') || title.includes('basic science') || sec.includes('basic science')) return 'bse';
  if (id.includes('maths') || title.includes('mathematics') || sec.includes('math')) return 'maths';
  if (id.includes('reasoning') || title.includes('reasoning') || sec.includes('reason') || sec.includes('intelligence')) return 'reasoning';
  if (id.includes('sec-gk') || id.includes('-gk') || title.includes('gk & general science') || sec.includes('static gk')) return 'gk';
  if (id.includes('sec-ca') || id.includes('-ca') || id.includes('-ca-master-') || title.includes('current affairs') || sec.includes('current affairs')) return 'ca';
  if (id.includes('sec-ga') || id.includes('-ga') || title.includes('general awareness') || sec.includes('general awareness')) return 'ga';
  if (id.includes('science') || title.includes('general science') || sec.includes('science')) return 'science';
  return 'general';
}

export function classifyCatalogTest(test) {
  if (!test) return null;
  const ey = String(test.examYear || '');
  const examName = String(test.exam || '');
  const stage = String(test.stage || '');
  const modeKey = test.category === 'sectional' ? 'sectional' : test.category === 'chapter-wise' ? 'chapter' : 'full';
  const sectionKey = resolveSectionKey(test);
  if (ey === 'ssc-chsl-2025') return { examKey: 'ssc-chsl', yearKey: '2025', cbtKey: 'tier1', modeKey, sectionKey };
  if (ey === 'ssc-chsl-2024') return { examKey: 'ssc-chsl', yearKey: '2024', cbtKey: 'tier1', modeKey, sectionKey };
  if (ey === 'ssc-chsl-2023') return { examKey: 'ssc-chsl', yearKey: '2023', cbtKey: 'tier1', modeKey, sectionKey };
  if (ey === 'ssc-chsl-tier2') return { examKey: 'ssc-chsl', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2024'), cbtKey: 'tier2', modeKey, sectionKey };
  if (ey === 'ssc-cgl-tier1-2026') return { examKey: 'ssc-cgl', yearKey: test.category === 'chapter-wise' ? 'pooled' : '2026', cbtKey: 'tier1', modeKey, sectionKey };
  if (ey === 'ssc-cgl-tier2') {
    const st = stage.toLowerCase();
    const cbtKey = st.includes('paper-iii') ? 'aao' : st.includes('paper-ii') ? 'jso' : 'paper1';
    return { examKey: 'ssc-cgl', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2025'), cbtKey, modeKey, sectionKey };
  }
  if (ey === 'ssc-mts-2025') return { examKey: 'ssc-mts', yearKey: '2025', cbtKey: 'cbt', modeKey, sectionKey };
  if (ey === 'ssc-gd-2026') return { examKey: 'ssc-gd', yearKey: '2026', cbtKey: 'cbt', modeKey, sectionKey };
  if (ey === 'ssc-gd-2025') return { examKey: 'ssc-gd', yearKey: '2025', cbtKey: 'cbt', modeKey, sectionKey };
  if (ey === 'ssc-dp-constable-2025') return { examKey: 'ssc-dp-constable', yearKey: '2025', cbtKey: 'cbe', modeKey, sectionKey };
  if (ey === 'ssc-selection-post-matric') return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'matric', modeKey, sectionKey };
  if (ey === 'ssc-selection-post-hs') return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'hs', modeKey, sectionKey };
  if (ey === 'ssc-selection-post-grad') return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'grad', modeKey, sectionKey };
  if (ey === 'ssc-stenographer') return { examKey: 'ssc-stenographer', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2025'), cbtKey: 'cbe', modeKey, sectionKey };
  if (ey === 'ssc-je-civil-p1') return { examKey: 'ssc-je', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2024'), cbtKey: 'civil-p1', modeKey, sectionKey };
  if (ey === 'ssc-je-civil-p2') return { examKey: 'ssc-je', yearKey: String(test.examCycle || '2024'), cbtKey: 'civil-p2', modeKey, sectionKey };
  if (ey === 'ssc-je-electrical-p1') return { examKey: 'ssc-je', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2024'), cbtKey: 'electrical-p1', modeKey, sectionKey };
  if (ey === 'ssc-je-electrical-p2') return { examKey: 'ssc-je', yearKey: String(test.examCycle || '2024'), cbtKey: 'electrical-p2', modeKey, sectionKey };
  if (ey === 'ssc-je-mechanical-p1') return { examKey: 'ssc-je', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2024'), cbtKey: 'mechanical-p1', modeKey, sectionKey };
  if (ey === 'ssc-je-mechanical-p2') return { examKey: 'ssc-je', yearKey: String(test.examCycle || '2024'), cbtKey: 'mechanical-p2', modeKey, sectionKey };
  if (ey === 'ssc-dp-hc-ministerial') return { examKey: 'ssc-dp-head-constable', yearKey: test.category === 'chapter-wise' ? 'pooled' : '2022', cbtKey: 'ministerial', modeKey, sectionKey };
  if (ey === 'ssc-dp-hc-awo') return { examKey: 'ssc-dp-head-constable', yearKey: test.category === 'chapter-wise' ? 'pooled' : '2022', cbtKey: 'awo', modeKey, sectionKey };
  if (ey === 'ssc-dp-driver') return { examKey: 'ssc-dp-driver', yearKey: test.category === 'chapter-wise' ? 'pooled' : '2022', cbtKey: 'cbe', modeKey, sectionKey };
  if (ey === 'ssc-jht-p1') return { examKey: 'ssc-jht', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2025'), cbtKey: 'paper1', modeKey, sectionKey };
  if (ey === 'ssc-si-p1') return { examKey: 'ssc-si-dp-capf', yearKey: test.category === 'chapter-wise' ? 'pooled' : String(test.examCycle || '2025'), cbtKey: 'paper1', modeKey, sectionKey };
  if (ey === 'ssc-si-p2') return { examKey: 'ssc-si-dp-capf', yearKey: String(test.examCycle || '2024'), cbtKey: 'paper2', modeKey, sectionKey };
  if (ey === 'rpf-2024-si') return { examKey: 'rpf', yearKey: '2024', cbtKey: 'si', modeKey, sectionKey };
  if (ey === 'rpf-2024-constable') return { examKey: 'rpf', yearKey: '2024', cbtKey: 'constable', modeKey, sectionKey };

  // RRB JE 2025 CBT-1 (CEN 05/2025, held Feb 2026) stays in the 2025 cycle.
  if (ey === 'je-2025-cbt1' || String(test.id || '').startsWith('rrb-je-2025-cbt1-')) {
    return { examKey: 'je', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }

  // RRB JE 2024 CBT-2 (CEN 03/2024, branch-wise, held Apr-Jun 2025).
  if (ey === 'je-2024-cbt2' || String(test.id || '').startsWith('rrb-je-2024-cbt2-')) {
    return { examKey: 'je', yearKey: '2024', cbtKey: 'cbt2', modeKey, sectionKey };
  }

  // RRB JE 2024 CBT-1 (CEN 03/2024) — explicit, checked before any generic
  // CBT-1/CBT-2 rules so JE tests never mix into ALP.
  if (ey === 'je-2024-cbt1' || String(test.id || '').startsWith('rrb-je-2024-cbt1-')) {
    return { examKey: 'je', yearKey: '2024', cbtKey: 'cbt1', modeKey, sectionKey };
  }

  // ALP CBT-2 Full Mocks (2026 Pattern) — exam-pattern mocks for the
  // CEN 01/2026 CBT-2 Part A paper; kept in the 2026 cycle under CBT-2
  // Part A, separate from the 2024/2025 previous-paper shifts.
  if (ey === 'alp-2026-cbt2-full-mock' || String(test.id || '').startsWith('rrb-alp-cbt2-full-mock-')) {
    return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt2-a', modeKey, sectionKey };
  }

  // ALP CBT-2 Part B Trade Mocks (2026 Pattern) — qualifying trade mocks
  // for the CEN 01/2026 cycle, under CBT-2 Part B with the trade filter.
  if (ey === 'alp-2026-cbt2-partb-mock' || String(test.id || '').startsWith('rrb-alp-cbt2-partb-')) {
    return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt2-b', modeKey, sectionKey };
  }

  // CEN 01/2024 CBT-1 (held 25-29 Nov 2024) stays in the 2024 cycle.
  if (ey === 'alp-2024-cbt1' || String(test.id || '').startsWith('rrb-alp-2024-cbt1-')) {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt1', modeKey, sectionKey };
  }

  // CEN 01/2024 CBT-2 Part B (15 ITI trades, held May 2025) stays in the
  // 2024 cycle. Checked before Part A: Part B ids share the 2024 prefix.
  if (ey === 'alp-2024-cbt2-part-b' || String(test.id || '').startsWith('rrb-alp-2024-cbt2-partb-')) {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt2-b', modeKey, sectionKey };
  }

  // CEN 01/2024 CBT-2 Part A (held May 2025) stays in the 2024 cycle,
  // separate from the 2025 and 2026 ALP cycles.
  if (ey === 'alp-2024-cbt2' || String(test.id || '').startsWith('rrb-alp-2024-cbt2-')) {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt2-a', modeKey, sectionKey };
  }

  // RRB Group D 2024 (CEN 08/2024, held Nov 2025-Feb 2026) — explicit,
  // checked before the generic Group D branch below, which forces year
  // 2025 and would silently mix the 2024 cycle into 2025.
  // Group D Full Mocks (2026 Pattern) — exam-pattern mocks on the last
  // held Level-1 pattern; checked before the generic Group D branch,
  // which forces year 2025.
  if (ey === 'groupd-2026-full-mock' || String(test.id || '').startsWith('rrb-groupd-full-mock-')) {
    return { examKey: 'groupd', yearKey: '2026', cbtKey: 'level1', modeKey, sectionKey };
  }
  if (ey === 'groupd-2024' || String(test.id || '').startsWith('rrb-groupd-2024-')) {
    return { examKey: 'groupd', yearKey: '2024', cbtKey: 'level1', modeKey, sectionKey };
  }
  if (ey === 'groupd-2025' || examName.includes('Group D')) {
    return { examKey: 'groupd', yearKey: '2025', cbtKey: 'level1', modeKey, sectionKey };
  }
  if (ey === 'tech1-2024' || String(test.id || '').startsWith('rrb-tech1-')) {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr1-cbt', modeKey, sectionKey };
  }
  if (ey === 'tech3-2024' || examName.includes('Technician')) {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr3-cbt', modeKey, sectionKey };
  }
  // NTPC CBT-2 — explicit, before NTPC CBT-1 name checks and generic
  // stage==='CBT-2' (which routes to ALP).
  if (ey === 'ntpc-grad-cbt2-pool') return { examKey: 'ntpc-grad', yearKey: 'chapter-pool', cbtKey: 'cbt2', modeKey, sectionKey };
  if (ey === 'ntpc-ug-cbt2-pool') return { examKey: 'ntpc-ug', yearKey: 'chapter-pool', cbtKey: 'cbt2', modeKey, sectionKey };
  if (ey === 'ntpc-grad-2024-cbt2') return { examKey: 'ntpc-grad', yearKey: '2024', cbtKey: 'cbt2', modeKey, sectionKey };
  if (ey === 'ntpc-grad-2025-cbt2') return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt2', modeKey, sectionKey };
  if (ey === 'ntpc-ug-2024-cbt2') return { examKey: 'ntpc-ug', yearKey: '2024', cbtKey: 'cbt2', modeKey, sectionKey };
  if (ey === 'ntpc-ug-2025-cbt2') return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt2', modeKey, sectionKey };
  // RRB NTPC UG 2025 CBT-1 (CEN 07/2025, held May-Jun 2026) — explicit,
  // before the generic NTPC UG branch which forces the 2024 cycle.
  if (ey === 'ntpc-ug-2025' || String(test.id || '').startsWith('rrb-ntpc-ug-2025-cbt1-')) {
    return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (ey === 'ntpc-ug-2024' || examName.includes('NTPC UG')) {
    return { examKey: 'ntpc-ug', yearKey: '2024', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (ey === 'ntpc-grad-2025' || examName.includes('CEN 06/2025')) {
    return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (ey === 'ntpc-grad-2024' || examName.includes('NTPC Graduate')) {
    return { examKey: 'ntpc-grad', yearKey: '2024', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  if (stage === 'CBT-2 Part B' || ey === 'alp-2025-cbt2-part-b') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-b', modeKey, sectionKey };
  }
  if (stage === 'CBT-2' || ey === 'alp-2025-cbt2') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-a', modeKey, sectionKey };
  }
  if (ey === 'alp-2025-cbt1' || examName === 'RRB ALP 2025') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt1', modeKey, sectionKey };
  }
  return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt1', modeKey, sectionKey };
}

export function buildAnnotatedCatalog(railwayTests = []) {
  return railwayTests.map((t) => ({
    test: t,
    meta: classifyCatalogTest(t),
  }));
}

export function getExamCatalogStats(annotatedTests = []) {
  const stats = {};
  for (const exam of EXAM_CATALOG_DEFS) {
    const examTests = annotatedTests.filter((item) => item.meta?.examKey === exam.key);
    const byYear = {};
    for (const yr of exam.years) {
      const yTests = examTests.filter((item) => item.meta?.yearKey === yr.key);
      byYear[yr.key] = {
        total: yTests.length,
        full: yTests.filter((item) => item.meta?.modeKey === 'full').length,
        sectional: yTests.filter((item) => item.meta?.modeKey === 'sectional').length,
        chapter: yTests.filter((item) => item.meta?.modeKey === 'chapter').length,
      };
    }
    const byStage = {};
    for (const st of exam.stages) {
      const sTests = st.isCbatSimulator ? [] : examTests.filter((item) => item.meta?.cbtKey === st.key);
      byStage[st.key] = {
        total: sTests.length,
        full: sTests.filter((item) => item.meta?.modeKey === 'full').length,
        sectional: sTests.filter((item) => item.meta?.modeKey === 'sectional').length,
        chapter: sTests.filter((item) => item.meta?.modeKey === 'chapter').length,
      };
    }
    stats[exam.key] = {
      total: examTests.length,
      full: examTests.filter((item) => item.meta?.modeKey === 'full').length,
      sectional: examTests.filter((item) => item.meta?.modeKey === 'sectional').length,
      chapter: examTests.filter((item) => item.meta?.modeKey === 'chapter').length,
      byYear,
      byStage,
    };
  }
  return stats;
}

/**
 * Clean deep-link mapping:
 * - null -> Exam Hub (Step 1)
 * - 'alp' -> ALP Stage Boxes (Step 2: CBT-1 | CBT-2 Part A | CBT-2 Part B | CBAT)
 * - 'ntpc-grad' -> NTPC Grad Year Boxes (Step 3: 2025 | 2024 CEN years)
 * - single-stage single-year exams -> Type Boxes (Step 4: Full | Sectional | Subject)
 */
export function mapTrackKeyToNestedState(trackKey) {
  const k = String(trackKey || '').toLowerCase();
  if (!k) {
    return { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'all') {
    return { examKey: 'all', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-grad') {
    return { examKey: 'ntpc-grad', yearKey: null, cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-grad-2025' || k === 'ntpc-grad-2026') {
    return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-grad-2024') {
    return { examKey: 'ntpc-grad', yearKey: '2024', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-grad-cbt2') return { examKey: 'ntpc-grad', yearKey: null, cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-ug-cbt2') return { examKey: 'ntpc-ug', yearKey: null, cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-grad-2024-cbt2') return { examKey: 'ntpc-grad', yearKey: '2024', cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-grad-2025-cbt2') return { examKey: 'ntpc-grad', yearKey: '2025', cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-ug-2024-cbt2') return { examKey: 'ntpc-ug', yearKey: '2024', cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-ug-2025-cbt2') return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'ntpc-ug') {
    return { examKey: 'ntpc-ug', yearKey: null, cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-ug-2025' || k === 'ntpc-ug-2025-cbt1') {
    return { examKey: 'ntpc-ug', yearKey: '2025', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ntpc-ug-2024') {
    return { examKey: 'ntpc-ug', yearKey: '2024', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'groupd-2026-full-mock' || k === 'groupd-2026') {
    return { examKey: 'groupd', yearKey: '2026', cbtKey: 'level1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'groupd-2024') {
    return { examKey: 'groupd', yearKey: '2024', cbtKey: 'level1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'groupd-2025') {
    return { examKey: 'groupd', yearKey: '2025', cbtKey: 'level1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'groupd') {
    // Two cycles now (2025 CEN 09/2025, 2024 CEN 08/2024): show the year
    // step instead of silently landing in 2025.
    return { examKey: 'groupd', yearKey: null, cbtKey: 'level1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'tech1' || k === 'tech1-2024' || k === 'technician-grade1') {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr1-cbt', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'tech3' || k === 'tech3-2024') {
    return { examKey: 'tech3', yearKey: '2024', cbtKey: 'gr3-cbt', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'alp-2024-cbt1') {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'alp-2024-cbt2-part-b' || k === 'alp-2024-part-b') {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt2-b', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'cbt2-part-b' || k === 'alp-cbt2-b' || k === 'alp-2025-cbt2-part-b') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-b', modeKey: 'full', sectionKey: null, tradeKey: null };
  }
  if (k === 'alp-2024-cbt2' || k === 'alp-2024') {
    return { examKey: 'alp', yearKey: '2024', cbtKey: 'cbt2-a', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'cbt2' || k === 'alp-cbt2-a' || k === 'alp-2025-cbt2') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt2-a', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'cbat' || k === 'alp-cbat') {
    return { examKey: 'alp', yearKey: 'all', cbtKey: 'cbat', modeKey: 'cbat', sectionKey: null, tradeKey: null };
  }
  if (k === '2025' || k === 'alp-2025' || k === 'alp-2025-cbt1') {
    return { examKey: 'alp', yearKey: '2025', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === '2026' || k === 'alp-2026' || k === 'alp-2026-cbt1') {
    return { examKey: 'alp', yearKey: '2026', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'je-2025' || k === 'je-2025-cbt1') {
    return { examKey: 'je', yearKey: '2025', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'rpf-2024-si' || k === 'rpf-si') return { examKey: 'rpf', yearKey: '2024', cbtKey: 'si', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'rpf-2024-constable' || k === 'rpf-constable') return { examKey: 'rpf', yearKey: '2024', cbtKey: 'constable', modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'rpf' || k === 'rpf-2024') return { examKey: 'rpf', yearKey: '2024', cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  if (k === 'je-2024-cbt2') {
    return { examKey: 'je', yearKey: '2024', cbtKey: 'cbt2', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'je-2024' || k === 'je-2024-cbt1') {
    return { examKey: 'je', yearKey: '2024', cbtKey: 'cbt1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'je' || k === 'rrb-je') {
    return { examKey: 'je', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'alp') {
    return { examKey: 'alp', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-chsl-tier2-2025' || k === 'chsl-tier2-2025' || k === 'ssc-chsl-2025-tier2') {
    return { examKey: 'ssc-chsl', yearKey: '2025', cbtKey: 'tier2', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-chsl-tier2' || k === 'chsl-tier2' || k === 'ssc-chsl-tier-2') {
    return { examKey: 'ssc-chsl', yearKey: '2024', cbtKey: 'tier2', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-chsl-typing' || k === 'chsl-typing') {
    return { examKey: 'ssc-chsl', yearKey: null, cbtKey: 'typing', modeKey: 'dest', sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-chsl' || k === 'ssc-chsl-2025' || k === 'ssc-chsl-2024' || k === 'ssc-chsl-2023' || k === 'sscchsl' || k === 'chsl') {
    return { examKey: 'ssc-chsl', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-cgl-tier1' || k === 'ssc-cgl-tier-1' || k === 'cgl-tier1') {
    return { examKey: 'ssc-cgl', yearKey: '2026', cbtKey: 'tier1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-cgl' || k === 'ssc-cgl-tier2' || k === 'ssccgl' || k === 'cgl') {
    return { examKey: 'ssc-cgl', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-cgl-dest' || k === 'cgl-dest') {
    return { examKey: 'ssc-cgl', yearKey: null, cbtKey: 'dest', modeKey: 'dest', sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-mts' || k === 'ssc-mts-2025' || k === 'sscmts') {
    return { examKey: 'ssc-mts', yearKey: '2025', cbtKey: 'cbt', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-dp-constable' || k === 'ssc-dp-constable-2025' || k === 'ssc-delhi-police-constable' || k === 'delhi-police-constable' || k === 'sscdp') {
    return { examKey: 'ssc-dp-constable', yearKey: '2025', cbtKey: 'cbe', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-selection-post-matric' || k === 'selection-post-matric') {
    return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'matric', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-selection-post-hs' || k === 'ssc-selection-post-higher-secondary' || k === 'selection-post-hs') {
    return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'hs', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-selection-post-grad' || k === 'ssc-selection-post-graduation' || k === 'selection-post-grad') {
    return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: 'grad', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-stenographer' || k === 'stenographer' || k === 'ssc-steno') {
    return { examKey: 'ssc-stenographer', yearKey: null, cbtKey: 'cbe', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-dp-head-constable' || k === 'ssc-delhi-police-head-constable' || k === 'dp-head-constable' || k === 'ssc-dp-hc') {
    return { examKey: 'ssc-dp-head-constable', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-dp-driver' || k === 'ssc-delhi-police-driver' || k === 'dp-driver') {
    return { examKey: 'ssc-dp-driver', yearKey: null, cbtKey: 'cbe', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-jht' || k === 'jht' || k === 'ssc-hindi-translator') {
    return { examKey: 'ssc-jht', yearKey: null, cbtKey: 'paper1', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-si-dp-capf' || k === 'ssc-si' || k === 'ssc-cpo' || k === 'ssc-cpo-si' || k === 'si-delhi-police') {
    return { examKey: 'ssc-si-dp-capf', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-je' || k === 'ssc-je-civil' || k === 'sscje') {
    return { examKey: 'ssc-je', yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-selection-post' || k === 'selection-post' || k === 'sscsp') {
    return { examKey: 'ssc-selection-post', yearKey: '2025', cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-gd-2025') {
    return { examKey: 'ssc-gd', yearKey: '2025', cbtKey: 'cbt', modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (k === 'ssc-gd' || k === 'ssc-gd-2026' || k === 'sscgd') {
    return { examKey: 'ssc-gd', yearKey: '2026', cbtKey: 'cbt', modeKey: null, sectionKey: null, tradeKey: null };
  }
  return { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
}

export function getInitialSelectionForExam(examKey) {
  return mapTrackKeyToNestedState(examKey);
}

/**
 * Normalize selection WITHOUT auto-collapsing null drilldown levels, so every
 * box step (Exam -> Stage -> Year -> Type -> Subject/Trade -> Tests) works
 * cleanly with the browser URL & Back button.
 */
export function normalizeSelection(raw) {
  if (!raw || !raw.examKey) {
    return { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }
  if (raw.examKey === 'all') {
    return {
      examKey: 'all',
      yearKey: raw.yearKey || null,
      cbtKey: raw.cbtKey || null,
      modeKey: raw.modeKey || null,
      sectionKey: raw.sectionKey || null,
      tradeKey: raw.tradeKey || null,
    };
  }

  // Raw ?exam=tech1 bypasses mapTrackKeyToNestedState; normalize the alias.
  if (raw.examKey === 'tech1' || raw.examKey === 'tech1-2024') {
    raw = { ...raw, examKey: 'tech3', cbtKey: raw.cbtKey || 'gr1-cbt', yearKey: raw.yearKey || '2024' };
  }
  let def = EXAM_CATALOG_DEFS.find((e) => e.key === raw.examKey);
  if (!def) {
    // Deep-link aliases (e.g. ?exam=ssc-chsl-tier2) bypass
    // mapTrackKeyToNestedState when they arrive as a raw examKey.
    const mapped = mapTrackKeyToNestedState(raw.examKey);
    if (mapped.examKey) {
      raw = {
        ...mapped,
        yearKey: raw.yearKey || mapped.yearKey,
        cbtKey: raw.cbtKey || mapped.cbtKey,
        modeKey: raw.modeKey || mapped.modeKey,
        sectionKey: raw.sectionKey || mapped.sectionKey,
        tradeKey: raw.tradeKey || mapped.tradeKey,
      };
      def = EXAM_CATALOG_DEFS.find((e) => e.key === raw.examKey);
    }
  }
  if (!def) {
    return { examKey: null, yearKey: null, cbtKey: null, modeKey: null, sectionKey: null, tradeKey: null };
  }

  // Stage: keep null if exam has >1 stage (so ALP shows Stage Boxes first!),
  // or auto-resolve the single stage for 1-stage exams.
  let cbtKey = raw.cbtKey || null;
  if (cbtKey && cbtKey !== 'all' && !def.stages.some((s) => s.key === cbtKey)) {
    cbtKey = null;
  }
  if (!cbtKey && def.stages.length === 1 && !def.forceStageStep) {
    cbtKey = def.stages[0].key;
  }

  const stageObj = cbtKey && cbtKey !== 'all' ? def.stages.find((s) => s.key === cbtKey) : null;

  // Year: normalize legacy params, auto-fill ONLY if this exam has 1 year
  let yearKey = raw.yearKey || null;
  // Group D year 2026 is the Full Mocks (2026 Pattern) series — keep it.
  // Only the legacy 'all' param falls back to the 2025 cycle.
  if (def.key === 'groupd' && yearKey === 'all') yearKey = '2025';
  if (def.key === 'tech3' && yearKey === 'all') yearKey = '2024';

  if (yearKey && yearKey !== 'all' && !def.years.some((y) => y.key === yearKey)) {
    yearKey = null;
  }
  if (cbtKey === 'cbt2-b' && yearKey && !['2024', '2025', '2026'].includes(yearKey)) {
    // No All-Years combined Part B: years/trades must never mix.
    yearKey = null;
  }
  if (def.key === 'je' && cbtKey === 'cbt2' && yearKey && yearKey !== '2024') {
    yearKey = null;
  }
  if (cbtKey === 'cbt2-a' && yearKey && !['2026', '2024', '2025'].includes(yearKey)) {
    yearKey = null;
  }
  if (!yearKey && def.years.length === 1 && !def.forceYearStep) {
    yearKey = def.years[0].key;
  }

  // Mode
  let modeKey = raw.modeKey || null;
  if (stageObj?.isDestTool) {
    modeKey = 'dest';
  } else if (stageObj?.isCbatSimulator) {
    modeKey = 'cbat';
  } else if (modeKey && !['all', 'full', 'sectional', 'chapter', 'subject', 'cbat'].includes(modeKey)) {
    modeKey = null;
  }

  return {
    examKey: def.key,
    cbtKey,
    yearKey,
    modeKey,
    sectionKey: ((!stageObj?.isTradeStage || stageObj?.branchStage) && (modeKey === 'sectional' || modeKey === 'chapter' || modeKey === 'all')) ? raw.sectionKey || null : null,
    tradeKey: (stageObj?.isTradeStage || stageObj?.branchStage || cbtKey === 'cbt2-b') ? raw.tradeKey || null : null,
  };
}
