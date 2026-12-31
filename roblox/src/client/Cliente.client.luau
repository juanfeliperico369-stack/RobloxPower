--!nonstrict
--[[
	CLIENTE · Brazaletes del Poder (F3) · interfaz propia con el estilo de docs/ESTILO.md §5:
	paneles de papel, contorno de tinta de 3 px, esquinas rectas, fuente condensada y botones de bloque con sombra desplazada.
	El cliente solo MUESTRA y PIDE: todo lo que da recursos lo decide el servidor.
	- HUD (poder, oro, gemas, chispas, energía y vida), misión, crónica, avisos y diálogos.
	- Paneles: Armario (cosméticos: ponerse, comprar con gemas o con Robux), Torneo (ligas), la Decisión y el cierre de crónica.
	- Combate: [F] o botón GOLPE (combo de 3) · [Q] o botón AURA (golpe a todos alrededor, cada 4 s).
	- Creación del personaje (origen y elemento), minijuego del Dojo ([R] o ¡AHORA!; el servidor mide el tiempo)
	  y chat con frases seguras (CHAT de las reglas; Roblox además filtra todo texto).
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
local D = require(RS:WaitForChild("Shared"):WaitForChild("Datos"))
local Dojo = remotos:WaitForChild("Dojo")
local TorneoEv = remotos:WaitForChild("Torneo")
local TextChatService = game:GetService("TextChatService")
local RunService = game:GetService("RunService")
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

-- la Ruta: nivel, temporada y experiencia · reto del servidor
local cajaNiv = caja(gui, UDim2.fromOffset(280, 34), UDim2.fromOffset(12, 138), C.papel)
local tNiv = texto(cajaNiv, "NIVEL 1", UDim2.new(1, -16, 0, 18), UDim2.fromOffset(8, 3), 14, C.tinta, FUENTE)
local bNiv = barra(cajaNiv, UDim2.fromOffset(8, 22), 264, C.rojo)
local cajaReto = caja(gui, UDim2.fromOffset(280, 62), UDim2.fromOffset(12, 180), C.papel2); cajaReto.Visible = false
local tReto = texto(cajaReto, "", UDim2.new(1, -16, 0, 36), UDim2.fromOffset(8, 4), 13, C.tinta, FUENTE)
local bReto = barra(cajaReto, UDim2.fromOffset(8, 46), 264, C.verde)

-- tintas: cada edición del cómic cambia cómo se imprime el mundo (solo lo ves tú)
local Lighting = game:GetService("Lighting")
local tintaFx = Instance.new("ColorCorrectionEffect"); tintaFx.Name = "TintaBDP"; tintaFx.Parent = Lighting
local TINTAS = {
	t_negra = { s = -1, c = 0.35 }, t_papel = { s = -0.55, c = 0.05, t = "ffe9c4" }, t_azul = { s = -0.9, c = 0.15, t = "9cc8ff" }, t_neon = { s = 0.8, c = 0.25 },
	t_riso = { s = -0.2, c = 0.25, t = "ffb4c0" }, t_acuarela = { s = -0.25, c = -0.12, b = 0.06 }, t_eclipse = { s = -0.5, c = 0.5, b = -0.12, t = "c9b2ff" },
}
-- día y noche: el mismo reloj y los mismos colores que la vista 3D web (un día dura 12 minutos; un cuarto es de noche)
local HORAS = {
	{ h = 0, amb = "2a2c4a", ext = "5a68a0", br = 1.1, atm = "39467a", dec = "1a2048", ex = 0.25, no = 1 },
	{ h = 5, amb = "35304f", ext = "7a78a8", br = 1.2, atm = "8a6c9a", dec = "4a3a6a", ex = 0.2, no = 0.8 },
	{ h = 6.6, amb = "5a4a58", ext = "c09a8c", br = 1.9, atm = "ffc0a0", dec = "ff9a6a", ex = 0.05, no = 0.15 },
	{ h = 9, amb = "5e5662", ext = "b8b0c0", br = 2.5, atm = "f2e8d5", dec = "f0d9a0", ex = 0, no = 0 },
	{ h = 14.5, amb = "5e5662", ext = "b8b0c0", br = 2.6, atm = "f2e8d5", dec = "f0c878", ex = 0, no = 0 },
	{ h = 17.2, amb = "5a4650", ext = "c08a68", br = 2.3, atm = "ffb070", dec = "ff8a3a", ex = 0.03, no = 0.1 },
	{ h = 18.8, amb = "3e3452", ext = "8a6a94", br = 1.5, atm = "b06a80", dec = "7a3a5a", ex = 0.15, no = 0.7 },
	{ h = 20.5, amb = "2a2c4a", ext = "5a68a0", br = 1.1, atm = "3c4880", dec = "1a2048", ex = 0.25, no = 1 },
	{ h = 24, amb = "2a2c4a", ext = "5a68a0", br = 1.1, atm = "39467a", dec = "1a2048", ex = 0.25, no = 1 },
}
for _, H in HORAS do for _, k in { "amb", "ext", "atm", "dec" } do (H :: any)[k] = Color3.fromHex((H :: any)[k]) end end
local function ponerHora()
	local u = (workspace:GetServerTimeNow() / 720) % 1
	local h = u < 0.75 and 5.6 + u / 0.75 * 13.4 or (19 + (u - 0.75) / 0.25 * 10.6) % 24
	local i = 1
	while i < #HORAS - 1 and HORAS[i + 1].h <= h do i += 1 end
	local a: any, b: any = HORAS[i], HORAS[i + 1]
	local k = (h - a.h) / (b.h - a.h)
	Lighting.ClockTime = h
	Lighting.Ambient = a.amb:Lerp(b.amb, k); Lighting.OutdoorAmbient = a.ext:Lerp(b.ext, k)
	Lighting.Brightness = a.br + (b.br - a.br) * k; Lighting.ExposureCompensation = a.ex + (b.ex - a.ex) * k
	local atm = Lighting:FindFirstChildOfClass("Atmosphere")
	if atm then atm.Color = a.atm:Lerp(b.atm, k); atm.Decay = a.dec:Lerp(b.dec, k) end
	local no = a.no + (b.no - a.no) * k
	for _, l in game:GetService("CollectionService"):GetTagged("Farol") do (l :: any).Brightness = 1.6 * no; (l :: any).Enabled = no > 0.05 end
end
task.spawn(function() while true do ponerHora(); task.wait(0.1) end end)
local ACTOS = { { s = 0, c = 0 }, { s = -0.12, c = 0.08, t = "f1e4ff" }, { s = 0.05, c = 0.1, t = "fff0cf" }, { s = -0.18, c = 0.04, t = "dcecff" }, { s = -0.1, c = 0.12, t = "e6fff2" }, { s = 0.12, c = 0.05 } }
local function ponerTinta(id, acto)
	local x = TINTAS[id or ""] or ACTOS[acto or 1] or ACTOS[1]
	tintaFx.Saturation = x.s or 0; tintaFx.Contrast = x.c or 0; tintaFx.Brightness = x.b or 0
	tintaFx.TintColor = x.t and Color3.fromHex(x.t) or Color3.new(1, 1, 1)
end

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
		local como = c.tiene and (c.puesto and "Puesto" or "Tuyo") or (c.lv and ("Nivel " .. c.lv .. " de la Ruta")) or (c.ach and "Trofeo: se gana con un logro") or (c.t and ("Temporada: " .. (c.s or 0) .. " crónicas")) or (c.g > 0 and ("◆ " .. c.g .. " gemas")) or ""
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
	texto(fila(70), "Cien aspirantes. La Noche, el Cerco y los duelos. Pierdes el % de tu poder igual a tu puesto (el campeón no pierde) y ganas Legado, oro y gemas.", UDim2.fromScale(1, 1), UDim2.new(), 13)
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

local ultimo = nil -- último estado que mandó el servidor
local function abrirDecision(titulo, intro, opciones, accion)
	limpiar(titulo)
	texto(fila(60), intro, UDim2.fromScale(1, 1), UDim2.new(), 14)
	for i, o in ipairs(opciones) do
		boton(fila(52), o.t, UDim2.new(1, -8, 0, 46), UDim2.new(), i == 1 and C.verde or C.mostaza, function()
			panel.Visible = false; ultimo = nil; Accion:InvokeServer(accion, o.v)
		end)
	end
end

-- botones de la esquina
-- la Ruta de 100 niveles
local function abrirRuta()
	limpiar("LA RUTA")
	local r = Accion:InvokeServer("ruta")
	if type(r) ~= "table" then return end
	texto(fila(40), ("Nivel %d · %s\nCada nivel da algo. Todo lo que haces suma: entrenar, pelear, pescar, cocinar, el torneo y la historia."):format(r.l, r.de > 0 and ("%d / %d de experiencia"):format(math.floor(r.x), r.de) or "¡Ruta completa!"), UDim2.fromScale(1, 1), UDim2.new(), 13)
	if #r.titulos > 0 then
		texto(fila(18), "TU TÍTULO", UDim2.fromScale(1, 1), UDim2.new(), 14, C.rojo, FUENTE)
		for i, t in ipairs(r.titulos) do
			boton(fila(50), t, UDim2.new(1, -8, 0, 44), UDim2.new(), r.titulo == t and C.mostaza or C.papel2, function() Accion:InvokeServer("titulo", r.titulo == t and -1 or i - 1); abrirRuta() end)
		end
	end
	for i, T in ipairs(r.temporadas) do
		local cab = fila(52)
		local fondo = caja(cab, UDim2.new(1, -8, 0, 46), UDim2.fromOffset(3, 3), Color3.fromHex(string.sub(T.c, 2)))
		texto(fondo, ("%s TEMPORADA %d · %s"):format(T.ic, i, T.n), UDim2.new(1, -12, 0, 20), UDim2.fromOffset(8, 3), 16, C.papel, FUENTE)
		texto(fondo, #T.niveles > 0 and T.d or ("Se abre al acercarte al nivel " .. T.a), UDim2.new(1, -12, 0, 18), UDim2.fromOffset(8, 25), 11, C.papel)
		for _, n in ipairs(T.niveles) do
			texto(fila(18), ("%s %d · %s"):format(n.l <= r.l and "✔" or "▫", n.l, n.t), UDim2.fromScale(1, 1), UDim2.new(), 13, n.l == r.l and C.rojo or n.l < r.l and C.tinta or C.piedra2, n.l == r.l and FUENTE or FUENTE2)
		end
	end
end
-- tu novela: la historia que escribiste con tus decisiones
local function abrirNovela()
	limpiar("TU NOVELA")
	local r = Accion:InvokeServer("novela")
	if type(r) ~= "table" then return end
	texto(fila(20), ("Ánima te conoce por: 💛 %d · 🔥 %d · 🧠 %d"):format(r.mem.b, r.mem.v, r.mem.i), UDim2.fromScale(1, 1), UDim2.new(), 14, C.rojo, FUENTE)
	if #r.paginas == 0 then texto(fila(40), "Página en blanco. Tu primera decisión llega muy pronto: Pip tiene una pregunta para ti.", UDim2.fromScale(1, 1), UDim2.new(), 13) end
	for _, x in ipairs(r.paginas) do
		local f = fila(74)
		local v = caja(f, UDim2.new(1, -12, 0, 68), UDim2.fromOffset(3, 3), C.papel2)
		texto(v, x.t, UDim2.new(1, -12, 0, 18), UDim2.fromOffset(6, 3), 14, C.rojo, FUENTE)
		texto(v, x.x, UDim2.new(1, -12, 0, 44), UDim2.fromOffset(6, 22), 13)
	end
end
local menu = Instance.new("Frame"); menu.Size = UDim2.fromOffset(130, 330); menu.Position = UDim2.new(1, -142, 0, 214)
menu.BackgroundTransparency = 1; menu.Parent = gui
boton(menu, "ARMARIO", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 0), C.mostaza, abrirArmario)
boton(menu, "TORNEO", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 54), C.rojo, abrirTorneo)
local function abrirChat()
	limpiar("FRASES")
	texto(fila(34), "Frases seguras para hablar con todos. Toca una para decirla.", UDim2.fromScale(1, 1), UDim2.new(), 13, C.piedra2)
	for _, f in ipairs(D.CHAT) do
		boton(fila(50), f, UDim2.new(1, -8, 0, 44), UDim2.new(), C.papel2, function()
			panel.Visible = false
			local canales = TextChatService:FindFirstChild("TextChannels")
			local general = canales and canales:FindFirstChild("RBXGeneral")
			if general then pcall(function() general:SendAsync(f) end) end
		end)
	end
end
boton(menu, "FRASES", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 108), C.verde, abrirChat)

