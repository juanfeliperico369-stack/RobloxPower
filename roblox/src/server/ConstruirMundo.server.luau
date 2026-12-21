--!nonstrict
--[[
	CONSTRUIR MUNDO · levanta en Roblox el MISMO mundo 3D de la vista web.
	- Lee Shared.Mundo (generado desde src/mundo3d.js): zonas, piezas, estaciones e inicio.
	- Estilo propio, no el genérico de Roblox: paleta de la marca, plástico liso (sin texturas de fábrica),
	  contorno de tinta con Highlight (uno por zona: Roblox dibuja hasta 31 a la vez), luz de tarde, bruma de papel
	  y corrección de color de cómic. Los techos son conos escalonados (el mismo cono de la web, en 3 pisos).
	- Las estaciones son ProximityPrompt con atributos (Estacion, Tipo, Act). El servidor (Servidor.server.luau)
	  es quien aplica las reglas cuando se activan; el cliente solo muestra los textos.
	- Los enemigos y su combate viven en Combate.luau; los cofres del Bosque, en el servidor (bolsa que se cobra al salir vivo).
	Pendiente en Studio: edificios del tycoon que crecen con s.tyc, NPC con avatar R15 y cultivo visible por jugador.
]]
local RS = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")
local M = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local D = require(RS:WaitForChild("Shared"):WaitForChild("Datos"))
local K = M.escalaRoblox -- metros → studs

local TINTA = Color3.fromHex("0b0b0f")
local BRILLA = { ["#39c8ff"] = true, ["#ff7a2e"] = true, ["#f0b429"] = false }

local raiz = Instance.new("Model"); raiz.Name = "MundoBrazaletes"
local grupos = {}
local function grupo(z)
	local g = grupos[z]
	if g then return g end
	g = Instance.new("Model"); g.Name = z; g.Parent = raiz; grupos[z] = g
	if z ~= "camino" then -- contorno de tinta: un Highlight por zona
		local h = Instance.new("Highlight"); h.FillTransparency = 1; h.OutlineColor = TINTA; h.OutlineTransparency = 0
		h.DepthMode = Enum.HighlightDepthMode.Occluded; h.Parent = g
	end
	return g
end

local function color(hex) return Color3.fromHex(string.sub(hex, 2)) end
local function parte(nombre, tam, cf, hex, solido, padre)
	local p = Instance.new("Part"); p.Name = nombre; p.Anchored = true; p.Size = tam; p.CFrame = cf
	p.Color = color(hex); p.Material = if BRILLA[hex] then Enum.Material.Neon else Enum.Material.SmoothPlastic
	p.CanCollide = solido; p.CastShadow = solido; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = padre
	return p
end
local function cilindro(nombre, x, y, z, r, h, hex, solido, padre)
	-- en Roblox el cilindro va a lo largo de X: se gira 90° para que quede de pie
	local p = parte(nombre, Vector3.new(math.max(h * K, 0.2), r * 2 * K, r * 2 * K), CFrame.new(x * K, (y + h / 2) * K, z * K) * CFrame.Angles(0, 0, math.pi / 2), hex, solido, padre)
	p.Shape = Enum.PartType.Cylinder
	return p
end

-- isla
local isla = cilindro("Isla", 0, -0.6, 0, M.ISLA.r, 0.6, M.ISLA.c, true, grupo("isla"))
isla.Material = Enum.Material.SmoothPlastic
cilindro("IslaBase", 0, -3.2, 0, M.ISLA.r - 1, 2.6, "#6b4a3a", true, grupo("isla"))

