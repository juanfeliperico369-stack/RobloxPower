# Reporte del estado del proyecto · Brazaletes del Poder · 22-dic-2026

> Escrito por Claude B para el autor. Las cifras de dinero son estimaciones con supuestos explícitos, no promesas.

## 1. En una frase
El juego web (2D y 3D, dos ediciones, tres idiomas) está **completo y publicado (v0.15.1 / Ánima 1.7.1)**. Estamos en la **fase F4 · Beta**. Falta lo que solo se puede hacer con personas reales, con tus cuentas o en Roblox Studio. Para un lanzamiento serio faltan **unas 3 a 4 semanas para la web y Google Play**, y **unas 8 a 10 semanas para Roblox**.

## 2. En qué fase estamos
| Fase | Qué es | Estado |
|---|---|---|
| H · Historia viva | Crónicas procedurales, temporadas, Anales, rival que recuerda, armario | Completado |
| F1 · Estabilizar | `main` y publicación, CI, skills compartidas | Completado; faltan los 4 secretos de firma (tú) |
| F2 / F2b · 3D completo | Todo el 2D jugable en 3D (historia entera, jefes, torneo, Bosque, Huertos, secundarias, Códice, clanes, amigos, casa, chat…) | Completado y probado por un robot en cada cambio |
| F3 · Roblox jugable | Servidor con autoridad, combate, historia, torneo, cofres, tienda con Robux sin pagar por poder, bloqueo de sesión, interfaz | Completado **en código**; **nunca probado en Roblox Studio** |
| **F4 · Beta** | Medición sin datos personales (web y Roblox), idiomas EN/PT, pruebas con personas | **En proceso:** medición e idiomas hechos; **faltan las pruebas con 20 a 50 personas** |
| F5 · Auditoría y lanzamiento | Prueba completa, tiendas, DNDA y SIC, campaña | No empezado |

## 3. Qué hay hoy (lo que ya vale)
- **Dos ediciones:** la Original (tu idea) y Ánima (la segunda versión, con dificultad, pausas saludables y zonas que se abren con la historia).
- **Cada edición tiene:** juego web 2D, mundo 3D propio (WebGL sin librerías), funciona sin conexión (PWA), APK y AAB de Android, en español, inglés y portugués.
- **Contenido:**
  - historia de 31 misiones en 4 actos y un epílogo, con 2 finales;
  - Crónicas que nunca se acaban;
  - torneo de 100 jugadores con 3 fases y ligas;
  - 7 elementos, forja, estilos de combate, tycoon, granja, pesca, cocina y Bosque de la Niebla;
  - 10 secundarias, 7 páginas del Códice, clanes semanales y 27 logros;
  - amigos y grupo, casa, mascotas y armario de cosméticos.
- **Roblox:** el mismo núcleo de reglas traducido a Luau. Da exactamente lo mismo que la web en 5.669 casos de comparación.
- **Calidad:** cada cambio se revisa solo: seguridad (CSP y CodeQL), simulación de reglas, igualdad con Roblox, traducciones y el robot que juega el 3D (69 y 71 comprobaciones).
- **Documentación:** Biblia, patentes posibles, derechos de autor, mercado, estilo, relevo y bitácora.
- **Tamaño del trabajo:** unos 440 KB de código del juego, 275 KB de Luau escrito a mano, 160 KB de herramientas y 175 KB de documentos. Equivale a unas 25.000 a 30.000 líneas normales de código.

## 4. Lo que falta (en orden de importancia)
### Solo tú puedes
1. **Los 4 secretos de firma de Android en GitHub.** Sin ellos no hay APK oficial para Google Play.
2. **Pruebas con 20 a 50 personas.** Es lo más importante del proyecto: nadie ajeno lo ha jugado todavía y no sabemos cuánta gente vuelve al día siguiente (D1) ni a los 7 días (D7).
3. **En Roblox:**
   - probar en Studio;
   - activar R15;
   - crear los productos y poner sus IDs;
   - activar la traducción automática;
   - llenar el cuestionario de madurez;
   - activar el acceso a DataStore.
