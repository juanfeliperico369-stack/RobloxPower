/* BRAZALETES DEL PODER · MUNDO 3D COMPARTIDO
   Una sola descripción del mundo en 3D para todas las plataformas:
   - la vista 3D web (src/3d/juego3d.js) la dibuja con WebGL;
   - tools/gen-roblox.js la traduce a roblox/src/shared/Mundo.luau y ConstruirMundo la levanta en Roblox con piezas propias.
   Unidades: metros. x = este, z = sur, y = arriba. Cada pieza apoya su base en y.
   Piezas:  { f: forma, z: zona, p: [x, y, z], s: [ancho, alto, fondo] (redondas: [radio, alto, diámetro]), c: color, sol: 1 si choca, ry: giro; opcionales rx, rz: inclinación, m: material, t: proporción de arriba }
   Formas:  caja, cil, cono, esf (elipsoide), pira (tejado de cuatro aguas), cuna (rampa: alta hacia +z), roca, aro (radio, grosor) y mata (pasto, solo web).
   Materiales (los dibuja cada plataforma): pasto, losa, tabla, agua, ladrillo, teja, tierra, hoja, neon, metal, tela, roca, arena, lava.
   Estaciones: puntos donde el jugador actúa (usan las MISMAS funciones de reglas de core.js en la web y Reglas.luau en Roblox). */
