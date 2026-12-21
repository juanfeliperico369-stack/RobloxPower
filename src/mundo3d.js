/* BRAZALETES DEL PODER · MUNDO 3D COMPARTIDO
   Una sola descripción del mundo en 3D para todas las plataformas:
   - la vista 3D web (src/3d/juego3d.js) la dibuja con WebGL;
   - tools/gen-roblox.js la traduce a roblox/src/shared/Mundo.luau y ConstruirMundo la levanta en Roblox con piezas propias.
   Unidades: metros. x = este, z = sur, y = arriba. Cada pieza apoya su base en y.
   Piezas:  { f: 'caja'|'cil'|'cono', z: zona, p: [x, y, z], s: [ancho, alto, fondo] (cil y cono: [radio, alto]), c: color, sol: 1 si choca, ry: giro en radianes }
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
function caja(z, x, y, zz, w, h, d, c, sol, ry) { P.push({ f: 'caja', z: z, p: [x, y, zz], s: [w, h, d], c: c, sol: sol ? 1 : 0, ry: ry || 0 }); }
function cil(z, x, y, zz, r, h, c, sol) { P.push({ f: 'cil', z: z, p: [x, y, zz], s: [r, h, r * 2], c: c, sol: sol ? 1 : 0, ry: 0 }); }
function cono(z, x, y, zz, r, h, c, sol) { P.push({ f: 'cono', z: z, p: [x, y, zz], s: [r, h, r * 2], c: c, sol: sol ? 1 : 0, ry: 0 }); }
function est(id, zona, x, zz, r, k, txt, extra) { var e = { id: id, zona: zona, x: x, z: zz, r: r, k: k, txt: txt }; for (var q in extra || {}) e[q] = extra[q]; EST.push(e); }
function camino(x0, z0, x1, z1) { /* losas de camino entre zonas */
  var dx = x1 - x0, dz = z1 - z0, L = Math.sqrt(dx * dx + dz * dz), n = Math.floor(L / 3.2), a = Math.atan2(dx, dz);
  for (var i = 1; i < n; i++) { var t = i / n; caja('camino', x0 + dx * t, 0, z0 + dz * t, 2.6, 0.12, 2.2, i % 2 ? PAL.papel : PAL.papel2, 0, a); }
}
/* ---------- pisos ---------- */
ZONAS.forEach(function (Z) { cil(Z.id, Z.x, 0, Z.z, Z.r, 0.1, Z.c, 0); });
camino(0, 0, -38, 0); camino(0, 0, 38, 0); camino(0, 0, 0, -40); camino(0, 0, 0, 42); camino(0, 0, -32, -32); camino(38, 0, 34, -32); camino(0, 42, 34, 36);
/* ---------- Plaza Ágora: fuente, bancas, faroles, tablón ---------- */
cil('plaza', 0, 0, 0, 3.4, 0.7, PAL.piedra, 1); cil('plaza', 0, 0.7, 0, 2.9, 0.05, PAL.agua, 0); cil('plaza', 0, 0.7, 0, 0.6, 2.2, PAL.papel, 1); cil('plaza', 0, 2.9, 0, 1.3, 0.25, PAL.mostaza, 0);
[[-7, -6], [7, -6], [-7, 6], [7, 6]].forEach(function (b) { caja('plaza', b[0], 0, b[1], 3, 0.5, 1, PAL.madera, 1); caja('plaza', b[0], 0.5, b[1] + 0.4, 3, 0.7, 0.2, PAL.madera, 0); });
[[-11, -11], [11, -11], [-11, 11], [11, 11]].forEach(function (f) { cil('plaza', f[0], 0, f[1], 0.18, 3.6, PAL.tinta, 1); cil('plaza', f[0], 3.6, f[1], 0.45, 0.6, PAL.mostaza, 0); });
caja('plaza', 5, 0, -11.5, 3.6, 2.6, 0.3, PAL.madera, 1); caja('plaza', 5, 1, -11.3, 3, 1.4, 0.1, PAL.papel, 0);
est('pip', 'plaza', 4.5, 8.5, 2, 'info', 'Pip: «¡Hola! Si te pierdes, sigue el rombo amarillo: siempre apunta a tu misión.»', { npc: 'pip' });
est('nima', 'plaza', -4.5, 8.5, 2, 'info', 'Oráculo Nima: «El poder no define tu valor. Lo que haces con él, sí.»', { npc: 'nima' });
est('sol', 'plaza', -9.5, 0.5, 2, 'info', 'Capitana Sol: «Elige tu clan; la meta de la semana es de todos.»', { npc: 'sol' });
est('fuente', 'plaza', 0, 3.6, 2.6, 'pesca', 'Fuente del Ágora: aquí se pesca. Lanza en lo verde para sacar peces más raros.');
/* ---------- Dojo de la Cumbre: pagoda, saco, postes de kata, cascada ---------- */
caja('dojo', -44, 0, -6, 9, 0.6, 7, PAL.madera, 1); caja('dojo', -44, 0.6, -6, 8, 3.4, 6, PAL.rojo, 1); cono('dojo', -44, 4, -6, 7, 2.6, PAL.tinta, 0); caja('dojo', -44, 6.6, -6, 0.4, 0.8, 0.4, PAL.mostaza, 0);
[[-48.5, -2.5], [-39.5, -2.5]].forEach(function (c) { cil('dojo', c[0], 0.6, c[1], 0.3, 3.4, PAL.rojo2, 1); });
caja('dojo', -34, 3.4, 4, 3.2, 0.3, 0.3, PAL.madera, 0); cil('dojo', -35.4, 0, 4, 0.15, 3.6, PAL.madera, 1); cil('dojo', -32.6, 0, 4, 0.15, 3.6, PAL.madera, 0);
cil('dojo', -34, 1, 4, 0.55, 2.1, PAL.rojo, 1); /* saco */
[-41, -39, -37].forEach(function (x) { cil('dojo', x, 0, 7, 0.28, 1.6, PAL.madera, 1); cil('dojo', x, 1.6, 7, 0.34, 0.15, PAL.neon, 0); });
caja('dojo', -46, 0, 6, 3.2, 4.2, 1.2, PAL.piedra2, 1); caja('dojo', -46, 0.2, 6.65, 2, 4, 0.12, PAL.agua, 0); cil('dojo', -46, 0, 8.2, 2, 0.12, PAL.agua, 0);
est('saco', 'dojo', -34, 4, 2.4, 'entrenar', 'Saco de arena: pega a tiempo para ganar Fuerza.', { act: 'saco' });
est('kata', 'dojo', -39, 7, 2.6, 'entrenar', 'Postes de kata: precisión para ganar Técnica.', { act: 'kata' });
est('cascada', 'dojo', -46, 8.5, 2.6, 'entrenar', 'Cascada Serena: respira en calma para ganar Espíritu y recuperar energía.', { act: 'medita' });
est('ren', 'dojo', -42, -1.2, 2.2, 'info', 'Maestra Ren: «La fuerza sin ritmo se pierde. Entrena con el compás.»', { npc: 'ren' });
/* ---------- Ciudad Forja: mesa del tycoon, yunque, solares de los 6 edificios ---------- */
caja('forja', 38, 0, 0, 3, 1, 1.6, PAL.madera, 1); caja('forja', 38, 1, 0, 3.2, 0.12, 1.8, PAL.mostaza, 0);
caja('forja', 33, 0, -4, 1.2, 0.9, 0.8, PAL.piedra2, 1); caja('forja', 33, 0.9, -4, 1.6, 0.35, 0.7, PAL.tinta, 0);
cil('forja', 30, 0, 3, 1.2, 1.2, PAL.rojo2, 1); cil('forja', 30, 1.2, 3, 0.9, 0.1, '#ff7a2e', 0);
var LOTES = [];
for (var i = 0; i < 6; i++) { var a = -Math.PI * 0.42 + i * (Math.PI * 0.84 / 5), lx = 38 + Math.cos(a) * 10, lz = Math.sin(a) * 10; LOTES.push({ i: i, x: +lx.toFixed(2), z: +lz.toFixed(2) }); caja('forja', lx, 0, lz, 3.6, 0.2, 3.6, PAL.piedra2, 0); }
est('mesa', 'forja', 38, 1.6, 2.6, 'oro', 'Mesa del tycoon: toca para ganar oro; compra edificios que producen aunque no juegues.');
est('horno', 'forja', 30, 4.9, 2, 'cocina', 'El horno de la Forja: repite las recetas y gana oro y energía.');
est('yunque', 'forja', 34.8, -4.6, 1.6, 'yunque', 'El yunque: cada golpe da oro.');
est('tobias', 'forja', 33, -2.6, 2, 'info', 'Don Tobías: «Cada edificio trabaja por ti. El oro llega también mientras duermes.»', { npc: 'tobias' });
/* ---------- Coliseo del Eclipse ---------- */
for (i = 0; i < 16; i++) { var b = i / 16 * Math.PI * 2; if (Math.abs(Math.sin(b)) < 0.2 && Math.cos(b) > 0) continue; /* hueco de entrada al sur */
  caja('coliseo', Math.sin(b) * 13, 0, -40 + Math.cos(b) * 13, 4.8, 4 + (i % 2) * 1.4, 1.2, i % 2 ? PAL.purpura : '#3b2a52', 1, b); }
