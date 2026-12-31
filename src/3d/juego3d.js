/* BRAZALETES DEL PODER · VISTA 3D (beta)
   Motor 3D propio en WebGL 1 (sin librerías): sombreado de cómic + contorno de tinta. Los modelos, materiales y sombras están en malla3d.js.
   Reglas: las MISMAS de src/core.js (BDP). Mundo: src/mundo3d.js (MUNDO3D), que también se traduce a Roblox.
   Partida: la misma del 2D (localStorage SAVE_KEY), leída y escrita solo con BDP.deserialize/serialize. */
var C = window.BDP, W = window.MUNDO3D, $ = function (id) { return document.getElementById(id); };
var QA = /[?&]qa=1(&|$)/.test(location.search);
var SKEY = C.SAVE_KEY, S = null, VISITA = false;
var cv = $('cv'), gl = null;
try { gl = cv.getContext('webgl', { antialias: true, alpha: false, stencil: true, preserveDrawingBuffer: QA }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

/* ---------------- matemáticas ---------------- */
function persp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
function look(e, c) {
  var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
  var xx = zz, xy = 0, xz = -zx; l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l; /* x = up × z */
  var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
}
function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
function model(x, y, z, sx, sy, sz, ry) { var c = Math.cos(ry || 0), s = Math.sin(ry || 0); return [c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, x, y, z, 1]; }

/* ---------------- estado del jugador ---------------- */
var PL = { x: 0, z: 6, a: Math.PI, hp: 1, max: 1, cd: 0, walk: 0, hitT: 0, dead: 0 }, CAM = { yaw: 0, zoom: 0.45, tz: 0.45 }, FOE = [], FX = [];
var INP = { x: 0, y: 0, k: {} }, time = 0, saveT = 0, zonaAct = '', near = null, meter = null, msgT = 0, last = 0;
var COLS = W.PIEZAS.filter(function (p) { return p.sol; }).map(function (p) {
  return p.f === 'caja' ? { x: p.p[0], z: p.p[2], r: Math.max(0.35, Math.min(p.s[0], p.s[2]) / 2 + 0.05), box: p } : { x: p.p[0], z: p.p[2], r: p.s[0] + 0.05 };
});
function look3() { var L = S.look || { skin: 0, shirt: 0, hair: 0 }; return { skin: L.skin, shirt: L.shirt, hair: L.hair, g: S.vis.gorro, gc: visRGB('gorro'), m: S.vis.mascara, mc: visRGB('mascara') }; }
function stats() { var s = C.combat(S); if (TR && TR.buf) { s = Object.assign({}, s); s.atk *= TR.buf.atk; s.maxHp *= TR.buf.hp; } return s; }
function load() {
  S = GUA.lee();
  if (!S) { VISITA = true; S = C.newState({ name: 'Visitante', origin: 'discipulo', now: Date.now() }); }
  var st = stats(); PL.max = st.maxHp; PL.hp = S.hp > 0 ? Math.min(S.hp, PL.max) : PL.max;
  var ini = W.INICIO[S.zone] || W.INICIO.plaza; PL.x = ini[0]; PL.z = ini[1];
  if (!VISITA && C.annulTour(S)) { setTimeout(function () { toast('El torneo se cortó al cerrar el juego: quedó anulado y no perdiste poder.'); }, 600); GUA.escribe(S); }
  if (!VISITA && C.dailyCheck(S, Date.now())) setTimeout(function () { toast('¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón'); }, 900);
  if (!VISITA) { var off = C.offline(S, Date.now()); if (off && off.oro > 0) toast('Mientras no jugabas tu negocio ganó ● ' + C.fmt(off.oro)); }
  $('cvTxt').innerHTML = GUA.mala ? 'Tu partida tiene un daño y no se pudo abrir. <b>No se borró</b>: apartamos una copia. Entra al juego 2D para descargarla. Mientras tanto puedes mirar en modo visita.' : VISITA ? 'No hay partida en este dispositivo: juegas en <b>modo visita</b> (no se guarda). Crea tu personaje en el juego 2D y vuelve: aquí estará tu mismo personaje.'
    : 'Hola, <b>' + esc(S.name) + '</b>. Es tu misma partida (⚡ ' + C.fmt(C.poder(S)) + '): lo que ganes aquí también vale en el 2D.';
  if (S.cfg && S.cfg.calm) document.body.classList.add('calm');
}
var MKEY = 'bdp.med';
function med(s) { try { var m = null; try { m = JSON.parse(localStorage.getItem(MKEY)); } catch (e) { } localStorage.setItem(MKEY, JSON.stringify(C.medNote(m, s, Date.now(), '3d'))); } catch (e) { } }
function save() { if (VISITA || !S || GUA.cedida) return; med(S); S.last = Date.now(); S.hp = Math.round(PL.hp); GUA.escribe(S); }
GUA.usar(function (t) { toast(t, true); }, function () { if (VISITA) return; if (!running) { load(); hud(); return; } running = false; GUA.tapa(); });

/* ---------------- interfaz ---------------- */
function toast(t, bad) { var d = document.createElement('div'); d.className = 't' + (bad ? ' bad' : ''); d.textContent = t; $('toasts').appendChild(d); setTimeout(function () { d.remove(); }, 2700); }
function say(who, txt, link) {
  var m = $('msg'); m.innerHTML = ''; var b = document.createElement('b'); b.textContent = who; m.appendChild(b); m.appendChild(document.createTextNode(txt));
  if (link) { m.appendChild(document.createTextNode(' ')); var a = document.createElement('a'); a.href = '../index.html'; a.textContent = 'Ir al juego completo →'; m.appendChild(a); }
  m.hidden = false; msgT = 6;
}
function float(txt, x, y, z, cls) { FX.push({ t: txt, x: x, y: y, z: z, c: cls || '', life: 1.2, el: null }); }
function zonaDe(x, z) { var best = '', bd = 1e9; W.ZONAS.forEach(function (Z) { var d = Math.hypot(Z.x - x, Z.z - z); if (d < Z.r + 4 && d < bd) { bd = d; best = Z.id; } }); return best; }
function nextBuy() {
  var best = null; C.BLD.forEach(function (b) { if (C.bUnlocked(S, b.id)) { var c = C.bCost(b.id, S.tyc[b.id] || 0); if (!best || (c <= S.oro && b.i > best.b.i) || (best.c > S.oro && c < best.c)) best = { b: b, c: c }; } });
  return best;
}
function hud() {
  RU.hud($('nivB'));
  $('cP').textContent = C.fmt(C.poder(S)); $('cO').textContent = C.fmt(S.oro);
  $('bHp').style.transform = 'scaleX(' + C.clamp(PL.hp / PL.max, 0, 1) + ')'; $('bEn').style.transform = 'scaleX(' + C.clamp(S.en / C.enMax(S), 0, 1) + ')';
  var eN = C.EL[C.eqB(S).el]; BRZ.pinta({ c: eN.c, ic: eN.ic, au: PL.aura, sk: PL.skCd > 0 ? PL.skCd / eN.cd : 0, skOk: PL.des > 0 || PL.aura >= eN.cost, da: PL.dashCd <= 0, co: PL.conCd <= 0, fij: !!PL.lock, des: PL.des / C.COM.des });
  var z = zonaDe(PL.x, PL.z); if (z !== zonaAct) { zonaAct = z; if (z && !VISITA) C.ev(S, 'visit', { z: z }); $('zN').textContent = z ? C.ZONES[z].n : 'Camino'; }
  var a = $('bAct'), by = $('bBuy');
  if (zonaAct === 'bosque' && BAG.n) $('zN').textContent = C.ZONES.bosque.n + ' · bolsa ● ' + C.fmt(BAG.o) + ' ✧' + BAG.ch;
  if (near && !ARENA[near.k]) { a.hidden = false; a.textContent = near.k === 'cofre' ? (CT[near.cofre] > 0 ? 'VACÍO · ' + Math.ceil(CT[near.cofre]) + ' s' : 'ABRIR COFRE') : near.k === 'huerto' ? (S.farm.p.some(function (x) { return x >= 1; }) ? 'COSECHAR' : 'REGAR') : ({ entrenar: 'ENTRENAR', oro: 'GANAR ORO', info: 'HABLAR', torneo: 'TORNEO', casa: 'ENTRAR A CASA', gato: 'BUSCAR', cocina: 'COCINAR', yunque: 'GOLPEAR YUNQUE', pesca: PZ ? { cast: 'LANZAR', wait: 'ESPERA…', bite: '¡TIRA!', reel: 'MANTÉN' }[PZ.ph] : 'PESCAR' })[near.k] || 'ACCIÓN'; } else a.hidden = true;
  if (near && near.k === 'oro') { var nb = nextBuy(); by.hidden = !nb; if (nb) { by.textContent = 'COMPRAR ' + nb.b.n + ' · ● ' + C.fmt(nb.c); by.disabled = nb.c > S.oro; } }
  else if (near && near.k === 'huerto') { var fc = C.farmCost(S, 'plot'); by.hidden = !fc; if (fc) { by.textContent = 'COMPRAR PARCELA · ● ' + C.fmt(fc); by.disabled = fc > S.oro; } } else by.hidden = true;
}

/* ---------------- acciones (todas con las reglas de core.js) ---------------- */
function act() {
  if (!near || busy()) return;
  if (near.k === 'entrenar') {
    if (!meter) { meter = { act: near.act, t: 0, g0: 0.35 + Math.random() * 0.3 }; $('meter').hidden = false; $('mtG').style.left = (meter.g0 * 100) + '%'; $('mtG').style.width = '18%'; return; }
    var pos = (Math.sin(meter.t * 2.6) + 1) / 2, inG = pos >= meter.g0 && pos <= meter.g0 + 0.18, cerca = pos >= meter.g0 - 0.12 && pos <= meter.g0 + 0.3;
    var q = inG ? 1 : cerca ? 0.6 : 0.25, g = C.train(S, meter.act, q), A = C.ACT[meter.act];
    if (inG && g >= 0 && A.st !== 'fue') C.ev(S, 'perf', { st: A.st });
    if (g === -1) { toast('Sin energía: medita en la Cascada Serena', true); return; }
    float('+' + (g >= 0.1 ? g.toFixed(1) : g.toFixed(2)) + ' ' + ({ fue: 'FUERZA', tec: 'TÉCNICA', esp: 'ESPÍRITU' })[A.st] + (inG ? ' ¡PERFECTO!' : ''), PL.x, 2.6, PL.z, inG ? 'g' : '');
    meter.g0 = 0.1 + Math.random() * 0.7; $('mtG').style.left = (meter.g0 * 100) + '%'; PL.hitT = 0.25; return;
  }
  if (near.k === 'cofre') {
    var ci = near.cofre; if (CT[ci] > 0) { toast('Este cofre se vuelve a llenar en ' + Math.ceil(CT[ci]) + ' s'); return; }
    var L = C.chestLoot(S, C.mulberry((Math.random() * 4294967296) >>> 0), W.COFRES[ci].d); BAG.o += L.o; BAG.ch += L.ch; BAG.gem += L.gem; BAG.n++; CT[ci] = 60; PL.hitT = 0.2;
    float('+● ' + C.fmt(L.o) + ' +✧' + L.ch + (L.gem ? ' +◆' + L.gem : '') + ' (en la bolsa)', near.x, 2.2, near.z, 'g'); if (BAG.n === 1) toast('Sal del Bosque con vida para quedarte con la bolsa'); return;
  }
  if (near.k === 'huerto') {
    var got = 0; S.farm.p.forEach(function (x, i) { if (x >= 1) got += C.farmHarvest(S, i); });
    if (got) { float('+● ' + C.fmt(got) + ' cosecha', PL.x, 2.6, PL.z, 'g'); PL.hitT = 0.2; return; }
    var lo = -1; S.farm.p.forEach(function (x, i) { if (x < 1 && (lo < 0 || x < S.farm.p[lo])) lo = i; });
    if (lo >= 0 && C.farmWater(S, lo)) { float('💧 +15%', PL.x, 2.4, PL.z); PL.hitT = 0.15; } else toast('Sin energía: medita en la Cascada Serena', true); return;
  }
  if (near.k === 'oro') { var o = C.tapOro(S); float('+● ' + C.fmt(o), 38, 2.4, 1.6); PL.hitT = 0.2; return; }
  if (near.npc && talk(near.npc)) return;
  if (near.npc && secundaria(near.npc, NPCPAN[near.npc])) return;
  if (near.npc && NPCPAN[near.npc]) { openPan(NPCPAN[near.npc]); return; }
  if (near.k === 'casa') { openPan('casa'); return; }
  if (near.k === 'gato') { if (gatoVisible()) { C.ev(S, 'find', { id: 'gato' }); toast('¡Encontraste a Bigotes! Llévale la noticia a Pip'); save(); } else float('…solo hojas', near.x, 2, near.z); return; }
  if (near.k === 'torneo') { openPan('tour'); return; }
  if (near.k === 'cocina') { cocinaGo(); return; }
  if (near.k === 'yunque') { var oy = C.tapOro(S); C.ev(S, 'anvil', {}); float('+● ' + C.fmt(oy), near.x, 2.4, near.z, 'g'); PL.hitT = 0.2; return; }
  if (near.k === 'pesca') return;
  if (near.k === 'info') { var n = near.npc && C.NPC[near.npc] ? C.NPC[near.npc].n : C.ZONES[near.zona].n; say(n, near.txt.replace(/^[^:]+: ?/, ''), near.k === 'torneo'); }
}
function buy() { if (near && near.k === 'huerto') { if (C.farmBuy(S, 'plot')) { toast('¡Parcela nueva! Ya tienes ' + S.farm.p.length); save(); } return; } var nb = nextBuy(); if (nb && C.buyB(S, nb.b.id)) { var pr = C.prod(S); toast('¡' + nb.b.n + ' construido! Ahora produce ● ' + (pr < 10 ? pr.toFixed(1) : C.fmt(pr)) + '/s'); save(); } }
/* combate: las mismas cifras del 2D (golpe de tres tiempos, poder del elemento, esquiva y dificultad); 40 unidades del 2D son 1 metro */
function dif() { return C.DIFM[S.cfg ? S.cfg.dif | 0 : 1] || C.DIFM[1]; }
function pega(f, dm, fuerte, kx, kz, kb, son) {
  if (f.hp <= 0) return 0; var af = C.afin(C.eqB(S).el, f.el || C.FOE_EL[f.t]), k = f.boss ? 0.25 : 1, h = f.hp; dm = Math.max(1, dm * af * dif()[1]);
  f.hp -= dm; f.kb = 0.25; f.x += kx * kb * k; f.z += kz * kb * k; chispas(f.x, 1.3, f.z, fuerte ? [1, 0.75, 0.2] : [1, 1, 1], fuerte ? 16 : 7);
  var go = fuerte && RU.golpe(); if (go) float(go.t, f.x, 2.9, f.z, 'g');
  float(C.fmt(dm) + (son || '') + (af > 1 ? ' ¡EFICAZ!' : af < 1 ? ' RESISTE' : ''), f.x, 2, f.z, 'r');
  if (f.hp <= 0 && f.t === 'sombra') float('se desvanece…', f.x, 2.6, f.z);
  else if (f.hp <= 0 && !f.duel) { chispas(f.x, 1.2, f.z, [0.75, 0.3, 1], 22); var r = C.killReward(S, f.t, f.eP); if (r) float('+' + r.g.toFixed(1) + ' poder  +● ' + r.o + (r.ch ? '  +✧' : ''), f.x, 2.8, f.z, 'g'); }
  return h - Math.max(0, f.hp);
}
function cercano(r) { var l = PL.lock; if (l && (l.hp <= 0 || FOE.indexOf(l) < 0 || Math.hypot(l.x - PL.x, l.z - PL.z) > 14)) l = PL.lock = null; if (l && Math.hypot(l.x - PL.x, l.z - PL.z) < Math.max(r, 5)) return l; var b = null, bd = r; FOE.forEach(function (f) { if (f.hp <= 0) return; var d = Math.hypot(f.x - PL.x, f.z - PL.z); if (d < bd) { bd = d; b = f; } }); return b; }
function mira(f) { if (f) PL.a = Math.atan2(f.x - PL.x, f.z - PL.z); }
/* golpe cargado, contra, Despertar y fijar: las cifras de C.COM, iguales en 2D y Roblox */
function brio() { var m = PL.des > 0 ? C.COM.desAtk : 1; if (PL.cx > 0) { m *= C.COM.contraX; PL.cx = 0; } return m; }
function gana(n) { if (PL.des <= 0) PL.aura = Math.min(100, PL.aura + n); }
function golpeCargado(t) {
  if (PL.dead) return; var st = stats(), m = C.cargaMul(t), full = m >= C.COM.cargaX, r = full ? 3.3 : 2.6, n = 0; m *= brio(); mira(cercano(4)); PL.cd = st.cd; PL.hitT = 0.3; PL.combo = 0; EFE.push({ k: 'tajo', x: PL.x, z: PL.z, a: PL.a, c: colB(), r: full ? 2.9 : 2, l: 0.28, m: 0.28 }); if (full) EFE.push({ k: 'onda', x: PL.x, z: PL.z, c: colB(), r: 2.6, l: 0.35, m: 0.35 });
  FOE.forEach(function (f) { if (f.hp <= 0) return; var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz) || 1; if (d > r) return; if (f.wd > 0 && !f.boss && f.t !== 'vant') { f.wd = 0; f.cd = 1; float('¡CORTADO!', f.x, 3, f.z, 'g'); } pega(f, st.atk * m, true, dx / d, dz / d, full ? 1.7 : 1, full ? '!!' : '!'); n++; });
  if (n) gana((full ? C.COM.cargaAura : 0) + 7 * (st.auraHit || 1) * n);
}
function contra() { if (PL.dead || PL.conCd > 0) return; PL.conT = C.COM.vent; PL.conCd = C.COM.contraCd; EFE.push({ k: 'onda', x: PL.x, z: PL.z, c: [0.5, 0.84, 0.9], r: 1, l: 0.26, m: 0.26 }); }
function contraOk(f) {
  PL.conT = 0; PL.conCd = 0; PL.iT = 0.5; PL.cx = C.COM.contraT; gana(C.COM.contraAura); S.cnt.contra++; float('¡CONTRA!', PL.x, 3, PL.z, 'g'); chispas(PL.x, 1.4, PL.z, [0.6, 0.95, 1], 26); EFE.push({ k: 'onda', x: PL.x, z: PL.z, c: [1, 1, 1], r: 2.4, l: 0.4, m: 0.4 });
  if (f && f.t) { mira(f); var q = C.COM.aturde * (f.boss ? 0.55 : 1); f.wd = 0; f.kb = q; f.cd = Math.max(f.cd, q + 0.2); f.dio = 1; if (f.st === 'carga') f.t2 = 0; }
}
function despierta() {
  if (PL.dead || PL.aura < 100 || PL.des > 0) return; PL.des = C.COM.des; PL.aura = 0; PL.skCd = 0; PL.iT = 0.5; float('¡DESPERTAR!', PL.x, 3.3, PL.z, 'g'); chispas(PL.x, 1.2, PL.z, colB(), 40); EFE.push({ k: 'onda', x: PL.x, z: PL.z, c: colB(), r: 4, l: 0.6, m: 0.6 });
  var st = stats(); FOE.forEach(function (f) { var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz) || 1; if (f.hp > 0 && d < 3.4) pega(f, st.atk * 0.6, false, dx / d, dz / d, 1.6); });
}
function fijar() { if (PL.lock) { PL.lock = null; return; } var f = cercano(10); if (f) { PL.lock = f; float('FIJADO', f.x, 3, f.z, 'r'); } }
function hit() {
  if (PL.cd > 0 || PL.dead) return; var st = stats(), n = 0;
  PL.combo = time - (PL.lastHit || -9) < 0.9 ? (PL.combo || 0) + 1 : 1; PL.lastHit = time; var c3 = PL.combo % 3 === 0, mu = (c3 ? st.combo3 || 1.7 : PL.combo % 3 === 2 ? 1.1 : 1) * brio();
  PL.cd = st.cd * (c3 ? 1.35 : 1); PL.hitT = 0.22; mira(cercano(3.2)); EFE.push({ k: 'tajo', x: PL.x, z: PL.z, a: PL.a, c: colB(), r: c3 ? 2 : 1.5, l: 0.2, m: 0.2 });
  FOE.forEach(function (f) {
    if (f.hp <= 0) return; var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz) || 1; if (d > 2.3) return;
    var crit = Math.random() < st.crit; pega(f, st.atk * (crit ? 1.8 : 1) * mu, crit || c3, dx / d, dz / d, c3 ? 1 : 0.6, (crit ? '!' : '') + (c3 ? ' COMBO' : '')); n++; if (f.wd > 0 && c3 && !f.boss) f.wd = 0;
  });
  if (n) gana(7 * (st.auraHit || 1) * n);
  else if (near && near.k === 'entrenar') act();
}
function colB() { return hexRGB(C.EL[C.eqB(S).el].c); }
function cura(n) { PL.hp = Math.min(PL.max, PL.hp + n); }
function poderEl() {
  var el = C.eqB(S).el, E = C.EL[el], st = stats(); if (PL.dead || PL.skCd > 0) return;
  var des = PL.des > 0; if (!des && PL.aura < E.cost) { float('AURA INSUFICIENTE', PL.x, 2.8, PL.z, 'r'); return; }
  if (!des) PL.aura -= E.cost; PL.skCd = E.cd * (des ? C.COM.desSk : 1); PL.hitT = 0.25; mira(cercano(7.5)); float(E.sk.toUpperCase(), PL.x, 3.1, PL.z, 'g');
  var dm = st.atk * E.x * st.skm * (des ? C.COM.desAtk : 1), fx = Math.sin(PL.a), fz = Math.cos(PL.a), c = colB(); chispas(PL.x, 1.2, PL.z, c, 24);
  function area(r, g) { EFE.push({ k: 'onda', x: PL.x, z: PL.z, c: c, r: r * 1.15, l: 0.5, m: 0.5 }); FOE.forEach(function (f) { if (f.hp <= 0) return; var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz) || 1; if (d < r) g(f, dx / d, dz / d, d); }); }
  if (el === 'fuego') EFE.push({ k: 'bola', x: PL.x + fx * 0.6, z: PL.z + fz * 0.6, vx: fx * 10.75, vz: fz * 10.75, dm: dm, c: c, l: 0.9, m: 0.9 });
  else if (el === 'agua') { cura(st.maxHp * 0.3); float('+30% VIDA', PL.x, 2.6, PL.z, 'g'); area(3.75, function (f, x, z) { pega(f, dm, false, x, z, 2); }); }
  else if (el === 'rayo') { PL.dashT = 0.18; PL.iT = 0.25; PL.dx = fx; PL.dz = fz; PL.dsp = 22.5; PL.rayo = dm; PL.rayH = []; }
  else if (el === 'tierra') { PL.shT = 4; area(2.9, function (f) { pega(f, dm, true, 0, 0, 0); f.kb = 0.7; f.cd += 0.7; }); }
  else if (el === 'viento') area(3.5, function (f, x, z, d) { pega(f, dm, true, -x, -z, Math.min(2.4, d * 0.7)); });
  else if (el === 'sombra') { var tot = 0; EFE.push({ k: 'tajo', x: PL.x, z: PL.z, a: PL.a, c: c, r: 2.8, l: 0.3, m: 0.3 }); area(2.8, function (f, x, z) { if (x * fx + z * fz > 0.5) tot += pega(f, dm, true, x, z, 1); }); cura(tot * 0.5); }
  else { cura(st.maxHp * 0.15); area(4, function (f) { pega(f, dm, true, 0, 0, 0); }); }
}
function esquiva(ex, ey) { /* deslizar la gema da la dirección en pantalla; se pasa al mundo según la cámara */
  if (ex || ey) PL.a = Math.atan2(Math.sin(CAM.yaw) * ey + Math.cos(CAM.yaw) * ex, Math.cos(CAM.yaw) * ey - Math.sin(CAM.yaw) * ex);
  if (PL.dead || PL.dashCd > 0 || PL.dashT > 0) return;
  var x = Math.sin(PL.a), z = Math.cos(PL.a); PL.dashT = 0.16; PL.dx = x; PL.dz = z; PL.dsp = 14; PL.iT = 0.22; PL.dashCd = 0.75; PL.rayo = 0; EFE.push({ k: 'estela', x: PL.x, z: PL.z, a: PL.a, c: [0.95, 0.91, 0.84], l: 0.25, m: 0.25 });
}
var EFE = [], AFTER = ['skCd', 'dashCd', 'iT', 'shT', 'conT', 'conCd', 'cx', 'des'];
PL.aura = 30; AFTER.concat('dashT', 'rayo').forEach(function (k) { PL[k] = 0; });
function combateStep(dt, st) {
  AFTER.forEach(function (k) { PL[k] = Math.max(0, PL[k] - dt); }); if (PL.des <= 0) PL.aura = Math.min(100, PL.aura + st.aura * 0.35 * dt); else if (Math.random() < 0.5) chispas(PL.x, 0.6, PL.z, colB(), 1);
  var cg = BRZ.carga(); if (cg > C.COM.carga0 && Math.random() < 0.5) chispas(PL.x, 1.2, PL.z, cg >= C.COM.carga1 ? [1, 1, 1] : colB(), 1); if (PL.lock) { cercano(1); if (PL.lock && !INP.x && !INP.y && PL.hitT <= 0) mira(PL.lock); } BRZ.auto();
  if (PL.dashT > 0 && !PL.dead) {
    PL.dashT -= dt; var px = PL.x, pz = PL.z, n = Math.ceil(PL.dsp * dt / 0.3), i; for (i = 0; i < n; i++) { PL.x += PL.dx * PL.dsp * dt / n; PL.z += PL.dz * PL.dsp * dt / n; collide(); } cerrojo(px, pz);
    if (PL.rayo) FOE.forEach(function (f) { if (f.hp > 0 && PL.rayH.indexOf(f) < 0 && Math.hypot(f.x - PL.x, f.z - PL.z) < 1.5) { PL.rayH.push(f); pega(f, PL.rayo, true, PL.dx, PL.dz, 0.5); } });
    if (PL.dashT <= 0) { PL.dashT = 0; PL.rayo = 0; }
  }
  EFE = EFE.filter(function (e) {
    e.l -= dt; if (e.k !== 'bola') return e.l > 0;
    e.x += e.vx * dt; e.z += e.vz * dt; chispas(e.x, 1.1, e.z, e.c, 1); var g = FOE.some(function (f) { return f.hp > 0 && Math.hypot(f.x - e.x, f.z - e.z) < 0.9; }); if (!g && e.l > 0) return true;
    chispas(e.x, 1.1, e.z, e.c, 26); EFE_N.push({ k: 'onda', x: e.x, z: e.z, c: e.c, r: 1.8, l: 0.35, m: 0.35 });
    FOE.forEach(function (f) { var dx = f.x - e.x, dz = f.z - e.z, d = Math.hypot(dx, dz) || 1; if (d < 1.75) pega(f, e.dm, true, dx / d, dz / d, 0.5); }); return false;
  }).concat(EFE_N); EFE_N = [];
}
var EFE_N = [];
function efectos3() {
  EFE.forEach(function (e) {
    var k = 1 - e.l / e.m;
    if (e.k === 'onda') { var r = e.r * (0.25 + 0.75 * Math.sqrt(k)), h = 1.6 * (1 - k) + 0.05; part('aro', e.x, 0.14, e.z, r, h, r, 0, e.c, 1); part('aro', e.x, 0.12, e.z, r * 0.8, h * 0.6, r * 0.8, 0, [1, 1, 1], 1); }
    else if (e.k === 'tajo') part('tajo', PL.x, 1.15, PL.z, e.r, 1, e.r, e.a + 0.9 - k * 1.8, e.c, 1);
    else if (e.k === 'bola') { part('esf', e.x, 0.85, e.z, 0.4, 0.55, 0.4, time * 9, e.c, 1); part('cono', e.x - e.vx * 0.05, 0.95, e.z - e.vz * 0.05, 0.24, 0.3, 0.24, time * 6, [1, 0.8, 0.3], 1); }
    else for (var i = 0; i < 3; i++) part('caja', e.x + Math.cos(e.a) * (i - 1) * 0.4 + Math.sin(e.a) * k * 1.6, 0.5 + i * 0.4, e.z - Math.sin(e.a) * (i - 1) * 0.4 + Math.cos(e.a) * k * 1.6, 0.05, 0.05, 1.5 * (1 - k), e.a, e.c, 1);
  });
  if (PL.shT > 0) for (var j = 0; j < 5; j++) { var q = time * 2 + j * 1.2566; part('pira', PL.x + Math.cos(q) * 1.1, 0.4 + Math.sin(time * 3 + j) * 0.12, PL.z + Math.sin(q) * 1.1, 0.35, 0.6, 0.35, q, [0.82, 0.54, 0.24], 0); }
}
function herido(dm, f) { /* todo daño pasa por aquí: esquiva, escudo y dificultad */
  if (PL.dead) return false; if (PL.conT > 0) { contraOk(f); return false; } if (PL.iT > 0) { if (PL.dashT > 0 || PL.dashCd > 0.5) float('¡ESQUIVA!', PL.x, 2.6, PL.z, 'g'); return false; }
  dm *= (PL.shT > 0 ? 0.4 : 1) * dif()[0]; PL.hp -= dm; PL.iT = 0.35; chispas(PL.x, 1.3, PL.z, [0.9, 0.15, 0.18], 8); float('-' + C.fmt(dm), PL.x, 2.4, PL.z, 'r');
  if (!S.tips.esq3) { S.tips.esq3 = 1; toast('El rojo avisa un golpe. ESQUIVA para que nada te toque, o toca CONTRA justo antes del golpe.'); } return true;
}
var ARENA = { pelea: 'eco', bosque: 'sombra' }, ARENAS = W.ESTACIONES.filter(function (e) { return ARENA[e.k]; });
var BAG = { o: 0, ch: 0, gem: 0, n: 0 }, CT = W.COFRES.map(function () { return 0; }), enBosque = false;
function spawnFoes(dt) {
  FOE = FOE.filter(function (f) { return f.hp > 0 || (f.die -= dt) > 0; });
  ARENAS.forEach(function (A) {
    var t = ARENA[A.k], inside = Math.hypot(PL.x - A.x, PL.z - A.z) < A.r + 5;
    if (!inside) { FOE = FOE.filter(function (f) { return f.ar !== A.id || f.hp <= 0; }); return; }
    var vivos = FOE.filter(function (f) { return f.ar === A.id && f.hp > 0; }).length;
    if (vivos < (t === 'eco' ? 3 : 2) && Math.random() < dt * (t === 'eco' ? 0.8 : 0.3)) {
      var eP = C.ringPower(S, t === 'eco' ? 0 : 1), fs = C.foeStats(t, eP, 'sombra'), ang = Math.random() * 6.28;
      FOE.push({ t: t, ar: A.id, x: A.x + Math.cos(ang) * (A.r - 1), z: A.z + Math.sin(ang) * (A.r - 1), hp: Math.max(fs.hp, 1), max: Math.max(fs.hp, 1), dmg: fs.dmg, sp: C.FOES[t].sp / 40, eP: eP, cd: 1.5, die: 0.6, kb: 0, a: 0 });
    }
  });
}
function bolsa(dt) {
  CT = CT.map(function (c) { return Math.max(0, c - dt); });
  var B = W.ZONAS.filter(function (z) { return z.id === 'bosque'; })[0], dentro = Math.hypot(PL.x - B.x, PL.z - B.z) < B.r + 1;
  if (enBosque && !dentro && BAG.n && !PL.dead) { C.bankBag(S, BAG); toast('¡Saliste con vida! +● ' + C.fmt(BAG.o) + ' +✧' + BAG.ch + (BAG.gem ? ' +◆' + BAG.gem : '') + ' · ' + BAG.n + ' cofre(s)'); BAG = { o: 0, ch: 0, gem: 0, n: 0 }; save(); }
  enBosque = dentro;
}
function soltarBolsa(why) { if (!BAG.n) return; toast(why + ': se te cayó la bolsa (● ' + C.fmt(BAG.o) + ')', true); BAG = { o: 0, ch: 0, gem: 0, n: 0 }; }
function golpeRival(f, st) { return herido(f.dmg * (1 - st.def) * (f.el ? C.afin(f.el, C.eqB(S).el) : 1), f); }
function foes(dt) {
  var st = stats();
  FOE.forEach(function (f) {
    if (f.hp <= 0 || (f.duel && TR && TR.cd > 0)) return; var dx = PL.x - f.x, dz = PL.z - f.z, d = Math.hypot(dx, dz); f.a = Math.atan2(dx, dz); f.cd -= dt; f.kb = Math.max(0, f.kb - dt);
    if (f.wd > 0) { if ((f.wd -= dt) <= 0) { f.wd = 0; f.cd = C.FOES[f.t].cd; if (d <= 1.7 && !PL.dead) golpeRival(f, st); else float('¡FALLÓ!', f.x, 2.4, f.z, 'g'); } }
    else if (d > 1.3 && !f.kb) { f.x += dx / d * f.sp * dt; f.z += dz / d * f.sp * dt; }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead && f.t === 'sombra') { f.cd = 2.5; soltarBolsa('Una Sombra te asustó'); PL.x -= dx / (d || 1) * -2.2; PL.z -= dz / (d || 1) * -2.2; collide(); }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead) { f.wd = C.FOES[f.t].wind; }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead) {
      f.cd = C.FOES[f.t].cd; golpeRival(f, st);
      if (PL.hp <= 0 && !TR) { PL.dead = 1.5; S.cnt.deaths++; soltarBolsa('Caíste en el Bosque'); toast('Caíste. Vuelves a la Plaza sin perder nada.', true); }
    }
  });
}

