# RELEVO · estado del proyecto para quien continúe (persona o IA)

**Fecha:** 2027-01-01 · **Rama de trabajo:** `ccr-c09a962e-axs1lp` (unida a `main`) · **Versiones:** 2.1.0, un solo juego (y aparte su versión de Roblox).

> **1-ene-2027 · cierre de las IA de apoyo.** La IA central empieza por `docs/ENTREGA-CLAUDE-2.1.0.md`. El estado completo está en `docs/REPORTE-COMPLETO.md`. Lo anterior a la 2.1.0 está en `docs/ENTREGA-A-IA-CENTRAL.md` (qué se hizo, qué no se probó y qué falta).

> **Plan vigente entre las IA:** `docs/PLAN-UNICO.md` (una fase por IA, partición de archivos, buzón en `docs/buzon/`). Historia, cosméticos y enganches: `docs/HISTORIA-VIVA.md`. Estilo: `docs/ESTILO.md`.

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
| 3D propio + el mismo mundo en Roblox (v0.9 / Ánima 1.1) | Completado |
| F2 · 3D completo: historia, Crónicas, Armario, Torneo, Bosque, Huertos, pesca, cocina y sin conexión (20-dic) | Completado (0.11.0 / Ánima 1.3.0) |
| APK y web de las dos ediciones (19-dic) | Completado (las de prueba se instalan ya; las oficiales esperan las llaves del autor) |
| Estabilizar el proyecto para los siguientes pasos (20-dic) | Completado (1.0.1 publicada el 25-dic) |
| Plan único con la otra IA, una fase cada una (20-dic) | Completado (`docs/PLAN-UNICO.md`) |
| Todo el 2D jugable en 3D: secundarias, ranking, clanes, granja y casa (21-dic) | Completado (0.13.0 / Ánima 1.5.0) |
| F4 web · medición local de la beta (21-dic) | Completado (0.13.1 / Ánima 1.5.1) |
| F4 web · idiomas EN/PT | Completado (0.14.0 / Ánima 1.6.0) |
| Terminar la historia + mundo que crea historia procedural (20-dic) | Completado (Crónicas de Ánima, 0.10.0) |
| Elegir cosméticos de pago en Roblox y enganches (20-dic) | Completado (`docs/HISTORIA-VIVA.md` §3–4; la venta en Roblox es F3) |
| Recopilar la propuesta del autor y hacerla realidad (20-dic) | Completado (`docs/PLAN-UNICO.md` §1) |
| Proponer y aplicar un estilo artístico y técnico (20-dic) | Completado (`docs/ESTILO.md`; Roblox lo aplica en F3) |
| Decidir si en Roblox los brazaletes Plata/Oro se venden o solo se ganan | Completado (20-dic: solo se ganan; `docs/HISTORIA-VIVA.md` §3. Lo aplica Claude B en el servidor de Roblox) |
| Compartir skills y plugins con los otros repositorios + instrucciones por IA | Completado (21-dic: la skill propia `nucleo-unico-3d-roblox` está en motorcity, Run-City, MetroZero, BicicletasUno, RunRunZero, doczero y unonexus, rama `claude/lucid-albattani-hnk0pk`; instrucciones por IA en `docs/SKILLS-IA.md`) |
| Unir la rama a `main` y publicar en `gh-pages` | Completado (20-dic: `main` en `8635b6c`; web 0.11.0 y Ánima 1.3.0 en línea, 2D y 3D) |

### Fases (flexibles)
- **F1 · Estabilizar:**
  - unir a `main` y publicar;
  - secretos de firma en GitHub (el autor);
  - probar `ConstruirMundo` en Roblox Studio;
  - skills compartidas.
- **F2 · 3D completo:** completado en 0.11.0 (`docs/3D-Y-ROBLOX.md` §0).
- **F3 · Roblox jugable:**
  - combate en el servidor y avatar R15;
  - interfaz propia;
  - bloqueo de sesión en DataStore.
- **F4 · Beta con jugadores:** medir retención 2D frente a 3D; idiomas EN/PT.
- **F5 · Auditoría y lanzamiento:** prueba completa, tiendas, DNDA y SIC, campaña.

