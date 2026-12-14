#!/usr/bin/env node
/**
 * Node checks for Group D 2024 site wiring (no browser needed):
 *  - hierarchy classification / selection normalization / track keys
 *  - every-shift sectionals (4 per shift) + access tiers (guest Set 1
 *    full+sectionals + chapter Part 1, login Sets 2-3, PRO rest + Parts 2+)
 *  - PYQ taxonomy year filters
 *  - metadata generator against a temp fixture (fake shift + chapter files)
 *  - regression: JE 2024/2025, ALP Part A/B 2024, Group D 2025 classification
 * Run: node scripts/test_groupd2024_wiring.mjs
 */
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

const { classifyCatalogTest, normalizeSelection, mapTrackKeyToNestedState, getExamCatalogStats, buildAnnotatedCatalog, EXAM_CATALOG_DEFS } =
  await imp('src/utils/testSeriesHierarchy.js');
const { isGuestDemoTest, isLoginFreeTest } = await imp('src/utils/testAccess.js');
const { EXAM_HIERARCHY } = await imp('src/utils/pyqTaxonomy.js');

let checks = 0;
const eq = (actual, expected, msg) => { assert.deepStrictEqual(actual, expected, msg); checks += 1; };
const ok = (cond, msg) => { assert.ok(cond, msg); checks += 1; };

// --- Generator fixture: sets 1,2,3,10,101 + 2 chapter files ---
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'groupd2024-'));
const gdDir = path.join(tmp, 'src/data/groupd');
fs.mkdirSync(path.join(gdDir, 'chapters2024'), { recursive: true });
const fakeQ = (section, chapter) => ({ id: 1, section, chapter, question: { en: 'Q?', hi: 'प्र?' }, options: { en: ['a', 'b', 'c', 'd'], hi: ['a', 'b', 'c', 'd'] }, correctIndex: 0, correctIndexHi: 0 });
for (const n of [1, 2, 3, 10, 101]) {
  const qs = [
    ...Array.from({ length: 25 }, () => fakeQ('General Science', 'Physics: Light')),
    ...Array.from({ length: 25 }, () => fakeQ('Mathematics', 'Time and Work')),
    ...Array.from({ length: 30 }, () => fakeQ('General Intelligence & Reasoning', 'Coding-Decoding')),
    ...Array.from({ length: 20 }, () => fakeQ('General Awareness & Current Affairs', 'Awards and Sports')),
  ];
  fs.writeFileSync(path.join(gdDir, `rrbGroupD2024_shift${n}.json`), JSON.stringify(qs));
}
fs.writeFileSync(path.join(gdDir, 'chapters2024/maths-time-and-work.json'),
  JSON.stringify(Array.from({ length: 40 }, () => fakeQ('Mathematics', 'Time and Work'))));
fs.writeFileSync(path.join(gdDir, 'chapters2024/ga-awards-and-sports.json'),
  JSON.stringify(Array.from({ length: 30 }, () => fakeQ('General Awareness & Current Affairs', 'Awards, Honors & Sports'))));
execFileSync('node', [path.join(ROOT, 'scripts/generateGroupD2024Metadata.mjs'), '--root', tmp, '--no-counts'], { stdio: 'pipe' });
const { GROUP_D_2024_TESTS } = await import(pathToFileURL(path.join(tmp, 'src/data/groupD2024TestsData.js')).href);

eq(GROUP_D_2024_TESTS.length, 5 + 20 + 2, 'fixture: 5 full + 20 sectional (4/shift) + 2 chapter part tests (40Q/30Q pools = 1 part each)');
const byId = Object.fromEntries(GROUP_D_2024_TESTS.map((t) => [t.id, t]));
eq(byId['rrb-groupd-2024-shift1'].title, 'RRB Group D 2024: 27 Nov 2025 (Shift 1)');
eq(byId['rrb-groupd-2024-shift101'].title, 'RRB Group D 2024: 10 Feb 2026 (Shift 3)');
eq(byId['rrb-groupd-2024-shift10'].title, 'RRB Group D 2024: 02 Dec 2025 (Shift 1)');
ok(GROUP_D_2024_TESTS.every((t) => t.examYear === 'groupd-2024' && !('accessTier' in t)), 'examYear set, no accessTier');
eq(byId['rrb-groupd-2024-chapter-maths-time-and-work-part1'].totalQuestions, 40);
eq(byId['rrb-groupd-2024-chapter-maths-time-and-work-part1'].questionSource.file, './groupd/chapters2024/maths-time-and-work.json');
ok(!('groupDShiftNo' in byId['rrb-groupd-2024-chapter-maths-time-and-work-part1']), 'chapter has no groupDShiftNo');

