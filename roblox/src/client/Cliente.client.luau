--!nonstrict
--[[
	CLIENTE · Brazaletes del Poder (F3) · interfaz propia con el estilo de docs/ESTILO.md §5:
	paneles de papel, contorno de tinta de 3 px, esquinas rectas, fuente condensada y botones de bloque con sombra desplazada.
	El cliente solo MUESTRA y PIDE: todo lo que da recursos lo decide el servidor.
	- HUD (poder, oro, gemas, chispas, energía y vida), misión, crónica, avisos y diálogos.
	- Paneles: Armario (cosméticos: ponerse, comprar con gemas o con Robux), Torneo (ligas), la Decisión y el cierre de crónica.
	- Combate: [F] o botón GOLPE (combo de 3) · [Q] o botón AURA (golpe a todos alrededor, cada 4 s).
]]
local Players = game:GetService("Players")
local RS = game:GetService("ReplicatedStorage")
local CAS = game:GetService("ContextActionService")
local MarketplaceService = game:GetService("MarketplaceService")
local PolicyService = game:GetService("PolicyService")
local remotos = RS:WaitForChild("Remotos")
local Accion, Estado = remotos:WaitForChild("Accion"), remotos:WaitForChild("Estado")
local Dialogo, Aviso, Golpe = remotos:WaitForChild("Dialogo"), remotos:WaitForChild("Aviso"), remotos:WaitForChild("Golpe")
local Mundo = require(RS:WaitForChild("Shared"):WaitForChild("Mundo"))
local yo = Players.LocalPlayer

-- paleta de la marca
local C = {}
for k, v in Mundo.PAL do C[k] = Color3.fromHex(string.sub(v, 2)) end
local FUENTE, FUENTE2 = Enum.Font.GothamBlack, Enum.Font.GothamBold

-- ¿se pueden mostrar compras con Robux aquí? (PolicyService: donde la ley lo pide, se ocultan)
local robuxOk = true
task.spawn(function()
	local ok, pol = pcall(function() return PolicyService:GetPolicyInfoForPlayerAsync(yo) end)
	if ok and pol and pol.IsSubjectToChinaPolicies then robuxOk = false end
end)

---------------------------------------------------------------- piezas de interfaz
local gui = Instance.new("ScreenGui"); gui.Name = "HUDBrazaletes"; gui.ResetOnSpawn = false; gui.IgnoreGuiInset = false
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling; gui.Parent = yo:WaitForChild("PlayerGui")

local function caja(padre, tam, pos, fondo)
	local f = Instance.new("Frame"); f.Size = tam; f.Position = pos; f.BackgroundColor3 = fondo or C.papel; f.BorderSizePixel = 0; f.Parent = padre
	local b = Instance.new("UIStroke"); b.Thickness = 3; b.Color = C.tinta; b.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; b.Parent = f
	return f
end
local function texto(padre, t, tam, pos, talla, color, fuente)
	local l = Instance.new("TextLabel"); l.Size = tam; l.Position = pos; l.BackgroundTransparency = 1; l.Text = t or ""
	l.Font = fuente or FUENTE2; l.TextSize = talla or 15; l.TextColor3 = color or C.tinta; l.TextWrapped = true
	l.TextXAlignment = Enum.TextXAlignment.Left; l.TextYAlignment = Enum.TextYAlignment.Top; l.RichText = false; l.Parent = padre
	return l
end
-- botón de bloque con sombra desplazada (mínimo 44 px de alto para el dedo)
local function boton(padre, t, tam, pos, fondo, alClic)
	local sombra = Instance.new("Frame"); sombra.Size = tam; sombra.Position = pos + UDim2.fromOffset(4, 4); sombra.BackgroundColor3 = C.tinta
	sombra.BorderSizePixel = 0; sombra.Parent = padre
	local b = Instance.new("TextButton"); b.Size = tam; b.Position = pos; b.BackgroundColor3 = fondo or C.mostaza; b.BorderSizePixel = 0
	b.AutoButtonColor = true; b.Text = t; b.Font = FUENTE; b.TextSize = 15; b.TextColor3 = C.tinta; b.TextWrapped = true; b.Parent = padre
	local e = Instance.new("UIStroke"); e.Thickness = 3; e.Color = C.tinta; e.ApplyStrokeMode = Enum.ApplyStrokeMode.Border; e.Parent = b
	b.Activated:Connect(function() if alClic then alClic() end end)
	return b, sombra
