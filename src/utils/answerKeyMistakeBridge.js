// Bridge to import verified wrong answers from Digialm Answer Key directly into Mistake Notebook (गलती डायरी)
import { notifyStudyStateChanged } from './studySyncEvents';

const MISTAKE_STORAGE_KEY = 'railwayprep_mistake_notebook';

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

  for (const q of wrongQs) {
    const uid = `ak_${q.id}`;
    if (seenIds.has(uid)) continue;
    seenIds.add(uid);

    const cleanOpts =
      Array.isArray(q.options) && q.options.length >= 2
        ? [0, 1, 2, 3].map((i) => q.options[i] || `Option ${i + 1}`)
        : ['Option 1', 'Option 2', 'Option 3', 'Option 4'];
    const rightIdx = q.correctOption ? Math.max(0, Math.min(3, Number(q.correctOption) - 1)) : 0;
    const chosenIdx = q.chosenOption ? Math.max(0, Math.min(3, Number(q.chosenOption) - 1)) : -1;
    const promptTxt = String(q.fullQuestion || q.snippet || '').trim();
    const rightText = cleanOpts[rightIdx] || '';

    toAdd.push({
      id: uid,
      shiftQuestionNo: q.qNo,
      subject: q.section || 'General',
      topic: `${String(examTitle || 'RRB Key').slice(0, 34)} • QID ${q.id}`,
      question: { en: promptTxt, hi: promptTxt },
      options: { en: cleanOpts, hi: cleanOpts },
      userAnswerIndex: chosenIdx,
      correctIndex: rightIdx,
      solution: {
        en: `Official RRB Digialm Key: Option ${rightIdx + 1} (${rightText}). Uploaded Question ID: ${q.id}.`,
        hi: `आधिकारिक रेलवे उत्तर कुंजी: विकल्प ${rightIdx + 1} (${rightText})। प्रश्न ID: ${q.id}।`,
      },
      srsStreak: 0,
      srsIntervalDays: 1,
      srsReviewCount: 0,
      srsMastered: false,
      srsNextReviewAt: now,
    });
  }

  const merged = [...toAdd, ...existing].slice(0, 300);
  try {
    window.localStorage.setItem(MISTAKE_STORAGE_KEY, JSON.stringify(merged));
    notifyStudyStateChanged();
  } catch {
    // Ignore storage quota exceptions
  }
  return { added: toAdd.length, total: merged.length };
}
