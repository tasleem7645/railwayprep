/**
 * Permanent instant-update system.
 *
 * Every deploy carries a unique build id (see vite.config.js): compiled into
 * this bundle, published at /version.json (no-store) and stamped into the
 * service worker. The running app compares its own id with the server's on
 * load, on tab focus/visibility return, on reconnect and every 5 minutes.
 * A mismatch means a newer version is live; UpdateManager then refreshes the
 * client automatically (or defers while a test/payment/login flow is open).
 */

// eslint-disable-next-line no-undef
export const BUILD_ID =
  typeof __RP_BUILD_ID__ !== 'undefined' ? __RP_BUILD_ID__ : 'dev';

export const UPDATE_CHECK_INTERVAL_MS = 60 * 1000;
export const UPDATE_AVAILABLE_EVENT = 'rp:update-available';

const RELOAD_GUARD_PREFIX = 'rp_update_reloaded_';
const STORAGE_MIGRATION_KEY = 'rp_storage_migration_v';
const STORAGE_MIGRATION_VERSION = 2;

/** Fetch the live build id, bypassing every cache layer. Null on failure. */
export async function fetchServerBuildId() {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
      credentials: 'same-origin',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.version === 'string' && data.version ? data.version : null;
  } catch {
    return null;
  }
}

/**
 * Reload exactly once per target version. If we already reloaded for this
 * version and still see a mismatch (partial CDN rollout), do not loop —
 * the caller shows a manual-refresh banner instead.
 * Returns true if a reload was triggered.
 */
export function reloadOnceForVersion(version) {
  try {
    const key = RELOAD_GUARD_PREFIX + version;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {}
  // Cache-busting navigation: a plain reload can be answered from the
  // browser HTTP cache / BFCache with the OLD html+JS, after which the
  // once-per-version guard blocks any further attempt and the user stays
  // on the old style. A unique query forces a fresh document; the app
  // strips the parameter on boot (see main.jsx).
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_rpupdate', version);
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
  return true;
}

export function hasReloadedForVersion(version) {
  try {
    return Boolean(sessionStorage.getItem(RELOAD_GUARD_PREFIX + version));
  } catch {
    return false;
  }
}

/**
 * One-time, versioned cleanup of legacy UI/theme keys left by old builds in
 * old browsers. User data (progress, streaks, saved tests, auth) is never
 * touched. Bump STORAGE_MIGRATION_VERSION when a future cleanup is needed.
 */
export function runLegacyStorageMigration() {
  try {
    const done = Number(localStorage.getItem(STORAGE_MIGRATION_KEY) || 0);
    if (done >= STORAGE_MIGRATION_VERSION) return;
    [
      'railwayprep_theme_v1',
      'railwayprep_theme',
      'theme',
      'rp_theme',
      'railwayprep_dark_mode',
      'rp_dark_mode',
    ].forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(STORAGE_MIGRATION_KEY, String(STORAGE_MIGRATION_VERSION));
  } catch {}
  // Theme itself is owned by src/utils/theme.js (site-wide light/dark);
  // this migration only clears pre-redesign legacy keys above.
}
