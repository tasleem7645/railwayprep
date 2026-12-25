import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import ProgressBar from './ProgressBar';

/**
 * Unified service hub grid across Mock Tests, PYQs, Live Tests, Notes & Tools.
 * Styled to the locked RailwayPrep Flagship Light (#FFFFFF/#DFE3E8) & Dark
 * (#141822/#252B3B) theme with Signal Saffron (#EA580C) primary highlights.
 */
export function ServiceHub({ title = 'All Services', subtitle, groups = [], ariaLabel }) {
  const tile = (t) => {
    const Icon = t.icon;
    const inner = (
      <>
        <span className="flex items-start justify-between gap-2">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              t.tint || 'bg-[#EEF5FC] text-[#1D6FB8] dark:bg-[#1E293B] dark:text-[#38BDF8]'
            }`}
          >
            {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
          </span>
          <ChevronRight className="w-4 h-4 text-[#7A8794] dark:text-slate-400 shrink-0 mt-1" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-1.5 mt-2.5">
          <span className="text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43] dark:text-[#F8FAFC]">
            {t.title}
          </span>
          {t.badge ? (
            <span
              className={`shrink-0 rounded-full text-[10px] font-black uppercase tracking-wide px-1.5 py-0.5 ${
                t.urgency === 'critical'
                  ? 'bg-[#B42318] text-white animate-pulse'
                  : t.urgency === 'urgent'
                    ? 'bg-[#D97706] text-white'
                    : t.highlight
                      ? 'bg-[#EA580C] text-white'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
              }`}
            >
              {t.badge}
            </span>
          ) : null}
        </span>
        <span className="block mt-0.5 text-[12px] leading-snug text-[#475569] dark:text-[#94A3B8]">
          {t.desc}
        </span>
        {t.progress ? (
          <ProgressBar pct={t.progress.pct} label={t.progress.label} tone={t.progress.tone} className="mt-2.5" />
        ) : null}
        {t.progress?.note ? (
          <span className="block mt-0.5 text-[11px] leading-snug font-semibold text-[#1D6FB8] dark:text-[#38BDF8]">
            {t.progress.note}
          </span>
        ) : null}
      </>
    );

    const cls =
      t.urgency === 'critical'
        ? 'rounded-2xl bg-[#FFF5F4] dark:bg-red-950/25 border-2 border-[#B42318] ring-2 ring-[#F6CFCB] dark:ring-red-900/40 p-3.5 sm:p-4 shadow-xs transition-colors block min-w-0 text-left w-full cursor-pointer'
        : t.urgency === 'urgent'
          ? 'rounded-2xl bg-[#FFFBEB] dark:bg-amber-950/25 border-2 border-[#D97706] ring-2 ring-[#F3E2B8] dark:ring-amber-900/40 p-3.5 sm:p-4 shadow-xs transition-colors block min-w-0 text-left w-full cursor-pointer'
          : t.highlight
            ? 'rounded-2xl bg-[#FFF7EF] dark:bg-[#241913] border-2 border-[#EA580C] ring-2 ring-[#EA580C]/20 p-3.5 sm:p-4 shadow-xs transition-colors block min-w-0 text-left w-full cursor-pointer'
            : 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 sm:p-4 shadow-xs hover:border-[#EA580C]/60 active:bg-[#F7F9FB] dark:active:bg-[#1A202E] transition-colors block min-w-0 text-left w-full cursor-pointer';

    if (t.href && !t.onClick) {
      return (
        <a key={t.title} href={t.href} className={cls}>
          {inner}
        </a>
      );
    }
    return (
      <button key={t.title} type="button" onClick={t.onClick} className={cls}>
        {inner}
      </button>
    );
  };

  return (
    <section aria-label={ariaLabel || title} className="space-y-4">
      <div>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
          {title}
        </h3>
        {subtitle ? (
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] mt-0.5">{subtitle}</p>
        ) : null}
      </div>
      {groups.map((g) => (
        <div key={g.label} className="space-y-2.5">
          <h4 className={`text-[11px] font-black uppercase tracking-wider ${g.color || 'text-[#EA580C] dark:text-[#FB923C]'}`}>
            {g.label}
          </h4>
          {g.desc ? (
            <p className="text-[12px] text-[#475569] dark:text-[#94A3B8] -mt-1">{g.desc}</p>
          ) : null}
          <div className={`grid grid-cols-2 ${g.tiles.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-2.5 sm:gap-3`}>
            {g.tiles.map(tile)}
          </div>
        </div>
      ))}
    </section>
  );
}

export function ServiceBackBar({ title, onBack, backLabel = 'All Services' }) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[42px] shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 px-4 py-2 text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] shadow-xs cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4 text-[#EA580C]" aria-hidden="true" /> {backLabel}
      </button>
      {title ? (
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] truncate">
          {title}
        </h3>
      ) : null}
    </div>
  );
}

export default ServiceHub;
