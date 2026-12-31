--!nonstrict
--[[
	Núcleo de las pruebas de reglas: compara Reglas (Luau) contra los casos de oro (Golden, calculados con JS).
	Lo usan Pruebas.server.luau (en Studio) y roblox/tests/run.luau (luau en la terminal).
	Devuelve: okN, failN, lista de fallas.
]]
return function(Reglas, G)
	local okN, failN, fallas = 0, 0, {}
	local function near(a, b) return a == b or math.abs(a - b) <= 1e-9 * math.max(1, math.abs(a), math.abs(b)) end
	local function deep(a, b, path)
		if type(b) == "number" then if type(a) == "number" and near(a, b) then return true end return false, path .. " (" .. tostring(a) .. " ≠ " .. tostring(b) .. ")" end
		if type(b) ~= "table" then if a == b then return true end return false, path .. " (" .. tostring(a) .. " ≠ " .. tostring(b) .. ")" end
		if type(a) ~= "table" then return false, path .. " (no es tabla: " .. tostring(a) .. ")" end
		for k, v in pairs(b) do local ok, p = deep(a[k], v, path .. "." .. tostring(k)); if not ok then return false, p end end
		for k, v in pairs(a) do
			if b[k] == nil and not (type(v) == "table" and next(v) == nil) then return false, path .. "." .. tostring(k) .. " sobra (" .. tostring(v) .. ")" end
		end
		return true
	end
	local function check(nombre, actual, esperado)
		local ok, p = deep(actual, esperado, nombre)
		if ok then okN += 1 else failN += 1; if #fallas < 40 then table.insert(fallas, p) end end
	end
	local function snap(s)
		local o = Reglas.deepcopy(s)
		o.bots = nil; o.look = nil; o.cfg = nil; o.tips = nil
		if o.pend then o.pend.t = nil end
		for _, t in ipairs(o.tours or {}) do t.d = nil end
		local sum = 0; for _, b in ipairs(s.bots) do sum += b.p end
		o.botsP = sum
		o.bots3 = {}
		for i = 1, 3 do local b = s.bots[i]; o.bots3[i] = b.n .. "|" .. b.el .. "|" .. tostring(b.h) end
		return o
	end

	-- 1) generador aleatorio idéntico
	for _, c in ipairs(G.rng) do
		local R = Reglas.mulberry(c.seed); local v = {}
		for i = 1, #c.v do v[i] = R() end
		check("rng " .. c.seed, v, c.v)
	end
	-- 2) funciones puras
	for _, c in ipairs(G.fn) do
		local r
		if c.f == "eventOfId" then r = Reglas.eventOf(c.a[1]).id
		elseif c.f == "fishSeq" then local R = Reglas.mulberry(c.a[1]); r = {}; for i = 1, 25 do r[i] = Reglas.fishRoll(R, c.a[2]) end
		elseif c.f == "botNames" then local R, used = Reglas.mulberry(c.a[1]), {}; r = {}; for i = 1, 12 do r[i] = Reglas.botName(R, used) end
		else r = Reglas[c.f](table.unpack(c.a)) end
		check("fn " .. c.f .. "(" .. tostring(c.a[1]) .. ")", r, c.r)
	end
	-- 3) escenarios de juego
	for _, sc in ipairs(G.sc) do
		local s = Reglas.newState({ name = sc.name or ("Prueba " .. sc.origin), origin = sc.origin, seed = sc.seed, el = sc.el, now = sc.now, skin = 2, shirt = 3, hair = 1 })
		check(sc.origin .. " inicio", snap(s), sc.init)
		for k, op in ipairs(sc.ops) do
			local f, a, r = op.f, op.a or {}, nil
			if f == "setStory" then s.story.i = a[1]; s.ending = a[2]; r = Reglas.stepDialog(s, "d")
			elseif f == "setCnt" then for k2, v2 in pairs(a[1]) do s.cnt[k2] = v2 end
			elseif f == "cheat" then local c = a[1]; s.oro += c.oro; s.gemas += c.gemas; s.chispas += c.chispas; s.stats.fue += c.fue
			elseif f == "makeFieldLg" then local fld = Reglas.makeField(s, Reglas.mulberry(a[1]), a[2]); r = { fld[1], fld[2], fld[3] }
			elseif f == "tourneySim" then r = Reglas.tourneySim(s, Reglas.mulberry(a[1]), a[2], a[3])
			elseif f == "chestLoot" then r = Reglas.chestLoot(s, Reglas.mulberry(a[1]), a[2])
			elseif f == "fishRoll" then r = Reglas.fishRoll(Reglas.mulberry(a[1]), a[2])
			elseif f == "killReward" then r = Reglas.killReward(s, a[1], a[2], Reglas.mulberry(a[3]))
			elseif f == "bichoSaca" then r = Reglas.bichoSaca(s, Reglas.mulberry(a[1]), a[2])
			elseif f == "semPlanta" then r = Reglas.semPlanta(s, a[1], Reglas.mulberry(a[2]))
			elseif f == "tiraCofre" then r = Reglas.tiraCofre(s, a[1], Reglas.mulberry(a[2]))
			elseif f == "tiraRuta" or f == "tiraPasa" or f == "tiraToque" or f == "tiraAviso" then r = Reglas[f](s.tira, table.unpack(a))
			elseif f == "advance" then r = Reglas.advance(s).id
			elseif f == "makeField" then
				local fld = Reglas.makeField(s, Reglas.mulberry(a[1]))
				local ord = Reglas.nightOrder(fld, math.max(Reglas.poder(s), Reglas.D.TOUR.req), Reglas.mulberry(a[1] + 1))
				r = { first = { fld[1], fld[2], fld[3], fld[4] }, n = #fld, ord = {} }
				for i = 1, 12 do r.ord[i] = ord[i] end
			elseif f == "board" then
				local b = Reglas.board(s); local me = -1
				for i, z in ipairs(b) do if z.me == 1 then me = i - 1 end end
				r = { b[1].n, b[2].n, b[3].n, #b, me }
			elseif f == "migrate" then
				local s2 = Reglas.migrate(Reglas.deepcopy(s))
				local okm, pm = false, "nil"
				if s2 then okm, pm = deep(s2, s, "migrate") end
				r = okm and 1 or 0
				if not okm and #fallas < 40 then table.insert(fallas, "detalle " .. tostring(pm)) end
			else r = Reglas[f](s, table.unpack(a)) end
			local tag = sc.origin .. " op" .. k .. " " .. f
			if op.r ~= nil or r ~= nil then check(tag .. " → retorno", r, op.r) end
			check(tag .. " → poder", Reglas.poder(s), op.p)
			check(tag .. " → validar", #Reglas.validate(s), op.v)
			if op.s then check(tag .. " → estado", snap(s), op.s) end
		end
	end
	-- seguridad: una partida corrupta o manipulada se repara igual que en JS
	do
		local e = Reglas.newState({ name = "Ana", seed = 11 })
		local nb3 = e.bots[1].n
		e.origin = "nada"; e.zone = "x"; e.look = { skin = 999, shirt = -5, hair = "x" }
		e.bots[4].n = "<img src=x onerror=alert(1)>"; e.bots[5] = { n = "Ok_1", p = "mucho", el = "fuego", h = 2 }
		e.title = "<script>"; e.ending = "hack"; e.daily = { day = "2026-01-01", q = { { k = "kill", n = 15, p = 0, done = 0, t = "<b>" } } }
		e.tours = { { d = 1, r = 5, pct = 10, lost = 1, p0 = 1, lg = "zzz" }, "basura" }; e.pend = { r = "x" }
		e.clan = { id = "nope", since = -9, week = 0, pts = 0 / 0, last = { w = "<i>" } }; e.oro = -1e9; e.stats.fue = -5; e.cfg.dif = 99
		e.friends = { { bi = 3.5, af = 1 }, { bi = 2, af = 1e9 } }
		local m = Reglas.migrate(e)
		check("hostil → válida", m and #Reglas.validate(m), 0)
		check("hostil → origen", m.origin, "discipulo"); check("hostil → zona", m.zone, "plaza")
		check("hostil → look", { m.look.skin, m.look.shirt, m.look.hair }, { #Reglas.D.LOOK.skin - 1, 0, 0 })
		local botsOk = true
		for _, b in ipairs(m.bots) do if not string.match(b.n, "^[%w_]+$") or not table.find(Reglas.D.ELK5, b.el) or type(b.p) ~= "number" then botsOk = false end end
		check("hostil → bots seguros", botsOk, true); check("hostil → bot válido se conserva", m.bots[1].n, nb3)
		check("hostil → título", m.title, ""); check("hostil → final", m.ending, "")
		check("hostil → diaria", { #m.daily.q, m.daily.q[1].t }, { 1, "Derrota 15 enemigos" })
		check("hostil → torneos", { #m.tours, m.tours[1].lg == nil }, { 1, true }); check("hostil → pend", m.pend == nil, true)
		check("hostil → clan", { m.clan.id, m.clan.pts, m.clan.since, next(m.clan.last) == nil }, { "", 0, 0, true })
		check("hostil → números", { m.oro, m.stats.fue, m.cfg.dif }, { 0, 0, 2 })
		check("hostil → amigos", { #m.friends, m.friends[1].af }, { 1, 100 })
	end
	return okN, failN, fallas
end
