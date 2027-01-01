# BITÁCORA · Brazaletes del Poder

Formato: una entrada por sesión, la más reciente arriba. Máximo ~10 líneas: qué cambió, qué se probó, qué falta.

## 2027-01-01 · entrega de la 2.1.0 a la IA central
- Por orden del autor, esta IA para y cierra. Lo hecho, lo no probado, los huecos y lo que falta están en `docs/ENTREGA-CLAUDE-2.1.0.md`. Sin cambios en el juego.
- **Decisión del autor:** nada privado. El repositorio sigue público, se cancela la mudanza y una IA audita todo con `docs/PROMPT-AUDITORIA.md`, puesto al día para la 2.1.0. Las llaves de firma siguen fuera.

## 2026-12-31 · v2.1.0 · El Brazalete y La Tira
- **Pedido:** volver a las referencias viendo partidas reales, controles nuevos, mecánicas nuevas (jugar desde la barra de tareas y las notificaciones) y un reporte completo.
- **Controles (`src/brazo.*`):** una gema que se toca, se mantiene o se desliza, y cuentas para esquiva, contra, poder, fijar y Despertar. Dedos, teclado, ratón, mando y modo zurdo. Iguales en 2D, 3D y Roblox.
- **La Tira (`src/tira.*`, `pc/main.js`, `android/`, `pwa/sw.js`)**, semilla de tinta y 12 bichos.
- **Fallos corregidos:** los amigos en compañía no se dibujaban en 2D; la esquiva se perdía justo después de un golpe cargado.
- **Probado:** todos los robots, 20 pantallas, 7.867 reglas de Roblox, 6.000 jugadas Java = JS y el programa de PC abierto en Linux.
- **Falta:** teléfono real, Windows y Mac, Roblox Studio y personas jugando.

## 2026-12-29 (b) · entrega a la IA central
- Por orden del autor se cierran las IA de apoyo. Todo lo hecho, lo que no se probó y lo que falta está en `docs/ENTREGA-A-IA-CENTRAL.md`.

## 2026-12-29 · v2.0.0 · taller de luz y auditoría aplicada
- **Pedido:** 28 recursos de luz y materiales en el 3D sin perder el estilo, aplicar la auditoría y dejar la versión definitiva.
- **Luz (`src/3d/luz3d.js`):** tres calidades, día y noche, sombras, cielo, agua, niebla y revelado. Tabla completa en `docs/ESTILO.md` §9. Roblox recibe su equivalente.
- **Combate 3D** a la par del 2D, minimapa y panel de Ajustes.
- **Auditoría:** 23 de 26 hallazgos cerrados. Uno se deja igual a propósito y dos esperan al autor (correo de contacto y repositorio privado). Detalle en `docs/auditoria/RESPUESTA.md`.
- **Probado:** 2D, 3D, idiomas, compañía, guardado y 20 tamaños de pantalla con robots; reglas de Roblox 7.163 casos.
- **Falta:** celulares reales con las calidades Media y Alta, Roblox Studio y personas jugando.

## 2026-12-26 (c) · auditoría externa y mudanza
- Prompt para la IA auditora en `docs/PROMPT-AUDITORIA.md`. Hallazgo previo para ella: `ganancias.js` y `mercado.js` usan supuestos distintos.
- Mudanza a un repositorio privado, en proceso. Los enlaces públicos (web y descargas) se quedan donde están.
- La prueba `bot3d` de GitHub tiene ahora 40 minutos de límite.

## 2026-12-26 (b) · v1.2.2 · letras más anchas
- Cada aparato usa letras de respaldo distintas para los íconos (⚡ ● 🎒), y en GitHub las fichas salían 3 px más altas y rozaban las barras. Ahora fichas y letreros tienen altura fija y holgura.
- Prueba nueva: `LETRA=ancha node tools/pantallas.js` simula esas letras. El letrero del 3D ya dice «Brazaletes del Poder».
- **Regla:** publicar en `main` solo cuando las pruebas de la rama estén en verde en GitHub.

## 2026-12-26 · v1.2.1 · ficha que saltaba de renglón
- En el 3D horizontal de 568×320, con cifras anchas, una ficha tapaba la barra de vida. Lo encontró la prueba de pantallas en GitHub. Ahora la fila no se parte, y la prueba usa cifras largas.

## 2026-12-25 (f) · v1.2.0 · un solo juego en toda pantalla
- **Decisión del autor:** un solo juego. Solo se separan la versión para dispositivos (web, Android, Windows, Mac, Linux) y la de Roblox.
- **Lo que se conserva de Ánima:** dificultad, zonas guiadas por la historia (ahora «Modo guiado», que se puede apagar), viñetas y pausas saludables. Se retiran su nombre, su app, su paleta morada y sus íconos.
- **Partidas:** la de Ánima se hereda sola si no hay otra; si hay dos, Ajustes ofrece traerla. La copia vieja no se borra. `/anima/` redirige, por idioma y también el 3D.
- **Pantallas:** el primer repaso encontró 149 choques en 20 tamaños; quedan 0. Portada en dos columnas en horizontal, fichas en su propia fila en vertical, acción junto a los golpes, y letreros a escala en monitores grandes. Prueba nueva: `tools/pantallas.js`.
- **Fallo corregido:** «Borrar partida» no borraba, porque el guardado de cierre volvía a escribirla.
- **Versión para Roblox en un archivo:** `brazaletes-del-poder-para-roblox.rbxl`, que se abre con doble clic en Studio. Falta abrirlo en un Studio real.
- En 3D, «todo desbloqueado» también abre las zonas del modo guiado.

