-- Levanta el mundo, los personajes y los enemigos con un Roblox simulado: detecta errores de ejecución, números rotos y piezas de más.
-- La corre tools/roblox-test.sh, que junta los módulos en un solo archivo (el Luau de consola no tiene `game`).
local n, mal = 0, 0
local function ok(c, t) n += 1; if not c then mal += 1; print("FALLO: " .. t) end end
local V = {}; V.__index = V
local function v3(x, y, z) return setmetatable({ X = x or 0, Y = y or 0, Z = z or 0 }, V) end
V.__add = function(a, b) return v3(a.X + b.X, a.Y + b.Y, a.Z + b.Z) end
V.__sub = function(a, b) return v3(a.X - b.X, a.Y - b.Y, a.Z - b.Z) end
V.__mul = function(a, b) if type(a) == "number" then a, b = b, a end return v3(a.X * b, a.Y * b, a.Z * b) end
V.__index = function(t, k) if k == "Magnitude" then return math.sqrt(t.X ^ 2 + t.Y ^ 2 + t.Z ^ 2) elseif k == "Unit" then return t * (1 / t.Magnitude) end return nil end
Vector3 = { new = v3 }
local CM = {}
local function cf(m, x, y, z) return setmetatable({ m = m, X = x, Y = y, Z = z, Position = v3(x, y, z) }, CM) end
local ID = { 1, 0, 0, 0, 1, 0, 0, 0, 1 }
local function mm(a, b) local r = {}; for i = 0, 2 do for j = 0, 2 do local s = 0; for k = 0, 2 do s += a[i * 3 + k + 1] * b[k * 3 + j + 1] end r[i * 3 + j + 1] = s end end return r end
CM.__mul = function(a, b) local m = a.m; return cf(mm(m, b.m), a.X + m[1] * b.X + m[2] * b.Y + m[3] * b.Z, a.Y + m[4] * b.X + m[5] * b.Y + m[6] * b.Z, a.Z + m[7] * b.X + m[8] * b.Y + m[9] * b.Z) end
CM.__index = { ToObjectSpace = function(a, b) local m = a.m; local t = { m[1], m[4], m[7], m[2], m[5], m[8], m[3], m[6], m[9] }; local d = v3(b.X - a.X, b.Y - a.Y, b.Z - a.Z)
	return cf(mm(t, b.m), t[1] * d.X + t[2] * d.Y + t[3] * d.Z, t[4] * d.X + t[5] * d.Y + t[6] * d.Z, t[7] * d.X + t[8] * d.Y + t[9] * d.Z) end }
local function rx(a) local c, s = math.cos(a), math.sin(a); return { 1, 0, 0, 0, c, -s, 0, s, c } end
local function ry(a) local c, s = math.cos(a), math.sin(a); return { c, 0, s, 0, 1, 0, -s, 0, c } end
local function rz(a) local c, s = math.cos(a), math.sin(a); return { c, -s, 0, s, c, 0, 0, 0, 1 } end
CFrame = { new = function(x, y, z) if type(x) == "table" then return cf(ID, x.X, x.Y, x.Z) end return cf(ID, x or 0, y or 0, z or 0) end,
	Angles = function(a, b, c) return cf(mm(mm(rx(a), ry(b)), rz(c)), 0, 0, 0) end, fromEulerAnglesYXZ = function(a, b, c) return cf(mm(mm(ry(b), rx(a)), rz(c)), 0, 0, 0) end }
Color3 = { fromHex = function(h) assert(string.match(h, "^#?%x%x%x%x%x%x$"), "color malo: " .. tostring(h)); return { hex = string.gsub(h, "#", "") } end }
UDim2 = { new = function() return {} end, fromOffset = function() return {} end, fromScale = function() return {} end }
Enum = setmetatable({}, { __index = function(_, a) return setmetatable({}, { __index = function(_, b) return a .. "." .. b end }) end })
local TODO = {}
Instance = { new = function(c) local o = { ClassName = c, at = {} }; o.SetAttribute = function(s, k, v) s.at[k] = v end; o.GetAttribute = function(s, k) return s.at[k] end; o.FindFirstChild = function() return nil end; o.FindFirstChildOfClass = function() return nil end; o.AddTag = function() end; o.Destroy = function() end; table.insert(TODO, o); return o end }
Random = { new = function() return { NextNumber = function() return math.random() end } end }
local LUZ = {}
workspace = Instance.new("Model")
local MODS = {}
game = { GetService = function(_, s) if s == "Lighting" then return LUZ end return { WaitForChild = function() return { WaitForChild = function(_, m) return m end } end } end }
local function pedir(m) m = string.gsub(m, "^%./", ""); assert(MODS[m], "módulo " .. m); if type(MODS[m]) == "function" then MODS[m] = MODS[m]() end return MODS[m] end
--@MODULOS@
local function revisa(t, max)
	local partes, luces, malos = 0, 0, 0
	for _, o in TODO do
		if o.ClassName == "Part" or o.ClassName == "WedgePart" then
			partes += 1
			local s, c = o.Size, o.CFrame
			if not (s and c and s.X > 0 and s.Y > 0 and s.Z > 0 and s.X < 2048 and c.X == c.X and c.Y == c.Y and c.Z == c.Z and o.Parent) then malos += 1 end
		elseif o.ClassName == "Highlight" then luces += 1 end
	end
	ok(malos == 0, t .. ": " .. malos .. " piezas con tamaño o lugar roto"); ok(partes > 0 and partes < max, t .. ": " .. partes .. " piezas"); ok(luces <= 31, t .. ": contornos " .. luces)
	return partes
end
MODS.Construir(); local pm = revisa("mundo", 9000)
local nombres = {}; for _, o in TODO do if o.Name then nombres[o.Name] = o end end
for id in pedir("Datos").NPC do if id ~= "nadie" and id ~= "nar" and id ~= "yo" and nombres["NPC_" .. id] then n += 1 end end
ok(nombres.NPC_pip and nombres.NPC_ren and nombres.NPC_rosa, "faltan personajes"); ok(nombres.Cofre0 and nombres.Bigotes and nombres.Parcela0, "faltan cofres, gato o parcelas")
TODO = {}
local Com = pedir("Combate"); for _, t in { "eco", "lobo", "bandido", "golem", "reyeco", "alfa", "vant", "duelo" } do local e = Com.crear(t, "tierras", v3(3, 0, 126)); ok(e.parte.Transparency == 1 and e.barra, t) end
local pe = revisa("enemigos", 900)
if VOLCAR then for _, o in TODO do if o.CFrame and o.Color then local m, s, me = o.CFrame.m, o.Size, false; print(string.format("P %s %s %s", o.ClassName .. (o.Shape or "") , o.Color.hex, table.concat({ s.X, s.Y, s.Z, o.CFrame.X, o.CFrame.Y, o.CFrame.Z, table.unpack(m) }, " "))) elseif o.ClassName == "SpecialMesh" then print("E") end end end
if mal > 0 then error(mal .. " fallos en el mundo") end
print("MUNDO OK · " .. n .. " comprobaciones · " .. pm .. " piezas en el mundo · " .. pe .. " en los 8 enemigos")
