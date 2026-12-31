# Reporte del estado del proyecto · 22-dic-2026 (histórico)

> Reemplazado por `docs/REPORTE-COMPLETO.md`.

Para el autor. Versiones publicadas: **Original 0.15.1** y **Ánima 1.7.1**. Escrito por Claude A.
Las cifras económicas son **estimaciones con supuestos explícitos**, no un avalúo ni una promesa de ingresos.

## 1. En una frase
El juego web y Android está **terminado en contenido y estable**; la versión Roblox está **escrita pero nunca se ha probado en Roblox Studio**. Lo que falta para lanzar ya no es programar: son **pasos tuyos** (llaves, cuentas, registro), **pruebas con personas reales** y **pulir el arte y la versión Roblox**.

## 2. En qué fase estamos
| Fase | Qué es | Estado |
|---|---|---|
| H · Historia viva | Crónicas procedurales, temporadas, Anales, rival que recuerda, cosméticos | Completada |
| F1 · Estabilizar | `main`, web publicada, APK automáticos | Completada (faltan tus 4 secretos de firma) |
| F2 / F2b · 3D completo | Todo el 2D jugable en 3D: historia, torneo, bosque, granja, casa, jefes, Códice, amigos, chat | Completada |
| F3 · Roblox | Mismas reglas en Luau (5669/5669 casos iguales a la web), combate, torneo, tienda con Robux | **Completa en código, sin probar en Studio** |
| F4 · Beta | Medición, idiomas, pruebas con personas | **En curso:** medición e idiomas hechos; **faltan las personas** |
| F5 · Auditoría y lanzamiento | Tiendas, registros, campaña | No empezada |

**Estamos al final de la F4.** El siguiente paso real es poner el juego en manos de 20 a 50 jugadores.

## 3. Lo que hay hoy (medido)
- **Dos ediciones**, cada una en español, inglés y portugués, en 2D y 3D: 12 páginas en vivo, funcionan sin internet.
- **APK de prueba de las dos ediciones**, compilados por GitHub en cada versión. Se instalan, pero no sirven para Google Play hasta que crees las llaves.
- **Contenido:**
  - historia de 4 actos y epílogo, con 2 finales;
  - 10 misiones secundarias y crónicas procedurales que no se acaban;
  - torneo de 100 jugadores en 3 fases y 4 ligas;
  - 8 zonas;
  - tycoon, granja, pesca, cocina, casa, mascotas, clanes, Códice y logros.
- **Ética:** sin cajas de botín, cosméticos que no dan poder, pausas saludables (en Ánima), chat de frases seguras y cero datos personales.
- **Pruebas automáticas** en cada cambio:
  - bots que juegan partidas completas en 2D y en 3D;
  - prueba de idiomas;
  - paridad web–Roblox;
  - análisis de seguridad (CodeQL).
- **Tamaño del proyecto:**
  - código del juego: 460 KB;
  - Roblox: 275 KB, sin contar las pruebas generadas;
  - herramientas: 158 KB;
  - 14 documentos (≈26.000 palabras), entre ellos la Biblia, los derechos, las patentes y el mercado;
  - 68 versiones guardadas desde el 4-nov-2026, que sirven de prueba de autoría.

## 4. Lo que falta
### Solo tú puedes hacerlo
1. **Firmas de Android:** crear los 4 secretos en GitHub (`BDP_ORIGINAL_KEYSTORE`/`_PASSWORD`, `BDP_ANIMA_KEYSTORE`/`_PASSWORD`). Sin eso no hay APK oficial.
2. **Cuenta de Google Play** (pago único de 25 USD). Además:
   - ficha de la tienda;
   - clasificación de contenido;
   - política de privacidad publicada;
   - como el juego es para menores, cumplir el programa de familias de Google.
   Con las reglas que conozco, una cuenta personal nueva debe hacer una **prueba cerrada con al menos 12 personas durante 14 días** antes de publicar. Verifícalo al crear la cuenta.
