# Biblia del proyecto · Brazaletes del Poder

> Documento maestro del videojuego: visión, mundo, historia, personajes, sistemas, economía, ética, estética, tecnología y ediciones.
> Las tablas de datos se generan del código real (`src/core.js`, versión de reglas **1.0.1**) con `node tools/biblia.js`, así que no se desactualizan.
> Autor y titular: el creador del proyecto (GitHub `juanfeliperico369-stack`). Desarrollo asistido por IA bajo su dirección (ver `docs/DERECHOS-DE-AUTOR.md`).

## 1. Identidad
- **Título:** Brazaletes del Poder (Edición Original) · **Brazalete del Poder: Ánima** (segunda edición).
- **Lema:** «¿Cuánto vale tu poder?» · «Entrena. Forja. Sobrevive a la Noche.»
- **Géneros:** RPG de acción, artes marciales, superpoderes, aventura, fantasía, terror ligero, peleas, supervivencia, anime/cómic, roleplay, tycoon, simulación y *clicker*.
- **Público:** 7 a 25 años. La historia madura con el jugador: Acto I (descubrir), II (competir), III (el precio del poder), IV (perdón y reparación), V (la memoria y quién escribe la historia).
- **Plataformas:** web sin conexión (PWA), Windows, macOS, Linux, Android (y iOS cuando haya cuenta de Apple) y Roblox. **Idiomas:** español, inglés, portugués, francés, ruso, japonés y chino simplificado.
- **Modelo:** Versión Normal gratis (un anuncio por nivel, todo se gana jugando) y Versión de Pago de 2,99 USD (todo abierto, sin anuncios). Ver `docs/MERCADO-Y-LANZAMIENTO.md`.
- **La historia entera para leer:** `docs/HISTORIA-COMPLETA.md` y su PDF.
- **Misión:** un juego donde crecer depende de lo que haces, no de lo que pagas. **Visión:** que niñas, niños y jóvenes aprendan disciplina, amistad y perdón jugando, sin trucos que exploten su atención o su dinero.

## 2. Pilares de diseño
1. **El poder se gana:** Poder = (Fuerza + Técnica + Espíritu) × multiplicador del brazalete × (1 + legado). Todo se entrena con minijuegos de habilidad.
2. **El riesgo del torneo:** cien entran, uno gana; perder cuesta un porcentaje de poder según el puesto (el primer torneo con tope de 25 %), pero **los brazaletes nunca se pierden** y parte de lo perdido vuelve como **legado** (25 %).
3. **Negocio que trabaja por ti:** tycoon de forja y granja con producción sin conexión (con tope, para no premiar el abandono ni castigar el descanso).
4. **Comunidad sana:** amigos, grupos, clanes cooperativos (todos ganan algo), gestos y chat rápido sin texto libre.
5. **Ética por diseño:** nada de cajas de botín pagadas, precios claros, lo comprado no se pierde, pausas saludables (Ánima), sin castigos por rachas.

## 3. El mundo: Ánima
Ánima es un pueblo donde cada persona nace con un **brazalete** que «no responde a lo que deseas, sino a lo que haces». Cada temporada, **Vant, el Anfitrión**, organiza el **Torneo Mundial**: cien participantes, uno gana. Lo que nadie dice es que las «luces» que pierden los vencidos no desaparecen: Vant las guarda en frascos. El **Brazalete del Origen**, roto en siete fragmentos, guarda la verdad sobre el primer reparto de poder.

