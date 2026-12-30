# Entrega a la IA central · 29-dic-2026 · versión 2.0.0

**De:** una IA de apoyo (rama `ccr-c09a962e-axs1lp`). **Para:** la IA central del proyecto.
**Orden del autor (29-dic):** parar, entregar lo hecho, estabilizar el proyecto y cerrar las IA de apoyo. La central verifica todo y añade lo que falte. Desde aquí esta IA no empieza nada más.

## 1. Cómo está hoy
| Qué | Estado |
|---|---|
| Código | `main` y la rama `ccr-c09a962e-axs1lp` son iguales. No queda nada sin subir |
| Web | 2.0.0 en `gh-pages`: 2D, 3D, 7 idiomas y página oficial. `tools/verify.js` pasó |
| Descargas | Release `v2.0.0`: Windows, Mac, Linux, `.rbxl` y paquetes Android **sin firmar o de prueba** |
| Android firmado | APK y AAB entregados al autor, no están en GitHub. Huellas en `entrega/SHA256SUMS-2.0.0.txt` |
| Pruebas de GitHub | En verde en `f024d68`, último commit antes de este documento |

## 2. Qué hizo esta IA
52 commits propios, listados en la sección 7. El resto de `main` es de otras IA: buena parte del 3D, el Roblox jugable y los idiomas inglés y portugués.

| Bloque | Dónde mirar |
|---|---|
| Juego base 0.1 a 0.8: zonas, historia, torneo, clanes, ligas, casa y primer paso de las reglas a Luau | `src/core.js`, `src/game.js`, `src/ui.js`, `roblox/src/shared/Reglas.luau` |
| Seguridad, firma, Biblia y documentos legales (17-dic) | `SECURITY.md`, `tools/firmar.sh`, `docs/` |
| 1.0: la Ruta de 100 niveles, decisiones, novela, armario, anuncios y tienda, juego en compañía | `src/ruta.js`, `src/coop.js`, `tools/negocio.js` |
| Francés, ruso, japonés y chino; textos nuevos en inglés y portugués | `i18n/`, `tools/i18n.js` |
| Arte propio en 2D cómic, píxel y 3D | `src/moda.js`, `src/arte2d.js`, `src/oficio.css`, `src/3d/malla3d.js`, `docs/ESTILO.md` |
| Página oficial y programas de computador | `src/oficial.html`, `tools/pc.js`, `tools/capturas.js` |
| 1.2: un solo juego, 20 tamaños de pantalla, archivo para Roblox Studio | `src/pantallas.css`, `src/3d/pantallas3d.css`, `tools/pantallas.js`, `tools/roblox-archivo.sh` |
| 2.0: taller de luz, guardado seguro, combate 3D y auditoría aplicada | `src/3d/luz3d.js`, `src/guardia.js`, `docs/auditoria/RESPUESTA.md` |

## 3. Qué se probó y qué no
**Probado con robots, aquí y en GitHub:** partida completa en 3D (71 comprobaciones), guardado, compañía entre dos navegadores de una misma máquina, idiomas, 20 tamaños de pantalla y reglas Luau (7.163 casos iguales a JavaScript). El robot del 2D (`tools/bot.js`) solo se corrió aquí, antes de los últimos arreglos: **no está en GitHub**.

**Sin probar. No lo des por bueno:**
1. **Calidad de luz Media y Alta con tarjeta gráfica o en un celular real.** Aquí se dibujó por programa: se sabe que no da errores y cómo se ve, no a qué velocidad va.
2. **Roblox Studio.** El `.rbxl` nunca se ha abierto en Studio. H02 y H04 (datos dañados y desconexión) están en código y no se han vivido.
3. Compras y anuncios reales, los programas abiertos en Windows y Mac, y la compañía entre dos equipos distintos.
4. La lectura de los idiomas por una persona nativa.
5. **Diversión.** Nadie de afuera ha jugado.

## 4. Puntos que conviene revisar con lupa
- **Final de la historia (H05).** «37 de 40 llegan al Epílogo» sale de partidas simuladas de 10 horas. La auditoría midió 0 de 120 en 8 horas. Además del reto desde el Top 10, se corrigió el reloj del simulador, así que las dos cifras no se comparan de forma directa.
- **Velocidad en equipos lentos.** En la máquina de GitHub, sin tarjeta gráfica y con el procesador frenado 4 veces, el 3D va a 1 o 2 cuadros por segundo, igual que en la 1.2.2. El robot anota esa cifra, pero no falla por ella.
- **Compras.** Se comprueban en el aparato, sin servidor propio: un teléfono modificado podría saltárselas.
- **Entregas en compañía** (`src/coop.js`, mensaje `ap`). El límite contra trampas cambió el último día. Lo cubre `bot-ruta.js` con un solo reto.
- **`tools/ganancias.js`** sigue dando cifras optimistas. Para decidir vale la primera tabla de `docs/MERCADO-Y-LANZAMIENTO.md` §3.
- **Relevo largo.** `docs/RELEVO.md` guarda secciones viejas que hablan de Ánima y de fases cerradas. Lo vigente es §00, §0·0·1 y este documento.

