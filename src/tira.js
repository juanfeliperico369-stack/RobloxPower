/* BRAZALETES DEL PODER · tira.js — LA TIRA: tu héroe avanza de viñeta en viñeta mientras tú haces otra cosa.
   La misma tira se juega dentro del menú, en una ventanita pegada a la barra de tareas (PC) y en la barra de notificaciones (Android).
   Las cuentas son de core.js (tira*); aquí solo se dibuja, se toca y se saca o se trae del juego. Todo va pintado en un lienzo. */
var TIR = (function () {
  var w = null, cvs = null, g = null, off = null, W0 = 0, H0 = 0, reloj = 0, on = 0, av = 0, atk = 0, fl = 0, fx = [], enemigo = null, pE = 0, suma = 0, guar = 0, zonas = [], ultV = null, dedo = 0, cam = 0, mw = 0, fin = null;
  var RUTAS = [{ n: 'Dojo', d: 'Da más poder', c: '#c9462f', f: ['bandido', 'eco'] }, { n: 'Forja', d: 'Da más oro', c: '#f0b429', f: ['lobo', 'bandido'] }, { n: 'Tierras', d: 'Da más chispas', c: '#8a4fd0', f: ['eco', 'lobo'] }], JEFES = ['reyeco', 'golem', 'alfa'], PUM = ['¡PAF!', '¡ZAS!', '¡TOC!', '¡PLAS!'];
  function tipoDe(p, rt) { return C.tiraJefe(p) ? JEFES[p / 10 % 3 | 0] : RUTAS[rt].f[(p * 7 + (p >> 2)) % 5 < 3 ? 0 : 1]; }
  function hazE(p) { var t = tipoDe(p, S.tira.rt), e = mkFoe(t, 0, 0, 100, t === 'bandido' ? { look: { skin: '#c68642', shirt: '#43372c', pants: '#1b1b22', hair: '#1b1b22', scarf: '#e0262f' } } : {}); e.dir = 2; e.st = 'chase'; return e; }
  function ve(t, x, y, c, z) { if (fx.length < 14) fx.push({ t: t, x: x, y: y, c: c, z: z || 15, l: .8 }); }
  /* ---- avanzar ---- */
  function premio(r, lejos) { if (!r) return ''; var a = []; if (r.o) a.push('+' + C.fmt(r.o) + ' ●'); if (r.g >= .05) a.push('+' + (r.g < 10 ? r.g.toFixed(1) : C.fmt(r.g)) + ' ⚡'); if (r.ch) a.push('+' + r.ch + ' ✧'); return a.join('  '); }
  function gano(v) { if (!v) return; av = 1; fl = 0; atk = 0; if (v && !S.cfg.calm) sfx('coin'); }
  function toca() { if (!S) return; var k = S.tira.c, v = C.tiraToque(S.tira), gr = S.tira.c % C.TIRA.racha === 0; atk = .2; fl = .12; ve(gr ? '¡BROOM!' : PUM[k % 4], .62 + Math.random() * .1, .3, gr ? '#e0262f' : '#f0b429', gr ? 26 : 17); if (gr) sfx('crit'); else sfx('hit'); gano(v); }
  function cofre() { var r = C.tiraCofre(S, Date.now(), Math.random); if (!r) return; sfx('win'); ve('+' + C.fmt(r.o) + ' ●' + (r.ch ? ' +' + r.ch + ' ✧' : ''), .5, .25, '#2dffb3', 17); if (r.b) { ve((r.b.nu ? '¡NUEVO! ' : '¡NIVEL ' + r.b.l + '! ') + C.BICHI[r.b.id].n, .5, .5, '#39c8ff', 20); if (!on || on === 1) bichoAviso(r.b); } save(); }
  function ruta() { C.tiraRuta(S.tira, S.tira.rt + 1); enemigo = null; sfx('ui'); ve(RUTAS[S.tira.rt].n + ': ' + RUTAS[S.tira.rt].d, .4, .3, '#f2e8d5', 15); }
  function paso(dt, solo) {
    if (!S) return; var t = S.tira, g0 = t.g, p0 = t.p; if (solo) C.tick(S, dt); gano(C.tiraPasa(t, dt * 1000)); if (t.p === p0 && t.g !== g0 && atk <= 0) { atk = .16; fl = .1; }
    if (t.bi && C.BICHI[t.bi].ef === 'cof' && t.k > 0 && Math.random() < dt / 4) cofre();
    av = Math.max(0, av - dt * 2.4); atk -= dt; fl -= dt; cam += dt * (av > 0 ? 9 : 0); suma += dt; guar += dt;
    if (suma > 4) { suma = 0; var r = C.tiraCobra(S, Date.now()); if (r) ve(premio(r), .3, .22, '#2dffb3', 15); }
    if (guar > 10) { guar = 0; save(); }
    for (var i = fx.length - 1; i >= 0; i--) if ((fx[i].l -= dt) <= 0) fx.splice(i, 1);
  }
  /* ---- dibujo ---- */
  function fondo(q, x, y, a, h, p, rt, jefe) {
    q.save(); q.beginPath(); q.rect(x, y, a, h); q.clip(); var sue = y + h - 13, k, r = C.mulberry(p * 31 + 5);
    q.fillStyle = jefe ? '#b81f28' : ['#e9c98f', '#f3b765', '#8d79c9'][rt]; q.fillRect(x, y, a, h);
    if (jefe) { q.fillStyle = '#7d1119'; for (k = 0; k < 26; k++) { var an = k / 26 * TAU, cx = x + a * .62, cy = y + h * .5; q.beginPath(); q.moveTo(cx + Math.cos(an) * h * .42, cy + Math.sin(an) * h * .42); q.lineTo(cx + Math.cos(an - .07) * a, cy + Math.sin(an - .07) * a); q.lineTo(cx + Math.cos(an + .05) * a, cy + Math.sin(an + .05) * a); q.fill(); } }
    else {
      q.fillStyle = ['#d8a866', '#dd8a3f', '#6c57ab'][rt]; q.beginPath(); q.moveTo(x, sue); for (k = 0; k <= 8; k++) q.lineTo(x + a * k / 8, sue - h * (.18 + r() * .34)); q.lineTo(x + a, sue); q.fill();
      for (k = 0; k < 3; k++) { var X = x + a * (.12 + k * .33 + r() * .1), hh = h * (.4 + r() * .3); q.fillStyle = q.strokeStyle = 'rgba(11,11,15,.28)'; if (rt === 0) { q.fillRect(X, sue - hh, 5, hh); q.fillRect(X + 26, sue - hh, 5, hh); q.fillRect(X - 7, sue - hh, 45, 6); } else if (rt === 1) { q.fillRect(X, sue - hh * .7, 30, hh * .7); q.fillRect(X + 6, sue - hh, 8, hh); } else { q.beginPath(); q.moveTo(X, sue); q.lineTo(X + 12, sue - hh); q.lineTo(X + 26, sue - hh * .5); q.lineTo(X + 34, sue); q.fill(); } }
      q.fillStyle = 'rgba(11,11,15,.13)'; for (var yy = y + 3; yy < y + h * .42; yy += 7) for (var xx = x + (yy / 7 & 1) * 4; xx < x + a; xx += 8) { q.beginPath(); q.arc(xx, yy, 1.7 * (1 - (yy - y) / (h * .42)) + .3, 0, TAU); q.fill(); }
    }
    q.fillStyle = jefe ? '#3a0a10' : ['#8a5a34', '#7a4a2a', '#3c2f63'][rt]; q.fillRect(x, sue, a, 14); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(x, sue, a, 2.5); q.restore();
    q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(x, y, a, h);
  }
  function sobre(q, x, y, n) { var b = Math.sin(performance.now() / 160) * 2.5; q.save(); q.translate(x, y + b); q.rotate(Math.sin(performance.now() / 300) * .07); q.fillStyle = '#f0b429'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.rect(-14, -11, 28, 22); q.fill(); q.stroke(); q.fillStyle = '#c9462f'; q.beginPath(); q.moveTo(-14, -11); q.lineTo(0, 3); q.lineTo(14, -11); q.closePath(); q.fill(); q.stroke(); el(q, '#f2e8d5', 0, 1, 5, 5, 1); q.restore(); if (n > 1) ctext(q, 'x' + n, x + 14, y + 12, 15, '#fff'); }
  function redondo(q, x, y, r, c, f, id) { q.fillStyle = 'rgba(0,0,0,.45)'; q.beginPath(); q.arc(x, y + 2.5, r, 0, TAU); q.fill(); q.fillStyle = c; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.stroke(); f(q, x, y); zonas.push([id, x, y, r + 5]); }
  function escena(q, A, H) { /* dibuja la tira en un lienzo de A × H */
    var t = S.tira, je = C.tiraJefe(t.p), lado = 78, U = A - lado, pw = je ? U - 8 : Math.min(U - 34, 330), k = av * av * (3 - 2 * av), dx = k * (pw + 9), h = H - 8, sue = 4 + h - 11, esc = Math.min(1.7, (h - 16) / 66); zonas = [];
    q.clearRect(0, 0, A, H); q.fillStyle = PAP; q.fillRect(0, 0, A, H); q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(1.5, 1.5, A - 3, H - 3); q.save(); q.beginPath(); q.rect(3, 3, U - 3, H - 6); q.clip();
    if (k > 0) fondo(q, 5 + dx - pw - 9, 4, pw, h, t.p - 1, t.rt, 0); fondo(q, 5 + dx, 4, pw, h, t.p, t.rt, je); fondo(q, 5 + dx + pw + 9, 4, pw, h, t.p + 1, t.rt, 0);
    if (!enemigo || pE !== t.p) { enemigo = hazE(t.p); pE = t.p; } var ex = 5 + dx + pw * .7, e2 = esc * (je ? Math.min(1.15, (h - 8) / (66 * esc)) : 1);
    var de = function (e, x, f) { e.walk += .06; e.flash = f > 0 ? f : 0; e.ph = (e.ph || 0); q.save(); q.translate(x, sue); q.scale(e2, e2); try { drawFoe(q, e); } catch (er) { } q.restore(); }; de(enemigo, ex, fl);
    var bw = je ? 90 : 46, fr = Math.max(0, 1 - t.g / C.tiraVida(t.p)); q.fillStyle = INK; q.fillRect(ex - bw / 2 - 2, 7, bw + 4, 8); q.fillStyle = je ? '#f0b429' : '#e0262f'; q.fillRect(ex - bw / 2, 9, bw * fr, 4);
    var hx = 5 + Math.min(pw * .34, 120) + (atk > 0 ? 14 : 0), L = playerLook(); if (t.bi) bicho(q, t.bi, hx - 40 * esc - (atk > 0 ? 14 : 0), sue, esc * .8, performance.now() / 1000);
    q.save(); q.translate(hx, sue); q.scale(esc, esc); drawAvatar(q, 0, 0, L, { dir: 3, walk: av > 0 || atk <= 0 ? performance.now() / 95 : 0, mv: av > 0 ? 1 : 0, atk: atk, el: brzColor(), aura: auraC() }); q.restore();
    if (atk > .04) { q.strokeStyle = brzColor(); q.lineWidth = 5; q.beginPath(); q.arc(hx + 14 * esc, sue - 24 * esc, 22 * esc, -1.1, 1); q.stroke(); q.strokeStyle = '#fff'; q.lineWidth = 2; q.stroke(); }
    q.fillStyle = PAP; q.strokeStyle = INK; q.lineWidth = 2; var tt = je ? 'JEFE · ' + t.p : 'Nº ' + t.p; q.font = '800 11px Cuerpo, sans-serif'; var tw = q.measureText(tt).width + 10; q.fillRect(5 + dx, 4, tw, 15); q.strokeRect(5 + dx, 4, tw, 15); q.fillStyle = INK; q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText(tt, 10 + dx, 12);
    fx.forEach(function (f) { q.globalAlpha = Math.min(1, f.l * 3); ctext(q, f.t, Math.min(U - 40, Math.max(60, U * f.x)), Math.max(14, H * f.y + 14 - (.8 - f.l) * 22), Math.min(f.z, H / 4), f.c, -.05); q.globalAlpha = 1; }); q.restore();
    /* a la derecha: lo que llevas y los tres botones */
    q.strokeStyle = INK; q.lineWidth = 3; q.beginPath(); q.moveTo(U, 2); q.lineTo(U, H - 2); q.stroke(); q.fillStyle = '#16161d'; q.fillRect(U + 1.5, 3, lado - 4.5, H - 6); var cx = U + lado / 2, fil = H < 110;
    q.textAlign = 'center'; q.fillStyle = '#f0b429'; q.font = '800 12px Cuerpo, sans-serif'; q.fillText('● ' + C.fmt(S.oro), cx, 14); q.fillStyle = '#ffd23a'; q.fillText('⚡ ' + C.fmt(C.poder(S)), cx, 29);
    var y1 = fil ? H - 42 : H * .5, y2 = fil ? H - 17 : H * .8; if (t.k > 0) { sobre(q, cx - 17, y1 + 1, t.k); zonas.push(['cof', cx - 17, y1, 20]); } else { q.globalAlpha = .35; sobre(q, cx - 17, y1 + 1, 0); q.globalAlpha = 1; }
    redondo(q, cx + 19, y1, 11.5, RUTAS[t.rt].c, function (z, a, b) { z.fillStyle = INK; z.font = '800 12px Cuerpo, sans-serif'; z.textBaseline = 'middle'; z.fillText(RUTAS[t.rt].n[0], a, b + 1); }, 'ruta');
    if (on === 2) { q.fillStyle = '#e0262f'; q.strokeStyle = INK; q.lineWidth = 2.5; q.beginPath(); q.rect(cx - 33, y2 - 9, 66, 19); q.fill(); q.stroke(); q.fillStyle = '#fff'; q.font = '800 12px Cuerpo, sans-serif'; q.textBaseline = 'middle'; q.fillText('VOLVER', cx, y2 + 1); zonas.push(['volver', cx, y2, 33]); }
    else { q.fillStyle = '#9b917c'; q.font = '700 11px Cuerpo, sans-serif'; q.fillText('récord ' + t.p, cx, y2); }
  }
  function pinta() { if (!cvs || !S) return; var d = Math.min(3, (w || window).devicePixelRatio || 1), A = cvs.clientWidth, H = cvs.clientHeight; if (!A || !H) return; if (cvs.width !== Math.round(A * d) || cvs.height !== Math.round(H * d)) { cvs.width = Math.round(A * d); cvs.height = Math.round(H * d); }
    /* se dibuja en un lienzo de esta página (tiene las letras del juego) y se copia a la ventanita */
    off = off || document.createElement('canvas'); if (off.width !== cvs.width || off.height !== cvs.height) { off.width = cvs.width; off.height = cvs.height; } g = off.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); var pz = PX.on; PX.on = false; try { escena(g, A, H); } finally { PX.on = pz; }
    var q = cvs.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cvs.width, cvs.height); q.drawImage(off, 0, 0); }
  function pulsa(x, y) { au(); for (var i = zonas.length - 1; i >= 0; i--) if (Math.hypot(zonas[i][1] - x, zonas[i][2] - y) < zonas[i][3]) { ({ cof: cofre, ruta: ruta, volver: vuelve })[zonas[i][0]](); return; } toca(); }
  function oye(c) { c.addEventListener('pointerdown', function (e) { e.preventDefault(); var r = c.getBoundingClientRect(); pulsa(e.clientX - r.left, e.clientY - r.top); }); }
  /* ---- dentro del menú ---- */
  function monta() { var c = $('tiCv'); if (!c) { if (on === 1) { on = 0; cvs = null; } return; } if (on === 2 || c === cvs) return; cvs = c; on = 1; oye(c); [].forEach.call(document.querySelectorAll('canvas[data-bi]'), function (b) { var q = b.getContext('2d'); if (S.bich[b.dataset.bi]) bicho(q, b.dataset.bi, 32, 54, 1, 1); else { q.fillStyle = '#4b453c'; q.font = '800 34px Titulos, sans-serif'; q.textAlign = 'center'; q.fillText('?', 32, 46); } }); }
  function cuadro(dt) { if (on === 1) { if (!$('tiCv')) { on = 0; cvs = null; return; } paso(dt); pinta(); } }
  /* ---- fuera del juego en la PC: ventanita siempre visible (Chrome y Edge), programa de escritorio o ventana pequeña ---- */
  var PC = navigator.userAgent.indexOf('Electron') > 0 || !matchMedia('(pointer:coarse)').matches;
  function abre() {
    if (!S || on === 2 || !PC) return; au(); var ele = navigator.userAgent.indexOf('Electron') > 0;
    if (!ele && window.documentPictureInPicture) { window.documentPictureInPicture.requestWindow({ width: 520, height: 108, disallowReturnToOpener: true }).then(saca, function () { popup(); }); return; } popup();
  }
  function popup() { var v = window.open('about:blank', 'tira', 'popup,width=520,height=108,left=' + Math.max(0, screen.availWidth - 540) + ',top=' + Math.max(0, screen.availHeight - 130)); if (v) saca(v); else toast('El navegador no dejó abrir la ventanita. Permite las ventanas de esta página e inténtalo otra vez.', 'bad'); }
  function saca(v) {
    w = v; on = 2; closePanel(); paused++; var d = v.document; d.title = ED.name; d.documentElement.style.cssText = 'height:100%;background:transparent'; d.body.style.cssText = 'margin:0;height:100%;overflow:hidden;background:transparent;-webkit-user-select:none;user-select:none';
    var c = d.createElement('canvas'); c.style.cssText = 'display:block;width:100%;height:100%;cursor:pointer;touch-action:none'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'La Tira: espacio pega, C abre el sobre, R cambia la ruta, Esc vuelve'); d.body.appendChild(c); cvs = c; oye(c);
    var asa = d.createElement('div'); asa.style.cssText = 'position:fixed;left:0;top:0;width:12px;height:100%;-webkit-app-region:drag;cursor:move;background:repeating-linear-gradient(0deg,#0b0b0f 0 2px,transparent 2px 6px)'; if (navigator.userAgent.indexOf('Electron') > 0) d.body.appendChild(asa);
    v.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === ' ' || k === 'j' || k === 'enter') { if (!e.repeat) toca(); e.preventDefault(); } else if (k === 'c') cofre(); else if (k === 'r') ruta(); else if (k === 'escape') vuelve(); });
    fin = function () { if (on !== 2) return; on = 0; w = null; cvs = null; paused = Math.max(0, paused - 1); var a = $('enTira'); if (a) a.remove(); var r = C.tiraCobra(S, Date.now()); if (r) toast('La Tira: ' + premio(r), 'gold'); save(); lastTs = performance.now(); }; v.addEventListener('pagehide', fin);
    var a = document.createElement('div'); a.id = 'enTira'; a.innerHTML = '<div><b class="mega">Tu héroe está en La Tira</b><p>El juego te espera aquí. La partida se guarda sola.</p><button class="btn red">Volver al juego</button></div>'; a.querySelector('button').onclick = vuelve; document.body.appendChild(a);
    reloj = performance.now(); var gira = function () { if (on !== 2 || w !== v) return; if (v.closed) { fin(); return; } var n = performance.now(), dt = Math.min(5, (n - reloj) / 1000); reloj = n; try { paso(dt, 1); pinta(); } catch (er) { errors.push('tira ' + er.message); } v.requestAnimationFrame(gira); }; v.requestAnimationFrame(gira); save();
  }
  function vuelve() { if (on !== 2 || !w) return; var v = w; v.close(); if (fin) fin(); try { window.focus(); } catch (e) { } }
  window.addEventListener('bdp-tira', function () { if (on === 2) vuelve(); else if (S && mode !== 'off') abre(); }); window.addEventListener('pagehide', function () { if (w) try { w.close(); } catch (e) { } });
  /* ---- fuera del juego en el celular: un aviso con botones en la barra de notificaciones ---- */
  function nativo() { var K = window.Capacitor; return K && K.getPlatform && K.getPlatform() === 'android' && K.Plugins && K.Plugins.Tira || null; }
  function puede() { return nativo() ? 'app' : /Android/i.test(navigator.userAgent) && 'serviceWorker' in navigator && window.Notification && window.caches && navigator.serviceWorker.controller ? 'web' : ''; }
  function capa(f) { var c = document.createElement('canvas'); c.width = 640; c.height = 320; var q = c.getContext('2d'); f(q); return c.toDataURL('image/png'); }
  function capas() { /* las piezas del dibujo: fondos, tu héroe con su ropa y los rivales. El aviso solo las apila */
    var o = {}, px0 = PX.on; PX.on = false; try {
      [0, 1, 2, 3].forEach(function (i) { o['f' + i] = capa(function (q) { q.fillStyle = PAP; q.fillRect(0, 0, 640, 320); fondo(q, 14, 14, 612, 292, 7 + i, i % 3, i === 3); }); });
      [0, 1].forEach(function (i) { o['h' + i] = capa(function (q) { if (S.tira.bi) bicho(q, S.tira.bi, 62, 292, 2.4, i * .4); q.translate(i ? 260 : 190, 292); q.scale(3.7, 3.7); drawAvatar(q, 0, 0, playerLook(), { dir: 3, walk: 1, mv: i ? 0 : 1, atk: i ? .16 : 0, el: brzColor(), aura: auraC() }); if (i) { q.strokeStyle = brzColor(); q.lineWidth = 5; q.beginPath(); q.arc(14, -24, 22, -1.1, 1); q.stroke(); } }); });
      ['eco', 'lobo', 'bandido'].concat(JEFES).forEach(function (t, i) { o['e' + i] = capa(function (q) { var e = hazE(1), z = i > 2 ? 3.1 : 3.4; e = mkFoe(t, 0, 0, 100, t === 'bandido' ? { look: e.look || { skin: '#c68642', shirt: '#43372c', pants: '#1b1b22', hair: '#1b1b22', scarf: '#e0262f' } } : {}); e.dir = 2; q.translate(455, 292); q.scale(z, z); drawFoe(q, e); }); });
    } catch (e) { errors.push('capas ' + e.message); } finally { PX.on = px0; } return o;
  }
  var NE = { eco: 0, lobo: 1, bandido: 2, reyeco: 3, golem: 4, alfa: 5 };
  function paquete() { return { t: C.tiraSale(S.tira), ts: Date.now(), f: RUTAS.map(function (r) { return r.f.map(function (x) { return NE[x]; }); }), tx: { ti: 'La Tira · viñeta', je: 'JEFE', no: 'La Tira', ru: RUTAS.map(function (r) { return r.n + ' · ' + r.d; }), go: 'Golpe', cr: 'Cambiar ruta', so: 'sobres por abrir', de: 'Tu héroe descansa junto al fuego. Entra a verlo.' } }; }
  function sale() { if (!S || !S.cfg.fondo || mode === 'off' || on === 2 || GUA.cedida) return; var m = puede(); if (!m) return; C.tiraCobra(S, Date.now()); S.tips.tiFuera = 1; save(); var p = paquete();
    if (m === 'app') { var ropa = JSON.stringify([playerLook(), S.tira.bi, brzColor()]), a = { datos: JSON.stringify(p) }; if (ropa !== ropaV) { a.capas = JSON.stringify(capas()); ropaV = ropa; } nativo().empieza(a).catch(function () { }); return; }
    if (Notification.permission === 'granted') navigator.serviceWorker.controller.postMessage({ tira: p }); }
  var ropaV = '';
  function entra() { if (!S || !S.tips.tiFuera) return; delete S.tips.tiFuera; var m = puede(), ya = function (o) { var c = o && o.t; if (c && C.tiraVuelve(S, c)) { var r = C.tiraCobra(S, Date.now()); if (r) toast('Mientras no estabas, La Tira avanzó ' + r.v + ' viñetas: ' + premio(r), 'gold'); } save(); };
    if (m === 'app') nativo().para().then(function (r) { ya(r && r.datos ? JSON.parse(r.datos) : null); }, function () { ya(); });
    else { var k = navigator.serviceWorker && navigator.serviceWorker.controller; if (!k) return; var ch = new MessageChannel(); ch.port1.onmessage = function (e) { ya(e.data); }; k.postMessage({ tiraPide: 1 }, [ch.port2]); } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) sale(); else entra(); });
  function fondoCfg(v) { if (!v) { S.cfg.fondo = 0; save(); return Promise.resolve(); } var m = puede(), ok = function () { S.cfg.fondo = 1; save(); toast('Listo: al salir del juego, tu héroe seguirá en la barra de notificaciones.', 'gold'); }, no = function () { toast('Falta el permiso de notificaciones. Puedes darlo en los ajustes del teléfono.', 'bad'); };
    if (m === 'app') return nativo().prepara({ capas: JSON.stringify(capas()) }).then(function (r) { if (r && r.ok) ok(); else no(); }, no);
    if (m === 'web') return Notification.requestPermission().then(function (p) { if (p !== 'granted') { no(); return; } var o = capas(); return caches.open('bdp-tira').then(function (c) { return Promise.all(Object.keys(o).map(function (k) { var b = atob(o[k].split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return c.put(k, new Response(u, { headers: { 'content-type': 'image/png' } })); })); }).then(ok); }).catch(no);
    return Promise.resolve(); }
  /* ---- pestaña del menú ---- */
  function panel() {
    var t = S.tira, m = puede(), h = '<h2 class="mega">La Tira</h2><p class="m">Tu héroe avanza de viñeta en viñeta y pelea solo. Toca para ayudarle: cada ocho toques suelta un golpe enorme.</p><canvas id="tiCv" aria-label="La Tira"></canvas>';
    h += '<div class="row">' + (PC ? bt('tiAbre', '', '⤢ Sacarla a la barra de tareas', undefined, '', 'red') : m ? bt('tiFondo', S.cfg.fondo ? 0 : 1, S.cfg.fondo ? 'Seguir en las notificaciones: Sí' : 'Seguir en las notificaciones: No', undefined, '', S.cfg.fondo ? 'tea' : 'red') : '') + '</div>';
    h += '<p class="m">' + (PC ? 'Queda pegada abajo, encima de tus ventanas, mientras estudias o trabajas. Espacio pega, C abre el sobre, R cambia la ruta.' : m ? 'Al salir del juego verás a tu héroe en la barra de notificaciones, con botones para pegar y cambiar de ruta. No suena ni gasta datos.' : 'En Android (la app o el juego instalado desde Chrome) también sigue en la barra de notificaciones. En iPhone solo se juega aquí: Apple no permite ese tipo de aviso.') + '</p>';
    h += '<div class="spaced gold" style="margin:14px 0 6px">Ruta</div><div class="row">' + RUTAS.map(function (r, i) { return bt('tiRuta', i, r.n + ' · ' + r.d, undefined, '', t.rt === i ? 'tea' : 'pap'); }).join('') + '</div>';
    var n = Object.keys(S.bich).length; h += '<div class="spaced gold" style="margin:14px 0 6px">Bichos de tinta · ' + n + '/12</div><p class="m">Salen de los sobres de La Tira y de las semillas de tinta de las Tierras Rotas. El que elijas camina detrás de ti y ayuda con su maña. Repetido, sube de nivel.</p><div class="bichos">';
    var EF = { cof: 'abre los sobres solo y atrae más bichos', gol: 'pega contigo', oro: 'encuentra más oro', chi: 'encuentra más chispas' };
    C.BICH.forEach(function (b) { var l = S.bich[b.id]; h += '<button class="bic' + (t.bi === b.id ? ' on' : '') + (l ? '' : ' no') + '"' + (l ? ' data-a="tiBicho" data-v="' + b.id + '"' : ' disabled') + '><canvas width="64" height="64" data-bi="' + b.id + '"></canvas><b>' + (l ? b.n : '???') + '</b><span>' + (l ? 'Nivel ' + l + ' · ' + EF[b.ef] : 'Sin descubrir') + '</span></button>'; });
    return h + '</div><p class="m">Las primeras 400 viñetas de cada día pagan completo; después pagan una parte. La Tira acompaña: lo mejor sigue estando en el juego.</p>';
  }
  return { panel: panel, monta: monta, cuadro: cuadro, abre: abre, fondo: fondoCfg, entra: entra, get fuera() { return on === 2; }, qa: { paso: paso, pinta: pinta, capas: capas, paquete: paquete, saca: saca, toca: toca, cofre: cofre } };
})();
/* un bicho de tinta: el signo con patas y ojos */
function bicho(q, id, x, y, s, t) {
  var b = C.BICHI[id]; if (!b) return; var i = b.i, sal = Math.abs(Math.sin(t * 6 + i)) * 3, F = { borron: [30, -15], tildin: [66, 4], comita: [74, -28], rayita: [32, -15], corchete: [27, -16], virgulilla: [52, -13], asterisco: [58, -6], dospuntos: [44, -17], arroba: [31, -16], interrogon: [42, -20], exclamito: [44, -20], puntofinal: [100, -38] }[id], ye = { tildin: -20, comita: -20, asterisco: -18, puntofinal: -14, interrogon: -28, exclamito: -28, dospuntos: -24 }[id] || -18;
  q.save(); q.translate(x, y); q.scale(s, s); q.lineCap = 'round'; sombra2(q, 0, 0, 9); q.strokeStyle = INK; q.lineWidth = 2.6; [-1, 1].forEach(function (k) { q.beginPath(); q.moveTo(k * 4, -8); q.lineTo(k * 5 + Math.sin(t * 12 + k) * 3, 0); q.stroke(); }); q.translate(0, -sal);
  if (id === 'puntofinal' || id === 'borron') { el(q, INK, 0, -15, 13, 12.5); el(q, b.c, 0, -15, 10.5, 10); if (id === 'borron') { el(q, b.c, -9, -8, 4, 3.4); el(q, b.c, 9, -21, 4, 4); } }
  else if (id === 'comita') { cu(q, b.c, [-8, -26, 8, -30, 10, -16, 8, -4, -5, 0, 2, -8, 0, -12, -10, -14, -8, -26], 1); }
  else if (id === 'tildin') { cu(q, b.c, [-10, -8, -6, -26, 10, -30, 14, -24, 2, -8, -4, -4, -10, -8], 1); }
  else ctext(q, b.g, 0, F[1], F[0], b.c);
  q.lineWidth = 1.2; q.strokeStyle = INK; [-4, 4].forEach(function (k) { el(q, '#fff', k, ye, 3.4, 3.8, 1); el(q, INK, k + 1, ye + .4, 1.5, 1.8); }); q.restore();
}
function bichoAviso(b) { var B = C.BICHI[b.id]; toast(b.nu ? '¡Nuevo bicho de tinta: ' + B.n + '! ' + B.d : b.tope ? B.n + ' ya es de nivel 5: te dejó 5 ✧' : B.n + ' subió al nivel ' + b.l, 'gold'); }
