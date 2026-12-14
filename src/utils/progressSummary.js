/**
 * Real-progress summaries for test sections, notes sections and the
 * dashboard. Everything here is derived from the student's own stored
 * data (attempt summaries, reading progress, PYQ attempts) — empty
 * data yields an honest 0% / "Not started yet", never invented numbers.
 */

export function pctOf(done, total) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}

/**
 * Progress for a bucket of catalogue test items.
 * items: [{ test: { id } }]; attemptSummaries: { [testId]: summary }
 * Returns { done, total, pct, label, note } for ServiceHub tile.progress.
 * note is a score-trend hint, only when at least two attempts exist.
 */
export function testBucketProgress(items, attemptSummaries = {}) {
  const list = Array.isArray(items) ? items : [];
  const total = list.length;
  if (!total) return { done: 0, total: 0, pct: 0, label: 'Not started yet • 0%', note: null };
  const attempts = list
    .map((item) => attemptSummaries[item.test?.id])
    .filter(Boolean)
    .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  const done = attempts.length;
  const pct = pctOf(done, total);
  let note = null;
  if (attempts.length >= 2) {
    const scorePct = (a) => ((a.score || 0) / Math.max(1, a.totalMarks || 100)) * 100;
    const latest = scorePct(attempts[attempts.length - 1]);
    const previous = attempts.slice(0, -1).reduce((s, a) => s + scorePct(a), 0) / (attempts.length - 1);
    const delta = Math.round(latest - previous);
    if (delta >= 3) note = `Score trend: improving (+${delta}%)`;
    else if (delta <= -3) note = `Score trend: down ${delta}% — revise weak topics`;
    else note = 'Score trend: steady';
  }
  return {
    done,
    total,
    pct,
    label: done > 0 ? `${done} of ${total} completed • ${pct}%` : 'Not started yet • 0%',
    note,
  };
}

/**
 * Notes progress for a set of chapters.
 * chapters: [{ id, status? }] (only live chapters count when status set)
 * progressMap: reading-progress map keyed `${hub}:${chapterId}`
 * Average read % across chapters, plus completed count.
 */
export function chaptersReadingProgress(hub, chapters, progressMap = {}) {
  const live = (chapters || []).filter((c) => !c.status || c.status === 'live');
  if (!live.length) return null;
  let sum = 0;
  let completed = 0;
  let started = 0;
  live.forEach((ch) => {
    const entry = progressMap[`${hub}:${ch.id}`];
    const pct = entry?.completed ? 100 : Math.min(100, Math.max(0, entry?.progressPct || 0));
    sum += pct;
    if (entry?.completed) completed += 1;
    if (pct > 0 || entry?.completed) started += 1;
  });
  const pct = Math.round(sum / live.length);
  return {
    pct,
    completed,
    started,
    total: live.length,
    label:
      started > 0
        ? `${completed} of ${live.length} chapters completed • ${pct}% read`
        : 'Not started yet • 0% read',
  };
}

/** Single-chapter tile progress from its reading-progress entry. */
export function chapterTileProgress(entry) {
  if (!entry) return { pct: 0, label: 'Not started yet • 0% read' };
  if (entry.completed) return { pct: 100, label: 'Completed • 100% read', tone: 'green' };
  const pct = Math.min(100, Math.max(0, Math.round(entry.progressPct || 0)));
  return { pct, label: pct > 0 ? `${pct}% read` : 'Started • 0% read' };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Chapters due for revision: completed (or mostly read) more than
 * 7 days ago and not touched since. Newest-due first, capped.
 */
export function revisionDueChapters(progressMap = {}, now = Date.now(), limit = 3) {
  return Object.values(progressMap)
    .filter((e) => e && e.chapterId && e.title)
    .map((e) => {
      const lastTouched = e.updatedAt || e.completedAt || 0;
      const daysAgo = Math.floor((now - lastTouched) / DAY_MS);
      return { ...e, daysAgo };
    })
    .filter((e) => (e.completed || (e.progressPct || 0) >= 80) && e.daysAgo > 7)
    .sort((a, b) => b.daysAgo - a.daysAgo)
    .slice(0, limit);
}
