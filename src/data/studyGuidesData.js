import { RAILWAY_SYLLABUS } from './railwaySyllabusData.js';
import { CHEATSHEETS_DATA } from './cheatsheetsData.js';
import { MATHS_CHAPTER_CATALOG } from './maths/mathsCatalog.js';
import { CH1_NUMBER_SYSTEM_DATA } from './maths/ch1NumberSystemData.js';
import { CH2_PERCENTAGE_DATA } from './maths/ch2PercentageData.js';
import { CH3_PROFIT_LOSS_DATA } from './maths/ch3ProfitLossData.js';
import { CH4_SI_CI_DATA } from './maths/ch4SiCiData.js';
import { NCERT_CHAPTER_CATALOG } from './ncert/ncertCatalog.js';
import { RRB_ZONES, SHIFT_DIFFICULTY_LEVELS } from '../utils/cutoffCalculator.js';

export function cleanMathMarkupToReadable(text = '') {
  return String(text || '')
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\dfrac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\implies/g, '⇒')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\to/g, '→')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\%/g, '%')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function examById(id) {
  return RAILWAY_SYLLABUS.find((e) => e.id === id);
}

function buildExamGuideSections(examIds = []) {
  const sections = [];
  for (const id of examIds) {
    const ex = examById(id);
    if (!ex) continue;

    sections.push({
      heading: `${ex.name} — Vacancies, Eligibility & Pay Scale`,
      paragraphs: [
        `${ex.notificationNo || 'Official Railway Notification'}: Total ${ex.totalVacancies}.`,
        `Pay Scale: ${ex.payScale} | Age Limit: ${ex.ageLimit}.`,
        `Required Qualification: ${ex.qualification}`,
        ex.meritFormula ? `Final Selection Formula: ${ex.meritFormula}` : '',
        ex.medicalStandard ? `Medical Vision Standard: ${ex.medicalStandard}` : '',
      ].filter(Boolean),
      table: ex.stages?.length
        ? {
            headers: ['Selection Stage', 'Duration', 'Questions / Marks', 'Marking & Qualifying Rule'],
            rows: ex.stages.map((st) => [
              st.stageName,
              st.duration || '-',
              `${st.totalQuestions || '-'} Qs / ${st.totalMarks || '-'} Marks`,
              `${st.marking || ''} (${st.passPercentage || 'As per RRB norms'})`,
            ]),
          }
        : null,
    });

    if (ex.stages?.[0]?.table?.length) {
      sections.push({
        heading: `${ex.shortName || ex.name} — CBT Subject-Wise Question Distribution`,
        paragraphs: [
          `Official CBT subject breakup and section weightage for ${ex.name} candidates:`,
        ],
        table: {
          headers: ['Subject / Section', 'Questions', 'Marks'],
          rows: ex.stages[0].table.map((r) => [r.subject, String(r.questions), String(r.marks)]),
        },
      });
    }

    if (ex.medicalBreakdown?.length) {
      sections.push({
        heading: `${ex.shortName} Medical Vision & Document Rules`,
        paragraphs: ['Candidate fitness verification parameters checked during RRB Medical Examination:'],
        table: {
          headers: ['Medical Parameter', 'Official Standard'],
          rows: ex.medicalBreakdown.map((m) => [m.param, m.detail]),
        },
      });
    }

    if (ex.cbatDetails?.batteries?.length) {
      sections.push({
        heading: `${ex.shortName} CBAT (Psycho Aptitude) — 5 Mandatory Test Batteries`,
        paragraphs: [
          `Shortlist Ratio: ${ex.cbatDetails.ratio}. Qualifying Criterion: ${ex.cbatDetails.qualifyingCriteria}. Languages: ${ex.cbatDetails.languages} (${ex.cbatDetails.negativeMarking}).`,
        ],
        bullets: ex.cbatDetails.batteries.map((b) => `${b.name}: ${b.desc}`),
      });
    }

    if (ex.subjectBreakdown?.length) {
      sections.push({
        heading: `${ex.shortName} Complete Topic-Wise Syllabus Breakdown`,
        paragraphs: [`Subject-wise detailed syllabus topics covered in ${ex.name}:`],
        bullets: ex.subjectBreakdown.map(
          (sb) => `${sb.subject}: ${(sb.topics || []).join(' • ')}`
        ),
      });
    }
  }
  return sections;
}

