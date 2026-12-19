# 3D propio y Roblox · qué se puede «copiar y pegar» y qué no

> Respuesta a la pregunta del autor (19-dic-2026): *¿podemos pasar el juego a 3D sin Roblox, con nuestro propio motor, y después llevarlo a Roblox sin depender de sus gráficos, casi copiando y pegando, con estilo propio y sin verse genérico?*
> Respuesta corta: **sí en la lógica y en el mundo, no en el dibujo.** Desde la v0.9 eso ya no es teoría: hay un 3D jugable y el mismo mundo se levanta en Roblox.

## 1. Lo que se hizo en la v0.9 (Original 0.9.0 · Ánima 1.1.0)
| Pieza | Archivo | Qué es |
|---|---|---|
| **Mundo único** | `src/mundo3d.js` | Una sola descripción del mundo 3D: zonas, 219 piezas (cajas, cilindros y conos), 10 estaciones, lotes del negocio e inicio por origen. No depende de ningún motor. |
| **Vista 3D web** | `src/3d/juego3d.js` → `dist/3d/`, `dist/anima/3d/` | Motor 3D propio en WebGL 1, **sin librerías**: sombreado de cómic en 3 tonos, contorno de tinta (casco invertido), bruma de papel y trama de puntos. Una sola cámara que se acerca hasta casi tercera persona, joystick táctil y teclado. |
| **Mismas reglas** | `src/core.js` | El 3D llama a `train`, `tapOro`, `buyB`, `combat`, `foeStats`, `killReward`, `tick` y `offline`, las mismas funciones del 2D. No se copió ni una fórmula. |
| **Misma partida** | `localStorage` de cada edición | El 3D abre tu personaje del 2D y guarda con `serialize`, que pasa `migrate()` sin cambios. Lo que ganas en 3D vale en 2D. Sin partida, entra en «modo visita» y no escribe nada. |
| **Mismo mundo en Roblox** | `roblox/src/shared/Mundo.luau` (generado) + `roblox/src/server/ConstruirMundo.server.luau` | `tools/gen-roblox.js` traduce `mundo3d.js` a Luau y verifica que se relee idéntico. ConstruirMundo levanta las piezas, los contornos, la luz y las estaciones (`ProximityPrompt`), y `Servidor.server.luau` aplica las reglas cuando se activan. |
| **Pruebas** | `tools/bot3d.js`, `tools/check.js`, `sh tools/roblox-test.sh` | 19 comprobaciones por edición (20 en Ánima, con el bloqueo de zonas): dibuja, camina, entrena, medita, gana oro, construye, pelea, habla, guarda y el 2D abre la misma partida. CSP por hash. En Luau, 3745/3745 casos iguales a JS y análisis sin errores. |

Medido: ≈36–50 fps con la CPU 4× más lenta y **sin GPU** (render por software), así que en un celular con GPU real va sobrado. Pesa 116 KB, frente a los 363 KB del 2D (sin fuentes incrustadas).

## 2. Qué se copia tal cual y qué se rehace
| Capa | ¿Se copia? | Cómo |
|---|---|---|
| Reglas (poder, economía, historia, torneo, guardado) | **Sí** | Web y APK: `core.js` sin cambios. Roblox: `Reglas.luau`, traducido una vez y verificado con 3745 casos. |
| Datos (historia, enemigos, edificios…) | **Sí, automático** | `Datos.luau` se genera desde `core.js`. |
| **Mundo 3D** (dónde está cada cosa, tamaños, colores, estaciones) | **Sí, automático (nuevo)** | `Mundo.luau` se genera desde `mundo3d.js`. Cambias el mundo en un solo lugar y cambian las dos versiones. |
| Dibujo (render) | **No** | Roblox no ejecuta JavaScript ni WebGL; su motor dibuja con piezas, mallas y luces propias. Lo que se comparte es **la intención**: la paleta, el contorno de tinta, la luz de tarde y las formas. |
| Física, cámara y controles | **No** | Roblox trae los suyos (humanoide, cámara, móvil y consola). En la web los hicimos nosotros. |
| Interfaz | **No** | En Roblox se hace con `ScreenGui`, con las mismas tipografías y colores. |
| Combate en tiempo real | **Parcial** | Las fórmulas se comparten. Los golpes (*hitboxes*) los decide el servidor de Roblox. |

**Conclusión:** «copiar y pegar» funciona para todo lo que **no se ve** (reglas, datos y mapa). Lo que **se ve** se reconstruye una vez por plataforma, pero ya no a ciegas: sale de los mismos datos y de la misma guía de estilo, así que las versiones siguen siendo el mismo juego.

## 3. ¿Roblox sin verse genérico? Sí
El aspecto «genérico» de Roblox viene de sus materiales de fábrica (plástico con textura, *studs*), la luz por defecto y los avatares sin estilo. ConstruirMundo ya lo cambia:
- **paleta de la marca** en cada pieza y plástico liso, sin texturas de fábrica;
- **contorno de tinta** con `Highlight`, uno por zona, porque Roblox dibuja como máximo 31 a la vez;
- **luz de tarde** (`ClockTime` 16.6), bruma de papel (`Atmosphere`) y corrección de color de cómic (`ColorCorrectionEffect`, `Bloom`);
- **techos escalonados** propios en lugar de mallas compradas.

Falta en Studio:
- **mallas propias** (Blender → MeshPart) para los personajes y los edificios;
- la interfaz con la tipografía del juego;
- partículas de los 7 elementos;
- **avatar R15** (lo exige el bono de DevEx de 2026).

## 4. Riesgos y límites honestos
- El 3D web es una **beta**: hoy cubre Plaza, Dojo, Forja, Coliseo (solo el Heraldo), Tierras Rotas (Ecos) y Villa (solo la casa). El Torneo, el Bosque, los Huertos, la pesca, la forja de brazaletes y los paneles siguen en el 2D, al que lleva el botón «2D».
- En la web, el 3D aún **no funciona sin conexión** (el service worker solo guarda la página 2D). En la APK sí funciona, porque va dentro.
- En Ánima, el 3D aplica el mismo bloqueo de zonas por historia que el 2D (`zonaAbierta`, comprobado por el bot).
- ConstruirMundo **no se ha probado dentro de Roblox Studio**: en este entorno no hay Studio. Pasa `luau-analyze` y usa solo APIs documentadas. Al conectar con Rojo debe imprimir `🌍 Mundo 3D construido: 219 piezas, 10 estaciones`.

## 5. Siguientes pasos (en orden)
1. Abrir en Studio con Rojo y comprobar ConstruirMundo (5 min). Corregir giros o escalas si algo se ve raro.
2. 3D web: el Torneo (la Noche con la linterna en 3D), el Bosque y los Huertos. Añadir las zonas que faltan a `mundo3d.js`; Roblox las recibe solas.
3. Edificios del negocio que crecen en Roblox (como ya pasa en la web), Ecos con combate en el servidor.
4. Medir en la beta la retención del 2D frente al 3D. Es lo que decide si el escenario `base_3d` del mercado es real.
5. Opcional: llevar el render 3D al motor Motor City 6 del autor, si se quiere una sola base para todos los juegos; `mundo3d.js` sirve igual.
