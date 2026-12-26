# 01 · Técnica: código, seguridad y rendimiento

Auditoría del 26-dic-2026 sobre `main` en `e69d915`. Auditor: Claude (IA), externo a la sesión que escribió el juego.
Etiquetas: **[MEDIDO]** lo ejecuté · **[CÓDIGO]** lo leí en el código · **[OPINIÓN]** juicio mío.

## Cómo se probó
- Máquina: contenedor Linux, 2 núcleos, 7,8 GB de RAM, **sin tarjeta gráfica**; Node 22; Chromium 159 sin pantalla.
- No se pudo correr `npm ci` (sin permiso para instalar paquetes). Se usaron las librerías ya instaladas; `acorn` es 8.18.0 y el proyecto pide 8.19.2.
- **Un navegador simulado no es un celular real.** Las cifras de fotogramas sirven para comparar, no para prometer.

## A. Código y archivos

### Resultado de las pruebas del proyecto [MEDIDO] (salidas en `datos/`)
| Comando | Resultado |
|---|---|
| build.js / check.js | Pasan. 2D 664 KB (283 KB comprimido), 3D 614 KB (272 KB), chino 804 KB (399 KB) |
| i18n.js --comprobar | Pasa: 2305/2305 claves en 6 idiomas (191 iguales a propósito) |
| sim.js | Pasa, 0 errores en 120 partidas de 180 min |
| roblox-test.sh | Pasa: 7148/7148 casos de reglas, SALA 109, MUNDO 27 |
| bot.js 3, bot3d.js (71), bot-ruta, bot-idiomas, pantallas (20 tamaños) | Pasan |

### Qué no cubren las pruebas (lo más importante de esta sección) [CÓDIGO]
| Prueba | Pasaría aunque… |
|---|---|
| sim.js | …el epílogo fuera inalcanzable. Solo exige el ritmo del primer torneo (poder 120 entre 3 y 25 min). Hoy el epílogo sale 0 de 120 veces |
| bot.js | …la Noche no se pudiera terminar: usa trampas (`nightSkip`, `killOpp`, `hurtMe`), fija nivel 100 y todas las decisiones |
| bot.js | …el juego fuera a 5 fps: imprime los fps pero no los exige |
| bot.js | …exportar/importar perdiera datos: solo compara nombre y estadísticas |
| bot-ruta.js | …no se pudiera avanzar: fuerza el paso de historia y la experiencia |
| bot-idiomas.js | …las traducciones estuvieran mal: solo busca texto en español sobrante y errores |
| pantallas.js | …nada funcionara: solo mira que la interfaz quepa |
| roblox-test | …Roblox fallara en Studio: no usa los servicios reales |

No hay ninguna prueba de: cerrar a mitad del torneo, dos pestañas, partida dañada, almacenamiento lleno ni importar un archivo alterado. Justo ahí están los fallos de abajo.

### Guardado de partidas [MEDIDO en Node y navegador, dos veces] (`datos/pruebas-guardado*.txt`, `datos/torneo-perdidas.txt`)
| Caso | Qué pasa | Gravedad |
|---|---|---|
| Cerrar o perder la app en la Noche | Al volver se aplica «el puesto que tenías», que al principio es el último. Cierre real a los 3 s: −99 % de poder; 16 s: −85 %; 35 s: −61 %; 66 s: −23 %. Una llamada o una batería agotada cuentan como abandono (`src/game.js:927,980`, `src/ui.js:733`) | **Crítico** |
| Partida dañada | La portada dice «¡Jugar!» sin avisar; al crear otra se pisa la anterior (`src/ui.js:751`) | Alto |
| Dos pestañas | La segunda pisa a la primera (oro 5000 → 20) | Medio |
| Almacenamiento lleno | `save()` calla el error (`src/ui.js:453`): se juega sin guardar | Medio |
| Archivo importado alterado | Acepta `compras.completo=1`, 1e15 gemas, 1e300 de oro | Bajo en partida local; ver B |