## 5. Lo que falta
| Pendiente | Quién |
|---|---|
| Medir la luz en celulares reales y ajustar `nivel()` en `src/3d/luz3d.js` | Autor y central |
| Abrir el `.rbxl` en Studio, corregir escala y ritmo, poner los IDs de productos | Autor y central |
| Prueba con 20 a 50 personas | Autor |
| Correo del juego (`contacto` en `tools/negocio.js`), donación, AdMob y enlaces de tiendas: hoy vacíos o de prueba | Autor |
| Repositorio privado y mudanza. **Antes de quitar algo del público, mostrarle la lista al autor y esperar su sí** | Autor crea, central muda |
| Secretos de firma en GitHub, si se quiere que la Release salga firmada | Autor |
| Siluetas de personajes más distintas entre sí (nota de arte de la auditoría) | Central, si el autor lo quiere |
| Decidir sobre los PR abiertos: 2, 3 y 5 (documentos y skills) y 6, 7 y 8 (Dependabot) | Central |
| Borrador de Release `v1.0.1`, que nunca se publicó | Central |

**Ramas con commits que no están en `main`:** `auditoria/claude-2026-12-26` (sus archivos ya se copiaron a `docs/auditoria/`), `claude/sleepy-ritchie-zihp05`, `docs/portfolio-status-2026-12-17`, `ia/eon/entrega-documental-20261217`, las tres de Dependabot y varias que, por su último commit, comparten skills de otros proyectos. Esta IA **no las revisó por dentro, ni las unió, ni las borró**.

## 6. Cómo verificar
```
npm install
node tools/build.js && node tools/check.js && node tools/i18n.js --comprobar
node tools/sim.js && node tools/sim.js 40 600
sh tools/roblox-test.sh
node tools/bot.js 1            # los robots necesitan Playwright con Chromium
node tools/bot3d.js
node tools/bot-guardado.js
node tools/bot-ruta.js
node tools/bot-idiomas.js
node tools/pantallas.js 2d     # también 3d y oficial; LETRA=ancha prueba letras más anchas
node tools/verify.js           # el sitio publicado
```
**Para no romper nada:** `src/core.js` y `Reglas.luau` cambian juntos; cada frase nueva va en los seis idiomas; nada de lo que se vende da poder; nunca subir llaves ni paquetes del canal `tienda`; publicar en `main` solo con las pruebas en verde. La llave de firma la tiene el autor: sin ella no se puede actualizar la app instalada.

**Prompt para empezar:** «Eres la IA central de Brazaletes del Poder. Lee `docs/ENTREGA-A-IA-CENTRAL.md`, `docs/RELEVO.md` §00 y `docs/auditoria/RESPUESTA.md`. Corre las pruebas de la sección 6, contrasta con el código lo que dicen las secciones 3 y 4, y repórtale al autor qué confirmas y qué no antes de añadir nada. Responde en español, breve.»

