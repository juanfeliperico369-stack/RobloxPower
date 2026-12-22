# Brazaletes del Poder

**RPG de acción estilo cómic y anime** para jugadores de 7 a 25 años: entrena en el Dojo, levanta tu negocio en Ciudad Forja, sobrevive a la Noche y conquista el **Torneo Mundial de 100**, donde perder cuesta poder pero nunca tus brazaletes. Hecho para Roblox, con una versión web que funciona **sin internet**.

| Edición | Jugar en la web | 3D (beta) | Android |
|---|---|---|---|
| **Original** · v0.15.1 (la idea del autor) | https://juanfeliperico369-stack.github.io/RobloxPower/ | [/3d/](https://juanfeliperico369-stack.github.io/RobloxPower/3d/) | APK y AAB (ver abajo) |
| **Ánima** · v1.7.1 (segunda versión mejorada) | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ | [/anima/3d/](https://juanfeliperico369-stack.github.io/RobloxPower/anima/3d/) | APK y AAB (ver abajo) |

**Idiomas (0.14):** español, [English](https://juanfeliperico369-stack.github.io/RobloxPower/en/) y [Português](https://juanfeliperico369-stack.github.io/RobloxPower/pt/), también en Ánima ([/anima/en/](https://juanfeliperico369-stack.github.io/RobloxPower/anima/en/), [/anima/pt/](https://juanfeliperico369-stack.github.io/RobloxPower/anima/pt/)) y en 3D. La partida es la misma en los tres idiomas y el selector está en la portada y en Ajustes.

Las dos son el mismo juego (mismas reglas y mismo formato de partida) con distinta identidad y firma. Ánima suma dificultad ajustable, zonas que se abren con la historia, viñetas de cómic por acto y pausas saludables. Ver [`docs/SEGUNDA-VERSION.md`](docs/SEGUNDA-VERSION.md).

**Nuevo en 0.9 · el 3D propio:** la vista 3D usa un motor WebGL hecho aquí, sin librerías, con trazo de cómic. Corre sobre las mismas reglas y abre tu misma partida. El mismo mundo se levanta en Roblox desde un solo archivo (`src/mundo3d.js`). Ver [`docs/3D-Y-ROBLOX.md`](docs/3D-Y-ROBLOX.md).

**Sobre las APK:** las Releases de GitHub tienen archivos **sin firmar** o de **prueba**, que no son oficiales. Las APK oficiales se firman con las llaves del autor, que no están en el repositorio (`tools/firmar.sh`); sus huellas están en [`SECURITY.md`](SECURITY.md). Un APK con otra huella no es oficial.

## Qué hay dentro
- **8 zonas**: Plaza, Dojo, Forja, Tierras Rotas, Coliseo, Bosque de la Niebla, Huertos del Valle y Villa Serena.
- **Historia en 4 actos y 2 finales**, 10 misiones secundarias, Códice de 7 fragmentos, 12 personajes.
- **7 elementos**, brazaletes por calidad y maestría, estilos marciales, ligas, clanes, eventos, logros, pesca, cocina, casa y mascotas.
- **Ética:** sin cajas de botín pagadas, lo comprado no se pierde, chat seguro de frases fijas.
- **Roblox:** el núcleo de reglas ya está traducido a Luau y verificado (3745 casos idénticos a la versión web) en [`roblox/`](roblox/), y el mundo 3D ya se construye allí con estilo propio.

## Documentos
[Plan único](docs/PLAN-UNICO.md) · [Historia viva](docs/HISTORIA-VIVA.md) · [Estilo](docs/ESTILO.md) · [Biblia del proyecto](docs/BIBLIA.md) · [3D y Roblox](docs/3D-Y-ROBLOX.md) ([PDF](docs/BIBLIA.pdf)) · [Guía técnica](docs/GUIA.md) · [Bitácora](docs/BITACORA.md) · [Relevo](docs/RELEVO.md) · [Mercado y lanzamiento](docs/MERCADO-Y-LANZAMIENTO.md) · [Derechos de autor](docs/DERECHOS-DE-AUTOR.md) · [Patentes](docs/PATENTES.md) · [Evidencia SHA-256](docs/EVIDENCIA.md) · [Seguridad](SECURITY.md)

## Desarrollo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 original && node tools/bot.js 3 anima
node tools/bot3d.js original && node tools/bot3d.js anima
sh tools/roblox-test.sh
```

## Licencia
© 2026 el autor de «Brazaletes del Poder». **Todos los derechos reservados** ([LICENSE](LICENSE)). El código es público para jugar, estudiar y auditar, no para copiar ni redistribuir. Componentes de terceros: [NOTICE](NOTICE).