/* ---------------- entrada ---------------- */
addEventListener('keydown', function (e) {
  var k = e.key.toLowerCase(); INP.k[k] = 1;
  if (DLG && (k === 'e' || k === 'enter' || k === ' ')) { dlgNext(); e.preventDefault(); return; }
  if ((k === 'e' || k === 'enter') && near && near.k === 'pesca') { if (!e.repeat) pescaAct(true); return; }
  if (k === 'escape' && PAN && MENU[PAN.n]) { closePan(); return; } if (k === 'm' && !DLG) { if (PAN && MENU[PAN.n]) closePan(); else if (!PAN) openPan('mision'); return; }
  if (busy()) return;
  if (BRZ.tecla(k, 1, e.repeat) && k === ' ') e.preventDefault(); if (k === 'e' || k === 'enter') act(); if (k === 'q') CAM.yaw += 0.4;
  if (k === '+' || k === '=') CAM.tz = Math.min(1, CAM.tz + 0.15); if (k === '-') CAM.tz = Math.max(0, CAM.tz - 0.15);
});
addEventListener('keyup', function (e) { var k = e.key.toLowerCase(); INP.k[k] = 0; BRZ.tecla(k, 0); if (PZ && (k === 'e' || k === 'enter')) pescaAct(false); });
var PTR = {}, joyId = null, joy0 = null, pinch = 0;
cv.addEventListener('pointerdown', function (e) {
  cv.setPointerCapture(e.pointerId); PTR[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (e.pointerType !== 'mouse' && joyId === null && (S && S.cfg.zurdo ? e.clientX > innerWidth * 0.55 : e.clientX < innerWidth * 0.45) && e.clientY > innerHeight * 0.4) { joyId = e.pointerId; joy0 = { x: e.clientX, y: e.clientY }; }
});
cv.addEventListener('pointermove', function (e) {
  var p = PTR[e.pointerId]; if (!p) return;
  if (e.pointerId === joyId) { var dx = e.clientX - joy0.x, dy = e.clientY - joy0.y, l = Math.hypot(dx, dy), m = Math.min(l, 50) / (l || 1); INP.x = dx * m / 50; INP.y = -dy * m / 50; $('joy').firstChild.style.transform = 'translate(' + dx * m + 'px,' + dy * m + 'px)'; }
  else {
    var ids = Object.keys(PTR).filter(function (k) { return +k !== joyId; });
    if (ids.length >= 2) { var a = PTR[ids[0]], b = PTR[ids[1]], d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; var d1 = Math.hypot(PTR[ids[0]].x - PTR[ids[1]].x, PTR[ids[0]].y - PTR[ids[1]].y); CAM.tz = C.clamp(CAM.tz + (d1 - d0) / 300, 0, 1); return; }
    CAM.yaw -= (e.clientX - p.x) * 0.008; CAM.tz = C.clamp(CAM.tz + (e.clientY - p.y) * 0.002, 0, 1);
  }
  p.x = e.clientX; p.y = e.clientY;
});
function up(e) { delete PTR[e.pointerId]; if (e.pointerId === joyId) { joyId = null; INP.x = INP.y = 0; $('joy').firstChild.style.transform = ''; } }
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', function (e) { CAM.tz = C.clamp(CAM.tz - e.deltaY * 0.0012, 0, 1); e.preventDefault(); }, { passive: false });
$('bAct').addEventListener('pointerdown', function () { pescaAct(true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { $('bAct').addEventListener(t, function () { if (PZ) pescaAct(false); }); });
BRZ.usar({
  cfg: function () { return S && S.cfg; }, listo: function () { return !!S && running && !busy() && !PL.dead; }, toca: function () { }, aviso: function (t) { if (S) toast(t); },
  golpe: function () { hit(); }, suelta: function (t) { golpeCargado(t); }, esquiva: function (x, y) { esquiva(x, y); }, contra: contra, poder: function () { poderEl(); }, fija: fijar, despierta: despierta,
  accion: function () { if (DLG) dlgNext(); else if (near && near.k === 'pesca') { pescaAct(true); setTimeout(function () { pescaAct(false); }, 120); } else act(); }, menu: function () { if (PAN) closePan(); else if (!busy()) openPan('mision'); }, mueve: function (x, y) { INP.x = x; INP.y = -y; }
});
$('bAct').addEventListener('click', act); $('bBuy').addEventListener('click', buy);
$('bZin').addEventListener('click', function () { CAM.tz = Math.min(1, CAM.tz + 0.2); }); $('bZout').addEventListener('click', function () { CAM.tz = Math.max(0, CAM.tz - 0.2); });
$('msg').addEventListener('click', function (e) { if (e.target.tagName !== 'A') $('msg').hidden = true; });
document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
addEventListener('pagehide', save);

/* ---------------- historia, Crónicas y Armario (las mismas reglas de core.js; todo el texto entra con textContent o esc) ---------------- */
var DLG = null, PAN = null, CRW = 20, chkT = 0, QUIET = false;
var ENDS = {
  compartir: [['nima', 'Rompiste el Brazalete del Origen. Su luz volvió a cada persona de Ánima.'], ['vant', '…Gracias. Por primera vez en años no me siento vacío.'], ['nar', 'FIN · CORAZÓN DE ÁNIMA. El mundo sigue. Tú también.']],
  corona: [['nima', 'Te quedaste con el Brazalete del Origen. Tu poder es inmenso.'], ['vant', 'Ahora lo entiendes. Aquí arriba se está muy solo.'], ['nar', 'FIN · EL NUEVO ANFITRIÓN. Tu historia sigue: la grandeza también se mide en lo que compartes.']]
};
function busy() { return !!(DLG || PAN); }
function dialog(lines, cb) {
  if (!lines || !lines.length) { if (cb) cb(); return; }
  if (DLG) { var p = DLG.cb; DLG.q = DLG.q.concat(lines); DLG.cb = function () { if (p) p(); if (cb) cb(); }; return; }
  DLG = { q: lines, i: 0, cb: cb }; showL();
}
function showL() {
  var l = DLG.q[DLG.i], w = l[0], N = C.NPC[w], dp = $('dlg').querySelector('.dp');
  $('dW').textContent = w === 'nar' ? '' : w === 'yo' ? S.name : N ? N.n : ''; $('dT').textContent = String(l[1]).replace(/\{n\}/g, S.name);
  dp.style.setProperty('--npc', N ? N.c : '#f0b429'); $('dlg').hidden = false; $('msg').hidden = true;
}
function dlgNext() { if (!DLG) return; if (++DLG.i < DLG.q.length) { showL(); return; } $('dlg').hidden = true; var cb = DLG.cb; DLG = null; if (cb) cb(); }
function rewardText(r) { var a = []; if (r.oro) a.push('+' + C.fmt(r.oro) + ' oro'); if (r.gemas) a.push('+' + r.gemas + ' gemas'); if (r.chispas) a.push('+' + r.chispas + ' chispas'); return a.join(' · '); }
function questBox() {
  var st = C.STORY[S.story.i], o = C.stepObj(S), u = S.cron.cur, pr, A, T, H;
  if ((!o || o.k === 'none') && u) { pr = C.cronProg(S); A = 'CRÓNICA Nº ' + (S.cron.n + 1) + ' · CAPÍTULO ' + (u.c + 1) + '/3'; T = C.HILOI[u.h].t; H = C.cronHint(S); }
  else { pr = C.stepProg(S); A = (st.act <= 5 ? 'ACTO ' + ['I', 'II', 'III', 'IV', 'V'][st.act - 1] : 'EPÍLOGO') + ' · MISIÓN ' + (S.story.i + 1); T = st.t; H = C.stepHint(S); }
  $('qA').textContent = A; $('qT').textContent = T; $('qH').textContent = H + (pr[1] > 1 ? ' · ' + C.fmt(pr[0]) + '/' + C.fmt(pr[1]) : '');
  $('qP').style.width = Math.min(100, pr[0] / pr[1] * 100) + '%'; $('qc').hidden = !!TR; META = VISITA ? null : meta();
}
/* minimapa: la isla vista desde arriba, tus zonas abiertas, a dónde ir y hacia dónde miras */
var SEM3 = null;
function mapa3() {
  document.body.classList.toggle('torneo', !!TR); if (TR) return;
  var c = $('map3'), g = c.getContext('2d'), k = 88 / (W.ISLA.r + 6); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 176, 176); g.translate(88, 88); g.lineWidth = 4; g.strokeStyle = '#0b0b0f';
  function ro(x, z, r, c2) { g.beginPath(); g.arc(x * k, z * k, r, 0, 6.3); g.fillStyle = c2; g.fill(); g.stroke(); }
  ro(0, 0, W.ISLA.r * k, '#7fb24a'); W.ZONAS.forEach(function (Z) { ro(Z.x, Z.z, Z.r * k, zonaAbierta(Z.id) ? Z.c : '#4a4654'); });
  if (META) { var p = 9 + Math.sin(Date.now() / 160) * 2; ro(META.x, META.z, p, '#e0262f'); g.beginPath(); g.arc(META.x * k, META.z * k, p + 5, 0, 6.3); g.strokeStyle = '#ffd23a'; g.stroke(); }
  if (SEM3) { var sm = SEM3.meta(); if (sm) { ro(sm.x, sm.z, 8 + Math.sin(Date.now() / 110) * 2, '#39c8ff'); } }
  g.translate(PL.x * k, PL.z * k); g.rotate(-PL.a); g.beginPath(); g.moveTo(0, 16); g.lineTo(-11, -10); g.lineTo(0, -4); g.lineTo(11, -10); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#0b0b0f'; g.lineJoin = 'round'; g.fill(); g.stroke();
}
function calma() { return !TR && !FOE.some(function (f) { return f.hp > 0 && Math.hypot(f.x - PL.x, f.z - PL.z) < 6; }); }
function storyCheck() {
  if (busy() || VISITA || QUIET) return;
  if (!calma() || RU.tic()) return;
  avisoSecundarias();
  var st = C.STORY[S.story.i];
  if (S.story.seen !== st.id) { S.story.seen = st.id; var i = C.stepDialog(S, 'i'); if (i) { dialog(i, questBox); return; } }
  var dp = C.decPend(S); if (dp) { openPan('ruDec', dp); return; }
  if (C.stepDone(S)) {
    var e = C.stepDialog(S, 'e'), fin = function () { var r = st.r || {}; C.advance(S); toast('¡MISIÓN COMPLETA! ' + st.t + (rewardText(r) ? ' · ' + rewardText(r) : '')); save(); questBox(); RU.aplicar(); if (C.STORY[S.story.i].id === 'c6') openPan('choice'); };
    if (e) dialog(e, fin); else fin(); return;
  }
  cronCheck();
}
function cronCheck() {
  var u = S.cron.cur;
  if (!u) {
    if (!C.cronOpen(S) || time < CRW) return;
    C.tempSync(S, Date.now()); u = C.cronNew(S); if (!u) return;
    toast('📜 NUEVA CRÓNICA · ' + C.HILOI[u.h].t); dialog(C.cronText(S), function () { save(); questBox(); }); return;
  }
  if (!C.cronDone(S)) return;
  if (u.c < 2) { C.cronStep(S); toast('¡CAPÍTULO COMPLETO! ' + C.HILOI[u.h].t + ' · ' + u.c + '/3'); dialog(C.cronText(S), function () { save(); questBox(); }); return; }
  openPan('cronFin');
}
/* hablar con un NPC: primero la historia; si no, su frase del mundo */
function talk(key) {
  var o = C.stepObj(S);
  if (VISITA || !o) return false;
  if (o.k === 'talk' && C.who(S, o.who) === key) { dialog(C.stepDialog(S, 'd') || [[key, '…']], function () { C.ev(S, 'talk', { who: key }); save(); storyCheck(); }); return true; }
  if (o.k === 'give' && C.who(S, o.who) === key) {
    if (S.oro >= o.oro) dialog(C.stepDialog(S, 'd'), function () { S.oro -= o.oro; C.ev(S, 'give', { who: key }); toast('Diste ' + o.oro + ' de oro a ' + C.NPC[key].n); save(); storyCheck(); });
    else dialog([[key, 'Necesito ' + o.oro + ' de oro para reconstruir mi taller… Si algún día puedes, te lo agradecería.']]);
    return true;
  }
  if (o.k === 'choice' && key === 'nima') { openPan('choice'); return true; }
  return false;
}
/* paneles: la misión, las Crónicas y el Armario */
var MEMN = { b: 'bondad', v: 'valor', i: 'ingenio' };
function bt(a, v, txt, cls, dis) { return '<button class="btn ' + (cls || 'blk') + '" data-a="' + a + '" data-v="' + esc(v) + '"' + (dis ? ' disabled' : '') + '>' + txt + '</button>'; }
function tabs(on) { return '<div class="tabs">' + [['mision', 'Misión'], ['cron', 'Crónicas'], ['tablon', 'Tablón'], ['rank', 'Ranking'], ['armario', 'Armario'], ['tienda', 'Tienda'], ['ajus', 'Ajustes']].map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '"' + (t[0] === on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + bt('close', '', 'Volver', 'red') + '</div>'; }
var PANS = {
  mision: function () {
    var st = C.STORY[S.story.i], h = '<span class="k">' + esc(S.title || 'Sin título') + ' · ⚡ ' + C.fmt(C.poder(S)) + ' · ◆ ' + S.gemas + '</span><h2>' + esc(S.name) + '</h2>';
    h += '<div class="vin"><b>' + esc($('qA').textContent) + '</b><br>' + esc($('qT').textContent) + '<br>' + esc($('qH').textContent) + '</div>';
    if (st.o && st.o.k === 'none') h += '<p>Tu historia principal terminó. Ahora Ánima te escribe Crónicas nuevas con lo que haces.</p>';
    return h + RU.salta() + (VISITA ? '' : '<p><a class="btn" href="../index.html?tira=1">La Tira: tu héroe en miniatura</a></p>') + PANS.secundarias() + '<p>Maestra Ren (Dojo): equipo y estilos. Don Tobías (Forja): brazaletes. Capitana Sol (Plaza): clanes. Abuela Rosa (Huertos): la granja. Tu casa está en Villa Serena. Todo lo que ganas aquí vale en el 2D.</p>';
  },
  cron: function () {
    var c = S.cron, tp = C.TEMPI[c.temp] || C.tempOf(Date.now()), u = c.cur, m = c.mem, h = '<span class="k">TEMPORADA ' + tp.ic + ' ' + esc(tp.n.toUpperCase()) + ' · ' + c.sel + ' SELLOS</span><h2>Crónicas</h2>';
    if (!C.cronOpen(S)) return h + '<p>Se abren cuando el Heraldo te invita al Torneo Mundial (Acto I). Son historias que nacen de lo que haces y nunca se acaban.</p>';
    h += '<p>' + esc(tp.d) + '</p>';
    if (u) { var p = C.cronProg(S); h += '<div class="vin"><b>Nº ' + (c.n + 1) + ' · ' + esc(C.HILOI[u.h].t) + ' · capítulo ' + (u.c + 1) + '/3</b><br>' + esc(C.NPC[u.w].n) + ' te pidió ayuda.<br>' + esc(C.cronHint(S)) + ' · ' + p[0] + '/' + p[1] + '</div>'; }
    else h += '<p>Pronto alguien te buscará con una historia nueva.</p>';
    h += '<p><b>Ánima te conoce por:</b> 💛 bondad ' + m.b + ' · 🔥 valor ' + m.v + ' · 🧠 ingenio ' + m.i + '<br><b>Tu rival:</b> ' + (c.nem >= 0 ? esc(S.bots[c.nem].n) + ' (te recuerda)' : 'ninguno… por ahora') + '</p><span class="k">TUS ANALES</span>';
    if (!c.an.length) h += '<p>Aquí quedará escrita tu historia: la que nadie escribió antes que tú.</p>';
    c.an.forEach(function (e) { h += '<div class="vin"><b>Nº ' + e.t + '</b> · ' + esc(C.cronAnal(S, e)) + '</div>'; });
    return h;
  },
  armario: function () {
    var h = '<span class="k">COSMÉTICOS · NUNCA DAN PODER · ◆ ' + S.gemas + '</span><h2>Armario</h2>';
    C.VISK.forEach(function (cat) {
      h += '<p class="k">' + CAT[cat].toUpperCase() + (S.vis[cat] ? ' ' + bt('vis', cat + ':', 'Quitar', 'blk') : '') + '</p>';
      C.COSM.forEach(function (c) {
        if (c.cat !== cat) return; var own = C.cosmOwned(S, c.id), on = S.vis[cat] === c.id;
        var how = c.g ? c.g + ' ◆' : c.ach ? 'Logro «' + C.ACHI[c.ach].t + '»' : 'Temporada ' + C.TEMPI[c.t].n + ' · ' + c.s + ' sellos';
        h += '<div class="it"><span class="sw" style="background:' + (c.c || 'conic-gradient(#e0262f,#f0b429,#2fb8ff,#a42cff,#e0262f)') + '"></span><span class="tx"><b>' + esc(c.n) + '</b>' + esc(how) + '</span>' +
          (on ? '<span class="tag">Puesto</span>' : own ? bt('vis', cat + ':' + c.id, 'Ponerme', 'tea') : c.g ? bt('cosm', c.id, c.g + ' ◆', 'gold', S.gemas < c.g || VISITA) : '<span class="tag">🔒</span>') + '</div>';
      });
    });
    return h;
  },
  cronFin: function () {
    var u = S.cron.cur, hl = C.HILOI[u.h], t = C.cronText(S);
    return '<span class="k">CRÓNICA Nº ' + (S.cron.n + 1) + ' · TÚ DECIDES</span><h2>' + esc(hl.t) + '</h2><p>' + esc(t[t.length - 1][1]) + '</p>' +
      C.cronOpts(S).map(function (o, i) { return '<button class="opt' + (i ? ' b' : '') + '" data-a="cronOpt" data-v="' + i + '">' + esc(o) + '<small>Ánima recordará tu ' + MEMN[hl.op[i].m] + '</small></button>'; }).join('');
  },
  cronRes: function (r) {
    var h = '<span class="k">ANALES DE ÁNIMA · Nº ' + r.e.t + '</span><h2>Queda escrito</h2><div class="vin">' + esc(C.cronAnal(S, r.e)) + '</div><p>+8 ◆ · +3 chispas · oro · 1 sello de temporada</p>';
    r.got.forEach(function (id) { h += '<p><b>🎁 ¡Premio de temporada! ' + esc(C.COSMI[id].n) + '</b> · póntelo en el Armario.</p>'; });
    return h + bt('cronOk', '', 'Seguir', 'red');
  },
  choice: function () {
    return '<span class="k">ACTO III · LA DECISIÓN</span><h2>El Brazalete del Origen</h2><p>Tienes en tus manos el poder de miles. Nima te mira en silencio.</p>' +
      '<button class="opt" data-a="choose" data-v="compartir">Romperlo y devolver el poder<small>Ánima entera se fortalece. Tú ganas un gran Legado.</small></button>' +
      '<button class="opt b" data-a="choose" data-v="corona">Quedártelo<small>Brazalete de Origen ×4.5 para ti. Te conviertes en el nuevo Anfitrión.</small></button>';
  }
};
var MENU = { ajus: 1, ruta: 1, novela: 1, coop: 1, mision: 1, cron: 1, armario: 1, tablon: 1, tienda: 1, rank: 1 };
function openPan(n, a) { PAN = { n: n, a: a }; $('pan').hidden = false; renderPan(); }
function renderPan() { if (!PAN) return; $('pc').innerHTML = (MENU[PAN.n] ? tabs(PAN.n) : '') + PANS[PAN.n](PAN.a); }
function closePan() { PAN = null; $('pan').hidden = true; questBox(); }
PANS.ajus = function () {
  function op(t, k, l, v) { return '<p class="k">' + t + '</p><div class="row">' + l.map(function (o) { return bt(k, o[0], o[1], String(v) === String(o[0]) ? 'gold' : 'blk'); }).join('') + '</div>'; }
  return '<span class="k">AJUSTES</span><h2>Imagen</h2>' + op('CALIDAD DE LUZ', 'grafQ', [['auto', 'Automática'], [0, 'Ligera'], [1, 'Media'], [2, 'Alta']], GRAF.q) +
    '<p>Ligera: dibujo directo, para cualquier equipo. Media: sombras suaves, cielo y brillo. Alta: además reflejos en el agua, haces de luz y niebla.</p>' + op('HORA DEL MUNDO', 'grafH', [['ciclo', 'Día y noche'], ['dia', 'Siempre de día'], ['tarde', 'Atardecer'], ['noche', 'Noche']], GRAF.h) +
    '<h2>El Brazalete (controles)</h2>' + op('TAMAÑO', 'cfg3', [['ctT:0', 'Pequeño'], ['ctT:1', 'Normal'], ['ctT:2', 'Grande']], 'ctT:' + S.cfg.ctT) + op('TRANSPARENCIA', 'cfg3', [['ctO:0', 'Mucha'], ['ctO:1', 'Poca'], ['ctO:2', 'Nada']], 'ctO:' + S.cfg.ctO) + op('MANO', 'cfg3', [['zurdo:0', 'Diestro'], ['zurdo:1', 'Zurdo']], 'zurdo:' + S.cfg.zurdo) + op('AL MANTENER LA GEMA', 'cfg3', [['auto:0', 'Cargar el golpe'], ['auto:1', 'Golpear sin parar']], 'auto:' + S.cfg.auto) +
    '<p>Gema: toca, mantén o desliza. Teclas: J golpe, L esquiva, F contra, K poder, C fijar, R despertar. Con mando: □/X, ✕/A, ○/B, △/Y, R1 y L2 + R2.</p><h2>Estilo</h2>' + op('ESTILO', 'cfg3', [['px:0', 'Cómic'], ['px:1', 'Píxel']], 'px:' + (S.cfg.px ? 1 : 0)) + op('MODO CALMA (SIN DESTELLOS NI DESENFOQUE)', 'cfg3', [['calm:0', 'No'], ['calm:1', 'Sí']], 'calm:' + (S.cfg.calm ? 1 : 0)) +
    '<h2>Dificultad</h2><div class="row">' + ['Relajado', 'Normal', 'Desafío'].map(function (n, i) { return bt('cfg3', 'dif:' + i, n, S.cfg.dif === i ? 'gold' : 'blk'); }).join('') + '</div>' +
    (VISITA ? '' : '<h2>Tu partida</h2><p>Se guarda sola en este dispositivo. Descarga una copia de vez en cuando.</p>' + bt('exp3', '', 'Exportar partida', 'red'));
};
var ACTS = {
  grafQ: function (v) { GRAF.q = v; GRAF.a = 0; QUAL = 1; LENTO = 0; grafSave(); draw(); finDibujo(); if (+v && !LUX) toast('Este equipo no puede con esa calidad: sigue la ligera', true); renderPan(); },
  exp3: function () { save(); RU.bajar('brazaletes-' + S.name.replace(/[^\p{L}\p{N}]+/gu, '') + '.json', C.serialize(S), 'application/json'); toast('Partida exportada'); },
  grafH: function (v) { GRAF.h = v; grafSave(); renderPan(); },
  cfg3: function (v) { v = v.split(':'); if (!/^(px|calm|dif|ctT|ctO|zurdo|auto)$/.test(v[0])) return; S.cfg[v[0]] = v[1] | 0; document.body.classList.toggle('calm', !!S.cfg.calm); BRZ.aplica(); save(); renderPan(); },
  tab: function (v) { if (MENU[v]) openPan(v); }, close: closePan,
  vis: function (v) { var p = v.split(':'); if (C.visSet(S, p[0], p[1] || '')) save(); renderPan(); },
  cosm: function (v) { var r = C.cosmBuy(S, v); toast(r === 'ok' ? '¡Es tuyo! Ya lo llevas puesto' : r === 'falta' ? 'Gemas insuficientes' : 'No disponible', r !== 'ok'); if (r === 'ok') save(); renderPan(); },
  cronOpt: function (v) { var r = C.cronFinish(S, +v); if (!r) { closePan(); return; } save(); openPan('cronRes', r); },
  cronOk: function () { closePan(); CRW = time + 45; },
  choose: function (v) { closePan(); C.choose(S, v); save(); dialog(ENDS[S.ending], function () { toast('FIN · ' + S.title); questBox(); }); }
};
$('pc').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && !b.disabled && ACTS[b.dataset.a]) ACTS[b.dataset.a](b.dataset.v || ''); });
$('dlg').addEventListener('pointerdown', function (e) { e.preventDefault(); dlgNext(); });
$('bMenu').addEventListener('click', function () { if (!busy()) openPan('mision'); });
$('qc').addEventListener('click', function () { if (!busy()) openPan(S.cron.cur && C.stepObj(S).k === 'none' ? 'cron' : 'mision'); });
/* cosméticos visibles: capa, aura y rastro (los mismos del 2D) */
var RASTRO = [];
function visRGB(cat) { var c = C.visColor(S, cat); return c === 'el' ? hexRGB(C.EL[C.eqB(S).el].c) : c ? hexRGB(c) : null; }
function cosmeticos(dt) {
  var ca = visRGB('capa'), au = visRGB('aura'), ra = visRGB('rastro'), a = PL.a, fx = Math.sin(a), fz = Math.cos(a), sw = Math.sin(PL.walk) * 0.05;
  if (ca) capa3(PL.x, PL.z, a, ca, Math.abs(sw) * 4 + Math.sin(time * 2) * 0.04);
  if (au) for (var i = 0; i < 4; i++) { var t = time * 2 + i * 1.5708; gema3(PL.x + Math.cos(t) * 0.95, 0.6 + 0.9 * ((i & 1) + Math.sin(time * 3 + i)) * 0.5, PL.z + Math.sin(t) * 0.95, au, 0.45); }
  if (ra && PL.walk !== RASTRO.w) { RASTRO.w = PL.walk; if (!RASTRO.length || Math.hypot(RASTRO[0].x - PL.x, RASTRO[0].z - PL.z) > 0.5) RASTRO.unshift({ x: PL.x, z: PL.z, l: 1 }); }
  RASTRO.forEach(function (r) { r.l -= dt * 1.6; if (ra && r.l > 0) part('caja', r.x, 0.08, r.z, 0.32 * r.l, 0.05, 0.32 * r.l, r.l * 3, ra, 1); });
  while (RASTRO.length && RASTRO[RASTRO.length - 1].l <= 0) RASTRO.pop();
}

