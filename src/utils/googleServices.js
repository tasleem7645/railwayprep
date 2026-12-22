// Google AdSense, Google Analytics 4 (gtag.js) & Search Console plug-and-play loaders

import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabaseConfig.js';
import { normalizeSearchQuery } from './routeNavigation.js';

// Cookie-consent storage written by CookieConsentBanner.jsx:
// JSON { status: 'accepted' | 'essential_only' | 'custom', prefs, ts }.
export const CONSENT_STORAGE_KEY = 'railwayprep_cookie_consent_v1';

// EEA + UK + Switzerland ISO codes requiring strict opt-in consent defaults.
export const EEA_UK_CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'CH', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR',
  'GB', 'GR', 'HR', 'HU', 'IE', 'IS', 'IT', 'LI', 'LT', 'LU', 'MT', 'NL',
  'NO', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK',
];

let siteVisitEntrySent = false;
let lastVisitPingPath = '';
let lastVisitPingTs = 0;

export function readConsentPrefs() {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (saved?.prefs) {
      return {
        preferences: !!saved.prefs.preferences,
        analytics: !!saved.prefs.analytics,
        ads: !!saved.prefs.ads,
      };
    }
    const all = saved?.status === 'accepted';
    return { preferences: all, analytics: all, ads: all };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent() {
  return !!readConsentPrefs()?.analytics;
}

export function hasAdsConsent() {
  return !!readConsentPrefs()?.ads;
}

export function getConsentTelemetryStatus() {
  const prefs = readConsentPrefs();
  if (!prefs) return 'default';
  return prefs.analytics ? 'granted' : 'rejected';
}

function buildConsentPayload(analyticsState, adsState) {
  return {
    analytics_storage: analyticsState,
    ad_storage: adsState,
    ad_user_data: adsState,
    ad_personalization: adsState,
  };
}

export function isValidAdSensePublisherId(pubId = '') {
  const clean = String(pubId || '').trim();
  return /^ca-pub-\d{10,20}$/.test(clean) && !clean.includes('XXXX');
}

export function isValidGaMeasurementId(gaId = '') {
  const clean = String(gaId || '').trim();
  return /^G-[A-Z0-9]{6,16}$/i.test(clean) && !clean.includes('XXXX');
}

export function ensureSearchConsoleMeta(token = '') {
  if (typeof document === 'undefined') return;
  const clean = String(token || '').trim();
  if (!clean || clean.includes('XXXX')) return;
  let meta = document.head.querySelector('meta[name="google-site-verification"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'google-site-verification');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', clean);
}

export function ensureAdSenseScriptLoaded(pubId = '') {
  if (typeof document === 'undefined' || !isValidAdSensePublisherId(pubId)) return false;
  // Once a valid AdSense publisher ID is configured, load adsbygoogle.js for all
  // non-paid web visitors. Google Consent Mode v2 (ad_storage / ad_personalization)
  // automatically serves Personalized Ads when granted and Non-Personalized /
  // Limited Ads when rejected or denied, so ad revenue never drops to zero.

  let accountMeta = document.head.querySelector('meta[name="google-adsense-account"]');
  if (!accountMeta) {
    accountMeta = document.createElement('meta');
    accountMeta.setAttribute('name', 'google-adsense-account');
    document.head.appendChild(accountMeta);
  }
  accountMeta.setAttribute('content', pubId);

  const existing = document.head.querySelector(
    'script[data-rp-adsense="1"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
  );
  if (existing) return true;

  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.dataset.rpAdsense = '1';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
  document.head.appendChild(s);
  return true;
}

export function ensureGtagLoaded(gaId = '') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (!isValidGaMeasurementId(gaId)) return false;
  // Regional Google Consent Mode v2: strict opt-in ('denied') in EEA/UK/CH,
  // 'granted' in India/rest of world until explicitly rejected via banner.

  if (!window.dataLayer) window.dataLayer = [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  const prefs = readConsentPrefs();

  if (
    document.head.querySelector(
      'script[data-rp-gtag="1"], script[src*="googletagmanager.com/gtag/js"]'
    )
  ) {
    if (prefs) {
      const analytics = prefs.analytics ? 'granted' : 'denied';
      const ads = prefs.ads ? 'granted' : 'denied';
      window.gtag('consent', 'update', buildConsentPayload(analytics, ads));
    }
    return false;
  }

  if (prefs) {
    const analytics = prefs.analytics ? 'granted' : 'denied';
    const ads = prefs.ads ? 'granted' : 'denied';
    window.gtag('consent', 'default', buildConsentPayload(analytics, ads));
  } else {
    window.gtag('consent', 'default', {
      ...buildConsentPayload('denied', 'denied'),
      region: EEA_UK_CONSENT_REGIONS,
    });
    window.gtag('consent', 'default', buildConsentPayload('granted', 'granted'));
  }

  const s = document.createElement('script');
  s.async = true;
  s.dataset.rpGtag = '1';
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(s);

  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: false, anonymize_ip: true });
  return true;
}

