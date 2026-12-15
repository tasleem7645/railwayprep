/**
 * Multi-test saved-session store (localStorage).
 *
 * Previously only ONE in-progress test could be saved
 * (`railwayprep_active_test_session`); starting another test wiped it.
 * Now every started-and-exited test is kept, keyed by testId:
 *   railwayprep_saved_test_sessions_v2  -> { [testId]: session }
 * Heavy question snapshots for custom/ephemeral quizzes live under
 * per-test keys so the per-second autosave never rewrites them:
 *   railwayprep_saved_test_snapshot_<testId> -> test/quiz object
 * The legacy single-session key is migrated on first read and removed.
 */

export const SAVED_SESSIONS_KEY = 'railwayprep_saved_test_sessions_v2';
export const LEGACY_SESSION_KEY = 'railwayprep_active_test_session';
export const SAVED_SESSIONS_EVENT = 'railwayprep:saved-sessions-changed';
const SNAPSHOT_PREFIX = 'railwayprep_saved_test_snapshot_';
const MAX_SAVED = 50;

function readMap() {
  try {
    const raw = localStorage.getItem(SAVED_SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {}
  return {};
}

function writeMap(map) {
  try {
    localStorage.setItem(SAVED_SESSIONS_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('Failed to persist saved test sessions:', e);
  }
  try {
    window.dispatchEvent(new CustomEvent(SAVED_SESSIONS_EVENT));
  } catch {}
}

function migrateLegacy(map) {
  try {
    const legacy = localStorage.getItem(LEGACY_SESSION_KEY);
    if (!legacy) return map;
    const parsed = JSON.parse(legacy);
    if (parsed?.testId && !map[parsed.testId]) {
      map[parsed.testId] = parsed;
      writeMap(map);
    }
    localStorage.removeItem(LEGACY_SESSION_KEY);
  } catch {}
  return map;
}

function withSnapshot(session) {
  if (!session || session.testSnapshot) return session;
  try {
    const raw = localStorage.getItem(SNAPSHOT_PREFIX + session.testId);
    if (raw) return { ...session, testSnapshot: JSON.parse(raw) };
  } catch {}
  return session;
}

/** All saved sessions, newest first, snapshots attached. */
export function loadSavedSessions() {
  const map = migrateLegacy(readMap());
  return Object.values(map)
    .filter((s) => s && s.testId)
    .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
    .map(withSnapshot);
}

export function getSavedSession(testId) {
  if (!testId) return null;
  const map = migrateLegacy(readMap());
  return map[testId] ? withSnapshot(map[testId]) : null;
}

/**
 * Save/refresh one session. `testSnapshot` (custom quiz questions) is
 * stored under its own key and only written when absent/changed by id,
 * so per-second autosaves stay small.
 */
export function saveSavedSession(session) {
  if (!session?.testId) return loadSavedSessions();
  const { testSnapshot, ...rest } = session;
  if (testSnapshot) {
    try {
      const key = SNAPSHOT_PREFIX + session.testId;
      const existing = localStorage.getItem(key);
      const serialized = JSON.stringify(testSnapshot);
      if (existing !== serialized) localStorage.setItem(key, serialized);
    } catch (e) {
      console.warn('Failed to persist test snapshot:', e);
    }
  }
  const map = migrateLegacy(readMap());
  map[session.testId] = { ...rest, savedAt: rest.savedAt || Date.now() };
  // Cap the store: drop oldest beyond MAX_SAVED.
  const entries = Object.values(map).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
  for (const stale of entries.slice(MAX_SAVED)) {
    delete map[stale.testId];
    try { localStorage.removeItem(SNAPSHOT_PREFIX + stale.testId); } catch {}
  }
  writeMap(map);
  return loadSavedSessions();
}

export function removeSavedSession(testId) {
  if (!testId) return loadSavedSessions();
  const map = migrateLegacy(readMap());
  delete map[testId];
  try { localStorage.removeItem(SNAPSHOT_PREFIX + testId); } catch {}
  writeMap(map);
  return loadSavedSessions();
}

export function removeSavedSessions(testIds = []) {
  if (!Array.isArray(testIds) || testIds.length === 0) return loadSavedSessions();
  const map = migrateLegacy(readMap());
  let changed = false;
  for (const id of testIds) {
    if (!id) continue;
    if (map[id]) {
      delete map[id];
      changed = true;
    }
    try { localStorage.removeItem(SNAPSHOT_PREFIX + id); } catch {}
  }
  if (changed) writeMap(map);
  return loadSavedSessions();
}

/** Merge cloud rows ([{test_id, session_data, updated_at}]) into local store.
 *  Newer savedAt wins per test. Returns merged list. */
export function mergeCloudSessions(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return loadSavedSessions();
  const map = migrateLegacy(readMap());
  for (const row of rows) {
    const data = row?.session_data;
    if (!data?.testId) continue;
    const cloudSavedAt = data.savedAt || (row.updated_at ? Date.parse(row.updated_at) : 0);
    const local = map[data.testId];
    if (!local || cloudSavedAt >= (local.savedAt || 0)) {
      const { testSnapshot, ...rest } = data;
      if (testSnapshot) {
        try {
          localStorage.setItem(SNAPSHOT_PREFIX + data.testId, JSON.stringify(testSnapshot));
        } catch {}
      }
      map[data.testId] = { ...rest, savedAt: cloudSavedAt || rest.savedAt || Date.now() };
    }
  }
  writeMap(map);
  return loadSavedSessions();
}

export function sessionProgress(session) {
  const answered = Object.keys(session?.answers || {}).length;
  const total = session?.totalQuestions || session?.testSnapshot?.questions?.length || null;
  return { answered, total };
}

export function formatTimeLeft(seconds) {
  if (seconds == null || Number.isNaN(Number(seconds))) return null;
  const s = Math.max(0, Math.floor(Number(seconds)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m left`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s left`;
  return `${sec}s left`;
}
