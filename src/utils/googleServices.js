// Google AdSense, Google Analytics 4 (gtag.js) & Search Console plug-and-play loaders

// Cookie-consent storage written by CookieConsentBanner.jsx:
// JSON { status: 'accepted' | 'essential_only', ts }. Analytics (GA4) may
// load only when status is 'accepted'; no choice yet or 'essential_only'
// means no gtag script and no analytics events.
export const CONSENT_STORAGE_KEY = 'railwayprep_cookie_consent_v1';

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
  // Consent gate (same choice as GA4): the google-adsense-account meta tag
  // below is cookie-free and kept for site verification, but the ad script
  // itself loads only after the visitor accepts non-essential cookies.
  // Callers re-invoke this on the 'railwayprep:consent-change' event.

  let accountMeta = document.head.querySelector('meta[name="google-adsense-account"]');
  if (!accountMeta) {
    accountMeta = document.createElement('meta');
    accountMeta.setAttribute('name', 'google-adsense-account');
    document.head.appendChild(accountMeta);
  }
  accountMeta.setAttribute('content', pubId);

  if (!hasAdsConsent()) return false;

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
  // Google Consent Mode (advanced): gtag loads for everyone, but storage
  // stays denied until the visitor accepts non-essential cookies. Denied
  // visitors send only cookieless, anonymised pings so GA4 active-user
  // counts are not limited to the minority who tap Accept.

  if (!window.dataLayer) window.dataLayer = [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  if (
    document.head.querySelector(
      'script[data-rp-gtag="1"], script[src*="googletagmanager.com/gtag/js"]'
    )
  ) {
    const prefs = readConsentPrefs();
    const analytics = prefs?.analytics ? 'granted' : 'denied';
    const ads = prefs?.ads ? 'granted' : 'denied';
    window.gtag('consent', 'update', {
      analytics_storage: analytics,
      ad_storage: ads,
      ad_user_data: ads,
      ad_personalization: ads,
    });
    return false;
  }

  const s = document.createElement('script');
  s.async = true;
  s.dataset.rpGtag = '1';
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(s);

  const prefs = readConsentPrefs();
  const analytics = prefs?.analytics ? 'granted' : 'denied';
  const ads = prefs?.ads ? 'granted' : 'denied';
  window.gtag('consent', 'default', {
    analytics_storage: analytics,
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    wait_for_update: 500,
  });
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: false, anonymize_ip: true });
  return true;
}

export function trackPageView(pagePath, pageTitle, gaId = '') {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    if (gaId && !isValidGaMeasurementId(gaId)) return;
    window.gtag('event', 'page_view', {
      page_path: pagePath || window.location.pathname,
      page_title: pageTitle || document.title,
    });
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