### 3.1 Zonas
| Zona | Tipo | Qué se hace |
|---|---|---|
| Plaza Ágora | Social · Paz | Hub social: fuente para pescar, tablón de misiones, Pip, Nima, Sol, chat y gestos. |
| Dojo de la Cumbre | Entrenamiento | Entrenamiento: saco (ritmo → Fuerza), katas (precisión → Técnica), cascada (respiración 4-4 → Espíritu), estilos marciales. |
| Ciudad Forja | Tycoon · Paz | Tycoon: 6 negocios que producen oro aunque no juegues (con tope de caja), yunque, forja de brazaletes, cocina. |
| Tierras Rotas | Farmeo · Peligro | Farmeo y peligro: 3 anillos de enemigos (Eco → Lobos/Bandidos → Gólem), jefes Rey Eco y Alfa de Ceniza, PvP con rivales. |
| Coliseo del Eclipse | Torneo Mundial | Torneo Mundial de 100: la Noche (supervivencia a oscuras con linterna), El Cerco (top 32 → 16) y duelos 1 contra 1. |
| Bosque de la Niebla | Terror · Supervivencia | Terror/supervivencia: linterna con combustible, cofres, susurros, Sombras Cazadoras; sales con vida o pierdes la bolsa. |
| Huertos del Valle | Tycoon · Granja | Tycoon de granja: parcelas, riego, cosecha, mejoras y ayudantes automáticos. |
| Villa Serena | Roleplay · Hogar | Roleplay/hogar: tu casa, 8 muebles con confort (acelera la energía), mascotas. |

### 3.2 Personajes
| Personaje | Papel |
|---|---|
| **Maestra Ren** | Mentora del Dojo (origen Discípulo). Disciplina y respiración. |
| **Don Tobías** | Herrero de Ciudad Forja (origen Mercader). Forja brazaletes, enseña negocio. |
| **Kira** | Guardiana de las Tierras Rotas (origen Superviviente). Patrullas y jefes. |
| **Pip** | Niño guía de la Plaza: tutor, consejos («Pip te dice») y pesca. |
| **El Heraldo** | Voz del Coliseo: inscribe al Torneo Mundial y las ligas. |
| **Vant, el Anfitrión** | El Anfitrión: antagonista que roba «luces» (poder) de los perdedores. Redención en el Acto IV. |
| **Dax** | Chatarrero de las Tierras Rotas; encuentra los fragmentos del Brazalete del Origen. |
| **Oráculo Nima** | Oráculo de la Plaza: profecías, el Códice y el tono del Acto III. |
| **Capitana Sol** | Capitana de los clanes: «en Ánima nadie llega lejos solo». |
| **Guardabosques Elio** | Guardabosques del Bosque de la Niebla (terror/supervivencia). |
| **Abuela Rosa** | Abuela de los Huertos del Valle (tycoon de granja). |
| **El Sin Nombre** |  |
| **Narración** | Narración en cajas de cómic. |

### 3.3 Orígenes del jugador
| Origen | Historia | Empieza en |
|---|---|---|
| Discípulo | Creciste en el Dojo de la Cumbre. Tu fuerza nace de la disciplina. | Dojo de la Cumbre |
| Mercader | Creciste entre yunques y monedas. Sabes que la magia también se trabaja. | Ciudad Forja |
| Superviviente | Creciste en las Tierras Rotas. Nadie te regaló nada. | Tierras Rotas |

