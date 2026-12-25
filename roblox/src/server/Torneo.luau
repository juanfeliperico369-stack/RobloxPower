--!nonstrict
--[[
	TORNEO JUGABLE EN EL SERVIDOR · Brazaletes del Poder (F3) · la misma mecánica de la vista 3D web (src/3d/juego3d.js):
	1. LA NOCHE (L.night s): tu luz se gasta; recoge llamas. Las Sombras te persiguen y se congelan (y se queman) si las
	   iluminas: cerca de ti o de frente. Si una te toca, pierdes 21 % de vida. Los otros 99 caen según Reglas.aliveAt.
	2. EL CERCO (TOUR.cercoT s): la niebla se cierra sobre el centro del Coliseo; fuera de ella pierdes 7 % cada 0,5 s.
	   Llegan Ecos y Lobos; las llamas verdes curan 15 %. Pasan 16.
	3. LOS DUELOS: antes de cada uno eliges una ventaja (daño +12 % o vida +15 %, se acumulan); 3 s de cuenta regresiva y
	   60 s de pelea. Si se acaba el tiempo, gana quien tenga más vida. Los otros cruces se resuelven con Reglas.duelP.
	Al terminar: Reglas.applyTour (el puesto ya estaba en s.pend por si te ibas). Si ganas en el capítulo c5, Vant te reta.
	Tus Sombras y tus rivales solo te buscan a ti, pero la salida es de todos: quien abre el torneo espera a los demás
	(SALA s) y los jugadores reales ocupan cupos de los 100 (Sala.luau).
]]
local RS = game:GetService("ReplicatedStorage")
local Reglas = require(RS:WaitForChild("Shared"):WaitForChild("Reglas"))
local Mundo = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local Combate = require(script.Parent:WaitForChild("Combate"))
local Sala = require(script.Parent:WaitForChild("Sala"))
local D, K = Reglas.D, Mundo.escalaRoblox

local Torneo = {}
local activos = {} -- [Player] = TR
local salas = {}   -- [id de liga] = { L, gente = { { p, s } }, t }
local esperando = {} -- [Player] = true mientras la sala está abierta
local ESPERA = 15
local rng = Random.new()
local function R() return rng:NextNumber() end
local COL = nil
for _, z in Mundo.ZONAS do if z.id == "coliseo" then COL = z end end
local carpeta = Instance.new("Folder"); carpeta.Name = "Torneo"; carpeta.Parent = workspace
local RONDAS = { "OCTAVOS", "CUARTOS", "SEMIFINAL", "FINAL" }

-- API que pone el servidor: aviso(p, texto, tono), hablar(p, lineas, titulo), alTerminar(p), evento (RemoteEvent «Torneo»)
Torneo.api = nil

local function hrp(p) local c = p.Character; return c and c:FindFirstChild("HumanoidRootPart") end
local function centro() return Vector3.new(COL.x * K, 0, COL.z * K) end
-- punto al azar a distancia rmin..rmax (metros) del centro del Coliseo
local function sitio(rmin, rmax)
	local a, r = R() * math.pi * 2, rmin + R() * ((rmax or COL.r * 0.85) - rmin)
	return centro() + Vector3.new(math.cos(a) * r * K, 0, math.sin(a) * r * K)
end
local function pieza(nombre, tam, pos, color, neon, forma)
	local x = Instance.new("Part"); x.Name = nombre; x.Anchored = true; x.CanCollide = false; x.CastShadow = false
	x.Size = tam; x.Color = Color3.fromHex(color); x.Material = neon and Enum.Material.Neon or Enum.Material.SmoothPlastic
	if forma then x.Shape = forma end
	x.CFrame = CFrame.new(pos + Vector3.new(0, tam.Y / 2, 0)); x.Parent = carpeta
	return x
end
local function plano(a, b) return Vector3.new(a.X - b.X, 0, a.Z - b.Z) end

local function tablero(p, TR, txt) Torneo.api.evento:FireClient(p, { fase = TR.ph, txt = txt }) end
local function limpiar(TR)
	for _, x in TR.piezas do x:Destroy() end
	TR.piezas = {}
	for _, e in TR.foes do Combate.quitar(e) end
	TR.foes = {}