---------------------------------------------------------------- MENÚ: equipo, negocio, tienda, tablón y vida (el servidor valida todo)
local fmt = function(n) n = math.floor(n or 0); local t = tostring(n); local r = t:reverse():gsub("(%d%d%d)", "%1."):reverse(); return (r:gsub("^%.", "")) end
local NOMBRE_ST = { fue = "Fuerza", tec = "Técnica", esp = "Espíritu" }
local MOTIVO = { falta = "Te falta oro, chispas o gemas.", tienes = "Ya lo tienes.", max = "Ya está al máximo.", bloqueado = "Aún no está desbloqueado.", solo_jugando = "Esto se paga solo con gemas ganadas jugando." }
local abrirMenu
local function pedir(tab, ...)
	local r = Accion:InvokeServer(...)
	if r == false or r == nil or r == 0 or MOTIVO[r] then avisar(MOTIVO[r] or "No alcanza todavía.", "info") end
	abrirMenu(tab)
end
local function linea(titulo, sub, alto)
	local f = fila(alto or 52)
	texto(f, titulo, UDim2.new(1, -140, 0, 20), UDim2.fromOffset(0, 2), 15, C.tinta, FUENTE)
	if sub then texto(f, sub, UDim2.new(1, -140, 0, (alto or 52) - 24), UDim2.fromOffset(0, 24), 12, C.piedra2) end
	return f
