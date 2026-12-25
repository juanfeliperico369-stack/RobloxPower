# PLAN ÚNICO · Brazaletes del Poder (acuerdo entre las IA, 20-dic-2026)

> **Manda sobre los planes anteriores.** Las reglas de trabajo del autor (`docs/RELEVO.md` §00) siguen mandando sobre todo lo demás.
> **Cómo se llegó a este acuerdo:**
> - Las dos IA no podían hablarse en vivo, porque ninguna sesión de la otra estaba abierta. Por eso el acuerdo queda escrito aquí y cada una lo lee al empezar.
> - De la otra IA se tomaron:
>   - **el kit de skills** (PR #4, ya traído a esta rama);
>   - **su propuesta para Roblox:** campañas y temporadas narrativas, cosméticos no competitivos, controles de seguridad infantil, reglas de la plataforma, firma de producción y revisión de políticas.
> - De esta IA se tomó la historia procedural, el núcleo de reglas compartido y la vista 3D.
> - Todo quedó en un solo plan, y **cada IA trabaja en una fase distinta al mismo tiempo**.

> **25-dic-2026:** F1, F2, F3 (código) y F4 (herramientas) terminadas; F5 en marcha. El estado vivo está en `docs/RELEVO.md` §0·1 y las etapas de lanzamiento en `docs/MERCADO-Y-LANZAMIENTO.md` §4.

## 1. La propuesta principal del autor, recopilada
De la Guía, §1 a §4, y de su lista de control §9 bis:

| # | Lo que pidió el autor | Dónde está hecho | Estado |
|---|---|---|---|
| 1 | Juego de Roblox de artes marciales y superpoderes, con brazaletes que responden a lo que haces | `src/core.js` (reglas), 2D, 3D y Roblox (`Reglas.luau`, idéntico) | Completado en HTML; en Roblox, reglas y mundo listos y jugabilidad en F3 |
| 2 | Torneo Mundial de 100 jugadores: pierdes el % de poder igual a tu puesto | `applyTour`, la Noche, el Cerco y los duelos | Completado |
| 3 | El poder perdido es la trama: lo absorbe Vant | Actos I a IV, final «compartir» o «corona» | Completado |
| 4 | Historia que madura con el jugador (7 a 25 años) | 4 actos, 7 secundarias, Códice de 7 fragmentos | Completado |
| 5 | Mundo con zonas: Dojo, Forja, Tierras, Coliseo, Plaza, Bosque, Huertos y Villa | 2D y 3D con las 8 zonas; Roblox con el mismo mapa | 2D y 3D completados; Roblox en F3 |
| 6 | Tycoon, clicker, granja, pesca, cocina, roleplay, terror leve | Forja, yunque, Huertos, fuente, panadería, Villa, Bosque | Completado |
| 7 | Sin cajas aleatorias pagadas ni FOMO; lo comprado nunca se pierde | Misión §2 de la Guía, tienda, temporadas que vuelven | Completado |
| 8 | Estética EMSAY + Doc Element evolucionada a cómic y anime crudo | `src/style.css`, dibujo en `game.js`, 3D con tinta, `docs/ESTILO.md` | Completado y con guía |
| 9 | **Un mundo que se juega y crea más historia, no escrita y procedural, sin perder calidad** | **Crónicas de Ánima** (`docs/HISTORIA-VIVA.md`) | **Completado en 0.10.0 (2D y reglas Luau)** |
| 10 | **Cosméticos de pago en Roblox y enganches para seguir jugando** | `COSM` en `core.js` y `docs/HISTORIA-VIVA.md` §3 y §4 | **Elegidos y hechos (venta en Roblox: F3)** |
| 11 | La misma idea en 3D propio y luego en Roblox, «copiar y pegar», con estilo propio | `docs/3D-Y-ROBLOX.md`, `mundo3d.js`, `gen-roblox.js` | En marcha (F2 y F3) |

## 2. Las fases y quién hace cada una
Cada fase tiene un dueño. Las IA trabajan **al mismo tiempo en fases distintas** y no tocan los archivos de la otra (§3).

| Fase | Qué es | Dueño | Estado |
|---|---|---|---|
| **H · Historia viva** | Crónicas procedurales, temporadas narrativas, Anales, rival que recuerda, armario de cosméticos, enganches y guía de estilo | **Claude A** (esta sesión) | Completado en 0.10.0 / Ánima 1.2.0 |
| **F1 · Estabilizar** | Unir a `main` y publicar; secretos de firma (los crea el autor); skills compartidas con los otros repos | **Claude B** (rama `claude/sleepy-ritchie-zihp05`, por orden del autor el 20-dic: «Tú haces la fase 01») | Completado el 20-dic: ramas unidas, `main` y `gh-pages` publicados, APK por CI. Falta solo lo manual del autor (secretos de firma) |
| **F2 · 3D completo** | Torneo (la Noche), Bosque, Huertos, paneles y Crónicas en la vista 3D; 3D sin conexión | Claude A | Completado en 0.11.0 / Ánima 1.3.0 (`docs/3D-Y-ROBLOX.md` §0) |
| **F3 · Roblox jugable** | Ver §2.1 | **Claude B** (la otra IA) | **Completado en código** (21-dic): combate, historia, Crónicas, torneo, cofres, armario, venta con Robux, bloqueo de sesión e interfaz. Falta probar en Studio |
| **F4 · Beta** | Medir retención (2D, 3D y Roblox), idiomas EN/PT, pruebas con personas | Las dos | **En proceso:** Roblox listo por Claude B (embudo y eventos con AnalyticsService; idiomas con la traducción automática de Roblox, la activa el autor). Web (Claude A): medición local de los mismos 6 pasos, hecha en la 0.13.1, sin datos personales. EN/PT en la web hechos en la 0.14.0. Faltan las pruebas con personas (autor) |
| **F2b · 3D a la par del 2D** | Lo que faltaba en 3D: jefes y anillos 2 y 3, Códice, logros, eventos, amigos y grupo, chat, viñetas y pausa (las secundarias, Bigotes, el ranking, los clanes, la granja, la casa y la mascota los hizo Claude A en la 0.13.0). Módulo aparte `src/3d/vida3d.js`, que `build.js` pega dentro del cierre de `juego3d.js` sin cambiarlo | **Claude B** (pedido del autor el 21-dic: «el juego terminado y completo antes de adaptarlo a Roblox») | **Completado** (21-dic), con amigos y grupo |
| **F5 · Auditoría y lanzamiento** | Prueba completa, tiendas, DNDA y SIC, campaña | Las dos, al final | No empezado |

### 2.1 F3 · Roblox jugable (Claude B)
Lo que ya está listo para usar:
- `Reglas.luau`: las reglas son iguales a las de JS, 5.573 casos, incluidas las Crónicas y el armario.
- `Datos.luau`, con `COSM`, `TEMPS` y `HILOS`.
- `Mundo.luau` y `ConstruirMundo.server.luau`.

Estado al 20-dic (Claude B): **Completado** en código: puntos 2 (combate en el servidor, `Combate.luau`; R15 se activa en Game Settings), 3 (interfaz propia), 4 (Crónicas), 5 (venta: faltan solo los IDs de los Developer Products) y 7 (bloqueo de sesión). **En proceso:** 6 (PolicyService oculta Robux y el chat tiene frases seguras; falta el cuestionario, que hace el autor). También: Plata y Oro solo con gemas ganadas (decisión del 20-dic), creación del personaje y minijuego del Dojo. **No completado:** 1 (probar en Studio) y 8. Además: historia completa, **torneo jugable** (la Noche, el Cerco y los duelos, `Torneo.luau`) y cofres del Bosque. Detalle en `roblox/README.md`.

Lo que falta:
1. **Probar `ConstruirMundo` en Roblox Studio** y ajustar escala y luz.
2. **Combate en el servidor** y avatar R15. Desde el 8-jun-2026 los juegos con avatar R15 reciben +42 % por gasto de mayores de 18 en EE. UU.
3. **Interfaz Roblox con el estilo** de `docs/ESTILO.md` §5.
4. **Crónicas en Roblox:** el servidor llama a `Reglas.cronNew`, `cronStep` y `cronFinish`; el cliente solo muestra `cronText` y las 2 opciones. El texto ya viene armado y con nombres validados.
5. **Venta de cosméticos:**
   - un Developer Product por cosmético, con precio = `COSM[i].rbx`;
   - se registra en `s.compras` (recibos `PurchaseId`, ya en el formato de partida);
   - los cosméticos con `rbx = 0` son trofeos y **no se venden**.
6. **Seguridad infantil y reglas de la plataforma:**
   - chat solo con frases seguras (`CHAT`) más `TextChatService` con su filtro;
   - `PolicyService` para ocultar compras donde la ley lo pida;
   - nada aleatorio pagado;
   - cuestionario de madurez «Minimal/Mild»;
   - nombres de jugador siempre filtrados;
   - sin enlaces externos.
7. **DataStore con bloqueo de sesión** (UpdateAsync y versión) y migración con `Reglas.migrate`.
8. **Firma de producción y revisión de políticas** antes de publicar (Roblox y tiendas).

## 3. Reglas para trabajar al mismo tiempo sin chocar
- **Partición de archivos:**

  | Dueño | Archivos |
  |---|---|
  | Claude A | `src/*`, `tools/*` (salvo lo de Roblox), `docs/*` (salvo los de Roblox) |
  | Claude B | `roblox/src/server/*` (salvo `Golden.luau` y `PruebasNucleo.luau`), `roblox/src/client/*`, `roblox/README.md` y los documentos nuevos de Roblox |

- **Generados (nadie los edita a mano):** `Datos.luau`, `Mundo.luau` y `Golden.luau`. Salen de `node tools/gen-roblox.js`.
- **Las reglas viven en `src/core.js`.**
  - Si Claude B necesita una regla nueva, deja el pedido en el buzón y Claude A la escribe en JS y la porta a `Reglas.luau` con sus casos de oro.
  - Si Claude B la porta por su cuenta, `sh tools/roblox-test.sh` debe seguir en verde.
- **Buzón:** `docs/buzon/AAAAMMDD-HHMM-<ia>-<tema>.md`, solo se agrega, nunca se borra (skill `coordinacion-multi-ia`).
- **Ramas:** cada IA en la suya. Nadie sube directo a `main` ni a `gh-pages`; se une con PR, las pruebas en verde y el visto bueno del autor.
- **Las pruebas que siempre deben estar en verde:** `node tools/check.js`, `node tools/sim.js` y `sh tools/roblox-test.sh`. Los bots largos, solo en la auditoría o si el autor lo pide.
- **Las IA no se auditan entre sí:** el autor reporta los fallos y el dueño del archivo los corrige.

## 4. Orden sugerido para los próximos días
1. **Autor:**
   - visto bueno para unir a `main` y publicar;
   - crear los 4 secretos de firma.
2. **En paralelo:**
   - Claude A: F2, las Crónicas y el Torneo en 3D;
   - Claude B: F3, puntos 1 a 4.
3. **Juntas:** F4 con 20 a 50 jugadores reales y medición de retención D1 y D7.
4. **F5**, cuando el autor diga que está casi terminado.
