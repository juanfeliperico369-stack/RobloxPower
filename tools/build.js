// Construye las dos ediciones (un solo HTML offline + PWA cada una):
//   dist/        → Brazaletes del Poder (Original)
//   dist/anima/  → Brazalete del Poder: Ánima (segunda edición)
// Uso: node tools/build.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ED = require('./editions');
const R = p => path.join(__dirname, '..', p), rd = p => fs.readFileSync(R(p), 'utf8');
const core = rd('src/core.js'), VER = (core.match(/VERSION = '([^']+)'/) || [])[1];
const sha = t => "'sha256-" + crypto.createHash('sha256').update(t, 'utf8').digest('base64') + "'";
const fonts = s => s.replace('{{FONT_TITULOS}}', fs.readFileSync(R('src/fonts/titulos.woff')).toString('base64'))
  .replace('{{FONT_CUERPO}}', fs.readFileSync(R('src/fonts/cuerpo.woff2')).toString('base64'));
const css = fonts(rd('src/style.css'));

function build(e) {
  const ver = e.ver || VER, out = R(e.out);
  const edition = { id: e.id, ver: ver, core: VER, name: e.name, short: e.short, save: e.saveSuffix, site: e.site };
  const coreJs = '\n' + core + '\n';
  const gameJs = "\n(function(){'use strict';\nvar ED = " + JSON.stringify(edition) + ";\n" + rd('src/game.js') + '\n' + rd('src/ui.js') + '\n})();\n';
  // CSP: solo se ejecutan los dos scripts propios (por hash). Sin red externa, sin objetos, sin <base>, sin formularios.
  const csp = ["default-src 'none'", 'script-src ' + sha(coreJs) + ' ' + sha(gameJs), "style-src 'unsafe-inline'", "img-src 'self' data: blob:",
    'font-src data:', "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "media-src 'self' data: blob:", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  const html = rd('src/shell.html')
    .split('{{SITE}}').join(e.site).split('{{NAME}}').join(e.name).split('{{SHORT}}').join(e.short)
    .split('{{DESC}}').join(e.desc).split('{{OG}}').join(e.og).split('{{THEME}}').join(e.theme)
    .replace('{{CSP}}', csp).replace('{{EDCLASS}}', 'ed-' + e.id)
    .replace('{{CSS}}', () => css).replace('{{CORE}}', () => coreJs).replace('{{GAME}}', () => gameJs);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html);
  fs.writeFileSync(path.join(out, 'sw.js'), rd('pwa/sw.js').replace('{{CACHE}}', e.cache).replace('{{VER}}', ver)
    .replace('{{LEGACY}}', e.legacy).replace('{{EXCL}}', JSON.stringify(e.exclude)));
  const icons = [['icon-192.png', '192x192', 'any'], ['icon-512.png', '512x512', 'any'], ['icon-maskable-512.png', '512x512', 'maskable']];
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    name: e.name, short_name: e.short, description: e.desc, lang: 'es', id: './', start_url: './', scope: './', display: 'standalone',
    orientation: 'any', background_color: e.theme, theme_color: e.theme, categories: ['games', 'entertainment'],
    icons: icons.map(i => ({ src: i[0], sizes: i[1], type: 'image/png', purpose: i[2] }))
  }, null, 2) + '\n');
  for (const f of fs.readdirSync(R(e.icons))) if (/\.png$/.test(f)) fs.copyFileSync(R(e.icons + '/' + f), path.join(out, f));
  if (e.id === 'original') fs.writeFileSync(path.join(out, '.nojekyll'), '');
  const csp3d = build3d(e, ver);
  CSPS.push({ e: e, csp: csp, csp3d: csp3d });
  console.log(path.relative(R('.'), path.join(out, 'index.html')), (html.length / 1024).toFixed(0) + ' KB · ' + e.name + ' ' + ver + (e.ver ? ' (núcleo ' + VER + ')' : ''));
}
// Vista 3D (beta): mismo núcleo de reglas + mundo compartido (src/mundo3d.js) + motor WebGL propio. Sale en <edición>/3d/.
function build3d(e, ver) {
  const edition = { id: e.id, ver: ver, core: VER, name: e.name, short: e.short, save: e.saveSuffix };
  const coreJs = '\n' + core + '\n', mundoJs = '\n' + rd('src/mundo3d.js') + '\n';
  const juegoJs = "\n(function(){'use strict';\nvar ED = " + JSON.stringify(edition) + ";\n" + rd('src/3d/juego3d.js') + '\n' + rd('src/3d/vida3d.js') + '\n})();\n';
  const csp = ["default-src 'none'", 'script-src ' + sha(coreJs) + ' ' + sha(mundoJs) + ' ' + sha(juegoJs), "style-src 'unsafe-inline'", "img-src 'self' data:",
    "connect-src 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  const html = rd('src/3d/shell.html').split('{{NAME}}').join(e.name).replace('{{THEME}}', e.theme).replace('{{ACCENT}}', e.accent).replace('{{ED}}', e.id)
    .replace('{{CSP}}', csp).replace('{{CORE}}', () => coreJs).replace('{{MUNDO}}', () => mundoJs).replace('{{JUEGO}}', () => juegoJs);
  const out = R(e.out + '/3d'); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log(path.relative(R('.'), path.join(out, 'index.html')), (html.length / 1024).toFixed(0) + ' KB · ' + e.name + ' 3D (beta)');
  return csp;
}
// Encabezados de seguridad para hostings que los soporten (Netlify/Cloudflare Pages). GitHub Pages los ignora; la CSP va también en <meta>.
// Cada página lleva SU CSP (la del 2D bloquearía los scripts del 3D, y una regla /* se suma a las demás). El _headers de la raíz cubre también /anima/.
const COMUN = '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()\n  Cross-Origin-Opener-Policy: same-origin\n';
function paginas(pre, c) {
  const fa = "; frame-ancestors 'none'";
  return [pre, pre + 'index.html'].map(u => u + '\n  Content-Security-Policy: ' + c.csp + fa + '\n').join('') +
    [pre + '3d/', pre + '3d/index.html'].map(u => u + '\n  Content-Security-Policy: ' + c.csp3d + fa + '\n').join('');
}
const CSPS = [];
const only = process.argv[2];
for (const k of Object.keys(ED)) if (!only || only === k) build(ED[k]);
for (const c of CSPS) {
  let h = COMUN + paginas('/', c);
  if (c.e.id === 'original') for (const o of CSPS) if (o.e.id !== 'original') h += paginas('/' + path.relative(R(c.e.out), R(o.e.out)).split(path.sep).join('/') + '/', o);
  fs.writeFileSync(path.join(R(c.e.out), '_headers'), h);
}
