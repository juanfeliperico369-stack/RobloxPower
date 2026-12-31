--!nonstrict
--[[
	REGLAS · Brazaletes del Poder (port fiel de src/core.js a Luau)
	- Mismas fórmulas, mismos números y mismo formato de partida que la versión HTML.
	- Convenciones de compatibilidad: los índices que se GUARDAN en la partida son base 0 como en JS
	  (story.i, friends[].bi, party[], dailyClaim(i), BLD[].i). Las listas de Lua siguen siendo base 1.
	- No usa nada exclusivo de Roblox salvo DateTime (con respaldo a os.time) → se puede probar fuera de Studio.
	- Verificación: ServerScriptService.Server.Pruebas compara cientos de casos contra el núcleo JS (Golden).
]]
-- En Roblox se usa script.Parent; fuera de Studio (luau CLI, pruebas) se usa la ruta relativa.
local D = if script then require(script.Parent.Datos) else require("./Datos")
local Reglas = {}
Reglas.D = D

---------------------------------------------------------------- utilidades
local M32 = 4294967296
local function u32(x) return x % M32 end
local function trunc(x) if x >= 0 then return math.floor(x) end return math.ceil(x) end
local function toU32(x) return u32(trunc(tonumber(x) or 0)) end
local function T(v) return v ~= nil and v ~= false and v ~= 0 and v ~= "" end -- “verdadero” al estilo JS
local function round(x) return math.floor(x + 0.5) end -- Math.round
local function clamp(v, a, b) if v < a then return a elseif v > b then return b end return v end
local function isNum(v) return type(v) == "number" and v == v and v ~= math.huge and v ~= -math.huge end
local function nOr1(n) if T(n) then return n end return 1 end
local function nowMs()
	if DateTime then return DateTime.now().UnixTimestampMillis end
	return os.time() * 1000
end
local function imul(a, b) -- Math.imul: 32 bits bajos del producto
	a, b = u32(a), u32(b)
	local ah, al = math.floor(a / 65536), a % 65536
	local bh, bl = math.floor(b / 65536), b % 65536
	return u32(al * bl + ((ah * bl + al * bh) % 65536) * 65536)
