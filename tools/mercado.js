// RETIRADO COMO PRONÓSTICO (auditoría del 26-dic-2026): supone mucha más gente de la que llega a un juego nuevo. Para decidir, lee docs/MERCADO-Y-LANZAMIENTO.md §3.
// Se conserva porque tools/ganancias.js usa su modelo de Roblox (corrida).
// Simulación de mercado (Monte Carlo) para Brazaletes del Poder en Roblox. Uso: node tools/mercado.js [corridas=4000]
// Modelo mensual de cohortes: jugadores nuevos (crecen 12 meses, luego −5 %/mes) → retención (curva potencia ajustada a D1/D7/D30) → MAU →
// pagadores × gasto medio (Robux) → 70 % para el creador → DevEx a 0,0038 USD/Robux (tasa desde sep-2025).
// Los parámetros son SUPUESTOS explícitos (ver docs/MERCADO-Y-LANZAMIENTO.md), no promesas.
'use strict';
const RUNS = (require.main === module && +process.argv[2]) || 4000, MESES = 24, DEVEX = 0.0038, CORTE = 0.70;
const ESC = {
  conservador: { nuevos: 400, crece: 0.06, d1: 0.18, d30: 0.025, pago: 0.006, arppu: 250, ads: 0, nota: 'solo descubrimiento orgánico, sin comunidad previa' },
  base: { nuevos: 4000, crece: 0.12, d1: 0.26, d30: 0.05, pago: 0.015, arppu: 380, ads: 60, nota: 'TikTok/Shorts constantes + anuncios patrocinados pequeños + actualizaciones cada 2 semanas' },
  base_3d: { nuevos: 4000, crece: 0.12, d1: 0.28, d30: 0.06, pago: 0.016, arppu: 400, ads: 60, nota: 'HIPÓTESIS (v0.9): como «base» pero con el mundo 3D propio en Roblox; +2 pts D1 y +1 pt D30 por presentación, sin evidencia todavía' },
  optimista: { nuevos: 40000, crece: 0.20, d1: 0.32, d30: 0.09, pago: 0.025, arppu: 480, ads: 400, nota: 'un video o creador grande lo empuja y el algoritmo de Roblox lo recomienda' }
};
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function gauss(R) { return Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R()); }
const lnv = (R, m, sd) => m * Math.exp(gauss(R) * sd - sd * sd / 2); // lognormal con media m
// fracción de una cohorte que sigue activa en el mes k (promedio de la curva potencia r(t)=d1·t^-b en ese mes)
function retMes(d1, d30, k) { const b = Math.log(d1 / d30) / Math.log(30), f = t => d1 * Math.pow(Math.max(1, t), -b); let s = 0; for (let t = k * 30 + 1; t <= (k + 1) * 30; t++) s += f(t); return Math.min(1, k === 0 ? 1 : s / 30 * 3.2); }
function corrida(p, R) {
  const q = { nuevos: lnv(R, p.nuevos, .6), crece: p.crece + gauss(R) * .04, d1: Math.min(.6, lnv(R, p.d1, .2)), d30: Math.min(.3, lnv(R, p.d30, .3)), pago: lnv(R, p.pago, .35), arppu: lnv(R, p.arppu, .25) };
  const coh = []; let usd = 0, mauMax = 0, robux = 0, mes1k = -1;
  for (let m = 0; m < MESES; m++) {
    coh.push(q.nuevos * Math.pow(1 + q.crece, Math.min(m, 12)) * Math.pow(0.95, Math.max(0, m - 12))); let mau = 0; /* crece 12 meses y luego se enfría */
    for (let c = 0; c < coh.length; c++) mau += coh[c] * retMes(q.d1, q.d30, m - c);
    const r = mau * q.pago * q.arppu * CORTE; robux += r; const u = r * DEVEX - p.ads; usd += u; mauMax = Math.max(mauMax, mau);
    if (mes1k < 0 && u >= 1000) mes1k = m + 1;
  }
  return { usd, mauMax, robux, mes1k };
}
const pct = (a, x) => a.slice().sort((u, v) => u - v)[Math.floor(x * (a.length - 1))];
const f = n => Math.round(n).toLocaleString('es-CO');
if (require.main === module) {
const out = {};
console.log('Simulación de mercado · ' + RUNS + ' corridas × ' + MESES + ' meses · DevEx ' + DEVEX + ' USD/Robux · creador recibe ' + CORTE * 100 + '%\n');
console.log('| Escenario | Ingreso neto 24 m (P10 · P50 · P90, USD) | MAU pico (P50) | Robux al creador (P50) | Mes en que supera 1.000 USD/mes (P50) |');
console.log('|---|---|---|---|---|');
for (const [k, p] of Object.entries(ESC)) {
  const R = rng(1234 + k.length), rs = Array.from({ length: RUNS }, () => corrida(p, R));
  const u = rs.map(r => r.usd), mau = rs.map(r => r.mauMax), rb = rs.map(r => r.robux), m1 = rs.map(r => r.mes1k < 0 ? 99 : r.mes1k);
  out[k] = { p10: pct(u, .1), p50: pct(u, .5), p90: pct(u, .9), mau: pct(mau, .5), robux: pct(rb, .5), mes1k: pct(m1, .5) };
  console.log('| ' + k + ' | ' + f(out[k].p10) + ' · **' + f(out[k].p50) + '** · ' + f(out[k].p90) + ' | ' + f(out[k].mau) + ' | ' + f(out[k].robux) + ' | ' + (out[k].mes1k > MESES ? 'no llega' : out[k].mes1k) + ' |');
}
console.log('\nSupuestos: ' + Object.entries(ESC).map(([k, p]) => k + ' = ' + p.nuevos + ' nuevos/mes, +' + p.crece * 100 + '%/mes, D1 ' + +(p.d1 * 100).toFixed(1) + '%, D30 ' + +(p.d30 * 100).toFixed(1) + '%, pagan ' + +(p.pago * 100).toFixed(1) + '%, gasto medio ' + p.arppu + ' R$, anuncios ' + p.ads + ' USD/mes (' + p.nota + ')').join('; '));
if (process.argv.includes('--json')) console.log(JSON.stringify(out));
}
module.exports = { ESC, corrida, rng };