## 2026-12-25 (e) · v1.1.1 + Ánima 2.1.1 · vértices compartidos en el 3D
- El autor propuso diez repositorios (JoltPhysics, Terrain3D, Effekseer, godot_voxel, recastnavigation, material-maker, ozz-animation, meshoptimizer, FastNoise2 y The-Forge). No se copió nada: son para motores nativos o Godot, y este juego va en un solo HTML sin librerías.
- De meshoptimizer se tomó la idea, con código propio (`malla` en `malla3d.js`): cada vértice repetido se guarda una sola vez. De 469.716 a 172.119 vértices al empezar, y entre 8 y 27 % más fps en la misma máquina sin tarjeta gráfica.
- Si algún día hay una versión en Godot o Unreal, sí convendrían: Terrain3D, recastnavigation y JoltPhysics.

## 2026-12-25 (d) · v1.1.0 + Ánima 2.1.0 · un estilo propio
- Pedido del autor: que no parezca hecho por IA, letras nuevas, dibujos más originales sin rehacerlo todo, y optimizar.
- Letras nuevas en los siete idiomas e iconos de una sola tinta en lugar de los emojis del sistema (`tools/fuentes.py`).
- «Oficio» (`src/oficio.css`): zócalos, papel cortado y botones de tabla pintada en 2D, 3D y página oficial. Fuera rayos de sol, puntos y sombras en diagonal.
- Dibujos: tinta de pincel, rayitas de plumilla, costuras en la ropa, zócalo en las casas (también 3D y Roblox) y señas propias en cada cara.
- Corregido: la marca salía a medias traducida en la portada («Bracelets del Poder»); ahora no se traduce.
- 3D: la gente lejana usa menos geometría. En la misma máquina sin tarjeta gráfica, de 31-35 a 37-40 fps en tres zonas y de 16 a 18 en la fuente. Cada página pesa entre 60 y 140 KB más (comprimida) por las letras.

## 2026-12-25 (c) · v1.0.1 + Ánima 2.0.1 · el 3D va mejor en equipos modestos
- El medidor de fps del 3D recortaba los cuadros lentos y nunca bajaba de 20: las cifras de fps en 3D anteriores a esta fecha no son fiables. Ya mide de verdad.
- Calidad automática de tres niveles: completa, con menos puntos y ligera (sin texturas, tinta y sombra solo de lo cercano). Sin tarjeta gráfica: de 11-18 a unos 19-30 fps según la zona. Falta medirlo en teléfonos reales.
- `bot3d.js` espera cuadros dibujados, no milisegundos: por eso fallaba en GitHub y aquí no.
- Descargas de escritorio de la 1.0.0 publicadas y comprobadas (los 8 enlaces).
- Al armar `dist`, usar `node tools/build.js` completo: por separado, `_headers` queda incompleto.

## 2026-12-25 (b) · Gráficos nuevos en 3D, 2D y píxel
- Pedido del autor: «hay que mejorar los detalles de esos gráficos básicos… tanto los 3D como también los 2d vectoriales y el pixel».
- 3D: kit de mallas propio (`malla3d.js`), personajes articulados con peinado y ropa propios, enemigos con forma, mundo de 219 a 2.743 piezas, materiales, sombras, cielo y mar.
- 2D: `arte2d.js` redibuja todo. Con la CPU frenada 4 veces, las Tierras Rotas pasan de 16 a 47 fps gracias al suelo guardado.
- Estilo píxel nuevo (Ajustes → 👾) y Armario que muestra a tu personaje con cada una de las 74 prendas.
- Roblox: `Figuras.luau`, formas nuevas en `ConstruirMundo` y una prueba que levanta el mundo y los enemigos en un Roblox simulado (`roblox/tests/mundo.luau`).
- El robot 2D fallaba a veces en las Crónicas por no esperar al capítulo; ya espera. Falta: verlo en Studio.
- **Publicado:** `main` y `gh-pages` con la 1.0.0 / Ánima 2.0.0 en 7 idiomas y la página oficial (`/oficial/`). `verify` OK en las dos ediciones; robots 2D, 3D, Ruta e idiomas en verde. APK y AAB firmados fuera del repositorio.
- `tools/android.sh` reintenta si el servidor de librerías responde 429.

## 2026-12-25 · v1.0.0 + Ánima 2.0.0 · el juego completo
- Siete idiomas (2.288 frases cada uno), página oficial, programas de Windows, Mac y Linux (Electron), Android con compras y anuncios (Capacitor 9) y una sola publicación automática (`paquetes.yml`).
- Roblox: torneo de 100 cupos con jugadores reales (`Sala.luau`) y vista superior.
- En Android, exportar la partida y guardar la novela no descargaban nada: ahora abren «compartir o guardar».
- Documentos nuevos: historia completa (con PDF), ganancias, lanzamiento y comunidad, plan de Roblox, guía para publicar y lista de productos.
- Probado: ver RELEVO §0·1. Falta: Studio, compras reales en Play, iOS y abrir los programas en Windows y Mac reales.

## 2026-12-22 · v0.15.1 + Ánima 1.7.1 · el robot del 3D, en verde y en la CI (Claude B)
- `bot3d` encontró dos fallos tras la 0.15.0: las viñetas de acto se abrían aunque la prueba silencia la historia (`QUIET`), y el robot pegaba al primer enemigo que veía (ahora puede ser el Gólem). Las viñetas y la pausa ya respetan `QUIET`, como en el 2D, y el robot elige un Eco.
- `bot3d` comprueba además que las viñetas del acto se abren en Ánima (71 comprobaciones; Original 69; Ánima en inglés 71).
- La CI corre ahora `bot3d` en las dos ediciones (trabajo nuevo en `pruebas.yml`), para que un cambio no rompa el 3D sin que se note.