## 4. Historia (39 misiones en 4 actos + epílogo)
| # | Acto | Misión | Objetivo |
|---|---|---|---|
| 1 | I | Despertar | Habla con tu mentor |
| 2 | I | Primer paso | Golpea el saco 30 veces (Dojo) / Compra 1 edificio en la mesa del Tycoon (Forja) / Derrota 3 Ecos (Tierras Rotas) |
| 3 | I | La Plaza Ágora | Ve a la Plaza Ágora y habla con Pip |
| 4 | I | Tres sendas | Alcanza 60 de Poder (rango Aprendiz) |
| 5 | I | Respira | Completa 3 respiraciones en la Cascada (Dojo) |
| 6 | I | Oro con propósito | Gana 300 de oro |
| 7 | I | Ecos en el polvo | Derrota 10 enemigos en las Tierras Rotas |
| 8 | I | La invitación | Visita el Coliseo y habla con el Heraldo |
| 9 | I | Listo para el Eclipse | Alcanza 120 de Poder |
| 10 | I | El Torneo Mundial | Participa en el Torneo Mundial (Coliseo) |
| 11 | II | Un rival roto | Busca a Dax en las Tierras Rotas |
| 12 | II | El gólem que no duerme | Derrota al Gólem de Obsidiana (anillo 3) |
| 13 | II | Un fragmento | Lleva el fragmento a tu mentor |
| 14 | II | Forja tu voluntad | Consigue un brazalete de Plata o mejor (Forja) |
| 15 | II | Guerrero | Alcanza 1.500 de Poder (rango Guerrero) |
| 16 | II | Sobrevivir a la Noche | Queda entre los 32 mejores del torneo |
| 17 | III | La oráculo | Habla con el Oráculo Nima (Plaza) |
| 18 | III | Una mano | Ayuda a Dax con 500 de oro (Tierras Rotas) |
| 19 | III | Élite | Alcanza 8.000 de Poder (rango Élite) |
| 20 | III | Los diez mejores | Queda en el Top 10 del torneo |
| 21 | III | El campeón del Eclipse | Gana el torneo y vence a Vant |
| 22 | III | La decisión | Decide qué hacer con el Brazalete del Origen |
| 23 | IV | Luces sin dueño | Habla con el Oráculo Nima (Plaza) |
| 24 | IV | El palco vacío | Busca a Vant en el Coliseo |
| 25 | IV | Reyes de lo perdido | Libera a 2 Reyes Eco (Tierras Rotas, anillo 1) |
| 26 | IV | Luces en el agua | Pesca 5 peces en la fuente de la Plaza |
| 27 | IV | Lo que no se olvida | Habla con tu mentor sobre el perdón |
| 28 | IV | Maestría | Alcanza 40.000 de Poder (rango Maestro) |
| 29 | IV | El Festival del Origen | Queda en el Top 3 del torneo (Festival del Origen) |
| 30 | IV | Un nombre nuevo | Habla con Vant después del Festival |
| 31 | Epílogo | La página que falta | Habla con el Oráculo Nima (Plaza) |
| 32 | Epílogo | Voces que se apagan | Termina 2 Crónicas de Ánima |
| 33 | Epílogo | El Eco que dice tu nombre | Saca 3 cofres del Bosque de la Niebla |
| 34 | Epílogo | Un taller lleno | Visita a Dax en las Tierras Rotas |
| 35 | Epílogo | El peso de una historia | Alcanza el nivel 80 de tu Ruta |
| 36 | Epílogo | El primer Anfitrión | Pregúntale a Vant quién hubo antes que él (Coliseo) |
| 37 | Epílogo | El Sin Nombre | Gana el torneo y enfrenta al Sin Nombre |
| 38 | Epílogo | La centésima página | Alcanza el nivel 100 de tu Ruta |
| 39 | Epílogo | Epílogo: Ánima libre | Juego libre: sigue mejorando, el torneo continúa |

**Final del Acto III (decisión):** *Compartir* el Brazalete del Origen (título «Corazón de Ánima», todos los rivales se fortalecen) o *Coronarse* (brazalete Origen, título «Nuevo Anfitrión»). El Acto IV cambia sus diálogos según la decisión.

### 4.1 Misiones secundarias
| Misión | Quién | Premio especial |
|---|---|---|
| El gato de Pip | Pip | Mascota Bigotes Jr. |
| Disciplina | Maestra Ren | — |
| Pedido urgente | Don Tobías | — |
| Patrulla del anillo 2 | Kira | — |
| Leyendas del Coliseo | El Heraldo | — |
| Herramientas para Dax | Dax | — |
| El espejo del agua | Oráculo Nima | Título «Alma Serena» |
| El Alfa de Ceniza | Kira | — |
| La primera cosecha | Abuela Rosa | Mascota Zorrito del Valle |
| Lo que guarda la niebla | Guardabosques Elio | Mascota Luciérnaga |

### 4.2 Códice del Origen (fragmentos)
1. **El reparto**
2. **La primera competencia**
3. **El oro y la magia**
4. **Los Ecos**
5. **El niño sin luz**
6. **La regla del cien**
7. **Lo que no se cuenta**

## 5. Sistemas
### 5.1 Elementos y afinidades
| Elemento | Poder especial | Fuerte contra | Desbloqueo |
|---|---|---|---|
| 🔥 Fuego | Puño Ígneo | Viento | Inicial |
| 💧 Agua | Marea Viva | Fuego | Inicial |
| ⚡ Rayo | Destello | Agua | Inicial |
| ⛰️ Tierra | Muralla | Rayo | Inicial |
| 🌀 Viento | Ciclón | Tierra | Inicial |
| 🌑 Sombra | Eclipse | Luz | Historia (act2) |
| ✨ Luz | Aurora | Sombra | Historia (act3) |

