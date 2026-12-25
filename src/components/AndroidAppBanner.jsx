import React from 'react';
import { Smartphone, Download } from 'lucide-react';
import { isAndroidApp } from '../utils/appUpdateCheck';

// Homepage banner for the free Android app (direct APK from /app, no Play Store).
// Hidden inside the Android app WebView itself.
export default function AndroidAppBanner() {
  if (isAndroidApp()) return null;
  return (
    <section aria-label="Get the RailwayPrep Android app" className="px-4 sm:px-6 lg:px-8 pb-8">
      <div className="max-w-7xl mx-auto rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2F3545] text-white rp-keep-dark px-5 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row items-center gap-5 sm:gap-8 shadow-[0_10px_30px_rgba(16,42,67,0.18)]">
        <div className="flex-1 text-center sm:text-left">
          <p className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FB923C]">
            <Smartphone className="w-4 h-4" aria-hidden="true" />
            Free Android App
          </p>
          <h2 className="mt-2 text-[22px] sm:text-[26px] font-extrabold tracking-tight leading-tight text-white">
            Get the RailwayPrep App on Your Phone
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-300 max-w-xl mx-auto sm:mx-0">
            Mock tests, PYQs, notes and the daily quiz in one fast app.
            Download it free directly from RailwayPrep — no Play Store needed.
          </p>
          <a
            href="/app"
            className="mt-4 inline-flex items-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[14.5px] font-bold transition-colors touch-manipulation"
          >
            <Download className="w-5 h-5" aria-hidden="true" />
            Download Android App
          </a>
        </div>
        <div className="hidden sm:flex flex-col items-center gap-2 shrink-0">
          <img
            src="/app-qr.svg"
            alt="QR code to open the RailwayPrep app download page"
            width="116"
            height="116"
            loading="lazy"
            className="rounded-xl bg-white dark:bg-white p-2"
          />
          <p className="text-[12px] font-semibold text-slate-300">Scan to download</p>
        </div>
      </div>
    </section>
  );
}
