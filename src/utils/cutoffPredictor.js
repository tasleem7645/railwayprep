import { supabase } from '../lib/supabaseClient';
import { getCutoffBenchmark } from './cutoffCalculator';
import { getPresetMeta } from './shiftRankService';

/**
 * Cutoff Predictor data + estimate logic.
 *
 * Data source: public.get_cutoff_predictor RPC — aggregates only, built from
 * answer-key scores students submitted through the Answer Key Checker
 * (anonymous device entries; no names, no emails). Estimates blend the
 * real submitted-score percentiles with the calibrated historical benchmark
 * in cutoffCalculator.js, weighted by sample size. Small samples widen the
 * range and are labelled as early estimates. Nothing here is an official
 * RRB cutoff.
 */

export async function fetchCutoffPredictor({ examPreset, zoneCode = 'ALL', category = 'ALL', marks = null }) {
  const { data, error } = await supabase.rpc('get_cutoff_predictor', {
    p_exam_preset: examPreset,
    p_zone_code: zoneCode || 'ALL',
    p_category: category || 'ALL',
    p_marks: marks === null || marks === '' || !Number.isFinite(Number(marks)) ? null : Number(marks),
  });
  if (error) throw error;
  return data;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Estimated cutoff range for the selected slice.
 * - benchmark: historical safe-score benchmark for exam/zone/category.
 * - data range: p80–p90 of submitted scores when the slice has >= 30
 *   students, p75–p92 when 10–29 (wider, less certain).
 * - centre blends benchmark and data by sample weight n/(n+60), so early
 *   estimates stay near the benchmark and real data takes over as it grows.
 */
export function estimateCutoffRange({ examPreset, zoneCode = 'ALL', category = 'ALL', slice = null }) {
  const preset = getPresetMeta(examPreset);
  const bench = getCutoffBenchmark(preset, zoneCode);
  const catKey = category && category !== 'ALL' ? category : 'UR';
  const benchmark = Number(bench.cutoffs[catKey] ?? bench.cutoffs.UR);
  const maxMarks = Number(preset.maxMarks || 100);
  const n = Number(slice?.n || 0);

  let dataLow = null;
  let dataHigh = null;
  if (n >= 30 && slice?.p80 != null && slice?.p90 != null) {
    dataLow = Number(slice.p80);
    dataHigh = Number(slice.p90);
  } else if (n >= 10 && slice?.p75 != null && slice?.p92 != null) {
    dataLow = Number(slice.p75);
    dataHigh = Number(slice.p92);
  } else if (n >= 10 && slice?.p75 != null && slice?.p90 != null) {
    dataLow = Number(slice.p75);
    dataHigh = Number(slice.p90);
  }

  const weight = n / (n + 60);
  let centre = benchmark;
  if (dataLow !== null && dataHigh !== null) {
    centre = weight * ((dataLow + dataHigh) / 2) + (1 - weight) * benchmark;
  }
  // Half-width: at least 4% of max marks; small samples widen honestly.
  let half = Math.max(3, maxMarks * 0.035);
  if (n < 10) half += maxMarks * 0.03;
  else if (n < 30) half += maxMarks * 0.02;
  else if (n < 100) half += maxMarks * 0.015;
  if (dataLow !== null && dataHigh !== null) {
    half = Math.max(half, ((dataHigh - dataLow) / 2) * (0.5 + weight / 2));
  }

  const low = Number(clamp(centre - half, 0, maxMarks).toFixed(1));
  const high = Number(clamp(centre + half, 0, maxMarks).toFixed(1));
  return {
    low,
    high,
    centre: Number(centre.toFixed(1)),
    benchmark,
    benchmarkLabel: bench.label,
    maxMarks,
    sampleSize: n,
    dataWeightPct: Math.round(weight * 100),
    confidence: n >= 100 ? 'good' : n >= 30 ? 'moderate' : 'early',
  };
}

export function cutoffPosition(marks, range) {
  if (marks === null || marks === '' || !Number.isFinite(Number(marks)) || !range) return null;
  const m = Number(marks);
  if (m >= range.high) return { key: 'above', label: 'Above the estimated range' };
  if (m >= range.low) return { key: 'borderline', label: 'Inside the estimated range — borderline' };
  return { key: 'below', label: 'Below the estimated range' };
}

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const fmt = (v, d = 1) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : Number(v).toFixed(d));

