# Brazaletes del Poder

**RPG de acción estilo cómic y anime** para jugadores de 7 a 25 años: entrena en el Dojo, levanta tu negocio en Ciudad Forja, sobrevive a la Noche y conquista el **Torneo Mundial de 100**, donde perder cuesta poder pero nunca tus brazaletes. Hecho para Roblox, con una versión web que funciona **sin internet**.

| Edición | Jugar en la web | Android |
|---|---|---|
| **Original** · v0.8.1 (la idea del autor) | https://juanfeliperico369-stack.github.io/RobloxPower/ | Release `v0.8.1` (APK y AAB firmados) |
| **Ánima** · v1.0.0 (segunda versión mejorada) | https://juanfeliperico369-stack.github.io/RobloxPower/anima/ | Release `anima-v1.0.0` |

Las dos son el mismo juego (mismas reglas y mismo formato de partida) con distinta identidad y firma. Ánima suma dificultad ajustable, zonas que se abren con la historia, viñetas de cómic por acto y pausas saludables. Ver [`docs/SEGUNDA-VERSION.md`](docs/SEGUNDA-VERSION.md).

## Qué hay dentro
- **8 zonas**: Plaza, Dojo, Forja, Tierras Rotas, Coliseo, Bosque de la Niebla, Huertos del Valle y Villa Serena.
- **Historia en 4 actos y 2 finales**, 10 misiones secundarias, Códice de 7 fragmentos, 12 personajes.
- **7 elementos**, brazaletes por calidad y maestría, estilos marciales, ligas, clanes, eventos, logros, pesca, cocina, casa y mascotas.
- **Ética:** sin cajas de botín pagadas, lo comprado no se pierde, chat seguro de frases fijas.
- **Roblox:** el núcleo de reglas ya está traducido a Luau y verificado (3745 casos idénticos a la versión web) en [`roblox/`](roblox/).

## Documentos
[Biblia del proyecto](docs/BIBLIA.md) ([PDF](docs/BIBLIA.pdf)) · [Guía técnica](docs/GUIA.md) · [Bitácora](docs/BITACORA.md) · [Relevo](docs/RELEVO.md) · [Mercado y lanzamiento](docs/MERCADO-Y-LANZAMIENTO.md) · [Derechos de autor](docs/DERECHOS-DE-AUTOR.md) · [Patentes](docs/PATENTES.md) · [Evidencia SHA-256](docs/EVIDENCIA.md) · [Seguridad](SECURITY.md)

## Desarrollo
```
npm install
node tools/build.js && node tools/check.js && node tools/sim.js
node tools/bot.js 3 original && node tools/bot.js 3 anima
sh tools/roblox-test.sh
```

## Licencia
© 2026 el autor de «Brazaletes del Poder». **Todos los derechos reservados** ([LICENSE](LICENSE)). El código es público para jugar, estudiar y auditar, no para copiar ni redistribuir. Componentes de terceros: [NOTICE](NOTICE).
