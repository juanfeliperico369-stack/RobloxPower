/* BRAZALETES DEL PODER · VISTA 3D (beta)
   Motor 3D propio en WebGL 1 (sin librerías): sombreado de cómic en 3 tonos + contorno de tinta (casco invertido).
   Reglas: las MISMAS de src/core.js (BDP). Mundo: src/mundo3d.js (MUNDO3D), que también se traduce a Roblox.
   Partida: la misma de la edición (localStorage SAVE_KEY + sufijo), leída y escrita solo con BDP.deserialize/serialize. */
var C = window.BDP, W = window.MUNDO3D, $ = function (id) { return document.getElementById(id); };
var QA = /[?&]qa=1(&|$)/.test(location.search);
var SKEY = C.SAVE_KEY + (ED.save || ''), S = null, VISITA = false;
var cv = $('cv'), gl = null;
try { gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: QA }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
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

/* ---------------- geometría: caja, cilindro y cono unitarios (base en y=0) ---------------- */
function prim(f, seg) {
  var P = [], N = [];
  function tri(a, b, c, n) { P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); for (var i = 0; i < 3; i++) N.push(n[0], n[1], n[2]); }
  function quad(a, b, c, d, n) { tri(a, b, c, n); tri(a, c, d, n); }
  if (f === 'caja') {
    var h = 0.5;
    quad([-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h], [0, 0, 1]); quad([h, 0, -h], [-h, 0, -h], [-h, 1, -h], [h, 1, -h], [0, 0, -1]);
    quad([h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h], [1, 0, 0]); quad([-h, 0, -h], [-h, 0, h], [-h, 1, h], [-h, 1, -h], [-1, 0, 0]);
    quad([-h, 1, h], [h, 1, h], [h, 1, -h], [-h, 1, -h], [0, 1, 0]); quad([-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h], [0, -1, 0]);
  } else {
    seg = seg || 14; var cone = f === 'cono';
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832, x0 = Math.sin(a0), z0 = Math.cos(a0), x1 = Math.sin(a1), z1 = Math.cos(a1), am = (a0 + a1) / 2;
      if (cone) { var k = 0.7071; tri([x0, 0, z0], [x1, 0, z1], [0, 1, 0], [Math.sin(am) * k, k, Math.cos(am) * k]); }
      else { quad([x0, 0, z0], [x1, 0, z1], [x1, 1, z1], [x0, 1, z0], [Math.sin(am), 0, Math.cos(am)]); tri([0, 1, 0], [x0, 1, z0], [x1, 1, z1], [0, 1, 0]); }
      tri([0, 0, 0], [x1, 0, z1], [x0, 0, z0], [0, -1, 0]);
    }
  }
  return { P: P, N: N };
}
var UNIT = { caja: prim('caja'), cil: prim('cil'), cono: prim('cono', 8) };

/* ---------------- WebGL ---------------- */
var VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uT;uniform vec3 uCam;varying vec3 vN;varying vec3 vC;varying float vD;' +
  'void main(){vec4 w=uM*vec4(aP,1.0);vN=mat3(uM)*aN;vC=aC*uT;vD=distance(w.xyz,uCam);gl_Position=uVP*w;}';
var FS = 'precision mediump float;uniform vec3 uL;uniform vec3 uSky;uniform vec3 uFg;uniform float uInk;uniform float uGlow;varying vec3 vN;varying vec3 vC;varying float vD;' +
  'void main(){float fog=clamp((vD-uFg.x)/uFg.y,0.0,uFg.z);if(uInk>0.5){gl_FragColor=vec4(mix(vec3(0.043,0.043,0.06),uSky,fog),1.0);return;}' +
  'vec3 n=normalize(vN);float d=max(dot(n,uL),0.0);float t=d>0.62?1.0:(d>0.22?0.8:0.6);vec3 c=vC*mix(t,1.0,uGlow);gl_FragColor=vec4(mix(c,uSky,fog),1.0);}';
