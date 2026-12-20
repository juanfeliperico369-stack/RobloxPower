# RELEVO · estado del proyecto para quien continúe (persona o IA)

**Fecha:** 2026-12-20 · **Ramas:** A `claude/sleepy-ritchie-zihp05` (incluye todo lo de B) · B `claude/lucid-albattani-hnk0pk` · **Versiones:** Original 0.10.0 · Ánima 1.2.0 · reglas 0.10.0.

## 00. Reglas de trabajo del autor (20-dic-2026) · mandan sobre todo lo demás
1. **Ágil y sin desperdicio:** leer el código a fondo y confiar en la buena sintaxis y la conexión entre archivos (`check.js`, `sim.js`). Las pruebas largas (bots, APK) solo cuando el autor lo pida o en la auditoría final. Pocos mensajes de avance y casi ninguna captura.
2. **Tres propósitos de cada versión:**
   - **profesional y completa**, nada de demos a medias;
   - **diseño gráfico original**: los documentos del autor inspiran, no se copian;
   - **divertida, atractiva, intuitiva y profunda**.
3. **Investigar proyectos parecidos** para inspirarse: ingeniería inversa de ideas, nunca usar sus materiales.
4. **Plan por fases flexible** (abajo): se reordena cuando llegan fallas o ideas.
5. **Registro breve de cada pedido**, con su estado: Completado · En proceso · No completado.
6. **Al cerrar cada sesión:**
   - actualizar este relevo y la bitácora;
   - compartir las skills y plugins con los otros repositorios, con instrucciones para cada IA.
7. **Las cuatro IA son un solo equipo.** No se auditan entre sí: el autor reporta los fallos y se corrigen de inmediato. La auditoría completa (documentos, HTML, APK y links) se hace solo cuando el proyecto esté casi terminado.
8. Si una tarea necesita más esfuerzo o un modelo mayor, **decírselo al autor**.

### Pedidos y estado
| Pedido | Estado |
|---|---|
| Seguridad, dos ediciones, Biblia, patentes, derechos, mercado (17-dic) | Completado |
| 3D propio + el mismo mundo en Roblox (v0.9 / Ánima 1.1) | Completado (beta: faltan Torneo, Bosque y Huertos en 3D) |
| APK y web de las dos ediciones (19-dic) | Completado (las de prueba se instalan ya; las oficiales esperan las llaves del autor) |
| Estabilizar el proyecto para los siguientes pasos (20-dic) | En proceso |
| Compartir skills y plugins con los otros repositorios + instrucciones por IA | No completado (siguiente) |
| Unir la rama a `main` y publicar en `gh-pages` | No completado (falta el visto bueno del autor) |

### Fases (flexibles)
- **F1 · Estabilizar:**
  - unir a `main` y publicar;
  - secretos de firma en GitHub (el autor);
  - probar `ConstruirMundo` en Roblox Studio;
  - skills compartidas.
- **F2 · 3D completo:** Torneo (la Noche), Bosque, Huertos y paneles en 3D; 3D sin conexión en la web.
- **F3 · Roblox jugable:**
  - combate en el servidor y avatar R15;
  - interfaz propia;
  - bloqueo de sesión en DataStore.
- **F4 · Beta con jugadores:** medir retención 2D frente a 3D; idiomas EN/PT.
- **F5 · Auditoría y lanzamiento:** prueba completa, tiendas, DNDA y SIC, campaña.

## 0a. Lo último (20-dic-2026, Claude A) · v0.10.0 + Ánima 1.2.0
- **Manda el plan único:** `docs/PLAN-UNICO.md` (fases, reparto A/B y pedidos con estado). Diseño: `docs/DISENO-VIVO.md`.
- **Hecho:** Huertos, Bosque de la Niebla y pesca en 3D (y Huertos/pesca en Roblox); el 3D funciona sin conexión; `_headers` con CSP por página; **Crónicas del Valle** (historia procedural con memoria, lazos y ánimo del valle; pestaña «Crónicas» del 2D); catálogo de cosméticos de Roblox (`roblox/catalogo-cosmeticos.json`).
- **Reparto nuevo (el autor, 20-dic: «Tú haces la fase 01»):** A = F1 y luego F3; B = F2 y F2b.
- **A ya hizo en F1:** port Luau de Crónicas con escenario propio en el Golden (4763/4763 Luau = JS), `Random` en `.luaurc`, CI de pruebas también en `claude/**` e `ia/**`. Falta: publicar en `main`/`gh-pages` (el autor detuvo la publicación: esperar su orden), APK por CI, cerrar PR #1–#3.
- **Para B (F2/F2b):** Crónicas y Torneo dentro del 3D, viñetas de cómic al cerrar capítulos, temporadas.
- **Prompt de relevo (cópialo):** «Eres Claude [A|B] en Brazaletes del Poder (repo RobloxPower). Lee `docs/RELEVO.md` §00 y §0a y `docs/PLAN-UNICO.md`; toma tu fase, trabaja en tu rama, verifica con `node tools/build.js && node tools/check.js && node tools/sim.js`, une sin auditar al otro, y al cerrar marca el estado de cada pedido en PLAN-UNICO, una entrada en BITACORA y este §0a.»