/**
 * Marks-analysis PDF (print window → Save as PDF): distribution, top 10,
 * category breakdown, sample size, date and disclaimer. Client-side only.
 */
export function exportMarksAnalysisPdf({ examLabel, zoneLabel, categoryLabel, marks, range, data }) {
  if (typeof window === 'undefined' || !data) return false;
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const dist = data.distributions?.selected || data.distributions?.all_india || [];
  const distRows = dist
    .map((b) => `<tr><td>${esc(b.label)}</td><td style="text-align:right">${b.count}</td><td style="text-align:right">${fmt(b.share_pct)}%</td></tr>`)
    .join('');
  const catRows = (data.category_breakdown || [])
    .map((c) => `<tr><td>${esc(c.label || c.category)}</td><td style="text-align:right">${c.n}</td><td style="text-align:right">${fmt(c.avg)}</td><td style="text-align:right">${fmt(c.median)}</td><td style="text-align:right">${fmt(c.top)}</td></tr>`)
    .join('');
  const topRows = (list) =>
    (list || [])
      .map((t) => `<tr><td>${t.rank}</td><td>${esc(t.display_name || `Student #${t.rank}`)}</td><td style="text-align:right">${fmt(t.raw_score, 2)}</td><td style="text-align:right">${fmt(t.accuracy, 0)}%</td><td>${esc(t.category || '')}</td><td>${esc(t.zone_code || '')}</td></tr>`)
      .join('');
  const zoneRows = (data.zone_breakdown || [])
    .map((z) => `<tr><td>${esc(z.zone_code)}</td><td style="text-align:right">${z.n}</td><td style="text-align:right">${fmt(z.avg)}</td><td style="text-align:right">${fmt(z.top)}</td></tr>`)
    .join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<title>${esc(examLabel)} Marks Analysis — RailwayPrep</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;color:#1C2733;margin:32px;font-size:13px;line-height:1.55}
  h1{color:#102A43;font-size:20px;margin:0 0 4px} h2{color:#102A43;font-size:15px;margin:22px 0 8px}
  .brand{color:#C24E0A;font-weight:800;letter-spacing:.04em;font-size:12px;text-transform:uppercase}
  table{width:100%;border-collapse:collapse;margin:6px 0} th,td{border:1px solid #DFE3E8;padding:6px 8px;text-align:left}
  th{background:#F5F8FC;color:#102A43} .note{color:#5B6570;font-size:12px}
  .range{font-size:18px;font-weight:800;color:#102A43}
</style></head><body>
<p class="brand">RailwayPrep — Marks Analysis</p>
<h1>${esc(examLabel)}</h1>
<p>${esc(zoneLabel)} · ${esc(categoryLabel)}${marks !== null && marks !== '' ? ` · Your marks: <strong>${esc(marks)}</strong>` : ''}<br/>
Generated on ${today} · Based on ${data.slices?.all_india?.n ?? 0} student score(s) submitted on RailwayPrep for this exam.</p>
${range ? `<h2>Estimated cutoff range</h2><p class="range">${range.low} – ${range.high} marks</p>
<p class="note">Estimate based on RailwayPrep student data (sample in selected slice: ${range.sampleSize}) blended with the historical benchmark (${range.benchmark}). This is <strong>not</strong> the official RRB cutoff, which is published only by your zone RRB with the result.</p>` : ''}
<h2>Marks distribution (selected slice)</h2>
<table><tr><th>Marks range</th><th style="text-align:right">Students</th><th style="text-align:right">Share</th></tr>${distRows || '<tr><td colspan="3">No data yet</td></tr>'}</table>
<h2>Category breakdown</h2>
<table><tr><th>Category</th><th style="text-align:right">Students</th><th style="text-align:right">Average</th><th style="text-align:right">Median</th><th style="text-align:right">Top</th></tr>${catRows}</table>
<h2>Zone breakdown</h2>
<table><tr><th>Zone</th><th style="text-align:right">Students</th><th style="text-align:right">Average</th><th style="text-align:right">Top</th></tr>${zoneRows || '<tr><td colspan="4">No data yet</td></tr>'}</table>
<h2>Top 10 — All India</h2>
<table><tr><th>#</th><th>Student</th><th style="text-align:right">Score</th><th style="text-align:right">Accuracy</th><th>Category</th><th>Zone</th></tr>${topRows(data.top10_all_india) || '<tr><td colspan="6">No data yet</td></tr>'}</table>
${(data.top10_zone || []).length ? `<h2>Top 10 — ${esc(zoneLabel)}</h2>
<table><tr><th>#</th><th>Student</th><th style="text-align:right">Score</th><th style="text-align:right">Accuracy</th><th>Category</th><th>Zone</th></tr>${topRows(data.top10_zone)}</table>` : ''}
<p class="note" style="margin-top:24px">RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Figures are estimates from student-submitted answer-key scores on railwayprep.com and change as more students submit. Official cutoffs are published only by your zone RRB.</p>
<script>window.onload=function(){window.print()}<\/script>
</body></html>`;

  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  return true;
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One-tap CSV: distribution + toppers + breakdowns. No login needed. */
export function exportToppersCsv({ examLabel, examPreset, zoneLabel, categoryLabel, data }) {
  if (typeof window === 'undefined' || !data) return false;
  const today = new Date().toISOString().slice(0, 10);
  const lines = [];
  const row = (...cells) => lines.push(cells.map(csvCell).join(','));
  row('RailwayPrep — Toppers and Marks Distribution');
  row('Exam', examLabel);
  row('Zone', zoneLabel);
  row('Category', categoryLabel);
  row('Date', today);
  row('Students in sample (All India)', data.slices?.all_india?.n ?? 0);
  row('Note', 'Estimate from student-submitted answer-key scores on railwayprep.com. Not the official RRB cutoff.');
  row('');
  const distSection = (title, buckets) => {
    row(title);
    row('Marks range', 'Students', 'Share %');
    (buckets || []).forEach((b) => row(b.label, b.count, Number(b.share_pct || 0).toFixed(1)));
    row('');
  };
  distSection('Marks distribution — All India', data.distributions?.all_india);
  distSection('Marks distribution — Selected zone', data.distributions?.zone);
  distSection('Marks distribution — Selected category', data.distributions?.category);
  const topSection = (title, list) => {
    row(title);
    row('Rank', 'Student', 'Score', 'Accuracy %', 'Category', 'Zone');
    (list || []).forEach((t) => row(t.rank, t.display_name || `Student #${t.rank}`, Number(t.raw_score).toFixed(2), t.accuracy ?? '', t.category || '', t.zone_code || ''));
    row('');
  };
  topSection('Top 10 — All India', data.top10_all_india);
  topSection(`Top 10 — ${zoneLabel}`, data.top10_zone);
  topSection(`Top 10 — ${categoryLabel}`, data.top10_category);
  row('Category breakdown');
  row('Category', 'Students', 'Average', 'Median', 'Top');
  (data.category_breakdown || []).forEach((c) => row(c.label || c.category, c.n, c.avg ?? '', c.median ?? '', c.top ?? ''));
  row('');
  row('Zone breakdown');
  row('Zone', 'Students', 'Average', 'Top');
  (data.zone_breakdown || []).forEach((z) => row(z.zone_code, z.n, z.avg ?? '', z.top ?? ''));

  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `railwayprep-toppers-marks-distribution-${examPreset}-${today}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
