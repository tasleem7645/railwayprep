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
    } catch {}
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie and Privacy Consent"
      className="fixed bottom-[126px] lg:bottom-4 inset-x-3 lg:right-auto lg:left-4 lg:max-w-[390px] z-30 print:hidden"
    >
      <div className="rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-xl px-3 py-2 text-[11px] text-slate-300 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Cookie className="w-3.5 h-3.5 text-amber-400 shrink-0" />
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
              className="text-teal-300 hover:underline font-semibold whitespace-nowrap"
            >
              Privacy
            </a>
          </p>
        </div>
        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => acceptConsent('essential_only')}
            className="rp-press min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-[11px] cursor-pointer touch-manipulation"
          >
            Essential
          </button>
          <button
            type="button"
            onClick={() => acceptConsent('accepted')}
            className="rp-press min-h-[36px] px-3 py-1 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer touch-manipulation"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Got it</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