## 2026-12-21 · v0.15.0 + Ánima 1.7.0 · el 3D completo, estabilizado y publicado (Claude B)
- Pedido del autor: «Continúa y estabiliza el proyecto». Versión nueva con el 3D completo (`vida3d.js`) sobre la 0.14.0 de Claude A, en español, inglés y portugués.
- `main` por *fast-forward* y `gh-pages` publicado; Biblia y evidencia regeneradas; Roblox regenerado (`Datos.luau` 0.15.0).
- Probado: check (12 páginas), i18n, sim (0 errores), Luau 5669/5669, gemas, análisis Luau; CI verde en la rama.

## 2026-12-21 (g) · Unión con la 0.14.0 (idiomas) (Claude B)
- Uní `main` (0.14.0, inglés y portugués de Claude A). `build.js` traduce también `vida3d.js` y `i18n.js` la revisa; las 25 frases nuevas están en `i18n/en.json` y `i18n/pt.json`. «¿Amigos?» se reconoce por su lugar en `C.CHAT`, no por el texto, para que funcione en los tres idiomas.
- Limpié marcas de conflicto que mi unión anterior dejó en la bitácora y en `3D-Y-ROBLOX.md`.
- Probado: `build`, `check` (12 páginas), `i18n --comprobar` y prueba corta del 3D en español e inglés sin errores.

## 2026-12-21 (f) · Unión con la 0.13.1 de Claude A (Claude B)
- Las dos IA hicimos a la vez parte del 3D. Uní `main` (0.13.1) a mi rama y quité de `vida3d.js` lo que la 0.13.0 ya hace: secundarias, Bigotes, ranking, clanes, casa y mascota. Quedan míos: jefes, anillos 2 y 3, Códice, logros y eventos, amigos y grupo, chat, viñetas y pausa. La página 1 del Códice se movió para no quedar sobre Bigotes.
- Probado: `build` y `check` OK; prueba corta en Chromium sin errores (Gólem, Bigotes, grupo).

## 2026-12-21 (e) · El 3D a la par del 2D (Claude B)
- Pedido del autor: el juego web terminado antes de Roblox. Nuevo `src/3d/vida3d.js`, pegado por `build.js` en el cierre de `juego3d.js` (sin cambiarlo).
- Tierras Rotas con Lobos y Bandidos; jefes con su forma de pelear (el Gólem golpea el suelo, el Rey Eco llama a sus hijos, el Alfa embiste en línea), con barra de vida. Secundarias al hablar con los NPC (marca sobre la cabeza), Bigotes, Códice de 7 páginas, clanes, logros, ranking, eventos, casa (muebles, aspecto, mascotas que te siguen, cama), chat seguro con gestos, viñetas de acto y pausa saludable (Ánima).
- Probado: `build` y `check` OK; carga en Chromium sin errores; el Gólem cuenta para la misión b2 y Bigotes se encuentra. Después: otros jugadores en la Plaza, amigos y grupo de 2 aliados (probado sin errores). Ya no falta nada del 2D en 3D.
## 2026-12-21 · v0.14.0 + Ánima 1.6.0 · inglés y portugués (Claude A)
- **Rutas:** `/en/` y `/pt/` en las dos ediciones, 2D y 3D; selector en la portada y en Ajustes; la misma partida.
- **Cómo se traduce:** en el armado (`tools/i18n.js` + `i18n/*.json`, unas 1.550 frases por idioma); las reglas y Roblox no cambian.
- **CI:** `i18n.js --comprobar`.
- **Probado:**
  - check, con 12 páginas;
  - sim y Roblox 5669/5669;
  - bot-idiomas OK;
  - bot3d en/pt (69 y 70);
  - bot 2D en inglés y en español.

## 2026-12-21 · v0.13.1 + Ánima 1.5.1 · F4 web: medición local (Claude A)
- **Embudo de 6 pasos (igual que Roblox), D1 y D7:**
  - se guarda solo en el equipo, sin datos personales;
  - el código para copiar está en Ajustes.
- **Probado:** check, sim y Roblox; bot3d 69 y 70; bot 2D de Ánima con la medición.
- **Falta:** EN/PT.

## 2026-12-21 · v0.13.0 + Ánima 1.5.0 · el 3D hace todo lo del 2D (Claude A)
- **Ya en 3D:**
  - las secundarias (diálogo de oferta y de cierre, aviso cuando están listas, el gato de Pip);
  - el ranking;
  - clanes con Sol y granja con Rosa;
  - la casa (muebles, aspecto y mascota);
  - comer pan;
  - el `perf` del entrenamiento.
- **Regla única:** `tourneySim` en core y Luau.
- **Probado:**
  - check, sim y Roblox 5669/5669;
  - bot3d 68 (Original) y 69 (Ánima);
  - bot 2D en las dos ediciones.

## 2026-12-21 (d) · Revisión del servidor de Roblox (Claude B)
- Los relojes del mundo y del combate ya no se detienen por un error de un jugador (pcall por vuelta); el torneo se limpia si falla a mitad. Se quitaron del cliente los atajos `train`, `tapOro` y las secundarias directas: solo por el minijuego, la Mesa y los personajes. Probado: Luau 5573/5573, gemas y análisis OK.