var prog, A = {}, U = {}, STAT = null, INK = null, UB = {}, SKY0 = [0.97, 0.78, 0.55], SKYB = [0.33, 0.39, 0.37], SKY = SKY0.slice(), FOG = [60, 80, 0.85];
function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function buf(arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; }
function mesh(P, N, Cc) { return { p: buf(P), n: buf(N), c: buf(Cc), k: P.length / 3 }; }
/* hornea una pieza del mundo en arreglos (escala, giro y traslado en CPU); grow > 0 = casco de contorno */
function bake(out, f, x, y, z, sx, sy, sz, ry, col, grow) {
  var u = UNIT[f], c = Math.cos(ry), s = Math.sin(ry);
  if (grow) { sx += grow * (f === 'caja' ? 2 : 1); sz += grow * (f === 'caja' ? 2 : 1); sy += grow * 2; y -= grow; }
  for (var i = 0; i < u.P.length; i += 3) {
    var px = u.P[i] * sx, py = u.P[i + 1] * sy, pz = u.P[i + 2] * sz;
    out.P.push(x + px * c + pz * s, y + py, z - px * s + pz * c);
    var nx = u.N[i] / sx, ny = u.N[i + 1] / sy, nz = u.N[i + 2] / sz, l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    out.N.push(nx * c + nz * s, ny, -nx * s + nz * c); out.C.push(col[0], col[1], col[2]);
  }
}
function initGL() {
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('programa');
  gl.useProgram(prog);
  ['aP', 'aN', 'aC'].forEach(function (k) { A[k] = gl.getAttribLocation(prog, k); });
  ['uVP', 'uM', 'uT', 'uCam', 'uL', 'uSky', 'uFg', 'uInk', 'uGlow'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
  var st = { P: [], N: [], C: [] }, ink = { P: [], N: [], C: [] };
  bake(st, 'cil', 0, -0.6, 0, W.ISLA.r, 0.6, W.ISLA.r, 0, hexRGB(W.ISLA.c), 0); bake(ink, 'cil', 0, -0.6, 0, W.ISLA.r, 0.6, W.ISLA.r, 0, [0, 0, 0], 0.25);
  bake(st, 'cil', 0, -3.2, 0, W.ISLA.r - 1, 2.6, W.ISLA.r - 1, 0, hexRGB('#6b4a3a'), 0);
  W.PIEZAS.forEach(function (p) {
    var sx = p.f === 'caja' ? p.s[0] : p.s[0], sz = p.f === 'caja' ? p.s[2] : p.s[0], col = hexRGB(p.c);
    bake(st, p.f, p.p[0], p.p[1], p.p[2], sx, p.s[1], sz, p.ry, col, 0);
    if (p.z !== 'camino') bake(ink, p.f, p.p[0], p.p[1], p.p[2], sx, p.s[1], sz, p.ry, col, p.s[1] < 0.2 ? 0.08 : 0.06);
  });
  STAT = mesh(st.P, st.N, st.C); INK = mesh(ink.P, ink.N, ink.C);
  for (var k in UNIT) { var w = []; for (var i = 0; i < UNIT[k].P.length; i++) w.push(1); UB[k] = mesh(UNIT[k].P, UNIT[k].N, w); }
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  var L = [0.45, 0.8, 0.35], l = Math.hypot(L[0], L[1], L[2]); gl.uniform3f(U.uL, L[0] / l, L[1] / l, L[2] / l);
}
function bind(m) {
  gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(A.aP); gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.n); gl.enableVertexAttribArray(A.aN); gl.vertexAttribPointer(A.aN, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.c); gl.enableVertexAttribArray(A.aC); gl.vertexAttribPointer(A.aC, 3, gl.FLOAT, false, 0, 0);
}
var ID = model(0, 0, 0, 1, 1, 1, 0), DRAWS = 0;
/* pieza dinámica: cuerpo + contorno */
function part(f, x, y, z, sx, sy, sz, ry, col, glow) {
  var g = 0.05, gx = f === 'caja' ? 2 * g : g;
  bind(UB[f]);
  gl.uniform1f(U.uInk, 0); gl.uniform1f(U.uGlow, glow ? 0.7 : 0); gl.uniform3fv(U.uT, col); gl.cullFace(gl.BACK);
  gl.uniformMatrix4fv(U.uM, false, model(x, y, z, sx, sy, sz, ry)); gl.drawArrays(gl.TRIANGLES, 0, UB[f].k);
  gl.uniform1f(U.uInk, 1); gl.cullFace(gl.FRONT);
  gl.uniformMatrix4fv(U.uM, false, model(x, y - g, z, sx + gx, sy + 2 * g, sz + gx, ry)); gl.drawArrays(gl.TRIANGLES, 0, UB[f].k);
  DRAWS += 2;
}

