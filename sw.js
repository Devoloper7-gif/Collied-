const CACHE = 'collied-v235b';
const CORE = ['./', 'index.html', 'style.css', 'app.js', 'meta.js', 'manual.js', 'i18n.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  let url;
  try { url = new URL(r.url); } catch { return; }
  if (url.origin !== location.origin) return;

  const isNav = r.mode === 'navigate' || (r.headers.get('accept') || '').includes('text/html');
  const hasRange = r.headers.has('range');

  e.respondWith(caches.open(CACHE).then(async c => {
    let t;
    const slow = new Promise(res => { t = setTimeout(() => res(null), 2200); });
    const net = fetch(r, { cache: 'no-cache' }).then(x => {
      // Only cache complete same-origin 200 responses (never 206 partial or opaque errors)
      if (!hasRange && x && x.status === 200 && x.type === 'basic') {
        c.put(r, x.clone()).catch(() => {});
      }
      return x;
    });
    try {
      const x = await Promise.race([net, slow]);
      clearTimeout(t);
      if (x) return x;
      const h = await c.match(r, { ignoreSearch: isNav });
      if (h) { net.catch(() => {}); return h; }
      return await net;
    } catch {
      clearTimeout(t);
      const hit = await c.match(r, { ignoreSearch: isNav });
      if (hit) return hit;
      if (isNav) {
        const shell = await c.match('index.html');
        if (shell) return shell;
      }
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  }));
});
