/**
 * Toughest Questions — ranked by real student data.
 *
 * Two honest data sources:
 *  1. Answer-key crowd data (ak_question_stats): when a student checks an
 *     answer key, anonymised per-question correct/wrong/skipped counts are
 *     aggregated server-side (no name/roll/link). Toughness = % wrong +
 *     % skipped. This is the primary source and grows with every check.
 *  2. PYQ bank fallback (early data): shift papers already on RailwayPrep,
 *     ranked by mock-attempt telemetry (% wrong) where available. Labelled
 *     clearly in the UI; % correct shown only when real attempts exist.
 *
 * Every question carries subject -> chapter -> topic, shift label,
 * % correct / % wrong / % skipped and sample size.
 */
import { supabase } from '../lib/supabaseClient.js';
import { loadTestQuestions } from '../data/testQuestionLoader.js';
import { classifyQuestionTaxonomy } from './pyqTaxonomy.js';
import { getOrCreateAnonDeviceHash, RANK_EXAM_PRESETS } from './shiftRankService.js';
import { PDF_PRIMITIVES } from './shiftReportPdf.js';
import {
  CanvasPdfPage, buildCanvasPdfBlob, ensurePdfFonts, pdfLabel, pdfLanguageFileTag, downloadBlob,
} from './bilingualPdf.js';

export const TOUGHNESS_COUNTS = [100, 150, 200];
const MAX_FALLBACK_SHIFTS = 16;

export const TOUGHEST_EXAMS = RANK_EXAM_PRESETS.filter((p) => p.id !== 'paramedical-2026');