end
local function caer(TR, n)
	while 99 - TR.out > n and TR.out < #TR.order do
		local fi = TR.order[TR.out + 1]; TR.out += 1
		TR.feed = "✖ " .. TR.field[fi + 1].n .. (TR.ph == "night" and " cayó en la oscuridad" or " quedó fuera del cerco")
	end
end
-- un jugador real quedó fuera: sus compañeros de sala lo ven caer en su propio cuadro
local function avisarCaida(p, TR)
	for q, T2 in activos do
		if q ~= p and T2.sala == TR.sala and Sala.cae(T2, p.UserId) then Torneo.api.aviso(q, "✖ " .. p.DisplayName .. " quedó fuera", "info") end
	end
end
local function vivo(p, TR) return activos[p] == TR and p.Parent ~= nil and Combate.vida(p) > 0 end

---------------------------------------------------------------- fase 1: la Noche
local function noche(p, s, TR)
	local L = TR.L
	TR.fuel, TR.t = 100, 0
	local llamas, sombras, shT, pendT = {}, {}, 0, 0
	for i = 1, 6 do llamas[i] = pieza("Llama", Vector3.new(0.7, 1.8, 0.7) * K, sitio(3), "ffb02e", true, Enum.PartType.Ball); table.insert(TR.piezas, llamas[i]) end
	while vivo(p, TR) do
		local dt = task.wait(0.1)
		local h = hrp(p); if not h then break end
		TR.t += dt; TR.fuel = math.max(0, TR.fuel - 1.45 * dt)
		local luzR = (60 + TR.fuel * 1.1) / 40 * K
		for _, l in llamas do
			if plano(l.Position, h.Position).Magnitude < 1.2 * K then
				TR.fuel = math.min(100, TR.fuel + 38)
				l.CFrame = CFrame.new(sitio(4) + Vector3.new(0, l.Size.Y / 2, 0))
				Torneo.api.aviso(p, "+LUZ", "oro")
			end
		end
		shT += dt
		local quiero = math.min(9 + L.i, 3 + L.i + math.floor(TR.t / 11))
		if #sombras < quiero and shT > 2 then
			shT = 0
			local x = pieza("Sombra", Vector3.new(1.4, 4.8, 1.4) * K, sitio(9.5), "0b0b0f", false)
			table.insert(sombras, { parte = x, burn = 0 }); table.insert(TR.piezas, x)
		end
		local mira = h.CFrame.LookVector
		for _, e in sombras do
			local v = plano(e.parte.Position, h.Position); local d = v.Magnitude
			local lit = d < luzR * 0.85 or (TR.fuel > 0 and d < 6.75 * K and (v.Unit:Dot(Vector3.new(mira.X, 0, mira.Z).Unit)) > math.cos(0.5))
			e.parte.Color = lit and Color3.fromHex("5b5670") or Color3.fromHex("0b0b0f")
			if lit then
				e.burn += dt
				if e.burn > 1.3 then e.burn = 0; e.parte.CFrame = CFrame.new(sitio(9.5) + Vector3.new(0, e.parte.Size.Y / 2, 0)) end
			else
				e.burn = math.max(0, e.burn - dt * 0.5)
				local sp = 2.2 * (TR.fuel <= 0 and 1.35 or 1) * (1 + TR.t / 150) * K
				if d > 0.01 then e.parte.CFrame = e.parte.CFrame - v.Unit * math.min(d, sp * dt) end
				if d < 0.6 * K + 1 then
					Combate.cambiarVida(p, -0.21)
					e.parte.CFrame = CFrame.new(sitio(9.5) + Vector3.new(0, e.parte.Size.Y / 2, 0))
				end
			end
		end
		if plano(h.Position, centro()).Magnitude > (COL.r + 3) * K then h.CFrame = CFrame.new(centro() + Vector3.new(0, 4, 0)) end -- no se sale de la arena
		caer(TR, Reglas.aliveAt(TR.t, L.night))
		pendT -= dt
		if pendT <= 0 then pendT = 1; Reglas.setPend(s, 99 - TR.out + 1) end
		local falta = math.max(0, L.night - TR.t)
		tablero(p, TR, ("NOCHE · %d s · QUEDAN %d · LUZ %d%%%s"):format(math.ceil(falta), 99 - TR.out + 1, math.round(TR.fuel), TR.feed ~= "" and ("\n" .. TR.feed) or ""))
		if falta <= 0 then
			limpiar(TR); Reglas.setPend(s, 32)
			Torneo.api.aviso(p, "¡SOBREVIVISTE! Top 32", "oro")
			return true
		end
	end
	return false
