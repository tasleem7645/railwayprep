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
  assert.match(akRes.headers.get('Content-Security-Policy') || '', /frame-ancestors 'self'/);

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
  assert.ok(headersFile.includes("frame-ancestors 'self'"));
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
});
