// Lista de productos para cargar en las tiendas, sacada del juego y de tools/negocio.js. Uso: node tools/productos.js → docs/PRODUCTOS.csv
'use strict';
const fs = require('fs'), path = require('path'), C = require('../src/core.js'), N = require('./negocio');
const q = t => '"' + String(t).replace(/"/g, '""') + '"', L = [['id', 'tipo', 'nombre', 'descripcion', 'precio_android_ios', 'robux_sugerido']];
L.push(['completo', 'no consumible', 'Versión completa', 'Sin anuncios, los 100 niveles de premios, todas las temporadas y zonas, y saltar la historia. Para siempre.', N.precio, 'PRODUCTO_COLECCION · 399']);
L.push(['propina', 'consumible', 'Propina para el autor', 'No da nada a cambio, solo las gracias.', N.propina, 'PRODUCTO_PROPINA · 49']);
for (const c of C.COSM) L.push(['cos_' + c.id, 'no consumible', c.n, c.h || '', N.precios[c.cat], c.rbx || 'no se vende (trofeo)']);
fs.writeFileSync(path.join(__dirname, '../docs/PRODUCTOS.csv'), '\ufeff' + L.map(r => r.map(q).join(',')).join('\n') + '\n'); console.log('docs/PRODUCTOS.csv · ' + (L.length - 1) + ' productos');