3. **Roblox:**
   - cuenta verificada;
   - abrir el proyecto en Roblox Studio;
   - crear los productos de pago y pasar sus IDs;
   - responder el cuestionario de madurez;
   - activar la traducción automática.
4. **Registros:** la obra en la DNDA (gratis) y la marca en la SIC (con costo).
5. **Pruebas con 20 a 50 personas.** Cada una copia su código de medición en Ajustes y te lo manda.

### Hay que hacerlo con las IA, después de las pruebas
- **Probar y ajustar Roblox en Studio:** escala, luces, rendimiento, combate y el torneo con varios jugadores. Es el **mayor riesgo técnico**: el código pasa sus pruebas, pero nadie lo ha visto correr dentro de Roblox.
- **Corregir lo que digan los jugadores:** dificultad, ritmo de las primeras sesiones y textos confusos.

## 5. Qué habría que mejorar (valoración honesta)
| Área | Estado | Qué mejorar | Prioridad |
|---|---|---|---|
| Retención real | **Desconocida** | Medirla con personas. Es lo que más pesa en los ingresos | Máxima |
| Roblox | Sin probar | Prueba en Studio, arte propio en 3D, avatar R15 (da +42 % en DevEx desde 2026) | Máxima |
| Arte | Dibujado por código: limpio y coherente, pero sencillo | Ilustraciones de portada, personajes y tráiler hechos por un artista | Alta |
| Sonido | Sintetizado | Música y efectos con más personalidad | Media |
| Traducciones | Hechas por IA | Revisión por hablantes nativos, sobre todo en portugués de Brasil (mercado grande de Roblox) | Media |
| 3D | Probado en emulación sin GPU (36–50 fps) | Medirlo en 2–3 celulares reales de gama baja | Media |
| Multijugador | Bots en web y APK; real solo en Roblox | Suficiente para lanzar; el multijugador real se queda en Roblox | Baja |
| Coordinación entre IA | Ayer hubo trabajo duplicado | Avisar en el buzón **antes** de empezar algo, no después | Baja |
| Nombre del repositorio | Incluye «Roblox» | No importa internamente, pero **no uses «Roblox» en el nombre ni en la marca del juego** | Aviso |

## 6. Valor económico (estimado)
Un juego sin jugadores vale por lo que costaría rehacerlo y por su propiedad intelectual. Uno con jugadores vale por lo que gana.

| Método | Valor estimado | Cómo se calculó |
|---|---|---|
| **Costo de rehacerlo** (equipo pequeño de Latinoamérica) | **35.000–60.000 USD** | Unos 10–14 meses-persona: programación, diseño de juego, 3D propio, versión Roblox y documentación, a 3.000–4.500 USD por mes-persona |
| Costo de rehacerlo (tarifas de EE. UU.) | 120.000–170.000 USD | Mismo esfuerzo a 10.000–12.000 USD por mes-persona |
| **Precio de venta hoy** (sin jugadores) | **2.000–15.000 USD** | Los juegos sin publicar se venden muy por debajo de su costo: el comprador paga por la tracción, no por el código |
| Con tracción | 1,5–3 veces la ganancia anual | Es la referencia habitual de compraventa de juegos de Roblox con ingresos estables |

**Lectura:** hoy el proyecto vale mucho más **para ti**, como base para crecer, que para un comprador. Su valor se multiplica solo cuando haya jugadores que vuelven. Los registros (DNDA y SIC) protegen ese valor.

## 7. Simulación de ganancias (24 meses)
Simulación Monte Carlo de 4.000 corridas por escenario en Roblox (`node tools/mercado.js`).
- **Supuestos:** DevEx a 0,0038 USD/Robux; el creador recibe el 70 %.
- **Cómo leer la tabla:** P50 es el resultado del medio. P10 y P90 son los casos malo y bueno.

