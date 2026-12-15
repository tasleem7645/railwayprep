import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  Share2,
  Trophy,
  Users,
} from 'lucide-react';
import { RANK_EXAM_PRESETS } from '../utils/shiftRankService';
import {
  fetchShiftWiseAnalysis,
  enrichShifts,
  formatDeltaRange,
  exportShiftAnalysisCsv,
} from '../utils/shiftAnalysis';
import { loadPreviousChecks } from '../utils/previousChecks';
import { downloadShiftReportPdf } from '../utils/shiftReportPdf';
import PdfLanguageSelector from './PdfLanguageSelector';
import { getSavedPdfLanguage } from '../utils/bilingualPdf';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

/**
 * Shift-wise Marks Analysis Workbench (Option 2 Flagship Paper Light + Cool Midnight Dark).
 * Per-shift average marks, Easy/Moderate/Tough difficulty & estimated normalisation delta
 * from real crowd answer-key scores with honest early-data labelling.
 */

const CARD = 'rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs';
const LABEL = 'block text-[11px] font-black tracking-wider uppercase text-[#64748B] dark:text-[#94A3B8] mb-1.5';
const SELECT = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3 py-2.5 text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

const DIFFICULTY_STYLE = {
  easy: {
    badge: 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80] border border-[#86EFAC] dark:border-emerald-700/60',
    bar: 'bg-[#16A34A]',
    dot: 'bg-[#16A34A]',
    text: 'text-[#16A34A] dark:text-[#4ADE80]',
    cell: 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]',
  },
  moderate: {
    badge: 'bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24] border border-amber-200 dark:border-amber-800/60',
    bar: 'bg-[#D97706]',
    dot: 'bg-[#D97706]',
    text: 'text-[#D97706] dark:text-[#FBBF24]',
    cell: 'bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24]',
  },
  tough: {
    badge: 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5] border border-red-200 dark:border-red-800/60',
    bar: 'bg-[#DC2626]',
    dot: 'bg-[#DC2626]',
    text: 'text-[#DC2626] dark:text-[#F87171]',
    cell: 'bg-red-50 dark:bg-red-950/50 text-[#B91C1C] dark:text-[#FCA5A5]',
  },
  early: {
    badge: 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#64748B] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B]',
    bar: 'bg-[#94A3B8]',
    dot: 'bg-[#94A3B8]',
    text: 'text-[#64748B] dark:text-[#94A3B8]',
    cell: 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#64748B] dark:text-[#94A3B8]',
  },
};

const fmt = (v, d = 1) =>
  v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : Number(v).toFixed(d);

function initialParams() {
  const fallback = { exam: 'alp-cbt1', shift: '' };
  if (typeof window === 'undefined') return fallback;
  try {
    const sp = new URLSearchParams(window.location.search || '');
    return {
      exam: RANK_EXAM_PRESETS.some((p) => p.id === sp.get('exam')) ? sp.get('exam') : fallback.exam,
      shift: sp.get('shift') || '',
    };
  } catch {
    return fallback;
  }
}

