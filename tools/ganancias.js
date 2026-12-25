// Simulación de ganancias (Monte Carlo, 24 meses) de TODOS los canales: apps gratis (anuncio por nivel + compras), web, Versión de Pago y Roblox.
// Uso: node tools/ganancias.js [corridas=3000]. Son SUPUESTOS a la vista, no promesas: cámbialos arriba y vuelve a correr.
'use strict';
const RUNS = +process.argv[2] || 3000, MES = 24, MK = require('./mercado');
const f = n => Math.round(n).toLocaleString('es-CO'), pct = (a, x) => a.slice().sort((u, v) => u - v)[Math.floor(x * (a.length - 1))];
const lnv = (R, m, sd) => m * Math.exp(Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R()) * sd - sd * sd / 2);
// inst = instalaciones nuevas al mes (apps) · crece = crecimiento mensual el primer año · ecpm = USD por 1.000 anuncios (contenido infantil, sin personalizar)
// compl / cos / prop = de cada 100 instalaciones, cuántas compran la versión completa / piezas sueltas (gasto medio 1,6 USD) / propina
// web = visitas nuevas al mes · dona = donantes por cada 1.000 visitas (5 USD de media) · pago = copias de 2,99 el primer año, sumando tiendas · rbx = escenario de tools/mercado.js
const ESC = {
  conservador: { inst: 150, crece: .04, d1: .18, d30: .005, ecpm: 1.0, compl: .4, cos: .3, prop: .05, web: 200, dona: .5, pago: 80, rbx: 'conservador', gasto: 0 },
  base: { inst: 1500, crece: .10, d1: .24, d30: .012, ecpm: 1.8, compl: .9, cos: .7, prop: .1, web: 1200, dona: 1, pago: 500, rbx: 'base', gasto: 60 },
  optimista: { inst: 15000, crece: .15, d1: .32, d30: .035, ecpm: 3.0, compl: 1.6, cos: 1.4, prop: .15, web: 10000, dona: 1.5, pago: 6000, rbx: 'optimista', gasto: 400 }
};
const NETO = { app: .85, cola: 1.35, tienda: .55 }; // app: tras 15 % de comisión · tienda: tras 30 %, devoluciones, impuestos y precios regionales · cola: segundo año vende un 35 % más
const FIJOS = 25 + 99 * 2 + 100 * 2 * 2 + 12 * 2;        // Google Play (una vez) + Apple (2 años) + Steam y Epic por 2 ediciones + dominio (2 años)
function anuncios(d1, d30) { const b = Math.log(d1 / d30) / Math.log(30); let dias = 0; for (let t = 1; t <= 180; t++) dias += d1 * Math.pow(t, -b); return Math.min(100, 4 + 3 * dias); } // 4 niveles el primer día y 3 por cada día que vuelve
function corrida(p, R) {
  const o = { anuncios: 0, compras: 0, web: 0, pago: 0, roblox: 0 }, inst = lnv(R, p.inst, .6), web = lnv(R, p.web, .6), ec = lnv(R, p.ecpm, .4), co = lnv(R, 1, .4), av = anuncios(Math.min(.6, lnv(R, p.d1, .2)), lnv(R, p.d30, .3));
  for (let m = 0; m < MES; m++) {
    const g = Math.pow(1 + p.crece, Math.min(m, 12)) * Math.pow(.95, Math.max(0, m - 12)), n = inst * g;
    o.anuncios += n * av * ec / 1000; o.compras += n * co * (p.compl * 2.99 + p.cos * 1.6 + p.prop * .99) / 100 * NETO.app; o.web += web * g * p.dona / 1000 * 5 * .9;
  }
  o.pago = lnv(R, p.pago, .8) * 2.99 * NETO.tienda * NETO.cola; o.roblox = Math.max(0, MK.corrida(Object.assign({}, MK.ESC[p.rbx], { ads: 0 }), R).usd); o.av = av;
  o.neto = o.anuncios + o.compras + o.web + o.pago + o.roblox - FIJOS - p.gasto * MES; return o;
}
const M = [];
for (const [k, p] of Object.entries(ESC)) { const R = MK.rng(77 + k.length), rs = Array.from({ length: RUNS }, () => corrida(p, R)); M.push([k, x => rs.map(r => r[x])]); }
console.log('Simulación de ganancias · ' + f(RUNS) + ' corridas × ' + MES + ' meses · USD · costos fijos ' + f(FIJOS) + ' USD en 2 años\n');
console.log('| Canal (mediana, 24 meses) | ' + M.map(x => x[0]).join(' | ') + ' |\n|---|' + M.map(() => '---:|').join(''));
for (const [k, n] of [['anuncios', 'Anuncios en Android y iOS (uno por nivel)'], ['compras', 'Compras en Android y iOS (completa, piezas, propina)'], ['web', 'Donaciones en la web'], ['pago', 'Versión de Pago (Steam, Epic, Microsoft, Amazon)'], ['roblox', 'Roblox']]) console.log('| ' + n + ' | ' + M.map(x => f(pct(x[1](k), .5))).join(' | ') + ' |');
console.log('| **Queda en 24 meses, después de costos** | ' + M.map(x => '**' + f(pct(x[1]('neto'), .5)) + '**').join(' | ') + ' |');
console.log('| Rango probable (de P10 a P90) | ' + M.map(x => f(pct(x[1]('neto'), .1)) + ' a ' + f(pct(x[1]('neto'), .9))).join(' | ') + ' |');
console.log('| Anuncios que ve cada jugador en total | ' + M.map(x => f(pct(x[1]('av'), .5))).join(' | ') + ' |');
console.log('| Probabilidad de perder dinero | ' + M.map(x => { const n = x[1]('neto'); return Math.round(n.filter(v => v < 0).length / n.length * 100) + ' %'; }).join(' | ') + ' |');
module.exports = { ESC, corrida };
