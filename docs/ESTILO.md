# ESTILO ARTÍSTICO Y TÉCNICO · «Tinta Viva» (v0.10.0)

> Propuesta de estilo único para las tres caras del juego (2D, 3D propio y Roblox). Nace de los documentos del autor y los evoluciona; **nunca los copia**:
> - la revista EMSAY / «Evolución Musical»: bloques de color, titulares condensados, kicker en itálica, tiras de película;
> - el neón de Doc Element.
>
> De otros juegos y cómics se toman **principios**, nunca imágenes, personajes ni recursos.

> **1.0.0:** el estilo ahora **cambia**: cada acto imprime el mundo distinto (papel rojo, negro, dorado, azul, menta) y hay siete tintas para elegir. La página oficial usa las mismas reglas: un bloque de color por sección, trama de rayos y viñetas torcidas.

> **1.0.0, gráficos nuevos:** todo el arte se rehízo en las tres caras y se añadió el **estilo píxel** (Ajustes → 👾). Un mismo personaje se define una sola vez en `src/moda.js` (seis peinados, ocho trajes y los NPC) y lo dibujan el 2D, el 3D y Roblox. Detalle en §7.

## 1. La idea en una frase
**Un cómic de tinta que se mueve:**
- papel cálido y tinta negra gruesa;
- color plano en bloques;
- un solo acento neón (rojo);
- movimiento con golpe, como las viñetas de acción.

## 2. Reglas de arte (las 8 que no se rompen)
1. **Contorno de tinta siempre.**
   - 2D: trazo de 2 px.
   - 3D propio: casco invertido negro de ~0,06 u (`juego3d.js`).
   - Roblox: un `Highlight` por zona, con `OutlineColor` de tinta.
2. **Sombreado plano en 3 bandas** (luz, medio, sombra), sin degradados suaves. 3D: toon en 3 escalones; Roblox: `Lighting` con contraste alto y `ColorCorrection`.
3. **Paleta fija** (tokens en `src/style.css :root` y `PAL` en `src/mundo3d.js`): tinta `#0b0b0f`, papel `#f2e8d5`, rojo `#e0262f`, mostaza `#f0b429`, teal `#0f5c66`, más los neones (`#39c8ff`, `#a42cff`, `#ff2fb3`, `#2dffb3`).
   - Cada elemento tiene su color (`EL[x].c`).
   - Prohibido inventar colores fuera de la paleta sin anotarlos aquí.
4. **Trama de puntos (halftone)** solo en fondos y papel (`--dots`), nunca sobre la cara de un personaje.
5. **Siluetas que se leen a 40 px.** Personajes de cabeza grande, cuerpo redondeado y manos claras: cada uno se reconoce por el peinado y el corte de la ropa, no solo por el color. Sin parecerse a ninguna marca.
6. **Viñetas para la historia:**
   - la historia se cuenta en paneles de papel con borde de tinta y sombra dura (`.cronfilm`, `.vin`);
   - los diálogos llevan retrato con fondo del color del personaje.
7. **Onomatopeyas y estallidos** (¡PAM!, ¡ZAS!) solo en golpes y logros, con hit-stop corto. El **modo calma** los apaga.
8. **Un acento por pantalla:** el neón marca lo importante (botón principal, brazalete, misión). Si todo brilla, nada brilla.

## 3. Tipografía y textos
- **Titulares:** «Titulos», letra de rótulo pintado (Londrina Solid; en ruso Yanone Kaffeesatz, en japonés Reggae One, en chino ZCOOL KuaiLe).
- **Cuerpo:** «Cuerpo», letra de marcador (Shantell Sans).
- **Iconos:** «Iconos» (Noto Emoji de una sola tinta) en lugar de los emojis del sistema: se ven igual en todos los teléfonos.
- Todas son OFL 1.1, recortadas y renombradas por `tools/fuentes.py`; créditos en `src/fonts/LICENCIAS.txt`. Si se añaden textos en ja/zh o emojis nuevos, volver a correr ese programa.
- **Datos:** monoespaciada en las tiras de película.
- Español de Colombia, para todo público. Frases cortas: una idea por línea de diálogo.