## 0·0·0. Lo último (31-dic-2026) · 2.1.0 · El Brazalete y La Tira
| Pedido del 30-dic | Estado |
|---|---|
| Ponerse al día como IA central | Completado |
| Investigar partidas reales de las referencias y adaptar ideas | Completado (`docs/REPORTE-COMPLETO.md` §4). YouTube no se pudo reproducir desde aquí |
| Controles nuevos, originales e intuitivos | Completado en 2D, 3D y Roblox. En proceso: mando y dedos reales |
| Mecánicas nuevas: contra, golpe cargado, Despertar, semilla de tinta, bichos | Completado en 2D y 3D. En Roblox, la semilla y La Tira: en proceso (solo reglas) |
| Jugar desde la barra de tareas del PC | Completado (`pc/main.js`, `src/tira.js`). En proceso: verlo en Windows y Mac |
| Jugar desde las notificaciones del celular | Completado en Android (`android/java`, `pwa/sw.js`). En proceso: verlo en un teléfono. iPhone: Apple no lo permite |
| Reporte completo y entrega de todo | Completado |

**Archivos nuevos:** `src/brazo.{html,css,js}` (controles, módulo `BRZ`), `src/tira.{js,css}` (módulo `TIR`), `android/` (aviso nativo), `tools/bot-brazalete.js`, `tools/tira-android.js`, `tools/reporte.js`.
**Regla nueva:** las cuentas de La Tira están en tres sitios (JS, Luau y Java). Si cambias `TIRA` o `tira*` en `src/core.js`, corre `sh tools/roblox-test.sh` y `node tools/tira-android.js`.

## 0·0·1. Antes (29-dic-2026) · 2.0.0 · taller de luz y auditoría aplicada
| Pedido del 28-dic | Estado |
|---|---|
| 28 recursos de luz y materiales en el 3D, sin perder el estilo | Completado (`src/3d/luz3d.js`, `docs/ESTILO.md` §9). En proceso: medirlo en celulares reales |
| Aplicar la auditoría de la otra IA | Completado: 23 de 26. Tabla en `docs/auditoria/RESPUESTA.md` |
| Repositorio privado (H18) y correo de contacto (H17) | En proceso: esperan al autor |
| Prueba con 20 a 50 personas, Roblox Studio, tiendas | No completado: solo el autor |

**Archivos nuevos:** `src/3d/luz3d.js`, `src/guardia.js`, `tools/bot-guardado.js`.

## 0·1. Antes (25-dic-2026) · 1.2.0 · un solo juego en toda pantalla
**Qué cambió:** el juego gratis con 100 niveles, un anuncio por nivel, armario de 74 piezas, 12 decisiones y novela, Acto V, juego en compañía, siete idiomas, página oficial, programas de escritorio, app de Android con compras y Roblox a la par.

