// Versión 2: rangos de cuánta gente llega ajustados con datos públicos. node simulacion-v2.js
'use strict';
// [bajo (P10), medio (P50), alto (P90)]  · dólares. Fuentes y confianza en 05-NEGOCIO.md
const A = {
  andInst: [50, 400, 5000], webUsu: [300, 3000, 30000], robVis: [100, 2000, 50000], pcCop: [5, 40, 600],
  andAdImp: [3, 7, 18], ecpm: [0.5, 1.5, 3], andPago: [0.002, 0.008, 0.025],
  webAdImp: [0, 0, 0], robPago: [0.001, 0.006, 0.02], arppuR: [50, 130, 350],
};
const FIJO = { andr: 25, rob: 13, pc: 100, web: 0 };   // altas de tienda (Roblox: 1.000 Robux reembolsables)
const PRECIO = 2.99, NETO_AND = 0.85, NETO_PC = 0.70, DEVEX = 0.0038, CORTE = 0.70, A2 = 1.5; // A2: año 2 suma un 50 %
let seed = 12345; const R = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const N01 = () => Math.sqrt(-2 * Math.log(R())) * Math.cos(2 * Math.PI * R());
const Z = 1.2816;
function q([lo, mid, hi], z) { if (mid === 0) return 0; const s = z < 0 ? Math.log(mid / lo) / Z : Math.log(hi / mid) / Z; return mid * Math.exp(s * z); }
function canal(v, meses) {
  const k = meses === 24 ? A2 : 1;
  const andr = v.andInst * k * (v.andAdImp * v.ecpm / 1000 * (1 - v.andPago) + v.andPago * PRECIO * NETO_AND);
  const rvis = v.robVis * k, robux = rvis * v.robPago * v.arppuR * CORTE;
  const rob = robux >= 30000 ? robux * DEVEX : 0;      // por debajo del mínimo DevEx no se cobra nada
  const pc = v.pcCop * k * PRECIO * NETO_PC;
  const web = v.webUsu * k * 0;                        // la web no tiene anuncios pagados ni ventas hoy
  return { andr, rob, pc, web };
}
function corre(meses, N) {
  const out = { andr: [], rob: [], pc: [], web: [], total: [] }; seed = 12345;
  for (let i = 0; i < N; i++) {
    const g = N01(), v = {};                            // g = «qué tan bien cae el juego», común a todo
    for (const k in A) { const vol = /Inst|Usu|Vis|Cop/.test(k); const rho = vol ? 0.7 : 0.4; v[k] = q(A[k], rho * g + Math.sqrt(1 - rho * rho) * N01()); }
    v.andPago = Math.min(v.andPago, .2); v.robPago = Math.min(v.robPago, .2);
    const c = canal(v, meses); let t = 0;
    for (const k of ['andr', 'rob', 'pc', 'web']) { const n = c[k] - FIJO[k]; out[k].push(n); t += n; }
    out.total.push(t);
  }
  return out;
}
const P = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
const res = {};
for (const m of [12, 24]) {
  const o = corre(m, 20000); res[m] = {};
  for (const k in o) res[m][k] = { p10: Math.round(P(o[k], .1)), p50: Math.round(P(o[k], .5)), p90: Math.round(P(o[k], .9)), probPerder: +(o[k].filter(x => x < 0).length / o[k].length).toFixed(2) };
  const horas = m === 12 ? 520 : 1040; res[m].porHora = { p10: +(res[m].total.p10 / horas).toFixed(2), p50: +(res[m].total.p50 / horas).toFixed(2), p90: +(res[m].total.p90 / horas).toFixed(2) };
}
// sensibilidad a 12 meses: cada supuesto a bajo y alto, los demás en medio
const med = {}; for (const k in A) med[k] = A[k][1];
const tot = v => { const c = canal(v, 12); return c.andr + c.rob + c.pc + c.web - 138; };
res.base12 = Math.round(tot(med));
res.sens = Object.keys(A).map(k => { const lo = tot({ ...med, [k]: A[k][0] }), hi = tot({ ...med, [k]: A[k][2] }); return [k, Math.round(lo), Math.round(hi), Math.round(hi - lo)]; }).sort((a, b) => b[3] - a[3]);
console.log(JSON.stringify(res, null, 1));
