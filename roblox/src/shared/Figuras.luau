--!nonstrict
--[[
	FIGURAS · modelos propios hechos con piezas (sin mallas ni recursos de otros).
	Son los mismos personajes y enemigos de la web: el aspecto sale de Datos.MODA (src/moda.js).
	- Figuras.persona(L), Figuras.enemigo(tipo) y Figuras.gato() devuelven una LISTA de piezas en metros, con el frente hacia −Z y los pies en y = 0.
	- Figuras.montar(lista, cf, K, padre, raiz) las crea. Con `raiz` van soldadas a ella (se mueven con su CFrame); sin ella quedan ancladas.
	Formas: b = bloque, e = elipsoide (SpecialMesh de esfera), c = cilindro de pie, w = cuña (alta hacia +Z).
]]
local Figuras = {}

local function rgb(hex) return Color3.fromHex(string.sub(hex, 2)) end
local function tono(hex, k) -- oscurece (k < 1) o aclara (k > 1), igual que en la web
	local r, g, b = tonumber(string.sub(hex, 2, 3), 16) or 0, tonumber(string.sub(hex, 4, 5), 16) or 0, tonumber(string.sub(hex, 6, 7), 16) or 0
	local function f(v) return math.floor((if k > 1 then v + (255 - v) * math.min(1, k - 1) else v * k) + 0.5) end
	return string.format("#%02x%02x%02x", f(r), f(g), f(b))
end
Figuras.tono = tono

-- anota una pieza: centro (x, y, z), tamaño (sx, sy, sz), color y giro opcional
local function P(l, f, x, y, z, sx, sy, sz, c, rx, ry, rz, neon)
	table.insert(l, { f = f, p = { x, y, z }, s = { sx, sy, sz }, c = c, r = { rx or 0, ry or 0, rz or 0 }, neon = neon })
end
local function par(f) f(1); f(-1) end

local TINTA, PAPEL, MOSTAZA = "#0b0b0f", "#f2e8d5", "#f0b429"

local function pelo(l, k, h, tinte)
	local Y, h2, h3 = 1.8, tono(h, 0.7), tono(h, 1.25)
	local base = if k == "ola" then h2 else h
	P(l, "e", 0, Y + 0.09, 0.05, 0.74, 0.66, 0.7, base) -- casquete
	P(l, "e", 0, Y - 0.06, 0.16, 0.7, 0.62, 0.5, base) -- nuca
	if k == "puas" then
		for _, q in { { 0.12, 0.36, 0, 0.5, 0.9 }, { -0.12, 0.38, 0.06, 0.55, 0.6 }, { -0.3, 0.24, 0, 0.5, 0.3 }, { 0.02, 0.24, 0.26, 0.5, 0.7 }, { -0.24, 0.08, 0.22, 0.45, 0.1 }, { 0.26, 0.2, 0.1, 0.42, 1.2 } } do
			P(l, "e", q[1], Y + q[2], q[3], q[4], 0.2, 0.24, h, 0, 0, -q[5])
		end
		for i = -1, 1 do P(l, "e", i * 0.18 - 0.03, Y + 0.17, -0.29, 0.17, 0.34, 0.12, h, 0.35, 0, -0.35) end
		P(l, "e", 0.17, Y + 0.19, -0.335, 0.08, 0.3, 0.08, tinte or h3, 0.35, 0, -0.3)
	elseif k == "corto" then
		for i = -1, 1 do P(l, "e", i * 0.19 + 0.02, Y + 0.2, -0.29, 0.24, 0.2, 0.14, h, 0.3, 0, 0.4) end
		par(function(s) P(l, "e", 0.34 * s, Y, -0.08, 0.09, 0.28, 0.16, h) end)
	elseif k == "melena" then
		P(l, "e", 0, Y - 0.42, 0.27, 0.72, 1.1, 0.26, h)
		par(function(s) P(l, "e", 0.33 * s, Y - 0.2, -0.06, 0.16, 0.86, 0.26, h, 0, 0, -0.06 * s); P(l, "e", 0.16 * s, Y + 0.22, -0.27, 0.32, 0.16, 0.16, h, 0.3, 0, -0.5 * s) end)
		P(l, "e", 0, Y - 0.3, 0.38, 0.1, 0.8, 0.08, h2)
	elseif k == "coleta" then
		P(l, "e", 0, Y + 0.34, 0.24, 0.24, 0.16, 0.24, MOSTAZA)
		P(l, "e", 0, Y + 0.3, 0.46, 0.28, 0.32, 0.5, h, -0.5); P(l, "e", 0, Y - 0.12, 0.62, 0.26, 0.78, 0.26, h, 0.12); P(l, "e", 0, Y - 0.52, 0.6, 0.16, 0.44, 0.16, h2, -0.2)
		P(l, "e", -0.13, Y + 0.21, -0.29, 0.34, 0.2, 0.14, h, 0.3, 0, 0.45); P(l, "e", 0.2, Y + 0.18, -0.27, 0.2, 0.28, 0.13, h, 0.3, 0, -0.4)
	elseif k == "ola" then
		P(l, "e", 0.02, Y + 0.34, 0, 0.6, 0.36, 0.66, h); P(l, "e", 0.1, Y + 0.33, -0.28, 0.54, 0.28, 0.3, h, 0, 0, 0.25); P(l, "e", 0.34, Y + 0.3, -0.24, 0.2, 0.2, 0.24, h3)
	elseif k == "rizos" then
		for i = 0, 9 do local a = i / 10 * math.pi * 2; local z = math.cos(a) * 0.3 + 0.06
			P(l, "e", math.sin(a) * 0.35, Y + (if z < 0 then 0.24 else 0.06), z, 0.3, 0.3, 0.3, if i % 2 == 0 then h else tono(h, 0.86)) end
		for i = 0, 4 do local a = i / 5 * math.pi * 2; P(l, "e", math.sin(a) * 0.19, Y + 0.37, math.cos(a) * 0.19, 0.3, 0.26, 0.3, h) end
	end
