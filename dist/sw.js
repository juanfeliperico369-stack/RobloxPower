/* Service worker: guarda el juego en caché para jugar sin internet.
   - Solo atiende archivos propios de su carpeta (nunca otras ediciones ni otros sitios).
   - Las páginas se piden primero a la red (siempre la versión nueva) y solo se guardan la portada del juego y la vista 3D.
   - Los demás archivos se sirven de caché únicamente si están en la lista FILES. */
var PFX = 'bdp-original-v', CACHE = PFX + '1.2.2', LEGACY = 'brazaletes-del-poder-', EXCL = ["anima/","oficial/","en/","pt/","fr/","ru/","ja/","zh/"];
var FILES = ['./', './index.html', './3d/', './3d/index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png', './compartir.png'];
var BASE = new URL('./', self.location.href).href;
var OWN = FILES.map(function (f) { return new URL(f, BASE).href; });
function rel(u) { return u.indexOf(BASE) === 0 ? u.slice(BASE.length) : null; }
function mine(u) { var r = rel(u); if (r === null) return false; for (var i = 0; i < EXCL.length; i++) if (r.indexOf(EXCL[i]) === 0) return false; return true; }
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return (k.indexOf(PFX) === 0 && k !== CACHE) || (LEGACY && k.indexOf(LEGACY) === 0); }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var u = req.url.split('#')[0].split('?')[0]; if (!mine(u)) return;
  if (req.mode === 'navigate') {
    var r0 = rel(u), d3 = r0 === '3d/' || r0 === '3d/index.html', page = d3 || r0 === '' || r0 === 'index.html', key = d3 ? './3d/index.html' : './index.html';
    e.respondWith(fetch(req).then(function (res) {
      if (page && res && res.ok && res.type === 'basic') { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, cp); }); }
      return res;
    }).catch(function () { return caches.match(key); }));
    return;
  }
  if (OWN.indexOf(u) < 0) return; /* fuera de la lista: directo a la red, sin guardar */
  e.respondWith(caches.match(u).then(function (r) {
    var net = fetch(req).then(function (res) { if (res && res.ok && res.type === 'basic') { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(u, cp); }); } return res; }).catch(function () { return r; });
    return r || net;
  }));
});
