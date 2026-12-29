--!nonstrict
--[[
	CONSTRUIR MUNDO · levanta en Roblox el MISMO mundo 3D de la vista web.
	- Lee Shared.Mundo (generado desde src/mundo3d.js): zonas, piezas, estaciones e inicio.
	- Estilo propio, no el genérico de Roblox: paleta de la marca, plástico liso (sin texturas de fábrica),
	  contorno de tinta con Highlight (uno por zona: Roblox dibuja hasta 31 a la vez), día y noche, bruma de papel
	  y corrección de color de cómic. Las mismas 13 formas de la web, hechas con partes propias: los elipsoides usan
	  SpecialMesh de esfera, los conos y tejados van por pisos y los aros son un anillo de bloques. El pasto suelto (mata) es solo de la web.
	- Los personajes salen de Shared.Figuras con el mismo aspecto que en la web (Datos.MODA).
	- Las estaciones son ProximityPrompt con atributos (Estacion, Tipo, Act). El servidor (Servidor.server.luau)
	  es quien aplica las reglas cuando se activan; el cliente solo muestra los textos.
	- Los enemigos y su combate viven en Combate.luau; los cofres del Bosque, en el servidor (bolsa que se cobra al salir vivo).
	Pendiente en Studio: edificios del tycoon que crecen con s.tyc y cultivo visible por jugador.
]]
local RS = game:GetService("ReplicatedStorage")
local Lighting = game:GetService("Lighting")
local M = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local D = require(RS:WaitForChild("Shared"):WaitForChild("Datos"))
local Figuras = require(RS:WaitForChild("Shared"):WaitForChild("Figuras"))
local K = M.escalaRoblox -- metros → studs

local TINTA = Color3.fromHex("0b0b0f")
local SIN_TINTA = { camino = true, deco = true, lejos = true } -- grupos sin contorno (hay un máximo de 31 a la vez)
local MATERIAL = { neon = Enum.Material.Neon, lava = Enum.Material.Neon, agua = Enum.Material.Glass, metal = Enum.Material.Metal }

local raiz = Instance.new("Model"); raiz.Name = "MundoBrazaletes"
local grupos = {}
local function grupo(z)
	local g = grupos[z]
	if g then return g end
	g = Instance.new("Model"); g.Name = z; g.Parent = raiz; grupos[z] = g
	if not SIN_TINTA[z] then -- contorno de tinta: un Highlight por zona
		local h = Instance.new("Highlight"); h.FillTransparency = 1; h.OutlineColor = TINTA; h.OutlineTransparency = 0
		h.DepthMode = Enum.HighlightDepthMode.Occluded; h.Parent = g
	end
	return g
end

local function color(hex) return Color3.fromHex(string.sub(hex, 2)) end
local function parte(nombre, tam, cf, hex, solido, padre, mat, clase)
	local p = Instance.new(clase or "Part"); p.Name = nombre; p.Anchored = true; p.Size = tam; p.CFrame = cf
	p.Color = color(hex); p.Material = MATERIAL[mat or ""] or Enum.Material.SmoothPlastic
	if mat == "agua" then p.Transparency = 0.25; p.Reflectance = 0.1 elseif mat == "metal" then p.Reflectance = 0.06 end
	p.CanCollide = solido; p.CastShadow = tam.X * tam.Z > 1.5 and tam.Y > 0.5; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
	p.Parent = padre
	return p
end
-- cf0: base de la pieza (con su giro). En Roblox el cilindro va a lo largo de X: se gira 90° para que quede de pie
local function tubo(nombre, cf0, y, r, h, hex, solido, padre, mat)
	local p = parte(nombre, Vector3.new(math.max(h * K, 0.2), r * 2 * K, r * 2 * K), cf0 * CFrame.new(0, (y + h / 2) * K, 0) * CFrame.Angles(0, 0, math.pi / 2), hex, solido, padre, mat)
	p.Shape = Enum.PartType.Cylinder
	return p
end
local function cilindro(nombre, x, y, z, r, h, hex, solido, padre, mat) return tubo(nombre, CFrame.new(x * K, y * K, z * K), 0, r, h, hex, solido, padre, mat) end
local function bola(nombre, cf, tam, hex, solido, padre, mat)
	local p = parte(nombre, tam, cf, hex, solido, padre, mat)
	local m = Instance.new("SpecialMesh"); m.MeshType = Enum.MeshType.Sphere; m.Parent = p
	return p
end

-- isla
local isla = cilindro("Isla", 0, -0.6, 0, M.ISLA.r, 0.6, M.ISLA.c, true, grupo("isla"))
isla.Material = Enum.Material.SmoothPlastic
cilindro("IslaBase", 0, -3.2, 0, M.ISLA.r - 1, 2.6, "#6b4a3a", true, grupo("isla"))