/* ---------------- estado del jugador ---------------- */
var PL = { x: 0, z: 6, a: Math.PI, hp: 1, max: 1, cd: 0, walk: 0, hitT: 0, dead: 0 }, CAM = { yaw: 0, zoom: 0.45, tz: 0.45 }, FOE = [], FX = [];
var INP = { x: 0, y: 0, k: {} }, time = 0, saveT = 0, zonaAct = '', near = null, meter = null, msgT = 0, last = 0;
var COLS = W.PIEZAS.filter(function (p) { return p.sol; }).map(function (p) {
  return p.f === 'caja' ? { x: p.p[0], z: p.p[2], r: Math.max(0.35, Math.min(p.s[0], p.s[2]) / 2 + 0.05), box: p } : { x: p.p[0], z: p.p[2], r: p.s[0] + 0.05 };
});
function look3() { return S.look || { skin: 0, shirt: 0, hair: 0 }; }
function stats() { return C.combat(S); }
function load() {
  var raw = null; try { raw = localStorage.getItem(SKEY); } catch (e) { }
  S = raw ? C.deserialize(raw) : null;
  if (!S) { VISITA = true; S = C.newState({ name: 'Visitante', origin: 'discipulo', now: Date.now() }); }
  var st = stats(); PL.max = st.maxHp; PL.hp = S.hp > 0 ? Math.min(S.hp, PL.max) : PL.max;
  var ini = W.INICIO[S.zone] || W.INICIO.plaza; PL.x = ini[0]; PL.z = ini[1];
  if (!VISITA) { var off = C.offline(S, Date.now()); if (off && off.oro > 0) toast('Mientras no jugabas tu negocio ganó ● ' + C.fmt(off.oro)); }
  $('cvTxt').innerHTML = VISITA ? 'No hay partida en este dispositivo: juegas en <b>modo visita</b> (no se guarda). Crea tu personaje en el juego 2D y vuelve: aquí estará tu mismo personaje.'
    : 'Hola, <b>' + esc(S.name) + '</b>. Es tu misma partida (⚡ ' + C.fmt(C.poder(S)) + '): lo que ganes aquí también vale en el 2D.';
  if (S.cfg && S.cfg.calm) document.body.classList.add('calm');
}
function save() { if (VISITA || !S) return; S.last = Date.now(); S.hp = Math.round(PL.hp); try { localStorage.setItem(SKEY, C.serialize(S)); } catch (e) { } }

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
  var best = null; C.BLD.forEach(function (b) { if (C.bUnlocked(S, b.id)) { var c = C.bCost(b.id, S.tyc[b.id] || 0); if (!best || (c <= S.oro && b.i > best.b.i) || (best.c > S.oro && c < best.c)) best = { b: b, c: c, n: b.n }; } });
  return best;
}
function hud() {
  $('cP').textContent = C.fmt(C.poder(S)); $('cO').textContent = C.fmt(S.oro);
  $('bHp').style.transform = 'scaleX(' + C.clamp(PL.hp / PL.max, 0, 1) + ')'; $('bEn').style.transform = 'scaleX(' + C.clamp(S.en / C.enMax(S), 0, 1) + ')';
  var z = zonaDe(PL.x, PL.z); if (z !== zonaAct) { zonaAct = z; $('zN').textContent = z ? C.ZONES[z].n : 'Camino'; }
  var a = $('bAct'), by = $('bBuy');
  if (near && near.k !== 'pelea' && near.k !== 'cofres') { a.hidden = false; a.textContent = near.k === 'granja' ? granjaTxt() : near.k === 'pesca' ? pescaTxt() : ({ entrenar: 'ENTRENAR', oro: 'GANAR ORO', info: 'HABLAR', torneo: 'HABLAR' })[near.k] || 'ACCIÓN'; } else a.hidden = true;
  var nb = near && near.k === 'oro' ? nextBuy() : near && near.k === 'granja' ? nextFarm() : null;
  by.hidden = !nb; if (nb) { by.textContent = 'COMPRAR ' + nb.n + ' · ● ' + C.fmt(nb.c); by.disabled = nb.c > S.oro; }
  var cb = $('cB'); cb.hidden = !BOS.on; if (BOS.on) cb.textContent = '🎒 ' + BOS.bag.n + (BOS.bag.n === 1 ? ' cofre' : ' cofres');
}

