/* BRAZALETES DEL PODER · TALLER 3D
   Geometría propia (torno, tubo, bisel, roca…), materiales dibujados en el sombreador (losa, tabla, teja, pasto, agua…),
   sombras proyectadas, cielo de cómic y personajes articulados. Sin librerías ni archivos: todo se modela aquí. */
var MAT = { liso: 0, pasto: 1, losa: 2, tabla: 3, agua: 4, ladrillo: 5, teja: 6, tierra: 7, hoja: 8, neon: 9, metal: 10, piel: 11, tela: 12, roca: 13, arena: 14, lava: 15 };

/* ---------------- matrices rígidas: traslado · Ry · Rx · Rz · escala ---------------- */
function mt(x, y, z, rx, ry, rz, s) {
  var a = Math.cos(ry || 0), b = Math.sin(ry || 0), c = Math.cos(rx || 0), d = Math.sin(rx || 0), e = Math.cos(rz || 0), f = Math.sin(rz || 0); s = s || 1;
  return [(a * e + b * d * f) * s, c * f * s, (-b * e + a * d * f) * s, 0, (-a * f + b * d * e) * s, c * e * s, (b * f + a * d * e) * s, 0, b * c * s, -d * s, a * c * s, 0, x, y, z, 1];
}
var MI = mt(0, 0, 0);

