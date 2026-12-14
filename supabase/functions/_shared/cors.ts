// Shared strict CORS allowlist for all Supabase Edge Functions.
// Reflects only trusted RailwayPrep web, preview, local dev, and Capacitor origins.

const STATIC_ALLOWED_ORIGINS = new Set([
  'https://railwayprep.com',
  'https://www.railwayprep.com',
  'https://railwayprep.pages.dev',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
]);

const PAGES_PREVIEW_RE = /^https:\/\/[a-z0-9-]+\.railwayprep\.pages\.dev$/;
const LOCALHOST_PORT_RE = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{2,5}$/;
const DEFAULT_ORIGIN = 'https://railwayprep.com';
const BASE_ALLOW_HEADERS = 'authorization, x-client-info, apikey, content-type';

export function resolveAllowedOrigin(req?: Request | null): string {
  const origin = req?.headers?.get('Origin')?.trim() || '';
  if (!origin) return DEFAULT_ORIGIN;
  if (STATIC_ALLOWED_ORIGINS.has(origin)) return origin;
  if (PAGES_PREVIEW_RE.test(origin) || LOCALHOST_PORT_RE.test(origin)) return origin;
  return DEFAULT_ORIGIN;
}

export function getCorsHeaders(
  req?: Request | null,
  options: { methods?: string; extraHeaders?: string[] } = {}
): Record<string, string> {
  const allowOrigin = resolveAllowedOrigin(req);
  const extra = (options.extraHeaders || []).map((h) => h.trim()).filter(Boolean);
  const allowHeaders = extra.length ? `${BASE_ALLOW_HEADERS}, ${extra.join(', ')}` : BASE_ALLOW_HEADERS;

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': allowHeaders,
    'Access-Control-Allow-Methods': options.methods || 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function jsonRes(
  body: unknown,
  status = 200,
  cors: Record<string, string> = getCorsHeaders(null)
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}
