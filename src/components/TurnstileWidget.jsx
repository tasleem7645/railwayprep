import React, { useEffect, useRef } from 'react';
import { getTurnstileSiteKey, isTurnstileEnabled, loadTurnstileScript } from '../utils/turnstile';

/**
 * Renders Cloudflare Turnstile in non-intrusive interaction-only mode.
 * Stays unmounted when site key is unset or inside the Android app WebView.
 */
export default function TurnstileWidget({
  action = 'submit',
  theme = 'light',
  resetKey = 0,
  onTokenChange,
  onStatusChange,
  className = '',
}) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const tokenCbRef = useRef(onTokenChange);
  const statusCbRef = useRef(onStatusChange);

  useEffect(() => {
    tokenCbRef.current = onTokenChange;
    statusCbRef.current = onStatusChange;
  }, [onTokenChange, onStatusChange]);

  const enabled = isTurnstileEnabled();
  const siteKey = getTurnstileSiteKey();

  useEffect(() => {
    if (!enabled || !siteKey) {
      tokenCbRef.current?.('');
      statusCbRef.current?.({ enabled: false, ready: false, failed: false });
      return undefined;
    }

    let cancelled = false;
    tokenCbRef.current?.('');
    statusCbRef.current?.({ enabled: true, ready: false, failed: false });

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        if (widgetIdRef.current !== null && typeof turnstile.remove === 'function') {
          try {
            turnstile.remove(widgetIdRef.current);
          } catch {}
          widgetIdRef.current = null;
        }
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme,
          appearance: 'interaction-only',
          callback: (token) => {
            if (cancelled) return;
            tokenCbRef.current?.(String(token || ''));
            statusCbRef.current?.({ enabled: true, ready: true, failed: false });
          },
          'expired-callback': () => {
            if (cancelled) return;
            tokenCbRef.current?.('');
            if (widgetIdRef.current !== null && typeof turnstile.reset === 'function') {
              try {
                turnstile.reset(widgetIdRef.current);
              } catch {}
            }
          },
          'error-callback': () => {
            if (cancelled) return;
            tokenCbRef.current?.('');
            statusCbRef.current?.({ enabled: true, ready: false, failed: true });
          },
        });
        statusCbRef.current?.({ enabled: true, ready: true, failed: false });
      })
      .catch(() => {
        if (cancelled) return;
        tokenCbRef.current?.('');
        statusCbRef.current?.({ enabled: true, ready: false, failed: true });
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && typeof window !== 'undefined' && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {}
        widgetIdRef.current = null;
      }
    };
  }, [enabled, siteKey, action, theme]);

  useEffect(() => {
    if (!resetKey || widgetIdRef.current === null) return;
    if (typeof window !== 'undefined' && window.turnstile?.reset) {
      try {
        tokenCbRef.current?.('');
        window.turnstile.reset(widgetIdRef.current);
      } catch {}
    }
  }, [resetKey]);

  if (!enabled) return null;

  return <div ref={containerRef} className={`flex justify-center min-h-[1px] ${className}`} />;
}
