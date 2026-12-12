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

import { CanvasPdfPage, buildCanvasPdfBlob, ensurePdfFonts, pdfLabel, pdfLanguageFileTag, downloadBlob } from './bilingualPdf.js';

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
  measure(str, size, bold = false) {
    return textWidth(str, size, bold);
  }
  wrapLines(str, size, maxWidth, bold = false) {
    return wrapText(str, size, maxWidth, bold);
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
  { key: 'rank', width: 34, align: 'center' },
  { key: 'label', width: 104, align: 'left' },
  { key: 'n', width: 44, align: 'right' },
  { key: 'avg', width: 48, align: 'right' },
  { key: 'median', width: 44, align: 'right' },
  { key: 'top', width: 36, align: 'right' },
  { key: 'difficulty', width: 60, align: 'left' },
  { key: 'normAvg', width: 54, align: 'right' },
  { key: 'change', width: 91, align: 'right' },
];

/** Report chrome labels per PDF language (en / hi / both). */
function shiftLabels(language) {
  const L = (en, hi) => pdfLabel(language, en, hi);
  return {
    title: L('Shift-wise Marks Analysis Report', 'शिफ्ट-वार अंक विश्लेषण रिपोर्ट'),
    generated: (today) => L(`Generated on ${today} | railwayprep.com`, `${today} को तैयार | railwayprep.com`),
    stats: [
      L('Total shifts', 'कुल शिफ्ट'), L('Students checked', 'जाँच करने वाले छात्र'),
      L('Overall average', 'कुल औसत'), L('Top score', 'सर्वोच्च अंक'),
    ],
    easiest: L('EASIEST SHIFT SO FAR', 'अब तक की सबसे आसान शिफ्ट'),
    toughest: L('TOUGHEST SHIFT SO FAR', 'अब तक की सबसे कठिन शिफ्ट'),
    avgStudents: (avg, n) => L(`average ${avg} (${n} students)`, `औसत ${avg} (${n} छात्र)`),
    intro: (count, exam) => L(
      `This report covers all ${count} shift(s) with submitted answer-key scores for ${exam}. Average, median and top score per shift, Easy / Moderate / Tough difficulty, and the estimated marks change after normalisation. Sample size (students) is shown for every shift.`,
      `इस रिपोर्ट में ${exam} की सभी ${count} शिफ्ट शामिल हैं जिनके अंक जमा हुए हैं। हर शिफ्ट का औसत, माध्यिका और सर्वोच्च अंक, आसान / मध्यम / कठिन स्तर, और सामान्यीकरण (normalisation) के बाद अंकों में अनुमानित बदलाव। हर शिफ्ट के साथ छात्रों की संख्या दी गई है।`),
    legend: [
      ['tough', L('Tough = red', 'कठिन = लाल')], ['moderate', L('Moderate = amber', 'मध्यम = पीला')],
      ['easy', L('Easy = teal', 'आसान = हरा')], ['early', L('Early data = grey', 'प्रारंभिक डेटा = स्लेटी')],
    ],
    orderNote: L(
      'Order: toughest shift first (#1, lowest average marks) to easiest last. A tougher shift is expected to gain more marks in normalisation (green +); an easy shift gains little or none (red -).',
      'क्रम: सबसे कठिन शिफ्ट पहले (#1, सबसे कम औसत अंक), सबसे आसान आखिर में। कठिन शिफ्ट को सामान्यीकरण में ज़्यादा अंक मिलने की उम्मीद है (हरा +); आसान शिफ्ट को कम या बिल्कुल नहीं (लाल -)।'),
    allShifts: (count) => L(`All shifts (${count}) - toughest to easiest`, `सभी शिफ्ट (${count}) - कठिन से आसान`),
    continued: (exam) => L(`${exam} - all shifts (continued)`, `${exam} - सभी शिफ्ट (जारी)`),
    columns: {
      rank: L('Rank', 'क्रम'), label: L('Shift', 'शिफ्ट'), n: L('Students', 'छात्र'),
      avg: L('Average', 'औसत'), median: L('Median', 'माध्यिका'), top: L('Top', 'शीर्ष'),
      difficulty: L('Difficulty', 'कठिनाई'), normAvg: L('Normalised', 'सामान्यीकृत'), change: L('Change', 'बदलाव'),
    },
    difficulty: {
      tough: L('Tough', 'कठिन'), moderate: L('Moderate', 'मध्यम'),
      easy: L('Easy', 'आसान'), early: L('Early data', 'प्रारंभिक डेटा'),
    },
    early: L('Early', 'प्रारंभिक'),
    noScores: L('No submitted scores yet for this exam.', 'इस परीक्षा के लिए अभी कोई अंक जमा नहीं हुए हैं।'),
    methodology: [L('Methodology', 'कार्यप्रणाली'), L(
      'Difficulty compares each shift average with the overall average: Easy is at least 3% of max marks above, Tough at least 3% below, otherwise Moderate. Shifts with fewer than 10 students (or a single shift so far) are marked Early data. The normalisation estimate uses the crowd TCS formula (scale clamped 0.82-1.28) on submitted scores and is shown only with at least 2 shifts, 5 students in the shift and 10 overall. Change = estimated normalised marks minus raw marks, range from shift median to p90.',
      'कठिनाई हर शिफ्ट के औसत की तुलना कुल औसत से करती है: आसान = अधिकतम अंकों के कम से कम 3% ऊपर, कठिन = कम से कम 3% नीचे, अन्यथा मध्यम। 10 से कम छात्रों वाली शिफ्ट प्रारंभिक डेटा कहलाती है। सामान्यीकरण का अनुमान जमा अंकों पर TCS सूत्र से है और तभी दिखता है जब कम से कम 2 शिफ्ट, शिफ्ट में 5 और कुल 10 छात्र हों। बदलाव = अनुमानित सामान्यीकृत अंक − मूल अंक।')],
    disclaimer: [L('Disclaimer', 'अस्वीकरण'), L(
      'Estimate based on answer-key scores submitted by students on RailwayPrep. This is not the official RRB normalisation, cutoff or result, which are published only by your zone RRB. Figures change as more students submit. RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Source: railwayprep.com/shift-wise-marks-analysis',
      'यह अनुमान RailwayPrep पर छात्रों द्वारा जमा अंकों पर आधारित है। यह आधिकारिक RRB सामान्यीकरण, कटऑफ या परिणाम नहीं है — वह केवल आपके ज़ोन RRB द्वारा जारी होता है। अधिक छात्रों के जमा करने पर आंकड़े बदलते हैं। RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है, भारतीय रेल या रेलवे भर्ती बोर्ड से संबद्ध नहीं है। स्रोत: railwayprep.com/shift-wise-marks-analysis')],
    footer: (exam) => L(`RailwayPrep | ${exam} | Shift-wise Marks Analysis`, `RailwayPrep | ${exam} | शिफ्ट-वार अंक विश्लेषण`),
    pageOf: (i, total) => L(`Page ${i} of ${total}`, `पृष्ठ ${i} / ${total}`),
  };
}

