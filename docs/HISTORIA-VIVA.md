# HISTORIA VIVA · el final escrito, las Crónicas, los cosméticos y los enganches (v0.10.0 · Ánima 1.2.0)

> **1.0.0:** se sumó el **Acto V · La Página** (el Sin Nombre, primer Anfitrión) y **12 decisiones** que vuelven más adelante y quedan en tu novela. Para leer todo: `docs/HISTORIA-COMPLETA.md`.

## 1. La historia escrita: terminada
La historia escrita a mano cierra su arco completo: Prólogo, Actos I a IV y Epílogo (`STORY` en `src/core.js`).
- **Acto I · La Chispa:** llegar, crecer y el primer torneo.
- **Acto II · La Sombra del Torneo:** Dax, el Gólem, la verdad del poder perdido.
- **Acto III · El Brazalete del Origen:** Nima, ayudar a Dax, vencer a Vant y **la decisión** (compartir o quedárselo).
- **Acto IV · Las Luces sin Dueño:** las luces que nadie reclama, Vant arrepentido, el perdón que no es olvido, el Festival del Origen. Termina en «Llámame Vant. Solo Vant».
- **Epílogo · Ánima libre.** Aquí no hay un «fin»: empiezan las **Crónicas de Ánima**, que siguen escribiendo la historia con lo que haces. Se abren desde el final del Acto I (la invitación al Torneo), así que conviven con los actos y no esperan al final.

## 2. Crónicas de Ánima: historia que nadie escribió antes que tú
**La idea:**
- Una crónica es una pequeña historia de 3 capítulos, armada con fragmentos escritos a mano.
- El generador decide de qué trata, quién te la pide, dónde pasa y con quién, según el estado del mundo.
- Al final, **tú decides cómo termina**, y eso queda escrito en tus **Anales**.

La calidad viene de los fragmentos escritos por personas. La variedad viene de combinarlos con tu partida.

| Pieza | Qué hace | Dónde |
|---|---|---|
| **6 hilos** | La marea de Ecos (peligro), Alguien no ha vuelto (búsqueda), Un encargo imposible (oficio), Una fiesta para todos (comunidad), El rival que recuerda (duelo) y Un rumor en la noche (misterio). Cada uno tiene 3 capítulos con 2 versiones y 2 finales | `HILOS` |
| **Quién te la pide** | Un personaje que tenga sentido: Vant solo después de la decisión, Dax desde el Acto II y Nima desde el Acto III | `giverOk` |
| **Dónde** | Cada capítulo pasa en una zona y se juega con lo que esa zona ofrece: Ecos, saco, yunque, pesca, cosecha, cofres, torneo… | `ZOBJ` |
| **Con quién** | Tus amigos reales de la partida aparecen en la historia: se pierden, cumplen años, ganan concursos. Si no tienes amigos, aparece un vecino del pueblo | `cronSlots` |
| **Tu rival que recuerda** | Un jugador del ranking te elige como rival y **vuelve** crónica tras crónica. Si le das la mano, se vuelve tu amigo; si le prometes revancha, entrena más fuerte | `nem` |
| **Lo que Ánima recuerda de ti** | Cada final suma **bondad, valor o ingenio**. Eso cambia qué historias te llegan más seguido y lo que te dicen («Dicen que no te echas para atrás») | `mem` y `CRONLV` |
| **Continuidad** | Quien te pide la siguiente crónica ya sabe lo que hiciste («Me contaron lo de la marea de Tierras Rotas») | `cronText` |
| **Anales** | Las últimas 30 historias, escritas en tercera persona con tu nombre: tu leyenda, para leer y mostrar | `cronAnal` y Menú → Crónicas |
| **Temporadas narrativas** | Duran 4 semanas: La Marea de Ecos, Brasas de la Forja, La Niebla Larga, Cosecha de Luces, El Eco del Coliseo y Vientos de la Cumbre. Cada una hace más frecuente su tipo de historia y da 3 cosméticos por **sellos** (1 por crónica). **Vuelven cada 24 semanas**: nada se pierde para siempre | `TEMPS` y `tempSync` |

**Técnica:**
- Es determinista: misma semilla y mismo estado dan la misma crónica. Así no se puede hacer trampa recargando, y la misma lógica corre en el servidor de Roblox.
- En la partida no se guarda ni un solo texto libre, solo índices validados (`cleanCron`). Una partida manipulada no puede meter texto en pantalla.
- `Reglas.luau` es idéntico al JS: 5.573/5.573 casos de oro, con un escenario de 16 crónicas seguidas y partidas hostiles.

**Inspiración:** se tomaron mecánicas, nunca materiales:
- el «narrador de historias» de los simuladores de colonias;
- el rival que te recuerda de algunos juegos de acción;
- las misiones radiantes de los RPG de mundo abierto.

## 3. Cosméticos: los elegidos para vender en Roblox
**Reglas, de la misión del autor:**
- **nunca dan poder**;
- **nada aleatorio pagado**;
- **todos se ganan jugando**;
- precios claros;
- sin ofertas con reloj;
- lo comprado no se pierde nunca.

En Roblox, cada uno es un Developer Product con el precio sugerido. Los trofeos (logros) no se venden, porque se ganan.

**Por qué estos:**
- **Capas, auras y rastros** se ven en todo momento sin tapar la jugabilidad, que es lo que más se compra en Roblox.
- Encajan con el estilo de tinta y no dan ventaja.
- Los de temporada se pueden comprar, pero también llegan gratis con sellos: quien paga ahorra tiempo, no gana poder.

