// Cloudflare Pages Function: Server-side Cloudflare Turnstile Verification
// Endpoint: POST /api/verify-turnstile
// Verifies client Turnstile tokens against Cloudflare siteverify using env.TURNSTILE_SECRET_KEY.

const ALLOWED_ORIGINS = new Set([
  'https://railwayprep.com',
  'https://www.railwayprep.com',
  'https://railwayprep.pages.dev',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
]);
const PREVIEW_ORIGIN_RE = /^https:\/\/[a-z0-9-]+\.railwayprep\.pages\.dev$/;
const LOCALHOST_PORT_RE = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{2,5}$/;
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function resolveCorsHeaders(request) {
  const origin = String(request?.headers?.get('Origin') || '').trim();
  const allowOrigin =
    origin && (ALLOWED_ORIGINS.has(origin) || PREVIEW_ORIGIN_RE.test(origin) || LOCALHOST_PORT_RE.test(origin))
      ? origin
      : 'https://railwayprep.com';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    Vary: 'Origin',
    'Cache-Control': 'no-store',
  };
}

function jsonResponse(payload, status, request) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...resolveCorsHeaders(request),
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export async function onRequestOptions({ request }) {
  return new Response(null, { status: 204, headers: resolveCorsHeaders(request) });
}

export async function onRequestPost({ request, env }) {
  const secretKey = String(env?.TURNSTILE_SECRET_KEY || '').trim();
  if (!secretKey) {
    // Allow auth/report forms to work smoothly before TURNSTILE_SECRET_KEY is configured in Pages.
    return jsonResponse({ ok: true, skipped: true, reason: 'secret_not_configured' }, 200, request);
  }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 16384) {
      return jsonResponse({ ok: false, error: 'Payload too large.' }, 413, request);
    }
    body = raw ? JSON.parse(raw) : {};
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400, request);
  }

  const token = typeof body?.token === 'string' ? body.token.trim() : '';
  const expectedAction = typeof body?.action === 'string' ? body.action.trim().slice(0, 64) : '';
  if (!token || token.length > 4096) {
    return jsonResponse({ ok: false, error: 'Security check token is missing or invalid.' }, 400, request);
  }

  const formData = new URLSearchParams();
  formData.set('secret', secretKey);
  formData.set('response', token);
  const remoteIp = String(request.headers.get('CF-Connecting-IP') || '').trim();
  if (remoteIp) {
    formData.set('remoteip', remoteIp);
  }

  try {
    const verifyRes = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
      signal: AbortSignal.timeout(5000),
    });

    if (!verifyRes.ok) {
      return jsonResponse({ ok: false, transient: true, error: 'Verification service temporarily busy.' }, 503, request);
    }

    const outcome = await verifyRes.json();
    const actionMismatch = Boolean(expectedAction && outcome?.action && outcome.action !== expectedAction);
    if (!outcome?.success || actionMismatch) {
      return jsonResponse(
        {
          ok: false,
          error: 'Human verification failed. Please retry.',
          codes: actionMismatch ? ['action-mismatch'] : outcome?.['error-codes'] || [],
        },
        403,
        request
      );
    }

    return jsonResponse(
      { ok: true, hostname: outcome.hostname || '', action: outcome.action || '' },
      200,
      request
    );
  } catch {
    return jsonResponse({ ok: false, transient: true, error: 'Verification service temporarily unreachable.' }, 503, request);
  }
}
