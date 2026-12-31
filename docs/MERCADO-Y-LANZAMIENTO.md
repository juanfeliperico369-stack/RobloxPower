# Negocio, mercado, lanzamiento y comunidad · Brazaletes del Poder

> Diciembre de 2026 · versión 2.1.0. Para decidir usa la primera tabla de la sección 3, hecha por la auditoría externa con datos públicos. La de `node tools/ganancias.js` solo dice qué pasaría **si** llegara mucha gente.

## 1. Las dos versiones
| | Versión Normal (gratis) | Versión de Pago (2,99 USD) |
|---|---|---|
| Dónde | Google Play, App Store, página oficial | Steam, Epic, Microsoft Store, Amazon (tabletas Fire) |
| Cómo se juega | Empiezas de cero y todo se gana jugando | Todo abierto desde el inicio; puedes saltar la historia |
| Anuncios | Uno por nivel, nunca en una pelea | Ninguno |
| Compras | Piezas sueltas (0,49 a 1,49 USD), versión completa (2,99) y propina (0,99) | Ninguna |
| Página oficial | Anuncios de la casa, desbloqueo gratis y donación | No aplica |

- **Nada de lo que se vende es exclusivo ni da poder.** Las 74 piezas del armario también se ganan jugando o con gemas ganadas.
- **Partida sin conexión y en el equipo de cada quien.** En compañía, el dueño de la partida es el servidor.
- Los precios, cuentas y enlaces se cambian en **un solo archivo**: `tools/negocio.js`. La lista para cargar en las tiendas está en `docs/PRODUCTOS.csv`.

