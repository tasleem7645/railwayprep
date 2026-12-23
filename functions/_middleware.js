const CANONICAL_HOST = 'railwayprep.com';
const PROD_HOSTS = new Set([CANONICAL_HOST, `www.${CANONICAL_HOST}`]);
const HSTS_HEADER = 'max-age=31536000; includeSubDomains; preload';
const ENFORCED_CSP =
  "upgrade-insecure-requests; object-src 'none'; base-uri 'self'; frame-ancestors 'self' https://web.telegram.org";
const PERMISSIONS_POLICY =
  'camera=(self), microphone=(self), geolocation=(), payment=(self "https://checkout.razorpay.com"), usb=(), bluetooth=(), serial=(), midi=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()';

const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const BLOCKED_EXACT_OR_PREFIX_PATHS = [
  '/wp-admin',
  '/wp-login',
  '/wp-content',
  '/wp-includes',
  '/xmlrpc.php',
  '/phpmyadmin',
  '/pma',
  '/adminer',
  '/phpinfo',
  '/cgi-bin',
  '/actuator',
  '/vendor/phpunit',
  '/boaform',
  '/server-status',
  '/.env',
  '/.git',
  '/.svn',
  '/.hg',
  '/.htaccess',
  '/.htpasswd',
  '/.aws',
  '/.ssh',
  '/.ds_store',
  '/.vscode',
  '/.docker',
];

const BLOCKED_EXTENSION_RE =
  /\.(?:php\d*|phtml|asp|aspx|jsp|jspx|cgi|pl|sh|bash|sql|sqlite|sqlite3|db|bak|old|orig|swp|swo|ini|log|tar|gz|tgz|bz2|7z)$/i;

const BLOCKED_UA_RE =
  /(?:sqlmap|nikto|nmap|masscan|zgrab|dirbuster|gobuster|wpscan|nuclei|acunetix|havij|nessus|openvas|libwww-perl)/i;

const INJECTION_RE =
  /(?:\.\.[/\\]|%2e%2e(?:%2f|%5c|[/\\])|\/etc\/passwd|\/proc\/self|<\s*script\b|javascript:|vbscript:|\bon(?:error|load)\s*=|\bunion(?:\s|%20|\+)+select\b|\b(?:sleep|benchmark)\s*\()/i;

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

function forbiddenResponse(reason) {
  return new Response('Forbidden', {
    status: 403,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'X-RP-Firewall': reason,
    },
  });
}

const POST_API_PATHS = new Set(['/api/verify-turnstile']);

export function evaluateEdgeFirewall(request, url) {
  const method = String(request.method || 'GET').toUpperCase();
  const pathLower = url.pathname.toLowerCase();
  const allowPostApi = method === 'POST' && POST_API_PATHS.has(pathLower);
  if (!ALLOWED_METHODS.has(method) && !allowPostApi) {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        Allow: POST_API_PATHS.has(pathLower) ? 'POST, OPTIONS' : 'GET, HEAD, OPTIONS',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-RP-Firewall': 'method_blocked',
      },
    });
  }

  const ua = String(request.headers.get('user-agent') || '');
  if (ua && BLOCKED_UA_RE.test(ua)) {
    return forbiddenResponse('scanner_ua');
  }

  if (!pathLower.startsWith('/.well-known/')) {
    if (
      BLOCKED_EXACT_OR_PREFIX_PATHS.some(
        (prefix) => pathLower === prefix || pathLower.startsWith(`${prefix}/`) || pathLower.startsWith(`${prefix}.`)
      )
    ) {
      return forbiddenResponse('probe_path');
    }
    if (BLOCKED_EXTENSION_RE.test(pathLower)) {
      return forbiddenResponse('blocked_ext');
    }
  }

  const rawTarget = `${url.pathname}${url.search}`;
  let decodedTarget = rawTarget;
  try {
    decodedTarget = decodeURIComponent(rawTarget);
  } catch {}
  if (INJECTION_RE.test(rawTarget) || INJECTION_RE.test(decodedTarget)) {
    return forbiddenResponse('injection_pattern');
  }

  return null;
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const blocked = evaluateEdgeFirewall(context.request, url);
  if (blocked) {
    return blocked;
  }

  const isProdHost = PROD_HOSTS.has(url.hostname);

  if (isProdHost && (url.hostname !== CANONICAL_HOST || isClientRequestHttp(context.request, url))) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  let response = await context.next();
  if (response.status === 101) {
    return response;
  }

  // Admin/dashboard are SPA-only routes (no prerendered file): a refresh or
  // deep link must serve the app shell instead of 404.
  const reqPath = url.pathname.toLowerCase();
  if (
    response.status === 404 &&
    (reqPath === '/admin' || reqPath.startsWith('/admin/') || reqPath === '/dashboard') &&
    context.env && context.env.ASSETS
  ) {
    const shell = await context.env.ASSETS.fetch(new URL('/index.html', url.origin));
    if (shell.status === 200) response = shell;
  }

  const headers = new Headers(response.headers);
  const pathLower = url.pathname.toLowerCase();
  const isAdminPath = pathLower === '/admin' || pathLower.startsWith('/admin/');

  if ((!isProdHost && url.hostname.endsWith('.pages.dev')) || isAdminPath) {
    headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  if (isProdHost && !headers.has('Strict-Transport-Security')) {
    headers.set('Strict-Transport-Security', HSTS_HEADER);
  }
  if (!headers.has('X-Content-Type-Options')) {
    headers.set('X-Content-Type-Options', 'nosniff');
  }
  if (!headers.has('X-Frame-Options')) {
    headers.set('X-Frame-Options', 'SAMEORIGIN');
  }
  if (!headers.has('Referrer-Policy')) {
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  }
  if (!headers.has('Cross-Origin-Opener-Policy')) {
    headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  }
  if (!headers.has('X-Permitted-Cross-Domain-Policies')) {
    headers.set('X-Permitted-Cross-Domain-Policies', 'none');
  }
  if (!headers.has('Permissions-Policy')) {
    headers.set('Permissions-Policy', PERMISSIONS_POLICY);
  }
  headers.set('Content-Security-Policy', ENFORCED_CSP);

  // Permanent instant updates: HTML, the version probe and the service
  // worker must never be cached by browser or CDN, on any route (SPA
  // fallback paths included) — a new deploy is visible on the very next
  // request. Hashed build assets are immutable and cache forever.
  const contentType = headers.get('Content-Type') || '';
  if (
    isAdminPath ||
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
