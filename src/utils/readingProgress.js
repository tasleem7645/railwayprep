/**
 * Reading progress ("continue where you left off") for notes chapters.
 * Guests: localStorage. Logged-in users: also synced through
 * user_study_state.streak_json.readingProgress (see cloudStudySync).
 * Only chapter/section identifiers and scroll offsets are stored —
 * no personal data.
 */

export const READING_PROGRESS_KEY = 'railwayprep_reading_progress_v1';
export const READER_FONT_SCALE_KEY = 'railwayprep_reader_font_scale_v1';
const MAX_ENTRIES = 40;

export function loadReadingProgressMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem(READING_PROGRESS_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeMap(map) {
  try {
    localStorage.setItem(READING_PROGRESS_KEY, JSON.stringify(map));
  } catch {}
}

/** entry: {key, hub, chapterId, title, sectionId, sectionTitle, scrollY, progressPct, lang} */
export function saveReadingProgress(entry) {
  if (!entry?.key) return;
  const map = loadReadingProgressMap();
  const prev = map[entry.key] || {};
  // completedOverride lets a student explicitly un-mark a chapter;
  // ordinary scroll saves never clear a completed chapter.
  const completed =
    entry.completedOverride !== undefined
      ? Boolean(entry.completedOverride)
      : Boolean(entry.completed || prev.completed);
  map[entry.key] = {
    ...entry,
    completed,
    completedAt: completed ? entry.completedAt || prev.completedAt || Date.now() : undefined,
    progressPct: completed ? Math.max(entry.progressPct || 0, 100) : entry.progressPct,
    updatedAt: Date.now(),
  };
  const keys = Object.keys(map).sort((a, b) => (map[b].updatedAt || 0) - (map[a].updatedAt || 0));
  keys.slice(MAX_ENTRIES).forEach((k) => delete map[k]);
  writeMap(map);
}

export function getReadingProgress(key) {
  return loadReadingProgressMap()[key] || null;
}

export function getLatestReadingProgress() {
  const entries = Object.values(loadReadingProgressMap()).filter(
    (e) => e && e.chapterId && !e.completed && (e.scrollY > 300 || e.sectionId)
  );
  entries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return entries[0] || null;
}

/** Mark a chapter fully read (reached the end). Keeps resume data intact. */
export function markChapterCompleted(key) {
  const existing = getReadingProgress(key);
  if (!existing || existing.completed) return;
  saveReadingProgress({ ...existing, completed: true, completedAt: Date.now(), progressPct: 100 });
}

export function clearReadingProgress(key) {
  const map = loadReadingProgressMap();
  delete map[key];
  writeMap(map);
}

/** Merge local + cloud maps; newer entry per chapter wins. */
export function mergeReadingProgress(localMap = {}, cloudMap = {}) {
  const merged = { ...(cloudMap || {}) };
  Object.entries(localMap || {}).forEach(([key, entry]) => {
    if (!merged[key] || (entry?.updatedAt || 0) >= (merged[key]?.updatedAt || 0)) {
      merged[key] = entry;
    }
  });
  return merged;
}

export function writeReadingProgressMap(map) {
  writeMap(map && typeof map === 'object' ? map : {});
}

export function loadReaderFontScale() {
  try {
    const v = parseFloat(localStorage.getItem(READER_FONT_SCALE_KEY));
    if (Number.isFinite(v)) return Math.min(1.4, Math.max(0.9, v));
  } catch {}
  return 1;
}

export function saveReaderFontScale(scale) {
  try {
    localStorage.setItem(READER_FONT_SCALE_KEY, String(scale));
  } catch {}
}

/**
 * True when a phone browser is in "Desktop site" mode: the layout
 * viewport (~980px) is much wider than the physical screen, so
 * desktop breakpoints trigger and text renders physically tiny.
 */
export function isDesktopModeOnPhone() {
  if (typeof window === 'undefined') return false;
  try {
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const screenW = window.screen?.width || 0;
    return Boolean(coarse && screenW > 0 && screenW <= 500 && window.innerWidth > screenW * 1.35);
  } catch {
    return false;
  }
}
