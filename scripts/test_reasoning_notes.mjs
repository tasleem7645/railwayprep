import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  REASONING_TRACKS,
  REASONING_CHAPTER_CATALOG,
  REASONING_QUICK_REVISION_ITEMS,
} from '../src/data/reasoning/reasoningCatalog.js';
import {
  REASONING_SEO_CHAPTERS,
  REASONING_QUICK_REVISION_ROUTE,
} from '../src/data/seoExpansionData.js';
import { VALID_ROUTE_KEYS } from '../src/utils/seoConfig.js';
import { FREE_PDF_PACKS, buildFreePdfSheetHtml } from '../src/utils/freePdfBuilder.js';
import { getNotesCategoryBySlug } from '../src/data/notesCategoriesData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const VALID_LAB_KEYS = new Set([
  'alphabet_coding',
  'direction_3d',
  'sitting_puzzle_3d',
  'blood_age_compare',
  'syllogism_venn_critical',
]);

const WATERMARK_RE = /padhaku|rahul\s*kumar|camscanner|youtube\.com|youtu\.be|play\.google\.com|t\.me\//i;

test('Reasoning catalog exports 19 chapters across 4 tracks + 19 Quick Revision cards', async () => {
  assert.equal(REASONING_TRACKS.length, 4, 'Expected 4 Reasoning tracks');
  assert.equal(REASONING_CHAPTER_CATALOG.length, 19, 'Expected 19 Reasoning chapters');
  assert.equal(REASONING_QUICK_REVISION_ITEMS.length, 19, 'Expected 19 Quick Revision entries');

  for (const trk of REASONING_TRACKS) {
    assert.ok(trk.imageUrl && trk.imageUrl.startsWith('/reasoning-notes/'), `Track image missing on ${trk.id}`);
    const imgPath = path.join(rootDir, 'public', trk.imageUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(imgPath), `Missing image asset on disk: ${imgPath}`);
  }
  assert.ok(
    fs.existsSync(path.join(rootDir, 'public', 'reasoning-notes', 'hero-reasoning-hub.webp')),
    'Missing hero-reasoning-hub.webp'
  );

  for (const ch of REASONING_CHAPTER_CATALOG) {
    assert.ok(VALID_LAB_KEYS.has(ch.labKey), `Invalid labKey "${ch.labKey}" on ${ch.id}`);
    const mod = await ch.loader();
    const data = mod.default || Object.values(mod)[0];
    assert.equal(data.id, ch.id, `Chapter id mismatch on ${ch.id}`);
    assert.ok(data.title?.en && data.title?.hi, `Missing bilingual title on ${ch.id}`);
    assert.ok(Array.isArray(data.sections) && data.sections.length > 0, `Missing sections on ${ch.id}`);
    assert.ok(Array.isArray(data.flowchart?.nodes) && data.flowchart.nodes.length > 0, `Missing flowchart nodes on ${ch.id}`);
    assert.ok(Array.isArray(data.typeWiseGroups) && data.typeWiseGroups.length > 0, `Missing typeWiseGroups on ${ch.id}`);
    assert.ok(Array.isArray(data.pyqBank) && data.pyqBank.length > 0, `Missing pyqBank on ${ch.id}`);

    const qById = new Map(data.pyqBank.map((q) => [q.id, q]));
    for (const grp of data.typeWiseGroups) {
      const qids = grp.questionIds || [];
      assert.ok(qids.length >= 2 && qids.length <= 3, `${ch.id} group "${grp.title?.en}" must have 2-3 Qs, got ${qids.length}`);
      for (const qid of qids) {
        assert.ok(qById.has(qid), `${ch.id} references unknown pyqBank id "${qid}"`);
      }
    }

    for (const q of data.pyqBank) {
      assert.ok(q.question?.en && q.question?.hi, `${ch.id} ${q.id} missing bilingual question`);
      assert.equal(q.options?.en?.length, q.options?.hi?.length, `${ch.id} ${q.id} options length mismatch`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.en.length, `${ch.id} ${q.id} invalid correctIndex`);
    }

    for (const fc of data.flashcards || []) {
      assert.ok(fc.front?.en && fc.front?.hi && fc.back?.en && fc.back?.hi, `${ch.id} invalid flashcard`);
    }

    const serialized = JSON.stringify(data);
    assert.ok(!WATERMARK_RE.test(serialized), `Third-party watermark leaked into ${ch.id}`);
  }
});

