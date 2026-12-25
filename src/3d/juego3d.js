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
var VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uT;uniform vec3 uCam;varying vec3 vN;varying vec3 vC;varying float vD;varying vec2 vW;' +
  'void main(){vec4 w=uM*vec4(aP,1.0);vN=mat3(uM)*aN;vC=aC*uT;vD=distance(w.xyz,uCam);vW=w.xz;gl_Position=uVP*w;}';
var FS = 'precision mediump float;uniform vec3 uL;uniform vec3 uSky;uniform vec3 uF;uniform float uInk;uniform float uGlow;uniform vec4 uN;varying vec3 vN;varying vec3 vC;varying float vD;varying vec2 vW;' +
  'void main(){float fog=max(clamp((vD-uF.x)/uF.y,0.0,uF.z),uN.w*clamp((distance(vW,uN.xy)-uN.z)/2.5,0.0,1.0));if(uInk>0.5){gl_FragColor=vec4(mix(vec3(0.043,0.043,0.06),uSky,fog),1.0);return;}' +
  'vec3 n=normalize(vN);float d=max(dot(n,uL),0.0);float t=d>0.62?1.0:(d>0.22?0.8:0.6);vec3 c=vC*mix(t,1.0,uGlow);gl_FragColor=vec4(mix(c,uSky,fog),1.0);}';
