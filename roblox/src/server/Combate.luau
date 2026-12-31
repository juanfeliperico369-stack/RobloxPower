--!nonstrict
--[[
	COMBATE EN EL SERVIDOR · Brazaletes del Poder (F3)
	El servidor es la autoridad: el cliente solo dice «golpe» o «aura»; aquí se decide a quién se le pega, cuánto y quién gana.
	- Enemigos compartidos por todos en las Tierras Rotas (Ecos, Lobos, Bandidos) y los jefes (Gólem cada 60 s, Rey Eco y Alfa de Ceniza cada 90 s).
	  Lobos en el Bosque de la Niebla: el riesgo de los cofres.
	- La vida de un enemigo es una FRACCIÓN (1 = llena). Cada golpe resta daño / vida que ese enemigo tendría contra QUIEN golpea
	  (Reglas.foeStats con Reglas.ringPower del atacante): así un novato y un veterano pelean juntos y cada uno siente su escala.
	- Recompensa a todos los que golpearon en los últimos 15 s (en grupo es más fácil, como dice Kira): Reglas.killReward.
	- Vant es un rival personal (solo lo ve y lo golpea quien ganó el torneo en el capítulo c5).
	- La vida del jugador también es una fracción, con la regeneración de su luchador (Reglas.combat).
	Unidades: metros del mundo × Mundo.escalaRoblox = studs.
]]
local RS = game:GetService("ReplicatedStorage")
local Reglas = require(RS:WaitForChild("Shared"):WaitForChild("Reglas"))
local Mundo = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local D, K = Reglas.D, Mundo.escalaRoblox

local Combate = {}
local rng = Random.new()
local function R() return rng:NextNumber() end

local ZONA = {}
for _, z in Mundo.ZONAS do ZONA[z.id] = z end

