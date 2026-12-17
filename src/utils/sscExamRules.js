// All SSC exams answer-key rules — config-driven.
// GD, MTS, CGL, CHSL, Stenographer, JE, Selection Post, Delhi Police
// Constable / Head Constable / SI-CAPF (CPO), JHT, Scientific Assistant IMD.
// Rules verified 2026-12-12 from official SSC notices (see
// rea-analysis/exam-patterns/REPORT.md). Do not hard-code by exam name in UI.
import { parseRrbAnswerKey } from './answerKeyParser.js';

export const SSC_STATES = [
  ['AN','Andaman & Nicobar'],['AP','Andhra Pradesh'],['AR','Arunachal Pradesh'],['AS','Assam'],
  ['BR','Bihar'],['CH','Chandigarh'],['CT','Chhattisgarh'],['DL','Delhi'],['GA','Goa'],
  ['GJ','Gujarat'],['HR','Haryana'],['HP','Himachal Pradesh'],['JK','Jammu & Kashmir'],
  ['JH','Jharkhand'],['KA','Karnataka'],['KL','Kerala'],['LA','Ladakh'],['LD','Lakshadweep'],
  ['MP','Madhya Pradesh'],['MH','Maharashtra'],['MN','Manipur'],['ML','Meghalaya'],
  ['MZ','Mizoram'],['NL','Nagaland'],['OD','Odisha'],['PY','Puducherry'],['PB','Punjab'],
  ['RJ','Rajasthan'],['SK','Sikkim'],['TN','Tamil Nadu'],['TS','Telangana'],['TR','Tripura'],
  ['UP','Uttar Pradesh'],['UK','Uttarakhand'],['WB','West Bengal'],
].map(([code, name]) => ({ code, name }));

export const SSC_CATEGORIES = ['UR', 'OBC', 'EWS', 'SC', 'ST', 'ESM', 'PwBD'];

// Minimum qualifying % by category (SSC standard floor, not the cutoff).
export function qualifyingPct(category = 'UR') {
  if (category === 'UR') return 30;
  if (category === 'OBC' || category === 'EWS') return 25;
  return 20;
}

