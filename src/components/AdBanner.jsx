import React, { useEffect, useRef, useState } from 'react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import { Crown, Sparkles, Send, Download } from 'lucide-react';
import { CONSENT_STORAGE_KEY, ensureAdSenseScriptLoaded, hasAnalyticsConsent, isValidAdSensePublisherId } from '../utils/googleServices';
import { isAndroidApp } from '../utils/appUpdateCheck';

export default function AdBanner({
  slot = 'header',
  onOpenPassPro,
  onOpenPdfModal,
  hideAds = false,
  className = '',
}) {
  const { adsense, payments, community } = MONETIZATION_CONFIG;
  const insRef = useRef(null);
  const pushedRef = useRef(false);

  const [consentAccepted, setConsentAccepted] = useState(() => hasAnalyticsConsent());
  useEffect(() => {
    const sync = () => setConsentAccepted(hasAnalyticsConsent());
    const onStorage = (e) => { if (e.key === CONSENT_STORAGE_KEY) sync(); };
    window.addEventListener('railwayprep:consent-change', sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('railwayprep:consent-change', sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const inAndroidApp = isAndroidApp();
  const hasValidPub = Boolean(!inAndroidApp && adsense.enabled && !hideAds && consentAccepted && isValidAdSensePublisherId(adsense.publisherId));
  const resolvedSlotId = String(adsense.slots?.[slot] || adsense.slots?.headerBanner || '').trim();
  const shouldRenderAdUnit = Boolean(hasValidPub && resolvedSlotId && !resolvedSlotId.includes('XXXX'));

  useEffect(() => {
    if (!hasValidPub) return;
    ensureAdSenseScriptLoaded(adsense.publisherId);
    if (!shouldRenderAdUnit || pushedRef.current || !insRef.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {}
  }, [hasValidPub, shouldRenderAdUnit, adsense.publisherId]);

  if (!adsense.enabled || hideAds) return null;

  // No house-promo placeholder: until a real AdSense unit is configured
  // (publisher ID + slot), the slot collapses completely — no empty box,
  // no layout shift. Paid Pass Pro never reaches here (hideAds).
  if (!shouldRenderAdUnit) return null;

  if (shouldRenderAdUnit) {
    return (
      <aside aria-label="Advertisement" className={`w-full overflow-hidden my-4 text-center min-h-[100px] bg-[var(--rp-surface)] border border-[var(--rp-border)] rounded-lg px-3 py-2 ${className}`}>
        <div className="text-[10px] text-[var(--rp-text-muted)] uppercase tracking-wider mb-1">Advertisement</div>
        <ins
          ref={insRef}
          className="adsbygoogle"
          style={{ display: 'block', minHeight: '90px' }}
          data-ad-client={adsense.publisherId}
          data-ad-slot={resolvedSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  // House Study Promo Unit (Displayed before AdSense slots go live or when Pass Pro promo is active)
  if (slot === 'result') {
    return (
      <div className={`p-4 rounded-lg bg-[#FFF7F2] border-2 border-[#C24E0A]/45 my-4 shadow-[0_2px_10px_rgba(194,78,10,0.10)] ${className}`}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <button type="button" onClick={onOpenPassPro} aria-label="Unlock Pass Pro" className="w-10 h-10 rounded-md bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)] flex items-center justify-center shrink-0 cursor-pointer touch-manipulation">
              <Crown className="w-5 h-5" aria-hidden="true" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)]">
                  Featured Plan
                </span>
                <span className="text-xs text-[var(--rp-text-muted)] font-semibold">Full Access Upgrade</span>
              </div>
              <h4 className="text-sm font-bold text-[var(--rp-text)] mt-0.5">
                <button type="button" onClick={onOpenPassPro} className="text-left cursor-pointer touch-manipulation hover:underline">
                  Targeting Higher CBT Score? Unlock RailwayPrep <span className="text-[#102A43]">PASS PRO</span>
                </button>
              </h4>
              <p className="text-xs text-[var(--rp-text-muted)]">
                Access all 1,075+ official shift mocks, subject sectionals &amp; detailed analytics for ₹{payments.passProPrice}/Year.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={onOpenPassPro}
              className="w-full sm:w-auto px-4 py-2.5 rounded-md bg-[#C24E0A] hover:opacity-90 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock Pass Pro (₹{payments.passProPrice})</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full p-3 sm:p-4 rounded-lg bg-[#FFF7F2] border-2 border-[#C24E0A]/45 my-4 shadow-[0_2px_10px_rgba(194,78,10,0.10)] ${className}`}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button type="button" onClick={onOpenPdfModal} aria-label="Download solved shift PDFs" className="w-9 h-9 rounded-md bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)] flex items-center justify-center shrink-0 cursor-pointer touch-manipulation">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-[var(--rp-surface-elevated)] text-[var(--rp-text-muted)] border border-[var(--rp-border)]">
                Study Resource • Pro Vault
              </span>
              <button type="button" onClick={onOpenPdfModal} className="text-xs text-[#102A43] font-bold text-left cursor-pointer touch-manipulation hover:underline">RRB ALP, NTPC &amp; Group D Solved PDFs</button>
            </div>
            <p className="text-xs text-[var(--rp-text-muted)] mt-0.5">
              Download printable bilingual A4 shift papers with detailed explanations for offline revision.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto justify-stretch sm:justify-end">
          {onOpenPdfModal && (
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="flex-1 sm:flex-none min-h-[44px] justify-center text-center px-3.5 py-2 rounded-md bg-[#C24E0A] hover:opacity-90 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Solved Shift PDFs</span>
            </button>
          )}
          <a
            href={community.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Free Telegram PDFs"
            className="min-h-[44px] px-3.5 py-2 rounded-md bg-white hover:bg-[var(--rp-surface-elevated)] text-[#1D6FB8] border border-[var(--rp-border)] font-bold text-xs flex items-center gap-1.5 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Free Telegram PDFs</span>
          </a>
        </div>
      </div>
    </div>
  );
}
