# GUÍA DEL PROYECTO · BRAZALETES DEL PODER

> Documento de traspaso. Si eres otra IA o un nuevo programador, **lee esto primero**: aquí está todo el contexto para continuar sin preguntar.
> Mantén este archivo al día junto con `docs/BITACORA.md` en cada cambio.

## 1. Qué es
- **Juego:** *Roblox Game · El Brazalete del Poder* (título en pantalla: **Brazaletes del Poder**).
- **Plataforma objetivo:** Roblox (3D, tercera persona/cenital). **Este repo contiene la versión alterna HTML** (offline, un solo archivo) para auditar diseño, economía, matemáticas e historia antes y durante el port a Roblox.
- **Público:** 7 a 25 años. La historia **madura** con el jugador: Acto I (aventura y amistad) → Acto II (la verdad del torneo, grises morales) → Acto III (decisiones, sacrificio, “el poder no define tu valor”).
- **Géneros:** acción, artes marciales, superpoderes, aventura, fantasía, terror leve, supervivencia, anime/cómic, roleplay social, tycoon, simulación, clicker. Sensación de MMORPG (jugadores-bot con nombre, chat, ranking).
- **Idioma:** español.
- **Dueño del proyecto:** juanfeliperico369-stack. Repo: `juanfeliperico369-stack/RobloxPower`. Rama de trabajo: `ccr-c09a962e-axs1lp`. Publicación: rama `gh-pages` → https://juanfeliperico369-stack.github.io/RobloxPower/

## 2. Misión (no negociable)
El autor no quiere lucrar con el descuido de los niños. Reglas de diseño que se derivan:
1. Nada de cajas aleatorias pagadas ni temporizadores de presión (FOMO). Precios claros.
2. **Lo comprado nunca se pierde** (brazaletes, cosméticos). El torneo solo quita *poder entrenado*.
3. Todo lo que se compra con gemas (≈ Robux) también se puede ganar jugando.
4. Terror **leve**: atmósfera, sombras, latidos, susurros. Sin sangre ni gore (apto para etiquetas de madurez *Minimal/Mild* de Roblox; revisar el cuestionario de Roblox antes de publicar).
5. Mensajes positivos integrados: respiración 4-4 en meditación, ayudar a Dax, final “compartir”. Chat solo con frases seguras.

## 3. Estética (evolución de los adjuntos del autor)
- Base: revista **EMSAY / “Evolución Musical”** (portadas con bloques rojo/mostaza/teal/negro, titulares condensados enormes, kicker en serif itálica, letras espaciadas, tiras de película, sello “Parental Advisory” → aquí “Para 7 a 25 años”).
- Mezcla con **Doc Element** (HTML previo del autor): negro total + neón (azul `#39c8ff`, morado `#a42cff`, magenta `#ff2fb3`).
- Evolución propia: **cómic/anime crudo**: contornos de tinta 2 px, sombreado plano (cel), tramas de puntos (halftone), estallidos de estrella, onomatopeyas (¡PAM! ¡ZAS! ¡POW!), sacudidas y “hit-stop”.
- Paleta (`src/style.css :root`): ink `#0b0b0f`, papel `#f2e8d5`, rojo `#e0262f`, mostaza `#f0b429`, teal `#0f5c66`, neón azul/morado/magenta, verde `#2dffb3`.
- Tipografías embebidas (todas OFL 1.1, créditos en `src/fonts/LICENCIAS.txt`): **Titulos**, **Cuerpo** e **Iconos**. Las prepara `tools/fuentes.py`; ver `docs/ESTILO.md` §3.
- Personajes: avatares de bloques (estilo genérico tipo Roblox, no copia de ninguna marca), brazalete brillante en la muñeca con el color del elemento.

