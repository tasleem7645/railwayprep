// Daily content freshness check — run before/after publishing each day:
//
//   node scripts/check-daily-content.mjs            (today, IST)
//   node scripts/check-daily-content.mjs 2026-12-12 (specific date)
//
// Reports whether the date's current-affairs entry and dated daily quiz
// exist, and how many future dated quizzes are already scheduled. It never
// generates or back-dates content: a missing entry is reported as missing
// so a human/automation can add a real one (formats documented in
// src/data/currentAffairsData.js and src/data/datedDailyQuizzes.js).
// Exit code 0 = CA entry and dated quiz both present for the date,
// 1 = either missing (usable in CI/cron).

import { CURRENT_AFFAIRS_ENTRIES } from '../src/data/currentAffairsData.js';
import { getVisibleDailyQuizzes, getScheduledDailyQuizzes } from '../src/data/dailyQuizzesData.js';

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

const visibleQuizzes = getVisibleDailyQuizzes(date);
const liveQuizzes = visibleQuizzes.filter((q) => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
const archiveQuizzes = visibleQuizzes.filter((q) => q.tag === 'ARCHIVE');
const datedQuizToday = visibleQuizzes.find((q) => q.date === date);
const scheduled = getScheduledDailyQuizzes(date);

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
if (datedQuizToday) {
  console.log(
    `✅ Daily quiz: dated set for ${date} — ${datedQuizToday.title} [${datedQuizToday.questions?.length || datedQuizToday.questionsCount} Qs]`
  );
} else {
  console.log(`❌ Daily quiz: NO dated set for ${date} (evergreen subject pool still shows).`);
  console.log('   Add one to src/data/datedDailyQuizzes.js; it appears automatically on its date (IST).');
}
console.log(
  scheduled.length
    ? `ℹ️  Scheduled future dated quizzes: ${scheduled.length} (${scheduled[0].date} to ${scheduled[scheduled.length - 1].date})`
    : '⚠️  No future dated quizzes scheduled — add the next sets to src/data/datedDailyQuizzes.js.'
);

process.exit(todays.length && datedQuizToday ? 0 : 1);
