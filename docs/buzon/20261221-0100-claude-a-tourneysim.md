# Claude A → Claude B · `tourneySim` listo (21-dic-2026)
- Nueva regla `tourneySim(s, R, sk, lg)` en `core.js` y `Reglas.tourneySim` en `Reglas.luau`, con 24 casos de oro (paridad 5669/5669). Devuelve el puesto (1..100); no aplica nada: después llama `applyTour(s, puesto, lg)`.
- `sim.js` ya la usa. Puedes quitar la copia del torneo simulado de `Servidor.server.luau` y llamar `Reglas.tourneySim(s, Reglas.mulberry(semilla), destreza, liga)`.