end

---------------------------------------------------------------- fase 2: el Cerco
local function cerco(p, s, TR)
	TR.ph = "cerco"; TR.feed = ""
	local ct, cs, cd2, pendT = 0, 0, 0, 0
	local function radio() return (13.2 - 8.4 * math.clamp(ct / D.TOUR.cercoT, 0, 1)) * 0.8 end
	local anillo = {}
	for i = 1, 28 do anillo[i] = pieza("Niebla", Vector3.new(0.5, 1.2, 0.18) * K, centro(), "a42cff", true); table.insert(TR.piezas, anillo[i]) end
	local vidas = {}
	for i = 1, 4 do vidas[i] = pieza("Vida", Vector3.new(0.7, 1.6, 0.7) * K, sitio(2, 8), "2dffb3", true, Enum.PartType.Ball); table.insert(TR.piezas, vidas[i]) end
	if Combate.vida(p) < 0.6 then Combate.cambiarVida(p, 0.6 - Combate.vida(p)) end
	while vivo(p, TR) do
		local dt = task.wait(0.1)
		local h = hrp(p); if not h then break end
		ct += dt
		local r = radio()
		for i, x in anillo do
			local a = i / 28 * math.pi * 2 + ct * 0.2
			x.CFrame = CFrame.new(centro() + Vector3.new(math.cos(a) * r * K, x.Size.Y / 2 + 0.4, math.sin(a) * r * K))
		end
		for _, v in vidas do
			if plano(v.Position, h.Position).Magnitude < 1.2 * K then
				Combate.cambiarVida(p, 0.15); Torneo.api.aviso(p, "+15% VIDA", "ok")
				v.CFrame = CFrame.new(sitio(0, r * 0.8) + Vector3.new(0, v.Size.Y / 2, 0))
			end
		end
		cd2 -= dt
		if plano(h.Position, centro()).Magnitude > r * K and cd2 <= 0 then
			cd2 = 0.5; Combate.cambiarVida(p, -0.07); Torneo.api.aviso(p, "¡VUELVE AL CÍRCULO!", "mal")
		end
		cs -= dt
		local nf = 0
		for i = #TR.foes, 1, -1 do if Combate.vivo(TR.foes[i]) then nf += 1 else table.remove(TR.foes, i) end end
		if cs <= 0 and nf < 5 + TR.L.i then
			cs = 3.2
			local a = R() * math.pi * 2
			local pos = centro() + Vector3.new(math.cos(a) * r * 0.9 * K, 0, math.sin(a) * r * 0.9 * K)
			table.insert(TR.foes, Combate.crear(R() < 0.6 and "eco" or "lobo", "coliseo", pos, p, TR.P * 0.5, { alCaer = function() end }))
		end
		caer(TR, Reglas.aliveAt2(ct))
		pendT -= dt
		if pendT <= 0 then pendT = 1; Reglas.setPend(s, 99 - TR.out + 1) end
		local falta = math.max(0, D.TOUR.cercoT - ct)
		tablero(p, TR, ("CERCO · %d s · QUEDAN %d · PASAN 16%s"):format(math.ceil(falta), 99 - TR.out + 1, TR.feed ~= "" and ("\n" .. TR.feed) or ""))
		if falta <= 0 then limpiar(TR) return true end
	end
	return false
end

