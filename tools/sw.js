/* Service worker of the new app. Its scope is /tirgul/next/ only: the old pages are never touched. */
const PREFIX = 'tirgul-next-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const inTime = (promise, ms) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('slow network')), ms))]);

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    // Network first, so an update shows at once. A slow or missing network falls back to the saved copy.
    e.respondWith(inTime(fetch(request), 3000).then((r) => { if (!r.ok) throw new Error(r.status); return r; })
      .catch(async () => (await caches.match('./', { cacheName: CACHE })) || fetch(request)));
    return;
  }
  e.respondWith(caches.match(request, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
