import { supabase } from '../lib/supabaseClient';

/**
 * Shift-wise Marks Analysis data + estimate logic.
 *
 * Data source: public.get_shift_wise_analysis RPC — per-shift aggregates
 * only, built from answer-key scores students submitted through the
 * Answer Key Checker (anonymous device entries; no names, no emails).
 *
 * Difficulty: a shift is Easy when its average is at least 3% of max marks
 * above the overall average, Tough when at least 3% below, otherwise
 * Moderate. Shifts with fewer than 10 students — or an exam with only one
 * shift so far — are labelled "Early data" instead of a firm label.
 *
 * Normalisation estimate: the same crowd TCS formula used by the Answer
 * Key Checker (computeCrowdTcsNormalization in shiftRankService.js):
 *   scale = clamp((mGt - mGq) / max(3, shiftTopAvg - shiftAvg), 0.82, 1.28)
 *   normalised(raw) = clamp(scale * (raw - shiftAvg) + maxShiftMean, 0, max)
 * where mGt = max(globalTop * 0.92, globalAvg + 0.14 * max),
 *       mGq = globalAvg + 0.10 * max,
 *       maxShiftMean = highest shift average.
 * Shown only with >= 2 shifts, shift n >= 5 and overall n >= 10.
 * It is an estimate from submitted scores, never the official RRB
 * normalisation.
 */