end
local function barra(padre, pos, ancho, color)
	local f = Instance.new("Frame"); f.Size = UDim2.fromOffset(ancho, 10); f.Position = pos; f.BackgroundColor3 = C.tinta; f.BorderSizePixel = 0; f.Parent = padre
	local r = Instance.new("Frame"); r.Size = UDim2.fromScale(1, 1); r.BackgroundColor3 = color; r.BorderSizePixel = 0; r.Parent = f
	return r
end

---------------------------------------------------------------- HUD
local hud = caja(gui, UDim2.fromOffset(280, 118), UDim2.fromOffset(12, 12), C.tinta)
local tPoder = texto(hud, "Cargando…", UDim2.new(1, -16, 0, 26), UDim2.fromOffset(8, 6), 22, C.mostaza, FUENTE)
local tRango = texto(hud, "", UDim2.new(1, -16, 0, 16), UDim2.fromOffset(8, 32), 13, C.papel)
local tRecursos = texto(hud, "", UDim2.new(1, -16, 0, 18), UDim2.fromOffset(8, 50), 15, C.papel)
local bEnergia = barra(hud, UDim2.fromOffset(8, 76), 264, C.neon)
local bVida = barra(hud, UDim2.fromOffset(8, 94), 264, C.rojo)
texto(hud, "energía", UDim2.fromOffset(60, 12), UDim2.fromOffset(214, 64), 10, C.papel)
texto(hud, "vida", UDim2.fromOffset(60, 12), UDim2.fromOffset(234, 104), 10, C.papel)

local mision = caja(gui, UDim2.fromOffset(300, 96), UDim2.new(1, -312, 0, 12))
local tMision = texto(mision, "", UDim2.new(1, -16, 0, 20), UDim2.fromOffset(8, 6), 16, C.rojo, FUENTE)
local tPista = texto(mision, "", UDim2.new(1, -16, 0, 40), UDim2.fromOffset(8, 28), 14)
local bMision = barra(mision, UDim2.fromOffset(8, 76), 284, C.mostaza)
local cronica = caja(gui, UDim2.fromOffset(300, 84), UDim2.new(1, -312, 0, 118), C.papel2); cronica.Visible = false
local tCron = texto(cronica, "", UDim2.new(1, -16, 0, 18), UDim2.fromOffset(8, 6), 14, C.purpura, FUENTE)
local tCronP = texto(cronica, "", UDim2.new(1, -16, 0, 34), UDim2.fromOffset(8, 26), 13)
local bCron = barra(cronica, UDim2.fromOffset(8, 66), 284, C.purpura)

---------------------------------------------------------------- avisos
local pilaAvisos = Instance.new("Frame"); pilaAvisos.Size = UDim2.fromOffset(380, 200); pilaAvisos.Position = UDim2.new(0.5, -190, 0, 140)
pilaAvisos.BackgroundTransparency = 1; pilaAvisos.Parent = gui
local lista = Instance.new("UIListLayout"); lista.Padding = UDim.new(0, 8); lista.HorizontalAlignment = Enum.HorizontalAlignment.Center; lista.Parent = pilaAvisos
local TONO = { oro = "mostaza", ok = "verde", mal = "rojo", info = "papel" }
local function avisar(t, tono)
	local a = caja(pilaAvisos, UDim2.fromOffset(380, 40), UDim2.new(), C[TONO[tono] or "papel"])
	local l = texto(a, t, UDim2.new(1, -16, 1, -8), UDim2.fromOffset(8, 4), 14, C.tinta, FUENTE); l.TextXAlignment = Enum.TextXAlignment.Center
	task.delay(3.5, function() a:Destroy() end)