/* ---------------- Huertos del Valle (farmWater, farmHarvest, farmBuy de core.js) ---------------- */
function plotNear() { var best = -1, bd = 2; W.PARCELAS.forEach(function (P) { if (P.i >= S.farm.p.length) return; var d = Math.hypot(P.x - PL.x, P.z - PL.z); if (d < bd) { bd = d; best = P.i; } }); return best; }
function maduras() { var n = 0; S.farm.p.forEach(function (p) { if (p >= 1) n++; }); return n; }
function granjaTxt() { var i = plotNear(); if (i >= 0) return S.farm.p[i] >= 1 ? 'COSECHAR' : 'REGAR · ⚡1'; return maduras() ? 'COSECHAR TODO (' + maduras() + ')' : 'HUERTO'; }
var FARMN = { plot: 'PARCELA', lv: 'ABONO', auto: 'AYUDANTE' };
function nextFarm() { var best = null; ['plot', 'lv', 'auto'].forEach(function (k) { var c = C.farmCost(S, k); if (c && (!best || c < best.c)) best = { k: k, c: c, n: FARMN[k] }; }); return best; }
function granja() {
  var i = plotNear(), P = i >= 0 ? W.PARCELAS[i] : null;
  if (i >= 0 && S.farm.p[i] >= 1) { var o = C.farmHarvest(S, i); float('+● ' + C.fmt(o), P.x, 1.6, P.z, 'g'); PL.hitT = 0.2; return; }
  if (i >= 0) { if (C.farmWater(S, i)) float('💧 +15%', P.x, 1.4, P.z); else toast('Sin energía: medita en la Cascada Serena o espera', true); PL.hitT = 0.2; return; }
  var tot = 0; S.farm.p.forEach(function (p, k) { if (p >= 1) tot += C.farmHarvest(S, k); });
  if (tot) { float('+● ' + C.fmt(tot), PL.x, 2.4, PL.z, 'g'); save(); } else say(C.ZONES.huertos.n, near.txt.replace(/^[^:]+: ?/, ''));
}
/* ---------------- pesca en la fuente (fishRoll y fishCatch de core.js): lanzar con la barra → esperar → tirar ---------------- */
var PESCA = null;
function pescaTxt() { return !PESCA ? (meter ? '¡LANZAR!' : 'PESCAR') : PESCA.ph === 'bite' ? '¡TIRA!' : 'ESPERANDO…'; }
function pesca() {
  if (!PESCA && !meter) { meter = { act: 'pesca', st: near.id, t: 0, g0: 0.3 + Math.random() * 0.4 }; $('meter').hidden = false; $('mtG').style.left = (meter.g0 * 100) + '%'; $('mtT').textContent = '¡LANZA EN LO VERDE!'; return; }
  if (!PESCA) { var pos = (Math.sin(meter.t * 2.6) + 1) / 2, q = pos >= meter.g0 && pos <= meter.g0 + 0.18 ? 1 : Math.abs(pos - meter.g0 - 0.09) < 0.25 ? 0.5 : 0;
    meter = null; $('meter').hidden = true; PESCA = { ph: 'wait', t: 1.5 + Math.random() * 3, q: q }; float(q === 1 ? '¡LANZAMIENTO PERFECTO!' : 'Anzuelo al agua…', 0, 2.4, -4.4, q === 1 ? 'g' : ''); return; }
  if (PESCA.ph === 'bite') { var F = C.FISHI[C.fishRoll(Math.random, PESCA.q)], o = C.fishCatch(S, F.id); PESCA = null; PL.hitT = 0.25;
    float(F.ic + ' ' + F.n + '  +● ' + C.fmt(o), 0, 2.6, -4.4, F.i >= 3 ? 'g' : ''); if (F.i >= 5) toast('¡Pez raro! ' + F.ic + ' ' + F.n); save(); }
}
function pescaStep(dt) {
  if (!PESCA) return; if (!near || near.k !== 'pesca') { PESCA = null; return; }
  PESCA.t -= dt;
  if (PESCA.ph === 'wait' && PESCA.t <= 0) { PESCA.ph = 'bite'; PESCA.t = 1.1; float('¡PICÓ!', 0, 2.2, -4.4, 'r'); }
  else if (PESCA.ph === 'bite' && PESCA.t <= 0) { PESCA = null; toast('Se escapó… vuelve a lanzar', true); }
}
/* ---------------- Bosque de la Niebla (chestLoot y bankBag de core.js): lo que llevas solo cuenta si sales ---------------- */
var ZBOS = W.ZONAS.filter(function (Z) { return Z.id === 'bosque'; })[0], EBOS = W.ESTACIONES.filter(function (e) { return e.k === 'cofres'; })[0];
var BOS = { on: false, bag: { n: 0, o: 0, ch: 0, gem: 0 }, ch: [], sh: [], t: 0 };
function libre(x, z) { for (var i = 0; i < COLS.length; i++) if (Math.hypot(COLS[i].x - x, COLS[i].z - z) < COLS[i].r + 0.9) return false; return true; }
function bosqueEntra() {
  BOS.on = true; BOS.ch = []; BOS.sh = []; BOS.t = 0; BOS.bag = { n: 0, o: 0, ch: 0, gem: 0 };
  for (var k = 0, tries = 0; k < 5 && tries < 200; tries++) {
    var a = Math.random() * 6.2832, r = 2 + Math.random() * (EBOS.r - 3.5), x = ZBOS.x + Math.cos(a) * r, z = ZBOS.z + Math.sin(a) * r;
    if (libre(x, z)) { BOS.ch.push({ x: x, z: z, d: r < 5 ? 2 : r < 8.5 ? 1 : 0 }); k++; }
  }
  toast('🌫️ La niebla se cierra. Busca cofres y sal con vida.');
}
function bosqueSale() {
  if (BOS.bag.n > 0 && C.bankBag(S, BOS.bag)) { toast('¡Saliste con vida! +● ' + C.fmt(BOS.bag.o) + '  +✧ ' + BOS.bag.ch + (BOS.bag.gem ? '  +💎 ' + BOS.bag.gem : '')); save(); }
  BOS.on = false; BOS.ch = []; BOS.sh = [];
}
function bosqueStep(dt) {
  if (!ZBOS || !EBOS) return; var d = Math.hypot(PL.x - ZBOS.x, PL.z - ZBOS.z);
  var b = C.clamp((EBOS.r + 4 - d) / 7, 0, 1); /* niebla: se cierra al entrar */
  for (var k = 0; k < 3; k++) SKY[k] = SKY0[k] + (SKYB[k] - SKY0[k]) * b;
  FOG[0] = 60 - 56 * b; FOG[1] = 80 - 62 * b; FOG[2] = 0.85 + 0.12 * b;
  if (!BOS.on && d < EBOS.r - 1 && !PL.dead) bosqueEntra(); else if (BOS.on && d > EBOS.r + 1.5) bosqueSale();
  if (!BOS.on) return; BOS.t += dt;
  BOS.ch = BOS.ch.filter(function (c) {
    if (Math.hypot(c.x - PL.x, c.z - PL.z) > 1.3) return true;
    var L = C.chestLoot(S, Math.random, c.d); BOS.bag.n++; BOS.bag.o += L.o; BOS.bag.ch += L.ch; BOS.bag.gem += L.gem;
    float('📦 +● ' + C.fmt(L.o) + (L.gem ? ' +💎' : ''), c.x, 1.6, c.z, 'g'); return false;
  });
  var maxSh = Math.min(4, 1 + BOS.bag.n), dif = DIF[S.cfg ? S.cfg.dif | 0 : 1] || 1;
  if (BOS.sh.length < maxSh && BOS.t > 3 && Math.random() < dt * 0.35) {
    var a = Math.random() * 6.2832, x = ZBOS.x + Math.cos(a) * (EBOS.r - 1.5), z = ZBOS.z + Math.sin(a) * (EBOS.r - 1.5);
    if (Math.hypot(x - PL.x, z - PL.z) > 6) BOS.sh.push({ x: x, z: z, a: 0 });
  }
  for (var i = 0; i < BOS.sh.length; i++) {
    var s = BOS.sh[i], dx = PL.x - s.x, dz = PL.z - s.z, dd = Math.hypot(dx, dz) || 1, sp = (dd < 9 ? 2.3 : 0.6) * dif; s.a = Math.atan2(dx, dz);
    s.x += dx / dd * sp * dt; s.z += dz / dd * sp * dt;
    if (dd < 0.9) { /* te alcanzó: pierdes la bolsa (nunca la vida ni lo ya guardado) */
      var perdi = BOS.bag.n; BOS.bag = { n: 0, o: 0, ch: 0, gem: 0 }; BOS.sh = [];
      toast(perdi ? 'Una sombra te alcanzó: soltaste ' + perdi + (perdi === 1 ? ' cofre' : ' cofres') + '. El miedo avisa, pero no manda.' : 'Una sombra pasó a tu lado… sigue buscando.', true);
      var ox = PL.x - ZBOS.x, oz = PL.z - ZBOS.z, ol = Math.hypot(ox, oz) || 1; PL.x += ox / ol * 2.5; PL.z += oz / ol * 2.5; collide(); break;
    }
  }
}

