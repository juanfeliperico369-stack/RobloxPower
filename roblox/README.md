# Brazaletes del Poder · versión Roblox (Rojo + Luau)

> Qué se copia, qué se adapta, fases y precios: `docs/PLAN-ROBLOX.md`.

Aquí vive el juego para **Roblox**. Las reglas (fórmulas, economía, historia, torneo) son un port **fiel** de `src/core.js` de la versión HTML: mismos números y el mismo formato de partida.

```
roblox/
  default.project.json            proyecto Rojo
  src/shared/Datos.luau           datos del juego (GENERADO desde core.js: historia, enemigos, edificios…)
  src/shared/Mundo.luau           mundo 3D (GENERADO desde src/mundo3d.js: el mismo de la vista 3D web)
  src/server/ConstruirMundo.server.luau  levanta el mundo con estilo propio (paleta, contorno de tinta, luz) y las estaciones
  src/shared/Reglas.luau          reglas en Luau (escrito a mano, función por función)
  src/server/Servidor.server.luau DataStore, acciones validadas en el servidor, compras con Robux
  src/server/Pruebas.server.luau  pruebas que corren en Studio al dar Play
  src/server/Golden.luau          7.148 casos “de oro” calculados con el núcleo JS (GENERADO)
  src/server/Sala.luau             jugadores reales dentro de los 100 cupos del torneo (lógica pura, probada)
  src/client/Cliente.client.luau  interfaz completa y vista superior (V)
```