export const SSC_EXAMS = {
  'ssc-gd': {
    id: 'ssc-gd', preset: 'ssc-gd-2026', label: 'SSC GD Constable',
    route: '/tools/ssc-gd-answer-key-calculator',
    totalQuestions: 80, meritMaxMarks: 160, objectionFee: 50,
    cutoffBasis: 'State/UT × Area (General/Border/Naxal) × Gender × Category',
    cutoffNote: 'SSC GD cutoff is decided state-wise (domicile), separately for area, gender and category. There is no All-India cutoff except SSF.',
    fields: ['state', 'area', 'gender', 'category', 'ncc'],
    sections: [
      { match: /reasoning|intelligence|part\s*-?\s*a/i, name: 'Part A — General Intelligence & Reasoning', questions: 20, positive: 2, negative: 0.25, merit: true },
      { match: /knowledge|awareness|gk|part\s*-?\s*b/i, name: 'Part B — General Knowledge & Awareness', questions: 20, positive: 2, negative: 0.25, merit: true },
      { match: /math|part\s*-?\s*c/i, name: 'Part C — Elementary Mathematics', questions: 20, positive: 2, negative: 0.25, merit: true },
      { match: /english|hindi|part\s*-?\s*d/i, name: 'Part D — English / Hindi', questions: 20, positive: 2, negative: 0.25, merit: true },
    ],
    nccBonus: { none: 0, A: 3.2, B: 4.8, C: 8 },
  },
  'ssc-mts': {
    id: 'ssc-mts', preset: 'ssc-mts-2026', label: 'SSC MTS & Havaldar',
    route: '/tools/ssc-mts-answer-key-calculator',
    totalQuestions: 90, meritMaxMarks: 150, objectionFee: 50,
    cutoffBasis: 'State/UT × Category × Age Group (Havaldar: CCA × Category)',
    cutoffNote: 'SSC MTS cutoff is decided state-wise and age-group-wise on Session-II marks only. There is no All-India cutoff. Session-I is qualifying only.',
    fields: ['state', 'category', 'ageGroup'],
    sections: [
      { match: /numerical|mathematical/i, name: 'Session-I — Numerical & Mathematical Ability', questions: 20, positive: 3, negative: 0, merit: false, session: 'I' },
      { match: /reasoning|problem solving/i, name: 'Session-I — Reasoning & Problem Solving', questions: 20, positive: 3, negative: 0, merit: false, session: 'I' },
      { match: /general awareness|awareness/i, name: 'Session-II — General Awareness', questions: 25, positive: 3, negative: 1, merit: true, session: 'II' },
      { match: /english/i, name: 'Session-II — English Language & Comprehension', questions: 25, positive: 3, negative: 1, merit: true, session: 'II' },
    ],
  },

  'ssc-cgl': {
    id: 'ssc-cgl', preset: 'ssc-cgl-tier1-2026', label: 'SSC CGL',
    route: '/tools/ssc-cgl-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Category × Post List (All India; no region/state cutoff)',
    cutoffNote: 'SSC CGL cutoff is category-wise and post-list-wise (List-1 JSO, List-2 Statistical Investigator, List-3 all other posts) on an All-India basis. There is no region or state cutoff. Tier-I is qualifying/shortlisting only; final merit is Tier-II Paper-I Section-I + Section-II out of 390 (590 for JSO/SI with Paper-II). Computer Knowledge and DEST are qualifying only.',
    fields: ['category', 'postGroup'], sectionalGates: true,
    postGroups: [
      ['list3', 'List-3 — All other posts'],
      ['list1-jso', 'List-1 — Junior Statistical Officer (JSO)'],
      ['list2-si', 'List-2 — Statistical Investigator Gr-II'],
      ['aao', 'Assistant Accounts Officer (AAO) — Paper-III'],
    ],
    stages: {
      tier1: {
        stageId: 'tier1', stageLabel: 'Tier-I (Qualifying)', preset: 'ssc-cgl-tier1-2026',
        totalQuestions: 100, meritMaxMarks: 200, meritNote: 'Tier-I score (qualifying/shortlisting only; not counted in final merit)',
        sections: [
          { match: /reasoning|intelligence/i, name: 'General Intelligence & Reasoning', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /general awareness|awareness/i, name: 'General Awareness', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /quantitative|quant/i, name: 'Quantitative Aptitude', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /english/i, name: 'English Comprehension', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
        ],
      },
      tier2: {
        stageId: 'tier2', stageLabel: 'Tier-II Paper-I (Merit /390)', preset: 'ssc-cgl-tier2-2026',
        totalQuestions: 150, meritMaxMarks: 390, meritNote: 'Final merit score — Section-I + Section-II only (Computer Knowledge is qualifying; DEST is a separate qualifying test)',
        sections: [
          { match: /math/i, name: 'Section-I — Mathematical Abilities', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /reasoning|intelligence/i, name: 'Section-I — Reasoning & General Intelligence', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /english/i, name: 'Section-II — English Language & Comprehension', questions: 45, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /general awareness|awareness/i, name: 'Section-II — General Awareness', questions: 25, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /computer/i, name: 'Section-III — Computer Knowledge (Qualifying)', questions: 20, positive: 3, negative: 1, merit: false, group: 'Computer Knowledge (Qualifying)' },
        ],
      },
      'tier2-aao': {
        stageId: 'tier2-aao', stageLabel: 'Tier-II Paper-I + Paper-III AAO (Merit /590)', preset: 'ssc-cgl-tier2-aao-2026',
        totalQuestions: 250, meritMaxMarks: 590, meritNote: 'AAO merit score — Paper-I Section-I + Section-II (390) + Paper-III Finance/Economics (200). Computer Knowledge and DEST are qualifying only.',
        sections: [
          { match: /mathematical abilities/i, name: 'Section-I — Mathematical Abilities', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /reasoning|intelligence/i, name: 'Section-I — Reasoning & General Intelligence', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /english/i, name: 'Section-II — English Language & Comprehension', questions: 45, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /general awareness|awareness/i, name: 'Section-II — General Awareness', questions: 25, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /computer/i, name: 'Section-III — Computer Knowledge (Qualifying)', questions: 20, positive: 3, negative: 1, merit: false, group: 'Computer Knowledge (Qualifying)' },
          { match: /finance|accounts/i, name: 'Paper-III Part A — Finance & Accounts', questions: 40, positive: 2, negative: 0.5, merit: true, group: 'Paper-III AAO' },
          { match: /economics|governance/i, name: 'Paper-III Part B — Economics & Governance', questions: 60, positive: 2, negative: 0.5, merit: true, group: 'Paper-III AAO' },
        ],
      },
      'tier2-jso': {
        stageId: 'tier2-jso', stageLabel: 'Tier-II Paper-I + Paper-II JSO/SI (Merit /590)', preset: 'ssc-cgl-tier2-jso-2026',
        totalQuestions: 250, meritMaxMarks: 590, meritNote: 'JSO/SI merit score — Paper-I Section-I + Section-II (390) + Paper-II Statistics (200). Computer Knowledge and DEST are qualifying only.',
        sections: [
          { match: /math(?!.*statistic)|mathematical abilities/i, name: 'Section-I — Mathematical Abilities', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /reasoning|intelligence/i, name: 'Section-I — Reasoning & General Intelligence', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /english/i, name: 'Section-II — English Language & Comprehension', questions: 45, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /general awareness|awareness/i, name: 'Section-II — General Awareness', questions: 25, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /computer/i, name: 'Section-III — Computer Knowledge (Qualifying)', questions: 20, positive: 3, negative: 1, merit: false, group: 'Computer Knowledge (Qualifying)' },
          { match: /statistic/i, name: 'Paper-II — Statistics', questions: 100, positive: 2, negative: 0.5, merit: true, group: 'Paper-II Statistics' },
        ],
      },
    },
  },
  'ssc-chsl': {
    id: 'ssc-chsl', preset: 'ssc-chsl-tier1-2026', label: 'SSC CHSL',
    route: '/tools/ssc-chsl-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Category × Post Group / Department (All India; no state cutoff)',
    cutoffNote: 'SSC CHSL cutoff is category-wise and post-group/department-wise (LDC/JSA, DEO Science stream, DEO other stream) on an All-India basis. There is no state cutoff. Tier-I is shortlisting only; final merit is Tier-II Section-I + Section-II out of 360. Computer Knowledge and the Typing/Skill Test are qualifying only.',
    fields: ['category', 'postGroup'], sectionalGates: true,
    postGroups: [
      ['ldc-jsa', 'LDC / JSA'],
      ['deo-science', 'DEO (Science stream)'],
      ['deo-other', 'DEO (other stream) / DEO Grade A'],
    ],
    stages: {
      tier1: {
        stageId: 'tier1', stageLabel: 'Tier-I (Qualifying)', preset: 'ssc-chsl-tier1-2026',
        totalQuestions: 100, meritMaxMarks: 200, meritNote: 'Tier-I score (shortlisting only; not counted in final merit)',
        sections: [
          { match: /english/i, name: 'English Language', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /reasoning|intelligence/i, name: 'General Intelligence', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /quantitative|quant/i, name: 'Quantitative Aptitude', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
          { match: /general awareness|awareness/i, name: 'General Awareness', questions: 25, positive: 2, negative: 0.5, merit: true, group: 'Tier-I' },
        ],
      },
      tier2: {
        stageId: 'tier2', stageLabel: 'Tier-II (Merit /360)', preset: 'ssc-chsl-tier2-2026',
        totalQuestions: 135, meritMaxMarks: 360, meritNote: 'Final merit score — Section-I + Section-II only (Computer Knowledge and Typing/Skill Test are qualifying)',
        sections: [
          { match: /math/i, name: 'Section-I — Mathematical Abilities', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /reasoning|intelligence/i, name: 'Section-I — Reasoning & General Intelligence', questions: 30, positive: 3, negative: 1, merit: true, group: 'Section-I' },
          { match: /english/i, name: 'Section-II — English Language & Comprehension', questions: 40, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /general awareness|awareness/i, name: 'Section-II — General Awareness', questions: 20, positive: 3, negative: 1, merit: true, group: 'Section-II' },
          { match: /computer/i, name: 'Section-III — Computer Knowledge (Qualifying)', questions: 15, positive: 3, negative: 1, merit: false, group: 'Computer Knowledge (Qualifying)' },
        ],
      },
    },
  },
  'ssc-steno': {
    id: 'ssc-steno', preset: 'ssc-steno-2026', label: 'SSC Stenographer Grade C & D',
    route: '/tools/ssc-stenographer-answer-key-calculator', objectionFee: 50,
    totalQuestions: 200, meritMaxMarks: 200,
    cutoffBasis: 'Grade (C / D) × Category (All India; final department post-code-wise)',
    cutoffNote: 'SSC Stenographer cutoff is grade-wise and category-wise on an All-India basis. The stenography skill test (Grade C 100 wpm, Grade D 80 wpm) is qualifying only; merit is the CBE score out of 200.',
    fields: ['category', 'postGroup'],
    postGroups: [['grade-c', 'Grade C'], ['grade-d', 'Grade D'], ['both', 'Grade C & D (both)']],
    sections: [
      { match: /reasoning|intelligence/i, name: 'Part-I — General Intelligence & Reasoning', questions: 50, positive: 1, negative: 0.25, merit: true },
      { match: /general awareness|awareness/i, name: 'Part-II — General Awareness', questions: 50, positive: 1, negative: 0.25, merit: true },
      { match: /english/i, name: 'Part-III — English Language & Comprehension', questions: 100, positive: 1, negative: 0.25, merit: true },
    ],
  },
  'ssc-je': {
    id: 'ssc-je', preset: 'ssc-je-paper1-2026', label: 'SSC Junior Engineer (JE)',
    route: '/tools/ssc-je-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Branch / Part × Category (All India; final department post-code-wise)',
    cutoffNote: 'SSC JE cutoff is branch-wise and category-wise on an All-India basis; there is no region or state cutoff. From the 2026 cycle Paper-I is qualifying/shortlisting only and final merit is the normalised Paper-II score out of 300.',
    fields: ['category', 'postGroup'],
    postGroups: [['civil', 'Civil & Structural'], ['electrical', 'Electrical'], ['mechanical', 'Mechanical'], ['telecom', 'Telecommunication']],
    stages: {
      paper1: {
        stageId: 'paper1', stageLabel: 'Paper-I (Qualifying)', preset: 'ssc-je-paper1-2026',
        totalQuestions: 200, meritMaxMarks: 200, meritNote: 'Paper-I score (qualifying/shortlisting only from 2026; not counted in final merit)',
        sections: [
          { match: /reasoning|intelligence/i, name: 'General Intelligence & Reasoning', questions: 50, positive: 1, negative: 0.25, merit: true },
          { match: /general awareness|awareness/i, name: 'General Awareness', questions: 50, positive: 1, negative: 0.25, merit: true },
          { match: /civil|electrical|mechanical|telecom|engineering|part/i, name: 'Engineering Part (branch opted)', questions: 100, positive: 1, negative: 0.25, merit: true },
        ],
      },
      paper2: {
        stageId: 'paper2', stageLabel: 'Paper-II (Merit /300)', preset: 'ssc-je-paper2-2026',
        totalQuestions: 100, meritMaxMarks: 300, meritNote: 'Final merit score — Paper-II engineering part only (normalised by SSC)',
        sections: [
          { match: /.*/i, name: 'Engineering Part (branch opted)', questions: 100, positive: 3, negative: 1, merit: true },
        ],
      },
    },
  },
  'ssc-selection-post': {
    id: 'ssc-selection-post', preset: 'ssc-selection-post-matric-2026', label: 'SSC Selection Post (Phase)',
    route: '/tools/ssc-selection-post-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Post-wise × Category (All India; each post has its own cutoff)',
    cutoffNote: 'SSC Selection Post cutoff is post-wise and category-wise; every post in the phase has its own cutoff, so no single All-India figure applies. Merit is the CBE score out of 200, followed by scrutiny and a skill test where applicable.',
    fields: ['category'],
    stages: Object.fromEntries([['matric', 'Matriculation Level'], ['higher-secondary', 'Higher Secondary (10+2) Level'], ['graduation', 'Graduation & Above Level']].map(([stageId, stageLabel]) => [stageId, {
      stageId, stageLabel: `CBE — ${stageLabel}`, preset: `ssc-selection-post-${stageId}-2026`,
      totalQuestions: 100, meritMaxMarks: 200, meritNote: `Merit score — ${stageLabel} CBE (post-wise cutoff)`,
      sections: [
        { match: /intelligence|reasoning/i, name: 'General Intelligence', questions: 25, positive: 2, negative: 0.5, merit: true },
        { match: /general awareness|awareness/i, name: 'General Awareness', questions: 25, positive: 2, negative: 0.5, merit: true },
        { match: /quantitative|quant/i, name: 'Quantitative Aptitude', questions: 25, positive: 2, negative: 0.5, merit: true },
        { match: /english/i, name: 'English Language', questions: 25, positive: 2, negative: 0.5, merit: true },
      ],
    }])),
  },
  'ssc-dp-constable': {
    id: 'ssc-dp-constable', preset: 'ssc-dp-constable-2026', label: 'SSC Delhi Police Constable (Executive)',
    route: '/tools/ssc-delhi-police-constable-answer-key-calculator', objectionFee: 50,
    totalQuestions: 100, meritMaxMarks: 100,
    cutoffBasis: 'Category × Gender (Delhi Police; no state cutoff)',
    cutoffNote: 'Delhi Police Constable cutoff is category-wise and gender-wise. Merit is the CBE score out of 100 (normalised); PE&MT and medical are qualifying.',
    fields: ['category', 'gender', 'ncc'],
    qualifying: { UR: 35, EWS: 30, OBC: 30, SC: 30, ST: 30, ESM: 25, PwBD: 30 },
    nccBonus: { none: 0, A: 2, B: 3, C: 5 },
    sections: [
      { match: /knowledge|awareness|current affairs/i, name: 'Part A — General Knowledge / Current Affairs', questions: 50, positive: 1, negative: 0.25, merit: true },
      { match: /reasoning/i, name: 'Part B — Reasoning', questions: 25, positive: 1, negative: 0.25, merit: true },
      { match: /numerical|math/i, name: 'Part C — Numerical Ability', questions: 15, positive: 1, negative: 0.25, merit: true },
      { match: /computer/i, name: 'Part D — Computer Fundamentals', questions: 10, positive: 1, negative: 0.25, merit: true },
    ],
  },
  'ssc-dp-head-constable': {
    id: 'ssc-dp-head-constable', preset: 'ssc-dp-hc-ministerial-2026', label: 'SSC Delhi Police Head Constable',
    route: '/tools/ssc-delhi-police-head-constable-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Post (Ministerial / AWO-TPO) × Category × Gender',
    cutoffNote: 'Delhi Police Head Constable cutoff is post-wise, category-wise and gender-wise. Ministerial final merit adds the 25-mark typing test to the CBE score; AWO/TPO merit is the CBE score. PE&MT, formatting and trade tests are qualifying.',
    fields: ['category', 'gender'],
    qualifying: { UR: 40, EWS: 40, OBC: 35, SC: 35, ST: 35, ESM: 30, PwBD: 30 },
    stages: {
      ministerial: {
        stageId: 'ministerial', stageLabel: 'Head Constable (Ministerial) CBE', preset: 'ssc-dp-hc-ministerial-2026',
        totalQuestions: 100, meritMaxMarks: 100, meritNote: 'CBE score (final merit adds the 25-mark typing test)',
        sections: [
          { match: /general awareness|awareness/i, name: 'Part A — General Awareness', questions: 20, positive: 1, negative: 0.25, merit: true },
          { match: /quantitative|arithmetic|math/i, name: 'Part B — Quantitative Aptitude', questions: 20, positive: 1, negative: 0.25, merit: true },
          { match: /intelligence|reasoning/i, name: 'Part C — General Intelligence', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /english/i, name: 'Part D — English Language', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /computer/i, name: 'Part E — Computer Fundamentals', questions: 10, positive: 1, negative: 0.25, merit: true },
        ],
      },
      'awo-tpo': {
        stageId: 'awo-tpo', stageLabel: 'Head Constable (AWO/TPO) CBE', preset: 'ssc-dp-hc-awo-tpo-2026',
        totalQuestions: 100, meritMaxMarks: 100, meritNote: 'CBE merit score (trade and computer tests are qualifying)',
        sections: [
          { match: /general awareness|awareness/i, name: 'Part A — General Awareness', questions: 20, positive: 1, negative: 0.25, merit: true },
          { match: /science/i, name: 'Part B — General Science', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /math/i, name: 'Part C — Mathematics', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /reasoning/i, name: 'Part D — Reasoning', questions: 20, positive: 1, negative: 0.25, merit: true },
          { match: /computer/i, name: 'Part E — Computer Fundamentals', questions: 10, positive: 1, negative: 0.25, merit: true },
        ],
      },
    },
  },
  'ssc-cpo-si': {
    id: 'ssc-cpo-si', preset: 'ssc-cpo-si-paper1-2026', label: 'SSC SI Delhi Police & CAPF (CPO)',
    route: '/tools/ssc-cpo-si-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Force / Post × Category × Gender (All India)',
    cutoffNote: 'SSC SI (Delhi Police & CAPF) cutoff is force-wise, category-wise and gender-wise. In the 2026 pattern Paper-I is shortlisting only and final merit is the normalised Paper-II score out of 320; PET/PST and medical are qualifying. The 2025 pattern (Paper-I + Paper-II English, merit /400) was different.',
    fields: ['category', 'gender', 'postGroup', 'ncc'],
    postGroups: [['dp-si', 'Sub-Inspector, Delhi Police'], ['capf-si', 'Sub-Inspector, CAPFs (BSF/CISF/CRPF/ITBP/SSB)'], ['cisf-fire-si', 'Sub-Inspector (Fire), CISF']],
    nccBonusPct: { none: 0, A: 2, B: 3, C: 5 },
    stages: {
      paper1: {
        stageId: 'paper1', stageLabel: 'Paper-I (Shortlisting)', preset: 'ssc-cpo-si-paper1-2026',
        totalQuestions: 100, meritMaxMarks: 100, meritNote: 'Paper-I score (shortlisting for PET/PST only in 2026; not counted in final merit)',
        sections: [
          { match: /reasoning|intelligence/i, name: 'General Intelligence & Reasoning', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /knowledge|awareness/i, name: 'General Knowledge & Awareness', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /quantitative|quant/i, name: 'Quantitative Aptitude', questions: 25, positive: 1, negative: 0.25, merit: true },
          { match: /english/i, name: 'English Comprehension', questions: 25, positive: 1, negative: 0.25, merit: true },
        ],
      },
      paper2: {
        stageId: 'paper2', stageLabel: 'Paper-II (Merit /320)', preset: 'ssc-cpo-si-paper2-2026',
        totalQuestions: 160, meritMaxMarks: 320, meritNote: 'Final merit score — Paper-II only (normalised by SSC, plus NCC bonus where applicable)',
        sections: [
          { match: /reasoning|intelligence/i, name: 'General Intelligence & Reasoning', questions: 20, positive: 2, negative: 0.5, merit: true },
          { match: /knowledge|awareness/i, name: 'General Knowledge & Awareness', questions: 20, positive: 2, negative: 0.5, merit: true },
          { match: /quantitative|quant/i, name: 'Quantitative Aptitude', questions: 20, positive: 2, negative: 0.5, merit: true },
          { match: /english/i, name: 'English Comprehension', questions: 100, positive: 2, negative: 0.5, merit: true },
        ],
      },
    },
  },
  'ssc-jht': {
    id: 'ssc-jht', preset: 'ssc-jht-paper1-2026', label: 'SSC JHT (Hindi Translator)',
    route: '/tools/ssc-jht-answer-key-calculator', objectionFee: 50,
    totalQuestions: 200, meritMaxMarks: 200,
    cutoffBasis: 'Post × Category (All India)',
    cutoffNote: 'SSC Combined Hindi Translators cutoff is post-wise and category-wise. Paper-I is the objective CBE checked here; Paper-II is a descriptive translation and essay paper with no answer key, and final merit combines both papers.',
    fields: ['category', 'postGroup'],
    postGroups: [['jht', 'Junior Hindi Translator'], ['jt', 'Junior Translator'], ['sht', 'Senior Hindi Translator'], ['hindi-pradhyapak', 'Hindi Pradhyapak']],
    stages: {
      paper1: {
        stageId: 'paper1', stageLabel: 'Paper-I (CBE)', preset: 'ssc-jht-paper1-2026',
        totalQuestions: 200, meritMaxMarks: 200, meritNote: 'Paper-I score (Paper-II descriptive marks are added for final merit)',
        sections: [
          { match: /hindi/i, name: 'General Hindi', questions: 100, positive: 1, negative: 0.25, merit: true },
          { match: /english/i, name: 'General English', questions: 100, positive: 1, negative: 0.25, merit: true },
        ],
      },
    },
  },
  'ssc-imd': {
    id: 'ssc-imd', preset: 'ssc-imd-paper1-2026', label: 'SSC Scientific Assistant (IMD)',
    route: '/tools/ssc-scientific-assistant-imd-answer-key-calculator', objectionFee: 50,
    cutoffBasis: 'Subject Stream × Category (All India; separate IMD merit list)',
    cutoffNote: 'Scientific Assistant (IMD) is recruited through the SSC JE examination from 2026, with a separate merit list. Paper-I is qualifying only; final merit is the normalised Paper-II subject score out of 300.',
    fields: ['category', 'postGroup'],
    postGroups: [['cs-it', 'Computer Science & IT'], ['electronics-telecom', 'Electronics & Telecommunication'], ['physics', 'Physics']],
    stages: {
      paper1: {
        stageId: 'paper1', stageLabel: 'Paper-I (Qualifying)', preset: 'ssc-imd-paper1-2026',
        totalQuestions: 200, meritMaxMarks: 200, meritNote: 'Paper-I score (qualifying/shortlisting only; not counted in final merit)',
        sections: [
          { match: /reasoning|intelligence/i, name: 'General Intelligence & Reasoning', questions: 50, positive: 1, negative: 0.25, merit: true },
          { match: /general awareness|awareness/i, name: 'General Awareness', questions: 50, positive: 1, negative: 0.25, merit: true },
          { match: /computer|electronics|telecom|physics|subject|part/i, name: 'Subject Part (stream opted)', questions: 100, positive: 1, negative: 0.25, merit: true },
        ],
      },
      paper2: {
        stageId: 'paper2', stageLabel: 'Paper-II (Merit /300)', preset: 'ssc-imd-paper2-2026',
        totalQuestions: 100, meritMaxMarks: 300, meritNote: 'Final merit score — Paper-II subject paper only (normalised by SSC)',
        sections: [
          { match: /.*/i, name: 'Subject Paper (stream opted)', questions: 100, positive: 3, negative: 1, merit: true },
        ],
      },
    },
  },

  'ssc-dp-driver': {
    id: 'ssc-dp-driver', preset: 'ssc-dp-driver-2026', label: 'SSC Delhi Police Constable (Driver)',
    route: '/tools/ssc-delhi-police-driver-answer-key-calculator', objectionFee: 50,
    totalQuestions: 100, meritMaxMarks: 100,
    cutoffBasis: 'Category × List (Open / ESM / Departmental)',
    cutoffNote: 'Delhi Police Constable (Driver) cutoff is category-wise and list-wise. Merit is the CBE score out of 100 plus applicable bonus; PE&MT and the trade test are qualifying.',
    fields: ['category', 'ncc'],
    qualifying: { UR: 40, EWS: 40, OBC: 35, SC: 35, ST: 35, ESM: 30, PwBD: 30 },
    nccBonus: { none: 0, A: 2, B: 3, C: 5 },
    sections: [
      { match: /general awareness|awareness/i, name: 'Part A — General Awareness', questions: 20, positive: 1, negative: 0.25, merit: true },
      { match: /intelligence|reasoning/i, name: 'Part B — General Intelligence', questions: 20, positive: 1, negative: 0.25, merit: true },
      { match: /numerical|math/i, name: 'Part C — Numerical Ability', questions: 10, positive: 1, negative: 0.25, merit: true },
      { match: /road|vehicle|traffic|driving/i, name: 'Part D — Road Sense, Vehicle Maintenance & Traffic Rules', questions: 50, positive: 1, negative: 0.25, merit: true },
    ],
  },

};

// Stage-aware config: GD/MTS are single-stage; CGL/CHSL stages carry
// their own sections, merit maximum and pool preset so Tier-I and
// Tier-II data never mix.
export function getSscStageConfig(examId, stageId) {
  const exam = SSC_EXAMS[examId];
  if (!exam) return null;
  const stage = exam.stages?.[stageId] || null;
  return stage ? { ...exam, ...stage, stageId, sections: stage.sections } : { ...exam, stageId: stageId || 'cbe', stageLabel: exam.stageLabel || 'CBE' };
}

function sectionRuleFor(exam, sectionName, index) {
  const byName = exam.sections.find((s) => s.match.test(sectionName || ''));
  if (byName) return byName;
  // Fallback by question order blocks when sheet section names are generic.
  let acc = 0;
  for (const s of exam.sections) { acc += s.questions; if (index < acc) return s; }
  return exam.sections[exam.sections.length - 1];
}

// Parse an SSC response sheet (Eduquity login download / cbexams / Digialm
// HTML, or pasted HTML/text) and score it with the exam's exact marking.
export function scoreSscSheet(examId, rawInput, stageId) {
  const exam = getSscStageConfig(examId, stageId);
  if (!exam) return null;
  const parsed = parseRrbAnswerKey(rawInput, { positivePerCorrect: 1, negativePerWrong: 0 });
  if (!parsed || !parsed.questions?.length) return null;

  const secMap = new Map();
  let meritScore = 0, meritCorrect = 0, meritWrong = 0, meritSkipped = 0;
  const questions = parsed.questions.map((q, i) => {
    const rule = sectionRuleFor(exam, q.section, i);
    if (!secMap.has(rule.name)) {
      secMap.set(rule.name, { name: rule.name, merit: rule.merit, session: rule.session || '', total: 0, correct: 0, wrong: 0, skipped: 0, score: 0, maxMarks: 0, positive: rule.positive, negative: rule.negative });
    }
    const sec = secMap.get(rule.name);
    sec.total += 1; sec.maxMarks += rule.positive;
    let marks = 0;
    if (q.status === 'correct' || q.status === 'bonus') { sec.correct += 1; marks = rule.positive; }
    else if (q.status === 'wrong') { sec.wrong += 1; marks = -rule.negative; }
    else { sec.skipped += 1; }
    sec.score = Number((sec.score + marks).toFixed(2));
    if (rule.merit) {
      meritScore += marks;
      if (q.status === 'correct' || q.status === 'bonus') meritCorrect += 1;
      else if (q.status === 'wrong') meritWrong += 1;
      else meritSkipped += 1;
    }
    return { ...q, section: rule.name, merit: rule.merit, marks };
  });

  const sections = [...secMap.values()];
  const groupMap = new Map();
  for (const s of sections) {
    const rule = exam.sections.find((x) => x.name === s.name);
    const g = rule?.group || s.name;
    if (!groupMap.has(g)) groupMap.set(g, { name: g, score: 0, maxMarks: 0, merit: s.merit });
    const row = groupMap.get(g);
    row.score = Number((row.score + s.score).toFixed(2)); row.maxMarks += s.maxMarks;
  }
  const groups = [...groupMap.values()];
  const sessionScore = (sess) => sections.filter((s) => s.session === sess)
    .reduce((a, s) => ({ score: a.score + s.score, max: a.max + s.maxMarks }), { score: 0, max: 0 });

  return {
    exam, parsed, questions, sections, groups, stageId: exam.stageId, stageLabel: exam.stageLabel || '', meritNote: exam.meritNote || '',
    candidateName: parsed.candidateName || '',
    examTitle: parsed.examTitle || exam.label,
    shiftDate: parsed.shiftDate || '', shiftTime: parsed.shiftTime || '',
    shiftKey: `${exam.preset}_${parsed.shiftKey || 'shift'}`,
    totalQuestions: questions.length,
    expectedQuestions: exam.totalQuestions,
    countWarning: questions.length !== exam.totalQuestions
      ? `The sheet contains ${questions.length} questions, while ${exam.label} has ${exam.totalQuestions}. The score is based on this sheet. Please upload the correct sheet.`
      : '',
    meritScore: Number(Math.max(0, meritScore).toFixed(2)),
    meritMaxMarks: exam.meritMaxMarks,
    meritCorrect, meritWrong, meritSkipped,
    accuracy: meritCorrect + meritWrong > 0
      ? Number(((meritCorrect / (meritCorrect + meritWrong)) * 100).toFixed(1)) : 0,
    sessionI: examId === 'ssc-mts' ? sessionScore('I') : null,
    sessionII: examId === 'ssc-mts' ? sessionScore('II') : null,
  };
}

// Equipercentile crowd estimate: percentile within submitted pool mapped
// back to marks. Exact SSC normalised marks need every shift's full
// distribution, so this is always labelled an estimate.
export function equipercentileEstimate(score, maxMarks, poolPercentile) {
  if (poolPercentile == null || !Number.isFinite(poolPercentile)) return null;
  const p = Math.min(99.9, Math.max(0.1, poolPercentile));
  // Smooth percentile->marks curve anchored at the student's own score.
  const est = score + (p - 50) * (maxMarks / 100) * 0.06;
  return Number(Math.min(maxMarks, Math.max(0, est)).toFixed(2));
}

// Labelled sample sheet (Digialm/Eduquity-style) for demo/testing.
export function buildSscSampleHtml(examId, stageId) {
  const exam = getSscStageConfig(examId, stageId);
  let qn = 0;
  const secs = exam.sections.map((s) => {
    const qs = Array.from({ length: s.questions }, () => {
      qn += 1;
      const correctOpt = (qn % 4) + 1;
      const chosen = qn % 7 === 0 ? '--' : String(qn % 5 === 0 ? (correctOpt % 4) + 1 : correctOpt);
      const opts = [1, 2, 3, 4].map((o) =>
        `<tr><td class="${o === correctOpt ? 'rightAns' : 'wrngAns'}">${o}. Option ${o}</td></tr>`).join('');
      return `<div class="question-pnl"><table class="questionRowTbl"><tr><td>Q.${qn} Sample question ${qn} (${s.name})</td></tr>${opts}</table>` +
        `<table class="menu-tbl"><tr><td>Question ID :</td><td>88${1000 + qn}</td></tr>` +
        `<tr><td>Status :</td><td>${chosen === '--' ? 'Not Answered' : 'Answered'}</td></tr>` +
        `<tr><td>Chosen Option :</td><td>${chosen}</td></tr></table></div>`;
    }).join('');
    return `<div class="section-cntnr"><div class="section-lbl"><span>Section : </span><span>${s.name}</span></div>${qs}</div>`;
  }).join('');
  return `<!doctype html><html><body><div class="main-info-pnl"><table>` +
    `<tr><td>Roll Number</td><td>0000000000</td></tr>` +
    `<tr><td>Candidate Name</td><td>SAMPLE ASPIRANT</td></tr>` +
    `<tr><td>Test Center Name</td><td>Sample Centre</td></tr>` +
    `<tr><td>Test Date</td><td>10/02/2026</td></tr>` +
    `<tr><td>Test Time</td><td>9:00 AM - 10:00 AM</td></tr>` +
    `<tr><td>Test Name</td><td>${exam.label} ${exam.stageLabel || ''} Sample Shift</td></tr></table></div>${secs}</body></html>`;
}
