# Entrega a la IA central · versión 2.1.0 · 1-ene-2027

**De:** la IA de la rama `ccr-c09a962e-axs1lp`. **Para:** la IA central del proyecto.
**Orden del autor:** parar, entregar lo hecho en un archivo aparte, estabilizar el proyecto y cerrar las IA de apoyo. La central verifica todo y añade lo que falte. Desde aquí esta IA no empieza nada más.

> Este archivo cubre solo lo hecho del 30-dic al 1-ene. Lo anterior (versiones 0.1 a 2.0.0) está en `docs/ENTREGA-A-IA-CENTRAL.md`. Donde el relevo o el reporte llamen «IA central» a quien escribió la 2.1.0, se refieren a esta IA, que ya cerró.

## 1. Cómo queda hoy
| Qué | Estado |
|---|---|
| Código | Todo subido. `main` y `ccr-c09a962e-axs1lp` son iguales |
| Web | 2.1.0 en `gh-pages`. `tools/verify.js` pasó |
| Descargas | Release `v2.1.0`: Windows, Mac, Linux y `.rbxl`. Bajan completas. Sus paquetes de Android son **sin firmar o de prueba** |
| Android firmado | APK y AAB entregados al autor; no están en GitHub. Huellas en `entrega/SHA256SUMS-2.1.0.txt` |
| Pruebas de GitHub | En verde en `b1af120`, último commit antes de este documento |

## 2. Qué se hizo
| Bloque | 2D | 3D | Roblox | Dónde mirar |
|---|---|---|---|---|
| El Brazalete (controles: dedos, teclado, ratón, mando, zurdo) | Hecho | Hecho | Botones en arco, versión más sencilla | `src/brazo.*` (módulo `BRZ`), `Cliente.client.luau` |
| Golpe cargado, contra y Despertar | Hecho | Hecho | Hecho, decide el servidor | `COM` en `src/core.js`, `src/game.js`, `src/3d/juego3d.js`, `Combate.luau` |
| Fijar rival | Hecho | Hecho | No está | `fijar()` |
| Semilla de tinta | Hecho | Hecho | **Solo reglas** | `SEMI` en `src/game.js`, `SEM3` en `src/3d/vida3d.js` |
| La Tira y 12 bichos de tinta | Hecho | Solo un enlace al 2D | **Solo reglas** | `src/tira.*` (módulo `TIR`) |

**La Tira fuera del juego:**
- **Programa de PC:** ventanita, ícono junto al reloj y atajo Ctrl+Alt+B, en `pc/main.js`.
- **App de Android:** aviso con dos botones, en `android/java/`. `tools/android.sh` lo copia al proyecto.
- **Web instalada en Android:** aviso desde `pwa/sw.js`. Solo avanza en pantalla cuando se toca.

**Además:** traducciones nuevas en seis idiomas, página oficial con La Tira, `docs/REPORTE-COMPLETO.md` y su PDF, y tres herramientas: `bot-brazalete.js`, `tira-android.js` y `reporte.js`.

**Fallos corregidos:** los amigos en compañía no se dibujaban en 2D, la esquiva se perdía justo después de un golpe cargado y varios botones del 3D se encimaban en pantallas pequeñas.

## 3. Qué se probó
| Prueba | Resultado |
|---|---|
| `bot-brazalete.js` | 33 comprobaciones bien. Dedos y mando **simulados** |
| `bot3d.js` | 71 bien |
| `bot-guardado`, `bot-ruta`, `bot-idiomas`, `pantallas` (20 tamaños) | Bien |
| `bot.js` (2D) | Una partida sin errores, solo en mi equipo y antes de los últimos ajustes de diseño. No corre en GitHub |
| `sim.js` y `sim.js 40 600` | 0 errores |
| Reglas Luau frente a JavaScript | 7.867 casos iguales |
| Cuentas de La Tira en Java frente a JavaScript | 6.000 jugadas iguales |
| Programa de Linux abierto con La Tira | Bien, en una pantalla virtual |

## 4. Qué NO se probó. No lo des por bueno
1. **El aviso en un Android real.** Compila y sus clases están en el APK, pero nadie lo ha visto funcionar. Intenté un Android simulado (Robolectric) y el servidor limitó la descarga.
2. **La Tira en Windows y Mac**, y por encima de juegos a pantalla completa.
3. **Roblox Studio.** El `.rbxl` nunca se ha abierto allí; el combate nuevo solo pasó pruebas de código.
4. **Mando físico, compras y anuncios reales, y luz Media y Alta** en un celular o con tarjeta gráfica.
5. **Las traducciones**, sin lectura de una persona nativa.
6. **Diversión y equilibrio con personas.** Las cifras de `COM`, `SEM` y `TIRA` salen de simulaciones y de criterio propio.

