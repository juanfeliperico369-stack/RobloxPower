// Bot de la versión 1.0: niveles, anuncio por nivel, decisiones, novela, armario, tienda, saltar misiones y una sala real 2D ↔ 3D.
// Uso: node tools/bot-ruta.js [idioma]   ·   SHOTS=carpeta guarda capturas
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const LANG = process.argv.slice(2).filter(x => x !== 'original')[0] || '', BASE = '/' + (LANG ? LANG + '/' : ''), DIST = path.join(__dirname, '..', 'dist'), SH = process.env.SHOTS;
const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/') || f.endsWith(path.sep)) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': /\.html$/.test(f) ? 'text/html; charset=utf-8' : /\.js$/.test(f) ? 'text/javascript' : 'image/png' }); r.end(d); }); });
const zz = ms => new Promise(r => setTimeout(r, ms)), malos = [];
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = 'http://localhost:' + srv.address().port + BASE;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const nueva = async (tag, vp) => { const c = await b.newContext({ viewport: vp, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', e => malos.push(tag + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/404|favicon/.test(m.text())) malos.push(tag + ' consola: ' + m.text()); }); p.on('dialog', d => d.accept()); return p; };
  const ok = (n, v) => { console.log((v ? '✔ ' : '✘ ') + n); if (!v) malos.push(n); };
  const foto = async (p, n) => { if (SH) await p.screenshot({ path: path.join(SH, n + '.png') }); };
  const crear = async (p, n) => { await p.goto(U + '?qa=1'); await zz(500); await p.click('#cvNew'); await p.fill('#crName', n); await p.click('#crGo'); await zz(400); };
  const calla = async p => { for (let k = 0; k < 60; k++) { const h = await p.evaluate(() => { if (__bdp.dlg) { __bdp.dlgNext(); return 1; } const o = document.getElementById('ov'); if (!o.hidden && o.querySelector('[data-a=close]') ) { __bdp.close(); return 1; } return 0; }); if (!h) break; await zz(30); } };
  const a = await nueva('2D', { width: 390, height: 844 }); await crear(a, 'Ana'); await calla(a);
  await a.evaluate(() => { __bdp.S.niv.x = 0; __bdp.C.xpAdd(__bdp.S, 6000); });
  await a.waitForSelector('[data-a=ruSig]', { timeout: 20000 }).catch(() => { }); await calla(a);
  ok('página de nivel', await a.$('[data-a=ruSig]')); await foto(a, 'nivel');
  if (await a.$('[data-a=ruPon]')) await a.click('[data-a=ruPon]'); await a.click('[data-a=ruSig]'); await zz(300);
  ok('un anuncio de la casa por nivel', await a.$('.ruAd')); await foto(a, 'anuncio'); await a.waitForSelector('[data-a=ruAdOk]', { timeout: 9000 }); await a.click('[data-a=ruAdOk]'); await zz(200); await calla(a);
  /* decisión: misión p2 terminada */
  const dec = await a.evaluate(() => { const S = __bdp.S, C = __bdp.C; S.story.i = C.STI.p2; S.story.seen = 'p2'; S.story.n = 9999; return C.stepDone(S); });
  await a.waitForSelector('[data-a=ruDec]', { timeout: 9000 }).catch(() => { }); ok('aparece la decisión', dec && await a.$('[data-a=ruDec]')); await foto(a, 'decision');
  await a.click('[data-a=ruDec][data-v="1"]'); await zz(700); if (await a.$('[data-a=ruSig]')) { await a.click('[data-a=ruSig]'); await zz(700); } await calla(a); await zz(900); ok('la decisión queda escrita y la historia avanza', await a.evaluate(() => __bdp.S.dec.p2 === 1 && __bdp.S.story.i > __bdp.C.STI.p2));
  for (const t of ['ruta', 'novela', 'armario', 'coop', 'shop', 'mis']) { await a.evaluate(t => __bdp.panel('menu', t), t); await zz(120); await foto(a, 'menu-' + t); if (t === 'armario') for (const c of ['capa', 'tinta', 'mascara', 'golpe', 'marco', 'gorro']) { await a.click('[data-a=ruCat][data-v=' + c + ']'); await zz(50); } await a.evaluate(() => __bdp.close()); }
  await a.evaluate(() => __bdp.panel('menu', 'shop')); await a.click('[data-a=ruTodo]'); await zz(200);
  ok('todo desbloqueado gratis en la web', await a.evaluate(() => __bdp.S.tod === 1 && __bdp.C.COSM.every(c => __bdp.C.cosmOwned(__bdp.S, c.id)))); await a.evaluate(() => __bdp.close());
  await a.evaluate(() => { const S = __bdp.S; __bdp.panel('menu', 'armario'); for (const v of ['gorro:g_corona', 'mascara:m_zorro', 'capa:c_cumbre', 'tinta:t_riso', 'marco:' + __bdp.C.COSM.filter(c => c.cat === 'marco')[0].id]) __bdp.act('ruPon', v); __bdp.close(); });
  await zz(300); await foto(a, 'mundo-vestido'); await a.evaluate(() => { __bdp.panel('menu', 'armario'); __bdp.act('ruPon', 'tinta:'); __bdp.close(); });
  const i0 = await a.evaluate(() => __bdp.S.story.i); await a.evaluate(() => { __bdp.panel('menu', 'mis'); }); await a.click('[data-a=ruSalta]'); await zz(300); if (await a.$('[data-a=ruDec]')) await a.click('[data-a=ruDec][data-v="0"]'); await zz(300); await calla(a);
  ok('saltar misión', await a.evaluate(i => __bdp.S.story.i > i, i0));
  /* sala: anfitriona en 2D, invitado en 3D (otra partida, otro navegador) */
  const c = await nueva('3D', { width: 390, height: 844 }); await crear(c, 'Beto'); await calla(c); await c.evaluate(() => { __bdp.S.niv.v = 100; }); await c.goto(U + '3d/?qa=1'); await zz(900); await c.click('#cvGo'); await zz(500);
  const calla3 = async () => { for (let k = 0; k < 60 && await c.evaluate(() => { if (__bdp3d.dlg) { __bdp3d.dlgNext(); return 1; } return 0; }); k++) await zz(30); }; await calla3();
  await c.evaluate(() => { __bdp3d.quiet = true; if (__bdp3d.pan) __bdp3d.closePan(); });
  await a.evaluate(() => { __bdp.panel('menu', 'coop'); __bdp.act('coInv'); }); await a.waitForFunction(() => __bdp.COOP.x.paso === 'invita', null, { timeout: 9000 }); await foto(a, 'sala-invita');
  const inv = await a.evaluate(() => __bdp.COOP.x.codigo); console.log('  invitación: ' + inv.length + ' letras');
  await c.evaluate(k => { __bdp3d.openPan('coop'); document.getElementById('coIn').value = k; __bdp3d.acts.coUne(); }, inv); await c.waitForFunction(() => __bdp3d.COOP.x.paso === 'responde', null, { timeout: 9000 });
  const res = await c.evaluate(() => __bdp3d.COOP.x.codigo); await a.evaluate(k => { document.getElementById('coIn').value = k; __bdp.act('coAcepta'); }, res);
  await a.waitForFunction(() => Object.keys(__bdp.COOP.x.gente).length === 1, null, { timeout: 15000 }).catch(() => { }); await zz(600);
  ok('sala conectada en los dos lados', await a.evaluate(() => Object.values(__bdp.COOP.x.gente)[0].n === 'Beto') && await c.evaluate(() => Object.values(__bdp3d.COOP.x.gente)[0].n === 'Ana'));
  await a.evaluate(() => { const i = __bdp.C.RETOS.findIndex(r => r.k === 'kill' && !r.type); __bdp.act('coReto', i < 0 ? 0 : i); }); await zz(300);
  const r = await a.evaluate(() => __bdp.COOP.x.reto && __bdp.C.RETOS[__bdp.COOP.x.reto.i]); const g0 = await c.evaluate(() => __bdp3d.S.gemas);
  await c.evaluate(r => { __bdp3d.closePan(); const S = __bdp3d.S; for (let i = 0; i < r.n; i++) __bdp3d.C.ev(S, r.k, { type: r.type || 'eco', st: r.st, n: 1 }); }, r); await a.waitForFunction(() => __bdp.S.cnt.reto === 1, null, { timeout: 60000 }).catch(() => { }); await c.waitForFunction(g => __bdp3d.S.gemas >= g + 10, g0, { timeout: 30000 }).catch(() => { });
  ok('reto cumplido entre los dos y premio para el invitado', await a.evaluate(() => !__bdp.COOP.x.reto && __bdp.S.cnt.reto === 1) && await c.evaluate(g => __bdp3d.S.gemas >= g + 10, g0));
  await a.evaluate(() => __bdp.close()); await zz(300); await foto(c, '3d-sala');
  await c.evaluate(() => { for (const t of ['ruta', 'novela', 'armario', 'tienda', 'coop']) { __bdp3d.openPan(t); } }); await foto(c, '3d-coop'); await c.evaluate(() => __bdp3d.openPan('ruta')); await foto(c, '3d-ruta');
  await a.evaluate(() => __bdp.COOP.salir()); await zz(500); ok('al cerrar la sala, el invitado sigue con su partida', await c.evaluate(() => !__bdp3d.COOP.x.rol));
  await b.close(); srv.close(); console.log(malos.length ? 'FALLOS:\n' + malos.join('\n') : 'RUTA OK'); process.exit(malos.length ? 1 : 0);
})().catch(e => { console.log('ERROR ' + e.message, malos); process.exit(1); });