## 4. Mundo e historia
**Mundo:** Ánima. Cada persona nace con un brazalete que responde a lo que *haces*, no a lo que deseas.
**Villano central:** **Vant, el Anfitrión.** Nació sin brazalete, fue humillado, creó el Torneo Mundial. **El poder que pierden los jugadores no desaparece: lo absorbe él** (75%; el 25% vuelve al jugador como *Legado*). Así la regla de pérdida del torneo ES la trama.
**Objeto:** el Brazalete del Origen (repartió el poder entre todos hace siglos; fragmentos ocultos).
**Personajes:** Maestra Ren (Dojo), Don Tobías (Forja), Kira (Tierras Rotas), Pip (guía de la Plaza, niño alegre), El Heraldo (Coliseo), Dax (ex Top 10 que lo perdió todo), Oráculo Nima (lore, Acto III), Vant.
**Orígenes (eligen zona de inicio y mentor):** Discípulo → Dojo/Ren · Mercader → Forja/Tobías · Superviviente → Tierras Rotas/Kira.
**Pasos de historia:** 39 pasos en `src/core.js → STORY` (Prólogo, 5 actos y Epílogo). Los pasos c4, d2, d5, d7 y d8 cambian según tu final o tu mentor; a Vant y al Sin Nombre se les reta desde el Top 10 (`palco`). Tipos de objetivo: `talk, train, kill, build, oro, power, forge, tourney, give, boss, choice, none`. Diálogos: `i` (al empezar el paso), `d` (al hablar con el NPC objetivo), `e` (al completar). `@m` = mentor según origen.
**Misiones secundarias (10, `SIDE` en core.js), entre ellas:** pequeñas historias con lección: El gato de Pip (Plaza, buscar a Bigotes), Disciplina (Ren, 10 katas perfectas), Pedido urgente (Tobías, 40 martillazos), Patrulla (Kira, 8 lobos), Leyendas del Coliseo (Heraldo, top 50), Herramientas para Dax (15 chispas), El espejo del agua (Nima, 5 respiraciones perfectas → título “Alma Serena”). Marcadores sobre el NPC: `!` historia, `?` secundaria disponible, `✓` lista para entregar.
**Finales:** *Compartir* (romper el brazalete, gran Legado, título “Corazón de Ánima”) o *Corona* (brazalete Origen ×4.5, título “Nuevo Anfitrión”).

## 5. Zonas (mapas en `src/game.js → build*`)
| Zona | Rol | Contenido |
|---|---|---|
| Plaza Ágora | Hub social, paz | Pip, Nima (Acto III), Tablón (misiones diarias), Ranking, Tienda, 4 portales, jugadores-bot charlando |
| Dojo de la Cumbre | Entrenamiento clicker | Sacos (FUE), postes de katas (TEC), cascada para meditar (ESP), Maestra Ren (equipo) |
| Ciudad Forja | Tycoon, paz | 6 parcelas de edificios que crecen, mesa del Tycoon, yunque (clicker de oro), Alquimia (elixires), Panadería (energía), Forja de brazaletes (Tobías) |
| Tierras Rotas | Farmeo PvE/PvP | 3 anillos de dificultad (Ecos, lobos, bandidos, rivales con nombre), Gólem de Obsidiana (jefe, reaparece 60 s), Kira, Dax |
| Coliseo del Eclipse | Torneo Mundial | Heraldo (inscripción), estatua de Vant |
| La Noche (arena) | Torneo fase 1 | Oscuridad, linterna, llamas, Sombras Cazadoras |
| Arena de duelo | Torneo fase 2 | Duelos 1 vs 1 contra rivales/Vant |