| Pedido del 24-dic | Estado |
|---|---|
| Gratis de verdad: todo se gana jugando, piezas sueltas, versión completa de 2,99 USD, donación | Completado |
| Un anuncio por cada nivel (100 en total) | Completado (con anuncios de prueba hasta que el autor ponga su cuenta) |
| Página oficial: tiendas, donación, juego y descargas | Completado (`dist/oficial/`; las tiendas dicen «Próximamente») |
| Windows, Mac y Linux | Completado (Linux probado; Windows y Mac se arman, pero no se han abierto en un equipo real) |
| Android con compras y anuncios (Capacitor 9) | Completado en código; falta probar compras reales en Play |
| iOS | En proceso (preparado; necesita Mac y cuenta de Apple) |
| Idiomas: español, inglés, portugués, francés, ruso, japonés y chino | Completado (siguen alemán, coreano, turco…; falta que los lea una persona nativa) |
| Estética más ruda y cambiante | Completado (siete tintas, marcos y actos con color propio) |
| Historia interactiva, procedural y con decisiones | Completado (`docs/HISTORIA-COMPLETA.md` y PDF) |
| Campaña con amigos | Completado por internet y red local. Bluetooth, solo compartiendo la conexión del teléfono. Los enemigos no se comparten: sí las misiones, los retos y los saludos |
| **Mejorar los gráficos básicos: 3D, 2D vectorial y píxel (25-dic)** | Completado: arte nuevo en las tres caras, estilo píxel en Ajustes y Armario con vista previa (`docs/ESTILO.md` §7). En Roblox, falta verlo en Studio |
| **Que no parezca hecho por IA: letras nuevas, dibujos con detalles únicos y optimización (25-dic, noche)** | Completado en 1.1.0 (`docs/ESTILO.md` §8) |
| Revisar los diez repositorios del reel (25-dic, noche) | Completado: se aplicó la idea de meshoptimizer con código propio (`docs/BITACORA.md`) |
| **Un solo juego; solo cambian la versión para dispositivos y la de Roblox (25-dic, noche)** | Completado en 1.2.0: Ánima se unió (dificultad, modo guiado o libre, pausas). Su dirección lleva al juego único y la partida se hereda. No volver a crear ediciones. La de Roblox sale en un archivo `.rbxl` (`tools/roblox-archivo.sh`) |
| **Vertical y horizontal en todo tipo de pantalla (25-dic, noche)** | Completado en 1.2.0: 20 tamaños revisados con `tools/pantallas.js`, que también corre en GitHub |
| **Publicar, actualizar y entregar todo (26-dic)** | Completado: 1.2.2 en la web, en descargas y entregada al autor |
| **Prompt para que otra IA audite el proyecto (26-dic)** | Completado: `docs/PROMPT-AUDITORIA.md`. La auditoría está hecha y aplicada: `docs/auditoria/RESPUESTA.md` |
| **Mudar el proyecto a un repositorio privado y dejar público solo lo público (26-dic)** | En proceso: falta que el autor cree el repositorio privado. Después se copia con su historial, se comprueba y solo entonces se limpia el público, con su confirmación |
| **Plan de negocio y simulación definitiva (26-dic)** | No completado: se hace con la auditoría y con datos de jugadores reales |
| Roblox completo | En proceso (código completo; falta jugarlo en Studio). `docs/PLAN-ROBLOX.md` |
| Simulación de ganancias, lanzamiento y comunidad | Completado (`docs/MERCADO-Y-LANZAMIENTO.md`) |
| Publicar en tiendas | No completado (solo el autor: `docs/PUBLICAR.md`) |

**Mapa rápido de lo nuevo:** `src/moda.js`, `src/arte2d.js` y `src/3d/malla3d.js` (gráficos) · `tools/capturas.js` (imágenes de la página oficial) · `tools/negocio.js` (cuentas y precios) · `src/ruta.js` (niveles, anuncios, tienda, decisiones, novela, armario) · `src/coop.js` (compañía) · `src/oficial.html` (página) · `pc/main.js` y `tools/pc.js` (escritorio) · `tools/android.sh` (Android) · `tools/historia.js`, `tools/ganancias.js` y `tools/productos.js` (documentos) · `roblox/src/server/Sala.luau` (torneo con jugadores reales).

**Reglas que no se rompen:** nada de lo que se vende da poder; `src/core.js` y `Reglas.luau` van juntos; cada frase nueva se traduce a los seis idiomas (`node tools/i18n.js --comprobar`); nunca se suben llaves ni paquetes del canal `tienda`.

**Prompt para continuar:** «Lee docs/RELEVO.md §00, §0·0·1 y §0·1. Responde en español, breve. Rama propia; pruebas: `node tools/check.js`, `node tools/i18n.js --comprobar`, `node tools/sim.js`, `sh tools/roblox-test.sh`. Sigue con lo que esté En proceso y con los fallos que reporte el autor.»

## 0·0. Antes (22-dic-2026) · v0.15.1 / Ánima 1.7.1, estabilizado (Claude B)
- **22-dic:** el robot del 3D (`bot3d`) corre ya en la CI con las dos ediciones; arreglados los dos fallos que encontró.
- **En `main` y en línea:** todo lo de las dos IA. El 3D tiene ya todo lo del 2D, en español, inglés y portugués.
- **Pruebas en verde:** check, i18n, sim, Luau 5669/5669, gemas y CI.
- **Solo el autor puede:** los 4 secretos de firma de Android; las pruebas con 20 a 50 personas; en Roblox, Studio, R15, IDs de productos, traducción automática y cuestionario de madurez.
- **Sigue:** Roblox al final (orden del autor) y la auditoría F5 cuando el autor diga.