## Lo más fácil: abrir el archivo
1. Descarga `brazaletes-del-poder-para-roblox.rbxl` de [la última versión](https://github.com/juanfeliperico369-stack/RobloxPower/releases/latest) (o ármalo con `sh tools/roblox-archivo.sh`).
2. Ábrelo en **Roblox Studio** con doble clic y dale **Play**.
3. Cuando esté a tu gusto: *File → Publish to Roblox*.

## Conectar con Roblox Studio para editar el código (en tu PC)
1. Instala **Roblox Studio**.
2. Instala **Rojo**: descarga `rojo` desde https://rojo.space (o con Aftman/Rokit) y el **plugin de Rojo** en Studio (Plugins → Manage Plugins, o desde la página de Rojo).
3. Clona este repositorio y en una terminal: `cd roblox` → `rojo serve`.
4. En Studio abre un lugar vacío (Baseplate) → pestaña **Plugins → Rojo → Connect**.
5. Dale **Play**. En la ventana *Output* debe aparecer: `✅ PRUEBAS REGLAS: 7148/7148 OK (Luau = JS)`. Si sale ❌, copia las líneas y pásamelas.
6. En Play prueba el HUD: **F** golpea el saco, **G** golpea el yunque, **B** compra el Puesto de Pan.
7. Para guardar partidas en Studio activa *Game Settings → Security → Enable Studio Access to API Services*.

## Regenerar y probar después de cambiar la versión HTML
```
sh tools/roblox-test.sh   # regenera Datos/Golden, corre las pruebas con Luau oficial y luau-analyze
```
Estado actual (1.0.0): **7148/7148 casos idénticos a la versión HTML**, sala del torneo 109/109, análisis de Luau sin errores. Al dar Play debe salir también `🌍 Mundo 3D construido: 287 piezas, 25 estaciones`. Camina a las estaciones y usa el aviso (E); pelea en las Tierras Rotas con [F] o GOLPE y [Q] o AURA.
Si cambias una fórmula en `core.js`, cámbiala igual en `Reglas.luau`: las pruebas de Studio te dirán si quedó distinta.

## Qué ya está y qué falta
- ✅ Reglas completas, guardado con DataStore (reintentos, guardado cada 60 s y al salir), acciones con límite de clics, compras idempotentes.
- ✅ F3 (20-dic): **bloqueo de sesión** (candado por jugador que se renueva cada minuto y caduca a los 2 min), **combate en el servidor** (`Combate.luau`: Ecos, Lobos, Bandidos, Gólem, Rey Eco y Vant; vida en fracción escalada a cada atacante; recompensa a todos los que pegaron), **historia completa** (hablar, dar, jefe, decisión), **Crónicas de Ánima**, **torneo simulado en el servidor**, **cofres del Bosque** (bolsa que se pierde si caes), visitas por zona, yunque y cocina, **armario** con capa, aura y rastro visibles, **venta de cosméticos con Robux** y una **interfaz propia** con el estilo de `docs/ESTILO.md` §5.
- ✅ F3 (20-dic, segunda parte): **Plata y Oro solo con gemas ganadas** (`Gemas.luau`, guardado en `s.compras.gemas_compradas`, prueba `roblox/tests/gemas.luau`), **creación del personaje** (origen y elemento), **minijuego del Dojo** (el servidor mide el tiempo con su reloj menos medio ping; las katas y respiraciones perfectas cuentan) y **chat con frases seguras** (`CHAT`, enviadas por TextChatService, que además filtra).
- ✅ F3 (21-dic): **torneo jugable** (`Torneo.luau`), igual que la vista 3D web: la Noche (luz que se gasta, llamas, Sombras que se congelan si las miras), el Cerco (niebla que se cierra, Ecos y Lobos, llamas de vida) y los duelos (ventaja antes de cada uno, afinidades de elemento, 60 s), y Vant en el palco si ganas en el capítulo c5. Si te vas a mitad, se aplica el puesto que llevabas.
- ✅ 21-dic: **MENÚ** en el cliente con pestañas (equipo y forja, negocios, tienda, tablón con diarias, secundarias y ranking, y vida: huertos, estilos, mascotas, clanes y casa); **secundarias** al hablar con cada personaje (incluido Bigotes, escondido en la Plaza) y el **Alfa de Ceniza** como jefe; **medición** (F4) con AnalyticsService: embudo de 6 pasos y eventos, sin datos personales (`Medicion.luau`).
- ✅ 21-dic (c): logros, evento de la semana, semana de clan y regalo diario cada 10 s; Anales y logros en el tablón; aviso de cambio de acto; **personajes visibles** (figura con su color y nombre), **mascota** junto al hombro y **tu huerto** creciendo en las parcelas (lo ve cada jugador con el suyo).
- ✅ 25-dic (1.0.0): **torneo con jugadores reales** (sala de 15 s por liga, los demás ocupan cupos y se pelea contra su Reflejo), **vista superior** (V, stick derecho o botón VISTA), Ruta de 100 niveles, 12 decisiones, novela, Acto V, tintas, retos del servidor, colección y propina.
- ⏳ Lo que falta: probar en Studio (escala, luz y ritmo del combate y del torneo).

## Idiomas (F4)
- Roblox traduce solo la interfaz con **traducción automática**: Creator Dashboard → el juego → Localization → activar *Automatic text capture* y *Automatic translation* para inglés y portugués. El juego no necesita cambios; las frases con números pueden quedar en español hasta que se revisen en la tabla de traducción.

## Lo que hace el autor antes de publicar en Roblox
1. **Avatar R15:** Game Settings → Avatar → R15 (no se puede poner por script).
2. **Developer Products:** crea uno por cosmético con `rbx > 0` (precio = `rbx` de `COSM`) y uno por paquete de gemas, y pon sus IDs en `PRODUCTOS_COSM` y `PRODUCTOS_GEMAS`, arriba de `Servidor.server.luau`. Los trofeos (`rbx = 0`) no se venden.
3. **DataStore:** Game Settings → Security → *Enable Studio Access to API Services* para probar el guardado en Studio.
4. **Cuestionario de madurez** (Minimal/Mild) y revisión de políticas antes de abrir el juego.
- Regla de oro: el cliente solo **pide**; el servidor decide (killReward, applyTour y la historia nunca los llama el cliente).