## 6. Reglas y fórmulas (fuente única: `src/core.js`)
- **Poder** `P = floor((FUE+TEC+ESP) × mBrazalete × mLegado)`; `mLegado = 1 + 0.25·log10(1 + legado/50)`; tiers de brazalete ×1 / 1.4 / 2 / 3 / 4.5 (Bronce/Plata/Oro/Mítico/Origen).
- **Rangos:** Novato 0 · Aprendiz 60 · Luchador 300 · Guerrero 1.500 · Élite 8.000 · Maestro 40.000 · Campeón 200.000 · Leyenda 1.000.000.
- **Combate (`fighter`)**: vida `(100 + 0.9F + 0.6E + 0.3T)·√m`; daño `(6 + 0.22F + 0.08T)·m`; crítico `5% + 0.15%·T` (máx 50%); enfriamiento golpe `0.5 − 0.0006T` (mín 0.24 s); aura/s `6 + 0.04E`; multiplicador de poder especial `1 + 0.003E`. Combo de 3 golpes ×1 / ×1.1 / ×1.7. Esquiva = invulnerable 0.22 s.
- **Enemigos:** poder del enemigo `eP = max(mín_anillo, P·f)` con anillos `(15, .45) (120, .8) (450, 1.15)`; stats = luchador de poder eP × multiplicadores del tipo (`FOES`).
- **Recompensa por derrota:** `ganancia = x_tipo · (1 + √eP/4) · 0.5 · mLegado` repartida 45% FUE, 30% TEC, 25% ESP; oro `o·(1+√eP/3)`; chispas por probabilidad.
- **Entrenamiento:** `0.05 · (1 + √base/8) · equipo · mLegado · k · calidad`. Saco k=1 (ritmo 2.5–6.5 golpes/s = ×1.25; >8/s = ×0.6), Katas k=4.5 (perfecto ×1.25 con racha hasta ×1.6), Meditación k=28 (inhala 4 s/exhala 4 s) y **devuelve 12 de energía**. Energía máx `100 + ESP/10` (tope 200), regenera 0.6/s; saco cuesta 0.8, kata 2.
- **Equipo del Dojo:** ×(1 + 0.15·nivel), costo `80·1.75^nivel` (máx 20).
- **Tycoon:** 6 edificios (pan 0.5/s … academia 420/s), costo `c0·1.15^n`, hitos ×2 en 25/50/100, **magia tangible** `1 + √ESP/20` multiplica la producción. Yunque: `1 + 3% prod + 0.2·√FUE` por golpe. Ganancias sin conexión al 50% hasta `2 + caja` horas.
- **Elixires (oro → poder):** costo `50·1.13^k`, ganancia `1.5 + 1% base`.
- **Forja:** nuevo elemento 800 oro + 10 chispas; mejoras a Plata/Oro/Mítico 2.5K+20 / 25K+80 / 250K+300. Sombra se desbloquea al final del Acto II, Luz en el Acto III.
- **Torneo Mundial (100 jugadores):**
  - Requisito: 120 de Poder. Rivales generados alrededor de tu poder (log-normal σ=0.42).
  - Fase 1 “La Noche” (75 s): quedan `99 − round(68·(t/75)^1.15)` bots; tu luz congela a las sombras; contacto = −21% vida; llamas recargan la linterna.
  - Fase 2: cuadro de 32 (16avos → final). Entre duelos: Concentración (+12% daño), Guardia (+15% vida) o Respiración (+30% aura).
  - Puestos al perder: 16avos 17–32, octavos 9–16, cuartos 5–8, semis 3–4, final 2 (según el daño que le hiciste al rival).
  - **Pérdida = puesto % del poder entrenado** (puesto 1 = 0%, 2 = 2%, 50 = 50%, 100 = 100%). **Primer torneo: tope 25%** (amuleto de Pip).
  - **Legado:** 25% de lo perdido vuelve como multiplicador permanente. Abandonar a mitad = se aplica el peor puesto actual.
  - Premios: oro `150 + 3000·((101−puesto)/100)²·(1+√P/20)`, gemas 50/25/10/3/1.
