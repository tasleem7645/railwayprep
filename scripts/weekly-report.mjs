// Weekly report skeleton — local facts only, GA numbers filled by owner.
//
//   node scripts/weekly-report.mjs           (today, IST)
//   npm run report:weekly
//
// Prints a markdown summary: route/sitemap counts from the repo, daily
// content freshness (same logic as check-daily-content.mjs), and blank
// placeholders for GA4 numbers. It invents NO traffic/revenue figures —
// copy the GA section from Analytics (Reports > Acquisition/Engagement,
// and Key events) for the week.

import { readFileSync, existsSync } from 'node:fs';
import { CURRENT_AFFAIRS_ENTRIES } from '../src/data/currentAffairsData.js';
import { getVisibleDailyQuizzes } from '../src/data/dailyQuizzesData.js';
import { SEO_ROUTES } from '../src/utils/seoConfig.js';

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const weekAgo = new Date(Date.now() - 6 * 86_400_000).toLocaleDateString('en-CA', {
  timeZone: 'Asia/Kolkata',
});

// --- Local facts -----------------------------------------------------------
const hindiRoutes = SEO_ROUTES.filter((r) => String(r.routeKey).startsWith('hi')).length;

let sitemapUrls = null;
if (existsSync(new URL('../public/sitemap.xml', import.meta.url))) {
  const xml = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  sitemapUrls = (xml.match(/<loc>/g) || []).length;
}

const dated = CURRENT_AFFAIRS_ENTRIES.filter((e) => e.date);
const evergreen = CURRENT_AFFAIRS_ENTRIES.filter((e) => !e.date);
const datedThisWeek = dated.filter((e) => e.date >= weekAgo && e.date <= today);
const latest = dated.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
const visibleQuizzes = getVisibleDailyQuizzes(today);
const liveQuizzes = visibleQuizzes.filter((q) => q.tag === 'TODAY LIVE' || q.tag === 'CBT-2 SPECIAL');
const archiveQuizzes = visibleQuizzes.filter((q) => q.tag === 'ARCHIVE');

console.log(`# RailwayPrep weekly report — week ending ${today} (IST)`);
console.log('');
console.log('## Site (from repo, automatic)');
console.log(`- SEO routes in code: ${SEO_ROUTES.length} (${hindiRoutes} Hindi)`);
console.log(`- Sitemap URLs: ${sitemapUrls ?? 'public/sitemap.xml not found — run npm run build'}`);
console.log(
  `- Current affairs: ${datedThisWeek.length} dated entr${datedThisWeek.length === 1 ? 'y' : 'ies'} this week` +
    ` · latest ${latest ? `${latest.date} (${latest.titleEn})` : 'none yet'}` +
    ` · ${evergreen.length} evergreen capsules`
);
console.log(
  `- Daily quiz pool: ${liveQuizzes.length} live, ${archiveQuizzes.length} archive` +
    ' (rotating pool — rotate tags when publishing a new set)'
);
console.log('');
console.log('## Traffic & funnel (fill from GA4 — do not guess)');
console.log('GA4 > Reports, date range = last 7 days vs previous 7 days:');
console.log('- Active users: ____ (prev ____)');
console.log('- Sessions: ____ · Views: ____ · Engagement rate: ____%');
console.log('- Top source/medium: ____ · Google organic sessions: ____');
console.log('- Top 5 pages: ____');
console.log('- Key events: sign_up ____ · mock_start ____ · mock_complete ____');
console.log('  daily_quiz_attempt ____ · pricing_view ____ · pass_pro_click ____');
console.log('  payment_utr_submit ____ · telegram_click ____ · referral_share ____');
console.log('- Funnel check: mock_start→mock_complete ____% · pricing_view→pass_pro_click ____%');
console.log('');
console.log('## Money (fill manually)');
console.log('- Pass Pro sales this week: ____ · Revenue: ₹____ · Pending UTR approvals: ____');
console.log('- AdSense: not applied yet / earnings ₹____');
console.log('');
console.log('## Decisions for next week');
console.log('- What worked: ____');
console.log('- What to fix first: ____');
console.log('- Daily content: CA entry added every day? Y/N — if N, who adds it tomorrow: ____');
