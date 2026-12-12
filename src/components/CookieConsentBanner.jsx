import React, { useEffect, useRef, useState } from 'react';
import { BookmarkCheck, Cookie, HeartHandshake, History, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, X } from 'lucide-react';

const CONSENT_KEY = 'railwayprep_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'railwayprep:open-cookie-settings';

const BENEFITS = [
  { icon: BookmarkCheck, text: 'Remember your chosen exams' },
  { icon: History, text: 'Resume tests and notes where you left off' },
  { icon: Sparkles, text: 'A homepage personalised for your preparation' },
  { icon: HeartHandshake, text: 'Free tests and notes, supported by ads' },
];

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
    desc: 'Anonymous usage counts that help us improve RailwayPrep.',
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
        checked ? 'bg-[#0F766E]' : 'bg-[#C3CCD4]'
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

  // Publish measured height so the AI pill / PWA prompt / page clearance
  // stack around this banner instead of overlapping it.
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
      className="rp-cookie-banner fixed bottom-[var(--rp-cookie-bottom)] md:bottom-4 inset-x-2.5 md:right-auto md:left-4 md:max-w-[420px] z-[var(--rp-z-cookie)] print:hidden"
    >
      <div className="rounded-2xl bg-[var(--rp-surface)] border border-[var(--rp-border)] shadow-[0_12px_36px_rgba(16,42,67,0.22)] overflow-hidden text-[var(--rp-text)]">
        <div className="h-1 bg-gradient-to-r from-[#102A43] via-[#1D6FB8] to-[#F06414]" />
        <div className="px-4 py-3.5">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FFF1E8] text-[#C24E0A] flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-extrabold leading-tight text-[#102A43]">
                Your preparation, remembered
              </h2>
              <p className="mt-1 text-[12.5px] leading-snug text-[#486581]">
                We use cookies to make RailwayPrep work better for you:
              </p>
            </div>
            {managing && (
              <button
                type="button"
                aria-label="Close cookie settings"
                onClick={() => { setManaging(false); if (readSaved()) setVisible(false); }}
                className="p-1.5 rounded-lg text-[#68707A] hover:bg-[#EEF3F8] cursor-pointer touch-manipulation"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!managing ? (
            <>
              <ul className="mt-3 grid grid-cols-1 gap-1.5">
                {BENEFITS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2 text-[12.5px] font-medium text-[#33475C]">
                    <Icon className="w-4 h-4 text-[#0F766E] shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[11.5px] leading-snug text-[#68707A]">
                You are in control — accept, reject, or choose category by category. Read our{' '}
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    if (onOpenPrivacy) {
                      e.preventDefault();
                      onOpenPrivacy();
                    }
                  }}
                  className="text-[#1D6FB8] hover:underline font-semibold"
                >
                  Privacy Policy
                </a>
                .
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="flex-1 min-h-[46px] px-3 rounded-xl bg-[var(--rp-surface)] border-2 border-[#C3CCD4] hover:border-[#9FB3C8] text-[#102A43] font-bold text-[13px] cursor-pointer touch-manipulation"
                >
                  Reject All
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="rp-cta-primary flex-[1.4] min-h-[46px] px-3 font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Accept All
                </button>
              </div>
              <button
                type="button"
                onClick={() => setManaging(true)}
                className="mt-2 w-full min-h-[40px] rounded-xl text-[#1D6FB8] hover:bg-[#EEF3F8] font-bold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Manage Choices
              </button>
            </>
          ) : (
            <>
              <div className="mt-3 divide-y divide-[var(--rp-border)] rounded-xl border border-[var(--rp-border)] overflow-hidden">
                {CATEGORIES.map((cat) => {
                  const checked = cat.locked ? true : !!prefs[cat.key];
                  return (
                    <div key={cat.key} className="flex items-center gap-3 px-3 py-2.5 bg-[var(--rp-surface)]">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-bold text-[#102A43] flex items-center gap-1.5">
                          {cat.title}
                          {cat.locked && (
                            <span className="text-[9.5px] font-extrabold uppercase tracking-wide bg-[#E6F4F1] text-[#0F766E] px-1.5 py-0.5 rounded-full">
                              Always on
                            </span>
                          )}
                        </p>
                        <p className="text-[11.5px] leading-snug text-[#68707A]">{cat.desc}</p>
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
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={rejectAll}
                  className="flex-1 min-h-[46px] px-3 rounded-xl bg-[var(--rp-surface)] border-2 border-[#C3CCD4] hover:border-[#9FB3C8] text-[#102A43] font-bold text-[13px] cursor-pointer touch-manipulation"
                >
                  Reject All
                </button>
                <button
                  type="button"
                  onClick={() => save(prefs)}
                  className="rp-cta-primary flex-[1.4] min-h-[46px] px-3 font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation"
                >
                  <Settings2 className="w-4 h-4" />
                  Save My Choices
                </button>
              </div>
              <button
                type="button"
                onClick={acceptAll}
                className="mt-2 w-full min-h-[40px] rounded-xl text-[#1D6FB8] hover:bg-[#EEF3F8] font-bold text-[12.5px] cursor-pointer touch-manipulation"
              >
                Accept All Instead
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
