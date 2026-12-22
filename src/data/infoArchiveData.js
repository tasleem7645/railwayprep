// Archive sections for the Batch 7 archive pages. Imported ONLY by the
// lazy InfoPageView and scripts/generate-seo-pages.mjs so the dated quiz
// question bank stays out of the main bundle (seoConfig imports
// infoPagesData, which must stay light).

import { DATED_DAILY_QUIZZES } from './datedDailyQuizzes.js';
import { CURRENT_AFFAIRS_ENTRIES } from './currentAffairsData.js';

export function withArchiveSections(page) {
  if (!page) return page;
  if (page.routeKey === 'daily-quiz-archive') {
    const sets = [...DATED_DAILY_QUIZZES].sort((a, b) => b.date.localeCompare(a.date));
    return {
      ...page,
      answer: `Every dated daily quiz set stays available in the archive after its day. ${sets.length} dated sets are listed below, newest first — open the Daily Quiz page and choose the archive set to attempt it with answers and explanations in Hindi and English.`,
      facts: [
        ['Dated sets in archive', String(sets.length)],
        ['Latest set', sets[0] ? sets[0].title : '—'],
        ...page.facts,
      ],
      sections: [{
        heading: 'Date-wise daily quiz sets',
        table: {
          columns: ['Date', 'Quiz set', 'Questions'],
          rows: sets.map((s) => [s.date, s.title, String(s.questionsCount)]),
        },
        paragraphs: ['Attempt any set from the Daily Quiz page archive tab. Each question carries a step-by-step explanation in Hindi and English, and completing a set counts towards your study streak.'],
      }],
    };
  }
  if (page.routeKey === 'current-affairs-archive') {
    const capsules = CURRENT_AFFAIRS_ENTRIES.filter((e) => e.date)
      .sort((a, b) => b.date.localeCompare(a.date));
    return {
      ...page,
      answer: `Daily current affairs capsules are archived date-wise so you can revise any day before your exam. ${capsules.length} dated capsules are listed below, newest first; open the Current Affairs page to read the full points in Hindi and English.`,
      facts: [
        ['Dated capsules', String(capsules.length)],
        ['Latest capsule', capsules[0] ? capsules[0].titleEn : '—'],
        ...page.facts,
      ],
      sections: [{
        heading: 'Date-wise current affairs capsules',
        table: {
          columns: ['Date', 'Capsule'],
          rows: capsules.map((e) => [e.date, e.titleEn]),
        },
        paragraphs: ['Read the full capsule points on the Current Affairs page and test yourself with the matching dated daily quiz set. Capsules are written from official sources such as PIB releases; a day without a capsule is shown honestly instead of back-dating content.'],
      }],
    };
  }
  return page;
}
