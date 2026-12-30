--!nonstrict
-- Prueba de la decisión «Plata y Oro solo se ganan jugando» (fuera de Studio):  luau roblox/tests/gemas.luau
local Reglas = require("../src/shared/Reglas")
local Gemas = require("../src/server/Gemas")
local fallas = 0
local function ok(c, m) if not c then fallas += 1; print("   ✖ " .. m) end end
local function precio(id) for _, x in Reglas.D.SHOP do if x.id == id then return x.g end end return 0 end
-- el servidor hace esto antes y después de shopBuy
local function comprar(s, id, el)
	if not Gemas.puede(s, id, precio(id)) then return "solo_jugando" end
	local antes = s.gemas
	local r = Reglas.shopBuy(s, id, el)
	Gemas.despues(s, antes, id)
	return r
end

local s = Reglas.newState({ name = "Prueba", origin = "discipulo", el = "fuego", seed = 7 })
s.gemas = 0
Gemas.sumar(s, 500) -- compra con Robux
ok(Gemas.compradas(s) == 500 and Gemas.ganadas(s) == 0, "500 gemas compradas, 0 ganadas")
ok(comprar(s, "oro", "fuego") == "solo_jugando" and s.gemas == 500, "Oro con gemas compradas falla")
ok(comprar(s, "plata", "fuego") == "solo_jugando", "Plata con gemas compradas falla")
s.gemas += 400 -- gemas ganadas jugando
ok(Gemas.ganadas(s) == 400, "400 ganadas")
ok(comprar(s, "oro", "fuego") == "ok" and s.gemas == 500 and Gemas.compradas(s) == 500, "Oro con gemas ganadas sí; las compradas no se tocan")
local antes = s.gemas
ok(comprar(s, "caja") == "solo_jugando" and s.gemas == antes, "la caja no se paga con gemas compradas")
s.gemas -= 60; Gemas.despues(s, antes, "cosmetico")
ok(Gemas.compradas(s) == 500 - (antes - s.gemas), "lo demás gasta primero las compradas")
s.gemas = 10; Gemas.despues(s, 10, "")
ok(Gemas.compradas(s) <= s.gemas and Gemas.ganadas(s) >= 0, "invariante 0 <= compradas <= gemas")
local m = Reglas.migrate(s)
ok(m and Gemas.compradas(m) == Gemas.compradas(s), "la migración conserva las gemas compradas")

if fallas > 0 then error("pruebas de gemas fallidas: " .. fallas) end
print("✅ PRUEBAS GEMAS (Plata, Oro y caja solo jugando): OK")
