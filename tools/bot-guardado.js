// Prueba lo que puede costar una partida: cerrar a mitad del torneo, datos dañados, dos pestañas, memoria llena y archivo alterado.
// Y lo nuevo del 3D: calidades de luz, poder, esquiva, hora del mundo y minimapa.   Uso: node tools/bot-guardado.js   ·   SHOTS=carpeta
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '..', 'dist'), SH = process.env.SHOTS, malos = [], zz = ms => new Promise(r => setTimeout(r, ms));
const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': /\.html$/.test(f) ? 'text/html' : /\.js$/.test(f) ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
const ok = (v, n, x) => { console.log((v ? '✔ ' : '✘ ') + n + (v || x === undefined ? '' : ' · ' + JSON.stringify(x))); if (!v) malos.push(n); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const cx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const pag = async () => { const p = await cx.newPage(); p.on('pageerror', e => malos.push('error: ' + e.message)); p.on('dialog', d => d.accept()); return p; };
  const foto = (p, n) => SH ? p.screenshot({ path: path.join(SH, n + '.png') }) : 0, dice = (p, re) => p.evaluate(r => new RegExp(r).test(document.body.innerText), re);
  const crear = async (p, n) => { await p.goto(U + '?qa=1'); await zz(400); await p.click('#cvNew'); await p.fill('#crName', n); await p.click('#crGo'); await zz(400); };
  let p = await pag();
  /* nombres */
  await p.goto(U + '?qa=1'); await zz(400); await p.click('#cvNew'); await p.click('#crGo'); await zz(200); ok(await dice(p, 'Escribe tu nombre para empezar'), 'sin nombre: lo dice sin acusar a nadie');
  await p.fill('#crName', 'h i t l e r'); await p.click('#crGo'); await zz(200); ok(await dice(p, 'no está permitido'), 'nombre ofensivo con espacios: no pasa'); await foto(p, 'crear');
  await p.fill('#crName', 'Maricarmen'); await p.click('#crGo'); await zz(500); ok(await p.evaluate(() => __bdp.S && __bdp.S.name) === 'Maricarmen', '«Maricarmen» sí pasa');
  /* cerrar a mitad del torneo */
  await p.evaluate(() => { const S = __bdp.S; S.stats.fue = 300; S.stats.tec = 300; __bdp.C.setPend(S, 100); __bdp.save(); }); const p0 = await p.evaluate(() => __bdp.C.poder(__bdp.S));
  await p.goto(U + '?qa=1'); await zz(400); await p.click('#cvCont'); await zz(500);
  let r = await p.evaluate(() => ({ p: __bdp.C.poder(__bdp.S), pend: __bdp.S.pend, n: __bdp.S.cnt.tours })); ok(r.p >= p0 && !r.pend && r.n === 0, 'cerrar en la Noche anula el torneo sin quitar poder (2D)', r); ok(await dice(p, 'quedó anulado'), 'y se le explica al jugador');
  await p.evaluate(() => { __bdp.C.setPend(__bdp.S, 100); __bdp.save(); }); await p.goto(U + '3d/?qa=1'); await zz(600);
  r = await p.evaluate(() => ({ p: __bdp3d.C.poder(__bdp3d.S), pend: __bdp3d.S.pend })); ok(r.p >= p0 && !r.pend, 'lo mismo en 3D', r);
  /* dos pestañas */
  await p.goto(U + '?qa=1'); await zz(400); await p.click('#cvCont'); await zz(400); const q = await pag(); await q.goto(U + '?qa=1'); await zz(400); await q.click('#cvCont'); await zz(400);
  ok(await p.$('#cedida'), 'al abrir otra pestaña, la primera avisa y se pausa'); await foto(p, 'dos-pestanas');
  await q.evaluate(() => { __bdp.S.oro = 5000; __bdp.save(); }); await p.evaluate(() => { __bdp.S.oro = 1; __bdp.save(); }); ok(await q.evaluate(() => __bdp.C.deserialize(localStorage.getItem(__bdp.C.SAVE_KEY)).oro) >= 5000, 'la pestaña pausada ya no pisa la partida');
  await p.click('#cedida button'); await zz(600); await p.click('#cvCont'); await zz(400); ok(await p.evaluate(() => __bdp.S.oro) >= 5000 && await q.$('#cedida'), '«Seguir aquí» retoma lo último guardado'); await q.close();
  /* memoria llena */
  await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); }; __bdp.save(); }); await zz(150); ok(await dice(p, 'No se pudo guardar'), 'si no se puede guardar, avisa y propone exportar');
  /* importar un archivo alterado */
  await p.goto(U + '?qa=1'); await zz(400); const txt = await p.evaluate(() => { const o = JSON.parse(localStorage.getItem(BDP.SAVE_KEY)); o.name = 'Copia'; o.compras = { completo: 1, cos_c_cumbre: 1 }; o.cos.c_cumbre = 1; return JSON.stringify(o); });
  await p.setInputFiles('#fileIn', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(txt) }); await zz(900);
  r = await p.evaluate(() => { const s = BDP.deserialize(localStorage.getItem(BDP.SAVE_KEY)); return { n: s.name, c: s.compras, cos: s.cos.c_cumbre }; }); ok(r.n === 'Copia' && !r.c.completo && !r.cos, 'importar trae la partida, nunca las compras', r);
  await p.setInputFiles('#fileIn', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"roto":') }); await zz(300); ok(await dice(p, 'Archivo no válido'), 'archivo roto: no toca nada');
  /* partida dañada */
  await p.goto(U + 'oficial/'); await p.evaluate(() => { localStorage.setItem('brz', ''); for (const k of Object.keys(localStorage)) if (/"stats"/.test(localStorage.getItem(k))) localStorage.setItem(k, localStorage.getItem(k).slice(0, 700)); });
  await p.goto(U + '3d/?qa=1'); await zz(500); ok(await dice(p, 'tiene un daño'), 'partida dañada: el 3D avisa'); await p.goto(U + '?qa=1'); await zz(400); ok(await dice(p, 'No se borró'), 'partida dañada: la portada avisa'); await foto(p, 'danada');
  const [des] = await Promise.all([p.waitForEvent('download'), p.click('#cvDan')]); ok(fs.statSync(await des.path()).size >= 690, 'y deja descargar la copia');
  await crear(p, 'Nueva'); ok(await p.evaluate(() => (localStorage.getItem('bdp.danada') || '').length >= 690 && __bdp.S.name === 'Nueva'), 'empezar otra no borra la copia');
  /* menú por etapas */
  await p.evaluate(() => { if (__bdp.dlg) for (let i = 0; i < 9; i++) __bdp.dlgNext(); __bdp.panel('menu', 'perfil'); }); await zz(150); const n1 = await p.$$eval('.tabs [data-a=tab]', x => x.length); await foto(p, 'menu-inicio');
  await p.evaluate(() => { __bdp.S.story.i = 12; __bdp.S.niv.l = 9; __bdp.panel('menu', 'perfil'); }); await zz(100); const n2 = await p.$$eval('.tabs [data-a=tab]', x => x.length); ok(n1 <= 6 && n2 >= 15, 'el menú crece con la historia (' + n1 + ' → ' + n2 + ')');
  await p.evaluate(() => { __bdp.S.niv.v = 100; __bdp.S.cfg.dif = 1; for (let i = 0; i < 20; i++) if (__bdp.dlg) __bdp.dlgNext(); __bdp.close(); __bdp.save(); });
  /* 3D nuevo */
  await p.goto(U + '3d/?qa=1'); await zz(500); await p.evaluate(() => { __bdp3d.start(); __bdp3d.quiet = true; while (__bdp3d.dlg) __bdp3d.dlgNext(); if (__bdp3d.pan) __bdp3d.closePan(); });
  for (const lv of [1, 2]) for (const h of ['dia', 'noche']) { r = await p.evaluate(([l, h2]) => { __bdp3d.openPan('ajus'); __bdp3d.acts.grafQ(String(l)); __bdp3d.acts.grafH(h2); __bdp3d.closePan(); return 1; }, [lv, h]); await zz(1500); r = await p.evaluate(() => { const c = document.getElementById('cv'), g = c.getContext('webgl'); return { lux: typeof __bdp3d.lux === 'function' ? __bdp3d.lux() : __bdp3d.lux, e: g ? g.getError() : 0 }; }); ok(r.lux === lv && r.e === 0, 'luz ' + lv + ' de ' + h + ' sin errores de WebGL', r); await foto(p, 'luz' + lv + '-' + h); }
  ok(await p.evaluate(() => { const g = document.getElementById('map3').getContext('2d'); return g.getImageData(88, 88, 1, 1).data[3] > 0; }), 'el minimapa se dibuja');
  await p.evaluate(() => { __bdp3d.openPan('ajus'); }); await zz(300); await foto(p, 'ajustes3d'); await p.evaluate(() => { __bdp3d.acts.grafQ('0'); __bdp3d.closePan(); });
  r = await p.evaluate(async () => { const Z = ms => new Promise(f => setTimeout(f, ms)), S = __bdp3d.S; S.en = 100; S.aura = 100; __bdp3d.esquiva(); const h0 = __bdp3d.PL.hp; __bdp3d.herido(20); const h1 = __bdp3d.PL.hp; for (let i = 0; i < 60 && __bdp3d.PL.hp >= h1; i++) { await Z(250); __bdp3d.herido(20); } /* el reloj del juego va más lento en máquinas lentas */ return { h0, h1, h2: __bdp3d.PL.hp }; }); ok(r.h0 === r.h1 && r.h2 < r.h1, 'la esquiva protege un instante y luego no', r);
  await b.close(); srv.close(); console.log(malos.length ? 'GUARDADO: ' + malos.length + ' problema(s): ' + malos.join(' | ') : 'GUARDADO OK'); process.exit(malos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
