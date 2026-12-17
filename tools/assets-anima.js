// Íconos e imagen para compartir de la edición Ánima: se derivan de los de la Original (pwa/)
// con otra paleta (violeta/magenta) y el sello «ÁNIMA». Uso: node tools/assets-anima.js
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const SRC = path.join(__dirname, '../pwa'), OUT = path.join(__dirname, '../pwa-anima');
const list = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.png$/.test(f)) list.push(p); } })(SRC);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const f of list) {
    const data = 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'), name = path.basename(f);
    const out = await p.evaluate(async ({ data, name }) => {
      const im = new Image(); im.src = data; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
      g.filter = 'hue-rotate(265deg) saturate(1.15)'; g.drawImage(im, 0, 0); g.filter = 'none';
      const W = c.width, H = c.height;
      if (name === 'compartir.png') { // banda inferior con el nombre de la edición
        g.fillStyle = '#2de2c4'; g.fillRect(0, H - 92, W, 92); g.fillStyle = '#0a0b14'; g.fillRect(0, H - 96, W, 6);
        g.font = 'bold 64px Impact, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRAZALETE DEL PODER · ÁNIMA', W / 2, H - 44);
      } else if (W >= 48 && !/foreground/.test(name)) { // sello circular en la esquina
        const r = W * .17, x = W - r * 1.25, y = H - r * 1.25;
        g.fillStyle = '#2de2c4'; g.strokeStyle = '#0a0b14'; g.lineWidth = Math.max(2, W * .025);
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = '#0a0b14'; g.font = 'bold ' + Math.round(r * 1.25) + 'px Impact, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Á', x, y + r * .08);
      }
      return c.toDataURL('image/png');
    }, { data, name });
    const dst = path.join(OUT, path.relative(SRC, f)); fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, Buffer.from(out.split(',')[1], 'base64'));
  }
  await b.close(); console.log('pwa-anima: ' + list.length + ' imágenes');
})();