/* ---------------- generadores: devuelven { P, N } ---------------- */
function geo() { return { P: [], N: [] }; }
function tri(g, a, b, c, na, nb, nc) { /* orienta sola la cara según sus normales */
  var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx;
  if (X * X + Y * Y + Z * Z < 1e-14) return;
  nb = nb || na; nc = nc || na;
  if (X * (na[0] + nb[0] + nc[0]) + Y * (na[1] + nb[1] + nc[1]) + Z * (na[2] + nb[2] + nc[2]) < 0) { var t = b; b = c; c = t; t = nb; nb = nc; nc = t; }
  g.P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); g.N.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
}
function quad(g, a, b, c, d, n) { tri(g, a, b, c, n); tri(g, a, c, d, n); }
function nor(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function gCaja(w, h, d, b) { /* caja con bisel, base en y = 0 */
  var g = geo(), H = [w / 2, h / 2, d / 2], m = Math.min(w, h, d); if (b === undefined) b = Math.min(0.07, m * 0.22); if (m < 0.09) b = 0;
  function p(x, y, z) { return [x, y + h / 2, z]; }
  var S = [-1, 1], i, j, k;
  for (var a = 0; a < 3; a++) S.forEach(function (s) {
    var u = (a + 1) % 3, v = (a + 2) % 3, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (c) { var r = [0, 0, 0]; r[a] = s * H[a]; r[u] = c[0] * (H[u] - b); r[v] = c[1] * (H[v] - b); return p(r[0], r[1], r[2]); }), n = [0, 0, 0]; n[a] = s;
    quad(g, q[0], q[1], q[2], q[3], n);
    if (b) S.forEach(function (t) { /* arista entre las caras a y u */
      var A = [0, 0, 0], B = [0, 0, 0], C1 = [0, 0, 0], D = [0, 0, 0], nn = [0, 0, 0]; nn[a] = s * 0.7071; nn[u] = t * 0.7071;
      A[a] = B[a] = s * H[a]; A[u] = B[u] = t * (H[u] - b); C1[a] = D[a] = s * (H[a] - b); C1[u] = D[u] = t * H[u]; A[v] = D[v] = -(H[v] - b); B[v] = C1[v] = H[v] - b;
      quad(g, p(A[0], A[1], A[2]), p(B[0], B[1], B[2]), p(C1[0], C1[1], C1[2]), p(D[0], D[1], D[2]), nn);
    });
  });
  if (b) for (i = -1; i < 2; i += 2) for (j = -1; j < 2; j += 2) for (k = -1; k < 2; k += 2) tri(g, p(i * H[0], j * (H[1] - b), k * (H[2] - b)), p(i * (H[0] - b), j * H[1], k * (H[2] - b)), p(i * (H[0] - b), j * (H[1] - b), k * H[2]), [i * 0.577, j * 0.577, k * 0.577]);
  return g;
}
var DET = 1; /* detalle de las curvas: 1 cerca, 0.55 para la gente lejana (cuerpo) */
function gTorno(pr, seg, suave) { /* perfil [radio, altura] de abajo hacia arriba, girado alrededor de y */
  if (DET < 1 && seg > 6) seg = Math.max(6, Math.round(seg * DET));
  var g = geo(), n = pr.length, e = [], i, j;
  for (i = 0; i < n - 1; i++) { var dr = pr[i + 1][0] - pr[i][0], dy = pr[i + 1][1] - pr[i][1], l = Math.hypot(dr, dy) || 1; e.push([dy / l, -dr / l]); }
  function vn(i, k) { var o = e[k - i === 0 ? k - 1 : k + 1], me = e[k]; if (!o || o[0] * me[0] + o[1] * me[1] < (suave || 0.6)) return me; var x = o[0] + me[0], y = o[1] + me[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  for (j = 0; j < seg; j++) {
    var a0 = j / seg * 6.28319, a1 = (j + 1) / seg * 6.28319, s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
    for (i = 0; i < n - 1; i++) {
      var A = pr[i], B = pr[i + 1], na = vn(i, i), nb = vn(i + 1, i);
      var p0 = [A[0] * s0, A[1], A[0] * c0], p1 = [A[0] * s1, A[1], A[0] * c1], p2 = [B[0] * s1, B[1], B[0] * c1], p3 = [B[0] * s0, B[1], B[0] * c0];
      var n0 = [na[0] * s0, na[1], na[0] * c0], n1 = [na[0] * s1, na[1], na[0] * c1], n2 = [nb[0] * s1, nb[1], nb[0] * c1], n3 = [nb[0] * s0, nb[1], nb[0] * c0];
      tri(g, p0, p1, p2, n0, n1, n2); tri(g, p0, p2, p3, n0, n2, n3);
    }
  }
  return g;
}
function segs(r) { return Math.max(7, Math.min(28, Math.round(7 + r * 7))); }
function gCil(r, h, r2, seg) { if (r2 === undefined) r2 = r; var b = Math.min(0.06, r * 0.2, h * 0.3); return gTorno([[0, 0], [r, 0], [r2, h - b], [Math.max(0, r2 - b), h], [0, h]], seg || segs(r)); }
function gCono(r, h, seg) { return gTorno([[0, 0], [r, 0], [r * 0.52, h * 0.46], [0, h]], seg || segs(r), 0.9); }
function gEsf(r, h, seg, an) { /* elipsoide con la base en y = 0 */
  var n = an || Math.max(4, Math.min(9, Math.round(4 + r * 5))), p = []; if (DET < 1) n = Math.max(3, Math.round(n * DET)); for (var i = 0; i <= n; i++) { var a = i / n * Math.PI; p.push([i === 0 || i === n ? 0 : Math.sin(a) * r, h / 2 - Math.cos(a) * h / 2]); }
  return gTorno(p, seg || Math.max(7, Math.min(16, Math.round(7 + r * 7))), -1);
}
function gPira(w, h, d, t) { /* tejado de cuatro aguas o tronco de pirámide; t = parte de arriba (0 a 1) */
  var g = geo(), x = w / 2, z = d / 2, X = x * (t || 0), Z = z * (t || 0); if (!t) { if (w > d) { X = (w - d) / 2; Z = 0; } else { Z = (d - w) / 2; X = 0; } }
  var A = [-x, 0, z], B = [x, 0, z], C1 = [x, 0, -z], D = [-x, 0, -z], a = [-X, h, Z], b = [X, h, Z], c = [X, h, -Z], e = [-X, h, -Z];
  var nz = nor([0, z - Z, h]), nx = nor([h, x - X, 0]);
  quad(g, A, B, b, a, nz); quad(g, C1, D, e, c, [0, nz[1], -nz[2]]); quad(g, B, C1, c, b, nx); quad(g, D, A, a, e, [-nx[0], nx[1], 0]); quad(g, a, b, c, e, [0, 1, 0]); quad(g, A, B, C1, D, [0, -1, 0]); return g;
}
function gCuna(w, h, d) { /* cuña: baja en −z, alta en +z (igual que WedgePart) */
  var g = geo(), x = w / 2, z = d / 2, n = nor([0, d, -h]);
  quad(g, [-x, 0, -z], [x, 0, -z], [x, h, z], [-x, h, z], n); quad(g, [-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1]); quad(g, [-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [0, -1, 0]);
  tri(g, [x, 0, -z], [x, 0, z], [x, h, z], [1, 0, 0]); tri(g, [-x, 0, -z], [-x, 0, z], [-x, h, z], [-1, 0, 0]); return g;
}
function az01(n) { var s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function plana(g) { for (var i = 0; i < g.P.length; i += 9) { var P = g.P, n = nor(cruz([P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]], [P[i + 6] - P[i], P[i + 7] - P[i + 1], P[i + 8] - P[i + 2]])); for (var k = 0; k < 3; k++) { g.N[i + k * 3] = n[0]; g.N[i + k * 3 + 1] = n[1]; g.N[i + k * 3 + 2] = n[2]; } } return g; }
function gRoca(r, h, sem) { var g = gEsf(r, h, 7, 4); defo(g, function (p) { var q = 1 + (az01(Math.round(p[0] * 50) * 3.1 + Math.round(p[1] * 50) * 7.7 + Math.round(p[2] * 50) * 1.3 + (sem || 0)) - 0.5) * 0.45; return [p[0] * q, Math.max(0, p[1] * (0.75 + q * 0.25)), p[2] * q]; }); return plana(g); }
function gHoja(r, h, sem) { var g = gEsf(r, h, 11, 7); return defo(g, function (p) { var a = Math.atan2(p[0], p[2]), q = 1 + 0.1 * Math.sin(a * 5 + (sem || 0)) * Math.sin(p[1] / h * 9 + (sem || 0)); return [p[0] * q, p[1], p[2] * q]; }); }
function gTubo(pts, rs, seg, pl) { /* tubo por una lista de puntos con radio propio; pl aplana una dirección */
  var g = geo(), an = [], i, j, up = [0.13, 0.98, 0.17]; seg = seg || 6; if (DET < 1) seg = Math.max(4, Math.round(seg * DET)); pl = pl || 1;
  for (i = 0; i < pts.length; i++) {
    var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = nor([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (Math.abs(t[1]) > 0.9) up = [0.1, 0.1, 0.99];
    var u = nor(cruz(up, t)), v = cruz(t, u), r = rs[i], ring = [];
    for (j = 0; j < seg; j++) { var c = Math.cos(j / seg * 6.28319), s = Math.sin(j / seg * 6.28319), n = nor([u[0] * c + v[0] * s / pl, u[1] * c + v[1] * s / pl, u[2] * c + v[2] * s / pl]); ring.push([[pts[i][0] + (u[0] * c + v[0] * s * pl) * r, pts[i][1] + (u[1] * c + v[1] * s * pl) * r, pts[i][2] + (u[2] * c + v[2] * s * pl) * r], n]); }
    an.push(ring); up = v;
  }
  for (i = 0; i < an.length - 1; i++) for (j = 0; j < seg; j++) { var k = (j + 1) % seg, A = an[i][j], B = an[i][k], C1 = an[i + 1][k], D = an[i + 1][j]; tri(g, A[0], B[0], C1[0], A[1], B[1], C1[1]); tri(g, A[0], C1[0], D[0], A[1], C1[1], D[1]); }
  [0, an.length - 1].forEach(function (e) { if (rs[e] < 0.004) return; var q = pts[e], o = pts[e ? e - 1 : 1], n = nor([q[0] - o[0], q[1] - o[1], q[2] - o[2]]); for (j = 0; j < seg; j++) tri(g, q, an[e][j][0], an[e][(j + 1) % seg][0], n); });
  return g;
}
function gAro(r, g2, seg, pl) { var p = [], q = [], n = DET < 1 ? 8 : seg || 16; for (var i = 0; i <= n; i++) { p.push([Math.sin(i / n * 6.28319) * r, 0, Math.cos(i / n * 6.28319) * r]); q.push(g2); } var g = geo(), an = [], k = DET < 1 ? 4 : 6, j; pl = pl || 1;
  for (i = 0; i <= n; i++) { an.push([]); for (j = 0; j < k; j++) { var a = i / n * 6.28319, b = j / k * 6.28319, c = Math.cos(b), s = Math.sin(b); an[i].push([[Math.sin(a) * (r + c * g2), s * g2 * pl, Math.cos(a) * (r + c * g2)], nor([Math.sin(a) * c, s / pl, Math.cos(a) * c])]); } }
  for (i = 0; i < n; i++) for (j = 0; j < k; j++) { var m = (j + 1) % k, A = an[i][j], B = an[i][m], C1 = an[i + 1][m], D = an[i + 1][j]; tri(g, A[0], B[0], C1[0], A[1], B[1], C1[1]); tri(g, A[0], C1[0], D[0], A[1], C1[1], D[1]); } return g; }
function gMata(h, sem) { var g = geo(); for (var i = 0; i < 6; i++) { var a = az01(i + (sem || 0)) * 6.28, d = 0.05 + az01(i * 3 + (sem || 0)) * 0.12, hh = h * (0.6 + az01(i * 7 + (sem || 0)) * 0.5), x = Math.cos(a) * d, z = Math.sin(a) * d, w = 0.035, px = -Math.sin(a) * w, pz = Math.cos(a) * w, t = [x * 2.6, hh, z * 2.6]; tri(g, [x - px, 0, z - pz], [x + px, 0, z + pz], t, nor([x * 4, 0.8, z * 4])); tri(g, [x - px, 0, z - pz], [x * 1.6, 0, z * 1.6], t, nor([-pz, 0.4, px])); tri(g, [x + px, 0, z + pz], [x * 1.6, 0, z * 1.6], t, nor([pz, 0.4, -px])); } return g; }
function defo(g, f) { for (var i = 0; i < g.P.length; i += 3) { var q = f([g.P[i], g.P[i + 1], g.P[i + 2]]); g.P[i] = q[0]; g.P[i + 1] = q[1]; g.P[i + 2] = q[2]; } return g; }
function esc3(g, x, y, z) { for (var i = 0; i < g.P.length; i += 3) { g.P[i] *= x; g.P[i + 1] *= y; g.P[i + 2] *= z; var n = nor([g.N[i] / x, g.N[i + 1] / y, g.N[i + 2] / z]); g.N[i] = n[0]; g.N[i + 1] = n[1]; g.N[i + 2] = n[2]; } return g; }
function suaves(g) { /* normal promedio por vértice: el contorno de tinta no se abre en las esquinas */
  var m = {}, k = [], i, S = []; for (i = 0; i < g.P.length; i += 3) { var q = Math.round(g.P[i] * 500) + ',' + Math.round(g.P[i + 1] * 500) + ',' + Math.round(g.P[i + 2] * 500), o = m[q] || (m[q] = { v: [0, 0, 0], u: {} }), t = Math.round(g.N[i] * 9) + ',' + Math.round(g.N[i + 1] * 9) + ',' + Math.round(g.N[i + 2] * 9); k.push(o); if (!o.u[t]) { o.u[t] = 1; o.v[0] += g.N[i]; o.v[1] += g.N[i + 1]; o.v[2] += g.N[i + 2]; } }
  for (i = 0; i < k.length; i++) { var n = nor(k[i].v); S.push(n[0], n[1], n[2]); } return S;
}

/* ---------------- obra: junta muchas piezas en una sola malla ---------------- */
function obra() { return { v: [], n: [], s: [], c: [] }; }
function pon(o, g, m, col, mat, tinta) {
  m = m || MI; col = typeof col === 'string' ? hexRGB(col) : col; var P = g.P, N = g.N, S = tinta === 0 ? null : suaves(g), l = Math.hypot(m[0], m[1], m[2]) || 1;
  for (var i = 0; i < P.length; i += 3) {
    var x = P[i], y = P[i + 1], z = P[i + 2]; o.v.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
    x = N[i] / l; y = N[i + 1] / l; z = N[i + 2] / l; o.n.push(m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z);
    if (S) { x = S[i] / l; y = S[i + 1] / l; z = S[i + 2] / l; o.s.push(m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z); } else o.s.push(0, 0, 0);
    o.c.push(col[0], col[1], col[2], mat || 0);
  }
  return o;
}
function malla(o) { /* 24 bytes por vértice: posición, normal, normal de contorno y color + material */
  var n = o.v.length / 3, b = new ArrayBuffer(n * 24), f = new Float32Array(b), s = new Int8Array(b), u = new Uint8Array(b), i, k, mx = 0;
  for (i = 0; i < n; i++) {
    for (k = 0; k < 3; k++) { f[i * 6 + k] = o.v[i * 3 + k]; s[i * 24 + 12 + k] = Math.round(Math.max(-1, Math.min(1, o.n[i * 3 + k])) * 127); s[i * 24 + 16 + k] = Math.round(Math.max(-1, Math.min(1, o.s[i * 3 + k])) * 127); u[i * 24 + 20 + k] = Math.round(Math.max(0, Math.min(1, o.c[i * 4 + k])) * 255); }
    u[i * 24 + 23] = o.c[i * 4 + 3]; mx = Math.max(mx, Math.hypot(o.v[i * 3], o.v[i * 3 + 2]));
  }
  /* vértices repetidos: se guardan una sola vez y los triángulos los comparten por índice; la tarjeta los calcula una vez en color, tinta y sombra */
  var w = new Uint32Array(b), tam = 1; while (tam < n * 2) tam *= 2; var tab = new Int32Array(tam).fill(-1), I = new Uint32Array(n), m = 0;
  for (i = 0; i < n; i++) {
    var j = i * 6, h = 0; for (k = 0; k < 6; k++) { h = Math.imul(h ^ w[j + k], 0x9E3779B1); h ^= h >>> 15; } h &= tam - 1;
    for (;;) { var q = tab[h]; if (q < 0) { for (k = 0; k < 6; k++) w[m * 6 + k] = w[j + k]; tab[h] = m; I[i] = m++; break; } var z = q * 6; if (w[z] === w[j] && w[z + 1] === w[j + 1] && w[z + 2] === w[j + 2] && w[z + 3] === w[j + 3] && w[z + 4] === w[j + 4] && w[z + 5] === w[j + 5]) { I[i] = q; break; } h = h + 1 & tam - 1; }
  }
  var corto = m < 65536; if (!corto && !gl.getExtension('OES_element_index_uint')) { for (i = n - 1; i >= 0; i--) for (k = 0; k < 6; k++) w[i * 6 + k] = w[I[i] * 6 + k]; m = n; I = null; }
  var B = gl.createBuffer(), E = null; gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, w.subarray(0, m * 6), gl.STATIC_DRAW);
  if (I) { E = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, E); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corto ? new Uint16Array(I) : I, gl.STATIC_DRAW); VISTO = null; }
  return { b: B, e: E, t: corto ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, k: n, u: m, r: mx };
}

/* ---------------- sombreador ---------------- */
var VS = 'attribute vec3 aP;attribute vec3 aN;attribute vec3 aS;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uT;uniform vec3 uCam;uniform vec3 uL;uniform float uModo;uniform float uGrow;varying vec3 vN;varying vec3 vC;varying vec3 vP;varying float vD;varying float vM;' +
  'void main(){vec4 w=uM*vec4(aP,1.0);vN=mat3(uM)*aN;vC=aC.rgb*uT;vM=floor(aC.a*255.0+0.5);vD=distance(w.xyz,uCam);' +
  'if(uModo>0.5&&uModo<1.5){vec3 s=mat3(uM)*aS;float l=length(s);if(l>0.0001)w.xyz+=s/l*uGrow*(0.45+vD*0.05);}' +
  'if(uModo>1.5&&uModo<2.5){w.xyz-=uL*(max(w.y-0.135,0.0)/uL.y);w.y=0.135;}' +
  'vP=w.xyz;gl_Position=uVP*w;if(uModo>2.5)gl_Position=gl_Position.xyww;}';
var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
  'uniform vec3 uL;uniform vec3 uSky;uniform vec3 uCie;uniform vec3 uF;uniform vec3 uCam;uniform float uModo;uniform float uGlow;uniform float uDet;uniform float uTime;uniform float uPx;uniform vec4 uN;uniform vec3 uSol;uniform vec3 uSb;uniform vec3 uVe;uniform float uNo;uniform float uCor;varying vec3 vN;varying vec3 vC;varying vec3 vP;varying float vD;varying float vM;' +
  'float az(vec2 p){vec3 q=fract(vec3(p.xyx)*0.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
  'float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}' +
  'float li(float v,float a,float s){float d=abs(fract(v+0.5)-0.5);return 1.0-smoothstep(a,a+s,d);}' +
  'float punto(float r){vec2 q=gl_FragCoord.xy/uPx;q=mat2(0.7071,0.7071,-0.7071,0.7071)*q;return step(length(fract(q)-0.5),r);}' +
  'void main(){if(vP.y<uCor)discard;float fog=max(clamp((vD-uF.x)/uF.y,0.0,uF.z),uN.w*clamp((distance(vP.xz,uN.xy)-uN.z)/2.5,0.0,1.0));' +
  'if(uModo>2.5){vec3 r=normalize(vP-uCam);float h=max(r.y,0.0);vec3 c=mix(uSky,uCie,smoothstep(0.0,0.55,h));' +
    'if(uN.w<0.5){vec3 sd=uVe;float s=dot(r,sd);vec3 k=cross(sd,vec3(0,1,0));float an=atan(dot(r,normalize(k)),dot(r,normalize(cross(k,sd))));c=mix(c,vec3(1.0,0.93,0.74),0.16*(1.0-uNo)*step(0.5,fract(an*2.5465))*smoothstep(0.2,0.95,s));' +
    'c=mix(c,vec3(1.0,0.86,0.5),step(0.9905,s)*(1.0-uNo));c=mix(c,vec3(1.0,0.96,0.84),step(0.9925,s));' +
    'if(uNo>0.05){vec2 q=r.xz/(r.y+0.35)*46.0;vec2 i=floor(q);c+=vec3(0.8,0.78,0.65)*step(0.94,az(i))*step(length(fract(q)-0.5-(vec2(az(i+3.0),az(i+7.0))-0.5)*0.5),0.05+0.11*az(i+1.0))*uNo*step(0.05,r.y);}' +
    'if(uDet>0.5&&r.y>0.02){vec2 q=r.xz/(r.y+0.22)*1.5+uTime*0.006;float n=ru(q)*0.6+ru(q*2.3+9.0)*0.3+ru(q*5.1)*0.1;float e=smoothstep(0.02,0.12,r.y);float b=smoothstep(0.555,0.565,n);c=mix(c,mix(vec3(1.0,0.97,0.9)*(1.0-uNo*0.62),uSky*0.92,step(n,0.62)*0.6),b*e*0.92);c=mix(c,uCie*0.72,(1.0-smoothstep(0.0,0.006,abs(n-0.56)))*e*0.5);}}' +
    'if(r.y<0.0)c=uSky;gl_FragColor=vec4(c,1.0);return;}' +
  'if(uModo>1.5){gl_FragColor=vec4(0.07,0.03,0.14,0.34*(1.0-fog)*(1.0-uN.w));return;}' +
  'if(uModo>0.5){gl_FragColor=vec4(mix(vec3(0.043,0.043,0.06),uSky,fog),1.0);return;}' +
  'vec3 n=normalize(vN);float d=dot(n,uL);float q=1.0,l=0.0,bl=0.0;float m=floor(vM+0.5);' +
  'if(uDet>0.5&&m>0.5&&m!=9.0&&m!=11.0){float s=0.004+vD*0.0016;vec2 p=vP.xz;vec2 uv=abs(n.y)>0.75?p:vec2(abs(n.x)>abs(n.z)?p.y:p.x,vP.y);float fa=clamp(1.35-vD/36.0,0.0,1.0);' +
    'if(m<1.5){float a=ru(p*0.33),b=ru(p*1.4+7.0);q=(a>0.52?1.07:0.95)*(b>0.6?0.94:1.0);vec2 c=p*1.5;vec2 i=floor(c),f=fract(c)-0.5;float o=(az(i)-0.5)*0.6;l=step(0.5,az(i+3.0))*(1.0-smoothstep(0.03,0.05+s,abs(abs(f.x-o)-(f.y+0.2)*0.35)))*step(abs(f.y),0.2)*0.3;}' +
    'else if(m<2.5){vec2 c=uv/1.25;c.x+=mod(floor(c.y),2.0)*0.5;vec2 i=floor(c);q=0.93+0.13*az(i);l=max(li(c.x,0.018,s),li(c.y,0.018,s))*0.6;q*=ru(uv*3.0)>0.68?0.95:1.0;}' +
    'else if(m<3.5){vec2 c=vec2(uv.x/0.36,uv.y/2.4+az(vec2(floor(uv.x/0.36),2.0)));q=0.88+0.2*az(floor(c));l=max(li(c.x,0.045,s*2.0),li(c.y,0.008,s))*0.65;l=max(l,li(uv.x*9.0+ru(uv*vec2(3.0,0.7))*2.5,0.08,0.1)*0.16);}' +
    'else if(m<4.5){float a=ru(p*0.8+vec2(uTime*0.35,uTime*0.2)),b=ru(p*1.7-vec2(uTime*0.3,0.0));if(abs(n.y)<0.6)a=ru(vec2(uv.x*3.0,uv.y*0.7+uTime*2.2));q=a>0.55?1.08:0.94;bl=(1.0-smoothstep(0.02,0.035+s,abs(a*0.65+b*0.35-0.5)))*0.75;}' +
    'else if(m<5.5){vec2 c=uv/vec2(0.78,0.34);c.x+=mod(floor(c.y),2.0)*0.5;q=0.9+0.18*az(floor(c));l=max(li(c.x,0.025,s),li(c.y,0.05,s*2.0))*0.5;}' +
    'else if(m<6.5){vec2 c=vec2(uv.x/0.42,(abs(n.y)>0.75?uv.y:uv.y*1.5)/0.4);float f=abs(fract(c.x+mod(floor(c.y),2.0)*0.5)-0.5)*2.0;c.y+=f*f*0.45;q=0.9+0.16*az(floor(vec2(c.x+mod(floor(c.y),2.0)*0.5,c.y)));l=li(c.y,0.07,s*2.0)*0.7;}' +
    'else if(m<7.5){float a=ru(p*0.5),b=ru(p*2.1);q=(a>0.5?1.05:0.94)*(b>0.62?0.93:1.0);vec2 c=p*0.9;vec2 i=floor(c),f=fract(c)-0.5-(vec2(az(i),az(i+5.0))-0.5)*0.6;float r=0.05+az(i+9.0)*0.07;l=step(0.6,az(i+1.0))*(1.0-smoothstep(0.0,0.02+s,abs(length(f)-r)))*0.4;}' +
    'else if(m<8.5){vec2 c=vec2(uv.x,vP.y+uv.y*0.2)*2.6;c.x+=mod(floor(c.y),2.0)*0.5;vec2 f=fract(c)-0.5;float r=length(f+vec2(0.0,0.25));q=(ru(p*1.5+vP.y)>0.5?1.09:0.93);l=(1.0-smoothstep(0.03,0.05+s*2.0,abs(r-0.42)))*step(0.0,f.y+0.2)*0.22;}' +
    'else if(m>9.5&&m<10.5){vec3 v=normalize(uCam-vP);bl=step(0.93,dot(reflect(-uL,n),v))*0.8;q=0.96+0.08*step(0.5,fract(uv.y*3.0));}' +
    'else if(m>12.5&&m<13.5){float a=ru(uv*vec2(0.9,2.2));q=a>0.55?1.08:0.93;l=(1.0-smoothstep(0.008,0.02+s,abs(ru(uv*1.3+3.0)-0.5)))*0.4;}' +
    'else if(m>13.5&&m<14.5){q=az(floor(p*9.0))>0.93?0.88:(ru(p*0.6)>0.5?1.03:0.97);}' +
    'else if(m>14.5){float a=ru(p*1.6+uTime*0.3);bl=step(0.56,a)*0.5;q=1.05;}' +
    'q=mix(1.0,q,fa);l*=fa;bl*=fa;}' +
  'float g=(m==9.0||m>14.5)?1.0:uGlow;vec3 c=vC*q;c=mix(c,vec3(0.05,0.04,0.08),l);c=mix(c,vec3(1.0),bl);' +
  'float t=d>0.5?1.0:(d>0.1?0.84:0.62);if(uDet>0.5&&m!=11.0&&vD<45.0&&uPx>2.0){if(d>0.5&&d<0.64)t=mix(1.0,0.84,punto((0.64-d)*3.2));else if(d>0.1&&d<0.26)t=mix(0.84,0.62,punto((0.26-d)*3.0));}' +
  'vec3 lu=mix(uSb,uSol,(t-0.4)/0.6);c*=mix(lu,vec3(1.06),g);' +
  'vec3 v=normalize(uCam-vP);float rim=1.0-max(dot(n,v),0.0);if(m!=1.0&&m!=4.0&&g<0.5&&n.y<0.95)c+=step(0.74,rim)*0.13*step(-0.2,d);if(g>0.5)c*=1.0+0.25*uNo;' +
  'gl_FragColor=vec4(mix(c,uSky,fog),1.0);}';

var prog, P0 = null, A = {}, U = {}, UB = {}, STAT = [], SOM = [], CAJON = null, SKY = [0.99, 0.82, 0.58], CIE = [0.36, 0.66, 0.78], DRAWS = 0, VISTO = null;
function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
function pinta(m) { if (m.e) gl.drawElements(gl.TRIANGLES, m.k, m.t, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.k); }
function bind(m) {
  if (VISTO === m) return; VISTO = m; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); if (m.e) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e);
  gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(A.aN, 3, gl.BYTE, true, 24, 12); gl.vertexAttribPointer(A.aS, 3, gl.BYTE, true, 24, 16); gl.vertexAttribPointer(A.aC, 4, gl.UNSIGNED_BYTE, true, 24, 20);
}
/* una pieza del mundo → geometría */
function forma(p, i) {
  var s = p.s;
  return p.f === 'caja' ? gCaja(s[0], s[1], s[2]) : p.f === 'cil' ? gCil(s[0], s[1], p.t === undefined ? s[0] : s[0] * p.t) : p.f === 'cono' ? gCono(s[0], s[1]) : p.f === 'esf' ? (p.m === 'hoja' ? gHoja(s[0], s[1], i) : gEsf(s[0], s[1])) :
    p.f === 'pira' ? gPira(s[0], s[1], s[2], p.t) : p.f === 'cuna' ? gCuna(s[0], s[1], s[2]) : p.f === 'roca' ? gRoca(s[0], s[1], i) : p.f === 'mata' ? gMata(s[1], i) : p.f === 'aro' ? gAro(s[0], s[1], 24) : gCaja(s[0], s[1], s[2]);
}
function initGL() {
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); ['aP', 'aN', 'aS', 'aC'].forEach(function (k, i) { gl.bindAttribLocation(prog, i, k); }); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('programa');
  gl.useProgram(prog);
  ['aP', 'aN', 'aS', 'aC'].forEach(function (k) { A[k] = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(A[k]); });
  ['uVP', 'uM', 'uT', 'uCam', 'uL', 'uSky', 'uCie', 'uModo', 'uGrow', 'uGlow', 'uDet', 'uTime', 'uPx', 'uF', 'uN', 'uSol', 'uSb', 'uVe', 'uNo', 'uCor'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); }); P0 = { p: prog, U: U }; gl.uniform1f(U.uCor, -99);
  /* suelo (no da sombra) y piezas por sector: solo se dibuja lo que la cámara ve */
  var suelo = obra(), sec = {}, R = W.ISLA.r;
  pon(suelo, gTorno([[R + 5, -1.7], [R + 1.5, -0.5], [R, 0], [0, 0]], 64), null, '#e8cf94', MAT.arena, 0); pon(suelo, gTorno([[R - 1.2, 0], [R - 2, 0.05], [0, 0.05]], 64), null, W.ISLA.c, MAT.pasto, 0);
  pon(suelo, gTorno([[260, -1.55], [0, -1.55]], 48), null, W.PAL.agua, MAT.agua, 0); pon(suelo, gAro(R + 4.4, 0.35, 72, 0.3), mt(0, -1.5, 0), '#f2fbff', 9, 0);
  W.PIEZAS.forEach(function (p, i) {
    var bajo = p.p[1] + p.s[1] <= 0.16 && p.f !== 'mata', g = forma(p, i), m = mt(p.p[0], p.p[1], p.p[2], p.rx, p.ry, p.rz), mat = MAT[p.m] || 0;
    if (bajo) { pon(suelo, g, m, p.c, mat, 0); return; }
    var k = p.z === 'arbol' || p.z === 'deco' ? 'x' + Math.floor(Math.atan2(p.p[0], p.p[2]) * 2.55) : p.z, q = sec[k] || (sec[k] = { o: obra(), x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }), e = Math.max(p.s[0], p.s[2] || 0);
    pon(q.o, g, m, p.c, mat, p.f === 'mata' ? 0 : 1); q.x0 = Math.min(q.x0, p.p[0] - e); q.x1 = Math.max(q.x1, p.p[0] + e); q.z0 = Math.min(q.z0, p.p[2] - e); q.z1 = Math.max(q.z1, p.p[2] + e);
  });
  STAT = [{ m: malla(suelo), x: 0, z: 0, r: 999, s: 1 }];
  for (var k in sec) { var q = sec[k]; STAT.push({ m: malla(q.o), x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2, r: Math.hypot(q.x1 - q.x0, q.z1 - q.z0) / 2 + 4 }); }
  var un = { caja: gCaja(1, 1, 1, 0.045), cil: gCil(1, 1), cono: gCono(1, 1, 12), esf: gEsf(1, 1, 12, 7), pira: gPira(1, 1, 1), aro: gAro(1, 0.05, 28), tajo: esc3(gTubo([-1.1, -0.75, -0.35, 0, 0.35, 0.75, 1.1].map(function (a) { return [Math.sin(a), 0, Math.cos(a)]; }), [0.004, 0.06, 0.13, 0.17, 0.13, 0.06, 0.004], 6), 1, 0.35, 1) }; for (var u in un) UB[u] = malla(pon(obra(), un[u], null, [1, 1, 1], 0));
  CAJON = malla(pon(obra(), gCaja(400, 400, 400, 0), mt(0, -200, 0), [1, 1, 1], 0, 0));
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
}
/* cuadro: primero lo opaco con su tinta, al final sombras y cielo */
function modo(m) { gl.uniform1f(U.uModo, m); }
function dib(m, M, tint, glow, grow, sombra) {
  bind(m); gl.uniformMatrix4fv(U.uM, false, M); gl.uniform3fv(U.uT, tint || BL); gl.uniform1f(U.uGlow, glow || 0); if (LUX) { gl.uniform1f(U.uDin, M === MI ? 1 : 0); if (M !== MI) LANT.push([m, M, sombra !== 0]); } modo(0); pinta(m); DRAWS++;
  if (grow !== 0) { gl.uniform1f(U.uGrow, grow || 0.028); modo(1); gl.cullFace(gl.FRONT); pinta(m); gl.cullFace(gl.BACK); DRAWS++; }
  if (!LUX && sombra !== 0 && (UD || (M !== MI && Math.hypot(M[12] - PL.x, M[14] - PL.z) < 7))) SOM.push(m, M);
}
var BL = [1, 1, 1], ID = MI, EYE = [0, 0, 0], MIRA = [0, 0, 1], CIERRE = 0.6;
function seVe(x, z, r) { var dx = x - EYE[0], dz = z - EYE[2], f = dx * MIRA[0] + dz * MIRA[2]; if (f < -r) return false; var l = Math.abs(dx * MIRA[2] - dz * MIRA[0]); return l < Math.max(0, f) * CIERRE + r * 1.6; }
function mundoFijo() { STAT.forEach(function (q) { q.v = q.r > 900 || EYE[1] > 14 || seVe(q.x, q.z, q.r); if (q.v) dib(q.m, MI, BL, 0, q.s || (QUAL < 0.6 && Math.hypot(q.x - PL.x, q.z - PL.z) > q.r + 14) ? 0 : 0.022, q.s ? 0 : 1); }); } /* en calidad ligera, lo lejano va sin tinta */
function finDibujo() {
  if (SOM.length) { gl.enable(gl.BLEND); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); gl.disable(gl.CULL_FACE); modo(2);
    for (var i = 0; i < SOM.length; i += 2) { bind(SOM[i]); gl.uniformMatrix4fv(U.uM, false, SOM[i + 1]); pinta(SOM[i]); DRAWS++; }
    gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.CULL_FACE); gl.depthMask(true); }
  SOM.length = 0; bind(CAJON); gl.uniformMatrix4fv(U.uM, false, mt(EYE[0], EYE[1], EYE[2], 0, 0, 0)); modo(3); gl.cullFace(gl.FRONT); pinta(CAJON); gl.cullFace(gl.BACK); DRAWS++; if (LUX) luzDespues();
}
var UD = 1;
/* pieza suelta (efectos, marcas): cuerpo + contorno */
function part(f, x, y, z, sx, sy, sz, ry, col, glow) {
  var c = Math.cos(ry || 0), s = Math.sin(ry || 0), neg = sy < 0; if (neg) gl.frontFace(gl.CW);
  dib(UB[f], [c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, x, y, z, 1], col, glow ? 0.85 : 0, glow && Math.abs(sy) < 0.05 ? 0 : 0.024, glow || Math.abs(sy) < 0.2 ? 0 : 1); if (neg) gl.frontFace(gl.CCW);
}

