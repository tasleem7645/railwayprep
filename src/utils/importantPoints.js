/**
 * "मेरे Important Points" — pinned/Imp blocks collected across chapters.
 * Snapshot entries (title/snippet captured at pin time) so the page renders
 * without loading every chapter bundle. Guests: localStorage. Logged-in:
 * synced through user_study_state.streak_json.importantPoints (cloudStudySync).
 * Unpinning writes a tombstone (pinned:false) so removal syncs too.
 */

export const IMPORTANT_POINTS_KEY = 'railwayprep_important_points_v1';
export const NCERT_MASTERY_KEY = 'railwayprep_ncert_mastery_v1';
const MAX_ENTRIES = 300;

export function loadImportantPointsMap() {
  try {
    const parsed = JSON.parse(localStorage.getItem(IMPORTANT_POINTS_KEY) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function writeImportantPointsMap(map) {
  try {
    localStorage.setItem(IMPORTANT_POINTS_KEY, JSON.stringify(map || {}));
  } catch {}
}

export function importantPointId(hub, chapterId, blockId) {
  return `${hub}:${chapterId}:${blockId}`;
}

/** entry: {hub, chapterId, chapterTitle, sectionId, sectionTitle, blockId, title, snippet, lang} */
export function setImportantPoint(entry, pinned) {
  if (!entry?.chapterId || !entry?.blockId) return;
  const id = importantPointId(entry.hub || 'ncert', entry.chapterId, entry.blockId);
  const map = loadImportantPointsMap();
  map[id] = { ...map[id], ...entry, id, pinned: Boolean(pinned), updatedAt: Date.now() };
  const keys = Object.keys(map).sort((a, b) => (map[b].updatedAt || 0) - (map[a].updatedAt || 0));
  keys.slice(MAX_ENTRIES).forEach((k) => delete map[k]);
  writeImportantPointsMap(map);
}

export function isImportantPoint(hub, chapterId, blockId) {
  return Boolean(loadImportantPointsMap()[importantPointId(hub, chapterId, blockId)]?.pinned);
}

/**
 * All currently pinned points: snapshot entries plus legacy NCERT mastery
 * pins made before snapshots existed (title resolved lazily by the page).
 */
export function listImportantPoints() {
  const map = loadImportantPointsMap();
  const items = Object.values(map).filter((e) => e && e.pinned);
  const seen = new Set(items.map((e) => e.id));
  try {
    const mastery = JSON.parse(localStorage.getItem(NCERT_MASTERY_KEY) || '{}');
    Object.entries(mastery || {}).forEach(([chapterId, group]) => {
      Object.entries(group?.pinned || {}).forEach(([blockId, on]) => {
        if (!on) return;
        const id = importantPointId('ncert', chapterId, blockId);
        if (seen.has(id)) return;
        // A tombstone means the student removed it from the page — respect it.
        if (map[id] && !map[id].pinned) return;
        items.push({
          id,
          hub: 'ncert',
          chapterId,
          blockId,
          sectionId: blockId.replace(/_\d+$/, ''),
          legacy: true,
          updatedAt: 0,
        });
      });
    });
  } catch {}
  return items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function countImportantPoints() {
  return listImportantPoints().length;
}

/** Remove from page: tombstone snapshot + clear legacy mastery flag. */
export function removeImportantPoint(item) {
  if (!item) return;
  setImportantPoint(item, false);
  if (item.hub === 'ncert') {
    try {
      const mastery = JSON.parse(localStorage.getItem(NCERT_MASTERY_KEY) || '{}');
      if (mastery[item.chapterId]?.pinned) {
        mastery[item.chapterId].pinned[item.blockId] = false;
        localStorage.setItem(NCERT_MASTERY_KEY, JSON.stringify(mastery));
      }
    } catch {}
  }
}

/** Merge local + cloud maps; newer entry per point wins (tombstones included). */
export function mergeImportantPoints(localMap = {}, cloudMap = {}) {
  const merged = { ...(cloudMap || {}) };
  Object.entries(localMap || {}).forEach(([key, entry]) => {
    if (!merged[key] || (entry?.updatedAt || 0) >= (merged[key]?.updatedAt || 0)) {
      merged[key] = entry;
    }
  });
  return merged;
}

export function cleanSnippet(text, max = 220) {
  const plain = String(text || '')
    .replace(/\*\*|==|\$\$?|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? `${plain.slice(0, max)}…` : plain;
}
