/* Pocket Garden Service Worker */
const CACHE_VERSION = 'pg-v1';
const STATIC_CACHE = `${CACHE_VERSION}-static`;

// Core routes and files to precache
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/onboarding',
  '/garden',
  '/embed',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Cache-first for static assets; network-first for navigations
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Handle navigations (SPA routes)
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch (err) {
        const cache = await caches.open(STATIC_CACHE);
        return (await cache.match('/index.html')) || Response.error();
      }
    })());
    return;
  }

  const url = new URL(req.url);
  const isStatic = url.origin === self.location.origin && (
    url.pathname.startsWith('/assets/') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg')
  );

  if (isStatic) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(STATIC_CACHE).then((cache) => cache.put(req, copy));
        return res;
      }))
    );
    return;
  }

  // Default: network-first with cache fallback
  event.respondWith(
    fetch(req).then((res) => res).catch(() => caches.match(req))
  );
});


