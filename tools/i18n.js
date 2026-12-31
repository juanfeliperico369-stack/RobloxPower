// Idiomas de la web (F4). Traduce en el ARMADO los textos que ve el jugador; el código fuente y las reglas
// (y por tanto Roblox y las pruebas de paridad) siguen en español. Diccionarios: i18n/en.json, i18n/pt.json,
// con la frase en español (sin espacios en los bordes) como clave.
//   node tools/i18n.js              → i18n/frases.json (todas las frases candidatas) y lo que falta en cada idioma
//   node tools/i18n.js --comprobar  → falla si hay frases nuevas sin traducir (lo corre la CI)
//   node tools/i18n.js faltan en    → la lista de lo que falta, una frase por línea
'use strict';
const fs = require('fs'), path = require('path'), acorn = require('acorn'), walk = require('acorn-walk');
const R = p => path.join(__dirname, '..', p);
const FUENTES = ['src/core.js', 'src/game.js', 'src/ui.js', 'src/guardia.js', 'src/ruta.js', 'src/coop.js', 'src/brazo.js', 'src/tira.js', 'src/mundo3d.js', 'src/3d/juego3d.js', 'src/3d/vida3d.js'], HTMLS = ['src/shell.html', 'src/brazo.html', 'src/3d/shell.html', 'src/oficial.html'];
// Orden del selector. El español es la fuente y vive en la raíz; cada idioma nuevo es una línea aquí y un i18n/<código>.json.
const NOMBRES = { es: 'Español', en: 'English', pt: 'Português', fr: 'Français', ru: 'Русский', ja: '日本語', zh: '简体中文' }, LANGS = Object.keys(NOMBRES).filter(l => l !== 'es');
const LETRAS = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2}/;
// Partes de un texto: etiquetas HTML y entidades se conservan; el resto se traduce por trozos.
function trozos(s) { return s.split(/(<[^>]*>|&[a-z#0-9]+;|\{\{[A-Z0-9_]+\}\})/); }
function esTexto(t, entre) {
  const x = t.trim();
  if (!LETRAS.test(x)) return false;
  if (entre && /^[a-záéíóúñ]+$/.test(x)) return true;                     // <b>nunca</b>
  if (/^[a-z][\w-]*$/.test(x) && x === t) return false;                  // identificador suelto: 'oro', 'perfil'
  if (/^[\w-]+(\.[\w-]+)+$|^[#.][\w-]|^\w+\(|[{};]\s*$|^https?:|\/\//.test(x)) return false; // archivos, selectores, código, URLs
  if (/^[\w-]+:\s*[^ ]+;?$/.test(x) && !/ /.test(x.replace(/^[\w-]+:\s*/, ''))) return false; // css suelto
  if (/^(?:[\w-]+=["'][^"']*["']\s*)+$/.test(x)) return false;
  return true;
}
function literales(src) {
  const ast = acorn.parse(src, { ecmaVersion: 2023, ranges: true }), out = [];
  walk.fullAncestor(ast, (n, anc) => {
    const p = anc[anc.length - 2];
    if (n.type === 'Literal' && typeof n.value === 'string') {
      if (p && p.type === 'Property' && p.key === n) return;
      if (p && p.type === 'MemberExpression' && p.property === n) return;
      if (p && p.type === 'CallExpression' && p.callee.type === 'MemberExpression' && /^(getItem|setItem|removeItem|getElementById|querySelector|querySelectorAll|matches|closest|getAttribute|setAttribute|hasAttribute|classList|add|remove|toggle|contains|addEventListener|createElement|startsWith|indexOf|split|join|replace|test)$/.test(p.callee.property.name || '') && p.arguments[0] === n) return;
      if (p && p.type === 'BinaryExpression' && /^[!=]==?$/.test(p.operator)) return;   // comparaciones: son claves
      if (p && p.type === 'SwitchCase') return;
      out.push({ s: n.start + 1, e: n.end - 1, v: n.value, q: src[n.start] });
    }
    if (n.type === 'TemplateElement') out.push({ s: n.start, e: n.end, v: n.value.cooked, q: '`' });
  });
  return out;
}
const ETQ = t => /^<[^>]*>$/.test(t);
function frasesDe(v) { const r = []; if (/^[a-z][\w-]*$/.test(v)) return r; const p = trozos(v); p.forEach((t, i) => { if (!/^</.test(t) && !/^&/.test(t) && !/^\{\{/.test(t) && esTexto(t, i > 0 && i < p.length - 1 && ETQ(p[i - 1]) && ETQ(p[i + 1]))) r.push(t.trim()); }); return r; }
function htmlFrases(h) { const r = []; h = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ''); for (const m of h.matchAll(/>([^<]+)</g)) if (esTexto(m[1])) r.push(m[1].trim()); for (const m of h.matchAll(/\b(?:aria-label|title|placeholder|alt|content)="([^"]+)"/g)) if (esTexto(m[1]) && / /.test(m[1])) r.push(m[1].trim()); return r; }
// Traducción de una frase con sus bordes y mayúsculas
function trad(t, D) { const x = t.trim(); if (!x) return t; const y = D[x]; if (y === undefined) return t; const i = t.indexOf(x); return t.slice(0, i) + y + t.slice(i + x.length); }
function tradTexto(v, D) { if (/^[a-z][\w-]*$/.test(v)) return v; const p = trozos(v); return p.map((t, i) => /^</.test(t) ? t.replace(/\b(aria-label|title|placeholder|alt)="([^"]+)"/g, (m, a, b) => a + '="' + trad(b, D) + '"') : /^&|^\{\{/.test(t) ? t : esTexto(t, i > 0 && i < p.length - 1 && ETQ(p[i - 1]) && ETQ(p[i + 1])) ? trad(t, D) : t).join(''); }
function escJS(s, q) { let r = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); if (q === '`') return r.replace(/`/g, '\\`').replace(/\$\{/g, '\\${'); return r.split(q).join('\\' + q); }
function traducirJS(src, D) {
  if (!D) return src;
  const ls = literales(src).sort((a, b) => b.s - a.s);
  for (const l of ls) { const nv = tradTexto(l.v, D); if (nv !== l.v) src = src.slice(0, l.s) + escJS(nv, l.q) + src.slice(l.e); }
  return src;
}
function traducirHTML(h, D) {
  if (!D) return h;
  return h.replace(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)|>([^<]+)<|\b(aria-label|title|placeholder|alt|content)="([^"]+)"/g, (m, keep, txt, a, v) => keep ? m : txt !== undefined ? '>' + (esTexto(txt) ? trad(txt, D) : txt) + '<' : a + '="' + (esTexto(v) ? trad(v, D) : v) + '"');
}
function dic(lang) { const f = R('i18n/' + lang + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }
function todas() {
  const set = new Map();
  for (const f of FUENTES) for (const l of literales(fs.readFileSync(R(f), 'utf8'))) for (const x of frasesDe(l.v)) if (!set.has(x)) set.set(x, f);
  for (const f of HTMLS) for (const x of htmlFrases(fs.readFileSync(R(f), 'utf8'))) if (!set.has(x)) set.set(x, f);
  return set;
}
module.exports = { traducirJS, traducirHTML, tradTexto, dic, todas, LANGS, NOMBRES };
if (require.main === module) {
  const all = todas(), arr = [...all.keys()];
  fs.writeFileSync(R('i18n/frases.json'), JSON.stringify(arr, null, 1) + '\n');
  // i18n/igual.json: frases que se dejan igual a propósito (nombres propios, marcas, fragmentos de código).
  const IG = new Set(fs.existsSync(R('i18n/igual.json')) ? JSON.parse(fs.readFileSync(R('i18n/igual.json'), 'utf8')) : []); let falta = 0;
  for (const l of LANGS) { const D = dic(l), miss = arr.filter(x => D[x] === undefined && !IG.has(x)); falta += miss.length; console.log(l + ': ' + (arr.length - miss.length) + '/' + arr.length + ' listas (' + IG.size + ' iguales a propósito)' + (miss.length ? ' · FALTAN ' + miss.length + ': ' + miss.slice(0, 8).map(x => JSON.stringify(x)).join(', ') : '')); }
  if (process.argv[2] === '--comprobar' && falta) { console.error('I18N: hay frases nuevas sin traducir. Tradúcelas en i18n/<idioma>.json (todos los idiomas) (o añádelas a i18n/igual.json si no se traducen).'); process.exit(1); }
  if (process.argv[2] === 'faltan') { const D = dic(process.argv[3] || 'en'), IG2 = new Set(fs.existsSync(R('i18n/igual.json')) ? JSON.parse(fs.readFileSync(R('i18n/igual.json'), 'utf8')) : []); process.stdout.write(arr.filter(x => D[x] === undefined && !IG2.has(x)).map(x => JSON.stringify(x)).join('\n') + '\n'); }
}
