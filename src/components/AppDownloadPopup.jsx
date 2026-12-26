import React, { useEffect, useRef, useState } from 'react';
import { Smartphone, Download, X, Share, PlusSquare } from 'lucide-react';
import { isAndroidApp, markAppDownloaded } from '../utils/appUpdateCheck';

// Non-intrusive Smart App Banner:
// - Never appears inside the Android app, installed PWA, or during test/payment/login/checker flows.
// - Strictly mutually exclusive with CookieConsentBanner (only schedules after consent is saved AND
//   cookie banner is dismissed, with a calm 25s + scroll engagement window).
// - Uses .rp-keep-dark + .rp-keep-white so text never turns dark-on-dark in Light Mode.

const DISMISS_KEY = 'railwayprep_app_popup_dismissed_at';
const DOWNLOADED_KEY = 'railwayprep_app_popup_downloaded_at';
const INSTALLED_KEY = 'railwayprep_app_popup_installed';
const SESSION_KEY = 'railwayprep_app_popup_shown_session';
const CONSENT_KEY = 'railwayprep_cookie_consent_v1';
const DAY = 24 * 3600 * 1000;

function detectPlatform() {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

function isInstalledPwa() {
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  } catch {
    return false;
  }
}

function isEligible() {
  try {
    if (isAndroidApp() || isInstalledPwa()) return false;
    if (localStorage.getItem(INSTALLED_KEY)) return false;
    if (sessionStorage.getItem(SESSION_KEY)) return false;
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() - dismissedAt < 14 * DAY) return false;
    if (localStorage.getItem(DOWNLOADED_KEY)) return false;
    const pwaDismissedAt = Number(localStorage.getItem('railwayprep_install_dismissed_at') || 0);
    if (Date.now() - pwaDismissedAt < 14 * DAY) return false;
    return true;
  } catch {
    return false;
  }
}

function isCookieBannerCurrentlyOpen() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('rp-cookie-visible');
}

function hasStoredConsent() {
  try {
    return Boolean(localStorage.getItem(CONSENT_KEY));
  } catch {
    return false;
  }
}

