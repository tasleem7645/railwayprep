// Daily content freshness check — run before/after publishing each day:
//
//   node scripts/check-daily-content.mjs            (today, IST)
//   node scripts/check-daily-content.mjs 2026-12-12 (specific date)
//
// Reports whether today's current-affairs entry exists and what the
// daily-quiz pool looks like. It never generates or back-dates content:
// a missing entry is reported as missing so a human/automation can add a
// real one to src/data/currentAffairsData.js (format documented there).
// Exit code 0 = today's CA entry present, 1 = missing (usable in CI/cron).

import { CURRENT_AFFAIRS_ENTRIES } from '../src/data/currentAffairsData.js';
import { DAILY_QUIZZES } from '../src/data/dailyQuizzesData.js';

function istToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
}

const date = process.argv[2] || istToday();
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error(`Invalid date "${date}" — expected YYYY-MM-DD`);
  process.exit(2);
}

const dated = CURRENT_AFFAIRS_ENTRIES.filter((e) => e.date);
const evergreen = CURRENT_AFFAIRS_ENTRIES.filter((e) => !e.date);
const todays = dated.filter((e) => e.date === date);
const latest = dated.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];

const liveQuizzes = DAILY_QUIZZES.filter((q) => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
const archiveQuizzes = DAILY_QUIZZES.filter((q) => q.tag === 'ARCHIVE');

console.log(`Daily content check for ${date} (IST)`);
console.log('----------------------------------------');
if (todays.length) {
  console.log(`✅ Current affairs: ${todays.length} entr${todays.length === 1 ? 'y' : 'ies'} dated today`);
  todays.forEach((e) => console.log(`   - [${e.tag}] ${e.titleEn}`));
} else {
  console.log('❌ Current affairs: NO entry dated today.');
  console.log(
    latest
      ? `   Latest dated entry: ${latest.date} — ${latest.titleEn}`
      : '   No dated entries yet (only evergreen capsules).'
  );
  console.log('   Add a real entry to src/data/currentAffairsData.js with');
  console.log(`   { id, date: '${date}', tag, titleEn, titleHi, points, pointsHi }.`);
  console.log('   The /current-affairs page honestly shows "not added yet" until then.');
}
console.log(
  `ℹ️  Evergreen CA capsules: ${evergreen.length} · dated entries total: ${dated.length}`
);
console.log(
  `ℹ️  Daily quiz pool: ${liveQuizzes.length} live (${liveQuizzes
    .map((q) => `${q.title} [${q.questions?.length || q.questionsCount || '?'} Qs]`)
    .join('; ')}) · ${archiveQuizzes.length} archive`
);
console.log(
  '   Note: daily quizzes are a rotating pool tagged TODAY LIVE, not date-stamped;'
);
console.log('   rotate tags in src/data/dailyQuizzesData.js when publishing a new set.');

process.exit(todays.length ? 0 : 1);