| Escenario | Qué supone | Ingreso neto 24 meses (P10 · **P50** · P90) | Jugadores al mes (pico) |
|---|---|---|---|
| Conservador | Sin comunidad ni promoción | 20 · **57** · 167 USD | ≈900 |
| Base | Videos constantes en TikTok/Shorts, anuncios pequeños, actualización cada 2 semanas | 201 · **3.376** · 12.978 USD | ≈20.000 |
| Base con 3D | Como «base», más el mundo 3D (hipótesis sin medir) | 536 · **4.517** · 16.275 USD | ≈23.000 |
| Optimista | Un creador grande lo empuja y Roblox lo recomienda | 85.404 · **282.335** · 831.351 USD | ≈685.000 |

**Otros ingresos posibles:**
- **Google Play:** gratis y sin anuncios a menores. Un pago opcional de apoyo de unos 3 USD, con 1 % de conversión, daría 100–500 USD al año por cada 5.000–20.000 descargas. Es pequeño: Play sirve para **dar a conocer** el juego, no para ganar dinero.
- **Más adelante:** licencias, mercancía o una serie corta en video, solo si el juego despega.

**Lectura honesta:**
- Lo más probable, si se trabaja con constancia, es el escenario base: **unos miles de dólares en dos años**.
- El optimista existe, pero depende de un empujón viral que no se controla.
- **Lo que más mueve el resultado es la retención** (cuántos vuelven al día 1 y al día 30); después, el tráfico. Por eso hay que medir con personas antes de gastar en anuncios.

## 8. Cuánto falta para un producto terminado y listo para lanzar
| Producto | Qué falta | Tiempo estimado |
|---|---|---|
| Web y Android (beta pública) | Llaves, cuenta de Play, ficha y política de privacidad, prueba cerrada de 14 días | **2–4 semanas** (lo marca sobre todo la prueba de 14 días) |
| Roblox (lanzamiento) | Studio, arte 3D, R15, productos de pago, pruebas con varios jugadores | **6–10 semanas** |
| Lanzamiento completo y pulido | Lo anterior, más ajustes tras la beta, tráiler, redes y evento de lanzamiento | **≈8–12 semanas** desde que empieces los pasos tuyos |

En contenido, el juego está **≈90 %** listo. En pulido para lanzar, **≈60–70 %**. Lo que falta es probar con personas, el arte y Roblox, no más funciones.

## 9. Plan y pasos a seguir
**Semana 1–2: lo tuyo y la beta**
1. Crear los 4 secretos de firma y la cuenta de Google Play. Con eso salen los APK oficiales.
2. Registrar la obra en la DNDA. Iniciar la marca en la SIC.
3. Buscar 20–50 probadores (familia, colegio, amigos, un grupo de Discord) y 12 de ellos para la prueba cerrada de Google Play.
4. Abrir cuentas en redes sociales y grabar clips del juego para un tráiler de 30 s.

**Semana 2–4: medir y corregir (IA)**

5. Recoger los códigos de medición. Meta: D1 ≥ 25 %.
6. Corregir lo que digan los probadores. No agregar funciones nuevas.
7. Publicar la beta en Google Play (Ánima primero).

**Semana 3–10: Roblox**

8. Abrir el proyecto en Studio. Claude B ajusta mundo, combate y torneo con lo que veas.
9. Arte 3D propio y avatar R15. Crear los productos de pago y pasar sus IDs.
10. Prueba con 10–20 jugadores a la vez en un servidor privado.

**Semana 9–12: lanzamiento**

11. Evento «Primer Festival del Origen» en Roblox, un fin de semana.
12. Videos diarios. Anuncios pequeños (20–60 USD por semana) **solo si D1 ≥ 20 %**.
13. Temporada 2 cada 6–8 semanas: una liga o evento, un fragmento de historia y cosméticos de compra directa.

**Reglas que siguen:** nadie sube directo a `main` sin pruebas en verde; sin cajas de botín; sin datos personales; las IA avisan en el buzón antes de empezar algo.
