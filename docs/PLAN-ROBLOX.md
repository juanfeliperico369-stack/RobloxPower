# Plan de Roblox · Brazaletes del Poder

## La respuesta corta
**No se puede copiar literal, pero la idea original sí llega completa.** Roblox no ejecuta HTML ni JavaScript: tiene su propio lenguaje (Luau), su motor 3D y sus servidores. Por eso:
- **Lo que no se ve se copia igual:** reglas, fórmulas, historia, decisiones, objetos y mapa. Ya está traducido y comprobado: 7.148 casos dan el mismo resultado que en la web.
- **Lo que se ve y se toca se adapta:** gráficos, cámara, controles, interfaz, tiempo real entre jugadores y cobros en Robux.

La historia, el mundo y las reglas son las mismas. Lo que cambia es la forma, para que se sienta como un buen juego de Roblox y no como una página pegada dentro.

## Todo lo que pediste, pieza por pieza
| Idea original | En Roblox | Estado |
|---|---|---|
| Torneo de 100 jugadores | Quien lo abre espera 15 segundos a los demás. Los jugadores reales ocupan cupos y los que faltan son rivales simulados: siempre hay 100 | Hecho en código |
| Perder % de poder según el puesto | Misma fórmula que la web; el puesto se guarda aunque te desconectes | Hecho en código |
| La Noche, el Cerco y los duelos | Misma mecánica. Contra otra persona peleas con su **Reflejo** (su nombre, elemento y poder, manejado por el servidor): sin ventaja por conexión y sin acoso | Hecho en código |
| Tycoon | Puestos y edificios de Ciudad Forja, y los Huertos | Hecho en código |
| Clicker | Yunque, saco y minijuegos de ritmo, con límite de velocidad en el servidor | Hecho en código |
| Roleplay | Villa Serena, casa, mascotas, ropa, gestos y frases seguras | Hecho en código |
| Terror | La Noche del Coliseo y el Bosque de la Niebla | Hecho en código |
| 3D en tercera persona | Cámara normal de Roblox | Hecho en código |
| Vista superior | Botón VISTA o tecla V: el mismo mundo desde arriba | Hecho en código |
| Historia de 5 actos con decisiones y novela | Los mismos diálogos, las 12 decisiones y tu novela | Hecho en código |
| Historia procedural | Crónicas y Anales, con la misma lógica | Hecho en código |
| 100 niveles y temporadas | La Ruta, con premios y títulos | Hecho en código |
| Misiones con amigos | Reto compartido por todo el servidor | Hecho en código |
| Estética de cómic | Paleta, contorno de tinta y siete tintas que cambian el mundo | Hecho en código |
| Robux | Piezas sueltas, colección completa y propina | Falta crear los productos y pegar sus números |
| Anuncio por nivel | **Se adapta:** en Roblox no se puede poner un anuncio propio entre niveles. Se usan los formatos de Roblox (anuncio con premio voluntario o cartel en la Plaza), si tu cuenta cumple los requisitos | Después del lanzamiento |
| Partida guardada por el jugador | **Se adapta:** Roblox la guarda en su nube, atada a la cuenta. No hay archivo para exportar | Hecho en código |
| Campaña por LAN o Bluetooth | **Se adapta:** todos entran al mismo servidor, público o privado | Lo trae Roblox |
| Sin conexión | **No existe en Roblox** | No aplica |

«Hecho en código» quiere decir que pasa todas las pruebas automáticas, **pero nadie lo ha jugado todavía dentro de Roblox Studio**. En este entorno no hay Studio. Es lo primero que toca hacer.

## Fases
**R1 · Que funcione (1 semana, tú con Studio).** Abrir con Rojo según `roblox/README.md`, dar Play y anotar lo que se vea o se sienta mal. Me pasas la ventana *Output* y capturas, y lo corrijo.
Lista de revisión: ¿aparece `PRUEBAS REGLAS: 7148/7148 OK`? · ¿se ve el mundo completo? · ¿pega bien el golpe? · ¿la vista superior se controla bien? · ¿el torneo empieza y termina? · con dos jugadores de prueba, ¿entran a la misma sala y se ven caer?

**R2 · Que se vea bien (2 o 3 semanas).** Mallas propias para personajes y edificios, efectos de los siete elementos, sonido e interfaz revisada en celular. La mayoría juega ahí.

**R3 · Beta cerrada (2 semanas).** De 20 a 50 personas. Primero 20 en el mismo servidor; después 50. Subir a 100 solo si el servidor mantiene 50 cuadros por segundo o más. Si no llega, se dejan 50 reales y el resto simulados: el jugador siempre ve 100.

**R4 · Lanzamiento.** Ícono, tres miniaturas, cuestionario de madurez, traducción automática, productos en Robux y servidores privados. Fecha: un viernes, con «Viernes de Coliseo».

**R5 · Vida del juego.** Una actualización cada dos semanas, clasificación mundial y anuncios con premio.

## Robux
| Producto | Sugerido | Nota |
|---|---:|---|
| Rastros, golpes y marcos | 49 | Uno por uno |
| Auras, gorros, máscaras y tintas | 99 | Uno por uno |
| Capas | 149 | Uno por uno |
| Colección completa | 399 | Todas las piezas que se venden, para siempre |
| Propina | 49 | Solo las gracias |
| Servidor privado | 25 al mes | Para clanes y familias |

Todo se puede ganar jugando. **No se vende poder, ni ventajas en el torneo, ni cajas sorpresa.** Los nombres y precios están en `docs/PRODUCTOS.csv`. El precio de la colección es una sugerencia: las piezas sumadas valen mucho más.

## Lo que solo puedes hacer tú
1. Cuenta de Roblox verificada, con verificación en dos pasos.
2. Instalar Studio y Rojo, y hacer la R1.
3. *Game Settings*: avatar R15, *Studio Access to API Services* y máximo de jugadores (empieza en 20).
4. Crear los productos y pegar sus números arriba de `roblox/src/server/Servidor.server.luau`.
5. Cuestionario de madurez y traducción automática en el Creator Dashboard.
6. Los datos de pago para cobrar.