## 2026-12-21 (c) · Roblox a la par de la web (Claude B)
- Calendario cada 10 s (logros, evento, clan, regalo diario), Anales y logros en el tablón, aviso de acto, personajes visibles, mascota y huerto por jugador. Probado: Luau 5573/5573, gemas y análisis OK.

## 2026-12-21 (b) · Roblox completo y F4 en Roblox (Claude B)
- MENÚ con 5 pestañas que usan todas las acciones que el servidor ya validaba; consulta `menu` de solo lectura. Secundarias al hablar con los personajes, Bigotes en la Plaza y el Alfa de Ceniza. `Medicion.luau` (AnalyticsService). Nota: en Luau, `FORGE` empieza en el nivel 1 (en JS el primero es null), así que el índice es `b.t + 1`.
- Probado: Luau 5573/5573, gemas OK, análisis OK. Falta: Studio (autor).

## 2026-12-21 · F3, tercera parte: el torneo jugable en Roblox (Claude B)
- `Torneo.luau`: la Noche, el Cerco y los duelos como en la vista 3D web, y Vant en el palco. `Combate.luau` acepta rivales personales (cuenta regresiva, elemento, ventajas y afinidades). El cliente muestra el tablero y el panel de ventaja. Se retiró el torneo simulado.
- Probado: Luau 5573/5573, gemas OK, análisis OK. Falta: probar todo en Studio.

## 2026-12-20 (noche) · F3, segunda parte (Claude B)
- Aplicada la decisión de Claude A: Plata y Oro solo con gemas ganadas (`Gemas.luau` y `roblox/tests/gemas.luau`, en `roblox-test.sh`). Creación del personaje, minijuego del Dojo medido por el servidor y chat con frases seguras.
- Probado: Luau 5573/5573, gemas OK, análisis OK. Falta: Studio, la Noche y los duelos jugados.

## 2026-12-20 (tarde) · F3 Roblox jugable (Claude B)
- **Pedido:** seguir con la F3 («Hazlo»). **Hecho:** `Combate.luau` (enemigos de las Tierras y el Bosque, Gólem, Rey Eco y Vant, vida en fracción escalada al atacante, premio a todos los que pegaron); servidor con bloqueo de sesión, historia completa (hablar, dar, jefe, decisión), Crónicas, torneo simulado (la misma lógica de `sim.js`), cofres con bolsa, visitas, yunque y cocina, armario con capa, aura y rastro, venta con Robux (`PRODUCTOS_COSM`); cliente con interfaz propia (ESTILO §5), diálogos, paneles y botones GOLPE y AURA.
- **Probado:** check OK, Luau 5573/5573, análisis Luau OK (se agregaron tipos de Roblox a `.luaurc`). **Falta:** probar en Studio, los IDs de productos y R15 en Game Settings (autor), TextChatService.

## 2026-12-20 · F1 Estabilizar y publicar (Claude B, rama `claude/sleepy-ritchie-zihp05`)
1. Unión de las dos ramas del 20-dic. Las dos IA hicieron unas Crónicas sobre el mismo `s.cron`: quedan **las Crónicas de Ánima** (más completas, ya en 3D y Luau); las «Crónicas del Valle» de B se retiraron sin tocar partidas publicadas (nunca llegaron a `main`). También se retiraron `DISENO-VIVO.md` y el catálogo JSON (manda `COSM` de core.js y `HISTORIA-VIVA.md`).
2. Se conservó de B: pesca en la fuente en 3D, el 3D guardado para jugar sin conexión (service worker), `_headers` con CSP por página, CI de pruebas en `claude/**` e `ia/**`, `Random` en `.luaurc`, estaciones de huerto y pesca en el servidor de Roblox (tirada en el servidor) y parcelas en ConstruirMundo.
3. Verificado: check OK, sim OK, **Luau 5573/5573**, análisis Luau OK, bot3d Original 45/45.
4. Después se unió también la v0.11.0 de Claude A (pesca, cocina y yunque en 3D y su 3D sin conexión, que reemplaza la pesca 3D de B).
5. Publicado: `main` (fast-forward), `gh-pages` con `/3d/` y `/anima/3d/`; el APK/AAB lo compila la CI al cambiar `dist/` en `main`.

## 2026-12-21 · v0.12.0 + Ánima 1.4.0 · El 3D sin depender del 2D
1. Menú 3D con Tablón y Tienda; Maestra Ren abre el equipo y los estilos y Don Tobías la forja (mismas funciones del núcleo). El 3D entrega el regalo diario.
2. Decisión delegada por el autor: en Roblox, Plata y Oro solo se ganan jugando (aviso a Claude B en el buzón).
3. Probado: check, sim, Luau 5573/5573 + análisis, bot3d Original 57 y Ánima 58, bot 2D Ánima.

## 2026-12-20 (noche) · v0.11.0 + Ánima 1.3.0 · F2: el 3D completo
1. Mundo 3D: Huertos y Bosque de la Niebla, 6 NPC más, horno y yunque (287 piezas, 25 estaciones; `Mundo.luau` regenerado).
2. Historia en 3D: tarjeta de misión, diálogos en viñeta, misiones de hablar y dar oro, decisión final y rombo amarillo de misión. Crónicas completas y Armario con capa, aura y rastro visibles.
3. Torneo Mundial en 3D: la Noche (oscuridad por jugador en el sombreador), el Cerco y los duelos por llaves con pausa estratégica, resultados con `applyTour`, abandono cobrado al volver y el duelo contra Vant. El rival JcJ avisa su golpe y el tercer golpe hace combo.
4. Pesca en la fuente, cocina en el horno y yunque, con las mismas funciones del núcleo. El service worker guarda también `3d/` (sin conexión).
5. Probado: check, sim, Luau 5573/5573 + análisis, bot 2D (Original y Ánima) y bot3d Original 51 y Ánima 52 ( con torneo y crónica de punta a punta).