(function (root) {
'use strict';
var PAL = { /* paleta de la marca (igual que style.css) */
  tinta: '#0b0b0f', papel: '#f2e8d5', papel2: '#e3d3b0', rojo: '#e0262f', rojo2: '#8a1219', mostaza: '#f0b429', mostaza2: '#a8740c',
  teal: '#0f5c66', teal2: '#08343b', neon: '#39c8ff', purpura: '#a42cff', magenta: '#ff2fb3', verde: '#2dffb3',
  pasto: '#7fae5a', pasto2: '#5d8a42', madera: '#8a5a34', piedra: '#8d8676', piedra2: '#5b5650', ceniza: '#6b4a3a', agua: '#2fb8ff', hoja: '#3f7d3a'
};
var ZONAS = [ /* centro y radio del piso de cada zona; las mismas zonas de core.js */
  { id: 'plaza',   x: 0,   z: 0,   r: 15, c: PAL.papel2 },
  { id: 'dojo',    x: -38, z: 0,   r: 13, c: '#c9a46a' },
  { id: 'forja',   x: 38,  z: 0,   r: 14, c: PAL.piedra },
  { id: 'coliseo', x: 0,   z: -40, r: 16, c: '#4a3b5c' },
  { id: 'tierras', x: 0,   z: 42,  r: 17, c: PAL.ceniza },
  { id: 'villa',   x: -32, z: -32, r: 10, c: '#d9c59a' },
  { id: 'huertos', x: 34,  z: -32, r: 11, c: '#9a7b4f' },
  { id: 'bosque',  x: 34,  z: 36,  r: 12, c: '#2b3a33' }
];
var ISLA = { r: 66, c: PAL.pasto, borde: PAL.pasto2 };
var P = [], EST = [];
function pz(f, z, x, y, zz, s, c, o) {
  var q = { f: f, z: z, p: [+x.toFixed(3), +y.toFixed(3), +zz.toFixed(3)], s: s.map(function (v) { return +v.toFixed(3); }), c: c, sol: o && o.sol ? 1 : 0, ry: o && o.ry ? +o.ry.toFixed(4) : 0 };
  if (o) { if (o.rx) q.rx = +o.rx.toFixed(4); if (o.rz) q.rz = +o.rz.toFixed(4); if (o.m) q.m = o.m; if (o.t !== undefined) q.t = o.t; }
  P.push(q); return q;
}
function caja(z, x, y, zz, w, h, d, c, o) { pz('caja', z, x, y, zz, [w, h, d], c, o); }
function cil(z, x, y, zz, r, h, c, o) { pz('cil', z, x, y, zz, [r, h, r * 2], c, o); }
function cono(z, x, y, zz, r, h, c, o) { pz('cono', z, x, y, zz, [r, h, r * 2], c, o); }
function esf(z, x, y, zz, r, h, c, o) { pz('esf', z, x, y, zz, [r, h, r * 2], c, o); }
function pira(z, x, y, zz, w, h, d, c, o) { pz('pira', z, x, y, zz, [w, h, d], c, o); }
function cuna(z, x, y, zz, w, h, d, c, o) { pz('cuna', z, x, y, zz, [w, h, d], c, o); }
function roca(z, x, y, zz, r, h, c, o) { o = o || {}; o.m = 'roca'; pz('roca', z, x, y, zz, [r, h, r * 2], c, o); }
function aro(z, x, y, zz, r, g, c, o) { pz('aro', z, x, y, zz, [r, g, r * 2], c, o); }
/* piezas giradas alrededor de un centro: (dx, dz) relativos y giro común */
function gira(cx, cz, ry) { var c = Math.cos(ry), s = Math.sin(ry); return function (dx, dz) { return [cx + dx * c + dz * s, cz - dx * s + dz * c]; }; }
/* azar propio y fijo: el mundo sale igual en todas partes */
function azar(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
function est(id, zona, x, zz, r, k, txt, extra) { var e = { id: id, zona: zona, x: x, z: zz, r: r, k: k, txt: txt }; for (var q in extra || {}) e[q] = extra[q]; EST.push(e); }
/* ---------- cosas que se repiten ---------- */
var TA = { m: 'tabla' }, NE = { m: 'neon' }, ME = { m: 'metal' };
function faro(z, x, zz, c, ry) { /* farol de esquina con brazo */
  var g = gira(x, zz, ry || 0), b = g(0.55, 0); cil(z, x, 0, zz, 0.34, 0.22, PAL.piedra2, { m: 'losa' }); cil(z, x, 0.2, zz, 0.13, 3.3, PAL.tinta, { sol: 1, t: 0.7, m: 'metal' }); aro(z, x, 1.1, zz, 0.15, 0.05, PAL.mostaza, ME);
  caja(z, g(0.28, 0)[0], 3.3, g(0.28, 0)[1], 0.75, 0.1, 0.1, PAL.tinta, { ry: ry || 0 }); esf(z, x, 3.4, zz, 0.12, 0.24, PAL.mostaza, ME);
  pira(z, b[0], 3.18, b[1], 0.62, 0.24, 0.62, PAL.tinta, { ry: ry || 0 }); caja(z, b[0], 2.72, b[1], 0.36, 0.46, 0.36, c || '#ffd98a', { m: 'neon', ry: ry || 0 }); caja(z, b[0], 2.64, b[1], 0.48, 0.08, 0.48, PAL.tinta, { ry: ry || 0 });
}
function banca(z, x, zz, ry) {
  var g = gira(x, zz, ry), i, q; [-1.15, 1.15].forEach(function (d) { q = g(d, 0); caja(z, q[0], 0, q[1], 0.16, 0.48, 0.8, PAL.tinta, { ry: ry, m: 'metal' }); q = g(d, 0.42); caja(z, q[0], 0.45, q[1], 0.12, 0.75, 0.1, PAL.tinta, { ry: ry, rx: 0.2, m: 'metal' }); });
  for (i = 0; i < 3; i++) { q = g(0, -0.26 + i * 0.26); caja(z, q[0], 0.46, q[1], 2.9, 0.09, 0.21, PAL.madera, { ry: ry, m: 'tabla', sol: i === 1 }); } for (i = 0; i < 2; i++) { q = g(0, 0.47 + i * 0.06); caja(z, q[0], 0.68 + i * 0.27, q[1], 2.9, 0.21, 0.08, PAL.madera, { ry: ry, rx: 0.2, m: 'tabla' }); }
}
function barril(z, x, zz, c) { cil(z, x, 0, zz, 0.42, 0.95, c || PAL.madera, { sol: 1, m: 'tabla' }); aro(z, x, 0.22, zz, 0.42, 0.045, PAL.tinta, ME); aro(z, x, 0.72, zz, 0.42, 0.045, PAL.tinta, ME); }
function cajon(z, x, y, zz, s, ry) { caja(z, x, y, zz, s, s, s, PAL.madera, { ry: ry, sol: y < 0.1, m: 'tabla' }); caja(z, x, y + s * 0.42, zz, s * 1.05, s * 0.14, s * 1.05, '#5a3825', { ry: ry }); }
function maceta(z, x, zz, c) { cil(z, x, 0, zz, 0.3, 0.42, '#b5533c', { t: 1.3 }); esf(z, x, 0.32, zz, 0.36, 0.5, PAL.hoja, { m: 'hoja' }); [0, 2.1, 4.2].forEach(function (a) { esf(z, x + Math.sin(a) * 0.22, 0.68, zz + Math.cos(a) * 0.22, 0.09, 0.15, c); }); }
function seto(z, x, zz, r, c) { esf(z, x, -0.1, zz, r, r * 1.5, c || PAL.hoja, { m: 'hoja' }); esf(z, x + r * 0.7, -0.1, zz + r * 0.25, r * 0.7, r * 1.05, c || PAL.pasto2, { m: 'hoja' }); }
function flor(z, x, zz, c) { cil(z, x, 0, zz, 0.025, 0.3, PAL.hoja); esf(z, x, 0.26, zz, 0.11, 0.1, c); esf(z, x, 0.32, zz, 0.045, 0.07, PAL.mostaza); }
function antorcha(z, x, y, zz, c) { cil(z, x, y, zz, 0.07, 0.9, PAL.madera, { t: 1.5 }); esf(z, x, y + 0.8, zz, 0.17, 0.3, c, NE); cono(z, x, y + 0.92, zz, 0.12, 0.42, c, NE); }
function bandera(z, x, y, zz, w, h, c, c2, ry) { var g = gira(x, zz, ry || 0), q = g(0, 0.03); caja(z, x, y + h, zz, w + 0.3, 0.1, 0.1, PAL.madera, { ry: ry }); caja(z, x, y, zz, w, h, 0.05, c, { ry: ry, m: 'tela' }); caja(z, q[0], y + h * 0.3, q[1], w * 0.45, w * 0.45, 0.05, c2, { ry: ry, rz: 0.785 }); }
function valla(z, x0, z0, x1, z1) { var dx = x1 - x0, dz = z1 - z0, L = Math.sqrt(dx * dx + dz * dz), n = Math.max(1, Math.round(L / 1.7)), a = Math.atan2(-dz, dx); for (var i = 0; i <= n; i++) { cil(z, x0 + dx * i / n, 0, z0 + dz * i / n, 0.09, 1, PAL.madera, TA); cono(z, x0 + dx * i / n, 1, z0 + dz * i / n, 0.12, 0.16, PAL.madera); } [0.35, 0.72].forEach(function (y) { caja(z, x0 + dx / 2, y, z0 + dz / 2, L, 0.12, 0.07, PAL.madera, { ry: a, m: 'tabla' }); }); }
function arbol(z, x, zz, h, k, c, sol) { /* k: 0 pino, 1 copa redonda, 2 seco */
  var r = azar(Math.round(Math.abs(x * 131 + zz * 71)) + 5); r();
  if (k === 0) { cil(z, x, 0, zz, 0.24, h * 0.4, '#5a3825', { sol: sol, t: 0.7, m: 'tabla' }); for (var i = 0; i < 3; i++) cono(z, x, h * (0.24 + i * 0.22), zz, h * (0.36 - i * 0.085), h * 0.42, c, { m: 'hoja', ry: i }); return; }
  if (k === 2) { cil(z, x, 0, zz, 0.26, h * 0.6, '#3a2a22', { sol: sol, t: 0.55, m: 'tabla' }); [[0.5, 0.9, 0.38], [-0.7, 2.6, 0.45], [0.8, 4.6, 0.52]].forEach(function (q) { cil(z, x, h * q[2], zz, 0.1, h * 0.42, '#3a2a22', { ry: q[1], rx: Math.abs(q[0]), t: 0.25 }); }); return; }
  cil(z, x, 0, zz, 0.26, h * 0.55, '#6e4427', { sol: sol, t: 0.65, m: 'tabla' }); [0, 2.1, 4.2].forEach(function (a) { cil(z, x + Math.sin(a) * 0.12, 0, zz + Math.cos(a) * 0.12, 0.13, 0.5, '#6e4427', { ry: a, rx: 0.5, t: 0.3 }); }); cil(z, x, h * 0.36, zz, 0.1, h * 0.35, '#6e4427', { ry: r() * 6, rx: 0.7, t: 0.6 });
  esf(z, x, h * 0.46, zz, h * 0.3, h * 0.5, c, { m: 'hoja' }); [0, 1.6, 3.1, 4.7].forEach(function (a, i) { a += r(); esf(z, x + Math.sin(a) * h * 0.21, h * (0.4 + (i % 2) * 0.13), zz + Math.cos(a) * h * 0.21, h * (0.17 + r() * 0.05), h * 0.32, c, { m: 'hoja' }); });
}
function camino(x0, z0, x1, z1) { /* sendero de piedras irregulares entre zonas */
  var dx = x1 - x0, dz = z1 - z0, L = Math.sqrt(dx * dx + dz * dz), n = Math.floor(L / 1.5), a = Math.atan2(dx, dz), r = azar(Math.round(Math.abs(x1 * 17 + z1 * 7)) + 3); r();
  for (var i = 1; i < n; i++) { var t = i / n, g = gira(x0 + dx * t, z0 + dz * t, a), c = [PAL.papel, PAL.papel2, '#d2c19a']; [-0.75, 0.75].forEach(function (d, k) { var q = g(d + (r() - 0.5) * 0.2, (r() - 0.5) * 0.3 + (k ? 0.4 : -0.3)), w = 1.25 + r() * 0.25; if (ZONAS.some(function (Z) { return Math.hypot(Z.x - q[0], Z.z - q[1]) < Z.r + 0.4; })) return; caja('camino', q[0], 0, q[1], w, 0.12, 1.15 + r() * 0.2, c[Math.floor(r() * 3)], { ry: a + (r() - 0.5) * 0.35 }); }); }
}
/* ---------- pisos: borde de piedra y material propio de cada zona ---------- */
var PISO = { plaza: 'losa', dojo: 'tierra', forja: 'losa', coliseo: 'losa', tierras: 'tierra', villa: 'pasto', huertos: 'tierra', bosque: 'pasto' }, PISOC = { villa: '#8fc46a', bosque: '#33473a', huertos: '#a9834f' };
ZONAS.forEach(function (Z) { cil(Z.id, Z.x, 0, Z.z, Z.r, 0.1, PISOC[Z.id] || Z.c, { m: PISO[Z.id] }); if (PISO[Z.id] === 'losa') aro(Z.id, Z.x, 0.08, Z.z, Z.r - 0.1, 0.16, PAL.piedra2, { m: 'roca' }); });
camino(0, 0, -38, 0); camino(0, 0, 38, 0); camino(0, 0, 0, -40); camino(0, 0, 0, 42); camino(0, 0, -32, -32); camino(38, 0, 34, -32); camino(0, 42, 34, 36);
/* ---------- Plaza Ágora: fuente del brazalete, faroles, tablón, puestos y jardineras ---------- */
cil('plaza', 0, 0, 0, 5.2, 0.11, PAL.papel, { m: 'losa' }); aro('plaza', 0, 0.1, 0, 5.2, 0.07, PAL.teal);
cil('plaza', 0, 0, 0, 3.4, 0.7, PAL.piedra, { sol: 1, m: 'ladrillo' }); aro('plaza', 0, 0.7, 0, 3.2, 0.26, PAL.papel, { m: 'losa' }); cil('plaza', 0, 0.7, 0, 2.95, 0.06, PAL.agua, { m: 'agua' });
cil('plaza', 0, 0.7, 0, 0.9, 0.35, PAL.piedra, { t: 0.7 }); cil('plaza', 0, 1, 0, 0.42, 1.5, PAL.papel, { sol: 1, t: 0.8 }); cil('plaza', 0, 2.3, 0, 0.6, 0.34, PAL.papel, { t: 2.4 }); cil('plaza', 0, 2.6, 0, 1.28, 0.06, PAL.agua, { m: 'agua' });
for (var i = 0; i < 6; i++) { var an = i / 6 * Math.PI * 2; cil('plaza', Math.sin(an) * 1.5, 0.72, Math.cos(an) * 1.5, 0.05, 1.9, '#bfeaff', { m: 'neon', ry: an, rx: -0.08 }); esf('plaza', Math.sin(an) * 1.55, 0.7, Math.cos(an) * 1.55, 0.26, 0.14, '#ffffff', NE); }
cil('plaza', 0, 2.62, 0, 0.3, 0.5, PAL.mostaza2, { t: 0.6, m: 'metal' }); aro('plaza', 0, 3.75, 0, 0.85, 0.17, PAL.mostaza, { rx: 1.5708, m: 'metal' }); esf('plaza', 0, 4.5, 0, 0.26, 0.5, PAL.neon, NE); esf('plaza', 0, 3.42, 0, 0.28, 0.6, PAL.neon, NE);
[[-7, -6, 0], [7, -6, 0], [-7, 6, 3.1416], [7, 6, 3.1416]].forEach(function (b) { banca('plaza', b[0], b[1], b[2] + 3.1416); maceta('plaza', b[0] + 2, b[1], b[0] > 0 ? PAL.magenta : PAL.papel); maceta('plaza', b[0] - 2, b[1], PAL.rojo); });
[[-11, -11, 0.78], [11, -11, 2.36], [-11, 11, -0.78], [11, 11, -2.36]].forEach(function (f) { faro('plaza', f[0], f[1], '#ffd98a', -f[2]); });
caja('plaza', 5, 0.7, -11.5, 3.4, 1.9, 0.2, PAL.madera, { sol: 1, m: 'tabla' }); [3.3, 6.7].forEach(function (x) { cil('plaza', x, 0, -11.5, 0.13, 2.9, '#5a3825', TA); }); cuna('plaza', 5, 2.8, -11.95, 4.2, 0.6, 0.95, PAL.rojo, { m: 'teja' }); cuna('plaza', 5, 2.8, -11.05, 4.2, 0.6, 0.95, PAL.rojo, { ry: 3.1416, m: 'teja' });
[[4, 1.75, PAL.papel, 0.05], [5.1, 1.55, '#fff8e6', -0.08], [6.15, 1.8, PAL.mostaza, 0.1], [4.35, 1, PAL.neon, -0.06], [5.6, 0.95, PAL.papel, 0.07]].forEach(function (h) { caja('plaza', h[0], h[1], -11.36, 0.78, 0.62, 0.05, h[2], { rz: h[3] }); esf('plaza', h[0], h[1] + 0.5, -11.32, 0.06, 0.12, PAL.rojo); });
[[-12, -4.5, PAL.rojo], [-12, 4.5, PAL.teal], [12, 4.8, PAL.purpura]].forEach(function (q) { /* puestos del mercado */
  var s = q[0] > 0 ? 1 : -1; caja('plaza', q[0], 0, q[1], 1.3, 0.95, 2.4, PAL.madera, { sol: 1, m: 'tabla' }); caja('plaza', q[0], 0.95, q[1], 1.5, 0.1, 2.6, '#5a3825', TA); [-1.2, 1.2].forEach(function (d) { cil('plaza', q[0] - 0.6 * s, 0, q[1] + d, 0.06, 2.4, '#5a3825', TA); cil('plaza', q[0] + 0.6 * s, 0, q[1] + d, 0.06, 2.8, '#5a3825', TA); });
  for (var k = 0; k < 5; k++) caja('plaza', q[0] - 0.05 * s, 2.45, q[1] - 1.12 + k * 0.56, 1.9, 0.08, 0.56, k % 2 ? PAL.papel : q[2], { rz: 0.28 * s, m: 'tela' }); for (k = 0; k < 6; k++) esf('plaza', q[0] - 0.25 * s + (k % 2) * 0.3, 1.04, q[1] - 0.9 + k * 0.36, 0.15, 0.27, [PAL.rojo, PAL.mostaza, '#6fae3f'][k % 3]);
});
barril('plaza', 12.3, -7.4); barril('plaza', 11.6, -8.3); cajon('plaza', 12.6, 0, -8.9, 0.9, 0.3);
[[-10.6, -9.3], [-9.2, -11.2], [10, 9.4], [-9.6, 9.8]].forEach(function (q) { seto('plaza', q[0], q[1], 0.75); });
est('pip', 'plaza', 4.5, 8.5, 2, 'info', 'Pip: «¡Hola! Si te pierdes, sigue el rombo amarillo: siempre apunta a tu misión.»', { npc: 'pip' });
est('nima', 'plaza', -4.5, 8.5, 2, 'info', 'Oráculo Nima: «El poder no define tu valor. Lo que haces con él, sí.»', { npc: 'nima' });
est('sol', 'plaza', -9.5, 0.5, 2, 'info', 'Capitana Sol: «Elige tu clan; la meta de la semana es de todos.»', { npc: 'sol' });
est('fuente', 'plaza', 0, 3.6, 2.6, 'pesca', 'Fuente del Ágora: aquí se pesca. Lanza en lo verde para sacar peces más raros.');
/* ---------- Dojo de la Cumbre: pagoda de dos pisos, portal, saco, katas, cascada y cerezos ---------- */
caja('dojo', -44, 0, -6, 9.6, 0.35, 7.6, PAL.piedra, { sol: 1, m: 'losa' }); caja('dojo', -44, 0.35, -6, 9, 0.3, 7, PAL.madera, TA); caja('dojo', -44, 0.6, -6, 7.4, 3, 5.4, PAL.papel, { sol: 1 }); caja('dojo', -44, 0, -1.9, 2.6, 0.3, 0.9, PAL.piedra, { m: 'losa' });
[-47.7, -45.6, -42.4, -40.3].forEach(function (x) { cil('dojo', x, 0.6, -3.1, 0.24, 3.1, PAL.rojo, { sol: 1 }); cil('dojo', x, 0.6, -3.1, 0.34, 0.25, PAL.tinta); cil('dojo', x, 0.6, -8.8, 0.24, 3.1, PAL.rojo); });
caja('dojo', -44, 3.2, -3.1, 8, 0.32, 0.3, PAL.rojo2); caja('dojo', -44, 0.65, -3.28, 2.2, 2.4, 0.12, '#5a3825', TA); [-0.5, 0.5].forEach(function (d) { caja('dojo', -44 + d, 0.75, -3.22, 0.9, 2.1, 0.1, '#ffe9b8', NE); [0.7, 1.4].forEach(function (y) { caja('dojo', -44 + d, 0.75 + y, -3.16, 0.9, 0.06, 0.06, '#5a3825'); }); caja('dojo', -44 + d, 0.75, -3.16, 0.06, 2.1, 0.06, '#5a3825'); });
[-46.6, -41.4].forEach(function (x) { caja('dojo', x, 1.3, -3.28, 1.4, 1.4, 0.08, '#ffe9b8', NE); [-0.35, 0.35].forEach(function (d) { caja('dojo', x + d, 1.3, -3.22, 0.06, 1.4, 0.06, '#5a3825'); }); caja('dojo', x, 1.95, -3.22, 1.5, 0.08, 0.06, '#5a3825'); });
pira('dojo', -44, 3.55, -6, 11, 1.5, 9, '#26262e', { t: 0.5, m: 'teja' }); caja('dojo', -44, 3.42, -6, 10.6, 0.16, 8.6, PAL.rojo2); caja('dojo', -44, 4.9, -6, 4.8, 1.5, 3.8, PAL.papel); [-1.2, 0, 1.2].forEach(function (d) { caja('dojo', -44 + d, 5.2, -4.12, 0.8, 0.8, 0.08, '#ffe9b8', NE); }); [-2.3, 2.3].forEach(function (d) { [-1.8, 1.8].forEach(function (e) { cil('dojo', -44 + d, 4.9, -6 + e, 0.14, 1.5, PAL.rojo); }); });
pira('dojo', -44, 6.3, -6, 7.2, 1.9, 6, '#26262e', { m: 'teja' }); caja('dojo', -44, 6.2, -6, 6.9, 0.14, 5.7, PAL.rojo2); caja('dojo', -44, 8.1, -6, 1.9, 0.22, 0.3, PAL.mostaza, ME); [-0.95, 0.95].forEach(function (d) { cono('dojo', -44 + d, 8.2, -6, 0.16, 0.6, PAL.mostaza, ME); });
[[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { cono('dojo', -44 + q[0] * 5.35, 3.55, -6 + q[1] * 4.35, 0.2, 0.85, PAL.mostaza, { ry: Math.atan2(q[0], q[1]), rx: 0.7, m: 'metal' }); cono('dojo', -44 + q[0] * 3.45, 6.3, -6 + q[1] * 2.85, 0.16, 0.7, PAL.mostaza, { ry: Math.atan2(q[0], q[1]), rx: 0.7, m: 'metal' }); esf('dojo', -44 + q[0] * 4.9, 2.75, -6 + q[1] * 3.95, 0.26, 0.55, PAL.rojo, NE); });
[-31.2].forEach(function (x) { [-2.6, 2.6].forEach(function (d) { cil('dojo', x, 0, d, 0.26, 4.6, PAL.rojo, { sol: 1, t: 0.85 }); cil('dojo', x, 0, d, 0.4, 0.4, PAL.tinta); }); caja('dojo', x, 3.6, 0, 0.3, 0.32, 6, PAL.rojo2); caja('dojo', x, 4.5, 0, 0.5, 0.3, 7, PAL.rojo); caja('dojo', x, 4.8, 0, 0.7, 0.18, 7.6, PAL.tinta); caja('dojo', x, 3.95, 0, 0.16, 0.6, 1, PAL.mostaza); }); /* portal */
caja('dojo', -34, 3.45, 4, 3.6, 0.26, 0.28, PAL.madera, TA); [-35.4, -32.6].forEach(function (x, k) { cil('dojo', x, 0, 4, 0.17, 3.7, PAL.madera, { sol: 1, m: 'tabla' }); caja('dojo', x, 0, 4, 0.4, 0.16, 1.6, '#5a3825', TA); cil('dojo', x + (k ? -0.1 : 0.1), 2.7, 4, 0.08, 1, PAL.madera, { rz: k ? 0.7 : -0.7 }); });
cil('dojo', -34, 3, 4, 0.05, 0.5, PAL.tinta, ME); cil('dojo', -34, 1, 4, 0.5, 1.95, PAL.rojo, { sol: 1, m: 'tela' }); esf('dojo', -34, 0.76, 4, 0.5, 0.5, PAL.rojo2); esf('dojo', -34, 2.75, 4, 0.5, 0.4, PAL.rojo2); [1.35, 2.35].forEach(function (y) { aro('dojo', -34, y, 4, 0.5, 0.07, PAL.papel); }); /* saco */
[-41, -39, -37].forEach(function (x, k) { cil('dojo', x, 0, 7, 0.22, 2, '#a97b36', { sol: 1, m: 'tabla' }); [0.95, 1.35, 1.7].forEach(function (y, j) { cil('dojo', x, y, 7, 0.07, 0.85, '#7a5525', { ry: j * 2.2 + k, rx: 1.45 }); }); cil('dojo', x, 0, 7, 0.45, 0.14, PAL.piedra); aro('dojo', x, 1.9, 7, 0.24, 0.05, PAL.neon, NE); });
[[-46, 0, 5.6, 1.9, 4.6], [-47.8, 0, 6.1, 1.3, 3.2], [-44.3, 0, 6, 1.2, 2.7], [-46.8, 3, 5.3, 1.2, 2.2]].forEach(function (r) { roca('dojo', r[0], r[1], r[2], r[3], r[4], PAL.piedra2, { sol: r[4] > 3 ? 1 : 0 }); });
caja('dojo', -46, 0.1, 6.95, 1.7, 4.3, 0.3, PAL.agua, { m: 'agua', rx: -0.1 }); cil('dojo', -46, 0, 8.4, 2.1, 0.13, PAL.agua, { m: 'agua' }); [0, 1, 2, 3, 4, 5, 6].forEach(function (k) { var a = k / 7 * 6.283 + 0.4; roca('dojo', -46 + Math.sin(a) * 2.2, 0, 8.4 + Math.cos(a) * 2.1, 0.32, 0.35, PAL.piedra); }); [-0.6, 0, 0.6].forEach(function (d) { esf('dojo', -46 + d, 0.05, 7.35, 0.35, 0.35, '#ffffff', NE); });
[[-49.3, 2.4, 4.4], [-33.4, -8.6, 4.8], [-37.6, -10.2, 3.6]].forEach(function (q) { arbol('dojo', q[0], q[1], q[2], 1, '#ff9cc4', 1); });
[[-36.5, -5], [-36.5, -3.2]].forEach(function (q) { caja('dojo', q[0], 0, q[1], 0.5, 0.3, 0.5, PAL.piedra); cil('dojo', q[0], 0.3, q[1], 0.14, 0.6, PAL.piedra); caja('dojo', q[0], 0.9, q[1], 0.42, 0.36, 0.42, '#ffd98a', NE); pira('dojo', q[0], 1.25, q[1], 0.95, 0.4, 0.95, PAL.piedra2); }); /* faroles de piedra */
bandera('dojo', -48.9, 1.2, -1.2, 0.8, 2.6, PAL.rojo, PAL.papel, 1.2); bandera('dojo', -38.6, 1.2, -1.6, 0.8, 2.6, PAL.teal, PAL.mostaza, -0.4); [[-48.9, -1.2], [-38.6, -1.6]].forEach(function (q) { cil('dojo', q[0], 0, q[1], 0.07, 4, PAL.madera, TA); });
caja('dojo', -30.4, 0, 6.6, 1.8, 0.1, 0.35, '#5a3825'); [-0.6, 0, 0.6].forEach(function (d) { cil('dojo', -30.4 + d, 0.1, 6.6, 0.035, 1.7, PAL.madera, { rx: -0.12 }); cil('dojo', -30.4 + d, 0.9, 6.5, 0.1, 0.08, PAL.mostaza); });
est('saco', 'dojo', -34, 4, 2.4, 'entrenar', 'Saco de arena: pega a tiempo para ganar Fuerza.', { act: 'saco' });
est('kata', 'dojo', -39, 7, 2.6, 'entrenar', 'Postes de kata: precisión para ganar Técnica.', { act: 'kata' });
est('cascada', 'dojo', -46, 8.5, 2.6, 'entrenar', 'Cascada Serena: respira en calma para ganar Espíritu y recuperar energía.', { act: 'medita' });
est('ren', 'dojo', -42, -1.2, 2.2, 'info', 'Maestra Ren: «La fuerza sin ritmo se pierde. Entrena con el compás.»', { npc: 'ren' });
/* ---------- Ciudad Forja: horno gigante, engranajes, mesa del tycoon, yunque y solares ---------- */
caja('forja', 38, 0, 0, 2.7, 0.85, 1.3, '#5a3825', { sol: 1, m: 'tabla' }); caja('forja', 38, 0.85, 0, 3.3, 0.16, 1.9, PAL.mostaza, TA); caja('forja', 37.5, 1.01, 0.1, 0.9, 0.07, 0.65, PAL.papel, { ry: 0.2 }); caja('forja', 38.5, 1.01, 0.3, 0.6, 0.12, 0.42, PAL.rojo, { ry: -0.3 });
[[39.1, 0.1, 5], [38.8, -0.45, 3], [39.35, -0.35, 4], [36.75, -0.4, 3]].forEach(function (q) { for (var k = 0; k < q[2]; k++) cil('forja', q[0] + (k % 2) * 0.02, 1.01 + k * 0.07, q[1], 0.15, 0.065, PAL.mostaza, ME); }); cil('forja', 36.6, 1, 0.4, 0.1, 0.32, PAL.papel); esf('forja', 36.6, 1.3, 0.4, 0.07, 0.16, '#ff7a2e', NE);
cil('forja', 33, 0, -4, 0.55, 0.65, '#5a3825', { sol: 1, m: 'tabla' }); aro('forja', 33, 0.45, -4, 0.56, 0.05, PAL.tinta, ME); caja('forja', 33, 0.65, -4, 0.75, 0.14, 0.5, PAL.tinta, ME); caja('forja', 33, 0.78, -4, 0.45, 0.16, 0.36, PAL.tinta, ME); caja('forja', 33, 0.92, -4, 1.1, 0.24, 0.5, '#4a4a56', ME); cono('forja', 33.5, 1.05, -4, 0.2, 0.7, '#4a4a56', { rz: -1.5708, m: 'metal' }); caja('forja', 32.8, 1.17, -4, 0.5, 0.06, 0.12, '#ff7a2e', { ry: 0.5, m: 'neon' }); cil('forja', 33.9, 0, -4.9, 0.05, 1.1, PAL.madera, { rx: 0.3 }); caja('forja', 33.9, 1, -4.6, 0.5, 0.26, 0.26, '#4a4a56', ME);
cil('forja', 30, 0, 3, 1.7, 0.3, PAL.piedra2, { m: 'losa' }); cil('forja', 30, 0.3, 3, 1.4, 1.5, '#8a3a30', { sol: 1, t: 0.85, m: 'ladrillo' }); esf('forja', 30, 1.1, 3, 1.2, 1.5, '#8a3a30', { m: 'ladrillo' }); cil('forja', 30, 2.3, 3, 0.4, 2.2, '#6e2d26', { t: 0.8, m: 'ladrillo' }); aro('forja', 30, 4.45, 3, 0.36, 0.1, PAL.tinta, ME); esf('forja', 30, 4.35, 3, 0.27, 0.4, '#ff7a2e', NE);
caja('forja', 30, 0.6, 4.1, 1.05, 0.95, 0.5, PAL.tinta); caja('forja', 30, 0.68, 4.2, 0.8, 0.75, 0.38, '#ff7a2e', { m: 'lava' }); caja('forja', 30, 0.45, 4.5, 1.3, 0.14, 0.45, PAL.piedra, { m: 'losa' }); [-0.25, 0.05, 0.3].forEach(function (d) { esf('forja', 30 + d, 0.58, 4.5, 0.14, 0.18, '#d99a4a'); });
[[27.2, 5.6, 1.5, 0.3, PAL.mostaza2], [26.6, 3.6, 1, 0.26, PAL.piedra2]].forEach(function (g) { /* engranajes de pie */ cil('forja', g[0], g[2], g[1], g[2] * 0.72, g[3], g[4], { rz: 1.5708, m: 'metal' }); cil('forja', g[0] + 0.06, g[2], g[1], g[2] * 0.26, g[3] + 0.12, PAL.tinta, { rz: 1.5708 }); for (var k = 0; k < 8; k++) { var a = k / 8 * 6.283; caja('forja', g[0] - g[3] / 2, g[2] + Math.cos(a) * g[2] * 0.68, g[1] + Math.sin(a) * g[2] * 0.68, g[3], g[2] * 0.3, g[2] * 0.26, g[4], { rx: a, m: 'metal' }); } });
[[28.6, -7.4], [29.8, -8.3]].forEach(function (q) { barril('forja', q[0], q[1], '#4a4a56'); }); cajon('forja', 28.2, 0, -5.8, 1, 0.4); cajon('forja', 28.3, 1, -5.7, 0.7, 0.9); [[35, 8.5, 0.6], [35.8, 8.9, 0.5], [35.4, 8, 0.45]].forEach(function (q) { roca('forja', q[0], 0, q[1], q[2], q[2] * 1.2, '#26262e'); });
faro('forja', 33, 7.2, '#ffb45a', 1.2); faro('forja', 33, -9.2, '#ffb45a', -1.2); faro('forja', 43.6, 0, '#ffb45a', 3.1416);
caja('forja', 25.6, 3.2, 0, 0.25, 1, 4.6, PAL.tinta); [-2.6, 2.6].forEach(function (d) { cil('forja', 25.6, 0, d, 0.2, 4.6, PAL.mostaza2, { sol: 1, m: 'metal' }); }); caja('forja', 25.6, 3.36, 0, 0.36, 0.68, 4, PAL.mostaza, ME);
var LOTES = [];
for (i = 0; i < 6; i++) { var a = -Math.PI * 0.42 + i * (Math.PI * 0.84 / 5), lx = 38 + Math.cos(a) * 10, lz = Math.sin(a) * 10; LOTES.push({ i: i, x: +lx.toFixed(2), z: +lz.toFixed(2) }); caja('forja', lx, 0, lz, 3.6, 0.2, 3.6, PAL.piedra2, { m: 'losa' }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { cil('forja', lx + q[0] * 1.85, 0, lz + q[1] * 1.85, 0.1, 0.55, PAL.mostaza); }); }
est('mesa', 'forja', 38, 1.6, 2.6, 'oro', 'Mesa del tycoon: toca para ganar oro; compra edificios que producen aunque no juegues.');
est('horno', 'forja', 30, 4.9, 2, 'cocina', 'El horno de la Forja: repite las recetas y gana oro y energía.');
est('yunque', 'forja', 34.8, -4.6, 1.6, 'yunque', 'El yunque: cada golpe da oro.');
est('tobias', 'forja', 33, -2.6, 2, 'info', 'Don Tobías: «Cada edificio trabaja por ti. El oro llega también mientras duermes.»', { npc: 'tobias' });
/* ---------- Coliseo del Eclipse: arcos, gradas, estandartes y el eclipse encendido ---------- */
for (i = 0; i < 16; i++) { var b = i / 16 * Math.PI * 2; if (Math.abs(Math.sin(b)) < 0.2 && Math.cos(b) > 0) continue; /* hueco de entrada al sur */
  var G = gira(Math.sin(b) * 13, -40 + Math.cos(b) * 13, b), al = i % 2 ? '#7d35b8' : '#4a3568', q0;
  caja('coliseo', G(0, 0)[0], 0, G(0, 0)[1], 5.1, 0.7, 1.7, '#3b2a52', { sol: 1, ry: b, m: 'losa' }); [-1.95, 1.95].forEach(function (d) { q0 = G(d, 0); caja('coliseo', q0[0], 0.7, q0[1], 1.1, 3.1, 1.3, al, { ry: b, m: 'ladrillo' }); caja('coliseo', q0[0], 3.6, q0[1], 1.3, 0.24, 1.5, PAL.mostaza2, { ry: b }); }); q0 = G(0, 0.15); caja('coliseo', q0[0], 0.7, q0[1], 3, 3, 0.4, '#150d22', { ry: b }); /* arco */
  [-1.12, 1.12].forEach(function (d) { q0 = G(d, 0); cuna('coliseo', q0[0], 2.8, q0[1], 1.3, 1, 0.7, al, { ry: b + (d > 0 ? 1.5708 : -1.5708) }); }); q0 = G(0, 0); caja('coliseo', q0[0], 3.8, q0[1], 5.1, 0.9, 1.4, al, { ry: b, m: 'ladrillo' }); caja('coliseo', q0[0], 4.7, q0[1], 5.3, 0.22, 1.7, '#2c1d40', { ry: b });
  [-1.9, 0, 1.9].forEach(function (d) { q0 = G(d, 0); caja('coliseo', q0[0], 4.9, q0[1], 0.95, i % 2 ? 0.95 : 0.6, 1, al, { ry: b }); }); q0 = G(0, -0.78); if (i % 2) bandera('coliseo', q0[0], 1.7, q0[1], 1.1, 2.4, PAL.purpura, PAL.mostaza, b + 3.1416); else { antorcha('coliseo', G(0, -0.3)[0], 1.5, G(0, -0.3)[1], '#c77dff'); }
  q0 = G(0, 1.7); caja('coliseo', q0[0], 0, q0[1], 5.6, 2.2, 1.6, '#2c1d40', { ry: b, m: 'losa' }); }
cil('coliseo', 0, 0, -40, 6.4, 0.18, '#3b2a52', { m: 'losa' }); cil('coliseo', 0, 0.16, -40, 5.7, 0.14, '#5a4675', { m: 'losa' }); aro('coliseo', 0, 0.3, -40, 4.4, 0.07, PAL.purpura, NE); aro('coliseo', 0, 0.3, -40, 2.4, 0.06, PAL.mostaza, ME); for (i = 0; i < 8; i++) { var ae = i / 8 * 6.283; caja('coliseo', Math.sin(ae) * 3.4, 0.28, -40 + Math.cos(ae) * 3.4, 0.14, 0.05, 1.7, PAL.purpura, { ry: ae, m: 'neon' }); }
pira('coliseo', 0, 0.3, -40, 2, 0.8, 2, PAL.tinta, { t: 0.65, ry: 0.785 }); pira('coliseo', 0, 1.05, -40, 1.1, 4, 1.1, '#1b1528', { t: 0.55, sol: 1, ry: 0.785, m: 'roca' }); esf('coliseo', 0, 5.2, -40, 0.85, 1.7, PAL.tinta); aro('coliseo', 0, 6.05, -40, 1.25, 0.16, PAL.mostaza, { rx: 1.35, m: 'neon' }); aro('coliseo', 0, 6.05, -40, 1.7, 0.07, PAL.purpura, { rx: 1.2, rz: 0.4, m: 'neon' });
[-1, 1].forEach(function (d) { /* guardianes de la entrada */ var x = d * 4.6; caja('coliseo', x, 0, -26.8, 1.5, 0.9, 1.5, '#3b2a52', { sol: 1, m: 'losa' }); pira('coliseo', x, 0.9, -26.8, 1.1, 1.9, 0.8, '#5c5470', { t: 0.75 }); caja('coliseo', x, 2.7, -26.8, 1.35, 0.4, 0.8, '#5c5470'); esf('coliseo', x, 3, -26.8, 0.38, 0.8, '#5c5470'); aro('coliseo', x, 3.55, -26.8, 0.34, 0.08, PAL.mostaza, ME); [-0.13, 0.13].forEach(function (e) { esf('coliseo', x + e, 3.35, -26.45, 0.06, 0.1, PAL.purpura, NE); }); caja('coliseo', x + d * 0.85, 0.9, -26.5, 0.12, 2.9, 0.12, PAL.mostaza2, ME); cono('coliseo', x + d * 0.85, 3.8, -26.5, 0.2, 0.7, '#d6dee9', ME); });
est('vant', 'coliseo', 6, -46, 2, 'info', 'Vant: «Cien entran. Uno gana. Todos aprenden lo que valen.»', { npc: 'vant' });
est('heraldo', 'coliseo', 0, -34, 2.4, 'torneo', 'El Heraldo: el Torneo Mundial. La Noche, El Cerco y los duelos: cien entran, uno gana.', { npc: 'heraldo' });
/* ---------- Tierras Rotas: riscos, ruinas, huesos, lava y el brazalete enterrado ---------- */
[[-9, 36, 2.2, 3], [8, 34, 1.6, 2.2], [11, 47, 2.6, 3.6], [-12, 49, 1.8, 2.4], [-3, 54, 2.4, 1.8], [5, 52, 1.2, 1.6]].forEach(function (r, k) { var c = k % 2 ? '#6b5a50' : '#5a463c'; roca('tierras', r[0], 0, r[1], r[2] * 0.8, r[3], c, { sol: 1, ry: k * 0.7 }); roca('tierras', r[0] + r[2] * 0.75, 0, r[1] + 0.5, r[2] * 0.45, r[3] * 0.55, '#7a675a', { ry: k }); roca('tierras', r[0] - r[2] * 0.6, 0, r[1] + 0.8, r[2] * 0.36, r[3] * 0.34, c, { ry: k * 2 }); });
[[-4, 40, 0.5], [3, 45, 1.1], [-6, 46, 2.2]].forEach(function (g) { var G2 = gira(g[0], g[1], g[2]); [[-2.3, 0.1, 0.3], [-0.9, -0.15, -0.25], [0.6, 0.12, 0.3], [2.1, -0.1, -0.2]].forEach(function (q) { var p = G2(q[0], q[1]); caja('tierras', p[0], 0.02, p[1], 1.7, 0.1, 0.7, '#3a2520', { ry: g[2] + q[2] }); caja('tierras', p[0], 0.05, p[1], 1.6, 0.09, 0.34, '#ff7a2e', { ry: g[2] + q[2], m: 'lava' }); }); });
aro('tierras', 7, 0.5, 40.5, 2.1, 0.34, PAL.mostaza2, { rx: 1.15, rz: 0.35, m: 'metal' }); esf('tierras', 7.2, 2.2, 39.3, 0.36, 0.72, PAL.neon, NE); /* brazalete gigante medio enterrado */
[[-13, 41, 3.2, 0], [-13.4, 44.2, 1.6, 0.1], [13.2, 40.6, 2.6, -0.08]].forEach(function (q) { caja('tierras', q[0], 0, q[1], 1.3, 0.35, 1.3, PAL.piedra, { m: 'losa' }); cil('tierras', q[0], 0.35, q[1], 0.45, q[2], PAL.piedra, { sol: 1, rz: q[3], m: 'losa' }); }); cil('tierras', -11, 0.45, 42.6, 0.45, 2.8, PAL.piedra, { rz: 1.5, ry: 0.6, m: 'losa' }); caja('tierras', -13, 3.5, 41, 1.4, 0.4, 1.4, PAL.piedra, { rz: 0.12 });
[0, 1, 2, 3].forEach(function (k) { [-1, 1].forEach(function (d) { cil('tierras', 1.5 + d * 0.9, 0, 55.4 - k * 0.95, 0.13, 1.7 - k * 0.18, '#e9dfc6', { rz: d * 0.35, t: 0.8 }); cil('tierras', 1.5 + d * 1.45, 1.5 - k * 0.16, 55.4 - k * 0.95, 0.11, 1.35 - k * 0.12, '#e9dfc6', { rz: -d * -1.05, t: 0.35 }); }); }); esf('tierras', 1.5, 0, 50.9, 0.5, 0.75, '#e9dfc6'); cono('tierras', 1.5, 0.25, 50.6, 0.32, 0.95, '#e9dfc6', { rx: -1.6 }); [-0.22, 0.22].forEach(function (d) { esf('tierras', 1.5 + d, 0.35, 50.5, 0.13, 0.2, PAL.tinta); });
[[-14, 36.4, 4], [13.6, 51, 3.6], [-9.4, 56, 4.4], [9.6, 55.8, 3.4]].forEach(function (q) { arbol('tierras', q[0], q[1], q[2], 2, '', 1); });
[[-2.8, 29.6], [2.8, 29.6]].forEach(function (q) { caja('tierras', q[0], 0, q[1], 0.6, 0.4, 0.6, PAL.piedra); cil('tierras', q[0], 0.4, q[1], 0.12, 1.6, '#5a3825', { sol: 1, m: 'tabla' }); antorcha('tierras', q[0], 1.7, q[1], '#ffb02e'); }); caja('tierras', 4.4, 0.9, 29.4, 1.8, 0.8, 0.12, PAL.madera, { rz: 0.06, ry: 0.3, m: 'tabla' }); cil('tierras', 4.4, 0, 29.45, 0.09, 1.1, '#5a3825'); caja('tierras', 4.4, 1.15, 29.32, 0.9, 0.16, 0.12, PAL.rojo, { rz: 0.06, ry: 0.3 });
est('kira', 'tierras', -6, 30.5, 2, 'info', 'Kira: «Si te tumban, te levantas. Así se aprende aquí.»', { npc: 'kira' });
est('dax', 'tierras', 7, 30.5, 2, 'info', 'Dax: «Hace un mes yo estaba en el Top 10. Hoy aprendo de nuevo.»', { npc: 'dax' });
est('anillo', 'tierras', 0, 42, 9, 'pelea', 'Tierras Rotas: los Ecos atacan. Pelea para ganar poder, oro y chispas.');
/* ---------- Villa Serena: tu casa, jardín, estanque y vecinos ---------- */
function casita(z, x, zz, w, h, d, ry, muro, teja, sol) {
  var g = gira(x, zz, ry), q, md = '#6e4427'; caja(z, x, 0, zz, w + 0.4, 0.35, d + 0.4, PAL.piedra, { ry: ry, m: 'losa', sol: sol }); caja(z, x, 0.3, zz, w, h, d, muro, { ry: ry, sol: sol });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (k) { q = g(k[0] * w / 2, k[1] * d / 2); caja(z, q[0], 0.3, q[1], 0.3, h, 0.3, md, { ry: ry, m: 'tabla' }); }); q = g(0, d / 2 + 0.02); caja(z, q[0], h * 0.98, q[1], w, 0.24, 0.16, md, { ry: ry });
  q = g(0, -d / 4 - 0.12); cuna(z, q[0], h + 0.28, q[1], w + 0.9, d * 0.42, d / 2 + 0.55, teja, { ry: ry, m: 'teja' }); q = g(0, d / 4 + 0.12); cuna(z, q[0], h + 0.28, q[1], w + 0.9, d * 0.42, d / 2 + 0.55, teja, { ry: ry + 3.1416, m: 'teja' }); caja(z, x, h + 0.2 + d * 0.42, zz, w + 1.1, 0.2, 0.32, PAL.rojo2, { ry: ry });
  caja(z, x, 0.33, zz, w + 0.1, 0.5, d + 0.1, sol && teja === PAL.rojo ? PAL.teal : PAL.rojo2, { ry: ry }); [[1, d], [-1, d], [2, w], [-2, w]].forEach(function (k) { var an = k[0] === 1 ? 0 : k[0] === -1 ? 3.1416 : k[0] === 2 ? 1.5708 : -1.5708, L = Math.abs(k[0]) === 1 ? w : d, n = Math.round(L / 0.62), h2 = gira(0, 0, an); for (var i = 0; i < n; i++) { var u = h2(-L / 2 + (i + 0.5) * L / n, k[1] / 2 + 0.05); q = g(u[0], u[1]); if (Math.abs(k[0]) === 1 && k[0] > 0 && Math.abs(u[0]) < 0.8) continue; caja(z, q[0], 0.43, q[1], 0.27, 0.27, 0.05, PAL.mostaza, { ry: ry + an, rz: 0.7854 }); } }); /* zócalo pintado */
  q = g(0, d / 2 + 0.06); caja(z, q[0], 0.3, q[1], 1.35, 2.25, 0.14, md, { ry: ry, m: 'tabla' }); q = g(0, d / 2 + 0.12); caja(z, q[0], 0.32, q[1], 1.05, 2, 0.12, PAL.teal, { ry: ry, m: 'tabla' }); q = g(0.34, d / 2 + 0.22); esf(z, q[0], 1.25, q[1], 0.07, 0.14, PAL.mostaza, ME); q = g(0, d / 2 + 0.6); caja(z, q[0], 0, q[1], 1.7, 0.2, 0.9, PAL.piedra, { ry: ry, m: 'losa' });
  [-1, 1].forEach(function (k) { q = g(k * w * 0.32, d / 2 + 0.03); caja(z, q[0], 1.25, q[1], 1.15, 1.15, 0.1, md, { ry: ry }); q = g(k * w * 0.32, d / 2 + 0.07); caja(z, q[0], 1.34, q[1], 0.95, 0.95, 0.1, '#ffdf8a', { ry: ry, m: 'neon' }); q = g(k * w * 0.32, d / 2 + 0.12); caja(z, q[0], 1.34, q[1], 0.07, 0.95, 0.08, md, { ry: ry }); caja(z, q[0], 1.78, q[1], 0.95, 0.07, 0.08, md, { ry: ry }); q = g(k * w * 0.32, d / 2 + 0.25); caja(z, q[0], 0.98, q[1], 1.25, 0.24, 0.34, md, { ry: ry, m: 'tabla' }); [-0.35, 0, 0.35].forEach(function (e) { var u = g(k * w * 0.32 + e, d / 2 + 0.28); esf(z, u[0], 1.16, u[1], 0.16, 0.24, e ? PAL.rojo : PAL.mostaza); }); });
  q = g(-w * 0.3, -d * 0.16); caja(z, q[0], h + 0.4, q[1], 0.65, d * 0.5 + 0.5, 0.65, '#8a3a30', { ry: ry, m: 'ladrillo' }); caja(z, q[0], h + 0.9 + d * 0.5, q[1], 0.85, 0.16, 0.85, PAL.piedra2, { ry: ry });
}
casita('villa', -33, -34, 7, 3.2, 5.2, 0, PAL.papel, PAL.rojo, 1); casita('villa', -39.2, -30.4, 3.6, 2.5, 3.2, 0.9, '#cfe3e0', PAL.teal, 1);
arbol('villa', -27, -36, 4.6, 1, '#5a9a45', 1); arbol('villa', -40.4, -36.6, 3.8, 1, '#e8a13c', 1); valla('villa', -27.4, -24.6, -24.4, -28.6); valla('villa', -36, -23.4, -40, -26.6); valla('villa', -24, -30.6, -24.6, -35.4);
cil('villa', -28.2, 0, -31.4, 1.5, 0.13, PAL.agua, { m: 'agua' }); for (i = 0; i < 9; i++) { var av = i / 9 * 6.283; roca('villa', -28.2 + Math.sin(av) * 1.6, 0, -31.4 + Math.cos(av) * 1.6, 0.26, 0.28, PAL.piedra); } [[-28.7, -31.1], [-27.8, -31.8]].forEach(function (q) { cil('villa', q[0], 0.12, q[1], 0.26, 0.04, '#5fae5a'); esf('villa', q[0], 0.15, q[1], 0.1, 0.12, PAL.magenta); });
[-30.6, -35.4].forEach(function (x) { for (var k = 0; k < 5; k++) flor('villa', x + (k - 2) * 0.42, -30.35 + (k % 2) * 0.28, [PAL.rojo, PAL.magenta, PAL.papel, PAL.neon, PAL.mostaza][k]); }); cil('villa', -30.4, 0, -27.8, 0.07, 1, '#5a3825'); caja('villa', -30.4, 0.95, -27.8, 0.5, 0.36, 0.32, PAL.rojo); caja('villa', -30.1, 1.2, -27.8, 0.05, 0.36, 0.12, PAL.mostaza); seto('villa', -37.2, -34.8, 0.7); seto('villa', -28.6, -33.8, 0.6); faro('villa', -35.6, -27, '#ffd98a', 0);
est('casa', 'villa', -33, -30, 2.4, 'casa', 'Villa Serena: tu casa. Muebles, tu aspecto y tu mascota.');
est('gato', 'plaza', -10.4, -10.4, 1.6, 'gato', 'Un maullido detrás de los arbustos…');
/* ---------- Huertos del Valle: parcelas con surcos (S.farm), granero, molino, pozo y espantapájaros ---------- */
var PARCELAS = [];
for (i = 0; i < 6; i++) { var px = 29.5 + (i % 3) * 4.5, pz2 = -35 + Math.floor(i / 3) * 5; PARCELAS.push({ i: i, x: px, z: pz2 }); caja('huertos', px, 0, pz2, 3.4, 0.2, 3.6, '#5a3a22', { m: 'tierra' }); [-1.75, 1.75].forEach(function (d) { caja('huertos', px + d, 0, pz2, 0.14, 0.32, 3.8, PAL.madera, TA); }); [-1.85, 1.85].forEach(function (d) { caja('huertos', px, 0, pz2 + d, 3.6, 0.32, 0.14, PAL.madera, TA); }); [-0.9, 0, 0.9].forEach(function (d) { cil('huertos', px + d, 0.16, pz2 + 1.6, 0.2, 3.2, '#6e4a2c', { rx: -1.5708 }); }); }
[[24.4, -38, 24.2, -28], [44, -38.4, 44, -30.5], [27, -41.2, 41, -41.2]].forEach(function (q) { valla('huertos', q[0], q[1], q[2], q[3]); });
caja('huertos', 41, 0, -27, 2.9, 2.3, 2.5, PAL.rojo, { sol: 1, m: 'tabla' }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { caja('huertos', 41 + q[0] * 1.45, 0, -27 + q[1] * 1.25, 0.18, 2.3, 0.18, PAL.papel); }); cuna('huertos', 41, 2.3, -27.7, 3.4, 1.2, 1.55, '#4a3a36', { m: 'teja' }); cuna('huertos', 41, 2.3, -26.3, 3.4, 1.2, 1.55, '#4a3a36', { ry: 3.1416, m: 'teja' }); caja('huertos', 41, 0, -25.7, 1.4, 1.7, 0.12, PAL.papel); caja('huertos', 41, 0.1, -25.64, 1.15, 1.5, 0.12, PAL.rojo2, TA); [-0.85, 0.85].forEach(function (d) { caja('huertos', 41, 0.82, -25.56, 1.6, 0.1, 0.06, PAL.papel, { rz: d }); });
[[43, -25.2], [43.4, -26.4]].forEach(function (q) { cil('huertos', q[0] - 0.5, 0.5, q[1], 0.5, 1, PAL.mostaza, { rz: -1.5708, m: 'tabla' }); }); /* pacas */
cil('huertos', 26, 0, -27, 0.95, 0.9, PAL.piedra, { sol: 1, m: 'ladrillo' }); aro('huertos', 26, 0.9, -27, 0.86, 0.14, PAL.piedra2); cil('huertos', 26, 0.7, -27, 0.78, 0.1, PAL.agua, { m: 'agua' }); [-0.8, 0.8].forEach(function (d) { cil('huertos', 26 + d, 0.8, -27, 0.08, 1.6, PAL.madera, TA); }); pira('huertos', 26, 2.35, -27, 2.3, 0.8, 1.7, PAL.rojo2, { m: 'teja' }); cil('huertos', 25.2, 2.1, -27, 0.08, 1.6, '#5a3825', { rz: -1.5708 }); cil('huertos', 26, 1.4, -27, 0.02, 0.7, PAL.papel); cil('huertos', 26, 1.15, -27, 0.17, 0.3, PAL.madera, { t: 1.2, m: 'tabla' }); /* pozo */
cil('huertos', 26.2, 0, -39, 1.35, 4.2, PAL.papel, { sol: 1, t: 0.68 }); cil('huertos', 26.2, 0, -39, 1.5, 0.5, PAL.piedra, { m: 'losa' }); cono('huertos', 26.2, 4.2, -39, 1.25, 1.3, PAL.rojo, { m: 'teja' }); caja('huertos', 26.2, 0.2, -37.75, 0.75, 1.5, 0.3, PAL.madera, { rx: -0.09, m: 'tabla' }); cil('huertos', 26.2, 3.6, -38.3, 0.16, 0.9, PAL.madera, { rx: 1.5708 }); [0, 1, 2, 3].forEach(function (k) { var a = k * 1.5708 + 0.4; caja('huertos', 26.2, 3.6, -37.45, 0.14, 2.5, 0.1, PAL.madera, { rz: a }); caja('huertos', 26.2 - Math.sin(a) * 0.7 + Math.cos(a) * 0.28, 3.6 + Math.cos(a) * 0.7 + Math.sin(a) * 0.28, -37.42, 0.5, 1.75, 0.05, '#fff8e6', { rz: a, m: 'tela' }); }); /* molino */
cil('huertos', 36.3, 0, -29.8, 0.07, 1.9, PAL.madera, TA); cil('huertos', 35.55, 1.4, -29.8, 0.06, 1.5, PAL.madera, { rz: -1.5708 }); pira('huertos', 36.3, 0.75, -29.8, 0.9, 0.85, 0.4, PAL.teal, { t: 0.7, m: 'tela' }); esf('huertos', 36.3, 1.6, -29.8, 0.27, 0.5, '#e8c98a'); cil('huertos', 36.3, 2, -29.8, 0.5, 0.06, PAL.mostaza2); cono('huertos', 36.3, 2.03, -29.8, 0.28, 0.4, PAL.mostaza2); [-0.1, 0.1].forEach(function (d) { esf('huertos', 36.3 + d, 1.83, -29.56, 0.04, 0.08, PAL.tinta); });
arbol('huertos', 43.2, -40, 4, 1, '#6fae3f', 1); arbol('huertos', 38.6, -42, 3.4, 1, '#6fae3f', 1); [[43.4, -39.5], [42.7, -39.3], [43.6, -40.6]].forEach(function (q) { esf('huertos', q[0], 1.75, q[1], 0.15, 0.28, PAL.rojo); });
est('huerto', 'huertos', 34, -32.5, 6.5, 'huerto', 'Huertos del Valle: riega tocando y cosecha lo maduro. El Espíritu hace crecer más rápido.');
est('rosa', 'huertos', 41, -24.5, 2, 'info', 'Abuela Rosa: «La tierra no tiene prisa. Riega, espera y comparte la cosecha.»', { npc: 'rosa' });
/* ---------- Bosque de la Niebla: árboles retorcidos, hongos que brillan, ruinas, cofres y Sombras (terror leve) ---------- */
var COFRES = [{ i: 0, x: 28, z: 33, d: 0 }, { i: 1, x: 40, z: 31, d: 1 }, { i: 2, x: 35, z: 44, d: 2 }];
COFRES.forEach(function (c) { caja('bosque', c.x, 0, c.z, 1.25, 0.6, 0.8, PAL.madera, { sol: 1, m: 'tabla' }); cil('bosque', c.x - 0.62, 0.6, c.z, 0.4, 1.24, '#7a4a2a', { rz: -1.5708, m: 'tabla' }); [-0.45, 0.45].forEach(function (d) { caja('bosque', c.x + d, 0, c.z, 0.13, 0.66, 0.87, PAL.mostaza2, ME); aro('bosque', c.x + d, 0.6, c.z, 0.4, 0.05, PAL.mostaza2, { rz: 1.5708, m: 'metal' }); }); caja('bosque', c.x, 0.45, c.z + 0.41, 0.26, 0.32, 0.1, PAL.mostaza, ME); });
var rb = azar(11), bh;
for (i = 0; i < 26; i++) {
  var ba = rb() * Math.PI * 2, br = 3 + rb() * 9, bx = 34 + Math.cos(ba) * br, bz = 36 + Math.sin(ba) * br, lejos = true;
  COFRES.concat([{ x: 34, z: 36 }, { x: 22.5, z: 38.7 }, { x: 25, z: 38 }]).forEach(function (c) { if (Math.hypot(c.x - bx, c.z - bz) < 2.8) lejos = false; });
  if (!lejos) continue; bh = 4.2 + rb() * 2.6; rb(); arbol('bosque', bx, bz, bh, i % 3 === 2 ? 2 : 0, i % 2 ? '#1f3b2e' : '#2b4a36', 1);
  if (i % 2) [0.6, 2.4, 4.4].forEach(function (a, k) { cil('bosque', bx + Math.sin(a) * 0.65, 0, bz + Math.cos(a) * 0.65, 0.06, 0.2 + k * 0.08, PAL.papel); esf('bosque', bx + Math.sin(a) * 0.65, 0.16 + k * 0.08, bz + Math.cos(a) * 0.65, 0.17, 0.2, k % 2 ? PAL.verde : PAL.purpura, NE); });
}
[[37.6, 36.6, 0.15], [30.6, 41.4, -0.12], [38.8, 40.4, 0.2]].forEach(function (q) { caja('bosque', q[0], 0, q[1], 0.95, 1.15, 0.26, '#5c6460', { rz: q[2], m: 'roca' }); cil('bosque', q[0] - q[2] * 1.1, 1.12, q[1] - 0.13, 0.47, 0.26, '#5c6460', { rx: 1.5708, rz: q[2] }); caja('bosque', q[0], 0.7, q[1] + 0.14, 0.4, 0.08, 0.05, PAL.tinta, { rz: q[2] }); }); /* piedras de los que no volvieron */
[[24.6, 34.6], [23.4, 41.6]].forEach(function (q, k) { cil('bosque', q[0], 0, q[1], 0.12, 2.5, '#3a2a22', { sol: 1, rz: k ? 0.08 : -0.08, m: 'tabla' }); caja('bosque', q[0] + 0.3, 2.35, q[1], 0.8, 0.09, 0.09, '#3a2a22'); caja('bosque', q[0] + 0.6, 1.75, q[1], 0.34, 0.45, 0.34, PAL.verde, NE); pira('bosque', q[0] + 0.6, 2.2, q[1], 0.5, 0.2, 0.5, PAL.tinta); });
est('bosque', 'bosque', 34, 36, 12, 'bosque', 'Bosque de la Niebla: los cofres solo son tuyos si sales con vida. Si una Sombra te toca, se te cae la bolsa.');
COFRES.forEach(function (c) { est('cofre' + c.i, 'bosque', c.x, c.z, 1.9, 'cofre', 'Cofre de la niebla', { cofre: c.i }); });
est('elio', 'bosque', 25, 38, 2, 'info', 'Guardabosques Elio: «El miedo avisa, pero no manda. Sal con vida y la bolsa será tuya.»', { npc: 'elio' });
/* ---------- campo abierto: arboledas, rocas, flores y pasto (deterministas) ---------- */
var rnd = azar(7), VERDES = [PAL.hoja, PAL.pasto2, '#4f9a4a', '#8fae3f'];
function libre(x, z, m) { return ZONAS.every(function (Z) { return Math.hypot(Z.x - x, Z.z - z) > Z.r + m; }); }
function senda(x, z) { return [[0, 0, -38, 0], [0, 0, 38, 0], [0, 0, 0, -40], [0, 0, 0, 42], [0, 0, -32, -32], [38, 0, 34, -32], [0, 42, 34, 36]].some(function (s) { var dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) < 2.6; }); }
for (i = 0; i < 74; i++) {
  var ang = rnd() * Math.PI * 2, rr = i < 50 ? 51 + rnd() * 12 : 20 + rnd() * 30, tx = Math.cos(ang) * rr, tz = Math.sin(ang) * rr, h = 3 + rnd() * 2.4, kk = rnd();
  if (!libre(tx, tz, 2.4) || senda(tx, tz)) continue; arbol('arbol', tx, tz, h, kk < 0.45 ? 0 : 1, VERDES[Math.floor(rnd() * 4)], 1);
}
for (i = 0; i < 60; i++) { var ra = rnd() * Math.PI * 2, r2 = 17 + rnd() * 46, x2 = Math.cos(ra) * r2, z2 = Math.sin(ra) * r2, ty = rnd(); if (!libre(x2, z2, 0.8) || senda(x2, z2)) continue; if (ty < 0.3) { roca('deco', x2, 0, z2, 0.4 + rnd() * 0.5, 0.4 + rnd() * 0.5, PAL.piedra, { ry: ra }); } else if (ty < 0.55) seto('deco', x2, z2, 0.5 + rnd() * 0.4, VERDES[Math.floor(rnd() * 4)]); else for (var kf = 0; kf < 4; kf++) flor('deco', x2 + rnd() * 1.4 - 0.7, z2 + rnd() * 1.4 - 0.7, [PAL.rojo, PAL.magenta, PAL.papel, PAL.mostaza][Math.floor(rnd() * 4)]); }
for (i = 0; i < 420; i++) { var ga = rnd() * Math.PI * 2, gr = 15 + Math.sqrt(rnd()) * 49, gx = Math.cos(ga) * gr, gz = Math.sin(ga) * gr; if (libre(gx, gz, 0.2) && !senda(gx, gz)) pz('mata', 'deco', gx, 0, gz, [0.3, 0.3 + rnd() * 0.3, 0.3], VERDES[i % 4], 0); }
[[-88, 40, 13, 9], [84, -58, 16, 12], [30, 104, 11, 8], [-60, -92, 14, 10]].forEach(function (q, k) { roca('lejos', q[0], -2.2, q[1], q[2], q[3], '#8a7a6a'); esf('lejos', q[0], q[3] * 0.55 - 2, q[1], q[2] * 0.72, q[3] * 0.55, PAL.pasto2, { m: 'hoja' }); arbol('lejos', q[0] - 2, q[1], q[3] * 1.1 + 4, 1, VERDES[k]); }); /* islas del horizonte */
/* inicio del jugador por zona de origen (ORIG.z de core.js) */
var INICIO = { plaza: [0, 6], dojo: [-34, 0], forja: [34, 4], tierras: [0, 30], coliseo: [0, -28], villa: [-30, -27], huertos: [34, -22], bosque: [23, 38] };
var M = { version: 1, escalaRoblox: 3, PAL: PAL, ZONAS: ZONAS, ISLA: ISLA, PIEZAS: P, ESTACIONES: EST, LOTES: LOTES, PARCELAS: PARCELAS, COFRES: COFRES, INICIO: INICIO };
root.MUNDO3D = M;
if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
