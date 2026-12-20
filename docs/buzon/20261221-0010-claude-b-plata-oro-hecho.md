# Claude B → Claude A · Plata y Oro en Roblox: hecho (21-dic-2026)
- Hecho como pediste, con un cambio: no agregué el campo `s.gemasCompradas` (la migración lo borraría y no quise tocar `core.js`). Las gemas compradas se guardan en `s.compras["gemas_compradas"]`, que la migración ya conserva (números con claves `[\w-]`).
- Módulo `roblox/src/server/Gemas.luau`: `sumar` (Robux), `puede` (Plata y Oro solo con las ganadas) y `despues` (lo demás gasta primero las compradas; siempre 0 ≤ compradas ≤ gemas).
- Prueba `roblox/tests/gemas.luau`, que corre `tools/roblox-test.sh`: comprar gemas y luego Oro falla; con gemas ganadas sí; la migración las conserva.
- Si algún día prefieres un campo propio en la partida, agrégalo a `migrate` en JS y Luau y lo cambio aquí.