- **Gemas (simulan Robux):** se ganan con misiones, tablón diario (+3 c/u, +5 por volver cada día) y torneos. Tienda: Plata 150, Oro 400, cosméticos 40–60, caja fuerte 30.
- **Afinidades (`afin`, v0.3):** ciclo 🔥 Fuego > 🌀 Viento > ⛰️ Tierra > ⚡ Rayo > 💧 Agua > 🔥 Fuego: ×1.25 al que vences, ×0.8 al que te vence; 🌑 Sombra y ✨ Luz ×1.25 entre sí. Enemigos: Eco/Sombras/Vant = sombra, Lobo = fuego, Bandido/Gólem = tierra, rivales = su brazalete. Se aplica al daño en ambos sentidos (también proyectiles). En la pausa estratégica del torneo se ve la ventaja y se puede cambiar de brazalete.
- **Códice (`FRAG`, v0.3):** 7 fragmentos del Brazalete del Origen escondidos en las 5 zonas (haz de luz azul). Cada uno: +10 Legado, +5 gemas y una página de historia que madura el relato (el reparto, la primera competencia, el oro, los Ecos, la infancia de Vant, la letra pequeña del torneo, los frascos de luz). Los 7: +200 Legado y título “Guardián del Origen”.
- **Accesibilidad (v0.3):** Ajustes → *Texto grande* (`cfg.big`) y *Modo calma* (`cfg.calm`: sin sacudidas ni destellos, para fotosensibilidad). Los avisos de ataque llevan rayas blancas además del rojo (daltonismo).
- **Clanes (`CLANS`, v0.4):** 3 clanes (🔥 Llama Roja +5% entrenar FUE · 🍃 Viento Verde +5% TEC · 🌊 Marea Azul +5% ESP y +5% oro del negocio). Se eligen con la Capitana Sol (Plaza) o Menú → Clan; cambio libre cada 24 h. Puntos semanales: enemigo 1, edificio 1, kata/respiración perfecta 0.5, saco 0.2, yunque 0.05, fragmento 10, gato 5, torneo `max(1,(101−puesto)/5)`. Semana = lunes a domingo UTC (`weekKey`). El total de los otros miembros (bots) se simula determinista (`clanBase`: 2500–5000 por semana, proporcional al avance de la semana). Cierre (`clanWeek`): TODOS reciben premio (1.º +30, 2.º +20, 3.º +15 ◆) + aporte personal (+5/+10/+15 ◆ con 50/200/500 pts). Los miembros del clan son los bots con índice `i % 3`.
- **Jefes por anillo (v0.4):** Rey Eco (anillo 1, sombra, golpe en área e invoca Ecos) y Alfa de Ceniza (anillo 2, fuego, avisa con una franja roja y embiste en línea recta). Reaparecen a los 90 s; chispas garantizadas. Misión secundaria de Kira “El Alfa de Ceniza”.
- **Ligas (`LEAGUES`, v0.8) — “los torneos de los mejores”:** Bronce (120 ⚡), Plata (1.500), Oro (8.000), Leyendas (40.000). Cada liga: rivales ×pw (1/1.1/1.2/1.3), premios de oro ×rw (1/2.5/6/15), gemas ×gm (1/1.5/2/3) y Noche más larga (75/85/95/105 s, +1 sombra por liga). La pérdida por puesto NO cambia. Trofeo = mejor puesto por liga (`s.trof`); títulos de liga que no pisan títulos de historia. `makeField(s,R,lg)`, `applyTour(s,rk,lg)`, `aliveAt(t,T)`.
- **Torneo en 3 fases (v0.8):** 1) la Noche (100 → 32); 2) **El Cerco** (`mode 'cerco'`, 60 s, 32 → 16): la niebla cierra un círculo (13.2 → 4.8 casillas), fuera de él −7% de vida cada 0.5 s, aparecen Ecos y lobos, las llamas curan 15%; rivales restantes `aliveAt2(t)`; 3) duelos desde octavos (`TR.round` empieza en 1). Caer en Noche/Cerco = puesto `rivales vivos + 1`.
- **Villa Serena (v0.8, roleplay · hogar):** portal al noroeste de la Plaza. Casa propia con 8 muebles (`FURN`, oro) → **confort** (suma `cf`, +2% de recuperación de energía por punto); cama = descansar (energía completa); armario (`setLook`); los amigos te visitan; casas de vecinos. **Mascotas** (`PETS`): se ganan con secundarias (gato, zorrito, luciérnaga), nunca se compran; solo compañía.
- **Maestría de brazalete (v0.8):** cada derrota con un brazalete equipado suma `m` (+1, jefes +5); nivel `min(10, floor(√(m/15)))`; +4% de poder especial por nivel.
- **Estilos de artes marciales (`STYLES`, v0.8):** se aprenden con la Maestra Ren (oro): Tigre (3.er golpe ×2.2), Grulla (−12% espera entre golpes, +5% crítico), Dragón (+50% aura por golpe, especial +10%).
- **Bosque de la Niebla (v0.7, terror · supervivencia):** al sur de las Tierras Rotas. Oscuridad con linterna compartida con la Noche (`LAN`), sombras que se congelan con la luz, susurros y latidos (terror leve), llamas que recargan la luz, 8 cofres por visita (el mapa cambia cada vez). Lo de los cofres va a una BOLSA: solo se cobra al salir por el portal (`bankBag`); si las sombras te tumban, la bolsa se pierde (no se pierde nada más). `chestLoot(s, R, profundidad)`: más al sur = más premio. NPC: Guardabosques Elio (secundaria “Lo que guarda la niebla”).
- **Huertos del Valle (v0.7, tycoon de granja):** al norte de la Forja. 16 parcelas; tocar = regar (+15%, 1 energía) o cosechar. Mesa de la Granja: parcelas (`200·1.35^n`), abono (`300·1.6^nivel`, −15% tiempo y +10% valor) y ayudantes (`1500·2^n`, cada uno cosecha 4 parcelas solo al 60%, también sin conexión). Tiempo `30·0.85^nivel/√magia`, valor `20·(1+0.05·parcelas)·magia·(1+0.1·nivel)`. NPC: Abuela Rosa (secundaria “La primera cosecha”).
- **Gestos de roleplay (v0.7):** 💬 → Saludar, Bailar, Sentarse; los jugadores-bot también los usan.
- **Acto IV (v0.6, pasos d1–d8):** “Las luces sin dueño”. Tras el final, las luces de los frascos vagan; Vant (NPC en el Coliseo desde d2) busca reparar. Objetivos: hablar con Nima/Vant/mentor, liberar 2 Reyes Eco, pescar 5 peces, Poder 40.000, Top 3 del “Festival del Origen”. `stepDialog` usa `d[s.ending]` si el diálogo depende del final (respaldo: origen o primer bloque).
- **Pesca (`FISH`, v0.6):** fuente de la Plaza. Barra de fuerza (calidad q 0..1) → espera 1.3–4 s (tocar antes asusta al pez) → picada 0.75 s → carrete: mantener la zona verde sobre el pez (velocidad según especie). `fishRoll(R, q)` pondera rareza ×(1 + q·índice·0.35); `fishCatch` cobra `v·(1+√base/20)` y colecciona en `s.fish`.
- **Cocina (v0.6):** Panadería → “Cocinar”: memoria de 4 ingredientes; `cookRound(s, r)` da `ceil((10+prod·2)(1+0.15r))` oro y +8 energía.
- **Eventos semanales (`EVENTS`, v0.5):** rotan cada semana (lunes UTC) y se repiten cada 4 semanas — sin presión ni objetos exclusivos, solo multiplicadores: 🥋 Semana del Dojo (entrenar +25%), ⚒️ Feria de la Forja (oro del negocio +25%), 🌕 Luna de los Ecos (poder por enemigo +25%, chispas ×2), 🤝 Semana de la Amistad (amistad y puntos de clan ×2). `eventSync(s, now)` guarda el evento activo en `s.evt`; `evMul(s, clave)` lo aplica. Se ve en el Tablón.
- **Logros (`ACH`, v0.5):** 16 logros con gemas una sola vez (entrenar, cazar, torneos, oro total, amigos, Códice, secundarias, brazaletes, poder, clan, final). `achCheck` cada segundo; pestaña Menú → Logros con barras de progreso.
- **Amigos y grupo:** cerca de jugadores-bot, chat rápido «¿Amigos?» → 60% aceptan (máx 12 amigos). Hasta 2 en el grupo: te siguen por todas las zonas y en Tierras Rotas pelean contigo (7% de la vida del enemigo por golpe, 2% a jefes); sus derrotas te dan la recompensa. Amistad +0.5 por enemigo (+5 jefe); cada 25 puntos regalan 3 gemas.
- **Duelos del torneo:** ambos luchadores tienen vida ×3 (`TOUR.duelHp`); los rivales bloquean 22% de los golpes (daño ×0.3), no se interrumpen mientras cargan su golpe y a veces encadenan un segundo golpe. Prueba (`duel.js` en bitácora): a igual poder un jugador hábil gana con 30–50% de vida en 15–20 s; contra 1.5× gana 6/8 con poca vida.
- **Jugadores-bot:** 99 nombres estilo Roblox persistentes en la partida; crecen con el tiempo; forman el ranking. En el mundo caminan, entrenan, pelean y responden al chat rápido.

