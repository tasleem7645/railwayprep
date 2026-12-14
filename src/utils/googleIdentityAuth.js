// Google Identity Services (GIS) helper for branded same-origin sign-in via Supabase signInWithIdToken

export const DEFAULT_GOOGLE_CLIENT_ID =
  '207685121783-pmmgn3jffq4t44jeau630vka37pdl2qb.apps.googleusercontent.com';

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let gisLoadPromise = null;

export function getGoogleClientId() {
  const envClientId =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID
      ? String(import.meta.env.VITE_GOOGLE_CLIENT_ID).trim()
      : '';
  return envClientId || DEFAULT_GOOGLE_CLIENT_ID;
}

export function shouldUseGoogleIdentityServices(hostname = '') {
  const envDisabled =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_GIS_DISABLED === 'true';
  if (envDisabled) return false;

  const envClientId =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID
      ? String(import.meta.env.VITE_GOOGLE_CLIENT_ID).trim()
      : '';
  if (envClientId) return true;

  const cleanHost = String(hostname || (typeof window !== 'undefined' ? window.location.hostname : ''))
    .trim()
    .toLowerCase();
  return cleanHost === 'railwayprep.com';
}

export function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function generateGoogleNoncePair() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues || !cryptoObj?.subtle?.digest) {
    return { rawNonce: '', hashedNonce: '' };
  }
  const randomBytes = new Uint8Array(32);
  cryptoObj.getRandomValues(randomBytes);
  const rawNonce = toHex(randomBytes);

  const encoded = new TextEncoder().encode(rawNonce);
  const digestBuffer = await cryptoObj.subtle.digest('SHA-256', encoded);
  const hashedNonce = toHex(new Uint8Array(digestBuffer));
  return { rawNonce, hashedNonce };
}

export function decodeJwtPayload(token = '') {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3 || !parts[1]) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    let jsonStr = '';
    if (typeof atob === 'function') {
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      jsonStr = new TextDecoder().decode(bytes);
    } else if (typeof Buffer !== 'undefined') {
      jsonStr = Buffer.from(padded, 'base64').toString('utf8');
    } else {
      return null;
    }
    const parsed = JSON.parse(jsonStr);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function buildSupabaseIdTokenPayload(credential, rawNonce = '') {
  const cleanToken = String(credential || '').trim();
  if (!cleanToken) {
    throw new Error('Missing Google ID token credential.');
  }
  const payload = decodeJwtPayload(cleanToken);
  const tokenHasNonce = Boolean(payload && typeof payload.nonce === 'string' && payload.nonce.length > 0);
  const result = {
    provider: 'google',
    token: cleanToken,
  };
  if (tokenHasNonce && rawNonce) {
    result.nonce = rawNonce;
  }
  return result;
}

export function clampGoogleButtonWidth(containerWidth) {
  const num = Number(containerWidth);
  if (!Number.isFinite(num) || num <= 0) return 340;
  return Math.max(240, Math.min(400, Math.floor(num)));
}

export function loadGoogleIdentityScript(timeoutMs = 5000) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve(true);
  }
  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (!ok) gisLoadPromise = null;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(Boolean(window.google?.accounts?.id)), timeoutMs);

    const existing = document.querySelector(`script[src="${GIS_SCRIPT_SRC}"]`);
    if (existing) {
      if (window.google?.accounts?.id) {
        clearTimeout(timer);
        finish(true);
        return;
      }
      existing.addEventListener('load', () => {
        clearTimeout(timer);
        finish(Boolean(window.google?.accounts?.id));
      });
      existing.addEventListener('error', () => {
        clearTimeout(timer);
        finish(false);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.dataset.rpGis = '1';
    script.onload = () => {
      clearTimeout(timer);
      finish(Boolean(window.google?.accounts?.id));
    };
    script.onerror = () => {
      clearTimeout(timer);
      finish(false);
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

export async function initializeGoogleIdentityClient({
  callback,
  clientId = getGoogleClientId(),
  shouldAbort,
  cancelOnTapOutside = true,
} = {}) {
  const { rawNonce, hashedNonce } = await generateGoogleNoncePair();
  if (shouldAbort?.()) return null;
  if (typeof window !== 'undefined' && window.google?.accounts?.id) {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback,
      ...(hashedNonce ? { nonce: hashedNonce } : {}),
      ux_mode: 'popup',
      itp_support: true,
      auto_select: false,
      cancel_on_tap_outside: cancelOnTapOutside,
    });
  }
  return { rawNonce, hashedNonce };
}

/**
 * Answer Key Checker routes must stay 100% login-free and uninterrupted so
 * viral peak-day traffic on answer key release day faces zero friction.
 */
export function isAnswerKeyOrCheckerRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k.includes('answer-key') || k.includes('checker');
}

/**
 * Trigger Google One-Tap silently once per session for unauthenticated web
 * visitors on non-answer-key pages.
 */
export async function triggerGoogleOneTapPrompt({
  onCredential,
  onSkippedOrDismissed,
  shouldAbort,
} = {}) {
  if (!shouldUseGoogleIdentityServices()) return { started: false, rawNonce: '' };
  const ok = await loadGoogleIdentityScript(5000);
  if (!ok || shouldAbort?.() || !window.google?.accounts?.id) {
    return { started: false, rawNonce: '' };
  }
  const initRes = await initializeGoogleIdentityClient({
    callback: onCredential,
    shouldAbort,
    cancelOnTapOutside: true,
  });
  if (!initRes || shouldAbort?.()) return { started: false, rawNonce: '' };
  try {
    window.google.accounts.id.prompt((notification) => {
      if (notification?.isDismissedMoment?.() || notification?.isSkippedMoment?.()) {
        onSkippedOrDismissed?.(notification);
      }
    });
    return { started: true, rawNonce: initRes.rawNonce };
  } catch {
    return { started: false, rawNonce: initRes.rawNonce };
  }
}
