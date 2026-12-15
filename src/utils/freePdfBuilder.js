// Pure builder generating branded A4 printable HTML booklets for Free Notes & Formula PDF Hub
import { CHEATSHEETS_DATA } from '../data/cheatsheetsData.js';
import { RAILWAY_FLASHCARDS } from '../data/railwayFlashcardsData.js';
import { REASONING_QUICK_REVISION_ITEMS } from '../data/reasoning/reasoningCatalog.js';

export const FREE_PDF_PACKS = [
  {
    id: 'physics-a4',
    title: 'Railway Physics Complete Formulas & SI Units',
    titleHi: 'भौतिक विज्ञान संपूर्ण सूत्र व SI मात्रक (A4 Print Sheet)',
    badge: 'Physics • Most Downloaded',
    accent: 'cyan',
    topicCount: CHEATSHEETS_DATA.physics.length,
    description: 'Motion laws, Optics Mirror/Lens formulas, Ohm Law circuits, Work-Power-Energy & SI Units with exam tips.',
  },
  {
    id: 'chemistry-a4',
    title: 'Chemistry Common Names, pH, Reactions & Alloys',
    titleHi: 'रसायन सूत्र, pH मान, मिश्रधातु व अभिक्रियाएँ (A4 Sheet)',
    badge: 'Chemistry • Bilingual Tips',
    accent: 'amber',
    topicCount: CHEATSHEETS_DATA.chemistry.length,
    description: 'POP, Gypsum, Baking/Washing Soda, pH chart, Brass/Bronze/Solder alloys & Periodic trends.',
  },
  {
    id: 'maths-a4',
    title: 'Railway CBT Maths Rapid Formula & Shortcut Sheet',
    titleHi: 'गणित शॉर्ट-ट्रिक्स व प्रमुख सूत्र (A4 Revision Sheet)',
    badge: 'Maths • Time-Saver',
    accent: 'emerald',
    topicCount: CHEATSHEETS_DATA.maths.length,
    description: 'Percentage, Profit-Loss, SI-CI difference, Time-Work, Mensuration 2D/3D & Trigonometry identities.',
  },
  {
    id: 'gk-zones-cram',
    title: '18 Railway Zones HQ, Biology Vitamins & Constitution Articles',
    titleHi: '18 रेलवे ज़ोन मुख्यालय, विटामिन व संविधान अनुच्छेद (1-Page Cram)',
    badge: 'Static GK • Zones + Polity',
    accent: 'purple',
    topicCount: RAILWAY_FLASHCARDS.length,
    description: 'Complete all-in-one cram booklet combining Railway Zones HQ, Biology facts, Chemistry formulas & Polity Articles.',
  },
  {
    id: 'reasoning-alp-a4',
    title: 'Railway 19-Chapter Reasoning Exam-Eve Quick Revision Sheet',
    titleHi: 'रेलवे 19-अध्याय रीज़निंग संपूर्ण सूत्र व ट्रैप रिवीजन (A4 Sheet)',
    badge: 'Reasoning • All 19 Chapters',
    accent: 'orange',
    topicCount: REASONING_QUICK_REVISION_ITEMS.length,
    description: 'Bilingual rules, EJOTY/Opposite-27, Syllogism 100-50, Seating/Direction shortcuts, Critical Reasoning & trap alerts for ALP, NTPC, Group D, JE & Tech.',
  },
];

