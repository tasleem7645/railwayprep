import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const { renderInfographicSvg } = await import('../src/data/infographics/infographicSvgRenderer.js');
const {
  FORMULA_VAULT_INFOGRAPHICS,
  STUDY_GUIDE_INFOGRAPHICS,
  RRB_PIPELINE_INFOGRAPHIC,
  buildSyllabusPipelineInfographic,
} = await import('../src/data/infographics/portalInfographicsData.js');
const { buildChapterVisualInfographic } = await import(
  '../src/data/infographics/chapterInfographicBuilder.js'
);
const { SUPER_COACHING_DATA } = await import('../src/data/superCoachingData.js');
const { RAILWAY_SYLLABUS } = await import('../src/data/railwaySyllabusData.js');
const { CH2_CELL_DATA } = await import('../src/data/ncert/class9/biology/ch2CellData.js');
const { CH1_NUMBER_SYSTEM_DATA } = await import('../src/data/maths/ch1NumberSystemData.js');
const { getAllStudyGuides } = await import('../src/data/studyGuidesData.js');

function assertValidSvg(svg, label) {
  assert.ok(typeof svg === 'string' && svg.includes('<svg') && svg.includes('</svg>'), `Invalid SVG for ${label}`);
  assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `Found undefined/NaN inside SVG for ${label}`);
  assert.ok(!svg.includes('height="auto"'), `Invalid HTML attribute height="auto" inside SVG for ${label}`);
}

test('renderInfographicSvg renders all 4 archetypes in dark/light themes & hi/en languages', () => {
  for (const [key, spec] of Object.entries(FORMULA_VAULT_INFOGRAPHICS)) {
    for (const lang of ['hi', 'en']) {
      for (const theme of ['dark', 'light']) {
        assertValidSvg(renderInfographicSvg(spec, { lang, theme }), `${key}:${lang}:${theme}`);
      }
    }
  }
});

test('every SUPER_COACHING_DATA note maps to a valid infographic specification', () => {
  assert.ok(SUPER_COACHING_DATA.length >= 6);
  for (const note of SUPER_COACHING_DATA) {
    assert.ok(note.infographicKey, `Missing infographicKey on ${note.id}`);
    const spec = FORMULA_VAULT_INFOGRAPHICS[note.infographicKey];
    assert.ok(spec, `Missing infographic spec ${note.infographicKey}`);
    assertValidSvg(renderInfographicSvg(spec, { lang: 'hi', theme: 'dark' }), note.id);
  }
});

test('STUDY_GUIDE_INFOGRAPHICS and all RAILWAY_SYLLABUS pipelines render cleanly', () => {
  for (const [slug, raw] of Object.entries(STUDY_GUIDE_INFOGRAPHICS)) {
    const spec = raw === 'pipeline' ? RRB_PIPELINE_INFOGRAPHIC : raw;
    assertValidSvg(renderInfographicSvg(spec, { lang: 'hi', theme: 'dark' }), slug);
  }
  const guides = getAllStudyGuides();
  assert.ok(guides.length >= 10);
  for (const guide of guides) {
    const raw = STUDY_GUIDE_INFOGRAPHICS[guide.slug];
    assert.ok(raw, `Missing STUDY_GUIDE_INFOGRAPHICS entry for live guide slug "${guide.slug}"`);
  }
  for (const exam of RAILWAY_SYLLABUS) {
    const spec = buildSyllabusPipelineInfographic(exam);
    assertValidSvg(renderInfographicSvg(spec, { lang: 'en', theme: 'light' }), exam.id);
  }
});

test('buildChapterVisualInfographic generates valid SVGs for NCERT and Maths chapters', () => {
  for (const [label, data, kind] of [
    ['ncert-ch2', CH2_CELL_DATA, 'ncert'],
    ['maths-ch1', CH1_NUMBER_SYSTEM_DATA, 'maths'],
  ]) {
    const spec = buildChapterVisualInfographic(data, kind);
    assert.ok(spec, `Expected spec for ${label}`);
    assertValidSvg(renderInfographicSvg(spec, { lang: 'hi', theme: 'dark' }), `${label}:dark`);
    assertValidSvg(renderInfographicSvg(spec, { lang: 'en', theme: 'light' }), `${label}:light`);
  }
});

test('all referenced public/images/*.webp assets exist on disk and stay <= 70 KB', () => {
  const componentFiles = [
    'src/components/HeroSection.jsx',
    'src/components/HomeShowcaseSections.jsx',
    'src/components/AspirantToolsHub.jsx',
    'src/components/FreePdfHubView.jsx',
    'src/components/PricingPageView.jsx',
    'src/components/SuperCoachingView.jsx',
    'src/components/TestSeriesExplorer.jsx',
    'src/config/monetizationConfig.js',
  ];
  const checked = new Set();
  for (const rel of componentFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    const matches = src.matchAll(/\/images\/([a-zA-Z0-9._-]+\.webp)/g);
    for (const m of matches) {
      const file = m[1];
      if (checked.has(file)) continue;
      checked.add(file);
      const abs = path.join(rootDir, 'public', 'images', file);
      assert.ok(fs.existsSync(abs), `Missing image asset referenced in ${rel}: ${abs}`);
      const sizeKb = fs.statSync(abs).size / 1024;
      assert.ok(sizeKb <= 70, `Image ${file} exceeds 70 KB budget (${sizeKb.toFixed(1)} KB)`);
    }
  }
  assert.ok(checked.size >= 15, `Expected at least 15 verified WebP assets, got ${checked.size}`);
});
