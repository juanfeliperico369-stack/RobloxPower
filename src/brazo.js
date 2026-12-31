/* BRAZALETES DEL PODER · brazo.js — EL BRAZALETE: los controles de combate, iguales en 2D y 3D.
   Una sola gema hace tres cosas sin aprender nada: tocar = golpe, mantener = golpe cargado, deslizar = esquivar hacia allá.
   Alrededor, cuatro cuentas (Esquiva, Contra, Poder y Fijar) y un ojal vacío que se llena con el Despertar cuando el aura llega al tope.
   El aura es el hilo que se va tejiendo en el aro. Teclado, ratón, dedos y mando pasan todos por aquí. */
var BRZ = (function () {
  var C = window.BDP, TAU = Math.PI * 2, $ = function (i) { return document.getElementById(i); }, H = null, T0 = 0, pid = -1, px = 0, py = 0, desl = 0, vista = '', cv, g, dpr = 0, MA = {}, mandoOn = 0, movio = 0;
  function ahora() { return performance.now() / 1000; }
  function cfg() { return H && H.cfg() || {}; }
  function carga() { return T0 && !cfg().auto ? Math.max(0, ahora() - T0) : 0; }
  function baja() { if (!H || !H.listo()) return; if (!T0) T0 = ahora(); H.golpe(); }
  function sube(no) { var t = carga(); T0 = 0; if (!no && t > C.COM.carga0 && H && H.listo()) H.suelta(t); }
  function boton(id, f) {
    var b = $(id); if (!b) return;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('dn'); H.toca(); if (H.listo()) f(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { b.classList.remove('dn'); }); });
    b.addEventListener('click', function (e) { if (e.detail === 0 && H.listo()) f(); }); /* lector de pantalla y teclado */
  }
  function usar(h) {
    H = h; cv = $('brzA'); g = cv.getContext('2d'); var a = $('bAtk');
    a.addEventListener('pointerdown', function (e) { e.preventDefault(); H.toca(); pid = e.pointerId; px = e.clientX; py = e.clientY; desl = 0; try { a.setPointerCapture(pid); } catch (er) { } baja(); });
    a.addEventListener('pointermove', function (e) {
      if (e.pointerId !== pid || desl) return; var dx = e.clientX - px, dy = e.clientY - py, l = Math.hypot(dx, dy);
      if (l > 34) { desl = 1; sube(1); if (H.listo()) H.esquiva(dx / l, dy / l); }
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { a.addEventListener(n, function (e) { if (e.pointerId !== pid) return; pid = -1; sube(n !== 'pointerup' || desl); }); });
    a.addEventListener('click', function (e) { if (e.detail === 0 && H.listo()) H.golpe(); });
    a.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    boton('bDash', function () { H.esquiva(); }); boton('bCon', H.contra); boton('bSk', H.poder); boton('bFij', H.fija); boton('bDes', H.despierta);
    window.addEventListener('blur', function () { T0 = 0; pid = -1; });
    if (matchMedia('(pointer:fine)').matches && !matchMedia('(pointer:coarse)').matches) document.body.classList.add('teclas');
    window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') document.body.classList.remove('teclas'); }, true);
    window.addEventListener('keydown', function (e) { if (/^[a-z ]$/i.test(e.key)) document.body.classList.add('teclas'); }, true);
    aplica();
  }
  function aplica() {
    var c = cfg(), b = $('brz'); b.className = 'op' + (c.ctO === undefined ? 2 : c.ctO) + ' tm' + (c.ctT === undefined ? 1 : c.ctT);
    document.body.classList.toggle('zurdo', !!c.zurdo); vista = '';
  }
  /* teclas del brazalete; devuelve true si la usó */
  var K = { ' ': 'g', j: 'g', k: 'p', l: 'e', shift: 'e', f: 'c', c: 'f', r: 'd' };
  function tecla(k, on, rep) {
    var a = K[k]; if (!a || !H) return false; if (a === 'g') { if (on) { if (!rep || cfg().auto) baja(); } else sube(); return true; }
    if (on && !rep && H.listo()) ({ p: H.poder, e: function () { H.esquiva(); }, c: H.contra, f: H.fija, d: H.despierta })[a](); return true;
  }
  /* mando (Xbox, PlayStation y parecidos): □/X golpe · ✕/A esquiva · △/Y poder · ○/B contra · R1 fijar · L1 acción · L2+R2 despertar */
  var MB = [[2, 'g'], [0, 'e'], [3, 'p'], [1, 'c'], [5, 'f'], [4, 'a'], [9, 'm']];
  function mando() {
    if (!navigator.getGamepads) return; var L = navigator.getGamepads(), p = null; for (var i = 0; i < L.length; i++) if (L[i] && L[i].connected && L[i].buttons.length > 9) { p = L[i]; break; }
    if (!p) { if (mandoOn) { mandoOn = 0; H.mueve(0, 0); } return; }
    if (!mandoOn) { mandoOn = 1; H.aviso('Mando conectado: □/X golpe, ✕/A esquiva, △/Y poder, ○/B contra'); }
    var x = p.axes[0] || 0, y = p.axes[1] || 0, l = Math.hypot(x, y); if (l < 0.2) x = y = 0; if (x || y || movio) H.mueve(x, y); movio = x || y;
    var ap = function (n) { return p.buttons[n] && (p.buttons[n].pressed || p.buttons[n].value > 0.5); };
    MB.forEach(function (b) {
      var on = ap(b[0]), f = b[1]; if (on === !!MA[b[0]]) return; MA[b[0]] = on; if (f === 'g') { if (on) baja(); else sube(); return; } if (!on) return;
      if (f === 'm') { H.menu(); return; } if (f === 'a') { H.accion(); return; } if (H.listo()) ({ e: function () { H.esquiva(); }, p: H.poder, c: H.contra, f: H.fija })[f]();
    });
    var dd = ap(6) && ap(7); if (dd && !MA.dd && H.listo()) H.despierta(); MA.dd = dd;
  }
  function auto() { if (T0 && cfg().auto && H.listo()) H.golpe(); }
  function osc(c, k) { var n = parseInt(c.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)); }).join(',') + ')'; }
  /* v: { c color del elemento, ic icono, au 0-100, sk 0-1 lo que falta del poder, skOk, da, co listos, fij, des 0-1 lo que queda del Despertar } */
  function pinta(v) {
    if (!H || !cv) return; var q = Math.min(1, carga() / C.COM.carga1), k = [v.c, v.ic, Math.round(v.au / 2), v.skOk, Math.round(v.sk * 20), v.da, v.co, v.fij, Math.round(v.des * 30), Math.round(q * 20)].join(); if (k === vista) return; vista = k;
    if ($('skI').textContent !== v.ic) $('skI').textContent = v.ic; $('skCd').style.height = Math.round(Math.max(0, v.sk) * 100) + '%';
    $('bSk').classList.toggle('no', !v.skOk); $('bDash').classList.toggle('no', !v.da); $('bCon').classList.toggle('no', !v.co); $('bFij').classList.toggle('on', !!v.fij);
    var ds = $('bDes'), of = !(v.au >= 100 && !v.des); if (ds.hidden !== of) ds.hidden = of;
    var d = Math.min(3, window.devicePixelRatio || 1) * 1.25; if (d !== dpr) { dpr = d; cv.width = cv.height = Math.round(210 * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, 210, 210); g.lineJoin = g.lineCap = 'round';
    var X = 133, Y = 134, INK = '#0b0b0f', i, a; /* centro de la gema dentro del dibujo */
    /* el cordón que une las cuentas */
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(X, Y, 92, 2.42, 5.3); g.stroke(); g.strokeStyle = osc(v.c, .62); g.lineWidth = 4.5; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.setLineDash([4, 5]); g.stroke(); g.setLineDash([]);
    /* el ojal del Despertar: vacío hasta que el aura se llena */
    if (of) { a = 2.52; g.fillStyle = 'rgba(11,11,15,.78)'; g.strokeStyle = v.des ? v.c : '#6b6459'; g.lineWidth = 2.5; g.setLineDash([4, 4]); g.beginPath(); g.arc(X - 75, Y + 52, 19, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); g.fillStyle = '#f2e8d5'; g.font = '800 12px Cuerpo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(v.des ? Math.ceil(v.des * C.COM.des) + 's' : Math.floor(v.au) + '%', X - 75, Y + 53); }
    /* el aro tejido: dos hilos que se cruzan; el del aura se va llenando con tu color */
    var R = 52, n = 20, ll = v.des > 0 ? v.des : v.au / 100; g.lineWidth = 17; g.strokeStyle = INK; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.stroke();
    for (i = 0; i < n * 2; i++) {
      a = -Math.PI / 2 + i * TAU / (n * 2); var l1 = i / (n * 2) < ll, s = i % 2 ? 1 : -1, w = TAU / (n * 2);
      g.strokeStyle = l1 ? (i % 2 ? v.c : osc(v.c, 1.45)) : i % 2 ? '#4b453c' : '#6f6759'; g.lineWidth = 5.6;
      g.beginPath(); g.moveTo(X + Math.cos(a) * (R - 5 * s), Y + Math.sin(a) * (R - 5 * s)); g.quadraticCurveTo(X + Math.cos(a + w * .6) * (R - 2 * s), Y + Math.sin(a + w * .6) * (R - 2 * s), X + Math.cos(a + w * 1.35) * (R + 5 * s), Y + Math.sin(a + w * 1.35) * (R + 5 * s)); g.stroke();
    }
    /* la gema: ocho caras con luz de arriba a la izquierda, del color de tu elemento */
    var G = 39 - q * 3, r2 = 20; g.save(); g.translate(X, Y);
    for (i = 0; i < 8; i++) { a = i * TAU / 8 + .2; var b = a + TAU / 8, m = a + TAU / 16, luz = Math.cos(m - 3.93); g.fillStyle = osc(v.c, luz > 0 ? .8 + luz * .5 : .8 + luz * .32); g.beginPath(); g.moveTo(Math.cos(a) * G, Math.sin(a) * G); g.lineTo(Math.cos(b) * G, Math.sin(b) * G); g.lineTo(Math.cos(b) * r2, Math.sin(b) * r2); g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); g.closePath(); g.fill(); g.strokeStyle = osc(v.c, .5); g.lineWidth = 1; g.stroke(); }
    g.fillStyle = osc(v.c, .92); g.beginPath(); for (i = 0; i < 8; i++) { a = i * TAU / 8 + .2; g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); for (i = 0; i < 8; i++) { a = i * TAU / 8 + .2; g.lineTo(Math.cos(a) * G, Math.sin(a) * G); } g.closePath(); g.stroke();
    if (q > .28) { g.strokeStyle = q >= 1 ? '#fff' : '#ffe9a8'; g.lineWidth = q >= 1 ? 7 : 5; g.beginPath(); g.arc(0, 0, 41, -Math.PI / 2, -Math.PI / 2 + TAU * q); g.stroke(); }
    g.restore();
  }
  return { usar: usar, aplica: aplica, tecla: tecla, mando: mando, baja: baja, sube: sube, carga: carga, pinta: pinta, auto: auto };
})();
