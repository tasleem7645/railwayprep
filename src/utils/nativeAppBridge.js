/**
 * Native Android + Web Fallback Bridge for RailwayPrep PRO.
 * Safely upgrades Capacitor WebView (v1.0.3 - v1.0.7+) with:
 *  - Dynamic Dark/Light Status & Navigation bar sync
 *  - Screen Wake-Lock during timed CBT exams
 *  - Subtle haptic feedback without dangerous permissions
 *  - Native Android share sheet fallback when Web Share is unavailable
 *  - 1-tap / idle Offline Study & Mock Pack caching via Service Worker
 */

let activeWakeLock = null;
let wakeLockWanted = false;
let visibilityBound = false;

export function getNativeBridge() {
  if (typeof window === 'undefined') return null;
  try {
    return window.RailwayPrepNative || null;
  } catch {
    return null;
  }
}

export function syncNativeTheme(isDark) {
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.setTheme === 'function') {
      bridge.setTheme(Boolean(isDark));
    }
  } catch {}
}

async function acquireWebWakeLock() {
  if (typeof navigator === 'undefined' || !navigator.wakeLock?.request) return;
  try {
    if (activeWakeLock) return;
    activeWakeLock = await navigator.wakeLock.request('screen');
    activeWakeLock?.addEventListener?.('release', () => {
      activeWakeLock = null;
    });
  } catch {}
}

function handleWakeVisibility() {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible' && wakeLockWanted) {
    acquireWebWakeLock();
  }
}

export function enableExamWakeLock() {
  wakeLockWanted = true;
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.setKeepScreenOn === 'function') {
      bridge.setKeepScreenOn(true);
    }
  } catch {}
  if (typeof document !== 'undefined' && !visibilityBound) {
    visibilityBound = true;
    document.addEventListener('visibilitychange', handleWakeVisibility);
  }
  acquireWebWakeLock();
}

export function releaseExamWakeLock() {
  wakeLockWanted = false;
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.setKeepScreenOn === 'function') {
      bridge.setKeepScreenOn(false);
    }
  } catch {}
  try {
    if (activeWakeLock && typeof activeWakeLock.release === 'function') {
      activeWakeLock.release().catch(() => {});
    }
  } catch {}
  activeWakeLock = null;
}

export function triggerNativeHaptic(style = 'tap') {
  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.haptic === 'function') {
      bridge.haptic(String(style));
      return;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(style === 'submit' ? [12, 28, 12] : 10);
    }
  } catch {}
}

export async function shareViaNativeOrWeb({ title = 'RailwayPrep PRO', text = '', url = '' } = {}) {
  const cleanTitle = String(title || 'RailwayPrep PRO');
  const cleanUrl = String(url || (typeof window !== 'undefined' ? window.location.href : 'https://railwayprep.com'));
  const cleanText = String(text || '');

  try {
    const bridge = getNativeBridge();
    if (bridge && typeof bridge.shareText === 'function') {
      bridge.shareText(cleanTitle, cleanText, cleanUrl);
      return { ok: true, method: 'native' };
    }
  } catch {}

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title: cleanTitle, text: cleanText, url: cleanUrl });
      return { ok: true, method: 'web-share' };
    }
  } catch (err) {
    if (err?.name === 'AbortError') return { ok: false, aborted: true };
  }

  try {
    const combined = [cleanText, cleanUrl].filter(Boolean).join('\n');
    await navigator.clipboard?.writeText(combined);
    return { ok: true, method: 'clipboard' };
  } catch {
    return { ok: false, method: 'none' };
  }
}

export async function warmOfflineAppPack(extraUrls = []) {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return { ok: false, reason: 'unsupported' };
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const controller = navigator.serviceWorker.controller || reg?.active;
    if (!controller) return { ok: false, reason: 'no-controller' };

    const loadedAssets =
      typeof performance !== 'undefined' && performance.getEntriesByType
        ? performance
            .getEntriesByType('resource')
            .map((entry) => {
              try {
                const u = new URL(entry.name);
                return u.origin === window.location.origin ? u.pathname : null;
              } catch {
                return null;
              }
            })
            .filter(
              (p) =>
                p &&
                (p.startsWith('/assets/') ||
                  p.startsWith('/maths-notes/') ||
                  p.startsWith('/ncert-notes/'))
            )
        : [];

    const urls = Array.from(
      new Set([
        '/',
        '/mock-tests',
        '/pyq-explorer',
        '/daily-quiz',
        '/current-affairs',
        '/notes',
        '/live-tests',
        '/tools/rrb-answer-key-calculator',
        '/live_notices_cache.json',
        '/manifest.webmanifest',
        '/icons/icon-192.png',
        '/hero-cbt-visual.webp',
        '/logo.webp',
        ...extraUrls,
        ...loadedAssets,
      ])
    ).slice(0, 70);

    return await new Promise((resolve) => {
      let settled = false;
      const done = (payload) => {
        if (settled) return;
        settled = true;
        navigator.serviceWorker.removeEventListener('message', onMsg);
        resolve(payload);
      };
      const onMsg = (event) => {
        if (event?.data?.type === 'TRAVEL_PACK_READY') {
          done({ ok: true, cachedCount: Number(event.data.cachedCount || urls.length) });
        }
      };
      navigator.serviceWorker.addEventListener('message', onMsg);
      controller.postMessage({ type: 'CACHE_TRAVEL_PACK', urls });
      setTimeout(() => done({ ok: true, cachedCount: urls.length, timedOut: true }), 4500);
    });
  } catch {
    return { ok: false, reason: 'error' };
  }
}
