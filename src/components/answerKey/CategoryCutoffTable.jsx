import React, { useEffect, useMemo, useState } from 'react';
import { Table2, Download, FileSpreadsheet, Info } from 'lucide-react';
import {
  fetchCategoryCutoffTable,
  estimateCategoryCutoff,
  downloadCategoryCutoffCsv,
  openCategoryCutoffPdf,
  zoneDisplayName,
} from '../../utils/categoryCutoff';
import { RRB_ZONES } from '../../utils/cutoffCalculator';

/**
 * CategoryCutoffTable — category-wise expected cutoff for the student's
 * own RRB zone (UR/OBC/EWS/SC/ST + PwBD/Ex-Serviceman). RRB cutoff is
 * decided zone-wise, so the All India view is a reference distribution
 * only: it shows average/median/top and never a cutoff range or verdict.
 * Sample size per row, early-data honesty, PDF + CSV. Aggregates only.
 *
 * Props: examPreset, examTitle, zoneCode (student's own zone, may be ''),
 * category (highlight row), score (optional, for a vs-range chip),
 * maxMarks (optional).
 */

const fmt = (n, d = 1) => (n == null || Number.isNaN(Number(n)) ? '—' : Number(n).toFixed(d));

export default function CategoryCutoffTable({
  examPreset,
  examTitle = '',
  zoneCode = '',
  category = '',
  score = null,
  maxMarks = null,
}) {
  const hasZone = Boolean(zoneCode && zoneCode !== 'ALL' && RRB_ZONES.some((z) => z.code === zoneCode));
  const [scope, setScope] = useState(hasZone ? 'zone' : 'reference');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => { setScope(hasZone ? 'zone' : 'reference'); }, [hasZone, zoneCode]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetchCategoryCutoffTable({ examPreset, zoneCode: hasZone ? zoneCode : 'ALL' })
      .then((d) => { if (alive) setData(d); })
      .catch(() => { if (alive) setFailed(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [examPreset, zoneCode, hasZone]);

  const scopeZoneCode = scope === 'zone' && hasZone ? zoneCode : 'ALL';
  const isReference = !(scope === 'zone' && hasZone);
  const scopeLabel = isReference ? 'All India (reference distribution only)' : `RRB ${zoneDisplayName(zoneCode)} (your zone)`;

  const rows = useMemo(() => {
    const raw = Array.isArray(data?.rows) ? data.rows : [];
    return raw.map((r) => {
      const slice = scope === 'zone' && hasZone ? r.zone : r.all_india;
      return {
        category: r.category,
        label: r.label,
        slice: slice || { n: 0 },
        estimate: estimateCategoryCutoff({
          examPreset,
          zoneCode: scopeZoneCode,
          category: r.category,
          slice,
          maxMarks: maxMarks || data?.max_marks || null,
        }),
      };
    });
  }, [data, scope, hasZone, examPreset, scopeZoneCode, maxMarks]);

  const totalStudents = rows
    .filter((r) => !['PwBD', 'EXSM'].includes(r.category))
    .reduce((sum, r) => sum + Number(r.slice?.n || 0), 0);
  const isEarly = totalStudents < 30;
  const myRow = rows.find((r) => r.category === category) || null;

  const onPdf = () => openCategoryCutoffPdf({ examTitle, scopeLabel, rows, totalStudents, referenceOnly: isReference });
  const onCsv = () => downloadCategoryCutoffCsv({ examTitle, scopeLabel, rows, referenceOnly: isReference });

  return (
    <section aria-label="Category-wise expected cutoff" className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-2">
          <Table2 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          {isReference ? 'Category-wise Marks — All India Reference' : `Category-wise Expected Cutoff — RRB ${zoneDisplayName(zoneCode)}`}
        </h3>
        {isEarly && !loading && (
          <span className="px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#EA580C] text-[11px] font-bold">
            Early estimate
          </span>
        )}
      </div>

      <p className="text-[12.5px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
        Cutoff is decided zone-wise in RRB recruitment; All India rank and marks are for comparison only.
        {hasZone ? ' Your zone is selected by default.' : ' Select your RRB zone above to see your zone cutoff.'}
      </p>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Cutoff scope">
        {hasZone && (
          <button
            type="button"
            role="tab"
            aria-selected={scope === 'zone'}
            onClick={() => setScope('zone')}
            className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] font-extrabold border cursor-pointer transition-colors ${
              scope === 'zone'
                ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#181B22] dark:border-[#EA580C]'
                : 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B]'
            }`}
          >
            RRB {zoneDisplayName(zoneCode)} — your zone cutoff
          </button>
        )}
        <button
          type="button"
          role="tab"
          aria-selected={isReference}
          onClick={() => setScope('reference')}
          className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] font-extrabold border cursor-pointer transition-colors ${
            isReference
              ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#181B22] dark:border-[#EA580C]'
              : 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B]'
          }`}
        >
          All India (reference only)
        </button>
      </div>

      {loading ? (
        <div className="h-40 rounded-xl rp-shimmer" aria-busy="true" aria-label="Loading category cutoff" />
      ) : failed ? (
        <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          Category cutoff data could not be loaded right now. Your score and rank above are unaffected — please try again in a little while.
        </p>
      ) : (
        <>
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full text-[13px] sm:text-[13.5px]">
              <thead>
                <tr className="text-left text-[10.5px] sm:text-[11px] uppercase tracking-wide text-[#64748B] dark:text-[#94A3B8] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                  <th className="py-2 pr-1.5 font-bold">Category</th>
                  <th className="py-2 px-1.5 font-bold">{isReference ? 'Average · Median · Top (reference)' : 'Expected zone cutoff'}</th>
                  <th className="py-2 pl-1.5 font-bold text-right">Students</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const mine = category && r.category === category;
                  return (
                    <tr key={r.category} className={`border-b border-[#DFE3E8] dark:border-[#252B3B] ${mine ? 'bg-orange-50/70 dark:bg-orange-950/25' : ''}`}>
                      <td className="py-2.5 pr-1.5 font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                        {r.category === 'UR' ? 'UR' : r.label}
                        {mine && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#EA580C] text-white rp-keep-white text-[10px] font-black align-middle">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-1.5 font-bold text-[#111827] dark:text-[#E2E8F0] tabular-nums whitespace-nowrap">
                        {isReference ? (
                          <>{fmt(r.slice?.avg)} · {fmt(r.slice?.median)} · {fmt(r.slice?.top)}</>
                        ) : (
                          <>
                            {fmt(r.estimate.low)} – {fmt(r.estimate.high)}
                            {r.estimate.confidence === 'early' && (
                              <span className="block text-[10.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">early estimate</span>
                            )}
                          </>
                        )}
                      </td>
                      <td className="py-2.5 pl-1.5 text-right text-[#64748B] dark:text-[#94A3B8] font-semibold tabular-nums">
                        {Number(r.slice?.n || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!isReference && score != null && myRow && (
            <p className="text-[12.5px] font-bold text-[#111827] dark:text-[#F8FAFC] bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] rounded-xl px-3 py-2.5 leading-relaxed">
              Your score {fmt(score, 2)} vs {category} expected zone range {fmt(myRow.estimate.low)} – {fmt(myRow.estimate.high)} ({scopeLabel}):
              {' '}
              <span className={score >= myRow.estimate.high ? 'text-[#16A34A] dark:text-[#4ADE80]' : score >= myRow.estimate.low ? 'text-[#D97706] dark:text-[#FBBF24]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                {score >= myRow.estimate.high
                  ? 'above the estimated range'
                  : score >= myRow.estimate.low
                    ? 'inside the estimated range — borderline'
                    : 'below the estimated range'}
              </span>
            </p>
          )}

          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed inline-flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-px text-[#0EA5E9]" aria-hidden="true" />
            <span>
              {isReference
                ? `Reference distribution from ${totalStudents.toLocaleString('en-IN')} student score${totalStudents === 1 ? '' : 's'} checked across all zones. This is not a cutoff — select your RRB zone to see your zone cutoff estimate.`
                : isEarly
                  ? `Early zone estimate based on ${totalStudents.toLocaleString('en-IN')} student score${totalStudents === 1 ? '' : 's'} checked so far in your zone, blended with the historical benchmark. Figures will move as more students check.`
                  : `Based on ${totalStudents.toLocaleString('en-IN')} student scores checked in your zone, blended with the historical benchmark.`}
              {' '}PwBD and Ex-Serviceman are horizontal reservations. This is not the official RRB cutoff.
            </span>
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onPdf}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" /> Download PDF
            </button>
            <button
              type="button"
              onClick={onCsv}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-[#111827] dark:text-[#F8FAFC] text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" /> Download CSV
            </button>
          </div>
        </>
      )}
    </section>
  );
}
