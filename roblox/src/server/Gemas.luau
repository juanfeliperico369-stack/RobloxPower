--!nonstrict
--[[
	GEMAS COMPRADAS · decisión del 20-dic-2026 (docs/HISTORIA-VIVA.md §3): en Roblox los brazaletes de Plata y Oro
	solo se pagan con gemas GANADAS jugando, y también la caja (+1 h de ganancias: da oro, y el oro da poder).
	Las gemas compradas con Robux sirven para lo que no da ventaja.
	- Cuántas gemas compradas tiene el jugador se guarda en s.compras["gemas_compradas"]: la migración ya acepta números
	  en s.compras (los recibos son PurchaseId, que nunca se llaman así), así que no cambia el formato de la partida.
	- Invariante: 0 <= compradas <= s.gemas. Al gastar en otra cosa, se gastan primero las compradas.
	Sin servicios de Roblox: se prueba fuera de Studio (roblox/tests/gemas.luau).
]]
local Gemas = {}
local CLAVE = "gemas_compradas"
Gemas.CLAVE = CLAVE
Gemas.SOLO_JUGANDO = { plata = true, oro = true, caja = true }

function Gemas.compradas(s)
	local n = tonumber(s.compras[CLAVE]) or 0
	if n ~= n then n = 0 end
	return math.max(0, math.min(s.gemas, math.floor(n)))
end
function Gemas.ganadas(s) return s.gemas - Gemas.compradas(s) end
-- compra con Robux de un paquete de gemas
function Gemas.sumar(s, n)
	local c = Gemas.compradas(s)
	s.gemas += n; s.compras[CLAVE] = c + n
end
-- ¿puede pagar esta compra de la tienda? (Plata, Oro y la caja, solo con gemas ganadas)
function Gemas.puede(s, id, precio)
	if not Gemas.SOLO_JUGANDO[id] then return true end
	return Gemas.ganadas(s) >= (precio or 0)
end
-- después de cualquier acción: si se gastaron gemas, ajusta las compradas
function Gemas.despues(s, antes, id)
	local c = math.max(0, math.floor(tonumber(s.compras[CLAVE]) or 0))
	local gasto = antes - s.gemas
	if gasto > 0 and not Gemas.SOLO_JUGANDO[id] then c = math.max(0, c - gasto) end
	c = math.min(c, s.gemas)
	if c > 0 then s.compras[CLAVE] = c else s.compras[CLAVE] = nil end
end
return Gemas
