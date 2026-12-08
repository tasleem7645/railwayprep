import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

test('every built JS chunk in dist/assets/ stays within the 500 KB budget', () => {
  assert.ok(fs.existsSync(assetsDir), 'dist/assets directory must exist (run pnpm build first)');
  const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
  assert.ok(jsFiles.length > 10, 'Expected built JS chunks in dist/assets/');

  const oversized = [];
  for (const file of jsFiles) {
    const bytes = fs.statSync(path.join(assetsDir, file)).size;
    if (bytes > 500 * 1024) {
      oversized.push(`${file} (${(bytes / 1024).toFixed(1)} KB)`);
    }
  }
  assert.deepEqual(oversized, [], `Chunks exceeding 500 KB budget: ${oversized.join(', ')}`);
});

test('dist/index.html avoids eager preload of lazy study/katex chunks and duplicate assets', () => {
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const forbiddenPreloads = [
    'data-guides-',
    'data-syllabus-',
    'data-cheatsheets-',
    'data-maths-chapters-',
    'ncert-reader-',
    'vendor-katex-',
    'math-renderer-',
    'data-tests-',
  ];
  for (const prefix of forbiddenPreloads) {
    assert.equal(
      indexHtml.includes(prefix),
      false,
      `dist/index.html must not eagerly reference lazy chunk "${prefix}"`
    );
  }
  assert.equal(
    indexHtml.includes('cdn.jsdelivr.net/npm/katex'),
    false,
    'index.html must not load duplicate external KaTeX CSS when bundled locally'
  );
  assert.equal(
    indexHtml.includes('href="/logo.jpg"'),
    false,
    'index.html favicon must use lightweight webp/png instead of 342 KB logo.jpg'
  );
  assert.ok(
    indexHtml.includes('rel="preload" as="image" href="/logo.webp"'),
    'index.html should preload navbar logo.webp'
  );
  assert.ok(
    indexHtml.includes('rel="preload" as="image" href="/images/slide-cbt-simulator.webp"'),
    'index.html should preload primary LCP hero slide-cbt-simulator.webp'
  );
});

test('public manifest and 404 page contain current catalog counts (no stale 651+ / 14,383+)', () => {
  const manifest = fs.readFileSync(path.join(rootDir, 'public', 'manifest.webmanifest'), 'utf8');
  const notFound = fs.readFileSync(path.join(rootDir, 'public', '404.html'), 'utf8');
  for (const [name, content] of [
    ['manifest.webmanifest', manifest],
    ['404.html', notFound],
  ]) {
    assert.equal(content.includes('651+'), false, `${name} still contains stale 651+ count`);
    assert.equal(content.includes('14,383+'), false, `${name} still contains stale 14,383+ count`);
    assert.ok(content.includes('1,075+'), `${name} should reference 1,075+ mocks`);
    assert.ok(content.includes('21,483+'), `${name} should reference 21,483+ PYQs`);
  }
});

test('Paper Light theme CSS and solid colored CTA buttons preserve contrast', () => {
  const css = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
  assert.ok(
    css.includes('.bg-gradient-to-b[class*="slate-900"]'),
    'src/index.css must adapt vertical slate-900 gradients in light mode'
  );
  assert.ok(
    css.includes(':root[data-theme="light"] .rp-keep-dark'),
    'src/index.css must protect .rp-keep-dark containers'
  );

  const buttonChecks = [
    ['src/components/Footer.jsx', 'bg-sky-700 hover:bg-sky-600 text-white rp-keep-white'],
    ['src/components/CbatPsychoSimulator.jsx', 'bg-purple-500 hover:bg-purple-400 text-white rp-keep-white'],
    ['src/components/AspirantToolsHub.jsx', 'bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white'],
    ['src/components/PassProModal.jsx', 'bg-emerald-600 hover:bg-emerald-500 text-white rp-keep-white'],
    ['src/components/PassProModal.jsx', 'bg-sky-600 hover:bg-sky-500 text-white rp-keep-white'],
    ['src/components/AiSaarthiWidget.jsx', 'text-white rp-keep-white'],
    ['src/components/AiSaarthiDrawer.jsx', 'bg-indigo-500 hover:bg-indigo-400 text-white rp-keep-white'],
  ];
  for (const [rel, needle] of buttonChecks) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(content.includes(needle), `${rel} missing light-mode safe class "${needle}"`);
  }
});

test('specialist project skills are present in .agents/skills/', () => {
  const requiredSkills = [
    'portal-qa-perf',
    'edtech-visual-studio',
    'banner-thumbnail-maker',
    'ai-edge-ops',
    'infographic-notes-engine',
    'syllabus-content-architect',
    'frontend-design',
    'tailwind-v4-design-tokens',
    'react-bundle-architecture',
    'wcag-bilingual-a11y',
    'edtech-cro-trust',
    'supabase-security-rls',
    'digialm-parser-qa',
    'seo-gsc-schema-audit',
    'telegram-bot-autopilot',
    'payments-wallet-ledger',
  ];
  for (const skill of requiredSkills) {
    const p = path.join(rootDir, '.agents', 'skills', skill, 'SKILL.md');
    assert.ok(fs.existsSync(p), `Missing skill file: ${p}`);
  }
});
