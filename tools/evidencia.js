// Manifiesto de evidencia de autoría: huellas SHA-256 de los archivos del proyecto, de las ediciones
// publicadas y (opcional) de los APK/AAB, más el historial de commits. Uso: node tools/evidencia.js [archivos extra...]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), C = require('../src/core.js'), ED = require('./editions');
const h = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) { const r = path.join(d, f); if (fs.statSync(path.join(ROOT, r)).isDirectory()) walk(r); else files.push(r); } })('src');
for (const d of ['tools', 'roblox', 'pwa', 'pwa-anima']) (function walk(x) { for (const f of fs.readdirSync(path.join(ROOT, x)).sort()) { const r = path.join(x, f); if (fs.statSync(path.join(ROOT, r)).isDirectory()) walk(r); else files.push(r); } })(d);
for (const f of ['dist/index.html', 'dist/anima/index.html', 'dist/3d/index.html', 'dist/anima/3d/index.html', 'docs/BIBLIA.md', 'docs/BIBLIA.pdf', 'LICENSE', 'README.md']) if (fs.existsSync(path.join(ROOT, f))) files.push(f);
let log = ''; try { log = execSync('git log --reverse --format="%h %ad %s" --date=iso-strict', { cwd: ROOT }).toString().trim(); } catch (e) { }
const extra = process.argv.slice(2).filter(f => fs.existsSync(f));
let md = '# Evidencia de autoría · Brazaletes del Poder\n\nGenerado: ' + new Date().toISOString() + ' · reglas ' + C.VERSION + ' · Ánima ' + ED.anima.ver + '\n\n';
md += 'Cada línea es la huella SHA-256 de un archivo. Cualquier cambio en el archivo cambia la huella: sirve para demostrar qué versión existía en esta fecha.\n\n';
if (extra.length) md += '## Archivos publicados (APK/AAB/web)\n```\n' + extra.map(f => h(f) + '  ' + path.basename(f)).join('\n') + '\n```\n\n';
md += '## Archivos del proyecto\n```\n' + files.map(f => h(path.join(ROOT, f)) + '  ' + f.split(path.sep).join('/')).join('\n') + '\n```\n\n## Historial (commits)\n```\n' + log + '\n```\n';
md += '\nHuella de este listado (sin esta línea): ' + crypto.createHash('sha256').update(md).digest('hex') + '\n';
fs.writeFileSync(path.join(ROOT, 'docs/EVIDENCIA.md'), md); console.log('docs/EVIDENCIA.md · ' + (files.length + extra.length) + ' archivos');