/* ================= PERSONAJES =================
   Un cuerpo de 10 piezas articuladas (torso, cabeza, brazos, antebrazos, muslos y piernas) que se modela una vez por aspecto y se guarda. */
function os(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
function cl(c, k) { return [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k]; }
var CUERPO = {}, NCU = 0;
function pelo(o, k, h, L) {
  var h2 = os(h, 0.72), Y = 1.9;
  function mech(p, r, pl) { pon(o, gTubo(p, r, 6, pl || 0.6), null, h); }
  /* casquete: cubre la nuca y deja la cara libre */
  var g = gTorno([[0.345, -0.2], [0.36, 0], [0.345, 0.14], [0.27, 0.27], [0.14, 0.35], [0, 0.37]], 18, -1);
  defo(g, function (p) { var f = p[2] / 0.36, y = p[1]; if (f > 0.1 && y < 0.15) y = Math.max(y, 0.15 - (f < 0.55 ? (0.55 - f) * 0.5 : 0)); return [p[0], y, p[2] - 0.015]; });
  if (k !== 'calvo') pon(o, g, mt(0, Y, 0), k === 'ola' ? h2 : h, MAT.tela);
  var fl = [[-0.24, 0.02], [-0.1, -0.03], [0.05, 0.0], [0.2, 0.05]];
  if (k === 'puas') { /* viento de lado: mechones largos hacia la izquierda y uno teñido con el color del brazalete */
    [[-0.2, 0.3, 0.12], [-0.06, 0.26, 0.0], [0.08, 0.27, -0.07], [0.22, 0.24, 0.02]].forEach(function (f, i) { mech([[f[0] + 0.1, Y + 0.3, 0.12], [f[0] + 0.02, Y + 0.22, 0.32], [f[0] - 0.12, Y + 0.05 + f[2], 0.37]], [0.11, 0.095, 0.004]); });
    [[0.16, 0.3, 0.02, 1], [0.04, 0.36, -0.12, 1.15], [-0.08, 0.32, 0.06, 1], [0.2, 0.18, -0.2, 0.9], [0.0, 0.2, -0.28, 1], [-0.18, 0.14, -0.2, 0.85], [0.1, 0.02, -0.3, 0.8], [-0.12, -0.02, -0.29, 0.7]].forEach(function (q, i) { var e = q[3]; mech([[q[0], Y + q[1] - 0.05, q[2]], [q[0] - 0.14 * e, Y + q[1] + 0.11 * e, q[2] - 0.05], [q[0] - 0.42 * e, Y + q[1] + 0.09 * e, q[2] - 0.13]], [0.14, 0.12, 0.004], 0.65); });
    pon(o, gTubo([[0.17, Y + 0.31, 0.12], [0.2, Y + 0.21, 0.32], [0.13, Y + 0.02, 0.385]], [0.075, 0.06, 0.004], 6, 0.6), null, L.tinte || cl(h, 0.35));
  } else if (k === 'corto') {
    fl.forEach(function (f) { mech([[f[0] * 0.6 - 0.05, Y + 0.3, 0.16], [f[0], Y + 0.22, 0.31], [f[0] + 0.09, Y + 0.13, 0.34]], [0.1, 0.09, 0.01]); });
    [1, -1].forEach(function (s) { mech([[0.33 * s, Y + 0.12, 0.08], [0.35 * s, Y - 0.02, 0.12], [0.33 * s, Y - 0.12, 0.13]], [0.07, 0.05, 0.004]); });
  } else if (k === 'melena') {
    var m = gTorno([[0.34, -0.62], [0.4, -0.45], [0.39, -0.1], [0.37, 0.1]], 18, -1); defo(m, function (p) { var z = p[2]; return [p[0] * (z > 0.05 ? 1.02 : 1), p[1], z > 0.06 ? 0.06 - (z - 0.06) * 0.2 : z]; }); pon(o, m, mt(0, Y, -0.03), h, MAT.tela);
    [1, -1].forEach(function (s) { mech([[0.1 * s, Y + 0.3, 0.2], [0.27 * s, Y + 0.12, 0.27], [0.33 * s, Y - 0.15, 0.21], [0.3 * s, Y - 0.45, 0.2]], [0.09, 0.09, 0.07, 0.004]); });
    mech([[0.05, Y + 0.33, 0.14], [-0.08, Y + 0.23, 0.32], [-0.14, Y + 0.08, 0.35]], [0.09, 0.08, 0.004]);
  } else if (k === 'coleta') {
    fl.forEach(function (f) { mech([[f[0] * 0.6, Y + 0.3, 0.18], [f[0] * 1.05, Y + 0.2, 0.32], [f[0] * 1.3, Y + 0.06, 0.34]], [0.09, 0.075, 0.004]); });
    pon(o, gAro(0.09, 0.035, 10), mt(0, Y + 0.3, -0.26, -0.9), L.lazo || '#f0b429'); mech([[0, Y + 0.28, -0.25], [0, Y + 0.44, -0.42], [0.02, Y + 0.2, -0.62], [0.05, Y - 0.2, -0.6], [0.0, Y - 0.5, -0.5]], [0.07, 0.13, 0.14, 0.1, 0.004], 0.8);
  } else if (k === 'ola') {
    [[-0.1, 0], [0.02, 0.05], [0.13, 0]].forEach(function (f, i) { mech([[f[0], Y + 0.3, -0.22], [f[0], Y + 0.46 + f[1], -0.02], [f[0] + 0.05, Y + 0.45 + f[1], 0.22], [f[0] + 0.14, Y + 0.24, 0.38]], [0.07, 0.12, 0.13, 0.01], 0.85); });
  } else if (k === 'rizos') {
    for (var j = 0; j < 17; j++) { var b = j * 2.4, y = 0.36 - j * 0.028, r = Math.sqrt(Math.max(0.02, 0.36 * 0.36 - Math.max(0, y) * Math.max(0, y) * 0.8)), X = Math.sin(b) * r, z2 = Math.cos(b) * r; if (z2 > 0.2 && y < 0.16) continue; pon(o, gEsf(0.115, 0.23, 7, 5), mt(X, Y + y - 0.13, z2 - 0.02), j % 3 ? h : cl(h, 0.08)); }
  }
  if (L.bun) { pon(o, gEsf(0.16, 0.3, 10, 6), mt(0, Y + 0.33, -0.08), h); pon(o, gTubo([[-0.26, 0, 0], [0.26, 0.08, 0]], [0.018, 0.018], 5), mt(0, Y + 0.46, -0.08), '#f0b429'); }
}
function gorros(o, k, c, L) { /* sombreros de la Ruta, modelados sobre la cabeza */
  var Y = 1.9, P2 = '#f2e8d5';
  if (k === 'g_cinta') { pon(o, gAro(0.355, 0.04, 20, 1.6), mt(0, Y + 0.13, 0), c); [0.25, -0.05].forEach(function (d) { pon(o, gTubo([[0, Y + 0.12, -0.36], [d * 0.6, Y + 0.02, -0.52], [d, Y - 0.18, -0.6]], [0.05, 0.06, 0.03], 5, 0.3), null, c); }); }
  else if (k === 'g_paja') { pon(o, gTorno([[0, 0.02], [0.55, -0.04], [0.57, 0], [0.36, 0.08], [0.33, 0.28], [0.22, 0.36], [0, 0.37]], 20), mt(0, Y + 0.2, 0), c, MAT.tabla); pon(o, gAro(0.355, 0.035, 18, 1.5), mt(0, Y + 0.32, 0), '#8a1219'); }
  else if (k === 'g_visera') { pon(o, gAro(0.36, 0.045, 20, 1.4), mt(0, Y + 0.17, 0), '#5a3825'); var v = gTorno([[0.39, -0.16], [0.4, 0.02]], 20, -1); defo(v, function (p) { return [p[0], p[1], p[2] < 0 ? -0.2 : p[2]]; }); pon(o, v, mt(0, Y + 0.12, 0.02), c, MAT.neon); }
  else if (k === 'g_capucha' || k === 'capucha') { var g = gTorno([[0.44, -0.3], [0.45, 0.05], [0.4, 0.28], [0.22, 0.45], [0, 0.54]], 18, -1); defo(g, function (p) { var f = p[2]; if (f > 0.12 && p[1] < 0.24) { return [p[0] * 1.02, p[1], 0.12]; } return [p[0], p[1], f - 0.03 - Math.max(0, p[1] - 0.3) * 0.5]; }); pon(o, g, mt(0, Y, 0), c, MAT.tela); pon(o, gAro(0.33, 0.05, 16, 1), mt(0, Y - 0.02, 0.14, 1.5708), os(hexR(c), 0.7)); }
  else if (k === 'g_orejas') [1, -1].forEach(function (s) { pon(o, gCono(0.13, 0.36, 7), mt(0.2 * s, Y + 0.28, 0, 0, 0, -0.3 * s), c); pon(o, gCono(0.07, 0.24, 6), mt(0.2 * s, Y + 0.3, 0.06, 0, 0, -0.3 * s), '#ff8fb8'); });
  else if (k === 'g_cuernos') [1, -1].forEach(function (s) { pon(o, gTubo([[0.2 * s, Y + 0.24, 0.1], [0.36 * s, Y + 0.38, 0.1], [0.4 * s, Y + 0.56, 0.04], [0.32 * s, Y + 0.72, 0]], [0.09, 0.08, 0.05, 0.004], 8), null, c); });
  else if (k === 'g_farol') { pon(o, gTorno([[0.38, 0], [0.38, 0.1], [0.3, 0.24], [0, 0.3]], 16), mt(0, Y + 0.1, 0), '#33333d', MAT.metal); pon(o, gCil(0.12, 0.12), mt(0, Y + 0.22, 0.28, 1.5708), '#5b5650', MAT.metal); pon(o, gEsf(0.09, 0.12), mt(0, Y + 0.16, 0.4), c, MAT.neon); }
  else if (k === 'g_corona' || k === 'corona') { pon(o, gTorno([[0.29, 0], [0.32, 0.02], [0.34, 0.14], [0.31, 0.14]], 18), mt(0, Y + 0.27, 0), c, MAT.metal); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283; pon(o, gCono(0.07, 0.2, 5), mt(Math.sin(a) * 0.32, Y + 0.4, Math.cos(a) * 0.32), c, MAT.metal); pon(o, gEsf(0.035, 0.07, 6, 4), mt(Math.sin(a) * 0.345, Y + 0.32, Math.cos(a) * 0.345), i % 2 ? '#e0262f' : '#39c8ff', MAT.neon); } }
  else if (k === 'g_halo') pon(o, gAro(0.34, 0.04, 24), mt(0, Y + 0.62, 0, 0.15), c, MAT.neon);
  else if (k === 'gorra') { pon(o, gTorno([[0.37, 0], [0.37, 0.12], [0.28, 0.27], [0, 0.33]], 18, -1), mt(0, Y + 0.12, -0.01), c, MAT.tela); pon(o, esc3(gCil(0.3, 0.04), 0.95, 1, 0.9), mt(0, Y + 0.12, 0.28, 0.12), os(hexR(c), 0.7)); pon(o, gEsf(0.035, 0.06, 6, 4), mt(0, Y + 0.44, 0), P2); }
}
function hexR(c) { return typeof c === 'string' ? hexRGB(c) : c; }
function mascaras(o, k, c) {
  var Y = 1.9; function placa(y0, y1, x0, x1, r, col, mat) { var g = geo(), n = 12, m = 3; for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) { var q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(function (e) { var a = x0 + (x1 - x0) * e[0] / n, y = y0 + (y1 - y0) * e[1] / m, k2 = Math.sqrt(Math.max(0.1, 1 - y * y / 0.17)); return [Math.sin(a) * r * k2, y, Math.cos(a) * r * k2]; }); var a2 = x0 + (x1 - x0) * (i + 0.5) / n; quad(g, q[0], q[1], q[2], q[3], [Math.sin(a2), 0, Math.cos(a2)]); } pon(o, g, mt(0, Y, 0), col, mat || 0); }
  function ojos(col) { [1, -1].forEach(function (s) { pon(o, esc3(gEsf(0.055, 0.07, 8, 5), 1, 1, 0.3), mt(0.125 * s, Y - 0.02, 0.345, 0, 0.35 * s, -0.25 * s), col, MAT.neon, 0); }); }
  if (k === 'm_vendas') { placa(0.05, 0.14, -1.5, 1.5, 0.35, c, MAT.tela); placa(-0.2, -0.08, -1.5, 1.5, 0.35, c, MAT.tela); }
  else if (k === 'm_panuelo') { placa(-0.26, -0.06, -1.5, 1.5, 0.365, c, MAT.tela); pon(o, gCono(0.2, 0.2, 3), mt(0, Y - 0.2, 0.27, 2.9), c, MAT.tela); }
  else if (k === 'm_zorro') { placa(-0.1, 0.14, -1.1, 1.1, 0.36, c); pon(o, esc3(gCono(0.12, 0.24, 8), 1, 1, 0.7), mt(0, Y - 0.1, 0.32, 1.5708), c); pon(o, gEsf(0.035, 0.05, 6, 4), mt(0, Y - 0.12, 0.55), '#0b0b0f'); [1, -1].forEach(function (s) { pon(o, gCono(0.08, 0.2, 4), mt(0.24 * s, Y + 0.12, 0.27, 0, 0, -0.4 * s), c); }); ojos('#f0b429'); }
  else if (k === 'm_guardian') { placa(-0.24, 0.16, -1.2, 1.2, 0.365, c, MAT.metal); [1, -1].forEach(function (s) { pon(o, gCono(0.03, 0.12, 5), mt(0.08 * s, Y - 0.17, 0.37, 0.2), '#f2e8d5'); }); ojos('#f2e8d5'); }
  else if (k === 'm_luna') { placa(-0.26, 0.17, 0, 1.45, 0.365, c, MAT.metal); pon(o, esc3(gEsf(0.055, 0.07, 8, 5), 1, 1, 0.3), mt(0.13, Y - 0.02, 0.355, 0, 0.35), '#0b0b0f', 0, 0); }
  else if (k === 'm_visor') placa(-0.08, 0.1, -1.35, 1.35, 0.375, c, MAT.neon);
  else if (k === 'm_anfitrion') { placa(-0.08, 0.16, -1.25, 1.25, 0.37, c, MAT.metal); placa(-0.1, -0.075, -1.25, 1.25, 0.38, '#f0b429', MAT.metal); ojos('#f2e8d5'); }
}
function lookDe3(lk) { /* acepta índices (jugador, gente) o un aspecto con colores (MODA.NPCL) */
  if (typeof lk.skin === 'string') return lk;
  var si = lk.shirt | 0, hi = lk.hair | 0; return { skin: C.LOOK.skin[lk.skin] || C.LOOK.skin[0], shirt: C.LOOK.shirt[si] || C.LOOK.shirt[0], hair: C.LOOK.hair[hi] || C.LOOK.hair[0], pants: si === 7 ? '#33333d' : '#1b1b22', pei: MODA.PEI[hi % 6], traje: MODA.TRAJE[si % 8], ojo: C.LOOK.shirt[(si + 3) % 7], g: lk.g, gc: lk.gc, m: lk.m, mc: lk.mc, cinta: lk.cinta, s: lk.s };
}
function grecaA(o, rx, rz, y, n, t, col) { /* rombos tejidos alrededor de la ropa */ if (DET < 1) return; for (var i = 0; i < n; i++) { var a = (i + 0.5) / n * 6.28319; pon(o, esc3(gTorno([[0, -t], [t * 0.8, 0], [0, t]], 4), 1, 1, 0.3), mt(Math.sin(a) * rx, y, Math.cos(a) * rz, 0, a), col, 0, 0); } }
function cuerpo(L, el, lejos) {
  DET = lejos ? 0.55 : 1; try { return cuerpo2(L, el, lejos); } finally { DET = 1; }
}
function cuerpo2(L, el, lejos) {
  var key = [L.skin, L.shirt, L.pants, L.hair, L.pei, L.traje, L.ojo, L.g, L.gc, L.m, L.mc, L.bun, L.beard, L.cap, L.hood, L.crown, L.scarf, L.robe, L.cinta, L.s, el, lejos ? 1 : 0].join('|'); if (CUERPO[key]) return CUERPO[key];
  if (++NCU > 130) { for (var z in CUERPO) { var v = CUERPO[z]; for (var q in v) if (v[q] && v[q].b) { gl.deleteBuffer(v[q].b); if (v[q].e) gl.deleteBuffer(v[q].e); } } CUERPO = {}; NCU = 1; VISTO = null; }
  var sk = hexR(L.skin), sh2 = hexR(L.shirt), sd = os(sh2, 0.66), pa = hexR(L.pants), ha = hexR(L.hair), T = L.traje, pap = hexRGB('#f2e8d5'), ink = [0.07, 0.07, 0.1], oro = hexRGB('#f0b429'), claro = sh2[0] + sh2[1] + sh2[2] > 2.2;
  var ac = claro ? hexRGB('#e0262f') : T === 'deporte' ? pap : oro, o, B = {}, toga = !!L.robe;
  /* ---- cabeza ---- */
  o = obra(); var hd = gEsf(0.33, 0.7, 18, 11); esc3(hd, 1, 1, 0.98); defo(hd, function (p) { var y = p[1] - 0.35; if (y < 0) { var t = -y / 0.35; return [p[0] * (1 - 0.3 * t * t), p[1] + t * t * 0.03, p[2] * (1 - 0.1 * t) + 0.035 * t]; } return p; }); pon(o, hd, mt(0, 1.55, 0), sk, MAT.piel);
  pon(o, gCil(0.12, 0.2, 0.11, 10), mt(0, 1.44, -0.01), os(sk, 0.86), MAT.piel);
  [1, -1].forEach(function (s) { pon(o, esc3(gEsf(0.075, 0.16, 8, 5), 0.5, 1, 0.8), mt(0.325 * s, 1.8, -0.02), sk, MAT.piel); });
  if (!L.beard || 1) [1, -1].forEach(function (s) { /* ojos de cómic: blanco, iris, pupila, brillo, pestaña y ceja */
    var a = 0.4 * s, X = 0.135 * s, Yy = 1.86; function capa(dx, dy, w, h, e, col) { pon(o, esc3(gEsf(0.5, 1, 10, 6), w, h, 0.05), mt(X + dx, Yy + dy - h / 2, 0.292 + e, 0.02, a), col, MAT.neon, 0); }
    capa(0, 0, 0.13, 0.17, 0, [1, 1, 1]); capa(-0.008 * s, -0.004, 0.09, 0.145, 0.009, hexR(L.ojo || '#5a3825')); capa(-0.008 * s, -0.008, 0.052, 0.09, 0.016, ink); capa(-0.028, 0.034, 0.034, 0.045, 0.024, [1, 1, 1]);
    pon(o, gTubo([[-0.085, -0.02, 0], [0, 0.022, 0.012], [0.085, 0, -0.004]], [0.008, 0.02, 0.013], 5), mt(X, Yy + 0.07, 0.3, 0, a), ink, 0, 0);
    pon(o, gTubo([[-0.08, 0.0, 0], [0, 0.02, 0.01], [0.08, 0, -0.005]], [0.012, 0.022, 0.008], 5, 0.6), mt(X, Yy + 0.165, 0.292, 0, a, L.mad ? -0.35 * s : 0.08 * s), os(ha, 0.6), 0, 0);
  });
  pon(o, gCono(0.03, 0.07, 5), mt(0, 1.755, 0.31, 0.5), os(sk, 0.9), MAT.piel, 0);
  if (!L.beard) pon(o, gTubo([[-0.05, 0.004, -0.008], [0, -0.008, 0], [0.055, 0.012, -0.008]], [0.004, 0.012, 0.004], 5), mt(0, 1.68, 0.302), hexRGB('#7a2a2a'), 0, 0);
  else { pon(o, gTorno([[0.02, -0.3], [0.19, -0.16], [0.3, 0.02], [0.3, 0.1]], 14, -1), mt(0, 1.68, 0.06), ha, MAT.tela); [1, -1].forEach(function (s) { pon(o, gTubo([[0, 1.72, 0.33], [0.1 * s, 1.71, 0.35], [0.2 * s, 1.63, 0.31]], [0.045, 0.045, 0.004], 6), null, cl(ha, 0.2)); }); }
  if (L.s && !lejos) { /* señas de cada cara (MODA.NPCL[x].s) */
    var hay = function (n) { return L.s.indexOf(n) >= 0; }, dos = function (f) { [1, -1].forEach(f); }, roj = '#9a3b34';
    if (hay('cicatriz')) { pon(o, gTubo([[0.02, 0.15, -0.02], [-0.012, 0.02, 0.012], [0.012, -0.13, -0.012]], [0.005, 0.014, 0.005], 5), mt(0.185, 1.87, 0.3, 0, 0.5), roj, 0, 0); pon(o, gTubo([[-0.035, 0, -0.01], [0, 0, 0], [0.035, 0.008, -0.012]], [0.004, 0.01, 0.004], 5), mt(0.185, 1.76, 0.292, 0, 0.5), roj, 0, 0); }
    if (hay('pecas')) dos(function (s) { [[0.12, 1.752, 0.298], [0.16, 1.732, 0.282], [0.195, 1.755, 0.268]].forEach(function (q) { pon(o, gEsf(0.011, 0.022, 5, 3), mt(q[0] * s, q[1], q[2]), os(sk, 0.55), 0, 0); }); });
    if (hay('pintura')) dos(function (s) { [0, -0.045].forEach(function (d) { pon(o, gTubo([[-0.045, 0, 0], [0, 0, 0.006], [0.045, 0, -0.012]], [0.012, 0.014, 0.01], 5), mt(0.185 * s, 1.745 + d, 0.27 + d * 0.2, 0, 0.6 * s), hexR(L.pc || '#2dffb3'), 0, 0); }); });
    if (hay('bigote')) dos(function (s) { pon(o, gTubo([[0, 1.712, 0.318], [0.07 * s, 1.715, 0.322], [0.15 * s, 1.665, 0.285]], [0.03, 0.034, 0.004], 6), null, ha); });
    if (hay('gafas')) { dos(function (s) { pon(o, gAro(0.1, 0.014, 16), mt(0.135 * s, 1.855, 0.335, 1.5708), ink, MAT.metal, 0); }); pon(o, gCaja(0.07, 0.02, 0.02), mt(0, 1.86, 0.34), ink, 0, 0); }
    if (hay('lunar')) pon(o, gEsf(0.016, 0.03, 5, 3), mt(0.11, 1.65, 0.288), ink, 0, 0);
    if (hay('ojeras') || hay('arrugas')) dos(function (s) { pon(o, gTubo([[-0.055, 0.008, 0], [0, -0.008, 0.006], [0.055, 0.008, -0.004]], [0.003, 0.008, 0.003], 4), mt(0.135 * s, 1.752, 0.302, 0, 0.4 * s), hay('ojeras') ? '#7a5a9a' : os(sk, 0.66), 0, 0); });
    if (hay('curita')) pon(o, gCaja(0.11, 0.045, 0.02), mt(0.19, 1.755, 0.255, 0, 0.6, 0.45), '#f3c79a');
    if (hay('sol')) pon(o, esc3(gTorno([[0, -0.055], [0.04, 0], [0, 0.055]], 4), 1, 1, 0.4), mt(0, 2.02, 0.31), oro, MAT.metal);
    if (hay('arete')) dos(function (s) { pon(o, gEsf(0.028, 0.055, 7, 4), mt(0.345 * s, 1.71, 0), oro, MAT.metal); });
  }
  if (!L.hood) pelo(o, L.pei || 'corto', ha, { bun: L.bun, lazo: ac, tinte: el ? cl(el, 0.1) : ac }); else { gorros(o, 'capucha', hexR(L.hood)); pon(o, gTubo([[-0.1, 2.16, 0.24], [0.02, 2.08, 0.34], [0.12, 1.98, 0.34]], [0.08, 0.07, 0.004], 6, 0.6), null, ha); }
  if (L.cap) gorros(o, 'gorra', L.cap); if (L.crown) gorros(o, 'corona', '#f0b429'); if (L.g) gorros(o, L.g, L.gc || oro); if (L.m) mascaras(o, L.m, L.mc || oro);
  if (L.cinta) { pon(o, gAro(0.355, 0.045, 20, 1.6), mt(0, 2.03, 0), L.cinta); [0.2, -0.1].forEach(function (d) { pon(o, gTubo([[0, 2.02, -0.36], [d, 1.9, -0.52], [d * 1.5, 1.72, -0.56]], [0.05, 0.06, 0.02], 5, 0.3), null, L.cinta); }); }
  B.cab = malla(o);
  /* ---- torso ---- */
  o = obra(); var to = gTorno([[0, 0.8], [0.25, 0.8], [0.265, 0.9], [0.25, 1.02], [0.3, 1.22], [0.335, 1.38], [0.28, 1.5], [0.13, 1.56], [0, 1.56]], 16, 0.2); esc3(to, 1, 1, 0.66);
  pon(o, to, null, T === 'deporte' || T === 'sudadera' || T === 'gi' || T === 'toga' || T === 'delantal' ? sh2 : pap, MAT.tela);
  function panio(x0, x1, y0, y1, g2, col, mat, dz) { /* paño pegado al torso, entre dos ángulos */
    var g = geo(), n = 7, m = 5; function rr2(y) { return y < 1.02 ? 0.262 : y < 1.38 ? 0.25 + (y - 1.02) * 0.236 : 0.335 - (y - 1.38) * 0.5; } for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) { var q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(function (e) { var a = x0 + (x1 - x0) * e[0] / n, y = y0 + (y1 - y0) * e[1] / m, r = rr2(y) + g2 + (dz ? dz(y) : 0); return [Math.sin(a) * r, y, Math.cos(a) * r * 0.68]; }), am = x0 + (x1 - x0) * (i + 0.5) / n; tri(g, q[0], q[1], q[2], nor([Math.sin(am), 0.1, Math.cos(am) * 1.4])); tri(g, q[0], q[2], q[3], nor([Math.sin(am), 0.1, Math.cos(am) * 1.4])); } pon(o, g, null, col, mat === undefined ? MAT.tela : mat); }
  if (T === 'chaqueta' || T === 'abrigo' || T === 'chaleco') {
    var aire = T === 'abrigo' ? function (y) { return y < 0.9 ? (0.9 - y) * 0.35 : 0; } : null, ab = T === 'abrigo' ? 0.28 : 0.85;
    panio(0.42, 5.86, ab, 1.5, 0.028, sh2, undefined, aire); panio(0.34, 0.5, ab, 1.48, 0.04, ac, 0, aire); panio(5.78, 5.94, ab, 1.48, 0.04, ac, 0, aire);
    if (T === 'abrigo') { panio(0.5, 5.78, 0.28, 0.34, 0.036, ac, 0, aire); }
    [1, -1].forEach(function (s) { pon(o, gTubo([[0.03 * s, 1.36, 0.235], [0.15 * s, 1.5, 0.19], [0.17 * s, 1.58, 0.02], [0.08 * s, 1.6, -0.15]], [0.02, 0.06, 0.07, 0.06], 6, 0.6), null, sd); });
    if (T === 'chaleco') [1, -1].forEach(function (s) { pon(o, gCaja(0.14, 0.13, 0.05), mt(0.17 * s, 0.98, 0.18, 0, 0.5 * s), sd); pon(o, gCaja(0.15, 0.04, 0.06), mt(0.17 * s, 1.09, 0.185, 0, 0.5 * s), ac); });
    pon(o, gCaja(0.1, 0.1, 0.02), mt(0, 1.26, 0.205, 0.1), T === 'chaleco' ? ac : hexR(el || oro), 0, 0);
  } else if (T === 'gi' || T === 'toga') {
    [1, -1].forEach(function (s) { pon(o, gTubo([[0.17 * s, 1.53, 0.06], [0.1 * s, 1.36, 0.225], [-0.08 * s, 1.1, 0.2], [-0.12 * s, 0.93, 0.18]], [0.05, 0.05, 0.05, 0.04], 6, 0.45), null, claro ? ac : pap); }); pon(o, esc3(gEsf(0.1, 0.16, 8, 5), 1, 1, 0.3), mt(0, 1.4, 0.18), sk, MAT.piel, 0);
    panio(2.7, 3.58, 1.12, 1.4, 0.012, ac, 0);
  } else if (T === 'sudadera') {
    pon(o, gTubo([[-0.2, 1.5, 0.1], [-0.17, 1.56, -0.12], [0, 1.52, -0.25], [0.17, 1.56, -0.12], [0.2, 1.5, 0.1]], [0.05, 0.09, 0.12, 0.09, 0.05], 7), null, sd, MAT.tela); panio(-0.55, 0.55, 0.92, 1.1, 0.025, sd); [1, -1].forEach(function (s) { pon(o, gTubo([[0.06 * s, 1.5, 0.19], [0.07 * s, 1.4, 0.235], [0.065 * s, 1.27, 0.23]], [0.014, 0.014, 0.018], 5), null, pap); }); panio(-0.35, 0.35, 1.18, 1.32, 0.012, ac, 0);
  } else if (T === 'deporte') { panio(-0.9, 0.9, 1.2, 1.27, 0.01, ac, 0); panio(2.2, 4.08, 1.2, 1.27, 0.01, ac, 0); panio(-0.14, 0.14, 0.98, 1.16, 0.012, ac, 0); pon(o, gAro(0.16, 0.035, 14, 0.9), mt(0, 1.53, 0), ac); }
  else if (T === 'delantal') { panio(-0.8, 0.8, 0.55, 1.36, 0.03, L.beard ? '#8a5a34' : pap, MAT.tela, function (y) { return y < 0.9 ? 0.05 : 0; }); panio(-0.4, 0.4, 0.85, 1.0, 0.045, L.beard ? '#5a3825' : '#ff8fb8', 0); [1, -1].forEach(function (s) { pon(o, gTubo([[0.13 * s, 1.36, 0.24], [0.17 * s, 1.54, 0.05], [0.12 * s, 1.35, -0.24]], [0.022, 0.028, 0.022], 5), null, sd); }); }
  if (toga) { var fa = gTorno([[0.44, 0.1], [0.45, 0.16], [0.33, 0.6], [0.262, 0.95]], 18, 0.2); defo(fa, function (p) { var a = Math.atan2(p[0], p[2]), k = 1 + 0.05 * Math.sin(a * 9) * (0.95 - p[1]); return [p[0] * k, p[1], p[2] * k * 0.82]; }); pon(o, fa, null, sh2, MAT.tela); pon(o, esc3(gAro(0.45, 0.03, 20, 1.6), 1, 1, 0.82), mt(0, 0.14, 0), ac); grecaA(o, 0.425, 0.36, 0.25, 14, 0.055, ac); }
  else if (T === 'abrigo') grecaA(o, 0.5, 0.345, 0.42, 14, 0.045, ac); else if (T === 'chaqueta' || T === 'sudadera') grecaA(o, 0.305, 0.215, 1.0, 12, 0.036, ac);
  /* cinturón con hebilla y bolsa */
  pon(o, esc3(gTorno([[0.262, 0], [0.285, 0.02], [0.285, 0.1], [0.262, 0.12]], 18), 1, 1, 0.7), mt(0, 0.85, 0), T === 'gi' ? (claro ? ink : oro) : ink); pon(o, gCaja(0.12, 0.11, 0.04), mt(0, 0.855, 0.2), oro, MAT.metal);
  if (T === 'gi') [1, -1].forEach(function (s) { pon(o, gTubo([[0.02 * s, 0.88, 0.22], [0.08 * s, 0.76, 0.25], [0.1 * s, 0.6, 0.23]], [0.03, 0.035, 0.035], 5, 0.4), null, claro ? ink : oro); }); else if (!toga) pon(o, gCaja(0.12, 0.14, 0.12), mt(0.25, 0.78, 0.04, 0, 0.2), '#5a3825');
  if (L.scarf) { pon(o, gAro(0.2, 0.085, 16, 0.8), mt(0, 1.55, 0.01, 0.1), L.scarf, MAT.tela); pon(o, gTubo([[-0.12, 1.52, -0.16], [-0.2, 1.36, -0.34], [-0.16, 1.05, -0.42], [-0.22, 0.86, -0.46]], [0.07, 0.09, 0.09, 0.06], 6, 0.35), null, L.scarf, MAT.tela); }
  B.tor = malla(o);
  /* ---- brazos: el hombro está en y = 0 ---- */
  var corto = T === 'chaleco' || T === 'deporte' || T === 'delantal', mg = T === 'chaleco' ? pap : sh2;
  [1, -1].forEach(function (s) {
    o = obra(); pon(o, gTubo([[0, 0.02, 0], [0.02 * s, -0.12, 0], [0.02 * s, -0.33, 0]], [0.115, 0.105, corto ? 0.075 : 0.09], 9), null, corto ? sk : mg, corto ? MAT.piel : MAT.tela); pon(o, gEsf(0.13, 0.25, 10, 6), mt(0, -0.12, 0), mg, MAT.tela);
    if (corto) { pon(o, gCil(0.115, 0.17, 0.13, 10), mt(0.015 * s, -0.17, 0), mg, MAT.tela); pon(o, gAro(0.115, 0.018, 12), mt(0.015 * s, -0.16, 0), ac); }
    if (T === 'chaqueta' || T === 'abrigo') { pon(o, esc3(gEsf(0.15, 0.17, 10, 5), 1, 1, 1), mt(0.02 * s, -0.02, 0, 0, 0, -0.35 * s), sd); pon(o, gAro(0.135, 0.02, 12), mt(0.03 * s, 0.0, 0, 0, 0, -0.5 * s), ac); }
    B[s > 0 ? 'brD' : 'brI'] = malla(o);
    o = obra(); pon(o, gTubo([[0, 0.02, 0], [0, -0.12, 0.01], [0, -0.26, 0]], [corto ? 0.076 : 0.09, corto ? 0.075 : 0.1, 0.062], 9), null, corto ? sk : mg, corto ? MAT.piel : MAT.tela);
    pon(o, gCil(0.082, 0.06, 0.082, 10), mt(0, -0.27, 0), s > 0 ? ink : T === 'gi' ? pap : sd); /* puño o venda */
    pon(o, esc3(gEsf(0.085, 0.17, 9, 6), 0.85, 1, 1), mt(0, -0.43, 0.01), sk, MAT.piel); pon(o, gTubo([[-0.03 * s, -0.31, 0.06], [-0.05 * s, -0.36, 0.1], [-0.02 * s, -0.4, 0.11]], [0.032, 0.03, 0.02], 6), null, sk, MAT.piel); [-0.045, 0, 0.045].forEach(function (d) { pon(o, gTubo([[0.02 * s, -0.4, d], [0.01 * s, -0.445, d + 0.008], [-0.03 * s, -0.43, d + 0.01]], [0.027, 0.027, 0.02], 5), null, sk, MAT.piel, 0); });
    if (el && s > 0) { pon(o, gTorno([[0.095, 0], [0.125, 0.015], [0.125, 0.12], [0.095, 0.135]], 12), mt(0, -0.24, 0), '#3a3a46', MAT.metal); pon(o, gAro(0.127, 0.022, 14), mt(0, -0.172, 0), el, MAT.neon); pon(o, gTorno([[0, -0.07], [0.055, 0], [0, 0.07]], 6), mt(0.13, -0.172, 0.0, 0, 0, 1.5708), cl(el, 0.35), MAT.neon); pon(o, gAro(0.06, 0.016, 8), mt(0.125, -0.172, 0, 0, 0, 1.5708), oro, MAT.metal); }
    B[s > 0 ? 'anD' : 'anI'] = malla(o);
  });
  /* ---- piernas: la cadera está en y = 0 ---- */
  o = obra(); pon(o, gTubo([[0, 0.06, 0], [0, -0.15, 0.005], [0, -0.42, 0]], [0.135, 0.13, 0.1], 10), null, pa, MAT.tela); B.mus = malla(o);
  o = obra(); pon(o, gTubo([[0, 0.02, 0], [0, -0.1, -0.012], [0, -0.26, 0]], [0.102, 0.112, 0.09], 10), null, pa, MAT.tela); pon(o, esc3(gEsf(0.08, 0.14, 8, 5), 1, 1, 0.6), mt(0, -0.07, 0.075), T === 'chaqueta' || T === 'abrigo' ? sd : os(pa, 1.5));
  var bo = T === 'gi' ? pap : T === 'deporte' ? sh2 : hexRGB('#4a2f20'); pon(o, gTorno([[0.1, -0.4], [0.11, -0.3], [0.125, -0.2], [0.105, -0.19]], 11), null, bo, MAT.tela); pon(o, gAro(0.115, 0.022, 12), mt(0, -0.2, 0), ac);
  var pie = gEsf(0.115, 0.2, 10, 6); esc3(pie, 0.95, 1, 1.75); defo(pie, function (p) { return [p[0], Math.max(p[1], 0.045), p[2]]; }); pon(o, pie, mt(0, -0.45, 0.075), bo, MAT.tela); pon(o, esc3(gCil(0.118, 0.06, 0.118, 14), 0.98, 1, 1.75), mt(0, -0.45, 0.075), pap); B.pie = malla(o);
  /* capa */
  B.toga = toga; return CUERPO[key] = B;
}
var CAPAS = {};
function capa3(x, z, a, col, mov, s, y) { /* capa ondulada con broches; col es [r,g,b] */
  var k = 'capa' + col.join(); if (!CAPAS[k]) { var o = obra(), g = geo(), n = 10, m = 8; function p(i, j, d) { var u = i / n * 2 - 1, v = j / m, w = 0.3 + v * 0.24, f = Math.sin(u * 7.5) * 0.045 * v; return [u * w, -v * 1.12, -0.04 - v * 0.24 - (1 - u * u) * 0.1 + f + (d || 0)]; }
    for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) [0, 0.03].forEach(function (d) { quad(g, p(i, j, d), p(i + 1, j, d), p(i + 1, j + 1, d), p(i, j + 1, d), d ? [0, 0.1, 1] : nor([Math.cos((i + 0.5) / n * 15 - 7.5) * -0.35, 0.15, -1])); });
    pon(o, g, null, col, MAT.tela); pon(o, gTubo([[-0.3, 0.02, 0.05], [-0.2, 0.09, -0.08], [0, 0.1, -0.15], [0.2, 0.09, -0.08], [0.3, 0.02, 0.05]], [0.06, 0.08, 0.09, 0.08, 0.06], 7), null, os(col, 0.7)); [1, -1].forEach(function (q) { pon(o, gEsf(0.055, 0.1, 8, 5), mt(0.27 * q, -0.03, 0.12), '#f0b429', MAT.metal); }); CAPAS[k] = malla(o); }
  dib(CAPAS[k], mul(mt(x, (y || 0), z, 0, a, 0, s || 1), mt(0, 1.46, -0.17, 0.12 + mov)));
}
function person(x, z, a, lk, el, walk, hitT, sc, op) {
  var L = lookDe3(lk), s = (sc || 1) * (L.sc || 1), dE = Math.hypot(x - EYE[0], z - EYE[2]), B = cuerpo(L, el, dE > 12), an = op && op.quieto ? 0 : 1, w = Math.sin(walk), w2 = Math.cos(walk), lejos = dE > 30, rs = Math.sin(time * 2.2 + x * 3) * 0.02;
  var mv = person.mv(x, z, walk), g = hitT > 0 ? 1 : 0, bot = Math.abs(w2) * 0.05 * mv, base = mul(mt(x, bot * s, z, 0, a, 0, s), mt(0, 0, 0, mv * 0.09 + g * 0.12, g * -0.35)), sm = lejos ? 0 : 1, gr = 0.021;
  function ex(m, M) { dib(m, M, BL, 0, gr, sm); }
  ex(B.tor, base); ex(B.cab, mul(base, mt(0, rs, 0, 0, g * 0.3)));
  if (!B.toga) [1, -1].forEach(function (q) { var t = -w * q * 0.75 * mv, r = Math.max(0, w2 * q) * 1.0 * mv + 0.05, M = mul(base, mt(0.135 * q, 0.86, 0, t - (g && q < 0 ? 0.35 : 0), 0, 0)); ex(B.mus, M); ex(B.pie, mul(M, mt(0, -0.41, 0, r))); });
  else [1, -1].forEach(function (q) { ex(B.pie, mul(base, mt(0.13 * q, 0.45, w * q * 0.16 * mv, 0))); });
  [1, -1].forEach(function (q) { var d = q > 0, t = w * q * 0.7 * mv, e = -0.28 - mv * 0.55; if (g && d) { t = -1.55; e = -0.05; } else if (g) { t = 0.3; e = -1.7; } var M = mul(base, mt(0.35 * q, 1.42 + rs, 0, t, 0, (0.12 + rs) * q)); ex(d ? B.brD : B.brI, M); ex(d ? B.anD : B.anI, mul(M, mt(0.02 * q, -0.32, 0, e))); });
  if (L.cape) capa3(x, z, a, hexR(L.cape), Math.abs(w) * 0.25 * mv + Math.sin(time * 2 + z) * 0.05, s, 0);
}
/* sabe si alguien camina sin pedir más datos: compara su paso con el del cuadro anterior */
person.t = {}; person.mv = function (x, z, w) { if (!w) return 0; var k = Math.round(w * 1e4), p = person.q || (person.q = {}), n = person.n || (person.n = {}); n[k] = 1; return p[k] ? 0 : 1; };
person.cuadro = function () { person.q = person.n || {}; person.n = {}; };

