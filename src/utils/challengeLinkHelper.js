// Helpers for Viral 1-Question & Full-CBT "Beat My Score" Challenge deep-links:
// Supports:
// - Daily Quizzes: ?challenge=<quizId>:<qIdx>
// - Repeated PYQs: ?challenge=repeat:<idx>
// - Full / Mini CBT Mock Duel: ?challenge=cbt:<testId>:<score>:<maxMarks>:<accuracy>:<encodedTitle>:<encodedName>

export function buildChallengeUrl(quizId, qIndex = 0, origin = 'https://railwayprep.com') {
  const safeQuizId = encodeURIComponent(String(quizId || 'daily-science-today'));
  const safeIdx = Math.max(0, Number(qIndex) || 0);
  const cleanOrigin = String(origin).replace(/\/$/, '');
  if (safeQuizId === 'repeat') {
    return `${cleanOrigin}/tools/railway-pyq-weightage-repeated?challenge=repeat:${safeIdx}`;
  }
  return `${cleanOrigin}/daily-quiz?challenge=${safeQuizId}:${safeIdx}`;
}

export function buildCbtChallengeUrl({
  testId = '',
  testTitle = 'Railway CBT Mock',
  score = 0,
  maxMarks = 100,
  accuracy = 0,
  challengerName = 'Friend',
  origin = 'https://railwayprep.com',
} = {}) {
  const cleanOrigin = String(origin).replace(/\/$/, '');
  const safeId = encodeURIComponent(String(testId || 'shift-1'));
  const safeScore = encodeURIComponent(String(score));
  const safeMax = encodeURIComponent(String(maxMarks));
  const safeAcc = encodeURIComponent(String(accuracy));
  const safeTitle = encodeURIComponent(String(testTitle || 'Railway CBT').slice(0, 64));
  const safeName = encodeURIComponent(String(challengerName || 'Friend').slice(0, 32));
  return `${cleanOrigin}/?challenge=cbt:${safeId}:${safeScore}:${safeMax}:${safeAcc}:${safeTitle}:${safeName}`;
}

export function parseChallengeParam(search = '') {
  const sp = new URLSearchParams(search || '');
  const raw = sp.get('challenge');
  if (!raw) return null;
  const parts = String(raw).split(':');
  const quizId = parts[0]?.trim();
  if (!quizId) return null;

  if (quizId === 'cbt') {
    return {
      quizId: 'cbt',
      testId: decodeURIComponent(parts[1] || ''),
      score: Number(parts[2] || 0),
      maxMarks: Number(parts[3] || 100),
      accuracy: Number(parts[4] || 0),
      testTitle: decodeURIComponent(parts[5] || 'Railway CBT Mock'),
      challengerName: decodeURIComponent(parts[6] || 'Friend'),
    };
  }

  const qIndex = Math.max(0, Number.parseInt(parts[1] || '0', 10) || 0);
  return { quizId, qIndex };
}

export function resolveChallengePayload(paramObj) {
  if (!paramObj) return null;
  if (paramObj.quizId === 'cbt') {
    return {
      isAsync: false,
      isCbtChallenge: true,
      cbtChallenge: paramObj,
    };
  }
  return { isAsync: true, quizId: paramObj.quizId, qIndex: paramObj.qIndex };
}

export async function resolveChallengePayloadAsync(paramObj) {
  if (!paramObj) return null;
  if (paramObj.quizId === 'cbt') {
    return resolveChallengePayload(paramObj);
  }
  if (paramObj.quizId === 'repeat') {
    const mod = await import('../data/repeatedPyqsBankData.js');
    const bank = mod.REPEATED_PYQS_BANK || [];
    if (!bank.length) return null;
    const safeIdx = Math.max(0, Number(paramObj.qIndex) || 0) % bank.length;
    const qItem = bank[safeIdx];
    return {
      isAsync: false,
      isRepeatedPyq: true,
      quiz: {
        id: 'repeat',
        subject: qItem.chapter || qItem.subject || 'Top Repeated PYQ',
        title: `Verified Repeated PYQ (${qItem.repeatCount}× Shifts)`,
        questions: bank,
      },
      qIndex: safeIdx,
      question: qItem,
    };
  }
  const mod = await import('../data/dailyQuizzesData.js');
  const quizzes = mod.DAILY_QUIZZES || [];
  const quiz = quizzes.find((q) => q.id === paramObj.quizId) || quizzes[0];
  if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) return null;
  const safeIdx = paramObj.qIndex % quiz.questions.length;
  return {
    isAsync: false,
    quiz,
    qIndex: safeIdx,
    question: quiz.questions[safeIdx],
  };
}