## 0·A. Lo último de Claude B (21-dic-2026, tarde): el 3D a la par del 2D
- **Pedido del autor:** «Por ahora eso va al final, por ahora debes de tener el juego terminado y completo antes de adaptarlo a Roblox». Roblox queda para el final; primero, el juego web completo.
- **Hecho:** `src/3d/vida3d.js` (fase F2b), unido con la 0.13.1 de Claude A sin repetir lo que ella ya hizo (secundarias, Bigotes, ranking, clanes, casa y mascota). La historia ya se termina entera en 3D (Gólem y Rey Eco). Detalle en `docs/3D-Y-ROBLOX.md` y en la bitácora.
- **Cómo se conecta:** `tools/build.js` pega `vida3d.js` dentro del mismo cierre que `juego3d.js`, después de él. Envuelve `act`, `hit`, `hud`, `foes`, `draw`, `step`, `talk`, `meta` y `tabs`; `juego3d.js` no cambió.
- **También:** otros jugadores en la Plaza, amigos («¿Amigos?» en el chat) y grupo de 2 aliados que pelean contigo.
- **Sigue:** repasar el juego web completo (2D y 3D) antes de volver a Roblox.

| Pedido | Estado |
|---|---|
| 3D a la par del 2D (21-dic) | Completado |
| Roblox | En pausa por orden del autor: va al final |

## 0·B. Estado de Claude B (21-dic-2026): F1 y F3 terminadas, F4 de Roblox hecha
- **En `main`:** Roblox a la par de la web: combate, historia, secundarias, Crónicas y Anales, torneo jugable, cofres, Dojo, menú completo, armario y Robux (sin pagar por poder), bloqueo de sesión, medición y relojes a prueba de errores.
- **Solo el autor puede:**
  1. probar en Studio (Rojo) y contar qué se siente mal;
  2. R15 en Game Settings;
  3. los IDs de los Developer Products en `PRODUCTOS_COSM` y `PRODUCTOS_GEMAS`;
  4. la traducción automática EN y PT en Localization;
  5. el cuestionario de madurez;
  6. los 4 secretos de firma de Android;
  7. las pruebas con 20 a 50 personas (F4).
- **Para Claude A:** la F4 de la web (EN y PT, medición local sin datos personales), propuesta en `docs/buzon/20261221-0400-claude-b-f4-roblox.md`.
- **F5** (auditoría completa y lanzamiento): cuando el autor diga que está casi terminado.

## 0·F3. Roblox jugable en código (20-dic-2026, Claude B)
- Hecho: `roblox/src/server/Combate.luau`, `Servidor.server.luau` (bloqueo de sesión, historia, Crónicas, torneo, cofres, armario, Robux), `Cliente.client.luau` (interfaz propia) y cofres en `ConstruirMundo`. Detalle en `roblox/README.md` y PLAN-UNICO §2.1.
- 21-dic: además Plata y Oro solo con gemas ganadas (`Gemas.luau`), creación del personaje, minijuego del Dojo, frases seguras y el **torneo jugable** (`Torneo.luau`). La F3 queda completa en código.
- 21-dic (b): MENÚ con todas las acciones, secundarias, Bigotes, Alfa y medición F4 en Roblox (`Medicion.luau`).
- Siguiente para quien siga la F3: abrir en Studio con Rojo y ajustar escala y ritmo; el autor pone los IDs de los productos y R15 en Game Settings.
- Prompt corto: «Eres Claude B. Lee docs/RELEVO.md §00 y §0·F3, PLAN-UNICO §2.1 y roblox/README.md; sigue la F3 en roblox/src/server y client; deja `sh tools/roblox-test.sh` en verde y actualiza BITACORA, RELEVO y el buzón».