## 4. Reglas técnicas
| Tema | Regla |
|---|---|
| Un solo HTML | Sin librerías ni red; CSP con hash por script; `connect-src 'none'` en 3D |
| Rendimiento | 2D: 60 fps en gama media y ≥ 30 fps con CPU 4× (`QUAL` y calidad baja automática). 2D: cada pose se dibuja una vez y se guarda como estampa; el suelo visible también (`pintaSuelo`). 3D: mallas por zona; si baja de 40 fps, la calidad baja sola |
| Táctil | Objetivos ≥ 44 px; joystick a la izquierda y acciones a la derecha; probado a 412 × 860 |
| Accesibilidad | Texto grande, modo calma (sin destellos ni sacudidas), contraste AA en paneles y nada que dependa solo del color |
| Partida | Una sola regla de verdad: `src/core.js`. Todo lo que llega de fuera pasa por `migrate`. Roblox usa `Reglas.luau`, idéntico y probado con casos de oro |
| Texto procedural | La partida guarda índices, nunca texto libre; el texto se arma con fragmentos escritos a mano (`HILOS`) |

## 5. Cómo se ve en cada cara
| | 2D (HTML) | 3D propio (WebGL) | Roblox |
|---|---|---|---|
| Contorno | Trazo de 2 px | Casco invertido | `Highlight` por zona (máx. 31) |
| Sombra | Plano de cel | Toon de 3 bandas | `Lighting` con `ShadowSoftness` baja y `ColorCorrection` |
| Papel | `--pap` y `--dots` | Cielo crema y niebla cálida | `Atmosphere` cálida |
| Interfaz | Paneles de papel con sombra dura | La misma del 2D (HTML encima) | `ScreenGui` con `UIStroke` de 3 px negro, esquinas rectas, fuente condensada (`GothamBlack` o la que más se parezca) y botones de bloque con sombra desplazada |
| Cosméticos | Capa, aura de partículas y rastro (`visColor`) | Mismo color en la estela (F2) | `Trail`, `ParticleEmitter` y accesorio de capa con el color de `COSM` |

## 6. Lo que ya se aplicó en la 0.10.0
- Anales y Crónicas en **viñetas de papel entintado**: trama, sombra dura y una leve inclinación que se quita en modo calma (`.cronfilm`).
- **Armario** con tu personaje llevando cada prenda (`probador` en `src/ruta.js`). Las capas, auras y rastros se dibujan con el color de su temporada.
- La guía de estilo de la interfaz de Roblox para Claude B, en la tabla de arriba.

## 7. Gráficos 1.0.0: dónde está cada cosa
| Cara | Archivo | Qué hace |
|---|---|---|
| Aspecto común | `src/moda.js` | Peinados (`PEI`), trajes (`TRAJE`) y los personajes de la historia (`NPCL`) |
| 2D cómic | `src/arte2d.js` | Personajes, enemigos, mascotas, sombreros, máscaras, edificios, muros, suelos y objetos, con trazos propios |
| 2D píxel | `src/arte2d.js` (`PX`, `reduce`) | La misma estampa se dibuja 4 veces más grande y cada píxel toma el color que más se repite; la tinta pesa más. El suelo usa 16 niveles con tramado. Los textos quedan nítidos |
| 3D | `src/3d/malla3d.js` | Generadores de mallas (torno, tubo, bisel, roca, hoja…), materiales dibujados por fórmula, sombras y personajes de 10 piezas articuladas |
| Mundo 3D | `src/mundo3d.js` | 2.743 piezas de 13 formas; Roblox levanta el mismo mundo, menos el pasto suelto |
| Roblox | `roblox/src/shared/Figuras.luau` | Los mismos personajes, los 8 enemigos y el gato, hechos con piezas |

Reglas al añadir arte: usar los colores de la paleta; pasar por `guarda`/`estampa` lo que no se mueva; mirar el resultado en cómic **y** en píxel.

## 8. El oficio: lo que hace que no parezca de plantilla (1.1.0)
La idea es una sola: **rótulo popular pintado a mano y tejido**, como los zócalos de las casas de pueblo y los brazaletes de hilo.

