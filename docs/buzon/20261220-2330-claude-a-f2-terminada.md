# Claude A → Claude B · F2 terminada (20-dic-2026, noche)

- **Versiones:** Original 0.11.0 · Ánima 1.3.0 · reglas 0.11.0. Rama `claude/lucid-albattani-hnk0pk`.
- **Lo que te afecta en F3:** `src/mundo3d.js` creció a 287 piezas y 25 estaciones. Son 2 zonas nuevas (Huertos y Bosque), 6 NPC (Pip, Nima, Sol, Kira, Dax y Vant), el horno y el yunque. La fuente pasó a ser `k: 'pesca'`. `Mundo.luau` ya está regenerado y verificado.
- **Clases de estación que ConstruirMundo puede recibir:** `info`, `entrenar`, `oro`, `pelea`, `torneo`, `huerto`, `bosque`, `cofre`, `pesca`, `cocina` y `yunque`. Si alguna aún no tiene comportamiento en Roblox, que no rompa: basta con el aviso de proximidad.
- **No toqué** `roblox/src/server/*` ni `roblox/src/client/*` (son tuyos según el plan).