## 2. El mercado
**Idiomas.** En la encuesta de Steam de octubre de 2026: inglés 39 %, chino simplificado 22 %, ruso 10 %, español 4,8 % ([iXBT](https://ixbt.games/en/news/2026/11/02/valve-nazvala-samye-populiarnye-videokarty-steam-v-oktiabre-2026-goda-i-podtverdila-vaznost-russkoi-lokalizacii.html)). Con los 7 idiomas actuales se cubren los tres primeros más español y portugués. Siguen, en este orden: alemán, coreano, turco, polaco, italiano e indonesio. Cada uno es un archivo nuevo en `i18n/`.

**Retención.** En los datos de GameAnalytics la mediana es 22 % el primer día, 4 % a la semana y 0,7 % al mes; el 10 % mejor llega a 40 %, 12 % y 4 % ([InvestGame](https://investgame.net/wp-content/uploads/2026/01/2026-01-27-2026-mobile-pc-benchmarks_compressed.pdf)). Es la cifra que más mueve el negocio.

**Anuncios.** Una guía que cita datos de Appodeal de 2024 da unos 14 USD por cada mil anuncios de pantalla completa en EE. UU.; otra da unos 3 USD en Brasil. Las fuentes difieren hasta cuatro veces entre sí ([Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026)). Los nuestros van como contenido infantil y sin personalizar, que paga menos: la simulación usa de 1 a 3 USD.

**Steam.** La mayoría de los juegos vende muy poco: las estimaciones de la mediana van de unos 1.000 a 1.700 USD brutos en toda su vida ([Steam Page Analyzer](https://www.steampageanalyzer.com/blog/median-steam-game-2026), [Mezha](https://mezha.ua/en/news/steam-games-statistics-315726/)).

**Roblox.** Paga 0,0038 USD por Robux ganado, y 0,0054 por el gasto de adultos verificados de EE. UU. en juegos que cumplen las condiciones de avatar ([Roblox](https://create.roblox.com/docs/production/monetization/18-plus-devex-rate)). El año pasado los creadores ganaron más de 1.500 millones USD, pero la mitad gana muy poco.

**Juegos parecidos (solo inspiración).** Los simuladores de cultivo y negocio enganchan con la producción que sigue sola; los de supervivencia nocturna, con el miedo en grupo; los de entrenamiento, con subir números; las novelas visuales, con decisiones. Brazaletes junta esas cuatro cosas en un cómic donde **perder cambia la historia y no la termina**. No se usa ningún material ajeno.

## 3. Simulación de ganancias (USD)
### La cifra para decidir (corregida el 26-dic con datos públicos)
| Lo que queda después de costos | Mal caso (P10) | Mitad de los casos (P50) | Buen caso (P90) | Probabilidad de perder |
|---|---:|---:|---:|---:|
| 12 meses | −122 | **5** | 2.145 | 49 % |
| 24 meses | −114 | **83** | 3.310 | 41 % |

- **Por qué bajó tanto:** la app mediana de Google Play suma 305 descargas en toda su vida, y la mediana de Steam ronda 249 USD brutos. Detalle y fuentes en `docs/auditoria/05-NEGOCIO.md` §4b.
- **Comprar anuncios no sirve hoy:** un jugador de RPG en Android cuesta cerca de 0,8 USD y deja unos 0,03.
- **Roblox paga desde 30.000 Robux** (114 USD). Por debajo de eso no se cobra nada.
- **El primer paso no cuesta dinero:** que 20 a 50 personas lo jueguen y ver si vuelven.

### Qué pasaría si llegara mucha más gente (no es un pronóstico)
La tabla de abajo parte de 150, 1.500 o 15.000 instalaciones nuevas **cada mes**. Un juego nuevo sin comunidad está muy por debajo.

| Canal (mediana, 24 meses) | conservador | base | optimista |
|---|---:|---:|---:|
| Anuncios en Android y iOS (uno por nivel) | 24 | 966 | 51.274 |
| Compras en Android y iOS (completa, piezas, propina) | 52 | 1.922 | 57.548 |
| Donaciones en la web | 11 | 224 | 4.408 |
| Versión de Pago (Steam, Epic, Microsoft, Amazon) | 130 | 802 | 9.669 |
| Roblox | 59 | 4.780 | 285.050 |
| **Queda en 24 meses, después de costos** | **-315** | **8.090** | **439.126** |
| Rango probable (de P10 a P90) | -466 a -24 | 3.303 a 18.681 | 208.899 a 999.641 |
| Anuncios que ve cada jugador en total | 7 | 9 | 18 |
| Probabilidad de perder dinero | 91 % | 0 % | 0 % |

Los tres escenarios:
| | Instalaciones nuevas al mes | Visitas web al mes | Copias de pago el primer año | Qué lo haría realidad |
|---|---:|---:|---:|---|
| conservador | 150 | 200 | 80 | Publicar y no hacer difusión |
| base | 1.500 | 1.200 | 500 | Videos cada semana, comunidad activa y 60 USD al mes en difusión |
| optimista | 15.000 | 10.000 | 6.000 | Un video viral o una tienda que lo destaque |

**Lo que dice, sin adornos:**
1. **Sin difusión se pierde un poco de dinero** (las cuentas de las tiendas cuestan más de lo que entra). El escenario base exige trabajo constante; el optimista depende de la suerte.
2. **El anuncio por nivel deja poco.** Cada jugador ve entre 7 y 18 en total, porque la mayoría se va antes. Lo que paga es la versión completa, las piezas y Roblox.
3. **Cuidado con el arranque.** Un jugador hábil sube del nivel 1 al 10 en unos 9 minutos. Hoy hay 45 segundos mínimos entre anuncios (`espera` en `negocio.js`). Si en la beta la gente se va en ese tramo, sube la espera a 120 o 180.
4. **La retención manda.** Primero se pule la primera media hora; después se gasta en difusión.

## 4. Plan de lanzamiento escalonado
| Etapa | Cuándo | Qué se publica | Para pasar a la siguiente |
|---|---|---|---|
| 0 · Cuentas | Semanas 1 y 2 | Nada: llaves, cuentas, enlaces de donación, AdMob | Cuentas aprobadas |
| 1 · Página oficial | Semanas 1 a 4 | Web en 7 idiomas y descargas de Windows, Mac y Linux | 50 personas la jugaron; 1 de cada 4 vuelve al día siguiente |
| 2 · Google Play | Semanas 3 a 8 | Prueba cerrada y luego la Original | 14 días sin cierres inesperados |
| 3 · Roblox | Semanas 6 a 12 | Beta en Studio con amigos y luego pública | El torneo aguanta 20 personas reales |
| 4 · Steam | Página en la semana 4, venta en la 16 | Versión de Pago | 1.000 personas en lista de deseados, o el próximo festival de demos |
| 5 · Epic, Microsoft y Amazon | Semanas 16 a 22 | Versión de Pago | Steam estable un mes |
| 6 · App Store | Cuando haya Mac y cuenta de Apple | Versión Normal | Lo que gane Android paga la cuenta |
| 7 · Gran actualización | Dos o tres meses después de cada tienda | Historia y zona nuevas, como novedad | La comunidad ya existe |

**Lo que pide cada tienda**
| Tienda | Cuesta | Lo que no se puede olvidar |
|---|---|---|
| Google Play | 25 USD, una vez *(confirmar al pagar)* | Cuenta personal nueva: **12 personas en prueba cerrada durante 14 días seguidos** antes de publicar ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)). Invita a 20 por si alguna se sale. Público mixto: cumplir la política de Familias |
| App Store | 99 USD al año | Hace falta una Mac. No elegir la categoría «Niños», porque limita anuncios y compras |
| Steam | 100 USD por juego; vuelven al superar 1.000 USD de ventas | Declarar el contenido hecho con ayuda de IA que ve el jugador ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)) |
| Epic | 100 USD por juego | El 100 % del primer millón USD al año es tuyo ([Epic](https://store.epicgames.com/en-US/news/epic-games-store-updates-revenue-share-keep-100-of-the-first-1m-per-product-per-year)) |
| Microsoft Store | Gratis para personas en la mayoría de países ([Microsoft](https://blogs.windows.com/windowsdeveloper/2025/09/10/free-developer-registration-for-individual-developers-on-microsoft-store/)) | Entrar por la página nueva de registro; la antigua todavía cobra |
| Amazon | *(confirmar en su portal)* | Cerró su tienda en teléfonos Android en 2025: **solo sirve para sus tabletas y televisores Fire** ([TechCrunch](https://techcrunch.com/2025/02/20/amazon-is-shutting-down-its-app-store-on-android/)). Es la última prioridad |
| Roblox | Subir es gratis. Para que lo jueguen **menores de 16**, que son el público de este juego: documento de identidad, verificación en dos pasos y un pago reembolsable o suscripción Plus/Premium ([Roblox](https://create.roblox.com/docs/production/publishing/kids-and-select)) | Además pide **100 jugadores muy activos en 60 días** para pasar la evaluación. Cuestionario de madurez. Cobro desde 30.000 Robux |
| CrazyGames y Poki | Gratis | Portales web: **la prueba más barata con gente real**. Hay que integrar su sistema de anuncios y pasar su revisión ([CrazyGames](https://docs.crazygames.com/requirements/intro/), [Poki](https://sdk.poki.com/deals)) |

**Textos para las fichas** (los 7 idiomas ya están en la página oficial): «Un cómic de acción que se juega. Empiezas sin nada: entrenas, forjas tu negocio, sobrevives a la Noche y decides cómo termina la historia.»

## 5. Plan de comunidad
**La idea:** que la gente cuente **su** historia, no la nuestra. El juego ya deja material: la novela de cada jugador, los Anales y las capturas con tintas distintas.

| Espacio | Para qué | Ritmo |
|---|---|---|
| TikTok, Shorts y Reels | Clips de 15 a 30 s: una decisión difícil, una caída en la Noche, «¿cuánto vale tu poder?» | 3 por semana |
| Discord (13 años o más) | Fallos, ideas, sala para jugar en compañía | Abrir en la etapa 1 |
| Grupo de Roblox | Avisos y fechas de los torneos | Desde la etapa 3 |
| Página oficial | Un solo enlace para todo | Siempre |

**Costumbres**
- **Lunes de decisión:** se publica una decisión del juego y la gente vota qué haría.
- **Viernes de Coliseo:** una hora fija para jugar el torneo juntos.
- **La página del mes:** se destaca la novela de un jugador, con su permiso.
- **Te escuchamos:** cada actualización nombra tres cambios que pidió la comunidad.

**Los primeros 100 jugadores:** 20 conocidos, 30 de colegios y clubes de cómic, 50 de comunidades de juegos en español. A cada uno se le hacen tres preguntas: ¿dónde te aburriste?, ¿qué no entendiste?, ¿qué le contarías a un amigo?

**Reglas:** nada de datos personales ni reuniones en persona; moderan siempre dos adultos o más; todo reporte se atiende en 24 horas; con menores no hay mensajes privados del equipo. No se compran reseñas ni jugadores.

**Lo que se mide cada semana:** cuántos vuelven al día siguiente y a la semana, en qué nivel se van, cuántos terminan el Acto I y cuántos compran. Si algo baja dos semanas seguidas, se arregla antes de agregar contenido.

**Calendario de contenido:** una actualización pequeña cada dos semanas y una grande cada tres meses (un idioma nuevo, crónicas nuevas y una tinta nueva). Las temporadas se repiten, así que nadie se pierde nada.

## 6. Riesgos
| Riesgo | Qué se hace |
|---|---|
| Nadie se entera de que existe | Comunidad y videos antes de pagar cualquier anuncio |
| Demasiados anuncios al principio | Medir y subir `espera` |
| Una tienda rechaza la app | Publicar primero en la web; tener la política de privacidad y la clasificación por edades listas |
| Copias del juego | Registro en la DNDA y la SIC (`docs/DERECHOS-DE-AUTOR.md`), y evidencia con fecha (`docs/EVIDENCIA.md`) |
| Una sola persona para todo | Etapas cortas: nunca dos lanzamientos en el mismo mes |
