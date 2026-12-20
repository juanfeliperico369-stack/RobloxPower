// Bot de QA de la vista 3D (beta): la juega en Chromium con una partida real y comprueba que el 2D la sigue abriendo igual.
// Uso: node tools/bot3d.js [original|anima]   (SHOTS=carpeta para guardar capturas)
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const EDN = process.argv[2] || 'original', BASEP = EDN === 'anima' ? '/anima/' : '/', DIST = path.join(__dirname, '../dist'), SHOTS = process.env.SHOTS || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(DIST)) { r.writeHead(403); r.end(); return; } if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (p, f, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(f)) return true; await sleep(50); } return false; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, U = 'http://localhost:' + port + BASEP;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], ok = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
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
  await E(() => __bdp3d.start()); await sleep(400);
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
  for (let i = 0; i < 80 && !(await E(k0 => __bdp3d.S.cnt.kills > k0, k0)); i++) { await E(() => { const f = __bdp3d.foes.find(q => q.hp > 0); if (f) __bdp3d.tp(f.x + 1, f.z); }); await p.click('#bHit'); await sleep(120); }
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
  await E(() => __bdp3d.tp(34, 36)); check(await until(p, () => __bdp3d.foes.some(f => f.t === 'sombra' && f.hp > 0), 12000), 'aparecen Sombras en el Bosque');
  if (SHOTS) { await E(() => { __bdp3d.CAM.tz = 0.5; }); await sleep(900); await p.screenshot({ path: path.join(SHOTS, '3d-bosque-' + EDN + '.png') }); }
  // Ánima: una zona cerrada por la historia no deja entrar (se camina de verdad hacia ella)
  if (EDN === 'anima') {
    await E(() => { const S = __bdp3d.S; S.story.i = 0; S.zone = 'dojo'; __bdp3d.CAM.yaw = 0; __bdp3d.tp(-30, -18); });
    await p.keyboard.down('w'); await sleep(2500); await p.keyboard.up('w');
    check(await E(() => Math.hypot(__bdp3d.PL.x + 32, __bdp3d.PL.z + 32) > 10), 'Ánima: la Villa cerrada por la historia no deja entrar');
  }
  // NPC
  await E(() => __bdp3d.tp(0, -33.5)); await sleep(150); await p.click('#bAct'); check(await E(() => !document.getElementById('msg').hidden), 'habla con el Heraldo');
  // guardar y abrir en 2D
  await E(() => __bdp3d.save()); const pw = await E(() => __bdp3d.C.poder(__bdp3d.S));
  const valid = await E(() => { const C = __bdp3d.C, raw = localStorage.getItem(C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : '')), s = C.deserialize(raw); return !!s && C.serialize(C.migrate(JSON.parse(raw))) === C.serialize(s); });
  check(valid, 'la partida guardada pasa migrate() sin cambios');
  await p.goto(U + '?qa=1'); await sleep(700);
  const pw2 = await E(() => { const C = __bdp.C, raw = localStorage.getItem(C.SAVE_KEY + (location.pathname.includes('/anima/') ? '-anima' : '')); return C.poder(C.deserialize(raw)); });
  check(pw2 === pw, 'el 2D abre la misma partida (poder ' + pw + ')');
  check(await p.$('#cv3d') !== null, 'la portada 2D enlaza al 3D');
  // CPU 4× más lenta (celular modesto)
  await p.goto(U + '3d/?qa=1'); await sleep(300); await E(() => __bdp3d.start());
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await sleep(4500);
  const fps = await E(() => __bdp3d.fps); ok.push('CPU 4× (swiftshader, sin GPU): ' + fps.toFixed(0) + ' fps');
  await b.close(); srv.close();
  ok.forEach(m => console.log('  ✓ ' + m)); errs.forEach(m => console.error('  ✗ ' + m));
  console.log(errs.length ? 'BOT3D ' + EDN + ': ' + errs.length + ' problema(s)' : 'BOT3D ' + EDN + ' OK · ' + ok.length + ' comprobaciones');
  process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