4. **Cuentas y trámites:**
   - la cuenta de desarrollador de Google Play (pago único de 25 USD);
   - el registro de la obra en la DNDA (gratis, en línea);
   - la marca en la SIC (con costo; tarifa vigente en su página);
   - el dominio y las redes.

### Lo hacemos las IA
5. **Sonido en el 3D.** El 2D tiene efectos de sonido; el 3D está mudo. Es lo que más se nota al jugar.
6. **Política de privacidad pública.** Google Play la exige. Es fácil, porque el juego no recoge datos personales.
7. **Ficha de Google Play:** capturas, video corto, textos en 3 idiomas y clasificación de edad.
8. **Quitar el «beta» del 3D** después de la prueba con personas y de pulir los controles táctiles en celulares modestos.
9. **Roblox después de Studio:**
   - corregir lo que salga;
   - modelos propios en lugar de bloques, con el contorno de cómic;
   - probar el torneo con varios jugadores reales en un servidor.

## 5. Qué habría que mejorar (honesto)
| Área | Cómo está | Qué mejorar |
|---|---|---|
| **Retención (lo que más pesa)** | Sin datos reales | Beta con personas; ajustar los primeros 10 minutos con lo que se mida |
| **Arte** | Propio y coherente (cómic), pero hecho con código: el 3D es de bloques | Para Roblox y la ficha de tienda, un paquete de arte mejor: personajes, zonas, iconos y tráiler |
| **Sonido y música** | Solo efectos en el 2D; nada en el 3D; sin música | Efectos en el 3D y música sencilla original |
| **Multijugador** | Web y APK con jugadores simulados; Roblox con multijugador real, pero sin probar | Probar el torneo de Roblox con 10 a 20 personas reales |
| **Descubrimiento** | Sin comunidad ni redes | Empezar las redes **antes** de lanzar (riesgo n.º 1 de todo juego de Roblox) |
| **Dos IA a la vez** | Hubo trabajo repetido una vez (el 21-dic) | Repartir por fases y mirar el buzón antes de empezar (ya acordado) |

## 6. Valoración económica (cuánto vale hoy)
Hay tres formas de calcularlo. Ninguna es exacta: un juego sin jugadores vale por lo que costaría hacerlo y por lo que promete.

| Método | Cálculo | Valor estimado |
|---|---|---|
| **Costo de reposición** (lo que costaría pagarle a un equipo para hacerlo) | 8 a 14 meses-persona de trabajo senior: lógica de juego, motor 3D propio, port a Roblox, idiomas, pruebas y documentación | **25.000 a 45.000 USD** con tarifas de Latinoamérica · **60.000 a 110.000 USD** con tarifas de EE. UU. |
| **Mercado hoy** (lo que pagaría un comprador por la propiedad intelectual sin usuarios) | Los juegos sin tracción se venden con un gran descuento sobre su costo | **5.000 a 20.000 USD** |
| **Ingresos esperados** (después de lanzar; se suelen valorar en 1 a 3 años de ganancia) | Depende casi todo de la retención y la distribución (§7) | De **casi 0** (si no despega) a **más de 300.000 USD** (si se vuelve viral) |

**Lectura:** hoy el proyecto vale sobre todo como **activo terminado y documentado**: unos 25.000 a 45.000 USD de trabajo en tarifas locales. Su valor de mercado real se decide en la beta y en el lanzamiento. Lo que más lo sube es tener **datos de retención buenos** y **una comunidad**, no más funciones.

## 7. Simulación de ganancias (Roblox, 24 meses)
Monte Carlo de 4.000 corridas por escenario (`node tools/mercado.js`; el escenario «bueno» se agregó para este reporte con los supuestos de la tabla). El creador recibe el 70 % de los Robux y DevEx paga 0,0038 USD por Robux. Ya se restaron los anuncios.

