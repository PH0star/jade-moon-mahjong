'use strict';
// Update this version whenever a release changes any cached asset.
const CACHE_PREFIX = 'jade-moon-mahjong-';
const CACHE_NAME = CACHE_PREFIX + 'v1.0.3';
const SHELL = [
  './', './style.css', './game.js', './roster.js', './pwa.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './characters.png', './atlas1.png', './atlas2.png', './atlas3.png'
];
self.addEventListener('install', event => {
  // A successfully installed fix can take over even when the old worker breaks reloads.
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(scope.href);
      // Navigation requests cannot accept a redirected response. Some hosts redirect
      // index.html (and potentially the root), so return a fresh non-redirected response.
      if (cached) return cached.redirected ? new Response(cached.body, {status: cached.status, statusText: cached.statusText, headers: cached.headers}) : cached;
      return fetch(request);
    })());
    return;
  }
  event.respondWith(caches.open(CACHE_NAME).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
});
