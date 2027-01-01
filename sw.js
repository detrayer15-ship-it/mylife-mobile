/* ============================================================================
 * MyLife Studio 3.0 — Auto-Updating + 100% Offline Service Worker (v4)
 * - HTML: Network-first (2.5s timeout) -> installed app auto-updates without QR!
 * - Media (GTA 6 video & Overmono MP3 & icons): Cache-first + Range support!
 * ============================================================================ */
const CACHE_NAME = 'mylife-cloud-v28';
const CORE_ASSETS = [
  './',
  './index.html',
  './english_relitalk_data.js',
  './manifest.json',
  './mylife_logo_3.svg',
  './nav_logo_aitu.png',
  './app-icon.png',
  './apple-touch-icon.png',
  './gta6_bg.mp4',
  './gta6_focus.mp3',
  './voice/welcome.mp3',
  './voice/focus_start.mp3',
  './voice/focus_end.mp3',
  './voice/task_done.mp3',
  './voice/all_done.mp3',
  './voice/reminder.mp3',
  './voice/detrayer_ready.mp3',
  './voice/goal_up.mp3'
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
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => c.postMessage({ type: 'MYLIFE_UPDATED', ver: CACHE_NAME }));
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FORCE_UPDATE') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Video & Audio Range requests: match the ACTUAL requested file (never substitute gta6_bg.mp4!)
  if ((url.pathname.endsWith('.mp4') || url.pathname.endsWith('.mp3')) && req.headers.has('range')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const isMp3 = url.pathname.endsWith('.mp3');
      const full = await cache.match(url.pathname, { ignoreSearch: true });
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
      // Stream directly from network for uncached videos (e.g. portal_intro.mp4)
      return fetch(req).catch(() => new Response('', { status: 503 }));
    })());
    return;
  }

  // Network-First for HTML so installed app updates automatically!
  const isHtml = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isHtml) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 2500);
        const fresh = await fetch(req, { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(t);
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone()).catch(() => {});
          return fresh;
        }
      } catch (e) {}
      return (await cache.match('./index.html')) || (await cache.match('./')) || new Response('Offline', { status: 200 });
    })());
    return;
  }

  // Cache-first for static media/icons
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const net = await fetch(req);
      if (net && net.ok) cache.put(req, net.clone()).catch(() => {});
      return net;
    } catch (e) {
      return new Response('', { status: 503 });
    }
  })());
});