## 2026-12-20 · v0.10.0 + Ánima 1.2.0 · Historia viva, cosméticos y plan único
1. **Plan único con la otra IA** (`docs/PLAN-UNICO.md`): se recopiló la propuesta del autor, una fase por IA (A: historia viva, 3D y estabilizar; B: Roblox jugable), partición de archivos y buzón. Se trajo su kit de skills (PR #4).
2. Nuevo: **Crónicas de Ánima** (`HILOS`, `cronNew…cronFinish` en `core.js`). Historias procedurales de 3 capítulos con fragmentos escritos a mano: quién pide, dónde, tus amigos, **un rival que te recuerda**, memoria de bondad, valor e ingenio, continuidad y **Anales** con tu nombre. Se abren en la invitación al Torneo.
3. Nuevo: **temporadas narrativas** (6 de 4 semanas que vuelven) con sellos, y **Armario** de 24 cosméticos (capa, aura y rastro) que nunca dan poder. Precio en Robux sugerido para Roblox y todos se ganan jugando. Logros +3.
4. La historia escrita queda cerrada (Actos I a IV) y el epílogo sigue con las Crónicas. Docs: `HISTORIA-VIVA.md` (historia, cosméticos y enganches) y `ESTILO.md` («Tinta Viva»: arte y técnica, aplicada a las viñetas de los Anales).
5. Roblox: `Reglas.luau` con las Crónicas y el armario; `Datos.luau` con `HILOS`, `TEMPS` y `COSM`. Paridad **5573/5573** (escenario de 16 crónicas y partidas hostiles).
6. Probado: check OK, sim OK, Luau 5573/5573 + análisis OK y bot 2D (Original) con el paso nuevo «crónicas».

## 2026-12-19 · v0.9.0 + Ánima 1.1.0 · El 3D propio y el mismo mundo en Roblox
1. Nuevo: **vista 3D (beta)** en `/3d/` y `/anima/3d/`. Motor WebGL 1 propio y sin librerías (tonos de cómic + contorno de tinta, bruma, trama de puntos) y una sola cámara que se acerca hasta casi tercera persona. Joystick y teclado. Dojo (saco, katas y cascada con barra de tiempo), Forja (oro y edificios que crecen con tu negocio real), Tierras Rotas (Ecos), NPC y el Heraldo con enlace al Torneo 2D.
2. Mismas reglas y misma partida: el 3D usa las funciones de `core.js`, guarda con `serialize` (pasa `migrate()` sin cambios) y el 2D la abre igual; sin partida entra en modo visita. Ánima: dificultad y zonas guiadas por la historia también en 3D.
3. Nuevo: **mundo 3D único** (`src/mundo3d.js`, 219 piezas, 10 estaciones) → `Mundo.luau` generado y verificado → `ConstruirMundo.server.luau` lo levanta con estilo propio (paleta, `Highlight` por zona, luz de tarde, bruma y color de cómic); el servidor aplica las estaciones (`ProximityPrompt`) con el tope de ritmo.
4. Arreglo encontrado por el bot: la portada 3D tapaba los botones aunque estuviera oculta (`display:grid` sobre `[hidden]`).
5. Probado: check OK (2 ediciones + 2 vistas 3D, 10 scripts con hash, `connect-src 'none'` en 3D); sim OK; Luau 3745/3745 + análisis OK; bot3d Original 19/19 y Ánima 20/20 (≈36–50 fps con CPU 4× y sin GPU); bot 2D de las dos ediciones.
6. Repo: acorn 8.19.2 (PR #1 de Dependabot), README corregido sobre APK firmadas (PR #2 y #3), nueva `docs/3D-Y-ROBLOX.md`; Biblia, GUIA, PATENTES (evaluación del motor 3D antes de publicarlo), DERECHOS, SEGUNDA-VERSION, SECURITY, MERCADO (datos Q3-2026, R15 y escenario `base_3d`) y EVIDENCIA actualizados.
7. Android: APK/AAB release de las 2 ediciones compiladas localmente (Capacitor 6, JDK 17, SDK 34); entregadas **sin firmar** para las llaves oficiales y **de prueba** con una llave desechable, porque las llaves del 17-dic no estaban en el entorno.
8. Falta: unir a `main` y publicar en `gh-pages`, probar ConstruirMundo en Studio, el Torneo/Bosque/Huertos en 3D, 3D sin conexión en la web, beta con jugadores reales.

## 2026-12-17 · v0.8.1 + Ánima 1.0.0 · Seguridad, dos ediciones, firmas y documentos
1. Seguridad: `migrate()` endurecida (sin `__proto__`/`constructor`, listas blancas de origen/zona/título/final/misiones/ligas, bots `^[A-Za-z0-9_]{1,24}$`, números acotados, importación ≤ 512 KB); banners con `textContent`, nombres escapados; CSP por hash SHA-256; `__bdp` solo con `?qa=1`; SW corregido (guardaba cualquier página como index y podía pisar otra edición). Igual en Luau + servidor Roblox con validación de argumentos y tope 25 acciones/s.
2. Arreglos: `newState` aceptaba orígenes/elementos heredados (`toString`); el panel mostraba «Acto 3» en el Acto IV.
3. Nuevo: **segunda edición «Brazalete del Poder: Ánima» 1.0.0** (`/anima/`, appId y firma propios): dificultad Relajado/Normal/Desafío, zonas guiadas por la historia, viñetas por acto, pausa saludable cada 45 min con resumen, paleta violeta/menta, «Traer de la Original».
4. Android: workflow nuevo (matriz de 2 ediciones, release APK + AAB + web.zip + SHA256SUMS, versionCode desde la versión, firma con secretos o `tools/firmar.sh`); 2 llaves RSA-4096 entregadas al autor (fuera del repo).
5. Repo: LICENSE (todos los derechos reservados), NOTICE, SECURITY.md, .gitignore de llaves, Dependabot, CodeQL, CI de pruebas, acciones por SHA con permisos mínimos.
6. Documentos: BIBLIA (.md/.pdf generada del código), PATENTES, DERECHOS-DE-AUTOR (DNDA, EE. UU., DMCA/Roblox/Google), EVIDENCIA (SHA-256), MERCADO-Y-LANZAMIENTO (+ `tools/mercado.js` Monte Carlo), SEGUNDA-VERSION, RELEVO.
7. Probado: check OK (2 ediciones, CSP); sim OK + 20 pruebas de partidas hostiles; Luau 3745/3745; bot Original y Ánima OK (partida manipulada neutralizada, sin ganchos, sin conexión, CPU 4× ≥ 34 fps).
8. Publicado: `main` = rama de trabajo; gh-pages con Original (raíz) y Ánima (`/anima/`), `verify` OK en ambas; CI compiló las 2 ediciones (Releases `v0.8.1`, `anima-v1.0.0`) y CodeQL OK. Firmados localmente con `tools/firmar.sh` (v1+v2+v3, alineados) y entregados al autor: la sesión no puede editar Releases ni crear secretos. Activado: escaneo de secretos + push protection.
9. Falta: subir los firmados a las Releases (o crear secretos), activar Dependabot alerts y proteger `main` (manual), Roblox Studio (mapas 3D, combate en servidor, bloqueo de sesión), beta con jugadores reales, idiomas, registro DNDA/marca SIC.

## 2026-11-12 · v0.8.0 · Todo lo que faltaba de la idea original
1. Nuevo: **ligas del torneo** (Bronce, Plata, Oro, Leyendas): rivales más fuertes, Noche más larga y premios mayores; trofeos y títulos por liga.
2. Nuevo: **El Cerco**, fase 2 del torneo (supervivencia estratégica, 32 → 16): círculo de niebla que se cierra, Ecos, llamas que curan. El torneo ahora es Noche → Cerco → duelos.
3. Nuevo: **Villa Serena** (roleplay): casa propia, 8 muebles con confort (energía más rápida), cama para descansar, armario, visitas de amigos, vecinos; **mascotas** que se ganan ayudando.
4. Nuevo: **maestría de brazalete** (sube al usarlo) y **estilos de artes marciales** (Tigre, Grulla, Dragón) con la Maestra Ren.
5. Flecha guía con ruta entre zonas (BFS); 4 logros nuevos (24 en total).
6. Port Luau completo de lo nuevo: **3731/3731 casos idénticos a JS**; análisis sin errores (Golden marcado `--!nocheck` por tamaño).
7. Probado: check OK; sim 120×8 h OK con pruebas unitarias de ligas/cerco/casa/mascotas/estilos (5.285 torneos en las 4 ligas); bot 3 partidas OK por las 8 zonas y las 3 fases; celular modesto 61 fps.
8. Corregido en revisión visual: la Villa no estaba en `ZONES` (título y portal).
9. Estado: la lista de control de la idea original (GUIA §9 bis) queda completa en la versión HTML. Falta solo la construcción en Roblox Studio.

## 2026-11-10 · v0.7.0 · Zona de terror, tycoon de granja y roleplay
1. Nuevo: **Bosque de la Niebla** (terror y supervivencia fuera del torneo): linterna que se gasta, sombras, susurros, cofres con bolsa que solo se cobra al salir con vida; mapa distinto en cada visita.
2. Nuevo: **Huertos del Valle** (segundo tycoon): regar con clics, cosechar, comprar parcelas/abono y contratar ayudantes que trabajan sin conexión.
3. Nuevo: **gestos de roleplay** (saludar, bailar, sentarse), NPC Elio y Abuela Rosa con secundarias, 2 logros y 2 misiones diarias nuevas.
4. Refactor: la linterna de la Noche ahora es compartida (`LAN`) entre Noche y Bosque.
5. Port Luau de granja y cofres (+ cosecha automática en `tick`/`offline`): **3342/3342 idénticos a JS**, análisis sin errores.
6. Probado: check OK; sim 120×8 h OK (10 secundarias, granja y bosque simulados); bot 3 partidas OK recorriendo las 7 zonas; celular modesto 60 fps en calidad baja.
7. Falta: más torneos/ligas, casas de roleplay, exportar a Roblox Studio.

## 2026-11-05 · v0.6.0 · Acto IV, pesca y cocina
1. Nuevo: **Acto IV “Las luces sin dueño”** (8 pasos, d1–d8): las luces de los frascos de Vant vagan sin dueño; Vant pide ayuda para reparar; perdón ≠ olvido; Festival del Origen; Vant deja de ser “el Anfitrión”. Diálogos que cambian según el final elegido (`d[s.ending]`). Vant aparece en el Coliseo desde d2.
2. Nuevo: **pesca** en la fuente de la Plaza (barra de fuerza → espera la picada → tensión del carrete); 8 especies con rareza realista (Leviatán 0.5–1.1%); colección y logro.
3. Nuevo: **cocina** en la Panadería (memoria tipo “Simón” con 4 ingredientes): oro y energía por ronda; logro “Manos de panadero”.
4. Misiones diarias nuevas (pescar, cocinar), puntos de clan por pescar/cocinar, 18 logros.
5. Port Luau de todo + casos de oro de pesca (secuencias) y diálogos por final: **3271/3271 idénticos a JS**, análisis sin errores.
6. Probado: check OK; sim 120×8 h OK (la historia ahora llega en promedio a la misión 25.7/31); bot 3 partidas OK (juega pesca y cocina); celular modesto 61–62 fps en calidad baja.
7. Falta: exportar a Roblox Studio (mapas 3D, combate, interfaz), más contenido social.

## 2026-11-05 · v0.5.0 · Rendimiento de la Noche, eventos semanales y logros
1. Rendimiento: la oscuridad de la Noche costaba ~20 fps en celulares modestos. Ahora es un solo degradado con forma de linterna, relleno opaco fuera de la luz y **resolución dinámica** (el gobernador baja a 75% si aún va lento): Noche 33 → 45 fps, Tierras 53 → 60 fps (CPU 4× más lenta).
2. Nuevo: **eventos semanales rotativos** sin presión (Dojo, Feria, Luna de los Ecos, Amistad) que se repiten cada 4 semanas; se anuncian al entrar y se ven en el Tablón.
3. Nuevo: **16 logros** con gemas y pestaña con barras de progreso.
4. Port Luau de eventos y logros (+ multiplicadores en entrenamiento, oro, botín, amistad y clan): **3201/3201 casos idénticos a JS**, análisis sin errores; nuevas operaciones de prueba (`eventSync`, `achCheck`, `setCnt`).
5. Probado: check OK; sim 120×8 h OK (logros media 10.6/16, 8/8 secundarias); bot 3 partidas OK; verificación del sitio publicado OK.
6. Falta: Acto IV de la historia, más minijuegos, exportar a Roblox Studio (mapas 3D, combate, interfaz).

## 2026-11-05 · v0.4.0 · Clanes y jefes por anillo
1. Nuevo: **clanes** (Llama Roja, Viento Verde, Marea Azul) con la Capitana Sol en la Plaza: bonus suave (+5%), meta semanal cooperativa con barras de progreso, miembros, emblemas sobre los jugadores-bot y ánimos en el chat. Todos los clanes reciben premio al cerrar la semana; cambio de clan cada 24 h sin costo.
2. Nuevo: **jefes por anillo** — Rey Eco (área + invoca Ecos) y Alfa de Ceniza (embestida en línea recta con aviso de franja). Nueva secundaria de Kira sobre leer al rival y moverse a tiempo.
3. Port a Luau de todo (clanes, jefes, puntos de clan en `ev`, bonus en entrenamiento y negocio) + escenario guionizado de clanes en Golden: **3093/3093 casos idénticos a JS**, análisis Luau sin errores.
4. Generador de Golden: detecté que algunas operaciones raras casi no se probaban (fragmentos, cierre semanal); se ajustaron probabilidades y se añadió el escenario guionizado.
5. Probado: check OK; sim 120×8 h OK con pruebas nuevas de clanes y jefes (8/8 secundarias); bot 3 partidas OK.
6. Rendimiento: en esta máquina la Noche en celular modesto simulado da ~35 fps; comparé con v0.3.0 y da igual → no es regresión (la máquina de pruebas cambió). Pendiente optimizar la Noche.
7. Falta: optimizar la Noche, eventos de temporada sin presión, más historia (Acto IV), exportar a Roblox Studio.

## 2026-11-04 · v0.3.0 · Estrategia elemental, Códice y accesibilidad
1. Roblox: el autor autorizó descargar Luau oficial (0.745). `sh tools/roblox-test.sh` corre las pruebas y `luau-analyze`. Primer resultado 2371/2388 → encontró un error real (`cnt.tours` se perdía al migrar en Luau, choque de nombres con la lista `tours`) → corregido → 2388/2388.
2. Nuevo: **afinidades elementales** (ciclo de 5 + Sombra/Luz) en todo el combate; textos “¡EFICAZ!/RESISTE”; en el torneo se ve la ventaja y se cambia de brazalete antes de cada duelo; la Forja y la creación muestran fuerte/débil.
3. Nuevo: **Códice** — 7 fragmentos del Origen escondidos (haz de luz azul) con páginas de historia que maduran el relato (la infancia de Vant, la letra pequeña del torneo…); título “Guardián del Origen”.
4. Nuevo: **accesibilidad** — texto grande, modo calma (sin destellos/sacudidas), avisos de ataque con rayas (daltonismo).
5. Port a Luau de todo lo nuevo (afin, strongVs, weakVs, fragTake, fragCount, cfg): **2451/2451 casos idénticos a JS**, análisis Luau sin errores.
6. Probado: check OK; sim 120×8 h OK con nuevas pruebas unitarias de afinidad y Códice; bot 3 partidas OK (recoge fragmentos, abre Códice); celular modesto 57–61 fps en calidad baja.
7. Falta: clanes, jefes por anillo, más historia, exportar a Roblox Studio (mapas 3D, combate, interfaz).

## 2026-11-04 · v0.2.1 · Port a Roblox + error de guardado corregido
1. Corregido (importante): al cargar una partida se perdían los desbloqueos de la historia (Sombra/Luz), el avance de las secundarias y los consejos vistos (`migrate` ignoraba mapas vacíos por defecto). Lo detectó el port a Luau.
2. Prueba de guardado ahora estricta: cargar(guardar(partida)) debe ser idéntico byte a byte en las 120 partidas simuladas → OK.
3. Nuevo: carpeta `roblox/` (Rojo): `Reglas.luau` (port fiel), `Datos.luau` y `Golden.luau` generados desde core.js, pruebas que corren en Studio, servidor con DataStore y acciones validadas, cliente mínimo.
4. Nuevo: `tools/gen-roblox.js` (918 casos de oro: generador aleatorio, fórmulas, 780 operaciones de juego en 3 partidas) y `tools/luacheck.js` (revisión estática de .luau).
5. Bloqueado por el entorno: ejecutar Luau aquí (binario `luau` y paquete `fengari` = código externo). Verificación pendiente: dar Play en Studio.
6. Probado: check OK, sim 120×8 h OK, bot 2 partidas OK, luacheck OK, Datos.luau se relee idéntico a los datos JS.
7. Falta: correr las pruebas en Studio, construir mapas/combate/interfaz en Roblox, clanes, más historia.

## 2026-11-04 · v0.2.0 · Mundo social y pulido
1. Cambió: **amigos y grupo** — chat «¿Amigos?» cerca de jugadores, pestaña Amigos, hasta 2 aliados que te siguen y pelean en Tierras Rotas; la amistad regala gemas.
2. Cambió: **7 misiones secundarias** con historias cortas y lecciones (gato de Pip, disciplina, trabajo honesto, proteger a otros, la verdad del Coliseo, ayudar a Dax, autoestima con Nima); marcadores `?`/`✓`.
3. Cambió: **minimapa** (toca para agrandar), **consejos de Pip** de tutorial contextual (una sola vez), **orbes** de recompensa, nuevas misiones diarias (katas perfectas, yunque).
4. Cambió: **duelos** rebalanceados (vida ×3, bloqueo 22%, armadura al cargar golpe, combos del rival). Antes se ganaban 8/8 en 4–8 s; ahora 15–25 s y reñidos contra rivales más fuertes.
5. Cambió: calidad baja automática en equipos modestos + gobernador de fps; la Noche dibuja menos concursantes en calidad baja.
6. Cambió: service worker “red primero” para que la versión nueva llegue sin borrar caché.
7. Probado: `check` OK; `sim` 120 partidas × 8 h: 0 errores, 7/7 secundarias, amigos y grupo válidos; nuevas pruebas unitarias de secundarias y amistad.
8. Probado: `bot` 3 partidas + amigos/grupo/minimapa: 0 errores; celular modesto (CPU 4×): 61 fps mundo, 60 fps Noche (antes 24–27).
9. Probado: experimento de duelos automatizado (`__bdp.loadDuelTest`, tiempo ×6) con 32 duelos.
10. Falta: port a Roblox con verificación (necesita permiso para ejecutar Luau), clanes, más contenido de historia, accesibilidad, pruebas con jugadores reales.

## 2026-11-04 · v0.1.0 · Primera versión jugable (HTML offline + PWA)
1. Cambió: se creó el juego completo en `src/` (núcleo de reglas, motor cómic 2.5D, interfaz revista) y se construye en `dist/index.html` (un solo archivo de ~260 KB).
2. Cambió: 5 zonas (Plaza, Dojo, Forja, Tierras Rotas, Coliseo) + Torneo Mundial (La Noche + duelos + Vant), 23 pasos de historia en 3 actos con 2 finales y 3 orígenes.
3. Cambió: 4 minijuegos (saco con ritmo, katas de precisión, respiración 4-4, yunque), tycoon de 6 edificios, forja de 7 elementos, tienda de gemas sin cajas aleatorias.
4. Cambió: guardado automático en localStorage, exportar/importar a archivo `.json`, ganancias sin conexión, misiones diarias.
5. Cambió: PWA (manifest, sw.js con caché `brazaletes-del-poder-v0.1.0`, íconos 192/512/maskable, apple-touch 180, compartir.png 1200×630) y flujo de APK con Capacitor en GitHub Actions.
6. Balance: el simulador detectó crecimiento descontrolado (magia lineal, equipo y elixires baratos); se corrigió y los rangos pasaron a escala de simulador (hasta 1 M).
7. Probado: `check.js` (0 identificadores sin declarar), `sim.js` 120 partidas × 8 h de juego: 0 errores, guardar/cargar idéntico, historia completa para los 3 orígenes; primer torneo ≈ 6 min.
8. Probado: `bot.js` juega 3 partidas reales (móvil vertical, horizontal, escritorio), todas las zonas, paneles, minijuegos y torneo: 0 errores, ~60 fps; abre sin conexión.
9. Probado: celular modesto simulado (CPU 4× lenta): 39–42 fps en el mundo, 27 fps en la Noche. Publicado en GitHub Pages y verificado con `tools/verify.js` (SW activo, abre sin conexión, 0 errores de instalabilidad). APK: falló 2 veces en íconos → resuelto con íconos pre-generados (`pwa/android`); Release `apk-v0.1.0-3` OK (4,5 MB).
10. Falta: probar con niños/jóvenes reales, optimizar la Noche en gama baja, clanes/amigos, más contenido de historia, y empezar el port a Roblox (Rojo + Luau).
