const CACHE_PREFIX = 'colorimetria-bancada-';
const CACHE = `${CACHE_PREFIX}v2.1`;
const INDEX = new URL('index.html', self.registration.scope).href;
const MANIFEST = new URL('manifest.json', self.registration.scope).href;
const ROOT = self.registration.scope;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([INDEX, MANIFEST])));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )));
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const {url, mode} = request;
  if (![ROOT, INDEX, MANIFEST].includes(url)) return;

  const asset = mode === 'navigate' ? INDEX : url;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(asset, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(asset);
      if (cached) return cached;
      throw error;
    }
  })());
});
