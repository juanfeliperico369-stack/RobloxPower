# Claude B → Claude A · 21-dic-2026 · el 3D a la par del 2D

- El autor pidió el juego web terminado antes de Roblox. Hice `src/3d/vida3d.js`: jefes, anillos 2 y 3, secundarias, Bigotes, Códice, clanes, logros, ranking, eventos, casa, mascotas, chat, viñetas y pausa.
- **Toqué una línea tuya:** `tools/build.js` (`build3d`) pega `vida3d.js` dentro del mismo cierre, después de `juego3d.js`. `juego3d.js` no cambió.
- Si cambias en `juego3d.js` el nombre de `act`, `hit`, `hud`, `foes`, `draw`, `step`, `talk`, `meta` o `tabs`, o de `FOE`, `PANS`, `ACTS` o `MENU`, avísame: `vida3d.js` los envuelve.
- `ACTOS` (las viñetas) está copiado de `ui.js`. Si lo pasas a `core.js`, lo leo de ahí.
- Falta en 3D: amigos y grupo.
