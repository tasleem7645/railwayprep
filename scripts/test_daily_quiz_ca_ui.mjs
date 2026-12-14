import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('DailyQuizView & DailyAffairsView remove ServiceHub click-walls and follow Paper Light + Cool Midnight Dark Mode', () => {
  const files = [
    'src/components/DailyQuizView.jsx',
    'src/components/DailyAffairsView.jsx',
    'src/components/DailyQuizCard.jsx',
    'src/components/CurrentAffairsCapsuleCard.jsx',
    'src/components/InstantMcqDigestPanel.jsx',
    'src/components/DailyCrossPromoStrip.jsx',
  ];

  for (const rel of files) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const legacy of ['ServiceHub', 'ServiceBackBar', '#FFF3EC', '#FFE3D3']) {
      assert.ok(!src.includes(legacy), `${rel} must not contain legacy token ${legacy}`);
    }
    assert.ok(src.includes('dark:bg-[#141822]'), `${rel} missing dark:bg-[#141822]`);
    assert.ok(src.includes('dark:border-[#252B3B]'), `${rel} missing dark:border-[#252B3B]`);
  }

  const dqSrc = fs.readFileSync(path.join(rootDir, 'src/components/DailyQuizView.jsx'), 'utf8');
  const caSrc = fs.readFileSync(path.join(rootDir, 'src/components/DailyAffairsView.jsx'), 'utf8');
  const aiSrc = fs.readFileSync(path.join(rootDir, 'src/components/AiInlineActionCard.jsx'), 'utf8');

  for (const feature of [
    'rp-keep-dark',
    'getVisibleDailyQuizzes',
    'parseCmsQuizPayload',
    'RapidQuizRunnerModal',
    'buildChallengeUrl',
    'ContinueTestsSection',
    'CurrentAffairsCapsuleCard',
    'InstantMcqDigestPanel',
    'DailyCrossPromoStrip',
    'HABIT_DAYS',
  ]) {
    assert.ok(dqSrc.includes(feature), `DailyQuizView missing feature: ${feature}`);
  }

  for (const feature of [
    'rp-keep-dark',
    'getCurrentAffairsEntries',
    'parseCmsAffairsPayload',
    'CurrentAffairsCapsuleCard',
    'InstantMcqDigestPanel',
    'DailyCrossPromoStrip',
    'selectedMonth',
    'searchQuery',
  ]) {
    assert.ok(caSrc.includes(feature), `DailyAffairsView missing feature: ${feature}`);
  }

  assert.ok(aiSrc.includes("variant === 'adaptive'"), 'AiInlineActionCard must support adaptive Light/Dark variant');
});

test('Shared cross-promo strip promotes CBT Mock Tests (via TEST_COUNT_LABEL) and Digialm Answer Key Checker cleanly', () => {
  const promoSrc = fs.readFileSync(path.join(rootDir, 'src/components/DailyCrossPromoStrip.jsx'), 'utf8');
  assert.ok(promoSrc.includes('TEST_COUNT_LABEL'), 'DailyCrossPromoStrip should use TEST_COUNT_LABEL');
  assert.ok(promoSrc.includes('CBT Mock Tests'), 'Missing CBT Mock Tests promotion');
  assert.ok(promoSrc.includes('Digialm Answer Key Rank Checker'), 'Missing Digialm Answer Key Rank Checker promotion');
  assert.ok(promoSrc.includes('cutoff-predictor'), 'Missing cutoff-predictor route action');
});