Arreglo sugerido para el primero: guardar el castigo solo al **caer** en el torneo; si se cierra la app, anular el torneo (devolver la inscripción) o aplicar como máximo la pérdida media.

### Paridad web ↔ Roblox
Las reglas coinciden en 7148 casos [MEDIDO]. No se compara: interfaz, combate en tiempo real, guardado, servidor ni el 3D.

**La vista 3D no tiene las mismas acciones que el 2D** [CÓDIGO, `src/3d/juego3d.js:192`]: solo golpe básico. Sin poder elemental, sin esquiva, sin aura. La dificultad usa otra tabla (`juego3d.js:145`, `[0.7, 1, 1.3]`) y solo cambia el daño que recibes. La página oficial promete «la misma historia y la misma partida»: la partida sí; el juego de combate no.

### Mantenimiento
- `src/core.js` pesa 127 KB y mezcla datos, reglas, textos y guardado. Líneas de cientos de caracteres. Funciona, pero cualquier cambio a mano es arriesgado. [OPINIÓN]
- Restos de la edición «Ánima», ya eliminada: `LICENSE`, `SECURITY.md` (v0.9.0, «dos llaves»), README («las dos ediciones… Ánima suma dificultad»), `docs/RELEVO.md`. [CÓDIGO]
- `roblox/src/server/Servidor.server.luau` ~línea 834: un `return 0` inalcanzable (trivial).
- Ramas sin fusionar: unas 10, casi todas documentos o «skills» de otros asuntos; 3 actualizaciones de Dependabot pendientes. Hay un borrador de release v1.0.1 con archivos viejos.

## B. Seguridad y legalidad
No soy abogado: esto señala riesgos, no los resuelve.

### Lo que está bien
- No encontré llaves, tokens ni archivos de firma en ningún commit de ninguna rama. [MEDIDO con búsqueda de patrones; no garantiza el 100 %]
- Política de contenido (CSP, lista de lo que la página puede ejecutar) por huella; flujos de GitHub fijados por versión exacta y con permisos mínimos.
- Servidor de Roblox con autoridad, recibos de compra que no se cobran dos veces, candado de sesión y expulsión si no se puede guardar.
- Fuentes tipográficas libres (SIL OFL), renombradas y con créditos en `src/fonts/LICENCIAS.txt`.

