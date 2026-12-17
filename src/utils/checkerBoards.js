// Answer Key Checker board → exam → stage/tier config.
// Selection is compulsory before any check so score, rank pool and cutoff
// always use the selected exam+stage rules (pools never mix).
// RRB marking: +1 / -1/3 in every CBT stage below; cutoff zone-wise.
// SSC rules live in sscExamRules.js; stage config here mirrors them.
// UP Police / CTET / Banking / UPSC / State rules live in moreExamRules.js.

import { MORE_EXAMS } from './moreExamRules.js';

const rrbStage = (id, label, preset, totalQuestions, note = '', extra = {}) => ({
  id, label, preset, totalQuestions, maxMarks: totalQuestions,
  positive: 1, negative: 1 / 3, markingLabel: '+1 / -0.33',
  cutoffBasis: 'Zone-wise × Category',
  note,
  ...extra,
});

export const CHECKER_BOARDS = [
  {
    id: 'rrb', label: 'Railway (RRB)', shortLabel: 'Railway',
    route: 'tools/rrb-answer-key-calculator',
    exams: [
      { id: 'ntpc-grad', label: 'RRB NTPC Graduate', stages: [
        rrbStage('cbt1', 'CBT-1', 'ntpc-grad-2025', 100, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        rrbStage('cbt2', 'CBT-2', 'ntpc-grad-cbt2', 120, 'Merit stage — final panel is zone-wise. CBAT (typing) for applicable posts is qualifying only, with no answer key.'),
      ] },
      { id: 'ntpc-ug', label: 'RRB NTPC UG (12th Level)', stages: [
        rrbStage('cbt1', 'CBT-1', 'ntpc-ug-2024', 100, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        rrbStage('cbt2', 'CBT-2', 'ntpc-ug-cbt2', 120, 'Merit stage — final panel is zone-wise. Typing/CBAT for applicable posts is qualifying only, with no answer key.'),
      ] },
      { id: 'alp', label: 'RRB ALP (Assistant Loco Pilot)', stages: [
        rrbStage('cbt1', 'CBT-1', 'alp-cbt1', 75, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        // Official ALP CBT-2: Part A 100Q (merit) + Part B 75Q trade
        // (qualifying, 35% = 26.25/75 for ALL categories). Merit pool uses
        // Part A marks only; failing Part B disqualifies despite Part A.
        rrbStage('cbt2', 'CBT-2 (Part A Merit + Part B Qualifying)', 'cbt2', 175,
          'Part A (100Q) marks make the merit. Part B (75Q trade) is qualifying only — 35% (26.25/75) for all categories; below that, disqualified for the next stage. CBAT after CBT-2 has a T-score 42 gate in each battery and carries merit weight (70:30 CBT-2 Part-A:CBAT up to CEN 01/2025; 50:50 in CEN 01/2026), with no answer key.',
          { maxMarks: 100, parts: [
            { id: 'A', label: 'Part A (Merit)', questions: 100, maxMarks: 100 },
            { id: 'B', label: 'Part B (Qualifying — Trade)', questions: 75, maxMarks: 75, qualifyingPct: 35, qualifyingMarks: 26.25 },
          ] }),
      ] },
      { id: 'group-d', label: 'RRB Group D Level-1', stages: [
        rrbStage('cbt', 'CBT', 'groupd-2025', 100, 'Single CBT — shortlisting for PET is zone-wise. PET/PMT and medical are qualifying, with no answer key.'),
      ] },
      { id: 'technician', label: 'RRB Technician', stages: [
        rrbStage('gr3', 'Grade-III CBT', 'tech3-2024', 100),
        rrbStage('gr1', 'Grade-I CBT', 'tech1-2024', 100),
      ] },
      { id: 'je', label: 'RRB JE / DMS / CMA', stages: [
        rrbStage('cbt1', 'CBT-1', 'je-cbt1', 100, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        rrbStage('cbt2', 'CBT-2', 'je-cbt2', 150, 'Merit stage — technical subjects carry the most weight.'),
      ] },
      { id: 'paramedical', label: 'RRB Paramedical (Staff Nurse & Others)', stages: [
        rrbStage('cbt', 'CBT', 'paramedical-2026', 100, 'Post-wise + zone-wise merit. Covers Staff Nurse, Pharmacist, Lab Assistant, Radiographer and other paramedical posts.'),
      ] },
      { id: 'rpf', label: 'RRB RPF', stages: [
        rrbStage('constable', 'Constable CBT', 'rpf-constable', 120, 'Shortlisting for PET/PMT is group/zone-wise.'),
        rrbStage('si', 'Sub-Inspector CBT', 'rpf-si', 120, 'Shortlisting for PET/PMT is group/zone-wise.'),
      ] },

      { id: 'ministerial-isolated', label: 'RRB Ministerial & Isolated Categories', stages: [
        rrbStage('cbt', 'CBT — All Posts (except Translator)', 'ministerial-isolated-2026', 100,
          'Single-stage CBT: Professional Ability 50 + GA 15 + Reasoning 15 + Maths 10 + Science 10. Covers Chief Law Assistant, Public Prosecutor, Staff & Welfare Inspector, Senior Publicity Inspector, Scientific Assistant (Training), Lab Assistant Gr-III, and teacher posts (PGT/TGT/PRT) where notified — teaching/performance tests are weighted where applicable, with no answer key. Merit is post-wise + zone-wise; qualifying UR/EWS 40%, OBC/SC 30%, ST 25%.'),
        rrbStage('translator-cbt', 'CBT — Junior Translator (Hindi)', 'ministerial-translator-2026', 100,
          'Language-focused CBT: Hindi 30 + English 20 + general portion 50. Merit is CBT marks; the translation test is qualifying only (60% to pass), with no answer key.'),
      ] },

      { id: 'section-controller', label: 'RRB Section Controller', stages: [
        rrbStage('cbt', 'CBT', 'section-controller-2026', 100,
          'Single CBT: Analytical & Mathematical Capability 60 + Logical Capability 20 + Mental Reasoning 20. Final merit is 70% CBT + 30% CBAT among CBAT-qualified candidates (T-score 42 gate in each battery); CBT score alone is not final merit. Cutoff is RRB-wise + category.'),
      ] },
      { id: 'station-master', label: 'RRB Station Master', stages: [
        rrbStage('cbt', 'CBT', 'station-master-2026', 100,
          'Separate CEN from 2026 (earlier inside NTPC Graduate). Single CBT: Basic Science, Mathematical & Analytical Capability 60 + Logical Capability 20 + Mental Reasoning 20. Final merit is 70% CBT + 30% CBAT among CBAT-qualified candidates; CBT score alone is not final merit. Cutoff is RRB-wise + category.'),
      ] },
    ],
  },
  {
    id: 'ssc', label: 'SSC', shortLabel: 'SSC',
    route: 'tools/ssc-gd-answer-key-calculator',
    exams: [
      { id: 'ssc-gd', label: 'SSC GD Constable', route: 'tools/ssc-gd-answer-key-calculator', stages: [
        { id: 'cbe', label: 'Computer Based Exam (CBE)', preset: 'ssc-gd-2026', totalQuestions: 80, maxMarks: 160,
          positive: 2, negative: 0.25, markingLabel: '+2 / -0.25',
          cutoffBasis: 'State × Area × Gender × Category',
          note: 'Cutoff is state-wise (domicile), never All-India.' },
      ] },
      { id: 'ssc-mts', label: 'SSC MTS & Havaldar', route: 'tools/ssc-mts-answer-key-calculator', stages: [
        { id: 'cbe', label: 'CBE — Session I + II', preset: 'ssc-mts-2026', totalQuestions: 90, maxMarks: 150,
          positive: 3, negative: 1, markingLabel: 'Session-II +3 / -1 (merit)',
          cutoffBasis: 'State × Category × Age Group',
          note: 'Merit is Session-II only; Session-I is qualifying.' },
      ] },
      { id: 'ssc-cgl', label: 'SSC CGL', route: 'tools/ssc-cgl-answer-key-calculator', stages: [
        { id: 'tier1', label: 'Tier-I (Qualifying)', preset: 'ssc-cgl-tier1-2026', totalQuestions: 100, maxMarks: 200,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50',
          cutoffBasis: 'Category × Post List (All India)',
          note: 'Tier-I is qualifying/shortlisting only; final merit is Tier-II out of 390.' },
        { id: 'tier2', label: 'Tier-II Paper-I (Merit /390)', preset: 'ssc-cgl-tier2-2026', totalQuestions: 150, maxMarks: 390,
          positive: 3, negative: 1, markingLabel: '+3 / -1',
          cutoffBasis: 'Category × Post (All India)',
          note: 'Merit is Section-I + Section-II (390). Computer Knowledge and DEST are qualifying only.' },
        { id: 'tier2-jso', label: 'Tier-II Paper-I + Paper-II JSO/SI (Merit /590)', preset: 'ssc-cgl-tier2-jso-2026', totalQuestions: 250, maxMarks: 590,
          positive: 3, negative: 1, markingLabel: 'Paper-I +3 / -1 · Paper-II +2 / -0.50',
          cutoffBasis: 'Category × Post (All India)',
          note: 'JSO/SI merit is 390 + Paper-II Statistics 200 = 590.' },
        { id: 'tier2-aao', label: 'Tier-II Paper-I + Paper-III AAO (Merit /590)', preset: 'ssc-cgl-tier2-aao-2026', totalQuestions: 250, maxMarks: 590,
          positive: 3, negative: 1, markingLabel: 'Paper-I +3 / -1 · Paper-III +2 / -0.50',
          cutoffBasis: 'Category × Post (All India)',
          note: 'AAO merit is 390 + Paper-III Finance/Economics 200 = 590.' },
      ] },
      { id: 'ssc-chsl', label: 'SSC CHSL', route: 'tools/ssc-chsl-answer-key-calculator', stages: [
        { id: 'tier1', label: 'Tier-I (Qualifying)', preset: 'ssc-chsl-tier1-2026', totalQuestions: 100, maxMarks: 200,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50',
          cutoffBasis: 'Category × Post Group (All India)',
          note: 'Tier-I is shortlisting only; final merit is Tier-II out of 360.' },
        { id: 'tier2', label: 'Tier-II (Merit /360)', preset: 'ssc-chsl-tier2-2026', totalQuestions: 135, maxMarks: 360,
          positive: 3, negative: 1, markingLabel: '+3 / -1',
          cutoffBasis: 'Category × Department (All India)',
          note: 'Merit is Section-I + Section-II (360). Computer Knowledge and Typing/Skill are qualifying only.' },
      ] },

      { id: 'ssc-steno', label: 'SSC Stenographer Grade C & D', route: 'tools/ssc-stenographer-answer-key-calculator', stages: [
        { id: 'cbe', label: 'Computer Based Exam (CBE)', preset: 'ssc-steno-2026', totalQuestions: 200, maxMarks: 200,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Grade (C/D) × Category (All India)',
          note: 'Skill test is qualifying only; merit is the CBE score.' },
      ] },
      { id: 'ssc-je', label: 'SSC Junior Engineer (JE)', route: 'tools/ssc-je-answer-key-calculator', stages: [
        { id: 'paper1', label: 'Paper-I (Qualifying)', preset: 'ssc-je-paper1-2026', totalQuestions: 200, maxMarks: 200,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Branch × Category (All India)',
          note: 'From 2026 Paper-I is qualifying/shortlisting only.' },
        { id: 'paper2', label: 'Paper-II (Merit /300)', preset: 'ssc-je-paper2-2026', totalQuestions: 100, maxMarks: 300,
          positive: 3, negative: 1, markingLabel: '+3 / -1',
          cutoffBasis: 'Branch × Category (All India)',
          note: 'Final merit is Paper-II only.' },
      ] },
      { id: 'ssc-selection-post', label: 'SSC Selection Post (Phase)', route: 'tools/ssc-selection-post-answer-key-calculator', stages: [
        { id: 'matric', label: 'CBE — Matriculation Level', preset: 'ssc-selection-post-matric-2026', totalQuestions: 100, maxMarks: 200,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50', cutoffBasis: 'Post × Category', note: 'Each post has its own cutoff.' },
        { id: 'higher-secondary', label: 'CBE — Higher Secondary (10+2) Level', preset: 'ssc-selection-post-higher-secondary-2026', totalQuestions: 100, maxMarks: 200,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50', cutoffBasis: 'Post × Category', note: 'Each post has its own cutoff.' },
        { id: 'graduation', label: 'CBE — Graduation & Above Level', preset: 'ssc-selection-post-graduation-2026', totalQuestions: 100, maxMarks: 200,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50', cutoffBasis: 'Post × Category', note: 'Each post has its own cutoff.' },
      ] },
      { id: 'ssc-dp-constable', label: 'SSC Delhi Police Constable (Executive)', route: 'tools/ssc-delhi-police-constable-answer-key-calculator', stages: [
        { id: 'cbe', label: 'Computer Based Exam (CBE)', preset: 'ssc-dp-constable-2026', totalQuestions: 100, maxMarks: 100,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Category × Gender', note: 'PE&MT and medical are qualifying.' },
      ] },
      { id: 'ssc-dp-head-constable', label: 'SSC Delhi Police Head Constable', route: 'tools/ssc-delhi-police-head-constable-answer-key-calculator', stages: [
        { id: 'ministerial', label: 'Head Constable (Ministerial) CBE', preset: 'ssc-dp-hc-ministerial-2026', totalQuestions: 100, maxMarks: 100,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Category × Gender', note: 'Final merit adds the 25-mark typing test.' },
        { id: 'awo-tpo', label: 'Head Constable (AWO/TPO) CBE', preset: 'ssc-dp-hc-awo-tpo-2026', totalQuestions: 100, maxMarks: 100,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Category × Gender', note: 'Trade and computer tests are qualifying.' },
      ] },
      { id: 'ssc-cpo-si', label: 'SSC SI Delhi Police & CAPF (CPO)', route: 'tools/ssc-cpo-si-answer-key-calculator', stages: [
        { id: 'paper1', label: 'Paper-I (Shortlisting)', preset: 'ssc-cpo-si-paper1-2026', totalQuestions: 100, maxMarks: 100,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Force × Category × Gender', note: '2026 pattern: Paper-I shortlists for PET/PST only.' },
        { id: 'paper2', label: 'Paper-II (Merit /320)', preset: 'ssc-cpo-si-paper2-2026', totalQuestions: 160, maxMarks: 320,
          positive: 2, negative: 0.5, markingLabel: '+2 / -0.50',
          cutoffBasis: 'Force × Category × Gender', note: '2026 pattern: final merit is Paper-II only.' },
      ] },
      { id: 'ssc-jht', label: 'SSC JHT (Hindi Translator)', route: 'tools/ssc-jht-answer-key-calculator', stages: [
        { id: 'paper1', label: 'Paper-I (CBE)', preset: 'ssc-jht-paper1-2026', totalQuestions: 200, maxMarks: 200,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Post × Category (All India)', note: 'Paper-II is descriptive; no answer key.' },
      ] },
      { id: 'ssc-imd', label: 'SSC Scientific Assistant (IMD)', route: 'tools/ssc-scientific-assistant-imd-answer-key-calculator', stages: [
        { id: 'paper1', label: 'Paper-I (Qualifying)', preset: 'ssc-imd-paper1-2026', totalQuestions: 200, maxMarks: 200,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Subject Stream × Category', note: 'Recruited through SSC JE from 2026; separate IMD merit list.' },
        { id: 'paper2', label: 'Paper-II (Merit /300)', preset: 'ssc-imd-paper2-2026', totalQuestions: 100, maxMarks: 300,
          positive: 3, negative: 1, markingLabel: '+3 / -1',
          cutoffBasis: 'Subject Stream × Category', note: 'Final merit is Paper-II only.' },
      ] },

      { id: 'ssc-dp-driver', label: 'SSC Delhi Police Constable (Driver)', route: 'tools/ssc-delhi-police-driver-answer-key-calculator', stages: [
        { id: 'cbe', label: 'Computer Based Exam (CBE)', preset: 'ssc-dp-driver-2026', totalQuestions: 100, maxMarks: 100,
          positive: 1, negative: 0.25, markingLabel: '+1 / -0.25',
          cutoffBasis: 'Category × List', note: 'PE&MT and trade test are qualifying; merit is the CBE score plus applicable bonus.' },
      ] },
    ],
  },
  // Boards below are config-driven from moreExamRules.js (manual entry /
  // estimator). Exam/stage lists are injected by moreBoards() to avoid a
  // circular import; see MORE_BOARDS export at the bottom of this file.
  { id: 'up-police', label: 'UP Police', shortLabel: 'UP Police', route: 'tools/up-police-constable-answer-key-checker', exams: [] },
  { id: 'ctet', label: 'CTET', shortLabel: 'CTET', route: 'tools/ctet-answer-key-checker', exams: [] },
  { id: 'banking', label: 'Banking (IBPS / SBI / RBI)', shortLabel: 'Banking', route: 'tools/ibps-po-score-estimator', exams: [] },
  { id: 'upsc', label: 'UPSC', shortLabel: 'UPSC', route: 'tools/upsc-prelims-answer-key-checker', exams: [] },
  { id: 'state', label: 'State Exams', shortLabel: 'State', route: 'tools/bihar-police-constable-answer-key-checker', exams: [] },
];

// Inject more-exams boards (manual entry / estimator) from moreExamRules.
for (const board of CHECKER_BOARDS) {
  if (board.exams.length) continue;
  board.exams = Object.values(MORE_EXAMS)
    .filter((e) => e.board === board.id)
    .map((e) => ({
      id: e.id, label: e.label, route: e.route.replace(/^\//, ''),
      stages: e.stages.map((s) => ({
        id: s.id, label: s.label, preset: s.preset,
        totalQuestions: s.sections.reduce((a, x) => a + x.questions, 0),
        maxMarks: s.meritMax,
        markingLabel: s.sections.length === 1
          ? `+${s.sections[0].marksPerQ} / -${+s.sections[0].negativePerWrong.toFixed(2)}`
          : 'Section-wise marking (see result)',
        cutoffBasis: s.cutoffBasis, note: s.note,
      })),
    }));
}

export function getBoard(boardId) {
  return CHECKER_BOARDS.find((b) => b.id === boardId) || null;
}
export function getExam(boardId, examId) {
  return getBoard(boardId)?.exams.find((e) => e.id === examId) || null;
}
export function getStage(boardId, examId, stageId) {
  return getExam(boardId, examId)?.stages.find((s) => s.id === stageId) || null;
}

// Find board/exam/stage from a data preset id (previous checks, share links).
export function selectionFromPreset(preset) {
  for (const board of CHECKER_BOARDS) {
    for (const exam of board.exams || []) {
      for (const stage of exam.stages || []) {
        if (stage.preset === preset) return { board: board.id, examId: exam.id, stageId: stage.id, stage, exam };
      }
    }
  }
  return null;
}

// Auto-detect from the sheet's exam title. Prefill only — the student
// confirms; a mismatch with the manual selection always warns first.
export function detectSelectionFromTitle(title = '') {
  const t = String(title || '').toLowerCase();
  if (!t) return null;
  const pick = (board, examId, stageId) => {
    const stage = getStage(board, examId, stageId);
    const exam = getExam(board, examId);
    return stage ? { board, examId, stageId, stage, exam } : null;
  };
  if (/ssc|staff selection|combined graduate|combined higher secondary|stenographer|selection post|delhi police|sub.?inspector|capf|hindi translator|scientific assistant|junior engineer/.test(t) || /\bgd constable\b|general duty/.test(t) || /\bmts\b|multi.?tasking|havaldar/.test(t)) {
    const tier2 = /tier\s*-?\s*(ii|2)\b/.test(t);
    if (/\bcgl\b|combined graduate/.test(t)) {
      if (tier2 && /aao|assistant accounts|paper\s*-?\s*(iii|3)\b/.test(t)) return pick('ssc', 'ssc-cgl', 'tier2-aao');
      if (tier2 && /jso|statistical investigator|paper\s*-?\s*(ii|2)\b/.test(t)) return pick('ssc', 'ssc-cgl', 'tier2-jso');
      return pick('ssc', 'ssc-cgl', tier2 ? 'tier2' : 'tier1');
    }
    if (/\bchsl\b|combined higher secondary|higher secondary.*(ldc|deo|10\+2)/.test(t)) return pick('ssc', 'ssc-chsl', tier2 ? 'tier2' : 'tier1');
    const paper2 = /paper\s*-?\s*(ii|2)\b/.test(t);
    if (/stenographer|steno\b/.test(t)) return pick('ssc', 'ssc-steno', 'cbe');
    if (/scientific assistant|india meteorological|\bimd\b/.test(t)) return pick('ssc', 'ssc-imd', paper2 ? 'paper2' : 'paper1');
    if (/junior engineer|\bje\b/.test(t)) return pick('ssc', 'ssc-je', paper2 ? 'paper2' : 'paper1');
    if (/selection post|phase\s*-?\s*(x|1[0-9]|[0-9])/.test(t)) return pick('ssc', 'ssc-selection-post', /graduat/.test(t) ? 'graduation' : /higher secondary|10\+2/.test(t) ? 'higher-secondary' : 'matric');
    if (/hindi translator|combined hindi|\bjht\b|junior translator|senior hindi/.test(t)) return pick('ssc', 'ssc-jht', 'paper1');
    if (/sub.?inspector|capf|\bcpo\b/.test(t)) return pick('ssc', 'ssc-cpo-si', paper2 ? 'paper2' : 'paper1');
    if (/head constable/.test(t)) return pick('ssc', 'ssc-dp-head-constable', /awo|tpo|wireless|tele.?printer/.test(t) ? 'awo-tpo' : 'ministerial');
    if (/delhi police/.test(t) && /driver/.test(t)) return pick('ssc', 'ssc-dp-driver', 'cbe');
    if (/delhi police/.test(t)) return pick('ssc', 'ssc-dp-constable', 'cbe');
    if (/\bmts\b|multi.?tasking|havaldar/.test(t)) return pick('ssc', 'ssc-mts', 'cbe');
    if (/\bgd\b|general duty|constable/.test(t)) return pick('ssc', 'ssc-gd', 'cbe');
    return null;
  }
  const cbt2 = /cbt\s*-?\s*2|part\s*a\b/.test(t);
  if (/ministerial|isolated categor|law assistant|public prosecutor|welfare inspector|publicity inspector|scientific assistant \(training\)/.test(t)) {
    return pick('rrb', 'ministerial-isolated', 'cbt');
  }
  if (/junior translator|translator.*hindi|hindi.*translator/.test(t) && !/ssc/.test(t)) {
    return pick('rrb', 'ministerial-isolated', 'translator-cbt');
  }
  if (/section controller/.test(t)) return pick('rrb', 'section-controller', 'cbt');
  if (/station master/.test(t)) return pick('rrb', 'station-master', 'cbt');
  if (/paramedical|nursing|pharmacist|radiographer|lab assistant|laboratory|ecg|dialysis|optometrist|malaria/.test(t)) {
    return pick('rrb', 'paramedical', 'cbt');
  }
  if (/assistant loco|\balp\b/.test(t)) return pick('rrb', 'alp', cbt2 ? 'cbt2' : 'cbt1');
  if (/ntpc|non.?technical/.test(t)) {
    const ug = /undergraduate|\bug\b|12th/.test(t);
    return pick('rrb', ug ? 'ntpc-ug' : 'ntpc-grad', cbt2 ? 'cbt2' : 'cbt1');
  }
  if (/group\s*d|level\s*-?\s*1/.test(t)) return pick('rrb', 'group-d', 'cbt');
  if (/junior engineer|\bje\b/.test(t)) return pick('rrb', 'je', cbt2 ? 'cbt2' : 'cbt1');
  if (/technician/.test(t)) {
    return pick('rrb', 'technician', /grade\s*-?\s*(i|1)\b(?!i)/.test(t) ? 'gr1' : 'gr3');
  }
  if (/rpf|railway protection/.test(t)) {
    return pick('rrb', 'rpf', /sub.?inspector|\bsi\b/.test(t) ? 'si' : 'constable');
  }
  return null;
}
