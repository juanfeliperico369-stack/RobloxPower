--!nonstrict
--[[
	MEDICIÓN (F4 · beta) con AnalyticsService de Roblox: sin datos personales, solo pasos del juego.
	- La retención D1 y D7 la calcula Roblox sola en el panel de Analytics del Creator Dashboard.
	- Embudo de bienvenida (una vez por jugador): 1 entró · 2 creó su personaje · 3 primera misión · 4 primera pelea ganada ·
	  5 primer torneo · 6 primera crónica cerrada. Muestra dónde se van los nuevos.
	- Eventos: «Mision» (índice de la historia), «Torneo» (puesto), «Cronica» (número), y la economía de gemas compradas.
	Todo con pcall: si la analítica falla, el juego sigue igual.
]]
local AS = game:GetService("AnalyticsService")
local Medicion = {}
local PASOS = { "Entró", "Creó su personaje", "Primera misión", "Primera pelea ganada", "Primer torneo", "Primera crónica cerrada" }
local hechos = {} -- [Player] = { [paso] = true } para no repetir en la sesión

function Medicion.paso(p, n)
	local h = hechos[p]; if not h then h = {}; hechos[p] = h end
	if h[n] then return end
	h[n] = true
	pcall(function() AS:LogOnboardingFunnelStepEvent(p, n, PASOS[n]) end)
end
function Medicion.evento(p, nombre, valor)
	pcall(function() AS:LogCustomEvent(p, nombre, valor or 1) end)
end
function Medicion.gemasCompradas(p, n, saldo, sku)
	pcall(function()
		AS:LogEconomyEvent(p, Enum.AnalyticsEconomyFlowType.Source, "Gemas", n, saldo, Enum.AnalyticsEconomyTransactionType.IAP.Name, sku)
	end)
end
function Medicion.salir(p) hechos[p] = nil end
return Medicion