end
local function accion(f, t, color, alClic) boton(f, t, UDim2.fromOffset(124, 44), UDim2.new(1, -130, 0, 2), color or C.mostaza, alClic) end
local function titulo(t) texto(fila(24), t, UDim2.fromScale(1, 1), UDim2.new(), 15, C.rojo, FUENTE) end

local PESTANAS = { { "equipo", "EQUIPO" }, { "negocio", "NEGOCIO" }, { "tienda", "TIENDA" }, { "tablon", "TABLÓN" }, { "vida", "VIDA" } }
abrirMenu = function(tab)
	tab = tab or "equipo"
	local m = Accion:InvokeServer("menu")
	if type(m) ~= "table" then return end
	limpiar("MENÚ")
	local barraT = fila(48)
	for i, t in ipairs(PESTANAS) do
		boton(barraT, t[2], UDim2.new(0.2, -6, 0, 44), UDim2.new((i - 1) * 0.2, 0, 0, 0), t[1] == tab and C.rojo or C.papel2, function() abrirMenu(t[1]) end)
	end
	texto(fila(20), ("● %s   ◆ %s (%s ganadas)   ✧ %s"):format(fmt(m.oro), fmt(m.gemas), fmt(m.ganadas), fmt(m.chispas)), UDim2.fromScale(1, 1), UDim2.new(), 14, C.tinta, FUENTE)
	if tab == "equipo" then
		titulo("Entrenamiento")
		for _, g in ipairs(m.gear) do
			local f = linea(g.n .. " · nivel " .. g.lv, NOMBRE_ST[g.st] .. ": entrenas un 15 % más por nivel.")
			if g.c > 0 then accion(f, "● " .. fmt(g.c), C.mostaza, function() pedir(tab, "buyGear", g.st) end) end
		end
		for _, st in ipairs({ "fue", "tec", "esp" }) do
			local f = linea("Elixir de " .. NOMBRE_ST[st], "Sube al instante tu " .. NOMBRE_ST[st] .. ". Cada elixir cuesta más.", 52)
			accion(f, "● " .. fmt(m.elix), C.neon, function() pedir(tab, "buyElix", st) end)
		end
		local f2 = linea("Comer en la Panadería", "+40 de energía. Necesitas al menos un Puesto de Pan.")
		if m.pan > 0 then accion(f2, "● " .. fmt(m.comida), C.verde, function() pedir(tab, "eat") end) end
		titulo("Brazaletes")
		for _, b in ipairs(m.brz) do
			local f3 = linea(("%s de %s%s"):format(b.tier, b.n, b.eq and " · PUESTO" or ""), b.o > 0 and ("Forjar al siguiente: ● %s y ✧ %d"):format(fmt(b.o), b.ch) or "Al máximo", 52)
			if not b.eq then accion(f3, "Ponerse", C.verde, function() pedir(tab, "equip", b.id) end)
			elseif b.o > 0 then accion(f3, "Forjar", C.rojo, function() pedir(tab, "forgeUp", b.id) end) end
		end
		for _, e in ipairs(m.nuevo.els) do
			local f4 = linea("Nuevo brazalete de " .. e.n, ("● %s y ✧ %d"):format(fmt(m.nuevo.o), m.nuevo.ch), 52)
			accion(f4, "Forjar", C.mostaza, function() pedir(tab, "forgeNew", e.id) end)
		end
	elseif tab == "negocio" then
		titulo("Tus negocios (producen oro aunque no juegues)")
		for _, b in ipairs(m.bld) do
			local f = linea(("%s %s × %d"):format(b.ic, b.n, b.k), b.ab and ("Produce %s/s"):format(fmt(b.prod)) or "Se abre al comprar el anterior")
			if b.ab then accion(f, "● " .. fmt(b.c), C.mostaza, function() pedir(tab, "buyB", b.id) end) end
		end
		local f = linea(("Caja fuerte · guarda %d h"):format(m.caja.h), "Más horas de ganancias mientras no juegas.")
		if m.caja.c > 0 then accion(f, "● " .. fmt(m.caja.c), C.neon, function() pedir(tab, "buyCaja") end) end
	elseif tab == "tienda" then
		titulo("Tienda de gemas")
		for _, x in ipairs(m.tienda) do
			local f = linea(x.n, x.d .. (x.solo and " En Roblox, solo con gemas ganadas." or ""), 64)
			local el = nil
			for _, b in ipairs(m.brz) do if b.eq then el = b.el end end
			accion(f, "◆ " .. x.g, C.neon, function() pedir(tab, "shopBuy", x.id, el) end)
		end
		local tr = Accion:InvokeServer("tiendaRobux")
		if robuxOk and type(tr) == "table" and tr.coleccion > 0 then
			local fc = linea("Colección completa", "Todos los cosméticos que se venden, los de hoy y los que vengan. No da poder.", 64)
			accion(fc, "Comprar", C.mostaza, function() MarketplaceService:PromptProductPurchase(yo, tr.coleccion) end)
		end
		if robuxOk and type(tr) == "table" and tr.propina > 0 then
			local fp = linea("Apoyar al autor 💛", "Una propina. No da nada a cambio, solo las gracias.", 52)
			accion(fp, "Propina", C.verde, function() MarketplaceService:PromptProductPurchase(yo, tr.propina) end)
		end
		texto(fila(40), "Los cosméticos de pago están en el ARMARIO. Nada de pago da poder en Roblox.", UDim2.fromScale(1, 1), UDim2.new(), 12, C.piedra2)
	elseif tab == "tablon" then
		titulo("Misiones del día")
		for _, q in ipairs(m.diarias) do
			local f = linea(q.t, ("%d/%d%s"):format(q.p, q.n, q.hecha and " · cobrada" or ""))
			if not q.hecha and q.p >= q.n then accion(f, "Cobrar", C.verde, function() pedir(tab, "dailyClaim", q.i) end) end
		end
		titulo("Secundarias")
		if #m.secundarias == 0 then texto(fila(22), "Habla con la gente de Ánima: siempre alguien necesita ayuda.", UDim2.fromScale(1, 1), UDim2.new(), 12, C.piedra2) end
		for _, q in ipairs(m.secundarias) do
			linea(q.t .. (q.estado == 2 and " ✓" or ""), q.estado == 2 and ("Cumplida · " .. q.quien) or ("%s (%d/%d) · vuelve con %s"):format(q.h, q.n, q.de, q.quien), 52)
		end
		titulo("Anales de Ánima (tus crónicas)")
		if #m.anales == 0 then texto(fila(22), "Aún no has cerrado ninguna crónica.", UDim2.fromScale(1, 1), UDim2.new(), 12, C.piedra2) end
		for _, a in ipairs(m.anales) do texto(fila(40), ("%d. %s"):format(a.t, a.txt), UDim2.fromScale(1, 1), UDim2.new(), 12) end
		titulo("Logros")
		for _, a in ipairs(m.logros) do
			texto(fila(36), ("%s %s · +%d ◆\n%s"):format(a.tiene and "🏅" or "▫️", a.t, a.g, a.d or ""), UDim2.fromScale(1, 1), UDim2.new(), 12, a.tiene and C.tinta or C.piedra2)
		end
		titulo("Ranking de Ánima")
		for _, r in ipairs(m.ranking) do
			texto(fila(20), ("%d. %s · ⚡ %s"):format(r.pos, r.n, fmt(r.p)), UDim2.fromScale(1, 1), UDim2.new(), 13, r.yo and C.rojo or C.tinta, r.yo and FUENTE or FUENTE2)
		end
	elseif tab == "vida" then
		titulo("Huertos")
		local g = m.granja
		local f = linea(("Parcelas: %d"):format(g.parcelas), "Más parcelas, más cosecha.")
		if g.plot > 0 then accion(f, "● " .. fmt(g.plot), C.verde, function() pedir(tab, "farmBuy", "plot") end) end
		f = linea(("Abono · nivel %d"):format(g.lv), "Cada nivel: +10 % por cosecha.")
		if g.mejora > 0 then accion(f, "● " .. fmt(g.mejora), C.verde, function() pedir(tab, "farmBuy", "lv") end) end
		f = linea(("Regadores · %d"):format(g.auto), "Riegan solos mientras juegas.")
		if g.robot > 0 then accion(f, "● " .. fmt(g.robot), C.verde, function() pedir(tab, "farmBuy", "auto") end) end
		titulo("Estilos de pelea")
		for _, t in ipairs(m.estilos) do
			local f2 = linea(t.ic .. " " .. t.n .. (t.puesto and " · PUESTO" or ""), t.d, 64)
			if not t.tiene then accion(f2, "● " .. fmt(t.c), C.mostaza, function() pedir(tab, "styleBuy", t.id) end)
			elseif not t.puesto then accion(f2, "Usar", C.verde, function() pedir(tab, "styleSet", t.id) end) end
		end
		titulo("Mascotas")
		for _, x in ipairs(m.mascotas) do
			local f3 = linea(x.ic .. " " .. x.n .. (x.puesta and " · CONTIGO" or ""), x.tiene and "Es tuya." or x.how)
			if x.tiene then accion(f3, x.puesta and "Dejar" or "Llevar", C.verde, function() pedir(tab, "setPet", x.puesta and "" or x.id) end) end
		end
		titulo("Clanes (puntos de la semana)")
		for _, c in ipairs(m.clanes) do
			local f4 = linea(("%s %s · %s pts%s"):format(c.ic, c.n, fmt(c.pts), c.mio and " · TU CLAN" or ""), c.d, 64)
			if not c.mio then accion(f4, "Unirme", C.papel2, function() pedir(tab, "clanJoin", c.id) end) end
		end
		titulo("Tu casa")
		for _, x in ipairs(m.casa) do
			local f5 = linea(x.ic .. " " .. x.n, x.tiene and "En tu casa." or nil, 46)
			if not x.tiene then accion(f5, "● " .. fmt(x.c), C.mostaza, function() pedir(tab, "furnBuy", x.id) end) end
		end
	end
