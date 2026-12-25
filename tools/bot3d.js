// Bot de QA de la vista 3D (beta): la juega en Chromium con una partida real y comprueba que el 2D la sigue abriendo igual.
// Uso: node tools/bot3d.js [original|anima]   (SHOTS=carpeta para guardar capturas)
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const EDN = process.argv[2] || 'original', LANG = process.argv[3] || '', BASEP = (EDN === 'anima' ? '/anima/' : '/') + (LANG ? LANG + '/' : ''), DIST = path.join(__dirname, '../dist'), SHOTS = process.env.SHOTS || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(DIST)) { r.writeHead(403); r.end(); return; } if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
// espera el tiempo pedido y, además, que el juego haya dibujado 3 cuadros: en equipos sin tarjeta gráfica un cuadro puede tardar más que la espera
let PG = null; const sleep = async ms => { await new Promise(r => setTimeout(r, ms)); if (PG) await PG.evaluate(() => new Promise(ok => { let n = 3; (function f() { n-- ? requestAnimationFrame(f) : ok(); })(); setTimeout(ok, 3000); })).catch(() => { }); };
const until = async (p, f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms * 3) { if (await p.evaluate(f)) return true; await sleep(50); } return false; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, U = 'http://localhost:' + port + BASEP;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], ok = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const p = PG = await ctx.newPage();
  p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console: ' + m.text()); });
  const E = (f, a) => p.evaluate(f, a), check = (c, msg) => { (c ? ok : errs).push(msg); };
  // 1) modo visita: sin partida no se guarda nada
  await p.goto(U + '3d/?qa=1'); await sleep(400);
  check(await E(() => __bdp3d.visita), 'sin partida entra en modo visita');
  await E(() => __bdp3d.start()); await sleep(300); await E(() => __bdp3d.save());
  check(await E(() => localStorage.getItem(__bdp3d.C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : '')) === null), 'el modo visita no escribe partida');
  // 2) partida real creada con el núcleo y abierta en 3D
  await E(() => { const C = __bdp3d.C, s = C.newState({ name: 'Bot3D', origin: 'discipulo', el: 'rayo', now: Date.now() }); s.oro = 5000; localStorage.setItem(C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : ''), C.serialize(s)); });
  await p.reload(); await sleep(400);
  check(!(await E(() => __bdp3d.visita)), 'con partida abre la misma partida');
  await E(() => { __bdp3d.quiet = true; __bdp3d.start(); const S = __bdp3d.S; S.niv.v = 100; __bdp3d.C.DECK.forEach(k => { S.dec[k] = 0; }); [2, 3, 4, 5, 6].forEach(n => { S.tips['acto' + n] = 1; }); }); await sleep(400);
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '3d-dojo-' + EDN + '.png') });
  const px = await E(() => { const c = document.getElementById('cv'), g = c.getContext('webgl'), w = c.width, h = c.height, a = new Uint8Array(4 * 64), s = new Set(); for (let i = 0; i < 64; i++) { g.readPixels((i * 37) % w, (i * 53) % h, 1, 1, g.RGBA, g.UNSIGNED_BYTE, a.subarray(i * 4, i * 4 + 4)); s.add(a.slice(i * 4, i * 4 + 3).join(',')); } return s.size; });
  check(px > 4, 'el mundo se dibuja (' + px + ' colores muestreados)');
  check(await E(() => __bdp3d.draws > 20), 'llamadas de dibujo > 20');
  // caminar de verdad (teclado) y la cámara
  const x0 = await E(() => __bdp3d.PL.x + ',' + __bdp3d.PL.z); await p.keyboard.down('w'); await sleep(700); await p.keyboard.up('w'); await p.keyboard.down('d'); await sleep(300); await p.keyboard.up('d');
  check(x0 !== await E(() => __bdp3d.PL.x + ',' + __bdp3d.PL.z), 'camina con el teclado');
  await p.click('#bZin'); await p.click('#bZin'); await sleep(300); check(await E(() => __bdp3d.CAM.zoom > 0.6), 'la cámara se acerca (＋)');
  // entrenar en el saco: reglas reales de core.js
  await E(() => __bdp3d.tp(-34, 5.6)); await sleep(150);
  check(await E(() => __bdp3d.near && __bdp3d.near.id === 'saco'), 'llega al saco');
  const f0 = await E(() => __bdp3d.S.stats.fue);
  await p.click('#bAct'); for (let i = 0; i < 6; i++) { await sleep(220); await p.click('#bAct'); }
  check(await E(f0 => __bdp3d.S.stats.fue > f0, f0), 'entrenar sube la Fuerza');
  // cascada: meditar
  await E(() => __bdp3d.tp(-46, 9.8)); await sleep(150); const e0 = await E(() => __bdp3d.S.stats.esp);
  await p.click('#bAct'); await sleep(200); await p.click('#bAct'); check(await E(e0 => __bdp3d.S.stats.esp > e0, e0), 'meditar sube el Espíritu');
  // forja: oro y edificio
  await E(() => __bdp3d.tp(38, 3)); await sleep(150);
  const o0 = await E(() => __bdp3d.S.cnt.oroTot); await p.click('#bAct'); await sleep(100);
  check(await E(o0 => __bdp3d.S.cnt.oroTot > o0, o0), 'la mesa da oro');
  await p.click('#bBuy'); await sleep(200); check(await E(() => __bdp3d.S.tyc.pan > 0), 'compra el primer edificio');
  if (SHOTS) { await E(() => { __bdp3d.CAM.tz = 0.1; }); await sleep(600); await p.screenshot({ path: path.join(SHOTS, '3d-forja-' + EDN + '.png') }); }
  // tierras rotas: pelear con Ecos
  await E(() => { __bdp3d.S.stats.fue += 400; __bdp3d.tp(0, 36); }); const k0 = await E(() => __bdp3d.S.cnt.kills);
  check(await until(p, () => __bdp3d.foes.some(f => f.hp > 0), 8000), 'aparecen Ecos');
  for (let i = 0; i < 80 && !(await E(k0 => __bdp3d.S.cnt.kills > k0, k0)); i++) { await E(() => { const f = __bdp3d.foes.find(q => q.hp > 0 && q.t === 'eco'); if (f) __bdp3d.tp(f.x + 1, f.z); }); await p.click('#bHit'); await sleep(120); }
  check(await E(k0 => __bdp3d.S.cnt.kills > k0, k0), 'derrota un Eco con killReward');
  if (SHOTS) { await E(() => { __bdp3d.CAM.tz = 0.9; }); await sleep(600); await p.screenshot({ path: path.join(SHOTS, '3d-tierras-' + EDN + '.png') }); }
  // Huertos: regar y cosechar con la granja real; comprar parcela
  await E(() => { __bdp3d.S.story.i = 10; __bdp3d.S.en = 100; __bdp3d.tp(34, -30); }); await sleep(150);
  check(await E(() => __bdp3d.near && __bdp3d.near.id === 'huerto'), 'llega a los Huertos');
  const w0 = await E(() => __bdp3d.S.farm.p[0]); await p.click('#bAct'); await sleep(80);
  check(await E(w0 => __bdp3d.S.farm.p[0] > w0, w0), 'regar hace crecer la parcela');
  await E(() => { __bdp3d.S.farm.p[0] = 1; }); const h0 = await E(() => __bdp3d.S.cnt.harvest); await p.click('#bAct'); await sleep(80);
  check(await E(h0 => __bdp3d.S.cnt.harvest > h0, h0), 'cosechar con farmHarvest');
  await E(() => { __bdp3d.S.oro += 5000; }); await p.click('#bBuy'); await sleep(80); check(await E(() => __bdp3d.S.farm.p.length === 2), 'compra una parcela');
  // Bosque: cofre a la bolsa, salir con vida = se cobra; una Sombra la tumba
  await E(() => __bdp3d.tp(28, 34.8)); await sleep(200);
  check(await E(() => __bdp3d.near && __bdp3d.near.k === 'cofre'), 'llega a un cofre del Bosque');
  const c0 = await E(() => __bdp3d.S.cnt.chest); await p.click('#bAct'); await sleep(80);
  check(await E(() => __bdp3d.bag.n === 1), 'el cofre va a la bolsa (aún no es tuyo)');
  await E(() => __bdp3d.tp(18, 40)); await sleep(300);
  check(await E(c0 => __bdp3d.S.cnt.chest === c0 + 1 && __bdp3d.bag.n === 0, c0), 'al salir con vida se cobra con bankBag');
  check(await E(() => __bdp3d.ct[0] > 0), 'el cofre abierto espera antes de llenarse');
  await E(() => __bdp3d.tp(34, 36)); check(await until(p, () => __bdp3d.foes.some(f => f.t === 'sombra' && f.hp > 0), 25000), 'aparecen Sombras en el Bosque');
  if (SHOTS) { await E(() => { __bdp3d.CAM.tz = 0.5; }); await sleep(900); await p.screenshot({ path: path.join(SHOTS, '3d-bosque-' + EDN + '.png') }); }
  // Ánima: una zona cerrada por la historia no deja entrar (se camina de verdad hacia ella)
  if (EDN === 'anima') {
    await E(() => { const S = __bdp3d.S; S.story.i = 0; S.zone = 'dojo'; __bdp3d.CAM.yaw = 0; __bdp3d.tp(-30, -18); });
    await p.keyboard.down('w'); await sleep(2500); await p.keyboard.up('w');
    check(await E(() => Math.hypot(__bdp3d.PL.x + 32, __bdp3d.PL.z + 32) > 10), 'Ánima: la Villa cerrada por la historia no deja entrar');
  }
  // Historia y Crónicas en 3D: las mismas reglas del 2D, con diálogos y paneles reales
  const flush = async () => { for (let i = 0; i < 40 && await E(() => !!__bdp3d.dlg); i++) { await p.click('#dlg .dp'); await sleep(40); } };
  const tk = await E(() => { const C = __bdp3d.C, S = __bdp3d.S, W = __bdp3d.W; for (let i = 0; i < C.STORY.length; i++) { S.story.i = i; const o = C.stepObj(S); if (o && o.k === 'talk') { const k = C.who(S, o.who), e = W.ESTACIONES.find(q => q.npc === k); if (e) { S.story.n = 0; S.story.seen = C.STORY[i].id; __bdp3d.tp(e.x, e.z + 0.8); __bdp3d.quiet = false; return [i, k]; } } } return null; });
  check(!!tk, 'hay una misión de hablar con un NPC del mundo 3D'); await sleep(150);
  if (tk) { await p.click('#bAct'); await sleep(100); check(await E(() => !!__bdp3d.dlg), 'Historia: el diálogo en viñeta se abre (' + tk[1] + ')'); await flush(); await sleep(700); await flush(); check(await E(i => __bdp3d.S.story.i > i, tk[0]), 'Historia: hablar con ' + tk[1] + ' completa la misión'); }
  if (EDN === 'anima') { await E(() => { const C = __bdp3d.C, S = __bdp3d.S; __bdp3d.closePan(); delete S.tips.acto3; S.story.i = C.STORY.findIndex(x => x.act === 3); S.story.seen = C.STORY[S.story.i].id; }); check(await until(p, () => __bdp3d.pan === 'acto', 3000), 'Ánima: las viñetas del acto se abren en 3D'); await E(() => __bdp3d.closePan()); }
  await E(() => { const S = __bdp3d.S; [2, 3, 4, 5, 6].forEach(n => { S.tips['acto' + n] = 1; }); });
  await E(() => { const C = __bdp3d.C, S = __bdp3d.S; S.story.i = C.STORY.length - 1; S.story.seen = C.STORY[S.story.i].id; S.ending = 'compartir'; __bdp3d.crw = 0; __bdp3d.closePan(); });
  check(await until(p, () => !!__bdp3d.dlg, 3000), 'Crónicas: nace una crónica con su diálogo'); await flush();
  check(await E(() => !!__bdp3d.S.cron.cur && !document.getElementById('qc').hidden), 'Crónicas: la tarjeta de misión la muestra');
  for (let i = 0; i < 60 && await E(() => __bdp3d.pan !== 'cronFin'); i++) { await E(() => { const u = __bdp3d.S.cron.cur; if (u) u.n = 9999; }); await sleep(700); await flush(); }
  if (!(await E(() => __bdp3d.pan === 'cronFin'))) console.log('  estado: ' + await E(() => JSON.stringify({ pan: __bdp3d.pan, dlg: !!__bdp3d.dlg, quiet: __bdp3d.quiet, cur: __bdp3d.S.cron.cur, tr: !!__bdp3d.tr, i: __bdp3d.S.story.i, fps: __bdp3d.fps })));
  check(await E(() => __bdp3d.pan === 'cronFin'), 'Crónicas: tres capítulos y la decisión final');
  await p.click('#pc .opt'); await sleep(100); check(await E(() => __bdp3d.pan === 'cronRes' && __bdp3d.S.cron.an.length === 1), 'Crónicas: la decisión queda en los Anales');
  await p.click("#pc [data-a=cronOk]"); await E(() => { __bdp3d.quiet = true; });
  await p.click('#bMenu'); await sleep(100); check(await E(() => __bdp3d.pan === 'mision'), 'el menú abre la misión');
  await p.click('#pc [data-v=armario]'); await E(() => { __bdp3d.S.gemas = 500; __bdp3d.openPan('armario'); });
  await p.click('#pc [data-a=ruGem]'); await sleep(80); check(await E(() => !!(__bdp3d.S.vis.gorro || __bdp3d.S.vis.aura || __bdp3d.S.vis.rastro)), 'Armario: comprar un cosmético lo pone en el avatar');
  if (SHOTS) { await p.screenshot({ path: path.join(SHOTS, '3d-armario-' + EDN + '.png') }); }
  await p.keyboard.press('Escape'); check(await E(() => !__bdp3d.pan), 'Esc cierra el menú');
  // Pesca en la fuente (fishRoll/fishCatch) y cocina en el horno (cookRound), con los controles reales
  await E(() => { __bdp3d.quiet = true; __bdp3d.tp(0, 6.0); }); await sleep(150);
  check(await E(() => __bdp3d.near && __bdp3d.near.k === 'pesca'), 'llega a la fuente para pescar');
  const fc0 = await E(() => Object.values(__bdp3d.S.fish || {}).reduce((a, b) => a + b, 0));
  for (let tries = 0; tries < 8 && await E(fc0 => Object.values(__bdp3d.S.fish || {}).reduce((a, b) => a + b, 0) === fc0, fc0); tries++) {
    await p.keyboard.down('e'); await sleep(60); await p.keyboard.up('e');
    if (!(await until(p, () => __bdp3d.pz && __bdp3d.pz.ph === 'bite', 20000))) continue;
    await p.keyboard.down('e'); await sleep(40); await p.keyboard.up('e');
    for (let i = 0; i < 400 && await E(() => __bdp3d.pz && __bdp3d.pz.ph === 'reel'); i++) { const up = await E(() => __bdp3d.pz.fy < __bdp3d.pz.zy); if (up) await p.keyboard.down('e'); else await p.keyboard.up('e'); await sleep(30); }
    await p.keyboard.up('e');
  }
  check(await E(fc0 => Object.values(__bdp3d.S.fish || {}).reduce((a, b) => a + b, 0) > fc0, fc0), 'pesca un pez (lanzar, pique y mantener)');
  await E(() => __bdp3d.tp(30, 6.4)); await sleep(150); check(await E(() => __bdp3d.near && __bdp3d.near.k === 'cocina'), 'llega al horno');
  const ck0 = await E(() => __bdp3d.S.cnt.cook || 0); await p.click('#bAct'); await p.click('#pc [data-a=ckGo]');
  for (let r = 0; r < 2; r++) {
    await until(p, () => __bdp3d.ck && __bdp3d.ck.ph === 'input', 6000);
    const seq = await E(() => __bdp3d.ck.seq.slice()); for (const v of seq) await p.click('#pc [data-a=ck][data-v="' + v + '"]');
    if (r === 0) await p.click('#pc [data-a=ckGo]');
  }
  check(await E(ck0 => (__bdp3d.S.cnt.cook || 0) === ck0 + 2, ck0), 'cocina dos recetas (cookRound)');
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '3d-cocina-' + EDN + '.png') });
  await p.click('#pc [data-a=ckFin]');
  await E(() => __bdp3d.tp(34.8, -5.6)); await sleep(150); const y0 = await E(() => __bdp3d.S.cnt.oroTot); await p.click('#bAct');
  check(await E(y0 => __bdp3d.near && __bdp3d.near.k === 'yunque' && __bdp3d.S.cnt.oroTot > y0, y0), 'el yunque da oro');
  // Equipo (Ren), forja (Tobías), tablón y tienda en 3D
  await E(() => { __bdp3d.S.oro += 1e6; __bdp3d.S.chispas += 50; __bdp3d.tp(-42, 0.2); }); await sleep(150);
  await p.click('#bAct'); await flush(); check(await E(() => __bdp3d.pan === 'gear'), 'Ren abre el equipo');
  const g0 = await E(() => __bdp3d.S.gear.fue); await p.click('#pc [data-a=gear][data-v=fue]'); check(await E(g0 => __bdp3d.S.gear.fue === g0 + 1, g0), 'compra equipo (buyGear)');
  await p.click('#pc [data-a=close]'); await E(() => __bdp3d.tp(33, -1.2)); await sleep(150);
  await p.click('#bAct'); await flush(); check(await E(() => __bdp3d.pan === 'forge'), 'Tobías abre la forja');
  const t0b = await E(() => __bdp3d.S.brz[0].t); await p.click('#pc [data-a=up]'); check(await E(t0b => __bdp3d.S.brz[0].t === t0b + 1, t0b), 'mejora un brazalete (forgeUp)');
  await p.click('#pc [data-a=close]'); await p.click('#bMenu'); await p.click('#pc [data-v=tablon]');
  check(await E(() => __bdp3d.pan === 'tablon' && document.querySelectorAll('#pc [data-a=claim], #pc .tag').length === 3), 'el tablón muestra las 3 misiones del día');
  await p.click('#pc [data-v=tienda]'); const gm = await E(() => { __bdp3d.S.gemas = 100; __bdp3d.openPan('tienda'); return __bdp3d.S.gemas; });
  await p.click('#pc [data-a=shop][data-v=caja]'); check(await E(gm => __bdp3d.S.gemas < gm, gm), 'compra en la tienda (shopBuy)');
  await p.click('#pc [data-v=rank]'); check(await E(() => __bdp3d.pan === 'rank' && !!document.querySelector('#pc .it.yo')), 'el ranking muestra tu puesto');
  await E(() => __bdp3d.closePan());
  // Vida en 3D: secundaria del gato, clan, granja y casa con mascota
  await E(() => { const S = __bdp3d.S; if (!S.side.gato) S.side.gato = { s: 1, n: 0 }; __bdp3d.tp(-9.2, -10.4); }); await sleep(150); await p.click('#bAct');
  check(await E(() => __bdp3d.S.side.gato.n >= 1), 'encuentra al gato de Pip (secundaria)');
  await E(() => __bdp3d.tp(5.8, 8.5)); await sleep(150); await p.click('#bAct'); await flush(); check(await E(() => __bdp3d.S.side.gato.s === 2), 'Pip cierra la secundaria');
  await E(() => { __bdp3d.closePan(); __bdp3d.tp(-8.2, 0.5); }); await sleep(150); await p.click('#bAct'); await flush();
  check(await E(() => __bdp3d.pan === 'clan'), 'Capitana Sol abre los clanes'); await p.click('#pc [data-a=clanJoin]'); check(await E(() => !!__bdp3d.S.clan.id), 'se une a un clan (clanJoin)');
  await E(() => { __bdp3d.closePan(); __bdp3d.tp(42.3, -24.5); }); await sleep(150); await p.click('#bAct'); await flush();
  const fp = await E(() => __bdp3d.S.farm.p.length); check(await E(() => __bdp3d.pan === 'granja'), 'la Abuela Rosa abre la granja'); await p.click('#pc [data-a=farm][data-v=plot]'); check(await E(n => __bdp3d.S.farm.p.length === n + 1, fp), 'compra una parcela (farmBuy)');
  await E(() => { __bdp3d.closePan(); __bdp3d.tp(-33, -28.2); }); await sleep(150); await p.click('#bAct');
  check(await E(() => __bdp3d.pan === 'casa'), 'entra a la casa'); const cf = await E(() => __bdp3d.C.comfort(__bdp3d.S)); await p.click('#pc [data-a=furn]'); check(await E(c => __bdp3d.C.comfort(__bdp3d.S) > c, cf), 'compra un mueble (furnBuy)');
  await p.click('#pc [data-a=look][data-v="skin:2"]'); check(await E(() => __bdp3d.S.look.skin === 2), 'cambia su aspecto (setLook)');
  await E(() => { __bdp3d.S.side.gato.s = 2; __bdp3d.openPan('casa'); }); const pb = await p.$('#pc [data-a=pet][data-v=gato]'); if (pb) { await pb.click(); check(await E(() => __bdp3d.S.pet === 'gato'), 'lleva la mascota ganada (setPet)'); }
  await E(() => __bdp3d.closePan());
  check(await E(() => { const m = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('bdp.med')))); return m.v === 1 && m.via['3d'] === 1 && m.p.personaje === 0 && !/[a-zA-Z]{3,}@/.test(JSON.stringify(m)); }), 'medición local de la beta, sin datos personales');
  // Torneo en 3D: la Noche, el Cerco y los duelos, con applyTour real
  await E(() => { const S = __bdp3d.S; S.stats.fue += 3000; S.stats.tec += 3000; S.stats.esp += 3000; __bdp3d.tp(0, -33.5); });
  await sleep(150); await p.click('#bAct'); await flush(); check(await E(() => __bdp3d.pan === 'tour'), 'el Heraldo abre el Torneo');
  const t0 = await E(() => __bdp3d.S.cnt.tours);
  await p.click('#pc [data-a=tourGo]'); await p.click('#pc [data-a=cineOk]');
  check(await until(p, () => __bdp3d.tr && __bdp3d.tr.sh.length > 0, 9000), 'la Noche: aparecen Sombras y cae la oscuridad');
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, '3d-noche-' + EDN + '.png') });
  await E(() => { __bdp3d.tr.t = __bdp3d.tr.L.night - 0.3; }); check(await until(p, () => __bdp3d.pan === 'cine', 3000), 'sobrevive la Noche: top 32');
  await p.click('#pc [data-a=cineOk]'); check(await until(p, () => __bdp3d.tr.ph === 'cerco' && __bdp3d.tr.out >= 67, 3000), 'el Cerco empieza con 32');
  await E(() => { __bdp3d.tr.ct = 59.7; }); check(await until(p, () => __bdp3d.pan === 'strat', 3000), 'pasa el Cerco: duelos');
  for (let r = 0; r < 6 && await E(() => __bdp3d.pan === 'strat'); r++) {
    await p.click('#pc [data-a=strat]');
    for (let i = 0; i < 160 && await E(() => __bdp3d.tr && __bdp3d.tr.ph === 'duel' && __bdp3d.tr.go); i++) { await E(() => { const f = __bdp3d.tr.opp; if (__bdp3d.tr.cd <= 0) { __bdp3d.tp(f.x - 1, f.z); __bdp3d.hit(); } }); await sleep(90); }
  }
  check(await until(p, () => __bdp3d.pan === 'tres', 3000), 'el torneo termina con resultados');
  check(await E(t0 => __bdp3d.S.cnt.tours === t0 + 1 && !__bdp3d.S.pend, t0), 'applyTour registra el torneo (puesto ' + await E(() => __bdp3d.S.tours[0] && __bdp3d.S.tours[0].r) + ')');
  await p.click('#pc [data-a=resOk]'); await flush(); await E(() => __bdp3d.closePan());
  check(await E(() => !__bdp3d.tr || !__bdp3d.tr.ph), 'vuelve al Coliseo');
  // NPC
  // guardar y abrir en 2D
  await E(() => __bdp3d.save()); const pw = await E(() => __bdp3d.C.poder(__bdp3d.S));
  const valid = await E(() => { const C = __bdp3d.C, raw = localStorage.getItem(C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : '')), s = C.deserialize(raw); return !!s && C.serialize(C.migrate(JSON.parse(raw))) === C.serialize(s); });
  check(valid, 'la partida guardada pasa migrate() sin cambios');
  await p.goto(U + '?qa=1'); await sleep(700);
  const pw2 = await E(() => { const C = __bdp.C, raw = localStorage.getItem(C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : '')); return C.poder(C.deserialize(raw)); });
  check(pw2 === pw, 'el 2D abre la misma partida (poder ' + pw + ')');
  check(await p.$('#cv3d') !== null, 'la portada 2D enlaza al 3D');
  // sin conexión: el service worker de la edición guarda también la vista 3D
  await p.goto(U + '?qa=1'); await p.evaluate(() => navigator.serviceWorker.ready); await sleep(600);
  await p.goto(U + '3d/?qa=1'); await sleep(400); await ctx.setOffline(true);
  await p.goto(U + '3d/'); const off3d = await E(() => !!document.getElementById('cv') && !!window.BDP); await ctx.setOffline(false);
  check(off3d, 'la vista 3D abre sin conexión (PWA)');
  // CPU 4× más lenta (celular modesto)
  await p.goto(U + '3d/?qa=1'); await sleep(300); await E(() => __bdp3d.start());
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await sleep(4500);
  await sleep(4000); const [fps, q] = await E(() => [__bdp3d.fps, __bdp3d.qual]); ok.push('CPU 4× y sin tarjeta gráfica: ' + fps.toFixed(0) + ' fps reales, calidad ' + q);
  await b.close(); srv.close();
  ok.forEach(m => console.log('  ✓ ' + m)); errs.forEach(m => console.error('  ✗ ' + m));
  console.log(errs.length ? 'BOT3D ' + EDN + ': ' + errs.length + ' problema(s)' : 'BOT3D ' + EDN + ' OK · ' + ok.length + ' comprobaciones');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
