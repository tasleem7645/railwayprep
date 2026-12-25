import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(jsx|tsx|js|css)$/.test(e.name) && !p.includes(`${path.sep}data${path.sep}`)) out.push(p);
  }
  return out;
}

function luminance(hex) {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/.{2}/g)
    .map((x) => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('Core semantic color tokens mathematically pass WCAG 2.1 AA (>= 4.5:1)', () => {
  const aaPairs = [
    ['Light body ink on canvas', '#1C2733', '#F5F8FC'],
    ['Light muted ink on card', '#5B6570', '#FFFFFF'],
    ['Light muted ink on canvas', '#5B6570', '#F5F8FC'],
    ['Light link on card', '#1D6FB8', '#FFFFFF'],
    ['White CTA text on #C24E0A', '#FFFFFF', '#C24E0A'],
    ['Saffron #C24E0A text on white', '#C24E0A', '#FFFFFF'],
    ['White badge text on #DC2626', '#FFFFFF', '#DC2626'],
    ['Free badge #15803D on #DCFCE7', '#15803D', '#DCFCE7'],
    ['Trending #0369A1 on #F0F9FF', '#0369A1', '#F0F9FF'],
    ['Dark body ink on card', '#F8FAFC', '#141822'],
    ['Dark muted ink on card', '#94A3B8', '#141822'],
    ['Dark saffron on card', '#FB923C', '#141822'],
    ['Dark sky link on card', '#38BDF8', '#141822'],
    ['Dark green on card', '#4ADE80', '#141822'],
  ];
  for (const [label, fg, bg] of aaPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} failed WCAG AA (${ratio.toFixed(2)}:1 < 4.5:1)`);
  }
});

test('Zero sub-10px typography and zero raw light-mode text-[#EA580C] drift in src/', () => {
  const files = walk(path.join(rootDir, 'src')).filter(
    (f) => !f.includes(`${path.sep}ncert${path.sep}`) && !f.includes(`${path.sep}maths${path.sep}`)
  );
  for (const f of files) {
    const txt = fs.readFileSync(f, 'utf8');
    const rel = path.relative(rootDir, f);
    assert.ok(!/text-\[[0-9](?:\.\d+)?px\]/.test(txt), `Sub-10px font found in ${rel}`);
    if (f.endsWith('.jsx')) {
      assert.ok(!/(?<!dark:)text-\[#EA580C\]/.test(txt), `Use AA-safe text-[#C24E0A] instead of text-[#EA580C] in ${rel}`);
    }
  }
});

test('Unified cool light canvas token, forced-colors focus, and balanced heading CSS are configured', () => {
  const css = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
  assert.ok(css.includes('--rp-canvas: #f5f8fc;'), 'Missing unified --rp-canvas: #f5f8fc token');
  assert.ok(css.includes('--rp-cta: #c24e0a;'), 'Missing AA-safe --rp-cta token');
  assert.ok(css.includes('text-wrap: balance;'), 'Missing balanced heading wrap');
  assert.ok(css.includes('@media (forced-colors: active)'), 'Missing forced-colors accessibility rule');
  assert.ok(css.includes('[class~="bg-[#FAF9F6]"]'), 'Missing light canvas harmonization for legacy #FAF9F6');
});

test('Homepage & Navbar preserve crisp responsive polish without rainbow drift', () => {
  const home = fs.readFileSync(path.join(rootDir, 'src', 'components', 'HomeExactA.jsx'), 'utf8');
  const nav = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
  assert.ok(home.includes('Search exams, mocks, PYQs…'), 'Missing short mobile hero search placeholder');
  assert.ok(home.includes('line-clamp-2') && home.includes('<Lock className='), 'Missing Live card clamp & Lock icon');
  assert.ok(home.includes('whitespace-nowrap shrink-0') && home.includes('TRENDING · INSTANT'), 'Missing non-wrapping Digialm pill');
  assert.ok(nav.includes('dark:text-[#CBD5E1]'), 'Navbar missing explicit dark: tokens on desktop nav links');
});
