import React, { useEffect, useRef, useState } from 'react';
import { Cookie, Settings2, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

const CONSENT_KEY = 'railwayprep_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'railwayprep:open-cookie-settings';

const CATEGORIES = [
  {
    key: 'essential',
    title: 'Essential',
    desc: 'Login, security and saving your test progress. Always on.',
    locked: true,
  },
  {
    key: 'preferences',
    title: 'Preferences',
    desc: 'Remembers your exams, language, theme and resume points.',
  },
  {
    key: 'analytics',
    title: 'Analytics',
    desc: 'Anonymous usage counts and a random visitor ID that tells new students from returning ones. Never based on your IP address.',
  },
  {
    key: 'ads',
    title: 'Personalised Ads',
    desc: 'Ads matched to your interests, which keep content free.',
  },
];

function readSaved() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Toggle({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full shrink-0 transition-colors touch-manipulation ${
        checked ? 'bg-[#16A34A]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
      } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
          checked ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  );
}

export default function CookieConsentBanner({ onOpenPrivacy, suppressed = false }) {
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);
  const [prefs, setPrefs] = useState({ preferences: true, analytics: true, ads: true });
  const bannerRef = useRef(null);

  const shown = visible && !suppressed;
  useEffect(() => {
    const root = document.documentElement;
    if (!shown) {
      root.style.setProperty('--rp-cookie-h', '0px');
      root.classList.remove('rp-cookie-visible');
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
      return undefined;
    }
    root.classList.add('rp-cookie-visible');
    const publish = () => {
      const h = bannerRef.current?.offsetHeight || 0;
      root.style.setProperty('--rp-cookie-h', `${h}px`);
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
    };
    publish();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(publish) : null;
    if (ro && bannerRef.current) ro.observe(bannerRef.current);
    return () => {
      ro?.disconnect();
      root.style.setProperty('--rp-cookie-h', '0px');
      root.classList.remove('rp-cookie-visible');
      window.dispatchEvent(new CustomEvent('railwayprep:floating-stack-change'));
    };
  }, [shown, managing]);

  useEffect(() => {
    if (!readSaved()) setVisible(true);
    const openSettings = () => {
      const saved = readSaved();
      if (saved?.prefs) {
        setPrefs({
          preferences: !!saved.prefs.preferences,
          analytics: !!saved.prefs.analytics,
          ads: !!saved.prefs.ads,
        });
      } else if (saved?.status === 'essential_only') {
        setPrefs({ preferences: false, analytics: false, ads: false });
      }
      setManaging(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  if (!shown) return null;

  const save = (nextPrefs) => {
    const all = nextPrefs.preferences && nextPrefs.analytics && nextPrefs.ads;
    const none = !nextPrefs.preferences && !nextPrefs.analytics && !nextPrefs.ads;
    const status = all ? 'accepted' : none ? 'essential_only' : 'custom';
    try {
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({ status, prefs: nextPrefs, ts: Date.now() })
      );
      window.dispatchEvent(
        new CustomEvent('railwayprep:consent-change', { detail: { status, prefs: nextPrefs } })
      );
    } catch {}
    setManaging(false);
    setVisible(false);
  };

  const acceptAll = () => save({ preferences: true, analytics: true, ads: true });
  const rejectAll = () => save({ preferences: false, analytics: false, ads: false });

  return (
    <aside
      ref={bannerRef}
      role="dialog"
      aria-label="Cookie and privacy choices"
      className="rp-cookie-banner fixed bottom-[var(--rp-cookie-bottom)] md:bottom-4 inset-x-2.5 md:right-auto md:left-4 md:max-w-[500px] z-[var(--rp-z-cookie)] print:hidden"
    >
      <div className="rounded-2xl bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] shadow-[0_10px_30px_rgba(15,23,42,0.16)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.55)] overflow-hidden text-[#0F172A] dark:text-[#FAFAFA]">
        <div className="h-[3px] bg-gradient-to-r from-[#09090B] via-[#2563EB] to-[#10B981]" />
        <div className="p-2 sm:px-4 sm:py-3">
          {!managing ? (
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex items-start gap-2">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/15 border border-[#BFDBFE] dark:border-[#2563EB]/35 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0 mt-0.5">
                  <Cookie className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 text-[11.5px] sm:text-[12.5px] leading-snug text-[#475569] dark:text-[#CBD5E1]">
                  <strong className="text-[#0F172A] dark:text-[#FAFAFA] font-bold">Cookies &amp; Privacy:</strong>{' '}
                  We use essential and analytics cookies to save your tests and keep RailwayPrep free.{' '}
                  <a
                    href="/privacy-policy"
                    onClick={(e) => {
                      if (onOpenPrivacy) {
                        e.preventDefault();
                        onOpenPrivacy();
                      }
                    }}
                    className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-semibold whitespace-nowrap"
                  >
                    Privacy Policy
                  </a>
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setManaging(true)}
                  className="min-h-[34px] px-2.5 sm:px-3 rounded-xl border border-[#E2E8F0] dark:border-[#27272A] bg-[#F8FAFC] dark:bg-[#27272A] hover:border-[#2563EB] text-[#475569] dark:text-[#D4D4D8] font-semibold text-[11.5px] sm:text-xs inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Manage
                </button>
                <button
                  type="button"
                  onClick={rejectAll}
                  className="flex-1 min-h-[34px] px-3 rounded-xl bg-white dark:bg-[#27272A] border border-[#CBD5E1] dark:border-[#3F3F46] hover:border-[#94A3B8] text-[#0F172A] dark:text-[#FAFAFA] font-semibold text-[12px] cursor-pointer touch-manipulation transition-colors"
                >
                  Reject All
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="flex-[1.35] min-h-[34px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white font-semibold text-[12px] inline-flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation transition-colors shadow-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Accept All
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[68dvh] overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" aria-hidden="true" />
                  <h2 className="text-[14px] font-bold text-[#0F172A] dark:text-[#FAFAFA]">
                    Cookie Preferences
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close cookie settings"
                  onClick={() => {
                    setManaging(false);
                    if (readSaved()) setVisible(false);
                  }}
                  className="p-1.5 rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2230] cursor-pointer touch-manipulation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-[#252B3B] rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden">
                {CATEGORIES.map((cat) => {
                  const checked = cat.locked ? true : !!prefs[cat.key];
                  return (
                    <div key={cat.key} className="flex items-center gap-3 px-3 py-2 bg-[#F8FAFC] dark:bg-[#0B0E14]">
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
                          {cat.title}
                          {cat.locked && (
                            <span className="text-[10px] font-extrabold uppercase tracking-wide bg-emerald-50 dark:bg-emerald-950/60 text-[#16A34A] dark:text-[#4ADE80] border border-emerald-200 dark:border-emerald-800/60 px-1.5 py-0.5 rounded-full">
                              Always on
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] leading-snug text-[#64748B] dark:text-[#94A3B8]">{cat.desc}</p>
                      </div>
                      <Toggle
                        label={cat.title}
                        checked={checked}
                        disabled={cat.locked}
                        onChange={(v) => setPrefs((p) => ({ ...p, [cat.key]: v }))}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#1B2230] border border-[#CBD5E1] dark:border-[#334155] text-[#111827] dark:text-[#F8FAFC] font-bold text-xs cursor-pointer touch-manipulation"
                >
                  Reject All
                </button>
                <button
                  type="button"
                  onClick={() => save(prefs)}
                  className="flex-[1.35] min-h-[38px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
                >
                  <Settings2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Save Choices
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