| Cosmético | Tipo | Cómo se gana jugando | Robux sugeridos |
|---|---|---|---|
| Aura de Tinta | aura | 40 gemas | 99 |
| Capa del Eclipse | capa | 60 gemas | 149 |
| Capa de Tinta Roja | capa | 120 gemas | 149 |
| Rastro de Tinta | rastro | 30 gemas | 49 |
| Aura de Campeón | aura | logro «Campeón» | no se vende (es un trofeo) |
| Capa de Papel Viejo | capa | logro «Cronista» | no se vende (es un trofeo) |
| Rastro de Espuma | rastro | temporada «La Marea de Ecos», 2 sellos | 49 |
| Aura de Marea | aura | temporada «La Marea de Ecos», 4 sellos | 99 |
| Capa de Marea | capa | temporada «La Marea de Ecos», 6 sellos | 149 |
| Rastro de Chispas | rastro | temporada «Brasas de la Forja», 2 sellos | 49 |
| Aura de Brasa | aura | temporada «Brasas de la Forja», 4 sellos | 99 |
| Capa de Herrero | capa | temporada «Brasas de la Forja», 6 sellos | 149 |
| Rastro de Bruma | rastro | temporada «La Niebla Larga», 2 sellos | 49 |
| Aura de Linterna | aura | temporada «La Niebla Larga», 4 sellos | 99 |
| Capa de Niebla | capa | temporada «La Niebla Larga», 6 sellos | 149 |
| Rastro de Pétalos | rastro | temporada «Cosecha de Luces», 2 sellos | 49 |
| Aura de Trigo | aura | temporada «Cosecha de Luces», 4 sellos | 99 |
| Capa de la Cosecha | capa | temporada «Cosecha de Luces», 6 sellos | 149 |
| Rastro de Sombra | rastro | temporada «El Eco del Coliseo», 2 sellos | 49 |
| Aura de Eclipse | aura | temporada «El Eco del Coliseo», 4 sellos | 99 |
| Capa del Retador | capa | temporada «El Eco del Coliseo», 6 sellos | 149 |
| Rastro de Hojas | rastro | temporada «Vientos de la Cumbre», 2 sellos | 49 |
| Aura de Viento | aura | temporada «Vientos de la Cumbre», 4 sellos | 99 |
| Capa del Cronista | capa | temporada «Vientos de la Cumbre», 6 sellos | 149 |

**Lo demás que se vende en Roblox** (ya estaba en `SHOP`): la caja fuerte +1 h.

**Decisión (20-dic-2026, el autor la delegó en Claude A): en Roblox los brazaletes de Plata y Oro NO se venden; solo se ganan jugando.**
- **Por qué:** multiplican el poder (×1.4 y ×2), y el poder decide el Torneo, donde se pierde poder según el puesto. Si se pudieran comprar con Robux, el Torneo sería de pago para ganar. Eso rompe la promesa del juego («el poder no define tu valor»), aleja a los jugadores que no pagan y es un riesgo con las reglas de Roblox para menores y con las tiendas.
- **Cómo:**
  - las gemas compradas con Robux sirven para cosméticos y la caja fuerte;
  - Plata y Oro solo se pagan con gemas ganadas jugando (torneos, Crónicas, logros y misiones);
  - en Roblox el servidor lleva aparte las gemas compradas (`gemasCompradas`) y no deja gastarlas en `plata` ni en `oro`.
- **En la web y en la APK no cambia nada:** allí las gemas no se compran con dinero.
- **Se puede deshacer:** si el autor cambia de idea, basta con quitar la restricción en el servidor de Roblox.
- Los brazaletes son la única compra que da ventaja.
- Por la misión del autor, en Roblox se recomienda **limitarlos a gemas ganadas jugando** o venderlos solo como paquete de gemas con tope diario.
- **Lo decide el autor** antes de F3. Queda anotado en el relevo.

## 4. Los enganches para seguir jugando (sanos, sin castigo)
| Enganche | Frecuencia | Por qué vuelves | Sin castigo porque… |
|---|---|---|---|
| **Crónicas** | 10 a 20 min cada una | Quieres saber cómo termina **tu** historia y qué dirá la próxima persona | No caducan: la crónica te espera |
| **Rival que recuerda** | Va y vuelve | Alguien con nombre te reta y recuerda lo que hiciste | Puedes hacer las paces cuando quieras |
| **Anales** | Siempre | Tu leyenda escrita, para mostrar | Nunca se borra |
| **Temporadas y sellos** | 4 semanas | 3 cosméticos por temporada | Vuelve cada 24 semanas |
| **Tablón diario** | Diario | 3 misiones cortas, +5 gemas al volver | Si faltas un día no pierdes nada |
| **Evento semanal** | Semanal | Multiplicadores (Dojo, Feria, Luna, Amistad) | Se repite cada 4 semanas |
| **Clanes** | Semanal | Meta cooperativa: todos ganan algo | Puedes cambiar de clan sin costo |
| **Torneo y ligas** | Cuando quieras | Subir de liga y de puesto | El Legado devuelve el 25 % |
| **Logros, Códice y secundarias** | Largo plazo | 27 logros, 7 fragmentos y 7 historias | No vencen |
| **Pausa saludable** | Cada 45 min | Te invita a descansar | Es un cuidado, no un enganche |

## 5. Qué sigue
- **F2:** las Crónicas en la vista 3D. Las reglas ya corren allí: solo falta el panel.
- **F3:** las Crónicas y el armario en Roblox (`docs/PLAN-UNICO.md` §2.1).
- **Más fragmentos:** cada hilo nuevo multiplica la variedad. Basta con agregar un objeto a `HILOS` y la prueba de oro lo cubre sola.
