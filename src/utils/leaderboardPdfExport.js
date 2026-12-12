// Printable leaderboard PDF (browser print dialog -> Save as PDF), same
// pattern as answerKeyPdfExport. Real RPC rows only — the caller must not
// pass sample/demo rows; this helper refuses rows flagged as sample.

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function exportLeaderboardPdf({ rows = [], scopeLabel = 'All India', periodLabel = 'This Week' } = {}) {
  if (typeof window === 'undefined') return false;
  const realRows = (Array.isArray(rows) ? rows : []).filter((r) => r && !r.isSample);
  if (realRows.length === 0) return false;

  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const bodyRows = realRows
    .map(
      (r) => `
      <tr>
        <td style="text-align:center;font-weight:800;color:#102A43">${esc(r.rank)}</td>
        <td><strong>${esc(r.passType?.vip ? '♛ ' : '')}${esc(r.name)}</strong></td>
        <td>${esc(r.passType?.label || 'Free')}</td>
        <td>${esc(r.sub || '—')}</td>
        <td style="text-align:center">${r.accuracy != null ? `${Number(r.accuracy).toFixed(1)}%` : '—'}</td>
        <td style="text-align:center">${r.attempts != null ? esc(r.attempts) : '—'}</td>
        <td style="text-align:right;font-weight:800;color:#C24E0A">${esc(r.scoreDisplay || '—')}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>RailwayPrep Leaderboard — ${esc(scopeLabel)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #1C2733; margin: 28px; font-size: 12.5px; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #C24E0A; padding-bottom: 12px; margin-bottom: 16px; }
  .brand { font-size: 22px; font-weight: 800; color: #102A43; }
  .brand span { color: #C24E0A; }
  h1 { font-size: 17px; color: #102A43; margin: 0 0 4px; }
  .sub { color: #5B6570; margin: 0 0 14px; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; background: #F2F6FA; color: #102A43; padding: 8px; border-bottom: 2px solid #DCE6F0; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
  td { padding: 8px; border-bottom: 1px solid #E7EDF3; }
  .ftr { margin-top: 18px; border-top: 1px solid #DFE3E8; padding-top: 8px; font-size: 10.5px; color: #5B6570; }
  @media print { body { margin: 12mm; } }
</style>
</head>
<body>
  <div class="hdr">
    <div>
      <div class="brand">Railway<span>Prep</span> PRO</div>
      <div style="color:#5B6570;">Leaderboard · ${esc(scopeLabel)} · ${esc(periodLabel)}</div>
    </div>
    <div style="text-align:right;">
      <strong>railwayprep.com</strong><br/>${esc(today)}
    </div>
  </div>

  <h1>${esc(scopeLabel)} Leaderboard</h1>
  <p class="sub">Ranked by best mock test score (${esc(periodLabel.toLowerCase())}). Every student who attempts a test is included automatically; students can hide their name from their dashboard. Pass badges are visual recognition only; rank is by score.</p>

  <table>
    <thead>
      <tr>
        <th style="text-align:center">Rank</th>
        <th>Student</th>
        <th>Pass Type</th>
        <th>Target Exam</th>
        <th style="text-align:center">Accuracy</th>
        <th style="text-align:center">Tests</th>
        <th style="text-align:right">Best Score</th>
      </tr>
    </thead>
    <tbody>${bodyRows}</tbody>
  </table>

  <div class="ftr">
    Source: recorded mock test attempts at https://railwayprep.com/leaderboard (generated ${esc(today)}).
    RailwayPrep is an independent preparation platform and is not affiliated with the Railway Recruitment Boards.
    Ranks reflect practice-test performance on RailwayPrep, not official RRB merit.
  </div>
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
