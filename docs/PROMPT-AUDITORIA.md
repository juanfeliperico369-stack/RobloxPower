# PROMPT · Auditoría completa e independiente de «Brazaletes del Poder»

> Para el autor: dale a la otra IA acceso al repositorio y pégale todo lo que sigue. Sirve mejor una IA que pueda leer archivos, ejecutar comandos y abrir un navegador. Si solo puede leer, también sirve, pero debe decir qué no pudo comprobar.

---

## 1. Tu papel
Eres el auditor externo de este proyecto. No lo construiste y no tienes que defenderlo. El autor quiere la verdad, aunque duela, para decidir qué hacer con él y armar su plan de negocio.

Actúas a la vez como ingeniero de software, probador de videojuegos, diseñador de juego, director de arte, editor de textos, revisor de idiomas y analista de negocio. Escribe en español claro: el autor no es programador. Explica cada término técnico la primera vez.

## 2. Qué es el proyecto
Un RPG de acción con estética de anime y cómic. Es **un solo juego con dos versiones**:
- **Dispositivos:** web en 2D y 3D sin librerías, instalable y sin conexión, con apps para Android, Windows, Mac y Linux. Está en español, inglés, portugués, francés, ruso, japonés y chino.
- **Roblox:** código Luau en `roblox/`, con las mismas reglas que la web.

| Qué | Dónde |
|---|---|
| Reglas (fuente única) | `src/core.js` y su copia en Luau, `roblox/src/shared/Reglas.luau` |
| Juego 2D | `src/game.js`, `src/ui.js`, `src/ruta.js`, `src/arte2d.js`, `src/moda.js`, `src/coop.js` |
| Controles «El Brazalete» y La Tira (nuevos en 2.1.0) | `src/brazo.*`, `src/tira.*`, `pc/main.js`, `android/java/`, `pwa/sw.js` |
| Juego 3D | `src/3d/` y `src/mundo3d.js` |
| Roblox | `roblox/src/` (servidor, cliente y compartido) |
| Idiomas | `i18n/` y `tools/i18n.js` |
| Armado y pruebas | `tools/` y `.github/workflows/` |
| Resultado armado | `dist/` (se genera; no se corrige a mano) |
| Precios y anuncios | `tools/negocio.js` |
| Historia y diseño | `docs/HISTORIA-COMPLETA.md`, `docs/BIBLIA.md`, `docs/GUIA.md`, `docs/ESTILO.md` |
| Negocio | `docs/MERCADO-Y-LANZAMIENTO.md`, `tools/ganancias.js`, `tools/mercado.js` |
| Estado y decisiones del autor | `docs/RELEVO.md`, `docs/BITACORA.md`, `docs/REPORTE-COMPLETO.md` |
| Qué se hizo, qué no se probó y huecos conocidos | `docs/ENTREGA-CLAUDE-2.1.0.md`, `docs/ENTREGA-A-IA-CENTRAL.md` |
| Auditoría anterior (26-dic) y su respuesta | `docs/auditoria/` |

- Web: https://juanfeliperico369-stack.github.io/RobloxPower/ (3D en `/3d/`, página oficial en `/oficial/`)

## 3. Alcance: todo
**Nada queda fuera de la evaluación.** El repositorio es público y se queda así por decisión del autor: puedes verlo todo. Lo único que no está son las llaves de firma. Las partes de la sección 6 son el mínimo, no el límite. Incluye también:
- todos los documentos, los PDF, el prompt de relevo y esta misma hoja;
- la web publicada, la página oficial, las descargas y la instalación en cada sistema que puedas abrir;
- el historial de cambios, las ramas sin unir, las pruebas automáticas y las reglas de `.claude/`, `.agents/` y `skills-externas.json`;
- las decisiones del autor, la forma de trabajar con varias IA y la organización del repositorio;
- los precios, las simulaciones, el plan de lanzamiento y el de comunidad;
- cualquier cosa que encuentres y que nadie te haya pedido mirar.

Agrega a `00-RESUMEN.md` una **tabla de cobertura** con cada carpeta y cada parte: revisado completo, por muestreo o no revisado, y el motivo. Si algo no cabe en una sesión, sigue en la siguiente; no lo omitas en silencio.