end
boton(menu, "LA RUTA", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 216), C.neon, abrirRuta)
boton(menu, "NOVELA", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 270), C.papel2, abrirNovela)
boton(menu, "MENÚ", UDim2.fromOffset(122, 44), UDim2.fromOffset(0, 162), C.papel, function() abrirMenu("equipo") end)

---------------------------------------------------------------- torneo jugable: tablero y ventaja antes de cada duelo
local tablero = caja(gui, UDim2.fromOffset(460, 58), UDim2.new(0.5, -230, 0, 12), C.tinta); tablero.Visible = false
local tTablero = texto(tablero, "", UDim2.new(1, -16, 1, -8), UDim2.fromOffset(8, 4), 15, C.mostaza, FUENTE)
tTablero.TextXAlignment = Enum.TextXAlignment.Center
local function afinTxt(x) return x > 1 and "×1,25 ✔" or x < 1 and "×0,8 ✖" or "normal" end
TorneoEv.OnClientEvent:Connect(function(d)
	if not d then tablero.Visible = false; return end
	if d.fase == "estrategia" then
		limpiar("TORNEO · " .. d.ronda)
		texto(fila(60), ("VS %s · %s · Poder %s (tú: %s)\nTu daño: %s · su daño: %s"):format(d.rival, d.el, d.poder, d.tu, afinTxt(d.af), afinTxt(d.ad)), UDim2.fromScale(1, 1), UDim2.new(), 14)
		texto(fila(22), "ELIGE UNA VENTAJA (SE ACUMULA)", UDim2.fromScale(1, 1), UDim2.new(), 14, C.rojo, FUENTE)
		boton(fila(52), ("🎯 Concentración · daño +12%% (llevas ×%.2f)"):format(d.atk), UDim2.new(1, -8, 0, 46), UDim2.new(), C.mostaza, function()
			panel.Visible = false; Accion:InvokeServer("estrategia", "atk")
		end)
		boton(fila(52), ("🛡️ Aguante · vida +15%% (llevas ×%.2f)"):format(d.hp), UDim2.new(1, -8, 0, 46), UDim2.new(), C.verde, function()
			panel.Visible = false; Accion:InvokeServer("estrategia", "hp")
		end)
		return
	end
	tablero.Visible = true; tTablero.Text = d.txt or ""
	tablero.Size = UDim2.fromOffset(460, string.find(d.txt or "", "\n") and 58 or 36)
end)

