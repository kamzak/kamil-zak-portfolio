const CACHE = 'gra-wideo-ios-v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './assets/icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate' || new URL(event.request.url).pathname.endsWith('/index.html')) {
    event.respondWith(fetch(event.request).then(response => {
      const copy = response.clone();
      return caches.open(CACHE).then(cache => cache.put(event.request, copy)).then(() => response);
    }).catch(() => caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy)); return response;
  })));
});
