import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { triggerOneTimeChunkReload } from './utils/chunkRecovery';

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