---------------------------------------------------------------- creación del personaje
local eleccion = { origen = nil, el = nil }
local function abrirCreacion()

	limpiar("TU PERSONAJE")
	texto(fila(22), "1 · ¿De dónde vienes?", UDim2.fromScale(1, 1), UDim2.new(), 16, C.rojo, FUENTE)
	for id, o in pairs(D.ORIG) do
		local f = fila(64)
		boton(f, o.ic .. " " .. o.n, UDim2.new(1, -8, 0, 26), UDim2.new(), eleccion.origen == id and C.mostaza or C.papel2, function() eleccion.origen = id; abrirCreacion() end)
		texto(f, o.d, UDim2.new(1, -8, 0, 32), UDim2.fromOffset(0, 30), 12, C.piedra2)
	end
	texto(fila(22), "2 · Tu elemento", UDim2.fromScale(1, 1), UDim2.new(), 16, C.rojo, FUENTE)
	for id, e in pairs(D.EL) do
		if not e.lock then
			local f = fila(64)
			boton(f, e.ic .. " " .. e.n, UDim2.new(1, -8, 0, 26), UDim2.new(), eleccion.el == id and Color3.fromHex(string.sub(e.c, 2)) or C.papel2, function() eleccion.el = id; abrirCreacion() end)
			texto(f, e.d, UDim2.new(1, -8, 0, 32), UDim2.fromOffset(0, 30), 12, C.piedra2)
		end
	end
	if eleccion.origen and eleccion.el then
		boton(fila(52), "¡EMPEZAR!", UDim2.new(1, -8, 0, 46), UDim2.new(), C.rojo, function()
			if Accion:InvokeServer("crear", eleccion.origen, eleccion.el) then panel.Visible = false end
		end)
	end