function hashText(str = '') {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  const s = String(str).toLowerCase().replace(/\s+/g, ' ').trim();
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `q${(h2 >>> 0).toString(16)}${(h1 >>> 0).toString(16)}`;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

/**
 * Submit anonymised per-question stats from a parsed answer-key result.
 * Only question text/options/correct option + correct|wrong|skipped leave
 * the device — never name, roll number, link, category or zone.
 * Server counts each device once per shift.
 */
export async function submitAnswerKeyQuestionStats({ result, examPreset, shiftKey, shiftLabel }) {
  try {
    const questions = Array.isArray(result?.questions) ? result.questions : [];
    if (!questions.length || !examPreset || !shiftKey) return false;
    const payload = [];
    for (const q of questions.slice(0, 200)) {
      const text = String(q.fullQuestion || q.snippet || '').trim();
      if (text.length < 5) continue;
      const status = q.status === 'correct' || q.status === 'bonus'
        ? 'correct'
        : q.status === 'wrong' ? 'wrong' : 'skipped';
      const tax = classifyQuestionTaxonomy({
        section: q.section || 'General',
        topic: '',
        question: { en: text, hi: '' },
        solution: {},
      });
      const correctIdx = OPTION_LETTERS.indexOf(String(q.correctOption || '').toUpperCase());
      payload.push({
        hash: hashText(text),
        text: text.slice(0, 2000),
        options: (Array.isArray(q.options) ? q.options : []).slice(0, 5).map((o) => String(o).slice(0, 500)),
        correct_index: correctIdx >= 0 ? correctIdx : null,
        subject: tax.subject,
        chapter: tax.chapter,
        topic: tax.topic,
        status,
      });
    }
    if (!payload.length) return false;
    const { error } = await supabase.rpc('submit_ak_question_stats', {
      p_exam_preset: examPreset,
      p_shift_key: shiftKey,
      p_shift_label: shiftLabel || '',
      p_device_hash: getOrCreateAnonDeviceHash(),
      p_questions: payload,
    });
    return !error;
  } catch {
    return false;
  }
}

function normalizeServerRow(r, rank) {
  return {
    rank,
    source: 'answer-key',
    questionEn: r.question_text || '',
    questionHi: '',
    optionsEn: Array.isArray(r.options) ? r.options : [],
    optionsHi: [],
    correctIndex: r.correct_index,
    subject: r.subject || 'General',
    chapter: r.chapter || '',
    topic: r.topic || '',
    shiftKey: r.shift_key,
    shiftLabel: r.shift_label || r.shift_key || '',
    sampleN: Number(r.sample_n || 0),
    pctCorrect: r.pct_correct == null ? null : Number(r.pct_correct),
    pctWrong: r.pct_wrong == null ? null : Number(r.pct_wrong),
    pctSkipped: r.pct_skipped == null ? null : Number(r.pct_skipped),
    toughnessPct: r.toughness_pct == null ? null : Number(r.toughness_pct),
  };
}

export async function fetchServerToughest(examPreset, shiftKey, limit) {
  try {
    const { data, error } = await supabase.rpc('get_toughest_questions', {
      p_exam_preset: examPreset,
      p_shift_key: shiftKey || null,
      p_limit: limit,
    });
    if (error || !Array.isArray(data)) return [];
    return data.map((r, i) => normalizeServerRow(r, i + 1));
  } catch {
    return [];
  }
}

export async function fetchServerShifts(examPreset) {
  try {
    const { data, error } = await supabase.rpc('get_ak_question_shifts', { p_exam_preset: examPreset });
    return !error && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/** Shift papers (full mocks) in the catalog for an exam preset. */
export function catalogShiftTests(railwayTests = [], examPreset = '') {
  const preset = TOUGHEST_EXAMS.find((p) => p.id === examPreset);
  if (!preset) return [];
  return (railwayTests || []).filter((t) => {
    if (!t?.questionSource || t.category === 'sectional' || t.category === 'chapter-wise') return false;
    if (t.examYear && preset.examYear && t.examYear === preset.examYear) return true;
    const hay = `${t.exam || ''} ${t.title || ''}`.toLowerCase();
    return preset.exam && hay.includes(preset.exam.replace(/^RRB /, '').toLowerCase().split(' ')[0]);
  });
}

async function fetchTelemetryMap(uids) {
  const map = {};
  const unique = [...new Set(uids.filter(Boolean))];
  for (let i = 0; i < unique.length; i += 400) {
    try {
      const { data, error } = await supabase
        .from('question_telemetry')
        .select('question_uid, attempt_count, wrong_count')
        .in('question_uid', unique.slice(i, i + 400));
      if (!error && Array.isArray(data)) {
        data.forEach((r) => { map[r.question_uid] = r; });
      }
    } catch { /* telemetry is best-effort */ }
  }
  return map;
}

/**
 * Early-data fallback from the PYQ shift bank. Ranked by real mock-attempt
 * wrong % where telemetry exists; remaining questions follow in paper order
 * with no invented percentages (pct fields stay null).
 */
export async function buildFallbackToughest({ railwayTests, examPreset, shiftTestId = '', limit = 100 }) {
  let tests = catalogShiftTests(railwayTests, examPreset);
  if (shiftTestId) tests = tests.filter((t) => t.id === shiftTestId);
  tests = tests.slice(0, MAX_FALLBACK_SHIFTS);
  if (!tests.length) return { items: [], shiftCount: 0 };
  const pools = await Promise.all(tests.map(async (t) => {
    try {
      const qs = await loadTestQuestions(t);
      return qs.map((q) => ({ q, test: t }));
    } catch {
      return [];
    }
  }));
  const flat = pools.flat();
  const telemetry = await fetchTelemetryMap(flat.map(({ q, test }) => `${test.id}_${q.originalId || q.id}`));
  const items = flat.map(({ q, test }) => {
    const tax = classifyQuestionTaxonomy(q);
    const tel = telemetry[`${test.id}_${q.originalId || q.id}`];
    const attempts = Number(tel?.attempt_count || 0);
    const wrong = Number(tel?.wrong_count || 0);
    const hasData = attempts >= 3;
    return {
      source: 'pyq-bank',
      rawQuestion: q,
      questionEn: q.question?.en || (typeof q.question === 'string' ? q.question : ''),
      questionHi: q.question?.hi || '',
      optionsEn: q.options?.en || (Array.isArray(q.options) ? q.options : []),
      optionsHi: q.options?.hi || [],
      correctIndex: q.correctIndex,
      subject: tax.subject,
      chapter: tax.chapter,
      topic: tax.topic,
      shiftKey: test.id,
      shiftLabel: test.shiftName || test.title || test.id,
      sampleN: hasData ? attempts : 0,
      pctCorrect: hasData ? Math.round(((attempts - wrong) / attempts) * 1000) / 10 : null,
      pctWrong: hasData ? Math.round((wrong / attempts) * 1000) / 10 : null,
      pctSkipped: null,
      toughnessPct: hasData ? Math.round((wrong / attempts) * 1000) / 10 : null,
    };
  });
  items.sort((a, b) => {
    const av = a.toughnessPct == null ? -1 : a.toughnessPct;
    const bv = b.toughnessPct == null ? -1 : b.toughnessPct;
    return bv - av || b.sampleN - a.sampleN;
  });
  return {
    items: items.slice(0, limit).map((it, i) => ({ ...it, rank: i + 1 })),
    shiftCount: tests.length,
    withData: items.filter((i) => i.toughnessPct != null).length,
  };
}

/** Group toughest-first items by subject -> chapter -> topic. */
export function groupToughest(items = []) {
  const subjects = new Map();
  for (const it of items) {
    const s = it.subject || 'General';
    const c = it.chapter || 'General';
    const t = it.topic || 'General';
    if (!subjects.has(s)) subjects.set(s, new Map());
    if (!subjects.get(s).has(c)) subjects.get(s).set(c, new Map());
    if (!subjects.get(s).get(c).has(t)) subjects.get(s).get(c).set(t, []);
    subjects.get(s).get(c).get(t).push(it);
  }
  return [...subjects.entries()].map(([subject, chapters]) => ({
    subject,
    count: [...chapters.values()].reduce((n, topics) => n + [...topics.values()].reduce((m, arr) => m + arr.length, 0), 0),
    chapters: [...chapters.entries()].map(([chapter, topics]) => ({
      chapter,
      count: [...topics.values()].reduce((m, arr) => m + arr.length, 0),
      topics: [...topics.entries()].map(([topic, questions]) => ({ topic, questions })),
    })),
  }));
}

export function difficultyBand(item) {
  const v = item?.toughnessPct;
  if (v == null) return { key: 'early', label: 'Early data' };
  if (v >= 65) return { key: 'tough', label: 'Toughest' };
  if (v >= 45) return { key: 'moderate', label: 'Tough' };
  return { key: 'easy', label: 'Moderate' };
}

const pctText = (v) => (v == null ? '—' : `${Number(v).toFixed(1)}%`);

export function toughestCsv(items, examLabel) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    [`RailwayPrep Toughest Questions — ${examLabel}`],
    ['Rank', 'Subject', 'Chapter', 'Topic', 'Shift', 'Question (English)', 'Question (Hindi)', 'Option A (English)', 'Option B (English)', 'Option C (English)', 'Option D (English)', 'Option A (Hindi)', 'Option B (Hindi)', 'Option C (Hindi)', 'Option D (Hindi)', 'Correct Answer', '% Correct', '% Wrong', '% Skipped', 'Students (sample)', 'Source'],
    ...items.map((it) => [
      it.rank, it.subject, it.chapter, it.topic, it.shiftLabel, it.questionEn, it.questionHi || '',
      it.optionsEn[0] || '', it.optionsEn[1] || '', it.optionsEn[2] || '', it.optionsEn[3] || '',
      it.optionsHi?.[0] || '', it.optionsHi?.[1] || '', it.optionsHi?.[2] || '', it.optionsHi?.[3] || '',
      it.correctIndex == null ? '' : `${OPTION_LETTERS[it.correctIndex]}. ${it.optionsEn[it.correctIndex] || it.optionsHi?.[it.correctIndex] || ''}`,
      pctText(it.pctCorrect), pctText(it.pctWrong), pctText(it.pctSkipped), it.sampleN,
      it.source === 'answer-key' ? 'Answer-key student data' : 'PYQ bank (early data)',
    ]),
  ];
  return '\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\n');
}

