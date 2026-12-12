// Previous answer-key checks, saved ONLY on this device (localStorage).
// One user often checks ranks for multiple students (friends/family), so
// each check is remembered with name + exam + link to recheck in one tap.
// Names and answer-key links are never uploaded to any server.

export const PREVIOUS_CHECKS_KEY = 'railwayprep_ak_previous_checks_v1';
export const PREVIOUS_CHECKS_LIMIT = 20;

function readList() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PREVIOUS_CHECKS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => x && x.id) : [];
  } catch {
    return [];
  }
}

function writeList(list) {
  try {
    window.localStorage.setItem(PREVIOUS_CHECKS_KEY, JSON.stringify(list.slice(0, PREVIOUS_CHECKS_LIMIT)));
  } catch { /* private mode / quota */ }
  return list.slice(0, PREVIOUS_CHECKS_LIMIT);
}

function hashStr(str = '') {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = (((h << 5) + h) ^ str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// Identity: same link = same student check. Without a link (uploaded file),
// fall back to name + shift so two students in the same shift stay separate.
export function previousCheckId({ link = '', candidateName = '', shiftKey = '', examPreset = '' } = {}) {
  if (link) return `lnk_${hashStr(link.trim().toLowerCase())}`;
  return `sheet_${hashStr(`${candidateName.trim().toLowerCase()}|${shiftKey}|${examPreset}`)}`;
}

export function loadPreviousChecks() {
  return readList().sort((a, b) => (b.checkedAt || 0) - (a.checkedAt || 0));
}

export function savePreviousCheck(entry) {
  if (!entry?.id) return loadPreviousChecks();
  const prev = readList();
  const existing = prev.find((x) => x.id === entry.id);
  const merged = {
    ...existing,
    ...entry,
    // Keep a user-set nickname across rechecks.
    nickname: entry.nickname ?? existing?.nickname ?? '',
    checkedAt: entry.checkedAt || Date.now(),
  };
  const next = [merged, ...prev.filter((x) => x.id !== entry.id)];
  return writeList(next);
}

export function updatePreviousCheck(id, patch) {
  const next = readList().map((x) => (x.id === id ? { ...x, ...patch } : x));
  return writeList(next);
}

export function deletePreviousCheck(id) {
  return writeList(readList().filter((x) => x.id !== id));
}

export function clearPreviousChecks() {
  try { window.localStorage.removeItem(PREVIOUS_CHECKS_KEY); } catch { /* ignore */ }
  return [];
}
