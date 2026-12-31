/* Keeps the shared practice page available offline after its first HTTPS visit. */
const scope = new URL(self.registration.scope);
const cachePrefix = `puppet-practice:${scope.pathname}:`;
const cacheName = `${cachePrefix}v12`;
const files = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const allowed = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const isEntry = request.mode === 'navigate' && (request.url === scope.href || request.url === new URL('index.html', scope).href);
  if (!isEntry && !allowed.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (!isEntry) return (await cache.match(request)) || fetch(request);
    try {
      const response = await fetch(request);
      if (!response.ok) throw Error('Practice page is unavailable');
      // The canonical index is also the offline response for a visit to the directory URL.
      await cache.put(new URL('index.html', scope).href, response.clone());
      return response;
    } catch {
      return (await cache.match(new URL('index.html', scope).href)) || Response.error();
    }
  })());
});
