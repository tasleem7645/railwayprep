// Helpers for Viral 1-Question & Full-CBT "Beat My Score" Challenge deep-links:
// Supports:
// - Daily Quizzes: ?challenge=<quizId>:<qIdx>
// - Repeated PYQs: ?challenge=repeat:<idx>
// - Full / Mini CBT Mock Duel (friend challenge):
//   /challenge?challenge=cbt:<testId>:<score>:<maxMarks>:<accuracy>:<encodedTitle>:<encodedName>:<timeTakenSeconds>
//   Older links without the trailing time segment (and on the home path)
//   still parse. The score in the link is friendly-mode: it is what the
//   challenger chose to share, not a verified rank.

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
  challengerName = 'A RailwayPrep student',
  timeTakenSeconds = 0,
  origin = 'https://railwayprep.com',
} = {}) {
  const cleanOrigin = String(origin).replace(/\/$/, '');
  const safeId = encodeURIComponent(String(testId || 'shift-1'));
  const safeScore = encodeURIComponent(String(score));
  const safeMax = encodeURIComponent(String(maxMarks));
  const safeAcc = encodeURIComponent(String(accuracy));
  const safeTitle = encodeURIComponent(String(testTitle || 'Railway CBT').slice(0, 64));
  const safeName = encodeURIComponent(String(challengerName || 'A RailwayPrep student').slice(0, 40));
  const safeTime = Math.max(0, Math.round(Number(timeTakenSeconds) || 0));
  return `${cleanOrigin}/challenge?challenge=cbt:${safeId}:${safeScore}:${safeMax}:${safeAcc}:${safeTitle}:${safeName}:${safeTime}`;
}

export function formatChallengeTime(totalSeconds = 0) {
  const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
  if (!secs) return null;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export function buildChallengeShareMessage({ challengerName, score, maxMarks, accuracy, testTitle, url }) {
  const name = challengerName || 'A RailwayPrep student';
  const acc = accuracy != null && accuracy !== '' ? ` (${accuracy}% accuracy)` : '';
  return `${name} scored ${score}/${maxMarks}${acc} in "${testTitle}" on RailwayPrep. Attempt the same test free and see if you can beat this score: ${url}`;
}

export function shareChallengeOnWhatsApp(message) {
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
}

export function shareChallengeOnTelegram(url, message) {
  window.open(
    `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer'
  );
}

export async function copyChallengeLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function parseChallengeParam(search = '') {
  const sp = new URLSearchParams(search || '');
  const raw = sp.get('challenge');
  if (!raw) return null;
  const parts = String(raw).split(':');
  const quizId = parts[0]?.trim();
  if (!quizId) return null;

  if (quizId === 'cbt') {
    const safeDecode = (v, fallback) => {
      try {
        return decodeURIComponent(v || '') || fallback;
      } catch {
        return fallback;
      }
    };
    return {
      quizId: 'cbt',
      testId: safeDecode(parts[1], ''),
      score: Number(parts[2] || 0),
      maxMarks: Number(parts[3] || 100),
      accuracy: Number(parts[4] || 0),
      testTitle: safeDecode(parts[5], 'Railway CBT Mock'),
      challengerName: safeDecode(parts[6], 'A RailwayPrep student'),
      timeTakenSeconds: Math.max(0, Number(parts[7] || 0) || 0),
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
  // Visible pool only: future-dated sets must not resolve via challenge links.
  const quizzes = mod.getVisibleDailyQuizzes ? mod.getVisibleDailyQuizzes() : mod.DAILY_QUIZZES || [];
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
