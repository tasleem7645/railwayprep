import React, { useMemo, useState } from 'react';
import { BarChart3, Search, ArrowRight } from 'lucide-react';
import { CUTOFF_CATEGORIES, RRB_ZONES, getCutoffBenchmark } from '../utils/cutoffCalculator';
import { getRrbZoneSeoByCode } from '../data/seoExpansionData';
import { trackEvent } from '../utils/googleServices';

const TRACK_OPTIONS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1 (75 Marks)', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A (100 Marks)', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1 (100 Marks)', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1 (100 Marks)', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III (100 Marks)', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1 (100 Marks)', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

export default function ZoneCutoffExplorerPanel({ onStartMock, onNavigateRoute }) {
  const [trackId, setTrackId] = useState('alp_cbt1');
  const [category, setCategory] = useState('UR');
  const [query, setQuery] = useState('');

  const activeTrack = TRACK_OPTIONS.find((t) => t.id === trackId) || TRACK_OPTIONS[0];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RRB_ZONES.filter((z) => {
      if (!q) return true;
      return `${z.code} ${z.name} ${z.competition}`.toLowerCase().includes(q);
    }).map((z) => {
      const bm = getCutoffBenchmark(activeTrack.test, z.code);
      const val = bm.cutoffs?.[category] ?? 0;
      const allAvg = getCutoffBenchmark(activeTrack.test, 'ALL').cutoffs?.[category] ?? val;
      const delta = Number((val - allAvg).toFixed(1));
      return {
        ...z,
        benchmark: val,
        maxMarks: bm.maxMarks,
        delta,
      };
    });
  }, [activeTrack, category, query]);

  const badgeClass = (tier) => {
    if (tier === 'Very High') return 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] border-red-200 dark:border-red-800/60';
    if (tier === 'High') return 'bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24] border-amber-200 dark:border-amber-800/60';
    if (tier === 'Low') return 'bg-[#DCFCE7] dark:bg-emerald-950/50 text-[#15803D] dark:text-[#4ADE80] border-[#86EFAC] dark:border-emerald-700/60';
    return 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B]';
  };

  return (
    <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#EA580C]" />
            <span>RRB Zone-Wise Competition &amp; Safe Cutoff Explorer</span>
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
            Compare calibrated safe-target benchmarks across all 21 RRB zones by exam and category.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>Practice Shift Mocks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="font-black uppercase tracking-wide text-[11px] text-[#64748B] dark:text-[#94A3B8] block mb-1.5">Select Exam Stage</label>
          <select
            value={trackId}
            onChange={(e) => {
              setTrackId(e.target.value);
              trackEvent('tool_use', { tool_name: 'cutoff-explorer', track: e.target.value });
            }}
            className="w-full rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] px-3 py-2.5 text-xs font-bold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]"
          >
            {TRACK_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-black uppercase tracking-wide text-[11px] text-[#64748B] dark:text-[#94A3B8] block mb-1.5">Category</label>
          <div className="flex gap-1 bg-[#FAF9F6] dark:bg-[#0B0E14] p-1 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B]">
            {CUTOFF_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`flex-1 py-1.5 rounded-lg font-extrabold cursor-pointer transition-colors ${
                  category === c
                    ? 'bg-[#EA580C] text-white'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="font-black uppercase tracking-wide text-[11px] text-[#64748B] dark:text-[#94A3B8] block mb-1.5">Search RRB Zone</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] dark:text-[#94A3B8] absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Patna, Prayagraj, Bilaspur..."
              className="w-full rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#2A3347] pl-8 pr-3 py-2.5 text-xs text-[#111827] dark:text-[#F8FAFC] focus:border-[#EA580C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto max-w-full rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#64748B] dark:text-[#94A3B8] uppercase text-[10.5px] font-black border-b border-[#DFE3E8] dark:border-[#252B3B]">
            <tr>
              <th className="py-3 px-3 sm:px-4">RRB Zone</th>
              <th className="py-3 px-3 sm:px-4">Competition Tier</th>
              <th className="py-3 px-3 sm:px-4">Safe Benchmark ({category})</th>
              <th className="py-3 px-3 sm:px-4">vs zone average (reference)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B] bg-white dark:bg-[#141822]">
            {rows.map((r) => (
              <tr key={r.code} className="hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230]/50 transition-colors">
                <td className="py-3 px-3 sm:px-4 font-bold text-[#111827] dark:text-[#F8FAFC]">
                  {(() => {
                    const zoneSeo = getRrbZoneSeoByCode(r.code);
                    return zoneSeo ? (
                      <a
                        href={zoneSeo.path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateRoute?.(zoneSeo.routeKey);
                        }}
                        className="hover:text-[#EA580C] hover:underline"
                      >
                        {r.name} <span className="text-[10px] font-mono text-[#EA580C] ml-1">({r.code})</span>
                      </a>
                    ) : (
                      <>
                        {r.name} <span className="text-[10px] font-mono text-[#EA580C] ml-1">({r.code})</span>
                      </>
                    );
                  })()}
                </td>
                <td className="py-3 px-3 sm:px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${badgeClass(r.competition)}`}>
                    {r.competition}
                  </span>
                </td>
                <td className="py-3 px-3 sm:px-4 font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums">
                  {r.benchmark} <span className="text-[#64748B] dark:text-[#94A3B8] font-normal">/ {r.maxMarks}</span>
                </td>
                <td className="py-3 px-3 sm:px-4 font-bold tabular-nums">
                  {r.delta === 0 ? (
                    <span className="text-[#64748B] dark:text-[#94A3B8]">Baseline (0)</span>
                  ) : r.delta > 0 ? (
                    <span className="text-[#B91C1C] dark:text-[#FCA5A5]">+{r.delta} marks higher</span>
                  ) : (
                    <span className="text-[#16A34A] dark:text-[#4ADE80]">{r.delta} marks easier</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
        Note: This comparison is based on historical normalised benchmarks and is guidance only. The final official cutoff can differ with vacancies and shift difficulty; always confirm from the official RRB notification.
      </p>
    </div>
  );
}
