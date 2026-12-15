/**
 * Pure IST live-window clock constants and daily exam rotation list.
 * Zero heavy imports so top-level navigation bars remain ultra-lightweight.
 */

export const LIVE_WINDOW_START_HOUR_IST = 9;
export const LIVE_WINDOW_END_HOUR_IST = 21;

export const IST_OFFSET_MS = 5.5 * 3600 * 1000;
export const DAY_MS = 86_400_000;

export const LIVE_EXAM_ROTATION = [
  { key: 'ntpc', label: 'RRB NTPC' },
  { key: 'alp', label: 'RRB ALP' },
  { key: 'group-d', label: 'RRB Group D' },
  { key: 'technician', label: 'RRB Technician' },
  { key: 'rpf', label: 'RPF SI & Constable' },
  { key: 'je', label: 'RRB JE' },
];

export function getIstDateParts(nowMs = Date.now()) {
  const ist = new Date(nowMs + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const dayIndex = Math.floor(Date.UTC(year, month, day) / DAY_MS);
  const midnightUtcMs = Date.UTC(year, month, day) - IST_OFFSET_MS;
  return { year, month, day, dateKey, dayIndex, midnightUtcMs };
}

export function formatLiveCountdownClock(ms = 0) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * True for any Live Contest or Live Practice test (Daily Live, Subject Live, Weekend Mega).
 * These strictly require a signed-in user before entry so AIR rank, anti-cheat logs,
 * 9 PM Mystery Gifts, and Winner Certificates attach to verified accounts.
 */
export function isLivePortalTest(test) {
  if (!test) return false;
  if (test.isLiveDaily || test.isLiveMegaMock || test.isLivePractice) return true;
  const id = String(test.id || test.test_id || '').trim();
  return /^live_(daily|subject|mega|practice)_/.test(id);
}
