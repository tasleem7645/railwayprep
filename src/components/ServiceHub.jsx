import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import ProgressBar from './ProgressBar';

/**
 * Checker-style service hub used across every section landing.
 * Same type/style as the Answer Key Checker "All Services" hub:
 * grouped tiles (icon, title, one line); clicking a tile opens
 * exactly that service; a back bar returns to the hub.
 *
 * groups: [{ label, color?, desc?, tiles: [{ icon, tint, title, desc, badge?, onClick?, href?,
 *   progress?: { pct, label, tone?, note? } }] }]
 * Tiles with progress show a real progress bar under the description
 * (0% renders an honest empty track with its label).
 */
export function ServiceHub({ title = 'All Services', subtitle, groups = [], ariaLabel }) {
  const tile = (t) => {
    const Icon = t.icon;
    const inner = (
      <>
        <span className="flex items-start justify-between gap-2">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.tint || 'bg-[#EEF5FC] text-[#1D6FB8]'}`}>
            {Icon ? <Icon className="w-5 h-5" aria-hidden="true" /> : null}
          </span>
          <ChevronRight className="w-4 h-4 text-[#7A8794] shrink-0 mt-1" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-1.5 mt-2.5">
          <span className="text-[14px] sm:text-[15px] font-extrabold leading-snug text-[#102A43]">{t.title}</span>
          {t.badge ? (
            <span className={`shrink-0 rounded-full text-[9px] font-black uppercase tracking-wide px-1.5 py-0.5 ${t.urgency === 'critical' ? 'bg-[#B42318] text-white animate-pulse' : t.urgency === 'urgent' ? 'bg-[#B45309] text-white' : t.highlight ? 'bg-[#C24E0A] text-white' : 'bg-[#ECFDF5] text-[#1E7A46]'}`}>{t.badge}</span>
          ) : null}
        </span>
        <span className="block mt-0.5 text-[12px] leading-snug text-[#5B6570]">{t.desc}</span>
        {t.progress ? (
          <ProgressBar pct={t.progress.pct} label={t.progress.label} tone={t.progress.tone} className="mt-2.5" />
        ) : null}
        {t.progress?.note ? (
          <span className="block mt-0.5 text-[11px] leading-snug font-semibold text-[#33506E]">{t.progress.note}</span>
        ) : null}
      </>
    );
    const cls = t.urgency === 'critical'
      ? 'rounded-2xl bg-[#FFF5F4] border-2 border-[#B42318] ring-2 ring-[#F6CFCB] p-3.5 sm:p-4 shadow-[0_4px_18px_rgba(180,35,24,0.22)] active:bg-[#FFEDEB] transition-colors block min-w-0 text-left w-full cursor-pointer'
      : t.urgency === 'urgent'
        ? 'rounded-2xl bg-[#FFFBEB] border-2 border-[#B45309] ring-2 ring-[#F3E2B8] p-3.5 sm:p-4 shadow-[0_4px_18px_rgba(180,83,9,0.18)] active:bg-[#FFF4D6] transition-colors block min-w-0 text-left w-full cursor-pointer'
        : t.highlight
          ? 'rounded-2xl bg-[#FFF7EF] border-2 border-[#C24E0A] ring-2 ring-[#F3D9C8] p-3.5 sm:p-4 shadow-[0_4px_18px_rgba(194,78,10,0.18)] active:bg-[#FFF1E4] transition-colors block min-w-0 text-left w-full cursor-pointer'
          : 'rounded-2xl bg-white border border-[#DFE3E8] p-3.5 sm:p-4 shadow-sm hover:border-[#BFD9F2] active:bg-[#F7F9FB] transition-colors block min-w-0 text-left w-full cursor-pointer';
    if (t.href && !t.onClick) {
      return <a key={t.title} href={t.href} className={cls}>{inner}</a>;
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
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43]">{title}</h3>
        {subtitle ? <p className="text-[13px] text-[#5B6570] mt-0.5">{subtitle}</p> : null}
      </div>
      {groups.map((g) => (
        <div key={g.label} className="space-y-2.5">
          <h4 className={`text-[11px] font-black uppercase tracking-wider ${g.color || 'text-[#C24E0A]'}`}>{g.label}</h4>
          {g.desc ? <p className="text-[12px] text-[#5B6570] -mt-1">{g.desc}</p> : null}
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
        className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white border border-[#DFE3E8] px-4 py-2 text-sm font-extrabold text-[#102A43] shadow-sm cursor-pointer active:bg-[#F7F9FB]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> {backLabel}
      </button>
      {title ? <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#102A43] truncate">{title}</h3> : null}
    </div>
  );
}

export default ServiceHub;
