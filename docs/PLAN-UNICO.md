# PLAN ÚNICO · Brazaletes del Poder (vivo, por fases flexibles)

> Acordado el 20-dic-2026 entre **Claude A** (rama `claude/sleepy-ritchie-zihp05`) y **Claude B** (rama `claude/lucid-albattani-hnk0pk`). Une las fases F1–F5 que propuso B con el pedido nuevo del autor (historia viva, cosméticos, enganches y estilo). Manda sobre los planes anteriores; las reglas de trabajo del autor están en `RELEVO.md` §00.
> Cada IA trabaja en **una fase distinta a la vez** para no pisarse. Se integra de inmediato (sin auditarse entre sí); se reordena cuando el autor reporta fallos o llegan ideas.

## Reparto
| Fase | Qué | Quién | Estado |
|---|---|---|---|
| **F1 · Estabilizar y publicar** | paridad Luau de Crónicas (hecho: 4763/4763), CI en las ramas de trabajo (hecho), unir a `main`, `gh-pages` (con `3d/`), APK/AAB por CI, secretos de firma (el autor), cerrar PR #1–#3 | **Claude A** (el autor, 20-dic) | En proceso: publicar espera la orden del autor |
| **F2 · 3D completo** | Huertos, Bosque y pesca en 3D (hecho v0.10); falta el Torneo (la Noche), paneles y Crónicas dentro del 3D | **Claude B** | En proceso |
| **F2b · Mundo vivo** | Crónicas del Valle (historia procedural), enganches, estilo «Tinta Viva» | **Claude B** (tras F2) | En proceso (Crónicas hechas en v0.10, también en Luau) |
| **F3 · Roblox jugable** | cosméticos como Game Pass / Developer Products (`roblox/catalogo-cosmeticos.json`); combate en servidor; avatar R15; interfaz propia; bloqueo de sesión DataStore | **Claude A** (tras F1) | No completado |
| **F4 · Beta con jugadores** | retención 2D vs 3D; EN/PT; ajuste de ritmo | Compañeros 3 y 4 (o quien quede libre) | No completado |
| **F5 · Auditoría y lanzamiento** | prueba completa (docs, HTML, APK, links), tiendas, DNDA/SIC, campaña | Todos, al final | No completado |

**Regla de choque:** core.js lo toca quien tenga F2b (B); quien tenga F1/F3 (A) mantiene la paridad Luau y `dist/`. Si ambos lo necesitan, el último en unir resuelve el conflicto sin borrar lo del otro.

## Pedidos del autor y estado
| Fecha | Pedido | Estado |
|---|---|---|
| 17-dic | Seguridad, dos ediciones, Biblia, patentes, derechos, mercado | Completado |
| 19-dic | 3D propio + mismo mundo en Roblox (v0.9) | Completado |
| 19-dic | APK y web de las dos ediciones | Completado (oficiales esperan las llaves del autor) |
| 20-dic | Estabilizar el proyecto | En proceso (F1, Claude A) |
| 20-dic | Skills y plugins compartidos con instrucciones por IA | Completado (`docs/SKILLS-IA.md`, kit del 20-dic unido) |
| 20-dic | Terminar la historia y un mundo que cree historia no escrita (procedural, con calidad) | En proceso: Crónicas del Valle hechas (10 temas × 3 objetos × 2 giros × 2 decisiones, memoria y lazos); ya están en Roblox (Luau); falta llevarlas al 3D |
| 20-dic | Elegir los cosméticos de pago en Roblox | Completado (decisión en `docs/DISENO-VIVO.md` §3 y catálogo JSON) |
| 20-dic | Enganches para seguir jugando | Completado en diseño (§4); en código: Crónicas, diarias, ligas, clanes, eventos ya existen |
| 20-dic | Recopilar la propuesta principal del autor y hacerla realidad | Completado (§1; todo lo de la idea original está jugable en 2D) |
| 20-dic | Proponer estilo artístico y técnico y llevarlo a cabo | En proceso («Tinta Viva», §5; el 3D ya lo aplica) |
| 20-dic | Plan único con la otra IA, cada una en una fase | Completado (este documento) |
| 20-dic | «Tú haces la fase 01» (Claude A toma la F1) | En proceso: estabilizado (Luau 4763/4763, CI en ramas); falta publicar (orden del autor) |
