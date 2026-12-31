/* Service worker: guarda el juego en caché para jugar sin internet.
   - Solo atiende archivos propios de su carpeta (nunca otras ediciones ni otros sitios).
   - Las páginas se piden primero a la red (siempre la versión nueva) y solo se guardan la portada del juego y la vista 3D.
   - Los demás archivos se sirven de caché únicamente si están en la lista FILES. */
var PFX = 'bdp-original-v', CACHE = PFX + '2.1.0', LEGACY = 'brazaletes-del-poder-', EXCL = ["anima/","oficial/","en/","pt/","fr/","ru/","ja/","zh/"];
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
/* La Tira con el juego cerrado (Android): un aviso callado con el dibujo de la pelea y dos botones. Sin red y sin nada encendido:
   el avance se calcula con el reloj cada vez que se toca. Las cuentas de abajo las copia build.js de src/core.js, tal cual. */
var TIRA = {"ritmo":1200,"auto":10,"toque":10,"gran":40,"racha":8,"aviso":60,"cof":5,"cofMax":6,"tope":28800000,"fresca":400,"resto":0.2,"cofDia":40};
function tiraJefe(p) { return p % 10 === 0; }
function tiraVida(p) { return tiraJefe(p) ? 240 + 20 * Math.min(8, Math.floor(p / 50)) : 40 + 10 * Math.floor(p % 10 / 3); }
function tiraDa(t, n) { /* suma n décimos de golpe; devuelve cuántas viñetas se ganaron */
  var v = 0; t.g += n;
  while (t.g >= tiraVida(t.p)) { t.g -= tiraVida(t.p); if (tiraJefe(t.p)) t.j++; else t.q[t.rt]++; if (t.p % TIRA.cof === 0 && t.k < TIRA.cofMax) t.k++; t.p++; v++; }
  return v;
}
function tiraPasa(t, ms) { t.r += Math.max(0, Math.min(TIRA.tope, Math.floor(ms))); var n = Math.floor(t.r / TIRA.ritmo); t.r -= n * TIRA.ritmo; return tiraDa(t, n * (TIRA.auto + t.e)); }
function tiraAviso(t) { return tiraDa(t, TIRA.aviso); }
function tiraRuta(t, rt) { t.rt = ((rt | 0) % 3 + 3) % 3; return t.rt; }
var TCAJA = 'bdp-tira', TLEJOS = 30000, tcola = Promise.resolve();
function tLee() { return caches.open(TCAJA).then(function (c) { return c.match('estado'); }).then(function (r) { return r ? r.json() : null; }); }
function tGuarda(o) { return caches.open(TCAJA).then(function (c) { return c.put('estado', new Response(JSON.stringify(o))); }); }
function tAvanza(o, ya) { var fin = Math.min(ya, o.ini + TIRA.tope); if (fin > o.ts && o.t.p - o.p0 < TLEJOS) { tiraPasa(o.t, fin - o.ts); o.ts = fin; } return ya < o.ini + TIRA.tope; }
function tDibujo(o, pega) { /* apila las piezas que dejó el juego: fondo, rival y héroe */
  if (!self.OffscreenCanvas) return Promise.resolve(null);
  var t = o.t, je = tiraJefe(t.p), e = je ? 3 + (t.p / 10 % 3 | 0) : o.f[t.rt][(t.p * 7 + (t.p >> 2)) % 5 < 3 ? 0 : 1], cv = new OffscreenCanvas(640, 320), q = cv.getContext('2d');
  return caches.open(TCAJA).then(function (c) { return Promise.all(['f' + (je ? 3 : t.rt), 'e' + e, 'h' + (pega ? 1 : 0)].map(function (k) { return c.match(k).then(function (r) { return r.blob(); }).then(createImageBitmap); })); }).then(function (l) {
    l.forEach(function (i) { q.drawImage(i, 0, 0); }); q.fillStyle = '#0b0b0f'; q.fillRect(352, 26, 208, 22); q.fillStyle = je ? '#f0b429' : '#e0262f'; q.fillRect(356, 30, 200 * (1 - t.g / tiraVida(t.p)), 14);
    var s = (je ? o.tx.je + ' · ' : 'Nº ') + t.p; q.font = '800 30px sans-serif'; var w = q.measureText(s).width + 24; q.fillStyle = '#0b0b0f'; q.fillRect(14, 14, w + 6, 48); q.fillStyle = '#f2e8d5'; q.fillRect(17, 17, w, 42); q.fillStyle = '#0b0b0f'; q.fillText(s, 29, 49);
    return cv.convertToBlob({ type: 'image/png' });
  }).then(function (b) { return b.arrayBuffer(); }).then(function (a) { var u = new Uint8Array(a), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return 'data:image/png;base64,' + btoa(s); }).catch(function () { return null; });
}
function tMuestra(o, pega, sigue) {
  return tDibujo(o, pega).then(function (im) {
    var n = { body: sigue ? o.tx.ru[o.t.rt] + (o.t.k ? ' · ' + o.t.k + ' ' + o.tx.so : '') : o.tx.de, tag: 'tira', renotify: false, silent: true, icon: './icon-192.png', actions: [{ action: 'golpe', title: o.tx.go }, { action: 'ruta', title: o.tx.cr }] };
    if (im) n.image = im; return self.registration.showNotification(o.tx.ti + ' ' + o.t.p, n);
  });
}
function tQuita() { return self.registration.getNotifications({ tag: 'tira' }).then(function (l) { l.forEach(function (n) { n.close(); }); }); }
function tToque(a) { return tLee().then(function (o) { if (!o) return; var ya = Date.now(); tAvanza(o, ya); if (a === 'golpe') { if (o.t.p - o.p0 < TLEJOS) tiraAviso(o.t); } else tiraRuta(o.t, o.t.rt + 1); o.ini = o.ts = ya; return tGuarda(o).then(function () { return tMuestra(o, a === 'golpe', true); }); }); }
function tAbre() { return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) { for (var i = 0; i < l.length; i++) if (l[i].url.indexOf(BASE) === 0) return l[i].focus(); return self.clients.openWindow(BASE); }); }
function enCola(e, f) { tcola = tcola.then(f, f); e.waitUntil(tcola); } /* un toque detrás de otro: nunca dos a la vez sobre la misma cuenta */
self.addEventListener('message', function (e) {
  var d = e.data || {}; if (d.tira) enCola(e, function () { var o = d.tira; o.ini = o.ts; o.p0 = o.t.p; return tGuarda(o).then(function () { return tMuestra(o, false, true); }); });
  else if (d.tiraPide) enCola(e, function () { return tLee().then(function (o) { if (o) tAvanza(o, Date.now()); if (e.ports[0]) e.ports[0].postMessage(o); return caches.open(TCAJA).then(function (c) { return c.delete('estado'); }); }).then(tQuita); });
});
self.addEventListener('notificationclick', function (e) { if (e.notification.tag !== 'tira') return; if (e.action === 'golpe' || e.action === 'ruta') { enCola(e, function () { return tToque(e.action); }); return; } e.notification.close(); e.waitUntil(tAbre()); });