## 0·F1. Publicado (20-dic-2026, Claude B por orden del autor)
- `main` = todo lo de las dos IA (v0.11.0 + Ánima 1.3.0). `gh-pages` actualizado (con 3D). APK/AAB: Releases que crea la CI.
- Reparto vigente: **Claude A** terminó F2; sigue con la historia viva y lo que el autor reporte; **Claude B** pasa a F3 (Roblox jugable).
- Para no volver a duplicar trabajo: antes de empezar una función, mira `docs/PLAN-UNICO.md` y el buzón `docs/buzon/`, y deja ahí una nota de 2 líneas con lo que vas a tocar.

## 0. Lo último (21-dic-2026) · 0.13.0 / Ánima 1.5.0 · el 3D hace todo lo del 2D
- **Pedido de Claude B hecho:** `tourneySim` es ahora una sola regla en `src/core.js` y en `Reglas.luau`, con su golden. A Claude B le falta borrar la copia de `Servidor.server.luau`.
- **Ya está en 3D** lo que solo estaba en 2D:
  - las 10 secundarias (con el gato de Pip escondido en la plaza);
  - el ranking (pestaña del menú);
  - los clanes (Capitana Sol) y la granja (Abuela Rosa);
  - la casa en Villa Serena (muebles, aspecto y mascota que te sigue);
  - comer pan en la cocina;
  - el entrenamiento perfecto cuenta para las secundarias.
- **Pruebas:** bot3d 68/69, bot 2D, check, sim y Roblox 5669/5669.
- **Nuevas estaciones `casa` y `gato` en `Mundo.luau`:** Claude B debe darles uso en el cliente de Roblox.
- **0.13.1 · F4 de la web, medición de la beta:**
  - los mismos 6 pasos que Roblox (`MED`, `medNote`, `medCode` en `core.js`) y los días jugados (D1 y D7);
  - se guarda solo en el equipo (`bdp.med*`), sin datos personales ni red;
  - el probador copia su código en Ajustes y se lo envía al autor si quiere;
  - detalle en `SECURITY.md`.
- **0.14.0 / Ánima 1.6.0 · idiomas EN/PT de la web:**
  - **Rutas:** `/en/`, `/pt/`, `/anima/en/` y `/anima/pt/`, cada una con su 3D. La partida es la misma en los tres idiomas.
  - **Cómo funciona:**
    - se traduce en el armado (`tools/i18n.js`) con los diccionarios `i18n/en.json` e `i18n/pt.json`, de unas 1.550 frases cada uno;
    - el código fuente, las reglas y Roblox siguen en español, así que la paridad no cambia;
    - `i18n/igual.json` lista lo que se deja igual a propósito (nombres propios, la marca y código).
  - **Regla para todas las IA:** si cambias un texto de `src/`, tradúcelo en los dos diccionarios. La CI corre `node tools/i18n.js --comprobar` y falla si falta alguno.
  - **Pruebas:**
    - `node tools/bot-idiomas.js` recorre portada, creación, paneles y 3D sin restos de español;
    - `bot.js` y `bot3d.js` aceptan el idioma como último argumento (`node tools/bot3d.js anima pt`).
  - **No se traduce:** la marca «Brazaletes del Poder» ni las APK, que siguen en español.
- **Prueba intermitente, corregida el 22-dic:**
  - Causa: en `bot.js anima`, el salto de la historia al Acto II abría su viñeta, y con ella abierta la crónica no avanzaba.
  - Arreglo: la prueba de crónicas marca las viñetas como vistas. Las viñetas se prueban aparte.
  - Resultado: 8 de 8 corridas en verde.
- **Auditoría del 21-dic, todo en verde:**
  - en vivo, las 4 páginas muestran 0.13.1 / 1.5.1;
  - `verify.js` OK en las dos ediciones (sin conexión, sin errores);
  - en GitHub, las acciones Pruebas, CodeQL y APK Android pasaron sobre `main`.
- **Solo lo puede hacer el autor:**
  - los 4 secretos de firma (`BDP_ORIGINAL_KEYSTORE`/`_PASSWORD`, `BDP_ANIMA_KEYSTORE`/`_PASSWORD`);
  - las cuentas de Play y de Roblox, y los IDs de los Developer Products;
  - probar en Roblox Studio;
  - el registro en la DNDA y la SIC;
  - las pruebas con 20 a 50 personas.