/* ---------------- acciones (todas con las reglas de core.js) ---------------- */
function act() {
  if (!near) return;
  if (near.k === 'granja') { granja(); return; }
  if (near.k === 'pesca') { pesca(); return; }
  if (near.k === 'entrenar') {
    if (!meter) { meter = { act: near.act, st: near.id, t: 0, g0: 0.35 + Math.random() * 0.3 }; $('mtT').textContent = '¡PEGA EN LO VERDE!'; $('meter').hidden = false; $('mtG').style.left = (meter.g0 * 100) + '%'; $('mtG').style.width = '18%'; return; }
    var pos = (Math.sin(meter.t * 2.6) + 1) / 2, inG = pos >= meter.g0 && pos <= meter.g0 + 0.18, cerca = pos >= meter.g0 - 0.12 && pos <= meter.g0 + 0.3;
    var q = inG ? 1 : cerca ? 0.6 : 0.25, g = C.train(S, meter.act, q), A = C.ACT[meter.act];
    if (g === -1) { toast('Sin energía: medita en la Cascada Serena', true); return; }
    float('+' + (g >= 0.1 ? g.toFixed(1) : g.toFixed(2)) + ' ' + ({ fue: 'FUERZA', tec: 'TÉCNICA', esp: 'ESPÍRITU' })[A.st] + (inG ? ' ¡PERFECTO!' : ''), PL.x, 2.6, PL.z, inG ? 'g' : '');
    meter.g0 = 0.1 + Math.random() * 0.7; $('mtG').style.left = (meter.g0 * 100) + '%'; PL.hitT = 0.25; return;
  }
  if (near.k === 'oro') { var o = C.tapOro(S); float('+● ' + C.fmt(o), 38, 2.4, 1.6); PL.hitT = 0.2; return; }
  if (near.k === 'info' || near.k === 'torneo') { var n = near.npc && C.NPC[near.npc] ? C.NPC[near.npc].n : C.ZONES[near.zona].n; say(n, near.txt.replace(/^[^:]+: ?/, ''), near.k === 'torneo'); }
}
function buy() {
  if (near && near.k === 'granja') { var nf = nextFarm(); if (nf && C.farmBuy(S, nf.k)) { toast('¡' + ({ plot: 'Nueva parcela', lv: 'Abono mejorado', auto: 'Ayudante contratado' })[nf.k] + '!'); save(); } return; }
  var nb = nextBuy(); if (nb && C.buyB(S, nb.b.id)) { var pr = C.prod(S); toast('¡' + nb.b.n + ' construido! Ahora produce ● ' + (pr < 10 ? pr.toFixed(1) : C.fmt(pr)) + '/s'); save(); } }
function hit() {
  if (PL.cd > 0 || PL.dead) return; var st = stats(); PL.cd = st.cd; PL.hitT = 0.22; var el = C.eqB(S).el, any = false;
  FOE.forEach(function (f) {
    if (f.hp <= 0) return; var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz); if (d > 2.3) return;
    var crit = Math.random() < st.crit, dm = st.atk * (crit ? 2 : 1) * C.afin(el, C.FOE_EL.eco);
    f.hp -= dm; f.kb = 0.25; f.x += dx / (d || 1) * 0.6; f.z += dz / (d || 1) * 0.6; any = true;
    float(Math.round(dm) + (crit ? '!' : ''), f.x, 2, f.z, 'r');
    if (f.hp <= 0) { var r = C.killReward(S, 'eco', f.eP); if (r) float('+' + r.g.toFixed(1) + ' poder  +● ' + r.o + (r.ch ? '  +✧' : ''), f.x, 2.8, f.z, 'g'); }
  });
  if (!any && near && near.k === 'entrenar') act();
}
function spawnFoes(dt) {
  var A = W.ESTACIONES.filter(function (e) { return e.k === 'pelea'; })[0]; if (!A) return;
  var inside = Math.hypot(PL.x - A.x, PL.z - A.z) < A.r + 5;
  FOE = FOE.filter(function (f) { return f.hp > 0 || (f.die -= dt) > 0; });
  if (!inside) { FOE = FOE.filter(function (f) { return f.hp <= 0; }); return; }
  var vivos = FOE.filter(function (f) { return f.hp > 0; }).length;
  if (vivos < 3 && Math.random() < dt * 0.8) {
    var eP = C.ringPower(S, 0), fs = C.foeStats('eco', eP, 'sombra'), ang = Math.random() * 6.28;
    FOE.push({ x: A.x + Math.cos(ang) * (A.r - 1), z: A.z + Math.sin(ang) * (A.r - 1), hp: fs.hp, max: fs.hp, dmg: fs.dmg, sp: C.FOES.eco.sp / 40, eP: eP, cd: 1, die: 0.6, kb: 0, a: 0 });
  }
}
var DIF = ED.id === 'anima' ? [0.7, 1, 1.3] : [1, 1, 1];
function foes(dt) {
  var st = stats();
  FOE.forEach(function (f) {
    if (f.hp <= 0) return; var dx = PL.x - f.x, dz = PL.z - f.z, d = Math.hypot(dx, dz); f.a = Math.atan2(dx, dz); f.cd -= dt; f.kb = Math.max(0, f.kb - dt);
    if (d > 1.3 && !f.kb) { f.x += dx / d * f.sp * dt; f.z += dz / d * f.sp * dt; }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead) {
      f.cd = C.FOES.eco.cd; var dm = f.dmg * (1 - st.def) * (DIF[S.cfg ? S.cfg.dif | 0 : 1] || 1); PL.hp -= dm; float('-' + Math.round(dm), PL.x, 2.4, PL.z, 'r');
      if (PL.hp <= 0) { PL.dead = 1.5; S.cnt.deaths++; toast('Caíste. Vuelves a la Plaza sin perder nada.', true); }
    }
  });
}