Daño ×1,25 si eres fuerte contra el rival, ×0,8 si eres débil.

### 5.2 Brazaletes, rangos y ligas
- Calidades: Bronce ×1 · Plata ×1.4 · Oro ×2 · Mítico ×3 · Origen ×4.5. Forjar uno nuevo cuesta 800 oro y 10 chispas; la maestría del brazalete sube al derrotar enemigos.
- Rangos: Novato (0) · Aprendiz (60) · Luchador (300) · Guerrero (1500) · Élite (8000) · Maestro (40K) · Campeón (200K) · Leyenda (1M).
| Liga | Poder mínimo | Rivales | Premios | Título del campeón |
|---|---|---|---|---|
| 🥉 Liga de Bronce | 120 | ×1 | ×1 oro · ×1 gemas | Campeón del Eclipse |
| 🥈 Liga de Plata | 1500 | ×1.1 | ×2.5 oro · ×1.5 gemas | Campeón de Plata |
| 🥇 Liga de Oro | 8000 | ×1.2 | ×6 oro · ×2 gemas | Campeón de Oro |
| 👑 Liga de Leyendas | 40K | ×1.3 | ×15 oro · ×3 gemas | Leyenda del Eclipse |

### 5.3 Torneo Mundial
1. **La Noche** (75+ s según liga): 100 participantes a oscuras; tu linterna y la de tus aliados te protegen de las Sombras. Pasan 32.
2. **El Cerco** (60 s): el anillo se cierra; pasan 16.
3. **Duelos** 1 contra 1 hasta la final; en el Acto III la final es contra Vant.
- Pérdida por puesto (rangos por tramo), primer torneo con tope, el campeón no pierde, abandonar aplica el peor puesto que tenías.

### 5.4 Economía
- Monedas: **oro** (se gana jugando), **chispas ✧** (enemigos y cofres; forja), **gemas ◆** (logros, misiones, diarias; en Roblox también se compran).
- Negocios de Forja: Puesto de Pan, Herrería, Taller de Runas, Mercado, Banco Arcano, Academia. Producción con hitos de nivel y caja con tope sin conexión.
- Tienda de gemas: Brazalete de Plata (150 ◆), Brazalete de Oro (400 ◆), Aura de Tinta (40 ◆), Capa del Eclipse (60 ◆), Caja fuerte +1 h (30 ◆). **Sin cajas aleatorias pagadas.**

### 5.5 Vida en Ánima
- **Clanes:** Clan Llama Roja, Clan Viento Verde, Clan Marea Azul — semanas cooperativas, todos reciben premio.
- **Eventos semanales:** Semana del Dojo (Entrenar rinde +25%.) · Feria de la Forja (Tu negocio produce +25% de oro.) · Luna de los Ecos (Derrotar enemigos da +25% de poder y chispas dobles.) · Semana de la Amistad (La amistad crece el doble y los puntos de clan valen doble.).
- **Casa (Villa Serena):** Planta feliz, Cama mullida, Lámpara cálida, Mesa de té, Alfombra de cómic, Estante de trofeos, Sofá para amigos, Acuario. **Mascotas:** Bigotes Jr., Zorrito del Valle, Luciérnaga (se ganan con secundarias, no se compran).
- **Estilos marciales:** Estilo Tigre: Golpes pesados: el tercer golpe del combo hace ×2.2 (normal ×1.7). · Estilo Grulla: Golpes veloces: 12% menos de espera entre golpes y +5% de crítico. · Estilo Dragón: El aura fluye: +50% de aura por golpe y poder especial +10%.
- **Pesca:** Pez Linterna, Carpa de Tinta, Trucha Arcoíris, Pez Brazalete, Anguila Rayo, Koi del Eclipse, Pez Fantasma, Leviatán Bebé. **Cocina**, **logros** (30), **misiones diarias** (3 al día) y **amistad** con los 99 jugadores-bot.