## 7. Arquitectura del código
```
src/core.js     Reglas puras (sin DOM): datos, fórmulas, estado, guardado, historia, torneo. Se usa en Node y en el navegador (window.BDP).
src/game.js     Motor: mapas por zona, suelo pre-renderizado, dibujo cómic, entidades, IA, combate, la Noche, duelos.
src/ui.js       Interfaz: portada, creación, HUD, diálogos, paneles, minijuegos, guardado/exportar, entrada táctil/teclado, bucle.
src/style.css   Estilo base. src/oficio.css (rótulo, zócalos y papel cortado) va encima en 2D y 3D.
src/shell.html  Esqueleto HTML con metadatos PWA/Open Graph y CSP ({{CSP}}, {{NAME}}… los rellena build.js).
pwa/            sw.js (plantilla: caché "bdp-original-v{versión}"), íconos y compartir.png (el manifest lo genera build.js).
src/pantallas.css, src/3d/pantallas3d.css  Reglas para vertical, horizontal, plegables, tabletas y monitores. Se revisan con tools/pantallas.js.
tools/editions.js Identidad del juego (nombre, appId, caché). «original» es el nombre interno atado a la firma de Android: no se cambia.
tools/build.js  Construye dist/: un solo HTML offline + CSP con hashes SHA-256 + manifest + sw + _headers. dist/anima/ solo redirige al juego único.
tools/check.js  Verificador estático (acorn): sintaxis, identificadores sin declarar, CSP con el hash de cada script, sin manejadores en línea.
tools/sim.js    Pruebas unitarias + 120 partidas simuladas con invariantes y métricas de balance.
src/mundo3d.js  Mundo 3D único (zonas, piezas, estaciones): lo dibuja la vista 3D y se traduce a Roblox (Mundo.luau).
src/3d/         Vista 3D (beta): shell.html + juego3d.js (motor WebGL 1 propio, mismo core.js, misma partida) → dist/3d/.
tools/bot3d.js  Bot QA de la vista 3D: camina, entrena, gana oro, construye, pelea, guarda y comprueba que el 2D abre la misma partida.
src/guardia.js  Cuida la partida: datos dañados, dos pestañas, memoria llena e importar sin compras. Prueba: tools/bot-guardado.js.
src/3d/luz3d.js Taller de luz del 3D: sombras, cielo, agua, niebla, brillo y revelado, con tres calidades (docs/ESTILO.md §9).
tools/bot.js    Bot QA en Chromium: juega el HTML real (todas las zonas, paneles, minijuegos, torneo, guardar/cargar, exportar, modo sin conexión).
tools/assets.js Genera íconos y compartir.png con el propio motor de dibujo.
tools/gen-roblox.js Genera roblox/src/shared/Datos.luau y roblox/src/server/Golden.luau desde core.js (verifica releyendo el literal).
tools/luacheck.js Revisión estática de los .luau (bloques, paréntesis, JS colado, funciones faltantes).
tools/verify.js Verifica el sitio publicado (carga, service worker, sin conexión, instalabilidad en Chrome, metas y archivos PWA). Uso: node tools/verify.js [url].
tools/mercado.js Retirado como pronóstico (era optimista): solo presta su modelo de Roblox a tools/ganancias.js. tools/biblia.js genera docs/BIBLIA.md/.pdf desde core.js.
tools/evidencia.js Huellas SHA-256 para derechos de autor (docs/EVIDENCIA.md). tools/firmar.sh firma APK/AAB con apksigner/jarsigner.
.github/workflows/paquetes.yml  Android, Windows, macOS y Linux en una sola Release; firma Android si hay secretos.
tools/negocio.js Precios, cuentas de anuncios, donación y enlaces de tiendas. Es lo único que cambia el autor.
src/ruta.js      La Ruta: 100 niveles, anuncios, tienda, decisiones, novela y armario. src/coop.js: juego en compañía (WebRTC con código).
src/oficial.html Página oficial (build.js la escribe en dist/oficial/ en 7 idiomas).
tools/i18n.js    Idiomas: añadir uno = una línea en NOMBRES + i18n/<código>.json. tools/bot-idiomas.js los recorre todos.
tools/pc.js      Programas de escritorio (canal pc = gratis, canal tienda = Versión de Pago). Ventana: pc/main.js.
tools/android.sh Proyecto Android completo. BDP_CANAL=tienda para Amazon.
tools/historia.js · ganancias.js · productos.js  Documentos generados: historia completa, simulación y lista de productos.
.github/workflows/pruebas.yml · codeql.yml · dependabot.yml  CI de pruebas, análisis de seguridad y actualizaciones. Acciones fijadas por SHA.
```
- game.js y ui.js se concatenan dentro de un mismo IIFE (comparten variables) que recibe `ED` (la edición). `window.__bdp` (ganchos de prueba) **solo existe con `?qa=1`**.
- **Un solo juego (desde 1.2.0):** `cfg.dif` es la dificultad (`difM()`) y `cfg.guia` el modo guiado (`zoneOpen()`/`ZREQ` en 2D, `zonaAbierta()` en 3D). La partida de la antigua edición Ánima (`…-anima`) se hereda sola en `src/ruta.js` (`VIEJA`) y nunca se borra.
- **Seguridad:** todo dato externo pasa por `migrate()` (core.js: `scrub`, `has`, listas blancas, `cleanDaily`, `titleOk`); textos de estado con `esc()` o `textContent`; CSP sin `unsafe-inline` para scripts. Ver `SECURITY.md`.
- Guardado: `localStorage['bdp.save.v1']` (Ánima: `bdp.save.v1-anima`) cada 10 s, al ocultar la app y al salir. `migrate()` repara/actualiza partidas viejas o importadas.
- Rendimiento: suelo pre-renderizado por zona, dibujo solo de lo visible, DPR máx 2 (1 en calidad baja), oscuridad a media resolución (0.35 en baja). Calidad baja automática en equipos con ≤3 GB de RAM o ≤4 núcleos, y un *gobernador* que la baja si el juego va a <38 fps durante 6 s.
- Interfaz nueva v0.2: minimapa (toca para agrandar), consejos de Pip (`tip(id, texto)`, se muestran una sola vez y se guardan en `S.tips`), orbes que vuelan hacia ti al derrotar enemigos.
- Service worker: la página va “red primero” y solo se guarda si es la portada; el resto “caché primero” solo para los archivos de su lista. El juego ignora `/anima/`, cuyo service worker borra su caché y se retira. Borra las cachés viejas `brazaletes-del-poder-*`.
- Ganchos de prueba: `__bdp.ts = n` acelera el juego n veces; `__bdp.loadDuelTest(poder)` abre un duelo aislado.