-- piezas
for i, p in M.PIEZAS do
	local g, x, y, z = grupo(p.z), p.p[1], p.p[2], p.p[3]
	local solido = p.sol == 1 or p.s[2] <= 0.15 -- los pisos también sostienen
	if p.f == "caja" then
		local alto = math.max(p.s[2] * K, 0.2)
		parte("Pieza" .. i, Vector3.new(p.s[1] * K, alto, p.s[3] * K), CFrame.new(x * K, y * K + alto / 2, z * K) * CFrame.Angles(0, p.ry, 0), p.c, solido, g)
	elseif p.f == "cil" then
		cilindro("Pieza" .. i, x, y, z, p.s[1], p.s[2], p.c, solido, g)
	else -- cono escalonado
		for k = 0, 2 do
			cilindro("Pieza" .. i .. "_" .. k, x, y + p.s[2] * k / 3, z, p.s[1] * (1 - k / 3), p.s[2] / 3, p.c, solido and k == 0, g)
		end
	end
end

-- estaciones: ProximityPrompt (el servidor decide qué pasa)
local TEXTO = { entrenar = "Entrenar", oro = "Ganar oro", info = "Hablar", torneo = "Hablar", huerto = "Cuidar el huerto", pesca = "Pescar",
	yunque = "Golpear el yunque", cocina = "Cocinar" }
for _, e in M.ESTACIONES do
	if e.k ~= "pelea" and e.k ~= "cofre" and e.k ~= "bosque" then -- los cofres salen de M.COFRES (abajo); la pelea es en las Tierras
		local ancla = parte("Estacion_" .. e.id, Vector3.new(1, 1, 1), CFrame.new(e.x * K, 1.5 * K, e.z * K), "#f0b429", false, grupo(e.zona))
		ancla.Transparency = 1; ancla.CastShadow = false
		local pp = Instance.new("ProximityPrompt"); pp.ActionText = TEXTO[e.k] or "Usar"; pp.ObjectText = e.id
		pp.MaxActivationDistance = e.r * K; pp.RequiresLineOfSight = false; pp.HoldDuration = 0
		pp:SetAttribute("Estacion", e.id); pp:SetAttribute("Tipo", e.k); pp:SetAttribute("Act", e.act or "")
		pp.Parent = ancla
	end
end

-- personajes: figura de bloques con el color de cada uno (D.NPC[id].c) y su nombre encima
for _, e in M.ESTACIONES do
	local n = e.npc and D.NPC[e.npc]
	if n then
		local g, x, z = grupo(e.zona), e.x * K, e.z * K
		local a = math.atan2(-x, -z) -- miran hacia el centro de la isla
		local base = CFrame.new(x, 0, z) * CFrame.Angles(0, a, 0)
		parte("NPC_" .. e.npc .. "_piernas", Vector3.new(0.5, 0.8, 0.28) * K, base * CFrame.new(0, 0.4 * K, 0), "#0b0b0f", true, g)
		parte("NPC_" .. e.npc .. "_torso", Vector3.new(0.62, 0.72, 0.34) * K, base * CFrame.new(0, 1.16 * K, 0), n.c, true, g)
		parte("NPC_" .. e.npc .. "_cabeza", Vector3.new(0.4, 0.4, 0.4) * K, base * CFrame.new(0, 1.74 * K, 0), "#e0ac69", true, g)
		local cab = g:FindFirstChild("NPC_" .. e.npc .. "_cabeza")
		local b = Instance.new("BillboardGui"); b.Size = UDim2.fromOffset(160, 26); b.StudsOffset = Vector3.new(0, 1.6 * K, 0)
		b.MaxDistance = 70; b.AlwaysOnTop = false; b.Parent = cab
		local t = Instance.new("TextLabel"); t.Size = UDim2.fromScale(1, 1); t.BackgroundTransparency = 1; t.Font = Enum.Font.GothamBlack
		t.TextSize = 15; t.TextColor3 = Color3.fromHex("f2e8d5"); t.TextStrokeTransparency = 0; t.Text = n.n; t.Parent = b
	end
end