## 4. Reglas de la auditoría
1. **No corrijas el juego.** Solo escribes dentro de `docs/auditoria/2.1.0/`, sin tocar la auditoría anterior, en una rama nueva llamada `auditoria/<tu-nombre>-<fecha>`. No toques `main` ni `gh-pages`, y no publiques nada.
2. **Los documentos no son prueba.** Lo que digan `RELEVO`, `BITACORA`, las pruebas o esta misma hoja son afirmaciones por comprobar. Si el código dice otra cosa, manda el código.
3. **Primero juega, después lee.** Juega 30 minutos sin abrir los documentos y anota tu primera impresión: esa mirada no se recupera.
4. **Cada hallazgo lleva evidencia:** archivo y línea, pasos para repetirlo, captura o medida. Sin evidencia, márcalo como opinión.
5. **Separa siempre** lo medido, lo leído en el código y lo que opinas.
6. **Di lo que no pudiste comprobar** y por qué. No inventes medidas, jugadores, fuentes ni resultados. Una auditoría incompleta y honesta vale más que una completa e inventada.
7. **Crítica cruda, no cruel.** Critica el trabajo, no a la persona. Nada de elogios de cortesía: si algo es bueno, demuestra por qué.
8. **Prueba los hallazgos graves dos veces** e intenta refutarlos antes de anotarlos.
9. **Secretos y datos personales:** si encuentras una llave o contraseña, anota solo dónde está, nunca su valor. No escribas datos personales del autor.
10. No copies material de otros juegos. Puedes compararlos.

## 5. Cómo ejecutarlo
Hace falta Node 22 o superior. Para los robots, también Playwright con Chromium (`npm install -g playwright` y `npx playwright install chromium`, si tu equipo no los trae).

```
npm ci
node tools/build.js                # arma dist/
node tools/check.js                # sintaxis y seguridad de las páginas
node tools/i18n.js --comprobar     # traducciones completas
node tools/sim.js                  # reglas y economía
sh tools/roblox-test.sh            # reglas en Luau (Linux; descarga Luau oficial)
export NODE_PATH=$(npm root -g)    # si Playwright está instalado de forma global
node tools/bot.js 3                # un robot juega en 2D (varios minutos)
node tools/bot3d.js                # un robot juega en 3D
node tools/bot-brazalete.js        # controles nuevos y La Tira
node tools/tira-android.js         # cuentas de La Tira en Java (necesita Java)
node tools/bot-guardado.js         # partidas guardadas
node tools/bot-ruta.js             # niveles, anuncios, tienda y juego en compañía
node tools/bot-idiomas.js          # recorre los idiomas
node tools/pantallas.js            # 20 tamaños de pantalla (LETRA=ancha simula otras letras)
node tools/ganancias.js            # simulación de ganancias
node tools/mercado.js              # simulación de Roblox
sh tools/roblox-archivo.sh         # arma el .rbxl para Roblox Studio (Linux)
```

Que las pruebas pasen no demuestra que el juego esté bien: **audita también las pruebas**. Di qué no cubren y cuáles pasarían aunque el juego estuviera roto.

## 6. Qué revisar

### A. Código y archivos
- Lee completo el código propio de `src/`, `tools/` y `roblox/src/`. Los archivos generados (`dist/`, `Datos.luau`, `Mundo.luau`, `Golden.luau`) se revisan por su generador y por muestreo.
- Errores, casos límite, carreras, fugas de memoria, código muerto o repetido, nombres confusos y funciones demasiado largas.
- Partidas guardadas: pérdida, corrupción, versiones viejas, dos pestañas abiertas, disco lleno, importar y exportar.
- Igualdad real entre `core.js` y `Reglas.luau`; busca reglas que las pruebas no comparen.
- Facilidad de mantenimiento: ¿podría otra persona continuarlo? ¿Qué se rompe primero si crece?
- Archivos que sobran, documentos que se contradicen y restos de la antigua edición Ánima.

### B. Seguridad y legalidad
- Trampas, inyección de código, partidas manipuladas, juego en compañía, permisos y dependencias. En Roblox: qué acepta el servidor sin comprobar, compras repetidas y pérdida de datos.
- Menores de edad, anuncios, privacidad, compras, azar y presión para pagar o volver.
- Derechos de autor, parecidos con otras obras, licencias de letras y uso de la palabra «Roblox». Señala riesgos; no des por cerrada una consulta legal.

