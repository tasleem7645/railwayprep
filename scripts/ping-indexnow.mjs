#!/usr/bin/env node
/**
 * Automated IndexNow URL Ping for Fast Bing / DuckDuckGo / Yandex Crawling.
 * Uses verified public key file: public/rp9f4c2a8e1b7d305f6a9c8e2d1b4a7f0.txt
 */
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'railwayprep.com';
const KEY = 'rp9f4c2a8e1b7d305f6a9c8e2d1b4a7f0';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');

async function main() {
  let urls = [
    `https://${HOST}/`,
    `https://${HOST}/mock-tests`,
    `https://${HOST}/tools/rrb-answer-key-calculator`,
    `https://${HOST}/tools/rrb-paramedical-answer-key-calculator`,
    `https://${HOST}/tools/rrb-medical-eye-test-simulator`,
    `https://${HOST}/tools/rrb-document-verification-checker`,
    `https://${HOST}/pricing`,
  ];

  if (fs.existsSync(SITEMAP_PATH)) {
    const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
    const extracted = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
    if (extracted.length > 0) {
      urls = Array.from(new Set(extracted)).slice(0, 200);
    }
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });

  const text = await res.text().catch(() => '');
  console.log(`INDEXNOW_PING: HTTP ${res.status} | URLs: ${urls.length} | Resp: ${text.slice(0, 120)}`);
  if (!res.ok && res.status !== 202) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.warn('INDEXNOW_WARN:', err?.message || err);
});
