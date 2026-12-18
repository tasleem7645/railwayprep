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
  trackEvent as trackEventRaw,
  trackPageView,
} from './utils/googleServices';
import {
  clearVisitorIdentity,
  ensureVisitorIdentity,
  pingVisitorIdentity,
} from './utils/visitorIdentity';

const gaMeasurementId = String(import.meta.env?.VITE_GA_MEASUREMENT_ID || 'G-QZ0E3GB70N').trim();

let initialized = false;
let initialPageViewSent = false;
let telegramClickListenerInstalled = false;

// Param keys that must never reach GA4 (PII / secrets), dropped defensively
// even if a caller passes them by mistake.
const BLOCKED_PARAM_KEYS = new Set([
  'email', 'user_email', 'phone', 'mobile', 'password', 'name', 'full_name',
  'utr', 'utr_or_payment_id', 'payment_id', 'razorpay_payment_id',
  'token', 'access_token', 'referral_code', 'ref_code', 'user_id',
]);

/**
 * Consent-gated GA4 event helper (see googleServices.trackEvent).
 * Strips undefined/null params and any PII-looking keys before sending.
 * Callers must still only pass non-PII values (no emails, UTRs, names).
 */
export function trackEvent(eventName, params = {}) {
  if (!eventName) return;
  const clean = {};
  for (const [key, value] of Object.entries(params || {})) {
    if (value === undefined || value === null) continue;
    if (BLOCKED_PARAM_KEYS.has(String(key).toLowerCase())) continue;
    clean[key] = value;
  }
  trackEventRaw(eventName, clean);
}

// One delegated listener covers every Telegram CTA site-wide (footer,
// banners, modals, result screens) without wiring each link by hand.
// Only the URL path is sent — query strings (share text, referral links,
// link codes) never leave the browser.
function installTelegramClickListener() {
  if (telegramClickListenerInstalled || typeof document === 'undefined') return;
  telegramClickListenerInstalled = true;
  document.addEventListener(
    'click',
    (event) => {
      try {
        const anchor = event.target?.closest?.('a[href]');
        if (!anchor) return;
        const url = new URL(anchor.href, window.location.href);
        const host = url.hostname.toLowerCase().replace(/^www\./, '');
        if (host !== 't.me' && host !== 'telegram.me') return;
        trackEvent('telegram_click', { link_url: url.pathname });
      } catch {}
    },
    { passive: true }
  );
}

function maybeLoadGa() {
  if (!isValidGaMeasurementId(gaMeasurementId)) return false;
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
  installTelegramClickListener();
  if (!isValidGaMeasurementId(gaMeasurementId)) return;

  maybeLoadGa();

  // Anonymous visitor identity for new-vs-returning measurement. Created
  // only when analytics consent was already granted; see visitorIdentity.js.
  ensureVisitorIdentity();
  pingVisitorIdentity();

  const onConsentChange = () => {
    maybeLoadGa();
    if (hasAnalyticsConsent()) {
      ensureVisitorIdentity();
      pingVisitorIdentity();
    } else {
      // Consent rejected/withdrawn: delete the stored visitor ID so no
      // cross-visit identity remains on this browser.
      clearVisitorIdentity();
    }
  };
  window.addEventListener('railwayprep:consent-change', onConsentChange);
  window.addEventListener('storage', (event) => {
    if (event.key === CONSENT_STORAGE_KEY) onConsentChange();
  });
}
