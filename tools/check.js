// Verificador estático: sintaxis (acorn) + llamadas/identificadores no declarados. Uso: node tools/check.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), acorn = require('acorn'), walk = require('acorn-walk');
let bad = 0, nScripts = 0;
const D = path.join(__dirname, '../dist');
const DIRS = []; for (const ed of ['']) for (const l of [''].concat(require('./i18n').LANGS)) for (const v of ['', '3d']) { const d = path.join(D, ed, l, v); if (fs.existsSync(path.join(d, 'index.html'))) DIRS.push(d); }
const NJ = DIRS.length, OF = path.join(D, 'oficial'); for (const l of [''].concat(require('./i18n').LANGS)) DIRS.push(path.join(OF, l));
for (const dir of DIRS) {
const es3d = /3d$/.test(dir);
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]); nScripts += scripts.length;
// CSP: cada script en línea debe estar autorizado por su hash, y no debe haber comodines peligrosos
const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
if (!csp) { bad++; console.error('sin CSP en', dir); }
if (/'unsafe-eval'|script-src[^;]*'unsafe-inline'|script-src[^;]*\*/.test(csp)) { bad++; console.error('CSP demasiado permisiva', dir); }
scripts.forEach(src => { const h = "'sha256-" + crypto.createHash('sha256').update(src, 'utf8').digest('base64') + "'"; if (csp.indexOf(h) < 0) { bad++; console.error('script sin hash en la CSP', dir); } });
if (/\son[a-z]+="/i.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) { bad++; console.error('manejador en línea en el HTML', dir); }
const GLOBALS = new Set(('window RTCPeerConnection escape unescape encodeURIComponent decodeURIComponent btoa atob document navigator location console Math Date JSON Array Object String Number Boolean Promise Set Map Blob URL FileReader ' +
  'screen Notification MessageChannel Response setTimeout clearTimeout setInterval clearInterval requestAnimationFrame performance localStorage confirm alert isFinite parseInt parseFloat isNaN ' +
  'matchMedia innerWidth innerHeight devicePixelRatio AudioContext caches self fetch module globalThis Uint8Array Error undefined NaN Infinity arguments ' +
  'addEventListener getComputedStyle structuredClone Float32Array Uint32Array Int32Array Uint16Array ArrayBuffer Int8Array').split(' '));
scripts.forEach((src, i) => {
  let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 2020, locations: true }); } catch (e) { bad++; console.error('SINTAXIS script', i, e.message); return; }
  const decl = new Set();
  walk.full(ast, n => {
    if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression') { if (n.id) decl.add(n.id.name); n.params.forEach(p => p.type === 'Identifier' && decl.add(p.name)); }
    if (n.type === 'ArrowFunctionExpression') n.params.forEach(p => p.type === 'Identifier' && decl.add(p.name));
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') decl.add(n.id.name);
    if (n.type === 'CatchClause' && n.param) decl.add(n.param.name);
  });
  const miss = new Map();
  walk.ancestor(ast, { Identifier(n, anc) {
    const p = anc[anc.length - 2];
    if (p && p.type === 'MemberExpression' && p.property === n && !p.computed) return;
    if (p && p.type === 'Property' && p.key === n && !p.computed) return;
    if (p && (p.type === 'MethodDefinition')) return;
    if (decl.has(n.name) || GLOBALS.has(n.name)) return;
    miss.set(n.name, n.loc.start.line);
  } });
  if (miss.size) { bad++; console.error('NO DECLARADOS en script', i, [...miss].map(([k, l]) => k + '@' + l).join(', ')); }
});
if (dir.indexOf(OF) === 0) { if (/\{\{/.test(html)) { bad++; console.error('hueco sin llenar', dir); } for (const m of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) { const f = path.join(dir, m[1]); if (!fs.existsSync(f)) { bad++; console.error('enlace roto', dir, m[1]); } } continue; }
if (es3d) { if (!/connect-src 'none'/.test(csp)) { bad++; console.error('la vista 3D no debe conectarse a nada', dir); } continue; }
try { acorn.parse(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), { ecmaVersion: 2020 }); } catch (e) { bad++; console.error('sw.js', dir, e.message); }
try { JSON.parse(fs.readFileSync(path.join(dir, 'manifest.webmanifest'), 'utf8')); } catch (e) { bad++; console.error('manifest inválido', dir, e.message); }
}
console.log(bad ? 'CHECK: ' + bad + ' problema(s)' : 'CHECK OK · ' + NJ + ' páginas (' + (1 + require('./i18n').LANGS.length) + ' idiomas × 2D y 3D) + página oficial, ' + nScripts + ' scripts con hash CSP, sin identificadores sin declarar');
process.exit(bad ? 1 : 0);
