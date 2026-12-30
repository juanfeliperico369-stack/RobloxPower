// Rehace las imágenes de la página oficial (pwa/oficial/*.webp) jugando de verdad. Uso: node tools/capturas.js  (antes: node tools/build.js original)
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '../dist'), OUT = path.join(__dirname, '../pwa/oficial');
const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const nueva = async (url, px, cambios) => {
    const p = await (await b.newContext({ viewport: { width: 412, height: 860 }, deviceScaleFactor: 1, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => { console.error('✖', e.message); process.exitCode = 1; });
    await p.goto(U + url + '?qa=1'); await espera(400);
    await p.evaluate(([px, cambios]) => { const C = window.BDP, s = C.newState({ name: 'Ari', origin: 'discipulo', el: 'rayo', now: Date.now() }); s.story.i = 14; s.oro = 48200; s.gemas = 260; s.stats.fue = 420; s.niv.v = 100; s.niv.l = 23; s.cfg.px = px; s.cfg.snd = 0; C.BLD.forEach((q, i) => { s.tyc[q.id] = [18, 14, 9, 7, 4, 2][i]; }); s.vis.capa = 'capa_tinta'; s.cos.capa_tinta = 1; Object.assign(s, cambios || {}); localStorage.setItem(C.SAVE_KEY, C.serialize(s)); }, [px, cambios]);
    await p.reload(); await espera(500); return p;
  };
  const foto = async (p, n) => { await p.addStyleTag({ content: '#tip,#tips,#tipB,#toast,#toasts,#banner{visibility:hidden!important}' }); await p.evaluate(() => { document.querySelectorAll('b').forEach(x => { if (x.textContent === 'PIP TE DICE:') x.parentNode.style.visibility = 'hidden'; }); }); const png = await p.screenshot(); const w = await p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .82); }, png.toString('base64')).catch(() => null); if (!w) throw new Error(n); fs.writeFileSync(path.join(OUT, n + '.webp'), Buffer.from(w.split(',')[1], 'base64')); };
  const dos = async (px, lista) => {
    const p = await nueva('index.html', px); await (await p.$('#cvGo,#cvCont,[data-a="continuar"]')).click(); await espera(400);
    const limpia = () => p.evaluate(() => { while (__bdp.dlg) __bdp.dlgNext(); if (__bdp.paused) __bdp.close(); });
    const va = async (z, x, y) => { await limpia(); await p.evaluate(z => __bdp.go(z), z); await espera(500); await limpia(); if (x) await p.evaluate(([x, y]) => { __bdp.P.x = x * 40; __bdp.P.y = y * 40; }, [x, y]); await espera(5200); await limpia(); await espera(120); };
    for (const n of lista) {
      if (n === 'tierras' || n === 'pixel') { await va('tierras'); for (let t = 0; t < 9; t++) { await p.evaluate(() => { const P = __bdp.P, f = __bdp.ents().filter(e => e.k === 'foe' && !e.dead).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; P.hp = P.maxHp || P.hp; if (f) { P.x = f.x - 34; P.y = f.y + 4; P.fx = 1; P.fy = 0; } __bdp.inp.atk = 1; }); await espera(130); } }
      else if (n === 'forja') await va('forja', 14, 12.5);
      else if (n === 'comic') await va('plaza', 17.5, 19.4);
      else if (n === 'bosque') await va('bosque');
      else if (n === 'decision') { await limpia(); await p.evaluate(() => { const C = __bdp.C, id = Object.keys(C.DEC)[0]; __bdp.panel('ruDec', id); }); await espera(300); }
      else if (n === 'ruta') { await limpia(); await p.evaluate(() => __bdp.panel('menu', 'ruta')); await espera(300); }
      else if (n === 'armario') { await limpia(); await p.evaluate(() => { __bdp.panel('menu', 'armario'); __bdp.act('ruCat', 'gorro'); }); await espera(300); }
      else if (n === 'noche') { await va('coliseo'); await p.evaluate(() => __bdp.tourStart()); await espera(300); const q = await p.$('#ov [data-a="cineOk"]'); if (q) await q.click(); await espera(2600); }
      await foto(p, n);
    }
  };
  const tres = async () => { const p = await nueva('3d/index.html', 0); await p.evaluate(() => { Object.assign(__bdp3d.GRAF, { q: '2', h: 'dia' }); __bdp3d.quiet = true; __bdp3d.start(); __bdp3d.qual = 1; __bdp3d.tp(3.5, 12); __bdp3d.CAM.yaw = 0.35; __bdp3d.PL.a = 0.9; __bdp3d.CAM.tz = __bdp3d.CAM.zoom = 0.86; }); await espera(1500); await p.evaluate(() => { while (__bdp3d.dlg) __bdp3d.dlgNext(); __bdp3d.closePan(); }).catch(() => {}); await espera(4000); await foto(p, 'tres'); };
  const sala = async () => { // una sala real entre dos navegadores
    const a = await nueva('3d/index.html', 0), c = await nueva('3d/index.html', 0, { name: 'Beto', look: { skin: 3, shirt: 3, hair: 3 } });
    for (const [p, x, z] of [[a, 3.4, 12], [c, 4.35, 11.75]]) await p.evaluate(([x, z]) => { Object.assign(__bdp3d.GRAF, { q: '2', h: 'noche' }); __bdp3d.quiet = true; __bdp3d.start(); __bdp3d.qual = 1; __bdp3d.tp(x, z); __bdp3d.PL.a = 0.7; __bdp3d.CAM.yaw = 0.35; __bdp3d.CAM.tz = __bdp3d.CAM.zoom = 0.88; }, [x, z]);
    await a.evaluate(() => { __bdp3d.openPan('coop'); __bdp3d.acts.coInv(); }); await a.waitForFunction(() => __bdp3d.COOP.x.paso === 'invita', null, { timeout: 9000 }); const k = await a.evaluate(() => __bdp3d.COOP.x.codigo);
    await c.evaluate(k => { __bdp3d.openPan('coop'); document.getElementById('coIn').value = k; __bdp3d.acts.coUne(); }, k); await c.waitForFunction(() => __bdp3d.COOP.x.paso === 'responde', null, { timeout: 9000 });
    const r = await c.evaluate(() => __bdp3d.COOP.x.codigo); await a.evaluate(k => { document.getElementById('coIn').value = k; __bdp3d.acts.coAcepta(); }, r); await a.waitForFunction(() => Object.keys(__bdp3d.COOP.x.gente).length === 1, null, { timeout: 15000 });
    for (const p of [a, c]) await p.evaluate(() => { while (__bdp3d.dlg) __bdp3d.dlgNext(); __bdp3d.closePan(); }); await espera(6000); await foto(a, 'sala');
  };
  if (process.argv[2] === 'sala') { await sala(); await b.close(); srv.close(); return; }
  await Promise.all([sala(), dos(0, ['tierras', 'forja', 'comic']), dos(0, ['decision', 'ruta', 'armario', 'bosque', 'noche']), dos(1, ['pixel']), tres()]);
  await b.close(); srv.close(); console.log('Imágenes de la página oficial rehechas en pwa/oficial/');
});
