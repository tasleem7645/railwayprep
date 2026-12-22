// Guard: catalog counts must match the light counts module, every test must
// classify into its own exam (no silent fallthrough into ALP), and test ids
// must be unique. Run after merging any new test series:
//   node scripts/test_catalog_counts.mjs
import { register } from 'node:module';

register(
  'data:text/javascript,' +
    encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); }
  catch (e) {
    if (spec.startsWith('./') || spec.startsWith('../')) {
      for (const ext of ['.js', '.jsx', '.json']) {
        try { return await next(spec + ext, ctx); } catch {}
      }
    }
    throw e;
  }
}`),
);

const { loadFullRailwayTests, HOME_CATALOG_COUNTS, HOME_EXAM_TEST_COUNTS } =
  await import('../src/data/featuredHomeTests.js');
const { buildAnnotatedCatalog } = await import('../src/utils/testSeriesHierarchy.js');

const tests = await loadFullRailwayTests();
const errors = [];

if (tests.length !== HOME_CATALOG_COUNTS.total) {
  errors.push(`total: catalog ${tests.length} != HOME_CATALOG_COUNTS.total ${HOME_CATALOG_COUNTS.total}`);
}

const byExamYear = {};
const ids = new Map();
for (const t of tests) {
  byExamYear[t.examYear] = (byExamYear[t.examYear] || 0) + 1;
  ids.set(t.id, (ids.get(t.id) || 0) + 1);
}
for (const [ey, n] of Object.entries(byExamYear)) {
  if (HOME_CATALOG_COUNTS[ey] !== n) {
    errors.push(`examYear ${ey}: catalog ${n} != HOME_CATALOG_COUNTS ${HOME_CATALOG_COUNTS[ey]}`);
  }
}
for (const key of Object.keys(HOME_CATALOG_COUNTS)) {
  if (key !== 'total' && !(key in byExamYear)) {
    errors.push(`HOME_CATALOG_COUNTS has stale key ${key} (no such examYear in catalog)`);
  }
}

const byExamKey = {};
for (const { meta } of buildAnnotatedCatalog(tests)) {
  byExamKey[meta.examKey] = (byExamKey[meta.examKey] || 0) + 1;
}
for (const [key, n] of Object.entries(byExamKey)) {
  if (HOME_EXAM_TEST_COUNTS[key] !== n) {
    errors.push(`exam ${key}: classified ${n} != HOME_EXAM_TEST_COUNTS ${HOME_EXAM_TEST_COUNTS[key]}`);
  }
}

const dups = [...ids.entries()].filter(([, n]) => n > 1);
if (dups.length) {
  errors.push(`duplicate test ids: ${dups.map(([id, n]) => `${id} x${n}`).join(', ')}`);
}

if (errors.length) {
  console.error('Catalog count check FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`Catalog count check OK: ${tests.length} tests, ${Object.keys(byExamKey).length} exams, no duplicate ids.`);
