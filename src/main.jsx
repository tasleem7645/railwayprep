import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { triggerOneTimeChunkReload } from './utils/chunkRecovery';
import { initAnalytics } from './analytics';

// GA4: no-op unless VITE_GA_MEASUREMENT_ID is set at build time AND the
// user has accepted non-essential cookies (see src/analytics.js).
initAnalytics();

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
  if (triggerOneTimeChunkReload()) {
    event.preventDefault();
  }
});

// Light-only design: clear any legacy stored dark preference on every load
// (old browsers/profiles may still carry it) and pin the theme attribute.
try {
  ['railwayprep_theme_v1', 'railwayprep_theme', 'theme', 'rp_theme'].forEach((k) =>
    localStorage.removeItem(k)
  );
  document.documentElement.dataset.theme = 'light';
  document.documentElement.classList.remove('dark');
} catch {}

// Register lightweight Network-First PWA Service Worker in production.
// Actively check for updates so stale bundles in old browsers refresh;
// reload at most once when a new worker takes control (no loop: guarded
// by sessionStorage flag + only when there was a previous controller).
if (import.meta.env?.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    try {
      if (sessionStorage.getItem('rp_sw_reloaded_v3')) return;
      sessionStorage.setItem('rp_sw_reloaded_v3', '1');
    } catch {}
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
