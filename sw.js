/* ============================================================================
 * MyLife Studio 3.0 — 100% Offline-First + Video BG Service Worker (v2)
 * Auto-caches app shell + brand_video_dark.mp4 on first QR open!
 * ============================================================================ */
const CACHE_NAME = 'mylife-studio3-cloud-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './mylife_logo_3.svg',
  './app-icon.png',
  './gta6_bg.mp4',
  './gta6_focus.mp3'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const url of CORE_ASSETS) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res && res.ok) await cache.put(url, res.clone());
      } catch (e) {}
    }
  })());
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

  // Handle video & audio Range requests from offline cache cleanly on iOS Safari
  if ((url.pathname.endsWith('.mp4') || url.pathname.endsWith('.mp3')) && req.headers.has('range')) {
    event.respondWith((async () => {
      try {
        const net = await fetch(req);
        if (net && (net.ok || net.status === 206)) return net;
      } catch (e) {}
      const cache = await caches.open(CACHE_NAME);
      const isMp3 = url.pathname.endsWith('.mp3');
      const full = await cache.match(isMp3 ? './gta6_focus.mp3' : './gta6_bg.mp4');
      if (full) {
        const buf = await full.arrayBuffer();
        const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
        const start = m ? parseInt(m[1], 10) : 0;
        const end = (m && m[2]) ? Math.min(buf.byteLength - 1, parseInt(m[2], 10)) : buf.byteLength - 1;
        const chunk = buf.slice(start, end + 1);
        return new Response(chunk, {
          status: 206,
          headers: {
            'Content-Type': isMp3 ? 'audio/mpeg' : 'video/mp4',
            'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
            'Content-Length': String(chunk.byteLength),
            'Accept-Ranges': 'bytes'
          }
        });
      }
      return new Response('', { status: 503 });
    })());
    return;
  }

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
    return (await cache.match('./index.html')) || new Response('MyLife Offline', { status: 200 });
  })());
});
