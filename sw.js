'use strict';
importScripts('sw-shell.js');
var shell = self.SW_SHELL;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(shell.CACHE_NAME).then(function (cache) { return cache.addAll(shell.FILES); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== shell.CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function (hit) { return hit || fetch(event.request); })
  );
});