/* ---------------- Torneo Mundial en 3D: la Noche, el Cerco y los duelos (makeField, nightOrder, aliveAt, duelP, rankLoss y applyTour de core.js) ---------------- */
var TR = null, COL = { x: 0, z: -40, r: 12 }, RONDAS = ['DIECISEISAVOS', 'OCTAVOS', 'CUARTOS DE FINAL', 'SEMIFINAL', 'GRAN FINAL'];
function rnd(a, b) { return a + Math.random() * (b - a); }
function sitio(lejos, r) { for (var k = 0; k < 30; k++) { var a = rnd(0, 6.283), d = rnd(2, r || COL.r), x = COL.x + Math.cos(a) * d, z = COL.z + Math.sin(a) * d; if (Math.hypot(x - PL.x, z - PL.z) >= (lejos || 0)) return { x: x, z: z }; } return { x: COL.x, z: COL.z + 6 }; }
function tb(t) { $('tb').textContent = t; $('tb').hidden = !t; }
function tourStart(lg) {
  var L = C.league(lg);
  if (!C.leagueOpen(S, L.id)) { toast('Necesitas ' + C.fmt(L.req) + ' de Poder para la ' + L.n, true); return; }
  TR = { L: L, field: C.makeField(S, Math.random, L.id), P: Math.max(C.poder(S), C.TOUR.req) * L.pw, ph: 'night', go: 0, t: 0, out: 0, round: 0, buf: { atk: 1, hp: 1 }, fuel: 100, shT: 0, pendT: 0, ll: [], sh: [], bots: [], feed: '' };
  TR.order = C.nightOrder(TR.field, TR.P, Math.random); C.setPend(S, 100); save();
  FOE = []; BAG = { o: 0, ch: 0, gem: 0, n: 0 }; PL.x = COL.x; PL.z = COL.z + 8; PL.hp = stats().maxHp; CAM.tz = Math.max(CAM.tz, 0.75);
  for (var i = 0; i < 6; i++) TR.ll.push(sitio(3));
  TR.order.slice(TR.order.length - 9).forEach(function (fi) { var p = sitio(3); TR.bots.push({ fi: fi, x: p.x, z: p.z, tx: p.x, tz: p.z, t: 0, a: 0, w: 0 }); });
  openPan('cine', { t: 'LA NOCHE DEL ECLIPSE', s: L.ic + ' ' + L.n + ' · Fase 1 de 3 · Sobrevive ' + L.night + ' segundos. Tu luz congela a las Sombras: mírales de frente y recoge llamas para que no se apague.', cb: function () { TR.go = 1; } });
}
function caer(n) {
  while (99 - TR.out > n && TR.out < TR.order.length) { var fi = TR.order[TR.out++]; TR.feed = '✖ ' + TR.field[fi].n + (TR.ph === 'night' ? ' cayó en la oscuridad' : ' quedó fuera del cerco'); TR.bots = TR.bots.filter(function (b) { return b.fi !== fi; }); }
  if ((TR.pendT -= DT) <= 0) { TR.pendT = 1; C.setPend(S, 99 - TR.out + 1); }
}
function luzR() { return (60 + TR.fuel * 1.1) / 40; }
function iluminada(e) {
  var dx = e.x - PL.x, dz = e.z - PL.z, d = Math.hypot(dx, dz); if (d < luzR() * 0.85) return true;
  if (TR.fuel <= 0 || d > 6.75) return false; return (dx * Math.sin(PL.a) + dz * Math.cos(PL.a)) / (d || 1) > Math.cos(0.5);
}
function vagar(dt) { TR.bots.forEach(function (b) { if ((b.t -= dt) <= 0) { var p = sitio(0, TR.ph === 'cerco' ? cercoR() * 0.8 : COL.r); b.tx = p.x; b.tz = p.z; b.t = rnd(2, 5); } var dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz); if (d > 0.3) { b.x += dx / d * 2.4 * dt; b.z += dz / d * 2.4 * dt; b.a = Math.atan2(dx, dz); b.w += dt * 9; } }); }
function cercoR() { return (13.2 - 8.4 * C.clamp(TR.ct / C.TOUR.cercoT, 0, 1)) * 0.8; }
function tourStep(dt) {
  if (!TR.go) return;
  var d = Math.hypot(PL.x - COL.x, PL.z - COL.z); if (d > COL.r) { PL.x = COL.x + (PL.x - COL.x) / d * COL.r; PL.z = COL.z + (PL.z - COL.z) / d * COL.r; }
  var st = stats();
  if (TR.ph === 'night') {
    TR.t += dt; TR.fuel = Math.max(0, TR.fuel - 1.45 * dt); vagar(dt);
    TR.ll.forEach(function (l, i) { if (Math.hypot(l.x - PL.x, l.z - PL.z) < 1.2) { TR.fuel = Math.min(100, TR.fuel + 38); float('+LUZ', PL.x, 2.6, PL.z, 'g'); TR.ll[i] = sitio(4); } });
    TR.shT += dt; var want = Math.min(9 + TR.L.i, 3 + TR.L.i + Math.floor(TR.t / 11)); if (TR.sh.length < want && TR.shT > 2) { TR.shT = 0; var p = sitio(9.5); TR.sh.push({ x: p.x, z: p.z, burn: 0, lit: 0, a: 0 }); }
    TR.sh.forEach(function (e) {
      e.lit = iluminada(e);
      if (e.lit) { e.burn += dt; if (e.burn > 1.3) { var q = sitio(9.5); e.x = q.x; e.z = q.z; e.burn = 0; } return; }
      e.burn = Math.max(0, e.burn - dt * 0.5);
      var sp = 2.2 * (TR.fuel <= 0 ? 1.35 : 1) * (1 + TR.t / 150), dx = PL.x - e.x, dz = PL.z - e.z, l = Math.hypot(dx, dz) || 1; e.a = Math.atan2(dx, dz);
      e.x += dx / l * sp * dt; e.z += dz / l * sp * dt;
      if (l < 0.6) { herido(st.maxHp * 0.21 / dif()[0]); var q2 = sitio(9.5); e.x = q2.x; e.z = q2.z; }
    });
    caer(C.aliveAt(TR.t, TR.L.night));
    var left = Math.max(0, TR.L.night - TR.t);
    tb('NOCHE · ' + Math.ceil(left) + ' s · QUEDAN ' + (99 - TR.out + 1) + ' · LUZ ' + Math.round(TR.fuel) + '%' + (TR.feed ? '\n' + TR.feed : ''));
    if (PL.hp <= 0) { tourLose(); return; }
    if (left <= 0) { TR.go = 0; TR.sh = []; C.setPend(S, 32); save(); toast('¡SOBREVIVISTE! Top 32'); openPan('cine', { t: 'EL CERCO', s: 'Fase 2 de 3 · La niebla se cierra durante 60 s. Quédate dentro del círculo, esquiva a los Ecos y usa las llamas para curarte. Pasan 16.', cb: cercoGo }); }
    return;
  }
  if (TR.ph === 'cerco') {
    TR.ct += dt; vagar(dt); var r = cercoR();
    TR.ll.forEach(function (l, i) { if (Math.hypot(l.x - PL.x, l.z - PL.z) < 1.2) { PL.hp = Math.min(st.maxHp, PL.hp + st.maxHp * 0.15); float('+15% VIDA', PL.x, 2.6, PL.z, 'g'); TR.ll[i] = sitio(0, cercoR() * 0.8); } });
    TR.cd2 -= dt; if (Math.hypot(PL.x - COL.x, PL.z - COL.z) > r && TR.cd2 <= 0) { TR.cd2 = 0.5; PL.hp -= st.maxHp * 0.07; float('¡VUELVE AL CÍRCULO!', PL.x, 2.8, PL.z, 'r'); }
    TR.cs -= dt; var nf = FOE.filter(function (f) { return f.hp > 0; }).length;
    if (TR.cs <= 0 && nf < 5 + TR.L.i) { TR.cs = 3.2; var a = rnd(0, 6.283), t = Math.random() < 0.6 ? 'eco' : 'lobo', eP = TR.P * 0.5, fs = C.foeStats(t, eP); FOE.push({ t: t, ar: 'tour', x: COL.x + Math.cos(a) * r * 0.9, z: COL.z + Math.sin(a) * r * 0.9, hp: fs.hp, max: fs.hp, dmg: fs.dmg, sp: C.FOES[t].sp / 40, eP: eP, cd: 1.5, die: 0.6, kb: 0, a: 0 }); }
    caer(C.aliveAt2(TR.ct));
    var left2 = Math.max(0, C.TOUR.cercoT - TR.ct);
    tb('CERCO · ' + Math.ceil(left2) + ' s · QUEDAN ' + (99 - TR.out + 1) + ' · PASAN 16' + (TR.feed ? '\n' + TR.feed : ''));
    if (PL.hp <= 0) { tourLose(); return; }
    if (left2 <= 0) cercoWin();
    return;
  }
  if (TR.ph === 'duel') {
    var f = TR.opp;
    if (TR.cd > 0) { TR.cd -= dt; f.cd = 1; tb('VS ' + f.n + ' · PODER ' + C.fmt(f.eP) + ' · ' + (TR.cd > 0 ? Math.ceil(TR.cd) : '¡PELEA!')); return; }
    TR.dt += dt; var left3 = Math.max(0, (TR.boss ? 120 : 60) - TR.dt);
    tb('VS ' + f.n + ' · ' + Math.ceil(left3) + ' s · TÚ ' + Math.round(Math.max(0, PL.hp) / st.maxHp * 100) + '% · RIVAL ' + Math.round(Math.max(0, f.hp) / f.max * 100) + '%');
    if (f.hp <= 0) duelEnd(true); else if (PL.hp <= 0) duelEnd(false); else if (left3 <= 0) duelEnd(PL.hp / st.maxHp >= f.hp / f.max);
  }
}
function cercoGo() { TR.ph = 'cerco'; TR.ct = 0; TR.cs = 0; TR.cd2 = 0; TR.pendT = 0; TR.feed = ''; TR.ll = []; for (var i = 0; i < 4; i++) TR.ll.push(sitio(2, 8)); PL.hp = Math.max(PL.hp, stats().maxHp * 0.6); TR.go = 1; }
function cercoWin() {
  TR.go = 0; FOE = []; TR.bots = []; TR.ll = [];
  var surv = TR.order.slice(TR.out).map(function (i) { return { i: i, p: TR.field[i].p }; }); surv.push({ i: -1, p: C.poder(S) }); surv.sort(function (a, b) { return b.p - a.p; });
  var br = []; for (var k = 0; k < surv.length / 2; k++) { br.push(surv[k]); br.push(surv[surv.length - 1 - k]); }
  TR.br = br; TR.round = 1; C.setPend(S, 16); save(); toast('¡PASASTE EL CERCO! Top 16'); nextDuel();
}
function nextDuel() { var me = 0; TR.br.forEach(function (x, i) { if (x.i === -1) me = i; }); var o = TR.br[me ^ 1]; TR.vs = { b: TR.field[o.i], p: o.p }; openPan('strat'); }
function duelGo(o) {
  var fs = C.foeStats(o.t, o.eP, o.el); TR.ph = 'duel'; TR.go = 1; TR.cd = 3; TR.dt = 0; TR.boss = o.t === 'vant'; FOE = [];
  PL.x = COL.x - 4; PL.z = COL.z + 4; PL.hp = stats().maxHp; PL.dead = 0;
  TR.opp = { t: o.t, ar: 'tour', duel: 1, n: o.n, el: o.el, h: o.h, x: COL.x + 4, z: COL.z + 4, hp: fs.hp, max: fs.hp, dmg: fs.dmg, sp: C.FOES[o.t].sp / 40, eP: o.eP, cd: 3, die: 0.6, kb: 0, a: 0 };
  FOE.push(TR.opp); tb('');
}
function duelEnd(won) {
  var f = TR.opp, frac = 1 - Math.max(0, f.hp) / f.max; TR.go = 0; FOE = [];
  if (TR.boss) { var w = won, q = TR.who || 'vant'; TR = null; tb(''); PL.hp = stats().maxHp; PL.x = COL.x; PL.z = COL.z + 8; if (w) { C.ev(S, 'boss', { who: q }); save(); storyCheck(); } else toast(C.NPC[q].n + ' te venció. Gana otro torneo para volver a enfrentarlo.', true); return; }
  if (!won) { tourEnd(C.rankLoss(TR.round, frac)); return; }
  toast('¡VICTORIA!');
  var nb = []; for (var i = 0; i < TR.br.length; i += 2) { var a = TR.br[i], b = TR.br[i + 1]; nb.push(a.i === -1 ? a : b.i === -1 ? b : Math.random() < C.duelP(a.p, b.p) ? a : b); }
  TR.round++; if (nb.length === 1) { tourEnd(1); return; }
  var r2 = []; for (i = 0; i < nb.length / 2; i++) { r2.push(nb[i]); r2.push(nb[nb.length - 1 - i]); }
  TR.br = r2; C.setPend(S, nb.length); save(); nextDuel();
}
function tourLose() { tourEnd(TR.ph === 'duel' ? C.rankLoss(TR.round, 0) : 99 - TR.out + 1); }
function tourEnd(rk) {
  var lg = TR.L.id; TR.go = 0; FOE = []; tb('');
  var res = C.applyTour(S, rk, lg); S.bots.forEach(function (b) { if (Math.random() < 0.3) b.p *= 1 - Math.random() * 0.3; }); save();
  openPan('tres', res);
}
function tourBack(res) {
  TR = null; PL.dead = 0; PL.hp = stats().maxHp; PL.x = COL.x; PL.z = COL.z + 8;
  var pal = C.palco(S, res.rank);
  if (pal === 'vant') dialog([['vant', 'Buen torneo. Ya eres de los diez que recuerdo. Sube a mi palco… y veamos cuánto vale tu poder contra el de miles.']], function () {
    TR = { buf: { atk: 1.1, hp: 1.1 }, L: C.league('') }; openPan('cine', { t: 'EL PALCO DEL ANFITRIÓN', s: 'Vant pelea con el poder robado de miles. No te quedes quieto.', cb: function () { duelGo({ t: 'vant', eP: C.poder(S) * 1.25, n: 'VANT', el: 'sombra', h: 280 }); } });
  });
  else if (pal === 'nadie') dialog([['nar', 'El estadio enmudece. Nadie recuerda quién era el campeón anterior. Nadie recuerda… nada.'], ['nadie', 'Felicidades. En un rato tampoco se acordarán de ti.']], function () {
    TR = { buf: { atk: 1.1, hp: 1.1 }, L: C.league(''), who: 'nadie' }; openPan('cine', { t: 'EL SIN NOMBRE', s: 'Ha borrado tantas historias que ya no recuerda la suya. No te detengas.', cb: function () { duelGo({ t: 'vant', eP: C.poder(S) * 1.45, n: '¿¿¿???', el: 'luz', h: 281 }); } });
  });
  else storyCheck();
}
PANS.tour = function () {
  var p = C.poder(S), h = '<span class="k">COLISEO DEL ECLIPSE · TÚ Y 99 RIVALES</span><h2>Torneo Mundial</h2><div class="vin">FASE 1 · LA NOCHE: sobrevive a las Sombras con tu luz (100 → 32).<br>FASE 2 · EL CERCO: la niebla se cierra; quédate dentro (32 → 16).<br>FASE 3 · DUELOS: hasta la final, con una ventaja antes de cada uno.<br>REGLA: pierdes el % de tu poder igual a tu puesto. Campeón = 0%.</div>';
  h += '<p>El 25% de lo que pierdas vuelve como Legado. Tus brazaletes, equipo, casa y negocios nunca se pierden.' + (S.cnt.tours === 0 ? ' <b>Primer torneo: el amuleto de Pip limita la pérdida al 25%.</b>' : '') + '</p><p class="k">TU PODER ⚡ ' + C.fmt(p) + '</p>';
  C.LEAGUES.forEach(function (L) { var ok = C.leagueOpen(S, L.id), tr = S.trof[L.id]; h += '<div class="it"><span class="tx"><b>' + L.ic + ' ' + L.n + '</b>Requiere ' + C.fmt(L.req) + ' ⚡ · premios ×' + L.rw + ' · Noche ' + L.night + ' s' + (tr ? ' · tu mejor: #' + tr : '') + '</span>' + (ok && !VISITA ? bt('tourGo', L.id, 'Inscribirme', 'red') : '<span class="tag">🔒</span>') + '</div>'; });
  return h + bt('close', '', 'Ahora no', 'blk');
};
PANS.cine = function (a) { return '<span class="k">' + esc(ED.name.toUpperCase()) + '</span><h2>' + esc(a.t) + '</h2><p>' + esc(a.s) + '</p>' + bt('cineOk', '', '¡Comenzar!', 'red'); };
PANS.strat = function () {
  var b = TR.vs.b, me = C.eqB(S).el, af = C.afin(me, b.el), ad = C.afin(b.el, me), h = '<span class="k">TORNEO · ' + RONDAS[Math.min(TR.round, 4)] + ' · PAUSA ESTRATÉGICA</span><h2>VS ' + esc(b.n) + '</h2>';
  h += '<p>' + C.EL[b.el].ic + ' ' + C.EL[b.el].n + ' · Poder ' + C.fmt(TR.vs.p) + ' · Tú: ' + C.fmt(C.poder(S)) + '</p><div class="vin">Tú haces ' + (af > 1 ? '×1.25 ✔' : af < 1 ? '×0.8 ✖' : 'daño normal') + ' · te hace ' + (ad > 1 ? '×1.25 ✖' : ad < 1 ? '×0.8 ✔' : 'daño normal') + '</div>';
  if (S.brz.length > 1) { h += '<p class="k">CAMBIA DE BRAZALETE</p>'; S.brz.forEach(function (x) { var a2 = C.afin(x.el, b.el); h += bt('stratEq', x.id, C.EL[x.el].ic + ' ' + C.TIERS[x.t].n + (a2 > 1 ? ' ✔' : a2 < 1 ? ' ✖' : ''), x.id === S.eq ? 'red' : 'blk') + ' '; }); }
  return h + '<p class="k">ELIGE UNA VENTAJA (SE ACUMULA)</p>' + '<button class="opt" data-a="strat" data-v="atk">🎯 Concentración<small>Daño +12% (llevas ×' + TR.buf.atk.toFixed(2) + ')</small></button><button class="opt b" data-a="strat" data-v="hp">🛡️ Guardia<small>Vida máxima +15% (llevas ×' + TR.buf.hp.toFixed(2) + ')</small></button>';
};
PANS.tres = function (r) {
  var q = r.rank === 1 ? 'Ganaste sin quitarle nada a nadie… ¿o no? Mira quién aplaude en el palco.' : r.rank <= 10 ? 'Tan cerca. El poder vuelve; la experiencia se queda.' : r.rank <= 32 ? 'Sobreviviste a la Noche. Eso ya es mucho.' : 'Caer es parte del camino. Lo que perdiste lo puedes recuperar; lo que aprendiste, no se pierde.';
  return '<span class="k">' + esc(C.league(r.liga).n.toUpperCase()) + ' · RESULTADO</span><h2>Puesto #' + r.rank + '</h2><p><b>' + (r.rank === 1 ? '¡Campeón! No pierdes nada.' : '−' + r.pct + '% de tu poder' + (r.capped ? ' (amuleto de Pip)' : '')) + '</b></p>' +
    '<p>Poder: ' + C.fmt(r.p0) + ' → ' + C.fmt(r.p1) + '<br>Legado: +' + r.lg.toFixed(1) + ' · Premio: +' + C.fmt(r.oro) + ' ● · +' + r.gem + ' ◆</p><div class="vin">“' + q + '”</div>' + bt('resOk', '', 'Continuar', 'red');
};
ACTS.tourGo = function (v) { closePan(); tourStart(v); };
ACTS.cineOk = function () { var cb = PAN.a.cb; closePan(); cb(); };
ACTS.stratEq = function (v) { C.equip(S, +v); renderPan(); };
ACTS.strat = function (v) { if (v === 'atk') TR.buf.atk *= 1.12; else TR.buf.hp *= 1.15; closePan(); var b = TR.vs.b; duelGo({ t: 'duelo', eP: TR.vs.p, n: b.n, el: b.el, h: b.h }); };
ACTS.resOk = function () { var r = PAN.a; closePan(); tourBack(r); };
function drawTour() {
  if (!TR || !TR.ph) return;
  TR.ll.forEach(function (l, i) { part('cono', l.x, 0, l.z, 0.35, 0.9 + Math.sin(time * 8 + i) * 0.15, 0.35, time, hexRGB(TR.ph === 'cerco' ? '#2dffb3' : '#ffb02e'), 1); });
  TR.sh.forEach(function (e) { var k = e.lit ? 0.85 : 1; sombra3(e.x, e.z, e.a, k, e.lit); });
  TR.bots.forEach(function (b) { var B = TR.field[b.fi]; person(b.x, b.z, b.a, { skin: B.h % 5, shirt: B.h % 8, hair: B.h % 6, s: MODA.SENAS[B.h % 11] }, hexRGB(C.EL[B.el].c), b.w, 0, 1); });
  if (TR.ph === 'cerco') { var r = cercoR(); for (var i = 0; i < 28; i++) { var a = i / 28 * 6.283 + time * 0.2; part('caja', COL.x + Math.cos(a) * r, 0.6 + Math.sin(time * 3 + i) * 0.2, COL.z + Math.sin(a) * r, 0.5, 1.2, 0.18, -a, hexRGB('#c77dff'), 1); } }
  if (TR.ph === 'duel' && TR.opp && TR.opp.hp > 0) { var f = TR.opp, vt = f.t === 'vant'; if (f.wd > 0) part('cil', f.x, 0.05, f.z, 1.7, 0.03, 1.7, 0, hexRGB('#e0262f'), 1); person(f.x, f.z, f.a, vt ? MODA.NPCL.vant : { skin: f.h % 5, shirt: f.h % 8, hair: f.h % 6 }, hexRGB(C.EL[f.el] ? C.EL[f.el].c : '#a42cff'), time * (f.kb ? 0 : 9), f.cd > (C.FOES[f.t].cd - 0.2) ? 0.2 : 0, vt ? 1.1 : 1); part('caja', f.x, vt ? 3.4 : 2.6, f.z, 1.4 * C.clamp(f.hp / f.max, 0.02, 1), 0.14, 0.14, CAM.yaw, hexRGB('#e0262f'), 1); }
}