## 8. Cómo trabajar
```
npm install                # solo herramientas (acorn); Playwright ya viene en el entorno
node tools/build.js        # construir dist/
node tools/check.js        # verificación estática
node tools/sim.js 120 480  # 120 partidas × 8 h de juego simulado
node tools/bot.js 3            # 3 partidas reales en Chromium + sin conexión + seguridad + celular modesto
node tools/pantallas.js        # 20 tamaños de pantalla, vertical, horizontal y girando: nada se sale ni se tapa
node tools/bot3d.js            # vista 3D, con y sin modo guiado
sh tools/roblox-test.sh        # paridad Luau = JS
node tools/assets.js   # (si cambia el arte) íconos → luego build otra vez
```
**Publicar:** copiar `dist/` (incluye `anima/` y `.nojekyll`) a la rama `gh-pages` y subir; `main` recibe el mismo commit (fast-forward) y dispara los APK/AAB. Subir `VERSION` en `src/core.js` en cada publicación (cambia el nombre de la caché del service worker).

## 9. Port a Roblox (en marcha · carpeta `roblox/`)
- **Hecho (v0.2.1):** proyecto Rojo con `Reglas.luau` (port fiel de core.js), `Datos.luau` y `Golden.luau` GENERADOS por `tools/gen-roblox.js` (918 casos calculados con JS), `Pruebas.server.luau` que los compara al dar Play en Studio, `Servidor.server.luau` (DataStore + acciones validadas + compras idempotentes) y un cliente mínimo. `tools/luacheck.js` revisa la estructura de los .luau sin ejecutarlos. Ver `roblox/README.md`.
- **Verificación con Luau real (autorizada por el autor):** `sh tools/roblox-test.sh` descarga el Luau oficial (luau-lang/luau 0.745) en `.cache/luau`, regenera los datos, corre `roblox/tests/run.luau` (mismo núcleo de pruebas que Studio: `PruebasNucleo.luau`) y `luau-analyze` con `roblox/.luaurc`. Resultado actual: **2388/2388 casos idénticos a JS** y análisis sin errores. Así se encontró y corrigió un error (`cnt.tours` se perdía al migrar en Luau).
- Convención clave: los índices guardados en la partida son base 0 como en JS (`story.i`, `friends[].bi`, `party[]`, `dailyClaim(i)`); en Roblox el día de las misiones diarias cambia a medianoche UTC.

