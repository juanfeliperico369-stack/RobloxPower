# Mercado, futuro y plan de lanzamiento · Brazaletes del Poder

> Investigación de diciembre de 2026 + simulación propia (`node tools/mercado.js`). Las cifras de la simulación son **escenarios con supuestos explícitos**, no promesas de ingresos.

## 1. El mercado hoy (datos públicos)
- **Roblox sigue siendo el canal principal.** En el 3.er trimestre de 2026: **138 millones de usuarios diarios** (−9 % interanual, +12 % trimestral), *bookings* de **1.697 millones USD** (−12 % interanual tras un 2025 récord) y **30 millones de pagadores mensuales**; el gasto por pagador sube ([GamesBeat](https://gamesbeat.com/roblox-grows-revenues-in-q3-by-16-but-stock-falls-in-after-hours-trading/), [10-Q en la SEC](https://www.sec.gov/Archives/edgar/data/0001315098/000162828026068253/rblx-20260930.htm), [Quartr](https://quartr.com/events/roblox-corporation-rblx-q3-2026_ozGBemPh)). En el 3.er trimestre de 2025 llegó a 151,5 M de usuarios diarios y +70 % de *bookings* ([carta a accionistas Q3-2025](https://www.sec.gov/Archives/edgar/data/1315098/000131509825000326/ex991-q32025shareholderl.htm)).
- **Qué funciona en Roblox:** los éxitos de 2025 fueron juegos *idle/tycoon* y de supervivencia: *Grow a Garden* (≈22 M jugadores simultáneos), *Steal a Brainrot* (≈25 M, récord), *99 Nights in the Forest* (supervivencia/terror) y *Fish It!* ([PocketGamer.biz](https://www.pocketgamer.biz/robloxs-steal-a-brainrot-becomes-first-game-to-surpass-25m-concurrent-players), [PC Gamer](https://www.pcgamer.com/games/sim/roblox-had-more-concurrent-players-than-the-entirety-of-steam-over-the-weekend-as-it-reeled-in-over-45-million-users)). **Brazaletes ya combina esos tres ganchos** (tycoon de forja y granja, bosque de terror y pesca) con algo que ellos no tienen: historia por actos y torneo de 100.
- **Dinero para el creador:** DevEx paga **0,0038 USD por Robux** desde el 5-sep-2025 (+8,5 %) ([Business Wire](https://www.businesswire.com/news/home/20250905587466/en), [GamesBeat](https://gamesbeat.com/roblox-unveils-new-ai-capabilities-for-game-creators-and-shares-more-revenue/)); en 2026 Roblox anunció **0,005396 USD/Robux (+42 %)** solo para gasto de adultos (18+) en EE. UU. dentro de juegos que usan **avatares R15**, desde el 8-jun-2026 ([Roblox](https://about.roblox.com/newsroom/2026/04/roblox-fuels-high-fidelity-games-over-18-players-increases-qualifying-devex-rate-42)). El creador recibe ≈70 % del precio en Robux de pases y productos.
- **Seguridad infantil:** desde enero de 2026 el chat de Roblox exige verificación de edad y limita el chat entre edades distintas ([Roblox](https://about.roblox.com/newsroom/2026/01/roblox-age-checks-required-to-chat), [TechCrunch](https://techcrunch.com/2026/01/07/roblox-now-requires-all-users-globally-to-complete-age-checks-to-access-chat/)). Nuestro chat de frases fijas y gestos **ya encaja** con esa política.
- **Google Play:** desde el 30-jun-2026 la comisión empieza en **10 % sobre el primer millón USD** anual (EE. UU., EEE y Reino Unido primero) más una tarifa de cobro separada ([Android Developers Blog](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html), [PocketGamer.biz](https://www.pocketgamer.biz/google-play-expands-billing-options-and-lowers-fees-for-developers/)).

## 2. Competencia y posición
| Juego | Gancho | Lo que Brazaletes hace distinto |
|---|---|---|
| Grow a Garden / tycoons | Producción pasiva, coleccionar | Tycoon + granja **con historia** y combate |
| 99 Nights in the Forest | Supervivencia de terror en grupo | La Noche del torneo y el Bosque, **aptos para 7+** (modo calma) |
| Simuladores de entrenamiento (clicker) | Subir números | Entrenamiento con **minijuegos de habilidad** (ritmo, precisión, respiración) |
| Juegos de peleas anime | Combos y poderes | 7 elementos con afinidades, estilos marciales y **ética sin cajas pagadas** |
**Posición:** «el RPG de cómic donde tu poder vale lo que entrenas». Diferenciadores: historia que madura (7→25 años), torneo de 100 con riesgo real pero justo, estética de revista de cómic, **sin loot boxes**.

## 3. Simulación (Monte Carlo, 4.000 corridas por escenario, 24 meses)
| Escenario | Ingreso neto 24 m (P10 · P50 · P90, USD) | MAU pico (P50) | Robux al creador (P50) | Mes en que supera 1.000 USD/mes (P50) |
|---|---|---|---|---|
| conservador | 20 · **57** · 167 | 879 | 15.032 | no llega |
| base | 201 · **3.376** · 12.978 | 20.439 | 1.267.387 | no llega |
| base_3d *(hipótesis v0.9)* | 536 · **4.517** · 16.275 | 23.005 | 1.567.740 | no llega |
| optimista | 85.404 · **282.335** · 831.351 | 685.084 | 76.825.089 | 2 |

El escenario **base_3d** (añadido el 19-dic) supone que el mundo 3D propio sube la retención 2 puntos en D1 y 1 punto en D30. Es una **hipótesis sin evidencia**: hay que medirla en la beta (web 2D frente a web 3D) antes de creerla. Aun así, la diferencia (+34 % en la mediana) muestra que **la retención pesa más que cualquier otra cosa**.

Lectura honesta: **la mayoría de juegos de Roblox no despegan sin distribución**. El escenario base (constancia en redes + actualizaciones) es alcanzable con trabajo; el optimista requiere un empujón viral. El factor que más mueve el resultado es la **retención D1/D30**, luego el tráfico; por eso el plan prioriza pulir las primeras sesiones antes de gastar en anuncios. Regenerar: `node tools/mercado.js` (supuestos editables al inicio del archivo).

## 4. Qué debería cambiar y mejorar (futuro del proyecto)
1. **Roblox primero (0–3 meses):** el núcleo ya está en Luau (3745 casos idénticos a JS). Falta: mapas 3D de las 8 zonas, combate con *hitboxes* en el servidor, la Noche multijugador real (100 por servidor o 32 con bots), interfaz, bloqueo de sesión en DataStore. **Estilo propio, no genérico:** mallas y texturas propias con la paleta de cómic, contorno con `Highlight`, interfaz con las tipografías del juego.
2. **Multijugador real:** ranking global, clanes reales, duelos entre amigos; en web/APK mantener bots offline.
3. **Contenido por temporadas (cada 6–8 semanas):** nueva liga/evento, un fragmento de historia, cosméticos de temporada **comprables directamente** (nunca aleatorios).
4. **Idiomas:** inglés y portugués (Brasil es uno de los mayores mercados de Roblox), luego indonesio.
5. **3D propio (empezado en v0.9, 19-dic-2026):** ya existe una vista 3D jugable en la web (`/3d/`, motor WebGL propio sin librerías) sobre el mismo `core.js` y la misma partida, y el mismo mundo se levanta en Roblox desde `src/mundo3d.js` (`ConstruirMundo.server.luau`). Siguiente: llevar las 8 zonas, el combate y la Noche al 3D. Ver `docs/3D-Y-ROBLOX.md`.
6. **Roblox con avatar R15:** el bono de DevEx de 2026 (+42 % sobre el gasto de adultos en EE. UU.) solo aplica a juegos con avatares R15; el personaje del juego debe construirse sobre R15 desde el principio.
7. **Accesibilidad y bienestar:** llevar a la Original lo que funcione de Ánima (dificultad, pausas).

## 5. Monetización ética (Roblox)
| Producto | Precio sugerido | Nota |
|---|---|---|
| Pase «Brazalete de Plata» / «Oro» | 99 / 249 R$ | Ya existe en la tienda de gemas; nunca se pierde |
| Pase «Caja fuerte+» | 49 R$ | Más horas de producción sin conexión |
| Paquetes de gemas | 49 / 99 / 249 R$ | Precio claro, sin rarezas aleatorias |
| Cosméticos de temporada | 25–99 R$ | Auras, capas, gestos |
| Servidores privados | 25 R$/mes | Para clanes y familias |
| Suscripción Roblox (opcional) | — | Beneficios cosméticos mensuales |
Nada que dé ventaja injusta en el torneo se vende; **sin cajas de botín**. Web/APK: gratis, sin anuncios a menores; si se monetiza, un pago único de apoyo o la versión Roblox.

## 6. Plan de lanzamiento (12 semanas)
| Semana | Acción | Meta |
|---|---|---|
| 1–2 | Marca: registrar dominio y redes «Brazaletes del Poder», tráiler de 30 s con escenas del juego web, página de prensa | 1 tráiler, 3 cuentas |
| 1–4 | **Beta pública web/APK** (ya lista) con 50–200 jugadores (escuelas, amigos, Discord); medir D1/D7 con encuestas | D1 ≥ 25 % |
| 3–8 | Construir la versión Roblox (vertical: Plaza + Dojo + Tierras + Torneo) | Experiencia jugable |
| 6–10 | Contenido diario en TikTok/Shorts/Reels: «¿Cuánto vale tu poder?», reacciones al torneo, cómo forjar, lore del Brazalete del Origen | 30 videos |
| 9 | Lanzamiento en Roblox con evento «Primer Festival del Origen» (fin de semana) | 1.000 visitas día 1 |
| 9–12 | Anuncios patrocinados pequeños (20–60 USD/semana) solo si D1 ≥ 20 %; colaborar con 3–5 creadores de contenido pequeños de Roblox hispanos | 10.000 visitas |
| 12+ | Temporada 2, inglés y portugués, Google Play (Ánima) | Crecimiento sostenido |
**Reconocimiento:** presentarse a concursos (Roblox Game Fund cuando abra, festivales indie latinoamericanos), comunicar el ángulo ético («sin cajas de botín, con pausas saludables») a medios y padres.
**Requisitos de DevEx:** cuenta verificada, mayoría de edad del titular de la cuenta que cobra (o tutor), mínimo de Robux ganados; revisar los términos vigentes al momento de cobrar.

## 7. Riesgos
- Descubrimiento (el riesgo mayor) → comunidad antes del lanzamiento.
- Copias (*clones*) → registro de derechos, marca, publicar primero, actualizar rápido.
- Cambios de políticas de Roblox/Google → núcleo multiplataforma ya probado.
- Exceso de alcance → lanzar el «corte vertical» y crecer por temporadas.