function buildCheatsheetSections(keys = []) {
  const sections = [];
  for (const key of keys) {
    const groups = CHEATSHEETS_DATA[key] || [];
    for (const grp of groups) {
      sections.push({
        heading: `[${key.toUpperCase()}] ${grp.topic}`,
        paragraphs: [`Category: ${grp.category}. Essential high-yield formulas and memory shortcuts for Railway CBT numericals:`],
        table: {
          headers: ['Concept / Rule', 'Formula / Expression', 'Exam Note / Usage'],
          rows: (grp.formulas || []).map((f) => [f.name, f.formula, f.desc || '-']),
        },
        callout: grp.examTip ? `Golden Exam Tip: ${grp.examTip}` : '',
      });
    }
  }
  return sections;
}

function buildMathsMasterySections() {
  const chDataList = [
    { ch: 1, label: 'Chapter 1: Number System, Divisibility & VBODMAS', data: CH1_NUMBER_SYSTEM_DATA },
    { ch: 2, label: 'Chapter 2: Percentage (Fraction Bridge & AB Rule)', data: CH2_PERCENTAGE_DATA },
    { ch: 3, label: 'Chapter 3: Profit, Loss & Discount', data: CH3_PROFIT_LOSS_DATA },
    { ch: 4, label: 'Chapter 4: Simple & Compound Interest (CI & SI)', data: CH4_SI_CI_DATA },
  ];

  const sections = [
    {
      heading: '13-Chapter Railway Mathematics Mastery Curriculum Overview',
      paragraphs: [
        'Our Zero-to-Topper Railway Maths Mastery curriculum covers all core Arithmetic, Number System, and Advance Maths chapters asked in RRB ALP, NTPC, Group D, Technician & RPF exams:',
      ],
      table: {
        headers: ['Ch #', 'Chapter Name', 'Track', 'Status'],
        rows: MATHS_CHAPTER_CATALOG.map((c) => [
          `Ch ${c.chapterNumber}`,
          c.taxonomyChapterName || c.title?.en || c.id,
          c.trackId,
          c.status === 'live' ? 'LIVE (Interactive Labs + Solved PYQs)' : 'Upcoming Roadmap',
        ]),
      },
    },
  ];

  for (const item of chDataList) {
    const rev = item.data?.quickRevision60Sec || [];
    const traps = item.data?.trapAlerts || [];
    sections.push({
      heading: `${item.label} — 60-Second Revision & RRB Trap Alerts`,
      paragraphs: [
        item.data?.hero?.caption?.hi || item.data?.hero?.caption?.en || '',
        ...rev.map(
          (r) =>
            `${r.title?.hi || r.title?.en}: ${cleanMathMarkupToReadable(r.points?.hi || r.points?.en || '')}`
        ),
      ].filter(Boolean),
      bullets: traps.map(
        (t) => `RRB Trap — ${t.title?.hi || t.title?.en}: ${cleanMathMarkupToReadable(t.detail?.hi || t.detail?.en || '')}`
      ),
    });
  }
  return sections;
}

function buildNcertScienceSections() {
  const class9 = NCERT_CHAPTER_CATALOG.filter((c) => c.classId === 'class9');
  const class10 = NCERT_CHAPTER_CATALOG.filter((c) => c.classId === 'class10');

  const toRows = (arr) =>
    arr.map((ch) => [
      `Ch ${ch.chapterNumber} (${String(ch.subjectId || '').toUpperCase()})`,
      `${ch.title?.en || ''} / ${ch.title?.hi || ''}`,
      ch.tagline?.en || '-',
      `${ch.pyqHits || 0}+ PYQs • ${ch.activitiesCount || 0} Labs`,
    ]);

  return [
    {
      heading: 'Why NCERT Class 9 & 10 Science Decides Railway CBT Selection',
      paragraphs: [
        'In RRB Group D (25 Science marks), RRB Technician Grade III (39–40 Science marks), and RRB ALP CBT-1 (20 Science marks), the vast majority of Physics, Chemistry, and Life Sciences questions come directly from Class 9 and Class 10 NCERT textbooks, activity boxes, pH/formula tables, and numericals.',
        `RailwayPrep PRO covers all ${NCERT_CHAPTER_CATALOG.length} chapters (${class9.length} chapters in Class 9 and ${class10.length} chapters in Class 10) with bilingual English + हिंदी explanations, vector diagrams, interactive SVG science labs, and official Railway PYQ hotspots.`,
      ],
    },
    {
      heading: `Class 9th NCERT Science Complete Blueprint (${class9.length} Chapters)`,
      paragraphs: ['Complete Class 9 Biology, Chemistry, and Physics syllabus index for Railway preparation:'],
      table: {
        headers: ['Chapter', 'Bilingual Chapter Title', 'Key Study Highlights', 'Coverage'],
        rows: toRows(class9),
      },
    },
    {
      heading: `Class 10th NCERT Science Complete Blueprint (${class10.length} Chapters)`,
      paragraphs: ['Complete Class 10 Biology, Chemistry, and Physics high-weightage Railway chapters:'],
      table: {
        headers: ['Chapter', 'Bilingual Chapter Title', 'Key Study Highlights', 'Coverage'],
        rows: toRows(class10),
      },
    },
  ];
}

