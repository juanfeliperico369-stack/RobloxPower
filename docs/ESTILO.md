# ESTILO ARTÍSTICO Y TÉCNICO · «Tinta Viva» (v0.10.0)

> Propuesta de estilo único para las tres caras del juego (2D, 3D propio y Roblox). Nace de los documentos del autor y los evoluciona; **nunca los copia**:
> - la revista EMSAY / «Evolución Musical»: bloques de color, titulares condensados, kicker en itálica, tiras de película;
> - el neón de Doc Element.
>
> De otros juegos y cómics se toman **principios**, nunca imágenes, personajes ni recursos.

> **1.0.0:** el estilo ahora **cambia**: cada acto imprime el mundo distinto (papel rojo, negro, dorado, azul, menta) y hay siete tintas para elegir. La página oficial usa las mismas reglas: un bloque de color por sección, trama de rayos y viñetas torcidas.

## 1. La idea en una frase
**Un cómic de tinta que se mueve:**
- papel cálido y tinta negra gruesa;
- color plano en bloques;
- un solo acento neón por edición (rojo en la Original, morado en Ánima);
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
5. **Formas de bloque:** avatares y edificios con siluetas que se leen a 40 px. Los personajes siguen el estilo de bloques genérico, sin parecerse a ninguna marca.
6. **Viñetas para la historia:**
   - la historia se cuenta en paneles de papel con borde de tinta y sombra dura (`.cronfilm`, `.vin`);
   - los diálogos llevan retrato con fondo del color del personaje.
7. **Onomatopeyas y estallidos** (¡PAM!, ¡ZAS!) solo en golpes y logros, con hit-stop corto. El **modo calma** los apaga.
8. **Un acento por pantalla:** el neón de la edición marca lo importante (botón principal, brazalete, misión). Si todo brilla, nada brilla.

## 3. Tipografía y textos
- **Titulares:** «Titulos» (TeX Gyre Heros Condensed Bold, GUST), en mayúsculas, condensados y enormes.
- **Cuerpo:** «Cuerpo» (Inter, OFL).
- **Kicker:** serif itálica (Georgia).
- **Datos:** monoespaciada en las tiras de película.
- Español de Colombia, para todo público. Frases cortas: una idea por línea de diálogo.

## 4. Reglas técnicas
| Tema | Regla |
|---|---|
| Un solo HTML | Sin librerías ni red; CSP con hash por script; `connect-src 'none'` en 3D |
| Rendimiento | 2D: 60 fps en gama media y ≥ 30 fps con CPU 4× (`QUAL` y calidad baja automática). 3D: mundo estático en 1 VBO y ≤ 120 dibujos por cuadro |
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
- **Armario** con la muestra de color de cada cosmético. Las capas, auras y rastros se dibujan con el color de su temporada.
- La guía de estilo de la interfaz de Roblox para Claude B, en la tabla de arriba.
