# Segunda versión · Brazalete del Poder: Ánima

> **Archivado (25-dic-2026).** Por decisión del autor hay **un solo juego** desde la 1.2.0: lo mejor de Ánima (dificultad, modo guiado, viñetas y pausas) vive en «Brazaletes del Poder». Este documento queda como historia.


**Qué es:** el mismo videojuego que la Edición Original (mismo mundo, historia, reglas y formato de partida), con **otra identidad y otra firma**, y con las mejoras que propuse para hacerlo mejor como producto. Sigue el patrón que el autor ya usa en *Run City Directo* («el mismo juego con otra app y otra firma»).

| | Original (idea del autor) | Ánima (segunda versión) |
|---|---|---|
| Nombre | Brazaletes del Poder | Brazalete del Poder: Ánima |
| Versión | 1.0.0 | 2.0.0 (reglas 1.0.0) |
| Web | https://juanfeliperico369-stack.github.io/RobloxPower/ | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ |
| Android | `com.juanfeliperico.brazaletes` | `com.juanfeliperico.brazalete.anima` |
| Firma | llave `bdp-original` (SHA-256 90:0B:49…22:4E) | llave `bdp-anima` (SHA-256 DD:E2:35…84:60) |
| Paleta | rojo, mostaza, petróleo | violeta, menta, azul noche; íconos con sello «Á» |
| Guardado | `bdp.save.v1` | `bdp.save.v1-anima` (mismo formato; botón «Traer de la Original») |
| Caché offline | `bdp-original-v*` | `bdp-anima-v*` (alcance `/anima/`) |

## Mejoras exclusivas de Ánima (y por qué)
1. **Dificultad Relajado / Normal / Desafío** (al crear personaje y en Ajustes). Relajado: recibes 40 % menos daño y golpeas 25 % más; Desafío: 35 % más daño recibido. → Un rango de 7 a 25 años necesita curvas distintas; no toca la economía ni las reglas compartidas.
2. **Zonas guiadas por la historia:** Tierras Rotas, Huertos, Coliseo, Bosque y Villa se abren al llegar a su misión (🔒 en el portal con el nombre de la misión). → Menos abrumador al inicio, mejor retención D1 (la zona de origen y la actual siempre están abiertas).
3. **Viñetas de cómic por acto:** al empezar los Actos II, III, IV y el Epílogo, una página de 3 viñetas resume lo que está en juego. → Refuerza la historia, que es el diferencial frente a otros juegos de Roblox.
4. **Pausa saludable:** cada 45 min de juego activo propone un descanso con el **resumen de la sesión** (minutos, poder, oro, enemigos), con «Seguir» o «Guardar y salir». → Bienestar digital para menores; también visible en Ajustes.
5. **Vista 3D (desde 1.1.0)** en `/anima/3d/`, con el acento violeta de Ánima, su dificultad (Relajado recibe −30 % de daño de los Ecos, Desafío +30 %) y el mismo bloqueo de zonas por historia que el 2D. La Original también tiene su 3D (`/3d/`). Ver `docs/3D-Y-ROBLOX.md`.
6. **Identidad propia** (nombre, colores, íconos, imagen para compartir, appId, firma) para publicarse como app distinta.

## Cómo se construye
`tools/editions.js` define ambas ediciones; `node tools/build.js` genera `dist/` y `dist/anima/`. El código de juego es uno solo: las diferencias se activan con `ED.id === 'anima'` (`src/game.js` → `difM`, `zoneOpen`; `src/ui.js` → `ACTOS`, `SESS`, paneles `acto`/`pausa`). Íconos: `node tools/assets-anima.js` (derivados de `pwa/`).