---------------------------------------------------------------- fase 3: los duelos
-- un duelo contra o = { t, eP, n, el }; devuelve gano, fracción de vida que le quitaste al rival
local function duelo(p, TR, o, seg)
	TR.ph = "duel"
	Combate.llenar(p)
	local h = hrp(p)
	if h then h.CFrame = CFrame.new(centro() + Vector3.new(-4 * K, 4, 4 * K)) end
	local fin = nil
	local e = Combate.crear(o.t, "coliseo", centro() + Vector3.new(4 * K, 0, 4 * K), p, o.eP,
		{ el = o.el, nombre = o.n, quieto = os.clock() + 3, alCaer = function() fin = true end })
	table.insert(TR.foes, e)
	local t0 = os.clock() + 3
	while vivo(p, TR) and fin == nil do
		task.wait(0.1)
		local ahora = os.clock()
		if ahora < t0 then
			tablero(p, TR, ("VS %s · PODER %s · %d"):format(o.n, Reglas.fmt(o.eP), math.ceil(t0 - ahora)))
		else
			local falta = math.max(0, seg - (ahora - t0))
			tablero(p, TR, ("VS %s · %d s · TÚ %d%% · RIVAL %d%%"):format(o.n, math.ceil(falta), math.round(Combate.vida(p) * 100), math.round(math.max(0, e.f) * 100)))
			if falta <= 0 then fin = Combate.vida(p) >= e.f end
		end
	end
	local frac = 1 - math.max(0, e.f)
	Combate.quitar(e); TR.foes = {}
	if fin == nil then fin = false end -- cayó o se fue
	return fin, frac
end

local function esperarVentaja(p, TR, b)
	TR.ventaja = nil
	local me = Reglas.eqB(TR.s).el
	Torneo.api.evento:FireClient(p, { fase = "estrategia", ronda = RONDAS[math.min(TR.round, 4)], rival = b.n, el = D.EL[b.el].n,
		poder = Reglas.fmt(TR.vs.p), tu = Reglas.fmt(Reglas.poder(TR.s)), af = Reglas.afin(me, b.el), ad = Reglas.afin(b.el, me),
		atk = TR.buf.atk, hp = TR.buf.hp })
	local t0 = os.clock()
	while activos[p] == TR and TR.ventaja == nil and os.clock() - t0 < 20 do task.wait(0.2) end
	if TR.ventaja == "hp" then TR.buf.hp *= 1.15 else TR.buf.atk *= 1.12 end
end

