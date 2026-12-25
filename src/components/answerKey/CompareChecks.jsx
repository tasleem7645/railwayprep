import React, { useMemo, useState } from 'react';
import { Scale, Crown } from 'lucide-react';
import { RRB_ZONES } from '../../utils/cutoffCalculator';

/**
 * CompareChecks — side-by-side comparison of 2+ saved answer-key checks.
 *
 * Props:
 *   checks: previousChecks entries (src/utils/previousChecks.js shape):
 *     { id, nickname, candidateName, examTitle, shiftLabel, category,
 *       zoneCode, score, maxMarks, normalised, rank, rankTotal, checkedAt }
 *   defaultSelectedIds?: string[]  (defaults to the 2 most recent checks)
 *
 * Names are shown only on this device (same as PreviousChecks) — nothing
 * is uploaded. Best value per row is highlighted; rank compares lowest,
 * score/normalised highest. Renders nothing with fewer than 2 checks.
 */

const fmt = (n) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(2).replace(/\.?0+$/, ''));
const zoneName = (code) => RRB_ZONES.find((z) => z.code === code)?.name || code || '—';
const nameOf = (c, i) => c.nickname || c.candidateName || `Student ${i + 1}`;

const ROWS = [
  { key: 'exam', label: 'Exam', get: (c) => c.examTitle || '—' },
  { key: 'shift', label: 'Shift', get: (c) => c.shiftLabel || '—' },
  { key: 'score', label: 'Score', best: 'max', num: (c) => c.score, get: (c) => `${fmt(c.score)}${c.maxMarks ? ` / ${c.maxMarks}` : ''}` },
  { key: 'normalised', label: 'Normalised (est.)', best: 'max', num: (c) => c.normalised, get: (c) => fmt(c.normalised) },
  { key: 'rank', label: 'Live rank', best: 'min', num: (c) => c.rank, get: (c) => (c.rank ? `#${c.rank}${c.rankTotal ? ` / ${c.rankTotal}` : ''}` : '—') },
  { key: 'category', label: 'Category', get: (c) => c.category || '—' },
  { key: 'zone', label: 'RRB zone', get: (c) => zoneName(c.zoneCode) },
];

export default function CompareChecks({ checks = [], defaultSelectedIds }) {
  const [selected, setSelected] = useState(() =>
    defaultSelectedIds?.length >= 2 ? defaultSelectedIds : checks.slice(0, 2).map((c) => c.id));

  const chosen = useMemo(
    () => checks.filter((c) => selected.includes(c.id)),
    [checks, selected]);

  if (checks.length < 2) return null;

  const toggle = (id) => setSelected((prev) =>
    prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const bestIdFor = (row) => {
    if (!row.best || chosen.length < 2) return null;
    const vals = chosen.map((c) => ({ id: c.id, v: row.num(c) })).filter((x) => x.v != null);
    if (vals.length < 2) return null;
    const best = row.best === 'max' ? Math.max(...vals.map((x) => x.v)) : Math.min(...vals.map((x) => x.v));
    const winners = vals.filter((x) => x.v === best);
    return winners.length === 1 ? winners[0].id : null; // tie → no crown
  };

  return (
    <section aria-label="Compare students" className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 space-y-3">
      <h3 className="text-sm font-black text-[#102A43] inline-flex items-center gap-1.5">
        <Scale className="w-4 h-4 text-[#1D6FB8]" /> Compare students
        <span className="text-[11px] font-bold text-[#5B6570]">pick 2 or more</span>
      </h3>

      <div className="flex flex-wrap gap-1.5">
        {checks.map((c, i) => {
          const on = selected.includes(c.id);
          return (
            <button key={c.id} type="button" onClick={() => toggle(c.id)} aria-pressed={on}
              className={`min-h-[38px] rounded-full px-3 text-xs font-bold cursor-pointer border ${on
                ? 'bg-[#102A43] text-white rp-keep-white border-[#102A43]'
                : 'bg-[#F8FAFC] text-[#102A43] border-[#DFE3E8]'}`}>
              {nameOf(c, i)}
            </button>
          );
        })}
      </div>

      {chosen.length < 2 ? (
        <p className="text-xs text-[#5B6570] py-1">Select at least 2 students above to compare score, normalised marks and rank side by side.</p>
      ) : (
        <div className="overflow-x-auto -mx-4 px-4">
          <table className="w-full text-[13px] sm:text-sm border-collapse min-w-[320px]">
            <thead>
              <tr>
                <th className="sticky left-0 bg-white dark:bg-[#141822] text-left text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] py-2 pr-2 align-bottom"> </th>
                {chosen.map((c, i) => (
                  <th key={c.id} className="text-left font-black text-[#102A43] py-2 px-2 align-bottom min-w-[98px] break-words">
                    {nameOf(c, checks.indexOf(c))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => {
                const bestId = bestIdFor(row);
                return (
                  <tr key={row.key} className="border-t border-[#DFE3E8]">
                    <th scope="row" className="sticky left-0 bg-white dark:bg-[#141822] text-left text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] py-2.5 pr-2 whitespace-nowrap">
                      {row.label}
                    </th>
                    {chosen.map((c) => {
                      const isBest = c.id === bestId;
                      return (
                        <td key={c.id} className={`py-2.5 px-2 font-bold ${isBest ? 'text-[#1E7A46]' : 'text-[#102A43]'}`}>
                          <span className={isBest ? 'inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-1.5 py-0.5' : ''}>
                            {row.get(c)}
                            {isBest && <Crown className="w-3.5 h-3.5" aria-label="Best" />}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[11px] text-[#5B6570] leading-relaxed">
        Comparison stays on this device. Ranks are live among students who checked on RailwayPrep and move as more students check; normalised marks are an estimate.
      </p>
    </section>
  );
}