## 6. Ética y bienestar (no negociables)
- Sin cajas de botín pagadas, sin «gacha», sin presión de tiempo para pagar, sin castigo por no entrar un día.
- Lo comprado nunca se pierde (los brazaletes de pago no se pierden en el torneo).
- Chat rápido con frases fijas y gestos: no hay texto libre entre jugadores (protección infantil). Nombres filtrados.
- Accesibilidad: texto grande, modo calma (sin destellos), vibración opcional, controles táctiles y teclado.
- Ánima añade: dificultad Relajado/Normal/Desafío, recordatorio de pausa cada 45 min con resumen de la sesión.

## 7. Estética
- **Revista de cómic** inspirada en «Evolución Musical» (EMSAY) del autor: bandas, papel crema, tinta negra, tramas de puntos, tipografía condensada en mayúsculas, viñetas, onomatopeyas.
- Paleta Original: tinta #0b0b0f, papel #f2e8d5, rojo #e0262f, mostaza #f0b429, petróleo #0f5c66 y acentos neón. **Ánima:** tinta azul noche #0a0b14, violeta #7b2cff, menta #2de2c4.
- Render 2.5D en Canvas con contorno de cómic, luz de linterna en una sola pasada, música y efectos sintetizados (sin archivos de audio).

## 8. Tecnología
- **Un solo núcleo de reglas** (`src/core.js`, sin DOM) usado por el juego, el simulador, el bot y la generación de datos para Roblox.
- **Juego web:** `src/game.js` (motor, mapas, combate, torneo) + `src/ui.js` (interfaz) + `src/style.css` → un solo HTML offline por edición (`tools/build.js`), PWA con service worker y CSP por hash.
- **Crónicas de Ánima (v0.10):** historia procedural de 3 capítulos armada con fragmentos escritos a mano (6 hilos, 6 temporadas narrativas, rival que recuerda, Anales con tu nombre) y armario de 74 cosméticos que nunca dan poder. Detalle: `docs/HISTORIA-VIVA.md`; estilo: `docs/ESTILO.md`; reparto entre IA: `docs/PLAN-UNICO.md`.
- **Vista 3D (v0.9; completa en 0.11):** `src/3d/juego3d.js`, un motor WebGL 1 propio y sin librerías (tonos de cómic + contorno de tinta), sobre el MISMO `core.js` y la MISMA partida. Desde la 0.11 trae las 8 zonas, la historia con diálogos, las Crónicas, el Armario visible, el Torneo completo, la pesca, la cocina y funciona sin conexión. El mundo 3D se describe una sola vez en `src/mundo3d.js` (2489 piezas, 26 estaciones) y se traduce a Roblox (`Mundo.luau` + `ConstruirMundo`). Detalle: `docs/3D-Y-ROBLOX.md`.
- **Roblox:** `roblox/` (Rojo). `Reglas.luau` es la traducción del núcleo; `Datos.luau` y `Golden.luau` se generan desde JS; 3745 casos verifican que Luau = JS.
- **Calidad:** verificador estático, simulador (120 partidas), bot de navegador (todas las zonas y modos, sin conexión, celular modesto con CPU 4× más lenta), verificación del sitio publicado.
- **Android:** Capacitor 6, dos apps con firmas distintas.

## 9. Ediciones
|  | Original | Ánima |
|---|---|---|
| Nombre | Brazaletes del Poder | Brazalete del Poder: Ánima |
| Versión | 1.0.1 | 2.0.1 (reglas 1.0.1) |
| Web | https://juanfeliperico369-stack.github.io/RobloxPower/ | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ |
| Android | com.juanfeliperico.brazaletes | com.juanfeliperico.brazalete.anima |
| Firma | Llave «bdp-original» | Llave «bdp-anima» |
| Partida | Mismo formato (se puede exportar/importar entre ediciones) | Ídem; además «Traer de la Original» |
| Vista 3D (beta) | https://juanfeliperico369-stack.github.io/RobloxPower/3d/ | https://juanfeliperico369-stack.github.io/RobloxPower/anima/3d/ |
| Diferencias | La idea del autor tal cual | Dificultad, zonas guiadas por la historia, viñetas por acto, pausas saludables, otra identidad visual |