export default function AppDownloadPopup({ suppressed = false, canInstallPwa = false, onInstallPwa }) {
  const [visible, setVisible] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(() => isCookieBannerCurrentlyOpen());
  const [platform] = useState(() => (typeof navigator === 'undefined' ? 'desktop' : detectPlatform()));
  const triggeredRef = useRef(false);
  const popupRef = useRef(null);

  const effectivelySuppressed = suppressed || cookieOpen;

  useEffect(() => {
    const syncCookieState = () => setCookieOpen(isCookieBannerCurrentlyOpen());
    window.addEventListener('railwayprep:floating-stack-change', syncCookieState);
    window.addEventListener('railwayprep:consent-change', syncCookieState);
    return () => {
      window.removeEventListener('railwayprep:floating-stack-change', syncCookieState);
      window.removeEventListener('railwayprep:consent-change', syncCookieState);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!visible || effectivelySuppressed) {
      root.style.setProperty('--rp-pwa-h', '0px');
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
      return undefined;
    }
    const publish = () => {
      root.style.setProperty('--rp-pwa-h', `${popupRef.current?.offsetHeight || 0}px`);
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
    };
    publish();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(publish) : null;
    if (ro && popupRef.current) ro.observe(popupRef.current);
    return () => {
      ro?.disconnect();
      root.style.setProperty('--rp-pwa-h', '0px');
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
    };
  }, [visible, effectivelySuppressed]);

  const suppressedRef = useRef(effectivelySuppressed);
  suppressedRef.current = effectivelySuppressed;

  useEffect(() => {
    if (typeof window === 'undefined' || !isEligible()) return undefined;

    let timer = null;
    let started = false;

    const show = () => {
      if (!hasStoredConsent() || isCookieBannerCurrentlyOpen()) return;
      triggeredRef.current = true;
      if (suppressedRef.current) return;
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
      setVisible(true);
      cleanup();
    };

    const onScroll = () => {
      if (window.scrollY > 520 && hasStoredConsent() && !isCookieBannerCurrentlyOpen()) {
        if (!timer) {
          timer = window.setTimeout(show, 3000);
        }
      }
    };

    const startClock = (delayMs = 25000) => {
      if (started) return;
      started = true;
      timer = window.setTimeout(show, delayMs);
      window.addEventListener('scroll', onScroll, { passive: true });
    };

    const onConsent = () => {
      if (!started) startClock(30000);
    };

    const cleanup = () => {
      if (timer) window.clearTimeout(timer);
      timer = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('railwayprep:consent-change', onConsent);
    };

    if (navigator.getInstalledRelatedApps) {
      navigator.getInstalledRelatedApps()
        .then((apps) => {
          if (apps && apps.length) {
            try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
            cleanup();
            setVisible(false);
          }
        })
        .catch(() => {});
    }

    // Only arm the timer AFTER consent has already been resolved — never ambush alongside Cookie Banner.
    if (hasStoredConsent() && !isCookieBannerCurrentlyOpen()) {
      startClock(22000);
    } else {
      window.addEventListener('railwayprep:consent-change', onConsent);
    }

    const onInstalled = () => {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
      setVisible(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      cleanup();
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!effectivelySuppressed && triggeredRef.current && !visible && isEligible() && hasStoredConsent()) {
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
      setVisible(true);
    }
  }, [effectivelySuppressed, visible]);

  if (!visible || effectivelySuppressed) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setVisible(false);
  };

  const markDownloaded = () => {
    markAppDownloaded();
    setVisible(false);
  };

  const installPwa = async () => {
    const outcome = onInstallPwa ? await onInstallPwa() : null;
    if (outcome === 'accepted') {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch {}
      setVisible(false);
    } else if (outcome === 'dismissed') {
      dismiss();
    }
  };

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-label="Install RailwayPrep Web App"
      style={{ backgroundColor: '#18181B' }}
      className="rp-pwa-banner rp-keep-dark bg-[#18181B] fixed left-2.5 right-2.5 md:left-auto md:right-5 bottom-[var(--rp-pwa-bottom)] md:bottom-5 z-[var(--rp-z-pwa)] md:w-[372px] print:hidden rounded-2xl border border-[#27272A] text-white rp-keep-white shadow-xl p-3.5 sm:p-4"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close install banner"
        className="absolute top-2.5 right-2.5 min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded-full text-zinc-400 rp-keep-white hover:text-white hover:bg-white/10 cursor-pointer touch-manipulation"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>

      <div className="flex items-start gap-2.5 pr-8">
        <span className="w-9 h-9 rounded-xl bg-[#2563EB]/20 border border-[#2563EB]/40 text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
          <Smartphone className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[14px] font-bold text-white rp-keep-white leading-tight">
            Install Web App (PWA)
          </h2>
          <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-300 rp-keep-white">
            1-tap home screen access for bilingual mocks, PYQs &amp; daily quiz — safe HTTPS, zero warnings.
          </p>
        </div>
      </div>

      {platform === 'android' && (
        <div className="mt-3 flex items-center gap-2">
          {canInstallPwa ? (
            <button
              type="button"
              onClick={installPwa}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-xs font-semibold cursor-pointer touch-manipulation transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Add to Home Screen
            </button>
          ) : (
            <a
              href="/app"
              onClick={markDownloaded}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-xs font-semibold touch-manipulation transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Open Install Guide
            </a>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-zinc-200 rp-keep-white text-xs font-medium cursor-pointer touch-manipulation transition-colors"
          >
            Not now
          </button>
        </div>
      )}

      {platform === 'ios' && (
        <div className="mt-2.5 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-[11.5px] leading-snug text-zinc-200 rp-keep-white flex flex-wrap items-center gap-1">
          <span>Tap</span>
          <Share className="w-3.5 h-3.5 inline text-[#60A5FA]" aria-hidden="true" />
          <span>Share →</span>
          <span className="inline-flex items-center gap-1 font-semibold text-white rp-keep-white">
            <PlusSquare className="w-3.5 h-3.5" aria-hidden="true" /> Add to Home Screen
          </span>
        </div>
      )}

      {platform === 'desktop' && (
        <div className="mt-2.5 flex items-center gap-3">
          <img
            src="/app-qr.svg"
            alt="QR code to install RailwayPrep Web App"
            width="64"
            height="64"
            loading="lazy"
            className="rounded-lg bg-white dark:bg-white p-1 shrink-0"
          />
          <div className="text-[11.5px] leading-snug text-zinc-300 rp-keep-white">
            <p className="font-semibold text-white rp-keep-white">1-Tap install on mobile</p>
            <a href="/app" onClick={markDownloaded} className="mt-1 inline-block font-semibold text-[#60A5FA] underline underline-offset-2">
              Open railwayprep.com/app →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
