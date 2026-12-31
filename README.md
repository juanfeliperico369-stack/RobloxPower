# Brazaletes del Poder

**RPG de acción estilo cómic y anime** para jugadores de 7 a 25 años: entrena en el Dojo, levanta tu negocio en Ciudad Forja, sobrevive a la Noche y conquista el **Torneo Mundial de 100**, donde perder cuesta poder pero nunca tus brazaletes. Funciona **sin internet** y tiene una versión en preparación para Roblox.

**Página oficial:** https://juanfeliperico369-stack.github.io/RobloxPower/oficial/ (jugar, descargas para Windows, Mac y Linux, tiendas y privacidad)

| Versión | Jugar en 2D | Jugar en 3D |
|---|---|---|
| **2.1.0** · un solo juego | https://juanfeliperico369-stack.github.io/RobloxPower/ | [/3d/](https://juanfeliperico369-stack.github.io/RobloxPower/3d/) |

**Idiomas:** español, [English](https://juanfeliperico369-stack.github.io/RobloxPower/en/), [Português](https://juanfeliperico369-stack.github.io/RobloxPower/pt/), [Français](https://juanfeliperico369-stack.github.io/RobloxPower/fr/), [Русский](https://juanfeliperico369-stack.github.io/RobloxPower/ru/), [日本語](https://juanfeliperico369-stack.github.io/RobloxPower/ja/) y [简体中文](https://juanfeliperico369-stack.github.io/RobloxPower/zh/), en las dos ediciones, en 2D y en 3D.

**Gratis:** todo se gana jugando. En las apps hay un anuncio por nivel y una versión completa opcional de 2,99 USD.

**Un solo juego:** la versión para dispositivos (web, Android, Windows, Mac y Linux) y la que se hace para Roblox comparten reglas, mundo e historia. Trae dificultad ajustable, zonas que se abren con la historia o todas abiertas, y pausas saludables.

**Nuevo en 2.1:** controles propios (**El Brazalete**: una gema que se toca, se mantiene o se desliza), contra, golpe cargado y Despertar; **La Tira**, para seguir jugando en la barra de tareas del PC o en la barra de notificaciones de Android; semillas de tinta y 12 bichos. Todo en el [**reporte completo**](docs/REPORTE-COMPLETO.md) ([PDF](docs/REPORTE-COMPLETO.pdf)).

**Desde la 2.0 · taller de luz:** día y noche, sombras suaves, reflejos en el agua, niebla, haces de luz, nubes y materiales, sin perder la tinta de cómic. El 3D ya pelea igual que el 2D: golpe, poder del elemento y esquiva. Guardado a prueba de cierres, datos dañados y dos pestañas. Ver [`docs/ESTILO.md`](docs/ESTILO.md) §9.

**El 3D propio:** la vista 3D usa un motor WebGL hecho aquí, sin librerías, con trazo de cómic. Corre sobre las mismas reglas y abre tu misma partida. El mismo mundo se levanta en Roblox desde un solo archivo (`src/mundo3d.js`). Ver [`docs/3D-Y-ROBLOX.md`](docs/3D-Y-ROBLOX.md).

**Sobre las APK:** las Releases de GitHub tienen archivos **sin firmar** o de **prueba**, que no son oficiales. Las APK oficiales se firman con las llaves del autor, que no están en el repositorio (`tools/firmar.sh`); sus huellas están en [`SECURITY.md`](SECURITY.md). Un APK con otra huella no es oficial.

## Qué hay dentro
- **8 zonas**: Plaza, Dojo, Forja, Tierras Rotas, Coliseo, Bosque de la Niebla, Huertos del Valle y Villa Serena.
- **Historia en 5 actos con 12 decisiones, 2 finales y tu propia novela**, 10 misiones secundarias, Códice de 7 fragmentos, 12 personajes.
- **7 elementos**, brazaletes por calidad y maestría, estilos marciales, ligas, clanes, eventos, logros, pesca, cocina, casa y mascotas.
- **La Ruta:** 100 niveles, 5 temporadas y 74 piezas para vestirte. **En compañía:** hasta 4 personas, por internet o red local.
- **Ética:** nada de lo que se vende da poder, sin cajas de botín pagadas, lo comprado no se pierde, chat seguro de frases fijas.
- **Roblox:** el núcleo de reglas ya está traducido a Luau y verificado (7.867 casos idénticos a la versión web) en [`roblox/`](roblox/), y el mundo 3D ya se construye allí con estilo propio.

## Documentos
[**La historia completa**](docs/HISTORIA-COMPLETA.md) ([PDF](docs/HISTORIA-COMPLETA.pdf)) · [**Negocio, lanzamiento y comunidad**](docs/MERCADO-Y-LANZAMIENTO.md) · [**Plan de Roblox**](docs/PLAN-ROBLOX.md) · [**Publicar paso a paso**](docs/PUBLICAR.md)

[Plan único](docs/PLAN-UNICO.md) · [Historia viva](docs/HISTORIA-VIVA.md) · [Estilo](docs/ESTILO.md) · [Biblia del proyecto](docs/BIBLIA.md) · [3D y Roblox](docs/3D-Y-ROBLOX.md) ([PDF](docs/BIBLIA.pdf)) · [Guía técnica](docs/GUIA.md) · [Bitácora](docs/BITACORA.md) · [Relevo](docs/RELEVO.md) · [Mercado y lanzamiento](docs/MERCADO-Y-LANZAMIENTO.md) · [Derechos de autor](docs/DERECHOS-DE-AUTOR.md) · [Patentes](docs/PATENTES.md) · [Evidencia SHA-256](docs/EVIDENCIA.md) · [Seguridad](SECURITY.md)

## Desarrollo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 && node tools/pantallas.js   # juega solo · revisa 20 tamaños de pantalla
node tools/bot3d.js
sh tools/roblox-test.sh
```

## Licencia
© 2026 el autor de «Brazaletes del Poder». **Todos los derechos reservados** ([LICENSE](LICENSE)). El código es público para jugar, estudiar y auditar, no para copiar ni redistribuir. Componentes de terceros: [NOTICE](NOTICE).
