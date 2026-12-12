import React from 'react';

/**
 * Shared Option A progress bar (Stitch "Study & Practice Hub" design):
 * burnt-orange fill on a light-blue track, green when complete.
 * Honest data only — callers pass real percentages; 0 renders an
 * empty track, never a fake minimum fill.
 */
export default function ProgressBar({ pct = 0, label = null, tone = null, className = '' }) {
  const value = Math.min(100, Math.max(0, Math.round(pct || 0)));
  const fill = tone === 'green' || value >= 100 ? 'bg-[#1E7A46]' : 'bg-[#C24E0A]';
  return (
    <span className={`block ${className}`}>
      <span
        className="block h-1.5 rounded-full bg-[#DCE8F5] overflow-hidden"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `${value}% complete`}
      >
        <span className={`block h-full rounded-full ${fill} transition-all`} style={{ width: `${value}%` }} />
      </span>
      {label ? (
        <span className="block mt-1 text-[11.5px] leading-snug font-semibold text-[#5B6570] tabular-nums">
          {label}
        </span>
      ) : null}
    </span>
  );
}
