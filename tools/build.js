// Construye el juego (un solo HTML offline + PWA) en dist/, con una carpeta por idioma y la vista 3D en 3d/.
// dist/anima/ solo lleva a quien tenga la dirección de la antigua edición Ánima al juego único.
// Uso: node tools/build.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ED = require('./editions'), I18N = require('./i18n');
// BDP_SALIDA=carpeta arma en otra parte (los paquetes de Android y PC no pisan dist/, que es la web publicada).
const SAL = process.env.BDP_SALIDA; if (SAL) for (const k in ED) ED[k].out = ED[k].out.replace(/^dist/, SAL);
const R = p => path.join(__dirname, '..', p), rd = p => fs.readFileSync(R(p), 'utf8');
const core0 = rd('src/core.js'), VER = (core0.match(/VERSION = '([^']+)'/) || [])[1];
const sha = t => "'sha256-" + crypto.createHash('sha256').update(t, 'utf8').digest('base64') + "'";
// Letras (tools/fuentes.py): títulos de rótulo y texto de marcador. Cada idioma lleva solo las suyas; los iconos sustituyen a los emojis del sistema.
const f64 = f => 'url(data:font/woff2;base64,' + fs.readFileSync(R('src/fonts/' + f + '.woff2')).toString('base64') + ') format("woff2")';
const cara = (n, f, x) => '@font-face{font-family:"' + n + '";font-display:swap;' + (x || '') + 'src:' + f64(f) + '}\n';
const CIR = 'unicode-range:U+400-45F;';
const OFL = '/* Letras: versiones modificadas de Londrina Solid (2011 The Londrina Solid Authors), Shantell Sans (2022 The Shantell Sans Project Authors), Noto Emoji (2013 Google LLC), Yanone Kaffeesatz (2010), Reggae One (2020) y ZCOOL KuaiLe (2018, The … Project Authors). SIL Open Font License 1.1: https://openfontlicense.org */\n';
const letras = lang => OFL + cara('Titulos', 'titulos') + cara('Cuerpo', 'cuerpo', 'font-weight:400 800;') + cara('Iconos', 'iconos') +
  (lang === 'ru' ? cara('Titulos', 'titulos-ru', CIR) + cara('Cuerpo', 'cuerpo-ru', 'font-weight:400 800;' + CIR) : lang === 'ja' || lang === 'zh' ? cara('Titulos', 'titulos-' + lang, 'unicode-range:U+2E80-9FFF,U+FF00-FFEF;') : '');
const sinVS = t => t.replace(/\uFE0F/g, ''); // el selector de variante obligaría a usar el emoji del sistema
const css = rd('src/style.css') + '\n' + rd('src/ruta.css') + '\n' + rd('src/oficio.css') + '\n' + rd('src/brazo.css') + '\n' + rd('src/tira.css') + '\n' + rd('src/pantallas.css');
// Canal de publicación (tools/negocio.js explica cada uno): web, pc, android, ios (gratis con anuncios) o tienda (Versión de Pago, todo desbloqueado).
const CANAL = process.env.BDP_CANAL || 'web', NEG = require('./negocio');
if (['web', 'pc', 'android', 'ios', 'tienda'].indexOf(CANAL) < 0) throw new Error('BDP_CANAL desconocido: ' + CANAL);
const APP = CANAL === 'android' || CANAL === 'ios';
const neg = { precio: NEG.precio, propina: NEG.propina, precios: NEG.precios, espera: NEG.espera, donar: APP || CANAL === 'tienda' ? '' : NEG.donar, adsense: CANAL === 'web' ? NEG.adsense : '' };
if (APP) neg.admob = { prueba: NEG.admob.prueba, [CANAL]: NEG.admob[CANAL] };
const personajes2d = () => { const a = rd('src/arte2d.js'), i = a.indexOf('/* ================= ENEMIGOS'); if (i < 0) throw new Error('arte2d.js: falta la marca ENEMIGOS'); return "var DIB2 = (function () { var INK = '#0b0b0f', PAP = '#f2e8d5', TAU = Math.PI * 2, S = null, Z = 1, DPR = 1, time = 1.2;\n" + a.slice(0, i) + '\nreturn drawAvatar; })();\n'; }; // personajes 2D para el Armario de la vista 3D
const comun = () => T(rd('src/guardia.js')) + '\n' + T(rd('src/ruta.js')) + '\n' + T(rd('src/coop.js')) + '\n' + T(rd('src/brazo.js')) + '\n';
// Idiomas: el español es la fuente; en/, pt/, fr/, ru/, ja/ y zh/ se traducen aquí, en el armado (tools/i18n.js). La partida es la misma.
const LANGS = ['es'].concat(I18N.LANGS), DIC = { es: null }; for (const l of I18N.LANGS) DIC[l] = I18N.dic(l);
let core = core0, D = null;
const T = (src) => I18N.traducirJS(src, D), TH = (h) => I18N.traducirHTML(h, D), TT = (t) => D ? I18N.tradTexto(t, D) : t;
function langLinks(lang) { const o = {}; for (const l of LANGS) o[l] = lang === 'es' ? (l === 'es' ? './' : './' + l + '/') : (l === 'es' ? '../' : l === lang ? './' : '../' + l + '/'); return o; }