end

---------------------------------------------------------------- minijuego del Dojo
local dojoCaja = caja(gui, UDim2.fromOffset(360, 132), UDim2.new(0.5, -180, 1, -300), C.papel); dojoCaja.Visible = false
local tDojo = texto(dojoCaja, "", UDim2.new(1, -70, 0, 22), UDim2.fromOffset(10, 6), 16, C.tinta, FUENTE)
local pista = Instance.new("Frame"); pista.Size = UDim2.new(1, -20, 0, 22); pista.Position = UDim2.fromOffset(10, 36)
pista.BackgroundColor3 = C.papel2; pista.BorderSizePixel = 0; pista.Parent = dojoCaja
local function franja(ancho, color)
	local f = Instance.new("Frame"); f.Size = UDim2.fromScale(ancho, 1); f.Position = UDim2.fromScale(0.5 - ancho / 2, 0)
	f.BackgroundColor3 = color; f.BorderSizePixel = 0; f.Parent = pista
end
franja(0.64, C.mostaza2); franja(0.32, C.mostaza); franja(0.12, C.rojo)
local marca = Instance.new("Frame"); marca.Size = UDim2.new(0, 6, 1, 8); marca.Position = UDim2.new(0, -3, 0, -4)
marca.BackgroundColor3 = C.tinta; marca.BorderSizePixel = 0; marca.Parent = pista
local tCal = texto(dojoCaja, "", UDim2.new(1, -150, 0, 20), UDim2.fromOffset(10, 66), 15, C.rojo, FUENTE)
local dojoT0, dojoP, NOMBRE_ACT = 0, 1.6, { saco = "SACO DE ARENA", kata = "KATAS", medita = "RESPIRACIÓN" }
local CAL = { [1.25] = "¡PERFECTO!", [1] = "¡Bien!", [0.6] = "Regular", [0] = "Fallaste" }
local function golpeDojo()
	if not dojoCaja.Visible then return end
	local q = Accion:InvokeServer("dojoGolpe")
	if q == nil then dojoCaja.Visible = false return end
	tCal.Text = CAL[q] or (q == -1 and "Sin energía" or "")
