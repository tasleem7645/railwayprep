// Answer Key Checker PRO insights — pure, original calculations.
// Everything here is derived only from the student's own response sheet
// result; no external or estimated crowd data is invented.

export const EXAM_GROUPS = [
  { id: 'all', label: 'All RRB Exams', presets: null },
  { id: 'ntpc', label: 'RRB NTPC', presets: ['ntpc-grad-2025', 'ntpc-ug-2025'] },
  { id: 'alp', label: 'RRB ALP', presets: ['alp-cbt1', 'cbt2'] },
  { id: 'groupd', label: 'RRB Group D', presets: ['groupd-2025'] },
  { id: 'tech', label: 'RRB Technician / JE', presets: ['tech3-2024'] },
  { id: 'paramedical', label: 'RRB Paramedical', presets: ['paramedical-2026'] },
];

export const BRANCH_OPTIONS = [
  'All Branches / Trades',
  'Electrical and Allied Engineering',
  'Mechanical and Allied Engineering',
  'Electronics and Allied Engineering',
  'Civil and Allied Engineering',
  'Chemical and Metallurgical',
  'Other Trade / Branch',
];

export const STATE_OPTIONS = [
  'All States',
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal', 'Other',
];

const r2 = (n) => Number(Number(n || 0).toFixed(2));

/**
 * Marks-lost and what-if analysis for a parsed answer-key result.
 * marking: { pos, neg } marks per correct / wrong answer.
 */
export function computeAnswerKeyInsights(result, marking = { pos: 1, neg: 1 / 3 }) {
  if (!result) return null;
  const correct = Number(result.correct ?? result.correctCount ?? 0);
  const wrong = Number(result.wrong ?? result.wrongCount ?? 0);
  const bonus = Number(result.bonus ?? result.bonusCount ?? 0);
  const skipped = Number(result.unattempted ?? result.skippedCount ?? 0);
  const total = Number(result.totalQuestions ?? correct + wrong + bonus + skipped);
  const raw = Number(result.meritSummary?.rawScore ?? result.rawScore ?? 0);
  const attempted = correct + wrong;
  const accuracy = attempted > 0 ? r2((correct / attempted) * 100) : 0;
  const attemptRate = total > 0 ? r2(((attempted + bonus) / total) * 100) : 0;

  const negativeLost = r2(wrong * marking.neg);
  const wrongSwing = r2(wrong * (marking.pos + marking.neg)); // gain if every wrong had been right
  const skippedPotential = r2(skipped * marking.pos);
  // What-if: skipped questions attempted at the student's own accuracy.
  const expectedFromSkipped = skipped > 0 && attempted > 0
    ? r2(skipped * ((correct / attempted) * marking.pos - (wrong / attempted) * marking.neg))
    : 0;
  // What-if: wrong answers left blank instead (no negative marking).
  const scoreIfWrongSkipped = r2(result.zeroGuessScore ?? result.positiveMarks ?? raw + negativeLost);
  // Break-even accuracy: attempting is worthwhile above this accuracy.
  const breakEvenAccuracy = r2((marking.neg / (marking.pos + marking.neg)) * 100);

  const sections = Array.isArray(result.sections) ? result.sections : [];
  const sectionRows = sections
    .filter((s) => Number(s.total) > 0)
    .map((s) => ({
      name: s.name,
      total: Number(s.total),
      correct: Number(s.correct || 0),
      wrong: Number(s.wrong || 0),
      skipped: Number(s.unattempted || 0),
      accuracy: Number(s.accuracy || 0),
      rawScore: r2(s.rawScore),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);
  const weakest = sectionRows.find((s) => s.correct + s.wrong >= 3) || sectionRows[0] || null;
  const strongest = sectionRows.length
    ? [...sectionRows].sort((a, b) => b.accuracy - a.accuracy)[0]
    : null;

  let verdict;
  if (accuracy >= 85 && attemptRate >= 85) verdict = 'Excellent attempt quality — high accuracy with strong coverage.';
  else if (accuracy >= 70) verdict = 'Good accuracy. Reducing wrong answers is your fastest route to more marks.';
  else if (attempted > 0 && accuracy < 50) verdict = 'Accuracy needs work — selective attempting would have scored higher.';
  else verdict = 'Balanced attempt. Focus on your weakest section to gain the next marks.';

  return {
    correct, wrong, bonus, skipped, total, raw, attempted,
    accuracy, attemptRate, negativeLost, wrongSwing, skippedPotential,
    expectedFromSkipped, scoreIfWrongSkipped, breakEvenAccuracy,
    sectionRows, weakest, strongest, verdict,
    isManual: result.format === 'manual_score' || total === 0,
  };
}

export function buildObjectionSummary({ result, flaggedIds = [] }) {
  const lines = [
    'RRB Answer Key — Objection Preparation Summary',
    `Exam: ${result?.examTitle || 'RRB Exam'}`,
    result?.shiftDate ? `Exam date: ${result.shiftDate}` : null,
    `My raw score: ${result?.rawScore ?? '-'} / ${result?.totalQuestions ?? '-'}`,
    '',
    flaggedIds.length
      ? `Question IDs I plan to challenge (${flaggedIds.length}):`
      : 'No question IDs flagged yet. Open "Review your questions", filter by Wrong, and flag any official answer that looks incorrect.',
    ...flaggedIds.map((id, i) => `${i + 1}. Question ID: ${id}`),
    '',
    'Before submitting on the official RRB objection portal:',
    '1. Check the objection window and fee in the official notice for your CEN.',
    '2. Attach a clear source (textbook page, official document) for each challenge.',
    '3. Submit one objection per question and save the payment receipt.',
    '4. Track the final answer key on your RRB zone website.',
  ];
  return lines.filter((l) => l !== null).join('\n');
}