### 9.1 El mundo en 3D (de `src/mundo3d.js`, el mismo en la web y en Roblox)
| Estación | Zona | Qué hace | Regla que usa |
|---|---|---|---|
| pip | Plaza Ágora | Pip: «¡Hola! Si te pierdes, sigue el rombo amarillo: siempre apunta a tu misión.» | texto · stepObj/ev(talk) |
| nima | Plaza Ágora | Oráculo Nima: «El poder no define tu valor. Lo que haces con él, sí.» | texto · stepObj/ev(talk) |
| sol | Plaza Ágora | Capitana Sol: «Elige tu clan; la meta de la semana es de todos.» | texto · stepObj/ev(talk) |
| fuente | Plaza Ágora | Fuente del Ágora: aquí se pesca. Lanza en lo verde para sacar peces más raros. | fishRoll · fishCatch |
| saco | Dojo de la Cumbre | Saco de arena: pega a tiempo para ganar Fuerza. | train(saco) |
| kata | Dojo de la Cumbre | Postes de kata: precisión para ganar Técnica. | train(kata) |
| cascada | Dojo de la Cumbre | Cascada Serena: respira en calma para ganar Espíritu y recuperar energía. | train(medita) |
| ren | Dojo de la Cumbre | Maestra Ren: «La fuerza sin ritmo se pierde. Entrena con el compás.» | texto · stepObj/ev(talk) |
| mesa | Ciudad Forja | Mesa del tycoon: toca para ganar oro; compra edificios que producen aunque no juegues. | tapOro + buyB |
| horno | Ciudad Forja | El horno de la Forja: repite las recetas y gana oro y energía. | cookRound |
| yunque | Ciudad Forja | El yunque: cada golpe da oro. | tapOro · ev(anvil) |
| tobias | Ciudad Forja | Don Tobías: «Cada edificio trabaja por ti. El oro llega también mientras duermes.» | texto · stepObj/ev(talk) |
| vant | Coliseo del Eclipse | Vant: «Cien entran. Uno gana. Todos aprenden lo que valen.» | texto · stepObj/ev(talk) |
| heraldo | Coliseo del Eclipse | El Heraldo: el Torneo Mundial. La Noche, El Cerco y los duelos: cien entran, uno gana. | makeField · nightOrder · aliveAt · duelP · rankLoss · applyTour |
| kira | Tierras Rotas | Kira: «Si te tumban, te levantas. Así se aprende aquí.» | texto · stepObj/ev(talk) |
| dax | Tierras Rotas | Dax: «Hace un mes yo estaba en el Top 10. Hoy aprendo de nuevo.» | texto · stepObj/ev(talk) |
| anillo | Tierras Rotas | Tierras Rotas: los Ecos atacan. Pelea para ganar poder, oro y chispas. | combat · foeStats · killReward |
| casa | Villa Serena | Villa Serena: tu casa. Muebles, tu aspecto y tu mascota. | furnBuy · setLook · setPet · comfort |
| gato | Plaza Ágora | Un maullido detrás de los arbustos… | ev(find) · sideReady |
| huerto | Huertos del Valle | Huertos del Valle: riega tocando y cosecha lo maduro. El Espíritu hace crecer más rápido. | farmWater · farmHarvest · farmBuy |
| rosa | Huertos del Valle | Abuela Rosa: «La tierra no tiene prisa. Riega, espera y comparte la cosecha.» | texto · stepObj/ev(talk) |
| bosque | Bosque de la Niebla | Bosque de la Niebla: los cofres solo son tuyos si sales con vida. Si una Sombra te toca, se te cae la bolsa. | foeStats(sombra) · bankBag |
| cofre0 | Bosque de la Niebla | Cofre de la niebla | chestLoot |
| cofre1 | Bosque de la Niebla | Cofre de la niebla | chestLoot |
| cofre2 | Bosque de la Niebla | Cofre de la niebla | chestLoot |
| elio | Bosque de la Niebla | Guardabosques Elio: «El miedo avisa, pero no manda. Sal con vida y la bolsa será tuya.» | texto · stepObj/ev(talk) |

## 10. Hoja de ruta
Ver `docs/MERCADO-Y-LANZAMIENTO.md` (futuro, mercado y lanzamiento), `docs/RELEVO.md` (estado y próximos pasos) y `docs/GUIA.md` (manual técnico).
