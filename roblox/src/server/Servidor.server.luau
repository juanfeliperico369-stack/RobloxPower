--!nonstrict
--[[
	SERVIDOR · Brazaletes del Poder (F3 · Roblox jugable)
	- Partida de cada jugador en DataStoreService, en el mismo JSON que la versión HTML, con BLOQUEO DE SESIÓN:
	  un candado por jugador (servidor + hora) que se renueva cada minuto; otro servidor no carga la partida mientras
	  el candado esté vivo (2 min), así nunca hay dos servidores escribiendo la misma partida.
	- El servidor es la autoridad: el cliente solo PIDE acciones; aquí se validan y se aplican con Shared.Reglas.
	- Historia (talk, give, boss, choice), Crónicas de Ánima (cronNew/Step/Finish), torneo del Coliseo jugable en el
	  servidor (Torneo.luau: la Noche, el Cerco y los duelos jugables), cofres del Bosque con bolsa que se pierde si caes, combate (Combate.luau), visitas por zona y cosméticos.
	- Ética del proyecto: nada comprado se pierde, sin cajas aleatorias pagadas, precios claros, los cosméticos no dan poder,
	  los trofeos (rbx = 0) no se venden.
	- Seguridad: argumentos remotos solo números/textos cortos, tope de 25 acciones/s por jugador, nada que dé recursos se
	  acepta del cliente, compras idempotentes por PurchaseId, partidas cargadas pasan por Reglas.migrate.
]]
local Players = game:GetService("Players")
local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local MarketplaceService = game:GetService("MarketplaceService")
local RS = game:GetService("ReplicatedStorage")
local Reglas = require(RS:WaitForChild("Shared"):WaitForChild("Reglas"))
local Mundo = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local Combate = require(script.Parent:WaitForChild("Combate"))
local Gemas = require(script.Parent:WaitForChild("Gemas"))
local Torneo = require(script.Parent:WaitForChild("Torneo"))
local Medicion = require(script.Parent:WaitForChild("Medicion")) -- F4: embudo y eventos con AnalyticsService -- la Noche, el Cerco y los duelos, jugables -- Plata y Oro solo con gemas ganadas (decisión del 20-dic)
local D, K = Reglas.D, Mundo.escalaRoblox

local store = DataStoreService:GetDataStore("BrazaletesDelPoder_v1")
local candado = DataStoreService:GetDataStore("BrazaletesDelPoder_candado")
local JOB = game.JobId ~= "" and game.JobId or ("studio-" .. HttpService:GenerateGUID(false))
local estados = {} -- [Player] = estado
local ritmo = {} -- [Player] = { [accion] = {t0, n} } para limitar clics
local respiro, bolsa, zonaDe, torneoT, cofreT = {}, {}, {}, {}, {}
local nuevo, dojo = {}, {} -- jugadores sin personaje creado · minijuego del Dojo en curso {act, t0, est}
local rng = Random.new()

-- ===================== TIENDA CON ROBUX =====================
-- El autor crea los Developer Products en el Creator Dashboard y pone aquí sus IDs reales (0 = sin vender todavía).
-- Precio sugerido de cada cosmético: D.COSM[i].rbx. Los de rbx = 0 son trofeos: no se venden.
-- Las gemas compradas no pagan los brazaletes de Plata y Oro (Gemas.luau): en Roblox, el poder no se compra.
local PRODUCTOS_GEMAS = {} -- [productId] = gemas
local PRODUCTOS_COSM = {} -- [productId] = id del cosmético (p. ej. [123456] = "aura")
-- «Colección completa»: todos los cosméticos que se venden (los de hoy y los que vengan), sin poder. 0 = sin vender todavía.
local PRODUCTO_COLECCION = 0
local PRODUCTO_PROPINA = 0 -- apoyar al autor: no da nada a cambio, solo las gracias
-- =============================================================

local COSMI, HILOI, NPCDE, COFRE = {}, {}, {}, {}
for _, c in D.COSM do COSMI[c.id] = c end
for _, h in D.HILOS do HILOI[h.id] = h end
for _, e in Mundo.ESTACIONES do if e.npc then NPCDE[e.id] = e.npc end end
for _, c in Mundo.COFRES or {} do COFRE[c.i] = c end
-- la colección completa también incluye los cosméticos que se agreguen en el futuro (se revisa al entrar)
local function darColeccion(s) for _, c in D.COSM do if (c.rbx or 0) > 0 then s.cos[c.id] = 1 end end end
local productoDe = {}
for pid, id in PRODUCTOS_COSM do productoDe[id] = pid end

-- Remotos
local carpeta = Instance.new("Folder"); carpeta.Name = "Remotos"; carpeta.Parent = RS
local Accion = Instance.new("RemoteFunction"); Accion.Name = "Accion"; Accion.Parent = carpeta
local Estado = Instance.new("RemoteEvent"); Estado.Name = "Estado"; Estado.Parent = carpeta
local Dialogo = Instance.new("RemoteEvent"); Dialogo.Name = "Dialogo"; Dialogo.Parent = carpeta -- { titulo, lineas = {{nombre, texto}} }
local Aviso = Instance.new("RemoteEvent"); Aviso.Name = "Aviso"; Aviso.Parent = carpeta -- (texto, tono)
local Golpe = Instance.new("RemoteEvent"); Golpe.Name = "Golpe"; Golpe.Parent = carpeta -- ("golpe" | "carga" | "suelta" | "aura" | "contra" | "despierta")
local TorneoEv = Instance.new("RemoteEvent"); TorneoEv.Name = "Torneo"; TorneoEv.Parent = carpeta -- {fase, txt} · estrategia · nil (fin)
local Dojo = Instance.new("RemoteEvent"); Dojo.Name = "Dojo"; Dojo.Parent = carpeta -- servidor→cliente: {act, periodo} o nil (cerrar)

---------------------------------------------------------------- guardado con bloqueo de sesión
local function clave(p) return "j_" .. p.UserId end
local VIDA_CANDADO = 120
-- true si este servidor queda (o sigue) con la partida; con soltar = true la libera
local function candadoAsync(p, soltar)
	local mio = false
	local ok = pcall(function()
		candado:UpdateAsync(clave(p), function(v)
			local ahora = os.time()
			local ajeno = type(v) == "table" and v.job ~= JOB and ahora - (tonumber(v.t) or 0) < VIDA_CANDADO
			if ajeno then mio = false; return nil end -- nil: no escribe nada
			mio = true
			if soltar then return { job = "", t = 0 } end
			return { job = JOB, t = ahora }
		end)
	end)
	return ok and mio
end
local function cargar(p)
	local tengo = false
	for _ = 1, 8 do -- hasta ~24 s: el otro servidor está guardando y soltando el candado
		if candadoAsync(p) then tengo = true break end
		if not p.Parent then return nil end
		task.wait(3)
	end
	if not tengo then return nil end
	for intento = 1, 4 do
		local ok, data = pcall(function() return store:GetAsync(clave(p)) end)
		if ok then
			local s = nil
			if type(data) == "string" then
				local okj, t = pcall(function() return HttpService:JSONDecode(data) end)
				if okj then s = Reglas.migrate(t) end
			end
			if data ~= nil and not s then -- hay partida pero no se puede leer: jamás se pisa. Se aparta una copia y se avisa.
				pcall(function() store:SetAsync("danada_" .. clave(p), type(data) == "string" and data or HttpService:JSONEncode(data)) end)
				warn("Partida ilegible: " .. clave(p))
				candadoAsync(p, true)
				return nil, "danada"
			end
			local esNueva = false
			if not s then -- partida nueva: el jugador elige origen y elemento en la pantalla de creación (acción «crear»)
				s = Reglas.newState({ name = p.DisplayName, origin = "discipulo", el = "fuego", seed = p.UserId })
				esNueva = true
			end
			return s, esNueva
		end
		task.wait(2 ^ intento)
	end
	candadoAsync(p, true)
	return nil -- DataStore caído: no se juega sin poder guardar (evita perder progreso)
