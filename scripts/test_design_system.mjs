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

test('redesign-v2 Shadcn/Linear/Vercel color tokens pass WCAG 2.1 AA (>= 4.5:1)', () => {
  const aaPairs = [
    ['Light body ink on Slate-50 canvas', '#0F172A', '#F8FAFC'],
    ['Light muted ink on white card', '#475569', '#FFFFFF'],
    ['Light muted ink on Slate-50 canvas', '#475569', '#F8FAFC'],
    ['White CTA text on Royal Blue #2563EB', '#FFFFFF', '#2563EB'],
    ['Royal Blue #2563EB link on white', '#2563EB', '#FFFFFF'],
    ['Emerald #047857 on #ECFDF5', '#047857', '#ECFDF5'],
    ['Amber #92400E on #FFFBEB', '#92400E', '#FFFBEB'],
    ['Dark body ink on Zinc-900 card', '#FAFAFA', '#18181B'],
    ['Dark muted ink on Zinc-900 card', '#A1A1AA', '#18181B'],
    ['Dark blue link on Zinc-900 card', '#60A5FA', '#18181B'],
    ['Dark emerald on Zinc-900 card', '#34D399', '#18181B'],
    ['Dark amber on Zinc-900 card', '#FCD34D', '#18181B'],
    ['Dark ink on Amber-Gold #F59E0B CTA', '#0F172A', '#F59E0B'],
  ];
  for (const [label, fg, bg] of aaPairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} failed WCAG AA (${ratio.toFixed(2)}:1 < 4.5:1)`);
  }
});

test('Zero sub-10px typography and zero SSR loading text leak or APK warning phrasing', () => {
  const files = walk(path.join(rootDir, 'src')).filter(
    (f) => !f.includes(`${path.sep}ncert${path.sep}`) && !f.includes(`${path.sep}maths${path.sep}`)
  );
  for (const f of files) {
    const txt = fs.readFileSync(f, 'utf8');
    const rel = path.relative(rootDir, f);
    assert.ok(!/text-\[[0-9](?:\.\d+)?px\]/.test(txt), `Sub-10px font found in ${rel}`);
    if (f.endsWith('.jsx')) {
      assert.ok(!/(?<!dark:)text-\[#EA580C\]/.test(txt), `Legacy raw text-[#EA580C] found in ${rel}`);
    }
  }
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(!indexHtml.includes('Your preparation, loading'), 'index.html still leaks SSR loading headline');
  assert.ok(!indexHtml.includes('Loading RailwayPrep…'), 'index.html still leaks SSR loading text');
  const genSeo = fs.readFileSync(path.join(rootDir, 'scripts', 'generate-seo-pages.mjs'), 'utf8');
  assert.ok(!genSeo.includes('Your preparation, loading'), 'generate-seo-pages.mjs still leaks loading headline');
  const banner = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AndroidAppBanner.jsx'), 'utf8');
  assert.ok(!banner.includes('no Play Store needed'), 'AndroidAppBanner still carries direct-APK copy');
  assert.ok(banner.includes('Install Web App (PWA)'), 'AndroidAppBanner missing PWA prompt copy');
});

test('Shadcn design tokens, sticky mega-menu navbar, interactive Mini CBT hero & unified pricing are wired', () => {
  const css = fs.readFileSync(path.join(rootDir, 'src', 'index.css'), 'utf8');
  assert.ok(css.includes('--rp-canvas: #f8fafc;'), 'Missing Slate-50 --rp-canvas token');
  assert.ok(css.includes('--rp-canvas: #09090b;'), 'Missing Zinc-950 dark --rp-canvas token');
  assert.ok(css.includes('--rp-cta: #2563eb;'), 'Missing Royal Blue --rp-cta token');
  assert.ok(css.includes('text-wrap: balance;'), 'Missing balanced heading wrap');
  assert.ok(css.includes('@media (forced-colors: active)'), 'Missing forced-colors accessibility rule');

  const home = fs.readFileSync(path.join(rootDir, 'src', 'components', 'HomeExactA.jsx'), 'utf8');
  assert.ok(home.includes('TCS iON Precision'), 'HomeExactA missing v2 split hero headline');
  assert.ok(home.includes('MINI_CBT_QUESTION') && home.includes('Try 1 Q · No Login'), 'HomeExactA missing interactive Mini CBT preview');
  assert.ok(home.includes('EXAM_FILTER_TABS') && home.includes('SSC Corner'), 'HomeExactA missing filterable exam & vacancy explorer');
  assert.ok(home.includes('GUIDE_CATEGORIES') && home.includes('guides/static-gk-railway-100-facts'), 'HomeExactA missing 12 categorized study guides');

  const nav = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
  assert.ok(nav.includes('Railway Exams') && nav.includes('SSC Corner') && nav.includes('Pass Pro ₹49'), 'Navbar missing v2 5-item mega-menu nav');
  assert.ok(nav.includes('aria-label="Toggle side panel"'), 'Navbar missing Toggle side panel button');

  const notice = fs.readFileSync(path.join(rootDir, 'src', 'components', 'PremiumNoticeBoard.jsx'), 'utf8');
  assert.ok(notice.includes('₹49 for 18 Months') && !notice.includes('line-through text-slate-400 mr-1">₹350'), 'PremiumNoticeBoard pricing copy not unified');
  const cookie = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CookieConsentBanner.jsx'), 'utf8');
  assert.ok(!cookie.includes('#EA580C') && !cookie.includes('#C24E0A'), 'CookieConsentBanner still uses legacy saffron');
  const saarthi = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AiSaarthiWidget.jsx'), 'utf8');
  assert.ok(!saarthi.includes('#F97316') && !saarthi.includes('#C24E0A'), 'AiSaarthiWidget launcher still uses legacy orange');
});