end

-- L: skin, shirt, pants, hair, pei, traje, ojo y extras (bun, beard, scarf, cap, robe, cape, crown, hood, masc, cinta); pose = "guardia" para los que pelean
function Figuras.persona(L, elem, pose)
	local l = {}
	local sk, sh, pa, ha, tr = L.skin, L.shirt, L.pants or "#1b1b22", L.hair, L.traje or "chaqueta"
	local k2, s2, p2 = tono(sk, 0.8), tono(sh, 0.68), tono(pa, 0.62)
	local ac = if tr == "deporte" then PAPEL else MOSTAZA
	local bota = if tr == "gi" then PAPEL elseif tr == "deporte" then sh else "#5a3825"
	local toga = tr == "toga" or L.robe
	-- piernas, botas y suelas
	par(function(s)
		P(l, "e", 0.15 * s, 0.56, 0, 0.27, 0.6, 0.3, pa); P(l, "e", 0.15 * s, 0.32, 0.01, 0.22, 0.46, 0.24, p2)
		P(l, "c", 0.15 * s, 0.2, 0, 0.25, 0.26, 0.25, bota); P(l, "e", 0.15 * s, 0.09, -0.07, 0.25, 0.18, 0.42, bota); P(l, "b", 0.15 * s, 0.025, -0.06, 0.23, 0.05, 0.38, if tr == "gi" then "#8d8676" else PAPEL)
		P(l, "c", 0.15 * s, 0.33, 0, 0.28, 0.06, 0.28, ac)
	end)
	-- torso
	P(l, "e", 0, 1.17, 0, 0.62, 0.66, 0.42, sh); P(l, "e", 0, 0.88, 0, 0.5, 0.34, 0.37, if tr == "chaleco" then PAPEL else sh)
	P(l, "c", 0, 1.48, 0, 0.18, 0.14, 0.18, k2)
	if tr == "chaqueta" or tr == "abrigo" or tr == "chaleco" then
		P(l, "e", 0, 1.14, -0.07, 0.3, 0.6, 0.34, PAPEL)
		par(function(s) P(l, "b", 0.14 * s, 1.12, -0.2, 0.05, 0.52, 0.04, ac, 0, 0, 0.06 * s); P(l, "w", 0.12 * s, 1.38, -0.15, 0.16, 0.14, 0.1, s2, 0, 0, 0.5 * s) end)
		P(l, "b", 0, 1.2, -0.25, 0.09, 0.09, 0.05, elem or MOSTAZA, 0, 0, math.pi / 4, true)
		if tr ~= "chaleco" then par(function(s) P(l, "e", 0.34 * s, 1.37, 0, 0.3, 0.17, 0.32, s2); P(l, "b", 0.35 * s, 1.32, 0, 0.27, 0.03, 0.3, ac) end) end
		if tr == "abrigo" then par(function(s) P(l, "b", 0.21 * s, 0.64, 0.02, 0.18, 0.56, 0.4, sh, 0, 0, 0.12 * s); P(l, "b", 0.23 * s, 0.38, 0.02, 0.2, 0.05, 0.42, ac, 0, 0, 0.12 * s) end); P(l, "b", 0, 0.64, 0.19, 0.42, 0.56, 0.06, s2, -0.1) end
	elseif tr == "gi" or tr == "toga" then
		local so = if string.find(sh, "^#f") then "#e0262f" else PAPEL
		P(l, "b", -0.09, 1.24, -0.19, 0.07, 0.42, 0.05, so, 0.12, 0, 0.5); P(l, "b", 0.09, 1.24, -0.2, 0.07, 0.42, 0.05, so, 0.12, 0, -0.5)
	elseif tr == "sudadera" then
		P(l, "e", 0, 1.43, 0.16, 0.5, 0.24, 0.3, s2); P(l, "e", 0, 0.98, -0.16, 0.34, 0.2, 0.12, s2); par(function(s) P(l, "b", 0.06 * s, 1.28, -0.21, 0.025, 0.2, 0.025, PAPEL) end)
	elseif tr == "deporte" then
		P(l, "c", 0, 1.14, 0, 0.635, 0.07, 0.635, ac); l[#l].s = { 0.63, 0.07, 0.44 }; l[#l].f = "e"; P(l, "b", 0, 1.26, -0.21, 0.13, 0.03, 0.03, ac); P(l, "b", 0.05, 1.2, -0.215, 0.03, 0.14, 0.03, ac)
	elseif tr == "delantal" then
		local d = if L.beard then "#8a5a34" else PAPEL
		P(l, "b", 0, 1.08, -0.2, 0.36, 0.5, 0.05, d); P(l, "b", 0, 0.68, -0.21, 0.46, 0.44, 0.05, d, -0.08); P(l, "b", 0, 0.72, -0.25, 0.22, 0.16, 0.04, tono(d, 0.74), -0.08)
	end
	if toga then
		P(l, "c", 0, 0.68, 0, 0.56, 0.34, 0.56, sh); P(l, "c", 0, 0.42, 0, 0.7, 0.3, 0.7, sh); P(l, "c", 0, 0.24, 0, 0.8, 0.09, 0.8, ac)
	end
	P(l, "c", 0, 0.86, 0, 0.5, 0.09, 0.5, if tr == "gi" then MOSTAZA else "#26262e"); l[#l].s = { 0.5, 0.09, 0.42 }; l[#l].f = "b"
	if tr ~= "delantal" then P(l, "b", 0, 0.86, -0.22, 0.12, 0.12, 0.04, if tr == "gi" then tono(MOSTAZA, 0.7) else MOSTAZA) end
	-- brazos: el derecho del jugador lleva el brazalete
	local guardia = pose == "guardia"
	par(function(s)
		local corto = tr == "chaleco" or tr == "deporte" or tr == "delantal"
		local mg = if tr == "chaleco" then PAPEL else sh
		P(l, "e", 0.39 * s, 1.2, 0, 0.21, 0.42, 0.23, mg, 0, 0, 0.16 * s)
		local hy, hz, ry = 0.94, -0.02, 0
		if guardia then hy, hz, ry = 1.12, -0.24, 1.15 end
		P(l, "e", 0.44 * s, hy, hz, 0.18, 0.4, 0.19, if corto then sk else mg, ry)
		local mx, my, mz = 0.45 * s, hy - 0.22 * math.cos(ry), hz - 0.22 * math.sin(ry)
		if s == 1 then
			P(l, "c", mx, my + 0.08 * math.cos(ry), mz + 0.08 * math.sin(ry), 0.25, 0.14, 0.25, MOSTAZA, ry); P(l, "c", mx, my + 0.08 * math.cos(ry), mz + 0.08 * math.sin(ry), 0.27, 0.05, 0.27, elem or "#39c8ff", ry, 0, 0, true)
		else P(l, "c", mx, my + 0.08 * math.cos(ry), mz + 0.08 * math.sin(ry), 0.22, 0.08, 0.22, p2, ry) end
		P(l, "e", mx, my - 0.05 * math.cos(ry), mz - 0.05 * math.sin(ry), 0.19, 0.2, 0.2, sk, ry)
	end)
	-- cabeza y cara
	P(l, "e", 0, 1.8, 0, 0.7, 0.72, 0.66, sk); P(l, "e", 0, 1.6, -0.08, 0.4, 0.28, 0.42, sk); par(function(s) P(l, "e", 0.35 * s, 1.76, 0.02, 0.08, 0.16, 0.12, k2) end)
	par(function(s)
		P(l, "e", 0.14 * s, 1.78, -0.3, 0.17, 0.2, 0.06, "#ffffff"); P(l, "e", 0.135 * s, 1.775, -0.325, 0.115, 0.155, 0.04, L.ojo or "#5a3825"); P(l, "e", 0.13 * s, 1.77, -0.34, 0.06, 0.09, 0.03, TINTA); P(l, "e", 0.155 * s, 1.81, -0.348, 0.04, 0.045, 0.02, "#ffffff")
		P(l, "b", 0.14 * s, 1.885, -0.315, 0.19, 0.03, 0.05, TINTA, 0, 0, if guardia then 0.35 * s else -0.08 * s)
	end)
	P(l, "e", 0, 1.7, -0.345, 0.05, 0.04, 0.05, k2)
	if not L.beard and not L.masc then P(l, "b", 0, 1.615, -0.3, 0.12, 0.022, 0.03, "#7a2a2a") end
	if L.masc then P(l, "e", 0, 1.63, -0.1, 0.62, 0.32, 0.54, L.masc); P(l, "w", 0, 1.44, -0.26, 0.26, 0.2, 0.06, L.masc, 0, 0, math.pi) end
	if L.beard then P(l, "e", 0, 1.56, -0.18, 0.52, 0.42, 0.34, ha); P(l, "e", 0, 1.4, -0.2, 0.3, 0.32, 0.22, ha); par(function(s) P(l, "e", 0.09 * s, 1.67, -0.33, 0.2, 0.08, 0.1, tono(ha, 1.4), 0, 0, 0.25 * s) end) end
	if L.s then -- señas de cada cara (MODA.NPCL[x].s), las mismas de la web
		local function hay(n) return string.find(L.s, n, 1, true) ~= nil end
		if hay("cicatriz") then P(l, "b", 0.19, 1.78, -0.31, 0.03, 0.3, 0.05, "#9a3b34", 0.45, 0, 0.1) end
		if hay("pecas") then par(function(s) P(l, "e", 0.13 * s, 1.67, -0.31, 0.025, 0.025, 0.03, "#8a4f34"); P(l, "e", 0.18 * s, 1.655, -0.28, 0.025, 0.025, 0.03, "#8a4f34") end) end
		if hay("pintura") then par(function(s) P(l, "b", 0.2 * s, 1.665, -0.27, 0.1, 0.022, 0.04, L.pc or "#2dffb3", 0.6 * s); P(l, "b", 0.2 * s, 1.62, -0.25, 0.08, 0.022, 0.04, L.pc or "#2dffb3", 0.6 * s) end) end
		if hay("bigote") then par(function(s) P(l, "e", 0.08 * s, 1.64, -0.32, 0.18, 0.06, 0.07, ha, 0, 0, 0.3 * s) end) end
		if hay("gafas") then par(function(s) P(l, "e", 0.14 * s, 1.78, -0.352, 0.21, 0.23, 0.015, "#c9f1ff") end); P(l, "b", 0, 1.79, -0.35, 0.09, 0.025, 0.03, TINTA) end
		if hay("sol") then P(l, "b", 0, 1.98, -0.32, 0.07, 0.07, 0.03, MOSTAZA, 0, 0, math.pi / 4) end
		if hay("arete") then par(function(s) P(l, "e", 0.37 * s, 1.67, 0.02, 0.06, 0.07, 0.06, MOSTAZA) end) end
	end
	if not L.hood then pelo(l, L.pei or "corto", ha, elem) end
	if L.bun then P(l, "e", 0, 2.24, 0.1, 0.34, 0.32, 0.34, ha); P(l, "b", 0, 2.24, 0.1, 0.62, 0.035, 0.035, MOSTAZA, 0, 0, 0.35) end
	if L.hood then
		P(l, "e", 0, 1.86, 0.1, 0.88, 0.92, 0.78, L.hood); P(l, "e", 0, 1.42, 0.06, 0.72, 0.36, 0.6, tono(L.hood, 0.8)); P(l, "e", 0, 2.22, 0.24, 0.3, 0.34, 0.4, L.hood, -0.7)
		P(l, "e", 0, 1.78, -0.06, 0.66, 0.68, 0.6, sk)
	end
	if L.cap then P(l, "e", 0, 1.99, 0.02, 0.78, 0.5, 0.76, L.cap); P(l, "e", 0, 1.96, -0.4, 0.5, 0.07, 0.42, tono(L.cap, 0.72), 0.12); P(l, "e", 0, 2.24, 0.02, 0.09, 0.06, 0.09, PAPEL) end
	if L.crown then for i = 0, 7 do local a = i / 8 * math.pi * 2; P(l, "b", math.sin(a) * 0.3, 2.17, math.cos(a) * 0.3 + 0.03, 0.23, 0.14, 0.05, MOSTAZA, 0, a); P(l, "b", math.sin(a) * 0.3, 2.27, math.cos(a) * 0.3 + 0.03, 0.12, 0.12, 0.05, MOSTAZA, 0, a, math.pi / 4) end; P(l, "e", 0, 2.18, -0.3, 0.1, 0.1, 0.07, "#e0262f", 0, 0, 0, true) end
	if L.cinta then P(l, "c", 0, 1.98, 0.01, 0.73, 0.09, 0.73, L.cinta); par(function(s) P(l, "b", 0.08 * s, 1.84, 0.42, 0.08, 0.36, 0.03, L.cinta, -0.4, 0, 0.3 * s) end) end
	if L.scarf then P(l, "e", 0, 1.46, 0, 0.5, 0.2, 0.46, L.scarf); P(l, "b", 0.14, 1.14, 0.25, 0.15, 0.56, 0.05, tono(L.scarf, 0.8), -0.2, 0, 0.12) end
	if L.cape then
		P(l, "w", 0, 1.1, 0.29, 0.62, 0.72, 0.16, L.cape); P(l, "b", 0, 0.58, 0.4, 0.78, 0.62, 0.05, L.cape, -0.14); par(function(s) P(l, "b", 0.24 * s, 0.58, 0.43, 0.04, 0.6, 0.03, tono(L.cape, 0.66), -0.14); P(l, "e", 0.24 * s, 1.42, -0.12, 0.1, 0.1, 0.08, MOSTAZA) end)
	end
	return l
end

function Figuras.gato()
	local l, c, c2 = {}, MOSTAZA, "#a8740c"
	P(l, "e", 0, 0.24, 0.04, 0.26, 0.26, 0.5, c); P(l, "e", 0, 0.4, -0.24, 0.32, 0.3, 0.28, c); P(l, "e", 0, 0.35, -0.37, 0.16, 0.12, 0.1, "#fbdc92"); P(l, "e", 0, 0.375, -0.425, 0.05, 0.04, 0.03, "#ff8fb8")
	par(function(s)
		P(l, "w", 0.1 * s, 0.56, -0.23, 0.1, 0.15, 0.08, c); P(l, "e", 0.075 * s, 0.43, -0.36, 0.06, 0.08, 0.04, TINTA)
		P(l, "e", 0.08 * s, 0.09, -0.14, 0.09, 0.2, 0.1, c); P(l, "e", 0.08 * s, 0.09, 0.2, 0.1, 0.2, 0.12, c)
	end)
	for i = -1, 1 do P(l, "e", 0, 0.29, 0.06 + i * 0.11, 0.24, 0.18, 0.05, c2) end
	P(l, "e", 0, 0.38, 0.32, 0.07, 0.36, 0.07, c, -0.35); P(l, "e", 0, 0.58, 0.36, 0.07, 0.18, 0.07, c2, 0.3)
	return l
end

local function eco(rey)
	local l, c, c2 = {}, "#2b1640", "#45246a"
	P(l, "e", 0, 0.1, 0, 1.16, 0.22, 1.1, c); P(l, "e", 0, 0.4, 0, 0.94, 0.84, 0.86, c); P(l, "e", 0, 0.72, 0.02, 0.7, 0.62, 0.64, c2)
	for _, q in { { -0.24, 1.02, 0.05, 0.35 }, { 0.02, 1.14, 0.1, 0 }, { 0.26, 1, 0.05, -0.4 } } do P(l, "e", q[1], q[2], q[3], 0.17, 0.52, 0.17, "#4a2a70", 0.2, 0, q[4]) end
	par(function(s)
		P(l, "e", 0.17 * s, 0.76, -0.28, 0.2, 0.17, 0.08, "#ff2fb3", 0, 0, 0.35 * s, true); P(l, "e", 0.15 * s, 0.78, -0.325, 0.06, 0.07, 0.03, "#ffffff")
		P(l, "e", 0.5 * s, 0.42, -0.1, 0.2, 0.46, 0.2, c, -0.4, 0, 0.7 * s); P(l, "e", 0.64 * s, 0.24, -0.2, 0.16, 0.16, 0.16, c2)
	end)
	for i = -1, 1 do P(l, "b", i * 0.1, 0.56, -0.385, 0.11, 0.035, 0.03, "#ff2fb3", 0, 0, if i == 0 then 0.5 else -0.5, true) end
	P(l, "e", 0.72, 0.04, 0.25, 0.22, 0.08, 0.2, c); P(l, "e", -0.66, 0.04, 0.32, 0.17, 0.07, 0.15, c)
	if rey then for i = 0, 7 do local a = i / 8 * math.pi * 2; P(l, "b", math.sin(a) * 0.31, 1.02, math.cos(a) * 0.29, 0.26, 0.13, 0.06, MOSTAZA, 0, a); P(l, "b", math.sin(a) * 0.31, 1.13, math.cos(a) * 0.29, 0.13, 0.13, 0.05, MOSTAZA, 0, a, math.pi / 4) end; P(l, "e", 0, 1.03, -0.31, 0.1, 0.1, 0.06, "#e0262f", 0, 0, 0, true) end
	return l
end
local function lobo(alfa)
	local l, c = {}, if alfa then "#4a3430" else "#76727c"
	local c2, c3, cr = if alfa then "#6d4a3c" else "#a9a4ad", tono(c, 0.62), if alfa then "#e0262f" else "#a9a4ad"
	P(l, "e", 0, 0.72, -0.18, 0.5, 0.54, 0.66, c); P(l, "e", 0, 0.68, 0.32, 0.4, 0.44, 0.62, c); P(l, "e", 0, 0.54, 0.02, 0.32, 0.26, 0.8, c2)
	P(l, "e", 0, 0.92, -0.5, 0.34, 0.42, 0.44, c, -0.6); P(l, "e", 0, 1.06, -0.72, 0.4, 0.36, 0.42, c); P(l, "e", 0, 0.99, -0.96, 0.21, 0.19, 0.36, c2); P(l, "e", 0, 1.04, -1.13, 0.09, 0.08, 0.07, TINTA); P(l, "b", 0, 0.9, -0.96, 0.15, 0.05, 0.24, "#7a2a2a")
	par(function(s)
		P(l, "w", 0.12 * s, 1.3, -0.66, 0.13, 0.26, 0.1, c, -0.15, 0, -0.2 * s); P(l, "e", 0.12 * s, 1.1, -0.88, 0.1, 0.06, 0.07, if alfa then "#ffd23a" else "#ff4d2e", 0, 0, 0.4 * s, true); P(l, "w", 0.06 * s, 0.9, -1.07, 0.035, 0.1, 0.035, "#ffffff", math.pi)
		P(l, "e", 0.18 * s, 0.5, -0.32, 0.18, 0.44, 0.22, c); P(l, "e", 0.18 * s, 0.22, -0.34, 0.12, 0.36, 0.13, c3); P(l, "e", 0.18 * s, 0.06, -0.4, 0.17, 0.12, 0.26, c)
		P(l, "e", 0.17 * s, 0.52, 0.46, 0.2, 0.46, 0.32, c, 0.3); P(l, "e", 0.17 * s, 0.24, 0.56, 0.11, 0.36, 0.12, c3, -0.25); P(l, "e", 0.17 * s, 0.06, 0.5, 0.16, 0.12, 0.25, c)
	end)
	for i = 0, 4 do P(l, "w", 0, 1.04 - i * 0.03 - (if i == 0 then 0 else 0.04), -0.42 + i * 0.2, 0.08, if alfa then 0.34 else 0.22, 0.2, cr, -0.5) end
	P(l, "e", 0, 0.82, 0.76, 0.19, 0.2, 0.52, c, -0.35); P(l, "e", 0, 0.98, 1.02, 0.15, 0.16, 0.36, c2, -0.7)
	return l
end
local function golem()
	local l, o, o2, o3, gl, vi = {}, "#2f2a3a", "#4a435a", "#1c1826", "#ff2fb3", "#a42cff"
	P(l, "b", 0, 1.8, 0, 1.7, 1.1, 1.06, o, 0.06, 0.05, 0.03); P(l, "b", 0, 1.16, 0, 1.12, 0.6, 0.86, o3, 0, 0.1); P(l, "b", -0.42, 2.02, -0.34, 0.74, 0.6, 0.56, o2, 0.1, 0.2, 0.12); P(l, "b", 0.44, 2.04, -0.32, 0.68, 0.56, 0.56, o2, -0.05, -0.15, -0.1); P(l, "b", 0, 0.84, 0, 0.9, 0.34, 0.7, o)
	P(l, "b", 0, 2.6, -0.24, 0.74, 0.62, 0.7, o2, 0.08, 0.06); P(l, "b", 0, 2.78, -0.5, 0.78, 0.2, 0.32, o3); P(l, "b", 0, 2.36, -0.5, 0.54, 0.2, 0.3, o, 0.1)
	P(l, "b", 0, 1.94, -0.66, 0.3, 0.3, 0.14, "#ff7ae0", 0, 0, math.pi / 4, true)
	for _, q in { { -0.36, 2.18, 0.8 }, { -0.2, 1.62, -0.6 }, { 0.3, 1.66, 0.7 }, { 0.34, 2.2, -0.5 } } do P(l, "b", q[1], q[2], -0.6, 0.08, 0.4, 0.1, gl, 0, 0, q[3], true) end
	par(function(s)
		P(l, "b", 0.17 * s, 2.6, -0.6, 0.18, 0.09, 0.06, gl, 0, 0, 0.3 * s, true)
		P(l, "b", 1.08 * s, 2.1, 0, 0.66, 0.66, 0.72, o2, 0.15, 0.2 * s, 0.25 * s); P(l, "b", 1.24 * s, 1.5, -0.04, 0.48, 0.68, 0.52, o, 0, 0.1, 0.1 * s); P(l, "b", 1.3 * s, 0.82, -0.12, 0.7, 0.72, 0.74, o2, 0.1, 0.25 * s, -0.08 * s); P(l, "b", 1.3 * s, 0.48, -0.26, 0.62, 0.24, 0.56, o3)
		P(l, "b", 1.24 * s, 1.52, -0.31, 0.07, 0.46, 0.06, vi, 0, 0, 0.3 * s, true)
		P(l, "b", 0.42 * s, 0.56, 0, 0.56, 0.66, 0.62, o, 0, 0.1 * s); P(l, "b", 0.44 * s, 0.17, -0.1, 0.68, 0.34, 0.86, o2, 0, 0.08 * s)
		for i = 0, 2 do P(l, "b", (0.5 + i * 0.26) * s, 2.56 - i * 0.05, 0.3, 0.17, 0.72 - i * 0.12, 0.17, vi, 0.35, 0, (-0.3 - i * 0.25) * s, true) end
	end)
	return l
end

Figuras.ESCALA = { eco = 1, reyeco = 2, lobo = 0.95, alfa = 1.5, golem = 1.15, vant = 1.15, bandido = 1, duelo = 1 }
-- L: aspecto propio para «duelo» (rival del torneo); el resto tiene el suyo
function Figuras.enemigo(tipo, moda, L, elem)
	if tipo == "eco" or tipo == "reyeco" then return eco(tipo == "reyeco") end
	if tipo == "lobo" or tipo == "alfa" then return lobo(tipo == "alfa") end
	if tipo == "golem" then return golem() end
	if tipo == "vant" then return Figuras.persona(moda.vant, "#a42cff", "guardia") end
	if tipo == "bandido" then return Figuras.persona({ skin = "#c68642", shirt = "#6b4a3a", pants = "#33333d", hair = "#1b1b22", pei = "puas", traje = "chaleco", masc = "#e0262f", cinta = "#e0262f", ojo = "#e0262f" }, elem or "#ff7a2e", "guardia") end
	return Figuras.persona(L or moda.dax, elem, "guardia")
end

-- crea las piezas. cf: suelo y giro de la figura · K: studs por metro · raiz: pieza que las arrastra (opcional)
function Figuras.montar(lista, cf, K, padre, raiz)
	local n = 0
	for _, q in lista do
		local p = Instance.new(if q.f == "w" then "WedgePart" else "Part")
		p.Name = "Pieza"; p.TopSurface = Enum.SurfaceType.Smooth; p.BottomSurface = Enum.SurfaceType.Smooth
		p.Material = if q.neon then Enum.Material.Neon else Enum.Material.SmoothPlastic; p.Color = rgb(q.c)
		p.CanCollide = false; p.CanTouch = false; p.CanQuery = false; p.Massless = true; p.CastShadow = q.s[1] * q.s[2] * K * K > 0.6
		local s = q.s
		local rel = CFrame.new(q.p[1] * K, q.p[2] * K, q.p[3] * K) * CFrame.fromEulerAnglesYXZ(q.r[1], q.r[2], q.r[3])
		if q.f == "c" then
			p.Shape = Enum.PartType.Cylinder; p.Size = Vector3.new(math.max(s[2] * K, 0.05), s[1] * K, s[3] * K); rel *= CFrame.Angles(0, 0, math.pi / 2)
		else p.Size = Vector3.new(math.max(s[1] * K, 0.05), math.max(s[2] * K, 0.05), math.max(s[3] * K, 0.05)) end
		if q.f == "e" then local m = Instance.new("SpecialMesh"); m.MeshType = Enum.MeshType.Sphere; m.Parent = p end
		p.CFrame = cf * rel
		if raiz then
			p.Anchored = false
			local w = Instance.new("Weld"); w.Part0 = raiz; w.Part1 = p; w.C0 = raiz.CFrame:ToObjectSpace(cf) * rel; w.Parent = p
		else p.Anchored = true end
		p.Parent = padre; n += 1
	end
	return n
end

return Figuras
