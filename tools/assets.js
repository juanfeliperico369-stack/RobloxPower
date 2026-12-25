// Íconos (web, PWA y Android) e imagen para compartir (1200×630) de las dos ediciones, con el propio dibujo del juego.
// Marca: el brazalete tejido con su gema (docs/ESTILO.md §8). Uso: node tools/build.js && node tools/assets.js && node tools/build.js
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), ED = require('./editions');
const R = p => path.join(__dirname, '..', p), DIST = path.resolve(process.env.BDP_SALIDA || R('dist'));
const COL = {
  original: { f: '#0b0b0f', a: '#e0262f', at: '#f2e8d5', b: '#f0b429', bt: '#0f5c66', d: '#0f5c66', g: '#39c8ff', g2: '#c9f1ff', g3: '#1a86bd', o: '#8a1219' },
  anima: { f: '#0a0b14', a: '#6a2bd9', at: '#f2e8d5', b: '#2de0c2', bt: '#1b1238', d: '#1f3a8a', g: '#ff5fd2', g2: '#ffd9f4', g3: '#a62a86', o: '#3b0f7a' }
};
(async () => {
  const b = await chromium.launch();
  await Promise.all(['original', 'anima'].map(async id => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 }), e = ED[id], K = COL[id], out = R(e.icons);
    await p.goto('file://' + path.join(DIST, id === 'anima' ? 'anima' : '', 'index.html') + '?qa=1'); await p.waitForTimeout(500); await p.evaluate(() => document.fonts.ready);
    const icono = async (size, forma, file) => { // forma: lleno · seguro (maskable) · capa (Android, sin fondo) · redondo
      const data = await p.evaluate(([size, forma, K]) => {
        const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), k = size / 512, T = Math.PI * 2, chico = size < 64;
        if (forma === 'redondo') { g.beginPath(); g.arc(size / 2, size / 2, size / 2, 0, T); g.clip(); }
        if (forma !== 'capa') { g.fillStyle = K.f; g.fillRect(0, 0, size, size); }
        g.translate(size / 2, size / 2); const s = k * ({ seguro: .8, capa: .6, redondo: .94 }[forma] || 1); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = K.f;
        g.fillStyle = K.o; g.beginPath(); g.arc(7, 11, 242, 0, T); g.fill();                                  // canto grueso: luz de arriba a la izquierda
        g.lineWidth = 10; __bdp.draw.aro(g, 238, 150, K.a, K.at, chico ? 10 : 16); g.lineWidth = 9; if (!chico) __bdp.draw.aro(g, 150, 118, K.b, K.bt, 14);
        g.fillStyle = K.d; g.beginPath(); g.arc(0, 0, chico ? 150 : 118, 0, T); g.fill(); g.stroke();
        const pol = (c, q) => { g.beginPath(); q.forEach(v => g.lineTo(v[0], v[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }, z = chico ? 1.25 : 1; g.scale(z, z);
        pol(K.f, [[10, -92], [82, 6], [10, 112], [-62, 6]]); pol(K.g, [[0, -98], [70, 0], [0, 98], [-70, 0]]); pol(K.g3, [[70, 0], [0, 98], [0, 26], [30, 0]]); pol(K.g2, [[0, -98], [-70, 0], [-30, 0], [0, -30]]);
        g.lineWidth = 11; pol(0, [[0, -98], [70, 0], [0, 98], [-70, 0]]); g.stroke(); g.lineWidth = 6; pol(0, [[0, -30], [30, 0], [0, 26], [-30, 0]]); g.stroke();
        return c.toDataURL('image/png');
      }, [size, forma, K]);
      const f = path.join(out, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(data.split(',')[1], 'base64'));
    };
    await icono(512, 'lleno', 'icon-512.png'); await icono(192, 'lleno', 'icon-192.png'); await icono(512, 'seguro', 'icon-maskable-512.png'); await icono(180, 'lleno', 'apple-touch-icon.png'); await icono(32, 'lleno', 'favicon.png');
    for (const [d, n] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) { const r = 'android/res/mipmap-' + d + '/ic_launcher'; await icono(n, 'lleno', r + '.png'); await icono(n, 'redondo', r + '_round.png'); await icono(n * 2.25, 'capa', r + '_foreground.png'); }
    // imagen para compartir (Open Graph)
    await p.evaluate(([K, anima]) => {
      const pal = anima ? ['Brazalete', 'del Poder', 'Edición Ánima'] : ['Brazaletes', 'del Poder', 'Edición Nº 1'], sombra = (c, n) => Array.from({ length: n }, (_, i) => `${(i + 1) * .6}px ${i + 1}px 0 ${c}`).join(',');
      document.body.innerHTML = `<div style="position:fixed;inset:0;background:${K.f};overflow:hidden;font-family:Titulos;text-transform:uppercase;font-weight:400"><canvas id="ogc" width="1200" height="630" style="position:absolute;inset:0"></canvas>
        <div style="position:absolute;left:56px;top:92px"><div style="font-size:27px;color:${K.b}">${pal[2]} · Funciona sin internet</div>
        <div style="font-size:138px;line-height:.9;color:#f2e8d5;text-shadow:${sombra(K.a, 11)}">${pal[0]}</div><div style="font-size:120px;line-height:.98;color:${K.b};text-shadow:${sombra(K.d, 9)}">${pal[1]}</div>
        <div style="font-family:Cuerpo;text-transform:none;font-size:37px;font-weight:600;color:#f2e8d5;margin:26px 0 6px">¿Cuánto vale tu poder?</div><div style="font-size:33px;color:${anima ? '#ff5fd2' : '#2dffb3'}">Entrena. Forja. Sobrevive a la Noche.</div></div></div>`;
      const g = document.getElementById('ogc').getContext('2d'), D = __bdp.draw; g.lineWidth = 0.01; g.strokeStyle = K.f; D.zocalo(g, 0, 0, 1200, 46, K.a, K.at, anima ? 3 : 0); D.zocalo(g, 0, 584, 1200, 46, K.b, K.bt, anima ? 4 : 1);
      g.save(); g.translate(925, 322); g.strokeStyle = '#0b0b0f'; g.lineWidth = 6; D.aro(g, 252, 192, K.a, K.at, 20); D.aro(g, 192, 150, K.b, K.bt, 16); g.fillStyle = K.d; g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.restore();
      const av = (x, y, s, L, o) => { g.save(); g.translate(x, y); g.scale(s, s); D.avatar(g, 0, 0, L, o); g.restore(); };
      av(1085, 572, 4.7, D.NPCL.vant, { dir: 0, mad: 1 }); av(775, 574, 4.4, D.NPCL.kira, { dir: 0 }); av(930, 590, 6.6, { skin: '#e0ac69', shirt: '#e0262f', pants: '#1b1b22', hair: '#1b1b22' }, { dir: 0, atk: 1, el: '#39c8ff' });
    }, [K, id === 'anima']);
    await p.waitForTimeout(200); await p.screenshot({ path: path.join(out, 'compartir.png') });
  }));
  await b.close(); console.log('Íconos y compartir.png de las dos ediciones: pwa/ y pwa-anima/');
})();
