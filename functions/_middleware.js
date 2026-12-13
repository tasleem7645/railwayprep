const CANONICAL_HOST = 'railwayprep.com';
const PROD_HOSTS = new Set([CANONICAL_HOST, `www.${CANONICAL_HOST}`]);
const HSTS_HEADER = 'max-age=31536000; includeSubDomains; preload';

function isClientRequestHttp(request, url) {
  const cfVisitor = request.headers.get('cf-visitor');
  if (cfVisitor) {
    try {
      const parsed = JSON.parse(cfVisitor);
      if (parsed?.scheme) {
        return parsed.scheme === 'http';
      }
    } catch {
      if (cfVisitor.includes('"http"')) return true;
      if (cfVisitor.includes('"https"')) return false;
    }
  }
  return url.protocol === 'http:';
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const isProdHost = PROD_HOSTS.has(url.hostname);

  if (isProdHost && (url.hostname !== CANONICAL_HOST || isClientRequestHttp(context.request, url))) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();
  if (response.status === 101) {
    return response;
  }

  const headers = new Headers(response.headers);
  if (!isProdHost && url.hostname.endsWith('.pages.dev')) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  if (isProdHost && !headers.has('Strict-Transport-Security')) {
    headers.set('Strict-Transport-Security', HSTS_HEADER);
  }
  if (!headers.has('Content-Security-Policy')) {
    headers.set('Content-Security-Policy', 'upgrade-insecure-requests');
  }

  // Permanent instant updates: HTML, the version probe and the service
  // worker must never be cached by browser or CDN, on any route (SPA
  // fallback paths included) — a new deploy is visible on the very next
  // request. Hashed build assets are immutable and cache forever.
  const contentType = headers.get('Content-Type') || '';
  if (
    url.pathname === '/version.json' ||
    url.pathname === '/sw.js' ||
    contentType.includes('text/html')
  ) {
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
  } else if (url.pathname.startsWith('/assets/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  const body = response.status === 204 || response.status === 304 ? null : response.body;
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