function difficultyColor(key) {
  if (key === 'easy') return TEAL;
  if (key === 'tough') return RED;
  if (key === 'moderate') return AMBER;
  return GREY;
}

function footer(page, pageNo, totalPages, examLabel, labels) {
  page.line(MARGIN, PAGE_H - 34, PAGE_W - MARGIN);
  page.text(labels.footer(examLabel), MARGIN, PAGE_H - 30, { size: 8, color: GREY });
  page.text(labels.pageOf(pageNo, totalPages), PAGE_W - MARGIN, PAGE_H - 30, { size: 8, color: GREY, align: 'right' });
}

/** Font size shrunk so text fits availWidth (bilingual labels are longer). */
function fitSize(page, text, base, availWidth, bold = false) {
  const w = page.measure(text, base, bold);
  return w <= availWidth ? base : Math.max(6, base * (availWidth / w));
}

function tableHeader(page, y, labels) {
  const twoLine = COLUMNS.some((c) => labels.columns[c.key].includes(' / '));
  const h = twoLine ? 28 : 20;
  page.rect(MARGIN, y, CONTENT_W, h, NAVY);
  let x = MARGIN;
  for (const col of COLUMNS) {
    const label = labels.columns[col.key];
    const parts = label.split(' / ');
    parts.forEach((part, i) => {
      page.text(part, col.align === 'right' ? x + col.width - 5 : x + 5, y + 4 + i * 11, {
        size: fitSize(page, part, 8.5, col.width - 8, true), bold: true, color: [1, 1, 1],
        align: col.align === 'right' ? 'right' : 'left',
      });
    });
    x += col.width;
  }
  return y + h;
}