| Escenario | Supuestos principales | Ganancia neta en 24 meses (P10 · **mediana** · P90, USD) | Jugadores al mes en el pico | Mes en que supera 1.000 USD/mes |
|---|---|---|---|---|
| Conservador | Sin comunidad ni anuncios; 400 nuevos/mes; D1 18 % | 20 · **57** · 167 | ≈ 900 | No llega |
| Base | Videos constantes, 60 USD/mes de anuncios; 4.000 nuevos/mes; D1 26 % | 201 · **3.376** · 12.978 | ≈ 20.000 | No llega |
| Base con 3D *(hipótesis)* | Como base, con +2 puntos en D1 por el mundo 3D | 536 · **4.517** · 16.275 | ≈ 23.000 | No llega |
| **Bueno** | Comunidad activa y 3 a 5 creadores pequeños; 12.000 nuevos/mes; D1 29 %; 150 USD/mes de anuncios | 7.399 · **28.622** · 96.191 | ≈ 100.000 | Mes 11 |
| Optimista | Un creador grande lo empuja y Roblox lo recomienda; 40.000 nuevos/mes; D1 32 % | 85.404 · **282.335** · 831.351 | ≈ 685.000 | Mes 2 |

**Otros ingresos, aparte de Roblox:**
- **Web y APK:** son gratis y sin anuncios a menores, así que no dan dinero directo; sirven para la comunidad y la beta. Si se quiere, un pago único de apoyo en Google Play: 1 a 3 USD, con una comisión de 10 a 15 % para Google.
- **Bono de Roblox:** puede subir al pago de 0,0054 USD por Robux en el gasto de adultos de EE. UU., solo si el juego usa avatares R15.

**Qué decide el resultado (en orden):**
1. La retención al día siguiente (D1) y a los 30 días (D30).
2. La cantidad de jugadores nuevos (distribución).
3. El porcentaje que paga.

Por eso la prueba con personas va antes que todo lo demás.

## 8. Qué tanto falta para un producto terminado
| Parte | Avance hacia un lanzamiento preciso |
|---|---|
| Juego web 2D | ≈ 90 % (falta la beta con personas y ajustes) |
| Mundo 3D web | ≈ 80 % (falta el sonido, quitar el «beta» y pulir el táctil) |
| Android (APK/AAB) | ≈ 75 % (faltan la firma, la privacidad y la ficha de Play) |
| Roblox | ≈ 55 % (código completo, pero 0 pruebas en Studio y sin arte propio en 3D) |
| Lanzamiento (marca, redes, trámites) | ≈ 15 % |
| **Total del proyecto** | **≈ 70 %** |

## 9. El plan y los pasos que siguen
### Etapa 1 · Web y Android listos para lanzar (semanas 1 a 4)
1. **Tú, semana 1:**
   - crear los 4 secretos de firma;
   - abrir la cuenta de Google Play;
   - registrar la obra en la DNDA;
   - reservar el nombre en redes.
2. **IA, semanas 1 y 2:**
   - sonido en el 3D;
   - política de privacidad pública;
   - ficha de Google Play en 3 idiomas;
   - tráiler de 30 s con escenas reales.
3. **Tú con IA, semanas 2 a 4:** beta con 20 a 50 personas (familia, colegio, Discord). Se miran D1, D7 y la sesión media con la medición local, y se corrige lo que digan.
4. **Semana 4:** lanzamiento en Google Play (Ánima primero) y anuncio de la web.

### Etapa 2 · Roblox (semanas 3 a 10)
5. **Tú, semana 3:** probar en Roblox Studio con Rojo, activar R15 y DataStore, y contar qué se siente mal.
6. **IA, semanas 3 a 7:**
   - corregir lo que salga en Studio;
   - modelos propios para las zonas y los personajes;
   - prueba del torneo con 10 a 20 personas.
7. **Tú:** productos y precios en Roblox, traducción automática y cuestionario de madurez.
8. **Semana 8 a 10:** lanzamiento en Roblox con el evento «Primer Festival del Origen».

### Etapa 3 · Crecer (desde la semana 10)
9. Videos cortos constantes; 3 a 5 creadores hispanos pequeños; anuncios pequeños **solo si D1 ≥ 20 %**.
10. Temporadas cada 6 a 8 semanas: liga nueva, un capítulo de historia y cosméticos directos, nunca aleatorios.
11. La marca en la SIC cuando haya tracción. Concursos y fondos (Roblox, festivales indie latinoamericanos).

### Lo próximo que hacemos las IA (sin esperar nada tuyo)
Sonido en el 3D, la política de privacidad y la ficha de Google Play. Roblox queda para después, como pediste. La revisión completa (F5) va al final.
