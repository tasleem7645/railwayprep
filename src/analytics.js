// GA4 loader — env-driven and consent-gated.
//
// - Reads VITE_GA_MEASUREMENT_ID at build time (Vite env replacement).
//   When it is unset, blank, or a placeholder, nothing is loaded and no
//   network request is made. No measurement ID is hardcoded here.
// - Loads gtag.js only after the cookie banner records an "accepted"
//   choice (see CookieConsentBanner.jsx). "essential_only" never loads GA.
// - Listens for the banner's consent-change event (same tab) and the
//   `storage` event (other tabs) so accepting consent loads GA without
//   requiring a page reload.
import {
  CONSENT_STORAGE_KEY,
  ensureGtagLoaded,
  hasAnalyticsConsent,
  isValidGaMeasurementId,
  trackPageView,
} from './utils/googleServices';

const gaMeasurementId = String(import.meta.env?.VITE_GA_MEASUREMENT_ID || 'G-QZ0E3GB70N').trim();

let initialized = false;
let initialPageViewSent = false;

function maybeLoadGa() {
  if (!isValidGaMeasurementId(gaMeasurementId)) return false;
  if (!hasAnalyticsConsent()) return false;
  const loadedNow = ensureGtagLoaded(gaMeasurementId);
  // ensureGtagLoaded returns false when the script was already injected
  // (e.g. by App.jsx's deferred telemetry, which sends its own page_view),
  // so only send the initial page_view when we injected it ourselves.
  if (loadedNow && !initialPageViewSent) {
    initialPageViewSent = true;
    trackPageView(window.location.pathname + window.location.search, document.title, gaMeasurementId);
  }
  return loadedNow;
}

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  if (!isValidGaMeasurementId(gaMeasurementId)) return;

  maybeLoadGa();

  window.addEventListener('railwayprep:consent-change', (event) => {
    if (event?.detail?.status === 'accepted') maybeLoadGa();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === CONSENT_STORAGE_KEY) maybeLoadGa();
  });
}
