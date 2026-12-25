// Bot de QA: juega el HTML real en Chromium (Playwright), recorre todo y caza errores. Uso: node tools/bot.js [partidas=3] [original|anima]
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RUNS = +process.argv[2] || 3, EDN = process.argv[3] || 'original', LANG = process.argv[4] || '', BASEP = (EDN === 'anima' ? '/anima/' : '/') + (LANG ? LANG + '/' : ''), DIST = path.join(__dirname, '../dist'), SHOTS = process.env.SHOTS || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep) || f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
const VIEWS = [{ width: 390, height: 844, isMobile: true, hasTouch: true }, { width: 844, height: 390, isMobile: true, hasTouch: true }, { width: 1280, height: 760 }];

async function run(b, i, port) {
  const V = VIEWS[i % 3];
  const ctx = await b.newContext({ viewport: { width: V.width, height: V.height }, isMobile: !!V.isMobile, hasTouch: !!V.hasTouch, deviceScaleFactor: 1, acceptDownloads: true });
  const p = await ctx.newPage(), errs = [], tag = 'partida ' + (i + 1);
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console: ' + m.text()); });
  const E = (f, a) => p.evaluate(f, a);
  const step = async (name, f) => { try { await f(); } catch (e) { errs.push(name + ': ' + e.message.split('\n')[0]); } };
  const flush = async () => { for (let k = 0; k < 40 && await E(() => __bdp.dlg); k++) { await E(() => __bdp.dlgNext()); await sleep(20); } };
  const shot = async n => { if (SHOTS && i === 0) await p.screenshot({ path: path.join(SHOTS, n) }); };

  await p.goto('http://localhost:' + port + BASEP + '?qa=1'); await sleep(700);
  const origin = ['discipulo', 'mercader', 'superviviente'][i % 3], el = ['fuego', 'agua', 'rayo', 'tierra', 'viento'][i % 5];
  await step('crear', async () => {
    await p.click('#cvNew'); await p.fill('#crName', 'Bot' + (i + 1));
    await p.click('[data-o="' + origin + '"]'); await p.click('[data-e="' + el + '"]'); await p.click('[data-k="shirt"][data-i="' + (i % 8) + '"]');
    await p.click('#crGo'); await sleep(400);
    await E(() => { const S = __bdp.S; S.niv.v = 100; __bdp.C.DECK.forEach(k => { S.dec[k] = 0; }); [2, 3, 4, 5, 6].forEach(n => { S.tips['acto' + n] = 1; }); }); /* niveles y decisiones: los prueba bot-ruta.js */
    await flush();
  });
  await shot('bot-world.png');
  await step('mover y pelear', async () => {
    for (const k of ['w', 'd', 's', 'a']) { await p.keyboard.down(k); await sleep(350); await p.keyboard.press('j'); await p.keyboard.press('l'); await p.keyboard.up(k); }
    await p.keyboard.press('k'); await flush();
  });
  for (const z of ['plaza', 'villa', 'dojo', 'forja', 'huertos', 'tierras', 'bosque', 'coliseo']) {
    await step('zona ' + z, async () => {
      await E(z => __bdp.go(z), z); await sleep(250); await flush();
      const zbad = await E(z => { const C = __bdp.C, bad = __bdp.MAP.portals.filter(q => !C.ZONES[q.to]).map(q => 'portal→' + q.to); if (!C.ZONES[z] || document.getElementById('zN').textContent !== C.ZONES[z].n) bad.push('título de zona ' + z); return bad; }, z); if (zbad.length) errs.push('zona mal registrada: ' + zbad.join(', '));
      const inter = await E(() => __bdp.MAP.inter.filter(it => !it.when || it.when()).map(it => ({ id: it.id, x: it.x, y: it.y })));
      for (const it of inter) {
        await E(it => { const P = __bdp.P; P.x = it.x; P.y = it.y + 20; }, it); await sleep(120);
        await E(() => __bdp.interact()); await sleep(150); await flush(); await sleep(80); await flush();
        if (await E(() => !document.getElementById('mg').hidden)) {
          for (let t = 0; t < 14; t++) { await E(() => __bdp.mgAct('down')); await sleep(t % 3 ? 160 : 900); await E(() => __bdp.mgAct('up')); await sleep(120); }
          await E(() => __bdp.mgEnd());
        }
        if (await E(() => !document.getElementById('ov').hidden)) {
          const btns = await p.$$('#ov [data-a]:not([disabled])');
          for (const bt of btns.slice(0, 4)) {
            const a = await bt.getAttribute('data-a'); if (['close', 'reset', 'imp', 'tourGo', 'exp'].includes(a)) continue;
            try { await bt.click({ timeout: 800 }); } catch (e) { /* el panel se re-dibujó */ }
            await sleep(60);
          }
          await E(() => { if (!document.getElementById('ov').hidden) __bdp.close(); }); await flush();
          if (await E(() => !document.getElementById('mg').hidden)) { // minijuego abierto desde un panel (cocina)
            for (let t = 0; t < 10; t++) { await p.click('#mgB'); await sleep(400); const bb = await p.$('#mgc'); const bx = await bb.boundingBox(); await p.mouse.click(bx.x + bx.width * (t % 2 ? .75 : .25), bx.y + bx.height * (t % 3 ? .3 : .7)); await sleep(150); }
            await E(() => __bdp.mgEnd());
          }
        }
      }
      if (z === 'tierras') {
        for (let t = 0; t < 40; t++) {
          await E(() => { const P = __bdp.P, f = __bdp.ents().find(e => e.k === 'foe' && !e.dead); if (f && !P.dead) { P.x = f.x - 30; P.y = f.y; } __bdp.inp.atk = 1; if (Math.random() < .2) __bdp.inp.sk = 1; if (Math.random() < .2) __bdp.inp.dash = 1; });
          await sleep(90);
        }
        await shot('bot-tierras.png'); await flush();
      }
    });
  }
  await step('amigos y grupo', async () => {
    await E(() => __bdp.go('plaza')); await sleep(300); await flush();
    await E(() => { const b = __bdp.ents().find(e => e.k === 'bot'); if (b) { __bdp.P.x = b.x + 30; __bdp.P.y = b.y; } __bdp.chat('¿Amigos?'); }); await sleep(2200);
    await E(() => { if (!__bdp.S.friends.length) __bdp.C.addFriend(__bdp.S, 7); __bdp.panel('menu', 'amigos'); }); await sleep(150);
    await p.click('#ov [data-a="party"]'); await sleep(150); await E(() => __bdp.close());
    await E(() => __bdp.go('tierras')); await sleep(400); await flush();
    const n = await E(() => __bdp.ents().filter(e => e.k === 'ally').length); if (n < 1) errs.push('el aliado no apareció en Tierras');
    for (let t = 0; t < 30; t++) { await E(() => { const P = __bdp.P, f = __bdp.ents().find(e => e.k === 'foe' && !e.dead); if (f) { P.x = f.x - 40; P.y = f.y; } }); await sleep(100); }
    await p.click('#mini'); await sleep(100); await p.click('#mini');
  });
  await step('menú', async () => { for (const t of ['perfil', 'mis', 'amigos', 'clan', 'logros', 'codice', 'brz', 'rank', 'shop', 'cron', 'armario', 'cfg', 'guia']) { await E(t => __bdp.panel('menu', t), t); await sleep(80); } await E(() => __bdp.close()); });
  await step('crónicas', async () => {
    /* historia procedural: abrir, jugar 3 capítulos con eventos reales, decidir, quedar en los Anales, temporada y armario */
    const r = await E(async () => {
      const C = __bdp.C, S = __bdp.S, bad = []; for (let n = 1; n <= 5; n++) S.tips['acto' + n] = 1; S.story.i = C.STI.a7; __bdp.close(); __bdp.go('plaza');
      for (let k = 0; k < 2; k++) {
        __bdp.crw = 0; for (let w = 0; w < 300 && !S.cron.cur; w++) { while (__bdp.dlg) __bdp.dlgNext(); if (__bdp.paused) __bdp.close(); __bdp.storyCheck(); await new Promise(r => setTimeout(r, 40)); }
        if (!S.cron.cur) { bad.push('no nace la crónica'); break; }
        for (let c = 0; c < 3; c++) {
          while (__bdp.dlg) { __bdp.dlgNext(); await new Promise(r => setTimeout(r, 15)); }
          const o = C.cronObj(S); if (!/\S/.test(document.getElementById('qH').textContent)) bad.push('pista vacía');
          C.ev(S, o.k, { st: o.st, type: o.type, z: o.z, rank: 3, n: o.n });
          for (let w = 0; w < 120 && S.cron.cur && S.cron.cur.c === c && !document.querySelector('[data-a="cronOpt"]'); w++) { if (__bdp.paused) { if (document.querySelector('[data-a="actoOk"]')) __bdp.act('actoOk'); else __bdp.close(); } while (__bdp.dlg) __bdp.dlgNext(); C.ev(S, o.k, { st: o.st, type: o.type, z: o.z, rank: 3, n: o.n }); __bdp.storyCheck(); await new Promise(r => setTimeout(r, 30)); }
        }
        // La decisión final puede tardar o quedar detrás de la viñeta del acto (Ánima): se espera por estado, hasta 4 s.
        let b = null; for (let w = 0; w < 100 && !(b = document.querySelector('[data-a="cronOpt"]')); w++) { if (__bdp.paused && document.querySelector('[data-a="actoOk"]')) __bdp.act('actoOk'); while (__bdp.dlg) __bdp.dlgNext(); __bdp.storyCheck(); await new Promise(r => setTimeout(r, 40)); }
        if (!b) { bad.push('sin decisión final (cap. ' + (S.cron.cur ? S.cron.cur.c : '-') + ', pausa ' + __bdp.paused + ': ' + (document.getElementById('ov').innerText || '').replace(/\s+/g, ' ').slice(0, 90) + ')'); break; }
        b.click(); await new Promise(r => setTimeout(r, 60));
        if (!document.querySelector('.cronfilm')) bad.push('sin anal'); document.querySelector('[data-a="cronOk"]').click();
      }
      __bdp.panel('menu', 'cron'); if (document.querySelectorAll('#ov .cronfilm').length < 2) bad.push('anales no se ven');
      S.gemas += 200; __bdp.act('ruGem', 'capa_tinta'); __bdp.act('ruPon', 'rastro:rastro_tinta'); __bdp.panel('menu', 'armario');
      if (S.vis.capa !== 'capa_tinta') bad.push('capa no se pone'); __bdp.close();
      return { bad, an: S.cron.an.length };
    });
    if (r.bad.length || r.an !== 2) errs.push('crónicas: ' + r.bad.join(', ') + ' · anales ' + r.an);
  });
  await step('torneo', async () => {
    await E(() => { __bdp.S.stats.fue += 150; __bdp.go('coliseo'); }); await sleep(200); await flush();
    await E(() => __bdp.tourStart()); await sleep(200); await p.click('#ov [data-a="cineOk"]'); await sleep(300);
    for (let t = 0; t < 25; t++) { await E(() => { __bdp.inp.atk = 1; __bdp.keys.d = Math.random() < .5 ? 1 : 0; __bdp.keys.w = Math.random() < .5 ? 1 : 0; }); await sleep(80); }
    await shot('bot-night.png');
    if (i % 3 === 2) await E(() => __bdp.hurtMe()); else await E(() => __bdp.nightSkip());
    for (let g = 0; g < 90; g++) {
      await sleep(250); await flush();
      const st = await E(() => { const b = document.querySelector('#ov [data-a]'); return { m: __bdp.mode, a: !document.getElementById('ov').hidden && b ? b.dataset.a : '' }; });
      if (st.a === 'strat') { await p.click('#ov [data-a="strat"]'); continue; }
      if (st.a === 'cineOk') { await p.click('#ov [data-a="cineOk"]'); continue; }
      if (st.a === 'resOk') { await shot('bot-result.png'); await p.click('#ov [data-a="resOk"]'); await sleep(500); await flush(); break; }
      if (st.m === 'cerco') { for (let t = 0; t < 12; t++) { await E(() => { __bdp.inp.atk = 1; __bdp.keys.a = Math.random() < .5 ? 1 : 0; }); await sleep(70); } await shot('bot-cerco.png'); await E(() => { __bdp.keys.a = 0; __bdp.cercoSkip(); }); continue; }
      if (st.m === 'duel') {
        for (let t = 0; t < 8; t++) { await E(() => { __bdp.inp.atk = 1; __bdp.inp.sk = 1; }); await sleep(60); }
        if (g < 8) await shot('bot-duel.png');
        if (g % 4 === 3 && i % 3 === 1) await E(() => __bdp.hurtMe()); else await E(() => __bdp.killOpp());
      }
    }
    const S = await E(() => ({ tours: __bdp.S.cnt.tours, pend: __bdp.S.pend, mode: __bdp.mode }));
    if (S.tours < 1 || S.pend) errs.push('el torneo no terminó bien: ' + JSON.stringify(S));
  });
  await step('guardar y recargar', async () => {
    const before = await E(() => { __bdp.save(); return { n: __bdp.S.name, p: __bdp.C.poder(__bdp.S), t: __bdp.S.cnt.tours }; });
    await p.reload(); await sleep(600); await p.click('#cvCont'); await sleep(400); await flush();
    const after = await E(() => ({ n: __bdp.S.name, p: __bdp.C.poder(__bdp.S), t: __bdp.S.cnt.tours, v: __bdp.C.validate(__bdp.S) }));
    if (after.n !== before.n || after.t !== before.t || Math.abs(after.p - before.p) > before.p * .05 + 2 || after.v.length) errs.push('carga distinta: ' + JSON.stringify([before, after]));
  });
  await step('exportar', async () => {
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 4000 }), E(() => __bdp.act('exp'))]);
    const j = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')); if (!j.name || !j.stats) errs.push('exportación inválida');
  });
  const fps = await E(() => new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f); else r(Math.round(n / 1.5)); })(); }));
  errs.push(...(await E(() => __bdp.errors.slice())).map(e => 'juego: ' + e));
  const u = [...new Set(errs)];
  console.log((u.length ? '✖ ' : '✔ ') + tag + ' · ' + origin + '/' + el + ' · ' + V.width + 'x' + V.height + ' · ~' + fps + ' fps' + (u.length ? '\n   ' + u.slice(0, 8).join('\n   ') : ''));
  problems.push(...u.map(e => tag + ': ' + e));
  await ctx.close();
}

