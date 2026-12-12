import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUILD_ID,
  UPDATE_AVAILABLE_EVENT,
  UPDATE_CHECK_INTERVAL_MS,
  fetchServerBuildId,
  hasReloadedForVersion,
  reloadOnceForVersion,
} from '../utils/appUpdate';

/**
 * Keeps every open tab on the latest deploy.
 *
 * - Polls /version.json on load, focus, visibility return, reconnect and
 *   every 5 minutes; also reacts to service-worker takeover events.
 * - Update found + nothing critical open  -> auto-reload once (loop-guarded).
 * - Update found + test/payment/login open (or user typing) -> small
 *   non-blocking banner; applies automatically the moment the critical
 *   flow closes (test submitted/exited, modal closed), or on tap.
 * Test progress is saved by the resume system, and we never force a reload
 * mid-test, so no attempt is ever lost to an update.
 */
export default function UpdateManager({ critical = false }) {
  const [pendingVersion, setPendingVersion] = useState(null);
  const criticalRef = useRef(critical);
  criticalRef.current = critical;
  const pendingRef = useRef(null);
  pendingRef.current = pendingVersion;
  const checkingRef = useRef(false);

  const isTyping = () => {
    try {
      const el = document.activeElement;
      return Boolean(
        el &&
          (/^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName || '') || el.isContentEditable)
      );
    } catch {
      return false;
    }
  };

  const maybeApply = useCallback((version) => {
    if (!version) return;
    if (criticalRef.current || isTyping()) return; // banner stays; applied on close
    reloadOnceForVersion(version);
  }, []);

  const check = useCallback(async () => {
    if (!import.meta.env?.PROD || BUILD_ID === 'dev' || checkingRef.current) return;
    checkingRef.current = true;
    try {
      const serverVersion = await fetchServerBuildId();
      if (serverVersion && serverVersion !== BUILD_ID) {
        setPendingVersion(serverVersion);
        maybeApply(serverVersion);
      }
    } finally {
      checkingRef.current = false;
    }
  }, [maybeApply]);

  useEffect(() => {
    if (!import.meta.env?.PROD || BUILD_ID === 'dev') return undefined;
    check();
    const interval = setInterval(check, UPDATE_CHECK_INTERVAL_MS);
    const onFocus = () => check();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') check();
    };
    const onOnline = () => check();
    const onSwUpdate = () => check();
    window.addEventListener('focus', onFocus);
    window.addEventListener('pageshow', onFocus); // BFCache restore
    window.addEventListener('popstate', onFocus); // SPA back/forward
    window.addEventListener('hashchange', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener(UPDATE_AVAILABLE_EVENT, onSwUpdate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pageshow', onFocus);
      window.removeEventListener('popstate', onFocus);
      window.removeEventListener('hashchange', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener(UPDATE_AVAILABLE_EVENT, onSwUpdate);
    };
  }, [check]);

  // Critical flow just closed (test submitted/exited, payment/login closed):
  // apply the pending update right away, with a brief moment for the result
  // or confirmation UI to settle first.
  useEffect(() => {
    if (critical || !pendingVersion) return undefined;
    const t = setTimeout(() => maybeApply(pendingVersion), 1200);
    // If apply was deferred only because the user was typing in a search
    // box, retry until it applies instead of waiting forever invisibly.
    const retry = setInterval(() => maybeApply(pendingVersion), 4000);
    return () => { clearTimeout(t); clearInterval(retry); };
  }, [critical, pendingVersion, maybeApply]);

  if (!pendingVersion) return null;
  // Auto-reload is about to happen; only show the banner when we are
  // deliberately waiting (critical flow / typing) or a previous auto-reload
  // for this version did not take (partial rollout) and manual tap is needed.
  const waiting = critical || hasReloadedForVersion(pendingVersion);
  if (!waiting) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-3 right-3 sm:left-auto sm:right-5 bottom-[var(--rp-pwa-bottom)] sm:bottom-[76px] z-[var(--rp-z-pwa)] sm:max-w-sm print:hidden rounded-lg bg-[#102A43] border border-[#C24E0A] shadow-[0_8px_28px_rgba(16,42,67,0.28)] p-3.5 flex items-center gap-3"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[14px] font-bold text-white">New version available</div>
        <p className="text-[12.5px] text-[#C7D3E0] leading-snug">
          {critical
            ? 'It will apply automatically when you finish here. Your progress is saved.'
            : 'Refresh to get the latest update.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => { try { sessionStorage.removeItem('rp_update_reloaded_' + pendingVersion); } catch {} reloadOnceForVersion(pendingVersion); }}
        className="shrink-0 min-h-[42px] px-4 rounded-md bg-[#C24E0A] hover:bg-[#B34A08] text-white text-sm font-semibold cursor-pointer touch-manipulation"
      >
        Refresh
      </button>
    </div>
  );
}
