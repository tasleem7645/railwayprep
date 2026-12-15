// Google sign-in inside the RailwayPrep Android app.
//
// Google does not allow OAuth inside an embedded WebView, so the app must
// open the Supabase Google OAuth page in the system browser and come back
// through a deep link. This deliberately does NOT use the Capacitor
// Browser/App plugins: the app loads the live website (a remote page), and
// on remote pages Capacitor injects the plugin proxies without the bridge
// function behind them, so every plugin call failed with
// "w.Capacitor.nativePromise is not a function". Instead the app's own
// native bridge (window.RailwayPrepNative, app v1.0.4+) opens the browser
// and hands the deep link back to this page:
//
//   app WebView --(PKCE signInWithOAuth, skipBrowserRedirect)--> OAuth URL
//   Custom Tab  --> Google --> Supabase --> https://railwayprep.com/?appauth=callback&code=...
//   index.html  --> com.railwayprep.app://auth-callback?code=...  (deep link)
//   app         --> exchangeCodeForSession(code) --> session in the app
//
// The PKCE code verifier is stored by this client in the app WebView's
// storage (same storage key as the main client), so only the app can
// exchange the code. If the ?appauth=callback redirect is not on the
// Supabase redirect allow list, Supabase falls back to the Site URL with
// just ?code=...; index.html detects that case too (a code with no PKCE
// verifier in the browser's storage means the login started in the app)
// and forwards it to the same deep link. No dashboard change is needed.

import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabaseConfig';
import { isAndroidApp } from './appUpdateCheck';

export const APP_AUTH_CALLBACK_URL = 'com.railwayprep.app://auth-callback';
const AUTH_ERROR_KEY = 'railwayprep_app_auth_error';

let pkceClient = null;
async function getPkceClient() {
  if (!pkceClient) {
    const { createClient } = await import('@supabase/supabase-js');
    pkceClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return pkceClient;
}

function nativeBridge() {
  try {
    return window.RailwayPrepNative || null;
  } catch {
    return null;
  }
}

// A Capacitor plugin is only usable when the bridge function behind its
// proxy actually exists. On the remote page the app loads, the proxies are
// injected without it, and calling them throws a technical error.
function capacitorPlugin(name) {
  try {
    if (typeof window.Capacitor?.nativePromise !== 'function') return null;
    return window.Capacitor?.Plugins?.[name] || null;
  } catch {
    return null;
  }
}

// Start Google sign-in from inside the Android app. App v1.0.4+ opens the
// OAuth page in the system browser through its own native bridge; older
// apps fall back to a normal navigation, which the app hands to the
// system browser because the OAuth host is external.
export async function startGoogleSignInInApp() {
  const client = await getPkceClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/?appauth=callback`,
      skipBrowserRedirect: true,
    },
  });
  if (error) throw new Error('Google sign-in could not be started. Please try again, or log in with your email and password.');
  if (!data?.url) throw new Error('Google sign-in could not be started. Please try again.');

  const bridge = nativeBridge();
  if (bridge?.openExternalUrl) {
    bridge.openExternalUrl(data.url);
    return;
  }
  const browser = capacitorPlugin('Browser');
  if (browser?.open) {
    await browser.open({ url: data.url });
  } else {
    window.location.assign(data.url);
  }
}

let handlingCallback = false;

async function handleAuthCallbackUrl(rawUrl) {
  if (!rawUrl || !rawUrl.startsWith(APP_AUTH_CALLBACK_URL) || handlingCallback) return;
  handlingCallback = true;

  try {
    const browser = capacitorPlugin('Browser');
    if (browser?.close) {
      try { await browser.close(); } catch { /* already closed */ }
    }

    const url = new URL(rawUrl);
    const code = url.searchParams.get('code');
    const errorDescription =
      url.searchParams.get('error_description') || url.searchParams.get('error');

    if (code) {
      const client = await getPkceClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (error) throw error;
      // Reload so the main Supabase client picks the new session up from
      // storage and the whole UI (Pass Pro status included) refreshes.
      const version = (() => {
        try { return localStorage.getItem('railwayprep_android_app_version') || ''; } catch { return ''; }
      })();
      window.location.replace(
        `/?app=android${version ? `&appv=${encodeURIComponent(version)}` : ''}`
      );
      return;
    }

    throw new Error(errorDescription || 'Google sign-in was cancelled.');
  } catch (err) {
    try {
      localStorage.setItem(
        AUTH_ERROR_KEY,
        'Google sign-in could not be completed in the app. Please try again, or log in with your email and password.'
      );
    } catch { /* storage unavailable */ }
    handlingCallback = false;
    window.location.replace('/?app=android');
  }
}

function showStoredAuthError() {
  let message = '';
  try {
    message = localStorage.getItem(AUTH_ERROR_KEY) || '';
    if (message) localStorage.removeItem(AUTH_ERROR_KEY);
  } catch { /* storage unavailable */ }
  if (!message || document.getElementById('rp-app-auth-error')) return;

  const banner = document.createElement('div');
  banner.id = 'rp-app-auth-error';
  banner.setAttribute('role', 'alert');
  banner.style.cssText = [
    'position:fixed', 'left:12px', 'right:12px', 'bottom:12px', 'z-index:9998',
    'background:#102A43', 'color:#fff', 'border-radius:14px', 'padding:14px 16px',
    'display:flex', 'gap:12px', 'align-items:center', 'justify-content:space-between',
    'box-shadow:0 10px 30px rgba(0,0,0,.35)', 'font-family:system-ui,sans-serif',
  ].join(';');
  const text = document.createElement('span');
  text.style.cssText = 'font-size:14px;line-height:1.45';
  text.textContent = message;
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'Dismiss');
  close.textContent = '×';
  close.style.cssText =
    'background:none;border:0;color:#C9D8E8;font-size:18px;cursor:pointer;padding:4px';
  close.addEventListener('click', () => banner.remove());
  banner.append(text, close);
  document.body.appendChild(banner);
}

// Call once at startup. In the Android app this listens for the auth deep
// link; everywhere else it does nothing.
export function initAndroidAppAuthCallback() {
  if (typeof window === 'undefined' || !isAndroidApp()) return;
  try {
    showStoredAuthError();

    // App v1.0.4+ delivers the deep link through its own native bridge:
    // it calls window.__rpAuthCallback(url) when the link arrives, and
    // also keeps the URL for consumeAuthCallbackUrl() so a callback that
    // arrived before this page finished loading is not lost.
    window.__rpAuthCallback = (url) => handleAuthCallbackUrl(url);
    const checkNativeCallback = () => {
      try {
        const bridge = nativeBridge();
        const pending = bridge?.consumeAuthCallbackUrl
          ? bridge.consumeAuthCallbackUrl()
          : '';
        if (pending) handleAuthCallbackUrl(pending);
      } catch { /* bridge unavailable on older apps */ }
    };
    checkNativeCallback();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden') checkNativeCallback();
    });
    window.addEventListener('focus', checkNativeCallback);
    window.addEventListener('pageshow', checkNativeCallback);

    // Capacitor App plugin only when its bridge really works (see
    // capacitorPlugin above); on remote pages it does not.
    const app = capacitorPlugin('App');
    if (!app?.addListener) return;
    app.addListener('appUrlOpen', (event) => {
      handleAuthCallbackUrl(event?.url);
    });
    if (app.getLaunchUrl) {
      app.getLaunchUrl()
        .then((result) => handleAuthCallbackUrl(result?.url))
        .catch(() => {});
    }
  } catch {
    // Auth callback handling must never break the site.
  }
}
