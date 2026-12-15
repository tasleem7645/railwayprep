/**
 * RailwayPrep PRO — Printable A4 & Direct-Save Reasoning Mastery PDF Engine.
 * Android Chrome & Desktop safe (hidden iframe native Save-as-PDF + direct offline HTML download).
 */

function esc(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickStr(val, lang = 'hi') {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return lang === 'hi' ? val.hi || val.en || '' : val.en || val.hi || '';
}

function formatPrintText(raw = '') {
  return esc(String(raw ?? ''))
    .replace(/==([^=]+)==/g, '<mark class="hl">$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<span class="chip">$1</span>')
    .replace(/\n/g, '<br/>');
}

export function buildPrintableReasoningBookHtml(chapterData, options = {}) {
  const { langMode = 'hi', origin = typeof window !== 'undefined' ? window.location.origin : 'https://railwayprep.com' } = options;
  const isHi = langMode !== 'en';
  const cleanHost = origin.replace(/^https?:\/\//, '').replace(/\/$/, '');

  const quickHtml = (chapterData.quickRevision60Sec || [])
    .map(
      (c) => `<div class="quick-card">
        <div class="q-title">${esc(pickStr(c.title, langMode))}</div>
        <div>${formatPrintText(pickStr(c.points, langMode))}</div>
      </div>`
    )
    .join('');

  const flowHtml = chapterData.flowchart?.nodes?.length
    ? `<div class="sec">
        <h2>${isHi ? 'डिसीजन फ़्लोचार्ट व पैटर्न मैप' : 'Decision Flowchart & Pattern Map'}</h2>
        <div class="flow-grid">
          ${chapterData.flowchart.nodes
            .map(
              (n, i) => `<div class="flow-node">
                <div class="fn-step">${esc(n.step || `TYPE ${i + 1}`)}</div>
                <div><strong>${formatPrintText(pickStr(n.trigger, langMode))}</strong></div>
                <div>→ ${formatPrintText(pickStr(n.action, langMode))}</div>
                ${n.formulaChip ? `<div class="chip">${formatPrintText(pickStr(n.formulaChip, langMode))}</div>` : ''}
              </div>`
            )
            .join('')}
        </div>
      </div>`
    : '';

  const sectionsHtml = (chapterData.sections || [])
    .map(
      (sec) => `<div class="sec">
        <h2>${esc(sec.number || '')} • ${esc(pickStr(sec.title, langMode))}</h2>
        ${(sec.boardCards || [])
          .map(
            (card) => `<div class="card">
              <h3>${formatPrintText(pickStr(card.title, langMode))}</h3>
              ${card.formula ? `<div class="formula">${formatPrintText(pickStr(card.formula, langMode))}</div>` : ''}
              <ul>${(card.points || []).map((pt) => `<li>${formatPrintText(pickStr(pt, langMode))}</li>`).join('')}</ul>
              ${card.trap ? `<div class="trap">⚠️ ${formatPrintText(pickStr(card.trap, langMode))}</div>` : ''}
            </div>`
          )
          .join('')}
      </div>`
    )
    .join('');

  const tablesHtml = (chapterData.tables || [])
    .map(
      (tbl) => `<div class="sec">
        <h3>${esc(pickStr(tbl.title, langMode))}</h3>
        <table>
          <thead><tr>${(pickStr(tbl.headers, langMode) || []).map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${(tbl.rows || [])
              .map((row) => `<tr>${row.map((cell) => `<td>${formatPrintText(typeof cell === 'object' ? pickStr(cell, langMode) : cell)}</td>`).join('')}</tr>`)
              .join('')}
          </tbody>
        </table>
      </div>`
    )
    .join('');

  const pyqsHtml = (chapterData.pyqBank || [])
    .map(
      (q, i) => `<div class="q-item">
        <div class="q-meta">Q${i + 1} • ${esc(q.examTag || 'PYQ')}</div>
        <div class="q-text">${formatPrintText(pickStr(q.question, langMode))}</div>
        <div class="opts">${(pickStr(q.options, langMode) || [])
          .map((o, oi) => `<span class="opt ${oi === q.correctIndex ? 'corr' : ''}">${String.fromCharCode(65 + oi)}. ${formatPrintText(o)}</span>`)
          .join('')}</div>
        ${(q.solution?.methods || [])
          .map((m) => `<div class="sol"><strong>${esc(pickStr(m.label, langMode))}:</strong> ${formatPrintText(pickStr(m.steps, langMode))}</div>`)
          .join('')}
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="${langMode}">
<head>
<meta charset="utf-8" />
<title>${esc(pickStr(chapterData.title, langMode))} — RailwayPrep PRO</title>
<style>
  @page { size: A4; margin: 12mm; }
  body { font-family: system-ui, -apple-system, 'Noto Sans Devanagari', sans-serif; color: #0f172a; margin: 0; padding: 14px; font-size: 11.5px; line-height: 1.5; }
  .head { background: #181B22; color: #fff; padding: 14px 16px; border-radius: 10px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
  .brand { font-size: 13px; font-weight: 900; color: #FF8A3D; }
  h1 { font-size: 16px; margin: 3px 0; color: #fff; }
  h2 { font-size: 13px; color: #0f172a; border-left: 4px solid #EA580C; padding-left: 8px; margin: 14px 0 8px; }
  h3 { font-size: 12px; margin: 0 0 5px; color: #111827; }
  .quick-grid, .flow-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
  .quick-card, .flow-node, .card, .q-item { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; page-break-inside: avoid; margin-bottom: 8px; background: #fff; }
  .q-title, .fn-step { font-weight: 900; color: #EA580C; font-size: 11px; margin-bottom: 3px; }
  .formula { background: #FFF7ED; border: 1px solid #FED7AA; padding: 5px 8px; border-radius: 6px; font-weight: 800; margin: 4px 0; font-family: monospace; }
  .trap { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; padding: 4px 7px; border-radius: 6px; font-size: 10.5px; margin-top: 4px; font-weight: 700; }
  .chip { background: #EEF2F6; border: 1px solid #CBD5E1; padding: 1px 5px; border-radius: 4px; font-family: monospace; font-weight: 700; font-size: 10.5px; display: inline-block; }
  mark.hl { background: #FEF3C7; padding: 0 3px; border-radius: 3px; font-weight: 700; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 10.5px; }
  th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
  th { background: #F1F5F9; font-weight: 800; }
  ul { margin: 4px 0; padding-left: 16px; }
  .q-meta { font-size: 10px; font-weight: 900; color: #EA580C; }
  .q-text { font-weight: 700; margin: 3px 0; }
  .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin: 4px 0; }
  .opt { border: 1px solid #e2e8f0; border-radius: 4px; padding: 3px 6px; font-size: 10.5px; }
  .opt.corr { background: #ECFDF5; border-color: #16A34A; font-weight: 800; color: #166534; }
  .sol { background: #F8FAFC; border-left: 3px solid #16A34A; padding: 4px 7px; margin-top: 4px; font-size: 10.5px; }
  .foot { margin-top: 14px; border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 9.5px; color: #64748b; display: flex; justify-content: space-between; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">RAILWAYPREP PRO • REASONING MASTERY NOTES</div>
      <h1>${esc(pickStr(chapterData.title, langMode))}</h1>
    </div>
    <div style="text-align:right;font-size:10px;color:#cbd5e1;">
      <div>${esc(cleanHost)}</div>
      <div>Ch ${chapterData.chapterNumber} • Bilingual Smart Notes</div>
    </div>
  </div>
  <div class="quick-grid">${quickHtml}</div>
  ${flowHtml}
  ${sectionsHtml}
  ${tablesHtml}
  <h2>${isHi ? 'टाइप-वाइज सॉल्व्ड प्रश्न (2–3 प्रति टाइप)' : 'Type-Wise Solved Practice Questions'}</h2>
  ${pyqsHtml}
  <div class="foot"><span>RailwayPrep PRO (${esc(cleanHost)})</span><span>ALP • NTPC • Group D • JE • Technician</span></div>
</body>
</html>`;
}

export function buildAllChaptersQuickRevisionHtml(items = [], langMode = 'hi', origin = 'https://railwayprep.com') {
  const isHi = langMode !== 'en';
  const cleanHost = String(origin).replace(/^https?:\/\//, '').replace(/\/$/, '');
  return `<!doctype html>
<html lang="${langMode}">
<head>
<meta charset="utf-8" />
<title>RailwayPrep PRO — Complete Reasoning Formula & Concept Quick Revision (19 Chapters)</title>
<style>
  @page { size: A4; margin: 10mm; }
  body { font-family: system-ui, -apple-system, 'Noto Sans Devanagari', sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 10.5px; line-height: 1.42; }
  .head { background: #181B22; color: #fff; padding: 12px 14px; border-radius: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card { border: 1px solid #cbd5e1; border-radius: 7px; padding: 7px 9px; page-break-inside: avoid; background: #fff; }
  .ch { font-size: 11px; font-weight: 900; color: #EA580C; margin-bottom: 3px; }
  .fbox { background: #FFF7ED; border-left: 3px solid #EA580C; padding: 3px 6px; margin: 3px 0; font-family: monospace; font-weight: 700; }
  .trap { background: #FEF2F2; color: #991B1B; padding: 2px 5px; border-radius: 4px; font-size: 9.5px; font-weight: 700; margin-top: 3px; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <div style="color:#FF8A3D;font-weight:900;font-size:11px;">EXAM-EVE COMPLETE REVISION • ALP / NTPC / GROUP D / JE / TECH</div>
      <div style="font-size:15px;font-weight:900;">${isHi ? 'सभी 19 रीजनिंग अध्याय: सूत्र, नियम व ट्रिक्स मास्टर शीट' : 'All 19 Reasoning Chapters: Master Formula & Trick Revision Sheet'}</div>
    </div>
    <div style="font-size:10px;color:#cbd5e1;">${esc(cleanHost)}</div>
  </div>
  <div class="grid">
    ${items
      .map(
        (it) => `<div class="card">
          <div class="ch">Ch ${it.chapterNumber}: ${esc(pickStr(it.title, langMode))}</div>
          ${(it.formulas || []).map((f) => `<div class="fbox">${formatPrintText(pickStr(f, langMode))}</div>`).join('')}
          <div>${formatPrintText(pickStr(it.summary, langMode))}</div>
          ${it.trap ? `<div class="trap">⚠️ ${formatPrintText(pickStr(it.trap, langMode))}</div>` : ''}
        </div>`
      )
      .join('')}
  </div>
</body>
</html>`;
}

function triggerPrintHtml(html) {
  if (typeof document === 'undefined') return;
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {}
      setTimeout(() => {
        try {
          document.body.removeChild(iframe);
        } catch {}
      }, 2000);
    }, 300);
  }
}

function downloadHtmlFile(html, filename) {
  if (typeof document === 'undefined') return;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerReasoningSavePdfDialog(chapterData, options = {}) {
  triggerPrintHtml(buildPrintableReasoningBookHtml(chapterData, options));
}

export function downloadOfflineReasoningBooklet(chapterData, options = {}) {
  const html = buildPrintableReasoningBookHtml(chapterData, options);
  downloadHtmlFile(html, `RailwayPrep_Reasoning_Ch${chapterData.chapterNumber || 1}.html`);
}

export function triggerAllReasoningRevisionPrint(items, langMode = 'hi') {
  triggerPrintHtml(buildAllChaptersQuickRevisionHtml(items, langMode));
}

export function downloadAllReasoningRevisionHtml(items, langMode = 'hi') {
  downloadHtmlFile(buildAllChaptersQuickRevisionHtml(items, langMode), 'RailwayPrep_Reasoning_All19_QuickRevision.html');
}