end
local function pick(R, a) return a[math.floor(R() * #a) + 1] end
local function deepcopy(t) if type(t) ~= "table" then return t end local o = {} for k, v in pairs(t) do o[k] = deepcopy(v) end return o end
Reglas.clamp, Reglas.round, Reglas.deepcopy, Reglas.nowMs = clamp, round, deepcopy, nowMs

function Reglas.mulberry(seed) -- generador idéntico a mulberry32 de JS
	local a = toU32(seed)
	return function()
		a = u32(a + 0x6D2B79F5)
		local t = imul(bit32.bxor(a, bit32.rshift(a, 15)), bit32.bor(1, a))
		t = bit32.bxor(u32(t + imul(bit32.bxor(t, bit32.rshift(t, 7)), bit32.bor(61, t))), t)
		return bit32.bxor(t, bit32.rshift(t, 14)) / M32
	end
end
function Reglas.gauss(R)
	local u, v = 0, 0
	while u == 0 do u = R() end
	while v == 0 do v = R() end
	return math.sqrt(-2 * math.log(u)) * math.cos(6.283185307 * v)
end
local UNITS = { { 1e12, "B" }, { 1e9, "MM" }, { 1e6, "M" }, { 1e3, "K" } }
function Reglas.fmt(n)
	n = math.floor(n)
	if n < 1e4 then return tostring(n) end
	for _, u in ipairs(UNITS) do
		if n >= u[1] then
			local x, s = n / u[1], nil
			if n >= u[1] * 100 then s = tostring(math.floor(x + 0.5)) else s = string.format("%.1f", math.floor(x * 10 + 0.5) / 10) end
			s = string.gsub(s, "%.0", "", 1)
			return s .. u[2]
		end
	end
	return tostring(n)
end
function Reglas.today(t) -- fecha UTC "AAAA-M-D" (en Roblox el día cambia a medianoche UTC)
	local z = math.floor(t / 86400000) + 719468
	local era = math.floor(z / 146097)
	local doe = z - era * 146097
	local yoe = math.floor((doe - math.floor(doe / 1460) + math.floor(doe / 36524) - math.floor(doe / 146096)) / 365)
	local y = yoe + era * 400
	local doy = doe - (365 * yoe + math.floor(yoe / 4) - math.floor(yoe / 100))
	local mp = math.floor((5 * doy + 2) / 153)
	local d = doy - math.floor((153 * mp + 2) / 5) + 1
	local m = mp < 10 and mp + 3 or mp - 9
	if m <= 2 then y = y + 1 end
	return tostring(y) .. "-" .. tostring(m) .. "-" .. tostring(d)
end

---------------------------------------------------------------- índices de datos
local BLDI, STI, SIDEI = {}, {}, {}
for i, d in ipairs(D.BLD) do BLDI[d.id] = d; d.i = i - 1 end
for i, st in ipairs(D.STORY) do STI[st.id] = i - 1 end
for _, q in ipairs(D.SIDE) do SIDEI[q.id] = q end
Reglas.BLDI, Reglas.STI, Reglas.SIDEI = BLDI, STI, SIDEI

---------------------------------------------------------------- nombres
function Reglas.botName(R, used)
	for _ = 1, 20 do
		local a = pick(R, D.NA)
		local b = pick(R, D.NB)
		local n
		if R() < .18 then n = "xX" .. a .. "Xx"
		else
			local suf = ""
			if R() < .35 then suf = tostring(math.floor(R() * 99)) end
			n = a .. b .. suf
		end
		if not used[n] then used[n] = true; return n end
	end
	local m = "Rival" .. tostring(math.floor(R() * 99999)); used[m] = true; return m
end
local OKCP = {}
for _, c in utf8.codes("ÁÉÍÓÚÑÜáéíóúñü _-") do OKCP[c] = true end
-- mismas reglas que badName de src/core.js: raíces en cualquier parte y palabras enteras (también con espacios o números)
local MAY = {}
for _, par in ipairs({ { "ÁÉÍÓÚÑÜ", "áéíóúñü" } }) do
	local a, b = {}, {}
	for _, c in utf8.codes(par[1]) do table.insert(a, c) end
	for _, c in utf8.codes(par[2]) do table.insert(b, c) end
	for i, c in ipairs(a) do MAY[c] = b[i] end
end
local function llano(w, leet)
	local t = {}
	for _, c in utf8.codes(w) do
		if c >= 65 and c <= 90 then c = c + 32 elseif MAY[c] then c = MAY[c] elseif c >= 0x410 and c <= 0x42F then c = c + 32 end
		local ch = utf8.char(c); table.insert(t, leet and D.LEET[ch] or ch)
	end
	return t
end
function Reglas.badName(n)
	local T0, junto = {}, ""
	for w in string.gmatch(n, "[^ _%-]+") do
		junto = junto .. w; table.insert(T0, w)
		table.insert(T0, (string.gsub(string.gsub(w, "^[0-9]+", ""), "[0-9]+$", "")))
	end
	table.insert(T0, junto)
	local L = llano(junto, true); local l, c, ant = table.concat(L), {}, ""
	for _, ch in ipairs(L) do if ch ~= ant then table.insert(c, ch) end; ant = ch end
	local cs = table.concat(c)
	for _, bad in ipairs(D.BAD) do if string.find(l, bad, 1, true) or string.find(cs, bad, 1, true) then return true end end
	for _, w in ipairs(T0) do if table.find(D.BADW, table.concat(llano(w, true))) then return true end end
	return false
end
function Reglas.cleanName(n)
	n = tostring(n or "")
	local out = {}
	local ok = pcall(function()
		for _, c in utf8.codes(n) do
			if (c >= 48 and c <= 57) or (c >= 65 and c <= 90) or (c >= 97 and c <= 122) or OKCP[c] or (c >= 0x400 and c <= 0x52F) or (c >= 0x3040 and c <= 0x30FF) or (c >= 0x4E00 and c <= 0x9FFF) or (c >= 0xAC00 and c <= 0xD7A3) then table.insert(out, utf8.char(c)) end
		end
	end)
	if not ok then out = {} for c in string.gmatch(n, "[%w _%-]") do table.insert(out, c) end end
	local s = table.concat(out)
	s = string.gsub(s, " +", " ")
	s = string.match(s, "^ *(.-) *$") or ""
	local cut, k = {}, 0
	for _, c in utf8.codes(s) do k = k + 1; if k > 14 then break end; table.insert(cut, utf8.char(c)) end
	s = table.concat(cut)
	if Reglas.badName(s) then return "" end
	return s
end

---------------------------------------------------------------- estado
local function makeBots(seed)
	local R = Reglas.mulberry(bit32.bxor(toU32(seed), 0xabc123))
	local a, used = {}, {}
	for i = 1, 99 do
		local n = Reglas.botName(R, used)
		local r1 = R(); local r2 = R()
		local p = round(30 * math.exp(r1 * r2 * 10))
		local el = pick(R, D.ELK5)
		local h = math.floor(R() * 360)
		a[i] = { n = n, p = p, el = el, h = h }
	end
	return a
end
function Reglas.newState(o)
	o = o or {}
	local orig = D.ORIG[o.origin] and o.origin or "discipulo"
	local O = D.ORIG[orig]
	local now = T(o.now) and o.now or nowMs()
	local seed = toU32(o.seed or 0)
	if seed == 0 then seed = bit32.bxor(toU32(now), 0x5bd1e995) end
	if seed == 0 then seed = 7 end
	local el = (D.EL[o.el] and not T(D.EL[o.el].lock)) and o.el or "fuego"
	local s = {
		v = 1, ver = D.VERSION, seed = seed, created = now, last = now,
		name = (Reglas.cleanName(o.name) ~= "" and Reglas.cleanName(o.name)) or "Heroe", origin = orig,
		look = { skin = clamp(trunc(o.skin or 0), 0, #D.LOOK.skin - 1), shirt = clamp(trunc(o.shirt or 0), 0, #D.LOOK.shirt - 1), hair = clamp(trunc(o.hair or 0), 0, #D.LOOK.hair - 1) },
		stats = { fue = O.st.fue, tec = O.st.tec, esp = O.st.esp }, legado = 0, en = 100, hp = -1,
		oro = O.oro, gemas = 10, chispas = 0,
		brz = { { id = 1, el = el, t = 0, m = 0 } }, eq = 1, nid = 2,
		gear = { fue = 0, tec = 0, esp = 0 }, elix = 0, tyc = {}, caja = 0, cos = { aura = 0, capa = 0 }, friends = {}, party = {}, side = {}, tips = {}, compras = {}, frag = {}, clan = { id = "", since = 0, week = 0, pts = 0, last = {} }, evt = "", ach = {}, fish = {}, farm = { p = { 0 }, lv = 0, auto = 0 }, trof = {}, house = { f = {} }, pet = "", style = "", styles = {}, vis = { capa = "", aura = "", rastro = "", gorro = "", mascara = "", golpe = "", tinta = "", marco = "" }, niv = { l = 1, x = 0, v = 1 }, dec = {}, tod = 0, cron = { n = 0, cur = nil, mem = { b = 0, v = 0, i = 0 }, an = {}, nem = -1, sel = 0, temp = "", last = "" },
		zone = O.z, story = { i = 0, n = 0, seen = "" }, unlock = {}, ending = "",
		daily = { day = "", q = {} },
		cnt = { taps = 0, kills = 0, deaths = 0, oroTot = 0, play = 0, tours = 0, wins = 0, best = 0, cook = 0, harvest = 0, chest = 0, cron = 0, paz = 0, reto = 0, contra = 0, tira = 0, semilla = 0 },
		tours = {}, title = "", pend = nil,
		bots = makeBots(seed),
		cfg = { snd = 1, mus = 1, q = 1, vib = 1, big = 0, calm = 0, dif = 1, px = 0, guia = 0, auto = 0, zurdo = 0, ctT = 1, ctO = 2, fondo = 0 }, bich = {}, tira = Reglas.tiraNueva(),
	}
	for _, d in ipairs(D.BLD) do s.tyc[d.id] = 0 end
	return s
end
local ARR = { brz = true, bots = true, tours = true, q = true, friends = true, party = true }
local function merge(t, f)
	for k, tv in pairs(t) do
		local fv = f[k]
		if fv ~= nil then
			if ARR[k] and type(tv) == "table" then if type(fv) == "table" then t[k] = fv end -- (cnt.tours es número: no es la lista tours)
			elseif type(tv) == "table" then
				if type(fv) == "table" then if next(tv) == nil then t[k] = fv else merge(tv, fv) end end
			elseif type(tv) == "number" then if isNum(fv) then t[k] = fv end
			elseif type(tv) == type(fv) then t[k] = fv end
		end
	end
end
local sanitize
--- Validación campo por campo (igual que migrate en core.js): nada externo llega sin revisar a las reglas ni a la interfaz.
local function nn(v) return (isNum(v) and v > 0) and v or 0 end
local function onlyNums(m, ok) local r = {}; for k, v in pairs(m) do if type(k) == "string" and isNum(v) and (not ok or ok(k)) then r[k] = v end end; return r end
local function keyOk(k) return #k <= 32 and string.match(k, "^[%w_%-]+$") ~= nil end
local function botNameOk(n) return type(n) == "string" and #n >= 1 and #n <= 24 and string.match(n, "^[%w_]+$") ~= nil end
local function titleOk(t)
	if t == "" or t == "Corazón de Ánima" or t == "Nuevo Anfitrión" or t == "Guardián del Origen" then return true end
	for _, x in ipairs(D.SEAS) do if x.tt == t then return true end end
	for _, l in ipairs(D.LEAGUES) do if l.title == t then return true end end
	for _, q in ipairs(D.SIDE) do if q.title == t then return true end end
	return false
end
local function cleanDaily(dl)
	local empty = { day = "", q = {} }
	if type(dl) ~= "table" or type(dl.day) ~= "string" or #dl.day > 12 or string.match(dl.day, "^[%d%-]*$") == nil or type(dl.q) ~= "table" or #dl.q > 3 then return empty end
	local q = {}
	for _, x in ipairs(dl.q) do
		if type(x) ~= "table" or not isNum(x.n) or x.n < 0 or not isNum(x.p) then return empty end
		local t = nil
		for _, c in ipairs(D.DQ) do if c.k == x.k and c.st == x.st and c.z == x.z then t = c end end
		if not t then return empty end
		table.insert(q, { k = t.k, st = t.st, z = t.z, n = x.n, p = nn(x.p), done = T(x.done) and 1 or 0, t = t.k == "oro" and ("Gana " .. Reglas.fmt(x.n) .. " de oro") or t.t })
	end
	return { day = dl.day, q = q }
end
sanitize = function(d)
	if not D.ORIG[d.origin] then d.origin = "discipulo" end
	for _, k in ipairs({ "skin", "shirt", "hair" }) do d.look[k] = clamp(trunc(isNum(d.look[k]) and d.look[k] or 0), 0, #D.LOOK[k] - 1) end
	for _, k in ipairs({ "oro", "gemas", "chispas", "legado", "elix", "caja" }) do d[k] = nn(d[k]) end
	d.en = clamp(d.en, 0, 1e6); if d.hp ~= -1 then d.hp = nn(d.hp) end
	for _, k in ipairs({ "fue", "tec", "esp" }) do d.stats[k] = nn(d.stats[k]); d.gear[k] = clamp(trunc(isNum(d.gear[k]) and d.gear[k] or 0), 0, 1e4) end
	for k, v in pairs(d.cnt) do d.cnt[k] = nn(v) end
	for k, v in pairs(d.cfg) do if k == "dif" or k == "ctT" or k == "ctO" then d.cfg[k] = clamp(math.floor(v + 0.5), 0, 2) else d.cfg[k] = T(v) and 1 or 0 end end
	local B0 = nil
	for i, b in ipairs(d.bots) do
		if type(b) == "table" and botNameOk(b.n) and isNum(b.p) and b.p >= 0 and table.find(D.ELK5, b.el) and isNum(b.h) then d.bots[i] = { n = b.n, p = b.p, el = b.el, h = b.h }
		else B0 = B0 or makeBots(d.seed); d.bots[i] = B0[i] end
	end
	for i, f in ipairs(d.friends) do d.friends[i] = { bi = f.bi, af = clamp(nn(f.af), 0, 100) } end
	local sd = {}
	for sid, v in pairs(d.side) do if (v.s == 1 or v.s == 2) then sd[sid] = { s = v.s, n = nn(v.n) }; if T(v.nt) then sd[sid].nt = 1 end end end
	d.side = sd
	d.frag = onlyNums(d.frag); d.ach = onlyNums(d.ach); d.trof = onlyNums(d.trof); d.house.f = onlyNums(d.house.f); d.styles = onlyNums(d.styles)
	d.tips = onlyNums(d.tips, keyOk); d.unlock = onlyNums(d.unlock, keyOk); d.compras = onlyNums(d.compras, function(k) return #k <= 64 and string.match(k, "^[%w_%-]+$") ~= nil end)
	for _, k in ipairs({ "since", "week", "pts" }) do d.clan[k] = nn(d.clan[k]) end
	local cl = d.clan.last
	d.clan.last = (type(cl) == "table" and isNum(cl.w) and isNum(cl.place) and isNum(cl.gems) and isNum(cl.pts)) and { w = cl.w, place = cl.place, gems = cl.gems, pts = cl.pts } or {}
	d.story.n = nn(d.story.n)
	if T(d.story.seen) and STI[d.story.seen] == nil then d.story.seen = "" end
	if type(d.title) ~= "string" or not titleOk(d.title) then d.title = "" end
	if d.ending ~= "compartir" and d.ending ~= "corona" then d.ending = "" end
	d.daily = cleanDaily(d.daily)
	local tr = {}
	for _, x in ipairs(d.tours) do
		if #tr < 20 and type(x) == "table" and isNum(x.d) and isNum(x.r) and isNum(x.pct) and isNum(x.lost) and isNum(x.p0) then
			local r = { d = x.d, r = clamp(x.r, 1, 100), pct = x.pct, lost = x.lost, p0 = x.p0 }; if type(x.lg) == "string" and Reglas.LEAGUEI[x.lg] then r.lg = x.lg end
			table.insert(tr, r)
		end
	end
	d.tours = tr
	if type(d.pend) == "table" and isNum(d.pend.r) and isNum(d.pend.t) then d.pend = { r = clamp(math.floor(d.pend.r + 0.5), 1, 100), t = d.pend.t } else d.pend = nil end
end
--- Repara/migra una partida (tabla ya decodificada de JSON). Devuelve estado válido o nil.
function Reglas.migrate(o)
	if type(o) ~= "table" or type(o.stats) ~= "table" or not T(o.name) then return nil end
	local el0 = (type(o.brz) == "table" and type(o.brz[1]) == "table" and o.brz[1].el) or "fuego"
	local d = Reglas.newState({ origin = o.origin, name = o.name, seed = o.seed, el = el0, now = o.created })
	merge(d, o)
	if type(o.pend) == "table" and isNum(o.pend.r) then d.pend = o.pend end
	for _, k in ipairs({ "tyc", "cos" }) do for q, v in pairs(d[k]) do if not isNum(v) or v < 0 then d[k][q] = 0 end end end
	local brz = {}
	for _, b in ipairs(d.brz or {}) do
		if type(b) == "table" and D.EL[b.el] and isNum(b.t) and isNum(b.id) then table.insert(brz, { id = trunc(b.id), el = b.el, t = clamp(trunc(b.t), 0, 4), m = (isNum(b.m) and b.m > 0) and b.m or 0 }) end
	end
	if #brz == 0 then brz = { { id = 1, el = "fuego", t = 0, m = 0 } } end
	d.brz = brz
	local hasEq, maxId = false, 0
	for _, b in ipairs(d.brz) do if b.id == d.eq then hasEq = true end; maxId = math.max(maxId, b.id) end
	if not hasEq then d.eq = d.brz[1].id end
	d.nid = math.max(d.nid, maxId + 1)
	if type(d.bots) ~= "table" or #d.bots ~= 99 then d.bots = makeBots(d.seed) end
	local fr = {}
	for _, f in ipairs(d.friends) do if type(f) == "table" and isNum(f.bi) and f.bi >= 0 and f.bi < 99 and f.bi == math.floor(f.bi) and #fr < 12 then table.insert(fr, f) end end
	d.friends = fr
	local pa = {}
	for _, bi in ipairs(d.party) do
		local ok = false
		for _, f in ipairs(d.friends) do if f.bi == bi then ok = true end end
		if ok and #pa < 2 then table.insert(pa, bi) end
	end
	d.party = pa
	for sid, v in pairs(d.side) do if not SIDEI[sid] or type(v) ~= "table" or not isNum(v.n) then d.side[sid] = nil end end
	for fid in pairs(d.frag) do if not Reglas.FRAGI[fid] then d.frag[fid] = nil end end
	if T(d.clan.id) and not Reglas.CLANI[d.clan.id] then d.clan.id = "" end
	if T(d.evt) and not Reglas.EVENTI[d.evt] then d.evt = "" end
	for aid in pairs(d.ach) do if not Reglas.ACHI[aid] then d.ach[aid] = nil end end
	for fid2, v in pairs(d.fish) do if not Reglas.FISHI[fid2] or not isNum(v) then d.fish[fid2] = nil end end
	local fp = {}
	for _, x in ipairs(d.farm.p) do if isNum(x) and #fp < 16 then table.insert(fp, clamp(x, 0, 1)) end end
	if #fp == 0 then fp = { 0 } end
	d.farm.p = fp; d.farm.lv = clamp(trunc(isNum(d.farm.lv) and d.farm.lv or 0), 0, 15); d.farm.auto = clamp(trunc(isNum(d.farm.auto) and d.farm.auto or 0), 0, 4)
	for tk, v in pairs(d.trof) do if not Reglas.LEAGUEI[tk] or not isNum(v) then d.trof[tk] = nil end end
	for hk in pairs(d.house.f) do if not Reglas.FURNI[hk] then d.house.f[hk] = nil end end
	for sk in pairs(d.styles) do if not D.STYLES[sk] then d.styles[sk] = nil end end
	if T(d.style) and not T(d.styles[d.style]) then d.style = "" end
	if T(d.pet) and not Reglas.petOwned(d, d.pet) then d.pet = "" end
	d.story.i = clamp(trunc(isNum(d.story.i) and d.story.i or 0), 0, #D.STORY - 1)
	if not D.ZONES[d.zone] then d.zone = "plaza" end
	sanitize(d)
	local cs = {}
	if type(o.cos) == "table" then for k, v in pairs(o.cos) do if type(k) == "string" and Reglas.COSMI[k] and isNum(v) then cs[k] = v end end end
	d.cos = { aura = 0, capa = 0 }
	for k, v in pairs(cs) do d.cos[k] = v > 0 and 1 or 0 end
	d.tod = T(d.tod) and 1 or 0; d.dec = Reglas.cleanDec(o.dec)
	local nv = type(o.niv) == "table" and o.niv or nil
	local function ent(v, a, b) return isNum(v) and math.floor(v) == v and v >= a and v <= b end
	if nv and ent(nv.l, 1, D.NIVMAX) then d.niv = { l = nv.l, x = clamp(nn(nv.x), 0, Reglas.nivNeed(nv.l)), v = ent(nv.v, 1, nv.l) and nv.v or nv.l }
	else d.niv = { l = 1, x = 0, v = 1 } end
	d.bich = {}
	for _, b in ipairs(D.BICH) do local l = type(o.bich) == "table" and o.bich[b.id] or 0; if ent(l, 1, 5) then d.bich[b.id] = l end end
	d.tira = Reglas.cleanTira(o.tira, d)
	d.cron = Reglas.cleanCron(o.cron); d.vis = Reglas.cleanVis(o.vis, d)
	local nm = Reglas.cleanName(d.name); d.name = nm ~= "" and nm or "Heroe"; d.v = 1; d.ver = D.VERSION
	if not nv then d.niv = { l = 1, x = 0, v = 1 }; Reglas.xpAdd(d, Reglas.xpHist(d)); d.niv.v = d.niv.l end -- partidas de antes de la 1.0
	return d
end
function Reglas.validate(s)
	local e = {}
	local function walk(o, p)
		for k, v in pairs(o) do
			if type(v) == "number" and not isNum(v) then table.insert(e, "NaN/Inf en " .. p .. tostring(k))
			elseif type(v) == "table" then walk(v, p .. tostring(k) .. ".") end
		end
	end
	walk(s, "")
	for _, k in ipairs({ "oro", "gemas", "chispas", "legado", "en" }) do if s[k] < -1e-6 then table.insert(e, "negativo " .. k) end end
	for _, k in ipairs({ "fue", "tec", "esp" }) do if s.stats[k] < 0 then table.insert(e, "stat negativa " .. k) end end
	local hasEq = false
	for _, b in ipairs(s.brz) do if b.id == s.eq then hasEq = true end end
	if not hasEq then table.insert(e, "brazalete equipado inexistente") end
	if s.story.i < 0 or s.story.i >= #D.STORY then table.insert(e, "historia fuera de rango") end
	for _, bi in ipairs(s.party) do
		local ok = false
		for _, f in ipairs(s.friends) do if f.bi == bi then ok = true end end
		if not ok then table.insert(e, "grupo con no-amigo " .. tostring(bi)) end
	end
	for id in pairs(s.side) do if not SIDEI[id] then table.insert(e, "misión secundaria desconocida " .. id) end end
	return e
end

---------------------------------------------------------------- poder y combate
function Reglas.base(s) local t = s.stats; return t.fue + t.tec + t.esp end
function Reglas.eqB(s) for _, b in ipairs(s.brz) do if b.id == s.eq then return b end end return s.brz[1] end
function Reglas.mBr(s) return D.TIERS[Reglas.eqB(s).t + 1].m end
function Reglas.mLeg(s) return 1 + 0.25 * math.log10(1 + s.legado / 50) end
function Reglas.poder(s) return math.floor(Reglas.base(s) * Reglas.mBr(s) * Reglas.mLeg(s)) end
function Reglas.rankOf(p) local r = 0 for i, rk in ipairs(D.RANKS) do if p >= rk[1] then r = i - 1 end end return r end
function Reglas.enMax(s) return math.min(200, 100 + math.floor(s.stats.esp / 10)) end
function Reglas.fighter(st, m, el)
	local sq = math.sqrt(m)
	return {
		maxHp = round((100 + st.fue * 0.9 + st.esp * 0.6 + st.tec * 0.3) * sq * (el == "luz" and 1.1 or 1)),
		atk = (6 + st.fue * 0.22 + st.tec * 0.08) * m * (el == "fuego" and 1.08 or 1),
		crit = clamp(0.05 + st.tec * 0.0015 + (el == "rayo" and 0.05 or 0), 0.05, 0.5),
		cd = clamp(0.5 - st.tec * 0.0006, 0.24, 0.5),
		aura = 6 + st.esp * 0.04 + (el == "agua" and 2 or 0),
		skm = 1 + st.esp * 0.003,
		spd = 150 + math.min(60, st.tec * 0.05) + (el == "viento" and 22 or 0),
		def = el == "tierra" and 0.12 or 0, steal = el == "sombra" and 0.05 or 0, regen = el == "agua" and 0.025 or 0.012,
	}
end
function Reglas.mastLv(m) return math.min(10, math.floor(math.sqrt((m or 0) / 15))) end -- maestría del brazalete
function Reglas.combat(s)
	local b = Reglas.eqB(s)
	local c = Reglas.fighter(s.stats, Reglas.mBr(s) * Reglas.mLeg(s), b.el)
	c.skm = c.skm * (1 + 0.04 * Reglas.mastLv(b.m)); c.combo3 = 1.7; c.auraHit = 1
	if s.style == "tigre" then c.combo3 = 2.2
	elseif s.style == "grulla" then c.cd = c.cd * 0.88; c.crit = math.min(0.55, c.crit + 0.05)
	elseif s.style == "dragon" then c.skm = c.skm * 1.1; c.auraHit = 1.5 end
	return c
end
function Reglas.statsOfPower(p) local b = math.max(1, p) / 3; return { fue = b, tec = b, esp = b } end
function Reglas.foeStats(t, eP, el)
	local F = D.FOES[t]
	local f = Reglas.fighter(Reglas.statsOfPower(eP), 1, T(el) and el or "fuego")
	return { hp = math.max(10, round(f.maxHp * F.hp)), dmg = f.atk * F.dm, crit = f.crit, sp = F.sp, eP = eP, aura = f.aura, skm = f.skm }
end
function Reglas.ringPower(s, ring) local r = D.RINGS[clamp(ring, 0, 2) + 1]; return math.max(r.min, Reglas.poder(s) * r.f) end

---------------------------------------------------------------- eventos (historia, diarias, secundarias)
local function match(o, t, d)
	if not o or o.k ~= t then return false end
	if t == "train" then return o.st == d.st end
	if t == "kill" then return (not T(o.type)) or o.type == d.type end
	if t == "tourney" then return d.rank ~= nil and d.rank <= o.r end
	if t == "forge" then return d.t ~= nil and d.t >= o.t end
	if t == "talk" or t == "give" or t == "boss" then return false end
	if t == "visit" then return o.z == d.z end
	if t == "perf" then return o.st == d.st end
	if t == "find" then return o.id == d.id end
	return true
end
function Reglas.mentor(s) return D.ORIG[s.origin].m end
function Reglas.who(s, w) if w == D.M then return Reglas.mentor(s) end return w end
function Reglas.stepObj(s, st)
	st = st or D.STORY[s.story.i + 1]
	local o = st.o
	if T(o.k) then return o end
	return o[s.origin]
end
function Reglas.onEv(_s, _t, _d) end -- la reemplaza el servidor de Roblox para los retos en compañía
function Reglas.ev(s, t, d)
	d = d or {}
	Reglas.onEv(s, t, d)
	local st = D.STORY[s.story.i + 1]
	if st then
		local o = Reglas.stepObj(s, st)
		local ok
		if t == "talk" or t == "give" or t == "boss" then ok = (o ~= nil and o.k == t and Reglas.who(s, o.who) == d.who)
		else ok = match(o, t, d) end
		if ok then
			if t == "oro" then s.story.n = s.story.n + d.n
			elseif t == "tourney" or t == "forge" then s.story.n = s.story.n + 1
			else s.story.n = s.story.n + nOr1(d.n) end
		end
	end
	for _, q in ipairs(s.daily.q) do
		if not T(q.done) and match(q, t, d) then q.p = q.p + (t == "oro" and d.n or nOr1(d.n)) end
	end
	for id, sq in pairs(s.side) do
		local so = SIDEI[id]
		if sq.s == 1 and so and match(so.o, t, d) then sq.n = sq.n + (t == "tourney" and 1 or nOr1(d.n)) end
	end
	local cu = s.cron and s.cron.cur
	if cu then
		local co = Reglas.cronObj(s)
		if match(co, t, d) then cu.n = cu.n + (t == "oro" and d.n or (t == "tourney" and 1 or nOr1(d.n))) end
	end
	if T(s.clan.id) then
		local cp = 0
		if t == "tourney" then cp = math.max(1, (101 - d.rank) / 5) else cp = (D.CLANPTS[t] or 0) * nOr1(d.n) end
		s.clan.pts = s.clan.pts + cp * Reglas.evMul(s, "clan")
	end
	local xp
	if t == "tourney" then xp = 60 + (101 - d.rank) * 4
	elseif t == "kill" and D.FOES[d.type] and T(D.FOES[d.type].boss) then xp = 60
	elseif t == "train" then xp = D.XPT[d.st] or 0
	else xp = (D.XPE[t] or 0) * nOr1(d.n) end
	if xp > 0 then Reglas.xpAdd(s, xp) end
end
local ev = Reglas.ev

---------------------------------------------------------------- oro, entrenamiento
function Reglas.addOro(s, n) if not (n and n > 0) then return end s.oro = s.oro + n; s.cnt.oroTot = s.cnt.oroTot + n; ev(s, "oro", { n = n }) end
function Reglas.gearMul(lv) return 1 + 0.15 * lv end
function Reglas.gearCost(lv) return math.ceil(80 * 1.75 ^ lv) end
function Reglas.trainGain(s, act, q) local A = D.ACT[act]; return 0.05 * (1 + math.sqrt(Reglas.base(s)) / 8) * Reglas.gearMul(s.gear[A.st]) * Reglas.mLeg(s) * A.k * q * Reglas.clanMul(s, A.st) * Reglas.evMul(s, "train") end
function Reglas.train(s, act, q)
	local A = D.ACT[act]; if not A then return 0 end
	if A.en > 0 and s.en < A.en then return -1 end
	s.en = clamp(s.en - A.en, 0, Reglas.enMax(s))
	if not (q and q > 0) then return 0 end
	local g = Reglas.trainGain(s, act, q); s.stats[A.st] = s.stats[A.st] + g; s.cnt.taps = s.cnt.taps + 1
	ev(s, "train", { st = A.st, n = 1 })
	return g
end
function Reglas.buyGear(s, st) local lv = s.gear[st]; local c = Reglas.gearCost(lv); if lv >= 20 or s.oro < c then return false end s.oro = s.oro - c; s.gear[st] = lv + 1; return true end
function Reglas.elixCost(k) return math.ceil(50 * 1.13 ^ k) end
function Reglas.elixGain(s) return 1.5 + Reglas.base(s) * 0.01 end
function Reglas.buyElix(s, st)
	local c = Reglas.elixCost(s.elix)
	if s.oro < c or s.stats[st] == nil then return 0 end
	s.oro = s.oro - c; s.elix = s.elix + 1
	local g = Reglas.elixGain(s); s.stats[st] = s.stats[st] + g; return g
end
function Reglas.bCost(id, n) return math.ceil(BLDI[id].c * 1.15 ^ n) end
function Reglas.bMile(n) if n >= 100 then return 8 elseif n >= 50 then return 4 elseif n >= 25 then return 2 end return 1 end
function Reglas.magia(s) return 1 + math.sqrt(s.stats.esp) / 20 end
function Reglas.bProd(s, id) local n = s.tyc[id] or 0; return BLDI[id].b * n * Reglas.bMile(n) * Reglas.magia(s) * (s.clan.id == "marea" and 1.05 or 1) * Reglas.evMul(s, "oro") end
function Reglas.prod(s) local t = 0 for _, d in ipairs(D.BLD) do t = t + Reglas.bProd(s, d.id) end return t end
function Reglas.bUnlocked(s, id) local i = BLDI[id].i; return i == 0 or s.tyc[D.BLD[i].id] > 0 end
function Reglas.buyB(s, id)
	if not BLDI[id] or not Reglas.bUnlocked(s, id) then return false end
	local n = s.tyc[id]; local c = Reglas.bCost(id, n)
	if s.oro < c then return false end
	s.oro = s.oro - c; s.tyc[id] = n + 1; ev(s, "build", { n = 1 }); return true
end
function Reglas.foodCost(s) return math.ceil(8 + Reglas.prod(s) * 3) end
function Reglas.eat(s) local c = Reglas.foodCost(s); if s.oro < c or s.tyc.pan < 1 then return false end s.oro = s.oro - c; s.en = math.min(Reglas.enMax(s), s.en + 40); return true end
function Reglas.tapOro(s) local o = 1 + Reglas.prod(s) * 0.03 + math.sqrt(s.stats.fue) * 0.2; Reglas.addOro(s, o); return o end
function Reglas.cajaH(s) return 2 + s.caja end
function Reglas.cajaCost(lv) return math.ceil(400 * 3 ^ lv) end
function Reglas.buyCaja(s) local c = Reglas.cajaCost(s.caja); if s.caja >= 8 or s.oro < c then return false end s.oro = s.oro - c; s.caja = s.caja + 1; return true end
function Reglas.killReward(s, t, eP, R)
	local F = D.FOES[t]; if not F or not T(F.x) then return nil end
	R = R or math.random
	local g = F.x * (1 + math.sqrt(eP) / 4) * 0.5 * Reglas.mLeg(s) * Reglas.evMul(s, "kill")
	s.stats.fue = s.stats.fue + g * .45; s.stats.tec = s.stats.tec + g * .3; s.stats.esp = s.stats.esp + g * .25
	local o = round(F.o * (1 + math.sqrt(eP) / 3)); Reglas.addOro(s, o)
	local ch = 0; if R() < F.ch then ch = (T(F.chn) and F.chn or 1) * Reglas.evMul(s, "ch") end; s.chispas = s.chispas + ch
	local gem = 0; if T(F.pvp) and R() < 0.05 then gem = 1 end; s.gemas = s.gemas + gem
	local eb = Reglas.eqB(s); eb.m = (eb.m or 0) + (T(F.boss) and 5 or 1)
	s.cnt.kills = s.cnt.kills + 1; ev(s, "kill", { type = t })
	return { g = g, o = o, ch = ch, gem = gem }
end

---------------------------------------------------------------- brazaletes y tienda
function Reglas.pr(s, n) return T(s.tod) and 0 or n end -- con todo desbloqueado, lo que se compra una sola vez es gratis
function Reglas.elLocked(s, el) local L = D.EL[el] and D.EL[el].lock; return (T(L) and not T(s.unlock[L]) and not T(s.tod)) and true or false end
function Reglas.brzOf(s, el) for _, b in ipairs(s.brz) do if b.el == el then return b end end return nil end
function Reglas.forgeNew(s, el)
	if not D.EL[el] then return "x" end
	if Reglas.elLocked(s, el) then return "bloqueado" end
	if Reglas.brzOf(s, el) then return "tienes" end
	if s.oro < Reglas.pr(s, D.NEWB.o) or s.chispas < Reglas.pr(s, D.NEWB.ch) then return "falta" end
	s.oro = s.oro - Reglas.pr(s, D.NEWB.o); s.chispas = s.chispas - Reglas.pr(s, D.NEWB.ch)
	local id = s.nid; s.nid = s.nid + 1; table.insert(s.brz, { id = id, el = el, t = 0, m = 0 }); Reglas.xpAdd(s, 60); return "ok"
end
function Reglas.forgeUp(s, id)
	local b = nil; for _, x in ipairs(s.brz) do if x.id == id then b = x end end
	if not b then return "x" end
	if b.t >= 3 then return "max" end
	local c = D.FORGE[b.t + 1]
	if s.oro < Reglas.pr(s, c.o) or s.chispas < Reglas.pr(s, c.ch) then return "falta" end
	s.oro = s.oro - Reglas.pr(s, c.o); s.chispas = s.chispas - Reglas.pr(s, c.ch); b.t = b.t + 1; ev(s, "forge", { t = b.t }); Reglas.xpAdd(s, 150 * b.t); return "ok"
end
function Reglas.equip(s, id)
	for _, b in ipairs(s.brz) do if b.id == id then s.eq = id; ev(s, "forge", { t = Reglas.eqB(s).t }); return true end end
	return false
end
function Reglas.shopBuy(s, id, el)
	local it = nil; for _, x in ipairs(D.SHOP) do if x.id == id then it = x end end
	if not it then return "x" end
	if s.gemas < Reglas.pr(s, it.g) then return "falta" end
	if id == "plata" or id == "oro" then
		local t = id == "plata" and 1 or 2
		if not D.EL[el] or Reglas.elLocked(s, el) then return "bloqueado" end
		local b = Reglas.brzOf(s, el)
		if b and b.t >= t then return "tienes" end
		s.gemas = s.gemas - Reglas.pr(s, it.g)
		if b then b.t = t else local nid = s.nid; s.nid = s.nid + 1; table.insert(s.brz, { id = nid, el = el, t = t, m = 0 }) end
		ev(s, "forge", { t = t }); return "ok"
	end
	if id == "caja" then if s.caja >= 8 then return "max" end s.gemas = s.gemas - Reglas.pr(s, it.g); s.caja = s.caja + 1; return "ok" end
	if T(s.cos[id]) then return "tienes" end
	s.gemas = s.gemas - Reglas.pr(s, it.g); s.cos[id] = 1
	if (id == "aura" or id == "capa") and not T(s.vis[id]) then s.vis[id] = id end
	return "ok"
end

---------------------------------------------------------------- jugadores-bot y ranking
function Reglas.botsTick(s, dt) for _, b in ipairs(s.bots) do b.p = b.p + (b.p * 0.00025 / (1 + b.p / 1e6) + 0.002) * dt end end
function Reglas.board(s)
	local a = {}
	for i, b in ipairs(s.bots) do a[i] = { n = b.n, p = math.floor(b.p), el = b.el, me = 0, _i = i } end
	table.insert(a, { n = s.name, p = Reglas.poder(s), el = Reglas.eqB(s).el, me = 1, _i = #a + 1 })
	table.sort(a, function(x, y) if x.p ~= y.p then return x.p > y.p end return x._i < y._i end)
	return a
end

---------------------------------------------------------------- torneo mundial
function Reglas.lossPct(r) if r <= 1 then return 0 end return math.min(100, r) end
function Reglas.makeField(s, R, lg)
	local P = math.max(Reglas.poder(s), D.TOUR.req) * Reglas.league(lg).pw
	local f, used = {}, {}
	used[s.name] = true
	for i = 1, 99 do
		local n = Reglas.botName(R, used)
		local p = clamp(P * math.exp(Reglas.gauss(R) * 0.42), P * 0.35, P * 3)
		local el = pick(R, D.ELK5)
		local h = math.floor(R() * 360)
		f[i] = { n = n, p = p, el = el, h = h }
	end
	return f
end
function Reglas.nightOrder(f, P, R) -- devuelve índices base 0 (como JS), del primero al último en caer
	local a = {}
	for i, b in ipairs(f) do a[i] = { i = i - 1, sc = math.log(b.p / P) * 0.9 + Reglas.gauss(R) * 0.7 } end
	table.sort(a, function(x, y) if x.sc ~= y.sc then return x.sc < y.sc end return x.i < y.i end)
	local out = {}
	for k, o in ipairs(a) do out[k] = o.i end
	return out
end
function Reglas.aliveAt(t, Tn) return 99 - round((99 - (D.TOUR.cut - 1)) * clamp(t / (T(Tn) and Tn or D.TOUR.nightT), 0, 1) ^ 1.15) end
function Reglas.aliveAt2(t) return (D.TOUR.cut - 1) - round((D.TOUR.cut - D.TOUR.cut2) * clamp(t / D.TOUR.cercoT, 0, 1)) end -- fase 2 «El Cerco»
function Reglas.duelP(a, b) local x, y = a ^ 1.6, b ^ 1.6; return x / (x + y) end
local RL = { { 17, 32 }, { 9, 16 }, { 5, 8 }, { 3, 4 }, { 2, 2 } }
function Reglas.rankLoss(round_, frac) local r = RL[clamp(round_, 0, 4) + 1]; return r[2] - math.floor(clamp(frac, 0, 0.999) * (r[2] - r[1] + 1)) end
-- torneo resuelto sin jugarlo (simulador y torneo rápido): sk = destreza 0..1. Devuelve el puesto. Igual a tourneySim de core.js
function Reglas.tourneySim(s, R, sk, lg)
	local L, P = Reglas.league(lg), Reglas.poder(s)
	local field = Reglas.makeField(s, R, L.id)
	local order = Reglas.nightOrder(field, P * L.pw, R)
	if R() > 0.3 + sk * 0.6 then return Reglas.aliveAt(3 + R() * (L.night - 3), L.night) + 1 end
	if R() > 0.45 + sk * 0.5 then return Reglas.aliveAt2(R() * D.TOUR.cercoT) + 1 end
	local pool = {}
	for k = #order - 14, #order do table.insert(pool, field[order[k] + 1].p) end
	table.sort(pool, function(a, b) return a > b end)
	for round_ = 1, 4 do
		local opp, me = pool[math.floor(R() * #pool) + 1] * (1 + round_ * 0.08), P * (0.7 + sk * 0.6)
		if R() > Reglas.duelP(me, opp) then return Reglas.rankLoss(round_, R()) end
	end
	return 1
end
-- cerrar el juego o perder la conexión a mitad del torneo lo anula: sin premio y sin castigo
function Reglas.annulTour(s) local h = s.pend ~= nil; s.pend = nil; return h end
-- con la misión de Vant o del Sin Nombre activa, basta llegar al Top 10 para subir al palco
function Reglas.palco(s, rk) local o = Reglas.stepObj(s); return o and o.k == "boss" and rk <= 10 and o.who or "" end
function Reglas.setPend(s, rk) s.pend = { r = clamp(round(rk), 1, 100), t = nowMs() } end
function Reglas.applyTour(s, rk, lgId)
	local L = Reglas.league(lgId)
	rk = clamp(round(rk), 1, 100)
	local pct, first, capped = Reglas.lossPct(rk), s.cnt.tours == 0, false
	if first and pct > D.TOUR.firstCap then pct = D.TOUR.firstCap; capped = true end
	local b0, p0, k = Reglas.base(s), Reglas.poder(s), 1 - pct / 100
	s.stats.fue = s.stats.fue * k; s.stats.tec = s.stats.tec * k; s.stats.esp = s.stats.esp * k
	local lost = b0 - Reglas.base(s); local lg = lost * D.TOUR.legado; s.legado = s.legado + lg
	local oro = round((150 + 3000 * ((101 - rk) / 100) ^ 2 * (1 + math.sqrt(p0) / 20)) * L.rw)
	local gem = round(((rk == 1 and 50) or (rk <= 3 and 25) or (rk <= 10 and 10) or (rk <= 32 and 3) or 1) * L.gm)
	Reglas.addOro(s, oro); s.gemas = s.gemas + gem
	s.cnt.tours = s.cnt.tours + 1; if rk == 1 then s.cnt.wins = s.cnt.wins + 1 end
	s.cnt.best = T(s.cnt.best) and math.min(s.cnt.best, rk) or rk
	if rk == 1 then
		local ti = -1
		for _, x in ipairs(D.LEAGUES) do if x.title == s.title then ti = x.i end end
		if not T(s.title) or (ti >= 0 and ti < L.i) then s.title = L.title end
	end
	s.trof[L.id] = T(s.trof[L.id]) and math.min(s.trof[L.id], rk) or rk
	table.insert(s.tours, 1, { d = nowMs(), r = rk, pct = pct, lost = round(lost), p0 = p0, lg = L.id })
	while #s.tours > 20 do table.remove(s.tours) end
	s.pend = nil
	ev(s, "tourney", { rank = rk })
	return { rank = rk, pct = pct, capped = capped, lost = lost, lg = lg, oro = oro, gem = gem, p0 = p0, p1 = Reglas.poder(s), first = first, liga = L.id }
end

---------------------------------------------------------------- historia
function Reglas.stepHint(s)
	local st = D.STORY[s.story.i + 1]; local h = st.h
	if type(h) == "table" then h = h[s.origin] end
	if not T(h) and st.o.k == "talk" then h = "Habla con " .. D.NPC[Reglas.who(s, st.o.who)].n end
	return T(h) and h or st.t
end
function Reglas.stepDialog(s, key)
	key = key or "d"
	local st = D.STORY[s.story.i + 1]; local d = st[key]
	local out = {}
	if d then
		if d[1] == nil then d = d[s.ending] or d[s.origin] or d.compartir or d.discipulo end
		for i, l in ipairs(d) do out[i] = { Reglas.who(s, l[1]), l[2] } end
	end
	for _, id in ipairs(D.DECK) do -- lo que decidiste vuelve más adelante
		local D0, k = D.DEC[id], s.dec[id]
		if k ~= nil and D0.at == st.id and D0.en == key then local op = D0.op[k + 1]; table.insert(out, { Reglas.who(s, T(op.w) and op.w or D0.w), op.e }) end
	end
	return #out > 0 and out or nil
end
local function stepNeed(s)
	local o = Reglas.stepObj(s); if not o then return 1 end
	if o.k == "oro" or o.k == "train" or o.k == "kill" or o.k == "build" or o.k == "fish" or o.k == "cron" or o.k == "chest" then return o.n end
	return 1
end
function Reglas.stepProg(s)
	local o = Reglas.stepObj(s); if not o then return { 0, 1 } end
	if o.k == "power" then return { math.min(Reglas.poder(s), o.n), o.n } end
	if o.k == "nivel" then return { math.min(s.niv.l, o.n), o.n } end
	if o.k == "none" then return { 0, 1 } end
	return { math.min(s.story.n, stepNeed(s)), stepNeed(s) }
end
function Reglas.stepDone(s)
	local o = Reglas.stepObj(s)
	if not o or o.k == "none" or o.k == "choice" then return false end
	if o.k == "power" then return Reglas.poder(s) >= o.n end
	if o.k == "nivel" then return s.niv.l >= o.n end
	if o.k == "forge" then for _, b in ipairs(s.brz) do if b.t >= o.t then return true end end end
	return s.story.n >= stepNeed(s)
end
local function giveReward(s, r)
	if not r then return end
	if T(r.oro) then Reglas.addOro(s, r.oro) end
	if T(r.gemas) then s.gemas = s.gemas + r.gemas end
	if T(r.chispas) then s.chispas = s.chispas + r.chispas end
end
function Reglas.advance(s)
	local st = D.STORY[s.story.i + 1]; giveReward(s, st.r)
	if T(st.u) then s.unlock[st.u] = 1 end
	Reglas.xpAdd(s, 120 + s.story.i * 45)
	if s.story.i < #D.STORY - 1 then s.story.i = s.story.i + 1 end
	s.story.n = 0
	return D.STORY[s.story.i + 1]
end
function Reglas.choose(s, c)
	if D.STORY[s.story.i + 1].id ~= "c6" then return false end
	s.ending = c == "compartir" and "compartir" or "corona"
	if s.ending == "compartir" then
		s.legado = s.legado + Reglas.base(s) * 0.5; s.title = "Corazón de Ánima"
		for _, b in ipairs(s.bots) do b.p = b.p * 1.15 end
	else
		local b = Reglas.eqB(s); local id = s.nid; s.nid = s.nid + 1
		table.insert(s.brz, { id = id, el = b.el, t = 4, m = 0 }); s.title = "Nuevo Anfitrión"
	end
	s.story.n = 1; Reglas.advance(s); return true
end

---------------------------------------------------------------- misiones secundarias
function Reglas.sideFor(s, w)
	for _, q in ipairs(D.SIDE) do
		local st = s.side[q.id]
		if q.who == w then
			if st and st.s == 1 then return { q = q, st = st } end
			if not st and s.story.i >= STI[q.req] then return { q = q, st = nil } end
		end
	end
	return nil
end
function Reglas.sideAccept(s, id) if not SIDEI[id] or s.side[id] then return false end s.side[id] = { s = 1, n = 0 }; return true end
function Reglas.sideReady(s, id) local st, q = s.side[id], SIDEI[id]; return (st ~= nil and st.s == 1 and st.n >= q.o.n) and true or false end
function Reglas.sideFinish(s, id)
	if not Reglas.sideReady(s, id) then return false end
	local q = SIDEI[id]; s.side[id].s = 2; giveReward(s, q.r); Reglas.xpAdd(s, 350)
	if T(q.title) then s.title = q.title end
	return true
end
function Reglas.giveChispas(s, id)
	local st, q = s.side[id], SIDEI[id]
	if not st or st.s ~= 1 or q.o.k ~= "giveCh" or s.chispas < q.o.n then return false end
	s.chispas = s.chispas - q.o.n; st.n = q.o.n; return true
end

---------------------------------------------------------------- afinidades elementales
local function idxOf(t, v) for i, x in ipairs(t) do if x == v then return i - 1 end end return -1 end
function Reglas.afin(a, d)
	if not T(a) or not T(d) or a == d then return 1 end
	if (a == "sombra" and d == "luz") or (a == "luz" and d == "sombra") then return 1.25 end
	local ia, id = idxOf(D.CYCLE, a), idxOf(D.CYCLE, d)
	if ia < 0 or id < 0 then return 1 end
	if (ia + 1) % 5 == id then return 1.25 end
	if (id + 1) % 5 == ia then return 0.8 end
	return 1
end
function Reglas.strongVs(el)
	local i = idxOf(D.CYCLE, el)
	if i < 0 then return el == "sombra" and "luz" or el == "luz" and "sombra" or "" end
	return D.CYCLE[(i + 1) % 5 + 1]
end
function Reglas.weakVs(el) local i = idxOf(D.CYCLE, el); if i < 0 then return "" end return D.CYCLE[(i + 4) % 5 + 1] end

---------------------------------------------------------------- fragmentos del Origen (Códice)
local FRAGI = {}
for _, f in ipairs(D.FRAG) do FRAGI[f.id] = f end
Reglas.FRAGI = FRAGI
function Reglas.fragCount(s) local n = 0 for k in pairs(s.frag) do if FRAGI[k] then n += 1 end end return n end
function Reglas.fragTake(s, id)
	if not FRAGI[id] or T(s.frag[id]) then return false end
	s.frag[id] = 1; s.legado += 10; s.gemas += 5; ev(s, "frag", { id = id })
	if Reglas.fragCount(s) == #D.FRAG then s.legado += 200; s.title = "Guardián del Origen"; return "all" end
	return true
end

---------------------------------------------------------------- clanes (meta semanal cooperativa)
local CLANI = {}
for _, c in ipairs(D.CLANS) do CLANI[c.id] = c end
Reglas.CLANI = CLANI
function Reglas.weekKey(now) return math.floor((now / 864e5 + 3) / 7) end -- semanas lunes→domingo (UTC)
function Reglas.clanMul(s, st) local c = CLANI[s.clan.id]; if c and c.st == st then return 1.05 end return 1 end
function Reglas.clanBase(s, key)
	local R = Reglas.mulberry(bit32.bxor(toU32(s.seed), toU32(key * 7919)))
	local out = {}
	for i = 1, #D.CLANS do out[i] = 2500 + math.floor(R() * 2500) end
	return out
end
function Reglas.clanStand(s, now)
	local key = Reglas.weekKey(now)
	local frac = clamp((now / 864e5 + 3) / 7 - key, 0, 1)
	local t = Reglas.clanBase(s, key)
	for i = 1, #t do t[i] = round(t[i] * frac) end
	local c = CLANI[s.clan.id]
	if c and s.clan.week == key then t[c.i + 1] = t[c.i + 1] + round(s.clan.pts) end
	return t
end
function Reglas.clanJoin(s, id, now)
	if not CLANI[id] or s.clan.id == id then return false end
	if T(s.clan.id) and now - s.clan.since < 864e5 then return "espera" end
	s.clan.id = id; s.clan.since = now; s.clan.pts = 0; s.clan.week = Reglas.weekKey(now); return true
end
function Reglas.clanWeek(s, now)
	local key = Reglas.weekKey(now)
	if s.clan.week == key then return nil end
	local res, c = nil, CLANI[s.clan.id]
	if c and T(s.clan.week) and s.clan.pts > 0 then
		local b = Reglas.clanBase(s, s.clan.week)
		b[c.i + 1] = b[c.i + 1] + round(s.clan.pts)
		local place = 0
		for _, x in ipairs(b) do if x > b[c.i + 1] then place += 1 end end
		local p = s.clan.pts
		local bonus = (p >= 500 and 15) or (p >= 200 and 10) or (p >= 50 and 5) or 0
		local gems = ({ 30, 20, 15 })[place + 1] + bonus
		s.gemas = s.gemas + gems
		res = { w = s.clan.week, place = place + 1, gems = gems, pts = round(p) }
		s.clan.last = res
	end
	s.clan.week = key; s.clan.pts = 0
	return res
end

---------------------------------------------------------------- eventos semanales y logros
local EVENTI, ACHI = {}, {}
for _, e in ipairs(D.EVENTS) do EVENTI[e.id] = e end
for _, a in ipairs(D.ACH) do ACHI[a.id] = a end
Reglas.EVENTI, Reglas.ACHI = EVENTI, ACHI
function Reglas.eventOf(now) return D.EVENTS[Reglas.weekKey(now) % #D.EVENTS + 1] end
function Reglas.eventSync(s, now) local e = Reglas.eventOf(now); s.evt = e.id; return e.id end
function Reglas.evMul(s, k) local e = EVENTI[s.evt]; if e and T(e[k]) then return e[k] end return 1 end
function Reglas.achVal(s, a)
	local v = a.v
	if v == "friends" then return #s.friends end
	if v == "frag" then return Reglas.fragCount(s) end
	if v == "side" then local n = 0 for _, q in pairs(s.side) do if q.s == 2 then n += 1 end end return n end
	if v == "brz" then return #s.brz end
	if v == "bich" then local nb = 0 for _ in pairs(s.bich) do nb += 1 end return nb end
	if v == "poder" then return Reglas.poder(s) end
	if v == "nivel" then return s.niv.l end
	if v == "clan" then return s.clan.pts end
	if v == "ending" then return T(s.ending) and 1 or 0 end
	if v == "furn" then local nf = 0 for hk in pairs(s.house.f) do if Reglas.FURNI[hk] then nf += 1 end end return nf end
	if v == "mast" then local mx = 0 for _, b in ipairs(s.brz) do mx = math.max(mx, Reglas.mastLv(b.m)) end return mx end
	if v == "lgoro" then return (T(s.trof.oro) or T(s.trof.leyenda)) and 1 or 0 end
	if v == "styles" then local ns = 0 for sk in pairs(s.styles) do if D.STYLES[sk] then ns += 1 end end return ns end
	if v == "fish" then local f = 0 for q, c in pairs(s.fish) do if Reglas.FISHI[q] and c > 0 then f += 1 end end return f end
	return s.cnt[v] or 0
end
function Reglas.achCheck(s)
	local got = {}
	for _, a in ipairs(D.ACH) do
		if not T(s.ach[a.id]) and Reglas.achVal(s, a) >= a.n then s.ach[a.id] = 1; s.gemas += a.g; Reglas.xpAdd(s, 150 + a.g * 10); table.insert(got, a.id) end
	end
	return got
end

---------------------------------------------------------------- pesca y cocina
local FISHI = {}
for _, f in ipairs(D.FISH) do FISHI[f.id] = f end
Reglas.FISHI = FISHI
function Reglas.fishRoll(R, q)
	local tot, ws = 0, {}
	for i, f in ipairs(D.FISH) do local w = f.w * (1 + q * f.i * 0.35); tot += w; ws[i] = w end
	local x = R() * tot
	for i, f in ipairs(D.FISH) do x -= ws[i]; if x < 0 then return f.id end end
	return D.FISH[1].id
end
function Reglas.fishValue(s, id) return round(FISHI[id].v * (1 + math.sqrt(Reglas.base(s)) / 20)) end
function Reglas.fishCatch(s, id)
	if not FISHI[id] then return 0 end
	s.fish[id] = (s.fish[id] or 0) + 1
	local o = Reglas.fishValue(s, id); Reglas.addOro(s, o); ev(s, "fish", { n = 1 }); return o
end
function Reglas.cookRound(s, r)
	if not (r and r >= 1) then return 0 end
	local o = math.ceil((10 + Reglas.prod(s) * 2) * (1 + r * 0.15))
	s.en = math.min(Reglas.enMax(s), s.en + 8); Reglas.addOro(s, o); s.cnt.cook = (s.cnt.cook or 0) + 1; ev(s, "cook", { n = 1 }); return o
end

---------------------------------------------------------------- ligas, casa (Villa Serena), mascotas y estilos de artes marciales
local LEAGUEI, FURNI, PETI = {}, {}, {}
for _, l in ipairs(D.LEAGUES) do LEAGUEI[l.id] = l end
for _, f in ipairs(D.FURN) do FURNI[f.id] = f end
for _, q in ipairs(D.PETS) do PETI[q.id] = q end
Reglas.LEAGUEI = LEAGUEI
Reglas.FURNI = FURNI
Reglas.PETI = PETI
function Reglas.league(id) return LEAGUEI[id] or D.LEAGUES[1] end
function Reglas.leagueOpen(s, id) return LEAGUEI[id] ~= nil and (T(s.tod) or Reglas.poder(s) >= LEAGUEI[id].req) end
function Reglas.comfort(s) local c = 0 for k in pairs(s.house.f) do if FURNI[k] then c += FURNI[k].cf end end return c end
function Reglas.furnBuy(s, id)
	local f = FURNI[id]
	if not f or T(s.house.f[id]) or s.oro < Reglas.pr(s, f.c) then return false end
	s.oro -= Reglas.pr(s, f.c); s.house.f[id] = 1; return true
end
function Reglas.setLook(s, k, i) -- i base 0
	if not D.LOOK[k] or type(i) ~= "number" or not (i >= 0 and i < #D.LOOK[k]) or i ~= math.floor(i) then return false end
	s.look[k] = i; return true
end
function Reglas.petOwned(s, id) local q = PETI[id]; return (q ~= nil and (T(s.tod) or (s.side[q.q] ~= nil and s.side[q.q].s == 2))) and true or false end
function Reglas.setPet(s, id)
	if id == "" then s.pet = ""; return true end
	if not Reglas.petOwned(s, id) then return false end
	s.pet = id; return true
end
function Reglas.styleBuy(s, id)
	local t = D.STYLES[id]
	if not t or T(s.styles[id]) or s.oro < Reglas.pr(s, t.c) then return false end
	s.oro -= Reglas.pr(s, t.c); s.styles[id] = 1; s.style = id; return true
end
function Reglas.styleSet(s, id)
	if id ~= "" and not T(s.styles[id]) then return false end
	s.style = id; return true
end

---------------------------------------------------------------- Huertos del Valle (tycoon de granja) y Bosque de la Niebla (cofres)
function Reglas.farmG(s) return 30 * 0.85 ^ s.farm.lv / math.sqrt(Reglas.magia(s)) end
function Reglas.farmVal(s) return round(20 * (1 + #s.farm.p * 0.05) * Reglas.magia(s) * (1 + s.farm.lv * 0.1) * Reglas.evMul(s, "oro")) end
function Reglas.farmCost(s, k)
	local f = s.farm
	if k == "plot" then if #f.p >= 16 then return 0 end return math.ceil(200 * 1.35 ^ (#f.p - 1)) end
	if k == "lv" then if f.lv >= 15 then return 0 end return math.ceil(300 * 1.6 ^ f.lv) end
	if k == "auto" then if f.auto >= 4 then return 0 end return math.ceil(1500 * 2 ^ f.auto) end
	return 0
end
function Reglas.farmBuy(s, k)
	local c = Reglas.farmCost(s, k)
	if c == 0 or s.oro < c then return false end
	s.oro -= c
	if k == "plot" then table.insert(s.farm.p, 0) elseif k == "lv" then s.farm.lv += 1 else s.farm.auto += 1 end
	ev(s, "build", { n = 1 }); return true
end
function Reglas.farmTick(s, dt) -- los ayudantes (4 parcelas cada uno) cosechan solos al 60%
	if not (dt and dt > 0) then return 0 end
	local G, f = Reglas.farmG(s), s.farm
	local auto, got = f.auto * 4, 0
	for i = 1, #f.p do
		local p = f.p[i] + dt / G
		if i - 1 < auto and p >= 1 then local c = math.floor(p); got += c; p -= c end
		f.p[i] = math.min(p, 1)
	end
	if got > 0 then Reglas.addOro(s, Reglas.farmVal(s) * 0.6 * got) end
	return got
end
function Reglas.farmHarvest(s, i) -- i base 0 (como JS)
	local f = s.farm
	if not (f.p[i + 1] and f.p[i + 1] >= 1) then return 0 end
	f.p[i + 1] = 0
	local o = Reglas.farmVal(s); Reglas.addOro(s, o); s.cnt.harvest += 1; ev(s, "harvest", { n = 1 }); return o
end
function Reglas.farmWater(s, i)
	local f = s.farm
	if not (i >= 0 and i < #f.p) or f.p[i + 1] >= 1 or s.en < 1 then return false end
	s.en -= 1; f.p[i + 1] = math.min(1, f.p[i + 1] + .15); return true
end
function Reglas.chestLoot(s, R, depth)
	depth = clamp(trunc(depth or 0), 0, 2)
	local P = math.max(Reglas.poder(s), 50)
	local o = round((40 + math.sqrt(P) * 6) * (1 + depth * .6))
	local ch = 1 + math.floor(R() * (2 + depth * 2))
	local gem = 0; if R() < .08 + depth * .06 then gem = 1 + depth end
	return { o = o, ch = ch, gem = gem }
end
function Reglas.bankBag(s, bag)
	if not bag or not (bag.n and bag.n > 0) then return false end
	Reglas.addOro(s, bag.o); s.chispas += bag.ch; s.gemas += bag.gem; s.cnt.chest += bag.n; ev(s, "chest", { n = bag.n }); return true
end

---------------------------------------------------------------- amigos y grupo (bi = índice base 0 en s.bots)
local function findFriend(s, bi) for _, f in ipairs(s.friends) do if f.bi == bi then return f end end return nil end
function Reglas.addFriend(s, bi)
	if not s.bots[bi + 1] or #s.friends >= 12 or findFriend(s, bi) then return false end
	table.insert(s.friends, { bi = bi, af = 0 }); return true
end
function Reglas.friendXP(s, bi, n)
	local f = findFriend(s, bi); if not f then return 0 end
	local b4 = math.floor(f.af / 25); f.af = math.min(100, f.af + n * Reglas.evMul(s, "friend"))
	local g = (math.floor(f.af / 25) - b4) * 3
	if g > 0 then s.gemas = s.gemas + g end
	return g
end
function Reglas.setParty(s, bi, on)
	local idx = nil; for i, v in ipairs(s.party) do if v == bi and not idx then idx = i end end
	if not on then if idx then table.remove(s.party, idx) end return true end
	if idx or #s.party >= 2 or not findFriend(s, bi) then return false end
	table.insert(s.party, bi); return true
end

---------------------------------------------------------------- diarias y tiempo
function Reglas.dailyCheck(s, now)
	local d = Reglas.today(now); if s.daily.day == d then return false end
	local R = Reglas.mulberry(bit32.bxor(toU32(s.seed), toU32(#d * 7919), toU32(trunc(now / 864e5))))
	local pool = {}; for i, t in ipairs(D.DQ) do pool[i] = t end
	local q = {}
	for _ = 1, 3 do
		local t = table.remove(pool, math.floor(R() * #pool) + 1)
		local n = t.k == "oro" and math.max(500, round(Reglas.prod(s) * 600)) or t.n
		table.insert(q, { k = t.k, st = t.st, z = t.z, n = n, p = 0, done = 0, t = t.k == "oro" and ("Gana " .. Reglas.fmt(n) .. " de oro") or t.t })
	end
	local first = not T(s.daily.day); s.daily = { day = d, q = q }
	if not first then s.gemas = s.gemas + 5 end
	return not first
end
function Reglas.dailyClaim(s, i)
	local q = s.daily.q[i + 1]
	if not q or T(q.done) or q.p < q.n then return false end
	q.done = 1; s.gemas = s.gemas + 3; Reglas.addOro(s, round(100 + Reglas.prod(s) * 60)); return true
end
function Reglas.tick(s, dt)
	if not (dt and dt > 0) then return end
	dt = math.min(dt, 5)
	local p = Reglas.prod(s); if p > 0 then Reglas.addOro(s, p * dt) end
	s.en = math.min(Reglas.enMax(s), s.en + 0.6 * (1 + Reglas.comfort(s) * 0.02) * dt)
	Reglas.botsTick(s, dt); s.cnt.play = s.cnt.play + dt; Reglas.farmTick(s, dt)
end
function Reglas.offline(s, now)
	local el = math.max(0, (now - s.last) / 1000); s.last = now
	if el < 30 then return nil end
	local capS = Reglas.cajaH(s) * 3600
	local t = math.min(el, capS)
	local o = Reglas.prod(s) * t * 0.5
	if o > 0 then Reglas.addOro(s, o) end
	s.en = Reglas.enMax(s); Reglas.botsTick(s, math.min(el, 7200)); local fh = Reglas.farmTick(s, t)
	return { secs = el, oro = o, capped = el > capS, farm = fh }
end

---------------------------------------------------------------- Crónicas de Ánima (historia procedural) y cosméticos
local TEMPI, HILOI, COSMI = {}, {}, {}
for _, t in ipairs(D.TEMPS) do TEMPI[t.id] = t end
for _, h in ipairs(D.HILOS) do HILOI[h.id] = h end
for _, c in ipairs(D.COSM) do COSMI[c.id] = c end
Reglas.TEMPI, Reglas.HILOI, Reglas.COSMI = TEMPI, HILOI, COSMI
local CATS = { "rastro", "aura", "capa" }
function Reglas.tempOf(now) return D.TEMPS[math.floor(Reglas.weekKey(now) / 4) % #D.TEMPS + 1] end
function Reglas.tempSync(s, now)
	local t = Reglas.tempOf(now)
	if s.cron.temp ~= t.id then s.cron.temp = t.id; s.cron.sel = 0; return t.id end
	return ""
end
function Reglas.cosmOwned(s, id) local c = COSMI[id]; return (c ~= nil and (T(s.cos[id]) or (T(c.ach) and T(s.ach[c.ach])) or T(s.tod) or (T(c.lv) and s.niv.l >= c.lv))) and true or false end
function Reglas.cosmBuy(s, id)
	local c = COSMI[id]
	if not c or not T(c.g) then return "x" end
	if Reglas.cosmOwned(s, id) then return "tienes" end
	if s.gemas < c.g then return "falta" end
	s.gemas = s.gemas - c.g; s.cos[id] = 1
	if not T(s.vis[c.cat]) then s.vis[c.cat] = id end
	return "ok"
end
function Reglas.visSet(s, cat, id)
	if not table.find(D.VISK, cat) then return false end
	if id == "" then s.vis[cat] = ""; return true end
	local c = COSMI[id]
	if not c or c.cat ~= cat or not Reglas.cosmOwned(s, id) then return false end
	s.vis[cat] = id; return true
end
function Reglas.visColor(s, cat) local c = COSMI[s.vis[cat]]; if not c then return "" end return T(c.c) and c.c or "el" end

function Reglas.cronOpen(s) return s.story.i >= STI.a7 or T(s.tod) end
local function giverOk(s, w)
	if w == "vant" then return T(s.ending) end
	if w == "dax" then return s.story.i >= STI.b1 end
	if w == "nima" then return s.story.i >= STI.c1 end
	return true
end
local function isFriend(s, bi) for _, f in ipairs(s.friends) do if f.bi == bi then return true end end return false end
function Reglas.cronNew(s)
	local c = s.cron
	if c.cur or not Reglas.cronOpen(s) then return nil end
	local R, tp, tot = Reglas.mulberry(u32(s.seed + (c.n + 1) * 7919)), TEMPI[c.temp], 0
	local ws = {}
	for i, h in ipairs(D.HILOS) do
		local w = 0
		if h.id ~= c.last then w = 1 + ((tp and tp.hilo == h.id) and 2 or 0) + math.min(2, math.floor(c.mem[h.m] / 3)) end
		ws[i] = w; tot += w
	end
	local x, hi = R() * tot, 1
	while hi < #D.HILOS and x >= ws[hi] do x -= ws[hi]; hi += 1 end
	local h = D.HILOS[hi]
	local gs = {}
	for _, w in ipairs(h.w) do if giverOk(s, w) then table.insert(gs, w) end end
	local w = gs[math.floor(R() * #gs) + 1]
	local zs, os_ = {}, {}
	for k = 1, 3 do
		local zl = h.z[k]; local z = zl[math.floor(R() * #zl) + 1]
		zs[k] = z; os_[k] = math.floor(R() * #D.ZOBJ[z])
	end
	local a = -1
	if #s.friends > 0 then a = s.friends[math.floor(R() * #s.friends) + 1].bi end
	if h.id == "rival" and c.nem < 0 then
		local r0, g = math.floor(R() * 99), 0
		while isFriend(s, r0) and g < 99 do r0 = (r0 + 1) % 99; g += 1 end
		c.nem = r0
	end
	c.cur = { h = h.id, c = 0, n = 0, w = w, a = a, r = c.nem, x = math.floor(R() * #D.COSAS), v = math.floor(R() * 2), z = zs, o = os_ }
	c.last = h.id
	return c.cur
end
function Reglas.cronObj(s)
	local u = s.cron.cur
	if not u then return nil end
	local b = D.ZOBJ[u.z[u.c + 1]][u.o[u.c + 1] + 1]
	local o = { k = b.k, n = b.n }
	if T(b.st) then o.st = b.st end
	if T(b.type) then o.type = b.type end
	if T(b.z) then o.z = b.z end
	if T(b.r) then o.r = b.r end
	if b.k ~= "tourney" and b.k ~= "visit" then o.n = math.ceil(b.n * (1 + math.min(s.cron.n, 20) / 20)) end
	return o
end
function Reglas.cronHint(s)
	local o = Reglas.cronObj(s)
	if not o then return "" end
	local n = tostring(o.n)
	if o.k == "kill" then return "Derrota " .. n .. " " .. (D.KPL[o.type or ""] or "enemigos") .. " (Tierras Rotas)" end
	if o.k == "train" then
		if o.st == "fue" then return "Golpea el saco " .. n .. " veces (Dojo)" elseif o.st == "tec" then return "Logra " .. n .. " katas (Dojo)" end
		return "Completa " .. n .. " respiraciones (Dojo)"
	end
	if o.k == "perf" then return "Logra " .. n .. " katas perfectas (Dojo)" end
	if o.k == "anvil" then return "Golpea el yunque " .. n .. " veces (Forja)" end
	if o.k == "build" then return "Mejora " .. n .. " edificios (Forja)" end
	if o.k == "cook" then return "Completa " .. n .. " rondas de cocina (Panadería)" end
	if o.k == "fish" then return "Pesca " .. n .. " peces (fuente de la Plaza)" end
	if o.k == "harvest" then return "Cosecha " .. n .. " veces (Huertos del Valle)" end
	if o.k == "chest" then return "Saca " .. n .. " cofres del Bosque de la Niebla" end
	if o.k == "tourney" then return "Queda entre los " .. tostring(o.r) .. " mejores de un torneo (Coliseo)" end
	return "Visita " .. D.ZONES[o.z].n
end
function Reglas.cronProg(s) local o = Reglas.cronObj(s); if not o then return { 0, 1 } end return { math.min(s.cron.cur.n, o.n), o.n } end
function Reglas.cronDone(s) local o = Reglas.cronObj(s); return (o ~= nil and s.cron.cur.n >= o.n) and true or false end
local function cronSlots(s, u, z)
	local b = s.bots
	local am = (u.a >= 0 and b[u.a + 1]) and b[u.a + 1].n or D.FALL[u.x % #D.FALL + 1]
	local ri = (u.r >= 0 and b[u.r + 1]) and b[u.r + 1].n or "un rival sin nombre"
	return { yo = s.name, quien = D.NPC[u.w].n, lugar = D.ZONES[z].n, amigo = am, rival = ri, cosa = D.COSAS[u.x + 1], el = D.EL[Reglas.eqB(s).el].n }
end
local function fill(t, sl)
	local r = string.gsub(t, "{(%w+)}", function(k) return sl[k] or "" end)
	r = string.gsub(r, " de el ", " del ")
	return r
end
local function cronDom(s)
	local m, best, bv = s.cron.mem, "", 0
	for _, k in ipairs({ "b", "v", "i" }) do if m[k] > bv then bv = m[k]; best = k end end
	return best
end
function Reglas.cronText(s)
	local u = s.cron.cur
	if not u then return nil end
	local h, out = HILOI[u.h], {}
	local sl = cronSlots(s, u, u.z[u.c + 1])
	if u.c == 0 and #s.cron.an > 0 then
		local e = s.cron.an[1]
		table.insert(out, { u.w, fill("Me contaron lo de " .. HILOI[e.h].lab .. ". Por eso te busqué a ti.", cronSlots(s, e, e.z)) })
	end
	for _, l in ipairs(h.cap[u.c + 1][u.v + 1]) do table.insert(out, { u.w, fill(l[2], sl) }) end
	local dm = cronDom(s)
	if u.c == 2 and dm ~= "" then table.insert(out, { u.w, D.CRONLV[dm] }) end
	return out
end
function Reglas.cronOpts(s)
	local u = s.cron.cur
	if not u then return {} end
	local sl, r = cronSlots(s, u, u.z[3]), {}
	for i, o in ipairs(HILOI[u.h].op) do r[i] = fill(o.t, sl) end
	return r
end
function Reglas.cronAnal(s, e) return fill(HILOI[e.h].op[e.o + 1].an, cronSlots(s, e, e.z)) end
function Reglas.cronStep(s)
	local u = s.cron.cur
	if not u or u.c >= 2 or not Reglas.cronDone(s) then return false end
	Reglas.addOro(s, round(150 + Reglas.prod(s) * 90)); s.gemas += 2; u.c += 1; u.n = 0; Reglas.xpAdd(s, 160)
	return true
end
function Reglas.cronFinish(s, opt)
	local c = s.cron; local u = c.cur
	if not u or u.c ~= 2 or not Reglas.cronDone(s) or (opt ~= 0 and opt ~= 1) then return nil end
	local h = HILOI[u.h]
	local e = { h = u.h, w = u.w, z = u.z[3], a = u.a, r = u.r, x = u.x, o = opt, t = c.n + 1 }
	local m = h.op[opt + 1].m
	c.mem[m] += 1
	if u.h == "perdido" and u.a >= 0 then Reglas.friendXP(s, u.a, 10) end
	if u.h == "rival" and u.r >= 0 then
		if opt == 0 then Reglas.addFriend(s, u.r); c.nem = -1; s.cnt.paz = (s.cnt.paz or 0) + 1
		else s.bots[u.r + 1].p *= 1.15 end
	end
	Reglas.addOro(s, round(300 + Reglas.prod(s) * 180)); s.gemas += 8; s.chispas += 3
	table.insert(c.an, 1, e); if #c.an > 30 then c.an[31] = nil end
	c.n += 1; c.cur = nil; s.cnt.cron = (s.cnt.cron or 0) + 1; Reglas.xpAdd(s, 450); ev(s, "cron", { n = 1 })
	local got = {}
	if T(c.temp) then
		c.sel += 1
		for k, cat in ipairs(CATS) do
			local id = cat .. "_" .. c.temp
			if c.sel >= D.TEMPSEL[k] and not T(s.cos[id]) then s.cos[id] = 1; table.insert(got, id) end
		end
	end
	return { e = e, got = got }
end
local function intIn(v, a, b) return isNum(v) and math.floor(v) == v and v >= a and v <= b end
function Reglas.cleanCron(c)
	local d = { n = 0, cur = nil, mem = { b = 0, v = 0, i = 0 }, an = {}, nem = -1, sel = 0, temp = "", last = "" }
	if type(c) ~= "table" then return d end
	if intIn(c.n, 0, 1e6) then d.n = c.n end
	if type(c.mem) == "table" then for _, k in ipairs({ "b", "v", "i" }) do if intIn(c.mem[k], 0, 1e6) then d.mem[k] = c.mem[k] end end end
	if intIn(c.nem, -1, 98) then d.nem = c.nem end
	if intIn(c.sel, 0, 99) then d.sel = c.sel end
	if type(c.temp) == "string" and TEMPI[c.temp] then d.temp = c.temp end
	if type(c.last) == "string" and HILOI[c.last] then d.last = c.last end
	local function ok(e)
		return type(e) == "table" and type(e.h) == "string" and HILOI[e.h] ~= nil and type(e.w) == "string" and D.NPC[e.w] ~= nil
			and intIn(e.a, -1, 98) and intIn(e.r, -1, 98) and intIn(e.x, 0, #D.COSAS - 1)
	end
	if type(c.an) == "table" then
		for _, e in ipairs(c.an) do
			if #d.an < 30 and ok(e) and type(e.z) == "string" and D.ZONES[e.z] and intIn(e.o, 0, 1) and intIn(e.t, 1, 1e6) then
				table.insert(d.an, { h = e.h, w = e.w, z = e.z, a = e.a, r = e.r, x = e.x, o = e.o, t = e.t })
			end
		end
	end
	local u = c.cur
	if ok(u) and intIn(u.c, 0, 2) and isNum(u.n) and intIn(u.v, 0, 1) and type(u.z) == "table" and type(u.o) == "table" and #u.z == 3 and #u.o == 3 then
		local h, good = HILOI[u.h], true
		for k = 1, 3 do
			if type(u.z[k]) ~= "string" or not table.find(h.z[k], u.z[k]) or not intIn(u.o[k], 0, #D.ZOBJ[u.z[k]] - 1) then good = false end
		end
		if good then d.cur = { h = u.h, c = u.c, n = nn(u.n), w = u.w, a = u.a, r = u.r, x = u.x, v = u.v, z = { u.z[1], u.z[2], u.z[3] }, o = { u.o[1], u.o[2], u.o[3] } } end
	end
	return d
end
function Reglas.cleanVis(v, s)
	local d = {}
	for _, k in ipairs(D.VISK) do d[k] = "" end
	if type(v) ~= "table" then
		if T(s.cos.capa) then d.capa = "capa" end
		if T(s.cos.aura) then d.aura = "aura" end
		return d
	end
	for _, k in ipairs(D.VISK) do
		local id = v[k]
		if type(id) == "string" and COSMI[id] and COSMI[id].cat == k and Reglas.cosmOwned(s, id) then d[k] = id end
	end
	return d
end

---------------------------------------------------------------- La Ruta (100 niveles) y decisiones
function Reglas.nivNeed(l) return round((300 + 38 * l) * math.min(1, l / 4)) end
function Reglas.seasOf(l) return D.SEAS[clamp(math.floor((l - 1) / 20), 0, 4) + 1] end
function Reglas.nivCosm(l) for _, c in ipairs(D.COSM) do if c.lv == l then return c end end return nil end
function Reglas.nivPrem(l)
	local r: any = { oro = round(20 * l ^ 1.9), gemas = (l % 10 == 0 and 15) or (l % 5 == 0 and 8) or 2 }
	local c = Reglas.nivCosm(l)
	if c then r.cos = c.id else r.gemas += 3; if l % 2 == 0 then r.chispas = 3 + math.floor(l / 10) end end
	if l % 20 == 0 then r.title = Reglas.seasOf(l).tt end
	return r
end
function Reglas.xpAdd(s, n)
	if not (n and n > 0) or not s.niv or s.niv.l >= D.NIVMAX then return 0 end
	local up = 0; s.niv.x += n
	while s.niv.l < D.NIVMAX and s.niv.x >= Reglas.nivNeed(s.niv.l) do
		s.niv.x -= Reglas.nivNeed(s.niv.l); s.niv.l += 1; up += 1
		local p = Reglas.nivPrem(s.niv.l); s.oro += p.oro; s.cnt.oroTot += p.oro; s.gemas += p.gemas
		if p.chispas then s.chispas += p.chispas end
	end
	if s.niv.l >= D.NIVMAX then s.niv.x = 0 end
	return up
end
function Reglas.xpHist(s)
	local x = 0
	for i = 0, s.story.i - 1 do x += 120 + i * 45 end
	for _, q in pairs(s.side) do if q.s == 2 then x += 350 end end
	for _ in pairs(s.ach) do x += 200 end
	local c = s.cnt
	return x + c.kills * 7 + c.taps * 2 + c.tours * 250 + c.cron * 770 + c.chest * 30 + c.harvest * 2 + c.cook * 8
end
function Reglas.titles(s)
	local a = {}
	for _, x in ipairs(D.SEAS) do if T(s.tod) or s.niv.l >= x.b then table.insert(a, x.tt) end end
	for _, l in ipairs(D.LEAGUES) do if s.trof[l.id] == 1 then table.insert(a, l.title) end end
	for _, q in ipairs(D.SIDE) do if T(q.title) and s.side[q.id] and s.side[q.id].s == 2 then table.insert(a, q.title) end end
	if Reglas.fragCount(s) == #D.FRAG then table.insert(a, "Guardián del Origen") end
	if T(s.ending) then table.insert(a, s.ending == "compartir" and "Corazón de Ánima" or "Nuevo Anfitrión") end
	return a
end
function Reglas.titleSet(s, i) -- i base 0 · -1 = sin título
	local a = Reglas.titles(s)
	if i == -1 then s.title = ""; return true end
	if not intIn(i, 0, #a - 1) then return false end
	s.title = a[i + 1]; return true
end
function Reglas.unlockAll(s) s.tod = 1; return true end
function Reglas.skipStep(s)
	if not T(s.tod) then return false end
	local id = D.STORY[s.story.i + 1].id
	if id == "c6" or id == "ep" or (D.DEC[id] and s.dec[id] == nil) then return false end
	Reglas.advance(s); return true
end
function Reglas.decPend(s)
	local id = D.STORY[s.story.i + 1].id
	return (D.DEC[id] and s.dec[id] == nil and Reglas.stepDone(s)) and id or ""
end
function Reglas.decide(s, id, k) -- k base 0
	local D0 = type(id) == "string" and D.DEC[id] or nil
	if not D0 or s.dec[id] ~= nil or not intIn(k, 0, #D0.op - 1) or D.STORY[s.story.i + 1].id ~= id then return false end
	s.dec[id] = k; local m = D0.op[k + 1].m; s.cron.mem[m] += 1; Reglas.xpAdd(s, 100); return true
end
function Reglas.cleanDec(d)
	local r = {}
	if type(d) == "table" then for _, id in ipairs(D.DECK) do if intIn(d[id], 0, #D.DEC[id].op - 1) then r[id] = d[id] end end end
	return r
end
function Reglas.novela(s)
	local cierre = { b = "En Ánima lo recuerdan por las manos que tendió.", v = "En Ánima lo recuerdan por no haber dado nunca un paso atrás.", i = "En Ánima lo recuerdan por las preguntas que nadie más hacía." }
	local out = {}
	for _, id in ipairs(D.DECK) do
		local k = s.dec[id]
		if k ~= nil then local st, op = D.STORY[STI[id] + 1], D.DEC[id].op[k + 1]; table.insert(out, { act = st.act, id = id, t = st.t, x = s.name .. " " .. op.a .. ".", m = op.m }) end
	end
	if T(s.ending) then
		local cp = s.ending == "compartir"
		table.insert(out, { act = 3, id = "c6", t = D.STORY[STI.c6 + 1].t, x = s.name .. (cp and " rompió el Brazalete del Origen y le devolvió el poder a la gente." or " se quedó con el Brazalete del Origen y ocupó el palco."), m = cp and "b" or "v" })
	end
	table.sort(out, function(a, b) return STI[a.id] < STI[b.id] end)
	if s.dec.e8 ~= nil then local dm = cronDom(s); if dm == "" then dm = "b" end; table.insert(out, { act = 6, id = "fin", t = "Lo que quedó escrito", x = cierre[dm], m = dm }) end
	return out
end
--- retos en compañía: en Roblox la meta se reparte entre quienes estén en el servidor
Reglas.match = match
function Reglas.retoMatch(i, t, d) local r = D.RETOS[i + 1]; return (r ~= nil and match(r, t, d)) and true or false end
function Reglas.retoPrem(s, i)
	if not D.RETOS[i + 1] then return false end
	Reglas.xpAdd(s, 500); s.gemas += 10; Reglas.addOro(s, round(400 + Reglas.prod(s) * 120)); s.cnt.reto = (s.cnt.reto or 0) + 1; return true
end

---------------------------------------------------------------- combate hondo, bichos de tinta, semilla y La Tira (src/core.js)
local COM, SEM, TIRA = D.COM, D.SEM, D.TIRA
local BICHI = {}
for _, b in ipairs(D.BICH) do BICHI[b.id] = b end
Reglas.BICHI = BICHI
function Reglas.cargaMul(t) if t <= COM.carga0 then return 1 end return 1 + (COM.cargaX - 1) * clamp((t - COM.carga0) / (COM.carga1 - COM.carga0), 0, 1) end
function Reglas.tiraNueva() return { p = 1, g = 0, c = 0, rt = 1, r = 0, q = { 0, 0, 0 }, j = 0, k = 0, e = 0, bi = "", dia = "", n = 0, kn = 0, fc = 0 } end
function Reglas.tiraBicho(s, id)
	if T(id) and not s.bich[id] then return false end
	s.tira.bi = id or ""; s.tira.e = (T(id) and BICHI[id].ef == "gol") and 1 + s.bich[id] or 0; return true
end
function Reglas.bichoSaca(s, R, suerte)
	local tot, W = 0, {}
	for i, b in ipairs(D.BICH) do local w = b.w >= 10 and b.w or b.w * (1 + clamp(suerte, 0, 3)); tot += w; W[i] = w end
	local x, i = R() * tot, 1
	while i < #W and x >= W[i] do x -= W[i]; i += 1 end
	local b = D.BICH[i]; local l = s.bich[b.id] or 0
	if l < 5 then s.bich[b.id] = l + 1 else s.chispas += 5 end
	if l == 0 and not T(s.tira.bi) then Reglas.tiraBicho(s, b.id) end
	return { id = b.id, l = math.min(5, l + 1), nu = l == 0, tope = l >= 5 }
end
function Reglas.semEtapa(t) return clamp(1 + math.floor(t / SEM.etapa), 1, SEM.max) end
function Reglas.semVel(e) return 1 - SEM.peso * clamp(e, 0, SEM.max) end
function Reglas.semPlanta(s, e, R)
	e = clamp(trunc(e), 1, SEM.max)
	local L = Reglas.chestLoot(s, R, math.min(2, e - 1)); local o = L.o * e
	Reglas.addOro(s, o); s.chispas += L.ch + e; s.cnt.semilla += 1
	local b = nil; if R() < 0.25 * e then b = Reglas.bichoSaca(s, R, e - 1) end
	ev(s, "chest", { n = 1 })
	return { o = o, ch = L.ch + e, e = e, b = b }
end
function Reglas.tiraJefe(p) return p % 10 == 0 end
function Reglas.tiraVida(p) if p % 10 == 0 then return 240 + 20 * math.min(8, math.floor(p / 50)) end return 40 + 10 * math.floor(p % 10 / 3) end
function Reglas.tiraDa(t, n)
	local v = 0; t.g += n
	while t.g >= Reglas.tiraVida(t.p) do
		t.g -= Reglas.tiraVida(t.p)
		if Reglas.tiraJefe(t.p) then t.j += 1 else t.q[t.rt + 1] += 1 end
		if t.p % TIRA.cof == 0 and t.k < TIRA.cofMax then t.k += 1 end
		t.p += 1; v += 1
	end
	return v
end
function Reglas.tiraPasa(t, ms) t.r += math.max(0, math.min(TIRA.tope, math.floor(ms))); local n = math.floor(t.r / TIRA.ritmo); t.r -= n * TIRA.ritmo; return Reglas.tiraDa(t, n * (TIRA.auto + t.e)) end
function Reglas.tiraToque(t) t.c += 1; return Reglas.tiraDa(t, t.c % TIRA.racha == 0 and TIRA.gran or TIRA.toque) end
function Reglas.tiraAviso(t) return Reglas.tiraDa(t, TIRA.aviso) end
function Reglas.tiraRuta(t, rt) t.rt = trunc(rt) % 3; return t.rt end
local function tiraMana(s, ef) local b = s.tira.bi; if T(b) and s.bich[b] and BICHI[b].ef == ef then return 1 + 0.06 * s.bich[b] end return 1 end
local function tiraDia(s, now) local d = Reglas.today(now); if s.tira.dia ~= d then s.tira.dia = d; s.tira.n = 0; s.tira.kn = 0 end end
function Reglas.tiraCobra(s, now)
	tiraDia(s, now)
	local t = s.tira; local P, tot = math.max(Reglas.poder(s), 50), t.q[1] + t.q[2] + t.q[3] + t.j
	if tot == 0 then return nil end
	local fr = math.min(tot, math.max(0, TIRA.fresca - t.n)); local k = (fr + (tot - fr) * TIRA.resto) / tot
	local uo, ug = Reglas.prod(s) * 1.5 + 2 + math.sqrt(P) * 0.25, 0.05 * (1 + math.sqrt(P) / 4) * Reglas.mLeg(s)
	local g = (t.q[1] + t.j * 2) * ug * k
	local o = math.floor((t.q[2] + t.q[1] * 0.2 + t.q[3] * 0.2 + t.j * 4) * uo * k * tiraMana(s, "oro"))
	t.fc += (t.q[3] * 0.12 + t.j * 0.5) * k * tiraMana(s, "chi"); local ch = math.floor(t.fc); t.fc -= ch
	s.stats.fue += g * 0.4; s.stats.tec += g * 0.3; s.stats.esp += g * 0.3; Reglas.addOro(s, o); s.chispas += ch
	t.n += tot; s.cnt.tira += tot; local r = { v = tot, j = t.j, g = g, o = o, ch = ch }; t.q = { 0, 0, 0 }; t.j = 0; return r
end
function Reglas.tiraCofre(s, now, R)
	tiraDia(s, now)
	local t = s.tira; if t.k < 1 then return nil end
	t.k -= 1; t.kn += 1
	local ll = t.kn <= TIRA.cofDia; local L = Reglas.chestLoot(s, R, 0)
	local o = round(L.o * (ll and 0.6 or 0.15) * tiraMana(s, "oro")); local ch, b = 0, nil
	if ll and R() < 0.5 then ch = 1 end
	if ll and R() < 0.09 * tiraMana(s, "cof") then b = Reglas.bichoSaca(s, R, 0) end
	Reglas.addOro(s, o); s.chispas += ch; return { o = o, ch = ch, b = b }
end
function Reglas.cleanTira(o, s)
	local t = Reglas.tiraNueva(); if type(o) ~= "table" then return t end
	local function ent(v, a, b) return isNum(v) and math.floor(v) == v and v >= a and v <= b end
	if ent(o.p, 1, 1e8) then t.p = o.p end; if ent(o.g, 0, Reglas.tiraVida(t.p) - 1) then t.g = o.g end; if ent(o.c, 0, 1e9) then t.c = o.c end
	if ent(o.rt, 0, 2) then t.rt = o.rt end; if ent(o.r, 0, TIRA.ritmo) then t.r = o.r end
	if type(o.q) == "table" then for i = 1, 3 do if ent(o.q[i], 0, 40000) then t.q[i] = o.q[i] end end end
	if ent(o.j, 0, 4000) then t.j = o.j end; if ent(o.k, 0, TIRA.cofMax) then t.k = o.k end; if ent(o.n, 0, 1e6) then t.n = o.n end; if ent(o.kn, 0, 1e6) then t.kn = o.kn end
	if isNum(o.fc) and o.fc >= 0 and o.fc < 1 then t.fc = o.fc end
	if type(o.dia) == "string" and (string.match(o.dia, "^%d%d%d%d%-%d%d?%-%d%d?$")) then t.dia = o.dia end
	if type(o.bi) == "string" and BICHI[o.bi] and s.bich[o.bi] then t.bi = o.bi; t.e = BICHI[o.bi].ef == "gol" and 1 + s.bich[o.bi] or 0 end
	return t
end

return Reglas
