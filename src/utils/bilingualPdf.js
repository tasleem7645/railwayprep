/**
 * PDF language options: English / Hindi (Devanagari) / Both.
 *
 * Why canvas rendering for Hindi: Devanagari needs text shaping
 * (matra reordering, conjuncts). Embedding a TTF with a plain cmap
 * renders it wrong, and the built-in Helvetica cannot render it at
 * all. The browser shapes Devanagari correctly with the already
 * bundled Noto Sans Devanagari webfont, so Hindi/Both PDFs are drawn
 * page-by-page on canvas and embedded as JPEG page images.
 * English-only PDFs keep the small vector writer (shiftReportPdf.js).
 *
 * Trade-off: Hindi/Both text is not selectable/searchable and files
 * are larger (~150-350 KB/page at the scale below). English stays
 * tiny and selectable.
 */

export const PDF_LANGUAGES = [
  { id: 'en', label: 'English', fileTag: 'english' },
  { id: 'hi', label: 'हिंदी', fileTag: 'hindi' },
  { id: 'both', label: 'English + हिंदी', fileTag: 'english-hindi' },
];

const STORAGE_KEY = 'railwayprep_pdf_language';

export function getSavedPdfLanguage() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return PDF_LANGUAGES.some((l) => l.id === v) ? v : 'en';
  } catch {
    return 'en';
  }
}

export function savePdfLanguage(id) {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch { /* private mode */ }
}

export function pdfLanguageFileTag(id) {
  return (PDF_LANGUAGES.find((l) => l.id === id) || PDF_LANGUAGES[0]).fileTag;
}

/** Pick a chrome label for the chosen language ("Both" shows en / hi). */
export function pdfLabel(language, en, hi) {
  if (language === 'hi') return hi;
  if (language === 'both') return `${en} / ${hi}`;
  return en;
}

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const SCALE = 2.25; // ~162 dpi page images
const FONT_STACK = `'Satoshi', 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', system-ui, sans-serif`;

const css = ([r, g, b]) => `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;

/** Make sure the Devanagari webfont is loaded before drawing. */
export async function ensurePdfFonts() {
  if (typeof document === 'undefined' || !document.fonts?.load) return;
  const sample = 'हिंदी प्रश्न उत्तर शिफ्ट';
  try {
    await Promise.all([
      document.fonts.load(`400 16px 'Noto Sans Devanagari Variable'`, sample),
      document.fonts.load(`700 16px 'Noto Sans Devanagari Variable'`, sample),
      document.fonts.load(`800 16px 'Noto Sans Devanagari Variable'`, sample),
    ]);
    await document.fonts.ready;
  } catch { /* fall back to system Devanagari */ }
}

/**
 * Canvas page with the same drawing API as the vector PdfPage in
 * shiftReportPdf.js (coordinates in PDF points, y from top), so one
 * layout function can render to either.
 */
export class CanvasPdfPage {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(PAGE_W * SCALE);
    this.canvas.height = Math.round(PAGE_H * SCALE);
    this.ctx = this.canvas.getContext('2d');
    this.ctx.scale(SCALE, SCALE);
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    this.ctx.textBaseline = 'top';
  }

  font(size, bold) {
    return `${bold ? 800 : 500} ${size}px ${FONT_STACK}`;
  }

  measure(str, size, bold = false) {
    this.ctx.font = this.font(size, bold);
    return this.ctx.measureText(String(str ?? '')).width;
  }

  rect(x, yTop, w, h, fill) {
    if (!fill) return;
    this.ctx.fillStyle = css(fill);
    this.ctx.fillRect(x, yTop, w, h);
  }

  line(x1, yTop, x2, color = [0.886, 0.918, 0.949], width = 0.7) {
    this.ctx.strokeStyle = css(color);
    this.ctx.lineWidth = width;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, yTop);
    this.ctx.lineTo(x2, yTop);
    this.ctx.stroke();
  }

  text(str, x, yTop, { size = 10, bold = false, color = [0.063, 0.165, 0.263], align = 'left' } = {}) {
    const s = String(str ?? '');
    this.ctx.font = this.font(size, bold);
    this.ctx.fillStyle = css(color);
    let tx = x;
    if (align === 'right') tx = x - this.ctx.measureText(s).width;
    if (align === 'center') tx = x - this.ctx.measureText(s).width / 2;
    this.ctx.fillText(s, tx, yTop);
  }

  wrapLines(str, size, maxWidth, bold = false) {
    this.ctx.font = this.font(size, bold);
    const words = String(str ?? '').split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (this.ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  wrapped(str, x, yTop, maxWidth, { size = 9.5, leading = 13.5, bold = false, color = [0.357, 0.396, 0.439] } = {}) {
    const lines = this.wrapLines(str, size, maxWidth, bold);
    lines.forEach((line, i) => this.text(line, x, yTop + i * leading, { size, bold, color }));
    return yTop + lines.length * leading;
  }
}

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** Assemble canvas pages into a PDF Blob (one JPEG XObject per page). */
export function buildCanvasPdfBlob(pages, { quality = 0.87 } = {}) {
  const images = pages.map((p) => ({
    bytes: dataUrlToBytes(p.canvas.toDataURL('image/jpeg', quality)),
    w: p.canvas.width,
    h: p.canvas.height,
  }));
  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;
  const push = (data) => {
    const bytes = typeof data === 'string' ? enc.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const obj = (num, body) => {
    offsets[num] = length;
    push(`${num} 0 obj\n`);
    if (Array.isArray(body)) body.forEach(push);
    else push(body);
    push('\nendobj\n');
  };

  // 1 catalog, 2 pages; per page: page obj, content obj, image obj.
  const pageNums = images.map((_, i) => 3 + i * 3);
  const total = 2 + images.length * 3;
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${pageNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${images.length} >>`);
  images.forEach((img, i) => {
    const pageNum = 3 + i * 3;
    const contentNum = pageNum + 1;
    const imageNum = pageNum + 2;
    obj(pageNum,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /XObject << /Im0 ${imageNum} 0 R >> >> /Contents ${contentNum} 0 R >>`);
    const stream = `q ${PAGE_W} 0 0 ${PAGE_H} 0 0 cm /Im0 Do Q`;
    obj(contentNum, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    obj(imageNum, [
      `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} ` +
        `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
      img.bytes,
      '\nendstream',
    ]);
  });
  const xrefAt = length;
  let xref = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= total; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  push(xref);
  push(`trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}

export function downloadBlob(blob, filename) {
  if (typeof window === 'undefined') return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
