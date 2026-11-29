// FollowBack launcher: keeps this small page and its icons on the iPhone so tapping the Home Screen icon
// opens instantly, with no network wait. Updates are fetched in the background and used next time.
var CACHE = 'fb-launcher-v3';
var FILES = ['./', './index.html', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin || e.request.method !== 'GET') return; // Google's app is never cached here
  e.respondWith(caches.open(CACHE).then(function (c) {
    var key = e.request.mode === 'navigate' ? './' : e.request;
    return c.match(key, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r.ok) c.put(key, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
