import React, { useEffect, useRef, useState } from 'react';
import { Smartphone, Download, X, Share, PlusSquare } from 'lucide-react';
import { isAndroidApp, markAppDownloaded } from '../utils/appUpdateCheck';

// App download pop-up shown once per session on any page, ~8 seconds after
// landing or after a short scroll (whichever comes first), so students see
// the page content first. It never appears inside the Android app or the
// installed PWA, never during a test/payment/login flow (the parent passes
// `suppressed`), and never at the same time as the cookie-consent banner:
// the trigger clock only starts once a consent choice is stored. Dismissing
// it hides it for 7 days; downloading or installing hides it for good.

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
    if (Date.now() - dismissedAt < 7 * DAY) return false;
    // Already downloaded once from this browser: never show again.
    if (localStorage.getItem(DOWNLOADED_KEY)) return false;
    // Respect the older PWA banner's dismissal too.
    const pwaDismissedAt = Number(localStorage.getItem('railwayprep_install_dismissed_at') || 0);
    if (Date.now() - pwaDismissedAt < 7 * DAY) return false;
    return true;
  } catch {
    return false;
  }
}

export default function AppDownloadPopup({ suppressed = false, canInstallPwa = false, onInstallPwa }) {
  const [visible, setVisible] = useState(false);
  const [platform] = useState(() => (typeof navigator === 'undefined' ? 'desktop' : detectPlatform()));
  const triggeredRef = useRef(false);
  const popupRef = useRef(null);

  // Publish the pop-up height so the AI Saarthi pill stacks above it
  // instead of being covered (same stack variable the old PWA banner used).
  useEffect(() => {
    const root = document.documentElement;
    if (!visible || suppressed) {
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
  }, [visible, suppressed]);
  const suppressedRef = useRef(suppressed);
  suppressedRef.current = suppressed;

  useEffect(() => {
    if (typeof window === 'undefined' || !isEligible()) return undefined;

    let timer = null;
    let started = false;

    const show = () => {
      triggeredRef.current = true;
      if (suppressedRef.current) return; // Held until the flow closes.
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
      setVisible(true);
      cleanup();
    };

    const onScroll = () => {
      if (window.scrollY > 260) show();
    };

    const startClock = (delayMs = 10000) => {
      if (started) return;
      started = true;
      timer = window.setTimeout(show, delayMs);
      window.addEventListener('scroll', onScroll, { passive: true });
    };

    const onConsent = () => {
      if (!started) startClock(4000);
      else if (timer) {
        window.clearTimeout(timer);
        timer = window.setTimeout(show, 4000);
      }
    };

    const cleanup = () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('railwayprep:consent-change', onConsent);
    };

    // Best-effort: Chrome on Android can report the installed RailwayPrep
    // app (declared in the web app manifest). If it is already on the
    // phone, never show the pop-up and remember that permanently.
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

    // Start shortly after consent OR after 12s/260px scroll so quick organic
    // mobile visitors still see the PWA/App prompt (CSS --rp-pwa-bottom stacks
    // cleanly above the cookie banner without overlap).
    let hasConsent = false;
    try { hasConsent = Boolean(localStorage.getItem(CONSENT_KEY)); } catch {}
    if (hasConsent) {
      startClock(7500);
    } else {
      startClock(12000);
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

  // Trigger fired while a test/payment/login flow was open: show it once
  // that flow closes, still only once this session.
  useEffect(() => {
    if (!suppressed && triggeredRef.current && !visible && isEligible()) {
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
      setVisible(true);
    }
  }, [suppressed, visible]);

  if (!visible || suppressed) return null;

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
      aria-label="Download the RailwayPrep app"
      className="fixed left-3 right-3 md:left-auto md:right-5 bottom-[var(--rp-pwa-bottom)] md:bottom-5 z-[var(--rp-z-pwa)] md:max-w-sm print:hidden rounded-2xl bg-[#0A2340] text-white shadow-[0_14px_40px_rgba(16,42,67,0.4)] p-5"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute top-2.5 right-2.5 min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full text-[#C9D8E8] hover:text-white hover:bg-white/10 cursor-pointer touch-manipulation"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>

      <p className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FFB27A]">
        <Smartphone className="w-4 h-4" aria-hidden="true" />
        Free App
      </p>
      <h2 className="mt-1.5 pr-8 text-[19px] font-extrabold tracking-tight leading-snug">
        Get the RailwayPrep App on Your Phone
      </h2>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#C9D8E8]">
        Mock tests, PYQs, notes and the daily quiz in one fast app. Free to
        download, no card needed.
      </p>

      {platform === 'android' && (
        <div className="mt-4 flex flex-col gap-2">
          <a
            href="/app"
            onClick={markDownloaded}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#C24E0A] hover:bg-[#B34A08] text-white text-[15px] font-bold transition-colors touch-manipulation"
          >
            <Download className="w-5 h-5" aria-hidden="true" />
            Download Android App
          </a>
          {canInstallPwa ? (
            <button
              type="button"
              onClick={installPwa}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-white text-[14px] font-bold cursor-pointer touch-manipulation"
            >
              Install Web App — No Download
            </button>
          ) : (
            <a
              href="/app"
              onClick={markDownloaded}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-white text-[14px] font-bold touch-manipulation"
            >
              Install Web App — No Download
            </a>
          )}
        </div>
      )}

      {platform === 'ios' && (
        <div className="mt-4 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-[13.5px] leading-relaxed text-[#E4EEF8]">
          <p className="font-bold text-white">Add RailwayPrep to your Home Screen</p>
          <p className="mt-1 inline-flex flex-wrap items-center gap-1.5">
            Tap <Share className="w-4 h-4 inline" aria-hidden="true" /> Share, then
            <span className="inline-flex items-center gap-1 font-semibold text-white">
              <PlusSquare className="w-4 h-4" aria-hidden="true" /> Add to Home Screen
            </span>
          </p>
        </div>
      )}

      {platform === 'desktop' && (
        <div className="mt-4 flex items-center gap-4">
          <img
            src="/app-qr.svg"
            alt="QR code to open the RailwayPrep app download page"
            width="96"
            height="96"
            loading="lazy"
            className="rounded-xl bg-white p-1.5 shrink-0"
          />
          <div className="text-[13.5px] leading-relaxed text-[#C9D8E8]">
            <p className="font-bold text-white">Scan with your phone</p>
            <p className="mt-0.5">Open the camera and point it at the code to download the free Android app.</p>
            <a href="/app" onClick={markDownloaded} className="mt-1 inline-block font-bold text-[#FFB27A] underline underline-offset-2">
              railwayprep.com/app
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={dismiss}
        className="mt-3 min-h-[40px] px-2 text-[13.5px] font-semibold text-[#C9D8E8] hover:text-white cursor-pointer touch-manipulation"
      >
        Not now
      </button>
    </div>
  );
}