var prog, A = {}, U = {}, STAT = null, INK = null, UB = {}, SKY = [0.97, 0.78, 0.55];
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
  ['uVP', 'uM', 'uT', 'uCam', 'uL', 'uSky', 'uInk', 'uGlow', 'uF', 'uN'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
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
  var L = [0.45, 0.8, 0.35], l = Math.hypot(L[0], L[1], L[2]); gl.uniform3f(U.uL, L[0] / l, L[1] / l, L[2] / l); gl.uniform3fv(U.uSky, SKY);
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
function look3() { var L = S.look || { skin: 0, shirt: 0, hair: 0 }; return { skin: L.skin, shirt: L.shirt, hair: L.hair, g: S.vis.gorro, gc: visRGB('gorro'), m: S.vis.mascara, mc: visRGB('mascara') }; }
function stats() { var s = C.combat(S); if (TR && TR.buf) { s = Object.assign({}, s); s.atk *= TR.buf.atk; s.maxHp *= TR.buf.hp; } return s; }
function load() {
  var raw = null; try { raw = localStorage.getItem(SKEY); } catch (e) { }
  S = raw ? C.deserialize(raw) : null;
  if (!S) { VISITA = true; S = C.newState({ name: 'Visitante', origin: 'discipulo', now: Date.now() }); }
  var st = stats(); PL.max = st.maxHp; PL.hp = S.hp > 0 ? Math.min(S.hp, PL.max) : PL.max;
  var ini = W.INICIO[S.zone] || W.INICIO.plaza; PL.x = ini[0]; PL.z = ini[1];
  if (!VISITA && S.pend) { var rp = C.applyTour(S, S.pend.r); setTimeout(function () { toast('Abandonaste el torneo: puesto #' + rp.rank + ' (−' + rp.pct + '% de poder)', true); }, 600); localStorage.setItem(SKEY, C.serialize(S)); }
  if (!VISITA && C.dailyCheck(S, Date.now())) setTimeout(function () { toast('¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón'); }, 900);
  if (!VISITA) { var off = C.offline(S, Date.now()); if (off && off.oro > 0) toast('Mientras no jugabas tu negocio ganó ● ' + C.fmt(off.oro)); }
  $('cvTxt').innerHTML = VISITA ? 'No hay partida en este dispositivo: juegas en <b>modo visita</b> (no se guarda). Crea tu personaje en el juego 2D y vuelve: aquí estará tu mismo personaje.'
    : 'Hola, <b>' + esc(S.name) + '</b>. Es tu misma partida (⚡ ' + C.fmt(C.poder(S)) + '): lo que ganes aquí también vale en el 2D.';
  if (S.cfg && S.cfg.calm) document.body.classList.add('calm');
}
var MKEY = 'bdp.med' + (ED.save || '');
function med(s) { try { var m = null; try { m = JSON.parse(localStorage.getItem(MKEY)); } catch (e) { } localStorage.setItem(MKEY, JSON.stringify(C.medNote(m, s, Date.now(), '3d'))); } catch (e) { } }
function save() { if (VISITA || !S) return; med(S); S.last = Date.now(); S.hp = Math.round(PL.hp); try { localStorage.setItem(SKEY, C.serialize(S)); } catch (e) { } }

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
function hit() {
  if (PL.cd > 0 || PL.dead) return; var st = stats(); PL.cd = st.cd; PL.hitT = 0.22; var el = C.eqB(S).el, any = false;
  PL.combo = time - (PL.lastHit || -9) < 0.9 ? (PL.combo || 0) + 1 : 1; PL.lastHit = time; var c3 = PL.combo % 3 === 0 ? st.combo3 || 1 : 1;
  FOE.forEach(function (f) {
    if (f.hp <= 0) return; var dx = f.x - PL.x, dz = f.z - PL.z, d = Math.hypot(dx, dz); if (d > 2.3) return;
    var crit = Math.random() < st.crit, dm = st.atk * (crit ? 2 : 1) * c3 * C.afin(el, f.el || C.FOE_EL[f.t]);
    f.hp -= dm; f.kb = 0.25; f.x += dx / (d || 1) * 0.6; f.z += dz / (d || 1) * 0.6; any = true;
    var go = crit && RU.golpe(); if (go) float(go.t, f.x, 2.9, f.z, 'g');
    float(Math.round(dm) + (crit ? '!' : '') + (c3 > 1 ? ' COMBO' : ''), f.x, 2, f.z, 'r'); if (f.wd > 0 && c3 > 1) f.wd = 0;
    if (f.hp <= 0 && f.t === 'sombra') float('se desvanece…', f.x, 2.6, f.z);
    else if (f.hp <= 0 && !f.duel) { var r = C.killReward(S, f.t, f.eP); if (r) float('+' + r.g.toFixed(1) + ' poder  +● ' + r.o + (r.ch ? '  +✧' : ''), f.x, 2.8, f.z, 'g'); }
  });
  if (!any && near && near.k === 'entrenar') act();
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
var DIF = ED.id === 'anima' ? [0.7, 1, 1.3] : [1, 1, 1];
function golpeRival(f, st) { var dm = f.dmg * (1 - st.def) * (DIF[S.cfg ? S.cfg.dif | 0 : 1] || 1) * (f.el ? C.afin(f.el, C.eqB(S).el) : 1); PL.hp -= dm; float('-' + Math.round(dm), PL.x, 2.4, PL.z, 'r'); }
function foes(dt) {
  var st = stats();
  FOE.forEach(function (f) {
    if (f.hp <= 0 || (f.duel && TR && TR.cd > 0)) return; var dx = PL.x - f.x, dz = PL.z - f.z, d = Math.hypot(dx, dz); f.a = Math.atan2(dx, dz); f.cd -= dt; f.kb = Math.max(0, f.kb - dt);
    if (f.wd > 0) { if ((f.wd -= dt) <= 0) { f.wd = 0; f.cd = C.FOES[f.t].cd; if (d <= 1.7 && !PL.dead) golpeRival(f, st); else float('¡FALLÓ!', f.x, 2.4, f.z, 'g'); } }
    else if (d > 1.3 && !f.kb) { f.x += dx / d * f.sp * dt; f.z += dz / d * f.sp * dt; }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead && f.t === 'sombra') { f.cd = 2.5; soltarBolsa('Una Sombra te asustó'); PL.x -= dx / (d || 1) * -2.2; PL.z -= dz / (d || 1) * -2.2; collide(); }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead && C.FOES[f.t].pvp) { f.wd = C.FOES[f.t].wind; }
    else if (d <= 1.4 && f.cd <= 0 && !PL.dead) {
      f.cd = C.FOES[f.t].cd; var dm = f.dmg * (1 - st.def) * (DIF[S.cfg ? S.cfg.dif | 0 : 1] || 1) * (f.el ? C.afin(f.el, C.eqB(S).el) : 1); PL.hp -= dm; float('-' + Math.round(dm), PL.x, 2.4, PL.z, 'r');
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
  if (k === 'j' || k === ' ') { hit(); e.preventDefault(); } if (k === 'e' || k === 'enter') act(); if (k === 'q') CAM.yaw += 0.4;
  if (k === '+' || k === '=') CAM.tz = Math.min(1, CAM.tz + 0.15); if (k === '-') CAM.tz = Math.max(0, CAM.tz - 0.15);
});
addEventListener('keyup', function (e) { var k = e.key.toLowerCase(); INP.k[k] = 0; if (PZ && (k === 'e' || k === 'enter')) pescaAct(false); });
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
$('bAct').addEventListener('pointerdown', function () { pescaAct(true); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { $('bAct').addEventListener(t, function () { if (PZ) pescaAct(false); }); });
$('bHit').addEventListener('click', hit); $('bAct').addEventListener('click', act); $('bBuy').addEventListener('click', buy);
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
function tabs(on) { return '<div class="tabs">' + [['mision', 'Misión'], ['cron', 'Crónicas'], ['tablon', 'Tablón'], ['rank', 'Ranking'], ['armario', 'Armario'], ['tienda', 'Tienda']].map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '"' + (t[0] === on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + bt('close', '', 'Volver', 'red') + '</div>'; }
var PANS = {
  mision: function () {
    var st = C.STORY[S.story.i], h = '<span class="k">' + esc(S.title || 'Sin título') + ' · ⚡ ' + C.fmt(C.poder(S)) + ' · ◆ ' + S.gemas + '</span><h2>' + esc(S.name) + '</h2>';
    h += '<div class="vin"><b>' + esc($('qA').textContent) + '</b><br>' + esc($('qT').textContent) + '<br>' + esc($('qH').textContent) + '</div>';
    if (st.o && st.o.k === 'none') h += '<p>Tu historia principal terminó. Ahora Ánima te escribe Crónicas nuevas con lo que haces.</p>';
    return h + RU.salta() + PANS.secundarias() + '<p>Maestra Ren (Dojo): equipo y estilos. Don Tobías (Forja): brazaletes. Capitana Sol (Plaza): clanes. Abuela Rosa (Huertos): la granja. Tu casa está en Villa Serena. Todo lo que ganas aquí vale en el 2D.</p>';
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
var MENU = { ruta: 1, novela: 1, coop: 1, mision: 1, cron: 1, armario: 1, tablon: 1, tienda: 1, rank: 1 };
function openPan(n, a) { PAN = { n: n, a: a }; $('pan').hidden = false; renderPan(); }
function renderPan() { if (!PAN) return; $('pc').innerHTML = (MENU[PAN.n] ? tabs(PAN.n) : '') + PANS[PAN.n](PAN.a); }
function closePan() { PAN = null; $('pan').hidden = true; questBox(); }
var ACTS = {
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
  if (ca) part('caja', PL.x - fx * 0.3, 0.55, PL.z - fz * 0.3, 0.72, 1.15, 0.07, a + sw, ca);
  if (au) for (var i = 0; i < 4; i++) { var t = time * 2 + i * 1.5708; part('caja', PL.x + Math.cos(t) * 0.95, 0.5 + 0.9 * ((i & 1) + Math.sin(time * 3 + i)) * 0.5, PL.z + Math.sin(t) * 0.95, 0.12, 0.12, 0.12, t, au, 1); }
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
      if (l < 0.6) { var dm = st.maxHp * 0.21; PL.hp -= dm; float('-' + Math.round(dm), PL.x, 2.4, PL.z, 'r'); var q2 = sitio(9.5); e.x = q2.x; e.z = q2.z; }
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
  if (res.rank === 1 && C.STORY[S.story.i].id === 'c5') dialog([['vant', 'Felicidades, campeón. Sube a mi palco… y veamos cuánto vale tu poder contra el de miles.']], function () {
    TR = { buf: { atk: 1.1, hp: 1.1 }, L: C.league('') }; openPan('cine', { t: 'EL PALCO DEL ANFITRIÓN', s: 'Vant pelea con el poder robado de miles. No te quedes quieto.', cb: function () { duelGo({ t: 'vant', eP: C.poder(S) * 1.25, n: 'VANT', el: 'sombra', h: 280 }); } });
  });
  else if (res.rank === 1 && C.STORY[S.story.i].id === 'e7') dialog([['nar', 'El estadio enmudece. Nadie recuerda quién era el campeón anterior. Nadie recuerda… nada.'], ['nadie', 'Felicidades. En un rato tampoco se acordarán de ti.']], function () {
    TR = { buf: { atk: 1.1, hp: 1.1 }, L: C.league(''), who: 'nadie' }; openPan('cine', { t: 'EL SIN NOMBRE', s: 'Ha borrado tantas historias que ya no recuerda la suya. No te detengas.', cb: function () { duelGo({ t: 'vant', eP: C.poder(S) * 1.45, n: '¿¿¿???', el: 'luz', h: 281 }); } });
  });
  else storyCheck();
}
PANS.tour = function () {
  var p = C.poder(S), h = '<span class="k">COLISEO DEL ECLIPSE · 100 JUGADORES</span><h2>Torneo Mundial</h2><div class="vin">FASE 1 · LA NOCHE: sobrevive a las Sombras con tu luz (100 → 32).<br>FASE 2 · EL CERCO: la niebla se cierra; quédate dentro (32 → 16).<br>FASE 3 · DUELOS: hasta la final, con una ventaja antes de cada uno.<br>REGLA: pierdes el % de tu poder igual a tu puesto. Campeón = 0%.</div>';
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
  TR.sh.forEach(function (e) { var k = e.lit ? 0.85 : 1; part('cono', e.x, 0, e.z, 0.7 * k, 2.4 * k, 0.7 * k, 0, e.lit ? [0.36, 0.33, 0.44] : hexRGB('#0b0b0f')); part('caja', e.x + Math.sin(e.a) * 0.4, 1.7 * k, e.z + Math.cos(e.a) * 0.4, 0.45 * k, 0.1, 0.1, e.a, hexRGB('#f2e8d5'), 1); });
  TR.bots.forEach(function (b) { var B = TR.field[b.fi]; person(b.x, b.z, b.a, { skin: B.h % 5, shirt: B.h % 8, hair: B.h % 6 }, hexRGB(C.EL[B.el].c), b.w, 0, 1); });
  if (TR.ph === 'cerco') { var r = cercoR(); for (var i = 0; i < 28; i++) { var a = i / 28 * 6.283 + time * 0.2; part('caja', COL.x + Math.cos(a) * r, 0.6 + Math.sin(time * 3 + i) * 0.2, COL.z + Math.sin(a) * r, 0.5, 1.2, 0.18, -a, hexRGB('#c77dff'), 1); } }
  if (TR.ph === 'duel' && TR.opp && TR.opp.hp > 0) { var f = TR.opp, vt = f.t === 'vant'; if (f.wd > 0) part('cil', f.x, 0.05, f.z, 1.7, 0.03, 1.7, 0, hexRGB('#e0262f'), 1); person(f.x, f.z, f.a, { skin: f.h % 5, shirt: vt ? 4 : f.h % 8, hair: vt ? 0 : f.h % 6 }, hexRGB(C.EL[f.el] ? C.EL[f.el].c : '#a42cff'), time * (f.kb ? 0 : 9), f.cd > (C.FOES[f.t].cd - 0.2) ? 0.2 : 0, vt ? 1.25 : 1); part('caja', f.x, vt ? 3.1 : 2.6, f.z, 1.4 * C.clamp(f.hp / f.max, 0.02, 1), 0.14, 0.14, CAM.yaw + 1.5708, hexRGB('#e0262f'), 1); }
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
  var h = '<span class="k">RANKING MUNDIAL · TU PUESTO #' + (me + 1) + ' DE ' + b.length + '</span><h2>Top de Ánima</h2>';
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
  var c = hexRGB(PETC[S.pet] || '#fff'), a = Math.atan2(dx, dz), hop = Math.abs(Math.sin(PET.w)) * 0.12;
  if (S.pet === 'luci') { part('caja', PET.x, 1.6 + Math.sin(time * 3) * 0.3, PET.z, 0.22, 0.22, 0.22, time * 2, c, 1); return; }
  part('caja', PET.x, 0.15 + hop, PET.z, 0.42, 0.34, 0.62, a, c); part('caja', PET.x + Math.sin(a) * 0.38, 0.38 + hop, PET.z + Math.cos(a) * 0.38, 0.36, 0.32, 0.3, a, c);
  part('cono', PET.x + Math.sin(a) * 0.38 + Math.cos(a) * 0.1, 0.7 + hop, PET.z + Math.cos(a) * 0.38 - Math.sin(a) * 0.1, 0.08, 0.16, 0.08, a, c);
  part('cono', PET.x + Math.sin(a) * 0.38 - Math.cos(a) * 0.1, 0.7 + hop, PET.z + Math.cos(a) * 0.38 + Math.sin(a) * 0.1, 0.08, 0.16, 0.08, a, c);
}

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
  if (lk.m) mascara3(x, z, a, fx, fz, rx, rz, s, lk);
  if (lk.g) gorro3(x, z, a, fx, fz, rx, rz, s, lk);
  part('caja', x + fx * 0.29 * s + rx * 0.13 * s, 1.85 * s, z + fz * 0.29 * s + rz * 0.13 * s, 0.09 * s, 0.12 * s, 0.03 * s, a, [0.05, 0.05, 0.07]);
  part('caja', x + fx * 0.29 * s - rx * 0.13 * s, 1.85 * s, z + fz * 0.29 * s - rz * 0.13 * s, 0.09 * s, 0.12 * s, 0.03 * s, a, [0.05, 0.05, 0.07]);
}
/* sombreros y máscaras de la Ruta en 3D: los mismos del 2D, en bloques */
function gorro3(x, z, a, fx, fz, rx, rz, s, lk) {
  var c = lk.gc, k = lk.g, T = 2.36 * s, w = [0.95, 0.9, 0.7];
  if (k === 'g_cinta') { part('caja', x, 2.02 * s, z, 0.72 * s, 0.14 * s, 0.68 * s, a, c); part('caja', x - fx * 0.5 * s, 1.85 * s, z - fz * 0.5 * s, 0.12 * s, 0.28 * s, 0.34 * s, a, c); }
  else if (k === 'g_paja') { part('cil', x, 2.24 * s, z, 0.8 * s, 0.07 * s, 0.8 * s, a, c); part('cono', x, 2.28 * s, z, 0.46 * s, 0.42 * s, 0.46 * s, a, c); }
  else if (k === 'g_visera') { part('caja', x, 2.1 * s, z, 0.74 * s, 0.12 * s, 0.7 * s, a, w); part('caja', x + fx * 0.36 * s, 1.9 * s, z + fz * 0.36 * s, 0.6 * s, 0.2 * s, 0.05 * s, a, c, 1); }
  else if (k === 'g_capucha') { part('caja', x - fx * 0.1 * s, 1.7 * s, z - fz * 0.1 * s, 0.76 * s, 0.8 * s, 0.56 * s, a, c); part('cono', x - fx * 0.12 * s, 2.45 * s, z - fz * 0.12 * s, 0.4 * s, 0.4 * s, 0.4 * s, a, c); }
  else if (k === 'g_orejas' || k === 'g_cuernos') [1, -1].forEach(function (d) { part('cono', x + rx * 0.24 * d * s, T, z + rz * 0.24 * d * s, 0.14 * s, (k === 'g_orejas' ? 0.32 : 0.55) * s, 0.14 * s, a, c); });
  else if (k === 'g_farol') { part('caja', x, 2.3 * s, z, 0.72 * s, 0.22 * s, 0.68 * s, a, [0.2, 0.2, 0.24]); part('caja', x + fx * 0.38 * s, 2.32 * s, z + fz * 0.38 * s, 0.2 * s, 0.2 * s, 0.14 * s, a, c, 1); }
  else if (k === 'g_corona') { part('caja', x, 2.36 * s, z, 0.7 * s, 0.14 * s, 0.64 * s, a, c, 1); for (var i = -1; i < 2; i++) part('cono', x + rx * 0.25 * i * s, 2.5 * s, z + rz * 0.25 * i * s, 0.1 * s, 0.26 * s, 0.1 * s, a, c, 1); }
  else if (k === 'g_halo') for (var j = 0; j < 8; j++) { var t = j / 8 * 6.283 + time; part('caja', x + Math.cos(t) * 0.42 * s, 2.72 * s, z + Math.sin(t) * 0.42 * s, 0.16 * s, 0.06 * s, 0.16 * s, t, c, 1); }
}
function mascara3(x, z, a, fx, fz, rx, rz, s, lk) {
  var c = lk.mc, k = lk.m, y = 1.72, h = 0.44, w = 0.6, o = 0.3, ox = 0;
  if (k === 'm_vendas') { y = 1.98; h = 0.12; } else if (k === 'm_panuelo') { y = 1.64; h = 0.22; } else if (k === 'm_visor') { y = 1.98; h = 0.05; } else if (k === 'm_luna') { w = 0.3; ox = 0.15; } else if (k === 'm_anfitrion') { y = 1.98; h = 0.16; } else if (k === 'm_zorro') { y = 1.7; h = 0.22; o = 0.36; w = 0.36; }
  part('caja', x + fx * o * s + rx * ox * s, y * s, z + fz * o * s + rz * ox * s, w * s, h * s, 0.05 * s, a, c, k === 'm_visor' ? 1 : 0);
  if (k === 'm_zorro') part('caja', x + fx * 0.3 * s, 1.98 * s, z + fz * 0.3 * s, 0.62 * s, 0.2 * s, 0.05 * s, a, c);
}
/* amigos de tu sala (coop.js) */
function amigos3() {
  COOP.cerca('', 3).forEach(function (q) {
    var d = q.dib, co = function (k) { var c = C.COSMI[q.v[k]]; return c ? hexRGB(c.c || C.EL[q.el].c) : null; }, ca = co('capa'), au = co('aura');
    person(d.x, d.y, d.d, { skin: q.l[0], shirt: q.l[1], hair: q.l[2], g: q.v.gorro, gc: co('gorro'), m: q.v.mascara, mc: co('mascara') }, hexRGB(C.EL[q.el].c), d.walk, d.atk ? 0.2 : 0, 1);
    if (ca) part('caja', d.x - Math.sin(d.d) * 0.3, 0.55, d.y - Math.cos(d.d) * 0.3, 0.72, 1.15, 0.07, d.d, ca);
    part('cil', d.x, 0.06, d.y, 0.8, 0.02, 0.8, 0, au || hexRGB('#39c8ff'), 1);
    if (!d.et || d.et < time) { d.et = time + 1.1; float(q.bub ? q.bub.t : q.n + ' · ' + q.nv, d.x, 2.9, d.y); }
  });
}
var NPCPOS = W.ESTACIONES.filter(function (e) { return e.npc; });
function draw() {
  var dpr = Math.min(devicePixelRatio || 1, 2) * (QUAL < 1 ? 0.75 : 1), w = Math.floor(cv.clientWidth * dpr), h = Math.floor(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  var z = CAM.zoom, dist = 30 - 24 * z, B = W.ZONAS.filter(function (q) { return q.id === 'bosque'; })[0], nb = C.clamp(1 - (Math.hypot(PL.x - B.x, PL.z - B.z) - B.r + 2) / 8, 0, 1);
  NIEBLA += (nb - NIEBLA) * 0.05; var k = NIEBLA, sky = [SKY[0] + (0.36 - SKY[0]) * k, SKY[1] + (0.42 - SKY[1]) * k, SKY[2] + (0.45 - SKY[2]) * k];
  gl.viewport(0, 0, w, h); gl.clearColor(sky[0], sky[1], sky[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  var noche = TR && TR.ph === 'night'; if (noche) sky = [0.05, 0.04, 0.1];
  gl.uniform3fv(U.uSky, sky); gl.uniform3f(U.uF, 60 - (57 - dist) * k, 80 - 66 * k, 0.85 + 0.07 * k); gl.uniform4f(U.uN, PL.x, PL.z, noche ? luzR() : 0, noche ? 1 : 0);
  var pitch = 1.08 - 0.78 * z, tx = PL.x, ty = 1.2, tz = PL.z;
  var eye = [tx + Math.sin(CAM.yaw) * Math.cos(pitch) * dist, ty + Math.sin(pitch) * dist, tz + Math.cos(CAM.yaw) * Math.cos(pitch) * dist];
  var VP = mul(persp(0.9, w / h, 0.3, 260), look(eye, [tx, ty, tz])); VPm = VP;
  gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uCam, eye); gl.uniform3f(U.uT, 1, 1, 1); gl.uniform1f(U.uGlow, 0);
  DRAWS = 0;
  gl.uniformMatrix4fv(U.uM, false, ID);
  bind(STAT); gl.uniform1f(U.uInk, 0); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, STAT.k);
  bind(INK); gl.uniform1f(U.uInk, 1); gl.cullFace(gl.FRONT); gl.drawArrays(gl.TRIANGLES, 0, INK.k); DRAWS += 2;
  /* edificios del tycoon: crecen con tu negocio real */
  W.LOTES.forEach(function (L) {
    var b = C.BLD[L.i], n = S.tyc[b.id] || 0; if (!n) return; var hh = 1.6 + Math.min(n, 30) * 0.22, ry = Math.atan2(38 - L.x, -L.z);
    part('caja', L.x, 0.2, L.z, 3, hh, 3, ry, BLDC[L.i]); part('cono', L.x, 0.2 + hh, L.z, 2.3, 1.3, 2.3, ry + 0.785, hexRGB('#0b0b0f'));
  });
  /* Huertos: lo que crece es tu granja real (S.farm.p) */
  W.PARCELAS.forEach(function (Pq) {
    var v = S.farm.p[Pq.i]; if (v === undefined) return; var ok = v >= 1, hh = 0.25 + v * 0.8, col = ok ? hexRGB('#f0b429') : [0.35 + v * 0.1, 0.62, 0.3];
    for (var j = 0; j < 4; j++) part('cono', Pq.x - 0.9 + (j % 2) * 1.8, 0.25, Pq.z - 0.9 + (j >> 1) * 1.8, 0.4, hh, 0.4, j, col, ok ? 1 : 0);
  });
  /* Bosque: cofres llenos brillan */
  W.COFRES.forEach(function (c, i) { if (CT[i] <= 0) part('caja', c.x, 1 + Math.sin(time * 3 + i) * 0.1, c.z, 0.3, 0.3, 0.3, time, hexRGB('#f0b429'), 1); else part('caja', c.x, 0.82, c.z - 0.35, 1.25, 0.7, 0.12, 0, hexRGB('#a8740c')); });
  /* NPC */
  NPCPOS.forEach(function (e, i) { var c = hexRGB(C.NPC[e.npc].c); person(e.x, e.z, Math.atan2(PL.x - e.x, PL.z - e.z), { skin: i % 5, shirt: 0, hair: 0 }, null, 0, 0, 1); part('cil', e.x, 2.6, e.z, 0.12, 0.5 + Math.sin(time * 3 + i) * 0.1, 0.12, 0, c, 1); });
  drawTour(); if (!TR) amigos3();
  if (META && !TR) { var md = Math.hypot(META.x - PL.x, META.z - PL.z), yb = 5 + Math.sin(time * 3) * 0.3, my = hexRGB('#f0b429');
    if (md > 3) { part('cono', META.x, yb, META.z, 0.7, 0.9, 0.7, time * 2, my, 1); part('cono', META.x, yb, META.z, 0.7, -0.9, 0.7, time * 2, my, 1); }
    if (md > 9) { var ma = Math.atan2(META.x - PL.x, META.z - PL.z); part('cono', PL.x + Math.sin(ma) * 1.7, 0.9, PL.z + Math.cos(ma) * 1.7, 0.28, 0.08, 0.28, ma, my, 1); part('caja', PL.x + Math.sin(ma) * 2.1, 0.92, PL.z + Math.cos(ma) * 2.1, 0.22, 0.06, 0.5, ma, my, 1); } }
  /* enemigos */
  FOE.forEach(function (f) {
    var k = f.hp > 0 ? 1 : Math.max(0.01, f.die / 0.6), bob = Math.sin(time * 6 + f.x) * 0.08;
    if (f.t === 'sombra') { part('cono', f.x, bob, f.z, 0.7 * k, 2.4 * k, 0.7 * k, 0, hexRGB('#0b0b0f')); part('caja', f.x + Math.sin(f.a) * 0.4, 1.7 * k + bob, f.z + Math.cos(f.a) * 0.4, 0.45 * k, 0.1, 0.1, f.a, hexRGB('#f2e8d5'), 1); return; }
    part('cil', f.x, bob, f.z, 0.55 * k, 1.2 * k, 0.55 * k, 0, hexRGB('#2a1f3a'));
    part('caja', f.x + Math.sin(f.a) * 0.45, 0.8 * k + bob, f.z + Math.cos(f.a) * 0.45, 0.5 * k, 0.12, 0.1, f.a, hexRGB('#ff2fb3'), 1);
    if (f.hp > 0) part('caja', f.x, 1.65, f.z, 1.1 * C.clamp(f.hp / f.max, 0.02, 1), 0.12, 0.12, CAM.yaw + 1.5708, hexRGB('#e0262f'), 1);
  });
  /* jugador */
  var eb = C.eqB(S);
  if (!PL.dead || Math.floor(time * 10) % 2) person(PL.x, PL.z, PL.a, look3(), hexRGB(C.EL[eb.el].c), PL.walk, PL.hitT, 1);
  part('cil', PL.x, 0.06, PL.z, 0.75, 0.02, 0.75, 0, TIERC[eb.t] || TIERC[0], 1);
  if (!PL.dead) { cosmeticos(DT); mascota(DT); }
  if (gatoVisible()) { var G = ESTI.gato; part('caja', G.x, 0.15, G.z, 0.4, 0.32, 0.55, time, hexRGB('#3a3a46')); part('caja', G.x + Math.sin(time) * 0.3, 0.4, G.z + Math.cos(time) * 0.3, 0.32, 0.3, 0.28, time, hexRGB('#3a3a46')); }
  if (near && !ARENA[near.k]) part('cono', near.x, 3.4 + Math.sin(time * 4) * 0.2, near.z, 0.35, -0.6, 0.35, time, hexRGB('#f0b429'), 1);
}
var VPm = null, QUAL = 1, NIEBLA = 0, DT = 0.016;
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
  var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; DT = dt;
  if (running) { COOP.tic(dt); if (!busy()) { step(dt); if ((chkT += dt) > 0.5) { chkT = 0; storyCheck(); questBox(); } } draw(); fx(dt); hud(); }
  fpsN++; fpsT += dt; if (fpsT > 2) { FPS = fpsN / fpsT; fpsN = 0; fpsT = 0; if (FPS < 40 && QUAL === 1) QUAL = 0.75; }
  requestAnimationFrame(frame);
}
var running = false;
RU.usar({ S: function () { return S; }, esc: esc, paneles: PANS, acciones: ACTS, sfx: function () { }, save: save, visita: function () { return VISITA; }, open: openPan, close: closePan, toast: toast,
  arg: function (v) { if (v !== undefined) PAN.a = v; return PAN && PAN.a; }, luego: function () { setTimeout(storyCheck, 300); }, ver: function (t) { openPan(t); },
  re: function (n) { if (!PAN || (n && PAN.n !== n)) return; var i = $('coIn'), v = i && i.value, k = i && i.placeholder; renderPan(); i = $('coIn'); if (i && v && i.placeholder === k) i.value = v; },
  pos: function () { return running && !TR && !PL.dead ? { z: zonaAct || '', w: 3, x: +PL.x.toFixed(2), y: +PL.z.toFixed(2), d: +PL.a.toFixed(2), a: PL.hitT > 0 ? 1 : 0 } : null; } });
$('nivB').addEventListener('click', function () { if (running && !busy()) openPan('ruta'); });
function start() { $('cover').hidden = true; running = true; if (!VISITA) { med(S); RU.empezar(); } questBox(); storyCheck(); if (VISITA) toast('Modo visita: no se guarda'); }
function boot() {
  if (!gl) { $('cvTxt').textContent = 'Este dispositivo no tiene WebGL: juega la versión 2D, que funciona en todos.'; $('cvGo').hidden = true; return; }
  try { initGL(); } catch (e) { $('cvTxt').textContent = 'No se pudo iniciar el 3D en este dispositivo. Juega la versión 2D.'; $('cvGo').hidden = true; return; }
  load(); hud(); $('cvGo').addEventListener('click', start); requestAnimationFrame(frame);
}
if (QA) window.__bdp3d = {
  C: C, W: W, get S() { return S; }, PL: PL, CAM: CAM, get near() { return near; }, get foes() { return FOE; }, get draws() { return DRAWS; }, get fps() { return FPS; }, get visita() { return VISITA; },
  start: start, act: act, hit: hit, buy: buy, save: save, get bag() { return BAG; }, get ct() { return CT; }, tp: function (x, z) { PL.x = x; PL.z = z; }, talk: talk, dlgNext: dlgNext, openPan: openPan, closePan: closePan, acts: ACTS, RU: RU, COOP: COOP, get dlg() { return DLG; }, get pan() { return PAN && PAN.n; }, set crw(v) { CRW = v; }, set quiet(v) { QUIET = v; }, storyCheck: storyCheck, get tr() { return TR; }, get pz() { return PZ; }, get ck() { return CK; }, tourStart: tourStart
};
boot();