/* ---------------- entrada ---------------- */
addEventListener('keydown', function (e) {
  var k = e.key.toLowerCase(); INP.k[k] = 1;
  if (k === 'j' || k === ' ') { hit(); e.preventDefault(); } if (k === 'e' || k === 'enter') act(); if (k === 'q') CAM.yaw += 0.4;
  if (k === '+' || k === '=') CAM.tz = Math.min(1, CAM.tz + 0.15); if (k === '-') CAM.tz = Math.max(0, CAM.tz - 0.15);
});
addEventListener('keyup', function (e) { INP.k[e.key.toLowerCase()] = 0; });
var PTR = {}, joyId = null, joy0 = null, pinch = 0;
cv.addEventListener('pointerdown', function (e) {
  cv.setPointerCapture(e.pointerId); PTR[e.pointerId] = { x: e.clientX, y: e.clientY };
  if (e.pointerType !== 'mouse' && joyId === null && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.4) { joyId = e.pointerId; joy0 = { x: e.clientX, y: e.clientY }; }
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
$('bHit').addEventListener('click', hit); $('bAct').addEventListener('click', act); $('bBuy').addEventListener('click', buy);
$('bZin').addEventListener('click', function () { CAM.tz = Math.min(1, CAM.tz + 0.2); }); $('bZout').addEventListener('click', function () { CAM.tz = Math.max(0, CAM.tz - 0.2); });
$('msg').addEventListener('click', function (e) { if (e.target.tagName !== 'A') $('msg').hidden = true; });
document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
addEventListener('pagehide', save);

/* ---------------- simulación ---------------- */
/* Ánima: las zonas se abren con la historia (igual que zoneOpen() del 2D) */
var ZREQ = { tierras: 3, huertos: 5, coliseo: 7, bosque: 7, villa: 8 }, lockT = 0;
function zonaAbierta(z) { if (ED.id !== 'anima' || !(z in ZREQ)) return true; return S.story.i >= ZREQ[z] || C.ORIG[S.origin].z === z || S.zone === z; }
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
  if (l > 0.05 && !PL.dead) {
    var fx = -Math.sin(CAM.yaw), fz = -Math.cos(CAM.yaw), rx = Math.cos(CAM.yaw), rz = -Math.sin(CAM.yaw);
    var mx = fx * iy + rx * ix, mz = fz * iy + rz * ix, sp = st.spd / 26; /* fluidez arcade: ~6–8 m/s */
    var px = PL.x, pz = PL.z; PL.x += mx * sp * dt; PL.z += mz * sp * dt; PL.a = Math.atan2(mx, mz); PL.walk += dt * 9 * l; collide(); cerrojo(px, pz);
  }
  PL.cd = Math.max(0, PL.cd - dt); PL.hitT = Math.max(0, PL.hitT - dt);
  if (!FOE.some(function (f) { return f.hp > 0 && Math.hypot(f.x - PL.x, f.z - PL.z) < 6; })) PL.hp = Math.min(PL.max, PL.hp + st.regen * PL.max * dt * 3);
  near = null; var bd = 1e9;
  W.ESTACIONES.forEach(function (e) { var d = Math.hypot(e.x - PL.x, e.z - PL.z); if (d < e.r && d < bd && e.k !== 'pelea') { bd = d; near = e; } });
  if (!near) W.ESTACIONES.forEach(function (e) { if (e.k === 'pelea' && Math.hypot(e.x - PL.x, e.z - PL.z) < e.r) near = e; });
  if (meter && (!near || near.id !== meter.st)) { meter = null; $('meter').hidden = true; }
  if (meter) { meter.t += dt; $('mtK').style.left = ((Math.sin(meter.t * 2.6) + 1) / 2 * 100) + '%'; }
  spawnFoes(dt); foes(dt); pescaStep(dt); bosqueStep(dt);
  CAM.zoom += (CAM.tz - CAM.zoom) * Math.min(1, dt * 6);
  if (msgT > 0 && (msgT -= dt) <= 0) $('msg').hidden = true;
  saveT += dt; if (saveT > 10) { saveT = 0; save(); }
}

/* ---------------- dibujo ---------------- */
var TIERC = C.TIERS.map(function (t) { return hexRGB(t.c); }), BLDC = ['#f0b429', '#8d8676', '#a42cff', '#39c8ff', '#2dffb3', '#e0262f'].map(hexRGB);
function person(x, z, a, lk, el, walk, hitT, sc) {
  var sw = Math.sin(walk) * 0.18, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a), s = sc || 1;
  var skin = hexRGB(C.LOOK.skin[lk.skin] || C.LOOK.skin[0]), shirt = hexRGB(C.LOOK.shirt[lk.shirt] || C.LOOK.shirt[0]), hair = hexRGB(C.LOOK.hair[lk.hair] || C.LOOK.hair[0]), pants = hexRGB('#1b1b22');
  part('caja', x + rx * 0.18 * s + fx * sw * s, 0, z + rz * 0.18 * s + fz * sw * s, 0.28 * s, 0.8 * s, 0.3 * s, a, pants);
  part('caja', x - rx * 0.18 * s - fx * sw * s, 0, z - rz * 0.18 * s - fz * sw * s, 0.28 * s, 0.8 * s, 0.3 * s, a, pants);
  part('caja', x, 0.8 * s, z, 0.78 * s, 0.85 * s, 0.46 * s, a, shirt);
  var reach = hitT > 0 ? 0.45 : -sw;
  part('caja', x + rx * 0.52 * s + fx * reach * s, 0.95 * s, z + rz * 0.52 * s + fz * reach * s, 0.22 * s, 0.7 * s, 0.24 * s, a, skin);
  part('caja', x - rx * 0.52 * s + fx * sw * s, 0.95 * s, z - rz * 0.52 * s + fz * sw * s, 0.22 * s, 0.7 * s, 0.24 * s, a, skin);
  if (el) part('cil', x + rx * 0.52 * s + fx * reach * s, 1.05 * s, z + rz * 0.52 * s + fz * reach * s, 0.17 * s, 0.16 * s, 0.17 * s, a, el, 1);
  part('caja', x, 1.65 * s, z, 0.62 * s, 0.6 * s, 0.56 * s, a, skin);
  part('caja', x - fx * 0.04 * s, 2.15 * s, z - fz * 0.04 * s, 0.68 * s, 0.24 * s, 0.62 * s, a, hair);
  part('caja', x + fx * 0.29 * s + rx * 0.13 * s, 1.85 * s, z + fz * 0.29 * s + rz * 0.13 * s, 0.09 * s, 0.12 * s, 0.03 * s, a, [0.05, 0.05, 0.07]);
  part('caja', x + fx * 0.29 * s - rx * 0.13 * s, 1.85 * s, z + fz * 0.29 * s - rz * 0.13 * s, 0.09 * s, 0.12 * s, 0.03 * s, a, [0.05, 0.05, 0.07]);
}
var NPCPOS = W.ESTACIONES.filter(function (e) { return e.npc; });
function draw() {
  var dpr = Math.min(devicePixelRatio || 1, 2) * (QUAL < 1 ? 0.75 : 1), w = Math.floor(cv.clientWidth * dpr), h = Math.floor(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(SKY[0], SKY[1], SKY[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  var z = CAM.zoom, dist = 30 - 24 * z, pitch = 1.08 - 0.78 * z, tx = PL.x, ty = 1.2, tz = PL.z;
  var eye = [tx + Math.sin(CAM.yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(CAM.yaw) * Math.cos(pitch) * dist];
  var VP = mul(persp(0.9, w / h, 0.3, 260), look(eye, [tx, ty, tz])); VPm = VP;
  gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uCam, eye); gl.uniform3fv(U.uSky, SKY); gl.uniform3fv(U.uFg, FOG); gl.uniform3f(U.uT, 1, 1, 1); gl.uniform1f(U.uGlow, 0);
  DRAWS = 0;
  gl.uniformMatrix4fv(U.uM, false, ID);
  bind(STAT); gl.uniform1f(U.uInk, 0); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, STAT.k);
  bind(INK); gl.uniform1f(U.uInk, 1); gl.cullFace(gl.FRONT); gl.drawArrays(gl.TRIANGLES, 0, INK.k); DRAWS += 2;
  /* edificios del tycoon: crecen con tu negocio real */
  W.LOTES.forEach(function (L) {
    var b = C.BLD[L.i], n = S.tyc[b.id] || 0; if (!n) return; var hh = 1.6 + Math.min(n, 30) * 0.22, ry = Math.atan2(38 - L.x, -L.z);
    part('caja', L.x, 0.2, L.z, 3, hh, 3, ry, BLDC[L.i]); part('cono', L.x, 0.2 + hh, L.z, 2.3, 1.3, 2.3, ry + 0.785, hexRGB('#0b0b0f'));
  });
  /* parcelas de los Huertos: las tuyas con tierra; el cultivo crece con s.farm.p (dorado = listo) */
  var pn = near && near.k === 'granja' ? plotNear() : -1;
  W.PARCELAS.forEach(function (P) {
    if (P.i >= S.farm.p.length || Math.hypot(P.x - PL.x, P.z - PL.z) > 70) return; var g = S.farm.p[P.i];
    part('caja', P.x, 0.06, P.z, 2.2, 0.14, 2.2, 0, P.i === pn ? hexRGB('#a8740c') : hexRGB('#5a3a22'));
    if (g > 0.03) part('cil', P.x, 0.2, P.z, 0.25 + g * 0.35, 0.15 + g * 0.9, 0.25 + g * 0.35, 0, g >= 1 ? hexRGB('#f0b429') : hexRGB('#3f9d3a'), g >= 1 ? 1 : 0);
  });
  /* Bosque: cofres de esta visita y sombras */
  BOS.ch.forEach(function (c) { part('caja', c.x, 0, c.z, 0.9, 0.55, 0.6, 0.3, hexRGB('#8a5a34')); part('caja', c.x, 0.55, c.z, 0.95, 0.18, 0.65, 0.3, hexRGB('#f0b429'), 1); });
  BOS.sh.forEach(function (s) { var bob = Math.sin(time * 5 + s.x) * 0.12; part('cono', s.x, bob, s.z, 0.6, 2, 0.6, s.a, hexRGB('#111418')); part('caja', s.x + Math.sin(s.a) * 0.32, 1.3 + bob, s.z + Math.cos(s.a) * 0.32, 0.4, 0.08, 0.08, s.a, hexRGB('#39c8ff'), 1); });
  /* NPC */
  NPCPOS.forEach(function (e, i) { var c = hexRGB(C.NPC[e.npc].c); person(e.x, e.z, Math.atan2(PL.x - e.x, PL.z - e.z), { skin: i % 5, shirt: 0, hair: 0 }, null, 0, 0, 1); part('cil', e.x, 2.6, e.z, 0.12, 0.5 + Math.sin(time * 3 + i) * 0.1, 0.12, 0, c, 1); });
  /* enemigos */
  FOE.forEach(function (f) {
    var k = f.hp > 0 ? 1 : Math.max(0.01, f.die / 0.6), bob = Math.sin(time * 6 + f.x) * 0.08;
    part('cil', f.x, bob, f.z, 0.55 * k, 1.2 * k, 0.55 * k, 0, hexRGB('#2a1f3a'));
    part('caja', f.x + Math.sin(f.a) * 0.45, 0.8 * k + bob, f.z + Math.cos(f.a) * 0.45, 0.5 * k, 0.12, 0.1, f.a, hexRGB('#ff2fb3'), 1);
    if (f.hp > 0) part('caja', f.x, 1.65, f.z, 1.1 * C.clamp(f.hp / f.max, 0.02, 1), 0.12, 0.12, CAM.yaw + 1.5708, hexRGB('#e0262f'), 1);
  });
  /* jugador */
  var eb = C.eqB(S);
  if (!PL.dead || Math.floor(time * 10) % 2) person(PL.x, PL.z, PL.a, look3(), hexRGB(C.EL[eb.el].c), PL.walk, PL.hitT, 1);
  part('cil', PL.x, 0.06, PL.z, 0.75, 0.02, 0.75, 0, TIERC[eb.t] || TIERC[0], 1);
  if (near && near.k !== 'pelea') part('cono', near.x, 3.4 + Math.sin(time * 4) * 0.2, near.z, 0.35, -0.6, 0.35, time, hexRGB('#f0b429'), 1);
}
var VPm = null, QUAL = 1;
function proj(x, y, z) { var m = VPm, X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Wc = m[3] * x + m[7] * y + m[11] * z + m[15]; if (Wc <= 0) return null; return [(X / Wc * 0.5 + 0.5) * innerWidth, (0.5 - Y / Wc * 0.5) * innerHeight]; }
function fx(dt) {
  FX = FX.filter(function (f) {
    f.life -= dt; f.y += dt * 1.2;
    if (!f.el) { f.el = document.createElement('div'); f.el.className = 'f ' + f.c; f.el.textContent = f.t; $('fl').appendChild(f.el); }
    var p = proj(f.x, f.y, f.z); if (p) { f.el.style.left = p[0] + 'px'; f.el.style.top = p[1] + 'px'; f.el.style.opacity = Math.min(1, f.life * 2); }
    if (f.life <= 0) { f.el.remove(); return false; } return true;
  });
}
var fpsT = 0, fpsN = 0, FPS = 60;
function frame(t) {
  var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
  if (running) { step(dt); draw(); fx(dt); hud(); }
  fpsN++; fpsT += dt; if (fpsT > 2) { FPS = fpsN / fpsT; fpsN = 0; fpsT = 0; if (FPS < 40 && QUAL === 1) QUAL = 0.75; }
  requestAnimationFrame(frame);
}
var running = false;
function start() { $('cover').hidden = true; running = true; if (VISITA) toast('Modo visita: no se guarda'); }
function boot() {
  if (!gl) { $('cvTxt').textContent = 'Este dispositivo no tiene WebGL: juega la versión 2D, que funciona en todos.'; $('cvGo').hidden = true; return; }
  try { initGL(); } catch (e) { $('cvTxt').textContent = 'No se pudo iniciar el 3D en este dispositivo. Juega la versión 2D.'; $('cvGo').hidden = true; return; }
  load(); hud(); $('cvGo').addEventListener('click', start); requestAnimationFrame(frame);
}
if (QA) window.__bdp3d = {
  C: C, W: W, get S() { return S; }, PL: PL, CAM: CAM, get near() { return near; }, get foes() { return FOE; }, get draws() { return DRAWS; }, get fps() { return FPS; }, get visita() { return VISITA; },
  start: start, act: act, hit: hit, buy: buy, save: save, tp: function (x, z) { PL.x = x; PL.z = z; }, get bosque() { return BOS; }, get pesca() { return PESCA; }, plotNear: plotNear
};
boot();