/* ---------------- pesca en la fuente y cocina en el horno (fishRoll, fishCatch y cookRound de core.js) ---------------- */
var PZ = null, CK = null, CKC = ['🍞', '🧀', '🍅', '🌶️'];
function pescaAct(down) {
  if (!near || near.k !== 'pesca' || busy()) return;
  if (!PZ) PZ = { ph: 'cast', t: 0 };
  if (!down) { PZ.hold = 0; return; } PZ.hold = 1;
  if (PZ.ph === 'cast') { PZ.q = 0.5 + 0.5 * Math.sin(PZ.t * 3.2); PZ.ph = 'wait'; PZ.wt = rnd(1.3, 4); float(PZ.q > 0.85 ? '¡LANZAMIENTO PERFECTO!' : 'Lanzado', PL.x, 2.6, PL.z, PZ.q > 0.85 ? 'g' : ''); PL.hitT = 0.2; }
  else if (PZ.ph === 'wait') { PZ.ph = 'cast'; float('¡Muy pronto! El pez se asustó', PL.x, 2.6, PL.z, 'r'); }
  else if (PZ.ph === 'bite') { PZ.ph = 'reel'; PZ.pr = 0.35; PZ.zy = 0.5; PZ.fy = 0.5; PZ.fv = 0; }
}
function pescaStep(dt) {
  if (!PZ) return;
  if (!near || near.k !== 'pesca') { PZ = null; $('meter').hidden = true; return; }
  PZ.t += dt; $('meter').hidden = false; var K = $('mtK').style, G = $('mtG').style, T = $('mtT');
  if (PZ.ph === 'cast') { T.textContent = 'LANZA EN LO VERDE: PEZ MÁS RARO'; G.left = '85%'; G.width = '15%'; K.left = (0.5 + 0.5 * Math.sin(PZ.t * 3.2)) * 100 + '%'; }
  else if (PZ.ph === 'wait') { T.textContent = 'ESPERA EL PIQUE…'; if ((PZ.wt -= dt) <= 0) { PZ.ph = 'bite'; PZ.bt = 0.75; PZ.fid = C.fishRoll(Math.random, PZ.q || 0); float('¡PICÓ!', 0, 2.4, 3.6, 'g'); } }
  else if (PZ.ph === 'bite') { T.textContent = '¡TIRA YA!'; if ((PZ.bt -= dt) <= 0) { PZ.ph = 'cast'; float('Se escapó… toca apenas pique', PL.x, 2.6, PL.z, 'r'); } }
  else if (PZ.ph === 'reel') {
    var F = C.FISHI[PZ.fid], sp = F.sp;
    PZ.fv += (Math.random() - 0.5) * 4.2 * sp * dt; PZ.fv *= 0.96; PZ.fy = C.clamp(PZ.fy + PZ.fv * dt, 0.05, 0.95); if (PZ.fy <= 0.05 || PZ.fy >= 0.95) PZ.fv *= -0.6;
    PZ.zy = C.clamp(PZ.zy + (PZ.hold ? -1.1 : 0.9) * dt, 0.14, 0.86);
    PZ.pr = C.clamp(PZ.pr + (Math.abs(PZ.fy - PZ.zy) < 0.14 ? 0.3 : -0.12 * sp) * dt, 0, 1);
    T.textContent = 'MANTÉN EL PEZ EN LO VERDE · ' + Math.round(PZ.pr * 100) + '%'; G.left = (PZ.zy - 0.14) * 100 + '%'; G.width = '28%'; K.left = PZ.fy * 100 + '%';
    if (PZ.pr >= 1) { var o = C.fishCatch(S, PZ.fid); float('¡' + F.ic + ' ' + F.n + '! +● ' + C.fmt(o), PL.x, 2.8, PL.z, 'g'); PZ.ph = 'cast'; save(); }
    else if (PZ.pr <= 0) { float('El pez rompió el sedal', PL.x, 2.6, PL.z, 'r'); PZ.ph = 'cast'; }
  }
}
function cocinaGo() { CK = { seq: [], k: 0, ph: 'next', n: 0, gain: 0, id: Math.random() }; openPan('cocina'); }
function cocinaNext() {
  CK.seq.push(Math.random() * 4 | 0); CK.ph = 'show'; CK.k = 0; renderPan(); var id = CK.id;
  CK.seq.forEach(function (x, i) {
    setTimeout(function () { if (CK && CK.id === id) luz(x); }, 500 + i * 620);
  });
  setTimeout(function () { if (CK && CK.id === id && CK.ph === 'show') { CK.ph = 'input'; renderPan(); } }, 500 + CK.seq.length * 620);
}
function luz(i) { var b = $('pc').querySelector('[data-a=ck][data-v="' + i + '"]'); if (!b) return; b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 380); }
PANS.cocina = function () {
  var msg = { next: CK.seq.length ? '¡Ronda ' + CK.seq.length + '! Lista la siguiente receta.' : 'Mira la receta y repítela en orden. Cada ronda da oro y +8 ⚡.', show: 'Mirando la receta de ' + CK.seq.length + '…', input: '¡Tu turno! ' + CK.k + '/' + CK.seq.length, fail: '¡Se quemó! La receta era de ' + CK.seq.length + '.' }[CK.ph];
  var h = '<span class="k">CIUDAD FORJA · EL HORNO · ' + CK.n + ' RONDAS · +● ' + C.fmt(CK.gain) + '</span><h2>Cocina</h2><p>' + msg + '</p><div class="ckg">';
  if (S.tyc.pan > 0) h = h.replace('</p><div class="ckg">', ' <b>Energía ' + Math.floor(S.en) + '/' + C.enMax(S) + '</b></p>' + bt('eat', '', 'Comer pan · ' + C.fmt(C.foodCost(S)) + ' ●', 'gold', cuesta(C.foodCost(S))) + '<div class="ckg">');
  CKC.forEach(function (c, i) { h += '<button class="ck" data-a="ck" data-v="' + i + '"' + (CK.ph === 'input' ? '' : ' disabled') + ' aria-label="Ingrediente ' + (i + 1) + '">' + c + '</button>'; });
  return h + '</div>' + (CK.ph === 'next' || CK.ph === 'fail' ? bt('ckGo', '', CK.ph === 'fail' ? 'Otra vez' : 'Siguiente receta', 'red') + ' ' : '') + bt('ckFin', '', 'Listo', 'blk');
};
ACTS.ckGo = function () { if (CK.ph === 'fail') CK.seq = []; cocinaNext(); };
ACTS.ckFin = function () { CK = null; save(); closePan(); };
ACTS.ck = function (v) {
  if (!CK || CK.ph !== 'input') return; luz(+v);
  if (+v !== CK.seq[CK.k]) { CK.ph = 'fail'; renderPan(); return; }
  if (++CK.k >= CK.seq.length) { var o = C.cookRound(S, CK.seq.length); CK.gain += o; CK.n++; CK.ph = 'next'; save(); }
  renderPan();
};

