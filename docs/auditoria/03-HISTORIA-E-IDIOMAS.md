# 03 · Historia e idiomas

Leí la lista de misiones y sus diálogos en `src/core.js:145-233` y, en la segunda pasada, `HISTORIA-COMPLETA` (decisiones, secundarias, códice, crónicas) y `HISTORIA-VIVA`.

**Corrección:** cada una de las 12 decisiones de la historia **vuelve más adelante** en boca de un personaje y queda escrita en la novela del jugador. Es un punto fuerte que no había reconocido. La crítica al final (problema 2) se mantiene solo para la trama del Acto IV.

## E. Historia [OPINIÓN salvo las citas]
**Lo mejor:** una idea con corazón (el poder perdido no desaparece: alguien lo guarda), un villano con motivo y con reparación posible, y el acto V (el olvido que borra apodos y nombres) es lo más original del proyecto. «¡Pulga! ¡Me decían Pulga!» es la mejor escena.

**Problemas**
| # | Problema | Dónde | Gravedad |
|---|---|---|---|
| 1 | Nima dice que Vant «creó el torneo»; después Vant dice que antes de él hubo otro Anfitrión, el primero | `c1` contra `e6`; además el códice (`f6`) dice que Vant puso la regla del cien y la lista de personajes (`tools/historia.js:29`) que el Sin Nombre inventó el torneo | Medio |
| 2 | Si te quedas el Brazalete, Vant igual pide ayuda con las luces, dice haber devuelto la última y el pueblo organiza un palco abierto. La elección no pesa | `d2`, `d7`, `d8` (solo `d1` tiene dos versiones) | **Medio-alto** |
| 3 | Los tres mentores (Ren, Tobías, Kira) dicen las mismas frases en `b3` y `d5`; pierden su voz | `b3`, `d5` | Medio |
| 4 | Ayudar a Dax es obligatorio y se presenta como generosidad | `c2` | Bajo |
| 5 | Las metas de poder y nivel entre escenas cortan el ritmo | `b5`, `c3`, `d6`, `e5`, `e8` | Medio |
| 6 | El final del acto V depende del nivel 100, que ninguna partida simulada alcanzó | `e8` | Medio |

El final (Aurel) es bueno porque no castiga: devuelve un nombre.

### Diez líneas que mejoraría (propuestas, para que el autor elija)
| Misión | Hoy | Propuesta | Por qué |
|---|---|---|---|
| c1 | «Creó el torneo.» | «Le quitó el torneo al primero y lo hizo suyo.» | Arregla la contradicción |
| c1 | «El poder no define tu valor. Él nunca lo aprendió…» | «Tiene el poder de miles y todavía mira la grada, a ver quién se ríe.» | Mostrar, no predicar |
| a1 | «Entrena, pelea o invierte…» | «Yo probé las tres y en las tres me caí. Elige dónde caerte primero.» | Voz de Pip |
| a2 | «…Esto también sirve fuera del juego.» | «…Sirve también cuando el miedo no es de una sombra.» | No romper la ficción |
| a5 | «Necesitas 120 de Poder. ¡Y valor!» | «120 de Poder. El valor no lo medimos: se nota solo.» | Más personalidad |
| b3 | «Entrena para que nadie tenga que perderlo todo.» | Una por mentor. Kira: «Pega fuerte. Y cuando caiga uno, no pases de largo.» | Voces distintas |
| c2 | «¿Por qué me ayudas? Nadie ayuda en Ánima…» | «Quinientos de oro. ¿Y qué quieres a cambio? …¿Nada? Eso me asusta más.» | Carácter de Dax |
| d2 | «No te pido que me perdones…» | «No me perdones. Sostén este frasco, que me tiemblan las manos.» | Gesto concreto |
| d5 | «Perdonar no es olvidar lo que hizo.» | «Olvidar, no he olvidado. Igual hoy le guardé un plato.» | Evita el aforismo |
| p0 | «…la magia bien usada se vuelve pan, herramientas y oro.» | «Aquí la magia que no da de comer es puro ruido.» | Tobías en una línea |

## F. Idiomas
**No soy hablante nativo de ninguno en sentido humano.** Revisé una muestra al azar de 45 textos por idioma y comprobaciones automáticas sobre 2128 claves (marcadores, números, longitudes). No es una revisión completa; para publicar en ruso, japonés o chino conviene un nativo.

| Idioma | Nota | Confianza | Comentario |
|---|---|---|---|
| Español | 8 | alta | Natural y claro. «Mesa del Tycoon» es un anglicismo |
| Inglés | 7 | media | Bueno; algunas etiquetas crecen («EL CERCO» → «THE CLOSING RING») |
| Portugués | 7 | media | Bueno |
| Francés | 7 | media | «({lugar})» obliga a frases rígidas |
| Ruso | 6 | baja-media | Algún giro poco natural y un marcador perdido |
| Japonés | 6 | baja | Mezcla きみ y あなた |
| Chino | 7 | baja | Sin errores evidentes en la muestra |

### Errores y dudas (`clave` es el texto español)
| Idioma | Texto actual | Propuesta | Motivo |
|---|---|---|---|
| ru | «Ve por {amigo}…» → «Иди на выручку. …» | Recuperar el nombre: «Иди за {amigo}…» | Falta `{amigo}` |
| ru | «Приготовь 50 раундов на кухне» | «Пройди 50 раундов готовки» | No se «cocinan rondas» |
| pt | «Toque ⚔ GOLPE» | «Toque em ⚔ GOLPE» | Preposición |
| ja | «何千人から奪った力» | «何千人もの人から奪った力» | Fluidez |
| ja | きみ y あなた según la pantalla | Elegir uno por personaje | Consistencia |
| fr, ru | frases con «({lugar})» | Frase completa por lugar | Gramática |

Código, comentarios y nombres están en español mezclado con inglés; es coherente para el autor, pero dificulta que entre otra persona. No vi groserías ni textos inapropiados en la muestra.
