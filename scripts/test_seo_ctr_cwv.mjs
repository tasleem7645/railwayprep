import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RRB_ZONE_SEO_ENTRIES } from '../src/data/seoExpansionData.js';
import { TEST_COUNT_LABEL } from '../src/constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('All 21 RRB zone pages use high-CTR 2026 Portal/Notice/Cutoff SEO metadata within SERP bounds', () => {
  assert.equal(RRB_ZONE_SEO_ENTRIES.length, 21);
  for (const z of RRB_ZONE_SEO_ENTRIES) {
    assert.ok(z.title.includes(z.name), `${z.slug} title missing zone name`);
    assert.ok(z.title.includes('2026') && z.title.includes('Cutoff'), `${z.slug} title missing 2026/Cutoff hook: ${z.title}`);
    assert.ok(z.title.length <= 68, `${z.slug} title too long (${z.title.length}): ${z.title}`);
    assert.ok(z.description.length <= 160, `${z.slug} description too long (${z.description.length})`);
    assert.ok(z.description.includes('official website') && z.description.includes('+'), `${z.slug} description missing CTA`);
  }
});

test('IndexNow script submits complete sitemap URL list without 200-URL truncation', () => {
  const indexnow = read('scripts/ping-indexnow.mjs');
  assert.ok(!indexnow.includes('.slice(0, 200)'), 'ping-indexnow.mjs must not truncate sitemap at 200 URLs');
  assert.ok(indexnow.includes('BATCH_SIZE'), 'ping-indexnow.mjs should support batching full sitemap');

  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.scripts['seo:indexnow'], 'node scripts/ping-indexnow.mjs');
});

test('Static SEO generator uses TEST_COUNT_LABEL parity and removes unused mock-tests track preload', () => {
  const gen = read('scripts/generate-seo-pages.mjs');
  assert.ok(gen.includes(`import { TEST_COUNT_LABEL } from '../src/constants.js'`), 'generate-seo-pages.mjs must import TEST_COUNT_LABEL');
  assert.ok(!gen.includes('3,060+'), 'generate-seo-pages.mjs must not hardcode stale 3,060+ count');
  assert.ok(!gen.includes('href="/images/track-alp.webp"'), 'Remove unused track-alp.webp preload on /mock-tests');
  assert.ok(TEST_COUNT_LABEL.includes('+'));
});

test('Critical guest entry points do not statically import supabaseClient or answerKeyPdfExport', () => {
  for (const rel of [
    'src/components/SidePanel.jsx',
    'src/components/NotificationBell.jsx',
    'src/components/PassDaysRemaining.jsx',
    'src/components/PassProBanner.jsx',
    'src/components/AnswerKeyDistribution.jsx',
    'src/utils/shiftRankService.js',
    'src/utils/rankChange.js',
    'src/utils/androidAppAuth.js',
  ]) {
    const src = read(rel);
    assert.ok(!/^import\s+.*from\s+['"].*(supabaseClient|@supabase\/supabase-js)['"]/m.test(src), `${rel} must lazily import Supabase`);
  }

  const dist = read('src/components/AnswerKeyDistribution.jsx');
  assert.ok(!/^import\s+.*from\s+['"].*answerKeyPdfExport['"]/m.test(dist), 'AnswerKeyDistribution must lazily import answerKeyPdfExport');

  const explorer = read('src/components/TestSeriesExplorer.jsx');
  assert.ok(explorer.includes('HOME_EXAM_TEST_COUNTS'), 'TestSeriesExplorer should seed pill counts before catalog load to avoid CLS');
  assert.ok(explorer.includes('bg-[#FAF9F6]'), 'TestSeriesExplorer should use Paper Light #FAF9F6 canvas');
});
