// First-party anonymous visitor identity for new-vs-returning measurement.
//
// Privacy rules (see Privacy Policy section 4):
// - The persistent visitor ID is created ONLY after the visitor grants
//   analytics consent in the cookie banner. No choice yet, or analytics
//   rejected = no cross-visit identity is stored (cookieless/session only).
// - Rejecting/withdrawing analytics consent deletes the stored visitor ID.
// - The ID is a random UUID. It is never derived from IP address, device
//   fingerprint, email, phone or name. IP is not identity: it changes with
//   network and is shared by many students.
// - On login the visitor ID is linked to the account server-side (only when
//   the backend flag is enabled after the additive migration is approved),
//   and GA4 receives the pseudonymous Supabase user UUID as user_id.
//   Email/phone/name are never sent to GA4. Logout clears GA4 user_id.
// - Local identity expires after 90 days without a visit, matching the
//   90-day retention of signed-in activity tracking.

import { hasAnalyticsConsent, readConsentPrefs } from './googleServices.js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabaseConfig.js';

export const VISITOR_STORAGE_KEY = 'rp_visitor_id_v1';
export const SESSION_STORAGE_KEY = 'rp_session_id_v1';
const SESSION_COUNTED_KEY = 'rp_visitor_session_counted_v1';
const RETENTION_MS = 90 * 24 * 60 * 60 * 1000;

// Backend visitor tables/RPCs were applied to production Supabase on
// 2026-12-18 after explicit owner approval, so the guest backend is ON by
// default in the live build. Rollback switch: set VITE_VISITOR_BACKEND=0
// in the build environment and redeploy to stop visitor pings instantly
// without a code change.
export const VISITOR_BACKEND_ENABLED =
  String(import.meta.env?.VITE_VISITOR_BACKEND ?? '1').trim() !== '0';

function randomUuid() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {}
  // Fallback: RFC4122 v4 from Math.random (identity only, not a secret).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readStoredVisitor() {
  try {
    const raw = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.id || !parsed?.firstSeen) return null;
    if (Date.now() - Number(parsed.lastSeen || parsed.firstSeen) > RETENTION_MS) {
      window.localStorage.removeItem(VISITOR_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearVisitorIdentity() {
  try {
    window.localStorage.removeItem(VISITOR_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_COUNTED_KEY);
  } catch {}
}

/**
 * Session ID lives in sessionStorage only: it separates visits inside one
 * browser session and disappears when the tab/session ends. It is not a
 * cross-visit identity and needs no analytics consent.
 */
export function getSessionId() {
  try {
    let id = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!id) {
      id = randomUuid();
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Returns { visitorId, sessionId, isReturning, visitCount, firstSeen } when
 * analytics consent is granted, otherwise null (and removes any stored ID
 * left over from an earlier grant that was later withdrawn).
 * visitCount increments once per browser session, so a revisit in a new
 * session counts as returning; reloads in the same session do not inflate it.
 */
export function ensureVisitorIdentity() {
  try {
    if (typeof window === 'undefined') return null;
    if (!hasAnalyticsConsent()) {
      // No consent (or withdrawn): never persist cross-visit identity.
      if (readConsentPrefs()) clearVisitorIdentity();
      return null;
    }
    const now = Date.now();
    const sessionId = getSessionId();
    let visitor = readStoredVisitor();
    const isReturning = Boolean(visitor);
    if (!visitor) {
      visitor = { id: randomUuid(), firstSeen: now, lastSeen: now, visitCount: 1 };
      try { window.sessionStorage.setItem(SESSION_COUNTED_KEY, visitor.id); } catch {}
    } else {
      let countedFor = null;
      try { countedFor = window.sessionStorage.getItem(SESSION_COUNTED_KEY); } catch {}
      if (countedFor !== visitor.id) {
        visitor.visitCount = Number(visitor.visitCount || 1) + 1;
        try { window.sessionStorage.setItem(SESSION_COUNTED_KEY, visitor.id); } catch {}
      }
      visitor.lastSeen = now;
    }
    try {
      window.localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(visitor));
    } catch {}
    return {
      visitorId: visitor.id,
      sessionId,
      isReturning,
      visitCount: visitor.visitCount,
      firstSeen: visitor.firstSeen,
    };
  } catch {
    return null;
  }
}

/**
 * GA4 user_id: pseudonymous Supabase UUID only. Pass null on logout.
 * Never pass email, phone or name here.
 */
export function setGaUserId(userId) {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('set', { user_id: userId || null });
  } catch {}
}

let backendPingSentForSession = '';

/**
 * Fire-and-forget visitor ping to the additive backend (first_seen /
 * last_seen / visit_count / daily activity). No-op until the migration is
 * applied (2026-12-18, owner approved). Set VITE_VISITOR_BACKEND=0 to
 * disable instantly as a rollback switch. Sends only random UUIDs + route path; no IP, no PII.
 * accessToken links the visitor to the signed-in account server-side via
 * auth.uid(), which avoids counting the same person as guest + registered.
 */
export function pingVisitorIdentity(accessToken = '') {
  try {
    if (!VISITOR_BACKEND_ENABLED || typeof window === 'undefined') return false;
    const identity = ensureVisitorIdentity();
    if (!identity) return false;
    const pingKey = `${identity.sessionId}:${window.location.pathname}`;
    if (backendPingSentForSession === pingKey) return false;
    backendPingSentForSession = pingKey;
    fetch(`${SUPABASE_URL}/rest/v1/rpc/visitor_ping`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_visitor_id: identity.visitorId,
        p_session_id: identity.sessionId,
        p_page: window.location.pathname,
      }),
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}