function esc(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Build standalone print-ready A4 HTML document with RailwayPrep PRO branding.
 */
export function buildFreePdfSheetHtml(packId) {
  const pack = FREE_PDF_PACKS.find((p) => p.id === packId) || FREE_PDF_PACKS[0];
  let sectionsHtml = '';

  if (pack.id === 'gk-zones-cram') {
    sectionsHtml = `
      <div class="grid">
        ${RAILWAY_FLASHCARDS.map(
          (c, idx) => `<div class="card">
            <div class="tag">#${idx + 1} • ${esc(c.category.toUpperCase())}</div>
            <div class="q">${esc(c.frontEn)} <span class="hi">(${esc(c.frontHi)})</span></div>
            <div class="ans">${esc(c.back)}</div>
            ${c.tip ? `<div class="tip">Tip: ${esc(c.tip)}</div>` : ''}
          </div>`
        ).join('')}
      </div>`;
  } else if (pack.id === 'reasoning-alp-a4') {
    sectionsHtml = REASONING_QUICK_REVISION_ITEMS.map(
      (item) => `<div class="topic">
        <h2>Ch ${esc(item.chapterNumber)}: ${esc(item.title?.en)} — ${esc(item.title?.hi)} <span class="hi">(${esc(item.pyqBadge)})</span></h2>
        ${(item.formulas || [])
          .map(
            (f) => `<div class="formula-row">
              <strong>Formula / Rule:</strong> <code>${esc(f.en)}</code>
              <div class="desc">${esc(f.hi)}</div>
            </div>`
          )
          .join('')}
        ${item.summary?.en ? `<div class="desc" style="margin-top:4px;"><strong>Concept:</strong> ${esc(item.summary.en)} (${esc(item.summary.hi)})</div>` : ''}
        ${item.trap?.en ? `<div class="tip">⚠ Trap Alert: ${esc(item.trap.en)} | ${esc(item.trap.hi)}</div>` : ''}
      </div>`
    ).join('');
  } else {
    const subjKey = pack.id.startsWith('physics')
      ? 'physics'
      : pack.id.startsWith('chemistry')
      ? 'chemistry'
      : 'maths';
    const items = CHEATSHEETS_DATA[subjKey] || [];
    sectionsHtml = items
      .map(
        (topic) => `<div class="topic">
          <h2>${esc(topic.topic)}</h2>
          ${(topic.formulas || [])
            .map(
              (f) => `<div class="formula-row">
                <strong>${esc(f.name)}:</strong> <code>${esc(f.formula)}</code>
                <div class="desc">${esc(f.desc)}</div>
              </div>`
            )
            .join('')}
          ${topic.examTip ? `<div class="tip">⚡ Exam Pro-Tip: ${esc(topic.examTip)}</div>` : ''}
        </div>`
      )
      .join('');
  }

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(pack.title)} — RailwayPrep PRO</title>
<style>
  @page { size: A4; margin: 12mm; }
  body { font-family: system-ui, -apple-system, 'Noto Sans Devanagari', sans-serif; color: #0f172a; margin: 0; padding: 18px; line-height: 1.45; font-size: 12px; }
  .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0d9488; padding-bottom: 10px; margin-bottom: 14px; }
  .brand { font-weight: 900; font-size: 16px; color: #0f766e; }
  .meta { font-size: 11px; color: #475569; text-align: right; }
  h1 { font-size: 18px; margin: 4px 0; color: #0f172a; }
  h2 { font-size: 13px; color: #0f766e; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin: 12px 0 6px; }
  .topic { page-break-inside: avoid; margin-bottom: 10px; }
  .formula-row { background: #f8fafc; border-left: 3px solid #14b8a6; padding: 5px 8px; margin: 4px 0; }
  code { font-family: ui-monospace, monospace; font-weight: 700; color: #0f172a; background: #e2e8f0; padding: 1px 4px; border-radius: 4px; }
  .desc { font-size: 11px; color: #475569; margin-top: 2px; }
  .tip { font-size: 11px; color: #92400e; background: #fef3c7; padding: 4px 8px; border-radius: 4px; margin-top: 4px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 9px; page-break-inside: avoid; }
  .tag { font-size: 9px; font-weight: 800; color: #0f766e; }
  .q { font-weight: 700; margin: 2px 0; }
  .hi { font-weight: 500; color: #334155; }
  .ans { font-weight: 800; color: #047857; }
  .footer { margin-top: 16px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
  .no-print { margin-bottom: 12px; display: flex; gap: 8px; }
  .btn { background: #0d9488; color: #fff; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="no-print">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="header">
    <div>
      <div class="brand">RailwayPrep PRO — Free Study Sheet</div>
      <h1>${esc(pack.title)}</h1>
      <div style="font-size:11px;color:#475569;">${esc(pack.titleHi)}</div>
    </div>
    <div class="meta">
      <div><strong>https://railwayprep.com/free-pdfs</strong></div>
      <div>Telegram: @RailwayPrep_Official</div>
    </div>
  </div>
  ${sectionsHtml}
  <div class="footer">
    <span>Downloaded Free from RailwayPrep PRO (3,110+ Bilingual RRB CBT Mocks)</span>
    <span>Share with Friends: https://railwayprep.com/free-pdfs</span>
  </div>
</body>
</html>`;
}