### C. Rendimiento
Mide, con el equipo y el método anotados:
- tamaño de descarga, tiempo hasta poder jugar, memoria tras 20 minutos;
- cuadros por segundo: mediana y el peor 1 %, en 2D y 3D, con procesador normal y 4 veces más lento;
- las cinco funciones que más tiempo gastan y cuánto se ganaría al mejorarlas.

Aclara que un navegador simulado no equivale a un celular real.

### D. Jugabilidad, funciones y mecánicas
- Los primeros 5 minutos: ¿se entiende qué hacer? ¿Dónde se iría la gente?
- Recorre la historia completa, los 100 niveles, el combate, el torneo, la economía, los negocios, las decisiones y el juego en compañía. Si no alcanzas a jugarlo todo, dilo y explica qué revisaste leyendo o simulando.
- Dificultad, ritmo, repetición, recompensas, controles, accesibilidad y claridad de los menús.
- Economía: busca dinero infinito, compras inútiles, estrategias que ganan siempre y puntos donde se deja de avanzar.
- ¿Las decisiones cambian algo de verdad? ¿El 2D y el 3D se justifican los dos?
- Lista cada función prometida en los documentos como: **funciona / a medias / no funciona / no se pudo comprobar**.
- **Pregunta central: ¿es divertido? ¿Por qué volvería alguien mañana?**

### E. Historia, coherencia y verosimilitud
- Contradicciones de trama, tiempo, personajes, nombres y reglas del mundo.
- Personajes con voz propia, motivos creíbles, consecuencias y final.
- ¿Lo que cuenta la historia coincide con lo que se hace al jugar?
- Señala diálogos planos, frases de relleno y tópicos, con una propuesta de mejora para los diez peores.

### F. Idiomas, ortografía y gramática
- Español: ortografía, tildes, puntuación, concordancia y tono, en el juego, los documentos y las páginas.
- Los otros seis: sentido, gramática, naturalidad, géneros y plurales, términos constantes, textos cortados y letras que no se ven.
- Por cada idioma: nota, errores con su corrección (`clave · texto actual · propuesta · motivo`) y seguridad de tu juicio. No te presentes como hablante nativo: di dónde hace falta uno.
- En el código: mensajes, comentarios y nombres con errores.

### G. Arte y técnica
- Valora por separado el 2D vectorial, el píxel, el 3D, la interfaz, las letras, el color, las animaciones y el sonido.
- ¿Tiene identidad propia o parece genérico o hecho por IA? Di exactamente qué lo delata.
- Compara el nivel con juegos independientes de alcance parecido y nómbralos.
- Revisa vertical y horizontal, celular, tableta, monitor, contraste y legibilidad.
- Mérito técnico: qué está bien resuelto, qué es exceso de ingeniería y qué convendría simplificar.

### H. Lanzamiento y negocio
- Qué impide de verdad publicar en cada tienda y en Roblox, según las normas vigentes. Consulta fuentes oficiales y anota la fecha.
- Competencia: al menos ocho juegos comparables en Roblox, móviles, web y Steam, entre ellos fracasos. No mires solo los éxitos.
- **Las dos simulaciones existentes usan supuestos distintos** (`tools/ganancias.js` y `tools/mercado.js`). Explica la diferencia, critica cada supuesto y di cuál conviene conservar o si hay que rehacerlas.

## 7. Cómo calificar
**Gravedad de cada hallazgo**
- **Crítico:** se pierde la partida o el dinero, hay un hueco de seguridad o no se puede jugar.
- **Alto:** rompe una función importante o hará que mucha gente se vaya.
- **Medio:** molesta o confunde, pero se puede seguir.
- **Bajo:** detalle o pulido.

**Notas de 0 a 10**, con uso de toda la escala: 0–2 no funciona, 3–4 débil, 5 pasable, 6–7 bueno, 8 competitivo con lo que se vende, 9–10 sobresaliente. Un 7 se justifica igual que un 3.

Califica por separado: código, seguridad, rendimiento, diversión, funciones, historia, idiomas, arte, originalidad, preparación para el lanzamiento y potencial comercial. No las promedies en una sola nota: di cuáles pesan más y por qué.

