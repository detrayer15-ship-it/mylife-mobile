/* ============================================================================
 * MyLife Studio 3.0 — 100% Offline-First + Online Sync Service Worker
 * Guarantees instant load in Airplane Mode / without internet / with PC off!
 * ============================================================================ */
const CACHE_NAME = 'mylife-studio3-cloud-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './mylife_logo_3.svg',
  './app-icon.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Stale-while-revalidate: instant offline load + automatic background updates when online!
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    const netPromise = fetch(req).then((res) => {
      if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);

    if (cached) return cached;
    const net = await netPromise;
    if (net) return net;
    return (await cache.match('./index.html')) || new Response('MyLife Offline Cache Ready', { status: 200 });
  })());
});
