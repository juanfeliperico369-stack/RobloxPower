/* BRAZALETES DEL PODER · ruta.js — lo que comparten el juego 2D y la vista 3D:
   la Ruta de 100 niveles, tienda, «todo desbloqueado», anuncios por nivel, decisiones, tu novela y la partida en compañía.
   Se pega dentro del cierre de cada vista. La vista entrega un adaptador con RU.usar({...}); aquí no se dibuja el mundo. */
/* La antigua edición Ánima guardaba aparte (sufijo -anima). Ahora es un solo juego: la primera vez, si no hay otra partida, se sigue con aquella en modo guiado.
   La copia vieja nunca se borra; si había dos partidas, Ajustes ofrece traerla. */
var VIEJA = { k: window.BDP.SAVE_KEY + '-anima',
  lee: function () { var s = null; try { var r = localStorage.getItem(VIEJA.k); s = r ? window.BDP.deserialize(r) : null; } catch (e) { } if (s) s.cfg.guia = 1; return s; } };
(function () { try {
  var C = window.BDP; if (localStorage.getItem('bdp.unida')) return; var s = localStorage.getItem(C.SAVE_KEY) ? null : VIEJA.lee();
  if (s) localStorage.setItem(C.SAVE_KEY, C.serialize(s));
  localStorage.setItem('bdp.unida', s ? 'aviso' : '1');
} catch (e) { } })();
var RU = (function () {
  var C = window.BDP, H = null, S = null;
  var CANAL = ED.canal || 'web', N = ED.neg || {}, PAGO = CANAL === 'tienda', APP = CANAL === 'android' || CANAL === 'ios';
  var IC = { capa: '🦸', aura: '🔆', rastro: '👣', gorro: '🎩', mascara: '🎭', golpe: '💥', tinta: '🖋️', marco: '🖼️' };
  var CAT = { capa: 'Capas', aura: 'Auras', rastro: 'Rastros', gorro: 'Cabeza', mascara: 'Máscaras', golpe: 'Golpes', tinta: 'Tintas', marco: 'Marcos' };
  var TXC = { capa: 'Se ve en tu espalda.', aura: 'Brilla a tu alrededor.', rastro: 'Lo dejas al caminar.', gorro: 'Lo llevas en la cabeza.', mascara: 'Cubre tu cara.', golpe: 'Cambia las letras de tus golpes.', tinta: 'Cambia cómo se imprime todo el mundo.', marco: 'Cambia el borde de tus páginas.' };
  function e(t) { return H.esc(t); }
  function st() { S = H.S(); return S; }
  function b(a, v, t, cls, off) { return '<button class="btn ' + (cls || '') + '" data-a="' + a + '" data-v="' + e(v) + '"' + (off ? ' disabled' : '') + '>' + t + '</button>'; }
  function cinta(color, k, t, d) { return '<div class="ruT" style="--ru:' + color + '"><small>' + k + '</small><b>' + t + '</b>' + (d ? '<i>' + d + '</i>' : '') + '</div>'; }
  function premioTxt(p) { var a = ['+' + C.fmt(p.oro) + ' ●', '+' + p.gemas + ' ◆']; if (p.chispas) a.push('+' + p.chispas + ' ✧'); return a.join(' · '); }
  function sinAnuncios() { return PAGO || !!(S && S.compras.completo); }

  /* ---------- la Ruta ---------- */
  function ruta() {
    st(); var l = S.niv.l, sa = C.seasOf(l), nx = C.nivNeed(l), h = '<div class="ru" style="--ru:' + sa.c + '">';
    h += cinta(sa.c, 'TEMPORADA ' + (C.SEAS.indexOf(sa) + 1) + ' DE 5 · ' + sa.ic, 'Nivel ' + l, sa.n + '. ' + sa.d);
    h += l < C.NIVMAX ? '<div class="ruV"><b>' + C.fmt(S.niv.x) + ' / ' + C.fmt(nx) + ' de experiencia</b><div class="ruB"><i style="width:' + Math.min(100, S.niv.x / nx * 100) + '%"></i></div>Todo suma: entrenar, pelear, cocinar, pescar, cultivar, el torneo y sobre todo la historia. Cada nivel te da algo.</div>' : '<div class="ruV"><b>Llegaste al final de la Ruta</b>Todo lo que hay en Ánima es tuyo, y te lo ganaste.</div>';
    var tt = C.titles(S); if (tt.length) h += '<div class="ruV"><b>Tu título</b><div class="ruR">' + tt.map(function (t, i) { return b('ruTit', i, e(t), S.title === t ? 'red' : 'pap'); }).join('') + (S.title ? b('ruTit', -1, 'Ninguno', 'blk') : '') + '</div></div>';
    C.SEAS.forEach(function (x, i) {
      if (x !== sa && i > C.SEAS.indexOf(sa) + 1 && !S.tod) { h += '<div class="ruV osc" style="--ru:' + x.c + '"><b>' + x.ic + ' Temporada ' + (i + 1) + ': ' + x.n + '</b>Se abre al llegar al nivel ' + x.a + '.</div>'; return; }
      h += '<div class="ruV" style="--ru:' + x.c + '"><b>' + x.ic + ' Temporada ' + (i + 1) + ': ' + x.n + '</b>' + x.d + '</div><div class="ruG" style="--ru:' + x.c + '">';
      for (var n = x.a; n <= x.b; n++) { var p = C.nivPrem(n), c = p.cos && C.COSMI[p.cos]; h += '<div class="ruN ' + (n === l ? 'ya' : n < l ? 'si' : '') + '" title="' + e(c ? c.n : premioTxt(p)) + '"><u>' + n + '</u><em>' + (p.title ? '🏅' : c ? IC[c.cat] : p.chispas ? '✧' : '◆') + '</em>' + (c ? e(c.n) : '+' + p.gemas + ' ◆') + '</div>'; }
      h += '</div>';
    });
    return h + '</div>';
  }
  /* página de nivel: aparece sola, en un momento tranquilo */
  function nivel(a) {
    st(); var sa = C.seasOf(a.l), h = '<div class="ru" style="--ru:' + sa.c + ';text-align:center">' + cinta(sa.c, 'LA RUTA · ' + sa.n.toUpperCase(), '¡Subiste!', a.l - a.d > 1 ? 'Del nivel ' + a.d + ' al ' + a.l : 'Una página más de tu historia') + '<div class="ruX" style="color:' + sa.c + '">' + a.l + '</div>';
    for (var n = a.d + 1; n <= a.l; n++) { var p = C.nivPrem(n), c = p.cos && C.COSMI[p.cos]; if (!c && !p.title && a.l - a.d > 3) continue;
      h += '<div class="ruV"><b>' + (c ? IC[c.cat] + ' ' + e(c.n) : 'Nivel ' + n) + '</b>' + (c ? '<div class="ruf">' + c.h + '</div>' : '') + (p.title ? '<div>🏅 Nuevo título: <strong>' + p.title + '</strong></div>' : '') + premioTxt(p) + (c ? '<div class="ruR" style="justify-content:center">' + (S.vis[c.cat] === c.id ? '<span class="tag">Puesto</span>' : b('ruPon', c.cat + ':' + c.id, 'Ponérmelo ya', 'tea')) + '</div>' : '') + '</div>'; }
    if (a.l === 100) h += '<div class="ruV osc"><b>Nivel 100</b>Entraste a Ánima sin nada. Hoy no queda nada en Ánima que no te hayas ganado.</div>';
    return h + b('ruSig', '', 'Pasar la página', 'red') + '</div>';
  }

  /* ---------- armario por tipos (con el porqué de cada pieza) ---------- */
  function armario(cat) {
    st(); cat = CAT[cat] ? cat : 'gorro'; var own = C.COSM.filter(function (c) { return C.cosmOwned(S, c.id); }).length;
    var h = '<div class="ru">' + cinta('#0f5c66', 'ARMARIO · ' + own + ' / ' + C.COSM.length + ' · ◆ ' + S.gemas, 'Tu estilo', 'Cambia cómo te ves, nunca tu poder.') + '<div class="tabs">' + C.VISK.map(function (k) { return '<button class="' + (k === cat ? 'on' : '') + '" data-a="ruCat" data-v="' + k + '">' + IC[k] + ' ' + CAT[k] + '</button>'; }).join('') + '</div>';
    h += '<div class="ruR"><strong>' + TXC[cat] + '</strong>' + (S.vis[cat] ? b('ruPon', cat + ':', 'Quitar', 'pap') : '') + '</div><div class="ruP">';
    C.COSM.forEach(function (c) {
      if (c.cat !== cat) return; var ok = C.cosmOwned(S, c.id), on = S.vis[cat] === c.id;
      var how = c.lv ? 'Nivel ' + c.lv + ' de la Ruta' : c.ach ? 'Logro «' + C.ACHI[c.ach].t + '»' : c.t ? 'Temporada ' + C.TEMPI[c.t].n + ' · ' + c.s + ' sellos' : 'Se gana con gemas';
      h += '<div class="ruC' + (on ? ' on' : '') + '" style="--ru:' + (c.c || '#f0b429') + '"><div class="ruS v-' + c.id + '"><canvas width="300" height="184" data-cos="' + c.id + '" aria-hidden="true"></canvas></div><b>' + e(c.n) + '</b>' + (c.h ? '<span class="ruf">' + c.h + '</span>' : '') + '<span>' + how + '</span>' +
        (on ? '<span class="tag">Puesto</span>' : ok ? b('ruPon', cat + ':' + c.id, 'Ponerme', 'tea') : (c.g ? b('ruGem', c.id, c.g + ' ◆', '', S.gemas < c.g || H.visita()) : '') + (APP ? b('ruUno', c.id, precio('cos_' + c.id, (N.precios || {})[cat]), 'pap') : '') || '<span class="tag">🔒</span>') + '</div>';
    });
    setTimeout(probador, 0);
    return h + '</div><p>Sin cajas sorpresa ni ofertas con reloj. Lo que ves es lo que hay, y todo se gana jugando.</p></div>';
  }

  /* probador: tu personaje con cada prenda puesta, dibujado con el mismo arte del juego */
  function probador() {
    if (typeof DIB2 === 'undefined' || !st()) return; var q = document.querySelectorAll('canvas[data-cos]'), ec = C.EL[C.eqB(S).el].c;
    for (var i = 0; i < q.length; i++) {
      var c = C.COSMI[q[i].dataset.cos], g = q[i].getContext('2d'), k = c.cat, col = c.c || ec, j, a; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 150, 92);
      var f = k === 'capa' || k === 'aura' || k === 'rastro' ? '#33304a' : k === 'marco' ? '#f2e8d5' : k === 'tinta' ? '#7fb24a' : '#0f5c66'; g.fillStyle = f; g.fillRect(0, 0, 150, 92); g.save(); g.globalAlpha = .15; g.strokeStyle = g.fillStyle = k === 'marco' ? '#0b0b0f' : '#fff'; g.lineWidth = 3; for (j = 0; j < 4; j++) { g.beginPath(); for (a = 0; a < 21; a++) g.lineTo(a * 8 - 5, 8 + j * 26 + (a % 2 ? 9 : 0)); g.stroke(); for (a = 0; a < 10; a++) { g.save(); g.translate(a * 16 + 3, 26 + j * 26); g.rotate(.785); g.fillRect(-2.4, -2.4, 4.8, 4.8); g.restore(); } } g.restore();
      if (k === 'tinta') { g.fillStyle = '#5fd4ff'; g.fillRect(0, 0, 150, 40); g.fillStyle = '#f0b429'; g.beginPath(); g.arc(122, 20, 11, 0, 7); g.fill(); g.fillStyle = '#e0262f'; g.fillRect(16, 26, 32, 28); g.strokeStyle = '#0b0b0f'; g.lineWidth = 2; g.strokeRect(16, 26, 32, 28); }
      var L = { skin: C.LOOK.skin[S.look.skin], shirt: C.LOOK.shirt[S.look.shirt], pants: '#1b1b22', hair: C.LOOK.hair[S.look.hair] }, o = { dir: 0, el: ec }, z = 1.35, x = 75, y = 86;
      if (k === 'capa') { L.cape = col; o.dir = 1; } else if (k === 'aura') o.aura = col; else if (k === 'gorro') { L.gorro = c.id; L.gc = col; z = 2; y = 146; } else if (k === 'mascara') { L.masc = c.id; L.mc = col; z = 2.2; y = 140; }
      else if (k === 'rastro') { o.dir = 3; o.mv = 1; o.walk = 1; x = 104; for (j = 0; j < 9; j++) { g.globalAlpha = .95 - j * .09; g.fillStyle = col; g.strokeStyle = '#0b0b0f'; g.lineWidth = 1.4; a = 7.5 - j * .6; g.save(); g.translate(88 - j * 10, 80 - (j % 3) * 8 - (j % 2) * 3); g.rotate(j); g.beginPath(); g.moveTo(0, -a); g.lineTo(a, 0); g.lineTo(0, a); g.lineTo(-a, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.globalAlpha = 1; }
      else if (k === 'golpe') { o.dir = 3; o.atk = 1; x = 40; } else if (k === 'marco') { z = 1.1; y = 80; }
      g.save(); g.translate(x, y); g.scale(z, z); DIB2(g, 0, 0, L, o); g.restore();
      if (k === 'golpe') { g.save(); g.translate(103, 40); g.rotate(-.14); g.fillStyle = col; g.strokeStyle = '#0b0b0f'; g.lineWidth = 2.6; g.beginPath(); for (j = 0; j < 22; j++) { a = j / 22 * 6.2832; var r = j % 2 ? .76 : 1.06; g.lineTo(Math.cos(a) * 44 * r, Math.sin(a) * 27 * r); } g.closePath(); g.fill(); g.stroke(); var t = (ONO[c.id] || ['¡POW!'])[0], s = Math.min(19, 118 / t.length); g.font = s + 'px Titulos, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeText(t, 0, 0); g.fillStyle = '#fff'; g.fillText(t, 0, 0); g.restore(); }
      if (k === 'marco') { g.lineWidth = 9; g.strokeStyle = '#0b0b0f'; g.strokeRect(9, 9, 132, 74); g.lineWidth = 5; g.strokeStyle = col; g.strokeRect(9, 9, 132, 74); [[9, 9], [141, 9], [9, 83], [141, 83]].forEach(function (p) { g.save(); g.translate(p[0], p[1]); g.rotate(.785); g.fillStyle = col; g.strokeStyle = '#0b0b0f'; g.lineWidth = 2; g.fillRect(-6, -6, 12, 12); g.strokeRect(-6, -6, 12, 12); g.restore(); }); }
    }
  }

  /* ---------- tienda: todo desbloqueado, sin anuncios, donación ---------- */
  var PR = {}; /* precios reales de la tienda, si responde */
  function precio(id, d) { return PR[id] || d || ''; }
  function tienda() {
    st(); var h = '<div class="ru">' + cinta('#e0262f', 'TIENDA DE ÁNIMA', S.tod ? 'Todo es tuyo' : 'Todo se gana', 'Lo que se paga con dinero nunca te hace más fuerte.');
    if (S.tod) h += '<div class="ruV"><b>✔ Todo desbloqueado</b>Cosméticos, elementos, ligas, zonas, mascotas y muebles. Tu poder y tu nivel siguen siendo los tuyos. En Misiones puedes saltar la historia cuando quieras, o vivirla paso a paso.</div>';
    else if (CANAL === 'web' || CANAL === 'pc') h += '<div class="ruV"><b>Desbloquear todo · gratis aquí</b>En la página oficial ya está todo incluido: los 100 niveles de premios, las 5 temporadas, todas las zonas y poder saltar la historia. Tú eliges si lo abres ahora o prefieres ganarlo.<div class="ruR">' + b('ruTodo', '', 'Desbloquear todo', 'red') + '</div></div>';
    else h += '<div class="ruV"><b>Versión completa · ' + precio('completo', N.precio) + '</b>Un solo pago, para siempre: sin anuncios, los 100 niveles de premios, las 5 temporadas, todas las zonas y poder saltar la historia cuando quieras. Las temporadas que vengan también.<div class="ruR">' + b('ruComprar', 'completo', 'Comprar la versión completa', 'red') + '</div><span class="ruf">Si eres menor de edad, pídele permiso a la persona adulta que te cuida.</span></div>';
    if (!sinAnuncios()) h += '<div class="ruV"><b>Por qué hay anuncios</b>Uno por cada nivel que subes, nunca en medio de una pelea. Así el juego puede ser gratis para todo el mundo.' + (APP ? ' La versión completa los quita.' : '') + '</div>';
    if (APP) h += '<div class="ruV"><b>¿Ya compraste?</b>Tus compras vuelven con tu cuenta de la tienda.<div class="ruR">' + b('ruRest', '', 'Recuperar mis compras', 'pap') + '</div></div><div class="ruV osc" style="--ru:#ff2fb3"><b>Apoyar al autor 💛</b>Si el juego te gustó, puedes dejar una propina. No da nada a cambio, solo las gracias.<div class="ruR">' + b('ruComprar', 'propina', 'Dejar propina · ' + precio('propina', N.propina), 'tea') + '</div></div>';
    else if (N.donar) h += '<div class="ruV osc" style="--ru:#ff2fb3"><b>Apoyar al autor 💛</b>Si el juego te gustó, puedes donar lo que quieras. No da nada a cambio, solo las gracias.<div class="ruR">' + b('ruDonar', '', 'Donar', 'tea') + '</div></div>';
    h += '<div class="ruV"><b>Piezas sueltas</b>' + (APP ? 'Cada cosmético se puede ganar, cambiar por gemas o comprar solo.' : 'Cada cosmético se puede ganar en la Ruta o cambiar por gemas.') + '<div class="ruR">' + b('ruVer', 'armario', 'Ver el armario', 'pap') + '</div></div>';
    return h + '</div>';
  }
  function entregar(id) {
    st(); if (id === 'completo') { S.compras.completo = 1; C.unlockAll(S); }
    else if (id === 'propina') S.compras.propina = (S.compras.propina || 0) + 1;
    else if (id.indexOf('cos_') === 0 && C.COSMI[id.slice(4)]) { S.compras[id] = 1; S.cos[id.slice(4)] = 1; }
    else return false;
    H.save(); aplicar(); return true;
  }
  function plug(n) { var K = window.Capacitor; return K && K.Plugins && K.Plugins[n]; }
  /* guardar un archivo: en la web y en PC se descarga; dentro de la app se abre la hoja de «compartir o guardar» del teléfono */
  function bajar(nombre, txt, tipo) {
    var F = plug('Filesystem'), Q = plug('Share');
    if (F && Q) { F.writeFile({ path: nombre, data: txt, directory: 'CACHE', encoding: 'utf8' }).then(function (r) { return Q.share({ title: nombre, files: [r.uri] }); }).catch(function () { }); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function comprar(id) {
    var P = plug('NativePurchases'); if (!P) { H.toast('La tienda no está disponible en este momento', 1); return; }
    H.toast('Abriendo la tienda…');
    P.purchaseProduct({ productIdentifier: id, productType: 'inapp', quantity: 1, isConsumable: id === 'propina' }).then(function (t) {
      if (CANAL === 'android' && t && t.purchaseState !== undefined && String(t.purchaseState) !== '1') { H.toast('Compra pendiente: se activará cuando la tienda la confirme'); return; }
      if (t && t.productIdentifier && t.productIdentifier !== id) return;
      if (entregar(id)) { H.sfx('win'); H.toast(id === 'propina' ? '¡Gracias de corazón! 💛' : '¡Es tuyo para siempre!'); H.re(); }
    }, function () { H.toast('No se hizo ninguna compra', 1); });
  }
  function restaurar(callado) {
    var P = plug('NativePurchases'); if (!P || !APP) return;
    var leer = function () { return P.getPurchases({ productType: 'inapp' }).then(function (r) { var n = 0; ((r && r.purchases) || []).forEach(function (t) { if (CANAL === 'android' && t.purchaseState !== undefined && String(t.purchaseState) !== '1') return; if (t.revocationDate) return; if (t.productIdentifier !== 'propina' && !S.compras[t.productIdentifier] && entregar(t.productIdentifier)) n++; }); if (!callado) H.toast(n ? '¡Compras recuperadas!' : 'No hay compras nuevas en tu cuenta'); if (n) H.re(); }); };
    (callado ? leer() : P.restorePurchases().then(leer, leer)).catch(function () { if (!callado) H.toast('No se pudo consultar la tienda', 1); });
  }
  function iniciarTienda() {
    if (!APP) return; var P = plug('NativePurchases'); if (P) { restaurar(true); var ids = ['completo', 'propina'].concat(C.COSM.map(function (c) { return 'cos_' + c.id; })); P.getProducts({ productIdentifiers: ids, productType: 'inapp' }).then(function (r) { ((r && r.products) || []).forEach(function (q) { PR[q.identifier] = q.priceString; }); }).catch(function () { }); }
    var A = plug('AdMob'); if (A && !sinAnuncios()) A.initialize({ tagForChildDirectedTreatment: true, tagForUnderAgeOfConsent: true, maxAdContentRating: 'General' }).then(function () { AD.listo = 1; cargar(); }).catch(function () { });
  }

  /* ---------- anuncios: uno por avance de nivel, siempre en una pausa ---------- */
  var AD = { listo: 0, carg: 0, ult: -1e9, cb: null, n: 0 };
  function adId() { return N.admob && N.admob[CANAL] ? N.admob[CANAL].nivel : ''; }
  function cargar() { var A = plug('AdMob'); if (!A || !AD.listo || AD.carg || !adId()) return; A.prepareInterstitial({ adId: adId(), isTesting: !!N.admob.prueba, npa: true }).then(function () { AD.carg = 1; }).catch(function () { }); }
  function anuncio(cb) {
    st(); if (sinAnuncios() || Date.now() - AD.ult < (N.espera || 45) * 1000) { cb(); return; }
    AD.ult = Date.now(); AD.n++;
    var A = APP && plug('AdMob');
    if (APP) { if (!A || !AD.carg) { cargar(); cb(); return; } AD.carg = 0; var fin = 0, hs = [], ok = function () { if (fin) return; fin = 1; hs.forEach(function (p) { Promise.resolve(p).then(function (x) { if (x && x.remove) x.remove(); }).catch(function () { }); }); cargar(); cb(); };
      ['interstitialAdDismissed', 'interstitialAdFailedToShow'].forEach(function (n) { try { hs.push(A.addListener(n, ok)); } catch (er) { } });
      A.showInterstitial().catch(ok); setTimeout(ok, 90000); return; }
    if (typeof window.adBreak === 'function') { var y = 0, f = function () { if (!y) { y = 1; cb(); } }; window.adBreak({ type: 'next', name: 'nivel', adBreakDone: f }); setTimeout(f, 60000); return; }
    H.open('ruAd', { n: AD.n, t: Date.now() + 5000, cb: cb });
  }
  /* anuncios de la casa: contraportadas del propio juego, sin red y sin rastreo */
  var CASA = [
    ['📣', 'Cuéntale a alguien', 'Este juego crece de boca en boca. Si te gusta, compártelo con quien quieras jugar.', 'ruComp', 'Compartir'],
    ['🤝', 'Se juega mejor en compañía', 'Invita a tus amigos a tu partida: retos compartidos por la red de tu casa o por internet.', 'ruVer:coop', 'Invitar'],
    ['🖋️', 'Cambia la tinta', 'Hay siete ediciones del mundo: novela negra, neón, acuarela… Búscalas en tu armario.', 'ruVer:armario', 'Ver tintas'],
    ['📖', 'Tu novela se está escribiendo', 'Cada decisión tuya queda en una página que nadie más tiene.', 'ruVer:novela', 'Leerla'],
    ['💛', 'Hecho por una sola persona', 'Con ayuda de cuatro inteligencias artificiales y muchas noches largas.', 'ruDonar', 'Apoyar']
  ];
  function casa(a) {
    var L = CASA.filter(function (x) { return x[3] !== 'ruDonar' || N.donar; }), x = L[(a.n + 1) % L.length], /* primero lo que hay en el juego; invitar viene después */ q = Math.ceil((a.t - Date.now()) / 1000), v = x[3].split(':');
    if (q > 0) setTimeout(function () { H.re('ruAd'); }, 1000);
    return '<div class="ru ruAd"><small>CONTRAPORTADA · ANUNCIO DE LA CASA</small><div style="font-size:84px;line-height:1">' + x[0] + '</div>' + cinta('#a42cff', 'BRAZALETES DEL PODER', x[1], '') + '<div class="ruV">' + x[2] + '</div>' + (q > 0 ? '<span class="tag">Sigues en ' + q + '…</span>' : '<div class="ruR">' + b('ruAdOk', '', 'Seguir jugando', 'red') + b(v[0] === 'ruVer' ? 'ruAdVer' : v[0], v[1] || '', x[4], 'pap') + '</div>') + '</div>';
  }
  function web() { /* anuncios reales en la web, solo si el autor puso su cuenta */
    if (!N.adsense || CANAL !== 'web' || sinAnuncios()) return; var s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.dataset.adClient = N.adsense; s.dataset.adFrequencyHint = '45s'; s.dataset.tagForChildDirectedTreatment = '1';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + N.adsense; window.adsbygoogle = window.adsbygoogle || []; s.onload = function () { window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); }; window.adConfig({ preloadAdBreaks: 'on', sound: 'on' }); }; document.head.appendChild(s);
  }

  /* ---------- decisiones y novela ---------- */
  function decide(id) {
    st(); var D = C.DEC[id], w = C.who(S, D.w), k = C.SEAS[Math.min(4, C.STORY[S.story.i].act - 1)].c;
    return '<div class="ru">' + cinta(k, 'TÚ DECIDES · QUEDA ESCRITO', w === 'nar' ? 'Un momento' : e(C.NPC[w].n), '') + '<div class="ruV" style="font-size:17px">' + D.q + '</div>' + D.op.map(function (o, i) { return '<button class="ruO ' + o.m + '" data-a="ruDec" data-v="' + i + '"><span>' + { b: '💛', v: '🔥', i: '🧠' }[o.m] + '</span>' + o.t + '</button>'; }).join('') + '</div>';
  }
  function novela() {
    st(); var L = C.novela(S), act = 0, R = ['I', 'II', 'III', 'IV', 'V'], m = S.cron.mem;
    var h = '<div class="ru">' + cinta('#8a1219', 'NOVELA GRÁFICA · EJEMPLAR ÚNICO', e(S.name), 'La historia que escribiste con tus decisiones.') + '<div class="ruV"><b>Ánima te conoce por</b>💛 bondad ' + m.b + ' · 🔥 valor ' + m.v + ' · 🧠 ingenio ' + m.i + '</div>';
    if (!L.length) h += '<div class="ruV osc"><b>Página en blanco</b>Tu primera decisión llega muy pronto. Pip tiene una pregunta para ti.</div>';
    L.forEach(function (x) { if (x.act !== act) { act = x.act; h += cinta((C.SEAS[act - 1] || C.SEAS[4]).c, act <= 5 ? 'ACTO ' + R[act - 1] : 'FIN', act <= 5 ? C.SEAS[act - 1].n : 'La última página', ''); } h += '<div class="ruV"><b>' + { b: '💛', v: '🔥', i: '🧠' }[x.m] + ' ' + x.t + '</b>' + e(x.x) + '</div>'; });
    if (S.cron.an.length) { h += cinta('#0f5c66', 'APÉNDICE', 'Tus crónicas', ''); S.cron.an.slice(0, 12).forEach(function (a) { h += '<div class="ruV">' + e(C.cronAnal(S, a)) + '</div>'; }); }
    return h + '<div class="ruR">' + b('ruNov', '', 'Guardar mi novela', 'tea') + '</div></div>';
  }
  function novelaTxt() { return S.name.toUpperCase() + '\n' + ED.name + '\n\n' + C.novela(S).map(function (x) { return '— ' + x.t + ' —\n' + x.x; }).join('\n\n') + (S.cron.an.length ? '\n\n* * *\n\n' + S.cron.an.slice().reverse().map(function (a) { return C.cronAnal(S, a); }).join('\n\n') : '') + '\n'; }

  /* ---------- lo que se ve en la página: tinta, marco, acto ---------- */
  function aplicar() {
    if (!st()) return; var B = document.body, act = C.STORY[S.story.i].act;
    B.className = B.className.split(' ').filter(function (c) { return c.indexOf('tinta-') !== 0 && c.indexOf('acto-') !== 0; }).join(' ') + ' acto-' + Math.min(5, act) + (S.vis.tinta ? ' tinta-' + S.vis.tinta : '');
    var m = C.COSMI[S.vis.marco]; if (typeof COOP !== 'undefined') COOP.avisa();
    if (m) { B.dataset.marco = m.id; B.style.setProperty('--marco', m.c); } else delete B.dataset.marco;
  }
  var ONO = { k_tinta: ['¡SPLASH!', '¡PLOF!', '¡CHAS!'], k_brasa: ['¡FUUM!', '¡ARDE!', '¡CHISP!'], k_trueno: ['¡KRA-KOOM!', '¡BZZT!', '¡TRUUM!'], k_petalo: ['¡FIU!', '¡SWISH!', '¡FLOR!'], k_vacio: ['¡VOOM!', '…', '¡HUUM!'], k_campana: ['¡DONG!', '¡TAN!', '¡TOLÓN!'], k_origen: ['¡SÍ!', '¡AHORA!', '¡LUZ!'] };
  function golpe() { var k = S && C.COSMI[S.vis.golpe], L = k && ONO[k.id]; return L ? { t: L[Math.random() * L.length | 0], c: k.c } : null; }

  /* se llama cada medio segundo en un momento tranquilo; true = abrió algo */
  var act0 = 0, sk = 0;
  /* el menú crece con la historia: al empezar solo está lo que ya puedes usar */
  var ABRE = { ruta: 'La Ruta', armario: 'Armario', shop: 'Tienda', coop: 'En compañía', amigos: 'Amigos', novela: 'Novela', logros: 'Logros', codice: 'Códice', rank: 'Ranking', clan: 'Clan', cron: 'Crónicas' };
  function abre(id) {
    if (id === 'tienda') id = 'shop'; if (!st() || !ABRE[id] || H.visita() || S.tod || !S.cfg.guia) return true; var i = S.story.i;
    return id === 'ruta' ? S.niv.l > 1 : id === 'armario' || id === 'shop' ? i > 1 : id === 'coop' || id === 'amigos' ? i > 2 || S.friends.length > 0 : id === 'novela' ? i > 3 || Object.keys(S.dec).length > 0 : id === 'logros' ? i > 3 : id === 'codice' ? i > 5 || C.fragCount(S) > 0 : id === 'rank' ? i > 4 : id === 'clan' ? i > 5 || !!S.clan.id : C.cronOpen(S);
  }
  function nuevas() { var n = []; Object.keys(ABRE).forEach(function (k) { if (!S.tips['m_' + k] && abre(k)) { S.tips['m_' + k] = 1; n.push(ABRE[k]); } }); if (n.length && n.length < 4) H.toast('Nuevo en tu MENÚ: ' + n.join(' · ')); }
  function tic() {
    if (!st() || H.visita()) return false; nuevas(); if (C.STORY[S.story.i].act !== act0) { act0 = C.STORY[S.story.i].act; aplicar(); }
    if (S.niv.v < S.niv.l) { var d = S.niv.v; H.sfx('win'); H.open('ruNiv', { d: d, l: S.niv.l }); return true; }
    return false;
  }
  function hud(el) { if (!st() || !el) return; var t = 'NV ' + S.niv.l, sa = C.seasOf(S.niv.l), w = (S.niv.l >= C.NIVMAX ? 100 : Math.floor(S.niv.x / C.nivNeed(S.niv.l) * 100)) + '%'; if (el._t === t + w) return; el._t = t + w; el.innerHTML = t + '<i style="width:' + w + '"></i>'; el.style.setProperty('--ruN', sa.c); }
  function compartir(txt, t) { if (navigator.share) navigator.share(txt.indexOf('http') === 0 ? { title: ED.name, url: txt } : { title: t || ED.name, text: txt }).catch(function () { }); else copiar(txt); }
  function copiar(t) { var no = function () { H.toast('Mantén pulsado el texto para copiarlo'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { H.toast('Copiado'); }, no); else no(); }

  function usar(h) {
    H = h; var P = h.paneles, A = h.acciones;
    P.ruNiv = nivel; P.ruAd = casa; P.ruDec = decide; P.ruta = ruta; P.novela = novela; P.armario = armario; P.tiendaR = tienda;
    A.ruSig = function () { var a = h.arg(); st().niv.v = Math.max(S.niv.v, a.l); h.save(); h.close(); anuncio(function () { h.luego(); }); };
    A.ruAdOk = function () { var a = h.arg(); h.close(); a.cb(); }; A.ruAdVer = function (v) { var a = h.arg(); h.close(); a.cb(); h.ver(v); };
    A.ruTit = function (v) { C.titleSet(st(), +v); h.save(); h.re(); };
    A.ruPon = function (v) { var p = v.split(':'); if (C.visSet(st(), p[0], p[1] || '')) { h.sfx('ui'); h.save(); aplicar(); } h.re(); };
    A.ruGem = function (v) { if (C.cosmBuy(st(), v) === 'ok') { h.sfx('win'); h.toast('¡Es tuyo! Ya lo llevas puesto'); h.save(); aplicar(); } else h.toast('Gemas insuficientes', 1); h.re(); };
    A.ruUno = function (v) { comprar('cos_' + v); }; A.ruComprar = comprar; A.ruRest = function () { st(); restaurar(false); };
    A.ruTodo = function () { if (h.visita()) return; if (confirm('¿Abrir todo ahora? Tu poder y tu nivel no cambian, y podrás saltar misiones cuando quieras.')) { C.unlockAll(st()); h.save(); h.sfx('win'); h.toast('¡Todo es tuyo!'); h.re(); } };
    A.ruDonar = function () { if (N.donar) window.open(N.donar, '_blank', 'noopener'); };
    A.ruComp = function () { compartir(ED.site || location.href.split('?')[0]); };
    A.ruCat = function (v) { h.arg(v); h.re(); }; A.ruVer = function (v) { h.ver(v); };
    A.ruDec = function (v) { var id = h.arg(); st(); if (!C.decide(S, id, +v)) return; if (sk) { sk = 0; C.skipStep(S); } var o = C.DEC[id].op[+v]; h.sfx('up'); h.save(); h.close(); h.toast({ b: '💛 Ánima recordará tu bondad', v: '🔥 Ánima recordará tu valor', i: '🧠 Ánima recordará tu ingenio' }[o.m]); h.luego(); };
    A.ruNov = function () { st(); bajar('novela-' + S.name.replace(/[^\p{L}\p{N}]+/gu, '') + '.txt', novelaTxt(), 'text/plain'); };
    A.ruSalta = function () { var id = C.STORY[st().story.i].id; if (C.DEC[id] && S.dec[id] === undefined) { sk = 1; h.close(); h.open('ruDec', id); return; } if (!C.skipStep(S)) return; h.save(); h.close(); h.luego(); };
    if (typeof COOP !== 'undefined') COOP.usar(h, { cinta: cinta, b: b, compartir: compartir, copiar: copiar });
  }
  function empezar() { if (!st()) return; if (PAGO && !S.tod) { S.compras.completo = 1; C.unlockAll(S); H.save(); } act0 = 0; aplicar(); iniciarTienda(); web(); }
  function salta() { st(); if (!S.tod) return ''; var id = C.STORY[S.story.i].id; return id === 'ep' || id === 'c6' ? '' : '<div class="ruR">' + b('ruSalta', '', '⏭ Saltar esta misión', 'pap') + '</div>'; }
  return { bajar: bajar, usar: usar, empezar: empezar, tic: tic, hud: hud, aplicar: aplicar, golpe: golpe, salta: salta, abre: abre, canal: CANAL, abierto: sinAnuncios, entregar: entregar, ad: AD, panel: { ruta: 'ruta', novela: 'novela', armario: 'armario', tiendaR: 'tiendaR', coop: 'coop' } };
})();
