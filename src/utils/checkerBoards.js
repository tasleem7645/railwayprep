// Answer Key Checker board → exam → stage/tier config.
// Selection is compulsory before any check so score, rank pool and cutoff
// always use the selected exam+stage rules (pools never mix).
// RRB marking: +1 / -1/3 in every CBT stage below; cutoff zone-wise.
// SSC rules live in sscExamRules.js; stage config here mirrors them.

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
        rrbStage('cbt2', 'CBT-2', 'ntpc-grad-cbt2', 120, 'Merit stage — final panel is zone-wise.'),
      ] },
      { id: 'ntpc-ug', label: 'RRB NTPC UG (12th Level)', stages: [
        rrbStage('cbt1', 'CBT-1', 'ntpc-ug-2025', 100, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        rrbStage('cbt2', 'CBT-2', 'ntpc-ug-cbt2', 120, 'Merit stage — final panel is zone-wise.'),
      ] },
      { id: 'alp', label: 'RRB ALP (Assistant Loco Pilot)', stages: [
        rrbStage('cbt1', 'CBT-1', 'alp-cbt1', 75, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        // Official ALP CBT-2: Part A 100Q (merit) + Part B 75Q trade
        // (qualifying, 35% = 26.25/75 for ALL categories). Merit pool uses
        // Part A marks only; failing Part B disqualifies despite Part A.
        rrbStage('cbt2', 'CBT-2 (Part A Merit + Part B Qualifying)', 'cbt2', 175,
          'Part A (100Q) marks make the merit. Part B (75Q trade) is qualifying only — 35% (26.25/75) for all categories; below that, disqualified for the next stage.',
          { maxMarks: 100, parts: [
            { id: 'A', label: 'Part A (Merit)', questions: 100, maxMarks: 100 },
            { id: 'B', label: 'Part B (Qualifying — Trade)', questions: 75, maxMarks: 75, qualifyingPct: 35, qualifyingMarks: 26.25 },
          ] }),
      ] },
      { id: 'group-d', label: 'RRB Group D Level-1', stages: [
        rrbStage('cbt', 'CBT', 'groupd-2025', 100, 'Single CBT — shortlisting for PET is zone-wise.'),
      ] },
      { id: 'technician', label: 'RRB Technician', stages: [
        rrbStage('gr3', 'Grade-III CBT', 'tech3-2024', 100),
        rrbStage('gr1', 'Grade-I CBT', 'tech1-2024', 100),
      ] },
      { id: 'je', label: 'RRB JE (Junior Engineer)', stages: [
        rrbStage('cbt1', 'CBT-1', 'je-cbt1', 100, 'Screening stage — shortlisting for CBT-2 is zone-wise.'),
        rrbStage('cbt2', 'CBT-2', 'je-cbt2', 150, 'Merit stage — technical subjects carry the most weight.'),
      ] },
      { id: 'paramedical', label: 'RRB Paramedical Categories', stages: [
        rrbStage('cbt', 'CBT', 'paramedical-2026', 100, 'Post-wise + zone-wise merit.'),
      ] },
      { id: 'rpf', label: 'RRB RPF', stages: [
        rrbStage('constable', 'Constable CBT', 'rpf-constable', 120, 'Shortlisting for PET/PMT is group/zone-wise.'),
        rrbStage('si', 'Sub-Inspector CBT', 'rpf-si', 120, 'Shortlisting for PET/PMT is group/zone-wise.'),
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
    ],
  },
  { id: 'banking', label: 'Banking (IBPS / SBI)', shortLabel: 'Banking', comingSoon: true, exams: [] },
  { id: 'upsc', label: 'UPSC / State Exams', shortLabel: 'UPSC', comingSoon: true, exams: [] },
];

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
  if (/ssc|staff selection|combined graduate|combined higher secondary/.test(t) || /\bgd constable\b|general duty/.test(t) || /\bmts\b|multi.?tasking|havaldar/.test(t)) {
    const tier2 = /tier\s*-?\s*(ii|2)\b/.test(t);
    if (/\bcgl\b|combined graduate/.test(t)) {
      if (tier2 && /jso|statistical investigator|paper\s*-?\s*(ii|2)\b/.test(t)) return pick('ssc', 'ssc-cgl', 'tier2-jso');
      return pick('ssc', 'ssc-cgl', tier2 ? 'tier2' : 'tier1');
    }
    if (/\bchsl\b|combined higher secondary|higher secondary.*(ldc|deo|10\+2)/.test(t)) return pick('ssc', 'ssc-chsl', tier2 ? 'tier2' : 'tier1');
    if (/\bmts\b|multi.?tasking|havaldar/.test(t)) return pick('ssc', 'ssc-mts', 'cbe');
    if (/\bgd\b|general duty|constable/.test(t)) return pick('ssc', 'ssc-gd', 'cbe');
    return null;
  }
  const cbt2 = /cbt\s*-?\s*2|part\s*a\b/.test(t);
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
