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
    if (tier === 'Very High') return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
    if (tier === 'High') return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    if (tier === 'Low') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    return 'bg-sky-500/15 text-sky-300 border-sky-500/35';
  };

  return (
    <div className="rp-tool-a bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-400" />
            <span>RRB Zone-Wise Competition &amp; Safe Cutoff Explorer</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Compare calibrated safe-target benchmarks across all 21 RRB zones by exam and category.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartMock?.()}
          className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>Practice Shift Mocks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="font-bold text-slate-400 block mb-1">Select Exam Stage</label>
          <select
            value={trackId}
            onChange={(e) => {
              setTrackId(e.target.value);
              trackEvent('tool_use', { tool_name: 'cutoff-explorer', track: e.target.value });
            }}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs font-bold text-white"
          >
            {TRACK_OPTIONS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-400 block mb-1">Category</label>
          <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            {CUTOFF_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`flex-1 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                  category === c ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-400 block mb-1">Search RRB Zone</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Patna, Prayagraj, Bilaspur..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-8 pr-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto max-w-full rounded-2xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
            <tr>
              <th className="py-3 px-2.5 sm:px-4">RRB Zone</th>
              <th className="py-3 px-2.5 sm:px-4">Competition Tier</th>
              <th className="py-3 px-2.5 sm:px-4">Safe Benchmark ({category})</th>
              <th className="py-3 px-2.5 sm:px-4">vs zone average (reference)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 bg-slate-950/50">
            {rows.map((r) => (
              <tr key={r.code} className="hover:bg-slate-900/60">
                <td className="py-3 px-2.5 sm:px-4 font-bold text-white">
                  {(() => {
                    const zoneSeo = getRrbZoneSeoByCode(r.code);
                    return zoneSeo ? (
                      <a
                        href={zoneSeo.path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateRoute?.(zoneSeo.routeKey);
                        }}
                        className="hover:text-teal-300 hover:underline"
                      >
                        {r.name} <span className="text-[10px] font-mono text-teal-400 ml-1">({r.code})</span>
                      </a>
                    ) : (
                      <>
                        {r.name} <span className="text-[10px] font-mono text-teal-400 ml-1">({r.code})</span>
                      </>
                    );
                  })()}
                </td>
                <td className="py-3 px-2.5 sm:px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${badgeClass(r.competition)}`}>
                    {r.competition}
                  </span>
                </td>
                <td className="py-3 px-2.5 sm:px-4 font-black text-[#102A43]">
                  {r.benchmark} <span className="text-slate-400 font-normal">/ {r.maxMarks}</span>
                </td>
                <td className="py-3 px-2.5 sm:px-4 font-bold">
                  {r.delta === 0 ? (
                    <span className="text-slate-400">Baseline (0)</span>
                  ) : r.delta > 0 ? (
                    <span className="text-rose-300">+{r.delta} marks higher</span>
                  ) : (
                    <span className="text-emerald-300">{r.delta} marks easier</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-400">
        Note: This comparison is based on historical normalised benchmarks and is guidance only. The final official cutoff can differ with vacancies and shift difficulty; always confirm from the official RRB notification.
      </p>
    </div>
  );
}