export function normalizeTrackedPath(rawPath = '/') {
  const withoutOrigin = String(rawPath || '/').replace(/^https?:\/\/[^/]+/i, '');
  const clean = withoutOrigin.split('?')[0].split('#')[0].trim().toLowerCase() || '/';
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  const trimmed = withSlash.length > 1 && withSlash.endsWith('/') ? withSlash.slice(0, -1) : withSlash;
  return trimmed.slice(0, 100);
}

export function trackSiteVisit(pagePath = '') {
  try {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return false;
    const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : '';
    if (
      (typeof navigator !== 'undefined' && navigator.webdriver) ||
      /bot|crawler|spider|headless|lighthouse|pagespeed|prerender/i.test(ua)
    ) {
      return false;
    }

    const cleanPath = normalizeTrackedPath(pagePath || window.location.pathname);
    if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) return false;

    const now = Date.now();
    if (cleanPath === lastVisitPingPath && now - lastVisitPingTs < 10000) return false;

    const isEntry = !siteVisitEntrySent;
    siteVisitEntrySent = true;
    lastVisitPingPath = cleanPath;
    lastVisitPingTs = now;

    fetch(`${SUPABASE_URL}/rest/v1/rpc/site_visit_ping`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_page: cleanPath,
        p_is_entry: isEntry,
        p_consent: getConsentTelemetryStatus(),
      }),
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function buildGaPageViewPayload(pagePath = '', pageTitle = '') {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://railwayprep.com';
  const currentPathname =
    typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname
      : '/';
  const currentSearch =
    typeof window !== 'undefined' && window.location?.search
      ? window.location.search
      : '';
  const rawTarget = pagePath || `${currentPathname}${currentSearch}`;

  let pathname = currentPathname;
  let search = '';
  try {
    const parsed = new URL(rawTarget, origin);
    pathname = parsed.pathname || '/';
    search = normalizeSearchQuery(parsed.search);
  } catch {
    const str = String(rawTarget);
    const qIdx = str.indexOf('?');
    pathname = (qIdx === -1 ? str : str.slice(0, qIdx)).split('#')[0] || '/';
    if (!pathname.startsWith('/')) pathname = `/${pathname}`;
    search = qIdx === -1 ? '' : normalizeSearchQuery(str.slice(qIdx).split('#')[0]);
  }

  return {
    page_location: `${origin}${pathname}${search}`,
    page_path: pathname,
    page_title: pageTitle || (typeof document !== 'undefined' ? document.title : ''),
  };
}

export function trackPageView(pagePath, pageTitle, gaId = '') {
  try {
    if (typeof window === 'undefined') return;
    const payload = buildGaPageViewPayload(pagePath, pageTitle);
    trackSiteVisit(payload.page_path);
    if (typeof window.gtag !== 'function') return;
    if (gaId && !isValidGaMeasurementId(gaId)) return;
    window.gtag('event', 'page_view', payload);
  } catch {}
}

export function ensureClarityLoaded(clarityId = '') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const clean = String(clarityId || '').trim();
  if (!/^[a-z0-9]{6,20}$/i.test(clean) || clean.includes('XXXX')) return false;
  if (document.head.querySelector('script[data-rp-clarity="1"]')) return false;

  window.clarity =
    window.clarity ||
    function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
  const s = document.createElement('script');
  s.async = true;
  s.dataset.rpClarity = '1';
  s.src = `https://www.clarity.ms/tag/${encodeURIComponent(clean)}`;
  document.head.appendChild(s);
  return true;
}

export function trackEvent(eventName, params = {}) {
  try {
    if (typeof window === 'undefined') return;
    // Consent Mode handles storage: denied = cookieless ping only.
    if (typeof window.gtag !== 'function') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
    }
    window.gtag('event', eventName, params);
  } catch {}
}