-- piezas
for i, p in M.PIEZAS do
	local g, x, y, z = grupo(p.z), p.p[1], p.p[2], p.p[3]
	local cf, w, h, d, mt = CFrame.new(x * K, y * K, z * K) * CFrame.fromEulerAnglesYXZ(p.rx or 0, p.ry, p.rz or 0), p.s[1], p.s[2], p.s[3], p.m
	local solido = p.sol == 1 or (h <= 0.15 and p.f ~= "aro" and not p.rx and not p.rz and w > 1) -- los pisos también sostienen
	if p.f == "caja" then
		local alto = math.max(h * K, 0.2)
		local pz = parte("Pieza" .. i, Vector3.new(w * K, alto, d * K), cf * CFrame.new(0, alto / 2, 0), p.c, solido, g, mt)
		if mt == "neon" and w == 0.36 and h == 0.46 then -- farol: su luz se enciende al caer la noche (la sube cada cliente)
			local l = Instance.new("PointLight"); l.Range = 22; l.Brightness = 0; l.Enabled = false; l.Shadows = false; l.Color = color(p.c); l:AddTag("Farol"); l.Parent = pz
		end
	elseif p.f == "cuna" then
		parte("Pieza" .. i, Vector3.new(w * K, h * K, d * K), cf * CFrame.new(0, h * K / 2, 0), p.c, solido, g, mt, "WedgePart")
	elseif p.f == "cil" then
		tubo("Pieza" .. i, cf, 0, w, h, p.c, solido, g, mt)
	elseif p.f == "esf" then
		bola("Pieza" .. i, cf * CFrame.new(0, h * K / 2, 0), Vector3.new(d * K, h * K, d * K), p.c, solido, g, mt)
	elseif p.f == "roca" then -- dos bloques cruzados: aristas de piedra, no una bola
		for k = 0, 1 do
			parte("Pieza" .. i .. "_" .. k, Vector3.new(w * (1.5 - k * 0.3) * K, h * (0.78 + k * 0.2) * K, w * (1.25 + k * 0.15) * K),
				cf * CFrame.new(w * 0.12 * k * K, h * 0.42 * K, 0) * CFrame.Angles(0.12 - k * 0.3, i + k * 0.9, 0.14 * (1 - 2 * k)), p.c, solido and k == 0, g, mt)
		end
	elseif p.f == "pira" then -- tejado de cuatro aguas por pisos
		local t, N = p.t or 0, 5
		for k = 0, N - 1 do
			local q = 1 - (1 - t) * (k + 0.35) / N
			parte("Pieza" .. i .. "_" .. k, Vector3.new(w * q * K, h / N * K, d * q * K), cf * CFrame.new(0, h * (k + 0.5) / N * K, 0), p.c, solido and k == 0, g, mt)
		end
	elseif p.f == "aro" then -- anillo de bloques (w = radio, h = grosor)
		local N = math.clamp(math.ceil(w * 3), 10, 30)
		for k = 0, N - 1 do
			local a = k / N * math.pi * 2
			parte("Pieza" .. i .. "_" .. k, Vector3.new(math.max(w * 2 * math.tan(math.pi / N) + h * 0.6, 0.05) * K, math.max(h * 1.7 * K, 0.1), math.max(h * 1.7 * K, 0.1)),
				cf * CFrame.new(math.sin(a) * w * K, 0, math.cos(a) * w * K) * CFrame.Angles(0, a, 0), p.c, false, g, mt)
		end
	elseif p.f == "cono" then
		local N = if h * w > 1 then 5 else 3
		for k = 0, N - 1 do tubo("Pieza" .. i .. "_" .. k, cf, h * k / N, w * (1 - (k + 0.3) / N), h / N, p.c, solido and k == 0, g, mt) end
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

-- personajes: el mismo aspecto que en la web, con su nombre encima. Cada uno es un modelo con su propio bloque invisible de choque
for _, e in M.ESTACIONES do
	local n = e.npc and D.NPC[e.npc]
	if n then
		local L = D.MODA[e.npc] or D.MODA.nar
		local x, z, esc = e.x * K, e.z * K, L.sc or 1
		local base = CFrame.new(x, 0, z) * CFrame.Angles(0, math.atan2(x, z), 0) -- el frente es −Z: miran hacia el centro de la isla
		local mod = Instance.new("Model"); mod.Name = "NPC_" .. e.npc; mod.Parent = grupo(e.zona)
		local cab = parte("Cuerpo", Vector3.new(0.7, 2.1, 0.6) * (K * esc), base * CFrame.new(0, 1.05 * K * esc, 0), "#0b0b0f", true, mod)
		cab.Transparency = 1; cab.CastShadow = false; mod.PrimaryPart = cab
		Figuras.montar(Figuras.persona(L, n.c), base, K * esc, mod)
		local b = Instance.new("BillboardGui"); b.Size = UDim2.fromOffset(160, 26); b.StudsOffset = Vector3.new(0, 1.75 * K * esc, 0)
		b.MaxDistance = 70; b.AlwaysOnTop = false; b.Parent = cab
		local t = Instance.new("TextLabel"); t.Size = UDim2.fromScale(1, 1); t.BackgroundTransparency = 1; t.Font = Enum.Font.GothamBlack
		t.TextSize = 15; t.TextColor3 = Color3.fromHex("f2e8d5"); t.TextStrokeTransparency = 0; t.Text = n.n; t.Parent = b
	end