end
Aviso.OnClientEvent:Connect(avisar)

---------------------------------------------------------------- diálogos (en cola, tocar para seguir)
local cola, hablando, ultimoDialogo = {}, false, 0
local dlg = caja(gui, UDim2.new(0.6, 0, 0, 128), UDim2.new(0.2, 0, 1, -150)); dlg.Visible = false
local tQuien = texto(dlg, "", UDim2.new(1, -20, 0, 22), UDim2.fromOffset(10, 6), 18, C.rojo, FUENTE)
local tDice = texto(dlg, "", UDim2.new(1, -20, 1, -58), UDim2.fromOffset(10, 30), 16)
local tTitulo = texto(dlg, "", UDim2.new(1, -20, 0, 14), UDim2.new(0, 10, 1, -20), 11, C.piedra2)
local siguiente
boton(dlg, "▶", UDim2.fromOffset(48, 44), UDim2.new(1, -58, 1, -52), C.mostaza, function() siguiente() end)
siguiente = function()
	local x = table.remove(cola, 1)
	if not x then dlg.Visible = false; hablando = false return end
	hablando = true; dlg.Visible = true
	tQuien.Text = x[1] ~= "" and x[1] or "—"; tDice.Text = x[2]; tTitulo.Text = x[3] or ""
end
Dialogo.OnClientEvent:Connect(function(d)
	ultimoDialogo = os.clock()
	for _, l in ipairs(d.lineas or {}) do table.insert(cola, { l[1], l[2], d.titulo }) end
	if not hablando then siguiente() end
end)

---------------------------------------------------------------- paneles
local panel = caja(gui, UDim2.fromOffset(420, 420), UDim2.new(0.5, -210, 0.5, -210)); panel.Visible = false
local tPanel = texto(panel, "", UDim2.new(1, -70, 0, 28), UDim2.fromOffset(12, 10), 22, C.tinta, FUENTE)
local cuerpo = Instance.new("ScrollingFrame"); cuerpo.Size = UDim2.new(1, -24, 1, -60); cuerpo.Position = UDim2.fromOffset(12, 48)
cuerpo.BackgroundTransparency = 1; cuerpo.BorderSizePixel = 0; cuerpo.ScrollBarThickness = 6; cuerpo.ScrollBarImageColor3 = C.tinta
cuerpo.AutomaticCanvasSize = Enum.AutomaticSize.Y; cuerpo.CanvasSize = UDim2.new(); cuerpo.Parent = panel
local lc = Instance.new("UIListLayout"); lc.Padding = UDim.new(0, 10); lc.Parent = cuerpo
boton(panel, "✕", UDim2.fromOffset(44, 44), UDim2.new(1, -56, 0, 6), C.rojo, function() panel.Visible = false end)
local function limpiar(titulo)
	for _, x in cuerpo:GetChildren() do if not x:IsA("UIListLayout") then x:Destroy() end end
	tPanel.Text = titulo; panel.Visible = true
end
local function fila(alto)
	local f = Instance.new("Frame"); f.Size = UDim2.new(1, -8, 0, alto); f.BackgroundTransparency = 1; f.Parent = cuerpo
	return f
end