end
local function guardar(p)
	local s = estados[p]; if not s then return true end
	if nuevo[p] then return true end -- aún no crea su personaje: no hay nada que guardar y al volver verá la pantalla de creación
	if not candadoAsync(p) then -- otro servidor tomó la partida (no debería pasar): no se pisa su progreso
		estados[p] = nil
		p:Kick("Tu partida se abrió en otro servidor. Vuelve a entrar.")
		return false
	end
	s.last = Reglas.nowMs()
	local json = HttpService:JSONEncode(s)
	for intento = 1, 4 do
		local ok = pcall(function() store:UpdateAsync(clave(p), function() return json end) end)
		if ok then return true end
		task.wait(2 ^ intento)
	end
	warn("No se pudo guardar a " .. p.Name)
	return false
end

---------------------------------------------------------------- lo que ve el cliente
local function nombreDe(k)
	if k == "nar" then return "" end
	local n = D.NPC[k]; return n and n.n or tostring(k)
end
local function hablar(p, lineas, titulo)
	if not lineas then return end
	local l = {}
	for _, x in ipairs(lineas) do table.insert(l, { nombreDe(x[1]), x[2] }) end
	Dialogo:FireClient(p, { titulo = titulo, lineas = l })
end
-- la decisión que espera al jugador (12 en toda la historia): el cliente la muestra y responde con «decidir»
local function decision(s)
	local id = Reglas.decPend(s); if id == "" then return nil end
	local d, op = D.DEC[id], {}
	for i, o in ipairs(d.op) do table.insert(op, { t = o.t, m = o.m, v = i - 1 }) end
	return { id = id, q = d.q, quien = nombreDe(Reglas.who(s, d.w)), op = op }
end
-- retos del servidor: toda la gente que esté conectada suma a la misma meta (la versión Roblox de «En compañía»)
local reto = nil -- { i, n, de, fin, ayuda = { [Player] = aporte } }
local function verReto()
	if not reto then return nil end
	local r = D.RETOS[reto.i + 1]
	return { t = r.t, d = r.d, ic = r.ic, n = math.min(reto.n, reto.de), de = reto.de, s = math.max(0, math.ceil(reto.fin - os.clock())) }
end
local function resumen(p, s)
	local st = D.STORY[s.story.i + 1]
	local u = s.cron.cur
	local cron = nil
	if u then
		local pr = Reglas.cronProg(s)
		cron = { t = HILOI[u.h].t, cap = u.c + 1, pista = Reglas.cronHint(s), prog = pr, fin = (u.c == 2 and Reglas.cronDone(s)) and Reglas.cronOpts(s) or nil }
	end
	local b = bolsa[p]
	return { poder = Reglas.poder(s), oro = s.oro, gemas = s.gemas, gemasGanadas = Gemas.ganadas(s), chispas = s.chispas, en = s.en, enMax = Reglas.enMax(s),
		rango = D.RANKS[Reglas.rankOf(Reglas.poder(s)) + 1][2], mision = st.t, pista = Reglas.stepHint(s),
		prog = Reglas.stepProg(s), prod = Reglas.prod(s), granja = s.farm.p, vida = Combate.vida(p), cron = cron,
		niv = { l = s.niv.l, x = s.niv.x, de = s.niv.l < D.NIVMAX and Reglas.nivNeed(s.niv.l) or 0, n = Reglas.seasOf(s.niv.l).n, c = Reglas.seasOf(s.niv.l).c },
		decide = decision(s), acto = st.act, vis = { tinta = s.vis.tinta, marco = s.vis.marco, golpe = s.vis.golpe }, reto = verReto(), titulo = s.title,
		eleccion = st.id == "c6" and s.ending == "", nuevo = nuevo[p] or false, bolsa = b and b.n or 0, torneo = Torneo.activo(p) }
end
local function avisar(p) local s = estados[p]; if s then Estado:FireClient(p, resumen(p, s)) end end

---------------------------------------------------------------- cosméticos visibles (no dan poder)
local function colorCosm(s, cat)
	local c = Reglas.visColor(s, cat)
	if c == "" then return nil end
	if c == "el" then c = D.EL[Reglas.eqB(s).el].c end
	return Color3.fromHex(string.sub(c, 2))
end
-- gorros y máscaras: las mismas formas de la vista 3D web, en bloques pegados a la cabeza
local function vestirCabeza(s, ch)
	local cab = ch:FindFirstChild("Head"); if not cab then return end
	local function pieza(forma, tam, pos, color, neon, giro)
		local x = Instance.new(forma == "cuna" and "WedgePart" or "Part")
		if forma == "bola" then x.Shape = Enum.PartType.Ball elseif forma == "cil" then x.Shape = Enum.PartType.Cylinder end
		x.Size = tam; x.Color = color; x.Material = neon and Enum.Material.Neon or Enum.Material.SmoothPlastic
		x.CanCollide = false; x.CanQuery = false; x.Massless = true; x:SetAttribute("CosmBDP", 1)
		x.CFrame = cab.CFrame * CFrame.new(pos) * (giro or CFrame.new())
		local w = Instance.new("WeldConstraint"); w.Part0 = cab; w.Part1 = x; w.Parent = x
		x.Parent = ch
	end
	local V, acostado = Vector3.new, CFrame.Angles(0, 0, math.rad(90))
	local g, cg = s.vis.gorro, colorCosm(s, "gorro")
	if cg then
		if g == "g_cinta" then pieza("caja", V(1.3, 0.24, 1.3), V(0, 0.32, 0), cg); pieza("caja", V(0.6, 0.5, 0.14), V(0, 0.1, 0.75), cg)
		elseif g == "g_paja" then pieza("cil", V(0.14, 2.7, 2.7), V(0, 0.5, 0), cg, false, acostado); pieza("cil", V(0.55, 1.3, 1.3), V(0, 0.8, 0), cg, false, acostado)
		elseif g == "g_visera" then pieza("caja", V(1.3, 0.22, 1.3), V(0, 0.45, 0), Color3.fromHex("5a3825")); pieza("caja", V(1.15, 0.42, 0.1), V(0, 0.16, -0.68), cg)
		elseif g == "g_capucha" then pieza("caja", V(1.4, 1.4, 1), V(0, 0.12, 0.26), cg); pieza("cuna", V(1.1, 0.5, 0.9), V(0, 1, 0.3), cg)
		elseif g == "g_orejas" or g == "g_cuernos" then
			local alto = g == "g_orejas" and 0.55 or 0.95
			for _, d in ipairs({ -1, 1 }) do pieza("cuna", V(0.26, alto, 0.3), V(0.42 * d, 0.55 + alto / 2, 0), cg, false, CFrame.Angles(0, math.rad(90 * d), 0)) end
		elseif g == "g_farol" then pieza("caja", V(1.3, 0.36, 1.3), V(0, 0.55, 0), Color3.fromHex("33333d")); pieza("bola", V(0.45, 0.45, 0.45), V(0, 0.55, -0.72), cg, true)
		elseif g == "g_corona" then pieza("cil", V(0.3, 1.25, 1.25), V(0, 0.72, 0), cg, false, acostado); for i = -1, 1 do pieza("cuna", V(0.24, 0.42, 0.2), V(0.4 * i, 1.05, -0.45), cg) end
		elseif g == "g_halo" then for i = 0, 7 do local a = i / 8 * math.pi * 2; pieza("caja", V(0.36, 0.12, 0.2), V(math.cos(a) * 0.8, 1.25, math.sin(a) * 0.8), cg, true, CFrame.Angles(0, -a + math.pi / 2, 0)) end end
	end
	local m, cm = s.vis.mascara, colorCosm(s, "mascara")
	if cm then
		if m == "m_vendas" then pieza("caja", V(1.22, 0.2, 0.1), V(0, 0.28, -0.62), cm); pieza("caja", V(1.22, 0.2, 0.1), V(0, -0.28, -0.62), cm)
		elseif m == "m_panuelo" then pieza("caja", V(1.24, 0.45, 0.12), V(0, -0.3, -0.62), cm)
		elseif m == "m_zorro" then pieza("caja", V(1.2, 0.45, 0.12), V(0, 0.2, -0.62), cm); pieza("caja", V(0.5, 0.34, 0.4), V(0, -0.15, -0.72), cm)
		elseif m == "m_visor" then pieza("caja", V(1.24, 0.3, 0.12), V(0, 0.15, -0.62), cm, true)
		elseif m == "m_luna" then pieza("caja", V(0.6, 1, 0.1), V(0.3, 0, -0.62), cm)
		elseif m == "m_anfitrion" then pieza("caja", V(1.24, 0.42, 0.12), V(0, 0.2, -0.62), cm); pieza("caja", V(1.24, 0.08, 0.14), V(0, -0.04, -0.63), Color3.fromHex("f0b429"))
		else pieza("caja", V(1.22, 1, 0.1), V(0, 0, -0.62), cm) end
	end