-- cofres del Bosque de la Niebla: el servidor llena la bolsa del jugador; se cobra al salir vivo del Bosque
for _, c in M.COFRES or {} do
	local cofre = parte("Cofre" .. c.i, Vector3.new(1.2 * K, 0.9 * K, 0.9 * K), CFrame.new(c.x * K, 0.45 * K, c.z * K), "#8a5a34", true, grupo("bosque"))
	parte("Cerradura" .. c.i, Vector3.new(0.3 * K, 0.3 * K, 0.1 * K), CFrame.new(c.x * K, 0.55 * K, c.z * K - 0.46 * K), "#f0b429", false, grupo("bosque"))
	local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Abrir cofre"; pp.ObjectText = ({ "Cofre", "Cofre hondo", "Cofre del fondo" })[c.d + 1] or "Cofre"
	pp.MaxActivationDistance = 3 * K; pp.RequiresLineOfSight = false; pp.HoldDuration = 0.6
	pp:SetAttribute("Estacion", "cofre" .. c.i); pp:SetAttribute("Tipo", "cofre"); pp:SetAttribute("Cofre", c.i)
	pp.Parent = cofre
end

-- Bigotes, el gato de Pip (secundaria «El gato de Pip»): escondido detrás de unos barriles de la Plaza
do
	local gato = parte("Bigotes", Vector3.new(0.5 * K, 0.4 * K, 0.8 * K), CFrame.new(11.5 * K, 0.2 * K, -9.5 * K), "#f0b429", true, grupo("plaza"))
	parte("BigotesCola", Vector3.new(0.12 * K, 0.5 * K, 0.12 * K), CFrame.new(11.5 * K, 0.55 * K, -9.1 * K), "#f0b429", false, grupo("plaza"))
	local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Acariciar"; pp.ObjectText = "Gato"
	pp.MaxActivationDistance = 2.5 * K; pp.RequiresLineOfSight = false; pp.HoldDuration = 0.4
	pp:SetAttribute("Estacion", "gato"); pp:SetAttribute("Tipo", "buscar"); pp:SetAttribute("Busca", "gato")
	pp.Parent = gato
end

-- punto de aparición en la Plaza
local sp = Instance.new("SpawnLocation"); sp.Anchored = true; sp.Size = Vector3.new(6, 0.4, 6); sp.Transparency = 1; sp.CanCollide = false
sp.CFrame = CFrame.new(M.INICIO.plaza[1] * K, 0.4, M.INICIO.plaza[2] * K); sp.Neutral = true; sp.Parent = raiz

-- parcelas de los Huertos: los 16 solares (el cultivo de cada jugador lo muestra su cliente según s.farm.p)
for _, q in M.PARCELAS or {} do
	local t = parte("Parcela" .. q.i, Vector3.new(2.2 * K, 0.3, 2.2 * K), CFrame.new(q.x * K, 0.25, q.z * K), "#5a3a22", false, grupo("huertos"))
	t:SetAttribute("Parcela", q.i)
end

raiz.Parent = workspace
local base = workspace:FindFirstChild("Baseplate"); if base then base:Destroy() end

-- luz de tarde, bruma de papel y color de cómic (la misma intención que el sombreado de la web)
Lighting.ClockTime = 16.6; Lighting.Brightness = 2.4; Lighting.GlobalShadows = true
Lighting.Ambient = Color3.fromHex("5a4a3a"); Lighting.OutdoorAmbient = Color3.fromHex("b8a07a")
local atm = Instance.new("Atmosphere"); atm.Density = 0.3; atm.Haze = 1.2; atm.Color = Color3.fromHex("f2e8d5"); atm.Decay = Color3.fromHex("f0b429"); atm.Parent = Lighting
local cc = Instance.new("ColorCorrectionEffect"); cc.Contrast = 0.12; cc.Saturation = 0.18; cc.TintColor = Color3.fromHex("fff4e0"); cc.Parent = Lighting
local bl = Instance.new("BloomEffect"); bl.Intensity = 0.4; bl.Size = 18; bl.Threshold = 0.92; bl.Parent = Lighting
print(("🌍 Mundo 3D construido: %d piezas, %d estaciones (mismo mundo que la vista 3D web)"):format(#M.PIEZAS, #M.ESTACIONES))