/* el rombo amarillo: siempre apunta a tu misión (historia o Crónica), como objTarget() del 2D */
var META = null, ESTI = {}; W.ESTACIONES.forEach(function (e) { ESTI[e.id] = e; if (e.npc) ESTI['npc:' + e.npc] = e; });
function meta() {
  var o = C.stepObj(S); if ((!o || o.k === 'none') && S.cron.cur) o = C.cronObj(S); if (!o) return null;
  var id = { build: 'mesa', oro: 'mesa', kill: 'anillo', forge: 'npc:tobias', tourney: 'heraldo', boss: 'heraldo', fish: 'fuente', anvil: 'yunque', cook: 'horno', harvest: 'huerto', chest: 'bosque', cron: 'mesa', nivel: 'saco' }[o.k];
  if (o.k === 'talk' || o.k === 'give' || o.k === 'choice') id = 'npc:' + (o.k === 'choice' ? 'nima' : C.who(S, o.who));
  else if (o.k === 'train' || o.k === 'perf') id = { fue: 'saco', tec: 'kata', esp: 'cascada' }[o.st] || 'saco';
  else if (o.k === 'visit') { var Z = W.ZONAS.filter(function (q) { return q.id === o.z; })[0]; return Z ? { x: Z.x, z: Z.z } : null; }
  return ESTI[id] ? { x: ESTI[id].x, z: ESTI[id].z } : null;
}
/* ---------------- equipo y estilos (Ren), forja (Tobías), tablón y tienda: los paneles del 2D, en 3D ---------------- */
function cuesta(c, cur) { return VISITA || S[cur || 'oro'] < c; }
function fila(ic, nm, ds, btn) { return '<div class="it"><span class="ic3">' + ic + '</span><span class="tx"><b>' + nm + '</b>' + ds + '</span>' + (btn || '') + '</div>'; }
PANS.gear = function () {
  var h = '<span class="k">DOJO · MAESTRA REN · ● ' + C.fmt(S.oro) + '</span><h2>Equipo</h2><p>Multiplica todo lo que entrenas.</p>';
  ['fue', 'tec', 'esp'].forEach(function (k) { var lv = S.gear[k], c = C.gearCost(lv); h += fila({ fue: '🥊', tec: '🥋', esp: '🧘' }[k], esc(C.GEAR[k]) + ' · NV ' + lv, 'Entrenamiento ×' + C.gearMul(lv).toFixed(1) + (lv < 20 ? ' → ×' + C.gearMul(lv + 1).toFixed(1) : ' (máximo)'), lv < 20 ? bt('gear', k, C.fmt(c) + ' ●', 'gold', cuesta(c)) : ''); });
  h += '<p class="k">ARTES MARCIALES · ESTILOS DE COMBATE</p>';
  Object.keys(C.STYLES).forEach(function (k) { var t = C.STYLES[k]; h += fila(t.ic, esc(t.n), esc(t.d), S.style === k ? '<span class="tag">Activo</span>' : S.styles[k] ? bt('style', k, 'Usar', 'tea') : bt('styleBuy', k, C.fmt(C.pr(S, t.c)) + ' ●', 'red', cuesta(C.pr(S, t.c)))); });
  return h + bt('close', '', 'Volver', 'blk');
};
PANS.forge = function () {
  var h = '<span class="k">FORJA DE DON TOBÍAS · ✧ ' + S.chispas + ' · ● ' + C.fmt(S.oro) + '</span><h2>Brazaletes</h2><p>Multiplican tu Poder y nunca se pierden en el torneo.</p>';
  S.brz.forEach(function (b) {
    var E = C.EL[b.el], Tr = C.TIERS[b.t], nx = C.FORGE[b.t + 1], on = b.id === S.eq;
    h += fila(E.ic, '<span style="color:' + Tr.c + ';text-shadow:1px 1px 0 #0b0b0f">' + esc(E.n) + ' · ' + esc(Tr.n) + ' ×' + Tr.m + '</span>', esc(E.sk) + ' · maestría ' + C.mastLv(b.m) + '/10',
      (on ? '<span class="tag">Equipado</span>' : bt('equip', b.id, 'Equipar', 'tea')) + (b.t < 3 ? ' ' + bt('up', b.id, '↑ ' + C.fmt(C.pr(S, nx.o)) + '● ' + C.pr(S, nx.ch) + '✧', 'red', cuesta(C.pr(S, nx.o)) || S.chispas < C.pr(S, nx.ch)) : ''));
  });
  h += '<p class="k">FORJAR NUEVO ELEMENTO · ' + C.pr(S, C.NEWB.o) + ' ● + ' + C.pr(S, C.NEWB.ch) + ' ✧</p><div class="tabs">';
  Object.keys(C.EL).forEach(function (k) { if (C.brzOf(S, k)) return; var lk = C.elLocked(S, k); h += bt('newb', k, C.EL[k].ic + ' ' + esc(C.EL[k].n) + (lk ? ' 🔒' : ''), 'blk', lk || cuesta(C.pr(S, C.NEWB.o)) || S.chispas < C.pr(S, C.NEWB.ch)); });
  return h + '</div>' + bt('close', '', 'Volver', 'blk');
};
PANS.tablon = function () {
  var ev = C.EVENTI[S.evt], h = '<span class="k">TABLÓN DE LA PLAZA · SE RENUEVA CADA DÍA</span><h2>Misiones diarias</h2>' + (ev ? '<div class="vin">EVENTO DE LA SEMANA: ' + ev.ic + ' ' + esc(ev.n) + ' · ' + esc(ev.d) + '</div>' : '');
  S.daily.q.forEach(function (q, i) { h += fila(q.done ? '✅' : '📜', esc(q.t), C.fmt(Math.min(q.p, q.n)) + ' / ' + C.fmt(q.n) + ' · +3 ◆ y oro', q.done ? '<span class="tag">Hecha</span>' : bt('claim', i, 'Cobrar', 'red', VISITA || q.p < q.n)); });
  return h + '<p>Volver cada día regala +5 ◆. Sin castigos si no vienes.</p>';
};
PANS.tienda = function () {
  var h = PANS.tiendaR() + '<span class="k">TIENDA · ◆ ' + S.gemas + '</span><h2>Gemas</h2><p>Aquí las gemas se ganan jugando: misiones, torneo, Crónicas y tablón. Sin cajas aleatorias ni relojes de presión.</p>';
  C.SHOP.forEach(function (it) {
    if (it.id === 'plata' || it.id === 'oro') {
      var t = it.id === 'plata' ? 1 : 2, row = ''; C.ELK5.concat(['sombra', 'luz']).forEach(function (k) { var b = C.brzOf(S, k); if (b && b.t >= t) return; row += bt('shop', it.id + ':' + k, C.EL[k].ic, 'blk', C.elLocked(S, k) || cuesta(C.pr(S, it.g), 'gemas')) + ' '; });
      h += fila(it.id === 'plata' ? '🥈' : '🥇', esc(it.n) + ' · ' + C.pr(S, it.g) + ' ◆', esc(it.d) + '<br>' + row);
    } else h += fila(it.id === 'aura' ? '🖋️' : it.id === 'capa' ? '🦇' : '🧰', esc(it.n), esc(it.d), S.cos[it.id] ? '<span class="tag">Tuyo</span>' : bt('shop', it.id, C.pr(S, it.g) + ' ◆', 'gold', cuesta(C.pr(S, it.g), 'gemas')));
  });
  return h;
};
function res3(r, okTxt) { toast(r === 'ok' ? okTxt : r === 'falta' ? 'Te faltan recursos' : r === 'tienes' ? 'Ya lo tienes' : r === 'bloqueado' ? 'Se desbloquea con la historia' : 'No disponible', r !== 'ok'); if (r === 'ok') save(); renderPan(); }
ACTS.gear = function (v) { if (C.buyGear(S, v)) save(); renderPan(); };
ACTS.style = function (v) { C.styleSet(S, v); save(); renderPan(); };
ACTS.styleBuy = function (v) { if (C.styleBuy(S, v)) { toast('¡Aprendiste el ' + C.STYLES[v].n + '!'); save(); } renderPan(); };
ACTS.equip = function (v) { C.equip(S, +v); save(); renderPan(); };
ACTS.up = function (v) { res3(C.forgeUp(S, +v), '¡Brazalete mejorado!'); };
ACTS.newb = function (v) { res3(C.forgeNew(S, v), '¡Nuevo brazalete de ' + C.EL[v].n + '!'); };
ACTS.shop = function (v) { var p = v.split(':'); res3(C.shopBuy(S, p[0], p[1]), '¡Comprado!'); };
ACTS.claim = function (v) { if (C.dailyClaim(S, +v)) { toast('+3 ◆ y oro'); save(); } renderPan(); };

