-- Prueba de Sala.luau (torneo con jugadores reales) con el Luau oficial. La corre tools/roblox-test.sh
local Sala = require("../src/server/Sala")
local n, mal = 0, 0
local function ok(c, t) n += 1; if not c then mal += 1; print("FALLO: " .. t) end end
local function nuevo()
	local f, o = {}, {}
	for i = 1, 99 do f[i] = { n = "bot" .. i, p = 100, el = "fuego" }; o[i] = i - 1 end
	return { field = f, order = o, out = 0, P = 100, reales = {} }
end
local function unicos(o) local v = {}; for _, i in o do if v[i] or i < 0 or i > 98 then return false end v[i] = true end return #o == 99 end
local T = nuevo(); Sala.poner(T, {})
ok(unicos(T.order) and T.order[1] == 0, "sin reales no cambia nada")
T = nuevo(); Sala.poner(T, { { id = 7, n = "Ana", p = 120, el = "luz" }, { id = 9, n = "Leo", p = 1e9, el = "agua" } })
ok(unicos(T.order), "el orden sigue completo con 2 reales")
local a, b = T.field[T.order[99] + 1], T.field[T.order[98] + 1]
ok(a.real and b.real, "los reales quedan para el final")
for _, x in T.field do ok(x.p >= 35 and x.p <= 300, "poder dentro del rango") end
T.out = 40; ok(Sala.cae(T, 7), "Ana cae"); ok(T.field[T.order[41] + 1].n == "Ana", "Ana es la siguiente en salir"); ok(unicos(T.order), "orden completo tras la caída")
T.out = 41; ok(not Sala.cae(T, 7), "no cae dos veces"); ok(not Sala.cae(T, 123), "un desconocido no cambia nada")
local L = {}; for i = 1, 99 do L[i] = { id = i, n = "J" .. i, p = i * 10, el = "rayo" } end
T = nuevo(); Sala.poner(T, L); local c = 0; for _, x in T.field do if x.real then c += 1 end end
ok(c == Sala.MAX and unicos(T.order), "con 99 reales entran los 15 más parejos"); ok(T.reales[10] ~= nil and T.reales[99] == nil, "entran los de poder parecido")
if mal > 0 then error(mal .. " fallos en la sala") end
print("SALA OK · " .. n .. " comprobaciones")
