const scope = new URL(self.registration.scope);
const cachePrefix = `color-mixer:${scope.pathname}:`;
const CACHE = `${cachePrefix}v1`;
const resource = (path) => new URL(path, scope).href;
const CORE = ['', 'manifest.webmanifest', 'icon.svg', 'favicon.svg', 'offline.html'].map(resource);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(
  caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith(cachePrefix) && key !== CACHE)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const navigation = request.mode === 'navigate';
  if (!url.pathname.startsWith(scope.pathname)) return;
  if (!navigation && !url.pathname.startsWith(`${scope.pathname}_astro/`)) return;
  // Recipe queries change client state, but serve the same static HTML.
  if (navigation) url.search = '';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(url.href, response.clone()).catch(() => {});
      return response;
    } catch {
      return await cache.match(url.href) ??
        (navigation ? await cache.match(resource('offline.html')) : undefined) ?? Response.error();
    }
  })());
});
