// Lightweight zero-dependency Sentry Browser Loader & Error Boundary bridge.
// Uses Sentry's official async CDN loader so zero extra KB are added to Vite's initial bundle.

const SENTRY_DSN_RE = /^https:\/\/([a-f0-9]{16,64})@[^/]+\/\d+$/i;

export function extractSentryPublicKey(dsn = '') {
  const clean = String(dsn || '').trim();
  if (!clean || clean.includes('XXXX')) return '';
  const match = clean.match(SENTRY_DSN_RE);
  return match ? match[1] : '';
}

export function ensureSentryLoaded(dsn = '') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const host = String(window.location?.hostname || '').toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1') return false;

  const publicKey = extractSentryPublicKey(dsn);
  if (!publicKey) return false;

  if (document.head.querySelector('script[data-rp-sentry="1"]')) {
    return true;
  }

  window.Sentry = window.Sentry || {};
  window.sentryOnLoad = () => {
    try {
      if (typeof window.Sentry?.init === 'function') {
        window.Sentry.init({
          dsn: String(dsn).trim(),
          environment: 'production',
          tracesSampleRate: 0.05,
          replaysSessionSampleRate: 0,
          replaysOnErrorSampleRate: 0,
          ignoreErrors: [
            'ResizeObserver loop limit exceeded',
            'ResizeObserver loop completed with undelivered notifications',
            'Non-Error promise rejection captured',
          ],
        });
      }
    } catch {}
  };

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.rpSentry = '1';
  script.src = `https://js.sentry-cdn.com/${encodeURIComponent(publicKey)}.min.js`;
  document.head.appendChild(script);
  return true;
}

export function captureSentryException(error, context = {}) {
  try {
    if (typeof window === 'undefined' || !window.Sentry) return false;
    const { tags, extra } = context || {};

    if (typeof window.Sentry.withScope === 'function') {
      window.Sentry.withScope((scope) => {
        if (tags && typeof scope?.setTags === 'function') {
          scope.setTags(tags);
        }
        if (extra && typeof scope?.setExtras === 'function') {
          scope.setExtras(extra);
        }
        if (typeof window.Sentry.captureException === 'function') {
          window.Sentry.captureException(error);
        }
      });
      return true;
    }

    if (typeof window.Sentry.captureException === 'function') {
      window.Sentry.captureException(error);
      return true;
    }
  } catch {}
  return false;
}