## 8. Qué entregas
Todo dentro de `docs/auditoria/2.1.0/`:

| Archivo | Contenido |
|---|---|
| `00-RESUMEN.md` | Una página: veredicto, notas, los cinco problemas más graves, las tres mejores virtudes y qué no pudiste comprobar |
| `01-TECNICA.md` | Partes A, B y C |
| `02-JUEGO.md` | Parte D y tu primera impresión sin editar |
| `03-HISTORIA-E-IDIOMAS.md` | Partes E y F |
| `04-ARTE.md` | Parte G, con capturas |
| `05-NEGOCIO.md` | Parte H y la sección 10 |
| `06-REFLEXION.md` | La sección 9 |
| `HALLAZGOS.csv` | `id,gravedad,area,archivo_linea,que_pasa,como_repetirlo,evidencia,arreglo_sugerido,esfuerzo,seguridad` |
| `datos/` | Medidas, capturas y resultados de los comandos |

Ordena los hallazgos por gravedad. En `esfuerzo` pon pequeño, mediano o grande. En `seguridad` pon alta, media o baja.

Guarda un commit al terminar cada parte, para no perder trabajo si te interrumpen. Si no alcanzas a terminar, deja en `00-RESUMEN.md` lo que falta.

## 9. Reflexión final: ¿qué le espera a este proyecto?
Escríbela al final, cuando ya tengas la evidencia. Sin publicidad y sin compasión:
1. **Qué es en realidad**, en una frase, frente a lo que el autor cree que es.
2. **Qué tiene de único.** Si nada, dilo.
3. **Su futuro más probable** si se publica tal como está hoy y si se corrigen los cinco problemas principales.
4. **Para qué sirve mejor.** Compara estos destinos y ordénalos: negocio en Roblox, juego móvil gratis, juego de pago, portafolio para conseguir trabajo o clientes, base para otros juegos, historieta o novela, proyecto educativo o comunitario, o cerrarlo.
5. **Qué le quitarías** aunque haya costado mucho trabajo.
6. **Qué haría falta creer** para invertirle seis meses más, y cómo comprobarlo barato en dos semanas.
7. **Señales para seguir, cambiar de rumbo o parar**, con números y fechas.
8. **Visión y propósito:** propón una frase para cada uno. Preséntalos como propuesta; decide el autor.
9. **Tu consejo directo:** qué harías mañana si fuera tuyo.

## 10. Base para el plan de negocio y las ganancias
**Nadie puede dar una cifra definitiva antes de tener jugadores.** Entrega una base honesta que se afine con datos reales:
1. **Tabla de supuestos:** instalaciones, visitas, costo por jugador, cuántos vuelven al día 1, 7 y 30, cuántos pagan, cuánto gastan, anuncios vistos y pago por anuncio. Cada uno con valor bajo, medio y alto, fuente, fecha y seguridad.
2. **Simulación** a 12 y 24 meses, por canal y con miles de repeticiones. Muestra ingresos, comisiones, impuestos como punto por consultar con un contador, costos y ganancia neta. Da los resultados malo, típico y bueno (P10, P50 y P90) y la probabilidad de perder dinero. Guarda el código o la hoja en `datos/`.
3. **Costo del tiempo del autor:** calcula también la ganancia por hora con 10 horas semanales.
4. **Punto de equilibrio** y los tres supuestos que más cambian el resultado.
5. **Plan de prueba** con 20 a 50 personas: qué medir, durante cuánto tiempo y qué números harían cambiar la decisión.
6. **Plan de negocio en dos páginas:** cliente, propuesta, canales, precios, costos, riesgos, calendario de 90 días y primer paso.

## 11. Antes de entregar
- ¿Cada hallazgo grave tiene evidencia y se puede repetir?
- ¿Dijiste con claridad qué no comprobaste?
- ¿Las notas coinciden con lo que escribiste?
- ¿El resumen se entiende sin saber programar?
- ¿La tabla de cobertura está completa?
- ¿Solo cambiaste archivos dentro de `docs/auditoria/2.1.0/`?

Termina con un mensaje corto al autor: el veredicto en dos frases, los tres arreglos más urgentes y el enlace a tu rama.