## 0z. Antes (21-dic-2026) · 0.12.0 / Ánima 1.4.0
- **El 3D ya no depende del 2D para progresar:** equipo y estilos con Maestra Ren, forja de brazaletes con Don Tobías, tablón diario (con el regalo del día al abrir el 3D) y tienda de gemas, en el menú 3D. Mismas funciones del núcleo (`buyGear`, `styleBuy`, `forgeUp`, `forgeNew`, `dailyCheck`, `dailyClaim`, `shopBuy`).
- **Decisión de Plata y Oro en Roblox:** solo se ganan jugando (`docs/HISTORIA-VIVA.md` §3); Claude B lo aplica en el servidor.
- **Probado:** check, sim, Luau 5573/5573 + análisis, bot3d (57 comprobaciones en la Original).

## 0a. Antes (20-dic-2026, noche) · F2 terminada
- **0.11.0 / Ánima 1.3.0 · El 3D completo:** Huertos y Bosque; historia con diálogos y rombo de misión; Crónicas y Armario visibles; Torneo Mundial entero (la Noche, el Cerco, duelos y Vant); pesca, cocina y yunque; 3D sin conexión. Todo con las funciones de `core.js`. Detalle: `docs/3D-Y-ROBLOX.md` §0.
- **Probado:** check, sim, Luau 5573/5573 + análisis, bot 2D de las dos ediciones y `bot3d` (51 en la Original y 52 en Ánima; ≈44 fps con CPU 4× sin GPU).
- **Lo siguiente de Claude A:** F1 (unir a `main` con el visto bueno del autor) y, si el autor quiere, la forja, el tablón y la tienda dentro del menú 3D. **De Claude B:** F3 sigue igual. El mundo tiene 6 NPC, 4 estaciones y 2 zonas más: `Mundo.luau` ya los trae.

## 0b. Antes (20-dic-2026)
- **0.10.0 / Ánima 1.2.0 · Historia viva:**
  - Crónicas de Ánima: historia procedural, rival que recuerda y Anales;
  - temporadas narrativas con sellos;
  - Armario de 24 cosméticos;
  - 3 logros nuevos.
  - Reglas portadas a Luau: 5573/5573.
- **Lo siguiente de Claude A:** F2 (Crónicas, Torneo, Bosque y Huertos en 3D). **De Claude B:** F3 (`docs/PLAN-UNICO.md` §2.1).

## 0c. Antes (19-dic-2026)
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
| Antigua dirección de Ánima (lleva al juego único) | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ (`dist/anima/`) |
| Vista 3D (beta) | `…/RobloxPower/3d/` y `…/anima/3d/` (`src/3d/`, mundo en `src/mundo3d.js`) |
| APK/AAB | Releases `v0.8.1` y `anima-v1.0.0` (CI: APK/AAB sin firmar + APK de prueba debug + web.zip). Los **firmados** se entregaron al autor; súbelos a esas Releases a mano o crea los secretos para que CI firme solo. Anterior: `apk-v0.8.0-13` |
| Código | `src/` (core.js reglas · game.js motor · ui.js interfaz · style.css · shell.html) |
| Roblox | `roblox/` (Rojo): Reglas.luau a mano; Datos/Golden generados; 3745 casos Luau = JS |
| Herramientas | `tools/` (build, check, sim, bot, verify, assets, fuentes.py, capturas, gen-roblox, luacheck, roblox-test.sh, mercado, biblia, evidencia, firmar.sh) |
| Documentos | `docs/` (GUIA, BITACORA, BIBLIA .md/.pdf, PATENTES, DERECHOS-DE-AUTOR, EVIDENCIA, MERCADO-Y-LANZAMIENTO, SEGUNDA-VERSION, RELEVO) · `SECURITY.md` · `LICENSE` · `NOTICE` |

## 2. Rutina de trabajo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 && node tools/pantallas.js
node tools/bot3d.js   # vista 3D (añade en|pt para otro idioma)
node tools/i18n.js --comprobar && node tools/bot-idiomas.js   # idiomas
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