function buildZoneCutoffSections() {
  return [
    {
      heading: 'How RRB Regional Zone Selection & Normalization Affect Cutoff',
      paragraphs: [
        'Every Railway Recruitment Board (RRB) announces zone-wise vacancies and competition varies significantly across regions. Selecting a zone carefully and tracking tough-vs-easy shift normalization ensures a realistic target score during mock test preparation.',
        'Important Official Note: While merit cutoffs depend on zone competition and shift normalization, qualifying benchmarks like RRB ALP CBT-2 Part B (ITI Trade Test) require a flat mandatory 35% marks across all categories and all zones without relaxation.',
      ],
      table: {
        headers: ['RRB Code', 'RRB Regional Zone', 'Competition Tier', 'Historical Raw Safe Benchmark'],
        rows: RRB_ZONES.map((z) => [
          z.code,
          z.name,
          z.competition,
          `${z.expectedCutoff}+ Normalized Marks Estimate`,
        ]),
      },
    },
    {
      heading: 'CBT Shift Difficulty & Negative Marking Rules (+1 / -0.33)',
      paragraphs: [
        'Across RRB ALP, NTPC, Group D, and Technician CBTs, every correct response awards +1 mark while each wrong answer deducts 1/3rd (-0.33) marks. Guessing blindly destroys accuracy and lowers normalized percentile.',
      ],
      table: {
        headers: ['Shift Difficulty Level', 'Expected Percentile Normalization Swing', 'Recommended Accuracy Strategy'],
        rows: SHIFT_DIFFICULTY_LEVELS.map((s) => [
          s.label,
          s.badge,
          s.id === 'tough'
            ? 'Prioritize 90%+ accuracy; avoid negative-mark traps on tricky questions.'
            : s.id === 'moderate'
            ? 'Balance speed (75–85% attempts) with zero silly mistakes using Mistake Notebook.'
            : 'Target high speed + clean 92%+ accuracy to stay ahead of easy-shift competition.',
        ]),
      },
      callout: 'Track your category-calibrated cutoff (UR, OBC, EWS, SC, ST) immediately after every test inside our Rank & Cutoff Predictor tool.',
    },
  ];
}

let _CACHED_GUIDES = null;