local abrirArmario
abrirArmario = function()
	limpiar("ARMARIO")
	local l = Accion:InvokeServer("cosmeticos")
	if type(l) ~= "table" then return end
	texto(fila(34), "Los cosméticos nunca dan poder. Todos se ganan jugando; algunos también se pueden comprar.", UDim2.fromScale(1, 1), UDim2.new(), 13, C.piedra2)
	for _, c in ipairs(l) do
		local f = fila(52)
		local muestra = Instance.new("Frame"); muestra.Size = UDim2.fromOffset(20, 44); muestra.BorderSizePixel = 0; muestra.Parent = f
		muestra.BackgroundColor3 = (c.c and c.c ~= "") and Color3.fromHex(string.sub(c.c, 2)) or C.mostaza
		texto(f, c.n, UDim2.new(1, -200, 0, 20), UDim2.fromOffset(28, 2), 15, C.tinta, FUENTE)
		local como = c.tiene and (c.puesto and "Puesto" or "Tuyo") or (c.ach and "Trofeo: se gana con un logro") or (c.t and ("Temporada: " .. (c.s or 0) .. " crónicas")) or (c.g > 0 and ("◆ " .. c.g .. " gemas")) or ""
		texto(f, c.cat .. " · " .. como, UDim2.new(1, -200, 0, 18), UDim2.fromOffset(28, 24), 12, C.piedra2)
		if c.tiene then
			boton(f, c.puesto and "Quitar" or "Ponerse", UDim2.fromOffset(84, 44), UDim2.new(1, -176, 0, 2), c.puesto and C.papel2 or C.verde, function()
				Accion:InvokeServer("visSet", c.cat, c.puesto and "" or c.id); abrirArmario()
			end)
		else
			if c.g > 0 then
				boton(f, "◆ " .. c.g, UDim2.fromOffset(84, 44), UDim2.new(1, -176, 0, 2), C.neon, function()
					local r = Accion:InvokeServer("cosmBuy", c.id)
					if r == "falta" then avisar("Te faltan gemas. Se ganan jugando: misiones, crónicas y torneos.", "info") end
					abrirArmario()
				end)
			end
			if robuxOk and c.rbx > 0 and c.prod > 0 then
				boton(f, "R$ " .. c.rbx, UDim2.fromOffset(84, 44), UDim2.new(1, -88, 0, 2), C.mostaza, function()
					MarketplaceService:PromptProductPurchase(yo, c.prod)
				end)
			end
		end
	end
end

local function abrirTorneo()
	limpiar("TORNEO DEL ECLIPSE")
	local r = Accion:InvokeServer("ligas")
	if type(r) ~= "table" then return end
	texto(fila(70), "100 jugadores. La Noche, el Cerco y los duelos. Pierdes el % de tu poder igual a tu puesto (el campeón no pierde) y ganas Legado, oro y gemas.", UDim2.fromScale(1, 1), UDim2.new(), 13)
	if r.espera > 0 then texto(fila(22), ("Descansa %d s antes del próximo torneo."):format(r.espera), UDim2.fromScale(1, 1), UDim2.new(), 14, C.rojo, FUENTE) end
	for _, L in ipairs(r.ligas) do
		local f = fila(50)
		texto(f, L.n, UDim2.new(1, -140, 0, 20), UDim2.fromOffset(0, 4), 16, C.tinta, FUENTE)
		texto(f, "Poder mínimo " .. L.req, UDim2.new(1, -140, 0, 18), UDim2.fromOffset(0, 26), 12, C.piedra2)
		if L.abierta then
			boton(f, "ENTRAR", UDim2.fromOffset(120, 44), UDim2.new(1, -128, 0, 2), C.rojo, function()
				panel.Visible = false; Accion:InvokeServer("torneo", L.id)
			end)
		end
	end
end

local function abrirDecision(titulo, intro, opciones, accion)
	limpiar(titulo)
	texto(fila(60), intro, UDim2.fromScale(1, 1), UDim2.new(), 14)
	for i, o in ipairs(opciones) do
		boton(fila(52), o.t, UDim2.new(1, -8, 0, 46), UDim2.new(), i == 1 and C.verde or C.mostaza, function()
			panel.Visible = false; Accion:InvokeServer(accion, o.v)
		end)
	end
end

-- botones de la esquina
local menu = Instance.new("Frame"); menu.Size = UDim2.fromOffset(130, 160); menu.Position = UDim2.new(1, -142, 0, 214)
menu.BackgroundTransparency = 1; menu.Parent = gui
boton(menu, "ARMARIO", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 0), C.mostaza, abrirArmario)
boton(menu, "TORNEO", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 54), C.rojo, abrirTorneo)

