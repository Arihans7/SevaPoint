/* SevaPoint customer app: service worker.
   Caches only the app's own files (the page shell and built /assets). Firestore, login and every other
   Google/Firebase request always go to the network: customer data is never stored here.
   __BUILD_ID__ is replaced at build time (vite.config.js), so each release gets its own cache and the
   browser sees a changed worker → the app shows "Update available". */
const BUILD_ID = '__BUILD_ID__';
const CACHE = `sevapoint-${BUILD_ID}`;
const SHELL = ['/index.html', '/offline.html'];

/** Which strategy a request gets. Exported on self for tests. */
function routeFor(url, request) {
  if (request.method !== 'GET') return 'pass';
  if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('firebaseio.com') || url.hostname.endsWith('firebaseapp.com')) return 'pass';
  if (url.origin !== self.location.origin) return 'pass';
  if (request.mode === 'navigate') return 'page-network-first';
  if (url.pathname.startsWith('/assets/')) return 'asset-cache-first';
  return 'pass';
}
self.__routeFor = routeFor;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('sevapoint-') && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

async function assetCacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function pageNetworkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put('/index.html', response.clone());
    return response;
  } catch {
    return (await cache.match('/index.html')) || (await cache.match('/offline.html')) || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const route = routeFor(url, event.request);
  if (route === 'asset-cache-first') event.respondWith(assetCacheFirst(event.request));
  else if (route === 'page-network-first') event.respondWith(pageNetworkFirst(event.request));
});
