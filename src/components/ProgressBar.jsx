import React from 'react';

/**
 * Shared progress bar matching the RailwayPrep Flagship semantic color system:
 * - >=75% or tone="green": Emerald Green (#16A34A / #22C55E)
 * - 60–74%: Steel Blue (#2563EB / #38BDF8)
 * - 40–59%: Amber (#D97706 / #F59E0B)
 * - <40%: Signal Saffron (#EA580C / #FB923C)
 * Honest data only: 0 renders an empty track cleanly.
 */
export default function ProgressBar({ pct = 0, label = null, tone = null, className = '' }) {
  const value = Math.min(100, Math.max(0, Math.round(pct || 0)));
  const fill =
    tone === 'green' || value >= 75
      ? 'bg-[#16A34A] dark:bg-[#22C55E]'
      : tone === 'blue' || value >= 60
        ? 'bg-[#2563EB] dark:bg-[#38BDF8]'
        : tone === 'amber' || value >= 40
          ? 'bg-[#D97706] dark:bg-[#F59E0B]'
          : 'bg-[#EA580C] dark:bg-[#FB923C]';

  return (
    <span className={`block ${className}`}>
      <span
        className="block h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#1E2433] overflow-hidden"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `${value}% complete`}
      >
        <span
          className={`block h-full rounded-full ${fill} transition-all duration-300`}
          style={{ width: `${value}%` }}
        />
      </span>
      {label ? (
        <span className="block mt-1 text-[11.5px] leading-snug font-semibold text-[#475569] dark:text-[#94A3B8] tabular-nums">
          {label}
        </span>
      ) : null}
    </span>
  );
}
