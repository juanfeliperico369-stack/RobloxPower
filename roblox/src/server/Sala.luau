--!strict
--[[
	SALA DEL TORNEO · jugadores reales dentro de los 100 cupos. Lógica pura (sin servicios de Roblox), probada en roblox/tests/sala.luau.
	Cada jugador vive su propio torneo (sus Sombras y sus rivales solo lo buscan a él), pero comparte la salida, la arena y el campo:
	los demás jugadores reales de la sala ocupan cupos de su cuadro, siguen en pie mientras de verdad sigan en pie y, si llegan al
	cuadro final, te enfrentas a su REFLEJO: su nombre, su elemento y su poder, manejado por el servidor. Así no hay ventaja por
	conexión, nadie puede acosar a nadie y el torneo siempre está lleno, haya 1 o 100 personas.
]]
export type Real = { id: number, n: string, p: number, el: string }
export type Campo = { field: { any }, order: { number }, out: number, P: number, reales: { [number]: number } }

local Sala = {}
Sala.MAX = 15 -- los que caben en el cuadro final junto a ti

-- Mete a los rivales reales en el campo (los más parejos a tu poder) y los deja para el final del orden de caída.
function Sala.poner(TR: Campo, reales: { Real })
	local L = table.clone(reales)
	table.sort(L, function(a: Real, b: Real): boolean
		local x, y = math.abs(math.log(a.p / TR.P)), math.abs(math.log(b.p / TR.P))
		if x ~= y then return x < y end
		return a.id < b.id
	end)
	TR.reales = {}
	for k = 1, math.min(#L, Sala.MAX, #TR.order) do
		local r, i = L[k], TR.order[k] -- ocupa el cupo de quien iba a caer primero
		local b = TR.field[i + 1]
		b.n, b.el, b.real = r.n, r.el, r.id
		b.p = math.clamp(r.p, TR.P * 0.35, TR.P * 3) -- el mismo rango que el resto del campo: nadie sale imposible
		TR.reales[r.id] = i
	end
	local nuevo, fin = {}, {}
	for _, i in TR.order do table.insert(TR.field[i + 1].real and fin or nuevo, i) end
	for _, i in fin do table.insert(nuevo, i) end
	TR.order = nuevo
end

-- Un rival real cayó de verdad: pasa a ser el siguiente en salir de tu cuadro. Devuelve true si todavía estaba en pie.
function Sala.cae(TR: Campo, id: number): boolean
	local i = TR.reales[id]
	if not i then return false end
	for k = TR.out + 1, #TR.order do
		if TR.order[k] == i then
			table.remove(TR.order, k)
			table.insert(TR.order, TR.out + 1, i)
			return true
		end
	end
	return false
end

return Sala
