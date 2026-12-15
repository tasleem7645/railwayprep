import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Option C High-SEO Traffic Hubs follow Paper Light + Cool Midnight Dark Mode with zero legacy tokens', () => {
  const seoFiles = [
    'src/components/SyllabusView.jsx',
    'src/components/RrbZonePageView.jsx',
    'src/components/ExamLandingView.jsx',
    'src/components/CutoffPageView.jsx',
    'src/components/ExamVisuals.jsx',
    'src/components/SeoTemplateShell.jsx',
    'src/components/VisualBits.jsx',
    'src/components/InlineMiniPyqQuiz.jsx',
    'src/components/TelegramCta.jsx',
  ];

  const forbiddenLegacy = [
    '#102A43',
    '#F7F9FB',
    '#F5F8FC',
    '#FFF3EC',
    '#FFF9F5',
    '#EAF2F8',
    '#E1E9F1',
    '#E3EAF2',
    '#FDE8D7',
  ];

  for (const rel of seoFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const token of forbiddenLegacy) {
      assert.ok(!src.includes(token), `${rel} still contains legacy color token ${token}`);
    }
    const usesSharedCard = src.includes('SEO_CARD') || src.includes('SEO_PAGE');
    assert.ok(
      src.includes('dark:bg-[#141822]') || usesSharedCard,
      `${rel} missing dark:bg-[#141822] or SeoTemplateShell tokens`
    );
    assert.ok(
      src.includes('dark:border-[#252B3B]') || usesSharedCard,
      `${rel} missing dark:border-[#252B3B] or SeoTemplateShell tokens`
    );
  }

  for (const pageView of [
    'src/components/SyllabusView.jsx',
    'src/components/RrbZonePageView.jsx',
    'src/components/ExamLandingView.jsx',
    'src/components/CutoffPageView.jsx',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, pageView), 'utf8');
    assert.ok(src.includes('SEO_PAGE'), `${pageView} must use SEO_PAGE Flagship canvas`);
    assert.ok(src.includes('SEO_HERO'), `${pageView} must use SEO_HERO Charcoal masthead`);
  }
});

test('Option C hubs preserve 100% of SEO schemas, bilingual support, open AdSense content, and interactive filters', () => {
  const syl = fs.readFileSync(path.join(rootDir, 'src/components/SyllabusView.jsx'), 'utf8');
  for (const needle of ['RAILWAY_SYLLABUS', 'StageJourney', 'StageCard', 'SyllabusSubjectCard', 'buildPreparationStrategy', 'CHECKER_HREFS', 'CUTOFF_HREFS']) {
    assert.ok(syl.includes(needle), `SyllabusView missing ${needle}`);
  }

  const rrb = fs.readFileSync(path.join(rootDir, 'src/components/RrbZonePageView.jsx'), 'utf8');
  for (const needle of ['RRB_ZONE_SEO_ENTRIES', 'buildFaqPageSchema', 'buildBreadcrumbListSchema', 'InlineMiniPyqQuiz', 'fetchLatestLiveNotices', 'enableExamPushAlerts', 'Zone Spotlight']) {
    assert.ok(rrb.includes(needle), `RrbZonePageView missing ${needle}`);
  }

  const landing = fs.readFileSync(path.join(rootDir, 'src/components/ExamLandingView.jsx'), 'utf8');
  for (const needle of ['EXAM_PAGES', 'HINDI_PAGES', 'PYQ_WEIGHTAGE_STATS', 'buildFaqPageSchema', 'buildBreadcrumbListSchema', 'InlineMiniPyqQuiz', 'TelegramCta', 'QuickActionBar']) {
    assert.ok(landing.includes(needle), `ExamLandingView missing ${needle}`);
  }

  const cutoff = fs.readFileSync(path.join(rootDir, 'src/components/CutoffPageView.jsx'), 'utf8');
  for (const needle of ['CUTOFF_PAGES', 'buildFaqPageSchema', 'buildBreadcrumbListSchema', 'getCutoffBenchmark', 'CUTOFF_CATEGORIES', 'Reading the table without fooling yourself', 'A simple weekly routine to reach the safe score']) {
    assert.ok(cutoff.includes(needle), `CutoffPageView missing ${needle}`);
  }
});