end
local function vestir(p)
	local s, ch = estados[p], p.Character
	if not s or not ch then return end
	local torso = ch:FindFirstChild("UpperTorso") or ch:FindFirstChild("Torso")
	local raiz = ch:FindFirstChild("HumanoidRootPart")
	if not torso or not raiz then return end
	for _, x in ch:GetDescendants() do if x:GetAttribute("CosmBDP") then x:Destroy() end end
	vestirCabeza(s, ch)
	local cRastro, cAura, cCapa = colorCosm(s, "rastro"), colorCosm(s, "aura"), colorCosm(s, "capa")
	if cRastro then
		local a0 = Instance.new("Attachment"); a0.Position = Vector3.new(0, 0.8, 0); a0:SetAttribute("CosmBDP", 1); a0.Parent = raiz
		local a1 = Instance.new("Attachment"); a1.Position = Vector3.new(0, -0.8, 0); a1:SetAttribute("CosmBDP", 1); a1.Parent = raiz
		local t = Instance.new("Trail"); t.Attachment0 = a0; t.Attachment1 = a1; t.Color = ColorSequence.new(cRastro); t.Lifetime = 0.35
		t.Transparency = NumberSequence.new(0.1, 1); t.LightEmission = 0.2; t:SetAttribute("CosmBDP", 1); t.Parent = raiz
	end
	if cAura then
		local e = Instance.new("ParticleEmitter"); e.Color = ColorSequence.new(cAura); e.Rate = 14; e.Lifetime = NumberRange.new(0.6, 1)
		e.Speed = NumberRange.new(1, 2); e.Size = NumberSequence.new(0.5, 0); e.LightEmission = 0.6; e:SetAttribute("CosmBDP", 1); e.Parent = raiz
	end
	if s.pet ~= "" then -- la mascota flota junto al hombro (la ven todos)
		local PCOL = { gato = "f0b429", zorro = "ff7a2e", luci = "fff1a8" }
		local m = Instance.new("Part"); m.Name = "Mascota"; m.Shape = Enum.PartType.Ball; m.Size = Vector3.new(0.9, 0.9, 0.9)
		m.Color = Color3.fromHex(PCOL[s.pet] or "f2e8d5"); m.Material = s.pet == "luci" and Enum.Material.Neon or Enum.Material.SmoothPlastic
		m.CanCollide = false; m.Massless = true; m:SetAttribute("CosmBDP", 1)
		m.CFrame = raiz.CFrame * CFrame.new(1.6, 1.4, 0.6)
		local w = Instance.new("WeldConstraint"); w.Part0 = raiz; w.Part1 = m; w.Parent = m
		m.Parent = ch
	end
	if cCapa then
		local capa = Instance.new("Part"); capa.Name = "Capa"; capa.Size = Vector3.new(1.8, 2.6, 0.12); capa.Color = cCapa
		capa.Material = Enum.Material.SmoothPlastic; capa.CanCollide = false; capa.Massless = true; capa:SetAttribute("CosmBDP", 1)
		capa.CFrame = torso.CFrame * CFrame.new(0, -0.6, 0.62) * CFrame.Angles(math.rad(8), 0, 0)
		local w = Instance.new("WeldConstraint"); w.Part0 = torso; w.Part1 = capa; w.Parent = capa
		capa.Parent = ch
	end
end

---------------------------------------------------------------- historia y Crónicas
local CRW = 20 -- respiro entre crónicas (segundos)
local function revisar(p)
	local s = estados[p]; if not s then return end
	if nuevo[p] then avisar(p) return end -- primero crea su personaje
	for _ = 1, 3 do
		local st = D.STORY[s.story.i + 1]
		if s.story.seen ~= st.id then
			s.story.seen = st.id
			hablar(p, Reglas.stepDialog(s, "i"), st.t)
		end
		if not Reglas.stepDone(s) then break end
		if Reglas.decPend(s) ~= "" then break end -- primero decide; la escena que sigue responde a su decisión
		hablar(p, Reglas.stepDialog(s, "e"), st.t)
		Reglas.advance(s)
		Aviso:FireClient(p, "¡MISIÓN COMPLETA! " .. st.t, "oro")
		Medicion.paso(p, 3); Medicion.evento(p, "Mision", s.story.i)
		local sig = D.STORY[s.story.i + 1]
		if sig.act and st.act and sig.act ~= st.act then Aviso:FireClient(p, ("ACTO %d · %s"):format(sig.act, sig.t), "oro") end
	end
	if s.niv.v < s.niv.l then -- subió de nivel: cada uno da algo
		for l = s.niv.v + 1, s.niv.l do
			local pr = Reglas.nivPrem(l)
			local c = pr.cos and COSMI[pr.cos]
			if s.niv.l - s.niv.v <= 3 or c then
				Aviso:FireClient(p, ("⭐ NIVEL %d · +● %s +◆%d%s%s"):format(l, Reglas.fmt(pr.oro), pr.gemas, c and (" · " .. c.n .. " (ARMARIO)") or "", pr.title and (" · título: " .. pr.title) or ""), "oro")
			end
		end
		s.niv.v = s.niv.l
		Medicion.evento(p, "Nivel", s.niv.l)
	end
	local u = s.cron.cur
	if not u then
		if Reglas.cronOpen(s) and os.clock() >= (respiro[p] or 0) then
			Reglas.tempSync(s, Reglas.nowMs())
			u = Reglas.cronNew(s)
			if u then hablar(p, Reglas.cronText(s), "Nueva crónica · " .. HILOI[u.h].t) end
		end
	elseif u.c < 2 and Reglas.cronDone(s) then
		Reglas.cronStep(s)
		hablar(p, Reglas.cronText(s), "¡Capítulo completo! " .. HILOI[u.h].t .. " · " .. u.c .. "/3")
	end
	avisar(p)
