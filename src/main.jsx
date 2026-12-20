import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { isChunkLoadError, triggerOneTimeChunkReload } from './utils/chunkRecovery';
import { initAnalytics } from './analytics';
import { UPDATE_AVAILABLE_EVENT, runLegacyStorageMigration } from './utils/appUpdate';
import { initTheme } from './utils/theme';
import { initAndroidAppUpdateCheck } from './utils/appUpdateCheck';
import { initAndroidAppAuthCallback } from './utils/androidAppAuth';

// GA4: no-op unless VITE_GA_MEASUREMENT_ID is set at build time AND the
// user has accepted non-essential cookies (see src/analytics.js).
initAnalytics();

// Strip the cache-busting update parameter after an instant-update reload.
try {
  const u = new URL(window.location.href);
  if (u.searchParams.has('_rpupdate')) {
    u.searchParams.delete('_rpupdate');
    window.history.replaceState(null, '', u.toString());
  }
} catch {}

// Defense-in-depth HTTPS redirect for production domain
if (
  typeof window !== 'undefined' &&
  window.location.protocol === 'http:' &&
  (window.location.hostname === 'railwayprep.com' || window.location.hostname === 'www.railwayprep.com')
) {
  window.location.replace(
    `https://railwayprep.com${window.location.pathname}${window.location.search}${window.location.hash}`
  );
}

// Recover seamlessly if a user has an old tab open right after a new deployment
window.addEventListener('vite:preloadError', (event) => {
  console.error('Chunk preload failed, recovering with a fresh reload:', event.payload || event);
  if (triggerOneTimeChunkReload()) {
    event.preventDefault();
  }
});

// Dynamic imports outside React (route prefetch, lazy panels) can also hit
// a deleted chunk after a deploy; recover the same way, once per version.
window.addEventListener('unhandledrejection', (event) => {
  if (isChunkLoadError(event.reason)) {
    console.error('Chunk load failed, recovering with a fresh reload:', event.reason);
    if (triggerOneTimeChunkReload()) {
      event.preventDefault();
    }
  }
});

// Clear pre-redesign legacy theme keys, then apply the student's stored
// site-wide theme (light Option A by default, dark when chosen).
runLegacyStorageMigration();
initTheme();
initAndroidAppUpdateCheck();
initAndroidAppAuthCallback();

// Register the network-first service worker in production and keep it
// fresh forever: update checks on load, focus, visibility return and every
// 5 minutes. When a new worker takes control we notify UpdateManager,
// which refreshes immediately unless a test/payment/login flow is open
// (never force-reload mid-test; progress resume is the safety net, not
// the plan).
if (import.meta.env?.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    window.dispatchEvent(new CustomEvent(UPDATE_AVAILABLE_EVENT));
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        const checkForUpdate = () => reg.update().catch(() => {});
        checkForUpdate();
        setInterval(checkForUpdate, 60 * 1000);
        window.addEventListener('focus', checkForUpdate);
        window.addEventListener('pageshow', checkForUpdate);
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') checkForUpdate();
        });
      })
      .catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Load secondary variable fonts (Devanagari & JetBrains Mono) after first
// paint so they never block FCP/LCP on slow mobile connections.
if (typeof window !== 'undefined') {
  const loadDeferredFonts = () => {
    import('@fontsource-variable/noto-sans-devanagari').catch(() => {});
    import('@fontsource-variable/jetbrains-mono').catch(() => {});
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(loadDeferredFonts, { timeout: 1500 });
  } else {
    setTimeout(loadDeferredFonts, 150);
  }
}