/* ---------------- secundarias, clan, granja, casa, mascota y ranking en 3D (sideFor…sideFinish, clanJoin, farmBuy, furnBuy, setLook, setPet, board) ---------------- */
function secundaria(key, pan) {
  var luego = function () { if (pan) openPan(pan); };
  if (VISITA) return false;
  var sq = C.sideFor(S, key); if (!sq) return false;
  if (sq.st && sq.q.o.k === 'giveCh' && C.giveChispas(S, sq.q.id)) toast('Entregaste ' + sq.q.o.n + ' chispas ✧');
  if (sq.st && C.sideReady(S, sq.q.id)) { var q0 = sq.q; dialog(q0.e, function () { C.sideFinish(S, q0.id); toast('¡SECUNDARIA COMPLETA! ' + q0.t + (rewardText(q0.r) ? ' · ' + rewardText(q0.r) : '') + (q0.title ? ' · título: ' + q0.title : '')); save(); questBox(); luego(); }); return true; }
  if (!sq.st) { var q1 = sq.q; dialog(q1.d, function () { C.sideAccept(S, q1.id); toast('Nueva misión secundaria: ' + q1.t); save(); luego(); }); return true; }
  return false; /* en curso: el NPC dice su frase y abre lo suyo; el progreso está en Menú → Misión */
}
function avisoSecundarias() { for (var sid in S.side) { var sx = S.side[sid]; if (sx.s === 1 && !sx.nt && C.sideReady(S, sid)) { sx.nt = 1; toast('Secundaria lista: vuelve con ' + C.NPC[C.SIDEI[sid].who].n + ' ✓'); } } }
function gatoVisible() { var x = S.side.gato; return !!(x && x.s === 1 && x.n < 1); }
var NPCPAN = { ren: 'gear', tobias: 'forge', sol: 'clan', rosa: 'granja', heraldo: 'tour' };
PANS.secundarias = function () {
  var h = '<p class="k">SECUNDARIAS</p>', any = 0;
  C.SIDE.forEach(function (q) { var x = S.side[q.id]; if (!x && S.story.i < C.STI[q.req]) return; any = 1; h += fila(x && x.s === 2 ? '✅' : x ? '📜' : '❔', esc(q.t) + ' · ' + esc(C.NPC[q.who].n), x && x.s === 2 ? 'Completada' : x ? esc(q.h) + ' · ' + Math.min(x.n, q.o.n) + '/' + q.o.n + (C.sideReady(S, q.id) ? ' · ¡vuelve con ' + esc(C.NPC[q.who].n) + '!' : '') : 'Habla con ' + esc(C.NPC[q.who].n)); });
  return any ? h : h + '<p>Se abren a medida que avanza la historia.</p>';
};
PANS.rank = function () {
  var b = C.board(S), me = 0; b.forEach(function (x, i) { if (x.me) me = i; });
  var h = '<span class="k">RANKING DE ÁNIMA · TU PUESTO #' + (me + 1) + ' DE ' + b.length + '</span><h2>Top de Ánima</h2><p>Los otros 99 son rivales del juego: crecen contigo y no son personas conectadas.</p>';
  b.forEach(function (x, i) { if (i < 20 || Math.abs(i - me) < 3) h += '<div class="it' + (x.me ? ' yo' : '') + '"><span class="ic3">#' + (i + 1) + '</span><span class="tx"><b>' + C.EL[x.el].ic + ' ' + esc(x.n) + '</b></span><span>' + C.fmt(x.p) + ' ⚡</span></div>'; });
  return h;
};
PANS.clan = function () {
  var now = Date.now(), c = C.CLANI[S.clan.id], h = '<span class="k">CLANES DE ÁNIMA · CAPITANA SOL · SEMANA ' + C.weekKey(now) + '</span>';
  if (!c) { h += '<h2>Elige tu clan</h2><p>Meta semanal cooperativa: todos los clanes reciben premio. Puedes cambiar cada 24 h, sin costo.</p>'; C.CLANS.forEach(function (k) { h += fila(k.ic, esc(k.n), esc(k.d), bt('clanJoin', k.id, 'Unirme', 'red', VISITA)); }); return h + bt('close', '', 'Volver', 'blk'); }
  var st = C.clanStand(S, now), p = S.clan.pts, nxt = p < 50 ? 50 : p < 200 ? 200 : p < 500 ? 500 : 0;
  h += '<h2>' + c.ic + ' ' + esc(c.n) + '</h2><p>' + esc(c.d) + '</p>';
  C.CLANS.forEach(function (k, i) { h += fila(k.ic, esc(k.n) + (k.id === c.id ? ' (tu clan)' : ''), C.fmt(st[i]) + ' pts'); });
  h += '<div class="vin">TU APORTE ESTA SEMANA: ' + Math.floor(p) + ' PTS' + (nxt ? ' · PRÓXIMO PREMIO PERSONAL A ' + nxt : ' · ¡PREMIO PERSONAL MÁXIMO!') + '</div><p>Al cerrar la semana (lunes UTC): 1.º +30 ◆ · 2.º +20 ◆ · 3.º +15 ◆, más +5/+10/+15 ◆ por tu aporte.</p><div class="tabs">';
  C.CLANS.forEach(function (k) { if (k.id !== c.id) h += bt('clanJoin', k.id, 'Cambiar a ' + k.ic, 'blk', VISITA); });
  return h + '</div>' + bt('close', '', 'Volver', 'blk');
};
PANS.granja = function () {
  var f = S.farm, h = '<span class="k">HUERTOS DEL VALLE · ABUELA ROSA · ● ' + C.fmt(S.oro) + '</span><h2>Granja</h2><p>Parcelas ' + f.p.length + '/16 · cosecha cada ' + C.farmG(S).toFixed(1) + ' s · ' + C.fmt(C.farmVal(S)) + ' ● cada una · ayudantes ' + f.auto + '</p>';
  [['plot', '🌱', 'Nueva parcela', 'Más parcelas = más cosechas.'], ['lv', '🧪', 'Abono mágico · NV ' + f.lv, 'Cosechas 15% más rápidas y +10% de valor.'], ['auto', '👩‍🌾', 'Contratar ayudante', 'Cosecha 4 parcelas por ti, también sin conexión.']].forEach(function (x) { var c = C.farmCost(S, x[0]); h += fila(x[1], x[2], x[3], c ? bt('farm', x[0], C.fmt(c) + ' ●', 'gold', cuesta(c)) : '<span class="tag">Máximo</span>'); });
  return h + bt('close', '', 'Volver', 'blk');
};
PANS.casa = function () {
  var cf = C.comfort(S), h = '<span class="k">VILLA SERENA · ● ' + C.fmt(S.oro) + '</span><h2>Mi casa</h2><p>Confort ' + cf + ': tu energía se recupera +' + cf * 2 + '% más rápido.</p><p class="k">MUEBLES</p>';
  C.FURN.forEach(function (f) { h += fila(f.ic, esc(f.n), 'Confort +' + f.cf, S.house.f[f.id] ? '<span class="tag">En casa</span>' : bt('furn', f.id, C.fmt(C.pr(S, f.c)) + ' ●', 'gold', cuesta(C.pr(S, f.c)))); });
  h += '<p class="k">TU ASPECTO</p>';
  [['skin', 'Piel'], ['shirt', 'Ropa'], ['hair', 'Cabello']].forEach(function (k) { h += '<p>' + k[1] + '</p><div class="tabs">' + C.LOOK[k[0]].map(function (col, i) { return '<button class="sw3' + (S.look[k[0]] === i ? ' on' : '') + '" style="background:' + col + '" data-a="look" data-v="' + k[0] + ':' + i + '" aria-label="' + k[1] + ' ' + (i + 1) + '"></button>'; }).join('') + '</div>'; });
  h += '<p class="k">MASCOTAS · SE GANAN AYUDANDO, NUNCA SE COMPRAN</p>';
  C.PETS.forEach(function (q) { var own = C.petOwned(S, q.id), on = S.pet === q.id; h += fila(q.ic, esc(q.n), own ? 'Te acompaña por todo Ánima.' : '🔒 ' + esc(q.how), own ? (on ? bt('pet', '', 'Dejar en casa', 'blk') : bt('pet', q.id, 'Llevar', 'tea')) : ''); });
  return h + bt('close', '', 'Volver', 'blk');
};
ACTS.clanJoin = function (v) { var r = C.clanJoin(S, v, Date.now()); if (r === true) { toast('¡Bienvenida, bienvenido al ' + C.CLANI[v].n + '! ' + C.CLANI[v].ic); save(); } else if (r === 'espera') toast('Solo puedes cambiar de clan una vez cada 24 h', true); renderPan(); };
ACTS.farm = function (v) { if (C.farmBuy(S, v)) { toast(v === 'plot' ? '¡Nueva parcela! 🌱' : v === 'lv' ? '¡Abono mejorado! 🧪' : '¡Nuevo ayudante! 👩‍🌾'); save(); } renderPan(); };
ACTS.furn = function (v) { if (C.furnBuy(S, v)) { toast(C.FURNI[v].ic + ' ' + C.FURNI[v].n + ' ya está en tu casa'); save(); } renderPan(); };
ACTS.look = function (v) { var q = v.split(':'); if (C.setLook(S, q[0], +q[1])) save(); renderPan(); };
ACTS.pet = function (v) { if (C.setPet(S, v)) save(); renderPan(); };
ACTS.eat = function () { if (C.eat(S)) { toast('+40 de energía 🥖'); save(); } renderPan(); };
var PET = { x: 0, z: 0, w: 0 }, PETC = { gato: '#e0a050', zorro: '#e0602f', luci: '#fff1a8' };
function mascota(dt) {
  if (!S.pet || !C.petOwned(S, S.pet)) return;
  var tx = PL.x - Math.sin(PL.a) * 1.4 + Math.cos(PL.a) * 0.9, tz = PL.z - Math.cos(PL.a) * 1.4 - Math.sin(PL.a) * 0.9, dx = tx - PET.x, dz = tz - PET.z, d = Math.hypot(dx, dz);
  if (d > 12) { PET.x = tx; PET.z = tz; } else if (d > 0.2) { PET.x += dx * Math.min(1, dt * 4); PET.z += dz * Math.min(1, dt * 4); PET.w += dt * 10; }
  var a = Math.atan2(dx, dz); if (d < 0.25) a = PL.a;
  if (S.pet === 'luci') { luci3(PET.x, 1.6 + Math.sin(time * 3) * 0.3, PET.z); return; }
  gato3(PET.x, Math.abs(Math.sin(PET.w)) * 0.06, PET.z, a, PETC[S.pet] || '#ffffff', d > 0.25 ? PET.w : 0, S.pet === 'zorro');
}

