# 00 · Resumen de la auditoría · 26-dic-2026 · `main` e69d915

## Veredicto
Un juego **bien construido y sorprendentemente completo** que **todavía no ha demostrado que engancha**: ningún desconocido lo ha jugado. Antes de publicar en tiendas hay que arreglar la pérdida de poder por salir del torneo y probarlo con personas.

## Notas (0-10)
| Área | Nota | Peso para decidir |
|---|---|---|
| Diversión | 5 | **muy alto** |
| Potencial comercial | 3 | **muy alto** |
| Preparación para el lanzamiento | 4 | alto |
| Funciones (lo prometido funciona) | 7 | medio |
| Código | 6 | medio |
| Seguridad | 6 | medio |
| Rendimiento | 7 (2D) · 3D sin medir en equipo real | medio |
| Historia | 6 | medio |
| Idiomas | 7 | bajo |
| Arte | 6 | medio |
| Originalidad | 6 | medio |

No hay promedio. Diversión es la que más pesa y la de menor seguridad, porque se apoya en mi juicio y en robots.

## Cinco peores problemas
1. Cerrar la app en la Noche puede quitar hasta el 99 % del poder.
2. Partidas que se pueden perder: dato dañado (web y Roblox), dos pestañas, almacenamiento lleno.
3. Terminar la historia exige ganar un torneo de 100 cuyos rivales crecen contigo.
4. Robots presentados como jugadores reales y «Ranking Mundial», con público infantil.
5. Las pruebas pasan aunque esos problemas existan.

## Tres mejores virtudes
1. Identidad propia en portada e interfaz, y una idea de fondo con corazón.
2. Ligero: menos de 300 KB comprimidos, funciona sin internet, 7 idiomas.
3. Reglas únicas para web y Roblox, verificadas con 7148 casos, sin llaves filtradas.

## Lo que no pude comprobar
30 minutos de juego humano a ciegas · `npm ci` · un celular real · sonido · Roblox Studio · compañía entre dos equipos reales · instalar APK y programas · anuncios y compras reales · búsqueda de marcas · revisión nativa de idiomas · probar los enlaces de la web con mi terminal (vi la página oficial por una herramienta de lectura).

## Segunda pasada (26-dic): qué cambió
- **Negocio:** con datos públicos la ganancia mediana a 12 meses baja de 422 a **5 USD** (05 §4b).
- **Historia:** las 12 decisiones **sí vuelven** más adelante con una frase propia; no lo había reconocido. Lo que sigue sin cambiar es la trama del Acto IV según el final (03).
- **Compañía:** funciona con 4 jugadores, rechaza el quinto y los códigos inválidos, y al cerrar la sala cada quien conserva su partida. Dos hallazgos bajos nuevos (H25, H26).
- **Ocho horas simuladas:** 120 partidas, **ninguna llegó al Epílogo** ni al nivel 80. Refuerza H05 y H07.
- **Evidencia de autoría:** las 119 huellas de archivos presentes coinciden; las 3 restantes son archivos de descarga que no bajé.

## Cobertura
| Parte | Cobertura | Motivo |
|---|---|---|
| `src/core.js`, `ui.js`, `game.js` | muestreada | archivos muy grandes; se siguió guardado, torneo, historia, tienda |
| `src/3d/`, `mundo3d`, `moda`, `arte2d` | muestreada | |
| Resto de `src/` (música, textos, plantillas) | muestreada o no revisada | |
| `tools/` | pruebas ejecutadas; algunas leídas | las de empaquetado no |
| `roblox/` | muestreada | sin Studio |
| `i18n/` | automática completa + muestra de 45 por idioma | |
| `docs/` (segunda pasada) | guía, biblia, historia completa e historia viva, estilo, plan único, plan Roblox, segunda versión, skills, evidencia, productos, bitácora y buzón, leídos en todo o en parte | los archivos largos, en parte; los PDF repiten los documentos |
| Compañía | probada: 4 jugadores en una misma máquina | entre dos equipos reales, sin probar |
| `docs/` en la primera pasada | leídos: mercado, patentes, publicar, derechos, reporte 22-dic, hoja de auditoría; en parte: relevo, 3D, README. **No leídos:** guía, bitácora, biblia, historia completa, historia viva, estilo, plan Roblox, plan único, evidencia, segunda versión, skills, productos, buzón y PDF | tiempo |
| Página publicada y oficial | muestreada | |
| Releases | lista y tamaños | no descargadas |
| Historial de Git y ramas | búsqueda de secretos completa; ramas vistas por resumen | |
| `.claude/`, `.agents/`, `skills-externas.json` | vistazo | |
| Forma de trabajo con varias IA | vistazo | ver abajo |
| Precios, simulaciones, lanzamiento, comunidad | revisados | |
| Decisiones del autor | parcial | |

Sobre trabajar con varias IA: han producido mucho, pero sus documentos se contradicen y nadie ajeno revisa. Conviene una sola fuente de verdad y auditorías cruzadas como esta.