cil('coliseo', 0, 0, -40, 6, 0.3, '#5a4675', 0); cil('coliseo', 0, 0.3, -40, 0.5, 5, PAL.tinta, 1); cil('coliseo', 0, 5.3, -40, 1.3, 0.4, PAL.purpura, 0);
est('vant', 'coliseo', 6, -46, 2, 'info', 'Vant: «Cien entran. Uno gana. Todos aprenden lo que valen.»', { npc: 'vant' });
est('heraldo', 'coliseo', 0, -34, 2.4, 'torneo', 'El Heraldo: el Torneo Mundial. La Noche, El Cerco y los duelos: cien entran, uno gana.', { npc: 'heraldo' });
/* ---------- Tierras Rotas: rocas, grietas, Ecos ---------- */
[[-9, 36, 2.2, 3], [8, 34, 1.6, 2.2], [11, 47, 2.6, 3.6], [-12, 49, 1.8, 2.4], [-3, 54, 2.4, 1.8], [5, 52, 1.2, 1.6]].forEach(function (r, k) { caja('tierras', r[0], 0, r[1], r[2] * 1.4, r[3], r[2], k % 2 ? PAL.piedra2 : '#4a3d36', 1, k * 0.7); });
[[-4, 40, 0.5], [3, 45, 1.1], [-6, 46, 2.2]].forEach(function (g) { caja('tierras', g[0], 0.02, g[1], 6, 0.06, 0.35, '#ff7a2e', 0, g[2]); });
est('kira', 'tierras', -6, 30.5, 2, 'info', 'Kira: «Si te tumban, te levantas. Así se aprende aquí.»', { npc: 'kira' });
est('dax', 'tierras', 7, 30.5, 2, 'info', 'Dax: «Hace un mes yo estaba en el Top 10. Hoy aprendo de nuevo.»', { npc: 'dax' });
est('anillo', 'tierras', 0, 42, 9, 'pelea', 'Tierras Rotas: los Ecos atacan. Pelea para ganar poder, oro y chispas.');
/* ---------- Villa Serena: casa ---------- */
caja('villa', -33, 0, -34, 7, 3.4, 5.5, PAL.papel, 1); cono('villa', -33, 3.4, -34, 5.4, 2.4, PAL.rojo, 0); caja('villa', -33, 0, -31.2, 1.4, 2.2, 0.2, PAL.madera, 0);
cil('villa', -27, 0, -36, 0.3, 1.6, PAL.madera, 1); cil('villa', -27, 1.4, -36, 1.4, 2, PAL.hoja, 0);
est('casa', 'villa', -33, -30, 2.4, 'casa', 'Villa Serena: tu casa. Muebles, tu aspecto y tu mascota.');
est('gato', 'plaza', -10.4, -10.4, 1.6, 'gato', 'Un maullido detrás de los arbustos…');
/* ---------- Huertos del Valle: parcelas que crecen con tu granja real (S.farm) ---------- */
var PARCELAS = [];
for (i = 0; i < 6; i++) { var px = 29.5 + (i % 3) * 4.5, pz = -35 + Math.floor(i / 3) * 5; PARCELAS.push({ i: i, x: px, z: pz }); caja('huertos', px, 0, pz, 3.4, 0.25, 3.6, '#5a3a22', 0); }
[[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q) { cil('huertos', 34 + q[0] * 10, 0, -32 + q[1] * 9, 0.2, 1.2, PAL.madera, 1); });
caja('huertos', 41, 0, -27, 2.6, 2.2, 2.2, PAL.madera, 1); cono('huertos', 41, 2.2, -27, 2.1, 1.2, PAL.rojo2, 0); /* granero */
cil('huertos', 26, 0, -27, 0.9, 1.4, PAL.madera, 1); cil('huertos', 26, 1.4, -27, 0.95, 0.12, PAL.agua, 0); /* pozo */
est('huerto', 'huertos', 34, -32.5, 6.5, 'huerto', 'Huertos del Valle: riega tocando y cosecha lo maduro. El Espíritu hace crecer más rápido.');
est('rosa', 'huertos', 41, -24.5, 2, 'info', 'Abuela Rosa: «La tierra no tiene prisa. Riega, espera y comparte la cosecha.»', { npc: 'rosa' });
/* ---------- Bosque de la Niebla: árboles oscuros, cofres y Sombras (terror leve) ---------- */
var COFRES = [{ i: 0, x: 28, z: 33, d: 0 }, { i: 1, x: 40, z: 31, d: 1 }, { i: 2, x: 35, z: 44, d: 2 }];
COFRES.forEach(function (c) { caja('bosque', c.x, 0, c.z, 1.2, 0.7, 0.8, PAL.madera, 1); caja('bosque', c.x, 0.7, c.z, 1.25, 0.12, 0.85, PAL.mostaza2, 0); });
var sb = 11; function rb() { sb = (sb * 16807) % 2147483647; return sb / 2147483647; }
for (i = 0; i < 26; i++) {
  var ba = rb() * Math.PI * 2, br = 3 + rb() * 9, bx = 34 + Math.cos(ba) * br, bz = 36 + Math.sin(ba) * br, lejos = true;
  COFRES.concat([{ x: 34, z: 36 }, { x: 22.5, z: 38.7 }]).forEach(function (c) { if (Math.hypot(c.x - bx, c.z - bz) < 2.8) lejos = false; });
  if (!lejos) continue; var bh = 3 + rb() * 2.4;
  cil('bosque', +bx.toFixed(2), 0, +bz.toFixed(2), 0.3, bh * 0.5, '#2a1d16', 1); cono('bosque', +bx.toFixed(2), bh * 0.4, +bz.toFixed(2), 1.3 + rb() * 0.5, bh, i % 2 ? '#1f3328' : '#263d2f', 0);
}
est('bosque', 'bosque', 34, 36, 12, 'bosque', 'Bosque de la Niebla: los cofres solo son tuyos si sales con vida. Si una Sombra te toca, se te cae la bolsa.');
COFRES.forEach(function (c) { est('cofre' + c.i, 'bosque', c.x, c.z, 1.9, 'cofre', 'Cofre de la niebla', { cofre: c.i }); });
est('elio', 'bosque', 25, 38, 2, 'info', 'Guardabosques Elio: «El miedo avisa, pero no manda. Sal con vida y la bolsa será tuya.»', { npc: 'elio' });
/* ---------- árboles alrededor (deterministas) ---------- */
var sd = 7; function rnd() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
for (i = 0; i < 46; i++) {
  var ang = rnd() * Math.PI * 2, rr = 52 + rnd() * 11, tx = Math.cos(ang) * rr, tz = Math.sin(ang) * rr, near = false;
  ZONAS.forEach(function (Z) { var dx = Z.x - tx, dz = Z.z - tz; if (Math.sqrt(dx * dx + dz * dz) < Z.r + 3) near = true; });
  if (near) continue; var h = 2.4 + rnd() * 2;
  cil('arbol', +tx.toFixed(2), 0, +tz.toFixed(2), 0.3, h * 0.45, PAL.madera, 1); cono('arbol', +tx.toFixed(2), h * 0.35, +tz.toFixed(2), 1.4 + rnd() * 0.6, h, i % 3 ? PAL.hoja : PAL.pasto2, 0);
}
/* inicio del jugador por zona de origen (ORIG.z de core.js) */
var INICIO = { plaza: [0, 6], dojo: [-34, 0], forja: [34, 4], tierras: [0, 30], coliseo: [0, -28], villa: [-30, -27], huertos: [34, -22], bosque: [23, 38] };
var M = { version: 1, escalaRoblox: 3, PAL: PAL, ZONAS: ZONAS, ISLA: ISLA, PIEZAS: P, ESTACIONES: EST, LOTES: LOTES, PARCELAS: PARCELAS, COFRES: COFRES, INICIO: INICIO };
root.MUNDO3D = M;
if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