function deltaText(norm, labels) {
  if (!norm) return labels.early;
  const f = (v) => `${v > 0 ? '+' : ''}${Number(v).toFixed(1)}`;
  return norm.deltaLow === norm.deltaHigh ? f(norm.deltaLow) : `${f(norm.deltaLow)} to ${f(norm.deltaHigh)}`;
}

/**
 * Build the report PDF string. Exported for tests (50-shift check).
 * shifts: enriched shifts from enrichShifts() (label/difficulty/normalisation).
 */
export function buildShiftReportPdf({ examLabel, data, shifts, dateLabel, language = 'en', pageFactory = null, finalize = null }) {
  const labels = shiftLabels(language);
  const newPage = pageFactory || (() => new PdfPage());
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
  let page = newPage();
  pages.push(page);

  // ---- Cover / summary (page 1 top) ----
  page.rect(0, 0, PAGE_W, 108, NAVY);
  page.rect(0, 108, PAGE_W, 5, ORANGE);
  page.text('RAILWAYPREP', MARGIN, 26, { size: 11, bold: true, color: [1, 1, 1] });
  page.text(labels.title, MARGIN, 44, { size: fitSize(page, labels.title, 21, CONTENT_W, true), bold: true, color: [1, 1, 1] });
  page.text(examLabel, MARGIN, 74, { size: 12.5, color: [0.82, 0.88, 0.94] });
  page.text(labels.generated(today), PAGE_W - MARGIN, 86, { size: 8.5, color: [0.82, 0.88, 0.94], align: 'right' });

  let y = 132;
  const stats = [
    [labels.stats[0], `${overall.shift_count ?? list.length}`],
    [labels.stats[1], `${overall.n ?? 0}`],
    [labels.stats[2], fmt(overall.avg)],
    [labels.stats[3], fmt(overall.top)],
  ];
  const statW = (CONTENT_W - 18) / 4;
  stats.forEach(([label, value], i) => {
    const x = MARGIN + i * (statW + 6);
    page.rect(x, y, statW, 52, LIGHT_BG);
    page.text(label.toUpperCase(), x + 8, y + 8, { size: fitSize(page, label.toUpperCase(), 7.5, statW - 14, true), bold: true, color: GREY });
    page.text(value, x + 8, y + 22, { size: 17, bold: true, color: NAVY });
  });
  y += 66;

  if (easiest && toughest && easiest.shift_key !== toughest.shift_key) {
    const half = (CONTENT_W - 8) / 2;
    page.rect(MARGIN, y, half, 44, [0.878, 0.949, 0.945]);
    page.text(labels.easiest, MARGIN + 10, y + 8, { size: fitSize(page, labels.easiest, 8, half - 18, true), bold: true, color: TEAL });
    page.wrapped(`${easiest.label} - ${labels.avgStudents(fmt(easiest.avg), easiest.n)}`, MARGIN + 10, y + 21, half - 20, { size: 9.5, leading: 12, color: NAVY });
    page.rect(MARGIN + half + 8, y, half, 44, [0.992, 0.925, 0.925]);
    page.text(labels.toughest, MARGIN + half + 18, y + 8, { size: fitSize(page, labels.toughest, 8, half - 18, true), bold: true, color: RED });
    page.wrapped(`${toughest.label} - ${labels.avgStudents(fmt(toughest.avg), toughest.n)}`, MARGIN + half + 18, y + 21, half - 20, { size: 9.5, leading: 12, color: NAVY });
    y += 58;
  }

  y = page.wrapped(labels.intro(list.length, examLabel),
    MARGIN, y, CONTENT_W, { size: 9.5, leading: 13.5, color: GREY }) + 10;

  // Colour-code legend
  const legend = labels.legend;
  let lx = MARGIN;
  legend.forEach(([key, label]) => {
    const w = 14 + page.measure(label, 8.5, true) + 16;
    if (lx + w > MARGIN + CONTENT_W && lx > MARGIN) { lx = MARGIN; y += 15; }
    page.rect(lx, y, 10, 10, DIFF_BG[key]);
    page.text(label, lx + 14, y + 1, { size: 8.5, bold: true, color: difficultyColor(key) });
    lx += w;
  });
  y += 16;
  y = page.wrapped(labels.orderNote,
    MARGIN, y, CONTENT_W, { size: 9, leading: 12.5, color: GREY }) + 8;
  page.text(labels.allShifts(list.length), MARGIN, y, { size: fitSize(page, labels.allShifts(list.length), 13, CONTENT_W, true), bold: true, color: NAVY });
  y += 20;
  y = tableHeader(page, y, labels);

  const ROW_H = 17;
  const BOTTOM = PAGE_H - 52;
  list.forEach((s, idx) => {
    if (y + ROW_H > BOTTOM) {
      page = newPage();
      pages.push(page);
      y = 44;
      page.text(labels.continued(examLabel), MARGIN, y - 18, { size: 10, bold: true, color: NAVY });
      y = tableHeader(page, y, labels);
    }
    if (idx % 2 === 1) page.rect(MARGIN, y, CONTENT_W, ROW_H, LIGHT_BG);
    const values = {
      rank: `#${s.toughnessRank ?? idx + 1}`,
      label: s.label,
      n: `${s.n}`,
      avg: fmt(s.avg),
      median: fmt(s.median),
      top: fmt(s.top),
      difficulty: labels.difficulty[s.difficulty?.key] || s.difficulty?.label || '',
      normAvg: s.normalisation ? fmt(s.normalisation.normAvg) : '-',
      change: deltaText(s.normalisation, labels),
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
          size: fitSize(page, values[col.key], 8.5, col.width - 8, col.key === 'avg' || isDiff || col.key === 'rank' || col.key === 'change'),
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
    page.text(labels.noScores, MARGIN, y + 6, { size: 10, color: GREY });
    y += 24;
  }

  // ---- Methodology + disclaimer (flows to a new page if needed) ----
  const notes = [labels.methodology, labels.disclaimer];
  for (const [title, body] of notes) {
    const needed = 18 + page.wrapLines(body, 9, CONTENT_W).length * 12.5 + 8;
    if (y + needed > BOTTOM) {
      page = newPage();
      pages.push(page);
      y = 44;
    }
    y += 14;
    page.text(title, MARGIN, y, { size: 11.5, bold: true, color: NAVY });
    y = page.wrapped(body, MARGIN, y + 16, CONTENT_W, { size: 9, leading: 12.5, color: GREY }) + 4;
  }

  pages.forEach((p, i) => footer(p, i + 1, pages.length, examLabel, labels));
  return { pdf: finalize ? finalize(pages) : buildPdf(pages), pageCount: pages.length };
}

/** Shared low-level PDF primitives for other direct-download reports. */
export const PDF_PRIMITIVES = { PdfPage, buildPdf, PAGE_W, PAGE_H, MARGIN, CONTENT_W, NAVY, ORANGE, GREY, LIGHT_BG, BORDER, TEAL, RED, AMBER };

/** One-tap direct PDF download (no print dialog, no login). Hindi/Both render via canvas for correct Devanagari shaping. */
export async function downloadShiftReportPdf({ examLabel, examPreset, data, shifts, language = 'en' }) {
  if (typeof window === 'undefined' || !data) return false;
  const today = new Date().toISOString().slice(0, 10);
  const filename = `railwayprep-shift-wise-marks-analysis-${examPreset}-${pdfLanguageFileTag(language)}-${today}.pdf`;
  if (language === 'en') {
    const { pdf } = buildShiftReportPdf({ examLabel, data, shifts, language });
    return downloadBlob(new Blob([pdf], { type: 'application/pdf' }), filename);
  }
  await ensurePdfFonts();
  const { pdf } = buildShiftReportPdf({
    examLabel, data, shifts, language,
    pageFactory: () => new CanvasPdfPage(),
    finalize: (pages) => buildCanvasPdfBlob(pages),
  });
  return downloadBlob(pdf, filename);
}
