import React from 'react';
import { Smartphone, Download, ShieldCheck } from 'lucide-react';
import { isAndroidApp } from '../utils/appUpdateCheck';

// Homepage banner for the 1-tap Progressive Web App (PWA) install.
// Avoids direct-APK browser warning friction while offering fast home-screen access.
export default function AndroidAppBanner({ onInstallApp = null, canInstallApp = false }) {
  if (isAndroidApp()) return null;
  const handleInstall = async (e) => {
    if (canInstallApp && onInstallApp) {
      e.preventDefault();
      await onInstallApp();
    }
  };
  return (
    <section aria-label="Install the RailwayPrep Web App" className="px-4 sm:px-6 lg:px-8 pb-8">
      <div className="max-w-7xl mx-auto rounded-2xl bg-[#09090B] border border-[#27272A] text-white rp-keep-dark px-5 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row items-center gap-5 sm:gap-8 shadow-md">
        <div className="flex-1 text-center sm:text-left">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#60A5FA]">
            <Smartphone className="w-4 h-4" aria-hidden="true" />
            Install Web App (PWA)
          </p>
          <h2 className="mt-2 text-[22px] sm:text-[26px] font-bold tracking-tight leading-tight text-white">
            1-Tap Home Screen Access — Fast &amp; Lightweight
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-zinc-300 max-w-xl mx-auto sm:mx-0">
            Launch RailwayPrep like a native app right from your phone&apos;s home screen. Instant bilingual mocks, PYQs &amp; daily quiz — zero browser warnings or storage bloat.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <a
              href="/app"
              onClick={handleInstall}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white rp-keep-white text-[14px] font-semibold transition-all duration-200 hover:-translate-y-0.5 touch-manipulation"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Install Web App (PWA)
            </a>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Verified HTTPS · Safe 1-Tap Install
            </span>
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-center gap-2 shrink-0">
          <img
            src="/app-qr.svg"
            alt="QR code to install RailwayPrep Web App"
            width="112"
            height="112"
            loading="lazy"
            className="rounded-xl bg-white dark:bg-white p-2 border border-zinc-700"
          />
          <p className="text-[11.5px] font-medium text-zinc-400">Scan to open on phone</p>
        </div>
      </div>
    </section>
  );
}
