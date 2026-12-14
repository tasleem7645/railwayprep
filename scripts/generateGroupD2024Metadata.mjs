#!/usr/bin/env node
/**
 * Generate RRB Group D 2024 (CEN 08/2024) test metadata.
 *
 * DATA DROP-IN (the only step needed when question data is ready):
 *   1. Put full-shift files at  src/data/groupd/rrbGroupD2024_shift<n>.json
 *      (n = 1..101, bare array of 100 questions, same schema as
 *      rrbGroupD2025_shift<n>.json plus a `chapter` field per question).
 *   2. Put pre-generated pooled chapter files at
 *      src/data/groupd/chapters2024/<section>-<chapter-slug>.json
 *      (bare array of questions, single section per file; optional
 *      manifest.json in the same folder: [{file, chapter, chapterHi,
 *      section}] to control display names — otherwise chapter/section are
 *      derived from the questions themselves).
 *   3. Run:  node scripts/generateGroupD2024Metadata.mjs
 *      This rewrites src/data/groupD2024TestsData.js and patches the
 *      homepage seed counts in src/data/featuredHomeTests.js
 *      (HOME_CATALOG_COUNTS['groupd-2024'] + total, HOME_EXAM_TEST_COUNTS.groupd).
 *
 * Only tests whose question file actually exists are emitted, so catalog
 * counts stay honest at every stage (empty array until data lands).
 * Every shift also emits its 4 subject sectionals (Science 25 / Maths 25 /
 * Reasoning 30 / GA 20, sliced from that shift's own file). Each chapter
 * pool emits fixed 50-question Part Tests (last part smaller) sliced from
 * the chapter JSON — no question duplication — so the full catalog is
 * 101 full + 404 sectional + 34 chapters (218 part tests + Continue
 * Practice smart sets generated client-side, see utils/chapterMastery.js).
 * Access (enforced in src/utils/testAccess.js by exact groupDShiftNo /
 * chapterPartNo):
 *   Set 1 full + its 4 sectionals + every chapter's Part 1 = guest-free,
 *   Sets 2-3 full + their 8 sectionals = login-free, Sets 4-101 (full +
 *   sectionals) + chapter Parts 2+ + Continue Practice = Pass Pro.
 * No accessTier field is emitted (it would kill the login-free tier).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const rootArg = args.indexOf('--root');
const ROOT = rootArg >= 0 ? path.resolve(args[rootArg + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PATCH_COUNTS = !args.includes('--no-counts');
const DATA_DIR = path.join(ROOT, 'src/data/groupd');
const CHAPTER_DIR = path.join(DATA_DIR, 'chapters2024');
const OUT_FILE = path.join(ROOT, 'src/data/groupD2024TestsData.js');
const COUNTS_FILE = path.join(ROOT, 'src/data/featuredHomeTests.js');

// Audit set list (rea-analysis/groupd-2024/parts/en-structure.md §1):
// 34 dates, 3 shifts/day (9:00 AM / 12:45 PM / 4:30 PM), except
// 06 Feb 2026 which has only 2 shifts. Sets are numbered 1..101 in order.
const DATES = [
  ['27 Nov 2025', 3], ['28 Nov 2025', 3],
  ['01 Dec 2025', 3], ['02 Dec 2025', 3], ['03 Dec 2025', 3], ['04 Dec 2025', 3],
  ['05 Dec 2025', 3], ['08 Dec 2025', 3], ['09 Dec 2025', 3], ['10 Dec 2025', 3],
  ['11 Dec 2025', 3], ['12 Dec 2025', 3], ['14 Dec 2025', 3], ['15 Dec 2025', 3],
  ['16 Dec 2025', 3], ['17 Dec 2025', 3], ['19 Dec 2025', 3], ['21 Dec 2025', 3],
  ['22 Dec 2025', 3], ['23 Dec 2025', 3], ['24 Dec 2025', 3], ['26 Dec 2025', 3],
  ['27 Dec 2025', 3], ['29 Dec 2025', 3], ['30 Dec 2025', 3],
  ['08 Jan 2026', 3], ['09 Jan 2026', 3],
  ['02 Feb 2026', 3], ['03 Feb 2026', 3], ['04 Feb 2026', 3], ['05 Feb 2026', 3],
  ['06 Feb 2026', 2], ['09 Feb 2026', 3], ['10 Feb 2026', 3],
];
const SHIFT_TIMES = ['9:00 AM - 10:30 AM', '12:45 PM - 2:15 PM', '4:30 PM - 6:00 PM'];
const SECTIONS = ['General Science', 'Mathematics', 'General Intelligence & Reasoning', 'General Awareness & Current Affairs'];
const SECTION_DISTRIBUTION = { 'General Science': 25, Mathematics: 25, 'General Intelligence & Reasoning': 30, 'General Awareness & Current Affairs': 20 };
const SECTIONALS = [
  { slug: 'science', section: 'General Science', label: 'General Science', short: 'Science', labelHi: 'सामान्य विज्ञान', slice: [0, 25], minutes: 25, sub: '25 Qs • 25 Mins • Physics, Chemistry & Life Sciences' },
  { slug: 'maths', section: 'Mathematics', label: 'Mathematics', short: 'Maths', labelHi: 'गणित', slice: [25, 50], minutes: 25, sub: '25 Qs • 25 Mins • Arithmetic, Algebra, Geometry, Mensuration & DI' },
  { slug: 'reasoning', section: 'General Intelligence & Reasoning', label: 'Reasoning & Intelligence', short: 'Reasoning', labelHi: 'तार्किक एवं मानसिक क्षमता', slice: [50, 80], minutes: 30, sub: '30 Qs • 30 Mins • Syllogism, Series, Coding, Blood Relations & Puzzles' },
  { slug: 'ga', section: 'General Awareness & Current Affairs', label: 'General Awareness & Current Affairs', short: 'GA', labelHi: 'सामान्य ज्ञान एवं समसामयिकी', slice: [80, 100], minutes: 15, sub: '20 Qs • 15 Mins • Current Affairs, Sports, Awards & Indian Polity' },
];
const SECTION_ALIASES = {
  'general science': 'General Science', science: 'General Science',
  mathematics: 'Mathematics', maths: 'Mathematics', math: 'Mathematics',
  'general intelligence & reasoning': 'General Intelligence & Reasoning',
  'reasoning & intelligence': 'General Intelligence & Reasoning', reasoning: 'General Intelligence & Reasoning',
  'general awareness & current affairs': 'General Awareness & Current Affairs',
  'general awareness': 'General Awareness & Current Affairs', ga: 'General Awareness & Current Affairs',
};

const sets = [];
for (const [date, shiftCount] of DATES) {
  for (let s = 1; s <= shiftCount; s += 1) {
    sets.push({ setNo: sets.length + 1, date, shiftInDay: s, time: SHIFT_TIMES[s - 1] });
  }
}
if (sets.length !== 101) throw new Error(`Set table broken: ${sets.length} sets, expected 101`);

function accessBadge(setNo) {
  if (setNo === 1) return 'FREE DEMO';
  if (setNo === 2 || setNo === 3) return 'LOGIN FREE';
  return 'PRO';
}

function fullEntry({ setNo, date, shiftInDay, time }) {
  return {
    id: `rrb-groupd-2024-shift${setNo}`,
    examYear: 'groupd-2024', examCycle: '2024', cen: 'CEN 08/2024',
    stage: 'Level-1', category: 'full-mock', groupDShiftNo: setNo,
    title: `RRB Group D 2024: ${date} (Shift ${shiftInDay})`,
    titleHi: `आरआरबी ग्रुप डी 2024: ${date} (शिफ्ट ${shiftInDay})`,
    subTitle: '100 Qs • 90 Mins • All 4 Sections Official Level-1 Question Paper',
    exam: 'RRB Group D 2024 Level-1',
    badge: `${date} S${shiftInDay} • Set ${setNo} (${accessBadge(setNo)})`,
    badgeColor: setNo === 1 ? 'emerald' : 'blue',
    isFreeDemo: setNo === 1,
    shiftDate: date, shiftTime: time,
    shiftName: `${date} Shift ${shiftInDay} (Set ${setNo})`,
    durationMinutes: 90, totalQuestions: 100, maxMarks: 100,
    positiveMarks: 1.0, negativeMarks: 0.33,
    sections: SECTIONS, sectionDistribution: SECTION_DISTRIBUTION,
    sectionSummary: 'General Science: 25 Qs | Mathematics: 25 Qs | Reasoning: 30 Qs | GA: 20 Qs',
    questionSource: { file: `./groupd/rrbGroupD2024_shift${setNo}.json` },
  };
}

function sectionalAccessBadge(setNo) {
  if (setNo === 1) return 'FREE';
  if (setNo === 2 || setNo === 3) return 'LOGIN FREE';
  return 'PRO';
}

// One sectional per subject per shift, sliced from that shift's own file.
// Ids keep the legacy s1 pattern for Set 1 (rrb-groupd-2024-s1-maths) and
// extend it per set (rrb-groupd-2024-s37-maths); access is governed ONLY by
// the exact groupDShiftNo in testAccess.js, never by id substrings, and
// isFreeDemo is true only for Set 1.
function sectionalEntries({ setNo, date, shiftInDay, time }) {
  return SECTIONALS.map((sec) => ({
    id: `rrb-groupd-2024-s${setNo}-${sec.slug}`,
    examYear: 'groupd-2024', examCycle: '2024', cen: 'CEN 08/2024',
    stage: 'Level-1', category: 'sectional', groupDShiftNo: setNo,
    title: `RRB Group D 2024: ${sec.label} Sectional — Set ${setNo} (${date} Shift ${shiftInDay})`,
    titleHi: `आरआरबी ग्रुप डी 2024: ${sec.labelHi} अनुभागीय टेस्ट — सेट ${setNo} (${date} शिफ्ट ${shiftInDay})`,
    subTitle: sec.sub,
    exam: 'RRB Group D 2024 Level-1',
    badge: `Sectional • ${sec.short} • Set ${setNo} (${sectionalAccessBadge(setNo)})`,
    badgeColor: setNo === 1 ? 'emerald' : 'blue',
    isFreeDemo: setNo === 1,
    shiftDate: date, shiftTime: time,
    shiftName: `${date} Shift ${shiftInDay} (Set ${setNo})`,
    durationMinutes: sec.minutes,
    totalQuestions: sec.slice[1] - sec.slice[0],
    maxMarks: sec.slice[1] - sec.slice[0],
    positiveMarks: 1.0, negativeMarks: 0.33,
    sections: [sec.section],
    sectionDistribution: { [sec.section]: sec.slice[1] - sec.slice[0] },
    sectionSummary: `Pure ${sec.label} (${sec.slice[1] - sec.slice[0]} Official Questions)`,
    questionSource: { file: `./groupd/rrbGroupD2024_shift${setNo}.json`, slice: sec.slice, reindex: sec.slice[0] !== 0 },
  }));
}

function readQuestions(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const questions = Array.isArray(raw) ? raw : raw?.questions;
  if (!Array.isArray(questions)) throw new Error(`${filePath}: expected a bare question array (or {questions:[...]})`);
  return questions;
}

function chapterEntries() {
  if (!fs.existsSync(CHAPTER_DIR)) return [];
  let manifest = {};
  const manifestPath = path.join(CHAPTER_DIR, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const list = Array.isArray(parsed) ? parsed : Object.entries(parsed).map(([file, v]) => ({ file, ...v }));
    for (const item of list) manifest[item.file] = item;
  }
  const files = fs.readdirSync(CHAPTER_DIR).filter((f) => f.endsWith('.json') && f !== 'manifest.json').sort();
  const partTests = [];
  for (const file of files) {
    const slug = file.replace(/\.json$/, '');
    const chapterId = `rrb-groupd-2024-chapter-${slug}`;
    // Chapter Part 1 is guest-free by exact chapterPartNo; an id containing
    // an exact Shift-1 pattern risks legacy substring checks elsewhere.
    if (/(^|-)s1(-|$)/.test(chapterId) || /shift1(?!\d)/.test(chapterId)) {
      throw new Error(`${file}: chapter id "${chapterId}" contains a Shift-1 pattern; rename the file`);
    }
    const questions = readQuestions(path.join(CHAPTER_DIR, file));
    if (questions.length === 0) throw new Error(`${file}: chapter file has 0 questions`);
    const meta = manifest[file] || {};
    const rawSections = [...new Set(questions.map((q) => q.section).filter(Boolean))];
    const section = SECTION_ALIASES[String(meta.section || rawSections[0] || '').toLowerCase()] || meta.section || rawSections[0];
    if (!section || !SECTIONS.includes(section)) {
      throw new Error(`${file}: cannot resolve a single Group D section (found: ${rawSections.join(', ') || 'none'}); set it in manifest.json`);
    }
    if (rawSections.length > 1 && !meta.section) {
      throw new Error(`${file}: mixed sections (${rawSections.join(', ')}); pooled chapter files must be single-section`);
    }
    const chapter = meta.chapter || questions.find((q) => q.chapter)?.chapter
      || slug.replace(/^(science|maths|reasoning|ga)-/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const chapterHi = meta.chapterHi || chapter;
    const count = questions.length;
    const partCount = Math.ceil(count / 50);
    for (let part = 1; part <= partCount; part += 1) {
      const start = (part - 1) * 50;
      const partQuestions = Math.min(50, count - start);
      partTests.push({
        id: `${chapterId}-part${part}`,
        examYear: 'groupd-2024', examCycle: '2024', cen: 'CEN 08/2024',
        stage: 'Level-1', category: 'chapter-wise',
        // No groupDShiftNo: chapter access is by exact chapterPartNo
        // (Part 1 guest-free, Parts 2+ Pass Pro; see testAccess.js).
        chapterSlug: slug,
        chapterPartNo: part,
        chapterPartCount: partCount,
        chapterTotalQuestions: count,
        title: `RRB Group D 2024: ${chapter} — Part ${part} of ${partCount}`,
        titleHi: `आरआरबी ग्रुप डी 2024: ${chapterHi} — भाग ${part}/${partCount}`,
        subTitle: `${partQuestions} Qs • ${Math.max(5, Math.round(partQuestions * 0.9))} Mins • ${section} • Chapter pool ${count} Qs • Bilingual with solutions`,
        exam: 'RRB Group D 2024 Level-1',
        badge: part === 1 ? `Chapter Part 1/${partCount} • ${chapter} (FREE)` : `Chapter Part ${part}/${partCount} • ${chapter} (PRO)`,
        badgeColor: part === 1 ? 'emerald' : 'blue',
        isFreeDemo: part === 1,
        shiftName: 'All Shifts',
        chapter,
        chapterHi,
        durationMinutes: Math.max(5, Math.round(partQuestions * 0.9)),
        totalQuestions: partQuestions, maxMarks: partQuestions,
        positiveMarks: 1.0, negativeMarks: 0.33,
        sections: [section],
        sectionDistribution: { [section]: partQuestions },
        sectionSummary: `Chapter-wise Part ${part} of ${partCount} (${partQuestions} of ${count} chapter questions)`,
        questionSource: { file: `./groupd/chapters2024/${file}`, slice: [start, start + partQuestions], reindex: true },
      });
    }
  }
  return partTests;
}

const entries = [];
const missing = [];
for (const set of sets) {
  const filePath = path.join(DATA_DIR, `rrbGroupD2024_shift${set.setNo}.json`);
  if (!fs.existsSync(filePath)) { missing.push(set.setNo); continue; }
  const questions = readQuestions(filePath);
  if (questions.length !== 100) {
    throw new Error(`rrbGroupD2024_shift${set.setNo}.json: ${questions.length} questions, expected exactly 100`);
  }
  // Sectionals slice fixed subject blocks; refuse to emit if a shift file
  // is not ordered Science 1-25 / Maths 26-50 / Reasoning 51-80 / GA 81-100.
  for (const sec of SECTIONALS) {
    const block = questions.slice(sec.slice[0], sec.slice[1]);
    if (block.length !== sec.slice[1] - sec.slice[0] || block.some((q) => q.section !== sec.section)) {
      throw new Error(`rrbGroupD2024_shift${set.setNo}.json: ${sec.section} block Q${sec.slice[0] + 1}-${sec.slice[1]} is not uniformly "${sec.section}"`);
    }
  }
  entries.push(fullEntry(set));
  entries.push(...sectionalEntries(set));
}
const chapters = chapterEntries();
entries.push(...chapters);
const chapterCount = new Set(chapters.map((c) => c.chapterSlug)).size;

const ids = new Set();
for (const e of entries) {
  if (ids.has(e.id)) throw new Error(`Duplicate test id: ${e.id}`);
  ids.add(e.id);
}

const fullCount = entries.filter((e) => e.category === 'full-mock').length;
const sectionalCount = entries.filter((e) => e.category === 'sectional').length;
const header = `// GENERATED by scripts/generateGroupD2024Metadata.mjs — do not edit by hand.
// RRB Group D 2024 (CEN 08/2024, held 27 Nov 2025 - 10 Feb 2026):
// ${fullCount} full shifts + ${sectionalCount} sectionals (4 per shift) + ${chapterCount} chapters (${chapters.length} part tests of 50 Qs + Continue Practice).
// Only tests whose question JSON exists on disk are emitted, so counts stay
// honest. After dropping data files in, re-run:
//   node scripts/generateGroupD2024Metadata.mjs
// Access: Set 1 full + sectionals + every chapter Part 1 guest-free,
// Sets 2-3 full + sectionals login-free, Sets 4-101 + chapter Parts 2+
// + Continue Practice Pass Pro (exact groupDShiftNo / chapterPartNo in
// src/utils/testAccess.js; no accessTier).
`;
fs.writeFileSync(OUT_FILE, `${header}export const GROUP_D_2024_TESTS = ${JSON.stringify(entries, null, 2)};\n`);

if (PATCH_COUNTS) {
  let counts = fs.readFileSync(COUNTS_FILE, 'utf8');
  const oldMatch = counts.match(/'groupd-2024':\s*(\d+)/);
  if (!oldMatch) throw new Error(`${COUNTS_FILE}: HOME_CATALOG_COUNTS has no 'groupd-2024' entry to patch`);
  const delta = entries.length - Number(oldMatch[1]);
  counts = counts.replace(/'groupd-2024':\s*\d+/, `'groupd-2024': ${entries.length}`);
  counts = counts.replace(/(export const HOME_CATALOG_COUNTS = \{\n\s*total:\s*)(\d+)/,
    (m, pre, n) => `${pre}${Number(n) + delta}`);
  counts = counts.replace(/(export const HOME_EXAM_TEST_COUNTS = \{[^}]*?\bgroupd:\s*)(\d+)/s,
    (m, pre, n) => `${pre}${Number(n) + delta}`);
  fs.writeFileSync(COUNTS_FILE, counts);
  console.log(`Homepage seed counts patched (delta ${delta >= 0 ? '+' : ''}${delta}).`);
}

console.log(`GROUP_D_2024_TESTS: ${entries.length} tests (${fullCount} full + ${sectionalCount} sectional + ${chapterCount} chapters/${chapters.length} part tests) -> ${path.relative(ROOT, OUT_FILE)}`);
if (missing.length) console.log(`Shift files not present yet (${missing.length}): ${missing.join(', ')}`);
