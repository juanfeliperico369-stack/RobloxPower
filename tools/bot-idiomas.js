// Prueba de idiomas: abre todos los idiomas de las dos ediciones (2D y 3D), recorre portada, creación, paneles y menú,
// y busca restos de español y errores. Uso: node tools/bot-idiomas.js [--lista] [idioma…]   (SHOTS=carpeta guarda capturas)
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const I18N = require('./i18n'), PIDE = process.argv.slice(2).filter(a => I18N.LANGS.includes(a)), LS = PIDE.length ? PIDE : I18N.LANGS;
const DIST = path.join(__dirname, '../dist'), LISTA = process.argv.includes('--lista');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(DIST, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Marcas de español que no existen en inglés ni en portugués (los nombres propios del juego se permiten).
const ES = /\b(del|los|las|tu|tus|una|aquí|está|puedes|también|misión|misiones|cómo|quién|jugar|golpea|elige|ganas|pierdes|cosecha|tienda|nuevo|nueva|ayuda)\b|ñ(?!a\b)/i;
const NOMBRES = /Brazaletes? del Poder|Don Tobías|Ánima|Tobías|Bigotes|Plaza Ágora|Español|del Poder/gi;
const problems = [], hallazgos = new Map();
function revisa(tag, txt) { for (const l of txt.split('\n')) { const x = l.replace(NOMBRES, '').trim(); const m = x && x.match(ES); if (m && !(/fr/.test(tag.split(' ')[0].split('/')[1]) && !ES.test(x.replace(/\b(tu|tus)\b/gi, '')))) { const k = tag + ' · ' + x.slice(0, 140); hallazgos.set(k, 1); } } }
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const SH = process.env.SHOTS;
  await Promise.all(LS.map(async lang => { for (const ed of ['', 'anima/']) {
    const tag = (ed || 'original/') + lang, ctx = await b.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push(m.text()); });
    const base = 'http://localhost:' + port + '/' + ed + lang + '/';
    await p.goto(base + '?qa=1'); await sleep(600);
    if (await p.evaluate(() => document.documentElement.lang) !== lang) problems.push(tag + ': <html lang> no es ' + lang);
    revisa(tag + ' portada', await p.evaluate(() => document.body.innerText));
    const links = await p.evaluate(() => [...document.querySelectorAll('.langs a')].map(a => a.getAttribute('href')));
    if (links.length !== I18N.LANGS.length) problems.push(tag + ': selector de idioma con ' + links.length + ' enlaces');
    if (SH && ed) await p.screenshot({ path: path.join(SH, lang + '-1.png') });
    await p.click('#cvNew'); await sleep(300); revisa(tag + ' creación', await p.evaluate(() => document.body.innerText));
    await p.fill('#crName', 'Tester'); await p.click('#crGo'); await sleep(800);
    const txt = await p.evaluate(async () => {
      const B = window.__bdp, out = [], w = ms => new Promise(r => setTimeout(r, ms));
      while (B.dlg) B.dlgNext(); B.S.oro = 1e7; B.S.gemas = 500; B.S.story.i = 12;
      for (const t of ['perfil', 'mis', 'amigos', 'clan', 'logros', 'codice', 'brz', 'rank', 'shop', 'cron', 'armario', 'cfg', 'guia']) { B.panel('menu', t); await w(60); out.push(document.getElementById('ov').innerText); B.close(); }
      for (const pnl of ['tycoon', 'gear', 'alq', 'pan', 'forge', 'shop', 'board', 'rank', 'tour', 'clan', 'casa', 'granja']) { try { B.panel(pnl); await w(60); out.push(document.getElementById('ov').innerText); B.close(); } catch (e) { out.push('ERR ' + pnl + ' ' + e.message); } }
      out.push(document.body.innerText); return out.join('\n');
    });
    revisa(tag + ' paneles', txt);
    if (SH && ed) { await sleep(300); await p.screenshot({ path: path.join(SH, lang + '-2.png') }); await p.evaluate(() => window.__bdp.panel('menu', 'cron')); await sleep(400); await p.screenshot({ path: path.join(SH, lang + '-3.png') }); await p.evaluate(() => window.__bdp.close()); }
    // 3D
    const p3 = await ctx.newPage(); p3.on('pageerror', e => errs.push('3d: ' + e.message));
    await p3.goto(base + '3d/?qa=1'); await sleep(800);
    revisa(tag + ' 3d portada', await p3.evaluate(() => document.body.innerText));
    const t3 = await p3.evaluate(async () => {
      const B = window.__bdp3d, out = [], w = ms => new Promise(r => setTimeout(r, ms)); if (!B) return 'SIN __bdp3d';
      B.quiet = true; B.start(); await w(300); for (let i = 0; i < 30 && B.dlg; i++) B.dlgNext();
      for (const t of ['mision', 'cron', 'tablon', 'rank', 'armario', 'tienda', 'gear', 'forge', 'clan', 'granja', 'casa', 'tour']) { try { B.openPan(t); await w(60); out.push(document.getElementById('pan').innerText); B.closePan(); } catch (e) { out.push('ERR ' + t + ' ' + e.message); } }
      out.push(document.body.innerText); return out.join('\n');
    });
    revisa(tag + ' 3d', t3);
    if (/ERR |SIN __bdp3d/.test(txt + t3)) problems.push(tag + ': ' + (txt + t3).split('\n').filter(l => /^ERR |SIN __bdp3d/.test(l)).join(' | '));
    if (errs.length) problems.push(tag + ': errores ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  } }));
  await b.close(); srv.close();
  const h = [...hallazgos.keys()];
  if (LISTA) h.forEach(x => console.log('  · ' + x));
  problems.forEach(x => console.error('  ✗ ' + x));
  console.log(problems.length || h.length ? 'IDIOMAS: ' + problems.length + ' problema(s), ' + h.length + ' línea(s) con español' : 'IDIOMAS OK · original y Ánima en ' + LS.join(', ') + ' (2D y 3D), sin restos de español ni errores');
  process.exit(problems.length || h.length ? 1 : 0);
})();
