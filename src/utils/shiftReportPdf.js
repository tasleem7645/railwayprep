/**
 * Direct-download PDF for the Shift-wise Marks Analysis report.
 *
 * No PDF library is bundled (speed rule), so this writes a small,
 * valid PDF 1.4 document by hand: cover/summary first page, then a
 * paginated table with EVERY shift (exams run 40-50+ shifts), repeated
 * table header, footer with page numbers, methodology + disclaimer.
 * Text is WinAnsi-safe (non-ASCII is transliterated) so the built-in
 * Helvetica renders correctly everywhere.
 */

const PAGE_W = 595.28; // A4 portrait, points
const PAGE_H = 841.89;
const MARGIN = 40;
const CONTENT_W = PAGE_W - MARGIN * 2;

const NAVY = [0.063, 0.165, 0.263]; // #102A43
const ORANGE = [0.761, 0.306, 0.039]; // #C24E0A
const GREY = [0.357, 0.396, 0.439]; // #5B6570
const LIGHT_BG = [0.961, 0.973, 0.988]; // #F5F8FC
const BORDER = [0.886, 0.918, 0.949]; // #E3EAF2
const TEAL = [0.059, 0.463, 0.431]; // Easy
const RED = [0.706, 0.137, 0.094]; // Tough
const AMBER = [0.706, 0.325, 0.035]; // Moderate #B45309
const GREEN_DARK = [0.078, 0.325, 0.176]; // positive change
const DIFF_BG = {
  tough: [0.992, 0.925, 0.925], moderate: [0.996, 0.953, 0.780],
  easy: [0.878, 0.949, 0.945], early: [0.933, 0.945, 0.957],
};

function ascii(str = '') {
  return String(str ?? '')
    .replace(/—|–/g, '-')
    .replace(/·/g, '|')
    .replace(/₹/g, 'Rs.')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/[^\x20-\x7E]/g, '');
}