/* ================= ENEMIGOS Y MASCOTAS ================= */
var BICHO = {};
function bicho(k, f) { return BICHO[k] || (BICHO[k] = malla(f(obra()))); }
function mEco(o) { /* gota de tinta viva con cuernos de humo y núcleo encendido */
  var g = gTorno([[0, 0], [0.62, 0], [0.66, 0.1], [0.52, 0.3], [0.5, 0.62], [0.44, 0.95], [0.28, 1.22], [0, 1.34]], 18, 0); defo(g, function (p) { var a = Math.atan2(p[0], p[2]), k = 1 + 0.12 * Math.sin(a * 6) * Math.max(0, 0.5 - p[1]); return [p[0] * k, p[1], p[2] * k]; }); pon(o, g, null, '#2b1640');
  [[0.2, 1.1, 0.7, -0.35], [-0.22, 1.05, 0.55, 0.4], [0.0, 1.2, 0.8, 0.05]].forEach(function (q) { pon(o, gTubo([[q[0], q[1], -0.05], [q[0] - q[3] * 0.3, q[1] + q[2] * 0.4, -0.12], [q[0] - q[3] * 0.2, q[1] + q[2] * 0.75, -0.02], [q[0] - q[3], q[1] + q[2], -0.1]], [0.15, 0.1, 0.05, 0.004], 7), null, '#3c1f5c'); });
  [1, -1].forEach(function (s) { pon(o, esc3(gEsf(0.13, 0.17, 10, 6), 1, 1, 0.4), mt(0.17 * s, 0.76, 0.4, -0.1, 0.35 * s, 0.35 * s), '#ff2fb3', MAT.neon, 0); pon(o, esc3(gEsf(0.045, 0.09, 6, 4), 1, 1, 0.4), mt(0.165 * s, 0.8, 0.455, 0, 0.35 * s), '#fff', MAT.neon, 0); pon(o, gTubo([[0.42 * s, 0.6, 0.1], [0.66 * s, 0.5, 0.25], [0.72 * s, 0.28, 0.42]], [0.12, 0.1, 0.05], 7), null, '#2b1640'); [0, 0.07, -0.07].forEach(function (d) { pon(o, gCono(0.03, 0.14, 5), mt((0.72 + d * 0.5) * s, 0.3, 0.42 + d, 2.4), '#ff8fd6'); }); });
  pon(o, gTubo([[-0.24, 0.6, 0.44], [-0.1, 0.52, 0.52], [0.02, 0.58, 0.54], [0.12, 0.51, 0.52], [0.25, 0.6, 0.44]], [0.02, 0.035, 0.03, 0.035, 0.02], 6), null, '#ff2fb3', MAT.neon, 0);
  for (var i = 0; i < 6; i++) pon(o, gEsf(0.1 + az01(i) * 0.09, 0.08), mt(Math.sin(i * 1.05) * 0.78, 0, Math.cos(i * 1.05) * 0.78), '#2b1640'); return o;
}
function mSombra(o) { /* encapuchada: manto rasgado, manos largas, dos ojos */
  var g = gTorno([[0.62, 0.06], [0.55, 0.4], [0.42, 1.0], [0.4, 1.4], [0.4, 1.75], [0.3, 2.1], [0.12, 2.36], [0, 2.4]], 18, 0); defo(g, function (p) { var a = Math.atan2(p[0], p[2]), k = 1 + 0.12 * Math.sin(a * 5) * Math.max(0, 1 - p[1]), y = p[1] < 0.1 ? p[1] + Math.abs(Math.sin(a * 5)) * 0.3 : p[1]; return [p[0] * k, y, p[2] * k - Math.max(0, p[1] - 1.9) * 0.45]; }); pon(o, g, null, '#14101f', MAT.tela);
  pon(o, esc3(gEsf(0.27, 0.62, 12, 7), 1, 1, 0.5), mt(0, 1.5, 0.27, -0.08), '#020205', 0, 0); pon(o, esc3(gAro(0.29, 0.05, 16), 0.95, 1, 1.12), mt(0, 1.8, 0.3, 1.45), '#2a2140');
  [1, -1].forEach(function (s) { pon(o, esc3(gEsf(0.055, 0.1, 8, 5), 1, 1, 0.4), mt(0.1 * s, 1.79, 0.41, 0, 0, 0.5 * s), '#f2e8d5', MAT.neon, 0); pon(o, gTubo([[0.36 * s, 1.35, 0], [0.62 * s, 1.1, 0.25], [0.56 * s, 0.95, 0.62]], [0.14, 0.12, 0.15], 8), null, '#1b1530', MAT.tela); [-0.06, 0, 0.06].forEach(function (d) { pon(o, gTubo([[0.55 * s + d, 0.95, 0.6], [0.53 * s + d * 1.6, 0.92, 0.8], [0.5 * s + d * 1.6, 0.74, 0.9]], [0.03, 0.026, 0.004], 5), null, '#8f86a8'); }); });
  pon(o, gTubo([[-0.3, 1.42, 0.2], [0, 1.32, 0.36], [0.3, 1.42, 0.2]], [0.03, 0.035, 0.03], 5), null, '#5c5470', MAT.metal); pon(o, gTorno([[0, -0.07], [0.06, 0], [0, 0.07]], 6), mt(0, 1.27, 0.4), '#a42cff', MAT.neon); return o;
}
function lobo3(f, s, k, alfa) {
  var c = alfa ? '#43302c' : '#6f6b74', c2 = alfa ? '#6d4a3c' : '#a9a4ad', n = alfa ? 'alfa' : 'lobo';
  var cu = bicho(n, function (o) {
    pon(o, gTubo([[0, 0.72, -0.62], [0, 0.74, -0.35], [0, 0.76, 0.1], [0, 0.84, 0.42], [0, 1.0, 0.62]], [0.16, 0.23, 0.28, 0.27, 0.17], 11), null, c, MAT.tela); pon(o, gTubo([[0, 0.56, -0.3], [0, 0.52, 0.1], [0, 0.62, 0.45]], [0.12, 0.17, 0.12], 9), null, c2, MAT.tela);
    for (var i = 0; i < 11; i++) { var a = (i / 10 - 0.5) * 3.6; pon(o, gTubo([[Math.sin(a) * 0.2, 0.93 + Math.cos(a) * 0.12, 0.44], [Math.sin(a) * 0.33, 0.93 + Math.cos(a) * 0.3, 0.3], [Math.sin(a) * 0.36, 0.88 + Math.cos(a) * 0.36, 0.06]], [0.1, 0.09, 0.004], 5, 0.6), null, alfa ? '#e0262f' : i % 2 ? c : c2); }
    for (i = 0; i < 4; i++) pon(o, gCono(0.07, alfa ? 0.34 : 0.17, 5), mt(0, 0.94, -0.02 - i * 0.16, -0.6), alfa ? '#e0262f' : c2);
    pon(o, gTubo([[0, 0.8, -0.6], [0, 0.95, -0.85], [0, 0.86, -1.1], [0, 0.98, -1.32]], [0.08, 0.14, 0.13, 0.004], 8), null, c, MAT.tela); return o; });
  var cz = bicho(n + 'c', function (o) {
    pon(o, esc3(gEsf(0.21, 0.38, 12, 7), 1, 1, 1.05), mt(0, -0.18, 0), c, MAT.tela); pon(o, gTubo([[0, -0.03, 0.12], [0, -0.05, 0.3], [0, -0.06, 0.44]], [0.13, 0.1, 0.075], 8), null, c2, MAT.tela); pon(o, gTubo([[0, -0.13, 0.1], [0, -0.16, 0.28], [0, -0.15, 0.38]], [0.09, 0.065, 0.045], 7), null, c, MAT.tela); pon(o, gEsf(0.05, 0.07, 7, 4), mt(0, -0.02, 0.48), '#0b0b0f');
    [1, -1].forEach(function (q) { pon(o, gCono(0.09, 0.28, 5), mt(0.12 * q, 0.12, -0.03, -0.15, 0, -0.25 * q), c); pon(o, gCono(0.05, 0.18, 4), mt(0.12 * q, 0.14, 0.01, -0.1, 0, -0.25 * q), '#c98a8a'); pon(o, esc3(gEsf(0.05, 0.06, 7, 4), 1.2, 1, 0.5), mt(0.1 * q, 0.02, 0.175, 0, 0.5 * q, 0.4 * q), alfa ? '#ffd23a' : '#ff4d2e', MAT.neon, 0); pon(o, gCono(0.02, 0.09, 4), mt(0.05 * q, -0.1, 0.4, 3.14), '#fff', 0, 0); }); return o; });
  var pt = bicho(n + 'p', function (o) { pon(o, gTubo([[0, 0.06, 0], [0, -0.18, 0.05], [0, -0.38, -0.03], [0, -0.58, 0]], [0.13, 0.095, 0.055, 0.05], 8), null, c, MAT.tela); pon(o, esc3(gEsf(0.08, 0.1, 8, 4), 1, 1, 1.4), mt(0, -0.66, 0.05), c2); return o; });
  var w = time * (f.st === 'carga' ? 16 : 9) + f.x, baja = f.wd > 0 ? 0.2 : 0, M = mul(mt(f.x, 0, f.z, 0, f.a, 0, s * k), mt(0, Math.abs(Math.sin(w)) * 0.06 - baja * 0.4, 0, baja));
  dib(cu, M); dib(cz, mul(M, mt(0, 1.1, 0.74, 0.1 + Math.sin(time * 3 + f.x) * 0.06)));
  [[0.17, 0.36, 0], [-0.17, 0.36, 3.14], [0.15, -0.46, 3.14], [-0.15, -0.46, 0]].forEach(function (p) { dib(pt, mul(M, mt(p[0], 0.66, p[1], Math.sin(w + p[2]) * 0.5))); });
}
function golem3(f, k, up) {
  var c = '#2f2a3a', c2 = '#4a435a', gl2 = '#c14dff';
  function grieta(o, p) { for (var i = 1; i < p.length; i++) pon(o, gTubo([p[i - 1], p[i]], [0.05, 0.05], 5), null, gl2, MAT.neon, 0); }
  var cu = bicho('golem', function (o) { pon(o, gRoca(0.95, 1.3, 3), mt(0, 0.75, 0), c, MAT.roca); pon(o, esc3(gRoca(1.35, 1.6, 8), 1, 1, 0.75), mt(0, 1.6, 0), c, MAT.roca); [[0.9, 2.7, -0.2, 0.55], [-0.95, 2.75, -0.1, 0.6], [0.3, 2.9, -0.55, 0.5], [-0.3, 2.85, -0.6, 0.45]].forEach(function (q, i) { pon(o, gCono(q[3] * 0.5, q[3] * 2, 5), mt(q[0], q[1], q[2], -0.35, 0, -q[0] * 0.5), i % 2 ? '#7a2fb8' : '#a42cff'); });
    grieta(o, [[-0.35, 2.75, 0.82], [-0.05, 2.35, 1.0], [-0.3, 2.0, 0.98], [0.1, 1.55, 0.9]]); grieta(o, [[-0.05, 2.35, 1.0], [0.45, 2.45, 0.95]]); pon(o, gTorno([[0, -0.24], [0.2, 0], [0, 0.24]], 6), mt(0.05, 2.35, 0.98), '#ff7ae0', MAT.neon); [1, -1].forEach(function (q) { pon(o, gRoca(0.42, 0.95, q * 4 + 9), mt(0.52 * q, 0, 0.05), c2, MAT.roca); pon(o, gRoca(0.45, 0.35, q + 2), mt(0.54 * q, 0, 0.22), c, MAT.roca); }); return o; });
  var cz = bicho('golemc', function (o) { pon(o, gRoca(0.52, 0.9, 5), mt(0, -0.35, 0), c2, MAT.roca); pon(o, gRoca(0.42, 0.3, 6), mt(0, -0.42, 0.22), c, MAT.roca); pon(o, gCaja(0.85, 0.18, 0.3), mt(0, 0.13, 0.33, 0.25), c, MAT.roca); [1, -1].forEach(function (q) { pon(o, esc3(gEsf(0.11, 0.13, 7, 4), 1.3, 1, 0.5), mt(0.2 * q, 0, 0.45, 0, 0.3 * q, 0.3 * q), '#ff2fb3', MAT.neon, 0); pon(o, gCono(0.13, 0.5, 5), mt(0.32 * q, 0.35, -0.05, -0.2, 0, -0.5 * q), '#a42cff'); }); return o; });
  var br = bicho('golemb', function (o) { pon(o, gRoca(0.5, 0.8, 11), mt(0, -0.4, 0), c2, MAT.roca); pon(o, gRoca(0.36, 0.9, 12), mt(0, -1.15, 0.05), c, MAT.roca); pon(o, gRoca(0.55, 0.85, 13), mt(0, -1.9, 0.12), c2, MAT.roca); grieta(o, [[0.05, -0.5, 0.42], [-0.08, -0.9, 0.36], [0.05, -1.4, 0.5]]); return o; });
  var bo = Math.sin(time * 2 + f.x) * 0.05, M = mt(f.x, bo, f.z, up ? -0.12 : 0.06, f.a, 0, k); dib(cu, M, BL, 0, 0.034); dib(cz, mul(M, mt(0, 3.05, 0.42)), BL, 0, 0.034); [1, -1].forEach(function (q) { dib(br, mul(M, mt(1.38 * q, 2.6, 0.1, up ? -2.3 : Math.sin(time * 2.5 + q) * 0.18, 0, 0.12 * q)), BL, 0, 0.034); });
}
function eco3(f, s, k, rey) {
  var b = Math.sin(time * 6 + f.x), M = mt(f.x, 0, f.z, f.wd > 0 ? -0.25 : 0.08, f.a, 0, s * k), q = 1 + b * 0.05; M[4] *= q; M[5] *= q; M[6] *= q; dib(bicho('eco', mEco), M);
  if (rey) dib(bicho('corona', function (o) { pon(o, gTorno([[0.4, 0], [0.44, 0.03], [0.46, 0.2], [0.42, 0.2]], 18), null, '#f0b429', MAT.metal); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283; pon(o, gCono(0.1, 0.36, 5), mt(Math.sin(a) * 0.44, 0.16, Math.cos(a) * 0.44, 0.15 * Math.cos(a), 0, -0.15 * Math.sin(a)), '#f0b429', MAT.metal); pon(o, gEsf(0.06, 0.12, 7, 4), mt(Math.sin(a) * 0.47, 0.04, Math.cos(a) * 0.47), i % 2 ? '#39c8ff' : '#e0262f', MAT.neon); } return o; }), mul(mt(f.x, 0, f.z, 0, f.a + time * 0.4, 0, s * k), mt(0, 1.12 * q, 0)));
}
function sombra3(x, z, a, k, lit) { dib(bicho('sombra', mSombra), mt(x, 0.05 + Math.sin(time * 3 + x) * 0.07, z, 0.08, a, Math.sin(time * 2 + z) * 0.05, k), lit ? [2.6, 2.5, 2.4] : BL); }
function gato3(x, y, z, a, col, w, zorro) {
  var c = hexR(col), key = 'gato' + c.join() + (zorro ? 'z' : ''), p2 = zorro ? '#fff' : cl(c, 0.45);
  var cu = bicho(key, function (o) { pon(o, gTubo([[0, 0.3, -0.26], [0, 0.32, -0.08], [0, 0.32, 0.14], [0, 0.4, 0.26]], [0.11, 0.15, 0.145, 0.1], 10), null, c, MAT.tela); pon(o, gTubo([[0, 0.24, -0.12], [0, 0.23, 0.1], [0, 0.32, 0.27]], [0.09, 0.1, 0.07], 8), null, p2, MAT.tela); if (!zorro) [-0.14, -0.02, 0.1].forEach(function (d) { pon(o, gTubo([[-0.12, 0.38, d], [0, 0.468, d], [0.12, 0.38, d]], [0.012, 0.024, 0.012], 5), null, os(c, 0.6), 0, 0); });
    pon(o, zorro ? gTubo([[0, 0.33, -0.27], [0, 0.42, -0.5], [0, 0.52, -0.68]], [0.06, 0.14, 0.1], 8) : gTubo([[0, 0.34, -0.28], [0, 0.48, -0.42], [0.03, 0.66, -0.4], [0.02, 0.76, -0.3]], [0.04, 0.042, 0.04, 0.02], 7), null, c, MAT.tela); if (zorro) pon(o, gTubo([[0, 0.51, -0.66], [0, 0.6, -0.82]], [0.1, 0.004], 8), null, '#fff');
    pon(o, gEsf(0.17, 0.3, 12, 7), mt(0, 0.38, 0.32), c, MAT.tela); pon(o, zorro ? gTubo([[0, 0.49, 0.42], [0, 0.47, 0.6]], [0.09, 0.03], 7) : esc3(gEsf(0.085, 0.1, 8, 5), 1.15, 1, 0.8), zorro ? null : mt(0, 0.42, 0.45), p2, MAT.tela); pon(o, gEsf(0.024, 0.036, 6, 4), mt(0, 0.475, zorro ? 0.6 : 0.515), zorro ? '#0b0b0f' : '#ff8fb8', 0, 0);
    [1, -1].forEach(function (s) { pon(o, gCono(0.075, zorro ? 0.24 : 0.17, 4), mt(0.1 * s, 0.61, 0.3, 0, 0, -0.25 * s), c); pon(o, gCono(0.04, 0.11, 4), mt(0.1 * s, 0.62, 0.33, 0, 0, -0.25 * s), '#ff8fb8'); pon(o, esc3(gEsf(0.04, 0.075, 7, 5), 1, 1, 0.5), mt(0.075 * s, 0.515, 0.462, 0, 0.45 * s), '#0b0b0f', 0, 0); pon(o, gEsf(0.013, 0.024, 5, 3), mt(0.07 * s, 0.555, 0.48), '#fff', MAT.neon, 0); }); pon(o, gAro(0.115, 0.022, 12), mt(0, 0.41, 0.25, 0.7), '#e0262f'); pon(o, gEsf(0.03, 0.06, 6, 4), mt(0, 0.33, 0.35), '#f0b429', MAT.metal); return o; });
  var pt = bicho(key + 'p', function (o) { pon(o, gTubo([[0, 0.05, 0], [0, -0.12, 0], [0, -0.2, 0.01]], [0.055, 0.042, 0.04], 7), null, c, MAT.tela); pon(o, esc3(gEsf(0.05, 0.065, 7, 4), 1, 1, 1.35), mt(0, -0.24, 0.025), zorro ? '#2a1d16' : p2); return o; });
  var M = mt(x, y, z, 0, a, 0, 1.15); dib(cu, M, BL, 0, 0.016); [[0.075, 0.2, 0], [-0.075, 0.2, 3.14], [0.075, -0.2, 3.14], [-0.075, -0.2, 0]].forEach(function (p) { dib(pt, mul(M, mt(p[0], 0.24, p[1], w ? Math.sin(w + p[2]) * 0.6 : 0)), BL, 0, 0.016); });
}
function luci3(x, y, z) { dib(bicho('luci', function (o) { pon(o, gEsf(0.13, 0.26, 12, 7), mt(0, -0.13, 0), '#fff1a8', MAT.neon); [1, -1].forEach(function (s) { pon(o, esc3(gEsf(0.12, 0.26, 9, 5), 1, 1, 0.2), mt(0.15 * s, 0, -0.03, 0.3, 0.4 * s, -0.9 * s), '#dffbff', MAT.neon); pon(o, gEsf(0.02, 0.045, 5, 4), mt(0.045 * s, -0.01, 0.12), '#0b0b0f', 0, 0); pon(o, gTubo([[0.04 * s, 0.11, 0.03], [0.09 * s, 0.22, 0.06], [0.14 * s, 0.24, 0.08]], [0.01, 0.01, 0.022], 5), null, '#a8740c'); }); return o; }), mt(x, y, z, 0, time * 1.2), BL, 0, 0.014); }

