import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

function htmlFileForUrlPath(urlPath) {
  const clean = urlPath.replace(/^\/+|\/+$/g, '');
  if (!clean) return path.join(distDir, 'index.html');
  const directHtml = path.join(distDir, `${clean}.html`);
  if (fs.existsSync(directHtml)) return directHtml;
  const nestedIndex = path.join(distDir, clean, 'index.html');
  if (fs.existsSync(nestedIndex)) return nestedIndex;
  return directHtml;
}

function mainWordCount(html) {
  const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const text = (m ? m[1] : '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text ? text.split(' ').length : 0;
}

test('every URL in public/sitemap.xml is unique, indexable, and has >= 200 static words', () => {
  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>https:\/\/railwayprep\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
  assert.ok(locs.length > 200, `Expected >200 URLs in sitemap.xml, found ${locs.length}`);
  assert.equal(new Set(locs).size, locs.length, 'sitemap.xml must not contain duplicate URLs');

  const excludedWidgets = [
    '/daily-quiz-widget',
    '/hi/daily-quiz-widget',
    '/telegram-daily-question',
    '/hi/telegram-daily-question',
    '/challenge',
    '/leaderboard',
    '/login',
    '/signup',
  ];
  for (const w of excludedWidgets) {
    assert.equal(locs.includes(w), false, `Widget/app-only route ${w} must stay out of sitemap.xml`);
  }

  const thinPages = [];
  for (const urlPath of locs) {
    const file = htmlFileForUrlPath(urlPath);
    assert.ok(fs.existsSync(file), `Missing built HTML for sitemap route ${urlPath}: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /name="robots"\s+content="index,\s*follow"/i, `Sitemap route ${urlPath} must be index, follow`);
    const words = mainWordCount(html);
    if (words < 200) {
      thinPages.push(`${urlPath} (${words} words)`);
    }
  }
  assert.deepEqual(thinPages, [], `Sitemap pages with <200 words (AdSense thin-content risk): ${thinPages.join(', ')}`);
});

test('widget/utility routes still build cleanly with noindex, follow', () => {
  for (const routePath of ['/daily-quiz-widget', '/hi/daily-quiz-widget', '/telegram-daily-question', '/hi/telegram-daily-question', '/challenge', '/leaderboard', '/login', '/signup']) {
    const file = htmlFileForUrlPath(routePath);
    assert.ok(fs.existsSync(file), `Missing static HTML fallback for ${routePath}`);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /name="robots"\s+content="noindex,\s*follow"/i, `${routePath} must carry noindex, follow`);
  }
});

test('legal policies & footer reflect accurate AdSense consent behavior and valid policy destinations', () => {
  const legal = fs.readFileSync(path.join(rootDir, 'src', 'data', 'legalPoliciesContent.js'), 'utf8');
  assert.ok(legal.includes('Regional Google Consent Mode v2'), 'Privacy Policy must disclose Regional Consent Mode');
  assert.ok(legal.includes('Limited Ads'), 'Privacy Policy must disclose Limited / Non-Personalized Ads fallback');
  assert.ok(legal.includes('Editorial & Content Verification Standards'), 'About page must include Editorial Verification section');

  const footer = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Footer.jsx'), 'utf8');
  assert.equal(footer.includes("label: 'Careers'"), false, 'Footer must not link fake Careers label to About page');
  assert.equal(footer.includes("label: 'Editorial Policy'"), false, 'Footer must not point Editorial Policy to /guides');
  for (const href of ['/about-us', '/contact-us', '/privacy-policy', '/terms-and-conditions', '/disclaimer', '/refund-policy']) {
    assert.ok(footer.includes(`href: '${href}'`), `Footer missing required legal/trust link ${href}`);
  }
});