## 0. Lo último (19-dic-2026, para quien siga)
- **Nuevo:**
  - **la vista 3D (beta):** `src/3d/` → `dist/3d/`, `dist/anima/3d/`. Motor WebGL propio, mismo `core.js`, misma partida;
  - **el mundo 3D único:** `src/mundo3d.js`, que se traduce a Roblox (`Mundo.luau` + `ConstruirMundo.server.luau`).
  - Todo explicado en `docs/3D-Y-ROBLOX.md`.
- **Pruebas:**
  - nuevo `node tools/bot3d.js original|anima`: 19/20 comprobaciones;
  - `check.js` ahora cubre las 4 páginas;
  - Luau 3745/3745 con el análisis de `ConstruirMundo` incluido.
- **PR de otras IA:**
  - #1 (acorn 8.19.2): incluido en esta rama, se puede cerrar;
  - #2 y #3 (aclarar que las Releases no tienen APK firmadas): incluidos en README y SECURITY, se pueden cerrar.
- **APK de esta sesión:** las llaves oficiales del 17-dic **no estaban en el entorno** (se entregaron al autor). Por eso se entregaron:
  - APK/AAB **sin firmar** de 0.9.0 y Ánima 1.1.0, para firmarlas con `tools/firmar.sh` y las llaves oficiales;
  - APK de **prueba**, firmadas con una llave desechable, que no es oficial.
  - Para que no vuelva a pasar, el autor debe crear los 4 secretos de §3: así GitHub firma solo.
- **Publicar:** unir el PR a `main` → copiar `dist/` (con `3d/` y `anima/3d/`) a `gh-pages` → `node tools/verify.js`. El APK de CI se dispara solo al cambiar `dist/` en `main`.
- **Lo siguiente, en orden:**
  1. probar `ConstruirMundo` en Roblox Studio con Rojo;
  2. en el 3D, el Torneo (la Noche), el Bosque y los Huertos;
  3. medir en la beta la retención del 2D frente al 3D;
  4. llevar al 3D de Roblox los edificios que crecen y los Ecos con combate en el servidor.

Lee en este orden: este archivo → `docs/GUIA.md` (manual técnico) → `docs/BITACORA.md` (historial) → `docs/BIBLIA.md` (diseño completo).

## 1. Dónde está todo
| Qué | Dónde |
|---|---|
| Juego web Original | https://juanfeliperico369-stack.github.io/RobloxPower/ (`dist/`) |
| Juego web Ánima | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ (`dist/anima/`) |
| Vista 3D (beta) | `…/RobloxPower/3d/` y `…/anima/3d/` (`src/3d/`, mundo en `src/mundo3d.js`) |
| APK/AAB | Releases `v0.8.1` y `anima-v1.0.0` (CI: APK/AAB sin firmar + APK de prueba debug + web.zip). Los **firmados** se entregaron al autor; súbelos a esas Releases a mano o crea los secretos para que CI firme solo. Anterior: `apk-v0.8.0-13` |
| Código | `src/` (core.js reglas · game.js motor · ui.js interfaz · style.css · shell.html) |
| Roblox | `roblox/` (Rojo): Reglas.luau a mano; Datos/Golden generados; 3745 casos Luau = JS |
| Herramientas | `tools/` (build, check, sim, bot, verify, assets, assets-anima, gen-roblox, luacheck, roblox-test.sh, mercado, biblia, evidencia, firmar.sh) |
| Documentos | `docs/` (GUIA, BITACORA, BIBLIA .md/.pdf, PATENTES, DERECHOS-DE-AUTOR, EVIDENCIA, MERCADO-Y-LANZAMIENTO, SEGUNDA-VERSION, RELEVO) · `SECURITY.md` · `LICENSE` · `NOTICE` |