/* ---------------- simulación ---------------- */
/* Modo guiado: las zonas se abren con la historia (igual que zoneOpen() del 2D) */
var ZREQ = { tierras: 3, huertos: 5, coliseo: 7, bosque: 7, villa: 8 }, lockT = 0;
function zonaAbierta(z) { if (!S.cfg.guia || S.tod || !(z in ZREQ)) return true; return S.story.i >= ZREQ[z] || C.ORIG[S.origin].z === z || S.zone === z; }
function cerrojo(px, pz) {
  for (var i = 0; i < W.ZONAS.length; i++) { var Z = W.ZONAS[i]; if (zonaAbierta(Z.id)) continue;
    if (Math.hypot(PL.x - Z.x, PL.z - Z.z) < Z.r + 1) { PL.x = px; PL.z = pz; if (time - lockT > 2.5) { lockT = time; toast('🔒 ' + C.ZONES[Z.id].n + ' se abre con la misión «' + C.STORY[ZREQ[Z.id]].t + '»', true); } return; } }
}
function collide() {
  for (var i = 0; i < COLS.length; i++) {
    var c = COLS[i], dx = PL.x - c.x, dz = PL.z - c.z, r = c.r + 0.4;
    if (c.box) { /* caja girada: a coordenadas locales */
      var b = c.box, co = Math.cos(b.ry), si = Math.sin(b.ry), lx = dx * co - dz * si, lz = dx * si + dz * co, hx = b.s[0] / 2 + 0.4, hz = b.s[2] / 2 + 0.4;
      if (Math.abs(lx) < hx && Math.abs(lz) < hz) { if (hx - Math.abs(lx) < hz - Math.abs(lz)) lx = hx * Math.sign(lx || 1); else lz = hz * Math.sign(lz || 1); PL.x = c.x + lx * co + lz * si; PL.z = c.z - lx * si + lz * co; }
    } else { var d = Math.hypot(dx, dz); if (d < r && d > 0) { PL.x = c.x + dx / d * r; PL.z = c.z + dz / d * r; } }
  }
  var R = Math.hypot(PL.x, PL.z), lim = W.ISLA.r - 1.5; if (R > lim) { PL.x *= lim / R; PL.z *= lim / R; }
}
function step(dt) {
  time += dt; C.tick(S, dt); var st = stats(); PL.max = st.maxHp;
  if (PL.dead) { PL.dead -= dt; if (PL.dead <= 0) { PL.dead = 0; PL.hp = PL.max; PL.x = W.INICIO.plaza[0]; PL.z = W.INICIO.plaza[1]; FOE = []; } }
  var ix = INP.x + ((INP.k.d || INP.k.arrowright) ? 1 : 0) - ((INP.k.a || INP.k.arrowleft) ? 1 : 0), iy = INP.y + ((INP.k.w || INP.k.arrowup) ? 1 : 0) - ((INP.k.s || INP.k.arrowdown) ? 1 : 0);
  var l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; l = 1; }
  if (l > 0.05 && !PL.dead && !(PL.dashT > 0)) {
    var fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), rx = Math.cos(CAM.yaw), rz = -Math.sin(CAM.yaw);
    var mx = fx * iy + rx * ix, mz = fz * iy + rz * ix, sp = st.spd / 26 * (PL.des > 0 ? C.COM.desVel : 1) * (BRZ.carga() > C.COM.carga0 ? 0.55 : 1) * (PL.freno || 1); /* fluidez arcade: ~6–8 m/s */
    var px = PL.x, pz = PL.z; PL.x += mx * sp * dt; PL.z += mz * sp * dt; PL.a = Math.atan2(mx, mz); PL.walk += dt * 9 * l; collide(); cerrojo(px, pz);
  }
  combateStep(dt, st); PL.cd = Math.max(0, PL.cd - dt); PL.hitT = Math.max(0, PL.hitT - dt);
  if (!TR && !FOE.some(function (f) { return f.hp > 0 && Math.hypot(f.x - PL.x, f.z - PL.z) < 6; })) PL.hp = Math.min(PL.max, PL.hp + st.regen * PL.max * dt * 3);
  near = null; var bd = 1e9;
  W.ESTACIONES.forEach(function (e) { var d = Math.hypot(e.x - PL.x, e.z - PL.z); if (d < e.r && d < bd && !ARENA[e.k]) { bd = d; near = e; } });
  if (!near) W.ESTACIONES.forEach(function (e) { if (ARENA[e.k] && Math.hypot(e.x - PL.x, e.z - PL.z) < e.r) near = e; });
  if (TR) { near = null; tourStep(dt); }
  if (meter && (!near || near.k !== 'entrenar' || near.act !== meter.act)) { meter = null; $('meter').hidden = true; }
  if (meter) { meter.t += dt; $('mtK').style.left = ((Math.sin(meter.t * 2.6) + 1) / 2 * 100) + '%'; }
  spawnFoes(dt); foes(dt); bolsa(dt); pescaStep(dt);
  CAM.zoom += (CAM.tz - CAM.zoom) * Math.min(1, dt * 6);
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').hidden = true;
  saveT += dt; if (saveT > 10) { saveT = 0; save(); }
}

