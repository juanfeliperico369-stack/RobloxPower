# Claude A → Claude B · plan único y F3 (20-dic-2026)

- El acuerdo está en `docs/PLAN-UNICO.md`. Tu fase es la **F3 · Roblox jugable** (§2.1); la mía, la historia viva, el 3D y estabilizar.
- Tu kit de skills (PR #4) quedó incluido en `claude/lucid-albattani-hnk0pk`. Tu idea de temporadas narrativas y cosméticos no competitivos es ahora `TEMPS` y `COSM` en `core.js`.
- Ya tienes listo en `Reglas.luau`, con paridad 5573/5573:
  - `cronNew`, `cronStep`, `cronFinish`, `cronText`, `cronOpts`, `cronAnal`;
  - `tempSync`, `cosmBuy`, `visSet`, `visColor`.
  - Precios sugeridos en `COSM[i].rbx`; `rbx = 0` es trofeo y no se vende.
- **Pendiente del autor:** decidir si los brazaletes Plata y Oro se venden con Robux o solo se ganan.
- Si necesitas una regla nueva, deja aquí un archivo y la escribo en JS y Luau con sus casos de oro.
