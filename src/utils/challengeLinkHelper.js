// Helpers for Viral 1-Question "Challenge Friend" deep-links:
// Supports Daily Quizzes (?challenge=<quizId>:<qIdx>) & Repeated PYQs (?challenge=repeat:<idx>)
import { DAILY_QUIZZES } from '../data/dailyQuizzesData.js';

export function buildChallengeUrl(quizId, qIndex = 0, origin = 'https://railwayprep.com') {
  const safeQuizId = encodeURIComponent(String(quizId || DAILY_QUIZZES[0]?.id || 'daily-science-today'));
  const safeIdx = Math.max(0, Number(qIndex) || 0);
  const cleanOrigin = String(origin).replace(/\/$/, '');
  if (safeQuizId === 'repeat') {
    return `${cleanOrigin}/tools/railway-pyq-weightage-repeated?challenge=repeat:${safeIdx}`;
  }
  return `${cleanOrigin}/daily-quiz?challenge=${safeQuizId}:${safeIdx}`;
}

export function parseChallengeParam(search = '') {
  const sp = new URLSearchParams(search || '');
  const raw = sp.get('challenge');
  if (!raw) return null;
  const parts = String(raw).split(':');
  const quizId = parts[0]?.trim();
  const qIndex = Math.max(0, Number.parseInt(parts[1] || '0', 10) || 0);
  if (!quizId) return null;
  return { quizId, qIndex };
}

export function resolveChallengePayload(paramObj) {
  if (!paramObj) return null;
  if (paramObj.quizId === 'repeat') {
    return { isAsync: true, quizId: 'repeat', qIndex: paramObj.qIndex };
  }
  const quiz = DAILY_QUIZZES.find((q) => q.id === paramObj.quizId) || DAILY_QUIZZES[0];
  if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) return null;
  const safeIdx = paramObj.qIndex % quiz.questions.length;
  return {
    isAsync: false,
    quiz,
    qIndex: safeIdx,
    question: quiz.questions[safeIdx],
  };
}

export async function resolveChallengePayloadAsync(paramObj) {
  if (!paramObj) return null;
  if (paramObj.quizId !== 'repeat') {
    return resolveChallengePayload(paramObj);
  }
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
