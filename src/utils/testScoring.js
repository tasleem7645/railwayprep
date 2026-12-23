// Shared test scoring. Legacy tests: single positive/negative rate.
// SSC MTS full/session tests carry `scoringSessions` and per-question
// `session` (1 = qualifying, no negative; 2 = merit, -1). Headline/stored
// score for a full MTS paper is the Session-II merit score out of 150,
// because SSC merit/cutoff is decided on Session-II only.
// RRB negative marking is exactly 1/3 mark per wrong answer. Catalog data
// stores it rounded as 0.33 (3,197 tests); display may keep showing 0.33,
// but every score calculation must use the exact fraction, otherwise
// 3 wrong answers deduct 0.99 instead of 1.00 and scores drift by up to
// ~0.1 mark on a full paper. Snap the stored rounded values back.
export function exactNegativeMarks(value, fallback = 1 / 3) {
  const n = Number(value ?? fallback);
  if (!Number.isFinite(n)) return fallback;
  return Math.abs(n - 1 / 3) < 0.01 ? 1 / 3 : n;
}

export function computeTestScore(test, answers = {}) {
  const questions = test?.questions || [];
  const pos = test?.positiveMarks ?? 1;
  // SSC CGL Tier-II Paper-I: scoringGroups (Section-I 180 + Section-II 210
  // merit = 390; Computer 60 qualifying, not in merit).
  const groups = Array.isArray(test?.scoringGroups) ? test.scoringGroups : null;
  if (groups) {
    const byGroup = {};
    groups.forEach((g) => { byGroup[g.key] = { ...g, correct: 0, wrong: 0, unattempted: 0, score: 0, negativeDeducted: 0 }; });
    let correct = 0; let wrong = 0; let unattempted = 0; let negativeDeducted = 0;
    questions.forEach((q) => {
      const bucket = byGroup[q.scoringGroup] || null;
      const neg = exactNegativeMarks(bucket ? (bucket.negativeMarks ?? test?.negativeMarks ?? 1) : (test?.negativeMarks ?? 1), 1);
      const userAns = answers[q.id];
      if (userAns === undefined) { unattempted += 1; if (bucket) bucket.unattempted += 1; }
      else if (userAns === q.correctIndex) { correct += 1; if (bucket) { bucket.correct += 1; bucket.score += pos; } }
      else { wrong += 1; negativeDeducted += neg; if (bucket) { bucket.wrong += 1; bucket.score -= neg; bucket.negativeDeducted += neg; } }
    });
    Object.values(byGroup).forEach((b) => { b.score = Math.max(0, parseFloat(b.score.toFixed(2))); b.negativeDeducted = parseFloat(b.negativeDeducted.toFixed(2)); });
    const meritScore = parseFloat(Object.values(byGroup).filter((b) => b.merit).reduce((a, b) => a + b.score, 0).toFixed(2));
    const meritMax = Object.values(byGroup).filter((b) => b.merit).reduce((a, b) => a + b.maxMarks, 0);
    const totalScore = parseFloat(Object.values(byGroup).reduce((a, b) => a + b.score, 0).toFixed(2));
    return {
      correct, wrong, unattempted,
      score: meritScore, maxMarks: meritMax,
      totalScore, totalMaxMarks: test?.maxMarks || questions.length * pos,
      negativeDeducted: parseFloat(negativeDeducted.toFixed(2)),
      sessionI: null, sessionII: null, isSessionScored: false,
      scoringGroups: Object.values(byGroup), isGroupScored: true,
    };
  }
  const sessions = Array.isArray(test?.scoringSessions) ? test.scoringSessions : null;
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;
  let score = 0;
  let negativeDeducted = 0;
  const bySession = {};
  if (sessions) {
    sessions.forEach((s) => {
      bySession[s.key] = {
        key: s.key, label: s.label, maxMarks: s.maxMarks,
        negativeMarks: exactNegativeMarks(s.negativeMarks ?? 0, 0),
        correct: 0, wrong: 0, unattempted: 0, score: 0, negativeDeducted: 0,
      };
    });
  }
  questions.forEach((q) => {
    const userAns = answers[q.id];
    const sessKey = q.session === 1 ? 'I' : q.session === 2 ? 'II' : null;
    const bucket = sessKey ? bySession[sessKey] : null;
    const neg = bucket ? bucket.negativeMarks : exactNegativeMarks(test?.negativeMarks);
    if (userAns === undefined) {
      unattempted += 1;
      if (bucket) bucket.unattempted += 1;
    } else if (userAns === q.correctIndex) {
      correct += 1;
      score += pos;
      if (bucket) { bucket.correct += 1; bucket.score += pos; }
    } else {
      wrong += 1;
      score -= neg;
      negativeDeducted += neg;
      if (bucket) { bucket.wrong += 1; bucket.score -= neg; bucket.negativeDeducted += neg; }
    }
  });
  Object.values(bySession).forEach((b) => {
    b.score = Math.max(0, parseFloat(b.score.toFixed(2)));
    b.negativeDeducted = parseFloat(b.negativeDeducted.toFixed(2));
  });
  const isMtsFull = Boolean(sessions && bySession.I && bySession.II);
  const headlineScore = isMtsFull ? bySession.II.score : Math.max(0, parseFloat(score.toFixed(2)));
  const headlineMax = isMtsFull ? bySession.II.maxMarks : (test?.maxMarks || questions.length * pos);
  return {
    correct, wrong, unattempted,
    score: headlineScore,
    maxMarks: headlineMax,
    totalScore: Math.max(0, parseFloat(score.toFixed(2))),
    totalMaxMarks: test?.maxMarks || questions.length * pos,
    negativeDeducted: parseFloat(negativeDeducted.toFixed(2)),
    sessionI: bySession.I || null,
    sessionII: bySession.II || null,
    isSessionScored: Boolean(sessions),
  };
}

export const MTS_QUALIFYING_PCT = { UR: 30, OBC: 25, EWS: 25 };
export function mtsQualifyingPct(category) {
  return MTS_QUALIFYING_PCT[String(category || 'UR').toUpperCase()] ?? 20;
}