local function duelos(p, s, TR)
	-- cuadro: los 15 sobrevivientes y tú, el más fuerte contra el más débil
	local surv = {}
	for k = TR.out + 1, #TR.order do local i = TR.order[k]; table.insert(surv, { i = i, p = TR.field[i + 1].p }) end
	table.insert(surv, { i = -1, p = Reglas.poder(s) })
	table.sort(surv, function(a, b) return a.p > b.p end)
	local br = {}
	for k = 1, #surv / 2 do table.insert(br, surv[k]); table.insert(br, surv[#surv + 1 - k]) end
	TR.round = 1; Reglas.setPend(s, 16)
	Torneo.api.aviso(p, "¡PASASTE EL CERCO! Top 16", "oro")
	while true do
		local me = 1
		for k, x in br do if x.i == -1 then me = k end end
		local o = br[me % 2 == 1 and me + 1 or me - 1]
		local b = TR.field[o.i + 1]
		TR.vs = { p = o.p }
		esperarVentaja(p, TR, b)
		if activos[p] ~= TR then return nil end
		local gano, frac = duelo(p, TR, { t = "duelo", eP = o.p, n = b.real and ("Reflejo de " .. b.n) or b.n, el = b.el }, 60)
		if not gano then return Reglas.rankLoss(TR.round, frac) end
		Torneo.api.aviso(p, "¡VICTORIA!", "oro")
		local nb = {}
		for k = 1, #br, 2 do
			local a, c = br[k], br[k + 1]
			table.insert(nb, a.i == -1 and a or c.i == -1 and c or (R() < Reglas.duelP(a.p, c.p) and a or c))
		end
		TR.round += 1
		if #nb == 1 then return 1 end
		br = {}
		for k = 1, #nb / 2 do table.insert(br, nb[k]); table.insert(br, nb[#nb + 1 - k]) end
		Reglas.setPend(s, #nb)
	end
end

---------------------------------------------------------------- el torneo entero
function Torneo.activo(p) return activos[p] ~= nil or esperando[p] == true end
function Torneo.ventaja(p, v)
	local TR = activos[p]
	if TR and (v == "atk" or v == "hp") then TR.ventaja = v return true end
	return false
end
function Torneo.salir(p)
	local TR = activos[p]
	esperando[p] = nil
	if TR then if TR.ph ~= "duel" then avisarCaida(p, TR) end activos[p] = nil; limpiar(TR) end
	Combate.buf[p] = nil
end

-- Abre la sala de tu liga o entra a la que ya está abierta. Con una sola persona en el servidor empieza de inmediato.
-- Mientras se espera no hay castigo por irse: el puesto solo se guarda cuando el torneo empieza.
function Torneo.convocar(p, s, L)
	if activos[p] or esperando[p] then return false end
	local Players = game:GetService("Players")
	if #Players:GetPlayers() <= 1 then return Torneo.iniciar(p, s, L) end
	esperando[p] = true
	local sala = salas[L.id]
	if sala then table.insert(sala.gente, { p = p, s = s }) return true end
	sala = { L = L, gente = { { p = p, s = s } } }; salas[L.id] = sala
	for _, q in Players:GetPlayers() do
		if q ~= p and not Torneo.activo(q) then Torneo.api.aviso(q, ("⚔ %s abrió el Torneo · %s. Entra por el Coliseo: empieza en %d s"):format(p.DisplayName, L.n, ESPERA), "oro") end
	end
	task.spawn(function()
		for t = ESPERA, 1, -1 do
			local n = 0
			for _, g in sala.gente do if esperando[g.p] then n += 1 end end
			for _, g in sala.gente do if esperando[g.p] and g.p.Parent then Torneo.api.evento:FireClient(g.p, { fase = "sala", txt = ("SALA · empieza en %d s · %d de 100 son jugadores reales"):format(t, n) }) end end
			task.wait(1)
		end
		salas[L.id] = nil
		local van = {}
		for _, g in sala.gente do if esperando[g.p] and g.p.Parent then table.insert(van, g) end esperando[g.p] = nil end
		for _, g in van do
			local reales = {}
			for _, o in van do if o.p ~= g.p then table.insert(reales, { id = o.p.UserId, n = o.p.DisplayName, p = Reglas.poder(o.s) * L.pw, el = Reglas.eqB(o.s).el }) end end
			local ok, err = pcall(Torneo.iniciar, g.p, g.s, L, sala, reales)
			if not ok then warn("No empezó el torneo de " .. g.p.Name .. ": " .. tostring(err)) end
		end
	end)
	return true
end

function Torneo.iniciar(p, s, L, sala, reales)
	if activos[p] then return false end
	local TR = { L = L, s = s, ph = "night", out = 0, round = 0, buf = { atk = 1, hp = 1 }, feed = "", piezas = {}, foes = {} }
	TR.field = Reglas.makeField(s, R, L.id)
	TR.P = math.max(Reglas.poder(s), D.TOUR.req) * L.pw
	TR.order = Reglas.nightOrder(TR.field, TR.P, R)
	TR.sala, TR.reales = sala or {}, {}
	Sala.poner(TR, reales or {})
	activos[p] = TR; Combate.buf[p] = TR.buf
	Reglas.setPend(s, 100)
	local function correr()
		Combate.llenar(p)
		local h = hrp(p)
		if h then h.CFrame = CFrame.new(centro() + Vector3.new(0, 4, 0)) end
		Torneo.api.hablar(p, { { "nar", ("%s · Fase 1 de 3 · Sobrevive %d segundos. Tu luz congela a las Sombras: mírales de frente y recoge llamas para que no se apague."):format(L.n, L.night) } }, "LA NOCHE DEL ECLIPSE")
		task.wait(4)
		local rk
		if not noche(p, s, TR) then rk = 99 - TR.out + 1
		else
			Torneo.api.hablar(p, { { "nar", "Fase 2 de 3 · La niebla se cierra durante 60 s. Quédate dentro del círculo y esquiva a los Ecos." } }, "EL CERCO")
			task.wait(3)
			if not cerco(p, s, TR) then rk = 99 - TR.out + 1 else rk = duelos(p, s, TR) end
		end
		if activos[p] ~= TR or not rk then return end -- se fue: el servidor aplica s.pend al volver
		if rk > 16 then avisarCaida(p, TR) end
		limpiar(TR)
		local r = Reglas.applyTour(s, rk, L.id)
		for _, b in s.bots do if R() < 0.3 then b.p *= 1 - R() * 0.3 end end -- el mundo también se mueve (como en la web)
		Torneo.api.aviso(p, ("Puesto %d · pierdes %d%% de poder · +● %s +◆%d"):format(r.rank, r.pct, Reglas.fmt(r.oro), r.gem), r.rank <= 10 and "oro" or "info")
		-- Vant: solo si ganas en el capítulo c5
		local cap = D.STORY[s.story.i + 1].id
		if r.rank == 1 and cap == "e7" then -- el Sin Nombre: solo si ganas en el capítulo e7
			Torneo.api.hablar(p, { { "nar", "El estadio enmudece. Nadie recuerda quién era el campeón anterior. Nadie recuerda… nada." }, { "nadie", "Felicidades. En un rato tampoco se acordarán de ti." } }, "EL SIN NOMBRE")
			task.wait(4)
			TR.buf.atk, TR.buf.hp = 1.1, 1.1
			local gano = duelo(p, TR, { t = "vant", eP = Reglas.poder(s) * 1.45, n = "¿¿¿???", el = "luz" }, 120)
			if activos[p] ~= TR then return end
			if gano then Reglas.ev(s, "boss", { who = "nadie" }); Torneo.api.aviso(p, "¡El Sin Nombre recordó quién era!", "oro")
			else Torneo.api.aviso(p, "El Sin Nombre te venció. Gana otro torneo para volver a enfrentarlo.", "mal") end
		elseif r.rank == 1 and cap == "c5" then
			Torneo.api.hablar(p, { { "vant", "Felicidades, campeón. Sube a mi palco… y veamos cuánto vale tu poder contra el de miles." } }, "EL PALCO DEL ANFITRIÓN")
			task.wait(4)
			TR.buf.atk, TR.buf.hp = 1.1, 1.1
			local gano = duelo(p, TR, { t = "vant", eP = Reglas.poder(s) * 1.25, n = "VANT", el = "sombra" }, 120)
			if activos[p] ~= TR then return end
			if gano then Reglas.ev(s, "boss", { who = "vant" }); Torneo.api.aviso(p, "¡VENCISTE A VANT!", "oro")
			else Torneo.api.aviso(p, "Vant te venció. Gana otro torneo para volver a enfrentarlo.", "mal") end
		end
		activos[p] = nil; Combate.buf[p] = nil
		Torneo.api.evento:FireClient(p, nil)
		Combate.llenar(p)
		local h2 = hrp(p)
		if h2 then h2.CFrame = CFrame.new(centro() + Vector3.new(0, 4, 8 * K)) end
		Torneo.api.alTerminar(p)
	end
	task.spawn(function()
		local ok, err = pcall(correr)
		if not ok then -- un fallo no deja al jugador atrapado: se limpia y el puesto queda en s.pend
			warn("Torneo fallido: " .. tostring(err))
			if activos[p] == TR then activos[p] = nil; limpiar(TR) end
			Combate.buf[p] = nil
			if p.Parent then
				Torneo.api.evento:FireClient(p, nil)
				Torneo.api.aviso(p, "El torneo se interrumpió. Tu puesto se guardó.", "info")
				pcall(function() if s.pend then Reglas.applyTour(s, s.pend.r, L.id) end end)
				Torneo.api.alTerminar(p)
			end
		end
	end)
	return true
end

return Torneo