// --- Hierarchy classification ---
for (const t of GROUP_D_2024_TESTS) {
  const meta = classifyCatalogTest(t);
  eq([meta.examKey, meta.yearKey, meta.cbtKey], ['groupd', '2024', 'level1'], `classify ${t.id}`);
}
eq(classifyCatalogTest(byId['rrb-groupd-2024-s1-maths']).modeKey, 'sectional');
eq(classifyCatalogTest(byId['rrb-groupd-2024-chapter-ga-awards-and-sports-part1']).sectionKey, 'ga');
eq(classifyCatalogTest(byId['rrb-groupd-2024-chapter-maths-time-and-work-part1']).sectionKey, 'maths');

// --- Access tiers ---
eq(isGuestDemoTest(byId['rrb-groupd-2024-shift1']), true, 'set1 guest');
eq(isGuestDemoTest(byId['rrb-groupd-2024-s1-science']), true, 'set1 sectional guest');
// Every fixture shift has all 4 sectionals, sliced from its own file.
for (const n of [1, 2, 3, 10, 101]) {
  for (const [slug, count] of [['science', 25], ['maths', 25], ['reasoning', 30], ['ga', 20]]) {
    const t = byId[`rrb-groupd-2024-s${n}-${slug}`];
    ok(t, `sectional s${n}-${slug} exists`);
    eq([t.groupDShiftNo, t.totalQuestions, t.questionSource.file],
      [n, count, `./groupd/rrbGroupD2024_shift${n}.json`], `s${n}-${slug} wiring`);
    eq(t.isFreeDemo, n === 1, `s${n}-${slug} isFreeDemo only set 1`);
    eq(classifyCatalogTest(t).sectionKey, slug, `s${n}-${slug} sectionKey`);
  }
}
eq(byId['rrb-groupd-2024-s1-maths'].badge, 'Sectional • Maths • Set 1 (FREE)');
eq(byId['rrb-groupd-2024-s2-maths'].badge, 'Sectional • Maths • Set 2 (LOGIN FREE)');
eq(byId['rrb-groupd-2024-s3-ga'].badge, 'Sectional • GA • Set 3 (LOGIN FREE)');
eq(byId['rrb-groupd-2024-s10-reasoning'].badge, 'Sectional • Reasoning • Set 10 (PRO)');
ok(byId['rrb-groupd-2024-s101-science'].title.includes('Set 101') && byId['rrb-groupd-2024-s101-science'].title.includes('10 Feb 2026 Shift 3'), 's101 title findable');
ok(byId['rrb-groupd-2024-s101-science'].titleHi.includes('सेट 101'), 's101 Hindi title');
// Fixture access counts: guest 1 full + 4 sec, login 2 full + 8 sec, PRO rest.
eq(GROUP_D_2024_TESTS.filter(isGuestDemoTest).length, 7, 'fixture guest = 5 + 2 chapter Part 1');
eq(GROUP_D_2024_TESTS.filter(isLoginFreeTest).length, 10, 'fixture login = 10');
eq(GROUP_D_2024_TESTS.filter((t) => !isGuestDemoTest(t) && !isLoginFreeTest(t)).length, 10, 'fixture PRO = 10');
for (const id of ['rrb-groupd-2024-shift2', 'rrb-groupd-2024-shift3', 'rrb-groupd-2024-s2-science', 'rrb-groupd-2024-s3-ga']) {
  eq(isGuestDemoTest(byId[id]), false, `${id} not guest`);
  eq(isLoginFreeTest(byId[id]), true, `${id} login-free`);
}
for (const id of ['rrb-groupd-2024-shift10', 'rrb-groupd-2024-shift101', 'rrb-groupd-2024-s10-maths', 'rrb-groupd-2024-s101-ga']) {
  eq(isGuestDemoTest(byId[id]), false, `${id} not guest (shift1-substring trap)`);
  eq(isLoginFreeTest(byId[id]), false, `${id} not login-free -> PRO`);
}
// Chapter Mastery: Part 1 guest-free by exact chapterPartNo, never login-free.
for (const id of ['rrb-groupd-2024-chapter-maths-time-and-work-part1', 'rrb-groupd-2024-chapter-ga-awards-and-sports-part1']) {
  eq(isGuestDemoTest(byId[id]), true, `${id} Part 1 guest-free`);
  eq(isLoginFreeTest(byId[id]), false, `${id} not login-free`);
  eq(byId[id].chapterPartNo, 1, `${id} chapterPartNo=1`);
}
// Adversarial chapter id/title patterns stay PRO.
eq(isGuestDemoTest({ id: 'rrb-groupd-2024-chapter-s1-tricks', examYear: 'groupd-2024', category: 'chapter-wise', exam: 'RRB Group D 2024 Level-1', isFreeDemo: false }), false);
eq(isLoginFreeTest({ id: 'rrb-groupd-2024-chapter-x', examYear: 'groupd-2024', category: 'chapter-wise', groupDShiftNo: 2 }), false);

