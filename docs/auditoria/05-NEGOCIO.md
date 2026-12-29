# 05 · Negocio y lanzamiento

Consultado en la web el 26-dic-2026. Las reglas cambian: confirmar antes de pagar. No soy asesor financiero ni abogado.

## 1. Qué bloquea cada tienda
| Destino | Qué falta | Regla actual |
|---|---|---|
| Web (hoy) | Nada para jugar. No genera dinero | — |
| Portales web (CrazyGames, Poki) | Integrar su kit de anuncios y pasar revisión. **El plan no los menciona y son la prueba más barata** | [CrazyGames](https://docs.crazygames.com/requirements/intro/), [Poki](https://sdk.poki.com/deals) |
| Google Play | Cuenta (25 USD), firma, ficha, privacidad, clasificación; cuenta personal nueva: 12 probadores durante 14 días seguidos; API 36 | [Familias](https://support.google.com/googleplay/android-developer/answer/9893335), [resumen de la prueba](https://ontest.app/blog/google-play-12-testers-14-days-requirement-explained) (fuente no oficial) |
| App Store | Mac, 99 USD/año, prueba en iPhone. Nunca se ha compilado | — |
| Steam | 100 USD, página, declarar contenido hecho con IA que ve el jugador | [PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/) |
| Epic / Microsoft / Amazon | Cuentas y paquetes. Poco valor antes de tener público | ver `docs/PUBLICAR.md` |
| Roblox 16+ | Probar en Studio, verificación de edad, cuestionario. Gratis | [Roblox](https://create.roblox.com/docs/production/publishing/kids-and-select) |
| **Roblox menores de 16** (el público de este juego) | Además: documento de identidad, verificación en dos pasos, **pago reembolsable o suscripción Plus/Premium** y **100 jugadores muy activos en 60 días** para pasar la evaluación | [Roblox](https://create.roblox.com/docs/production/publishing/kids-and-select) |

`docs/MERCADO-Y-LANZAMIENTO.md` dice que Roblox es «gratis»: **ya no es cierto** para llegar a niños.

Cobro en Roblox: 0,0038 USD por Robux ganado, mínimo 30.000 Robux (114 USD) ([Roblox](https://en.help.roblox.com/hc/en-us/articles/13061189551124-Developer-Exchange-Help-and-Information-Page)).

## 2. Juegos comparables (incluye fracasos)
Cifras de terceros, aproximadas.

| Juego | Canal | Qué pasó | Lección |
|---|---|---|---|
| Blox Fruits | Roblox | Más de 60.000 millones de visitas ([rastreo](https://rowatcher.com/news/best-roblox-rpgs-in-2026-ranking-the-top-10-by-gameplay-and-player-retention)) | RPG de acción funciona con años de contenido y combate vistoso |
| Anime Fighting Simulator (nuevo) | Roblox | Pico de 37.000 a la vez; 105 días después, 18 % de eso ([rastreo](https://rowatcher.com/games/10321202755/anime-fighting-simulator/dying)) | Hasta un éxito con marca se desinfla |
| Anime Adventures | Roblox | Cerrado por un supuesto reclamo de derechos ([VideoGamer](https://www.videogamer.com/?p=441744)) | La originalidad protege |
| Anime Battle Simulator (descontinuado) | Roblox | Hoy 0 jugadores ([rastreo](https://rowatcher.com/games/1551079836/discontinued-anime-battle-simulator)) | Lo normal es desaparecer |
| Melvor Idle | Móvil/web | Cerca de 850.000 instalaciones; ingreso mensual estimado menor de 10.000 USD ([AppGoblin](https://appgoblin.info/apps/com.malcs.melvoridle/keywords/ranking)) | Muchas descargas no son mucho dinero |
| CrossCode | Steam | 332.000-664.000 copias estimadas ([estimación](https://www.steampageanalyzer.com/games/368340)) | El listón del RPG 2D: años de trabajo de un estudio |
| Eastward | Steam | 500.000-1.000.000 de dueños estimados, con editora ([SteamSpy](https://new.steamspy.com/tag/Action+RPG)) | Arte y editora |
| Wanderstop | Steam/consolas | Unas 100.000 copias y el estudio cerró ([Outlook Respawn](https://respawn.outlookindia.com/gaming/gaming-originals/indie-games-are-thriving-but-indie-studios-are-not-safe)) | Vender no garantiza sobrevivir |
| Bramble Royale | Steam | Buenas reseñas, ventas flojas; le faltaba un gancho ([GameDiscoverCo](https://newsletter.gamediscover.co/p/why-did-this-excellent-roguelike)) | Sin gancho no hay ventas |

Contexto: la mediana de un juego de Steam de 2025 rondó los 249 USD brutos ([80.lv/Gamalytic, resumido](https://www.trapster.gg/blog/how-many-copies-do-indie-games-sell)); la retención mediana en móvil es cerca de 22 % al día 1, 4 % al día 7 y 0,8 % al día 30 ([GameAnalytics](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks)).

## 3. Las dos simulaciones del proyecto
Usan supuestos distintos y por eso no coinciden (Roblox base: 4.780 en `ganancias.js`, 3.376 en `mercado.js`).

| Problema [CÓDIGO] | Efecto |
|---|---|
| `mercado.js` multiplica los activos del mes por **3,2** sin explicarlo | Infla jugadores e ingresos |
| No aplica el **mínimo de 30.000 Robux** | El «conservador» (57 USD) no se podría cobrar |
| Retención a 30 días de 2,5-9 % en Roblox y 0,5-3,5 % en `ganancias.js` | Optimista frente a la mediana de 0,8 % (que es de móvil, no de Roblox) |
| `ganancias.js` llama a `mercado.js` quitando la publicidad y la resta aparte | Dos cifras para lo mismo |
| El optimista supone 15.000 instalaciones al mes creciendo 15 % | Es un golpe de suerte, no un plan |

**Recomendación:** conservar la estructura de `ganancias.js`, retirar `mercado.js` y no publicar cifras optimistas hasta tener datos propios.

## 4. Simulación de la auditoría
Código: `datos/simulacion.js` (20.000 corridas). Una variable común «qué tan bien cae el juego» mueve todo a la vez.

| Supuesto | Bajo / Medio / Alto | Fuente | Confianza |
|---|---|---|---|
| Instalaciones Android al año | 200 / 2.000 / 30.000 | criterio propio, a partir del plan | baja |
| Visitas Roblox al año | 500 / 10.000 / 500.000 | criterio propio | baja |
| Copias de pago al año | 10 / 100 / 2.000 | criterio propio; medianas de Steam | baja |
| Visitas web al año | 300 / 3.000 / 30.000 | criterio propio (sin ingreso hoy) | baja |
| Retención D1 / D7 / D30 móvil | 12/2/0,4 · 22/4/0,8 · 28/7/1,8 % | GameAnalytics 2026 | media; no entra directa, guía los anuncios vistos |
| Anuncios vistos por jugador | 3 / 7 / 18 | `ganancias.js` | baja |
| USD por 1.000 anuncios (niños) | 0,5 / 1,5 / 4 | plan del autor, bajado | baja |
| Pagan en móvil | 0,2 / 0,8 / 2,5 % | criterio propio | baja |
| Pagan en Roblox (por visita) | 0,1 / 0,6 / 2 % | criterio propio | baja |
| Gasto en Roblox | 50 / 130 / 350 Robux | criterio propio | baja |
| Costo por jugador comprado | 0 (solo difusión orgánica) | no modelado | — |

Año 2 suma 50 % del año 1. Sin iOS. Sin impuestos (preguntar a un contador en Colombia).

| Neto en USD | P10 | P50 | P90 | Prob. de perder dinero |
|---|---|---|---|---|
| Android, 12 m | −21 | 48 | 1.826 | 32 % |
| Roblox, 12 m | −13 | −13 | 2.250 | 69 % |
| PC de pago, 12 m | −79 | 103 | 3.961 | 34 % |
| **Total 12 m** | **−97** | **422** | **12.342** | 26 % |
| **Total 24 m** | **−75** | **712** | **18.581** | 19 % |

El total incluye vender en PC, que hoy no tiene página en ninguna tienda.

**Tu tiempo:** a 10 h/semana son 520 horas al año. La ganancia mediana equivale a **0,81 USD por hora** (P10 −0,19; P90 23,73). Si tu hora vale 5 USD, hay un costo de 2.600 USD al año que la mediana no cubre.

**Punto de equilibrio** (cálculo con los valores medios):
| Canal | Cubrir las altas (138 USD en total) | Cubrir además 2.600 USD de tiempo |
|---|---|---|
| Solo Android (≈0,031 USD por instalación) | ≈ 4.500 instalaciones | ≈ 89.000 |
| Solo PC (≈2,09 USD por copia) | ≈ 66 copias | ≈ 1.300 |
| Solo Roblox | ≈ 55.000 visitas para poder cobrar | ≈ 1,25 millones |

**Los tres supuestos que más pesan:** copias de PC, visitas en Roblox e instalaciones. Los tres son **cuánta gente llega**, no cuánto paga.

## 4b. Segunda versión con datos de mercado (la que vale)
La primera versión usaba rangos de criterio propio para «cuánta gente llega». Los revisé con datos públicos y eran optimistas. Código y salida: `datos/simulacion-v2.js` y `.txt`.

| Supuesto (bajo / medio / alto, al año) | Antes | Ahora | Base | Confianza |
|---|---|---|---|---|
| Instalaciones Android | 200 / 2.000 / 30.000 | 50 / 400 / 5.000 | La app mediana de Google Play suma 305 descargas en toda su vida y el 62,7 % no llega a 1.000 ([Testers Community, ago-2026](https://www.testerscommunity.com/research/average-app-installs)) | media-baja (un proveedor, mezcla apps y juegos) |
| Visitas Roblox | 500 / 10.000 / 500.000 | 100 / 2.000 / 50.000 | Se estima que mucho menos del 1 % de juegos nuevos pasa de 100.000 visitas sin pagar ([RoWatcher](https://rowatcher.com/news/from-zero-to-1-million-how-long-does-it-actually-take)) | baja (opinión de foros) |
| Copias de PC | 10 / 100 / 2.000 | 5 / 40 / 600 | Mediana de Steam 2025 cerca de 249 USD brutos (fuente en §2) | baja |
| USD por 1.000 anuncios | 0,5 / 1,5 / 4 | 0,5 / 1,5 / 3 | Video con premio en Latinoamérica cerca de 2 USD en Android ([Adnimation, datos de 2024](https://www.adnimation.com/?p=14962)); con niños, menos | media-baja |

| Neto en USD (total) | P10 | P50 | P90 | Prob. de perder |
|---|---|---|---|---|
| 12 meses | −122 | **5** | 2.145 | 49 % |
| 24 meses | −114 | **83** | 3.310 | 41 % |

La mediana por hora de trabajo es de unos 0,01 USD. Con los valores medios de cada supuesto, el año cierra en −42 USD. El canal que más mueve el resultado es vender en PC, que todavía no tiene página en ninguna tienda.

**Comprar jugadores no sirve hoy.** Un jugador de RPG en Android cuesta 0,87 USD en Brasil y 0,77 en México ([AppsFlyer, T3 2026](https://www.appsflyer.com/blog/measurement-analytics/gaming-app-market-benchmarks-q3/)), y deja unos 0,031 USD según esta simulación: se pierde cerca de 25 veces lo invertido.

## 5. Prueba con 20 a 50 personas (2 semanas, casi gratis)
- A quién: 10 de 9-12 años y 10 de 13-17 (con permiso de un adulto), 10 adultos que no sean familia.
- Cómo: enlace web; mirar en silencio a 8 de ellas los primeros 20 minutos. No recoger datos personales.
- Medir: termina la primera misión; llega al primer torneo; cuándo abandona; vuelve al día 1 y al día 7 (preguntando o con la medición local); «¿qué le contarías a un amigo?».
| Señal | Seguir | Cambiar | Parar de invertir |
|---|---|---|---|
| Llega al primer torneo | ≥ 60 % | 35-60 % | < 35 % |
| Vuelve al día 1 (sin que se lo pidas) | ≥ 30 % | 15-30 % | < 15 % |
| Vuelve al día 7 | ≥ 10 % | 4-10 % | < 4 % |
| Lo recomendaría | ≥ 50 % | 25-50 % | < 25 % |

Con 20-50 personas conocidas el margen de error es grande y la gente es amable: tomar los umbrales como señales, no como pruebas.

## 6. Plan de dos páginas
**Cliente:** niños y adolescentes hispanohablantes, 9-16 años, con celular modesto, que gustan del anime y el cómic. El «7-25» actual es demasiado amplio.

**Propuesta:** «Un cómic de acción que se juega en el navegador, sin instalar, donde perder cambia tu historia y no la borra.»

**Canales, en orden:** 1) web propia; 2) un portal web; 3) Google Play; 4) Roblox solo si las señales son buenas; 5) PC al final, o nunca.

**Precios:** gratis con pocos anuncios (ninguno en la primera media hora); quitar anuncios 2,99 USD; adornos 0,49-1,49. Nada de poder.

**Costos del primer año:** 25 (Google) + ~13 (Roblox, reembolsable) + 0-100 (Steam, si se hace) + dominio y marca según tarifa vigente. Difusión: 0 hasta que el día 1 supere 25 %.

**Riesgos:** nadie llega; abandono por muro o por castigo; rechazo por público infantil (anuncios, jugadores falsos); una sola persona y dependencia de IA; repositorio público copiable.

**Calendario de 90 días**
| Días | Hacer | Listo cuando |
|---|---|---|
| 1-14 | Arreglar castigo por salir, partida dañada, lectura fallida en Roblox, NOTICE; etiquetar rivales | Pruebas nuevas que fallen sin el arreglo |
| 15-30 | Prueba con 20-50 personas | Tabla de señales llena |
| 31-50 | Primera media hora y muro del torneo | Segunda prueba con 10 nuevos |
| 51-70 | Publicar en un portal web; 3 videos cortos por semana | 500 jugadores reales |
| 71-90 | Google Play (prueba cerrada) si D1 ≥ 25 % | Decisión escrita: seguir, cambiar o parar |

**Primer paso, mañana:** dar el enlace a cinco niños o adolescentes y mirar sin hablar.