end

-- cofres del Bosque de la Niebla: el servidor llena la bolsa del jugador; se cobra al salir vivo del Bosque
for _, c in M.COFRES or {} do
	-- el cofre ya viene modelado en M.PIEZAS; aquí va solo el punto invisible donde se abre
	local cofre = parte("Cofre" .. c.i, Vector3.new(1.3, 1, 0.9) * K, CFrame.new(c.x * K, 0.5 * K, c.z * K), "#8a5a34", false, grupo("bosque"))
	cofre.Transparency = 1; cofre.CastShadow = false
	local pp = Instance.new("ProximityPrompt"); pp.ActionText = "Abrir cofre"; pp.ObjectText = ({ "Cofre", "Cofre hondo", "Cofre del fondo" })[c.d + 1] or "Cofre"
	pp.MaxActivationDistance = 3 * K; pp.RequiresLineOfSight = false; pp.HoldDuration = 0.6
	pp:SetAttribute("Estacion", "cofre" .. c.i); pp:SetAttribute("Tipo", "cofre"); pp:SetAttribute("Cofre", c.i)
	pp.Parent = cofre
end

-- Bigotes, el gato de Pip (secundaria «El gato de Pip»): escondido detrás de unos barriles de la Plaza
do
	local gato = parte("Bigotes", Vector3.new(0.5, 0.6, 0.9) * K, CFrame.new(11.5 * K, 0.3 * K, -9.5 * K), "#f0b429", false, grupo("plaza"))
	gato.Transparency = 1; gato.CastShadow = false
	Figuras.montar(Figuras.gato(), CFrame.new(11.5 * K, 0, -9.5 * K) * CFrame.Angles(0, 2.4, 0), K, grupo("plaza"))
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
	local t = parte("Parcela" .. q.i, Vector3.new(2.2 * K, 0.3, 2.2 * K), CFrame.new(q.x * K, 0.7, q.z * K), "#5a3a22", false, grupo("huertos"))
	t.Transparency = 1; t.CastShadow = false -- la tierra ya está en M.PIEZAS
	t:SetAttribute("Parcela", q.i)
end

raiz.Parent = workspace
local base = workspace:FindFirstChild("Baseplate"); if base then base:Destroy() end

-- luz, bruma de papel y color de cómic (la misma intención que el taller de luz de la web). La hora la mueve cada cliente.
Lighting.ClockTime = 16.6; Lighting.Brightness = 2.4; Lighting.GlobalShadows = true
Lighting.Ambient = Color3.fromHex("5a4a3a"); Lighting.OutdoorAmbient = Color3.fromHex("b8a07a")
local atm = Instance.new("Atmosphere"); atm.Density = 0.3; atm.Haze = 1.2; atm.Color = Color3.fromHex("f2e8d5"); atm.Decay = Color3.fromHex("f0b429"); atm.Parent = Lighting
local cc = Instance.new("ColorCorrectionEffect"); cc.Contrast = 0.12; cc.Saturation = 0.18; cc.TintColor = Color3.fromHex("fff4e0"); cc.Parent = Lighting
pcall(function() Lighting.EnvironmentDiffuseScale = 0.6; Lighting.EnvironmentSpecularScale = 0.8; Lighting.ShadowSoftness = 0.35 end)
local sr = Instance.new("SunRaysEffect"); sr.Intensity = 0.09; sr.Spread = 0.7; sr.Parent = Lighting
local df = Instance.new("DepthOfFieldEffect"); df.FarIntensity = 0.18; df.NearIntensity = 0; df.FocusDistance = 60; df.InFocusRadius = 90; df.Parent = Lighting
local ter = workspace:FindFirstChildOfClass("Terrain")
if ter then local nu = Instance.new("Clouds"); nu.Cover = 0.52; nu.Density = 0.55; nu.Color = Color3.fromHex("fff4e6"); nu.Parent = ter end
local bl = Instance.new("BloomEffect"); bl.Intensity = 0.4; bl.Size = 18; bl.Threshold = 0.92; bl.Parent = Lighting
print(("🌍 Mundo 3D construido: %d piezas, %d estaciones (mismo mundo que la vista 3D web)"):format(#M.PIEZAS, #M.ESTACIONES))
