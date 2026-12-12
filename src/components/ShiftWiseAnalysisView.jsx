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

/**
 * Shift-wise Marks Analysis — per-shift average marks, Easy / Moderate /
 * Tough difficulty and estimated normalisation change, from answer-key
 * scores students submitted on RailwayPrep. Sample sizes are always
 * shown; small samples are labelled "Early data" and no firm difficulty
 * or normalisation figure is presented. Never the official RRB
 * normalisation. Design: Stitch Option A light premium (mobile screen
 * generated 2026-12-12), implemented in the Cutoff Predictor token style.
 */

const CARD = 'rounded-2xl border border-[#E3EAF2] bg-[#FFFFFF] shadow-[0_4px_18px_rgba(16,42,67,0.06)]';
const LABEL = 'block text-[12px] font-extrabold tracking-[0.08em] uppercase text-[#5B6570] mb-1.5';
const SELECT =
  'w-full rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3 py-2.5 text-[15px] font-semibold text-[#102A43] outline-none focus:border-[#C24E0A]';

const DIFFICULTY_STYLE = {
  // Colour code: Tough rose/red, Moderate amber, Easy teal, Early grey.
  easy: { badge: 'bg-[#E0F2F1] text-[#0F766E]', bar: 'bg-[#0F766E]', dot: 'bg-[#0F766E]', text: 'text-[#0F766E]', cell: 'bg-[#E0F2F1] text-[#0F766E]' },
  moderate: { badge: 'bg-[#FEF3C7] text-[#B45309]', bar: 'bg-[#D97706]', dot: 'bg-[#D97706]', text: 'text-[#B45309]', cell: 'bg-[#FEF3C7] text-[#B45309]' },
  tough: { badge: 'bg-[#FDECEC] text-[#B42318]', bar: 'bg-[#C0392B]', dot: 'bg-[#C0392B]', text: 'text-[#B42318]', cell: 'bg-[#FDECEC] text-[#B42318]' },
  early: { badge: 'bg-[#EEF1F4] text-[#5B6570]', bar: 'bg-[#8A97A5]', dot: 'bg-[#8A97A5]', text: 'text-[#5B6570]', cell: 'bg-[#EEF1F4] text-[#5B6570]' },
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

  // The student's own shift(s): explicit ?shift= link, plus shifts from
  // answer-key checks saved on this device for the selected exam.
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
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <section className={`${CARD} p-6 sm:p-8`}>
        <p className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E3EAF2] text-[12px] font-bold text-[#102A43]">
          <BarChart3 className="w-3.5 h-3.5 text-[#C24E0A]" aria-hidden="true" />
          Shift-wise Analysis
          <span className="px-2 py-0.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[11px] font-extrabold">FREE</span>
          <span className="text-[#5B6570] font-semibold">Based on real student scores</span>
        </p>
        <h1 className="mt-4 text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#102A43] leading-[1.15]">
          Which shift was easy, tough or moderate?
        </h1>
        <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#3D4A57] max-w-3xl">
          Shift-wise average marks and the estimated marks change after normalisation, from
          answer-key scores students have actually submitted on RailwayPrep. The sample size is
          always shown — this is an estimate, <strong>not official RRB normalisation</strong>.
        </p>

        <div className="mt-6 max-w-xl">
          <label htmlFor="swa-exam" className={LABEL}>Exam</label>
          <select id="swa-exam" className={SELECT} value={examPreset} onChange={(e) => { setExamPreset(e.target.value); scrolledRef.current = false; }}>
            {RANK_EXAM_PRESETS.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
          </select>
        </div>

        {loading && (
          <p className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#5B6570]">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Loading live student data…
          </p>
        )}
        {error && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-[13.5px] font-semibold text-[#B42318]">{error}</p>
            <button type="button" onClick={() => setRetryKey((k) => k + 1)}
              className="rounded-xl border border-[#C3CCD4] px-3.5 py-2 text-[13px] font-extrabold text-[#102A43]">
              Retry
            </button>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Shifts', `${overall.shift_count ?? 0}`, 'with submitted scores'],
            ['Students in sample', `${overall.n ?? 0}`, 'answer-key scores'],
            ['Overall average', fmt(overall.avg), `of ${maxMarks} marks`],
            ['Top score', fmt(overall.top), `of ${maxMarks} marks`],
          ].map(([label, value, sub]) => (
            <div key={label} className="rounded-xl border border-[#E3EAF2] bg-[#F5F8FC] p-3.5">
              <p className="text-[11.5px] font-extrabold tracking-wide uppercase text-[#5B6570]">{label}</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#102A43] tabular-nums leading-none">{value}</p>
              <p className="mt-1 text-[12px] font-semibold text-[#5B6570]">{sub}</p>
            </div>
          ))}
        </div>

        {easiest && toughest && easiest.shift_key !== toughest.shift_key && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <p className="rounded-xl bg-[#E0F2F1] border border-[#BFE3DE] p-3.5 text-[13.5px] text-[#0F766E]">
              <strong>Easiest shift so far:</strong> {easiest.label} — average {fmt(easiest.avg)} ({easiest.n} students)
            </p>
            <p className="rounded-xl bg-[#FDECEC] border border-[#F3C6C6] p-3.5 text-[13.5px] text-[#B42318]">
              <strong>Toughest shift so far:</strong> {toughest.label} — average {fmt(toughest.avg)} ({toughest.n} students)
            </p>
          </div>
        )}
        {!loading && !error && overall.n > 0 && overall.n < 30 && (
          <p className="mt-3 text-[13px] font-semibold text-[#8A5A00]">
            Early data — only {overall.n} student score(s) for this exam so far. Difficulty and
            normalisation figures will sharpen as more students check their answer keys.
          </p>
        )}
      </section>

      {!loading && !error && shifts.length === 0 && (
        <section className={`${CARD} mt-5 p-6 sm:p-8`}>
          <h2 className="flex items-center gap-2 text-[20px] font-extrabold text-[#102A43]">
            <Users className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> No submitted scores for this exam yet
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#3D4A57]">
            Shift averages appear here as soon as students check their response sheets for this
            exam. Check your answer key to add your shift — your score is counted anonymously,
            with no name shown.
          </p>
          <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#C24E0A] px-4 py-2.5 text-[14px] font-extrabold text-white hover:bg-[#B34A08]">
            Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </section>
      )}

      {shifts.length > 0 && (
        <>
          <section className={`${CARD} mt-5 p-5 sm:p-6`} aria-label="Average marks by shift chart">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[18px] font-extrabold text-[#102A43]">
                <BarChart3 className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Average marks by shift
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold text-[#5B6570]">
                {[['easy', 'Easy'], ['moderate', 'Moderate'], ['tough', 'Tough'], ['early', 'Early data']].map(([key, label]) => (
                  <span key={key} className="inline-flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${DIFFICULTY_STYLE[key].dot}`} aria-hidden="true" /> {label}
                  </span>
                ))}
              </div>
            </div>
            {overall.avg != null && (
              <p className="mt-1.5 text-[12.5px] font-semibold text-[#5B6570]">
                Overall average: {fmt(overall.avg)} of {maxMarks} marks ({overall.n} students)
              </p>
            )}
            <div className="mt-4 space-y-3" role="img" aria-label={`Bar chart of average marks for ${shifts.length} shift(s)`}>
              {pageShifts.map((s) => (
                <div key={s.shift_key}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="font-semibold text-[#102A43] truncate">
                      <span className={`mr-1.5 px-1.5 py-0.5 rounded-md text-[11px] font-extrabold ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span>
                      {s.shortLabel}
                      {ownShiftKeys.has(s.shift_key) && (
                        <span className="ml-2 px-2 py-0.5 rounded-full border border-[#C24E0A] text-[#B34A08] text-[11px] font-extrabold">Your shift</span>
                      )}
                    </span>
                    <span className="font-extrabold text-[#102A43] tabular-nums shrink-0">
                      {fmt(s.avg)} <span className="font-semibold text-[#5B6570]">({s.n})</span>
                    </span>
                  </div>
                  <div className="relative mt-1 h-4 rounded-full bg-[#EEF3F8] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${DIFFICULTY_STYLE[s.difficulty.key].bar}`}
                      style={{ width: `${Math.min(100, Math.max(2, (Number(s.avg || 0) / chartMax) * 100))}%` }}
                    />
                    {overall.avg != null && (
                      <span
                        className="absolute top-0 bottom-0 border-l-2 border-dashed border-[#102A43]"
                        style={{ left: `${Math.min(100, (Number(overall.avg) / chartMax) * 100)}%` }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-[#5B6570]">Dashed line = overall average. Number in brackets = students in that shift sample. Shifts are arranged <strong>toughest first (#1)</strong> to easiest last — lower average marks means a tougher shift and a bigger normalisation increase expected. <span className="font-bold text-[#B42318]">Red = Tough</span>, <span className="font-bold text-[#B45309]">amber = Moderate</span>, <span className="font-bold text-[#0F766E]">teal = Easy</span>, <span className="font-bold text-[#5B6570]">grey = Early data</span>.</p>
          </section>

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="sr-only" htmlFor="swa-search">Search shift</label>
            <input id="swa-search" type="search" value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search shift by date, time or difficulty..."
              className="w-full sm:max-w-sm rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3.5 py-2.5 text-[14px] font-semibold text-[#102A43] outline-none focus:border-[#C24E0A]" />
            <p className="text-[13px] font-semibold text-[#5B6570]">
              Showing {pageShifts.length} of {filteredShifts.length} shift(s)
              {filteredShifts.length !== shifts.length ? ` (filtered from ${shifts.length})` : ''}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Sort shifts">
            {[['tough', 'Tough → Easy'], ['easy', 'Easy → Tough'], ['date', 'Date']].map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={sort === key} onClick={() => { setSort(key); setPage(1); }}
                className={`px-3.5 py-2 rounded-full text-[13px] font-bold border ${sort === key ? 'bg-[#102A43] text-white border-[#102A43]' : 'bg-[#FFFFFF] text-[#33506E] border-[#C3CCD4]'}`}>
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pageShifts.map((s) => {
              const isOwn = ownShiftKeys.has(s.shift_key);
              return (
                <article
                  key={s.shift_key}
                  ref={isOwn ? ownShiftRef : undefined}
                  className={`${CARD} p-5 scroll-mt-24 ${isOwn ? 'border-[#C24E0A] shadow-[0_0_0_1px_#C24E0A]' : ''}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-[16px] font-extrabold text-[#102A43]">
                      <span className={`mr-2 px-2 py-0.5 rounded-lg text-[12px] font-extrabold align-middle ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span>
                      {s.label}
                    </h3>
                    <span className="flex flex-wrap gap-1.5">
                      {isOwn && (
                        <span className="px-2.5 py-1 rounded-full border border-[#C24E0A] text-[#B34A08] text-[11.5px] font-extrabold">Your shift</span>
                      )}
                      <span className={`px-2.5 py-1 rounded-full text-[11.5px] font-extrabold ${DIFFICULTY_STYLE[s.difficulty.key].badge}`}>
                        {s.difficulty.label}
                      </span>
                    </span>
                  </div>
                  {s.exam_title && s.parsed && (
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#5B6570]">{s.exam_title}</p>
                  )}
                  <dl className="mt-4 grid grid-cols-3 gap-3 text-[13px]">
                    {[
                      ['Students (n)', `${s.n}`],
                      ['Average', fmt(s.avg)],
                      ['Median', fmt(s.median)],
                      ['Top', fmt(s.top)],
                      ['% above 60% marks', `${fmt(s.pct_above_60)}%`],
                      ['Avg accuracy', `${fmt(s.avg_accuracy, 0)}%`],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-[#5B6570] font-semibold">{label}</dt>
                        <dd className={`mt-0.5 text-[16px] font-extrabold tabular-nums ${label === 'Average' ? DIFFICULTY_STYLE[s.difficulty.key].text : 'text-[#102A43]'}`}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {s.normalisation ? (
                    <div className={`mt-4 rounded-xl border p-3.5 ${s.normalisation.deltaHigh > 0 ? 'bg-[#E7F8EE] border-[#BFE8CD]' : s.normalisation.deltaLow < 0 ? 'bg-[#FDECEC] border-[#F3C6C6]' : 'bg-[#FEF3C7] border-[#F0D9A8]'}`}>
                      <p className="text-[13.5px] font-extrabold text-[#102A43]">
                        Estimated normalised average: {fmt(s.normalisation.normAvg)}
                      </p>
                      <p className={`mt-0.5 text-[13px] font-bold ${s.normalisation.deltaHigh > 0 ? 'text-[#14532D]' : s.normalisation.deltaLow < 0 ? 'text-[#B42318]' : 'text-[#B45309]'}`}>
                        Expected change after normalisation: {formatDeltaRange(s.normalisation)}
                        {s.normalisation.deltaHigh < 0 ? ' (may decrease)' : ''}
                      </p>
                      <p className="mt-1 text-[12px] text-[#5B6570]">
                        Range = estimated change at the shift median to p90. Estimate only.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] p-3.5 text-[13px] text-[#3D4A57]">
                      <strong>Normalisation estimate: early data.</strong> Shown once at least
                      2 shifts, 5 students in this shift and 10 students overall have submitted
                      scores (currently {overall.shift_count} shift(s), {s.n} in this shift, {overall.n} overall).
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {pageCount > 1 && (
            <nav className="mt-5 flex items-center justify-center gap-2" aria-label="Shift pages">
              <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}
                className="rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-extrabold text-[#102A43] disabled:opacity-40">Previous</button>
              <span className="text-[13px] font-bold text-[#5B6570]">Page {safePage} of {pageCount}</span>
              <button type="button" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}
                className="rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-3.5 py-2 text-[13px] font-extrabold text-[#102A43] disabled:opacity-40">Next</button>
            </nav>
          )}

          <section className={`${CARD} mt-5 p-5 sm:p-6 overflow-x-auto`} aria-label="Shift-wise marks table">
            <h2 className="flex items-center gap-2 text-[17px] font-extrabold text-[#102A43]">
              <Trophy className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" /> Shift table
            </h2>
            <table className="mt-3 w-full text-[13.5px] min-w-[760px]">
              <thead>
                <tr className="border-b border-[#DFE3E8] text-left text-[#5B6570] [&>th]:sticky [&>th]:top-0 [&>th]:bg-[#FFFFFF] [&>th]:z-10">
                  <th className="py-2 pr-2 font-bold text-center">Rank</th>
                  <th className="py-2 pr-2 font-bold">Shift</th>
                  <th className="py-2 px-2 font-bold text-right">Students</th>
                  <th className="py-2 px-2 font-bold text-right">Average</th>
                  <th className="py-2 px-2 font-bold text-right">Median</th>
                  <th className="py-2 px-2 font-bold text-right">Top</th>
                  <th className="py-2 px-2 font-bold text-right">Above 60%</th>
                  <th className="py-2 px-2 font-bold">Difficulty</th>
                  <th className="py-2 px-2 font-bold text-right">Est. normalised avg</th>
                  <th className="py-2 pl-2 font-bold text-right">Expected change</th>
                </tr>
              </thead>
              <tbody>
                {pageShifts.map((s) => (
                  <tr key={s.shift_key} className={`border-b border-[#EEF1F4] last:border-0 ${ownShiftKeys.has(s.shift_key) ? 'bg-[#FFF3EC]' : ''}`}>
                    <td className="py-2 pr-2 text-center"><span className={`px-2 py-0.5 rounded-lg text-[12px] font-extrabold ${DIFFICULTY_STYLE[s.difficulty.key].cell}`}>#{s.toughnessRank}</span></td>
                    <td className="py-2 pr-2 font-semibold text-[#102A43]">
                      {s.label}
                      {ownShiftKeys.has(s.shift_key) && <span className="ml-1.5 text-[11px] font-extrabold text-[#B34A08]">Your shift</span>}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums">{s.n}</td>
                    <td className={`py-2 px-2 text-right tabular-nums font-extrabold ${DIFFICULTY_STYLE[s.difficulty.key].text}`}>{fmt(s.avg)}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{fmt(s.median)}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{fmt(s.top)}</td>
                    <td className="py-2 px-2 text-right tabular-nums">{fmt(s.pct_above_60)}%</td>
                    <td className="py-2 px-2">
                      <span className={`px-2 py-0.5 rounded-full text-[11.5px] font-extrabold ${DIFFICULTY_STYLE[s.difficulty.key].badge}`}>
                        {s.difficulty.label}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums">{s.normalisation ? fmt(s.normalisation.normAvg) : '—'}</td>
                    <td className={`py-2 pl-2 text-right tabular-nums font-bold ${s.normalisation ? (s.normalisation.deltaHigh > 0 ? 'text-[#14532D]' : s.normalisation.deltaLow < 0 ? 'text-[#B42318]' : 'text-[#B45309]') : 'text-[#5B6570]'}`}>{s.normalisation ? formatDeltaRange(s.normalisation) : 'Early data'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={`${CARD} mt-5 p-5 sm:p-6`} aria-label="Download full report">
            <h2 className="flex items-center gap-2 text-[18px] font-extrabold text-[#102A43]">
              <Download className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" />
              Download Full Report — All {shifts.length} Shift{shifts.length === 1 ? '' : 's'}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#3D4A57]">
              Professional PDF with cover summary, easiest/toughest shift, every shift in a
              paginated table, methodology and disclaimer. Free, no login needed — for
              students, teachers, bloggers and creators.
            </p>
          <div className="mt-4">
            <PdfLanguageSelector value={pdfLanguage} onChange={setPdfLanguage} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" disabled={!data}
              onClick={() => downloadShiftReportPdf({ examLabel: preset.label, examPreset, data, shifts, language: pdfLanguage })}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C24E0A] px-4 py-2.5 text-[14px] font-extrabold text-white hover:bg-[#B34A08] disabled:opacity-50">
              <Download className="w-4 h-4" aria-hidden="true" /> Download PDF
            </button>
            <button type="button" disabled={!data}
              onClick={() => exportShiftAnalysisCsv({ examLabel: preset.label, examPreset, data, shifts })}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43] disabled:opacity-50">
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" /> Download CSV
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#128C4B] px-4 py-2.5 text-[14px] font-extrabold text-white">
              <Share2 className="w-4 h-4" aria-hidden="true" /> WhatsApp
            </a>
            <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D6FB8] px-4 py-2.5 text-[14px] font-extrabold text-white">
              <Share2 className="w-4 h-4" aria-hidden="true" /> Telegram
            </a>
            <button type="button" onClick={copyShare}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43]">
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          <p className="mt-2 text-[12.5px] text-[#5B6570]">
            PDF and CSV include every shift ({shifts.length}) with sample sizes, methodology and date —
            useful for teachers, bloggers and cutoff analysis videos.
          </p>
          </section>
        </>
      )}

      <section className={`${CARD} mt-5 p-5 sm:p-6`}>
        <h2 className="flex items-center gap-2 text-[17px] font-extrabold text-[#102A43]">
          <Info className="w-5 h-5 text-[#33506E]" aria-hidden="true" /> Methodology &amp; honesty note
        </h2>
        <ul className="mt-2.5 space-y-2 text-[14.5px] leading-relaxed text-[#3D4A57] list-disc pl-5">
          <li>Shifts are arranged <strong>toughest first (#1, lowest average)</strong> to easiest last. Colour code: <strong className="text-[#B42318]">red = Tough</strong>, <strong className="text-[#B45309]">amber = Moderate</strong>, <strong className="text-[#0F766E]">teal = Easy</strong>, <strong className="text-[#5B6570]">grey = Early data</strong>. A tougher shift is expected to gain more marks in normalisation (green +), an easy shift little or none.</li>
          <li>Scores come from students who checked their response sheet in the Answer Key Checker. Only shift aggregates are shown — no names or emails.</li>
          <li>Difficulty compares each shift average with the overall average: <strong>Easy</strong> is at least 3% of max marks above, <strong>Tough</strong> at least 3% below, otherwise <strong>Moderate</strong>. Shifts with fewer than 10 students — or an exam with only one shift so far — are marked <strong>Early data</strong> instead of a firm label.</li>
          <li>The normalisation estimate uses the same crowd TCS formula as the Answer Key Checker (scale clamped between 0.82 and 1.28), so estimated normalised averages move towards the highest shift average. It appears only with at least 2 shifts, 5 students in the shift and 10 students overall.</li>
          <li>Official RRB normalisation uses every candidate in every shift, so the final normalised marks can differ from this estimate. Always confirm from your zone RRB result notice.</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/tools/rrb-answer-key-calculator" onClick={nav('tools/rrb-answer-key-calculator')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A43] px-4 py-2.5 text-[14px] font-extrabold text-white">
            Check my answer key <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a href={`/cutoff-predictor?exam=${examPreset}`} onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('cutoff-predictor', { search: `?exam=${examPreset}` }); } }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C3CCD4] bg-[#FFFFFF] px-4 py-2.5 text-[14px] font-extrabold text-[#102A43]">
            Cutoff Predictor
          </a>
          <a href={`/toughest-questions?exam=${examPreset}`} onClick={(e) => { if (onNavigateTab) { e.preventDefault(); onNavigateTab('toughest-questions', { search: `?exam=${examPreset}` }); } }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-2.5 text-[14px] font-extrabold text-[#B42318]">
            Toughest Questions PDF & Mock
          </a>
        </div>
      </section>
    </div>
  );
}