test('Reasoning components follow Light + Cool Midnight Dark Mode & zero legacy warm/white traps', () => {
  const dir = path.join(rootDir, 'src', 'components', 'reasoning');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsx'));
  assert.ok(files.includes('ReasoningProReader.jsx'));
  assert.ok(files.includes('ReasoningQuickRevisionView.jsx'));
  assert.ok(files.includes('ReasoningInteractiveLabs.jsx'));
  assert.ok(files.includes('ReasoningFlowchart.jsx'));
  assert.ok(files.includes('ReasoningMultiMethodBox.jsx'));
  assert.ok(files.includes('ReasoningRichText.jsx'));

  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const legacy of ['#FFF3EC', '#F5C6A8', '#FFE3D3', 'RichFormatText']) {
      assert.ok(!src.includes(legacy), `${f} must not use ${legacy}`);
    }
    assert.ok(
      src.includes('dark:bg-[#') || src.includes('dark:text-[#'),
      `${f} missing explicit Dark Mode palette classes`
    );
  }
});

test('Reasoning SEO routes, Free A4 PDF sheet, Notes Category & Search integration work end-to-end', () => {
  assert.equal(REASONING_SEO_CHAPTERS.length, 19, 'Expected 19 SEO Reasoning routes');
  assert.equal(REASONING_QUICK_REVISION_ROUTE.routeKey, 'notes/reasoning-quick-revision');
  const routeKeySet = new Set(VALID_ROUTE_KEYS);
  assert.ok(routeKeySet.has('notes/reasoning-quick-revision'), 'Quick revision missing from VALID_ROUTE_KEYS');
  for (const r of REASONING_SEO_CHAPTERS) {
    assert.ok(routeKeySet.has(r.routeKey), `${r.routeKey} missing from VALID_ROUTE_KEYS`);
  }

  const pack = FREE_PDF_PACKS.find((p) => p.id === 'reasoning-alp-a4');
  assert.ok(pack, 'Missing reasoning-alp-a4 pack in FREE_PDF_PACKS');
  const html = buildFreePdfSheetHtml('reasoning-alp-a4');
  assert.ok(html.includes('Ch 1:') && html.includes('Ch 19:'), 'A4 PDF sheet must render all 19 chapters');
  assert.ok(html.includes('RailwayPrep PRO'), 'A4 PDF sheet missing RailwayPrep PRO header');

  const notesCat = getNotesCategoryBySlug('reasoning');
  assert.ok(notesCat, 'Missing /notes/reasoning category');
  assert.ok(notesCat.items.some((i) => i.route === 'notes/reasoning-quick-revision'), 'Quick Revision route missing in /notes/reasoning');
  const reasoningChItems = notesCat.items.filter((i) => i.hub === 'reasoning');
  assert.equal(reasoningChItems.length, 19, 'All 19 Reasoning chapters must appear in /notes/reasoning');

  const quickSearchSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'QuickSearchModal.jsx'), 'utf8');
  assert.ok(quickSearchSrc.includes('REASONING_SEO_CHAPTERS'), 'QuickSearchModal missing REASONING_SEO_CHAPTERS');
  assert.ok(quickSearchSrc.includes('REASONING_QUICK_REVISION_ROUTE'), 'QuickSearchModal missing REASONING_QUICK_REVISION_ROUTE');

  const scSrc = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SuperCoachingView.jsx'), 'utf8');
  assert.ok(scSrc.includes('ReasoningProReader'), 'SuperCoachingView missing ReasoningProReader');
  assert.ok(scSrc.includes('ReasoningQuickRevisionView'), 'SuperCoachingView missing ReasoningQuickRevisionView');
});