### Plan original
- Herramientas: Roblox Studio + **Rojo** (sincroniza archivos `.luau` del repo con Studio). Opcional: el conector MCP oficial de Roblox Studio para que una IA opere Studio desde el PC del autor.
- Mapeo: `core.js` → ModuleScript `Rules` (mismas fórmulas en Luau, servidor autoritativo); guardado → DataStoreService (con reintentos y bloqueo de sesión); gemas → Robux vía MarketplaceService (Developer Products para consumibles, Game Passes para brazaletes permanentes); torneo → servidor dedicado por evento (TeleportService a un lugar “Coliseo”), 100 jugadores reales o rellenados con NPC; chat → TextChatService (filtro obligatorio de Roblox).
- Zonas → Places o regiones del mismo Place con StreamingEnabled. La Noche → iluminación `Lighting` + linterna `SpotLight` + IA de sombras que se congela con raycast de visión.

### Mundo 3D en Roblox (v0.9)
`src/mundo3d.js` → `tools/gen-roblox.js` → `roblox/src/shared/Mundo.luau` (verificado al releerlo) → `ConstruirMundo.server.luau` levanta piezas, contornos (`Highlight` por zona), luz de tarde y estaciones (`ProximityPrompt`); `Servidor.server.luau` aplica `train`/`tapOro` al activarlas. Ver `docs/3D-Y-ROBLOX.md`.

