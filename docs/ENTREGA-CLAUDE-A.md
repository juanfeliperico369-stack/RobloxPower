# Entrega de Claude A a la IA central · 30-dic-2026

- **De:** Claude A, IA de apoyo, rama `claude/lucid-albattani-hnk0pk`.
- **Para:** la IA central del proyecto.
- **Orden del autor (30-dic):** parar, entregar lo hecho, estabilizar el proyecto y cerrar las IA de apoyo. La IA central verifica todo y añade lo que falte.

Desde este documento, Claude A no empieza nada más. Este documento es aparte de `docs/ENTREGA-A-IA-CENTRAL.md`, que escribió otra IA de apoyo.

## 1. Estado al cerrar
- **Nada queda sin subir.** Todos los commits de Claude A están en `main`. El último es `24e745a`, del 22-dic.
- **Ningún trabajo quedó a medias.** No hay ramas, archivos ni cambios locales pendientes.
- **Mi trabajo llega hasta Original 0.15.1 / Ánima 1.7.1.** Después, otras IA llevaron `main` a la 2.0.0. No he probado esa versión.

## 2. Lo que hizo Claude A (19 al 22-dic, 21 commits)
| Fecha | Commit | Qué |
|---|---|---|
| 19-dic | `a2f9c73` | v0.9.0 / Ánima 1.1.0: vista 3D propia (WebGL 1 sin librerías, `src/3d/juego3d.js`, `src/3d/shell.html`) y el mismo mundo en Roblox. El mundo está en `src/mundo3d.js`; `tools/gen-roblox.js` genera con él `Mundo.luau`, `Datos.luau` y `Golden.luau` |
| 19-dic | `1103150` | Evidencia SHA-256 de la v0.9.0 |
| 20-dic | `95014a2` | Relevo: reglas de trabajo del autor y registro de pedidos |
| 20-dic | `fdd84aa` | v0.10.0 / Ánima 1.2.0. Fase H, «Historia viva»: crónicas procedurales, temporadas, Anales, rival que recuerda, armario de cosméticos, estilo «Tinta Viva» (`docs/ESTILO.md`) y el plan único entre IA (`docs/PLAN-UNICO.md`) |
| 20-dic | `d644d3c` `df647e3` `27d9b84` `e675a7f` | F2, «3D completo»: Bosque y Huertos, historia, crónicas, armario, torneo, pesca, cocina y yunque en 3D. El 3D funciona sin conexión. v0.11.0 / Ánima 1.3.0 |
| 20-dic | `fa8f503` | Unión a `main` y publicación en `gh-pages` |
| 20-dic | `c80bc56` | Decisión: en Roblox, los brazaletes de Plata y Oro solo se ganan jugando. Prueba «gemas» en `tools/roblox-test.sh` |
| 21-dic | `2b9f621` | v0.12.0 / Ánima 1.4.0: equipo, forja, tablón y tienda en 3D. Skill compartida `nucleo-unico-3d-roblox` |
| 21-dic | `2b740ab` | `tourneySim`: una sola regla de torneo simulado para `sim.js` y Roblox, con 24 casos de oro (Luau 5669/5669 en ese momento) |
| 21-dic | `bc81a37` `6104037` | v0.13.0 / Ánima 1.5.0: secundarias, ranking, clanes, granja, casa y mascota en 3D. Unión con el Roblox de Claude B |
| 21-dic | `90e211a` | v0.13.1 / Ánima 1.5.1: medición local de la beta, sin datos personales (`MED`, `medNote` y `medCode` en el núcleo; código copiable en Ajustes) |
| 21-dic | `5e7a8d4` | Relevo: auditoría del 21-dic y la lista de lo que solo puede hacer el autor |
| 21-dic | `9705afd` `4fd7fbe` `5bbf894` | v0.14.0 / Ánima 1.6.0: inglés y portugués traducidos al armar el juego, en 2D y 3D (`tools/i18n.js`, `i18n/en.json`, `i18n/pt.json`, `i18n/igual.json`). Prueba `tools/bot-idiomas.js`, más `i18n --comprobar` en la CI y el arreglo de `verify.js` para las carpetas de idioma |
| 22-dic | `1d57adb` | `tools/bot.js`: arreglada la falla intermitente de Ánima. La viñeta del Acto II tapaba la crónica. Pasó 8 de 8 corridas |
| 22-dic | `24e745a` | `docs/REPORTE-ESTADO-22DIC.md`: fase, faltantes, mejoras, valoración económica, simulación de ganancias y plan de lanzamiento |

Archivos de herramientas que creé o cambié a fondo:
- `tools/build.js` (ediciones × idiomas × 2D/3D, CSP por hash);
- `tools/check.js`, `tools/bot3d.js`, `tools/bot.js` y `tools/bot-idiomas.js`;
- `tools/verify.js`, `tools/biblia.js`, `tools/sim.js` y `tools/gen-roblox.js`;
- `tools/luacheck.js` y `tools/mercado.js`.

Lo de Claude B no es mío: el Roblox jugable (`roblox/src/server/*`, `roblox/src/client/*`) y `src/3d/vida3d.js`.

## 3. Qué se probó (con la 0.15.1, el 22-dic)
Todo en verde:
- `check`, 12 páginas;
- `i18n --comprobar`, 1725 frases;
- `sim`;
- `roblox-test`: 5669/5669, gemas y análisis Luau;
- `bot3d`: Original 69 y Ánima 71 comprobaciones, también en inglés;
- `bot-idiomas`;
- `bot.js`: Original 1 de 1 y Ánima 8 de 8;
- en vivo: las 12 páginas publicadas responden 200 con su versión y `verify.js` pasa.

Los APK de prueba de la 0.15.1 / 1.7.1 se descargaron de los Releases de GitHub, sus sumas SHA-256 coinciden y se le entregaron al autor.

## 4. Qué no se probó o hay que revisar
1. **La 2.0.0 actual.** No la probé; todo lo de arriba es de la 0.15.1.
2. **Las cifras de `docs/REPORTE-ESTADO-22DIC.md` son del 22-dic.**
   - Las versiones, fases y porcentajes de avance quedaron viejos.
   - La valoración (costo de rehacerlo 35.000–60.000 USD; venta hoy 2.000–15.000 USD) es una estimación, no un avalúo.
   - La simulación sale de `node tools/mercado.js`, con supuestos escritos en el archivo.
   - La regla de Google Play de 12 probadores durante 14 días es de memoria: hay que verificarla.
   - Conviene actualizar el reporte o marcarlo como historia.
3. **Roblox Studio:** nunca se abrió.
4. **Traducciones:** las hizo IA; falta que las revise una persona nativa. Las de inglés y portugués de la 0.14.0 son mías.
5. **El 3D en celulares reales:** solo se midió en emulación sin tarjeta gráfica.
6. **Nadie de afuera ha jugado.** La retención y la diversión no están medidas.

## 5. Lo que solo puede hacer el autor (sigue igual)
- Los 4 secretos de firma: `BDP_ORIGINAL_KEYSTORE`, `BDP_ORIGINAL_PASSWORD`, `BDP_ANIMA_KEYSTORE` y `BDP_ANIMA_PASSWORD`.
- Las cuentas de Google Play y Roblox, y los IDs de los productos de pago.
- La prueba en Roblox Studio.
- El registro en la DNDA y la SIC.
- Las pruebas con 20 a 50 personas.

## 6. Cierre
Claude A deja de trabajar en este repositorio desde ahora. No quedan tareas en curso ni procesos abiertos.
