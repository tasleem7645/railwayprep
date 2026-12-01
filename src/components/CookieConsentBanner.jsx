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
      className="fixed bottom-16 lg:bottom-4 inset-x-3 sm:left-auto sm:right-4 sm:max-w-md z-40 print:hidden"
    >
      <div className="rounded-2xl bg-[#0B1120]/95 backdrop-blur-md border border-slate-700/90 shadow-2xl p-3.5 sm:p-4 text-xs text-slate-300 space-y-2.5">
        <div className="flex items-start gap-2.5">
          <Cookie className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            RailwayPrep PRO saves your test progress locally and uses essential cookies/analytics (plus Google AdSense on free pages) to improve your CBT experience.{' '}
            <a
              href="/privacy-policy"
              onClick={(e) => {
                if (onOpenPrivacy) {
                  e.preventDefault();
                  onOpenPrivacy();
                }
              }}
              className="text-teal-300 hover:underline font-semibold"
            >
              Privacy Policy
            </a>
            .
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => acceptConsent('essential_only')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-[11px] cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => acceptConsent('accepted')}
            className="px-3.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Got it</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
