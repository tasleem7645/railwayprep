import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateEdgeFirewall, onRequest } from '../functions/_middleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function makeContext(url, { method = 'GET', headers = {} } = {}) {
  const req = new Request(url, {
    method,
    headers: { 'cf-visitor': JSON.stringify({ scheme: 'https' }), ...headers },
  });
  let nextCalled = false;
  const ctx = {
    request: req,
    next: async () => {
      nextCalled = true;
      return new Response('<html>ok</html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    },
  };
  return { ctx, wasNextCalled: () => nextCalled };
}

test('Edge firewall blocks exploit probes, dot-files, scanner UAs, and disallowed methods', async () => {
  const blockedUrls = [
    'https://railwayprep.com/.env',
    'https://railwayprep.com/.git/config',
    'https://railwayprep.com/wp-admin/install.php',
    'https://railwayprep.com/wp-login.php',
    'https://railwayprep.com/xmlrpc.php',
    'https://railwayprep.com/phpmyadmin/index.php',
    'https://railwayprep.com/backup.sql',
    'https://railwayprep.com/../../etc/passwd',
    'https://railwayprep.com/?q=%3Cscript%3Ealert(1)%3C/script%3E',
    'https://railwayprep.com/?id=1%20union%20select%201,2',
  ];
  for (const url of blockedUrls) {
    const { ctx, wasNextCalled } = makeContext(url);
    const res = await onRequest(ctx);
    assert.equal(res.status, 403, `Expected 403 for ${url}`);
    assert.equal(wasNextCalled(), false, `Must block ${url} before origin`);
  }

  const badUa = makeContext('https://railwayprep.com/', {
    headers: { 'user-agent': 'sqlmap/1.7.11' },
  });
  assert.equal((await onRequest(badUa.ctx)).status, 403);

  for (const method of ['DELETE', 'PUT', 'PATCH']) {
    const { ctx } = makeContext('https://railwayprep.com/', { method });
    assert.equal((await onRequest(ctx)).status, 405, `Expected 405 for ${method}`);
  }
  const traceBlocked = evaluateEdgeFirewall(
    { method: 'TRACE', headers: new Headers() },
    new URL('https://railwayprep.com/')
  );
  assert.equal(traceBlocked?.status, 405, 'Expected 405 for TRACE');
});

test('Edge firewall preserves AssetLinks, Answer Key query URLs, and injects security headers', async () => {
  const assetLinks = makeContext('https://railwayprep.com/.well-known/assetlinks.json');
  const assetRes = await onRequest(assetLinks.ctx);
  assert.equal(assetRes.status, 200);
  assert.equal(assetLinks.wasNextCalled(), true);

  const answerKey = makeContext(
    'https://railwayprep.com/tools/rrb-answer-key-calculator?url=https://cdn.digialm.com/per/g27/pub/test.html'
  );
  const akRes = await onRequest(answerKey.ctx);
  assert.equal(akRes.status, 200);
  assert.equal(akRes.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(akRes.headers.get('X-Frame-Options'), 'SAMEORIGIN');
  assert.equal(akRes.headers.get('X-Permitted-Cross-Domain-Policies'), 'none');
  assert.match(akRes.headers.get('Content-Security-Policy') || '', /frame-ancestors 'self' https:\/\/web\.telegram\.org/);

  const adminCtx = makeContext('https://railwayprep.com/admin');
  const adminRes = await onRequest(adminCtx.ctx);
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.headers.get('X-Robots-Tag'), 'noindex, nofollow, noarchive');

  assert.equal(
    evaluateEdgeFirewall(
      new Request('https://railwayprep.com/mock-tests?exam=alp'),
      new URL('https://railwayprep.com/mock-tests?exam=alp')
    ),
    null
  );
});

test('public/_headers and Supabase hardening migration carry expected security controls', () => {
  const headersFile = fs.readFileSync(path.join(rootDir, 'public', '_headers'), 'utf8');
  assert.ok(headersFile.includes("frame-ancestors 'self' https://web.telegram.org"));
  assert.ok(headersFile.includes('X-Permitted-Cross-Domain-Policies: none'));
  assert.ok(headersFile.includes('/admin/*'));

  const sql = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '20261214_security_advisor_hardening.sql'),
    'utf8'
  );
  assert.ok(sql.includes('ALTER FUNCTION public.is_admin_jwt() SET search_path = public, pg_temp'));
  assert.ok(sql.includes('REVOKE ALL ON FUNCTION public.guard_question_report_insert()'));
  assert.ok(sql.includes('REVOKE ALL ON FUNCTION public.validate_test_attempt()'));
  assert.ok(sql.includes("'site_traffic_buckets'"));
  assert.ok(headersFile.includes('https://challenges.cloudflare.com'));
});