**Sobre la investigación:** YouTube no dejó reproducir videos. Se usaron imágenes públicas de partidas, Steam, Twitch, reseñas y guías. Las capturas no están en el repositorio.

## 5. Huecos conocidos
- **Atajo de La Tira en 3D:** Ctrl+Alt+B no hace nada mientras se está en la vista 3D, porque el módulo vive en el 2D.
- **Consejos en 3D:** solo se explica la contra. El golpe cargado y el Despertar se explican en 2D y en Ajustes.
- **Documentos sin la 2.1.0:** `GUIA.md`, `PLAN-ROBLOX.md`, `3D-Y-ROBLOX.md` y `PUBLICAR.md` no mencionan lo nuevo. `BIBLIA.md` casi tampoco.
- **Permiso nuevo en Android:** la app pide permiso para notificar. Falta revisar si hay que declararlo en las fichas de las tiendas.
- **Reloj adelantado:** mover la hora del teléfono regala hasta 8 horas de La Tira.
- **Flujo «Paquetes» de GitHub:** el paso de Android a veces se cuelga y el de Mac puede quedarse sin equipo. Se resuelve relanzando solo lo fallido.

## 6. Lo que falta
| Pendiente | Quién |
|---|---|
| Probar el aviso en un celular, La Tira en Windows y el `.rbxl` en Studio | Autor; la central corrige |
| Prueba con 20 a 50 personas | Autor |
| La Tira, la semilla y fijar rival en Roblox | Central |
| Cerrar los huecos de la sección 5 | Central |
| Siluetas de personajes más distintas | Central, si el autor lo quiere |
| Correo del juego, donaciones, AdMob y tiendas | Autor |
| Auditoría completa con `docs/PROMPT-AUDITORIA.md`. El repositorio se queda **público**: el autor canceló la mudanza a uno privado el 1-ene-2027 | IA auditora; la central corrige |
| PR abiertos: 2, 3 y 5 (documentos y skills); 6, 7 y 8 (Dependabot) | Central |
| Borrador de Release `v1.0.1`, que nunca se publicó | Central |

## 7. Cómo verificar
```
npm install
node tools/build.js && node tools/check.js && node tools/i18n.js --comprobar
node tools/sim.js && sh tools/roblox-test.sh
node tools/tira-android.js       # necesita Java
node tools/bot-brazalete.js      # los robots necesitan Playwright con Chromium
node tools/bot3d.js
node tools/bot.js 1
node tools/pantallas.js 2d       # también 3d y oficial; LETRA=ancha prueba letras más anchas
node tools/verify.js             # el sitio publicado
```
**Para no romper nada:**
- Las cuentas de La Tira están en tres sitios: `src/core.js`, `Reglas.luau` y `android/java/TiraCuenta.java`. Cambian juntas.
- Cada frase nueva va en los seis idiomas.
- Nada de lo que se vende da poder.
- Nunca subir llaves ni paquetes del canal `tienda`.
- Publicar en `main` solo con las pruebas en verde.

**Prompt para empezar:** «Eres la IA central de Brazaletes del Poder. Lee `docs/ENTREGA-CLAUDE-2.1.0.md`, `docs/ENTREGA-A-IA-CENTRAL.md` y `docs/RELEVO.md` §00. Corre la sección 7, contrasta con el código las secciones 2 a 5 y dile al autor qué confirmas y qué no. Después sigue con la sección 6.»

## 8. Commits de esta entrega
```
fcecd2e 2026-12-31 2.1.0 en proceso: El Brazalete (controles), contra, golpe cargado, Despertar, semilla de tinta y La Tira en 2D, 3D y PC
f76e76a 2026-12-31 2.1.0 en proceso: La Tira en Android y en la web instalada, idiomas y robot de El Brazalete
480c777 2026-12-31 Esquiva sin gestos perdidos y pantallas pequeñas del brazalete
0cbaa42 2026-12-31 v2.1.0: El Brazalete, La Tira y reporte completo
ae10724 2026-12-31 Robot del brazalete: de una en una en GitHub
1e628f2 2026-12-31 Letrero del torneo sin rozar los controles; robot del brazalete sin interrupciones de la historia
9a466f7 2026-12-31 3D: acción, medidor y minimapa sin roces en pantallas bajas y angostas
66ca7e2 2026-12-31 Evidencia y sumas de la 2.1.0
b1af120 2026-12-31 Sumas de las descargas de computador 2.1.0
```
Para ver todos los cambios: `git diff 01c0a55..b1af120 -- . ':!dist'`
