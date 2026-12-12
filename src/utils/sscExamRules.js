// SSC GD + SSC MTS answer-key rules — config-driven so CGL/CHSL/Steno/JE
// can be added later without touching the checker UI.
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
};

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
export function scoreSscSheet(examId, rawInput) {
  const exam = SSC_EXAMS[examId];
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
  const sessionScore = (sess) => sections.filter((s) => s.session === sess)
    .reduce((a, s) => ({ score: a.score + s.score, max: a.max + s.maxMarks }), { score: 0, max: 0 });

  return {
    exam, parsed, questions, sections,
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
export function buildSscSampleHtml(examId) {
  const exam = SSC_EXAMS[examId];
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
    `<tr><td>Test Name</td><td>${exam.label} Sample Shift</td></tr></table></div>${secs}</body></html>`;
}
