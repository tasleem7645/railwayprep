// Guard: Daily Full Live, Daily Subject Live and Weekend Mega pools are
// Railway-only (SSC = 0), and the homepage LeaderboardCard asks the backend
// for the Railway board. SSC and Railway never mix (standing rule).
// Run: node scripts/test_live_railway_only.mjs
import { register } from 'node:module';
import { readFileSync } from 'node:fs';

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

const { loadFullRailwayTests } = await import('../src/data/featuredHomeTests.js');
const { classifyLiveExam, getLiveTestSchedule, isFullLivePaper, isSubjectLivePaper } =
  await import('../src/utils/liveTestSchedule.js');
const { isSscTest } = await import('../src/utils/liveMixedPaper.js');
const { getWeeklyMegaMockStatus } = await import('../src/utils/liveMegaMock.js');

const tests = await loadFullRailwayTests();
const byId = new Map(tests.map((t) => [t.id, t]));
const errors = [];
const sscIn = (list) => list.filter((t) => isSscTest(t)).length;

const fullPool = tests.filter(isFullLivePaper);
const subjectPool = tests.filter(isSubjectLivePaper);
console.log(`catalog=${tests.length} fullPool=${fullPool.length} sscInFull=${sscIn(fullPool)} subjectPool=${subjectPool.length} sscInSubject=${sscIn(subjectPool)}`);
if (sscIn(fullPool)) errors.push(`Daily Full pool has ${sscIn(fullPool)} SSC tests`);
if (sscIn(subjectPool)) errors.push(`Daily Subject pool has ${sscIn(subjectPool)} SSC tests`);
for (const key of ['ntpc', 'alp', 'group-d', 'technician', 'rpf', 'je']) {
  const pool = fullPool.filter((t) => classifyLiveExam(t) === key);
  console.log(`  full ${key}=${pool.length} ssc=${sscIn(pool)}`);
  if (!pool.length) errors.push(`rotation exam ${key} has empty Railway pool`);
  if (sscIn(pool)) errors.push(`rotation exam ${key} pool has SSC tests`);
}

// Generation dry-run: yesterday + today + next 14 days, blueprint + every
// mixed-paper candidate must be Railway.
const sched = getLiveTestSchedule(tests, Date.now(), 14);
for (const entry of [sched.yesterday, sched.today, ...sched.upcoming]) {
  for (const slot of [entry.full, entry.subject]) {
    if (!slot) { errors.push(`${entry.dateKey} missing live slot`); continue; }
    const cfg = slot.baseTest.liveMixConfig;
    const ids = [cfg.blueprintTestId, ...cfg.candidateIds];
    const bad = ids.filter((id) => isSscTest(byId.get(id)) || String(id).startsWith('ssc-'));
    console.log(`${entry.dateKey} ${slot.kind} blueprint=${cfg.blueprintTestId} candidates=${cfg.candidateIds.length} ssc=${bad.length}`);
    if (bad.length) errors.push(`${entry.dateKey} ${slot.kind} has SSC sources: ${bad.join(',')}`);
    if (cfg.board !== 'railway') errors.push(`${entry.dateKey} ${slot.kind} board != railway`);
  }
}

// Weekend Mega: this week + next 8 weeks.
for (let w = 0; w < 9; w += 1) {
  const mega = getWeeklyMegaMockStatus(tests, Date.now() + w * 7 * 86400000);
  const cfg = mega.baseShift?.liveMixConfig;
  const ids = cfg ? [cfg.blueprintTestId, ...cfg.candidateIds] : [];
  const bad = ids.filter((id) => isSscTest(byId.get(id)) || String(id).startsWith('ssc-'));
  console.log(`mega ${mega.weekKey} blueprint=${cfg?.blueprintTestId} candidates=${cfg?.candidateIds.length} ssc=${bad.length}`);
  if (!cfg || bad.length) errors.push(`mega ${mega.weekKey} SSC sources: ${bad.join(',')}`);
}

// Homepage/live leaderboard card must request the Railway board explicitly
// (no p_board = mixed Railway+SSC on weekly/monthly/yearly periods).
const card = readFileSync(new URL('../src/components/LeaderboardCard.jsx', import.meta.url), 'utf8');
if (!card.includes('p_board: board') || !card.includes("board = 'railway'")) {
  errors.push('LeaderboardCard does not default to p_board railway');
}

if (errors.length) {
  console.error('Live Railway-only check FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('Live Railway-only check OK: SSC=0 in Daily Full, Daily Subject, Weekend Mega generation; leaderboard board=railway.');