end

---------------------------------------------------------------- retos del servidor
-- Cada 5 minutos empieza uno al azar para TODO el servidor. La meta crece con la gente conectada. Cobra quien ayudó.
local proximoReto = os.clock() + 90
local CUENTA = { train = true, kill = true, fish = true, cook = true, harvest = true, chest = true, build = true, anvil = true, perf = true }
Reglas.onEv = function(s, t, d)
	if not reto or not CUENTA[t] or not Reglas.retoMatch(reto.i, t, d) then return end
	for p, e in pairs(estados) do
		if e == s then
			local n = math.clamp(math.floor(tonumber(d and d.n) or 1), 1, 60)
			reto.n += n; reto.ayuda[p] = (reto.ayuda[p] or 0) + n
			return
		end
	end
end
local function pasoReto()
	local t = os.clock()
	if reto then
		if reto.n >= reto.de then
			local r = D.RETOS[reto.i + 1]
			for p in pairs(reto.ayuda) do
				local s = estados[p]
				if s then Reglas.retoPrem(s, reto.i); Aviso:FireClient(p, ("🤝 ¡Reto cumplido entre todos! %s · +10 ◆"):format(r.t), "oro"); Medicion.evento(p, "Reto", reto.i) end
			end
			reto = nil; proximoReto = t + 300
		elseif t >= reto.fin then
			for p in pairs(estados) do Aviso:FireClient(p, "Se acabó el tiempo del reto. ¡El próximo sale!", "info") end
			reto = nil; proximoReto = t + 300
		end
	elseif t >= proximoReto and next(estados) then
		local i = rng:NextInteger(0, #D.RETOS - 1)
		local r = D.RETOS[i + 1]
		reto = { i = i, n = 0, de = math.ceil(r.n * (0.5 + 0.25 * math.min(20, #Players:GetPlayers()))), fin = t + 600, ayuda = {} }
		for p in pairs(estados) do Aviso:FireClient(p, ("%s RETO DEL SERVIDOR · %s: %s"):format(r.ic, r.t, r.d), "oro") end
	end
end

---------------------------------------------------------------- entrar y salir
Players.PlayerAdded:Connect(function(p)
	local s, esNueva = cargar(p)
	if not p.Parent then if s then candadoAsync(p, true) end return end
	if not s and esNueva == "danada" then p:Kick("Tu partida guardada tiene un daño. No la borramos: está apartada y a salvo. Escríbenos desde la página del juego para recuperarla.") return end
	if not s then p:Kick("No pudimos cargar tu partida. Intenta en unos minutos (tu progreso está a salvo).") return end
	local now = Reglas.nowMs()
	Reglas.offline(s, now)
	if Reglas.dailyCheck(s, now) then task.delay(5, function() if p.Parent then Aviso:FireClient(p, "¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón (MENÚ)", "oro") end end) end
	if Reglas.annulTour(s) then task.delay(4, function() if p.Parent then Aviso:FireClient(p, "El torneo se cortó al salir: quedó anulado y no perdiste poder.", "info") end end) end
	if s.compras.coleccion then darColeccion(s) end
	estados[p] = s; nuevo[p] = esNueva or nil; ritmo[p] = {}; respiro[p] = os.clock() + CRW; bolsa[p] = { o = 0, ch = 0, gem = 0, n = 0 }; cofreT[p] = {}
	Combate.entrar(p)
	Medicion.paso(p, 1); if not esNueva then Medicion.paso(p, 2) end
	p.CharacterAdded:Connect(function() Combate.entrar(p); task.wait(0.5); vestir(p) end)
	if p.Character then vestir(p) end
	revisar(p)
end)
Players.PlayerRemoving:Connect(function(p)
	if estados[p] and guardar(p) then candadoAsync(p, true) end
	Combate.salir(p)
	nuevo[p] = nil; dojo[p] = nil
	Torneo.salir(p); Medicion.salir(p)
	estados[p] = nil; ritmo[p] = nil; respiro[p] = nil; bolsa[p] = nil; zonaDe[p] = nil; torneoT[p] = nil; cofreT[p] = nil
end)
game:BindToClose(function()
	local faltan = 0
	for _, p in ipairs(Players:GetPlayers()) do
		faltan += 1
		task.spawn(function() if estados[p] and guardar(p) then candadoAsync(p, true) end faltan -= 1 end)
	end
	local t0 = os.clock()
	while faltan > 0 and os.clock() - t0 < 25 do task.wait(0.5) end
end)
task.spawn(function() while true do task.wait(60) for _, p in ipairs(Players:GetPlayers()) do if estados[p] then guardar(p) end end end end)

---------------------------------------------------------------- zonas: visitas y la bolsa del Bosque
local function zonaEn(pos)
	local mejor, md = nil, math.huge
	for _, z in Mundo.ZONAS do
		local d = Vector2.new(pos.X / K - z.x, pos.Z / K - z.z).Magnitude
		if d <= z.r and d < md then mejor, md = z.id, d end
	end
	return mejor
end
local function cobrarBolsa(p, s)
	local b = bolsa[p]
	if b and b.n > 0 then
		Reglas.bankBag(s, b)
		Aviso:FireClient(p, ("¡Saliste con vida! +● %s +✧%d%s · %d cofre(s)"):format(Reglas.fmt(b.o), b.ch, b.gem > 0 and (" +◆" .. b.gem) or "", b.n), "oro")
		bolsa[p] = { o = 0, ch = 0, gem = 0, n = 0 }
	end
end

-- cada 10 s, como el juego web: logros, evento de la semana, semana de clan y regalo diario
local EVENTI, ACHI = {}, {}
for _, e in D.EVENTS do EVENTI[e.id] = e end
for _, a in D.ACH do ACHI[a.id] = a end
local function calendario(p, s)
	local now = Reglas.nowMs()
	if Reglas.dailyCheck(s, now) then Aviso:FireClient(p, "¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón (MENÚ)", "oro") end
	local antes = s.evt
	local id = Reglas.eventSync(s, now)
	local e = EVENTI[id]
	if e and antes ~= id then Aviso:FireClient(p, ("Evento de la semana: %s %s · %s"):format(e.ic, e.n, e.d), "oro") end
	local r = Reglas.clanWeek(s, now)
	if r then Aviso:FireClient(p, ("¡Semana de clan! Tu clan quedó %d.º · aportaste %s pts · +%d ◆"):format(r.place, Reglas.fmt(r.pts), r.gems), "oro") end
	local got = Reglas.achCheck(s)
	for _, aid in got do
		local a = ACHI[aid]
		if a then Aviso:FireClient(p, ("🏅 ¡Logro! %s (+%d ◆)"):format(a.t, a.g), "oro") end
	end
	if #got > 0 then vestir(p) end -- un logro puede dar un trofeo (p. ej., el Aura de Campeón)
end
local calT = 0

-- reloj del mundo: producción del tycoon, energía, jugadores-bot, zonas e historia
task.spawn(function()
	while true do
		local dt = task.wait(1)
		calT += dt
		local toca = calT >= 10
		if toca then calT = 0 end
		local okR, errR = pcall(pasoReto); if not okR then warn("Reto: " .. tostring(errR)) end
		for p, s in pairs(estados) do
			if toca and not nuevo[p] then local ok, err = pcall(calendario, p, s); if not ok then warn("Calendario: " .. tostring(err)) end end
			local ok, err = pcall(function() -- un error con un jugador no detiene el reloj de los demás
			Reglas.tick(s, dt)
			local h = p.Character and p.Character:FindFirstChild("HumanoidRootPart")
			if h and Combate.vida(p) > 0 then
				local z = zonaEn(h.Position)
				if z ~= zonaDe[p] then
					if zonaDe[p] == "bosque" then cobrarBolsa(p, s) end
					zonaDe[p] = z
					if z then Reglas.ev(s, "visit", { z = z }) end
				end
			end
			revisar(p)
			end)
			if not ok then warn("Reloj del mundo (" .. p.Name .. "): " .. tostring(err)) end
		end
	end
end)
-- reloj del combate
task.spawn(function()
	while true do
		local dt = task.wait(0.1)
		local ok, err = pcall(Combate.paso, dt, estados)
		if not ok then warn("Reloj del combate: " .. tostring(err)) end
	end
end)
Combate.alGanar = function(p, tipo, r)
	if r then Aviso:FireClient(p, ("%s vencido · +● %s%s"):format(D.FOES[tipo].n, Reglas.fmt(r.o), r.ch > 0 and (" +✧" .. Reglas.fmt(r.ch)) or ""), "ok") end
	if r then Medicion.paso(p, 4) end
	revisar(p)
end
Combate.alContra = function(p) Aviso:FireClient(p, "¡CONTRA PERFECTA! Tu siguiente golpe pega más.", "ok") end
Combate.alMorir = function(p, e)
	local b = bolsa[p]
	if b and b.n > 0 then bolsa[p] = { o = 0, ch = 0, gem = 0, n = 0 }; Aviso:FireClient(p, "Caíste en el Bosque: perdiste la bolsa de cofres.", "mal")
	else Aviso:FireClient(p, "Caíste. Vuelves a la Plaza; tu progreso está intacto.", "mal") end
	avisar(p)
end
Golpe.OnServerEvent:Connect(function(p, tipo)
	local s = estados[p]
	if not s or not ritmo[p] then return end
	if tipo == "carga" or tipo == "contra" or tipo == "despierta" then Combate.boton(p, tipo); return end
	if tipo ~= "golpe" and tipo ~= "suelta" and tipo ~= "aura" then return end
	Combate.atacar(p, s, tipo, estados)
end)

---------------------------------------------------------------- acciones (validadas en el servidor)
local function limitar(p, accion, porSeg)
	local r = ritmo[p]; if not r then return false end
	local t = os.clock(); local e = r[accion]
	if not e or t - e[1] >= 1 then r[accion] = { t, 1 } return true end
	e[2] += 1
	return e[2] <= porSeg
end
local function entero(v) v = tonumber(v); if not v or v ~= v or v < 0 or v > 1e6 then return -1 end return math.floor(v) end
local function argOk(v) local t = type(v); return t == "nil" or t == "number" or (t == "string" and #v <= 64) end
local ACCIONES = {
	-- train y tapOro NO van aquí: el entrenamiento pasa por el minijuego del Dojo (calidad medida por el servidor) y el oro,
	-- por la Mesa de la Forja (ProximityPrompt, con distancia comprobada por Roblox).
	buyB = function(s, id) return Reglas.buyB(s, tostring(id)) end,
	buyGear = function(s, st) return Reglas.buyGear(s, tostring(st)) end,
	buyElix = function(s, st) return Reglas.buyElix(s, tostring(st)) end,
	eat = function(s) return Reglas.eat(s) end,
	buyCaja = function(s) return Reglas.buyCaja(s) end,
	forgeNew = function(s, el) return Reglas.forgeNew(s, tostring(el)) end,
	forgeUp = function(s, id) return Reglas.forgeUp(s, tonumber(id) or -1) end,
	equip = function(s, id) return Reglas.equip(s, tonumber(id) or -1) end,
	shopBuy = function(s, id, el) return Reglas.shopBuy(s, tostring(id), tostring(el)) end,
	dailyClaim = function(s, i) return Reglas.dailyClaim(s, tonumber(i) or -1) end,
	-- las secundarias se aceptan, entregan y cobran hablando con su personaje (sideFor comprueba el capítulo)
	-- v0.6–0.8: granja, casa, estilos, apariencia, mascota y clan (las reglas ya validan ids y costos)
	farmBuy = function(s, k) return Reglas.farmBuy(s, tostring(k)) end,
	farmHarvest = function(s, i) return Reglas.farmHarvest(s, entero(i)) end,
	farmWater = function(s, i) return Reglas.farmWater(s, entero(i)) end,
	furnBuy = function(s, id) return Reglas.furnBuy(s, tostring(id)) end,
	styleBuy = function(s, id) return Reglas.styleBuy(s, tostring(id)) end,
	styleSet = function(s, id) return Reglas.styleSet(s, tostring(id)) end,
	setLook = function(s, k, i) return Reglas.setLook(s, tostring(k), entero(i)) end,
	setPet = function(s, id) return Reglas.setPet(s, tostring(id)) end,
	clanJoin = function(s, id) return Reglas.clanJoin(s, tostring(id), Reglas.nowMs()) end,
	-- F3: armario (las reglas comprueban que el cosmético sea tuyo) y la decisión final de la historia
	cosmBuy = function(s, id) return Reglas.cosmBuy(s, tostring(id)) end,
	visSet = function(s, cat, id) return Reglas.visSet(s, tostring(cat), tostring(id or "")) end,
	-- 1.0: la Ruta, las decisiones y los títulos. «k» es la opción 0-2; decPend impide repetir o adelantar decisiones.
	decidir = function(s, k) local id = Reglas.decPend(s); if id == "" then return false end return Reglas.decide(s, id, entero(k)) end,
	titulo = function(s, i) i = tonumber(i); if not i or i ~= math.floor(i) or i < -1 or i > 50 then return false end return Reglas.titleSet(s, i) end,
	elegir = function(s, c) if c ~= "compartir" and c ~= "corona" then return false end return Reglas.choose(s, c) end,
	-- NO expuestas al cliente: killReward, applyTour, chestLoot, bankBag, fishCatch, cookRound, ev(...), cronStep.
	-- Dan recursos: el servidor las llama solo cuando SU simulación confirma el combate, el cofre, la pesca o el torneo.
}
local LIMITE = { dojoGolpe = 5, ruta = 2, novela = 2 }
local VISTE = { cosmBuy = true, visSet = true, equip = true, elegir = true, setPet = true }

-- consultas de solo lectura para los paneles
local CONSULTAS = {
	cosmeticos = function(_, s)
		local l = {}
		for _, c in D.COSM do
			table.insert(l, { id = c.id, n = c.n, cat = c.cat, c = c.c, g = c.g or 0, rbx = c.rbx, ach = c.ach, t = c.t, s = c.s,
				lv = c.lv, h = c.h, tiene = Reglas.cosmOwned(s, c.id), puesto = s.vis[c.cat] == c.id, prod = productoDe[c.id] or 0 })
		end
		return l
	end,
	ruta = function(_, s)
		local r = { l = s.niv.l, x = s.niv.x, de = s.niv.l < D.NIVMAX and Reglas.nivNeed(s.niv.l) or 0, titulos = Reglas.titles(s), titulo = s.title, temporadas = {} }
		for i, t in ipairs(D.SEAS) do
			local T = { n = t.n, a = t.a, b = t.b, c = t.c, ic = t.ic, d = t.d, niveles = {} }
			if s.niv.l >= t.a - 20 then
				for l = t.a, t.b do
					local pr = Reglas.nivPrem(l); local c = pr.cos and COSMI[pr.cos]
					table.insert(T.niveles, { l = l, t = c and c.n or pr.title and ("Título: " .. pr.title) or ("+◆" .. pr.gemas) })
				end
			end
			r.temporadas[i] = T
		end
		return r
	end,
	novela = function(_, s) return { nombre = s.name, mem = s.cron.mem, paginas = Reglas.novela(s) } end,
	menu = function(_, s)
		local now = Reglas.nowMs()
		local m = { oro = s.oro, gemas = s.gemas, chispas = s.chispas, ganadas = Gemas.ganadas(s), eq = s.eq }
		m.gear = {}
		for _, st in ipairs({ "fue", "tec", "esp" }) do
			table.insert(m.gear, { st = st, n = D.GEAR[st], lv = s.gear[st], c = s.gear[st] >= 20 and 0 or Reglas.gearCost(s.gear[st]) })
		end
		m.elix = Reglas.elixCost(s.elix); m.comida = Reglas.foodCost(s); m.pan = s.tyc.pan or 0
		m.brz = {}
		for _, b in ipairs(s.brz) do
			local f = D.FORGE[b.t + 1] -- (FORGE de JS empieza con null: aquí el índice ya coincide)
			table.insert(m.brz, { id = b.id, el = b.el, n = D.EL[b.el].n, t = b.t, tier = D.TIERS[b.t + 1].n, eq = b.id == s.eq, o = f and f.o or 0, ch = f and f.ch or 0 })
		end
		m.nuevo = { o = D.NEWB.o, ch = D.NEWB.ch, els = {} }
		for id, e in D.EL do if not Reglas.brzOf(s, id) and not Reglas.elLocked(s, id) then table.insert(m.nuevo.els, { id = id, n = e.n }) end end
		m.bld = {}
		for _, b in ipairs(D.BLD) do
			table.insert(m.bld, { id = b.id, n = b.n, ic = b.ic, k = s.tyc[b.id] or 0, c = Reglas.bCost(b.id, s.tyc[b.id] or 0), ab = Reglas.bUnlocked(s, b.id), prod = Reglas.bProd(s, b.id) })
		end
		m.caja = { lv = s.caja, h = Reglas.cajaH(s), c = s.caja >= 8 and 0 or Reglas.cajaCost(s.caja) }
		m.tienda = {}
		for _, x in ipairs(D.SHOP) do table.insert(m.tienda, { id = x.id, n = x.n, g = x.g, d = x.d, solo = Gemas.SOLO_JUGANDO[x.id] or false }) end
		m.diarias = {}
		for i, q in ipairs(s.daily.q) do table.insert(m.diarias, { i = i - 1, t = q.t, p = math.min(q.p, q.n), n = q.n, hecha = q.done == 1 }) end
		m.secundarias = {}
		for _, q in ipairs(D.SIDE) do
			local st = s.side[q.id]
			if st then table.insert(m.secundarias, { t = q.t, h = q.h, quien = nombreDe(q.who), n = math.min(st.n, q.o.n), de = q.o.n, estado = st.s }) end
		end
		m.granja = { parcelas = #s.farm.p, lv = s.farm.lv, auto = s.farm.auto, plot = Reglas.farmCost(s, "plot"), mejora = Reglas.farmCost(s, "lv"), robot = Reglas.farmCost(s, "auto") }
		m.estilos = {}
		for id, t in D.STYLES do table.insert(m.estilos, { id = id, n = t.n, ic = t.ic, c = t.c, d = t.d, tiene = s.styles[id] == 1, puesto = s.style == id }) end
		m.mascotas = {}
		for _, x in ipairs(D.PETS) do table.insert(m.mascotas, { id = x.id, n = x.n, ic = x.ic, how = x.how, tiene = Reglas.petOwned(s, x.id), puesta = s.pet == x.id }) end
		m.clanes = {}
		local tabla = Reglas.clanStand(s, now)
		for i, c in ipairs(D.CLANS) do table.insert(m.clanes, { id = c.id, n = c.n, ic = c.ic, d = c.d, pts = tabla[i], mio = s.clan.id == c.id }) end
		m.casa = {}
		for _, f in ipairs(D.FURN) do table.insert(m.casa, { id = f.id, n = f.n, ic = f.ic, c = f.c, tiene = s.house.f[f.id] == 1 }) end
		m.anales = {}
		for i, e in ipairs(s.cron.an) do if i <= 12 then table.insert(m.anales, { t = e.t, txt = Reglas.cronAnal(s, e) }) end end
		m.logros = {}
		for _, a in ipairs(D.ACH) do table.insert(m.logros, { t = a.t, d = a.d, g = a.g, tiene = s.ach[a.id] ~= nil }) end
		m.ranking = {}
		for i, b in ipairs(Reglas.board(s)) do if i <= 10 or b.me == 1 then table.insert(m.ranking, { pos = i, n = b.n, p = b.p, yo = b.me == 1 }) end end
		return m
	end,
	tiendaRobux = function() return { coleccion = PRODUCTO_COLECCION, propina = PRODUCTO_PROPINA } end,
	ligas = function(p, s)
		local l = {}
		for _, L in D.LEAGUES do table.insert(l, { id = L.id, n = L.n, req = L.req, abierta = Reglas.leagueOpen(s, L.id) }) end
		return { ligas = l, poder = Reglas.poder(s), espera = math.max(0, math.ceil((torneoT[p] or 0) - os.clock())) }
	end,
}

---------------------------------------------------------------- torneo del Coliseo (jugable: Torneo.luau)
Torneo.api = {
	evento = TorneoEv,
	aviso = function(p, t, tono) Aviso:FireClient(p, t, tono) end,
	hablar = function(p, l, titulo) hablar(p, l, titulo) end,
	alTerminar = function(p)
		torneoT[p] = os.clock() + 30
		local s = estados[p]
		Medicion.paso(p, 5); Medicion.evento(p, "Torneo", s and s.tours[1] and s.tours[1].r or 100)
		revisar(p)
	end, -- 30 s de descanso entre torneos
}

---------------------------------------------------------------- minijuego del Dojo (el servidor mide el tiempo)
-- Una marca va y viene por una barra (ida y vuelta en PERIODO s); el centro es lo mejor. El servidor calcula dónde estaba la
-- marca con SU reloj menos medio ping del jugador: el cliente solo dice «ahora», nunca la calidad.
local PERIODO = 1.6
local function calidadDojo(p, d)
	local t = os.clock() - d.t0 - math.min(0.25, p:GetNetworkPing())
	local x = (t / PERIODO) % 1
	x = x < 0.5 and x * 2 or (1 - x) * 2 -- 0 → 1 → 0
	local dist = math.abs(x - 0.5)
	if dist < 0.06 then return 1.25 elseif dist < 0.16 then return 1 elseif dist < 0.32 then return 0.6 end
	return 0
end

local ESPECIALES = {
	crear = function(p, s, origen, el)
		if not nuevo[p] then return false end
		if not D.ORIG[origen] or not D.EL[el] or D.EL[el].lock then return false end
		local n = Reglas.newState({ name = p.DisplayName, origin = origen, el = el, seed = p.UserId })
		n.compras, n.gemas, n.cos, n.vis = s.compras, s.gemas, s.cos, s.vis -- por si compró algo antes de elegir
		estados[p] = n; nuevo[p] = nil
		guardar(p)
		local h = p.Character and p.Character:FindFirstChild("HumanoidRootPart")
		local z = Mundo.ZONAS[1]
		for _, q in Mundo.ZONAS do if q.id == D.ORIG[origen].z then z = q end end
		if h then h.CFrame = CFrame.new(z.x * K, 4, z.z * K) end -- empieza en la zona de su origen
		Medicion.paso(p, 2)
		Aviso:FireClient(p, ("Eres %s de %s. ¡Bienvenido a Ánima!"):format(D.ORIG[origen].n, D.EL[el].n), "oro")
		return true
	end,
	dojoGolpe = function(p, s)
		local d = dojo[p]
		if not d or os.clock() - d.t0 > 120 then dojo[p] = nil; Dojo:FireClient(p, nil) return nil end
		local h = p.Character and p.Character:FindFirstChild("HumanoidRootPart")
		if not h or (h.Position - d.pos).Magnitude > d.r then dojo[p] = nil; Dojo:FireClient(p, nil) return nil end
		local q = calidadDojo(p, d)
		local g = Reglas.train(s, d.act, q)
		if g == -1 then Aviso:FireClient(p, "Sin energía: come en la Panadería o medita en la cascada.", "info") return -1 end
		if q > 1 and d.act ~= "saco" then Reglas.ev(s, "perf", { st = D.ACT[d.act].st }) end
		return q
	end,
	torneo = function(p, s, lg)
		local L = D.LEAGUES[1]
		for _, x in D.LEAGUES do if x.id == lg then L = x end end
		if not Reglas.leagueOpen(s, L.id) then return "falta" end
		if Torneo.activo(p) or (torneoT[p] or 0) > os.clock() then return "espera" end
		if not Torneo.convocar(p, s, L) then return "espera" end
		return "ok"
	end,
	estrategia = function(p, _, v) return Torneo.ventaja(p, v) end,
	cronFin = function(p, s, o)
		local r = Reglas.cronFinish(s, entero(o))
		if not r then return false end
		respiro[p] = os.clock() + CRW
		Medicion.paso(p, 6); Medicion.evento(p, "Cronica", s.cron.n)
		hablar(p, { { "nar", Reglas.cronAnal(s, r.e) } }, "Crónica cerrada")
		for _, id in r.got do Aviso:FireClient(p, "Cosmético de temporada: " .. COSMI[id].n, "oro") end
		return true
	end,
}

Accion.OnServerInvoke = function(p, nombre, ...)
	local s = estados[p]
	if type(nombre) ~= "string" or not s then return nil end
	for i = 1, select("#", ...) do if not argOk((select(i, ...))) then return nil end end -- solo números o textos cortos
	if not limitar(p, "*", 25) then return nil end
	local q = CONSULTAS[nombre]
	if q then return q(p, s) end
	local f, esp = ACCIONES[nombre], ESPECIALES[nombre]
	if not f and not esp then return nil end
	if not limitar(p, nombre, LIMITE[nombre] or 4) then return nil end -- tope por acción
	local antes = s.gemas
	if nombre == "shopBuy" then
		local id = tostring((...))
		local precio = 0
		for _, x in D.SHOP do if x.id == id then precio = x.g end end
		if not Gemas.puede(s, id, precio) then
			Aviso:FireClient(p, "Plata y Oro se ganan jugando: en Roblox se pagan con gemas ganadas (misiones, crónicas y torneos).", "info")
			return "solo_jugando"
		end
	end
	local ok, r
	if esp then ok, r = pcall(esp, p, s, ...) else ok, r = pcall(f, s, ...) end
	if not ok then warn("Acción fallida " .. tostring(nombre) .. ": " .. tostring(r)) return nil end
	Gemas.despues(s, antes, nombre == "shopBuy" and tostring((...)) or "")
	if VISTE[nombre] then vestir(p) end
	revisar(p)
	return r
end

---------------------------------------------------------------- estaciones del mundo 3D (ConstruirMundo)
-- Roblox comprueba la distancia del ProximityPrompt en el servidor; aquí además pasan por el mismo tope de ritmo.
-- Sin minijuego en el prompt, el entrenamiento usa la calidad media (0.6), una de las calidades válidas.
local PPS = game:GetService("ProximityPromptService")
local pesca = {} -- próxima pesca permitida por jugador (os.clock)
Players.PlayerRemoving:Connect(function(p) pesca[p] = nil end)
-- misiones secundarias: hablar con quien la da la acepta; al volver con el encargo hecho, se cobra
local function secundaria(p, s, npc)
	local x = Reglas.sideFor(s, npc)
	if not x then return false end
	local q = x.q
	if not x.st then
		Reglas.sideAccept(s, q.id)
		hablar(p, q.d, "Secundaria · " .. q.t)
		Aviso:FireClient(p, "Nueva secundaria: " .. q.h, "info")
		return true
	end
	if q.o.k == "giveCh" and x.st.n < q.o.n then
		if Reglas.giveChispas(s, q.id) then Aviso:FireClient(p, ("Diste %d chispas a %s"):format(q.o.n, nombreDe(npc)), "ok")
		else Aviso:FireClient(p, ("%s necesita %d chispas."):format(nombreDe(npc), q.o.n), "info") return true end
	end
	if Reglas.sideReady(s, q.id) then
		Reglas.sideFinish(s, q.id)
		hablar(p, q.e, "Secundaria cumplida · " .. q.t)
		local r, t = q.r or {}, {}
		if r.oro then table.insert(t, "+● " .. Reglas.fmt(r.oro)) end
		if r.gemas then table.insert(t, "+◆" .. r.gemas) end
		if r.chispas then table.insert(t, "+✧" .. r.chispas) end
		Aviso:FireClient(p, "¡Secundaria cumplida! " .. table.concat(t, " "), "oro")
		return true
	end
	Aviso:FireClient(p, ("%s: %s (%d/%d)"):format(q.t, q.h, math.min(x.st.n, q.o.n), q.o.n), "info")
	return true
end
local function hablarConNpc(p, s, npc)
	local o = Reglas.stepObj(s)
	if not o or Reglas.who(s, o.who) ~= npc then return secundaria(p, s, npc) end
	if o.k == "talk" then
		hablar(p, Reglas.stepDialog(s, "d") or { { npc, "…" } })
		Reglas.ev(s, "talk", { who = npc })
		return true
	elseif o.k == "give" then
		if s.oro >= o.oro then
			hablar(p, Reglas.stepDialog(s, "d"))
			s.oro -= o.oro; Reglas.ev(s, "give", { who = npc })
			Aviso:FireClient(p, ("Diste %d de oro a %s 💛"):format(o.oro, nombreDe(npc)), "ok")
		else
			Aviso:FireClient(p, ("%s necesita %d de oro."):format(nombreDe(npc), o.oro), "info")
		end
		return true
	end
	return secundaria(p, s, npc)
end
PPS.PromptTriggered:Connect(function(prompt, p)
	local s = estados[p]; if not s then return end
	if not limitar(p, "*", 25) then return end
	local tipo, est = prompt:GetAttribute("Tipo"), prompt:GetAttribute("Estacion")
	local ok, r = pcall(function()
		local npc = NPCDE[est]
		if npc and hablarConNpc(p, s, npc) then return true end
		if tipo == "entrenar" then -- abre el minijuego (dojoGolpe); la calidad la mide el servidor
			local act = prompt:GetAttribute("Act")
			if not D.ACT[act] then return false end
			local ancla = prompt.Parent
			dojo[p] = { act = act, t0 = os.clock(), pos = ancla.Position, r = prompt.MaxActivationDistance + 6 }
			Dojo:FireClient(p, { act = act, periodo = PERIODO })
			return true
		elseif tipo == "oro" then
			if not limitar(p, "tapOro", 10) then return false end
			return Reglas.tapOro(s)
		elseif tipo == "yunque" then
			if not limitar(p, "yunque", 6) then return false end
			local o = Reglas.tapOro(s); Reglas.ev(s, "anvil", {}); return o
		elseif tipo == "cocina" then
			local t = os.clock(); if (pesca[p] or 0) > t then return false end
			pesca[p] = t + 3
			return Reglas.cookRound(s, 1)
		elseif tipo == "huerto" then -- cosecha lo maduro; si nada está maduro, riega la primera parcela que falte (como la vista 3D web)
			if not limitar(p, "granja", 4) then return false end
			local tot = 0
			for i = 1, #s.farm.p do if s.farm.p[i] >= 1 then tot += Reglas.farmHarvest(s, i - 1) end end
			if tot > 0 then return tot end
			for i = 1, #s.farm.p do if s.farm.p[i] < 1 then return Reglas.farmWater(s, i - 1) end end
			return false
		elseif tipo == "pesca" then -- la tirada la hace EL SERVIDOR: una pesca cada 4 s, calidad media
			local t = os.clock(); if (pesca[p] or 0) > t then return false end
			pesca[p] = t + 4
			return Reglas.fishCatch(s, Reglas.fishRoll(function() return rng:NextNumber() end, 0.5))
		elseif tipo == "buscar" then -- «El gato de Pip»: Bigotes escondido en la Plaza
			local id = prompt:GetAttribute("Busca")
			local st = s.side[id]
			if st and st.s == 1 then Reglas.ev(s, "find", { id = id }); Aviso:FireClient(p, "¡Encontraste a Bigotes! Llévale la noticia a Pip.", "oro") return true end
			Aviso:FireClient(p, "Miau.", "info")
			return false
		elseif tipo == "cofre" then -- cofres del Bosque: van a la bolsa; se cobran al salir vivo del Bosque
			local i = prompt:GetAttribute("Cofre"); local c = COFRE[i]
			local t = os.clock(); if not c or (cofreT[p][i] or 0) > t then Aviso:FireClient(p, "Este cofre está vacío. Vuelve en un minuto.", "info") return false end
			cofreT[p][i] = t + 60
			local L = Reglas.chestLoot(s, Reglas.mulberry(rng:NextInteger(1, 2 ^ 31 - 1)), c.d)
			local b = bolsa[p]; b.o += L.o; b.ch += L.ch; b.gem += L.gem; b.n += 1
			Aviso:FireClient(p, ("Cofre a la bolsa (%d). ¡Sal del Bosque con vida para cobrarla!"):format(b.n), "oro")
			return true
		end
		return false
	end)
	if not ok then warn("Estación fallida " .. tostring(tipo) .. ": " .. tostring(r)) end
	revisar(p)
end)

---------------------------------------------------------------- compras con Robux (gemas, cosméticos, colección completa y propina)
MarketplaceService.ProcessReceipt = function(info)
	local p = Players:GetPlayerByUserId(info.PlayerId); local s = p and estados[p]
	if not s then return Enum.ProductPurchaseDecision.NotProcessedYet end
	if info.PurchaseId == Gemas.CLAVE then return Enum.ProductPurchaseDecision.NotProcessedYet end
	if s.compras[info.PurchaseId] then return Enum.ProductPurchaseDecision.PurchaseGranted end -- idempotente
	if info.ProductId ~= 0 and (info.ProductId == PRODUCTO_COLECCION or info.ProductId == PRODUCTO_PROPINA) then
		local col = info.ProductId == PRODUCTO_COLECCION
		local antes = s.compras.coleccion
		s.compras[info.PurchaseId] = 1; if col then s.compras.coleccion = 1; darColeccion(s) end
		if not guardar(p) then s.compras[info.PurchaseId] = nil; s.compras.coleccion = antes; return Enum.ProductPurchaseDecision.NotProcessedYet end
		avisar(p); Medicion.evento(p, col and "Coleccion" or "Propina")
		Aviso:FireClient(p, col and "¡La colección completa es tuya para siempre!" or "¡Gracias de corazón! 💛", "oro")
		return Enum.ProductPurchaseDecision.PurchaseGranted
	end
	local gemas, cid = PRODUCTOS_GEMAS[info.ProductId], PRODUCTOS_COSM[info.ProductId]
	local c = cid and COSMI[cid]
	local deshacer
	if gemas and gemas > 0 then
		local c0 = s.compras[Gemas.CLAVE]
		Gemas.sumar(s, gemas); deshacer = function() s.gemas -= gemas; s.compras[Gemas.CLAVE] = c0 end
	elseif c and (c.rbx or 0) > 0 then -- los trofeos (rbx = 0) no se venden
		local tenia, vis = s.cos[cid], s.vis[c.cat]
		s.cos[cid] = 1; if not vis or vis == "" then s.vis[c.cat] = cid end
		deshacer = function() s.cos[cid] = tenia; s.vis[c.cat] = vis end
	else
		return Enum.ProductPurchaseDecision.NotProcessedYet
	end
	s.compras[info.PurchaseId] = 1
	if not guardar(p) then deshacer(); s.compras[info.PurchaseId] = nil; return Enum.ProductPurchaseDecision.NotProcessedYet end
	vestir(p); avisar(p)
	if gemas and gemas > 0 then Medicion.gemasCompradas(p, gemas, s.gemas, "gemas_" .. gemas) else Medicion.evento(p, "Cosmetico_" .. cid) end
	Aviso:FireClient(p, "¡Gracias por tu compra! Ya está en tu armario.", "oro")
	return Enum.ProductPurchaseDecision.PurchaseGranted
end
