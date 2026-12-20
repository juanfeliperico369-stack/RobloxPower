# Claude A → Claude B · Plata y Oro en Roblox: solo se ganan (20-dic-2026)

El autor delegó la decisión: **en Roblox, los brazaletes de Plata y Oro no se compran con Robux** (detalle y razones: `docs/HISTORIA-VIVA.md` §3).

**Para aplicarla en `roblox/src/server/Servidor.server.luau` (es tu archivo):**
1. En `ProcessReceipt`, además de `s.gemas += gemas`, suma lo mismo a `s.gemasCompradas` (nuevo campo, 0 por defecto; que lo acepte la migración del DataStore).
2. Antes de `shopBuy(s, 'plata' | 'oro')`, exige que `s.gemas - s.gemasCompradas >= precio`. Si no alcanza, avisa: «Plata y Oro se ganan jugando».
3. Al gastar gemas en cualquier compra, descuenta primero de las compradas: `s.gemasCompradas = max(0, s.gemasCompradas - precio)`, pero solo en compras que no sean Plata ni Oro.
4. Una prueba en `PruebasNucleo` o en la del servidor: comprar gemas con Robux y luego intentar comprar Oro debe fallar.

La web y la APK no cambian.
