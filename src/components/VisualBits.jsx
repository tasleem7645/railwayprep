import React from 'react';
import { ArrowRight } from 'lucide-react';

// Shared visual building blocks for the plain SEO/info templates
// (ExamInfo, Cutoff, NTPC post, PYQ paper, zone, legal, study guides).
// Presentation only: callers pass the same facts/links they already had.
// Option A light palette: navy #102A43, orange #C24E0A, soft tints.

export const TONES = {
  navy: { chip: 'bg-[#EEF2F6] dark:bg-[#1E2433] text-[#102A43] dark:text-slate-200 border-[#DFE3E8] dark:border-[#252B3B]', icon: 'bg-[#181B22] text-white', bar: 'bg-[#181B22] dark:bg-slate-400', text: 'text-[#102A43] dark:text-[#F8FAFC]' },
  orange: { chip: 'bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] dark:text-[#FB923C] border-orange-200 dark:border-orange-800/60', icon: 'bg-[#EA580C] text-white', bar: 'bg-[#EA580C]', text: 'text-[#EA580C] dark:text-[#FB923C]' },
  blue: { chip: 'bg-sky-50 dark:bg-sky-950/50 text-[#1D6FB8] dark:text-[#38BDF8] border-sky-200 dark:border-sky-800/60', icon: 'bg-[#1D6FB8] text-white', bar: 'bg-[#2563EB] dark:bg-[#38BDF8]', text: 'text-[#1D6FB8] dark:text-[#38BDF8]' },
  green: { chip: 'bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A] dark:text-[#22C55E] border-emerald-200 dark:border-emerald-800/60', icon: 'bg-[#16A34A] text-white', bar: 'bg-[#16A34A] dark:bg-[#22C55E]', text: 'text-[#16A34A] dark:text-[#22C55E]' },
  amber: { chip: 'bg-amber-50 dark:bg-amber-950/50 text-[#D97706] dark:text-[#F59E0B] border-amber-200 dark:border-amber-800/60', icon: 'bg-[#D97706] text-white', bar: 'bg-[#D97706] dark:bg-[#F59E0B]', text: 'text-[#D97706] dark:text-[#F59E0B]' },
  red: { chip: 'bg-red-50 dark:bg-red-950/50 text-[#DC2626] dark:text-[#EF4444] border-red-200 dark:border-red-800/60', icon: 'bg-[#DC2626] text-white', bar: 'bg-[#DC2626] dark:bg-[#EF4444]', text: 'text-[#DC2626] dark:text-[#EF4444]' },
};

export function tone(name) {
  return TONES[name] || TONES.navy;
}

/** Small colour-coded label chip. */
export function Chip({ tone: toneName = 'navy', icon: Icon, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[12px] font-semibold leading-none ${tone(toneName).chip} ${className}`}>
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** One-look summary stat card: icon disc, big value, label, optional sub/bar. */
export function StatCard({ icon: Icon, label, value, sub, tone: toneName = 'navy', barValue, barMax }) {
  const t = tone(toneName);
  return (
    <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl shadow-xs p-3.5 sm:p-4 min-w-0">
      <div className="flex items-center gap-2">
        {Icon && (
          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-[10px] shrink-0 ${t.icon}`}>
            <Icon className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
        )}
        <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-wide text-[#475569] dark:text-[#94A3B8] leading-tight">{label}</span>
      </div>
      <div className="mt-2 text-[19px] sm:text-[22px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight break-words tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8] leading-snug break-words">{sub}</div>}
      {typeof barValue === 'number' && barMax > 0 && (
        <MiniBar value={barValue} max={barMax} tone={toneName} className="mt-2.5" />
      )}
    </div>
  );
}

/** Responsive stat-card row (2-up on phones, 4-up on desktop). */
export function StatGrid({ children, cols = 4 }) {
  const colCls = cols === 3 ? 'sm:grid-cols-3' : cols === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-4';
  return <div className={`grid grid-cols-2 ${colCls} gap-2.5 sm:gap-3`}>{children}</div>;
}

/** Thin proportion bar. Decorative: the number itself is always shown as text nearby. */
export function MiniBar({ value, max, tone: toneName = 'blue', className = '' }) {
  const pct = max > 0 ? Math.max(2, Math.min(100, (Number(value) / max) * 100)) : 0;
  return (
    <div className={`h-1.5 rounded-full bg-[#E9EEF3] overflow-hidden ${className}`} aria-hidden="true">
      <div className={`h-full rounded-full ${tone(toneName).bar}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Section heading with icon disc + optional eyebrow/sub for hierarchy. */
export function SectionHeading({ icon: Icon, tone: toneName = 'orange', eyebrow, title, sub, className = '' }) {
  const t = tone(toneName);
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      {Icon && (
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 mt-0.5 ${t.icon}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        {eyebrow && <div className={`text-[11px] font-bold uppercase tracking-wider ${t.text}`}>{eyebrow}</div>}
        <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43] dark:text-[#F8FAFC] leading-tight">{title}</h2>
        {sub && <p className="mt-1 text-[14px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">{sub}</p>}
      </div>
    </div>
  );
}

/** Numbered vertical steps with a connecting rail. steps: [{title, desc}] */
export function StepList({ steps }) {
  return (
    <ol className="relative space-y-3 list-none">
      {steps.map((step, i) => (
        <li key={step.title || i} className="relative flex gap-3.5">
          {i < steps.length - 1 && (
            <span className="absolute left-[15px] top-9 bottom-[-14px] w-px bg-[#DCE6F0]" aria-hidden="true" />
          )}
          <span className="relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#102A43] text-white text-[13px] font-extrabold shrink-0">
            {i + 1}
          </span>
          <div className="min-w-0 pt-1 text-[15px] leading-relaxed">
            {step.title && <strong className="text-[#102A43]">{step.title}</strong>}
            {step.desc && <span className="text-[#3D4A57]">{step.title ? ' — ' : ''}{step.desc}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Clickable quick-action tile (real anchor; caller supplies href + nav handler). */
export function LinkTile({ href, onClick, icon: Icon, title, sub, tone: toneName = 'blue', external = false }) {
  const t = tone(toneName);
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group flex items-center gap-3 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl shadow-xs px-4 py-3.5 min-h-[56px] hover:border-[#EA580C]/60 transition-colors min-w-0"
    >
      {Icon && (
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-xl shrink-0 ${t.icon}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold text-[#102A43] dark:text-[#F8FAFC] leading-snug break-words">{title}</span>
        {sub && <span className="block text-[12.5px] text-[#475569] dark:text-[#94A3B8] leading-snug break-words">{sub}</span>}
      </span>
      <ArrowRight className="w-4 h-4 shrink-0 text-[#EA580C] dark:text-[#FB923C] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
    </a>
  );
}

/** Competition-tier tone shared by cutoff + zone pages. */
export function competitionTone(tier) {
  if (tier === 'Very High') return 'red';
  if (tier === 'High') return 'orange';
  if (tier === 'Low') return 'green';
  return 'blue';
}
