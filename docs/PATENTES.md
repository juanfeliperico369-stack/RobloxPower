# Patentes posibles · evaluación honesta

> **No es asesoría legal.** Antes de presentar nada, consulta a un abogado o agente de propiedad industrial. Esta guía resume el marco general para que la conversación con él sea rápida y barata.

## 1. Lo esencial
- En **Colombia y la Comunidad Andina** (Decisión 486, art. 15) **no se consideran invenciones**: los programas de computador «como tales», los métodos de juego, las reglas, las obras artísticas y las presentaciones de información. Por eso **el juego en sí (historia, reglas del torneo, personajes) no es patentable**; se protege con **derecho de autor**, **marca** y **secreto empresarial**.
- En **EE. UU.** el software puede patentarse solo si aporta una **mejora técnica concreta** (no una idea abstracta, criterio *Alice*). Cuesta miles de dólares, tarda años y, si se publica el código antes de presentar, se pierde la novedad en la mayoría de países (EE. UU. da 1 año de gracia; la CAN, como regla general, no da esa gracia para divulgaciones del propio inventor salvo los supuestos del art. 17 —consultar—).
- **El código de este repositorio es público desde noviembre de 2026.** Eso es «estado de la técnica»: para cualquier mecanismo ya publicado aquí, la novedad está comprometida fuera de EE. UU., y en EE. UU. quedaría el plazo de gracia de 12 meses desde la primera divulgación.

## 2. Candidatos técnicos (los únicos con alguna posibilidad)
| # | Mecanismo | Dónde está | Por qué podría ser técnico | Opinión |
|---|---|---|---|---|
| 1 | **Verificación de paridad entre motores**: un núcleo de reglas único genera automáticamente datos y «casos de oro» para su traducción a otro lenguaje (Luau) y comprueba miles de casos para garantizar resultados idénticos en web y Roblox | `tools/gen-roblox.js`, `roblox/src/server/PruebasNucleo.luau` | Mejora la fiabilidad de software multiplataforma | Débil: las pruebas «golden» son conocidas |
| 2 | **Oscuridad con linterna en una sola pasada** sobre Canvas 2D para móviles modestos (múltiples fuentes de luz recortadas en una capa) | `src/game.js` (Noche/Bosque) | Rendimiento gráfico medible (60 fps con CPU 4× más lenta) | Débil-media |
| 3 | **Gobernador de calidad adaptativo**: baja efectos y luego resolución dinámica según los fps reales | `src/ui.js` (`governor`) | Uso eficiente de hardware | Débil: hay técnicas similares |
| 4 | **Validación endurecida de partidas portables** entre web, APK y Roblox con el mismo formato | `src/core.js` (`migrate`) | Seguridad de datos | Débil |

| 5 | **Mundo único para varios motores** (v0.9): una descripción del mundo 3D independiente del motor (`src/mundo3d.js`) se dibuja en WebGL y se traduce a Luau para Roblox, con verificación de ida y vuelta (el literal generado se relee idéntico) | `src/mundo3d.js`, `tools/gen-roblox.js`, `ConstruirMundo.server.luau` | Coherencia multiplataforma verificable | Débil: los formatos de escena intercambiables (glTF, USD) son conocidos |
| 6 | **Render de cómic ligero** (v0.9): sombreado en 3 tonos + contorno por casco invertido horneado en un solo búfer estático, sin librerías, para celulares modestos | `src/3d/juego3d.js` | Rendimiento (≈36–50 fps con CPU 4× y sin GPU) | Muy débil: el *cel shading* y el contorno por casco invertido se usan desde hace más de 20 años |

**Evaluación antes de publicar el motor 3D (19-dic-2026):** la guía pedía revisar si el motor 3D propio merecía una solicitud provisional **antes** de hacerlo público. Revisado: sus técnicas (tonos planos, contorno por casco invertido, niebla lineal, cámara orbital) son estado de la técnica antiguo y conocido, y el «mundo único» se parece a formatos de escena existentes. **No hay novedad patentable que se pierda al publicarlo**, así que se publicó. Lo valioso (el mundo, los personajes, la historia y el estilo) se protege con derecho de autor y marca.

**Conclusión:** no recomiendo gastar en patentes ahora. La relación costo/beneficio es mala y la divulgación ya ocurrió. Si algún día se desarrolla una técnica nueva (por ejemplo, el motor 3D propio), **documentarla y presentar una solicitud provisional en EE. UU. ANTES de publicarla**.

## 3. Lo que sí conviene (en este orden)
1. **Registro de derecho de autor** del software y de la obra (historia, personajes, textos): ver `docs/DERECHOS-DE-AUTOR.md`. Barato y rápido.
2. **Marca**: registrar «BRAZALETES DEL PODER» (y «ÁNIMA» si se usará comercialmente) ante la **Superintendencia de Industria y Comercio (SIC)** en clase **9** (software de juegos descargable), **41** (servicios de entretenimiento, juegos en línea) y opcionalmente **28** (juguetes, si hay mercancía). Antes, buscar antecedentes en la base de la SIC y en WIPO Global Brand Database. Luego, extender por el **Protocolo de Madrid** a EE. UU./Brasil si el juego crece.
3. **Secreto empresarial**: mantener privados los planes de temporadas, balance futuro y el código del servidor de Roblox cuando tenga lógica antitrampa (repositorio privado).
4. **Dominio y redes** con el nombre (evita que otros los tomen).
