#!/usr/bin/env node
/**
 * Automated IndexNow URL Ping for Fast Bing / DuckDuckGo / ChatGPT Search Crawling.
 * Uses verified public key file: public/rp9f4c2a8e1b7d305f6a9c8e2d1b4a7f0.txt
 */
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'railwayprep.com';
const KEY = 'rp9f4c2a8e1b7d305f6a9c8e2d1b4a7f0';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve(process.cwd(), 'public/sitemap.xml');
const BATCH_SIZE = 500;

async function submitBatch(urlList) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });
  const text = await res.text().catch(() => '');
  return { status: res.status, ok: res.ok || res.status === 202, text };
}

async function main() {
  // Changed-only mode (preferred): ping ONLY the URLs that actually
  // changed, e.g. after an official-update batch goes live:
  //   node scripts/ping-indexnow.mjs --changed /rrb-ntpc-admit-card /railway-updates
  //   node scripts/ping-indexnow.mjs --changed-file changed-urls.txt
  // Add --dry-run to print the payload without sending (preview use).
  // With no arguments it falls back to the full sitemap (legacy).
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  let changed = [];
  const changedIdx = args.indexOf('--changed');
  if (changedIdx >= 0) {
    changed = args.slice(changedIdx + 1).filter((a) => !a.startsWith('--'));
  }
  const fileIdx = args.indexOf('--changed-file');
  if (fileIdx >= 0 && args[fileIdx + 1]) {
    changed = fs.readFileSync(args[fileIdx + 1], 'utf8').split(/\s+/).filter(Boolean);
  }
  if (changed.length > 0) {
    const urls = Array.from(new Set(changed.map((u) =>
      u.startsWith('http') ? u : `https://${HOST}${u.startsWith('/') ? u : `/${u}`}`
    )));
    if (dryRun) {
      console.log(`INDEXNOW_DRY_RUN [${urls.length} changed URLs]:`);
      urls.forEach((u) => console.log(`  ${u}`));
      return;
    }
    for (let i = 0; i < urls.length; i += BATCH_SIZE) {
      const chunk = urls.slice(i, i + BATCH_SIZE);
      const { status, ok, text } = await submitBatch(chunk);
      console.log(`INDEXNOW_PING_CHANGED [${i + 1}-${i + chunk.length}/${urls.length}]: HTTP ${status} | Resp: ${text.slice(0, 120)}`);
      if (!ok) process.exitCode = 1;
    }
    return;
  }
  if (dryRun) {
    console.log('INDEXNOW_DRY_RUN: no --changed URLs given; full-sitemap ping NOT sent.');
    return;
  }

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
      urls = Array.from(new Set(extracted));
    }
  }

  let hasFailure = false;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const chunk = urls.slice(i, i + BATCH_SIZE);
    const { status, ok, text } = await submitBatch(chunk);
    console.log(
      `INDEXNOW_PING [${i + 1}-${i + chunk.length}/${urls.length}]: HTTP ${status} | Resp: ${text.slice(0, 120)}`
    );
    if (!ok) hasFailure = true;
  }

  if (hasFailure) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.warn('INDEXNOW_WARN:', err?.message || err);
});