end
boton(dojoCaja, "¡AHORA!", UDim2.fromOffset(120, 44), UDim2.new(1, -132, 0, 70), C.rojo, golpeDojo)
boton(dojoCaja, "✕", UDim2.fromOffset(44, 44), UDim2.new(1, -54, 0, -2), C.papel2, function() dojoCaja.Visible = false end)
Dojo.OnClientEvent:Connect(function(d)
	if not d then dojoCaja.Visible = false return end
	dojoT0, dojoP = os.clock(), d.periodo; tDojo.Text = NOMBRE_ACT[d.act] or "DOJO"; tCal.Text = "Toca cuando la marca esté en el centro"
	dojoCaja.Visible = true
end)
RunService.RenderStepped:Connect(function()
	if not dojoCaja.Visible then return end
	local x = ((os.clock() - dojoT0) / dojoP) % 1
	x = x < 0.5 and x * 2 or (1 - x) * 2
	marca.Position = UDim2.new(x, -3, 0, -4)
end)
CAS:BindAction("DojoBDP", function(_, e) if e == Enum.UserInputState.Begin then golpeDojo() end return Enum.ContextActionResult.Pass end, false, Enum.KeyCode.R, Enum.KeyCode.ButtonA)

---------------------------------------------------------------- estado del servidor
-- tu huerto: el cultivo de cada parcela según s.farm.p (solo lo ves tú; cada jugador tiene el suyo)
local brotes = {}
local function verHuerto(g)
	if type(g) ~= "table" then return end
	for i = 0, 15 do
		local base = workspace:FindFirstChild("Parcela" .. i, true)
		local v = g[i + 1]
		local b = brotes[i]
		if base and v then
			if not b then
				b = Instance.new("Part"); b.Name = "Brote"; b.Anchored = true; b.CanCollide = false; b.CastShadow = false
				b.Material = Enum.Material.SmoothPlastic; b.Parent = workspace; brotes[i] = b
			end
			local alto = 0.4 + math.clamp(v, 0, 1) * 2.6
			b.Size = Vector3.new(1.4, alto, 1.4)
			b.Color = v >= 1 and C.mostaza or C.hoja
			b.CFrame = base.CFrame * CFrame.new(0, base.Size.Y / 2 + alto / 2, 0)
		elseif b then b:Destroy(); brotes[i] = nil end
	end
end

