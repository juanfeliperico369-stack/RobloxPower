# DISEÑO VIVO · historia, mundo procedural, cosméticos, enganches y estilo (20-dic-2026)

> Pedido del autor (20-dic): terminar la historia, un mundo que se juega y crea historia no escrita sin perder calidad, elegir los cosméticos de pago en Roblox y los enganches, recopilar su propuesta principal y proponer un estilo artístico y técnico. Estado de cada punto en `PLAN-UNICO.md`.

## 1. La propuesta principal del autor (recopilada)
Un **RPG de acción con estética de cómic y anime crudo** donde los **brazaletes** dan el poder. El poder se entrena (Dojo, clicker con ritmo), se convierte en **magia y dinero** (tycoon de Ciudad Forja y Huertos), se pone a prueba farmeando rivales (Tierras Rotas) y se arriesga en el **Torneo Mundial de 100**, de terror y supervivencia, donde **pierdes el % de poder igual a tu puesto** (pero nunca tus brazaletes). Hay lugares de paz y roleplay (Plaza, Villa), una **historia seria que madura** con un villano trágico (Vant), orígenes que cambian dónde empiezas, y una meta: **Roblox**, sin verse genérico.
Estado: todo está jugable en el 2D (lista de control en `GUIA.md` §9 bis); el 3D propio cubre ya 8 zonas de 8 (Torneo aún en 2D); Roblox tiene reglas idénticas y el mundo se levanta solo.

## 2. Historia: la escrita y la que se escribe sola
- **La escrita (terminada):** 4 actos y epílogo, 31 pasos, 2 finales (*compartir* / *corona*), 10 secundarias, Códice de 7 fragmentos. Cierra el arco de Vant (Acto IV: perdón ≠ olvido).
- **La que se escribe sola: Crónicas del Valle** (v0.10, `src/core.js`, pestaña «Crónicas»). Desde la misión 3 los vecinos piden encargos que se arman con piezas **escritas a mano**, no con texto al azar, para no perder calidad:
  - 10 temas (niebla, lobos, feria, fuente, herraduras, aprendiz, kata, cocina, obra, colecta) × 3 objetos × 2 títulos × 2 giros × 2 decisiones = **240 combinaciones** escritas a mano, que se multiplican por el vecino que pide y por lo que recuerda de ti;
  - **memoria:** cada decisión queda en el libro del jugador (40 capítulos) y el vecino la **recuerda** en el siguiente encargo («Todavía me acuerdo de cuando…»);
  - **lazos** (−10…12 por vecino): los vecinos con más lazo te buscan más y pagan mejor; **ánimo del valle** (receloso → tranquilo → esperanzado → unido);
  - **dilemas sin castigo:** una salida da reputación (gemas, chispas, lazo +2), la otra oro (lazo +1). Ninguna es «la mala» (público 7–25 años);
  - semilla de la partida + número de capítulo: el mismo jugador ve siempre la misma historia (reproducible, sin trampas al recargar); «Pedir otro encargo» avanza otra semilla;
  - se guarda solo con índices pequeños: el texto se reconstruye igual en web, APK y Roblox.
- **Inspiración (mecánicas, no materiales):** narrativa emergente de simuladores de colonias y RPG de crónicas (eventos que se encadenan y se recuerdan), el sistema de rivales que recuerdan tus actos de algunos juegos de acción, y los lazos con personajes de los roguelikes narrativos. Ningún nombre, texto ni arte de esos juegos entra al proyecto.
- **Siguiente (A, F2b):** Crónicas en 3D (los vecinos con «❗» sobre la cabeza), crónicas de clan (decisiones que votan los miembros en Roblox) y temas por temporada.

