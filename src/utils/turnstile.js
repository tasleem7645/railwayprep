// Cloudflare Turnstile loader and edge-verification helper.
// Fails safely when site key is unset, offline, or inside Android Capacitor WebView.

import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { isAndroidApp } from './appUpdateCheck';

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise = null;

export function getTurnstileSiteKey() {
  return String(MONETIZATION_CONFIG.security?.turnstileSiteKey || '').trim();
}

export function isTurnstileEnabled() {
  if (!getTurnstileSiteKey()) return false;
  if (isAndroidApp()) return false;
  return true;
}

export function loadTurnstileScript(timeoutMs = 6000) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('No DOM environment'));
  }
  if (window.turnstile && typeof window.turnstile.render === 'function') {
    return Promise.resolve(window.turnstile);
  }
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
    let timer = null;
    const finish = (err) => {
      if (timer) clearTimeout(timer);
      if (err) {
        scriptPromise = null;
        reject(err);
      } else if (window.turnstile && typeof window.turnstile.render === 'function') {
        resolve(window.turnstile);
      } else {
        scriptPromise = null;
        reject(new Error('Turnstile API unavailable'));
      }
    };

    timer = setTimeout(() => finish(new Error('Turnstile script timeout')), timeoutMs);

    if (existing) {
      existing.addEventListener('load', () => finish(null), { once: true });
      existing.addEventListener('error', () => finish(new Error('Turnstile script load failed')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => finish(null);
    script.onerror = () => finish(new Error('Turnstile script load failed'));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

/**
 * Verifies a Turnstile token against /api/verify-turnstile when configured.
 * Skips gracefully when Turnstile is disabled, offline, script-blocked, or dev proxy lacks Functions (404).
 */
export async function verifyTurnstileAtEdge({ token = '', action = '', scriptFailed = false } = {}) {
  if (!isTurnstileEnabled()) {
    return { ok: true, skipped: true, reason: 'disabled' };
  }
  if (scriptFailed || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return { ok: true, skipped: true, reason: 'unavailable' };
  }

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
    let res;
    try {
      res = await fetch('/api/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: String(token || '').trim(), action: String(action || '').trim() }),
        ...(controller ? { signal: controller.signal } : {}),
      });
    } finally {
      if (timer) clearTimeout(timer);
    }

    if (res.status === 404 || res.status >= 500) {
      return { ok: true, skipped: true, reason: `edge_unavailable_${res.status}` };
    }

    const data = await res.json().catch(() => ({}));
    if (res.status === 400 || res.status === 403 || (res.ok && data?.ok === false && !data?.transient)) {
      return {
        ok: false,
        error: data?.error || 'Security verification failed. Please wait a second and try again.',
      };
    }

    return { ok: true, skipped: Boolean(data?.skipped) };
  } catch {
    return { ok: true, skipped: true, reason: 'network_graceful_fallback' };
  }
}
