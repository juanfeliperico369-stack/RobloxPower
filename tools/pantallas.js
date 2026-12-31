// Revisa la interfaz en todo tipo de pantallas (vertical y horizontal): nada se sale, nada se tapa y todo botón se puede tocar.
// Uso: node tools/pantallas.js [2d|3d|oficial] [ancho×alto]   ·   SHOTS=carpeta guarda una captura por pantalla y estado
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, '../dist'), SH = process.env.SHOTS, QUE = process.argv.slice(2).find(x => ['2d', '3d', 'oficial'].includes(x)) || '', UNA = process.argv.slice(2).find(x => /^\d+[x×]\d+$/.test(x));
const TAM = UNA ? [UNA.split(/[x×]/).map(Number)] : [[280, 653], [320, 568], [360, 640], [390, 844], [430, 932], [344, 882], [568, 320], [640, 360], [844, 390], [932, 430], [882, 344], [673, 841], [841, 673], [540, 720], [768, 1024], [1024, 768], [1280, 800], [1366, 768], [1920, 1080], [2560, 1080]];
const M = { html: 'text/html', js: 'text/javascript', png: 'image/png', webp: 'image/webp', webmanifest: 'application/json' }, sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'text/plain' }); r.end(b); }); });
// Se ejecuta en la página: piezas visibles de la lista, fuera de pantalla, encimadas o muy pequeñas para el dedo.
const MIDE = ([sels, libres, corredizo]) => {
  for (const x of document.getAnimations()) try { x.finish(); } catch (e) { } // se mide el estado final, no a mitad de una animación
  if (!document.getElementById('sinKbd')) { const s = document.createElement('style'); s.id = 'sinKbd'; s.textContent = '#brz kbd{right:0!important;top:0!important}'; document.head.appendChild(s); } // la etiqueta de la tecla sobresale a propósito
  const W = innerWidth, H = innerHeight, out = [], R = [];
  for (const s of sels) for (const e of document.querySelectorAll(s)) { if (e.closest('[hidden]')) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (c.display === 'none' || c.visibility === 'hidden' || !r.width || !r.height) continue; R.push({ s: s + (e.id && s[0] !== '#' ? '#' + e.id : ''), e, r }); }
  for (const a of R) { const r = a.r; if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push('fuera ' + a.s + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); if (a.e.matches('button,a') && (r.width < 36 || r.height < 36)) out.push('chico ' + a.s + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); if (a.e.matches('button,a,.chip') && a.e.scrollWidth > a.e.clientWidth + 2) out.push('texto cortado ' + a.s); }
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.e.contains(b.e) || b.e.contains(a.e) || libres.some(p => (a.s.startsWith(p[0]) && b.s.startsWith(p[1])) || (a.s.startsWith(p[1]) && b.s.startsWith(p[0])))) continue; const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); let red = /^#b(Atk|Sk|Dash|Hit)|^#joy/.test(a.s) && /^#b(Atk|Sk|Dash|Hit)|^#joy/.test(b.s) ? 12 : 2; if (x > red && y > red) out.push('encimados ' + a.s + ' + ' + b.s + ' ' + Math.round(x) + 'x' + Math.round(y)); }
  if (corredizo) for (const s of corredizo) for (const e of document.querySelectorAll(s)) if (!e.closest('[hidden]') && e.scrollWidth > e.clientWidth + 2) out.push('desborde a lo ancho ' + s + ' ' + e.scrollWidth + '>' + e.clientWidth);
  return out;
};
const MARGEN = (w, h) => h < 500 && w > 800 ? '--sal:44px;--sar:44px;--sab:21px' : w < 500 && h > 800 ? '--sat:47px;--sab:34px' : '';   // muesca y barra del sistema
(async () => {
  await new Promise(r => srv.listen(0, r)); const U = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let mal = 0, n = 0;
  const HUD = ['.zbox', '.chip', '#bMenu', '#bChat', '.bars', '#nivB', '#mini', '#quest', '#tbar', '#bAct', '#bAtk', '#bSk', '#bDash', '#bCon', '#bFij', '#bDes', '#coach', '#joyHint'], HUD3 = ['.zb', '#map3', '.top .chip', '.bars', '#nivB', '#bMenu', '#b2d', '#bZin', '#bZout', '#joy', '#bAtk', '#bSk', '#bDash', '#bCon', '#bFij', '#bDes', '#bAct', '#bBuy', '#qc', '#tb', '#meter'];
  const una = async ([w, h]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: Math.min(w, h) < 900 && w < 1300, hasTouch: Math.min(w, h) < 900 && w < 1300, deviceScaleFactor: 1 }); ctx.setDefaultTimeout(90000); // los equipos de GitHub dibujan el 3D sin tarjeta gráfica

    const ve = async (p, est, sels, libres, corr) => { n++; const r = await p.evaluate(MIDE, [sels, libres || [], corr || []]); if (SH) await p.screenshot({ path: path.join(SH, est + '-' + w + 'x' + h + '.png') }); if (r.length) { mal += r.length; console.log('✖ ' + w + '×' + h + ' ' + est + ': ' + r.slice(0, 7).join(' | ')); } };
    const muesca = (p, w, h) => p.evaluate(s => { const e = document.documentElement; for (const k of ['--sat', '--sab', '--sal', '--sar']) e.style.removeProperty(k); e.style.cssText += s; }, MARGEN(w, h));
    const OTRA = process.env.LETRA; // LETRA=ancha simula un equipo cuyas letras de respaldo son más anchas y altas
    const abre = async u => { const p = await ctx.newPage(); p.on('pageerror', e => { mal++; console.log('✖ ' + w + '×' + h + ' error: ' + e.message); }); await p.goto(U + u); await muesca(p, w, h); if (OTRA) await p.addStyleTag({ content: '#tbar,#bAct,#bBuy,#meter,.chip,.chip *,.zb *,.zbox *,.bar span{font-family:"DejaVu Sans",Verdana,sans-serif!important}' }); await sleep(500); return p; };
    if (!QUE || QUE === '2d') {
      const p = await abre('?qa=1'); await ve(p, 'portada', [], [], ['.cover', '.cbody']); await p.click('#cvNew'); await sleep(200); await ve(p, 'crear', [], [], ['.cover', '.cbody', '.card']);
      await p.fill('#crName', 'Pantallas'); await p.click('#crGo'); await sleep(500); await ve(p, 'dialogo', ['.panel'], [], ['.panel']);
      await p.evaluate(() => { while (__bdp.dlg) __bdp.dlgNext(); __bdp.S.oro = 123456789; __bdp.S.gemas = 1234; __bdp.S.chispas = 99; __bdp.S.stats.fue = 987654; __bdp.P.aura = 100; }); await sleep(350);
      await p.evaluate(() => { const a = document.getElementById('bAct'); a.hidden = false; a.textContent = '◆ Hablar con Maestra Ren'; }); await ve(p, 'mundo', HUD, [['#coach', '#quest'], ['#coach', '#mini'], ['.bars', '.zbox']]);
      if (!await p.evaluate(() => { const m = document.getElementById('mini'); m.click(); const r = m.getBoundingClientRect(), ok = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === m && r.bottom <= innerHeight; m.click(); return ok; })) { mal++; console.log('✖ ' + w + '×' + h + ' mapa grande: tapado o fuera de pantalla'); }
      await p.setViewportSize({ width: h, height: w }); await muesca(p, h, w); await sleep(400); await ve(p, 'girado', HUD, [['#coach', '#quest'], ['#coach', '#mini'], ['.bars', '.zbox']]); await p.setViewportSize({ width: w, height: h }); await muesca(p, w, h); await sleep(300);
      for (const q of ['perfil', 'cfg', 'tira', 'ruta', 'armario']) { await p.evaluate(q => __bdp.panel('menu', q), q); await sleep(120); await ve(p, 'menu-' + q, ['.sheet'], [], ['.sheet']); await p.evaluate(() => __bdp.close()); }
      for (const q of ['tycoon', 'board', 'casa']) { await p.evaluate(q => __bdp.panel(q), q); await sleep(120); await ve(p, 'panel-' + q, ['.sheet'], [], ['.sheet']); await p.evaluate(() => __bdp.close()); }
      await p.evaluate(() => { __bdp.S.stats.fue += 300; __bdp.tourStart(); }); await sleep(250); await p.click('#ov [data-a="cineOk"]').catch(() => { }); await sleep(500); await ve(p, 'torneo', HUD.filter(x => x !== '#quest'), [['.bars', '.zbox'], ['#coach', '#mini']]); await p.close();
    }
    if (!QUE || QUE === '3d') {
      const p = await abre('3d/?qa=1'); await ve(p, '3d-portada', ['#cover .card'], [], ['#cover .card']);
      await p.evaluate(() => { __bdp3d.start(); }); await sleep(500); await p.evaluate(() => { for (let i = 0; i < 30 && __bdp3d.dlg; i++) __bdp3d.dlgNext(); __bdp3d.S.oro = 123456789; __bdp3d.PL.aura = 100; for (const [i, t] of [['bAct', 'Hablar con Maestra Ren'], ['bBuy', 'Mejorar Yunque · ● 12.5K']]) { const a = document.getElementById(i); a.hidden = false; a.textContent = t; } document.getElementById('meter').hidden = false; document.getElementById('cB').hidden = false; document.getElementById('cB').textContent = '🎒 128'; document.getElementById('cP').textContent = '999.9M'; document.getElementById('cO').textContent = '123.4M'; }); await ve(p, '3d-mundo', HUD3, [['#tb', '#qc'], ['#bBuy', '#meter']]);
      await p.evaluate(() => { document.getElementById('dlg').hidden = false; document.getElementById('dW').textContent = 'Maestra Ren'; document.getElementById('dT').textContent = 'El poder no se pide prestado: se entrena. Golpea el tronco cuando la marca esté en lo verde y vuelve a contarme qué sentiste.'; }); await ve(p, '3d-dialogo', ['.dp', '#bMenu'], [], ['.dp']);
      await p.evaluate(() => { document.getElementById('dlg').hidden = true; }); await p.click('#bMenu', { force: true }).catch(() => { }); await sleep(200); await ve(p, '3d-menu', ['.pc'], [], ['.pc']); await p.close();
    }
    if (!QUE || QUE === 'oficial') { const p = await abre('oficial/'); await ve(p, 'oficial', [], [], ['html', 'body', 'nav', 'header', '.ed', 'section']); if (SH) await p.screenshot({ path: path.join(SH, 'oficialT-' + w + 'x' + h + '.png'), fullPage: true }); await p.close(); }
    await ctx.close();
  };
  const cola = TAM.slice(); await Promise.all((process.env.CI ? [0, 1] : [0, 1, 2]).map(async () => { while (cola.length) await una(cola.shift()); }));
  await b.close(); srv.close(); console.log(mal ? 'PANTALLAS: ' + mal + ' problema(s) en ' + n + ' vistas' : 'PANTALLAS OK · ' + TAM.length + ' tamaños, ' + n + ' vistas'); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
