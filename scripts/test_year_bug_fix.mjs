import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyCatalogTest, EXAM_CATALOG_DEFS, mapTrackKeyToNestedState } from '../src/utils/testSeriesHierarchy.js';
import { TEST_CYCLE_META, enrichTestsWithCycleMeta } from '../src/utils/testCycleMeta.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// Expected counts per examYear in src/data metadata (featured samples add +1
// to ntpc-grad-2024/2025, tech3-2024, groupd-2025, alp-2026-cbt1).
const EXPECTED = {
  'ntpc-ug-2024': 368,
  'ntpc-ug-2025': 225, // UG 2025 CBT-1 (CEN 07/2025) added after year-bug fix
  'ntpc-grad-2024-cbt2': 12,
  'ntpc-grad-2025-cbt2': 6,
  'ntpc-ug-2024-cbt2': 6,
  'ntpc-ug-2025-cbt2': 6,
  'ntpc-grad-cbt2-pool': 15,
  'ntpc-ug-cbt2-pool': 15,
  'ntpc-grad-2024': 283,
  'ntpc-grad-2025': 145,
  'alp-2026-cbt1': 37,
  'alp-2025-cbt1': 40,
  'alp-2025-cbt2': 10,
  'alp-2025-cbt2-part-b': 30,
  'alp-2024-cbt1': 104,
  'alp-2024-cbt2': 44,
  'alp-2024-cbt2-part-b': 195,
  'je-2024-cbt1': 77,
  'je-2024-cbt2': 129,
  'je-2025-cbt1': 68,
  'groupd-2024': 723,
  'groupd-2025': 53,
  'tech3-2024': 116,
  'tech1-2024': 49,
  'rpf-2024-si': 113,
  'rpf-2024-constable': 253,
};

function examYearCounts() {
  const counts = {};
  for (const f of fs.readdirSync(path.join(root, 'src/data'))) {
    if (!f.endsWith('.js')) continue;
    const s = read(`src/data/${f}`);
    for (const m of s.matchAll(/examYear["']?\s*:\s*["']([^"']+)["']/g)) {
      counts[m[1]] = (counts[m[1]] || 0) + 1;
    }
  }
  return counts;
}

test('examYear keys are CEN-year standard keys with unchanged counts', () => {
  assert.deepEqual(examYearCounts(), EXPECTED);
});

test('no stale year-bug keys anywhere in src', () => {
  const bad = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(js|jsx)$/.test(e.name)) {
        const s = fs.readFileSync(p, 'utf8');
        if (/rrbNtpcUg2025_shift|examYear["']?\s*[:=]==?\s*["'](2025|cbt2|cbt2-part-b)["']/.test(s)) bad.push(p);
      }
    }
  };
  walk(path.join(root, 'src'));
  assert.deepEqual(bad, []);
});

test('renamed question files exist', () => {
  for (let i = 1; i <= 57; i++) assert.ok(fs.existsSync(path.join(root, `src/data/ntpcug/rrbNtpcUg2024_shift${i}.json`)), `ug shift ${i}`);
  for (let i = 1; i <= 9; i++) assert.ok(fs.existsSync(path.join(root, `src/data/alp2026Shift${i}Bilingual.json`)), `alp shift ${i}`);
});

test('every examYear has CEN + held-in meta and enrichment surfaces it', () => {
  for (const key of Object.keys(EXPECTED)) assert.ok(TEST_CYCLE_META[key], key);
  const [t] = enrichTestsWithCycleMeta([{ id: 'x', examYear: 'ntpc-ug-2024', subTitle: '100 Qs' }]);
  assert.equal(t.cen, 'CEN 06/2024');
  assert.equal(t.heldIn, 'Aug–Sep 2025');
  assert.match(t.subTitle, /CEN 06\/2024 • Held in Aug–Sep 2025/);
});

test('hierarchy year tiles are CEN years with held-in subtitles', () => {
  for (const exam of EXAM_CATALOG_DEFS) {
    for (const y of exam.years) {
      if (y.key === 'chapter-pool') continue; // pooled chapter tile, not a CEN cycle
      assert.match(y.label, new RegExp(`^${y.key} Exam Cycle \\(CEN (RPF )?\\d\\d/${y.key}(?: & \\d\\d/${y.key})?\\)$`), `${exam.key} ${y.key}: ${y.label}`);
      assert.match(y.subtitle, /^(Held in |CBT-[12] Held in |SI Held in )/, `${exam.key} ${y.key} subtitle`);
    }
  }
});

test('classification lands in CEN-year tiles', () => {
  const cases = [
    [{ examYear: 'ntpc-ug-2024', exam: 'RRB NTPC UG CEN 06/2024', stage: 'CBT-1', category: 'full-mock' }, 'ntpc-ug', '2024'],
    [{ examYear: 'ntpc-grad-2025', exam: 'RRB NTPC Graduate CEN 06/2025', stage: 'CBT-1', category: 'full-mock' }, 'ntpc-grad', '2025'],
    [{ examYear: 'ntpc-grad-2024', exam: 'RRB NTPC Graduate CEN 05/2024', stage: 'CBT-1', category: 'full-mock' }, 'ntpc-grad', '2024'],
    [{ examYear: 'alp-2026-cbt1', exam: 'RRB ALP 2026', stage: 'CBT-1', category: 'full-shift' }, 'alp', '2026'],
    [{ examYear: 'alp-2025-cbt1', exam: 'RRB ALP 2025', stage: 'CBT-1', category: 'full-shift' }, 'alp', '2025'],
    [{ examYear: 'alp-2025-cbt2', stage: 'CBT-2', category: 'full-shift' }, 'alp', '2025'],
    [{ examYear: 'groupd-2025', exam: 'RRB Group D 2025 Level-1', stage: 'Level-1', category: 'full-mock' }, 'groupd', '2025'],
  ];
  for (const [t, examKey, yearKey] of cases) {
    const meta = classifyCatalogTest(t);
    assert.equal(meta.examKey, examKey, t.examYear);
    assert.equal(meta.yearKey, yearKey, t.examYear);
  }
  // Old deep-link aliases still resolve to the CEN-year tiles.
  assert.equal(mapTrackKeyToNestedState('ntpc-grad-2026').yearKey, '2025');
  assert.equal(mapTrackKeyToNestedState('ntpc-ug').yearKey, null); // two UG cycles: year step
  assert.equal(mapTrackKeyToNestedState('ntpc-ug-2025').yearKey, '2025');
  assert.equal(mapTrackKeyToNestedState('ntpc-ug-2024').yearKey, '2024');
});