---------------------------------------------------------------- estado del servidor
local ultimo = nil
Estado.OnClientEvent:Connect(function(r)
	ultimo = r
	tPoder.Text = ("⚡ %d"):format(r.poder)
	tRango.Text = r.rango .. (r.bolsa > 0 and ("  ·  bolsa: %d cofre(s)"):format(r.bolsa) or "")
	tRecursos.Text = ("● %d   ◆ %d   ✧ %d"):format(math.floor(r.oro), r.gemas, math.floor(r.chispas))
	bEnergia.Size = UDim2.fromScale(math.clamp(r.en / math.max(1, r.enMax), 0, 1), 1)
	bVida.Size = UDim2.fromScale(math.clamp(r.vida, 0, 1), 1)
	tMision.Text = r.mision; tPista.Text = r.pista
	bMision.Size = UDim2.fromScale(math.clamp(r.prog[1] / math.max(1, r.prog[2]), 0, 1), 1)
	cronica.Visible = r.cron ~= nil
	if r.cron then
		tCron.Text = ("📜 %s · %d/3"):format(r.cron.t, r.cron.cap)
		tCronP.Text = r.cron.pista
		bCron.Size = UDim2.fromScale(math.clamp(r.cron.prog[1] / math.max(1, r.cron.prog[2]), 0, 1), 1)
	end
end)
-- decisiones que esperan al jugador (la historia y el cierre de cada crónica)
task.spawn(function()
	while true do
		task.wait(1)
		local r = ultimo
		if r and not hablando and not panel.Visible then
			if r.eleccion then
				abrirDecision("LA DECISIÓN", "El Brazalete del Origen está en tus manos. Lo que elijas cambia Ánima.",
					{ { t = "Romperlo y devolver la luz a todos", v = "compartir" }, { t = "Quedártelo", v = "corona" } }, "elegir")
			elseif r.cron and r.cron.fin then
				abrirDecision("CIERRE DE LA CRÓNICA", "Tú decides cómo termina. Ánima lo recordará.",
					{ { t = r.cron.fin[1], v = 0 }, { t = r.cron.fin[2], v = 1 } }, "cronFin")
			end
		end
	end
end)

---------------------------------------------------------------- combate (el servidor decide si pegó)
local function atacar(nombre, estado)
	if estado == Enum.UserInputState.Begin then Golpe:FireServer(nombre) end
	return Enum.ContextActionResult.Sink
end
CAS:BindAction("GolpeBDP", function(_, e) return atacar("golpe", e) end, true, Enum.KeyCode.F, Enum.KeyCode.ButtonX)
CAS:BindAction("AuraBDP", function(_, e) return atacar("aura", e) end, true, Enum.KeyCode.Q, Enum.KeyCode.ButtonY)
CAS:SetTitle("GolpeBDP", "GOLPE"); CAS:SetTitle("AuraBDP", "AURA")
CAS:SetPosition("GolpeBDP", UDim2.new(1, -150, 1, -150)); CAS:SetPosition("AuraBDP", UDim2.new(1, -230, 1, -110))

-- estaciones: los textos de los personajes salen de Shared.Mundo (el mismo de la web); el Heraldo abre el torneo
local TXT, NPC = {}, {}
for _, e in Mundo.ESTACIONES do TXT[e.id] = e.txt; NPC[e.id] = e.npc end
game:GetService("ProximityPromptService").PromptTriggered:Connect(function(prompt)
	local t, id = prompt:GetAttribute("Tipo"), prompt:GetAttribute("Estacion")
	if t == "torneo" then task.wait(0.4); if not hablando then abrirTorneo() end
	elseif t == "info" and TXT[id] then -- si el servidor no mandó un diálogo de la historia, el personaje dice su frase
		local t0 = os.clock(); task.wait(0.5)
		if ultimoDialogo < t0 and not hablando then
			local n = NPC[id] and (string.upper(string.sub(NPC[id], 1, 1)) .. string.sub(NPC[id], 2)) or ""
			table.insert(cola, { n, TXT[id] }); siguiente()
		end
	end
end)
