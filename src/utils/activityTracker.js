// Fire-and-forget activity tracking for the Admin User 360 profile.
// Records login / logout / session start / page views (route only) with
// device basics. Never blocks or slows the page or a test: every call is
// async, failures are swallowed, and page views are throttled + deduped.
// Raw IP is never sent or stored (server stores only a SHA-256 hash).
// Passwords/OTPs are never touched. Retention is 90 days (server-side).

import { pingVisitorIdentity, setGaUserId } from './visitorIdentity';

let started = false;
let supabaseRef = null;
let currentUserId = null;
let lastPage = '';
let lastPageAt = 0;

function deviceInfo() {
  try {
    const ua = navigator.userAgent || '';
    const isAndroidApp = Boolean(window.Capacitor?.isNativePlatform?.());
    const platform = isAndroidApp ? 'android_app' : 'web';
    let browser = 'Other';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera/.test(ua)) browser = 'Opera';
    else if (/SamsungBrowser/.test(ua)) browser = 'Samsung Browser';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    let os = 'Other';
    if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Windows/.test(ua)) os = 'Windows';
    else if (/Mac OS/.test(ua)) os = 'macOS';
    else if (/Linux/.test(ua)) os = 'Linux';
    const deviceType = /iPad|Tablet/.test(ua) ? 'tablet'
      : /Mobi|Android|iPhone/.test(ua) ? 'mobile' : 'desktop';
    let model = '';
    const m = ua.match(/Android [^;]+;\s*([^;)]+?)(?:\s+Build|\))/);
    if (m) model = m[1].trim();
    else if (/iPhone/.test(ua)) model = 'iPhone';
    else if (/iPad/.test(ua)) model = 'iPad';
    return {
      platform,
      device_type: deviceType,
      device_model: model || null,
      browser: isAndroidApp ? 'Android App (WebView)' : browser,
      os,
      app_version: window.__RP_APP_VERSION__ || null,
      language: navigator.language || null,
      screen_size: `${window.screen?.width || ''}x${window.screen?.height || ''}`,
    };
  } catch {
    return { platform: 'web' };
  }
}

function pushPermission() {
  try {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission || 'default'; // granted | denied | default
  } catch {
    return 'unsupported';
  }
}

function landingSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => {
      const v = params.get(k);
      if (v) utm[k] = v.slice(0, 60);
    });
    let referrerHost = '';
    if (document.referrer) {
      try { referrerHost = new URL(document.referrer).hostname; } catch { /* ignore */ }
    }
    if (referrerHost && referrerHost !== window.location.hostname) utm.referrer_host = referrerHost;
    if (params.get('ref')) utm.via_referral_link = true;
    return utm;
  } catch {
    return {};
  }
}

async function logEvent(eventType, extra = {}) {
  try {
    if (!supabaseRef || !currentUserId) return;
    const d = deviceInfo();
    await supabaseRef.rpc('log_activity_event', {
      p_event_type: eventType,
      p_page: window.location.pathname,
      p_method: extra.method || null,
      p_platform: d.platform,
      p_device_type: d.device_type || null,
      p_device_model: d.device_model || null,
      p_browser: d.browser || null,
      p_os: d.os || null,
      p_app_version: d.app_version || null,
      p_language: d.language || null,
      p_screen_size: d.screen_size || null,
      p_meta: { push_permission: pushPermission(), ...(extra.meta || {}) },
    });
  } catch {
    // Tracking must never break the student experience.
  }
}

function logPageView() {
  try {
    const page = window.location.pathname;
    const now = Date.now();
    if (!currentUserId) return;
    if (page === lastPage && now - lastPageAt < 30000) return;
    if (now - lastPageAt < 3000) return; // throttle bursts
    lastPage = page;
    lastPageAt = now;
    logEvent('page_view');
  } catch { /* ignore */ }
}

// Anonymous referral-link click counting (Batch 2 growth funnel).
// Sends only the referral code; the server stores a hashed IP, counts the
// same visitor once per day per code, and ignores unknown codes.
async function logReferralClickOnce() {
  try {
    const code = new URLSearchParams(window.location.search).get('ref');
    if (!code || !supabaseRef) return;
    const clean = code.trim().toUpperCase().slice(0, 40);
    const key = `rp_ref_click_${clean}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    await supabaseRef.rpc('log_referral_click', { p_code: clean });
  } catch { /* ignore */ }
}

// Fire-and-forget checkout-start signal for the growth funnel.
// Never awaited by the payment flow, so it cannot slow or block checkout.
export function trackCheckoutStart(meta = {}) {
  try { logEvent('checkout_start', { meta }); } catch { /* ignore */ }
}

export async function initActivityTracker() {
  if (started || typeof window === 'undefined') return;
  started = true;
  try {
    const { supabase } = await import('../lib/supabaseClient');
    supabaseRef = supabase;
    logReferralClickOnce();

    const { data } = await supabase.auth.getSession();
    currentUserId = data?.session?.user?.id || null;
    if (currentUserId) {
      // GA4 user_id = pseudonymous account UUID only (never email/phone).
      setGaUserId(currentUserId);
      // Link this browser's anonymous visitor ID to the account so the
      // same student is not counted as guest + registered (backend-gated).
      pingVisitorIdentity(data?.session?.access_token || '');
      const key = `rp_session_logged_${currentUserId}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        logEvent('session_start', { meta: landingSource() });
      }
      logPageView();
    }

    supabase.auth.onAuthStateChange((event, session) => {
      try {
        if (event === 'SIGNED_IN' && session?.user?.id) {
          const isNewUser = currentUserId !== session.user.id;
          currentUserId = session.user.id;
          setGaUserId(currentUserId);
          pingVisitorIdentity(session.access_token || '');
          // SIGNED_IN can repeat on tab focus/session recovery; only record
          // a login if the last one for this user was over 10 minutes ago.
          const key = `rp_last_login_${session.user.id}`;
          const last = Number(localStorage.getItem(key) || 0);
          if (isNewUser || Date.now() - last > 10 * 60 * 1000) {
            localStorage.setItem(key, String(Date.now()));
            const provider = session.user.app_metadata?.provider || 'email';
            logEvent('login', {
              method: provider === 'google' ? 'google' : 'email',
              meta: landingSource(),
            });
          }
          logPageView();
        } else if (event === 'SIGNED_OUT') {
          currentUserId = null;
          lastPage = '';
          setGaUserId(null);
        }
      } catch { /* ignore */ }
    });

    // Record logout before the session disappears (RPC needs auth).
    const originalSignOut = supabase.auth.signOut.bind(supabase.auth);
    supabase.auth.signOut = async (...args) => {
      try { await Promise.race([logEvent('logout'), new Promise((r) => setTimeout(r, 800))]); } catch { /* ignore */ }
      return originalSignOut(...args);
    };

    // Page journey: route changes only (pathname, no query string).
    const wrap = (name) => {
      const original = window.history[name];
      window.history[name] = function (...args) {
        const result = original.apply(this, args);
        setTimeout(logPageView, 50);
        return result;
      };
    };
    wrap('pushState');
    wrap('replaceState');
    window.addEventListener('popstate', () => setTimeout(logPageView, 50));
  } catch {
    // Silent: tracking is best-effort only.
  }
}
