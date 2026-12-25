// Genera docs/BIBLIA.md (Biblia del proyecto) con las tablas sacadas del código real (src/core.js),
// y docs/BIBLIA.pdf con Chromium. Uso: node tools/biblia.js [--sin-pdf]
'use strict';
const fs = require('fs'), path = require('path'), C = require('../src/core.js'), ED = require('./editions');
const R = p => path.join(__dirname, '..', p);
const T = (head, rows) => '| ' + head.join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|\n' + rows.map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n';
const ROL = { ren: 'Mentora del Dojo (origen Discípulo). Disciplina y respiración.', tobias: 'Herrero de Ciudad Forja (origen Mercader). Forja brazaletes, enseña negocio.', kira: 'Guardiana de las Tierras Rotas (origen Superviviente). Patrullas y jefes.', pip: 'Niño guía de la Plaza: tutor, consejos («Pip te dice») y pesca.', heraldo: 'Voz del Coliseo: inscribe al Torneo Mundial y las ligas.', vant: 'El Anfitrión: antagonista que roba «luces» (poder) de los perdedores. Redención en el Acto IV.', dax: 'Chatarrero de las Tierras Rotas; encuentra los fragmentos del Brazalete del Origen.', nima: 'Oráculo de la Plaza: profecías, el Códice y el tono del Acto III.', sol: 'Capitana de los clanes: «en Ánima nadie llega lejos solo».', elio: 'Guardabosques del Bosque de la Niebla (terror/supervivencia).', rosa: 'Abuela de los Huertos del Valle (tycoon de granja).', nar: 'Narración en cajas de cómic.' };
const ZONA = { plaza: 'Hub social: fuente para pescar, tablón de misiones, Pip, Nima, Sol, chat y gestos.', dojo: 'Entrenamiento: saco (ritmo → Fuerza), katas (precisión → Técnica), cascada (respiración 4-4 → Espíritu), estilos marciales.', forja: 'Tycoon: 6 negocios que producen oro aunque no juegues (con tope de caja), yunque, forja de brazaletes, cocina.', tierras: 'Farmeo y peligro: 3 anillos de enemigos (Eco → Lobos/Bandidos → Gólem), jefes Rey Eco y Alfa de Ceniza, PvP con rivales.', coliseo: 'Torneo Mundial de 100: la Noche (supervivencia a oscuras con linterna), El Cerco (top 32 → 16) y duelos 1 contra 1.', bosque: 'Terror/supervivencia: linterna con combustible, cofres, susurros, Sombras Cazadoras; sales con vida o pierdes la bolsa.', huertos: 'Tycoon de granja: parcelas, riego, cosecha, mejoras y ayudantes automáticos.', villa: 'Roleplay/hogar: tu casa, 8 muebles con confort (acelera la energía), mascotas.' };
let md = `# Biblia del proyecto · Brazaletes del Poder

> Documento maestro del videojuego: visión, mundo, historia, personajes, sistemas, economía, ética, estética, tecnología y ediciones.
> Las tablas de datos se generan del código real (\`src/core.js\`, versión de reglas **${C.VERSION}**) con \`node tools/biblia.js\`, así que no se desactualizan.
> Autor y titular: el creador del proyecto (GitHub \`juanfeliperico369-stack\`). Desarrollo asistido por IA bajo su dirección (ver \`docs/DERECHOS-DE-AUTOR.md\`).

## 1. Identidad
- **Título:** Brazaletes del Poder (Edición Original) · **Brazalete del Poder: Ánima** (segunda edición).
- **Lema:** «¿Cuánto vale tu poder?» · «Entrena. Forja. Sobrevive a la Noche.»
- **Géneros:** RPG de acción, artes marciales, superpoderes, aventura, fantasía, terror ligero, peleas, supervivencia, anime/cómic, roleplay, tycoon, simulación y *clicker*.
- **Público:** 7 a 25 años. La historia madura con el jugador: Acto I (descubrir), II (competir), III (el precio del poder), IV (perdón y reparación), V (la memoria y quién escribe la historia).
- **Plataformas:** web sin conexión (PWA), Windows, macOS, Linux, Android (y iOS cuando haya cuenta de Apple) y Roblox. **Idiomas:** español, inglés, portugués, francés, ruso, japonés y chino simplificado.
- **Modelo:** Versión Normal gratis (un anuncio por nivel, todo se gana jugando) y Versión de Pago de 2,99 USD (todo abierto, sin anuncios). Ver \`docs/MERCADO-Y-LANZAMIENTO.md\`.
- **La historia entera para leer:** \`docs/HISTORIA-COMPLETA.md\` y su PDF.
- **Misión:** un juego donde crecer depende de lo que haces, no de lo que pagas. **Visión:** que niñas, niños y jóvenes aprendan disciplina, amistad y perdón jugando, sin trucos que exploten su atención o su dinero.

## 2. Pilares de diseño
1. **El poder se gana:** Poder = (Fuerza + Técnica + Espíritu) × multiplicador del brazalete × (1 + legado). Todo se entrena con minijuegos de habilidad.
2. **El riesgo del torneo:** cien entran, uno gana; perder cuesta un porcentaje de poder según el puesto (el primer torneo con tope de ${C.TOUR.firstCap} %), pero **los brazaletes nunca se pierden** y parte de lo perdido vuelve como **legado** (${C.TOUR.legado * 100} %).
3. **Negocio que trabaja por ti:** tycoon de forja y granja con producción sin conexión (con tope, para no premiar el abandono ni castigar el descanso).
4. **Comunidad sana:** amigos, grupos, clanes cooperativos (todos ganan algo), gestos y chat rápido sin texto libre.
5. **Ética por diseño:** nada de cajas de botín pagadas, precios claros, lo comprado no se pierde, pausas saludables (Ánima), sin castigos por rachas.

## 3. El mundo: Ánima
Ánima es un pueblo donde cada persona nace con un **brazalete** que «no responde a lo que deseas, sino a lo que haces». Cada temporada, **Vant, el Anfitrión**, organiza el **Torneo Mundial**: cien participantes, uno gana. Lo que nadie dice es que las «luces» que pierden los vencidos no desaparecen: Vant las guarda en frascos. El **Brazalete del Origen**, roto en siete fragmentos, guarda la verdad sobre el primer reparto de poder.

### 3.1 Zonas
${T(['Zona', 'Tipo', 'Qué se hace'], Object.entries(C.ZONES).map(([k, z]) => [z.n, z.k, ZONA[k] || '']))}
### 3.2 Personajes
${T(['Personaje', 'Papel'], Object.entries(C.NPC).map(([k, n]) => ['**' + n.n + '**', ROL[k] || '']))}
### 3.3 Orígenes del jugador
${T(['Origen', 'Historia', 'Empieza en'], Object.entries(C.ORIG).map(([k, o]) => [o.n, o.d, C.ZONES[o.z].n]))}
## 4. Historia (${C.STORY.length} misiones en 4 actos + epílogo)
${T(['#', 'Acto', 'Misión', 'Objetivo'], C.STORY.map((s, i) => [i + 1, s.act <= 4 ? ['I', 'II', 'III', 'IV'][s.act - 1] : 'Epílogo', s.t, typeof s.h === 'string' ? s.h : s.h ? Object.values(s.h).join(' / ') : 'Habla con tu mentor']))}
**Final del Acto III (decisión):** *Compartir* el Brazalete del Origen (título «Corazón de Ánima», todos los rivales se fortalecen) o *Coronarse* (brazalete Origen, título «Nuevo Anfitrión»). El Acto IV cambia sus diálogos según la decisión.

### 4.1 Misiones secundarias
${T(['Misión', 'Quién', 'Premio especial'], C.SIDE.map(q => [q.t, C.NPC[q.who].n, [q.title ? 'Título «' + q.title + '»' : '', (C.PETS.find(p => p.q === q.id) || {}).n ? 'Mascota ' + C.PETS.find(p => p.q === q.id).n : ''].filter(Boolean).join(' · ') || '—']))}
### 4.2 Códice del Origen (fragmentos)
${C.FRAG.map((f, i) => (i + 1) + '. **' + f.t + '**').join('\n')}

## 5. Sistemas
### 5.1 Elementos y afinidades
${T(['Elemento', 'Poder especial', 'Fuerte contra', 'Desbloqueo'], Object.entries(C.EL).map(([k, e]) => [e.ic + ' ' + e.n, e.sk, (C.strongVs(k) ? C.EL[C.strongVs(k)].n : '—'), e.lock ? 'Historia (' + e.lock + ')' : 'Inicial']))}
Daño ×1,25 si eres fuerte contra el rival, ×0,8 si eres débil.

### 5.2 Brazaletes, rangos y ligas
- Calidades: ${C.TIERS.map(t => t.n + ' ×' + t.m).join(' · ')}. Forjar uno nuevo cuesta ${C.NEWB.o} oro y ${C.NEWB.ch} chispas; la maestría del brazalete sube al derrotar enemigos.
- Rangos: ${C.RANKS.map(r => r[1] + ' (' + C.fmt(r[0]) + ')').join(' · ')}.
${T(['Liga', 'Poder mínimo', 'Rivales', 'Premios', 'Título del campeón'], C.LEAGUES.map(l => [l.ic + ' ' + l.n, C.fmt(l.req), '×' + l.pw, '×' + l.rw + ' oro · ×' + l.gm + ' gemas', l.title]))}
### 5.3 Torneo Mundial
1. **La Noche** (${C.TOUR.nightT}+ s según liga): 100 participantes a oscuras; tu linterna y la de tus aliados te protegen de las Sombras. Pasan ${C.TOUR.cut}.
2. **El Cerco** (${C.TOUR.cercoT} s): el anillo se cierra; pasan ${C.TOUR.cut2}.
3. **Duelos** 1 contra 1 hasta la final; en el Acto III la final es contra Vant.
- Pérdida por puesto (rangos por tramo), primer torneo con tope, el campeón no pierde, abandonar aplica el peor puesto que tenías.

### 5.4 Economía
- Monedas: **oro** (se gana jugando), **chispas ✧** (enemigos y cofres; forja), **gemas ◆** (logros, misiones, diarias; en Roblox también se compran).
- Negocios de Forja: ${C.BLD.map(b => b.n).join(', ')}. Producción con hitos de nivel y caja con tope sin conexión.
- Tienda de gemas: ${C.SHOP.map(s => s.n + ' (' + s.g + ' ◆)').join(', ')}. **Sin cajas aleatorias pagadas.**

### 5.5 Vida en Ánima
- **Clanes:** ${C.CLANS.map(c => c.n).join(', ')} — semanas cooperativas, todos reciben premio.
- **Eventos semanales:** ${C.EVENTS.map(e => e.n + ' (' + e.d + ')').join(' · ')}.
- **Casa (Villa Serena):** ${C.FURN.map(f => f.n).join(', ')}. **Mascotas:** ${C.PETS.map(p => p.n).join(', ')} (se ganan con secundarias, no se compran).
- **Estilos marciales:** ${Object.values(C.STYLES).map(s => s.n + ': ' + s.d).join(' · ')}
- **Pesca:** ${C.FISH.map(f => f.n).join(', ')}. **Cocina**, **logros** (${C.ACH.length}), **misiones diarias** (3 al día) y **amistad** con los 99 jugadores-bot.

## 6. Ética y bienestar (no negociables)
- Sin cajas de botín pagadas, sin «gacha», sin presión de tiempo para pagar, sin castigo por no entrar un día.
- Lo comprado nunca se pierde (los brazaletes de pago no se pierden en el torneo).
- Chat rápido con frases fijas y gestos: no hay texto libre entre jugadores (protección infantil). Nombres filtrados.
- Accesibilidad: texto grande, modo calma (sin destellos), vibración opcional, controles táctiles y teclado.
- Ánima añade: dificultad Relajado/Normal/Desafío, recordatorio de pausa cada 45 min con resumen de la sesión.

## 7. Estética
- **Revista de cómic** inspirada en «Evolución Musical» (EMSAY) del autor: bandas, papel crema, tinta negra, tramas de puntos, tipografía condensada en mayúsculas, viñetas, onomatopeyas.
- Paleta Original: tinta #0b0b0f, papel #f2e8d5, rojo #e0262f, mostaza #f0b429, petróleo #0f5c66 y acentos neón. **Ánima:** tinta azul noche #0a0b14, violeta #7b2cff, menta #2de2c4.
- Render 2.5D en Canvas con contorno de cómic, luz de linterna en una sola pasada, música y efectos sintetizados (sin archivos de audio).

## 8. Tecnología
- **Un solo núcleo de reglas** (\`src/core.js\`, sin DOM) usado por el juego, el simulador, el bot y la generación de datos para Roblox.
- **Juego web:** \`src/game.js\` (motor, mapas, combate, torneo) + \`src/ui.js\` (interfaz) + \`src/style.css\` → un solo HTML offline por edición (\`tools/build.js\`), PWA con service worker y CSP por hash.
- **Crónicas de Ánima (v0.10):** historia procedural de 3 capítulos armada con fragmentos escritos a mano (${C.HILOS.length} hilos, ${C.TEMPS.length} temporadas narrativas, rival que recuerda, Anales con tu nombre) y armario de ${C.COSM.length} cosméticos que nunca dan poder. Detalle: \`docs/HISTORIA-VIVA.md\`; estilo: \`docs/ESTILO.md\`; reparto entre IA: \`docs/PLAN-UNICO.md\`.
- **Vista 3D (v0.9; completa en 0.11):** \`src/3d/juego3d.js\`, un motor WebGL 1 propio y sin librerías (tonos de cómic + contorno de tinta), sobre el MISMO \`core.js\` y la MISMA partida. Desde la 0.11 trae las 8 zonas, la historia con diálogos, las Crónicas, el Armario visible, el Torneo completo, la pesca, la cocina y funciona sin conexión. El mundo 3D se describe una sola vez en \`src/mundo3d.js\` (${require('../src/mundo3d.js').PIEZAS.length} piezas, ${require('../src/mundo3d.js').ESTACIONES.length} estaciones) y se traduce a Roblox (\`Mundo.luau\` + \`ConstruirMundo\`). Detalle: \`docs/3D-Y-ROBLOX.md\`.
- **Roblox:** \`roblox/\` (Rojo). \`Reglas.luau\` es la traducción del núcleo; \`Datos.luau\` y \`Golden.luau\` se generan desde JS; ${'3745'} casos verifican que Luau = JS.
- **Calidad:** verificador estático, simulador (120 partidas), bot de navegador (todas las zonas y modos, sin conexión, celular modesto con CPU 4× más lenta), verificación del sitio publicado.
- **Android:** Capacitor 6, dos apps con firmas distintas.

## 9. Ediciones
${T(['', 'Original', 'Ánima'], [['Nombre', ED.original.name, ED.anima.name], ['Versión', C.VERSION, ED.anima.ver + ' (reglas ' + C.VERSION + ')'], ['Web', ED.original.site, ED.anima.site], ['Android', ED.original.appId, ED.anima.appId], ['Firma', 'Llave «bdp-original»', 'Llave «bdp-anima»'], ['Partida', 'Mismo formato (se puede exportar/importar entre ediciones)', 'Ídem; además «Traer de la Original»'], ['Vista 3D (beta)', ED.original.site + '3d/', ED.anima.site + '3d/'], ['Diferencias', 'La idea del autor tal cual', 'Dificultad, zonas guiadas por la historia, viñetas por acto, pausas saludables, otra identidad visual']])}
### 9.1 El mundo en 3D (de \`src/mundo3d.js\`, el mismo en la web y en Roblox)
${T(['Estación', 'Zona', 'Qué hace', 'Regla que usa'], require('../src/mundo3d.js').ESTACIONES.map(e => [e.id, C.ZONES[e.zona].n, e.txt, ({ entrenar: 'train(' + (e.act || '') + ')', oro: 'tapOro + buyB', pelea: 'combat · foeStats · killReward', info: 'texto · stepObj/ev(talk)', torneo: 'makeField · nightOrder · aliveAt · duelP · rankLoss · applyTour', huerto: 'farmWater · farmHarvest · farmBuy', bosque: 'foeStats(sombra) · bankBag', cofre: 'chestLoot', pesca: 'fishRoll · fishCatch', cocina: 'cookRound', yunque: 'tapOro · ev(anvil)', casa: 'furnBuy · setLook · setPet · comfort', gato: 'ev(find) · sideReady' })[e.k]]))}
## 10. Hoja de ruta
Ver \`docs/MERCADO-Y-LANZAMIENTO.md\` (futuro, mercado y lanzamiento), \`docs/RELEVO.md\` (estado y próximos pasos) y \`docs/GUIA.md\` (manual técnico).
`;
fs.writeFileSync(R('docs/BIBLIA.md'), md);
console.log('docs/BIBLIA.md', (md.length / 1024).toFixed(0) + ' KB');
module.exports.mdToHtml = mdToHtml;
function inline(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>'); }
function letrasPdf() { const f = n => fs.readFileSync(R('src/fonts/' + n + '.woff2')).toString('base64'); return '@font-face{font-family:T;src:url(data:font/woff2;base64,' + f('titulos') + ')}@font-face{font-family:C;font-weight:400 800;src:url(data:font/woff2;base64,' + f('cuerpo') + ')}'; }
function mdToHtml(src, title) {
  const L = src.split('\n'), o = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; o.push('<h' + n + '>' + inline(l.slice(n + 1)) + '</h' + n + '>'); i++; }
    else if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]); const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim())); o.push('<table><tr>' + cells(rows[0]).map(c => '<th>' + c + '</th>').join('') + '</tr>' + rows.slice(2).map(r => '<tr>' + cells(r).map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table>'); }
    else if (/^\s*([-*]|\d+\.) /.test(l)) { const ol = /^\s*\d+\./.test(l), it = []; while (i < L.length && /^\s*([-*]|\d+\.) /.test(L[i])) it.push(inline(L[i++].replace(/^\s*([-*]|\d+\.) /, ''))); o.push((ol ? '<ol>' : '<ul>') + it.map(x => '<li>' + x + '</li>').join('') + (ol ? '</ol>' : '</ul>')); }
    else if (/^> /.test(l)) { const q = []; while (i < L.length && /^> /.test(L[i])) q.push(inline(L[i++].slice(2))); o.push('<blockquote>' + q.join('<br>') + '</blockquote>'); }
    else if (/^```/.test(l)) { const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++].replace(/&/g, '&amp;').replace(/</g, '&lt;')); i++; o.push('<pre>' + c.join('\n') + '</pre>'); }
    else if (l.trim() === '') i++;
    else { const p = []; while (i < L.length && L[i].trim() && !/^(#|\||>|```|\s*([-*]|\d+\.) )/.test(L[i])) p.push(inline(L[i++])); o.push('<p>' + p.join(' ') + '</p>'); }
  }
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>' + title + '</title><style>' + letrasPdf() + 'body{font:10.5pt/1.45 C,sans-serif;color:#111;margin:0 8mm}h1{font:30pt/1 T,sans-serif;text-transform:uppercase;border-bottom:6px solid #e0262f;padding-bottom:4px}h2{font:18pt/1.1 T,sans-serif;text-transform:uppercase;background:#0b0b0f;color:#f0b429;padding:4px 8px;margin-top:22px}h3{font:14pt/1.1 T,sans-serif;color:#8a1219}table{border-collapse:collapse;width:100%;margin:8px 0;font:9pt C,sans-serif}th{background:#f0b429;text-align:left}th,td{border:1px solid #333;padding:3px 5px;vertical-align:top}code{font:9pt monospace;background:#eee;padding:0 2px}blockquote{border-left:5px solid #f0b429;margin:8px 0;padding:4px 10px;background:#f7f0e0}pre{background:#f4f4f4;padding:6px;font-size:8.5pt;white-space:pre-wrap}</style></head><body>' + o.join('\n') + '</body></html>';
}
async function pdf(mdFile, pdfFile, title) {
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage();
  await p.setContent(mdToHtml(fs.readFileSync(mdFile, 'utf8'), title)); await p.pdf({ path: pdfFile, format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '8mm', right: '8mm' }, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:8px Arial;width:100%;text-align:center;color:#666">' + title + ' · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
  await b.close(); console.log(path.relative(R('.'), pdfFile));
}
module.exports.pdf = pdf;
if (require.main === module && !process.argv.includes('--sin-pdf')) pdf(R('docs/BIBLIA.md'), R('docs/BIBLIA.pdf'), 'Biblia · Brazaletes del Poder');