// --- Selection / track keys ---
eq(mapTrackKeyToNestedState('groupd'), { examKey: 'groupd', yearKey: null, cbtKey: 'level1', modeKey: null, sectionKey: null, tradeKey: null });
eq(mapTrackKeyToNestedState('groupd-2024').yearKey, '2024');
eq(mapTrackKeyToNestedState('groupd-2025').yearKey, '2025');
eq(normalizeSelection({ examKey: 'groupd', yearKey: '2024', modeKey: 'chapter', sectionKey: 'maths' }),
  { examKey: 'groupd', cbtKey: 'level1', yearKey: '2024', modeKey: 'chapter', sectionKey: 'maths', tradeKey: null });
eq(normalizeSelection({ examKey: 'groupd', yearKey: 'all' }).yearKey, 'all', 'All Years combined survives');
eq(normalizeSelection({ examKey: 'groupd', yearKey: '2026' }).yearKey, null, 'invalid year -> year step');
const gdDef = EXAM_CATALOG_DEFS.find((e) => e.key === 'groupd');
eq(gdDef.years.map((y) => y.key), ['2025', '2024']);
ok(gdDef.years[0].label.includes('CEN 09/2025') && gdDef.years[1].label.includes('CEN 08/2024'), 'CEN labels');
ok(gdDef.stages[0].modes.includes('chapter'), 'chapter mode enabled');

// --- PYQ taxonomy ---
const gdYears = EXAM_HIERARCHY.find((e) => e.key === 'groupd').years;
eq(gdYears.map((y) => y.key), ['groupd-2025', 'groupd-2024']);
const f2024 = gdYears.find((y) => y.key === 'groupd-2024').filter;
eq(GROUP_D_2024_TESTS.filter(f2024).length, 5, 'PYQ 2024 = full shifts only');

// --- Regression on real catalog data ---
const { GROUP_D_TESTS } = await imp('src/data/groupDTestsData.js');
eq(GROUP_D_TESTS.length, 52, 'Group D 2025 still 52');
ok(GROUP_D_TESTS.every((t) => classifyCatalogTest(t).yearKey === '2025'), '2025 stays 2025');
eq(isGuestDemoTest(GROUP_D_TESTS.find((t) => t.id === 'rrb-groupd-2025-shift1')), true);
eq(isGuestDemoTest(GROUP_D_TESTS.find((t) => t.id === 'rrb-groupd-2025-shift10')), false, '2025 shift10 no longer guest via substring');
eq(isLoginFreeTest(GROUP_D_TESTS.find((t) => t.id === 'rrb-groupd-2025-shift2')), true);

const { JE2024_CBT1_TESTS } = await imp('src/data/je2024Cbt1TestsData.js');
const { JE2025_CBT1_TESTS } = await imp('src/data/je2025Cbt1TestsData.js');
ok(JE2024_CBT1_TESTS.every((t) => { const m = classifyCatalogTest(t); return m.examKey === 'je' && m.yearKey === '2024'; }), 'JE 2024 intact');
ok(JE2025_CBT1_TESTS.every((t) => { const m = classifyCatalogTest(t); return m.examKey === 'je' && m.yearKey === '2025'; }), 'JE 2025 intact');