## 3. Cosméticos de pago en Roblox (decisión)
Principios: **nada de cajas de botín**, todo se ve antes de comprar, lo comprado no se pierde, y **el poder no se vende más allá de lo que ya pidió el autor** (brazaletes de Plata/Oro, que nunca se pierden en el torneo). Precios en Robux pensados para 7–25 años; el creador recibe ≈70 %.
| Tipo | Producto | Robux | Por qué engancha sin abusar |
|---|---|---|---|
| Game Pass | **Pase de Tinta** (aura de trazos + marco de cómic en el nombre) | 99 | identidad visual, se ve en todos lados |
| Game Pass | **Capa del Eclipse** | 149 | silueta reconocible en el Torneo |
| Game Pass | **Estudio de Viñetas** (poses y bocadillos para fotos de roleplay) | 199 | roleplay y redes sociales |
| Game Pass | **Casa grande en Villa Serena** (2.º piso + jardín) | 249 | roleplay, visitas de amigos |
| Developer Product | **Estelas elementales** (7, una por elemento) | 49 c/u | expresión del elemento favorito |
| Developer Product | **Emotes de artes marciales** (Tigre, Grulla, Dragón) | 39 c/u | celebración tras duelos |
| Developer Product | **Tintes de brazalete** (color, no poder) | 29 c/u | personalizar sin cambiar el balance |
| Developer Product | **Mascota de vitrina** (variantes de color de las mascotas que ya ganaste) | 59 | la mascota se gana ayudando; el pago solo cambia el color |
| Developer Product | Gemas (ya existentes: Brazalete de Plata 150 ◆, Oro 400 ◆) | 80–800 | lo pidió el autor; sin aleatoriedad |
| **No se vende** | poder directo, saltarse el torneo, ventaja en duelos, cajas sorpresa | — | ética y reglas de Roblox para menores |
Catálogo para Studio: `roblox/catalogo-cosmeticos.json` (los IDs se llenan al crear los productos en el Creator Dashboard).

## 4. Enganches para seguir jugando (sin presión)
| Ciclo | Enganche | Estado |
|---|---|---|
| Minuto a minuto | golpes con ritmo, oro que sube, cosechas doradas, picada en la fuente, cofres en la niebla | Hecho (2D y 3D) |
| Sesión | misión de historia + encargo de Crónicas + 3 diarias | Hecho |
| Día | diarias con gemas, ganancias sin conexión (negocio y ayudantes), caja fuerte | Hecho |
| Semana | meta de clan cooperativa, evento semanal rotativo, ligas | Hecho |
| Largo plazo | Legado del torneo, maestría de brazaletes, Códice, **libro de Crónicas**, lazos con vecinos, colecciones (peces, muebles, trofeos) | Hecho |
| Social | amigos y grupo, clan, casa para visitas, fotos con viñetas (pase) | Hecho / pase en Roblox |
| Temporada | temporadas de 6 semanas con tema y crónicas propias, sin FOMO (vuelven) | No completado (F3/F4) |
Límites sanos: pausa saludable (Ánima), sin rachas que castiguen, nada se pierde por no entrar.

## 5. Estilo artístico y técnico: «Tinta Viva»
- **Arte:** cómic impreso de los 90 con energía de anime: **contorno de tinta grueso**, **3 tonos planos** por material (luz, medio, sombra), **trama de puntos** en las sombras y bordes de la pantalla, **papel cálido** como cielo y bruma, onomatopeyas en los golpes, paleta de marca (tinta #0b0b0f, papel #f2e8d5, rojo #e0262f, mostaza #f0b429, teal #0f5c66 + neón por elemento). Formas simples y redondeadas, siluetas legibles a 412 px. Los documentos del autor inspiran la estética; nada ajeno se copia.
- **Técnica web/APK:** WebGL 1 propio sin librerías (sombreado *toon* por umbrales, casco invertido para la tinta, bruma por zona —el Bosque la cierra—), un solo HTML por vista, CSP por hash, resolución dinámica. Una sola cámara que se acerca hasta casi tercera persona.
- **Técnica Roblox:** el mismo mundo (`Mundo.luau` generado), plástico liso, `Highlight` como tinta (uno por zona), `ColorCorrection` + `Bloom` + `Atmosphere` de papel; pendiente: mallas propias en Blender con normales planas, `SurfaceAppearance` con textura de trama, UI con la tipografía del juego.
- **Llevado a cabo:** el 3D web ya aplica todo lo anterior; las zonas nuevas (Huertos, Bosque) siguen la paleta. Siguiente: viñetas de cómic al completar crónicas y onomatopeyas 3D.
