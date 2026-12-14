#!/usr/bin/env node
/**
 * Node checks for Group D 2024 site wiring (no browser needed):
 *  - hierarchy classification / selection normalization / track keys
 *  - access tiers (guest Shift 1, login Shifts 2-3, PRO rest + chapters)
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

eq(GROUP_D_2024_TESTS.length, 5 + 4 + 2, 'fixture: 5 full + 4 sectional + 2 chapter');
const byId = Object.fromEntries(GROUP_D_2024_TESTS.map((t) => [t.id, t]));
eq(byId['rrb-groupd-2024-shift1'].title, 'RRB Group D 2024: 27 Nov 2025 (Shift 1)');
eq(byId['rrb-groupd-2024-shift101'].title, 'RRB Group D 2024: 10 Feb 2026 (Shift 3)');
eq(byId['rrb-groupd-2024-shift10'].title, 'RRB Group D 2024: 02 Dec 2025 (Shift 1)');
ok(GROUP_D_2024_TESTS.every((t) => t.examYear === 'groupd-2024' && !('accessTier' in t)), 'examYear set, no accessTier');
eq(byId['rrb-groupd-2024-chapter-maths-time-and-work'].totalQuestions, 40);
eq(byId['rrb-groupd-2024-chapter-maths-time-and-work'].questionSource.file, './groupd/chapters2024/maths-time-and-work.json');
ok(!('groupDShiftNo' in byId['rrb-groupd-2024-chapter-maths-time-and-work']), 'chapter has no groupDShiftNo');

// --- Hierarchy classification ---
for (const t of GROUP_D_2024_TESTS) {
  const meta = classifyCatalogTest(t);
  eq([meta.examKey, meta.yearKey, meta.cbtKey], ['groupd', '2024', 'level1'], `classify ${t.id}`);
}
eq(classifyCatalogTest(byId['rrb-groupd-2024-s1-maths']).modeKey, 'sectional');
eq(classifyCatalogTest(byId['rrb-groupd-2024-chapter-ga-awards-and-sports']).sectionKey, 'ga');
eq(classifyCatalogTest(byId['rrb-groupd-2024-chapter-maths-time-and-work']).sectionKey, 'maths');

// --- Access tiers ---
eq(isGuestDemoTest(byId['rrb-groupd-2024-shift1']), true, 'set1 guest');
eq(isGuestDemoTest(byId['rrb-groupd-2024-s1-science']), true, 'set1 sectional guest');
for (const id of ['rrb-groupd-2024-shift2', 'rrb-groupd-2024-shift3']) {
  eq(isGuestDemoTest(byId[id]), false, `${id} not guest`);
  eq(isLoginFreeTest(byId[id]), true, `${id} login-free`);
}
for (const id of ['rrb-groupd-2024-shift10', 'rrb-groupd-2024-shift101',
  'rrb-groupd-2024-chapter-maths-time-and-work', 'rrb-groupd-2024-chapter-ga-awards-and-sports']) {
  eq(isGuestDemoTest(byId[id]), false, `${id} not guest (shift1-substring trap)`);
  eq(isLoginFreeTest(byId[id]), false, `${id} not login-free -> PRO`);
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
eq(stats.groupd.byYear['2024'], { total: 11, full: 5, sectional: 4, chapter: 2 });
eq(stats.groupd.total, 63);

// --- Real generated metadata (empty until data lands) ---
const real = await imp('src/data/groupD2024TestsData.js');
ok(Array.isArray(real.GROUP_D_2024_TESTS), 'real GROUP_D_2024_TESTS is an array (empty fallback)');

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`groupd2024 wiring: all ${checks} checks passed`);