function build(e, lang) {
  lang = lang || 'es'; D = DIC[lang]; core = T(core0);
  const ver = e.ver || VER, outRel = e.out + (lang === 'es' ? '' : '/' + lang), out = R(outRel), site = e.site + (lang === 'es' ? '' : lang + '/');
  const edition = { id: e.id, ver: ver, core: VER, name: e.name, short: e.short, site: site, lang: lang, langs: langLinks(lang), langN: I18N.NOMBRES, canal: CANAL, neg: neg };
  const coreJs = sinVS('\n' + core + '\n');
  const gameJs = sinVS("\n(function(){'use strict';\nvar ED = " + JSON.stringify(edition) + ";\n" + comun() + T(rd('src/moda.js')) + '\n' + T(rd('src/arte2d.js')) + '\n' + T(rd('src/game.js')) + '\n' + T(rd('src/tira.js')) + '\n' + T(rd('src/ui.js')) + '\n})();\n');
  // CSP: solo se ejecutan los dos scripts propios (por hash). Sin red externa, sin objetos, sin <base>, sin formularios.
  let csp = ["default-src 'none'", 'script-src ' + sha(coreJs) + ' ' + sha(gameJs), "style-src 'unsafe-inline'", "img-src 'self' data: blob:",
    'font-src data:', "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "media-src 'self' data: blob:", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  // Solo si el autor puso su cuenta de anuncios web: la CSP se abre a los servidores de Google (nada más cambia).
  if (neg.adsense) csp = csp.replace("style-src", "'strict-dynamic' https:; style-src").replace("script-src ", "script-src 'unsafe-inline' ").replace("img-src 'self'", "img-src 'self' https:").replace("connect-src 'self'", "connect-src 'self' https:") + '; frame-src https:';
  const html = TH(rd('src/shell.html').replace('{{BRAZO}}', () => rd('src/brazo.html'))).replace('<html lang="es">', '<html lang="' + lang + '">')
    .replace('{{ALT}}', () => LANGS.map(l => '<link rel="alternate" hreflang="' + (l === 'zh' ? 'zh-Hans' : l) + '" href="' + e.site + (l === 'es' ? '' : l + '/') + '">').join('') + '<link rel="alternate" hreflang="x-default" href="' + e.site + '">')
    .split('{{SITE}}').join(site).split('{{NAME}}').join(e.name).split('{{SHORT}}').join(e.short)
    .split('{{DESC}}').join(TT(e.desc)).split('{{OG}}').join(TT(e.og)).split('{{THEME}}').join(e.theme)
    .replace('{{CSP}}', csp)
    .replace('{{CSS}}', () => letras(lang) + css).replace('{{CORE}}', () => coreJs).replace('{{GAME}}', () => gameJs);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html);
  fs.writeFileSync(path.join(out, 'sw.js'), rd('pwa/sw.js').replace('{{CACHE}}', e.cache + (lang === 'es' ? '' : lang + '-')).replace('{{VER}}', ver)
    .replace('{{TIRA}}', () => { const C = require('../src/core.js'); return 'var TIRA = ' + JSON.stringify(C.TIRA) + ';\n' + ['tiraJefe', 'tiraVida', 'tiraDa', 'tiraPasa', 'tiraAviso', 'tiraRuta'].map(k => C[k].toString()).join('\n'); })
    .replace('{{LEGACY}}', lang === 'es' ? e.legacy : '').replace('{{EXCL}}', JSON.stringify(lang === 'es' ? e.exclude.concat(I18N.LANGS.map(l => l + '/')) : [])));
  const icons = [['icon-192.png', '192x192', 'any'], ['icon-512.png', '512x512', 'any'], ['icon-maskable-512.png', '512x512', 'maskable']];
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    name: e.name, short_name: e.short, description: TT(e.desc), lang: lang, id: './', start_url: './', scope: './', display: 'standalone',
    orientation: 'any', background_color: e.theme, theme_color: e.theme, categories: ['games', 'entertainment'],
    icons: icons.map(i => ({ src: i[0], sizes: i[1], type: 'image/png', purpose: i[2] }))
  }, null, 2) + '\n');
  for (const f of fs.readdirSync(R(e.icons))) if (/\.png$/.test(f)) fs.copyFileSync(R(e.icons + '/' + f), path.join(out, f));
  if (e.id === 'original' && lang === 'es') fs.writeFileSync(path.join(out, '.nojekyll'), '');
  const csp3d = build3d(e, ver, lang, outRel);
  CSPS.push({ e: e, out: outRel, lang: lang, csp: csp, csp3d: csp3d });
  console.log(path.relative(R('.'), path.join(out, 'index.html')), (html.length / 1024).toFixed(0) + ' KB · ' + e.name + ' ' + ver + (e.ver ? ' (núcleo ' + VER + ')' : '') + (lang === 'es' ? '' : ' · ' + lang));
}
// Vista 3D (beta): mismo núcleo de reglas + mundo compartido (src/mundo3d.js) + motor WebGL propio. Sale en <edición>/3d/.
function build3d(e, ver, lang, outRel) {
  const edition = { id: e.id, ver: ver, core: VER, name: e.name, short: e.short, site: e.site + (lang === 'es' ? '' : lang + '/'), lang: lang, canal: CANAL, neg: neg };
  const coreJs = sinVS('\n' + core + '\n'), mundoJs = '\n' + T(rd('src/mundo3d.js')) + '\n';
  const juegoJs = sinVS("\n(function(){'use strict';\nvar ED = " + JSON.stringify(edition) + ";\n" + comun() + T(rd('src/moda.js')) + '\n' + T(personajes2d()) + T(rd('src/3d/malla3d.js')) + '\n' + T(rd('src/3d/luz3d.js')) + '\n' + T(rd('src/3d/juego3d.js')) + '\n' + T(rd('src/3d/vida3d.js')) + '\n})();\n');
  const csp = ["default-src 'none'", 'script-src ' + sha(coreJs) + ' ' + sha(mundoJs) + ' ' + sha(juegoJs), "style-src 'unsafe-inline'", "img-src 'self' data:",
    "font-src data:", "connect-src 'none'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  const html = TH(rd('src/3d/shell.html').replace('{{BRAZO}}', () => rd('src/brazo.html'))).replace('{{LETRAS}}', () => letras(lang)).replace('{{OFICIO}}', () => rd('src/oficio.css') + '\n' + rd('src/brazo.css') + '\n' + rd('src/3d/pantallas3d.css')).replace('<html lang="es">', '<html lang="' + lang + '">').split('{{NAME}}').join(e.name).replace('{{THEME}}', e.theme).replace('{{ACCENT}}', e.accent).replace('{{RUTACSS}}', () => rd('src/ruta.css'))
    .replace('{{CSP}}', csp).replace('{{CORE}}', () => coreJs).replace('{{MUNDO}}', () => mundoJs).replace('{{JUEGO}}', () => juegoJs);
  const out = R(outRel + '/3d'); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log(path.relative(R('.'), path.join(out, 'index.html')), (html.length / 1024).toFixed(0) + ' KB · ' + e.name + ' 3D' + (lang === 'es' ? '' : ' · ' + lang));
  return csp;
}
// Encabezados de seguridad para hostings que los soporten (Netlify/Cloudflare Pages). GitHub Pages los ignora; la CSP va también en <meta>.
// Cada página lleva SU CSP (la del 2D bloquearía los scripts del 3D, y una regla /* se suma a las demás). El _headers de la raíz cubre también /anima/.
const COMUN = '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: SAMEORIGIN\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()\n  Cross-Origin-Opener-Policy: same-origin\n';
function paginas(pre, c) {
  const fa = "; frame-ancestors 'self'";
  return [pre, pre + 'index.html'].map(u => u + '\n  Content-Security-Policy: ' + c.csp + fa + '\n').join('') +
    [pre + '3d/', pre + '3d/index.html'].map(u => u + '\n  Content-Security-Policy: ' + c.csp3d + fa + '\n').join('');
}
const CSPS = [];
// Página oficial (dist/oficial/ y una carpeta por idioma): jugar, tiendas, descargas, donación y privacidad. Todo sale de tools/negocio.js.
function oficial(lang) {
  D = DIC[lang]; const es = lang === 'es', raiz = es ? '../' : '../../', js = rd('src/oficial.js'), url = ED.original.site + 'oficial/' + (es ? '' : lang + '/');
  const csp = ["default-src 'none'", 'script-src ' + sha(js), "style-src 'unsafe-inline'", "img-src 'self' data:", 'font-src data:', "frame-src 'self'", "base-uri 'none'", "form-action 'none'", "object-src 'none'"].join('; ');
  const li = (n, u) => '<li>' + n + (u ? '<a href="' + u + '">' + TT('Abrir') + '</a>' : '<span>' + TT('Próximamente') + '</span>') + '</li>', t = NEG.tiendas, g = lang === 'es' ? '' : lang + '/';
  const baja = (e) => '<h3>' + e.name + '</h3><div class="fila" style="margin-bottom:28px">' + [['Windows', 'windows-x64.zip'], ['Mac · Apple Silicon', 'mac-arm64.zip'], ['Mac · Intel', 'mac-x64.zip'], ['Linux', 'linux-x64.tar.gz']].map(x => '<a class="b" href="' + NEG.descargas + '/download/' + e.apk + '-' + x[1] + '">' + x[0] + '</a>').join('') + '</div>';
  const html = TH(rd('src/oficial.html').replace(/<template>.*<\/template>\n/, '')).replace('{{LETRAS}}', () => letras(lang)).replace('{{MOTIVOS}}', () => ':root{' + rd('src/oficio.css').split('\n').filter(l => /^--zo\d/.test(l)).join('') + '}').replace('<html lang="es">', '<html lang="' + lang + '">')
    .replace('{{ALT}}', () => LANGS.map(l => '<link rel="alternate" hreflang="' + (l === 'zh' ? 'zh-Hans' : l) + '" href="' + ED.original.site + 'oficial/' + (l === 'es' ? '' : l + '/') + '">').join(''))
    .replace('{{IDIOMAS}}', () => LANGS.map(l => '<option lang="' + l + '" value="' + (l === lang ? './' : (es ? '' : '../') + (l === 'es' ? '' : l + '/')) + '"' + (l === lang ? ' selected' : '') + '>' + I18N.NOMBRES[l] + '</option>').join(''))
    .replace('{{TNORMAL}}', () => li('Google Play', t.play) + li('App Store', t.ios) + li('Roblox', t.roblox)).replace('{{TPAGO}}', () => li('Steam', t.steam) + li('Epic Games Store', t.epic) + li('Microsoft Store', t.microsoft) + li('Amazon', t.amazon))
    .replace('{{DESCARGAS}}', () => baja(ED.original)).replace('{{DONAR}}', () => NEG.donar ? '<h3>' + TT('Apoyar al autor') + '</h3><p>' + TT('Si el juego te gustó, puedes donar lo que quieras. No da nada a cambio, solo las gracias.') + '</p><a class="b m" href="' + NEG.donar + '">' + TT('Donar') + '</a>' : '')
    .split('{{PRECIO}}').join(NEG.precio).split('{{URL}}').join(url).split('{{JUEGO0}}').join(ED.original.site).split('{{JUEGO}}').join(raiz + g).split('{{RAIZ}}').join(raiz).split('{{IMG}}').join((es ? '' : '../') + 'img/')
    .replace('{{CONTACTO}}', () => NEG.contacto ? ' · <a href="mailto:' + NEG.contacto + '">' + NEG.contacto + '</a>' : '').replace('{{CSP}}', csp).replace('{{JS}}', () => js);
  const out = R(ED.original.out + '/oficial/' + g); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), html);
  if (es) { fs.mkdirSync(path.join(out, 'img'), { recursive: true }); for (const f of fs.readdirSync(R('pwa/oficial'))) fs.copyFileSync(R('pwa/oficial/' + f), path.join(out, 'img', f)); }
  OFI.push(['/oficial/' + g, csp]);
}
const OFI = [];
// Antigua dirección de Ánima: cada página salta a la suya en el juego único y su service worker borra la caché vieja y se retira.
function redirige() {
  for (const l of LANGS) for (const v of ['', '3d/']) {
    const g = (l === 'es' ? '' : l + '/') + v, u = '../'.repeat(1 + g.split('/').length - 1) + g, out = R(ED.original.out + '/anima/' + g); fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'index.html'), '<!DOCTYPE html>\n<html lang="' + l + '"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="0;url=' + u + '"><link rel="canonical" href="' + ED.original.site + g + '"><title>Brazaletes del Poder</title></head><body><a href="' + u + '">Brazaletes del Poder</a></body></html>\n');
    if (!v) fs.writeFileSync(path.join(out, 'sw.js'), "self.addEventListener('install', function () { self.skipWaiting(); });\nself.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('bdp-anima-v') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.registration.unregister(); })); });\n");
  }
}
const only = process.argv[2];
for (const k of Object.keys(ED)) if (!only || only === k) for (const l of LANGS) build(ED[k], l);
if (CANAL === 'web' && (!only || only === 'original')) { redirige(); for (const l of LANGS) oficial(l); console.log('oficial/ · ' + LANGS.length + ' idiomas'); }
// Cada carpeta lleva su _headers; el de la raíz cubre además todas las demás carpetas (otras ediciones e idiomas).
for (const c of CSPS) {
  let h = COMUN + paginas('/', c);
  if (c.e.id === 'original' && c.lang === 'es') for (const o of CSPS) if (o !== c) h += paginas('/' + path.relative(R(c.out), R(o.out)).split(path.sep).join('/') + '/', o);
  if (c.e.id === 'original' && c.lang === 'es') for (const o of OFI) h += [o[0], o[0] + 'index.html'].map(u => u + '\n  Content-Security-Policy: ' + o[1] + "; frame-ancestors 'none'\n").join('');
  fs.writeFileSync(path.join(R(c.out), '_headers'), h);
}