### Riesgos
| Tema | Qué pasa | Gravedad |
|---|---|---|
| **NOTICE equivocado** | Cita «TeX Gyre Heros» e «Inter»; las letras reales son Londrina Solid, Shantell Sans, Yanone Kaffeesatz, Reggae One, ZCOOL KuaiLe y Noto Emoji. El aviso de licencias es lo primero que mira una tienda o un reclamo | Medio |
| Roblox: partida que no se puede leer | Si el dato guardado no se decodifica o no migra, se trata como **partida nueva** y luego se sobrescribe (`Servidor.server.luau`, `cargar`, ~l.102-106) | **Alto** (crítico si ocurre) |
| Roblox: salir antes de crear personaje | Se guarda igual; al volver ya no aparece la pantalla de creación | Bajo |
| Roblox: desconexión en torneo | Cuesta poder (misma regla que la web, l.345) | Alto |
| Roblox: «nada que te haga más fuerte» | Plata y Oro solo con gemas ganadas, pero la «caja» (+1 h de ganancias → más oro → más elixires) sí se puede pagar con gemas compradas. Aún no hay productos de gemas a la venta | Medio |
| Compras en apps | Sin validación del recibo en un servidor; lo comprado viaja dentro del archivo de partida, que se puede editar y compartir | Medio (ingresos) |
| Reloj del teléfono | Adelantarlo cobra ganancias sin conexión, energía y +5 gemas diarias (solo web/apps) | Bajo |
| Jugadores falsos | 99 robots con nombres de jugador, chat inventado y «Ranking Mundial», sin decir que son robots. Con menores, y en Roblox, es un riesgo de confianza y de rechazo | **Alto** |
| Filtro de nombres | Rechaza «Sexto», «Essex», «Calculo», «Maricarmen»; deja pasar «sh1t» y «h i t l e r» (`src/core.js:136-139`) | Bajo |
| Repositorio público | Código, plan de negocio y esta auditoría quedan a la vista. `docs/RELEVO.md` dice que pasarlo a privado está pendiente | Medio |
| Plugins de terceros | `.claude/settings.json` activa complementos sin versión fija; `skills-externas.json` y varias skills son de otros proyectos | Bajo |
| SECURITY.md | Desactualizado | Bajo |
| Privacidad | El único contacto es un «issue» público de GitHub. Falta un correo para pedir borrado o reportar algo sobre un menor | Medio |
| Anuncios y menores | AdMob marcado como infantil y sin personalizar. Google pide para público mixto una pantalla neutral de edad o tratar los anuncios como infantiles, con un SDK certificado ([política de Familias](https://support.google.com/googleplay/android-developer/answer/9893335)); verificar la versión exacta del SDK antes de publicar | Verificar |
| Nombre «Roblox» | El README dice «Hecho para Roblox». Usarlo solo como «disponible en» cuando exista y según sus normas de marca | Bajo |
| Parecidos | Torneo, brazaletes, elementos: ideas genéricas. No vi nombres, personajes ni arte copiados. No se hizo búsqueda de marcas registradas | Sin comprobar |

## C. Rendimiento [MEDIDO] (`datos/rendimiento.json`, 390×844, densidad 2)
| | Carga | Plaza (mediana / 1 % peor) | Tierras | Noche |
|---|---|---|---|---|
| 2D, CPU normal | 0,27 s | 60 / 45 | 60 / 44 | 60 / 46 |
| 2D, CPU 4× más lenta | 0,58 s | 60 / 21 | 58 / 24 | 58 / 19 |
| 3D, CPU normal | 3,7 s | 19 / 7 | — | — |
| 3D, CPU 4× más lenta | 5,1 s | 15 / 6 | — | — |

- El 3D dibuja por software aquí (sin tarjeta gráfica): **no vale como medida de un celular real**. Sí conviene medirlo en 2 o 3 teléfonos baratos antes de quitarle el «beta».
- Perfil de funciones: en 2D, 78 % del tiempo en reposo, dibujar imágenes 2 %, cada función propia ≤0,3 %. En 3D, 98 % es el dibujo por software. **No hay «cinco funciones» que valga la pena optimizar** con estos datos.
- Memoria [MEDIDO, 2D, cambiando de zona]: 2,5 MB al empezar, 4,2 MB a los 5 min, 4,5 MB a los 15; elementos y escuchas estables, 0 errores. No se ve una fuga. La toma del minuto 20 no quedó registrada (`datos/memoria.txt`).
- Peso y tiempo de carga son una ventaja real: menos de 300 KB comprimidos.

## Segunda pasada: compañía y ocho horas
- **Compañía** [MEDIDO, una sola máquina, Chromium]: códigos de unos 230 caracteres, entran 3 invitados, el anfitrión no puede invitar a un quinto, un código basura no produce errores y al cerrar la sala los invitados siguen con su partida. No prueba redes distintas ni el servidor STUN.
- **Código** [CÓDIGO]: los mensajes tienen límite de cantidad y tamaño, y el saludo se limpia campo por campo (`src/coop.js`). Quedan dos detalles: la invitación lleva direcciones de red (H25) y el anfitrión acepta el avance que declare un invitado (H26).
- **Simulación de 8 h** [MEDIDO, `datos/sim-8h.txt`]: 120 partidas, 0 errores; Acto III en 119, Epílogo en ninguna, misión media 25,6 de 39, ninguna llega al nivel 80. El simulador es más eficiente que una persona, según la propia guía.
