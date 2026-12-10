// Generates a clean, clutter-free printable A4 Response Sheet Scorecard & Wrong-Questions Audit PDF
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants.js';

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportAnswerKeyCleanPdf({ result, rankReport, category = 'UR' }) {
  if (typeof window === 'undefined' || !result) return false;

  const sectionsHtml = (result.sections || [])
    .map(
      (s) => `
      <tr>
        <td><strong>${esc(s.name)}</strong></td>
        <td style="text-align:center">${s.total}</td>
        <td style="text-align:center;color:#047857;font-weight:700">${s.correct}${s.bonus > 0 ? `+${s.bonus}` : ''}</td>
        <td style="text-align:center;color:#be123c;font-weight:700">${s.wrong}</td>
        <td style="text-align:center">${s.unattempted}</td>
        <td style="text-align:center">${s.accuracy}%</td>
        <td style="text-align:right;font-weight:800">${s.rawScore}</td>
      </tr>`
    )
    .join('');

  const wrongAndBonus = (result.questions || []).filter((q) => q.status === 'wrong' || q.status === 'bonus');
  const auditRowsHtml = (wrongAndBonus.length ? wrongAndBonus : result.questions || [])
    .slice(0, 120)
    .map(
      (q) => `
      <div class="qbox">
        <div class="qmeta">
          <span class="badge">Q.${q.qNo}</span>
          <span class="badge">${esc(q.section)}</span>
          <span class="badge">${esc(q.status.toUpperCase())}</span>
          <span class="qid">Question ID: ${esc(q.id)}</span>
          <span class="ans">Chosen: <b>${q.chosenOption || '--'}</b> | Official Right: <b>${q.correctOption || 'Bonus'}</b></span>
        </div>
        <div class="qstem">${esc(q.fullQuestion || q.snippet || '')}</div>
        ${
          Array.isArray(q.questionImages) && q.questionImages.length > 0
            ? `<div style="margin:6px 0">${q.questionImages
                .slice(0, 3)
                .map((src) => `<img src="${esc(src)}" style="max-height:70px;margin-right:6px;border:1px solid #cbd5e1;padding:2px;border-radius:4px;" />`)
                .join('')}</div>`
            : ''
        }
        ${
          Array.isArray(q.options) && q.options.length > 0
            ? `<ol class="opts">${q.options
                .map((op, i) => {
                  const isR = q.correctOption === i + 1;
                  const isC = q.chosenOption === i + 1;
                  const opImg = q.optionImages?.[i]
                    ? `<img src="${esc(q.optionImages[i])}" style="max-height:28px;vertical-align:middle;margin-left:4px;" />`
                    : '';
                  return `<li class="${isR ? 'right' : isC ? 'wrong' : ''}">${esc(op)}${opImg}${isR ? ' ✓ (Official)' : isC ? ' ✗ (Your Pick)' : ''}</li>`;
                })
                .join('')}</ol>`
            : ''
        }
      </div>`
    )
    .join('');

  const normScore = rankReport?.normEst?.normalizedScore ?? result.rawScore;
  const zoneLine = rankReport
    ? `${esc(rankReport.cutoffBenchmark?.zone?.name || 'All-India')} (${esc(category)} Cutoff Benchmark: ${rankReport.threshold})`
    : '';

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(result.examTitle)} — RailwayPrep PRO Scorecard</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.45; font-size: 12px; }
  .hdr { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #0d9488; padding-bottom:10px; margin-bottom:14px; }
  .brand { font-size:18px; font-weight:900; color:#0f172a; }
  .brand span { color:#0d9488; }
  .meta-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; background:#f8fafc; border:1px solid #cbd5e1; padding:10px; border-radius:8px; margin-bottom:14px; font-size:11px; }
  .kpi-row { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:14px; }
  .kpi { border:1px solid #cbd5e1; border-radius:8px; padding:10px; text-align:center; background:#fff; }
  .kpi .v { font-size:20px; font-weight:900; color:#0f172a; }
  .kpi .l { font-size:10px; text-transform:uppercase; color:#64748b; font-weight:700; }
  table { width:100%; border-collapse:collapse; margin-bottom:16px; }
  th, td { border:1px solid #cbd5e1; padding:6px 8px; }
  th { background:#0f172a; color:#fff; font-size:11px; }
  .qbox { break-inside:avoid; border:1px solid #cbd5e1; border-radius:8px; padding:9px 11px; margin-bottom:9px; background:#fff; }
  .qmeta { display:flex; flex-wrap:wrap; gap:6px; font-size:10px; margin-bottom:5px; align-items:center; }
  .badge { background:#e2e8f0; padding:2px 6px; border-radius:4px; font-weight:700; }
  .qid { font-family:monospace; color:#0369a1; font-weight:700; }
  .ans { margin-left:auto; }
  .qstem { font-weight:700; margin-bottom:4px; }
  .opts { margin:4px 0 0 18px; padding:0; }
  .opts li.right { color:#047857; font-weight:700; }
  .opts li.wrong { color:#be123c; text-decoration:line-through; }
  .ftr { margin-top:16px; border-top:1px solid #cbd5e1; padding-top:8px; font-size:10px; color:#475569; text-align:center; }
</style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">RailwayPrep <span>PRO</span> • Official Answer Key Report</div>
      <div style="font-size:11px;color:#475569;">${esc(result.examTitle)}</div>
    </div>
    <div style="text-align:right;font-size:11px;">
      <strong>railwayprep.com</strong><br/>Live TCS CBT Practice &amp; PYQ Portal
    </div>
  </div>

  <div class="meta-grid">
    <div><strong>Roll No:</strong> ${esc(result.rollNumber || 'N/A')}</div>
    <div><strong>Date:</strong> ${esc(result.shiftDate || 'N/A')}</div>
    <div><strong>Shift:</strong> ${esc(result.shiftTime || 'N/A')}</div>
    <div><strong>Centre:</strong> ${esc(result.venue || 'Private')}</div>
  </div>

  <div class="kpi-row">
    <div class="kpi"><div class="l">Raw Marks</div><div class="v">${result.rawScore} / ${result.totalQuestions}</div></div>
    <div class="kpi"><div class="l">Norm. Estimate</div><div class="v">${normScore}</div></div>
    <div class="kpi"><div class="l">Accuracy</div><div class="v">${result.accuracy}%</div></div>
    <div class="kpi"><div class="l">R / W / NA</div><div class="v">${result.correct} / ${result.wrong} / ${result.unattempted}</div></div>
  </div>

  ${zoneLine ? `<p style="margin:0 0 12px;font-size:11px;"><strong>Zone Calibration:</strong> ${zoneLine}</p>` : ''}

  ${
    sectionsHtml
      ? `<table>
          <thead><tr><th>Section</th><th>Total</th><th>Right</th><th>Wrong</th><th>Skipped</th><th>Acc%</th><th>Net Marks</th></tr></thead>
          <tbody>
            ${sectionsHtml}
            <tr style="background:#fef3c7;font-weight:900">
              <td>Total Overall</td>
              <td style="text-align:center">${result.totalQuestions}</td>
              <td style="text-align:center">${result.correct}${result.bonus > 0 ? `+${result.bonus}` : ''}</td>
              <td style="text-align:center">${result.wrong}</td>
              <td style="text-align:center">${result.unattempted}</td>
              <td style="text-align:center">${result.accuracy}%</td>
              <td style="text-align:right">${result.rawScore}</td>
            </tr>
          </tbody>
        </table>`
      : ''
  }

  ${
    auditRowsHtml
      ? `<h3 style="margin:12px 0 8px;">${wrongAndBonus.length ? `Wrong &amp; Bonus Questions Revision Audit (${wrongAndBonus.length})` : 'Response Sheet Questions'}</h3>${auditRowsHtml}`
      : ''
  }

  <div class="ftr">Generated on https://railwayprep.com/tools/rrb-answer-key-calculator • Practice ${PYQ_COUNT_LABEL} Official Railway PYQs &amp; ${TEST_COUNT_LABEL} CBT Mock Tests Free</div>
  <script>window.onload = function() { setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=900,height=750');
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