(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch();
  for (let i = 0; i < RUNS; i++) await run(b, i, port);
  const ctx = await b.newContext(), p = await ctx.newPage();
  await p.goto('http://localhost:' + port + BASEP + '?qa=1'); await p.evaluate(() => navigator.serviceWorker.ready); await sleep(1000);
  await ctx.setOffline(true); await p.reload(); await sleep(600);
  const offOk = await p.evaluate(() => !!document.getElementById('cvNew'));
  console.log((offOk ? '✔' : '✖') + ' abre sin conexión (service worker)'); if (!offOk) problems.push('no abre offline');
  // seguridad: sin ?qa=1 no hay ganchos de prueba; una partida manipulada no ejecuta código
  {
    const sc = await b.newContext(), sp = await sc.newPage(); let alerted = 0, perr = [];
    sp.on('dialog', d => { if (d.type() === 'alert') alerted++; d.dismiss().catch(() => { }); }); sp.on('pageerror', e => perr.push(e.message));
    await sp.goto('http://localhost:' + port + BASEP); await sleep(500);
    const hooks = await sp.evaluate(() => typeof window.__bdp); console.log((hooks === 'undefined' ? '✔' : '✖') + ' sin ganchos de prueba en uso normal'); if (hooks !== 'undefined') problems.push('__bdp expuesto sin ?qa=1');
    await sp.goto('http://localhost:' + port + BASEP + '?qa=1'); await sleep(400);
    await sp.evaluate(() => { const C = __bdp.C, s = JSON.parse(C.serialize(C.newState({ name: 'Evil', seed: 5 }))); s.bots.forEach((b, i) => { b.n = '<img src=x onerror=alert(' + i + ')>'; b.p = 99999; }); s.title = '<img src=x onerror=alert(1)>'; s.origin = 'toString'; s.zone = 'valueOf';
      s.daily = { day: '2000-01-01', q: [{ k: 'kill', n: 1, p: 0, done: 0, t: '<img src=x onerror=alert(2)>' }] }; s.__proto__ = { x: 1 };
      localStorage.setItem(C.SAVE_KEY + (__bdp.ED.save || ''), JSON.stringify(s).replace('{', '{"__proto__":{"pwn":1},')); });
    await sp.reload(); await sleep(500); await sp.click('#cvCont'); await sleep(600);
    await sp.evaluate(() => { while (__bdp.dlg) __bdp.dlgNext(); __bdp.panel('rank'); }); await sleep(300); await sp.evaluate(() => { __bdp.close(); __bdp.panel('board'); }); await sleep(300);
    await sp.evaluate(() => { __bdp.close(); __bdp.S.stats.fue += 300; __bdp.tourStart(); }); await sleep(300); await sp.click('#ov [data-a="cineOk"]').catch(() => { }); await sleep(2500);
    const bad = await sp.evaluate(() => ({ img: document.querySelectorAll('img').length, pwn: ({}).pwn, names: __bdp.S.bots.filter(b => !/^[A-Za-z0-9_]{1,24}$/.test(b.n)).length, err: __bdp.errors.length }));
    const okSec = !alerted && !bad.img && bad.pwn === undefined && !bad.names && !perr.length && !bad.err;
    console.log((okSec ? '✔' : '✖') + ' partida manipulada neutralizada (sin scripts, sin prototipos, nombres saneados)'); if (!okSec) problems.push('partida hostil: ' + JSON.stringify({ alerted, bad, perr }));
    await sc.close();
  }
  if (EDN === 'anima') {
    const ac = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), ap = await ac.newPage(), aerr = [];
    ap.on('pageerror', e => aerr.push(e.message));
    await ap.goto('http://localhost:' + port + BASEP + '?qa=1'); await sleep(500);
    await ap.click('#cvNew'); await ap.fill('#crName', 'Anima'); await ap.click('[data-d="0"]'); await ap.click('#crGo'); await sleep(500);
    const r = await ap.evaluate(async () => {
      const o = {}; while (__bdp.dlg) __bdp.dlgNext();
      o.ed = document.body.classList.contains('ed-anima'); o.dif = __bdp.S.cfg.dif; o.lock = !__bdp.zoneOpen('coliseo') && __bdp.zoneOpen('plaza');
      __bdp.S.story.i = 7; o.unlock = __bdp.zoneOpen('coliseo');
      __bdp.S.story.i = 10; __bdp.S.story.seen = 'b1'; __bdp.storyCheck(true); await new Promise(r => setTimeout(r, 200)); o.acto = !!document.querySelector('#ov .vins');
      __bdp.act('actoOk'); await new Promise(r => setTimeout(r, 200));
      __bdp.close(); while (__bdp.dlg) __bdp.dlgNext(); __bdp.sess.nextBreak = 0; await new Promise(r => setTimeout(r, 400)); o.pausa = /PAUSA SALUDABLE|HEALTHY BREAK|PAUSA SAUDÁVEL/.test(document.getElementById('ov').textContent);
      __bdp.act('pausaOk'); __bdp.panel('menu', 'cfg'); o.cfg = /Dificultad|Difficulty|Dificuldade/.test(document.getElementById('ov').textContent) && /Ánima/.test(document.getElementById('ov').textContent); o.med = /BDP-anima-.* · (pasos|steps|passos) 0\.0/.test(document.getElementById('ov').textContent); __bdp.close();
      return o;
    });
    const okA = r.ed && r.dif === 0 && r.lock && r.unlock && r.acto && r.pausa && r.cfg && r.med && !aerr.length;
    console.log((okA ? '✔' : '✖') + ' Ánima: identidad, dificultad, zonas guiadas, viñetas, pausa saludable, medición local ' + JSON.stringify(r)); if (!okA) problems.push('ánima: ' + JSON.stringify(r) + ' ' + aerr.join(' | '));
    await ac.close();
  }
  // celular modesto: CPU 4× más lenta, calidad baja
  const pc = await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), pp = await pc.newPage();
  const cdp = await pc.newCDPSession(pp); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await pp.goto('http://localhost:' + port + BASEP + '?qa=1'); await sleep(800);
  await pp.click('#cvNew'); await pp.fill('#crName', 'Lento'); await pp.click('#crGo'); await sleep(600);
  const fpsOf = () => pp.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); })(); }));
  const perf = {};
  for (const q of [1, 0]) {
    await pp.evaluate(q => { while (__bdp.dlg) __bdp.dlgNext(); if (__bdp.S.cfg.q !== q) __bdp.act('cfg', 'q'); __bdp.close(); __bdp.go('tierras'); }, q); await sleep(500); perf['tierras q' + q] = await fpsOf();
  }
  await pp.evaluate(() => { __bdp.S.stats.fue += 200; __bdp.tourStart(); }); await sleep(200); await pp.click('#ov [data-a="cineOk"]'); await sleep(500); perf['noche q0'] = await fpsOf();
  console.log('ℹ rendimiento con CPU 4× más lenta (fps): ' + JSON.stringify(perf));
  if (Math.min(...Object.values(perf)) < 24) problems.push('rendimiento bajo en celular modesto: ' + JSON.stringify(perf));
  await b.close(); srv.close();
  console.log(problems.length ? 'BOT (' + EDN + '): ' + problems.length + ' problema(s)' : 'BOT OK (' + EDN + ') · ' + RUNS + ' partidas jugadas sin errores');
  process.exit(problems.length ? 1 : 0);
})();
