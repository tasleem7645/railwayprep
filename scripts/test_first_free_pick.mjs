// Guard: first-free pick must never cross boards, never pick a paid or
// login-gated paper, and must hide when a saved session / attempt exists.
// Also verifies every exam-home seed entry still exists in the real
// catalog as a guest-free full paper (seed drift check).
//   node scripts/test_first_free_pick.mjs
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

const { pickFirstFreeTest, boardOfTest } = await import('../src/utils/firstFreePick.js');
const { EXAM_HOME_SEED_TESTS } = await import('../src/data/examHomeSeed.js');
const { loadFullRailwayTests } = await import('../src/data/featuredHomeTests.js');
const { isGuestDemoTest } = await import('../src/utils/testAccess.js');
const { EXAM_CATALOG } = await import('../src/utils/examPreferences.js');

const errors = [];
const check = (name, cond) => {
  if (!cond) errors.push(name);
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
};

// 1) Every SSC preference picks an SSC paper from the seed pool — never Railway.
for (const meta of EXAM_CATALOG.filter((e) => e.board === 'SSC')) {
  const pick = pickFirstFreeTest({ prefId: meta.id, tests: EXAM_HOME_SEED_TESTS });
  if (pick) {
    check(`${meta.id} pick is SSC (${pick.id})`, boardOfTest(pick) === 'ssc');
    check(`${meta.id} pick is guest-free full paper`, isGuestDemoTest(pick) && String(pick.category).startsWith('full'));
  } else {
    console.log(`SKIP  ${meta.id} has no seed paper (honest no-seed)`);
  }
}

// 2) Every Railway preference with a seed picks a Railway paper.
for (const meta of EXAM_CATALOG.filter((e) => e.board === 'Railway (RRB)')) {
  const pick = pickFirstFreeTest({ prefId: meta.id, tests: EXAM_HOME_SEED_TESTS });
  if (pick) check(`${meta.id} pick is Railway (${pick.id})`, boardOfTest(pick) === 'railway');
  else console.log(`SKIP  ${meta.id} has no guest-free seed paper`);
}

// 3) SSC preference against a Railway-only pool returns null (no fallback).
const railwayOnly = EXAM_HOME_SEED_TESTS.filter((t) => boardOfTest(t) === 'railway');
check('SSC pref + Railway-only pool -> null', pickFirstFreeTest({ prefId: 'ssc-cgl', tests: railwayOnly }) === null);
const sscOnly = EXAM_HOME_SEED_TESTS.filter((t) => boardOfTest(t) === 'ssc');
check('Railway pref + SSC-only pool -> null', pickFirstFreeTest({ prefId: 'rrb-alp', tests: sscOnly }) === null);

// 4) Saved session hides the card (Resume wins).
check(
  'saved session -> null',
  pickFirstFreeTest({
    prefId: 'ssc-gd',
    tests: EXAM_HOME_SEED_TESTS,
    savedSessions: [{ testId: 'anything' }],
  }) === null
);

// 5) Attempted paper is not re-picked.
const gdPick = pickFirstFreeTest({ prefId: 'ssc-gd', tests: EXAM_HOME_SEED_TESTS });
check(
  'attempted seed paper -> null (seed-only pool)',
  pickFirstFreeTest({
    prefId: 'ssc-gd',
    tests: EXAM_HOME_SEED_TESTS,
    attemptSummaries: { [gdPick.id]: { attempted: 80 } },
  }) === null
);

// 6) Paid / login-gated papers are never picked.
check(
  'pass-tier paper -> null',
  pickFirstFreeTest({
    prefId: 'ssc-gd',
    tests: [{ id: 'x', examYear: 'ssc-gd-2026', category: 'full-mock', accessTier: 'pass' }],
  }) === null
);
check(
  'login-tier paper -> null',
  pickFirstFreeTest({
    prefId: 'ssc-gd',
    tests: [{ id: 'x', examYear: 'ssc-gd-2026', category: 'full-mock', accessTier: 'login' }],
  }) === null
);
check(
  'sectional paper -> null',
  pickFirstFreeTest({
    prefId: 'ssc-gd',
    tests: [{ id: 'x', examYear: 'ssc-gd-2026', category: 'sectional', accessTier: 'free' }],
  }) === null
);

// 7) Seed drift: every seed id exists in the full catalog, guest-free, full.
const catalog = await loadFullRailwayTests();
const byId = new Map(catalog.map((t) => [t.id, t]));
for (const seed of EXAM_HOME_SEED_TESTS) {
  const real = byId.get(seed.id);
  check(`seed ${seed.homePrefId} -> ${seed.id} exists in catalog`, Boolean(real));
  if (real) {
    check(`seed ${seed.id} guest-free in catalog`, isGuestDemoTest(real));
    check(`seed ${seed.id} full paper in catalog`, String(real.category || '').startsWith('full'));
    check(
      `seed ${seed.id} Q/min match catalog`,
      seed.totalQuestions === real.totalQuestions && seed.durationMinutes === real.durationMinutes
    );
  }
}

if (errors.length) {
  console.error(`\n${errors.length} FAILURES:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll first-free pick checks passed.');