export async function fetchShiftWiseAnalysis(examPreset) {
  const { data, error } = await supabase.rpc('get_shift_wise_analysis', {
    p_exam_preset: examPreset,
  });
  if (error) throw error;
  return data;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function prettyTime(h, m, ap) {
  return `${Number(h)}:${String(m).padStart(2, '0')} ${String(ap).toUpperCase()}`;
}

/**
 * Parse a shift label from its slug, e.g.
 * "rrb_alp_2026_cbt_1_03_11_2026_12_30_pm_1_30_pm"
 *   -> { label: "3 Nov 2026 · 12:30 PM – 1:30 PM", dateLabel, timeLabel, sortKey }
 * Falls back to the exam title, then the raw key.
 */
export function parseShiftLabel(shiftKey = '', examTitle = '') {
  const key = String(shiftKey || '');
  const dateMatch = key.match(/(?:^|_)(\d{1,2})_(\d{1,2})_(\d{4})(?:_|$)/);
  if (dateMatch) {
    const [, dd, mm, yyyy] = dateMatch;
    const day = Number(dd);
    const month = Number(mm);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
      const dateLabel = `${day} ${MONTHS[month - 1]} ${yyyy}`;
      const rest = key.slice(dateMatch.index + dateMatch[0].length);
      const times = [...rest.matchAll(/(\d{1,2})_(\d{2})_(am|pm)/gi)]
        .map((t) => prettyTime(t[1], t[2], t[3]));
      const timeLabel = times.length >= 2 ? `${times[0]} – ${times[1]}` : times[0] || '';
      // Sortable key: date + first time in 24h.
      let sortKey = `${yyyy}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const first = rest.match(/(\d{1,2})_(\d{2})_(am|pm)/i);
      if (first) {
        let h = Number(first[1]) % 12;
        if (first[3].toLowerCase() === 'pm') h += 12;
        sortKey += `T${String(h).padStart(2, '0')}:${first[2]}`;
      }
      return {
        label: timeLabel ? `${dateLabel} · ${timeLabel}` : dateLabel,
        shortLabel: timeLabel ? `${day} ${MONTHS[month - 1]} · ${times[0]}` : `${day} ${MONTHS[month - 1]}`,
        dateLabel,
        timeLabel,
        sortKey,
        parsed: true,
      };
    }
  }
  const fallback = String(examTitle || '').trim() || key || 'Shift';
  return {
    label: fallback,
    shortLabel: fallback,
    dateLabel: '',
    timeLabel: '',
    sortKey: key,
    parsed: false,
  };
}

export function shiftDifficulty({ shiftAvg, overallAvg, maxMarks, shiftN, shiftCount }) {
  const n = Number(shiftN || 0);
  if (n < 10 || Number(shiftCount || 0) < 2 || shiftAvg == null || overallAvg == null || !maxMarks) {
    return { key: 'early', label: 'Early data', diffPct: null };
  }
  const diffPct = ((Number(shiftAvg) - Number(overallAvg)) / Number(maxMarks)) * 100;
  if (diffPct >= 3) return { key: 'easy', label: 'Easy', diffPct };
  if (diffPct <= -3) return { key: 'tough', label: 'Tough', diffPct };
  return { key: 'moderate', label: 'Moderate', diffPct };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Estimated normalised average + expected change range for one shift.
 * Returns null when the sample is too small (see header). The change
 * range is the delta at the shift median and at p90 (low–high).
 */
export function estimateShiftNormalisation({ shift, overall, shifts, maxMarks }) {
  const max = Number(maxMarks || 0);
  const shiftN = Number(shift?.n || 0);
  const overallN = Number(overall?.n || 0);
  const list = Array.isArray(shifts) ? shifts : [];
  if (!max || list.length < 2 || shiftN < 5 || overallN < 10) return null;

  const mIq = Number(shift.avg);
  const mTi = Number(shift.top_avg);
  const mGm = Number(overall.avg);
  const mGtRaw = Number(overall.top);
  if (![mIq, mTi, mGm, mGtRaw].every(Number.isFinite)) return null;
  if (mTi <= mIq + 3 || mGtRaw <= mGm + 3) return null;

  const maxShiftMean = Math.max(...list.map((s) => Number(s.avg || 0)));
  const mGt = Math.max(mGtRaw * 0.92, mGm + max * 0.14);
  const mGq = mGm + max * 0.1;
  const scale = clamp((mGt - mGq) / Math.max(3, mTi - mIq), 0.82, 1.28);
  const normalised = (raw) => clamp(scale * (Number(raw) - mIq) + maxShiftMean, 0, max);

  const normAvg = normalised(mIq);
  const deltas = [shift.median, shift.p90]
    .filter((v) => v != null && Number.isFinite(Number(v)))
    .map((v) => normalised(v) - Number(v));
  if (!deltas.length) return null;
  return {
    normAvg: Number(normAvg.toFixed(1)),
    deltaLow: Number(Math.min(...deltas).toFixed(1)),
    deltaHigh: Number(Math.max(...deltas).toFixed(1)),
    scale: Number(scale.toFixed(3)),
  };
}

/** Enrich raw RPC shifts with label, difficulty and normalisation estimate. */
export function enrichShifts(data) {
  const shifts = Array.isArray(data?.shifts) ? data.shifts : [];
  const overall = data?.overall || { n: 0, avg: null, median: null, top: null, shift_count: 0 };
  const maxMarks = data?.max_marks != null ? Number(data.max_marks) : null;
  return rankShifts(shifts.map((s) => ({
    ...s,
    ...parseShiftLabel(s.shift_key, s.exam_title),
    difficulty: shiftDifficulty({
      shiftAvg: s.avg,
      overallAvg: overall.avg,
      maxMarks,
      shiftN: s.n,
      shiftCount: overall.shift_count,
    }),
    normalisation: estimateShiftNormalisation({ shift: s, overall, shifts, maxMarks }),
  })));
}

/** Colour code used consistently on page, PDF and CSV legend.
 * Tough = rose/red, Moderate = amber, Easy = teal (not green, which is
 * reserved for FREE/correct), Early data = grey. */
export const DIFFICULTY_META = {
  tough: { label: 'Tough', hex: '#B42318', bg: '#FDECEC', meaning: 'Lowest average marks - hardest shift, biggest normalisation increase expected' },
  moderate: { label: 'Moderate', hex: '#B45309', bg: '#FEF3C7', meaning: 'Average close to overall - small normalisation change expected' },
  easy: { label: 'Easy', hex: '#0F766E', bg: '#E0F2F1', meaning: 'Highest average marks - easiest shift, little or no increase expected' },
  early: { label: 'Early data', hex: '#5B6570', bg: '#EEF1F4', meaning: 'Too few students yet for a firm label' },
};

/** Toughest first: lowest average first, date as tie-break. */
export function sortToughestFirst(shifts) {
  return [...(shifts || [])].sort((a, b) =>
    (Number(a.avg ?? Infinity) - Number(b.avg ?? Infinity)) ||
    String(a.sortKey || '').localeCompare(String(b.sortKey || '')));
}

/** Assign toughness rank (#1 = toughest) in place on enriched shifts. */
export function rankShifts(shifts) {
  sortToughestFirst(shifts).forEach((s, i) => { s.toughnessRank = i + 1; });
  return shifts;
}

export function formatDeltaRange(norm) {
  if (!norm) return '';
  const fmt = (v) => `${v > 0 ? '+' : ''}${Number(v).toFixed(1)}`;
  if (norm.deltaLow === norm.deltaHigh) return `${fmt(norm.deltaLow)} marks`;
  return `${fmt(norm.deltaLow)} to ${fmt(norm.deltaHigh)} marks`;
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

const METHODOLOGY =
  'Difficulty compares each shift average with the overall average: Easy is at least 3% of max marks above, Tough at least 3% below, otherwise Moderate. Shifts with fewer than 10 students (or a single shift so far) are marked Early data. The normalisation estimate uses the crowd TCS formula (scale clamped 0.82–1.28) on submitted scores and is shown only with at least 2 shifts, 5 students in the shift and 10 overall.';
const DISCLAIMER =
  'Estimate based on answer-key scores submitted by students on RailwayPrep. This is not the official RRB normalisation, cutoff or result, which are published only by your zone RRB. Figures change as more students submit.';

/** Shift table PDF (print window → Save as PDF). Client-side only. */
export function exportShiftAnalysisPdf({ examLabel, examPreset, data, shifts }) {
  if (typeof window === 'undefined' || !data) return false;
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const overall = data.overall || {};
  const rows = sortToughestFirst(shifts)
    .map((s, i) => `<tr>
      <td style="text-align:center;font-weight:800">#${s.toughnessRank ?? i + 1}</td>
      <td>${esc(s.label)}</td>
      <td style="text-align:right">${s.n}</td>
      <td style="text-align:right">${fmt(s.avg)}</td>
      <td style="text-align:right">${fmt(s.median)}</td>
      <td style="text-align:right">${fmt(s.top)}</td>
      <td style="text-align:right">${fmt(s.pct_above_60)}%</td>
      <td><span style="background:${DIFFICULTY_META[s.difficulty?.key]?.bg || '#EEF1F4'};color:${DIFFICULTY_META[s.difficulty?.key]?.hex || '#5B6570'};padding:2px 8px;border-radius:999px;font-weight:800">${esc(s.difficulty?.label || '')}</span></td>
      <td style="text-align:right">${s.normalisation ? fmt(s.normalisation.normAvg) : '—'}</td>
      <td style="text-align:right">${s.normalisation ? esc(formatDeltaRange(s.normalisation)) : 'Early data'}</td>
    </tr>`)
    .join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<title>${esc(examLabel)} Shift-wise Marks Analysis — RailwayPrep</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;color:#1C2733;margin:32px;font-size:13px;line-height:1.55}
  h1{color:#102A43;font-size:20px;margin:0 0 4px} h2{color:#102A43;font-size:15px;margin:22px 0 8px}
  .brand{color:#C24E0A;font-weight:800;letter-spacing:.04em;font-size:12px;text-transform:uppercase}
  table{width:100%;border-collapse:collapse;margin:6px 0} th,td{border:1px solid #DFE3E8;padding:6px 8px;text-align:left}
  th{background:#F5F8FC;color:#102A43} .note{color:#5B6570;font-size:12px}
</style></head><body>
<p class="brand">RailwayPrep — Shift-wise Marks Analysis</p>
<h1>${esc(examLabel)}</h1>
<p>Generated on ${today} · Based on ${overall.n ?? 0} student score(s) across ${overall.shift_count ?? 0} shift(s) submitted on RailwayPrep for this exam${data.max_marks ? ` · Max marks ${esc(data.max_marks)}` : ''}.<br/>
Overall average ${fmt(overall.avg)} · Median ${fmt(overall.median)} · Top score ${fmt(overall.top)}.</p>
<h2>Shift-wise average, difficulty and normalisation estimate</h2>
<p class="note">Order: toughest shift first (#1) to easiest last. Colour code: <strong style="color:#B42318">Tough = red</strong>, <strong style="color:#B45309">Moderate = amber</strong>, <strong style="color:#0F766E">Easy = teal</strong>, <strong style="color:#5B6570">Early data = grey</strong>. Lower average = tougher shift = bigger normalisation increase expected.</p>
<table><tr><th style="text-align:center">Rank</th><th>Shift</th><th style="text-align:right">Students</th><th style="text-align:right">Average</th><th style="text-align:right">Median</th><th style="text-align:right">Top</th><th style="text-align:right">Above 60%</th><th>Difficulty</th><th style="text-align:right">Est. normalised avg</th><th style="text-align:right">Expected change</th></tr>
${rows || '<tr><td colspan="10">No submitted scores yet for this exam.</td></tr>'}</table>
<h2>Methodology</h2>
<p class="note">${esc(METHODOLOGY)}</p>
<p class="note" style="margin-top:16px">${esc(DISCLAIMER)} RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Source: railwayprep.com/shift-wise-marks-analysis?exam=${esc(examPreset || '')}</p>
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

/** One-tap CSV of the shift table. No login needed. */
export function exportShiftAnalysisCsv({ examLabel, examPreset, data, shifts }) {
  if (typeof window === 'undefined' || !data) return false;
  const today = new Date().toISOString().slice(0, 10);
  const overall = data.overall || {};
  const lines = [];
  const row = (...cells) => lines.push(cells.map(csvCell).join(','));
  row('RailwayPrep — Shift-wise Marks Analysis');
  row('Exam', examLabel);
  row('Date', today);
  row('Students in sample', overall.n ?? 0);
  row('Shifts', overall.shift_count ?? 0);
  row('Max marks', data.max_marks ?? '');
  row('Overall average', overall.avg ?? '');
  row('Overall median', overall.median ?? '');
  row('Top score', overall.top ?? '');
  row('Order', 'Toughest shift first (#1 = toughest, lowest average marks) to easiest last');
  row('Colour code', 'Tough = red, Moderate = amber, Easy = teal, Early data = grey. Lower average = tougher shift = bigger normalisation increase expected.');
  row('Methodology', METHODOLOGY);
  row('Note', DISCLAIMER);
  row('');
  row('Toughness rank', 'Shift', 'Shift key', 'Students', 'Average', 'Median', 'P75', 'P90', 'Top', 'Top 10% average', 'Avg accuracy %', 'Above 50% %', 'Above 60% %', 'Above 70% %', 'Difficulty', 'Est. normalised average', 'Expected change low', 'Expected change high');
  sortToughestFirst(shifts).forEach((s, i) => row(
    s.toughnessRank ?? i + 1, s.label, s.shift_key, s.n, s.avg ?? '', s.median ?? '', s.p75 ?? '', s.p90 ?? '',
    s.top ?? '', s.top_avg ?? '', s.avg_accuracy ?? '',
    s.pct_above_50 ?? '', s.pct_above_60 ?? '', s.pct_above_70 ?? '',
    s.difficulty?.label || '',
    s.normalisation ? s.normalisation.normAvg : '',
    s.normalisation ? s.normalisation.deltaLow : '',
    s.normalisation ? s.normalisation.deltaHigh : '',
  ));

  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `railwayprep-shift-wise-marks-analysis-${examPreset}-${today}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
