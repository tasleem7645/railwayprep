import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NTPC_UG_2025_CBT1_TESTS as T } from '../src/data/ntpcUg2025Cbt1TestsData.js';
import { classifyCatalogTest, mapTrackKeyToNestedState, EXAM_CATALOG_DEFS } from '../src/utils/testSeriesHierarchy.js';
import { isGuestDemoTest, isLoginFreeTest } from '../src/utils/testAccess.js';
import { enrichTestsWithCycleMeta } from '../src/utils/testCycleMeta.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('counts: 32 full + 160 sectional + 33 chapter = 225, unique ids', () => {
  assert.equal(T.length, 225);
  assert.equal(T.filter((t) => t.category === 'full-mock').length, 32);
  assert.equal(T.filter((t) => t.category === 'sectional').length, 160);
  assert.equal(T.filter((t) => t.category === 'chapter-wise').length, 33);
  assert.equal(new Set(T.map((t) => t.id)).size, 225);
  assert.ok(T.every((t) => t.examYear === 'ntpc-ug-2025' && t.cen === 'CEN 07/2025'));
});

test('access: Set1+sectionals+first chapter free, Sets2-3 login, rest pass', () => {
  const free = T.filter(isGuestDemoTest);
  assert.equal(free.length, 7); // Set 1 full + 5 sectionals + 1 chapter
  assert.equal(T.filter(isLoginFreeTest).length, 12); // Sets 2-3 full+sectionals
  assert.ok(T.filter((t) => t.accessTier === 'pass').every((t) => !isGuestDemoTest(t) && !isLoginFreeTest(t)));
  // shift10-19 substring trap: none guest-free
  assert.ok(T.filter((t) => /shift1[0-9]\b/.test(t.id)).every((t) => !isGuestDemoTest(t)));
});

test('classification: all ntpc-ug / 2025 / cbt1, modes correct', () => {
  for (const t of T) {
    const m = classifyCatalogTest(t);
    assert.deepEqual([m.examKey, m.yearKey, m.cbtKey], ['ntpc-ug', '2025', 'cbt1'], t.id);
    assert.equal(m.modeKey, t.category === 'sectional' ? 'sectional' : t.category === 'chapter-wise' ? 'chapter' : 'full');
  }
  assert.equal(mapTrackKeyToNestedState('ntpc-ug-2025').yearKey, '2025');
  assert.equal(mapTrackKeyToNestedState('ntpc-ug-2024').yearKey, '2024');
  const def = EXAM_CATALOG_DEFS.find((e) => e.key === 'ntpc-ug');
  assert.deepEqual(def.years.map((y) => y.key), ['2025', '2024', 'chapter-pool']); // chapter-pool = CBT-2 pool tile
});

test('questions: 3200 bilingual, correctIndex===correctIndexHi, GA/Maths/Reasoning order', () => {
  let total = 0; let visuals = 0;
  for (let n = 1; n <= 32; n++) {
    const qs = JSON.parse(fs.readFileSync(path.join(root, `src/data/ntpcug/rrbNtpcUg2025Cbt1_shift${n}.json`), 'utf8'));
    assert.equal(qs.length, 100);
    assert.deepEqual(qs.slice(0, 40).map((q) => q.section), Array(40).fill('General Awareness'));
    assert.deepEqual(qs.slice(40, 70).map((q) => q.section), Array(30).fill('Mathematics'));
    assert.deepEqual(qs.slice(70).map((q) => q.section), Array(30).fill('General Intelligence & Reasoning'));
    for (const q of qs) {
      total++;
      assert.equal(q.correctIndex, q.correctIndexHi);
      assert.equal(q.options.en.length, 4); assert.equal(q.options.hi.length, 4);
      assert.ok(q.question.en && q.question.hi && q.chapter && q.solution.en && q.solution.hi);
      if (q.image) { visuals++; assert.ok(fs.existsSync(path.join(root, 'public', q.image))); assert.ok(fs.existsSync(path.join(root, 'public', q.image_hi))); }
    }
  }
  assert.equal(total, 3200); assert.equal(visuals, 5);
});

test('chapter pools sum to 3200; sectional counts match source filters', () => {
  assert.equal(T.filter((t) => t.category === 'chapter-wise').reduce((a, t) => a + t.totalQuestions, 0), 3200);
  for (const t of T.filter((x) => x.category === 'sectional' && ['gk', 'ca'].includes(x.sectionalSubject))) {
    const qs = JSON.parse(fs.readFileSync(path.join(root, 'src/data', t.questionSource.file.replace('./', '')), 'utf8'));
    assert.equal(qs.filter((q) => q.subSection === t.sectionalSubject.toUpperCase()).length, t.totalQuestions, t.id);
  }
});

test('cycle meta enrichment adds CEN + Held-in', () => {
  const [t] = enrichTestsWithCycleMeta([T[0]]);
  assert.equal(t.cen, 'CEN 07/2025'); assert.equal(t.heldIn, 'May–Jun 2026');
  assert.match(t.subTitle, /CEN 07\/2025 • Held in May–Jun 2026/);
});
