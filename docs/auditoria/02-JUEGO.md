# 02 · El juego

## Primera impresión (sin editar)
Escrita antes de abrir `docs/`. **No cumplí la regla de los 30 minutos humanos**: fueron unos 10 minutos con navegador automático, y ya había leído la hoja de auditoría. Copia en `datos/primera-impresion.md`.

> - La portada impresiona: letras, color y sello se sienten de revista. Parece un producto, no una tarea.
> - Crear personaje: el campo muestra «Nova» en gris. Toqué «Comenzar» creyendo que ya tenía nombre y respondió «Escribe un nombre (sin groserías)». Parece que me acusa de grosero.
> - Al entrar se amontonan narración, consejo de Pip, evento de la semana y controles.
> - Nova777, Emi777, StarKun dicen «combo x20!!». Parecen jugadores reales y estoy solo. Se siente falso.
> - Nivel 2 casi sin hacer nada y enseguida un anuncio de «invita amigos».
> - 16 pestañas de menú en el primer minuto.
> - «Ranking Mundial»: puesto 100 de 100, con esos nombres.
> - La tienda dice que nada te hace más fuerte y vende Poder ×1.4 por gemas.
> - El 3D es el mismo mundo, más simple. El sombrero cónico tapa casi todo el personaje.
> - ¿Volvería mañana? Todavía no sé por qué.

## ¿Es divertido? [OPINIÓN, confianza media]
**A ratos.** El esqueleto es bueno: una meta clara (el torneo), una pérdida que duele sin borrar todo y una forma de recuperarse. Pero en los primeros minutos casi todo es leer, caminar y repetir una acción (golpear el saco, matar Ecos, esperar oro). Hay **mucha anchura** (tycoon, pesca, cocina, huertos, clanes, casa, mascotas, armario, crónicas, códice) y **poca profundidad** en lo que más se repite: el combate. Ninguna persona ajena lo ha jugado; esta es la mayor incógnita del proyecto.

**¿Por qué volver mañana?** Hoy: regalo diario, negocio que acumula, evento semanal y misiones de clan. Son razones de rutina, no de curiosidad. La razón fuerte sería la historia, pero entre capítulos pide metas de poder que se cumplen repitiendo.

## Ritmo y dificultad [MEDIDO con `sim.js`: un robot, no personas]
| Hito | Mediana | Cuántas de 120 partidas llegan |
|---|---|---|
| Poder 120 (primer torneo) | 5,7 min | 120 |
| Acto II | 12 min | 120 |
| Acto III | 30 min | 72 |
| Nivel 40 | 61 min | 2 |
| Nivel 80 y 100 (exigidos en el Acto V) | — | 0 |
| Epílogo | — | **0** en 180 min |

### El muro: ganar el torneo [CÓDIGO + simulación]
Las misiones c5 (vencer a Vant) y e7 (el Sin Nombre) exigen quedar **primero de 100** (`src/game.js:1042-1043`). La fuerza de los rivales crece con la tuya (`src/core.js:517-518`), así que entrenar más no ayuda. En la liga de bronce simulada, un jugador de habilidad media gana el 0,6 % de las veces (1,0 = perfecta: 2,8 %). La simulación no sabe cuánto rinde una persona esquivando, así que la cifra real puede ser mucho mayor; aun así es la **primera cosa que hay que probar con gente**. La web ofrece «Desbloquear todo», que permite saltarlo. (Alto, confianza media.)

### Castigo por salir
Ver `01-TECNICA.md`: cerrar durante la Noche puede costar el 99 % del poder. Para un niño que juega en el celular de un adulto, es motivo de desinstalar.

## Economía
- No encontré dinero infinito con las reglas normales. [CÓDIGO, revisión no exhaustiva]
- Trucos locales: adelantar el reloj; cocinar devuelve +8 de energía sin costo.
- Compras casi sin efecto tras cierto punto: no se comprobó objeto por objeto.
- Estrategia dominante: no se pudo determinar sin jugadores.
- **¿Importan las decisiones?** Poco. 12 decisiones alimentan la novela y la «crónica», y hay 2 finales, pero los diálogos de los actos IV y V son casi iguales con cualquiera (solo `d1` cambia). [CÓDIGO]

## Controles, menús y accesibilidad
- Bien: texto grande, modo calma, avisos que no dependen solo del color, controles táctiles, 20 tamaños sin desbordes.
- Mal: 16 pestañas desde el primer minuto; en horizontal, el globo de Pip tapa el centro y la tarjeta de misión pierde la descripción; los consejos pueden tapar personajes. [MEDIDO con capturas]
- No probado: lector de pantalla, mando, teclado completo en menús.

## ¿Se justifican 2D y 3D? [OPINIÓN]
**No todavía.** El 2D es el juego completo; el 3D no tiene poder elemental ni esquiva, es más simple y obliga a mantener dos interfaces, además de la de Roblox. Hay un tercer aspecto («estilo píxel», comprobado y bonito) que diluye aún más la identidad. Recomendación: **congelar el 3D web** y decidir si el futuro es 2D (web y móvil) o Roblox.

## Lo prometido
| Función | Estado | Cómo lo sé |
|---|---|---|
| 8 zonas | Funciona | Recorridas y bots |
| Historia en 5 actos | A medias: jugable, final difícil de alcanzar | sim + código |
| 12 decisiones, 2 finales, novela | Funciona; efecto pequeño | código, bot |
| Torneo de 100 con 3 fases | Funciona; la Noche no la terminé a mano | bots con trampas |
| «Perder cuesta poder, nunca brazaletes» | Funciona | reglas |
| Negocio, forja, elementos, estilos | Funciona | reglas y bots |
| Pesca, cocina, huertos, casa, mascotas, bosque | Funciona en pruebas; no jugados a fondo | bot3d, menús |
| 10 secundarias, códice, 27 logros | Funciona en reglas; no completados | sim (media 7,8/10) |
| 100 niveles, 74 piezas | No se pudo comprobar el final | — |
| Sin internet | Funciona | bot.js |
| Compañía hasta 4 | **No se pudo comprobar** (no probé dos equipos) | — |
| 7 idiomas | Funciona | i18n, bot-idiomas |
| 3D con «la misma partida» | A medias: partida sí, combate no | código |
| Nada de lo vendido da poder | A medias | ver técnica |
| Sin cajas de botín pagadas, chat de frases fijas | Funciona | código |
| Roblox | **No se pudo comprobar** (nunca probado en Studio) | documentos + pruebas de reglas |
| Android / Windows / Mac / Linux | No se pudo comprobar la instalación | solo releases |
| Sonido y música | No se pudo comprobar (sin audio). El 3D no tiene ajustes de sonido propios verificados | código parcial |

## Cinco cambios de diseño que yo haría
1. Que salir del torneo nunca cueste más que una pérdida normal.
2. Cambiar «gana el torneo» por «llega a la final de 10 y vence a Vant en duelo».
3. Primera hora: esconder pestañas y abrirlas una a una.
4. Quitar o etiquetar a los jugadores falsos («rival del Coliseo», «Ranking de la temporada contra la casa»).
5. Profundizar el combate (un segundo botón de poder que cambie según el elemento y enemigos que obliguen a esquivar) antes de añadir otra actividad.