## 7. Commits de esta IA (52, del más viejo al más nuevo)
```
a67326e 2026-11-04 Brazaletes del Poder v0.1.0: juego HTML offline + PWA, simulador y bot de QA
b0f0b91 2026-11-04 APK: íconos con ImageMagick; añade tools/verify.js del sitio publicado
58de6fe 2026-11-04 APK: íconos Android pre-generados en pwa/android (sin dependencias del runner)
e8d1102 2026-11-04 Bitácora: APK publicado en Releases
d16fbdc 2026-11-04 v0.2.0 (en curso): amigos y grupo, misiones secundarias, minimapa, tutorial, orbes, calidad automática, duelos
5e6b54f 2026-11-04 v0.2.0: duelos rebalanceados, guía y bitácora actualizadas
3067e72 2026-11-04 Corrige pérdida de desbloqueos/secundarias/consejos al cargar partida; prueba de guardado estricta
e49ff59 2026-11-04 v0.2.1: port a Roblox (Rojo + Luau) con casos de oro y pruebas en Studio; corrige guardado de mapas
613692f 2026-11-04 Roblox: verificación con Luau oficial (2388/2388 casos = JS), corrige cnt.tours en migrate, .luaurc y tools/ro
5f613db 2026-11-04 v0.3.0: afinidades elementales, Códice de fragmentos, accesibilidad; port Luau 2451/2451
6297bdb 2026-11-05 v0.4.0: clanes con meta semanal cooperativa y jefes por anillo; port Luau 3093/3093
2be154b 2026-11-05 v0.5.0: Noche más rápida (oscuridad optimizada + resolución dinámica), eventos semanales y logros; port Lua
909a066 2026-11-05 v0.6.0: Acto IV, pesca y cocina; port Luau 3271/3271
f9c534f 2026-11-10 v0.7.0: Bosque de la Niebla (terror/supervivencia), Huertos del Valle (tycoon de granja), gestos de roleplay; p
d737dd5 2026-11-12 v0.8.0: ligas, fase El Cerco, Villa Serena (casa, muebles, mascotas), maestría y estilos marciales; port Luau 
e4a24fa 2026-12-17 v0.8.1 + Ánima 1.0.0: seguridad, segunda edición, APK/AAB release, Biblia y documentos legales
7b1f0d0 2026-12-17 Relevo: estado de publicación y firmas; firmar.sh compatible con build-tools 34
781b441 2026-12-17 CI: corrige YAML del flujo de pruebas
1a929d6 2026-12-25 Núcleo 1.0: la Ruta de 100 niveles, decisiones, Acto V y cosméticos nuevos (JS y Luau)
31725e2 2026-12-25 Versión 1.0 en pantalla: la Ruta, tienda, anuncio por nivel, decisiones, novela, armario de 8 tipos y partida 
1107e36 2026-12-25 Roblox 1.0: Ruta, decisiones, novela, retos del servidor, tintas, gorros y máscaras, colección completa y pro
8dad966 2026-12-25 Textos nuevos en inglés y portugués
154ad14 2026-12-25 Diccionarios en francés, chino y japonés (aún sin conectar)
33e7972 2026-12-25 Diccionario en ruso
fa7079f 2026-12-25 Siete idiomas: español, inglés, portugués, francés, ruso, japonés y chino; idioma automático en la primer
abe9fab 2026-12-25 Versión 1.0.0 / Ánima 2.0.0: página oficial, escritorio, Android 9, sala del torneo y documentos
a22830b 2026-12-25 Gráficos nuevos: 3D modelado, 2D de cómic y estilo píxel
d6c9d3c 2026-12-25 Página oficial con los tres estilos, imágenes nuevas y documentos al día
5721a4f 2026-12-25 Android: reintenta si el servidor de librerías se satura; relevo y bitácora
b651da8 2026-12-25 Evidencia de autoría de la 1.0.0
d7fac58 2026-12-25 _headers completo y el robot 3D espera los capítulos en equipos lentos
51238a4 2026-12-25 El robot 3D cuenta en qué estado se queda si las Crónicas no terminan
9633ecb 2026-12-25 1.0.1 / Ánima 2.0.1: el 3D mide bien su velocidad y tiene un nivel ligero
7f675c6 2026-12-25 Las pruebas de GitHub corren también en las ramas de trabajo ccr-
5ecbd4c 2026-12-25 Historia completa 1.0.1 y las dos ediciones 3D se prueban a la vez en GitHub
0f93c45 2026-12-25 Biblia, relevo y evidencia de autoría de la 1.0.1
b41b187 2026-12-25 v1.1.0 / Ánima 2.1.0: estilo propio, letras nuevas y 3D más ligero
062f4ca 2026-12-25 v1.1.1 / Ánima 2.1.1: vértices compartidos en el 3D
6519b42 2026-12-25 Evidencia de la 1.1.1 / Ánima 2.1.1
1cb9230 2026-12-26 v1.2.0: un solo juego, adaptado a toda pantalla, y versión para Roblox en un archivo
949ff95 2026-12-26 v1.2.1: la fila de fichas del 3D no se parte y prueba de pantallas estable
d5f7d02 2026-12-26 v1.2.2: fichas y letreros con holgura para letras más anchas
11fb28d 2026-12-26 Evidencia de la 1.2.2
3b85f2b 2026-12-26 Pruebas: más tiempo para revisar todas las pantallas
baac5e7 2026-12-26 Prompt de auditoría externa, estado al día y sumas de la 1.2.2
e69d915 2026-12-26 Prompt de auditoría: alcance total y tabla de cobertura
78da541 2026-12-29 v2.0.0: taller de luz en 3D, guardado seguro y auditoría aplicada
82ede48 2026-12-29 Equipos lentos: la calidad baja antes y se recuerda; pruebas de GitHub en paralelo
7625620 2026-12-29 Consejo y medidor sin roces con letras anchas; entregas tardías en compañía no se pierden
a53d482 2026-12-29 Medidor con holgura en tabletas en vertical
13db0c5 2026-12-29 Evidencia y sumas de la 2.0.0
f024d68 2026-12-29 Sumas de las descargas de computador 2.0.0
```
