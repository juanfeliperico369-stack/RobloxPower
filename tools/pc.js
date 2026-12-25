// Arma los programas de escritorio con Electron.
//   node tools/pc.js <original|anima> <win32|darwin|linux> [arquitectura] [canal]
//     canal pc     (por defecto) → descarga gratis de la página oficial, con anuncios de la casa
//     canal tienda → Versión de Pago (Steam, Epic, Microsoft Store, Amazon): todo desbloqueado y sin anuncios
// Sale en build/pc/salida/<nombre>-<sistema>-<arq>.zip (o .tar.gz en Linux).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [ed = 'original', plat = process.platform, arch = 'x64', canal = 'pc'] = process.argv.slice(2);
const R = p => path.join(__dirname, '..', p), E = require('./editions')[ed]; if (!E) throw new Error('Edición desconocida: ' + ed);
const ver = E.ver || fs.readFileSync(R('src/core.js'), 'utf8').match(/VERSION = '([^']+)'/)[1];
const T = 'build/pc/' + [ed, canal, plat, arch].join('-'), KIT = R('build/pc/kit'), run = (c, a, o) => cp.execFileSync(c, a, Object.assign({ stdio: 'inherit', shell: process.platform === 'win32' && c !== process.execPath }, o));
if (!fs.existsSync(path.join(KIT, 'node_modules/@electron/packager'))) {
  fs.mkdirSync(KIT, { recursive: true }); fs.writeFileSync(path.join(KIT, 'package.json'), '{"private":true}');
  run('npm', ['i', '--no-audit', '--no-fund', '--ignore-scripts', '@electron/packager@20.3.1'], { cwd: KIT });
}
fs.rmSync(R(T), { recursive: true, force: true });
run(process.execPath, [R('tools/build.js'), ed], { env: Object.assign({}, process.env, { BDP_CANAL: canal, BDP_SALIDA: T + '/web' }), stdio: 'ignore' });
const web = R(E.out.replace(/^dist/, T + '/web')), src = R(T + '/app'); fs.mkdirSync(src, { recursive: true });
fs.cpSync(web, path.join(src, 'www'), { recursive: true, filter: f => !/[\\/](_headers|\.nojekyll|sw\.js)$/.test(f) });
fs.copyFileSync(R('pc/main.js'), path.join(src, 'main.js'));
const nombre = E.name.replace(':', ' -');
fs.writeFileSync(path.join(src, 'package.json'), JSON.stringify({ name: E.apk, productName: E.name, version: ver, main: 'main.js', author: 'Juan Felipe Rico', description: E.desc }, null, 2));
// Íconos: .ico y .icns son cajas que admiten PNG adentro; se arman aquí sin programas externos.
const png = n => fs.readFileSync(R(E.icons + '/icon-' + n + '.png')), p192 = png(192), p512 = png(512);
const ico = Buffer.alloc(22); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4); ico[6] = 192; ico[7] = 192; ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(p192.length, 14); ico.writeUInt32LE(22, 18);
fs.writeFileSync(R(T + '/icono.ico'), Buffer.concat([ico, p192]));
const ch = Buffer.alloc(16); ch.write('icns', 0); ch.writeUInt32BE(16 + p512.length, 4); ch.write('ic09', 8); ch.writeUInt32BE(8 + p512.length, 12);
fs.writeFileSync(R(T + '/icono.icns'), Buffer.concat([ch, p512]));
(async () => {
  const { packager } = await import(require('url').pathToFileURL(path.join(KIT, 'node_modules/@electron/packager/dist/index.js')).href);
  const dirs = await packager({ dir: src, name: nombre, executableName: E.apk, platform: plat, arch: arch, electronVersion: '45.8.2', out: R(T + '/paq'), asar: true, overwrite: true, prune: false, quiet: true,
    icon: R(T + '/icono' + (plat === 'darwin' ? '.icns' : '.ico')), appBundleId: E.appId, appVersion: ver, appCopyright: '© 2026 Juan Felipe Rico', appCategoryType: 'public.app-category.role-playing-games', win32metadata: { CompanyName: 'Juan Felipe Rico', FileDescription: E.name, ProductName: E.name } });
  const d = dirs[0], sal = R('build/pc/salida'); fs.mkdirSync(sal, { recursive: true });
  // Electron trae 50 idiomas de su propia interfaz (que el juego no usa): se dejan los nuestros.
  const loc = path.join(d, 'locales'); if (fs.existsSync(loc)) for (const f of fs.readdirSync(loc)) if (!/^(es|en-US|pt-BR|fr|ru|ja|zh-CN)\.pak$/.test(f)) fs.rmSync(path.join(loc, f));
  if (plat === 'darwin' && process.platform === 'darwin') run('codesign', ['--force', '--deep', '-s', '-', path.join(d, nombre + '.app')]);
  const base = E.apk + (canal === 'tienda' ? '-tienda' : '') + '-' + { win32: 'windows', darwin: 'mac', linux: 'linux' }[plat] + '-' + arch, f = path.join(sal, base + (plat === 'linux' ? '.tar.gz' : '.zip'));
  fs.rmSync(f, { force: true });
  if (plat === 'linux') run('tar', ['-czf', f, '-C', path.dirname(d), path.basename(d)]);
  else if (process.platform === 'win32') run('tar', ['-a', '-cf', f, '-C', path.dirname(d), path.basename(d)]);
  else run('zip', ['-qry9', f, path.basename(d)], { cwd: path.dirname(d) });
  console.log(path.relative(R('.'), f), (fs.statSync(f).size / 1048576).toFixed(0) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
