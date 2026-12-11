import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';

const CONSENT_KEY = 'railwayprep_cookie_consent_v1';

export default function CookieConsentBanner({ onOpenPrivacy }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;

  const acceptConsent = (choice = 'accepted') => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ status: choice, ts: Date.now() }));
      // Let src/analytics.js load GA4 immediately on acceptance (no reload).
      window.dispatchEvent(
        new CustomEvent('railwayprep:consent-change', { detail: { status: choice } })
      );
    } catch {}
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-[calc(132px+env(safe-area-inset-bottom))] lg:bottom-4 inset-x-3 lg:right-auto lg:left-4 lg:max-w-[390px] z-30 print:hidden"
    >
      <div className="rounded-lg bg-[var(--rp-surface)] border border-[var(--rp-border)] shadow-[0_2px_8px_rgba(16,42,67,0.12)] px-3 py-2 text-[12px] text-[var(--rp-text)] flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Cookie className="w-3.5 h-3.5 text-[#68707A] shrink-0" />
          <p className="leading-snug truncate sm:whitespace-normal">
            Progress saved locally.{' '}
            <a
              href="/privacy-policy"
              onClick={(e) => {
                if (onOpenPrivacy) {
                  e.preventDefault();
                  onOpenPrivacy();
                }
              }}
              className="text-[#1D6FB8] hover:underline font-semibold whitespace-nowrap"
            >
              Privacy
            </a>
          </p>
        </div>
        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => acceptConsent('essential_only')}
            className="min-h-[36px] px-2.5 py-1 rounded-md bg-[var(--rp-surface)] border border-[var(--rp-border)] hover:border-[#C3CCD4] text-[var(--rp-text)] font-semibold text-[12px] cursor-pointer touch-manipulation"
          >
            Essential
          </button>
          <button
            type="button"
            onClick={() => acceptConsent('accepted')}
            className="rp-cta-primary min-h-[36px] px-3 py-1 font-bold text-[12px] flex items-center gap-1 cursor-pointer touch-manipulation"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Got it</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