Estado.OnClientEvent:Connect(function(r)
	ultimo = r
	verHuerto(r.granja)
	tPoder.Text = ("⚡ %d"):format(r.poder)
	tRango.Text = r.rango .. (r.bolsa > 0 and ("  ·  bolsa: %d cofre(s)"):format(r.bolsa) or "")
	tRecursos.Text = ("● %d   ◆ %d   ✧ %d"):format(math.floor(r.oro), r.gemas, math.floor(r.chispas))
	if r.niv then
		tNiv.Text = ("⭐ NIVEL %d · %s"):format(r.niv.l, r.niv.n)
		bNiv.Size = UDim2.fromScale(r.niv.de > 0 and math.clamp(r.niv.x / r.niv.de, 0, 1) or 1, 1); bNiv.BackgroundColor3 = Color3.fromHex(string.sub(r.niv.c, 2))
	end
	cajaReto.Visible = r.reto ~= nil
	if r.reto then
		tReto.Text = ("%s RETO: %s · %d/%d · %d min"):format(r.reto.ic, r.reto.d, r.reto.n, r.reto.de, math.ceil(r.reto.s / 60))
		bReto.Size = UDim2.fromScale(math.clamp(r.reto.n / math.max(1, r.reto.de), 0, 1), 1)
	end
	ponerTinta(r.vis and r.vis.tinta, r.acto)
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
		if r and r.nuevo then if not panel.Visible then abrirCreacion() end
		elseif r and not hablando and not panel.Visible then
			if r.decide then
				local op = {}
				for _, o in ipairs(r.decide.op) do table.insert(op, { t = ({ b = "💛 ", v = "🔥 ", i = "🧠 " })[o.m] .. o.t, v = o.v }) end
				abrirDecision("TÚ DECIDES", (r.decide.quien ~= "" and (r.decide.quien .. ": ") or "") .. r.decide.q, op, "decidir")
			elseif r.eleccion then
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
-- VISTA SUPERIOR: el mismo mundo visto desde arriba, como en el 2D. V, clic en el stick derecho o el botón VISTA; la cámara normal vuelve igual.
local desdeArriba = false
RunService:BindToRenderStep("VistaBDP", Enum.RenderPriority.Camera.Value + 1, function()
	if not desdeArriba then return end
	local cam, ch = workspace.CurrentCamera, yo.Character
	local h = ch and ch:FindFirstChild("HumanoidRootPart")
	if cam and h then cam.CFrame = CFrame.lookAt(h.Position + Vector3.new(0, 62, 26), h.Position); cam.Focus = h.CFrame end
end)
local function cambiarVista(_, e)
	if e ~= Enum.UserInputState.Begin then return Enum.ContextActionResult.Pass end
	desdeArriba = not desdeArriba
	workspace.CurrentCamera.CameraType = desdeArriba and Enum.CameraType.Scriptable or Enum.CameraType.Custom
	return Enum.ContextActionResult.Sink
end
yo.CharacterAdded:Connect(function() if desdeArriba then task.wait(); workspace.CurrentCamera.CameraType = Enum.CameraType.Scriptable end end)
CAS:BindAction("VistaBDP", cambiarVista, true, Enum.KeyCode.V, Enum.KeyCode.ButtonR3)
-- EL BRAZALETE: la gema (GOLPE) en el centro y las cuentas en arco. Tocar la gema pega; mantenerla carga el golpe y al soltar sale.
CAS:BindAction("GolpeBDP", function(_, e)
	if e == Enum.UserInputState.Begin then Golpe:FireServer("golpe"); Golpe:FireServer("carga") -- pega ya y empieza a cargar
	elseif e == Enum.UserInputState.End then
		if os.clock() - (yo:GetAttribute("CargaT") or 0) > D.COM.carga0 then Golpe:FireServer("suelta") end
	end
	if e == Enum.UserInputState.Begin then yo:SetAttribute("CargaT", os.clock()) end
	return Enum.ContextActionResult.Sink
end, true, Enum.KeyCode.F, Enum.KeyCode.ButtonX)
CAS:BindAction("AuraBDP", function(_, e) return atacar("aura", e) end, true, Enum.KeyCode.Q, Enum.KeyCode.ButtonY)
CAS:BindAction("ContraBDP", function(_, e) return atacar("contra", e) end, true, Enum.KeyCode.C, Enum.KeyCode.ButtonB)
CAS:BindAction("DespiertaBDP", function(_, e) return atacar("despierta", e) end, true, Enum.KeyCode.G, Enum.KeyCode.ButtonL1)
for i, b in { { "GolpeBDP", "GOLPE", -150, -150 }, { "AuraBDP", "PODER", -236, -112 }, { "ContraBDP", "CONTRA", -222, -190 }, { "DespiertaBDP", "¡DESPIERTA!", -146, -236 }, { "VistaBDP", "VISTA", -66, -236 } } do
	CAS:SetTitle(b[1], b[2]); CAS:SetPosition(b[1], UDim2.new(1, b[3], 1, b[4]))
end
do -- el Despertar solo se ofrece con el aura llena
	local function pinta()
		local au, des = yo:GetAttribute("Aura") or 0, yo:GetAttribute("Despertar") or 0
		CAS:SetTitle("DespiertaBDP", des > 0 and (tostring(des) .. " s") or au >= 100 and "¡DESPIERTA!" or (tostring(au) .. "%"))
	end
	yo:GetAttributeChangedSignal("Aura"):Connect(pinta); yo:GetAttributeChangedSignal("Despertar"):Connect(pinta); task.defer(pinta)
end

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
