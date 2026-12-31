// ¿Java y JavaScript cuentan igual La Tira? Juega miles de jugadas al azar en los dos y compara cada paso. Uso: node tools/tira-android.js
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const C = require('../src/core.js'), R = C.mulberry(2100), N = 6000, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tira-'));
const T = C.TIRA, J = fs.readFileSync(path.join(__dirname, '../android/java/TiraCuenta.java'), 'utf8');
fs.writeFileSync(path.join(dir, 'Prueba.java'), `package com.juanfeliperico.brazaletes;
public class Prueba { public static void main(String[] a) { TiraCuenta t = new TiraCuenta(); StringBuilder s = new StringBuilder(); java.util.Scanner in = new java.util.Scanner(System.in);
  while (in.hasNext()) { String o = in.next(); long n = in.nextLong(); if (o.equals("p")) t.pasa(n); else if (o.equals("a")) t.aviso(); else if (o.equals("r")) t.ruta(); else t.e = n;
    s.append(t.p + "," + t.g + "," + t.rt + "," + t.r + "," + t.j + "," + t.k + "," + t.q[0] + "," + t.q[1] + "," + t.q[2] + "," + TiraCuenta.rival(t.p) + "\\n"); } System.out.print(s); } }`);
const t = C.tiraNueva(), ops = [], bien = [];
for (let i = 0; i < N; i++) {
  const x = R(); let o = 'a', n = 0;
  if (x < .6) { o = 'p'; n = Math.floor(R() < .02 ? R() * 4e7 : R() * 60000); C.tiraPasa(t, n); } else if (x < .85) C.tiraAviso(t); else if (x < .95) { o = 'r'; C.tiraRuta(t, t.rt + 1); } else { o = 'e'; n = Math.floor(R() * 7); t.e = n; }
  ops.push(o + ' ' + n);
  bien.push([t.p, t.g, t.rt, t.r, t.j, t.k, ...t.q, C.tiraJefe(t.p) ? 3 + (t.p / 10 % 3 | 0) : (t.p * 7 + (t.p >> 2)) % 5 < 3 ? 0 : 1].join());
}
try {
  execFileSync('javac', ['-encoding', 'UTF-8', '-d', dir, path.join(dir, 'Prueba.java'), path.join(__dirname, '../android/java/TiraCuenta.java')]);
  const sal = execFileSync('java', ['-cp', dir, 'com.juanfeliperico.brazaletes.Prueba'], { input: ops.join('\n'), maxBuffer: 1 << 26 }).toString().trim().split('\n');
  for (let i = 0; i < N; i++) if (sal[i] !== bien[i]) { console.error('✗ jugada ' + i + ' (' + ops[i] + '): Java ' + sal[i] + ' · JS ' + bien[i]); process.exit(1); }
  if (!J.includes('TOPE = ' + T.tope)) { console.error('✗ el tope de horas no coincide'); process.exit(1); }
  console.log('TIRA ANDROID OK · ' + N + ' jugadas iguales en Java y JavaScript (viñeta ' + t.p + ')');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