| Pieza | Dónde | Regla |
|---|---|---|
| Zócalos | `src/oficio.css` (`--zo1` a `--zo5`), `zocalo2` en `arte2d.js` | Cinco dibujos propios. Cada acto de la historia trae el suyo a los menús; cada casa tiene el suyo en la fachada (2D, 3D y Roblox) |
| Brazalete tejido | `aroTejido` en `arte2d.js` | Es el halo de la portada y el emblema de las capas |
| Costuras | `greca` (2D), `grecaA` (3D) | Zigzag o rombos en capas, togas, delantales y chaquetas |
| Tinta de pincel | `realza` | La línea engorda abajo a la derecha: la luz viene de arriba a la izquierda |
| Rayitas de plumilla | `trama` y `--dots` | Sustituyen los puntos de imprenta. En píxel no se usan |
| Señas de la cara | `s` en `MODA.NPCL`, `senas` | Cicatriz, pecas, gafas, bigote, diente, curita… Cada personaje de la historia tiene las suyas, y los demás jugadores también |
| Botones | `src/oficio.css` | Tabla pintada: filete claro, canto grueso abajo y esquinas cortadas a mano, distintas en pares e impares |

**No volver a usar:** rayos de sol de fondo, tramas de puntos, letras muy separadas encima de los títulos, cajas con sombra dura en diagonal, emojis de colores del sistema ni Georgia en itálica.

## 9. Taller de luz (2.0.0): cómo se añadió realismo sin perder la tinta
Regla: **la luz se simula, pero se pinta por franjas planas**. El contorno de tinta y la paleta mandan siempre. Todo vive en `src/3d/luz3d.js`, sin librerías ni imágenes: se calcula al abrir.

| Recurso pedido | Cómo está hecho |
|---|---|
| Ruido y geometría procedural | Una textura de ruido propia alimenta materiales, nubes, agua y niebla. El mundo ya salía de fórmulas (`mundo3d.js`) |
| Texturas PBR: normales, rugosidad, oclusión | Un atlas de 16 materiales con relieve, rugosidad y hueco; el brillo sale como mancha de tinta, no como plástico |
| Oclusión ambiental | Del material y de pantalla (SSAO), teñida de morado, nunca negra |
| Cielo HDRI y panorámico, dispersión atmosférica, nubes volumétricas | Panorama calculado por franjas; montañas, estrellas, sol y luna |
| Sombras direccionales suaves | Mapa de sombras con borde filtrado, en dos tonos |
| Reflejo planar y cáusticas | El agua refleja el mundo y dibuja redes de luz |
| Dispersión subsuperficial | Piel, orejas, hojas y pétalos dejan pasar luz cálida |
| Fresnel de borde fresco | Filo azul en el contorno de personajes |
| Partículas | Pétalos, luciérnagas, chispas, hojas y polvo según la zona |
| Niebla y luz volumétrica | Haces de sol y bruma que se asienta en lo bajo |
| Día y noche | Un día dura 12 minutos; de noche encienden faroles y ventanas |
| Desenfoque de movimiento | Solo al mover la cámara; los personajes quedan nítidos. Se quita con el modo calma |
| Resplandor, etalonaje y mapeo ACES | Revelado final suave, mezclado para no lavar la paleta |

**Calidades:** Ligera (dibujo directo), Media y Alta, en Menú → Ajustes. «Automática» mide el equipo y baja sola. Recuerda lo que aguantó; tocar «Automática» otra vez vuelve a medir. Sin tarjeta gráfica se queda en Ligera.
**Roblox:** usa sus propias luces: día y noche con el mismo reloj, faroles, nubes, rayos de sol, enfoque lejano y sombras suaves. Roblox no permite programas de luz propios, así que no hay reflejos planares ni cáusticas allí.

## 10. El Brazalete y La Tira (2.1.0)
- **Los controles son un objeto del mundo**, no una fila de botones: tejido, gema y cuentas. El tejido encendido es el aura; el color sale del elemento.
- **Una gema, tres gestos** (tocar, mantener, deslizar). Lo que casi nunca se usa va lejos del pulgar.
- **La Tira se dibuja como un cómic:** viñetas, medianil claro, trama de puntos y fondo de rayos para el jefe. Mismo dibujo en la ventanita, el menú y el aviso.
- **Bichos de tinta:** un signo de puntuación, dos ojos y dos patas. Nada más.
