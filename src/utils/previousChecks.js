// Previous answer-key checks, saved ONLY on this device (localStorage).
// One user often checks ranks for multiple students (friends/family), so
// each check is remembered with name + exam + link to recheck in one tap.
// Names and answer-key links are never uploaded to any server.
//
// Board separation: every entry carries a `board` id ('rrb', 'ssc',
// 'up-police', 'ctet', 'banking', 'upsc', 'state'). Each checker loads,
// shows and clears ONLY its own board's checks, so an SSC check never
// appears inside the Railway checker (and vice versa). Entries saved
// before boards existed have no `board` field: the board is inferred
// from the exam preset / exam name, and anything unrecognisable is kept
// under 'other' — preserved on the device, never deleted or mixed into
// a board's list.

export const PREVIOUS_CHECKS_KEY = 'railwayprep_ak_previous_checks_v1';
// Cap is per board, so heavy use of one checker cannot evict another
// board's saved checks.
export const PREVIOUS_CHECKS_LIMIT = 20;

export const PREVIOUS_CHECK_BOARDS = ['rrb', 'ssc', 'up-police', 'ctet', 'banking', 'upsc', 'state', 'other'];

// Infer the board for a legacy entry (no `board` field) from its exam
// preset / exam name. Order matters: Bihar SSC (BSSC) is a state exam,
// not SSC; RRB JE presets must not be read as SSC JE.
export function inferPreviousCheckBoard(entry = {}) {
  if (entry.board && PREVIOUS_CHECK_BOARDS.includes(entry.board)) return entry.board;
  const preset = String(entry.examPreset || '').toLowerCase();
  const name = `${entry.examLabel || ''} ${entry.examTitle || ''}`.toLowerCase();

  if (/^(bihar|mp|rajasthan)-police|^upsssc-|^bssc-|^dsssb-/.test(preset)) return 'state';
  if (preset.startsWith('ssc-')) return 'ssc';
  if (preset.startsWith('up-police-')) return 'up-police';
  if (preset.startsWith('ctet-')) return 'ctet';
  if (/^(ibps|sbi|rbi)-/.test(preset)) return 'banking';
  if (preset.startsWith('upsc-')) return 'upsc';
  if (/^(ntpc|alp|groupd|tech[13]|je-cbt|rpf|paramedical|ministerial|section-controller|station-master)/.test(preset)
    || preset === 'cbt2') return 'rrb';

  if (/\bbssc\b|bihar ssc|dsssb|upsssc|bihar police|mp police|rajasthan police/.test(name)) return 'state';
  if (/\bssc\b/.test(name)) return 'ssc';
  if (/up police|uttar pradesh police/.test(name)) return 'up-police';
  if (/\bctet\b/.test(name)) return 'ctet';
  if (/\bibps\b|\bsbi\b|\brbi\b/.test(name)) return 'banking';
  if (/\bupsc\b|civil services/.test(name)) return 'upsc';
  if (/\brrb\b|railway|\bntpc\b|\balp\b|group d|technician|\brpf\b|assistant loco pilot/.test(name)) return 'rrb';

  return 'other';
}

function withBoard(entry) {
  return { ...entry, board: inferPreviousCheckBoard(entry) };
}

function readList() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PREVIOUS_CHECKS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => x && x.id).map(withBoard) : [];
  } catch {
    return [];
  }
}

function writeList(list) {
  const counts = {};
  const capped = list.filter((x) => {
    const board = inferPreviousCheckBoard(x);
    counts[board] = (counts[board] || 0) + 1;
    return counts[board] <= PREVIOUS_CHECKS_LIMIT;
  });
  try {
    window.localStorage.setItem(PREVIOUS_CHECKS_KEY, JSON.stringify(capped));
  } catch { /* private mode / quota */ }
  return capped;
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

// loadPreviousChecks() with no board returns every board (legacy callers
// such as rank-change probing). Pass a board id to get only that board.
export function loadPreviousChecks(board = null) {
  const sorted = readList().sort((a, b) => (b.checkedAt || 0) - (a.checkedAt || 0));
  return board ? sorted.filter((x) => x.board === board) : sorted;
}

// Returns the saved list scoped to the entry's board (when the entry
// carries one) so a checker state never picks up other boards' checks.
export function savePreviousCheck(entry) {
  if (!entry?.id) return loadPreviousChecks(entry?.board || null);
  const prev = readList();
  const existing = prev.find((x) => x.id === entry.id);
  const merged = withBoard({
    ...existing,
    ...entry,
    // Keep a user-set nickname across rechecks.
    nickname: entry.nickname ?? existing?.nickname ?? '',
    checkedAt: entry.checkedAt || Date.now(),
  });
  const next = writeList([merged, ...prev.filter((x) => x.id !== entry.id)]);
  return entry.board ? next.filter((x) => x.board === merged.board) : next;
}

export function updatePreviousCheck(id, patch, board = null) {
  const next = writeList(readList().map((x) => (x.id === id ? withBoard({ ...x, ...patch }) : x)));
  return board ? next.filter((x) => x.board === board) : next;
}

export function deletePreviousCheck(id, board = null) {
  const next = writeList(readList().filter((x) => x.id !== id));
  return board ? next.filter((x) => x.board === board) : next;
}

// clearPreviousChecks(board) removes ONLY that board's checks and returns
// that board's (now empty) list; other boards stay untouched. With no
// board it keeps the legacy clear-everything behaviour.
export function clearPreviousChecks(board = null) {
  if (!board) {
    try { window.localStorage.removeItem(PREVIOUS_CHECKS_KEY); } catch { /* ignore */ }
    return [];
  }
  writeList(readList().filter((x) => x.board !== board));
  return [];
}