export default function ShiftWiseAnalysisView({ onNavigateTab }) {
  const [init] = useState(initialParams);
  const [examPreset, setExamPreset] = useState(init.exam);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('tough');
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [pdfLanguage, setPdfLanguage] = useState(getSavedPdfLanguage);
  const ownShiftRef = useRef(null);
  const scrolledRef = useRef(false);

  const preset = RANK_EXAM_PRESETS.find((p) => p.id === examPreset) || RANK_EXAM_PRESETS[0];

  const ownShiftKeys = useMemo(() => {
    const keys = new Set();
    if (init.shift) keys.add(init.shift);
    try {
      loadPreviousChecks()
        .filter((c) => c.shiftKey && (!c.examPreset || c.examPreset === examPreset))
        .forEach((c) => keys.add(c.shiftKey));
    } catch { /* device storage unavailable */ }
    return keys;
  }, [init.shift, examPreset]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    fetchShiftWiseAnalysis(examPreset)
      .then((d) => { if (alive) setData(d); })
      .catch(() => { if (alive) setError('Live student data could not be loaded right now. Please retry in a minute.'); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [examPreset, retryKey]);

  const overall = data?.overall || { n: 0, avg: null, median: null, top: null, shift_count: 0 };
  const maxMarks = data?.max_marks != null ? Number(data.max_marks) : preset.maxMarks;

  const shifts = useMemo(() => {
    const enriched = enrichShifts(data);
    const sorted = [...enriched];
    if (sort === 'easy') sorted.sort((a, b) => Number(b.avg || 0) - Number(a.avg || 0));
    else if (sort === 'tough') sorted.sort((a, b) => Number(a.avg || 0) - Number(b.avg || 0));
    else sorted.sort((a, b) => String(a.sortKey).localeCompare(String(b.sortKey)));
    return sorted;
  }, [data, sort]);

  const PAGE_SIZE = 12;
  const filteredShifts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shifts;
    return shifts.filter((s) => `${s.label} ${s.shortLabel} ${s.difficulty.label}`.toLowerCase().includes(q));
  }, [shifts, query]);
  const pageCount = Math.max(1, Math.ceil(filteredShifts.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageShifts = filteredShifts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasOwnShift = shifts.some((s) => ownShiftKeys.has(s.shift_key));
  useEffect(() => {
    if (!loading && init.shift && hasOwnShift && !scrolledRef.current) {
      scrolledRef.current = true;
      setTimeout(() => ownShiftRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 600);
    }
  }, [loading, hasOwnShift, examPreset, init.shift]);

  const firmShifts = shifts.filter((s) => s.difficulty.key !== 'early');
  const easiest = firmShifts.length >= 2
    ? [...firmShifts].sort((a, b) => Number(b.avg) - Number(a.avg))[0] : null;
  const toughest = firmShifts.length >= 2
    ? [...firmShifts].sort((a, b) => Number(a.avg) - Number(b.avg))[0] : null;
  const chartMax = Math.max(1, Number(maxMarks || 0));

  const nav = (tab) => (e) => {
    if (onNavigateTab) { e.preventDefault(); onNavigateTab(tab); }
  };
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/shift-wise-marks-analysis?exam=${examPreset}`
    : `https://railwayprep.com/shift-wise-marks-analysis?exam=${examPreset}`;
  const shareText = `${preset.label} — shift-wise average marks, easy/tough shift analysis and estimated normalisation change (${overall.n} student scores across ${overall.shift_count} shift(s) on RailwayPrep). See which shift was easy or tough:`;
  const copyShare = async () => {
    try { await navigator.clipboard.writeText(`${shareText} ${shareUrl}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#111827] dark:text-[#F8FAFC] transition-colors">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-5">
        {/* Charcoal Masthead */}
        <section className="rp-keep-dark rounded-3xl border border-[#2A303E] bg-gradient-to-br from-[#181B22] via-[#1E232F] to-[#252936] p-6 sm:p-8 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EA580C] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                Shift-wise Normalization Studio
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#4ADE80] text-[11px] font-bold">
                Free · Crowd Verified
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} compact variant="dark" />
              <button
                type="button"
                disabled={!data}
                onClick={() => downloadShiftReportPdf({ examLabel: preset.label, examPreset, data, shifts, language: pdfLanguage })}
                className="rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-3.5 py-2 text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>
              <button
                type="button"
                disabled={!data}
                onClick={() => exportShiftAnalysisCsv({ examLabel: preset.label, examPreset, data, shifts })}
                className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-2 text-xs font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#4ADE80]" /> CSV
              </button>
            </div>
          </div>

          <h1 className="mt-4 font-display text-[26px] sm:text-[36px] font-black tracking-tight text-white leading-[1.14]">
            Which shift was easy, tough or moderate?
          </h1>
          <p className="mt-2.5 text-[14.5px] sm:text-[15px] leading-relaxed text-slate-300 max-w-3xl">
            Shift-wise average marks and estimated marks change after normalisation from real answer-key scores submitted on RailwayPrep. Sample sizes are always shown — <strong className="text-white">not official RRB normalisation</strong>.
          </p>

          <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            {[
              ['Shifts', `${overall.shift_count ?? 0}`, 'with submitted scores'],
              ['Students in sample', `${overall.n ?? 0}`, 'answer-key scores'],
              ['Overall average', fmt(overall.avg), `of ${maxMarks} marks`],
              ['Top score', fmt(overall.top), `of ${maxMarks} marks`],
            ].map(([label, value, sub]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <p className="text-[10.5px] font-black tracking-wider uppercase text-slate-300">{label}</p>
                <p className="mt-1 text-[22px] font-black text-white leading-none">{value}</p>
                <p className="mt-1 text-[11px] font-semibold text-slate-400">{sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Exam Selector & Quick Extremes */}
        <section className={`${CARD} p-5 space-y-4`}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-4 items-end">
            <div>
              <label htmlFor="swa-exam" className={LABEL}>Exam Filter</label>
              <select id="swa-exam" className={SELECT} value={examPreset} onChange={(e) => { setExamPreset(e.target.value); scrolledRef.current = false; }}>
                {RANK_EXAM_PRESETS.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
              </select>
            </div>
            {easiest && toughest && easiest.shift_key !== toughest.shift_key ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#1E4631] p-3 text-[13px] text-[#15803D] dark:text-[#4ADE80]">
                  <strong>Easiest shift:</strong> {easiest.shortLabel || easiest.label} ({fmt(easiest.avg)} avg · n={easiest.n})
                </div>
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 p-3 text-[13px] text-[#B91C1C] dark:text-[#FCA5A5]">
                  <strong>Toughest shift:</strong> {toughest.shortLabel || toughest.label} ({fmt(toughest.avg)} avg · n={toughest.n})
                </div>
              </div>
            ) : null}
          </div>

          {loading && (
            <p className="inline-flex items-center gap-2 text-[13.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">
              <Loader2 className="w-4 h-4 animate-spin text-[#EA580C]" aria-hidden="true" /> Loading live student data…
            </p>
          )}
          {error && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[13.5px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>
              <button type="button" onClick={() => setRetryKey((k) => k + 1)}
                className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                Retry
              </button>
            </div>
          )}
          {!loading && !error && overall.n > 0 && overall.n < 30 && (
            <p className="text-[12.5px] font-bold text-[#B45309] dark:text-[#FBBF24]">
              Early data — {overall.n} student score(s) so far. Difficulty and normalisation accuracy sharpen as more answer keys are checked.
            </p>
          )}
        </section>

        {!loading && !error && shifts.length === 0 && (
          <section className={`${CARD} p-6 sm:p-8`}>
            <h2 className="flex items-center gap-2 text-[20px] font-black text-[#111827] dark:text-[#F8FAFC]">
              <Users className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> No submitted scores for this exam yet
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#475569] dark:text-[#94A3B8]">
              Shift averages appear here as soon as students check response sheets. Check yours to contribute anonymously!
            </p>
            <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-5 py-2.5 text-sm font-extrabold text-white">
              Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </section>
        )}

        {shifts.length > 0 && (
          <>
            {/* Average Marks Bar Chart */}
            <section className={`${CARD} p-5 sm:p-6`} aria-label="Average marks by shift chart">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-[18px] font-black text-[#111827] dark:text-[#F8FAFC]">
                  <BarChart3 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Average marks by shift
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  {[['easy', 'Easy'], ['moderate', 'Moderate'], ['tough', 'Tough'], ['early', 'Early data']].map(([key, label]) => (
                    <span key={key} className="inline-flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${DIFFICULTY_STYLE[key].dot}`} aria-hidden="true" /> {label}
                    </span>
                  ))}
                </div>
              </div>
              {overall.avg != null && (
                <p className="mt-1.5 text-[12.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  Overall average: {fmt(overall.avg)} of {maxMarks} marks ({overall.n} students)
                </p>
              )}
              <div className="mt-4 space-y-3" role="img" aria-label={`Bar chart of average marks for ${shifts.length} shift(s)`}>
                {pageShifts.map((s) => (
                  <div key={s.shift_key}>
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
                        <span className={`mr-1.5 px-1.5 py-0.5 rounded-md text-[11px] font-black ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span>
                        {s.shortLabel}
                        {ownShiftKeys.has(s.shift_key) && (
                          <span className="ml-2 px-2 py-0.5 rounded-full border border-[#EA580C] text-[#EA580C] text-[10.5px] font-black">Your shift</span>
                        )}
                      </span>
                      <span className="font-black text-[#111827] dark:text-[#F8FAFC] tabular-nums shrink-0">
                        {fmt(s.avg)} <span className="font-semibold text-[#64748B] dark:text-[#94A3B8]">({s.n})</span>
                      </span>
                    </div>
                    <div className="relative mt-1 h-4 rounded-full bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${DIFFICULTY_STYLE[s.difficulty.key].bar}`}
                        style={{ width: `${Math.min(100, Math.max(2, (Number(s.avg || 0) / chartMax) * 100))}%` }}
                      />
                      {overall.avg != null && (
                        <span
                          className="absolute top-0 bottom-0 border-l-2 border-dashed border-[#111827] dark:border-white"
                          style={{ left: `${Math.min(100, (Number(overall.avg) / chartMax) * 100)}%` }}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-[#64748B] dark:text-[#94A3B8]">
                Dashed line = overall average. Arranged <strong>toughest first (#1)</strong> to easiest last — tougher shifts typically gain more positive normalisation.
              </p>
            </section>

            {/* Filter + Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <label className="sr-only" htmlFor="swa-search">Search shift</label>
                <input id="swa-search" type="search" value={query}
                  onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                  placeholder="Search shift by date, time or difficulty..."
                  className="w-full sm:max-w-sm rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#141822] px-3.5 py-2.5 text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]" />
                <p className="text-[12.5px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                  Showing {pageShifts.length} of {filteredShifts.length} shift(s)
                </p>
              </div>
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sort shifts">
                {[['tough', 'Tough → Easy'], ['easy', 'Easy → Tough'], ['date', 'Date']].map(([key, label]) => (
                  <button key={key} type="button" role="tab" aria-selected={sort === key} onClick={() => { setSort(key); setPage(1); }}
                    className={`px-3.5 py-2 rounded-full text-[12.5px] font-extrabold border cursor-pointer transition-colors ${
                      sort === key
                        ? 'bg-[#181B22] dark:bg-[#EA580C] text-white border-[#181B22] dark:border-[#EA580C]'
                        : 'bg-white dark:bg-[#141822] text-[#475569] dark:text-[#CBD5E1] border-[#DFE3E8] dark:border-[#252B3B]'
                    }`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Shift Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pageShifts.map((s) => {
                const isOwn = ownShiftKeys.has(s.shift_key);
                return (
                  <article
                    key={s.shift_key}
                    ref={isOwn ? ownShiftRef : undefined}
                    className={`${CARD} p-5 scroll-mt-24 ${isOwn ? 'border-2 border-[#EA580C]' : ''}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-[15.5px] font-black text-[#111827] dark:text-[#F8FAFC]">
                        <span className={`mr-2 px-2 py-0.5 rounded-lg text-[11.5px] font-black align-middle ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span>
                        {s.label}
                      </h3>
                      <span className="flex flex-wrap gap-1.5">
                        {isOwn && (
                          <span className="px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-[#EA580C] text-[#EA580C] text-[11px] font-black">Your shift</span>
                        )}
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${DIFFICULTY_STYLE[s.difficulty.key].badge}`}>
                          {s.difficulty.label}
                        </span>
                      </span>
                    </div>
                    {s.exam_title && s.parsed && (
                      <p className="mt-0.5 text-[12px] font-bold text-[#64748B] dark:text-[#94A3B8]">{s.exam_title}</p>
                    )}
                    <dl className="mt-4 grid grid-cols-3 gap-3 text-[12.5px]">
                      {[
                        ['Students (n)', `${s.n}`],
                        ['Average', fmt(s.avg)],
                        ['Median', fmt(s.median)],
                        ['Top', fmt(s.top)],
                        ['Above 60%', `${fmt(s.pct_above_60)}%`],
                        ['Avg accuracy', `${fmt(s.avg_accuracy, 0)}%`],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-[#64748B] dark:text-[#94A3B8] font-bold">{label}</dt>
                          <dd className={`mt-0.5 text-[16px] font-black tabular-nums ${label === 'Average' ? DIFFICULTY_STYLE[s.difficulty.key].text : 'text-[#111827] dark:text-[#F8FAFC]'}`}>{value}</dd>
                        </div>
                      ))}
                    </dl>
                    {s.normalisation ? (
                      <div className={`mt-4 rounded-xl border p-3.5 ${
                        s.normalisation.deltaHigh > 0
                          ? 'bg-[#ECFDF5] dark:bg-[#0F2419] border-[#86EFAC] dark:border-[#1E4631]'
                          : s.normalisation.deltaLow < 0
                          ? 'bg-red-50 dark:bg-red-950/35 border-red-200 dark:border-red-800/60'
                          : 'bg-amber-50 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800/60'
                      }`}>
                        <p className="text-[13px] font-black text-[#111827] dark:text-[#F8FAFC]">
                          Estimated normalised average: {fmt(s.normalisation.normAvg)}
                        </p>
                        <p className={`mt-0.5 text-[12.5px] font-bold ${
                          s.normalisation.deltaHigh > 0
                            ? 'text-[#15803D] dark:text-[#4ADE80]'
                            : s.normalisation.deltaLow < 0
                            ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                            : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}>
                          Expected change: {formatDeltaRange(s.normalisation)}
                          {s.normalisation.deltaHigh < 0 ? ' (may decrease)' : ''}
                        </p>
                        <p className="mt-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                          Range = median to p90 normalisation estimate only.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-3.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
                        <strong>Normalisation estimate: early data.</strong> Shown once at least 2 shifts, 5 students in this shift and 10 overall have submitted.
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {pageCount > 1 && (
              <nav className="flex items-center justify-center gap-2" aria-label="Shift pages">
                <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}
                  className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] disabled:opacity-40 cursor-pointer">
                  Previous
                </button>
                <span className="text-[13px] font-bold text-[#64748B] dark:text-[#94A3B8]">Page {safePage} of {pageCount}</span>
                <button type="button" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}
                  className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] px-4 py-2 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC] disabled:opacity-40 cursor-pointer">
                  Next
                </button>
              </nav>
            )}

            {/* Shift Table */}
            <section className={`${CARD} p-5 sm:p-6 overflow-x-auto`} aria-label="Shift-wise marks table">
              <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
                <Trophy className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Shift Table
              </h2>
              <table className="mt-3 w-full text-[13px] min-w-[760px]">
                <thead>
                  <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-left text-[#64748B] dark:text-[#94A3B8] text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 pr-2 font-black text-center">Rank</th>
                    <th className="py-2.5 pr-2 font-black">Shift</th>
                    <th className="py-2.5 px-2 font-black text-right">Students</th>
                    <th className="py-2.5 px-2 font-black text-right">Average</th>
                    <th className="py-2.5 px-2 font-black text-right">Median</th>
                    <th className="py-2.5 px-2 font-black text-right">Top</th>
                    <th className="py-2.5 px-2 font-black text-right">Above 60%</th>
                    <th className="py-2.5 px-2 font-black">Difficulty</th>
                    <th className="py-2.5 px-2 font-black text-right">Est. Norm. Avg</th>
                    <th className="py-2.5 pl-2 font-black text-right">Expected Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B]">
                  {pageShifts.map((s) => (
                    <tr key={s.shift_key} className={ownShiftKeys.has(s.shift_key) ? 'bg-orange-50/70 dark:bg-orange-950/25' : ''}>
                      <td className="py-2.5 pr-2 text-center"><span className={`px-2 py-0.5 rounded-lg text-[11.5px] font-black ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span></td>
                      <td className="py-2.5 pr-2 font-bold text-[#111827] dark:text-[#F8FAFC]">
                        {s.label}
                        {ownShiftKeys.has(s.shift_key) && <span className="ml-1.5 text-[10.5px] font-black text-[#EA580C]">Your shift</span>}
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{s.n}</td>
                      <td className={`py-2.5 px-2 text-right tabular-nums font-black ${DIFFICULTY_STYLE[s.difficulty.key].text}`}>{fmt(s.avg)}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{fmt(s.median)}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{fmt(s.top)}</td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{fmt(s.pct_above_60)}%</td>
                      <td className="py-2.5 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${DIFFICULTY_STYLE[s.difficulty.key].badge}`}>
                          {s.difficulty.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right tabular-nums">{s.normalisation ? fmt(s.normalisation.normAvg) : '—'}</td>
                      <td className={`py-2.5 pl-2 text-right tabular-nums font-bold ${
                        s.normalisation
                          ? s.normalisation.deltaHigh > 0
                            ? 'text-[#15803D] dark:text-[#4ADE80]'
                            : s.normalisation.deltaLow < 0
                            ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                            : 'text-[#B45309] dark:text-[#FBBF24]'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                      }`}>
                        {s.normalisation ? formatDeltaRange(s.normalisation) : 'Early data'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Share & Full Export */}
            <section className={`${CARD} p-5 sm:p-6 space-y-4`} aria-label="Download full report">
              <div>
                <h2 className="flex items-center gap-2 font-display text-[18px] font-black text-[#111827] dark:text-[#F8FAFC]">
                  <Download className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                  Download Full Report — All {shifts.length} Shift{shifts.length === 1 ? '' : 's'}
                </h2>
                <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                  Paginated bilingual PDF &amp; CSV with cover summary, easiest/toughest shifts, sample sizes, and formula disclaimer.
                </p>
              </div>
              <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} />
              <div className="flex flex-wrap gap-2.5">
                <button type="button" disabled={!data}
                  onClick={() => downloadShiftReportPdf({ examLabel: preset.label, examPreset, data, shifts, language: pdfLanguage })}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2.5 text-[13.5px] font-extrabold text-white disabled:opacity-50 cursor-pointer">
                  <Download className="w-4 h-4" aria-hidden="true" /> Download PDF
                </button>
                <button type="button" disabled={!data}
                  onClick={() => exportShiftAnalysisCsv({ examLabel: preset.label, examPreset, data, shifts })}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2.5 text-[13.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] disabled:opacity-50 cursor-pointer">
                  <FileSpreadsheet className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" aria-hidden="true" /> Download CSV
                </button>
                <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] px-4 py-2.5 text-[13.5px] font-extrabold text-white">
                  <Share2 className="w-4 h-4" aria-hidden="true" /> WhatsApp
                </a>
                <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#1D6FB8] hover:bg-[#185C99] px-4 py-2.5 text-[13.5px] font-extrabold text-white">
                  <Share2 className="w-4 h-4" aria-hidden="true" /> Telegram
                </a>
                <button type="button" onClick={copyShare}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2.5 text-[13.5px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer">
                  {copied ? <Check className="w-4 h-4 text-[#16A34A]" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy link'}
                </button>
              </div>
            </section>
          </>
        )}

        {/* Methodology */}
        <section className={`${CARD} p-5 sm:p-6`}>
          <h2 className="flex items-center gap-2 font-display text-[17px] font-black text-[#111827] dark:text-[#F8FAFC]">
            <Info className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Methodology &amp; Honesty Note
          </h2>
          <ul className="mt-2.5 space-y-2 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#94A3B8] list-disc pl-5">
            <li>Shifts are sorted <strong>toughest first (#1, lowest average)</strong> to easiest last. Tougher shifts gain more normalisation boost; easier shifts gain less.</li>
            <li>Scores come from anonymous response sheets checked in RailwayPrep Answer Key Checker (never any names/emails shown).</li>
            <li>Easy is at least 3% of max marks above overall avg; Tough is at least 3% below; fewer than 10 responses are marked <strong>Early data</strong>.</li>
            <li>Uses the crowd TCS normalisation formula clamped 0.82–1.28; official RRB percentiles cover every candidate and may differ.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#181B22] dark:bg-[#EA580C] px-4 py-2.5 text-[13px] font-extrabold text-white">
              Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a href={`/cutoff-predictor?exam=${examPreset}`} onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('cutoff-predictor', { search: `?exam=${examPreset}` }); } }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2.5 text-[13px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              Cutoff Predictor
            </a>
            <a href={`/toughest-questions?exam=${examPreset}`} onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('toughest-questions', { search: `?exam=${examPreset}` }); } }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/35 px-4 py-2.5 text-[13px] font-extrabold text-[#B91C1C] dark:text-[#FCA5A5]">
              Toughest Questions PDF &amp; Mock
            </a>
          </div>
        </section>

        <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
      </div>
    </div>
  );
}