function escPdf(str = '') {
  return ascii(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

const fmt = (v, d = 1) =>
  v === null || v === undefined || !Number.isFinite(Number(v)) ? '-' : Number(v).toFixed(d);

/** Rough Helvetica text width estimate (points) for wrapping/alignment. */
function textWidth(str, size, bold = false) {
  return ascii(str).length * size * (bold ? 0.56 : 0.52);
}

function wrapText(str, size, maxWidth, bold = false) {
  const words = ascii(str).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next, size, bold) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

class PdfPage {
  constructor() {
    this.ops = [];
  }
  color([r, g, b], stroke = false) {
    this.ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} ${stroke ? 'RG' : 'rg'}`);
  }
  rect(x, yTop, w, h, fill) {
    if (fill) this.color(fill);
    this.ops.push(`${x.toFixed(1)} ${(PAGE_H - yTop - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
  }
  line(x1, yTop, x2, color = BORDER, width = 0.7) {
    this.color(color, true);
    this.ops.push(`${width} w ${x1.toFixed(1)} ${(PAGE_H - yTop).toFixed(1)} m ${x2.toFixed(1)} ${(PAGE_H - yTop).toFixed(1)} l S`);
  }
  text(str, x, yTop, { size = 10, bold = false, color = NAVY, align = 'left' } = {}) {
    const s = ascii(str);
    let tx = x;
    if (align === 'right') tx = x - textWidth(s, size, bold);
    if (align === 'center') tx = x - textWidth(s, size, bold) / 2;
    this.color(color);
    this.ops.push(
      `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${tx.toFixed(1)} ${(PAGE_H - yTop - size).toFixed(1)} Td (${escPdf(s)}) Tj ET`,
    );
  }
  wrapped(str, x, yTop, maxWidth, { size = 9.5, leading = 13.5, bold = false, color = GREY } = {}) {
    const lines = wrapText(str, size, maxWidth, bold);
    lines.forEach((line, i) => this.text(line, x, yTop + i * leading, { size, bold, color }));
    return yTop + lines.length * leading;
  }
  stream() {
    return this.ops.join('\n');
  }
}

function buildPdf(pages) {
  const objects = [];
  const add = (body) => {
    objects.push(body);
    return objects.length; // 1-based object number
  };
  // 1 catalog, 2 pages, 3 font regular, 4 font bold; page/content pairs after.
  const pageObjNums = pages.map((_, i) => 5 + i * 2);
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add(`<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  pages.forEach((page, i) => {
    const contentNum = 6 + i * 2;
    add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>`,
    );
    const stream = page.stream();
    add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`;
  return pdf;
}

const COLUMNS = [
  { key: 'rank', title: 'Rank', width: 34, align: 'center' },
  { key: 'label', title: 'Shift', width: 104, align: 'left' },
  { key: 'n', title: 'Students', width: 44, align: 'right' },
  { key: 'avg', title: 'Average', width: 48, align: 'right' },
  { key: 'median', title: 'Median', width: 44, align: 'right' },
  { key: 'top', title: 'Top', width: 36, align: 'right' },
  { key: 'difficulty', title: 'Difficulty', width: 60, align: 'left' },
  { key: 'normAvg', title: 'Normalised', width: 54, align: 'right' },
  { key: 'change', title: 'Change', width: 91, align: 'right' },
];

function difficultyColor(key) {
  if (key === 'easy') return TEAL;
  if (key === 'tough') return RED;
  if (key === 'moderate') return AMBER;
  return GREY;
}

function footer(page, pageNo, totalPages, examLabel) {
  page.line(MARGIN, PAGE_H - 34, PAGE_W - MARGIN);
  page.text(`RailwayPrep | ${examLabel} | Shift-wise Marks Analysis`, MARGIN, PAGE_H - 30, { size: 8, color: GREY });
  page.text(`Page ${pageNo} of ${totalPages}`, PAGE_W - MARGIN, PAGE_H - 30, { size: 8, color: GREY, align: 'right' });
}

function tableHeader(page, y) {
  page.rect(MARGIN, y, CONTENT_W, 20, NAVY);
  let x = MARGIN;
  for (const col of COLUMNS) {
    page.text(col.title, col.align === 'right' ? x + col.width - 5 : x + 5, y + 5, {
      size: 8.5, bold: true, color: [1, 1, 1], align: col.align === 'right' ? 'right' : 'left',
    });
    x += col.width;
  }
  return y + 20;
}

function deltaText(norm) {
  if (!norm) return 'Early';
  const f = (v) => `${v > 0 ? '+' : ''}${Number(v).toFixed(1)}`;
  return norm.deltaLow === norm.deltaHigh ? f(norm.deltaLow) : `${f(norm.deltaLow)} to ${f(norm.deltaHigh)}`;
}

/**
 * Build the report PDF string. Exported for tests (50-shift check).
 * shifts: enriched shifts from enrichShifts() (label/difficulty/normalisation).
 */
export function buildShiftReportPdf({ examLabel, data, shifts, dateLabel }) {
  const overall = data?.overall || {};
  const list = [...(Array.isArray(shifts) ? shifts : [])].sort((a, b) =>
    (Number(a.avg ?? Infinity) - Number(b.avg ?? Infinity)) ||
    String(a.sortKey || '').localeCompare(String(b.sortKey || '')));
  list.forEach((s, i) => { s.toughnessRank = s.toughnessRank ?? i + 1; });
  const firm = list.filter((s) => s.difficulty?.key !== 'early');
  const easiest = firm.length >= 2 ? [...firm].sort((a, b) => Number(b.avg) - Number(a.avg))[0] : null;
  const toughest = firm.length >= 2 ? [...firm].sort((a, b) => Number(a.avg) - Number(b.avg))[0] : null;
  const today = dateLabel || new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  const pages = [];
  let page = new PdfPage();
  pages.push(page);

  // ---- Cover / summary (page 1 top) ----
  page.rect(0, 0, PAGE_W, 108, NAVY);
  page.rect(0, 108, PAGE_W, 5, ORANGE);
  page.text('RAILWAYPREP', MARGIN, 26, { size: 11, bold: true, color: [1, 1, 1] });
  page.text('Shift-wise Marks Analysis Report', MARGIN, 44, { size: 21, bold: true, color: [1, 1, 1] });
  page.text(examLabel, MARGIN, 74, { size: 12.5, color: [0.82, 0.88, 0.94] });
  page.text(`Generated on ${today} | railwayprep.com`, PAGE_W - MARGIN, 86, { size: 8.5, color: [0.82, 0.88, 0.94], align: 'right' });

  let y = 132;
  const stats = [
    ['Total shifts', `${overall.shift_count ?? list.length}`],
    ['Students checked', `${overall.n ?? 0}`],
    ['Overall average', fmt(overall.avg)],
    ['Top score', fmt(overall.top)],
  ];
  const statW = (CONTENT_W - 18) / 4;
  stats.forEach(([label, value], i) => {
    const x = MARGIN + i * (statW + 6);
    page.rect(x, y, statW, 52, LIGHT_BG);
    page.text(label.toUpperCase(), x + 8, y + 8, { size: 7.5, bold: true, color: GREY });
    page.text(value, x + 8, y + 22, { size: 17, bold: true, color: NAVY });
  });
  y += 66;

  if (easiest && toughest && easiest.shift_key !== toughest.shift_key) {
    const half = (CONTENT_W - 8) / 2;
    page.rect(MARGIN, y, half, 44, [0.878, 0.949, 0.945]);
    page.text('EASIEST SHIFT SO FAR', MARGIN + 10, y + 8, { size: 8, bold: true, color: TEAL });
    page.wrapped(`${easiest.label} - average ${fmt(easiest.avg)} (${easiest.n} students)`, MARGIN + 10, y + 21, half - 20, { size: 9.5, leading: 12, color: NAVY });
    page.rect(MARGIN + half + 8, y, half, 44, [0.992, 0.925, 0.925]);
    page.text('TOUGHEST SHIFT SO FAR', MARGIN + half + 18, y + 8, { size: 8, bold: true, color: RED });
    page.wrapped(`${toughest.label} - average ${fmt(toughest.avg)} (${toughest.n} students)`, MARGIN + half + 18, y + 21, half - 20, { size: 9.5, leading: 12, color: NAVY });
    y += 58;
  }

  y = page.wrapped(
    `This report covers all ${list.length} shift(s) with submitted answer-key scores for ${examLabel}. ` +
      'Average, median and top score per shift, Easy / Moderate / Tough difficulty, and the estimated ' +
      'marks change after normalisation. Sample size (students) is shown for every shift.',
    MARGIN, y, CONTENT_W, { size: 9.5, leading: 13.5, color: GREY },
  ) + 10;

  // Colour-code legend
  const legend = [['tough', 'Tough = red'], ['moderate', 'Moderate = amber'], ['easy', 'Easy = teal'], ['early', 'Early data = grey']];
  let lx = MARGIN;
  legend.forEach(([key, label]) => {
    page.rect(lx, y, 10, 10, DIFF_BG[key]);
    page.text(label, lx + 14, y + 1, { size: 8.5, bold: true, color: difficultyColor(key) });
    lx += 14 + textWidth(label, 8.5, true) + 16;
  });
  y += 16;
  y = page.wrapped('Order: toughest shift first (#1, lowest average marks) to easiest last. A tougher shift is expected to gain more marks in normalisation (green +); an easy shift gains little or none (red -).',
    MARGIN, y, CONTENT_W, { size: 9, leading: 12.5, color: GREY }) + 8;
  page.text(`All shifts (${list.length}) - toughest to easiest`, MARGIN, y, { size: 13, bold: true, color: NAVY });
  y += 20;
  y = tableHeader(page, y);

  const ROW_H = 17;
  const BOTTOM = PAGE_H - 52;
  list.forEach((s, idx) => {
    if (y + ROW_H > BOTTOM) {
      page = new PdfPage();
      pages.push(page);
      y = 44;
      page.text(`${examLabel} - all shifts (continued)`, MARGIN, y - 18, { size: 10, bold: true, color: NAVY });
      y = tableHeader(page, y);
    }
    if (idx % 2 === 1) page.rect(MARGIN, y, CONTENT_W, ROW_H, LIGHT_BG);
    const values = {
      rank: `#${s.toughnessRank ?? idx + 1}`,
      label: s.label,
      n: `${s.n}`,
      avg: fmt(s.avg),
      median: fmt(s.median),
      top: fmt(s.top),
      difficulty: s.difficulty?.label || '',
      normAvg: s.normalisation ? fmt(s.normalisation.normAvg) : '-',
      change: deltaText(s.normalisation),
    };
    let x = MARGIN;
    for (const col of COLUMNS) {
      const isDiff = col.key === 'difficulty';
      if (isDiff) page.rect(x + 2, y + 2.5, col.width - 6, 12, DIFF_BG[s.difficulty?.key] || DIFF_BG.early);
      if (col.key === 'rank') page.rect(x + 3, y + 2.5, col.width - 6, 12, DIFF_BG[s.difficulty?.key] || DIFF_BG.early);
      const changeColor = s.normalisation
        ? (s.normalisation.deltaHigh > 0 ? GREEN_DARK : s.normalisation.deltaLow < 0 ? RED : AMBER)
        : GREY;
      page.text(values[col.key],
        col.align === 'right' ? x + col.width - 5 : col.align === 'center' ? x + col.width / 2 : x + 5,
        y + 4.5, {
          size: 8.5,
          bold: col.key === 'avg' || isDiff || col.key === 'rank' || col.key === 'change',
          color: isDiff || col.key === 'rank' || col.key === 'avg'
            ? difficultyColor(s.difficulty?.key)
            : col.key === 'change' ? changeColor : NAVY,
          align: col.align === 'right' ? 'right' : col.align === 'center' ? 'center' : 'left',
        });
      x += col.width;
    }
    page.line(MARGIN, y + ROW_H, MARGIN + CONTENT_W);
    y += ROW_H;
  });
  if (!list.length) {
    page.text('No submitted scores yet for this exam.', MARGIN, y + 6, { size: 10, color: GREY });
    y += 24;
  }

  // ---- Methodology + disclaimer (flows to a new page if needed) ----
  const notes = [
    ['Methodology',
      'Difficulty compares each shift average with the overall average: Easy is at least 3% of max marks above, ' +
      'Tough at least 3% below, otherwise Moderate. Shifts with fewer than 10 students (or a single shift so far) ' +
      'are marked Early data. The normalisation estimate uses the crowd TCS formula (scale clamped 0.82-1.28) on ' +
      'submitted scores and is shown only with at least 2 shifts, 5 students in the shift and 10 overall. ' +
      'Change = estimated normalised marks minus raw marks, range from shift median to p90.'],
    ['Disclaimer',
      'Estimate based on answer-key scores submitted by students on RailwayPrep. This is not the official RRB ' +
      'normalisation, cutoff or result, which are published only by your zone RRB. Figures change as more students ' +
      'submit. RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the ' +
      'Railway Recruitment Boards. Source: railwayprep.com/shift-wise-marks-analysis'],
  ];
  for (const [title, body] of notes) {
    const needed = 18 + wrapText(body, 9, CONTENT_W).length * 12.5 + 8;
    if (y + needed > BOTTOM) {
      page = new PdfPage();
      pages.push(page);
      y = 44;
    }
    y += 14;
    page.text(title, MARGIN, y, { size: 11.5, bold: true, color: NAVY });
    y = page.wrapped(body, MARGIN, y + 16, CONTENT_W, { size: 9, leading: 12.5, color: GREY }) + 4;
  }

  pages.forEach((p, i) => footer(p, i + 1, pages.length, examLabel));
  return { pdf: buildPdf(pages), pageCount: pages.length };
}

/** Shared low-level PDF primitives for other direct-download reports. */
export const PDF_PRIMITIVES = { PdfPage, buildPdf, PAGE_W, PAGE_H, MARGIN, CONTENT_W, NAVY, ORANGE, GREY, LIGHT_BG, BORDER, TEAL, RED, AMBER };

/** One-tap direct PDF download (no print dialog, no login). */
export function downloadShiftReportPdf({ examLabel, examPreset, data, shifts }) {
  if (typeof window === 'undefined' || !data) return false;
  const { pdf } = buildShiftReportPdf({ examLabel, data, shifts });
  const today = new Date().toISOString().slice(0, 10);
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `railwayprep-shift-wise-marks-analysis-${examPreset}-${today}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
