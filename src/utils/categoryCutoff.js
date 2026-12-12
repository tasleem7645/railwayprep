import { supabase } from '../lib/supabaseClient';
import { getCutoffBenchmark, RRB_ZONES } from './cutoffCalculator';
import { getPresetMeta } from './shiftRankService';

/**
 * Category-wise Expected Cutoff table data + estimate logic.
 *
 * Data source: public.get_category_cutoff_table RPC — aggregates only
 * (per-category score percentiles for All India and the selected zone),
 * built from answer-key scores students submitted through the checker.
 * No names, no roll numbers, no device hashes ever leave the database.
 *
 * Estimate: same honest blend as the Cutoff Predictor — real submitted
 * score percentiles weighted by sample size n/(n+60) against the
 * historical benchmark in cutoffCalculator.js. Small samples stay near
 * the benchmark and are labelled early estimates. Nothing here is an
 * official RRB cutoff.
 */

// Horizontal-reservation benchmark offsets (share of max marks below the
// UR benchmark), matching HORIZONTAL_RESERVATIONS in shiftRankService.
const HORIZONTAL_OFFSET = { PwBD: -0.12, EXSM: -0.14 };

export async function fetchCategoryCutoffTable({ examPreset, zoneCode = 'ALL' }) {
  const { data, error } = await supabase.rpc('get_category_cutoff_table', {
    p_exam_preset: examPreset,
    p_zone_code: zoneCode || 'ALL',
  });
  if (error) throw error;
  return data;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function estimateCategoryCutoff({ examPreset, zoneCode = 'ALL', category, slice = null, maxMarks = null }) {
  const preset = getPresetMeta(examPreset, maxMarks || undefined);
  const bench = getCutoffBenchmark(preset, zoneCode);
  const max = Number(maxMarks || preset.maxMarks || 100);
  let benchmark = Number(bench.cutoffs[category] ?? bench.cutoffs.UR);
  if (HORIZONTAL_OFFSET[category] != null) {
    benchmark = Number(Math.max(max * 0.25, Number(bench.cutoffs.UR) + max * HORIZONTAL_OFFSET[category]).toFixed(2));
  }
  const n = Number(slice?.n || 0);

  let dataLow = null;
  let dataHigh = null;
  if (n >= 30 && slice?.p85 != null && slice?.p95 != null) {
    dataLow = Number(slice.p85);
    dataHigh = Number(slice.p95);
  } else if (n >= 10 && slice?.p75 != null && slice?.p95 != null) {
    dataLow = Number(slice.p75);
    dataHigh = Number(slice.p95);
  }

  const weight = n / (n + 60);
  let centre = benchmark;
  if (dataLow !== null && dataHigh !== null) {
    centre = weight * ((dataLow + dataHigh) / 2) + (1 - weight) * benchmark;
  }
  let half = Math.max(2.5, max * 0.03);
  if (n < 10) half += max * 0.03;
  else if (n < 30) half += max * 0.02;
  else if (n < 100) half += max * 0.01;
  if (dataLow !== null && dataHigh !== null) {
    half = Math.max(half, ((dataHigh - dataLow) / 2) * (0.5 + weight / 2));
  }

  return {
    low: Number(clamp(centre - half, 0, max).toFixed(1)),
    high: Number(clamp(centre + half, 0, max).toFixed(1)),
    centre: Number(centre.toFixed(1)),
    benchmark,
    benchmarkLabel: bench.label,
    maxMarks: max,
    sampleSize: n,
    confidence: n >= 100 ? 'good' : n >= 30 ? 'moderate' : 'early',
  };
}

const esc = (str = '') => String(str ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const fmt = (v, d = 1) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? '—' : Number(v).toFixed(d));

export function zoneDisplayName(code) {
  if (!code || code === 'ALL') return 'All India';
  return RRB_ZONES.find((z) => z.code === code)?.name || code;
}

/**
 * rows: [{ category, label, estimate: {low, high, sampleSize, confidence},
 *          slice: {n, avg, median, top} }]
 */
export function downloadCategoryCutoffCsv({ examTitle, scopeLabel, rows, referenceOnly = false }) {
  const lines = [
    referenceOnly
      ? `RailwayPrep Category-wise Marks — All India Reference Distribution — ${examTitle || 'RRB Exam'}`
      : `RailwayPrep Category-wise Expected Zone Cutoff — ${examTitle || 'RRB Exam'} (${scopeLabel})`,
    'Cutoff is decided zone-wise in RRB recruitment; All India figures are for comparison only. Estimate from student-submitted answer-key scores on railwayprep.com. Not the official RRB cutoff.',
    '',
    referenceOnly
      ? 'Category,Students checked,Average score,Median score,Top score'
      : 'Category,Expected zone cutoff low,Expected zone cutoff high,Students checked,Average score,Median score,Top score,Confidence',
    ...rows.map((r) => referenceOnly ? [
      r.label,
      r.estimate.sampleSize,
      fmt(r.slice?.avg, 2), fmt(r.slice?.median, 2), fmt(r.slice?.top, 2),
    ].join(',') : [
      r.label,
      fmt(r.estimate.low), fmt(r.estimate.high),
      r.estimate.sampleSize,
      fmt(r.slice?.avg, 2), fmt(r.slice?.median, 2), fmt(r.slice?.top, 2),
      r.estimate.confidence === 'early' ? 'Early estimate' : r.estimate.confidence,
    ].join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `railwayprep-${referenceOnly ? 'category-marks-reference' : 'category-zone-cutoff'}-${(examTitle || 'rrb').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function openCategoryCutoffPdf({ examTitle, scopeLabel, rows, totalStudents, referenceOnly = false }) {
  const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const bodyRows = rows.map((r) => `
    <tr>
      <td><strong>${esc(r.label)}</strong></td>
      ${referenceOnly ? '' : `<td class="num"><strong>${fmt(r.estimate.low)} – ${fmt(r.estimate.high)}</strong></td>`}
      <td class="num">${r.estimate.sampleSize.toLocaleString('en-IN')}</td>
      <td class="num">${fmt(r.slice?.avg, 2)}</td>
      <td class="num">${fmt(r.slice?.top, 2)}</td>
      ${referenceOnly ? '' : `<td>${r.estimate.confidence === 'early' ? 'Early estimate' : esc(r.estimate.confidence)}</td>`}
    </tr>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8">
<title>${referenceOnly ? 'Category-wise Marks — All India Reference' : 'Category-wise Expected Zone Cutoff'} — ${esc(examTitle || 'RRB Exam')} | RailwayPrep</title>
<style>
  body{font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#102A43;margin:32px;}
  h1{font-size:20px;margin:0 0 4px;} .sub{color:#5B6570;font-size:12.5px;margin:0 0 18px;}
  table{width:100%;border-collapse:collapse;font-size:13px;}
  th{background:#102A43;color:#fff;text-align:left;padding:9px 10px;font-size:11px;text-transform:uppercase;letter-spacing:.04em;}
  td{padding:9px 10px;border-bottom:1px solid #DFE3E8;} .num{text-align:right;font-variant-numeric:tabular-nums;}
  th.num{text-align:right;}
  .note{font-size:11.5px;color:#5B6570;line-height:1.6;margin-top:16px;}
  .brand{font-weight:900;color:#C24E0A;}
  @media print{body{margin:14mm;}}
</style></head><body>
<p class="brand">RailwayPrep · railwayprep.com</p>
<h1>${referenceOnly ? 'Category-wise Marks — All India Reference Distribution' : 'Category-wise Expected Zone Cutoff'} — ${esc(examTitle || 'RRB Exam')}</h1>
<p class="sub">${esc(scopeLabel)} · ${Number(totalStudents || 0).toLocaleString('en-IN')} student scores checked · ${esc(dateStr)}</p>
<table>
  <thead><tr><th>Category</th>${referenceOnly ? '' : '<th class="num">Expected zone cutoff range</th>'}<th class="num">Students checked</th><th class="num">Average</th><th class="num">Top score</th>${referenceOnly ? '' : '<th>Confidence</th>'}</tr></thead>
  <tbody>${bodyRows}</tbody>
</table>
<p class="note">${referenceOnly ? 'This All India table is a reference distribution only, not a cutoff. Cutoff is decided zone-wise in RRB recruitment; select your RRB zone on RailwayPrep for your zone cutoff estimate. ' : 'Expected zone cutoff is an estimate blended from student-submitted answer-key scores on RailwayPrep and the historical benchmark for this exam. Sample sizes are shown per category; small samples are early estimates and will move as more students check. PwBD and Ex-Serviceman are horizontal reservations, so their students also appear in their main category. This is not the official RRB cutoff — the official cutoff is published only by your zone RRB with the result. Teachers, bloggers and YouTubers may use this table for cutoff analysis with credit to RailwayPrep.'}</p>
<script>window.onload=function(){setTimeout(function(){window.print();},250);};</script>
</body></html>`;
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  return true;
}