## 9 bis. Lista de control de la idea original (estado en v0.8.1)
| Pedido en la idea original | Estado |
|---|---|
| RPG de fantasía, estilo cómic/anime crudo, acción con poderes de brazaletes | ✅ 7 elementos, afinidades, combos, esquiva, maestría |
| Zonas de clicker/entrenamiento físico | ✅ Dojo: saco (ritmo), katas (precisión), respiración; estilos marciales |
| Mundo sociable/roleplay sin peleas, lugares de paz | ✅ Plaza, Villa Serena (casa, muebles, armario, mascotas), amigos, clanes, gestos, chat seguro |
| Poder → magia → dinero: Tycoon con clicker | ✅ Ciudad Forja (6 edificios, yunque, elixires) + Huertos del Valle (granja) |
| Zona de farmeo derrotando a otros | ✅ Tierras Rotas (3 anillos, rivales PvP, 3 jefes) |
| Torneo mundial con terror y supervivencia, largo y estratégico | ✅ 3 fases (Noche, Cerco, duelos) + estrategia entre duelos + ligas |
| Gancho: pierdes el % de poder de tu puesto entre 100 | ✅ regla exacta + Legado + tope del primer torneo |
| Poder al gastar Robux en mejores brazaletes | ✅ tienda de gemas simulada (sin cajas aleatorias); en Roblox: Developer Products |
| Terror y supervivencia como géneros | ✅ la Noche + Bosque de la Niebla |
| Historia seria que madura; villano central | ✅ 5 actos, 2 finales, Códice, 10 secundarias; Vant |
| Mapa extenso por zonas según el origen | ✅ 8 zonas, 3 orígenes |
| HTML sin internet, PWA, exportar partida, APK, bot de pruebas, bitácora, guía | ✅ (+ APK/AAB release firmados, Biblia, seguridad) |
| Versión Roblox | ⏳ reglas portadas y verificadas (Luau = JS); falta construir en Studio mapas 3D, combate e interfaz |

## 9 ter. Auditoría externa
Instrucciones para la IA auditora: `docs/PROMPT-AUDITORIA.md`. Sus anotaciones van en `docs/auditoria/`, en su propia rama.

## 10. Pendiente / ideas
- Ver `docs/RELEVO.md` §5 (prioridades) y `docs/MERCADO-Y-LANZAMIENTO.md` §4 (futuro).
- Clanes, intercambio, eventos de temporada sin FOMO, más fragmentos del Brazalete del Origen (expansión de historia), jefes por anillo, más minijuegos (cocina en la panadería, carreras en la plaza), accesibilidad (modo daltónico, texto grande), traducción.
- Revisar con jugadores reales el ritmo (el simulador es más eficiente que una persona: multiplicar sus tiempos ×2–3).
