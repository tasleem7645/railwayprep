// Shared test scoring. Legacy tests: single positive/negative rate.
// SSC MTS full/session tests carry `scoringSessions` and per-question
// `session` (1 = qualifying, no negative; 2 = merit, -1). Headline/stored
// score for a full MTS paper is the Session-II merit score out of 150,
// because SSC merit/cutoff is decided on Session-II only.
export function computeTestScore(test, answers = {}) {
  const questions = test?.questions || [];
  const pos = test?.positiveMarks ?? 1;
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
        negativeMarks: s.negativeMarks ?? 0,
        correct: 0, wrong: 0, unattempted: 0, score: 0, negativeDeducted: 0,
      };
    });
  }
  questions.forEach((q) => {
    const userAns = answers[q.id];
    const sessKey = q.session === 1 ? 'I' : q.session === 2 ? 'II' : null;
    const bucket = sessKey ? bySession[sessKey] : null;
    const neg = bucket ? bucket.negativeMarks : (test?.negativeMarks ?? 0.33);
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