## 2. Rutina de trabajo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 original && node tools/bot.js 3 anima
node tools/bot3d.js original && node tools/bot3d.js anima   # vista 3D
sh tools/roblox-test.sh            # paridad Luau (descarga Luau 0.745 la primera vez)
node tools/biblia.js && node tools/evidencia.js   # documentos generados
```
Publicar: subir `VERSION` (core.js) y/o `ver` de Ánima (`tools/editions.js`) → build → commit en la rama → *fast-forward* de `main` → copiar `dist/` a la rama `gh-pages` → `node tools/verify.js` (y `…/anima/`). Al cambiar `dist/` en `main`, GitHub Actions compila los APK/AAB de las dos ediciones.

## 3. Firmas de Android (IMPORTANTE)
- Dos llaves RSA-4096 en PKCS12: `bdp-original.p12` (alias `bdp-original`) y `bdp-anima.p12` (alias `bdp-anima`). **No están en el repositorio**: se entregaron al autor con sus claves. Si se pierden, no se pueden publicar actualizaciones de esas apps en Google Play.
- El proxy del entorno de la IA no permite crear secretos de GitHub Actions, por eso el workflow publica APK/AAB «sin firmar» y se firman con `tools/firmar.sh`. **Para que GitHub firme solo:** en *Settings → Secrets and variables → Actions* crear `BDP_ORIGINAL_KEYSTORE` (contenido del .p12 en base64: `base64 -w0 bdp-original.p12`), `BDP_ORIGINAL_PASSWORD`, `BDP_ANIMA_KEYSTORE`, `BDP_ANIMA_PASSWORD`.
- Para Google Play conviene activar *Play App Signing* y subir el AAB firmado con estas llaves (quedan como llaves de subida).

## 4. Seguridad aplicada en esta sesión
Ver `SECURITY.md`. Resumen: `migrate()` endurecida (sin prototipos, listas blancas, números acotados, 512 KB), escape/`textContent` en la interfaz, CSP por hash, ganchos de QA solo con `?qa=1`, service worker que solo guarda su lista y no pisa otra edición, acciones de GitHub por SHA y con permisos mínimos, CodeQL, Dependabot, pruebas en CI, servidor de Roblox con validación de argumentos y tope de acciones.
Ajustes del repositorio: **activados** escaneo de secretos y *push protection*. **Pendiente manual del autor** (el proxy de la IA no lo permite): *Settings → Code security*: Dependabot alerts y security updates, *Private vulnerability reporting*; *Settings → Branches*: regla para `main` sin *force-push* ni borrado; *Settings → Secrets*: los 4 secretos de firma (§3).

## 5. Pendiente (prioridad)
1. **Roblox Studio:** comprobar `ConstruirMundo` (ya levanta Plaza, Dojo, Forja, Coliseo, Tierras y Villa); faltan Bosque y Huertos en `mundo3d.js`, combate con *hitboxes* en el servidor, la Noche multijugador, interfaz, bloqueo de sesión en DataStore, Developer Products reales.
2. Pruebas con jugadores reales (beta 50–200 personas) y ajustar ritmo (el simulador es más eficiente que una persona).
3. Idiomas EN/PT. 4. Temporadas. 5. Registro DNDA y marca SIC (ver documentos). 6. Llevar a la Original lo mejor de Ánima si el autor lo aprueba.

## 6. Respuesta técnica: ¿3D sin Roblox y «copiar y pegar» a Roblox?
> Actualizado el 19-dic: ya está hecho el primer paso (vista 3D + mundo compartido). La versión completa está en `docs/3D-Y-ROBLOX.md`; lo de abajo es el razonamiento original.
- **Lo que sí se copia tal cual:** las **reglas** (`core.js`: fórmulas, economía, historia, torneo, guardado). Ya están traducidas a Luau y verificadas con 3745 casos idénticos; en otro motor JS (Motor City / three.js) se usan sin cambios.
- **Lo que hay que rehacer:** el **render** (hoy Canvas 2D 2.5D), la **cámara**, la **física/colisiones**, la **interfaz** y el **combate en tiempo real**. Para un 3D propio fuera de Roblox lo natural es montar `core.js` sobre la vista three.js o WebGL de Motor City (que ya tiene cámaras en tercera/primera persona): estimado 4–8 semanas para un corte jugable de Plaza + Dojo + Tierras + Torneo.
- **Roblox no ejecuta JavaScript ni nuestro Canvas**: todo allí es Luau con su motor. Pero **no hace falta verse genérico**: mallas, texturas, iluminación, partículas, contornos (`Highlight`) y la interfaz se hacen con el arte y la paleta propios. El estilo es nuestro; el motor es de Roblox.
- **Conclusión:** «copiar y pegar» funciona para la lógica (hecho); el aspecto 3D se reconstruye una vez por plataforma, guiado por la Biblia y con el mismo núcleo, para que todas las versiones sean el mismo juego.
