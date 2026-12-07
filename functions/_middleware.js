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
  if (!isProdHost || response.status === 101) {
    return response;
  }

  const headers = new Headers(response.headers);
  if (!headers.has('Strict-Transport-Security')) {
    headers.set('Strict-Transport-Security', HSTS_HEADER);
  }
  if (!headers.has('Content-Security-Policy')) {
    headers.set('Content-Security-Policy', 'upgrade-insecure-requests');
  }

  const body = response.status === 204 || response.status === 304 ? null : response.body;
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
