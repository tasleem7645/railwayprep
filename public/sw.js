/* Network-First PWA Service Worker + Offline Train Travel Mode + Exam Alert Push.
   __RP_BUILD_ID__ is stamped at build time (vite.config.js), so every deploy
   ships a new worker with a fresh cache name and activation purges all
   older shell caches. HTML and /version.json are never served from cache. */
const CACHE_NAME = 'railwayprep-shell-__RP_BUILD_ID__';
const TRAVEL_CACHE = 'railwayprep-travel-v1';
const RUNTIME_MEDIA_PREFIXES = ['/fonts/', '/images/', '/maths-notes/', '/ncert-notes/', '/icons/', '/logo.webp', '/banner.svg', '/hero-cbt-visual.webp'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(['/manifest.webmanifest', '/icons/icon-192.png', '/logo.webp']).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== TRAVEL_CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (msg.type === 'CACHE_TRAVEL_PACK' && Array.isArray(msg.urls)) {
    const cleanUrls = msg.urls.filter((u) => typeof u === 'string' && u.startsWith('/')).slice(0, 70);
    event.waitUntil(
      caches.open(TRAVEL_CACHE).then(async (cache) => {
        let cachedCount = 0;
        await Promise.all(
          cleanUrls.map(async (u) => {
            try {
              const res = await fetch(u);
              if (res && res.ok) {
                await cache.put(u, res.clone());
                cachedCount += 1;
              }
            } catch {}
          })
        );
        if (event.source && typeof event.source.postMessage === 'function') {
          event.source.postMessage({ type: 'TRAVEL_PACK_READY', cachedCount });
        }
      })
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'RailwayPrep PRO Alert',
    body: 'New RRB Notice / Answer Key / Daily Rapid Quiz is live!',
    url: '/?utm_source=web_push',
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    }
  } catch {
    try {
      const txt = event.data?.text();
      if (txt) payload.body = txt;
    } catch {}
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.campaign_id ? `rp-campaign-${payload.campaign_id}` : undefined,
      data: { url: payload.url || '/', campaign_id: payload.campaign_id || null },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) client.navigate(targetUrl).catch(() => {});
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/ads.txt' || url.pathname === '/version.json' || url.pathname === '/app-version.json' || url.pathname === '/sw.js') return; // network-only, never cached

  if (req.mode === 'navigate' || url.pathname === '/live_notices_cache.json') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          if (req.mode === 'navigate' && res && res.ok) {
            const copy = res.clone();
            caches.open(TRAVEL_CACHE).then((c) => c.put(req, copy).catch(() => {}));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/mock-tests') || caches.match('/')))
    );
    return;
  }

  // Hashed build assets are immutable: cache-first is safe and instant.
  // A new deploy references new hashes, so stale code can never be served
  // for a new page; old hashes simply stop being requested.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            // A deleted hashed chunk must fail as a chunk error (which the
            // app recovers from with one fresh reload), never as stale
            // HTML served for a .js/.css request (MIME-type crash) and
            // never cached. Hosts answer missing paths with the SPA
            // fallback (200 text/html), so validate status + type.
            const type = (res && res.headers.get('content-type')) || '';
            const isJs = url.pathname.endsWith('.js') || url.pathname.endsWith('.mjs');
            const isCss = url.pathname.endsWith('.css');
            const typeOk =
              (!isJs || /javascript|ecmascript/.test(type)) &&
              (!isCss || type.includes('text/css'));
            if (!res || !res.ok || !typeOk) {
              return new Response('Asset not found', {
                status: 404,
                headers: { 'Content-Type': 'text/plain' },
              });
            }
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy).catch(() => {}));
            return res;
          })
      )
    );
    return;
  }

  // Static revision media: stale-while-revalidate.
  if (RUNTIME_MEDIA_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy).catch(() => {}));
            }
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
});