test('Edge firewall permits POST strictly on /api/verify-turnstile and blocks other POST routes', async () => {
  const allowedPost = evaluateEdgeFirewall(
    new Request('https://railwayprep.com/api/verify-turnstile', { method: 'POST' }),
    new URL('https://railwayprep.com/api/verify-turnstile')
  );
  assert.equal(allowedPost, null, 'POST /api/verify-turnstile must pass firewall');

  const blockedPost = evaluateEdgeFirewall(
    new Request('https://railwayprep.com/mock-tests', { method: 'POST' }),
    new URL('https://railwayprep.com/mock-tests')
  );
  assert.equal(blockedPost?.status, 405, 'POST on non-API path must still return 405');

  const blockedDeleteApi = evaluateEdgeFirewall(
    new Request('https://railwayprep.com/api/verify-turnstile', { method: 'DELETE' }),
    new URL('https://railwayprep.com/api/verify-turnstile')
  );
  assert.equal(blockedDeleteApi?.status, 405, 'DELETE on /api/verify-turnstile must return 405');
});

test('Turnstile verification function enforces origin allowlist and validates tokens safely', async () => {
  const { onRequestOptions, onRequestPost } = await import('../functions/api/verify-turnstile.js');

  const optProd = await onRequestOptions({
    request: new Request('https://railwayprep.com/api/verify-turnstile', {
      method: 'OPTIONS',
      headers: { Origin: 'https://railwayprep.com' },
    }),
  });
  assert.equal(optProd.status, 204);
  assert.equal(optProd.headers.get('Access-Control-Allow-Origin'), 'https://railwayprep.com');
  assert.equal(optProd.headers.get('Vary'), 'Origin');

  const optEvil = await onRequestOptions({
    request: new Request('https://railwayprep.com/api/verify-turnstile', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil-attacker.example' },
    }),
  });
  assert.equal(optEvil.headers.get('Access-Control-Allow-Origin'), 'https://railwayprep.com');

  const optPreview = await onRequestOptions({
    request: new Request('https://railwayprep.com/api/verify-turnstile', {
      method: 'OPTIONS',
      headers: { Origin: 'https://pr42.railwayprep.pages.dev' },
    }),
  });
  assert.equal(optPreview.headers.get('Access-Control-Allow-Origin'), 'https://pr42.railwayprep.pages.dev');

  // Unconfigured secret skips cleanly without breaking auth/reports
  const skippedRes = await onRequestPost({
    request: new Request('https://railwayprep.com/api/verify-turnstile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: '', action: 'auth_login' }),
    }),
    env: {},
  });
  assert.equal(skippedRes.status, 200);
  const skippedJson = await skippedRes.json();
  assert.equal(skippedJson.ok, true);
  assert.equal(skippedJson.skipped, true);

  // Configured secret requires a token
  const missingTokenRes = await onRequestPost({
    request: new Request('https://railwayprep.com/api/verify-turnstile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: '', action: 'auth_login' }),
    }),
    env: { TURNSTILE_SECRET_KEY: 'test-secret-only' },
  });
  assert.equal(missingTokenRes.status, 400);

  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'railwayprep.com', action: 'auth_login' }), {
        status: 200,
      });
    const okRes = await onRequestPost({
      request: new Request('https://railwayprep.com/api/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
        body: JSON.stringify({ token: 'valid-token', action: 'auth_login' }),
      }),
      env: { TURNSTILE_SECRET_KEY: 'test-secret-only' },
    });
    assert.equal(okRes.status, 200);
    assert.equal((await okRes.json()).ok, true);

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: false, 'error-codes': ['invalid-input-response'] }), { status: 200 });
    const badRes = await onRequestPost({
      request: new Request('https://railwayprep.com/api/verify-turnstile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'bot-token', action: 'auth_login' }),
      }),
      env: { TURNSTILE_SECRET_KEY: 'test-secret-only' },
    });
    assert.equal(badRes.status, 403);
    assert.equal((await badRes.json()).ok, false);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('All Supabase Edge Functions use shared CORS allowlist with zero wildcard origin', () => {
  const fnRoot = path.join(rootDir, 'supabase', 'functions');
  const corsShared = fs.readFileSync(path.join(fnRoot, '_shared', 'cors.ts'), 'utf8');
  assert.ok(corsShared.includes('https://railwayprep.com'));
  assert.ok(corsShared.includes('capacitor://localhost'));
  assert.ok(!corsShared.includes("'*'"));

  const fnFiles = [
    '_shared/aiWaterfall.ts',
    'ai-tutor/index.ts',
    'create-razorpay-order/index.ts',
    'verify-razorpay-payment/index.ts',
    'sheets-sync/index.ts',
    'telegram-notify/index.ts',
    'telegram-community/index.ts',
    'rrb-proxy/index.ts',
  ];
  for (const rel of fnFiles) {
    const content = fs.readFileSync(path.join(fnRoot, rel), 'utf8');
    assert.equal(
      /Access-Control-Allow-Origin['"\s:]+['"]\*['"]/.test(content),
      false,
      `Wildcard CORS must be removed from ${rel}`
    );
  }
});
