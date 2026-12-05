// Bridge to import verified wrong answers from Digialm Answer Key into Mistake Notebook (गलती डायरी)
// and build instant Live Timed CBT Re-Attempt Quizzes directly from a student's own Digialm sheet.
import { notifyStudyStateChanged } from './studySyncEvents';

const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';

export function formatAnswerKeyQuestionForCbt(q, idx = 0, examTitle = 'RRB CBT Response Sheet') {
  const cleanOpts = [0, 1, 2, 3].map((i) => {
    const txt = Array.isArray(q.options) ? q.options[i] : '';
    const hasImg = Array.isArray(q.optionImages) && q.optionImages[i];
    if (txt) return txt;
    return hasImg ? `Option ${String.fromCharCode(65 + i)} (Formula/Diagram)` : `Option ${i + 1}`;
  });
  const rightIdx = q.correctOption ? Math.max(0, Math.min(3, Number(q.correctOption) - 1)) : 0;
  const chosenIdx = q.chosenOption ? Math.max(0, Math.min(3, Number(q.chosenOption) - 1)) : -1;
  const promptTxt = String(q.fullQuestion || q.snippet || `Question ${q.qNo || idx + 1}`).trim();
  const rightText = cleanOpts[rightIdx] || '';

  return {
    id: idx + 1,
    shiftQuestionNo: q.qNo || idx + 1,
    originalId: `ak_${q.id}`,
    section: q.section || 'General',
    subject: q.section || 'General',
    topic: `${String(examTitle || 'RRB Key').slice(0, 34)} • QID ${q.id}`,
    question: { en: promptTxt, hi: promptTxt },
    options: { en: cleanOpts, hi: cleanOpts },
    optionImages: Array.isArray(q.optionImages) ? q.optionImages : [],
    questionImages: Array.isArray(q.questionImages) ? q.questionImages : [],
    image: q.imageUrl || (q.questionImages && q.questionImages[0]) || null,
    userAnswerIndex: chosenIdx,
    correctIndex: rightIdx,
    explanation: {
      en: `Official RRB Digialm Key: Option ${rightIdx + 1} (${rightText}). Question ID: ${q.id}.`,
      hi: `आधिकारिक रेलवे उत्तर कुंजी: विकल्प ${rightIdx + 1} (${rightText})। प्रश्न ID: ${q.id}।`,
    },
    solution: {
      en: `Official RRB Digialm Key: Option ${rightIdx + 1} (${rightText}). Uploaded Question ID: ${q.id}.`,
      hi: `आधिकारिक रेलवे उत्तर कुंजी: विकल्प ${rightIdx + 1} (${rightText})। प्रश्न ID: ${q.id}।`,
    },
  };
}

export function saveWrongAnswerKeyQuestionsToMistakes({
  questions = [],
  examTitle = 'RRB CBT Response Sheet',
} = {}) {
  if (typeof window === 'undefined') return { added: 0, total: 0 };
  const wrongQs = (Array.isArray(questions) ? questions : []).filter(
    (q) => q && q.status === 'wrong' && (q.fullQuestion || q.snippet)
  );
  if (!wrongQs.length) return { added: 0, total: 0 };

  let existing = [];
  try {
    const raw = window.localStorage.getItem(MISTAKE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    existing = Array.isArray(parsed) ? parsed : [];
  } catch {
    existing = [];
  }

  const seenIds = new Set(existing.map((m) => String(m?.id || '')));
  const now = Date.now();
  const toAdd = [];

  wrongQs.forEach((q, idx) => {
    const formatted = formatAnswerKeyQuestionForCbt(q, idx, examTitle);
    const uid = formatted.originalId;
    if (seenIds.has(uid)) return;
    seenIds.add(uid);

    toAdd.push({
      ...formatted,
      id: uid,
      srsStreak: 0,
      srsIntervalDays: 1,
      srsReviewCount: 0,
      srsMastered: false,
      srsNextReviewAt: now,
    });
  });

  const merged = [...toAdd, ...existing].slice(0, 300);
  try {
    window.localStorage.setItem(MISTAKE_STORAGE_KEY, JSON.stringify(merged));
    notifyStudyStateChanged();
  } catch {
    // Ignore storage quota exceptions
  }
  return { added: toAdd.length, total: merged.length };
}

export function buildAnswerKeyPracticeQuiz({ result, mode = 'wrong', maxQuestions = 30 } = {}) {
  const allQs = Array.isArray(result?.questions) ? result.questions : [];
  const filtered = allQs.filter((q) => {
    if (!q || (!q.fullQuestion && !q.snippet)) return false;
    if (mode === 'wrong') return q.status === 'wrong';
    if (mode === 'unattempted') return q.status === 'unattempted';
    if (mode === 'all_weak') return q.status === 'wrong' || q.status === 'unattempted';
    return true;
  });
  if (!filtered.length) return null;

  const picked = filtered.slice(0, maxQuestions);
  const reindexed = picked.map((q, idx) => formatAnswerKeyQuestionForCbt(q, idx, result.examTitle));
  const uniqueSections = Array.from(new Set(reindexed.map((q) => q.section || 'General')));
  const modeLabel =
    mode === 'wrong'
      ? 'My Wrong Shift Questions'
      : mode === 'unattempted'
      ? 'My Skipped Shift Questions'
      : 'My Wrong + Skipped Recovery';

  return {
    id: `ak_reattempt_${Date.now()}`,
    isCustomTopicQuiz: true,
    isFreeDemo: true,
    title: `${modeLabel} (${reindexed.length} Qs)`,
    subTitle: `${result?.examTitle || 'Official RRB Shift'} • Live Re-Attempt CBT`,
    exam: result?.examTitle || 'RRB Official Sheet Re-Attempt',
    stage: 'Shift Recovery CBT',
    category: 'topic-quiz',
    badge: 'Answer Key Recovery',
    badgeColor: 'amber',
    shiftDate: result?.shiftDate || 'Official Response Sheet',
    durationMinutes: Math.max(5, Math.ceil(reindexed.length * 0.9)),
    totalQuestions: reindexed.length,
    maxMarks: Number((reindexed.length * (result?.positivePerCorrect || 1)).toFixed(2)),
    positiveMarks: Number(result?.positivePerCorrect || 1),
    negativeMarks: Number(result?.negativePerWrong ?? 0.33),
    sections: ['All Sections', ...uniqueSections],
    questions: reindexed,
  };
}
