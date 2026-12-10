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

// Register lightweight Network-First PWA Service Worker in production
if (import.meta.env?.PROD && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