const { ALP2024_CBT2_PART_A_TESTS } = await imp('src/data/alp2024Cbt2TestsData.js');
const { ALP2024_CBT2_PART_B_TESTS } = await imp('src/data/alp2024Cbt2PartBTestsData.js');
ok(ALP2024_CBT2_PART_A_TESTS.every((t) => { const m = classifyCatalogTest(t); return m.examKey === 'alp' && m.yearKey === '2024' && m.cbtKey === 'cbt2-a'; }), 'ALP Part A 2024 intact');
ok(ALP2024_CBT2_PART_B_TESTS.every((t) => { const m = classifyCatalogTest(t); return m.examKey === 'alp' && m.yearKey === '2024' && m.cbtKey === 'cbt2-b'; }), 'ALP Part B 2024 intact');

// --- Honest dynamic counts ---
const stats = getExamCatalogStats(buildAnnotatedCatalog([...GROUP_D_TESTS, ...GROUP_D_2024_TESTS]));
eq(stats.groupd.byYear['2025'], { total: 52, full: 48, sectional: 4, chapter: 0 });
eq(stats.groupd.byYear['2024'], { total: 27, full: 5, sectional: 20, chapter: 2 });
eq(stats.groupd.total, 79);

// --- Real generated metadata: 101 full + 404 sectional + 34 chapters/218 parts ---
const real = await imp('src/data/groupD2024TestsData.js');
const realTests = real.GROUP_D_2024_TESTS;
eq(realTests.length, 723, 'real total 723 = 101+404+218');
eq(realTests.filter((t) => t.category === 'full-mock').length, 101, 'real full 101');
eq(realTests.filter((t) => t.category === 'chapter-wise').length, 218, 'real chapter part tests 218');
eq(new Set(realTests.filter((t) => t.category === 'chapter-wise').map((t) => t.chapterSlug)).size, 34, 'real chapters 34');
const realSectionals = realTests.filter((t) => t.category === 'sectional');
eq(realSectionals.length, 404, 'real sectionals 404');
eq(new Set(realTests.map((t) => t.id)).size, realTests.length, 'no duplicate ids');
for (const [slug, count] of [['science', 25], ['maths', 25], ['reasoning', 30], ['ga', 20]]) {
  const sub = realSectionals.filter((t) => classifyCatalogTest(t).sectionKey === slug);
  eq(sub.length, 101, `real ${slug} sectionals 101`);
  ok(sub.every((t) => t.totalQuestions === count && t.maxMarks === count), `real ${slug} ${count} Qs each`);
  eq(sub.map((t) => t.groupDShiftNo), Array.from({ length: 101 }, (_, i) => i + 1), `real ${slug} sets 1..101 in order`);
}
eq(realTests.filter(isGuestDemoTest).length, 39, 'real guest = 1 full + 4 sectional + 34 chapter Part 1');
eq(realTests.filter(isLoginFreeTest).length, 10, 'real login = 2 full + 8 sectional');
eq(realTests.filter((t) => !isGuestDemoTest(t) && !isLoginFreeTest(t)).length, 674, 'real PRO = 98 full + 392 sectional + 184 chapter Parts 2+');
ok(realSectionals.every((t) => t.isFreeDemo === (t.groupDShiftNo === 1)), 'real isFreeDemo only set 1 sectionals');
// Slice spot-check: sets 1/37/101 sectionals match their shift JSON blocks.
for (const n of [1, 37, 101]) {
  const qs = JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/groupd/rrbGroupD2024_shift${n}.json`), 'utf8'));
  for (const t of realSectionals.filter((x) => x.groupDShiftNo === n)) {
    const [a, b] = t.questionSource.slice;
    const block = qs.slice(a, b);
    eq(block.length, t.totalQuestions, `${t.id} slice length`);
    ok(block.every((q) => q.section === t.sections[0]), `${t.id} slice section block`);
    ok(block.every((q) => Number.isInteger(q.correctIndex) && Number.isInteger(q.correctIndexHi)), `${t.id} EN/HI correctIndex present`);
  }
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`groupd2024 wiring: all ${checks} checks passed`);
