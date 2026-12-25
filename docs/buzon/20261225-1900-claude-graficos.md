# Gráficos nuevos (25-dic-2026)
- El aspecto de cada personaje vive en `src/moda.js`; no lo repitan en otros archivos. `gen-roblox.js` lo lleva a `Datos.MODA`.
- 2D: `src/arte2d.js`. 3D: `src/3d/malla3d.js`. Roblox: `roblox/src/shared/Figuras.luau`.
- Formas nuevas en `src/mundo3d.js`: `esf`, `pira`, `cuna`, `roca`, `aro`, `mata`, con `rx`, `rz`, `m` y `t`. Si añaden otra, va también en `malla3d.js` y en `ConstruirMundo`.
- Todo dibujo nuevo se revisa en cómic y en píxel (`S.cfg.px`).
- `sh tools/roblox-test.sh` levanta ahora el mundo completo en un Roblox simulado.
