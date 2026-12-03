// Helpers for 1-Question "Challenge Friend" viral deep-links (?challenge=<quizId>:<qIdx>)
import { DAILY_QUIZZES } from '../data/dailyQuizzesData.js';

export function buildChallengeUrl(quizId, qIndex = 0, origin = 'https://railwayprep.com') {
  const safeQuizId = encodeURIComponent(String(quizId || DAILY_QUIZZES[0]?.id || 'daily-science-today'));
  const safeIdx = Math.max(0, Number(qIndex) || 0);
  return `${String(origin).replace(/\/$/, '')}/daily-quiz?challenge=${safeQuizId}:${safeIdx}`;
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
  const quiz = DAILY_QUIZZES.find((q) => q.id === paramObj.quizId) || DAILY_QUIZZES[0];
  if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) return null;
  const safeIdx = paramObj.qIndex % quiz.questions.length;
  return {
    quiz,
    qIndex: safeIdx,
    question: quiz.questions[safeIdx],
  };
}
