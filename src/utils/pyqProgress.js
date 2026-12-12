/**
 * Persistent PYQ Explorer Progress & Starred Bookmarks Storage
 */

import { notifyStudyStateChanged } from './studySyncEvents.js';

export const PROGRESS_KEY = 'railwayprep_pyq_progress_v1';

export function loadPyqProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        attempts: parsed?.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
        bookmarks: parsed?.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
      };
    }
  } catch {}
  return { attempts: {}, bookmarks: {} };
}

function persistProgress(state) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {}
  notifyStudyStateChanged();
}

export function savePyqAttempt(uid, pickedOpt, isCorrect, meta = null) {
  const cur = loadPyqProgress();
  const prevEntry = cur.attempts?.[uid] || {};
  const next = {
    ...cur,
    attempts: {
      ...cur.attempts,
      [uid]: {
        pickedOpt,
        isCorrect: Boolean(isCorrect),
        updatedAt: Date.now(),
        ...(meta?.subject ? { subject: meta.subject } : prevEntry.subject ? { subject: prevEntry.subject } : {}),
        ...(meta?.chapter ? { chapter: meta.chapter } : prevEntry.chapter ? { chapter: prevEntry.chapter } : {}),
        ...(meta?.topic ? { topic: meta.topic } : prevEntry.topic ? { topic: prevEntry.topic } : {}),
      },
    },
  };
  persistProgress(next);
  return next;
}

export function clearPyqAttempt(uid) {
  const cur = loadPyqProgress();
  const nextAttempts = { ...cur.attempts };
  delete nextAttempts[uid];
  const next = { ...cur, attempts: nextAttempts };
  persistProgress(next);
  return next;
}

export function togglePyqBookmark(uid) {
  const cur = loadPyqProgress();
  const nextBookmarks = { ...cur.bookmarks };
  if (nextBookmarks[uid]) {
    delete nextBookmarks[uid];
  } else {
    nextBookmarks[uid] = true;
  }
  const next = { ...cur, bookmarks: nextBookmarks };
  persistProgress(next);
  return next;
}

/**
 * Chapter PYQ practice (notes readers) reuses this same store, so
 * attempts/bookmarks sync to the account through pyq_progress_json
 * exactly like PYQ Explorer progress. UIDs are namespaced per chapter.
 */
export function chapterPyqUid(hub, chapterId, questionId) {
  return `chapter:${hub}:${chapterId}:${questionId}`;
}

export function loadChapterPyqAnswers(hub, chapterId, questionIds = []) {
  const { attempts } = loadPyqProgress();
  const answers = {};
  questionIds.forEach((qid) => {
    const entry = attempts[chapterPyqUid(hub, chapterId, qid)];
    if (entry && entry.pickedOpt !== undefined && entry.pickedOpt !== null) {
      answers[qid] = entry.pickedOpt;
    }
  });
  return answers;
}

export function saveChapterPyqAnswer(hub, chapterId, question, pickedOpt, meta = {}) {
  return savePyqAttempt(
    chapterPyqUid(hub, chapterId, question.id),
    pickedOpt,
    pickedOpt === question.correctIndex,
    { subject: meta.subject, chapter: meta.chapter || chapterId, topic: meta.topic }
  );
}

export function clearChapterPyqAnswers(hub, chapterId, questionIds = []) {
  const cur = loadPyqProgress();
  const nextAttempts = { ...cur.attempts };
  questionIds.forEach((qid) => delete nextAttempts[chapterPyqUid(hub, chapterId, qid)]);
  persistProgress({ ...cur, attempts: nextAttempts });
}

export function isChapterPyqBookmarked(hub, chapterId, questionId, bookmarks = null) {
  const map = bookmarks || loadPyqProgress().bookmarks;
  return Boolean(map[chapterPyqUid(hub, chapterId, questionId)]);
}

export function toggleChapterPyqBookmark(hub, chapterId, questionId) {
  return togglePyqBookmark(chapterPyqUid(hub, chapterId, questionId));
}

/**
 * Per-chapter PYQ stats from stored attempts, for weak-chapter
 * highlighting on notes tiles. Key: `${hub}:${chapterId}`.
 */
export function chapterPyqStatsByChapter() {
  const { attempts } = loadPyqProgress();
  const stats = {};
  Object.entries(attempts).forEach(([uid, entry]) => {
    const parts = uid.split(':');
    if (parts[0] !== 'chapter' || parts.length < 4) return;
    const key = `${parts[1]}:${parts[2]}`;
    if (!stats[key]) stats[key] = { attempted: 0, correct: 0 };
    stats[key].attempted += 1;
    if (entry?.isCorrect) stats[key].correct += 1;
  });
  Object.values(stats).forEach((s) => {
    s.accuracy = s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0;
    s.weak = s.attempted >= 3 && s.accuracy < 60;
  });
  return stats;
}