/* ---------------- dibujo ---------------- */
var TIERC = C.TIERS.map(function (t) { return hexRGB(t.c); });
/* amigos de tu sala (coop.js) */
function amigos3() {
  COOP.cerca('', 3).forEach(function (q) {
    var d = q.dib, co = function (k) { var c = C.COSMI[q.v[k]]; return c ? hexRGB(c.c || C.EL[q.el].c) : null; }, ca = co('capa'), au = co('aura');
    person(d.x, d.y, d.d, { skin: q.l[0], shirt: q.l[1], hair: q.l[2], g: q.v.gorro, gc: co('gorro'), m: q.v.mascara, mc: co('mascara') }, hexRGB(C.EL[q.el].c), d.walk, d.atk ? 0.2 : 0, 1);
    if (ca) capa3(d.x, d.y, d.d, ca, Math.sin(time * 3) * 0.08);
    part('cil', d.x, 0.06, d.y, 0.8, 0.02, 0.8, 0, au || hexRGB('#39c8ff'), 1);
    if (!d.et || d.et < time) { d.et = time + 1.1; float(q.bub ? q.bub.t : q.n + ' · ' + q.nv, d.x, 2.9, d.y); }
  });
}
var NPCPOS = W.ESTACIONES.filter(function (e) { return e.npc; });
function draw() {
  usa(P0); PIX = !!(S && S.cfg && S.cfg.px); nivel(); var dpr = Math.min(devicePixelRatio || 1, LUX ? 1.5 : 2) * (GRAF.q === 'auto' ? QUAL : 1); cv.classList.toggle('px', PIX); if (PIX) dpr = Math.min(1, 250 / Math.min(cv.clientWidth, cv.clientHeight));
  var w = Math.floor(cv.clientWidth * dpr), h = Math.floor(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  var z = CAM.zoom, dist = 30 - 24 * z, B = W.ZONAS.filter(function (q) { return q.id === 'bosque'; })[0], nb = C.clamp(1 - (Math.hypot(PL.x - B.x, PL.z - B.z) - B.r + 2) / 8, 0, 1);
  NIEBLA += (nb - NIEBLA) * 0.05; var k = NIEBLA, noche = !!(TR && TR.ph === 'night'), CI = cielo(TR ? 11 : GRAF.h === 'dia' ? 11 : GRAF.h === 'tarde' ? 17.3 : GRAF.h === 'noche' ? 22.5 : horaDe(Date.now())), os1 = 1 - CI.no * 0.72;
  CI.ho = mez(CI.ho, os([0.36, 0.42, 0.45], os1), k); CI.ci = mez(CI.ci, os([0.2, 0.27, 0.32], os1), k); var sky = noche ? [0.05, 0.04, 0.1] : CI.ho;
  var pitch = 1.08 - 0.78 * z, tx = PL.x, ty = 1.2, tz = PL.z;
  var eye = [tx + Math.sin(CAM.yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(CAM.yaw) * Math.cos(pitch) * dist];
  var VP = mul(persp(0.9, w / h, 0.3, 420), look(eye, [tx, ty, tz])); VPm = VP; EYE = eye; MIRA = [-Math.sin(CAM.yaw), 0, -Math.cos(CAM.yaw)]; CIERRE = Math.tan(0.45) * w / h * (1 + pitch * 0.6);
  DRAWS = 0; VISTO = null;
  if (LUX) luzAntes({ w: w, h: h, eye: eye, at: [tx, ty, tz], VP: VP, dist: dist, noche: noche, bos: k, ci: CI }); else { LANT.length = 0; gl.uniform3fv(U.uL, CI.L); gl.uniform3fv(U.uVe, CI.V); gl.uniform3fv(U.uSol, CI.so); gl.uniform3fv(U.uSb, CI.sb); gl.uniform1f(U.uNo, noche ? 0 : CI.no); }
  if (!LUX) gl.viewport(0, 0, w, h); gl.clearColor(LUX ? Math.sqrt(sky[0] / 4) : sky[0], LUX ? Math.sqrt(sky[1] / 4) : sky[1], LUX ? Math.sqrt(sky[2] / 4) : sky[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  gl.uniform3fv(U.uSky, sky); gl.uniform3fv(U.uCie, CI.ci); gl.uniform3f(U.uF, 70 - (67 - dist) * k, 110 - 96 * k, 0.8 + 0.12 * k); gl.uniform4f(U.uN, PL.x, PL.z, noche ? luzR() : 0, noche ? 1 : 0);
  UD = !LUX && QUAL < 0.6 ? 0 : 1; gl.uniform1f(U.uDet, UD); gl.uniform1f(U.uTime, time % 600); gl.uniform1f(U.uPx, PIX ? 1 : Math.max(2.5, 4 * dpr));
  gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uCam, eye); person.cuadro();
  mundoFijo();
  /* edificios del tycoon: crecen con tu negocio real */
  W.LOTES.forEach(function (L) {
    var b = C.BLD[L.i], n = S.tyc[b.id] || 0; if (!n) return; if (!seVe(L.x, L.z, 4)) return; var ry = Math.atan2(38 - L.x, -L.z);
    dib(edificio(L.i, 1 + Math.min(3, Math.floor(n / 8))), mt(L.x, 0.1, L.z, 0, ry), BL, 0, 0.026);
  });
  /* Huertos: lo que crece es tu granja real (S.farm.p) */
  W.PARCELAS.forEach(function (Pq) {
    var v = S.farm.p[Pq.i]; if (v === undefined) return; if (!seVe(Pq.x, Pq.z, 3)) return;
    for (var j = 0; j < 9; j++) cultivo(Pq.x - 0.9 + (j % 3) * 0.9, Pq.z - 1.1 + Math.floor(j / 3) * 1.1, v, Pq.i + (j % 2) * 3);
  });
  /* Bosque: cofres llenos brillan */
  W.COFRES.forEach(function (c, i) { if (CT[i] <= 0) gema3(c.x, 1.55 + Math.sin(time * 3 + i) * 0.1, c.z, hexRGB('#f0b429'), 0.8); });
  /* NPC */
  NPCPOS.forEach(function (e, i) { if (!seVe(e.x, e.z, 2)) return; var c = hexRGB(C.NPC[e.npc].c), L = MODA.NPCL[e.npc], cerca = Math.hypot(PL.x - e.x, PL.z - e.z) < 9; person(e.x, e.z, cerca ? Math.atan2(PL.x - e.x, PL.z - e.z) : Math.atan2(-e.x, -e.z) + Math.sin(time * 0.4 + i) * 0.5, L, e.npc === 'vant' ? c : null, 0, 0, 1); gema3(e.x, 2.95 * (L.sc || 1) + 0.1 + Math.sin(time * 3 + i) * 0.08, e.z, c, 0.55); });
  drawTour(); if (!TR) amigos3();
  if (META && !TR) { var md = Math.hypot(META.x - PL.x, META.z - PL.z), yb = 5 + Math.sin(time * 3) * 0.3, my = hexRGB('#f0b429');
    if (md > 3) { part('cono', META.x, yb, META.z, 0.7, 0.9, 0.7, time * 2, my, 1); part('cono', META.x, yb, META.z, 0.7, -0.9, 0.7, time * 2, my, 1); }
    if (md > 9) { var ma = Math.atan2(META.x - PL.x, META.z - PL.z); part('cono', PL.x + Math.sin(ma) * 1.7, 0.9, PL.z + Math.cos(ma) * 1.7, 0.28, 0.08, 0.28, ma, my, 1); part('caja', PL.x + Math.sin(ma) * 2.1, 0.92, PL.z + Math.cos(ma) * 2.1, 0.22, 0.06, 0.5, ma, my, 1); } }
  /* enemigos */
  FOE.forEach(function (f) {
    var k = f.hp > 0 ? 1 : Math.max(0.01, f.die / 0.6);
    if (f.t === 'sombra') { sombra3(f.x, f.z, f.a, k); return; }
    eco3(f, 0.95, k);
    if (f.hp > 0) part('caja', f.x, 2.1, f.z, 1.1 * C.clamp(f.hp / f.max, 0.02, 1), 0.12, 0.12, CAM.yaw, hexRGB('#e0262f'), 1);
  });
  /* jugador */
  var eb = C.eqB(S);
  if (PL.lock && PL.lock.hp > 0) for (var lk = 0; lk < 4; lk++) { var la = time * 2 + lk * 1.5708; part('caja', PL.lock.x + Math.cos(la) * 1.1, 0.12, PL.lock.z + Math.sin(la) * 1.1, 0.5, 0.06, 0.14, -la + 1.5708, [0.88, 0.15, 0.18], 1); }
  if (PL.conT > 0) part('aro', PL.x, 1, PL.z, 1, 0.9, 1, 0, [0.5, 0.84, 0.9], 1);
  if (!PL.dead || Math.floor(time * 10) % 2) person(PL.x, PL.z, PL.a, look3(), hexRGB(C.EL[eb.el].c), PL.walk, PL.hitT, 1);
  part('cil', PL.x, 0.06, PL.z, 0.75, 0.02, 0.75, 0, TIERC[eb.t] || TIERC[0], 1);
  if (!PL.dead) { cosmeticos(DT); mascota(DT); }
  efectos3();
  if (gatoVisible()) { var G = ESTI.gato; gato3(G.x, 0.1, G.z, 0.8 + Math.sin(time) * 0.4, '#e0a050', 0); }
  if (near && !ARENA[near.k]) part('cono', near.x, 3.4 + Math.sin(time * 4) * 0.2, near.z, 0.35, -0.6, 0.35, time, hexRGB('#f0b429'), 1);
}
var PIX = false, VPm = null, QUAL = 1, NIEBLA = 0, DT = 0.016;
function proj(x, y, z) { var m = VPm, X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Wc = m[3] * x + m[7] * y + m[11] * z + m[15]; if (Wc <= 0) return null; return [(X / Wc * 0.5 + 0.5) * innerWidth, (0.5 - Y / Wc * 0.5) * innerHeight]; }
function fx(dt) {
  FX = FX.filter(function (f) {
    f.life -= dt; f.y += dt * 1.2;
    if (!f.el) { f.el = document.createElement('div'); f.el.className = 'f ' + f.c; f.el.textContent = f.t; $('fl').appendChild(f.el); }
    var p = proj(f.x, f.y, f.z); if (p) { f.el.style.left = p[0] + 'px'; f.el.style.top = p[1] + 'px'; f.el.style.opacity = Math.min(1, f.life * 2); }
    if (f.life <= 0) { f.el.remove(); return false; } return true;
  });
}
/* calidad: 1 completa · 0,75 igual con menos puntos · 0,5 ligera: sin texturas, y sombra solo de lo cercano. Baja sola tras dos medidas lentas seguidas (los cuadros se miden sin recortar) */
if (GRAF.q === 'auto' && (GRAF.a === 0.5 || GRAF.a === 0.75)) QUAL = GRAF.a; /* lo que aguantó este equipo la última vez */
var fpsT = 0, fpsN = 0, FPS = 60, LENTO = 0, QFIJA = false;
function frame(t) {
  var real = (t - last) / 1000 || 0.016, dt = Math.min(0.05, real); last = t; DT = dt;
  if (running && (mapT += dt) > 0.15) { mapT = 0; mapa3(); }
  if (running) { COOP.tic(dt); BRZ.mando(); if (!busy()) { step(dt); if ((chkT += dt) > 0.5) { chkT = 0; storyCheck(); questBox(); } } draw(); finDibujo(); fx(dt); hud(); }
  if (running && real < 2) { fpsN++; fpsT += real; } /* más de 2 s es otra pestaña, no lentitud */
  if (fpsT > 1.5) { FPS = fpsN / fpsT; fpsN = 0; fpsT = 0; LENTO = FPS < (QUAL === 1 ? 40 : 26) ? LENTO + (FPS < 14 ? 2 : 1) : 0; if (LENTO > 1 && QUAL > 0.5 && !QFIJA) { QUAL = FPS < 14 ? 0.5 : QUAL - 0.25; LENTO = 0; if (GRAF.q === 'auto') { GRAF.a = QUAL; grafSave(); } } }
  requestAnimationFrame(frame);
}
var running = false, mapT = 0;
RU.usar({ S: function () { return S; }, esc: esc, paneles: PANS, acciones: ACTS, sfx: function () { }, save: save, visita: function () { return VISITA; }, open: openPan, close: closePan, toast: toast,
  arg: function (v) { if (v !== undefined) PAN.a = v; return PAN && PAN.a; }, luego: function () { setTimeout(storyCheck, 300); }, ver: function (t) { openPan(t); },
  re: function (n) { if (!PAN || (n && PAN.n !== n)) return; var i = $('coIn'), v = i && i.value, k = i && i.placeholder; renderPan(); i = $('coIn'); if (i && v && i.placeholder === k) i.value = v; },
  pos: function () { return running && !TR && !PL.dead ? { z: zonaAct || '', w: 3, x: +PL.x.toFixed(2), y: +PL.z.toFixed(2), d: +PL.a.toFixed(2), a: PL.hitT > 0 ? 1 : 0 } : null; } });
$('nivB').addEventListener('click', function () { if (running && !busy()) openPan('ruta'); });
function start() { $('cover').hidden = true; running = true; BRZ.aplica(); if (!VISITA) { med(S); RU.empezar(); } questBox(); storyCheck(); if (VISITA) toast('Modo visita: no se guarda'); }
function boot() {
  if (!gl) { $('cvTxt').textContent = 'Este dispositivo no tiene WebGL: juega la versión 2D, que funciona en todos.'; $('cvGo').hidden = true; return; }
  try { initGL(); } catch (e) { $('cvTxt').textContent = 'No se pudo iniciar el 3D en este dispositivo. Juega la versión 2D.'; $('cvGo').hidden = true; return; }
  load(); hud(); $('cvGo').addEventListener('click', start); requestAnimationFrame(frame);
}
if (QA) window.__bdp3d = {
  C: C, W: W, get S() { return S; }, PL: PL, CAM: CAM, get near() { return near; }, get foes() { return FOE; }, get draws() { return DRAWS; }, get fps() { return FPS; }, get visita() { return VISITA; },
  start: start, get qual() { return QUAL; }, set qual(v) { QUAL = v; QFIJA = true; }, act: act, hit: hit, poderEl: poderEl, esquiva: esquiva, contra: contra, despierta: despierta, fijar: fijar, golpeCargado: golpeCargado, BRZ: BRZ, get SEM3() { return SEM3; }, herido: herido, get efe() { return EFE; }, buy: buy, save: save, get bag() { return BAG; }, get ct() { return CT; }, tp: function (x, z) { PL.x = x; PL.z = z; }, talk: talk, dlgNext: dlgNext, openPan: openPan, closePan: closePan, acts: ACTS, RU: RU, COOP: COOP, get dlg() { return DLG; }, get pan() { return PAN && PAN.n; }, set crw(v) { CRW = v; }, set quiet(v) { QUIET = v; }, storyCheck: storyCheck, get tr() { return TR; }, get pz() { return PZ; }, get ck() { return CK; }, tourStart: tourStart, GRAF: GRAF, get lux() { return LUX; }, luz: function () { return LZ; }, get w() { return cv.width; }
};
boot();
