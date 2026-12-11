/**
 * Auto-recovery for stale Vite lazy-chunk deployments.
 *
 * After a new deploy, an already-open page (or a service-worker-cached
 * index) can reference a hashed chunk that no longer exists, producing
 * "Failed to fetch dynamically imported module" or a MIME-type error when
 * the host answers the missing .js request with the SPA HTML fallback.
 *
 * Recovery: reload exactly once per running build version to fetch a fresh
 * index and fresh chunks. The guard is keyed by BUILD_ID, so a genuinely
 * new deploy may recover again, while a persistently broken build shows
 * the clean error page instead of looping. Technical details are logged
 * to the console only and never shown to students.
 */

import { BUILD_ID } from './appUpdate';

const GUARD_PREFIX = 'rp_chunk_reloaded_';

function guardKey() {
  return GUARD_PREFIX + BUILD_ID;
}

export function isChunkLoadError(err) {
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('chunkloaderror') ||
    msg.includes('loading chunk') ||
    // SPA HTML fallback served for a missing .js chunk
    (msg.includes('module script') && msg.includes('mime')) ||
    msg.includes('expected a javascript') ||
    msg.includes('failed to load module script')
  );
}

/** True if we already auto-reloaded for this build version. */
export function hasChunkReloaded() {
  try {
    return Boolean(sessionStorage.getItem(guardKey()));
  } catch {
    return false;
  }
}

/**
 * Reload with shell caches bypassed so the browser fetches the fresh index
 * and chunk hashes. User data (login, progress, saved tests) is never
 * wiped. `manual` clears the once-per-version guard so a student tapping
 * Reload on the error page can always retry.
 */
export async function forceFreshReload({ manual = false } = {}) {
  if (manual) {
    try {
      sessionStorage.removeItem(guardKey());
    } catch {}
  }
  try {
    if (typeof caches !== 'undefined' && caches.keys) {
      const keys = await caches.keys();
      // Keep the offline travel pack; drop shell caches that may hold a
      // stale index referencing deleted chunks.
      await Promise.all(
        keys.filter((k) => k !== 'railwayprep-travel-v1').map((k) => caches.delete(k))
      );
    }
  } catch {}
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('_r', Date.now().toString(36));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

/**
 * Auto-reload once per build version on a chunk-load failure.
 * Returns true if a reload was triggered.
 */
export function triggerOneTimeChunkReload() {
  try {
    if (sessionStorage.getItem(guardKey())) return false;
    sessionStorage.setItem(guardKey(), String(Date.now()));
  } catch {
    // sessionStorage unavailable: still attempt the reload; the fresh page
    // load is the recovery path.
  }
  forceFreshReload();
  return true;
}

export function lazyWithRetry(factory, reactLazy) {
  return reactLazy(() =>
    factory().catch((err) => {
      if (isChunkLoadError(err)) {
        console.error('Chunk load failed, recovering with a fresh reload:', err);
        if (triggerOneTimeChunkReload()) {
          // Never-resolving promise while the browser replaces the page.
          return new Promise(() => {});
        }
      }
      throw err;
    })
  );
}