-- Tamaño (metros) del bloque invisible que recibe los golpes; el modelo que se ve sale de Shared.Figuras
local Figuras = require(RS:WaitForChild("Shared"):WaitForChild("Figuras"))
local TAM = { eco = 1.2, lobo = 1.3, bandido = 1.6, golem = 3.6, reyeco = 2.6, alfa = 2.2, vant = 1.9, duelo = 1.7 }
local function aspectoAlAzar() -- los rivales del torneo se visten como los jugadores: cada color trae su peinado y su traje
	local h, c = math.random(#D.LOOK.hair), math.random(#D.LOOK.shirt)
	return { skin = D.LOOK.skin[math.random(#D.LOOK.skin)], shirt = D.LOOK.shirt[c], hair = D.LOOK.hair[h], pei = D.PEI[h] or "corto", traje = D.TRAJE[c] or "chaqueta" }
end
local ANILLO = { eco = 0, lobo = 1, bandido = 2, golem = 2, reyeco = 2, alfa = 2, vant = 2, duelo = 2 }
local EXTRA = { golem = 1.1, reyeco = 1.05, alfa = 1.05 } -- los jefes pegan un poco más que su anillo (como en la web)
local CUPO = { tierras = { eco = 6, lobo = 4, bandido = 3 }, bosque = { lobo = 2 } }
local JEFE = { golem = 60, reyeco = 90, alfa = 90 } -- segundos hasta que vuelve a aparecer
local ALCANCE, AURA, AGRO, GOLPE_ENEMIGO = 2.8 * K, 5 * K, 11 * K, 2.2 * K
local carpeta = Instance.new("Model"); carpeta.Name = "Enemigos"; carpeta.Parent = workspace
do -- un solo contorno de tinta para todos los enemigos
	local h = Instance.new("Highlight"); h.FillTransparency = 1; h.OutlineColor = Color3.fromHex("0b0b0f"); h.DepthMode = Enum.HighlightDepthMode.Occluded; h.Parent = carpeta
end

local enemigos = {} -- [Part] = enemigo
local vida = {} -- [Player] = fracción
local cd = {} -- [Player] = { golpe = t, aura = t, combo = n, comboT = t }
local jefeT = { golem = 0, reyeco = 0, alfa = 45 }
Combate.buf = {} -- [Player] = { atk, hp } ventajas del torneo (Torneo.luau)
Combate.alMorir = nil -- function(p, enemigo) que pone el servidor (historia, cofres)
Combate.alContra = nil -- function(p, enemigo): contra perfecta
Combate.alGanar = nil -- function(p, tipo, recompensa)

local function hrp(p) local c = p.Character; return c and c:FindFirstChild("HumanoidRootPart") end
local function etiqueta(parte, nombre)
	local b = Instance.new("BillboardGui"); b.Size = UDim2.fromOffset(120, 34); b.StudsOffset = Vector3.new(0, parte.Size.Y / 2 + 2.6, 0)
	b.AlwaysOnTop = true; b.MaxDistance = 90; b.Parent = parte
	local t = Instance.new("TextLabel"); t.Size = UDim2.new(1, 0, 0, 18); t.BackgroundTransparency = 1; t.Font = Enum.Font.GothamBlack
	t.TextSize = 13; t.TextColor3 = Color3.fromHex("f2e8d5"); t.TextStrokeTransparency = 0; t.Text = nombre; t.Parent = b
	local fondo = Instance.new("Frame"); fondo.Size = UDim2.new(1, 0, 0, 8); fondo.Position = UDim2.fromOffset(0, 22)
	fondo.BackgroundColor3 = Color3.fromHex("0b0b0f"); fondo.BorderSizePixel = 0; fondo.Parent = b
	local barra = Instance.new("Frame"); barra.Name = "Barra"; barra.Size = UDim2.fromScale(1, 1); barra.BorderSizePixel = 0
	barra.BackgroundColor3 = Color3.fromHex("e0262f"); barra.Parent = fondo
	return barra
end

-- op (opcional): { el = elemento, nombre = texto, alCaer = function(e) (sin premio normal), quieto = os.clock() hasta el que no se mueve }
local function crear(tipo, zona, pos, dueno, eP, op)
	local tam = TAM[tipo] * K
	local parte = Instance.new("Part"); parte.Name = tipo; parte.Anchored = true; parte.CanCollide = false; parte.Transparency = 1
	parte.Size = Vector3.new(tam, tam, tam); parte.CastShadow = false
	parte.CFrame = CFrame.new(pos + Vector3.new(0, tam / 2, 0))
	op = op or {}
	local e = { tipo = tipo, zona = zona, casa = pos, f = 1, t = 0, golpes = {}, dueno = dueno, eP = eP, parte = parte,
		el = op.el or (D.FOE_EL and D.FOE_EL[tipo]) or "sombra", alCaer = op.alCaer, quieto = op.quieto or 0 }
	local elem = D.EL[e.el]
	Figuras.montar(Figuras.enemigo(tipo, D.MODA, tipo == "duelo" and aspectoAlAzar() or nil, elem and elem.c), parte.CFrame * CFrame.new(0, -tam / 2, 0), K * (Figuras.ESCALA[tipo] or 1), parte, parte)
	e.barra = etiqueta(parte, op.nombre or D.FOES[tipo].n)
	parte:SetAttribute("Enemigo", tipo)
	parte.Parent = carpeta
	enemigos[parte] = e
	return e
end

local function puntoEn(zid)
	local z = ZONA[zid]; local a, r = R() * math.pi * 2, math.sqrt(R()) * z.r * 0.85
	return Vector3.new((z.x + math.cos(a) * r) * K, 0, (z.z + math.sin(a) * r) * K)
end

-- poder del enemigo CONTRA un jugador concreto
local function eP(e, s) return e.eP or Reglas.ringPower(s, ANILLO[e.tipo]) * (EXTRA[e.tipo] or 1) end

-- el brazalete de cada jugador, para que su pantalla lo pinte: aura de 0 a 100 y segundos de Despertar que quedan
local function brazo(p) local c = cd[p]; if not c then return end; p:SetAttribute("Aura", math.floor(c.au)); p:SetAttribute("Despertar", math.max(0, math.ceil(c.des - os.clock()))) end
local COM = D.COM
function Combate.vida(p) return vida[p] or 1 end
function Combate.entrar(p) vida[p] = 1; cd[p] = { golpe = 0, aura = 0, combo = 0, comboT = 0, au = 30, carga = nil, contra = 0, vent = 0, cx = 0, des = 0 }; brazo(p) end
function Combate.salir(p)
	vida[p] = nil; cd[p] = nil
	for parte, e in pairs(enemigos) do
		e.golpes[p] = nil
		if e.dueno == p then enemigos[parte] = nil; parte:Destroy() end
	end
end

Combate.crear = crear
function Combate.quitar(e) if enemigos[e.parte] then enemigos[e.parte] = nil; e.parte:Destroy() end end
function Combate.vivo(e) return enemigos[e.parte] ~= nil end
-- daño o cura al jugador en fracción de su vida (la Noche, el Cerco); devuelve true si cayó
function Combate.cambiarVida(p, df)
	if not vida[p] or vida[p] <= 0 then return false end
	vida[p] = math.clamp(vida[p] + df, 0, 1)
	if vida[p] <= 0 then
		local hum = p.Character and p.Character:FindFirstChildOfClass("Humanoid")
		if hum then hum.Health = 0 end
		return true
	end
	return false
end
function Combate.llenar(p) if vida[p] then vida[p] = 1 end end

local function matar(e, estados)
	enemigos[e.parte] = nil; e.parte:Destroy()
	if e.alCaer then e.alCaer(e) return end -- enemigos del torneo: los decide Torneo.luau
	if JEFE[e.tipo] then jefeT[e.tipo] = JEFE[e.tipo] end
	local ahora = os.clock()
	for p, t in pairs(e.golpes) do
		local s = estados[p]
		if s and ahora - t <= 15 then
			local r = nil
			r = Reglas.killReward(s, e.tipo, eP(e, s), R)
			if Combate.alGanar then Combate.alGanar(p, e.tipo, r) end
		end
	end
end

local function danar(p, s, e, dmg, estados)
	local fs = Reglas.foeStats(e.tipo, eP(e, s), e.el)
	local b = Combate.buf[p]
	dmg *= (b and b.atk or 1) * Reglas.afin(Reglas.eqB(s).el, e.el)
	e.f -= dmg / fs.hp; e.golpes[p] = os.clock()
	e.barra.Size = UDim2.fromScale(math.max(0, e.f), 1)
	if e.f <= 0 then matar(e, estados) end
end

-- botones del brazalete: "carga" (empieza a cargar), "contra" (guardia corta) y "despierta" (aura llena). El tiempo lo mide el servidor.
function Combate.boton(p, tipo)
	local c, t = cd[p], os.clock()
	if not c or (vida[p] or 0) <= 0 then return false end
	if tipo == "carga" then c.carga = t; return true end
	if tipo == "contra" then
		if t < c.contra then return false end
		c.contra = t + COM.contraCd; c.vent = t + COM.vent + 0.12; return true -- 0.12 s de cortesía por la conexión
	end
	if tipo == "despierta" and c.au >= 100 and t >= c.des then c.au = 0; c.des = t + COM.des; brazo(p); return true end
	return false
end

-- tipo: "golpe" (al más cercano, combo de 3) o "aura" (a todos alrededor, cada 4 s). Devuelve true si pegó.
function Combate.atacar(p, s, tipo, estados)
	local c, h = cd[p], hrp(p)
	if not c or not h or (vida[p] or 0) <= 0 then return false end
	local f, t = Reglas.combat(s), os.clock()
	local desp = t < c.des
	if desp then f.atk *= COM.desAtk end
	if tipo == "golpe" or tipo == "suelta" then -- «suelta» = golpe cargado: el tiempo de carga lo midió el servidor
		local mc = tipo == "suelta" and c.carga and Reglas.cargaMul(math.min(3, t - c.carga)) or 1
		c.carga = nil
		if t < c.golpe then return false end
		c.golpe = t + f.cd
		local mejor, md = nil, ALCANCE
		for _, e in pairs(enemigos) do
			if not e.dueno or e.dueno == p then
				local d = (e.parte.Position - h.Position).Magnitude - e.parte.Size.X / 2
				if d < md then mejor, md = e, d end
			end
		end
		if not mejor then c.combo = 0; return false end
		c.combo = (t - c.comboT < 1.2) and (c.combo % 3) + 1 or 1; c.comboT = t
		local dmg = f.atk * (R() < f.crit and 1.8 or 1) * (c.combo == 3 and f.combo3 or 1) * mc * (t < c.cx and COM.contraX or 1)
		c.cx = 0; if not desp then c.au = math.min(100, c.au + 7 * f.auraHit + (mc >= COM.cargaX and COM.cargaAura or 0)) end; brazo(p)
		danar(p, s, mejor, dmg, estados)
		if f.steal > 0 then vida[p] = math.min(1, vida[p] + f.steal * 0.2) end
		return true
	elseif tipo == "aura" then
		if t < c.aura then return false end
		c.aura = t + 4 * (desp and COM.desSk or 1)
		local pego = false
		for _, e in pairs(enemigos) do
			if (not e.dueno or e.dueno == p) and (e.parte.Position - h.Position).Magnitude < AURA then
				danar(p, s, e, f.aura * f.skm * f.auraHit * 2.5, estados); pego = true
			end
		end
		return pego
	end
	return false
end

-- reloj del combate (10 veces por segundo)
function Combate.paso(dt, estados)
	-- reaparición
	for zid, cupo in pairs(CUPO) do
		local hay = {}
		for _, e in pairs(enemigos) do if e.zona == zid then hay[e.tipo] = (hay[e.tipo] or 0) + 1 end end
		for tipo, n in pairs(cupo) do if (hay[tipo] or 0) < n and R() < dt * 0.25 then crear(tipo, zid, puntoEn(zid)) end end
	end
	for tipo in pairs(JEFE) do
		local vivo = false
		for _, e in pairs(enemigos) do if e.tipo == tipo then vivo = true end end
		if not vivo then jefeT[tipo] -= dt; if jefeT[tipo] <= 0 then crear(tipo, "tierras", puntoEn("tierras")); jefeT[tipo] = JEFE[tipo] end end
	end
	-- regeneración del jugador
	for p, v in pairs(vida) do
		local s = estados[p]
		local c = cd[p]
		if s and c and os.clock() >= c.des and c.au < 100 then c.au = math.min(100, c.au + Reglas.combat(s).aura * 0.35 * dt) end
		if c and math.floor(c.au) ~= p:GetAttribute("Aura") or c and c.des > 0 then brazo(p); if os.clock() > c.des + 1 then c.des = 0 end end
		if s and v > 0 and v < 1 then vida[p] = math.min(1, v + Reglas.combat(s).regen * dt) end
	end
	-- enemigos: buscan al jugador más cercano, se acercan y pegan
	local ahora = os.clock()
	for _, e in pairs(enemigos) do
		local F = D.FOES[e.tipo]
		local obj, od = nil, e.dueno and math.huge or AGRO -- los rivales personales (torneo) siempre te buscan
		if ahora < e.quieto then obj = false end -- cuenta regresiva del duelo
		for p in pairs(vida) do
			local h = hrp(p)
			if obj ~= false and h and vida[p] > 0 and (not e.dueno or e.dueno == p) then
				local d = (h.Position - e.parte.Position).Magnitude
				if d < od then obj, od = p, d end
			end
		end
		local pos = e.parte.Position
		local meta = obj and hrp(obj).Position or e.casa + Vector3.new(0, pos.Y, 0)
		local plano = Vector3.new(meta.X - pos.X, 0, meta.Z - pos.Z)
		local lejos = plano.Magnitude - (obj and GOLPE_ENEMIGO * 0.8 or 0)
		if lejos > 0.2 then
			local paso = math.min(lejos, F.sp / 40 * K * dt)
			e.parte.CFrame = CFrame.lookAt(pos + plano.Unit * paso, pos + plano.Unit * (paso + 1))
		end
		e.t -= dt
		if obj and od < GOLPE_ENEMIGO + e.parte.Size.X / 2 and e.t <= 0 then
			e.t = F.cd
			local s = estados[obj]
			local co = cd[obj]
			if s and co and ahora < co.vent then -- contra perfecta: no duele, lo aturde y el siguiente golpe pega más
				co.vent = 0; co.contra = 0; co.au = math.min(100, co.au + COM.contraAura); co.cx = ahora + COM.contraT
				e.quieto = ahora + COM.aturde; e.t = COM.aturde; s.cnt.contra += 1; brazo(obj)
				if Combate.alContra then Combate.alContra(obj, e) end
			elseif s then
				local f = Reglas.combat(s)
				local fs = Reglas.foeStats(e.tipo, eP(e, s), e.el)
				local b = Combate.buf[obj]
				vida[obj] -= fs.dmg * Reglas.afin(e.el, Reglas.eqB(s).el) * (1 - f.def) / (f.maxHp * (b and b.hp or 1))
				if vida[obj] <= 0 then
					vida[obj] = 0
					local hum = obj.Character and obj.Character:FindFirstChildOfClass("Humanoid")
					if hum then hum.Health = 0 end
					if Combate.alMorir then Combate.alMorir(obj, e) end
				end
			end
		end
	end
end

return Combate