/* ================= EDIFICIOS DEL TYCOON: cada negocio con su arquitectura; suman pisos al subir de nivel ================= */
function edificio(i, pisos) {
  return bicho('ed' + i + ':' + pisos, function (o) {
    var col = ['#f0b429', '#8d8676', '#a42cff', '#39c8ff', '#2dffb3', '#e0262f'][i], c = hexRGB(col), cr = '#f2e8d5', md = '#6e4427', pd = '#8d8676', y = 0.2, w = 3.1, k, s;
    function vent(x, yy, z, ry, ww, hh) { pon(o, gCaja(ww + 0.16, hh + 0.16, 0.1), mt(x, yy - 0.08, z, 0, ry), md, MAT.tabla); pon(o, gCaja(ww, hh, 0.06), mt(x + Math.sin(ry) * 0.045, yy, z + Math.cos(ry) * 0.045, 0, ry), '#ffdf8a', MAT.neon, 0); pon(o, gCaja(0.05, hh, 0.05), mt(x + Math.sin(ry) * 0.08, yy, z + Math.cos(ry) * 0.08, 0, ry), md, 0, 0); pon(o, gCaja(ww, 0.05, 0.05), mt(x + Math.sin(ry) * 0.08, yy + hh / 2, z + Math.cos(ry) * 0.08, 0, ry), md, 0, 0); pon(o, gCaja(ww + 0.3, 0.1, 0.22), mt(x + Math.sin(ry) * 0.06, yy - 0.18, z + Math.cos(ry) * 0.06, 0, ry), pd); }
    function toldo(yy, z, ww, c1, c2) { var n = 6; for (var j = 0; j < n; j++) { pon(o, gCaja(ww / n, 0.07, 0.95), mt(-ww / 2 + ww / n * (j + 0.5), yy, z + 0.42, 0.42), j % 2 ? c1 : c2, MAT.tela); pon(o, gCil(ww / n / 2, 0.07, ww / n / 2, 8), mt(-ww / 2 + ww / n * (j + 0.5), yy - 0.22, z + 0.88, 1.5708), j % 2 ? c1 : c2, MAT.tela); } [1, -1].forEach(function (q) { pon(o, gCil(0.05, yy - 0.15, 0.05, 6), mt(ww / 2 * q, 0, z + 0.82), md, MAT.tabla); }); }
    function puerta(z, ww, hh, cc) { pon(o, gCaja(ww + 0.24, hh + 0.12, 0.14), mt(0, y, z), md, MAT.tabla); pon(o, gCaja(ww, hh, 0.1), mt(0, y, z + 0.05), cc, MAT.tabla); pon(o, gEsf(0.05, 0.1, 6, 4), mt(ww * 0.32, y + hh * 0.45, z + 0.12), '#f0b429', MAT.metal); }
    pon(o, gCaja(3.4, 0.22, 3.4), mt(0, 0, 0), pd, MAT.losa);
    for (k = 0; k < pisos; k++) {
      var hh = k ? 1.35 : 1.75, ww = w - k * 0.16; s = k ? 1 : 0;
      if (i === 2) pon(o, gCil(1.45 - k * 0.12, hh, 1.38 - k * 0.12, 8), mt(0, y, 0, 0, 0.39), '#4d2a75', MAT.ladrillo); else pon(o, gCaja(ww, hh, ww), mt(0, y, 0), i === 1 ? '#6f6a63' : i === 4 ? '#e9e2d0' : i === 5 ? '#8a3a30' : cr, i === 1 || i === 5 ? MAT.ladrillo : i === 4 ? MAT.losa : MAT.liso);
      if (i === 0 || i === 3) { [1, -1].forEach(function (a) { [1, -1].forEach(function (b) { pon(o, gCaja(0.2, hh, 0.2), mt(ww / 2 * a, y, ww / 2 * b), md, MAT.tabla); }); }); pon(o, gCaja(ww + 0.12, 0.14, ww + 0.12), mt(0, y + hh - 0.1, 0), md, MAT.tabla); }
      if (i === 4) [-1.2, -0.42, 0.42, 1.2].forEach(function (x) { pon(o, gTorno([[0.2, 0], [0.2, 0.1], [0.13, 0.16], [0.12, hh - 0.2], [0.2, hh - 0.08], [0.2, hh]], 10), mt(x, y, ww / 2 + 0.22), '#fff8e6'); });
      if (!k && i !== 2) { var zc = ['#8a3a30', '#33333d', 0, '#0f5c66', '#0f5c66', '#5a1a1a'][i], zd = ['#ffe39a', '#ff7a2e', 0, cr, '#2dffb3', '#f0b429'][i]; pon(o, gCaja(ww + 0.1, 0.44, ww + 0.1), mt(0, y, 0), zc); for (var zl = 0; zl < 4; zl++) for (var zi = -3; zi < 4; zi++) { var za = zl * 1.5708, zx = zi * 0.44, zr = ww / 2 + 0.06; pon(o, esc3(gTorno(i % 2 ? [[0, -0.15], [0.17, 0], [0, 0.15]] : [[0.19, -0.14], [0, 0.15]], 4), 1, 1, 0.14), mt(Math.cos(za) * zx + Math.sin(za) * zr, y + 0.22, Math.cos(za) * zr - Math.sin(za) * zx, 0, za), zd, 0, 0); } }
      if (k) [-0.75, 0.75].forEach(function (x) { vent(x, y + 0.4, (i === 2 ? 1.28 - k * 0.12 : ww / 2) + 0.03, 0, 0.5, 0.62); });
      [1, -1].forEach(function (q) { if (i !== 2) vent((ww / 2 + 0.03) * q, y + 0.55, 0.3, 1.5708 * q, 0.6, 0.65); });
      y += hh; pon(o, gCaja(ww + 0.3, 0.12, ww + 0.3), mt(0, y, 0), i === 4 ? '#f0b429' : pd); y += 0.12;
    }
    var yt = y; y = 0.22;
    if (i === 0) { puerta(1.56, 0.8, 1.35, '#8a3a30'); toldo(1.75, 1.55, 3.1, '#e0262f', cr); pon(o, gPira(3.9, 1.35, 3.9), mt(0, yt, 0), '#b5452f', MAT.teja); pon(o, gCaja(0.5, 1.4, 0.5), mt(-0.95, yt + 0.2, -0.6), '#8a3a30', MAT.ladrillo); pon(o, gCaja(1.7, 0.5, 0.5), mt(-0.75, 0.2, 2.15), md, MAT.tabla); for (k = 0; k < 5; k++) pon(o, gTubo([[-0.18, 0, 0], [0, 0.05, 0], [0.18, 0, 0]], [0.05, 0.11, 0.05], 7), mt(-1.4 + k * 0.33, 0.8, 2.15, 0, 0.9), '#d99a4a'); }
    else if (i === 1) { puerta(1.56, 1.1, 1.3, '#33333d'); pon(o, gCuna(3.6, 1.1, 1.85), mt(0, yt, -0.9), '#33333d', MAT.teja); pon(o, gCuna(3.6, 1.1, 1.85), mt(0, yt, 0.9, 0, 3.1416), '#33333d', MAT.teja); [[-1, 2.5], [1, 1.9]].forEach(function (q) { pon(o, gCil(0.34, q[1], 0.27, 10), mt(q[0], yt, -0.8), '#8a3a30', MAT.ladrillo); pon(o, gAro(0.29, 0.07, 10), mt(q[0], yt + q[1], -0.8), '#33333d'); pon(o, gEsf(0.2, 0.2, 8, 4), mt(q[0], yt + q[1] - 0.08, -0.8), '#ff7a2e', MAT.neon, 0); }); pon(o, gCaja(1.0, 0.75, 0.1), mt(1.1, 0.35, 1.58), '#ff7a2e', MAT.lava, 0); pon(o, gCaja(0.55, 0.22, 0.28), mt(-1.15, 0.65, 2.1), '#33333d', MAT.metal); pon(o, gCil(0.2, 0.45, 0.16, 8), mt(-1.15, 0.2, 2.1), md, MAT.tabla); }
    else if (i === 2) { puerta(1.4, 0.75, 1.3, '#a42cff'); pon(o, gTorno([[1.75, 0], [1.2, 0.5], [0.6, 1.5], [0.22, 2.6], [0, 2.9]], 8, 0.9), mt(0, yt, 0, 0, 0.39), '#2c1a4a', MAT.teja); pon(o, gTorno([[0, -0.5], [0.3, 0], [0, 0.5]], 6), mt(0, yt + 3.3, 0), '#d58bff', MAT.neon); pon(o, gAro(0.55, 0.05, 18), mt(0, yt + 3.3, 0, 0.4), '#f0b429', MAT.metal); for (k = 0; k < 4; k++) pon(o, gTorno([[0, 0], [0.16, 0.3], [0, 0.9]], 5), mt(Math.sin(k * 1.57 + 0.78) * 1.75, 0.15, Math.cos(k * 1.57 + 0.78) * 1.75, 0.15), '#a42cff', MAT.neon); }
    else if (i === 3) { toldo(1.7, 1.55, 3.2, '#39c8ff', cr); toldo(1.7, 1.55, 3.2, '#39c8ff', cr); pon(o, gPira(3.8, 0.8, 3.8, 0.55), mt(0, yt, 0), '#1f6f99', MAT.teja); pon(o, gPira(2.0, 0.9, 2.0), mt(0, yt + 0.8, 0), '#39c8ff', MAT.teja); [[-1.1, '#e0262f'], [-0.35, '#f0b429'], [0.4, '#3f9a5a'], [1.1, '#ff7a2e']].forEach(function (q) { pon(o, gCaja(0.62, 0.42, 0.55), mt(q[0], 0.2, 2.1, 0.15), md, MAT.tabla); for (k = 0; k < 5; k++) pon(o, gEsf(0.11, 0.2, 7, 4), mt(q[0] - 0.16 + (k % 3) * 0.16, 0.58 + (k > 2 ? 0.1 : 0), 2.02 + (k > 2 ? 0.06 : 0.12) + (k % 2) * 0.1), q[1], 0, 0); }); }
    else if (i === 4) { puerta(1.56, 0.95, 1.4, '#0f5c66'); pon(o, gCuna(1.9, 0.85, 3.7), mt(-0.93, yt, 0, 0, 1.5708), '#e9e2d0', MAT.losa); pon(o, gCuna(1.9, 0.85, 3.7), mt(0.93, yt, 0, 0, -1.5708), '#e9e2d0', MAT.losa); pon(o, gCaja(1.4, 0.4, 0.4), mt(0, yt - 0.1, 1.7), '#0f5c66'); pon(o, gTorno([[0.8, 0], [0.8, 0.35], [0.72, 0.6], [0.4, 0.95], [0, 1.1]], 16, 0.2), mt(0, yt + 0.45, 0), '#2dffb3'); pon(o, gCono(0.08, 0.6, 6), mt(0, yt + 1.5, 0), '#f0b429', MAT.metal); pon(o, gCil(0.32, 0.1, 0.32, 14), mt(0, yt + 0.25, 1.88, 1.5708), '#f0b429', MAT.metal); }
    else { puerta(1.56, 1.0, 1.45, '#5a1a1a'); pon(o, gPira(3.8, 1.1, 3.8, 0.35), mt(0, yt, 0), '#3a1a1a', MAT.teja); pon(o, gCaja(1.25, 1.5, 1.25), mt(0, yt + 1.05, 0), cr); pon(o, gCil(0.45, 0.08, 0.45, 18), mt(0, yt + 1.85, 0.62, 1.5708), '#fff8e6'); pon(o, gCaja(0.05, 0.32, 0.04), mt(0, yt + 1.85, 0.72), '#0b0b0f', 0, 0); pon(o, gCaja(0.05, 0.24, 0.04), mt(0, yt + 1.85, 0.72, 0, 0, -1.9), '#0b0b0f', 0, 0); pon(o, gPira(1.7, 1.3, 1.7), mt(0, yt + 2.55, 0), '#e0262f', MAT.teja); pon(o, gCil(0.03, 1.1, 0.03, 5), mt(0, yt + 3.8, 0), md); pon(o, gCuna(0.05, 0.4, 0.7), mt(0, yt + 4.45, 0.35, 0, 3.1416), '#f0b429', MAT.tela); }
    pon(o, gCaja(1.25, 0.34, 0.1), mt(0, i === 0 || i === 3 ? 2.0 : 1.75, i === 4 ? 1.85 : 1.66), os(c, 0.75)); return o;
  });
}
/* cultivo: brote → mata → fruto maduro */
function cultivo(x, z, v, j) {
  var t = v >= 1 ? 3 : v > 0.6 ? 2 : v > 0.25 ? 1 : 0, m = bicho('cul' + t + (j % 3), function (o) {
    var n = [2, 5, 7, 8][t], h = [0.16, 0.36, 0.55, 0.62][t]; for (var i = 0; i < n; i++) { var a = i / n * 6.283 + j, q = t ? 0.26 : 0.08; pon(o, gTubo([[0, 0, 0], [Math.sin(a) * q * 0.6, h * 0.8, Math.cos(a) * q * 0.6], [Math.sin(a) * q * 1.6, h * (0.75 + (i % 2) * 0.3), Math.cos(a) * q * 1.6]], [0.025, 0.09, 0.004], 5, 0.35), null, i % 2 ? '#57a845' : '#3f7d3a'); }
    if (t === 3) { var tp = j % 3; for (i = 0; i < 3; i++) { a = i / 3 * 6.283 + 0.5; if (tp === 0) { var g = gEsf(0.2, 0.3, 14, 6); defo(g, function (p) { var b = Math.atan2(p[0], p[2]), k = 1 + 0.08 * Math.cos(b * 7); return [p[0] * k, p[1], p[2] * k]; }); pon(o, g, mt(Math.sin(a) * 0.33, 0, Math.cos(a) * 0.33), '#ff8a2e'); pon(o, gCil(0.03, 0.12, 0.02, 5), mt(Math.sin(a) * 0.33, 0.27, Math.cos(a) * 0.33), '#3f7d3a'); } else if (tp === 1) pon(o, gEsf(0.12, 0.23, 9, 6), mt(Math.sin(a) * 0.24, 0.24 + i * 0.1, Math.cos(a) * 0.24), '#e0262f'); else pon(o, gTubo([[Math.sin(a) * 0.15, 0.35, Math.cos(a) * 0.15], [Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22], [Math.sin(a) * 0.24, 0.86, Math.cos(a) * 0.24]], [0.07, 0.1, 0.02], 7), null, '#f0b429'); } }
    return o; });
  dib(m, mt(x, 0.24, z, Math.sin(time * 1.6 + x + j) * 0.05, j * 1.3, 0, 0.8 + v * 0.25), BL, 0, 0.018);
}
function gema3(x, y, z, c, s) { dib(bicho('gema', function (o) { pon(o, plana(gTorno([[0, -0.3], [0.17, 0.06], [0, 0.26]], 6)), null, [1, 1, 1]); return o; }), mt(x, y, z, 0, time * 1.5, 0, s), c, 0.8, 0.02, 0); }