export function downloadTextFile(content, filename, type = 'text/csv') {
  if (typeof window === 'undefined') return false;
  const blob = new Blob([content], { type });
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

/**
 * Chapter/topic-wise PDF: headings, shift + % correct/wrong/skipped per
 * question, answer key at end. language: 'en' (vector), 'hi' or 'both'
 * (canvas-rendered so Devanagari shapes correctly). Both = English line
 * then Hindi line for every question and option. Where a Hindi version
 * is not available for a question, the English text is shown and the
 * intro says so honestly.
 */
export function buildToughestPdf({ examLabel, items, sourceNote, sourceNoteHi = '', language = 'en', pageFactory = null, finalize = null }) {
  const { PdfPage, buildPdf, PAGE_H, MARGIN, CONTENT_W, NAVY, ORANGE, GREY, LIGHT_BG, BORDER, RED, AMBER, TEAL } = PDF_PRIMITIVES;
  const L = (en, hi) => pdfLabel(language, en, hi);
  const newPage = pageFactory || (() => new PdfPage());
  const pages = [];
  let page = newPage();
  pages.push(page);
  let y = MARGIN;
  const ensure = (h) => {
    if (y + h > PAGE_H - 48) {
      page = newPage();
      pages.push(page);
      y = MARGIN;
    }
  };
  const missingHi = language !== 'en' && items.some((it) => !it.questionHi);
  page.rect(MARGIN, y, CONTENT_W, 64, NAVY);
  page.text('RailwayPrep PRO', MARGIN + 14, y + 10, { size: 11, bold: true, color: [1, 1, 1] });
  page.text(L(`Toughest ${items.length} Questions`, `सबसे कठिन ${items.length} प्रश्न`), MARGIN + 14, y + 28, { size: 17, bold: true, color: [1, 1, 1] });
  page.text(examLabel, MARGIN + 14, y + 48, { size: 10, color: [0.85, 0.9, 0.97] });
  y += 76;
  y = page.wrapped(
    L(
      `${sourceNote} Arranged chapter-wise and topic-wise, toughest first in each topic. Each question shows its shift and the % of students who got it correct, wrong or skipped it. Answers are in the answer key at the end.`,
      `${sourceNoteHi} अध्याय-वार और विषय-वार क्रम में, हर विषय में सबसे कठिन प्रश्न पहले। हर प्रश्न के साथ उसकी शिफ्ट और सही / गलत / छोड़े गए छात्रों का % दिया है। उत्तर अंत में उत्तर-कुंजी में हैं।`,
    ) + (missingHi ? L('', ' जिन प्रश्नों का हिंदी रूप उपलब्ध नहीं है, वहाँ अंग्रेज़ी प्रश्न दिया गया है।') : ''),
    MARGIN, y, CONTENT_W, { size: 9, leading: 12.5 },
  ) + 10;

  const bandColor = { tough: RED, moderate: AMBER, easy: TEAL, early: GREY };
  // Text blocks for one question/option in the chosen language(s).
  const blocks = (en, hi) => {
    if (language === 'en') return [en || hi];
    if (language === 'hi') return [hi || en];
    return hi && en && hi !== en ? [en, hi] : [en || hi];
  };
  for (const group of groupToughest(items)) {
    ensure(34);
    page.rect(MARGIN, y, CONTENT_W, 22, LIGHT_BG);
    page.text(`${group.subject}  (${group.count} ${L('questions', 'प्रश्न')})`, MARGIN + 10, y + 6, { size: 11, bold: true, color: NAVY });
    y += 30;
    for (const ch of group.chapters) {
      ensure(26);
      page.text(`${L('Chapter', 'अध्याय')}: ${ch.chapter} (${ch.count})`, MARGIN, y, { size: 10.5, bold: true, color: ORANGE });
      y += 16;
      for (const tp of ch.topics) {
        ensure(22);
        page.text(`${L('Topic', 'विषय')}: ${tp.topic}`, MARGIN + 6, y, { size: 9.5, bold: true, color: GREY });
        y += 14;
        for (const it of tp.questions) {
          ensure(70);
          const band = difficultyBand(it);
          page.text(`Q${it.rank}.`, MARGIN + 6, y, { size: 9.5, bold: true, color: bandColor[band.key] });
          blocks(it.questionEn, it.questionHi).forEach((text, bi) => {
            ensure(26);
            y = page.wrapped(text, MARGIN + 34, y, CONTENT_W - 34, {
              size: 9.5, leading: 13, color: bi === 0 ? NAVY : GREY,
            });
          });
          const optCount = Math.max(it.optionsEn.length, it.optionsHi?.length || 0);
          for (let i = 0; i < optCount; i += 1) {
            blocks(it.optionsEn[i] || '', it.optionsHi?.[i] || '').forEach((text, bi) => {
              ensure(13);
              y = page.wrapped(bi === 0 ? `${OPTION_LETTERS[i]}. ${text}` : text, MARGIN + 34, y + 1, CONTENT_W - 34, {
                size: 9, leading: 12, color: bi === 0 ? GREY : [0.55, 0.6, 0.65],
              });
            });
          }
          ensure(14);
          const meta = `${L('Shift', 'शिफ्ट')}: ${it.shiftLabel}  |  ${L('Correct', 'सही')} ${pctText(it.pctCorrect)}  ${L('Wrong', 'गलत')} ${pctText(it.pctWrong)}  ${L('Skipped', 'छोड़े')} ${pctText(it.pctSkipped)}  |  ${L('Sample', 'नमूना')}: ${it.sampleN} ${L('students', 'छात्र')}`;
          const metaSize = Math.min(8, 8 * ((CONTENT_W - 34) / Math.max(1, page.measure(meta, 8))));
          page.text(meta, MARGIN + 34, y + 2, { size: Math.max(6.5, metaSize), color: GREY });
          y += 18;
          page.line(MARGIN, y - 6, MARGIN + CONTENT_W, BORDER, 0.5);
        }
      }
    }
  }

  ensure(40);
  page.rect(MARGIN, y, CONTENT_W, 22, NAVY);
  page.text(L('Answer Key', 'उत्तर-कुंजी'), MARGIN + 10, y + 6, { size: 11, bold: true, color: [1, 1, 1] });
  y += 32;
  const perRow = 5;
  for (let i = 0; i < items.length; i += perRow) {
    ensure(15);
    const cells = items.slice(i, i + perRow).map((it) =>
      `Q${it.rank}: ${it.correctIndex == null ? '-' : OPTION_LETTERS[it.correctIndex]}`);
    cells.forEach((cell, j) => {
      page.text(cell, MARGIN + j * (CONTENT_W / perRow), y, { size: 9.5, bold: true, color: NAVY });
    });
    y += 15;
  }
  ensure(30);
  y = page.wrapped(
    L(
      'Percentages come from students who checked their answer key or attempted these questions on RailwayPrep; sample size is shown with every question. This is practice material, not an official RRB publication.',
      'प्रतिशत उन छात्रों से हैं जिन्होंने RailwayPrep पर अपनी उत्तर-कुंजी जाँची या ये प्रश्न हल किए; हर प्रश्न के साथ नमूना आकार दिया है। यह अभ्यास सामग्री है, आधिकारिक RRB प्रकाशन नहीं।',
    ),
    MARGIN, y + 8, CONTENT_W, { size: 8.5, leading: 12 },
  );

  pages.forEach((p, i) => {
    p.line(MARGIN, PAGE_H - 34, MARGIN + CONTENT_W);
    p.text(`RailwayPrep | ${examLabel} | ${L('Toughest Questions', 'सबसे कठिन प्रश्न')}`, MARGIN, PAGE_H - 30, { size: 8, color: GREY });
    p.text(L(`Page ${i + 1} of ${pages.length}`, `पृष्ठ ${i + 1} / ${pages.length}`), MARGIN + CONTENT_W, PAGE_H - 30, { size: 8, color: GREY, align: 'right' });
  });
  return { pdf: finalize ? finalize(pages) : buildPdf(pages), pageCount: pages.length };
}

export async function downloadToughestPdf({ examLabel, examPreset, items, sourceNote, sourceNoteHi = '', language = 'en' }) {
  if (typeof window === 'undefined' || !items?.length) return false;
  const today = new Date().toISOString().slice(0, 10);
  const filename = `railwayprep-toughest-${items.length}-questions-${examPreset}-${pdfLanguageFileTag(language)}-${today}.pdf`;
  if (language === 'en') {
    const { pdf } = buildToughestPdf({ examLabel, items, sourceNote, sourceNoteHi, language });
    return downloadBlob(new Blob([pdf], { type: 'application/pdf' }), filename);
  }
  await ensurePdfFonts();
  const { pdf } = buildToughestPdf({
    examLabel, items, sourceNote, sourceNoteHi, language,
    pageFactory: () => new CanvasPdfPage(),
    finalize: (pages) => buildCanvasPdfBlob(pages),
  });
  return downloadBlob(pdf, filename);
}

/** Timed CBT mock from a toughest set (chapter/topic filter applied by caller). */
export function buildToughestMockTest({ items, examLabel, filterLabel = '' }) {
  const questions = items.map((it, idx) => {
    if (it.rawQuestion) {
      return {
        ...it.rawQuestion,
        id: idx + 1,
        shiftQuestionNo: idx + 1,
        originalId: it.rawQuestion.id,
        section: it.subject,
        _subject: it.subject,
        _chapter: it.chapter,
        _topic: it.topic,
        _shiftLabel: it.shiftLabel,
      };
    }
    return {
      id: idx + 1,
      shiftQuestionNo: idx + 1,
      section: it.subject,
      subject: it.subject,
      topic: it.topic,
      question: { en: it.questionEn, hi: it.questionHi || it.questionEn },
      options: { en: it.optionsEn, hi: it.optionsHi?.length ? it.optionsHi : it.optionsEn },
      correctIndex: it.correctIndex ?? 0,
      solution: { en: '', hi: '' },
      _subject: it.subject,
      _chapter: it.chapter,
      _topic: it.topic,
      _shiftLabel: it.shiftLabel,
    };
  });
  const count = questions.length;
  const slug = `${examLabel}-${filterLabel}-${count}`.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    id: `toughest_${slug}`,
    isCustomTopicQuiz: true,
    isStableTopicQuiz: true,
    isFreeDemo: true,
    title: `Toughest ${count} Questions${filterLabel ? ` — ${filterLabel}` : ''}`,
    subTitle: `${examLabel} • toughest first • +1 / -1/3 marking`,
    badge: 'Toughest Questions',
    badgeColor: 'rose',
    exam: examLabel,
    stage: 'Toughest Questions Mock',
    shiftDate: 'All shifts',
    durationMinutes: Math.max(10, Math.round(count * 0.9)),
    totalQuestions: count,
    totalMarks: count,
    maxMarks: count,
    positiveMarks: 1.0,
    negativeMarks: 0.33,
    sections: [...new Set(questions.map((q) => q.section))],
    questions,
  };
}