export function getAllStudyGuides() {
  if (_CACHED_GUIDES) return _CACHED_GUIDES;
  _CACHED_GUIDES = [
    {
      slug: 'rrb-alp-syllabus-medical-cbat',
      routeKey: 'guides/rrb-alp-syllabus-medical-cbat',
      path: '/guides/rrb-alp-syllabus-medical-cbat',
      category: 'Exam Blueprint',
      readTime: '7 Min Read',
      updatedAt: 'December 2026',
      title: 'RRB ALP 2026 Syllabus, 11,127 Vacancies, A-1 Medical & CBAT Psycho Guide',
      description:
        'Complete official breakdown of RRB ALP CEN 01/2026: 11,127 vacancies, CBT-1 & CBT-2 Part A/B pattern, 35% trade passing rule, A-1 eye medical standards, and 5 CBAT psycho batteries.',
      keywords:
        'RRB ALP 2026 syllabus, CEN 01/2026 vacancies, ALP A1 medical standard Annexure VIII, ALP CBAT 5 batteries, ALP CBT 2 merit formula',
      ctaAction: { label: 'Start Free ALP Shift-1 CBT Mock', tab: 'mock-tests', search: '?exam=alp' },
      secondaryAction: { label: 'Practice ALP Topic PYQs', tab: 'pyq-explorer' },
      sections: buildExamGuideSections(['rrb-alp']),
    },
    {
      slug: 'rrb-ntpc-ug-graduate-exam-guide',
      routeKey: 'guides/rrb-ntpc-ug-graduate-exam-guide',
      path: '/guides/rrb-ntpc-ug-graduate-exam-guide',
      category: 'Exam Blueprint',
      readTime: '6 Min Read',
      updatedAt: 'December 2026',
      title: 'RRB NTPC UG, Graduate Level & Station Master 2026 Exam Pattern & Syllabus Guide',
      description:
        'Detailed syllabus, CBT-1 & CBT-2 question distribution, medical standards (A-2/A-3/B-2), and post-wise vacancies for RRB NTPC UG CEN 07/2026, NTPC Graduate CEN 06/2026 & Station Master CEN 08/2026.',
      keywords:
        'RRB NTPC UG 2026 syllabus, NTPC Graduate CEN 06/2026, Station Master CEN 08/2026 pattern, NTPC CBT 1 CBT 2 marks',
      ctaAction: { label: 'Open 57 NTPC UG Free & Official Shifts', tab: 'mock-tests', search: '?exam=ntpc-ug' },
      secondaryAction: { label: 'Practice NTPC PYQs', tab: 'pyq-explorer' },
      sections: buildExamGuideSections(['rrb-ntpc-ug', 'rrb-ntpc-grad', 'rrb-station-master']),
    },
    {
      slug: 'rrb-group-d-level1-rpf-guide',
      routeKey: 'guides/rrb-group-d-level1-rpf-guide',
      path: '/guides/rrb-group-d-level1-rpf-guide',
      category: 'Exam Blueprint',
      readTime: '5 Min Read',
      updatedAt: 'December 2026',
      title: 'RRB Group D Level-1 (22,195 Posts) & RPF SI/Constable Complete Syllabus Guide',
      description:
        'Complete CBT pattern, negative marking rules, Science 25 / Maths 25 / Reasoning 30 / GA 20 weightage, medical standards & syllabus for RRB Group D CEN 09/2025 & RPF recruitment.',
      keywords:
        'RRB Group D 22195 vacancy syllabus, CEN 09/2025 exam pattern, RPF SI constable syllabus, Group D CBT science weightage',
      ctaAction: { label: 'Attempt 48 Group D Shift Papers', tab: 'mock-tests', search: '?exam=groupd' },
      secondaryAction: { label: 'NCERT Science Visual Labs', tab: 'super-coaching' },
      sections: buildExamGuideSections(['rrb-group-d', 'rpf-si-constable']),
    },
    {
      slug: 'rrb-technician-je-exam-guide',
      routeKey: 'guides/rrb-technician-je-exam-guide',
      path: '/guides/rrb-technician-je-exam-guide',
      category: 'Exam Blueprint',
      readTime: '6 Min Read',
      updatedAt: 'December 2026',
      title: 'RRB Technician Grade I/III (6,557 Posts) & RRB JE CEN 04/2026 Complete Guide',
      description:
        'Updated exam pattern, CBT marks distribution, Basic Science/Engineering & technical trade syllabus for RRB Technician CEN 02/2026 and Junior Engineer CEN 04/2026.',
      keywords:
        'RRB Technician Grade 3 syllabus, CEN 02/2026 6557 posts, RRB JE CEN 04/2026 CBT 1 CBT 2 pattern',
      ctaAction: { label: 'Practice 23 Technician Gr-III Shifts', tab: 'mock-tests', search: '?exam=tech3' },
      secondaryAction: { label: 'Explore Full Syllabus View', tab: 'syllabus' },
      sections: buildExamGuideSections(['rrb-technician', 'rrb-je']),
    },
    {
      slug: 'physics-chemistry-railway-formulas',
      routeKey: 'guides/physics-chemistry-railway-formulas',
      path: '/guides/physics-chemistry-railway-formulas',
      category: 'Formulas & Notes',
      readTime: '6 Min Read',
      updatedAt: 'December 2026',
      title: 'Railway CBT Physics & Chemistry All-in-One Bilingual Formula Handbook',
      description:
        'Complete last-minute revision formulas for Railway Physics (Motion, Work-Energy, Electricity, Mirror/Lens Optics) and Chemistry (Common Salts, pH Scale & Reactivity Series) in Hindi + English.',
      keywords:
        'Railway Physics formulas Hindi English, Ohm law resistivity numericals RRB, Chemistry pH values washing soda POP, Reactivity series trick',
      ctaAction: { label: 'Open Interactive Science Notes Hub', tab: 'super-coaching' },
      secondaryAction: { label: 'Practice Science Topic PYQs', tab: 'pyq-explorer' },
      sections: buildCheatsheetSections(['physics', 'chemistry']),
    },
    {
      slug: 'maths-reasoning-railway-formulas',
      routeKey: 'guides/maths-reasoning-railway-formulas',
      path: '/guides/maths-reasoning-railway-formulas',
      category: 'Formulas & Notes',
      readTime: '6 Min Read',
      updatedAt: 'December 2026',
      title: 'Railway Maths & Reasoning Rapid Formula Sheet (Trains, CI-SI, Trig, Clock & Dice)',
      description:
        'High-speed Railway CBT shortcuts for Trains & Relative Speed, 2-Yr/3-Yr CI-SI Difference, Trigonometry Value Table, 2D/3D Mensuration, Clock Angle/Mirror Tricks & Dice Rules.',
      keywords:
        'Railway maths formulas PDF online, CI SI difference formula 3 years RRB, Trigonometry table tricks, Clock mirror water image reasoning trick',
      ctaAction: { label: 'Practice Maths & Reasoning Mocks', tab: 'mock-tests' },
      secondaryAction: { label: 'Open Maths Smart Board Ch 1–4', tab: 'super-coaching' },
      sections: buildCheatsheetSections(['maths', 'reasoning']),
    },
    {
      slug: 'maths-mastery-ch1-ch4-shortcuts',
      routeKey: 'guides/maths-mastery-ch1-ch4-shortcuts',
      path: '/guides/maths-mastery-ch1-ch4-shortcuts',
      category: 'Maths Mastery',
      readTime: '8 Min Read',
      updatedAt: 'December 2026',
      title: 'Railway Maths Mastery (Chapters 1–4): Number System, Percentage, Profit-Loss & SI/CI Guide',
      description:
        '60-second revision rules and RRB CBT trap alerts covering Co-Prime Divisibility (72/88/99), C9 Check, Fraction Bridge, AB Rule, Profit-Loss Multipliers & Compound Interest Shortcuts.',
      keywords:
        'Number system divisibility 72 88 C9 trick, Percentage AB rule fraction bridge, Profit loss discount RRB shortcuts, CI SI installments tricks',
      ctaAction: { label: 'Open Full Maths Mastery Studio (Ch 1–4)', tab: 'super-coaching' },
      secondaryAction: { label: 'Solve Maths PYQs by Topic', tab: 'pyq-explorer' },
      sections: buildMathsMasterySections(),
    },
    {
      slug: 'ncert-class-9-10-science-blueprint',
      routeKey: 'guides/ncert-class-9-10-science-blueprint',
      path: '/guides/ncert-class-9-10-science-blueprint',
      category: 'NCERT Science',
      readTime: '7 Min Read',
      updatedAt: 'December 2026',
      title: 'NCERT Class 9 & 10 Complete 26-Chapter Railway General Science Revision Blueprint',
      description:
        'Full chapter-by-chapter study roadmap across all 26 Class 9 & Class 10 NCERT Physics, Chemistry, and Biology chapters mapped to verified RRB ALP, Group D & Technician PYQ hotspots.',
      keywords:
        'NCERT class 9 10 science railway syllabus, 26 science chapters RRB Group D, NCERT physics chemistry biology notes bilingual',
      ctaAction: { label: 'Launch Interactive 26 NCERT Pro Labs', tab: 'super-coaching' },
      secondaryAction: { label: 'Start Science Mock Test', tab: 'mock-tests' },
      sections: buildNcertScienceSections(),
    },
    {
      slug: '21-rrb-zones-expected-cutoff-guide',
      routeKey: 'guides/21-rrb-zones-expected-cutoff-guide',
      path: '/guides/21-rrb-zones-expected-cutoff-guide',
      category: 'Cutoff & Strategy',
      readTime: '5 Min Read',
      updatedAt: 'December 2026',
      title: 'RRB Zone-Wise Expected Cutoff Benchmarks, Normalization & Safe Score Guide',
      description:
        'Compare competition tiers across major RRBs (Prayagraj, Chandigarh, Patna, Ajmer, Kolkata, Secunderabad, Mumbai, Bilaspur, Guwahati), shift normalization impact & Part-B 35% qualifying rules.',
      keywords:
        'RRB zone wise expected cutoff 2026, Prayagraj Chandigarh Patna RRB safe score, Shift difficulty normalization Railway CBT',
      ctaAction: { label: 'Open Live Cutoff & Score Calculator', tab: 'tools' },
      secondaryAction: { label: 'Practice Free Shift-1 Mock', tab: 'mock-tests' },
      sections: buildZoneCutoffSections(),
    },
  ];
  return _CACHED_GUIDES;
}

export function getStudyGuideBySlug(slug = '') {
  const clean = String(slug || '').replace(/^guides\//i, '').trim().toLowerCase();
  return getAllStudyGuides().find((g) => g.slug === clean) || null;
}
