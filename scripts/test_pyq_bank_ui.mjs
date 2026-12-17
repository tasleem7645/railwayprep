import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('PYQExplorerView implements Option 1+4+5 Bento Hierarchy Control Hub, Navigator Studio & Cool Midnight Dark Mode', () => {
  const src = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'PYQExplorerView.jsx'),
    'utf8'
  );

  // Zero legacy 6-step hidden wizard maze or warm beige tint classes
  for (const legacy of ['setStep(', 'ServiceHub', 'ServiceBackBar', 'StepPathBar', '#FFF3EC']) {
    assert.ok(!src.includes(legacy), `PYQExplorerView must not contain legacy token: ${legacy}`);
  }

  // Flagship Light + Cool Midnight Navy Dark Mode tokens
  for (const token of [
    'bg-[#181B22]',
    'rp-keep-dark',
    'dark:bg-[#141822]',
    'dark:border-[#252B3B]',
    'dark:bg-[#0B0E14]',
    'dark:bg-[#1B2230]',
  ]) {
    assert.ok(src.includes(token), `PYQExplorerView missing token: ${token}`);
  }

  // Option 1 + 4 + 5 core sections & controls
  for (const feature of [
    '21,483+ BILINGUAL OFFICIAL PYQs',
    'Topic-Wise Railway PYQ Explorer',
    'Timed Mini-CBT &amp; Export Studio',
    '1. EXAM',
    '2. YEAR &amp; STAGE',
    '3. SUBJECT',
    '4. Chapter',
    '5. Specific Topic',
    'Page Question Navigator',
    'Q-GRID',
    'Open PYQ Question Navigator',
    'tone="green"',
    'MultiMethodSolutionBox',
    'AiTrickTutorBox',
    'tools/rrb-answer-key-calculator',
    '3,680+ CBT Mock',
  ]) {
    assert.ok(src.includes(feature), `Missing PYQ Explorer feature: ${feature}`);
  }
});

test('CascadeSelector supports Paper Light + Cool Midnight Navy Dark Mode without warm #FFF3EC', () => {
  const cascade = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'navigation', 'CascadeSelector.jsx'),
    'utf8'
  );

  assert.ok(cascade.includes('dark:bg-[#141822]'), 'CascadeSelector missing dark:bg-[#141822]');
  assert.ok(cascade.includes('dark:border-[#252B3B]'), 'CascadeSelector missing dark:border-[#252B3B]');
  assert.ok(!cascade.includes('#FFF3EC'), 'CascadeSelector must not contain warm #FFF3EC');
});
