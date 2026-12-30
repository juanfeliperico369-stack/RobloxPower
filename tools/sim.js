// Simulador sin pantalla: pruebas unitarias de fórmulas + N partidas completas con jugadores-bot.
// Uso: node tools/sim.js [partidas=120] [minutos=180]
'use strict';
const C = require('../src/core.js');
const N = +process.argv[2] || 120, MIN = +process.argv[3] || 180;
let fails = 0; const fail = m => { fails++; if (fails < 40) console.error('✖', m); };
const eq = (a, b, m) => { if (a !== b) fail(m + ' → esperado ' + b + ', obtuvo ' + a); };
const ok = (c, m) => { if (!c) fail(m); };

/* ---------- 1. pruebas unitarias ---------- */
eq(C.lossPct(1), 0, 'puesto 1 pierde 0%'); eq(C.lossPct(2), 2, 'puesto 2 pierde 2%'); eq(C.lossPct(50), 50, 'puesto 50 pierde 50%'); eq(C.lossPct(100), 100, 'puesto 100 pierde 100%');
eq(C.aliveAt(0), 99, 'al inicio de la Noche hay 99 bots'); eq(C.aliveAt(C.TOUR.nightT), 31, 'al final de la Noche quedan 31 bots (+ jugador = 32)');
for (let r = 0; r < 5; r++) for (let f = 0; f <= 1; f += .1) { const k = C.rankLoss(r, f), R = [[17, 32], [9, 16], [5, 8], [3, 4], [2, 2]][r]; ok(k >= R[0] && k <= R[1], 'rankLoss fuera de rango r=' + r + ' f=' + f + ' → ' + k); }
eq(C.migrate(null), null, 'migrate(null)'); eq(C.migrate({ a: 1 }), null, 'migrate basura'); eq(C.deserialize('{roto'), null, 'deserialize roto');
eq(C.cleanName('  Nova<script>  '), 'Novascript', 'cleanName limpia'); eq(C.cleanName('idiota123'), '', 'cleanName filtra groserías');
['Sexto', 'Essex', 'Cálculo', 'Maricarmen', 'Vergara', 'Ashitaka', 'Diputada'].forEach(n => eq(C.cleanName(n), n, 'cleanName deja pasar ' + n)); ['sh1t', 'h i t l e r', 'Puta777', 'M13rda', 'SEX', 'el culo'].forEach(n => eq(C.cleanName(n), '', 'cleanName frena ' + n));
{
  const s = C.newState({ name: 'Test', origin: 'mercader', el: 'agua', seed: 9, now: 1e12 });
  eq(C.validate(s).length, 0, 'estado nuevo válido'); eq(s.zone, 'forja', 'mercader empieza en la Forja'); eq(C.eqB(s).el, 'agua', 'brazalete inicial');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { oro: 'x', stats: { fue: NaN, tec: 3, esp: 3 }, brz: [{ id: 7, el: 'zzz', t: 9 }] }))));
  ok(m && C.validate(m).length === 0, 'migrate repara estado corrupto: ' + (m && C.validate(m)));
  // primer torneo: tope del 25%
  s.stats = { fue: 100, tec: 100, esp: 100 }; const r1 = C.applyTour(s, 80); eq(r1.pct, 25, 'primer torneo tope 25%'); ok(Math.abs(C.base(s) - 225) < 1e-6, 'base tras -25%');
  const r2 = C.applyTour(s, 50); eq(r2.pct, 50, 'segundo torneo puesto 50 = 50%'); ok(Math.abs(C.base(s) - 112.5) < 1e-6, 'base tras -50%');
  ok(s.legado > 0, 'legado crece'); eq(s.brz.length, 1, 'el brazalete no se pierde');
  const b0 = C.base(s); C.applyTour(s, 1); ok(Math.abs(C.base(s) - b0) < 1e-9, 'campeón no pierde');
  const o0 = s.oro; s.last = 1e12; const off = C.offline(s, 1e12 + 30 * 3600e3); ok(off && off.capped, 'offline con tope'); ok(s.oro >= o0, 'offline no resta');
  s.daily.day = ''; C.dailyCheck(s, Date.now()); eq(s.daily.q.length, 3, '3 misiones diarias');
}
{ // afinidades: ciclo de 5 + sombra/luz, simétricas
  for (const a of C.CYCLE) { eq(C.afin(a, C.strongVs(a)), 1.25, a + ' fuerte'); eq(C.afin(C.strongVs(a), a), 0.8, a + ' débil inverso'); eq(C.afin(a, C.weakVs(a)), 0.8, a + ' débil'); eq(C.afin(a, a), 1, a + ' neutro'); }
  eq(C.afin('sombra', 'luz'), 1.25, 'sombra>luz'); eq(C.afin('luz', 'sombra'), 1.25, 'luz>sombra'); eq(C.afin('sombra', 'fuego'), 1, 'sombra neutra');
}
{ // clanes: unirse, espera de 24 h, bonus, cierre semanal (todos premiados)
  const T0 = Date.UTC(2026, 10, 5, 12), s = C.newState({ name: 'K', seed: 12, now: T0 });
  eq(C.clanJoin(s, 'nada', T0), false, 'clan inválido'); eq(C.clanJoin(s, 'llama', T0), true, 'unirse'); eq(C.clanJoin(s, 'marea', T0 + 36e5), 'espera', 'espera 24 h');
  eq(C.clanMul(s, 'fue'), 1.05, 'bonus llama fuerza'); eq(C.clanMul(s, 'esp'), 1, 'sin bonus ajeno');
  for (let i = 0; i < 210; i++) C.ev(s, 'kill', { type: 'eco' });
  ok(Math.abs(s.clan.pts - 210) < 1e-9, 'puntos de clan por enemigos'); eq(C.clanWeek(s, T0), null, 'misma semana sin cierre');
  const g0 = s.gemas, r = C.clanWeek(s, T0 + 7 * 864e5); ok(r && r.gems >= 25 && s.gemas - g0 === r.gems && r.pts === 210, 'cierre semanal premia: ' + JSON.stringify(r));
  eq(s.clan.pts, 0, 'puntos reinician'); eq(C.clanWeek(s, T0 + 7 * 864e5), null, 'cierre idempotente');
  eq(C.clanJoin(s, 'marea', T0 + 2 * 864e5), true, 'cambio tras 24 h'); const p0 = C.prod(s); s.tyc.pan = 3; ok(C.prod(s) > 0, 'producción con marea');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { clan: Object.assign({}, s.clan, { id: 'falso' }) })))); eq(m.clan.id, '', 'migrate limpia clan inválido');
  ['reyeco', 'alfa'].forEach(t => { const s2 = C.newState({ name: 'B', seed: 3 }), r2 = C.killReward(s2, t, 500, C.mulberry(1)); ok(r2 && r2.ch >= 3, 'jefe ' + t + ' suelta chispas'); });
}
{ // eventos semanales y logros
  const T0 = Date.UTC(2026, 10, 5, 12), seen = new Set();
  for (let w = 0; w < 8; w++) seen.add(C.eventOf(T0 + w * 7 * 864e5).id);
  eq(seen.size, C.EVENTS.length, 'los 4 eventos rotan'); eq(C.eventOf(T0).id, C.eventOf(T0 + 28 * 864e5).id, 'se repiten cada 4 semanas');
  const s = C.newState({ name: 'E', seed: 5 }); s.evt = ''; const g0 = C.trainGain(s, 'saco', 1); s.evt = 'dojo';
  ok(Math.abs(C.trainGain(s, 'saco', 1) / g0 - 1.25) < 1e-9, 'Semana del Dojo +25%'); s.evt = 'feria'; s.tyc.pan = 2; const p1 = C.prod(s); s.evt = ''; ok(Math.abs(p1 / C.prod(s) - 1.25) < 1e-9, 'Feria +25% oro');
  s.cnt.taps = 499; eq(C.achCheck(s).length, 0, 'sin logro antes de tiempo'); s.cnt.taps = 500; const gm = s.gemas;
  eq(C.achCheck(s).join(), 'golpes', 'logro al llegar'); ok(s.gemas - gm >= 5, 'gemas del logro'); eq(C.achCheck(s).length, 0, 'logro una sola vez');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { ach: { golpes: 1, falso: 1 }, evt: 'raro' })))); eq(Object.keys(m.ach).join() + '|' + m.evt, 'golpes|', 'migrate limpia logros y evento');
}
{ // pesca, cocina y diálogos del Acto IV según el final
  const R0 = C.mulberry(1), R1 = C.mulberry(1), rare = (R, q) => { let n = 0; for (let i = 0; i < 20000; i++) if (C.FISHI[C.fishRoll(R, q)].i >= 5) n++; return n / 20000; };
  const r0 = rare(R0, 0), r1 = rare(R1, 1); ok(r0 > .03 && r0 < .1 && r1 > r0 * 1.5, 'lanzamiento perfecto mejora raros: ' + r0.toFixed(3) + ' → ' + r1.toFixed(3));
  const s = C.newState({ name: 'P', seed: 6 }), o0 = s.oro; ok(C.fishCatch(s, 'koi') > 0 && s.fish.koi === 1 && s.oro > o0, 'pescar paga y colecciona'); eq(C.fishCatch(s, 'nada'), 0, 'pez inválido');
  s.en = 50; const g = C.cookRound(s, 3); ok(g > 0 && s.en === 58 && s.cnt.cook === 1, 'cocina da oro y energía'); eq(C.cookRound(s, 0), 0, 'ronda inválida');
  s.story.i = C.STI.d1; s.ending = 'compartir'; const dA = C.stepDialog(s, 'd'); s.ending = 'corona'; const dB = C.stepDialog(s, 'd');
  ok(dA && dB && dA[0][1] !== dB[0][1], 'el Acto IV cambia según el final'); s.ending = ''; ok(C.stepDialog(s, 'd').length > 0, 'diálogo con respaldo sin final');
}
{ // ligas, cerco, casa, mascotas, maestría y estilos
  const s = C.newState({ name: 'L', seed: 9 }); s.oro = 1e6;
  ok(C.leagueOpen(s, 'bronce') === false && !C.leagueOpen(s, 'plata'), 'ligas cerradas al inicio'); s.stats.fue = 9000; ok(C.leagueOpen(s, 'oro') && !C.leagueOpen(s, 'leyenda'), 'liga según poder');
  eq(C.aliveAt(85, 85), 31, 'Noche de Plata termina con 31'); eq(C.aliveAt2(0), 31, 'Cerco empieza con 31'); eq(C.aliveAt2(C.TOUR.cercoT), 15, 'Cerco termina con 15 (+ jugador = 16)');
  const a = C.newState({ name: 'A', seed: 9 }), b = C.newState({ name: 'A', seed: 9 }); a.stats.fue = b.stats.fue = 9000; a.cnt.tours = b.cnt.tours = 1;
  const ra = C.applyTour(a, 5, 'bronce'), rb = C.applyTour(b, 5, 'oro'); ok(rb.oro > ra.oro * 5 && rb.gem === ra.gem * 2 && ra.pct === rb.pct, 'la liga multiplica premios, no la pérdida'); eq(b.trof.oro, 5, 'trofeo por liga');
  C.applyTour(b, 1, 'oro'); eq(b.title, 'Campeón de Oro', 'título de liga'); C.applyTour(b, 1, 'bronce'); eq(b.title, 'Campeón de Oro', 'un título menor no pisa al mayor');
  const f1 = C.makeField(s, C.mulberry(5), 'bronce'), f2 = C.makeField(s, C.mulberry(5), 'leyenda'); ok(Math.abs(f2[0].p / f1[0].p - 1.3) < 1e-9, 'rivales más fuertes en ligas altas');
  const e0 = (() => { const q = C.newState({ name: 'E', seed: 1 }); q.en = 0; C.tick(q, 5); return q.en; })(), e1 = (() => { const q = C.newState({ name: 'E', seed: 1 }); q.oro = 1e5; C.furnBuy(q, 'cama'); C.furnBuy(q, 'sofa'); q.en = 0; C.tick(q, 5); return q.en; })();
  ok(Math.abs(e1 / e0 - 1.16) < 1e-9, 'el confort acelera la energía'); ok(!C.furnBuy(s, 'nada') && C.furnBuy(s, 'cama') && !C.furnBuy(s, 'cama'), 'muebles sin duplicar');
  eq(C.setPet(s, 'gato'), false, 'mascota bloqueada sin misión'); s.side.gato = { s: 2, n: 1 }; ok(C.setPet(s, 'gato') && s.pet === 'gato' && C.setPet(s, '') && s.pet === '', 'mascota ganada ayudando');
  const c0 = C.combat(s); ok(C.styleBuy(s, 'grulla') && C.combat(s).cd < c0.cd && !C.styleSet(s, 'dragon') && C.styleSet(s, ''), 'estilos'); C.styleBuy(s, 'tigre'); eq(C.combat(s).combo3, 2.2, 'Tigre ×2.2');
  const k0 = C.combat(s).skm; for (let i = 0; i < 15; i++) C.killReward(s, 'eco', 50, C.mulberry(i)); eq(C.mastLv(C.eqB(s).m), 1, 'maestría sube con derrotas'); ok(C.combat(s).skm > k0, 'la maestría mejora el poder especial');
  ok(C.setLook(s, 'shirt', 4) && s.look.shirt === 4 && !C.setLook(s, 'shirt', 1.5) && !C.setLook(s, 'zz', 0), 'armario valida');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { pet: 'zorro', style: 'dragon', trof: { oro: 3, x: 1 }, house: { f: { cama: 1, zz: 1 } } })))); ok(m.pet === '' && m.style === '' && Object.keys(m.trof).join() === 'oro' && Object.keys(m.house.f).join() === 'cama', 'migrate limpia v0.8');
}
{ // granja (tycoon) y bosque (supervivencia)
  const s = C.newState({ name: 'G', seed: 7 }); s.oro = 1e6;
  ok(C.farmBuy(s, 'plot') && s.farm.p.length === 2, 'comprar parcela'); ok(C.farmBuy(s, 'auto') && s.farm.auto === 1, 'contratar ayudante');
  const G = C.farmG(s), o0 = s.oro; eq(C.farmTick(s, G * 2.5), 4, 'ayudante cosecha 2 parcelas × 2 ciclos'); ok(s.oro > o0, 'cosecha automática paga');
  s.farm.auto = 0; s.farm.p = [1, .5]; const o1 = s.oro; ok(C.farmHarvest(s, 0) > 0 && s.oro > o1 && s.farm.p[0] === 0, 'cosecha manual'); eq(C.farmHarvest(s, 1), 0, 'no cosecha verde');
  s.en = 10; ok(C.farmWater(s, 1) && Math.abs(s.farm.p[1] - .65) < 1e-9 && s.en === 9, 'regar'); s.en = 0; eq(C.farmWater(s, 1), false, 'regar sin energía');
  for (let i = 0; i < 20; i++) C.farmBuy(s, 'plot'); eq(s.farm.p.length, 16, 'máximo 16 parcelas'); eq(C.farmCost(s, 'plot'), 0, 'sin costo al máximo');
  const L = C.chestLoot(s, C.mulberry(3), 2), L0 = C.chestLoot(s, C.mulberry(3), 0); ok(L.o > L0.o, 'cofres profundos valen más');
  const c0 = s.cnt.chest; ok(C.bankBag(s, { o: 10, ch: 1, gem: 0, n: 2 }) && s.cnt.chest === c0 + 2, 'cobrar bolsa'); eq(C.bankBag(s, { o: 0, ch: 0, gem: 0, n: 0 }), false, 'bolsa vacía');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { farm: { p: [2, -1, 'x'], lv: 99, auto: 9 } })))); ok(m.farm.p.join() === '1,0' && m.farm.lv === 15 && m.farm.auto === 4, 'migrate repara granja');
}
{ // fragmentos del Códice
  const s = C.newState({ name: 'F', seed: 8 }); const l0 = s.legado;
  C.FRAG.forEach((f, i) => eq(C.fragTake(s, f.id), i === C.FRAG.length - 1 ? 'all' : true, 'fragmento ' + f.id));
  eq(C.fragTake(s, 'f1'), false, 'fragmento no se repite'); eq(C.fragTake(s, 'zz'), false, 'fragmento inválido');
  eq(s.legado - l0, 270, 'legado del Códice'); eq(s.title, 'Guardián del Origen', 'título del Códice');
  const m = C.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { frag: { f1: 1, falso: 1 } })))); eq(Object.keys(m.frag).join(), 'f1', 'migrate limpia fragmentos');
}
{ // misiones secundarias y amigos
  const s = C.newState({ name: 'Q', origin: 'discipulo', seed: 4 }); s.story.i = C.STORY.length - 1;
  for (const q of C.SIDE) {
    const f = C.sideFor(s, q.who); ok(f && f.q.id === q.id && !f.st, 'secundaria disponible ' + q.id); C.sideAccept(s, q.id);
    if (q.o.k === 'giveCh') { s.chispas = q.o.n; ok(C.giveChispas(s, q.id), 'entregar chispas'); eq(s.chispas, 0, 'chispas descontadas'); }
    else for (let i = 0; i < q.o.n; i++) C.ev(s, q.o.k, { st: q.o.st, type: q.o.type, id: q.o.id, rank: 1 });
    ok(C.sideReady(s, q.id), 'secundaria lista ' + q.id); const g0 = s.gemas; ok(C.sideFinish(s, q.id), 'terminar ' + q.id); ok(s.gemas >= g0, 'recompensa');
    ok(!C.sideFinish(s, q.id), 'no se cobra dos veces ' + q.id);
  }
  ok(C.addFriend(s, 1) && C.addFriend(s, 2) && C.addFriend(s, 3) && !C.addFriend(s, 1), 'amigos sin duplicar');
  ok(C.setParty(s, 1, true) && C.setParty(s, 2, true) && !C.setParty(s, 3, true) && !C.setParty(s, 50, true), 'grupo máx 2 y solo amigos');
  const g1 = s.gemas; eq(C.friendXP(s, 1, 60), 6, 'regalo de amistad cada 25'); eq(s.gemas - g1, 6, 'gemas de amistad'); eq(C.validate(s).length, 0, 'estado con amigos válido');
}
{ // historia completa por evento, para cada origen
  for (const o of Object.keys(C.ORIG)) {
    const s = C.newState({ name: 'H', origin: o, seed: 3 }); let guard = 0;
    while (C.STORY[s.story.i].id !== 'ep' && guard++ < 200) {
      const ob = C.stepObj(s);
      if (ob.k === 'talk' || ob.k === 'give' || ob.k === 'boss') C.ev(s, ob.k, { who: C.who(s, ob.who) });
      else if (ob.k === 'train') for (let i = 0; i < ob.n; i++) C.ev(s, 'train', { st: ob.st });
      else if (ob.k === 'kill') for (let i = 0; i < ob.n; i++) C.ev(s, 'kill', { type: ob.type || 'eco' });
      else if (ob.k === 'build') C.ev(s, 'build', { n: 1 });
      else if (ob.k === 'oro') C.addOro(s, ob.n);
      else if (ob.k === 'power') s.stats.fue += ob.n;
      else if (ob.k === 'forge') C.ev(s, 'forge', { t: ob.t });
      else if (ob.k === 'tourney') C.ev(s, 'tourney', { rank: ob.r });
      else if (ob.k === 'fish') for (let i = 0; i < ob.n; i++) C.fishCatch(s, 'linterna');
      else if (ob.k === 'choice') { C.choose(s, 'compartir'); continue; }
      else if (ob.k === 'cron') for (let i = 0; i < ob.n; i++) C.ev(s, 'cron', { n: 1 });
      else if (ob.k === 'chest') C.ev(s, 'chest', { n: ob.n });
      else if (ob.k === 'nivel') while (s.niv.l < ob.n) C.xpAdd(s, 5000);
      ok(C.stepDone(s), 'paso ' + C.STORY[s.story.i].id + ' (' + o + ') no se completa con su evento');
      const dp = C.decPend(s); if (dp) { ok(C.decide(s, dp, 1) && !C.decide(s, dp, 0), 'decidir una sola vez ' + dp); }
      C.advance(s);
    }
    eq(Object.keys(s.dec).length, C.DECK.length, 'todas las decisiones (' + o + ')'); eq(C.novela(s).length, C.DECK.length + 2, 'novela completa');
    eq(C.STORY[s.story.i].id, 'ep', 'historia llega al epílogo (' + o + ')');
    ok(s.unlock.act2 && s.unlock.act3, 'desbloqueos de elementos');
  }
}

{ // la Ruta: 100 niveles, todo se gana jugando; el desbloqueo da todo sin tocar poder ni nivel
  const s = C.newState({ name: 'N', seed: 2 }); ok(!C.cosmOwned(s, 'g_cinta') && !C.visSet(s, 'gorro', 'g_cinta'), 'cosmético cerrado al inicio');
  while (s.niv.l < 3) C.xpAdd(s, 10); ok(C.visSet(s, 'gorro', 'g_cinta'), 'el nivel 3 da la Cinta'); eq(s.niv.v, 1, 'niveles por celebrar');
  C.xpAdd(s, 1e9); eq(s.niv.l, 100, 'tope 100'); eq(C.xpAdd(s, 5), 0, 'sin XP después del 100');
  C.TEMPS.forEach(t => ['rastro', 'aura', 'capa'].forEach(k => { s.cos[k + '_' + t.id] = 1; })); C.ACH.forEach(a => { s.ach[a.id] = 1; }); ['aura', 'capa', 'capa_tinta', 'rastro_tinta'].forEach(k => { s.cos[k] = 1; });
  C.COSM.forEach(c => { ok(C.cosmOwned(s, c.id), 'se gana jugando: ' + c.id); ok(c.lv || c.g || c.ach || c.t, 'tiene forma de ganarse: ' + c.id); });
  for (let l = 2; l <= 100; l++) { const p = C.nivPrem(l); ok(p.oro > 0 && (p.cos || p.gemas), 'premio del nivel ' + l); }
  const u = C.newState({ name: 'U', seed: 2 }), p0 = C.poder(u); C.unlockAll(u); ok(C.poder(u) === p0 && u.niv.l === 1, 'el desbloqueo no regala poder ni nivel'); ok(C.COSM.every(c => C.cosmOwned(u, c.id)), 'desbloqueo: todos los cosméticos'); ok(C.leagueOpen(u, 'leyenda') && C.forgeNew(u, 'sombra') === 'ok' && u.oro >= 0, 'desbloqueo: ligas y elementos');
  let g = 0; while (C.STORY[u.story.i].id !== 'ep' && g++ < 99) { if (C.skipStep(u)) continue; const id = C.STORY[u.story.i].id; if (id === 'c6') C.choose(u, 'corona'); else { ok(C.DEC[id], 'solo se detiene en decisiones'); u.dec[id] = 0; } } eq(C.STORY[u.story.i].id, 'ep', 'saltar la historia');
  const old = JSON.parse(C.serialize(C.newState({ name: 'V', seed: 2 }))); delete old.niv; delete old.dec; delete old.tod; old.story.i = 20; old.cnt.kills = 900; const m = C.migrate(old); ok(m.niv.l > 10 && m.niv.v === m.niv.l, 'partida vieja recibe su nivel: ' + m.niv.l);
  const bad = JSON.parse(C.serialize(s)); bad.niv = { l: 9e9, x: 'z' }; bad.dec = { p2: 77, a4: 1, __x: 1 }; bad.vis.gorro = 'capa'; const b = C.migrate(bad); ok(b.niv.l >= 1 && b.niv.l <= 100 && b.dec.a4 === 1 && b.dec.p2 === undefined && b.vis.gorro === '', 'Ruta y decisiones saneadas');
}

/* ---------- 1b. seguridad: partidas importadas hostiles ---------- */
{
  const base = JSON.parse(C.serialize(C.newState({ name: 'Ana', seed: 11 })));
  const evil = JSON.parse(JSON.stringify(base));
  evil.origin = 'toString'; evil.zone = 'constructor'; evil.look = { skin: 999, shirt: -5, hair: 'x' };
  evil.bots[3].n = '<img src=x onerror=alert(1)>'; evil.bots[4] = { n: 'Ok_1', p: 'mucho', el: 'fuego', h: 2 }; evil.bots[5].el = 'hasOwnProperty';
  evil.title = '<script>alert(1)</script>'; evil.ending = 'hack'; evil.daily = { day: '2026-01-01', q: [{ k: 'kill', n: 15, p: 0, done: 0, t: '<b onmouseover=x>' }] };
  evil.tours = [{ d: 1, r: 5, pct: 10, lost: 1, p0: 1, lg: '__proto__' }, 'basura']; evil.pend = { r: 'x' };
  evil.clan = { id: 'valueOf', since: -9, week: 0, pts: NaN, last: { w: '<i>' } }; evil.oro = -1e9; evil.stats.fue = -5; evil.cfg.dif = 99;
  evil.friends = [{ bi: 3.5, af: 1 }, { bi: 2, af: 1e9 }]; evil.side = { gato: { s: 7, n: 1 }, toString: { s: 1, n: 0 } };
  const txt = C.serialize(evil).replace('{', '{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":2}},');
  const m = C.deserialize(txt);
  ok(m && C.validate(m).length === 0, 'partida hostil se repara: ' + (m && C.validate(m)));
  ok(({}).polluted === undefined && Object.prototype.polluted === undefined, 'sin contaminación de prototipos');
  eq(m.origin, 'discipulo', 'origen inválido → discípulo'); eq(m.zone, 'plaza', 'zona inválida → plaza');
  ok(m.look.skin === C.LOOK.skin.length - 1 && m.look.shirt === 0 && m.look.hair === 0, 'apariencia acotada');
  ok(m.bots.every(b => /^[A-Za-z0-9_]{1,24}$/.test(b.n) && C.ELK5.indexOf(b.el) >= 0 && isFinite(b.p)), 'nombres y datos de bots seguros');
  eq(m.bots[0].n, base.bots[0].n, 'bots válidos se conservan'); eq(m.title, '', 'título fuera de lista → vacío'); eq(m.ending, '', 'final inválido');
  ok(m.daily.q.length === 1 && m.daily.q[0].t === 'Derrota 15 enemigos', 'texto de misión diaria regenerado');
  ok(m.tours.length === 1 && !('lg' in m.tours[0]), 'historial de torneos filtrado'); eq(m.pend, null, 'torneo pendiente inválido');
  ok(m.clan.id === '' && m.clan.pts === 0 && m.clan.since === 0 && Object.keys(m.clan.last).length === 0, 'clan saneado');
  ok(m.oro === 0 && m.stats.fue === 0 && m.cfg.dif === 2, 'números acotados');
  ok(m.friends.length === 1 && m.friends[0].af === 100, 'amigos saneados'); ok(!m.side.gato && !Object.prototype.hasOwnProperty.call(m.side, 'toString'), 'secundarias saneadas');
  eq(C.deserialize('[1,2]'), null, 'arreglo no es partida'); eq(C.deserialize('{"name":"x"}'), null, 'sin stats no es partida'); eq(C.deserialize('no json'), null, 'texto inválido');
  let deep = {}; const root = deep; for (let i = 0; i < 5000; i++) { deep.a = {}; deep = deep.a; } root.name = 'Deep'; root.stats = { fue: 1, tec: 1, esp: 1 };
  ok(C.migrate(root) && true, 'anidación profunda no rompe');
  const big = JSON.parse(JSON.stringify(base)); big.tips = {}; for (let i = 0; i < 5000; i++) big.tips['t' + i] = 1; ok(Object.keys(C.migrate(big).tips).length <= 400, 'mapas acotados');
  const rt = C.newState({ name: 'Rt', seed: 4 }); rt.cfg.dif = 0; eq(C.serialize(C.migrate(JSON.parse(C.serialize(rt)))), C.serialize(rt), 'ida y vuelta exacta con dificultad');
}

/* ---------- 2. partidas simuladas ---------- */
const pk3 = R => ['llama', 'viento', 'marea'][Math.floor(R() * 3)];
function fight(s, ring, R, sk) {
  const types = [['eco', 'lobo'], ['lobo', 'bandido'], ['bandido', 'rival']][ring], type = types[R() < .6 ? 0 : 1];
  const eP = C.ringPower(s, ring) * (0.9 + R() * .2), e = C.foeStats(type, eP), cs = C.combat(s), F = C.FOES[type];
  const fe = C.FOE_EL[type] || C.ELK5[Math.floor(R() * 5)], me = C.eqB(s).el;
  const dps = cs.atk * (1 + cs.crit * .8) / cs.cd * (0.55 + sk * .4) * C.afin(me, fe), ttk = e.hp / dps + 1.5;
  const taken = e.dmg / (F.cd + F.wind) * (0.75 - sk * .5) * ttk * C.afin(fe, me);
  return { type, eP, ttk, taken: taken * (1 - cs.def), max: cs.maxHp };
}
const tourney = C.tourneySim; // la misma regla que usa el torneo rápido de Roblox
const stats = { lg: {}, ach: 0, side: 0, friends: 0, p120: [], p600: [], act2: [], act3: [], fin: [], story: [], tours: 0, deaths: 0, minRank: 100, ending: 0, maxP: 0 };
const t0 = Date.now(); let reloj = 0;
for (let g = 0; g < N; g++) {
  const R = C.mulberry(1000 + g), origin = Object.keys(C.ORIG)[g % 3], el = C.ELK5[g % 5];
  const s = C.newState({ name: 'Bot' + g, origin, el, seed: 77 + g, now: 1e12 });
  const sk = 0.2 + R() * 0.7, prefer = ['train', 'farm', 'tyc'][Math.floor(R() * 3)];
  let hp = C.combat(s).maxHp, lastStory = 0, act = '', actT = 0;
  const flags = {}, mark = (arr, cond, key) => { if (cond && !flags[key]) { flags[key] = 1; arr.push(reloj / 60); } };
  for (let sec = 0; sec < MIN * 60;) { reloj = sec;
    // decidir actividad cada 60 s
    if (sec >= actT) {
      const ob = C.stepObj(s), w = { train: 1, farm: 1, tyc: 1 }; w[prefer] += 1.5;
      if (ob.k === 'train') w.train += 3; if (ob.k === 'kill') w.farm += 3; if (ob.k === 'oro' || ob.k === 'build') w.tyc += 3;
      const tot = w.train + w.farm + w.tyc, r = R() * tot; act = r < w.train ? 'train' : r < w.train + w.farm ? 'farm' : 'tyc'; actT = sec + 60;
      // gastos inteligentes
      for (let k = 0; k < 6; k++) { const ids = C.BLD.filter(d => C.bUnlocked(s, d.id)).map(d => d.id).sort((a, b) => C.bCost(a, s.tyc[a]) - C.bCost(b, s.tyc[b])); if (!C.buyB(s, ids[0])) break; }
      if (R() < .5) C.buyGear(s, ['fue', 'tec', 'esp'][Math.floor(R() * 3)]);
      if (s.oro > C.elixCost(s.elix) * 3) C.buyElix(s, ['fue', 'tec', 'esp'][Math.floor(R() * 3)]);
      const b = C.eqB(s); if (b.t < 3 && s.oro > C.FORGE[b.t + 1].o * 1.5) C.forgeUp(s, b.id);
      if (s.gemas >= 150 && R() < .2) C.shopBuy(s, 'plata', C.eqB(s).el);
      s.daily.q.forEach((q, i) => C.dailyClaim(s, i));
      // historia: hablar / dar / decidir
      if (ob.k === 'talk' || ob.k === 'boss') C.ev(s, ob.k === 'boss' ? 'boss' : 'talk', { who: C.who(s, ob.who) });
      if (ob.k === 'give' && s.oro >= ob.oro) { s.oro -= ob.oro; C.ev(s, 'give', { who: C.who(s, ob.who) }); }
      if (ob.k === 'choice') C.choose(s, R() < .7 ? 'compartir' : 'corona');
      C.cronNew(s); if (C.cronDone(s)) { if (s.cron.cur.c < 2) C.cronStep(s); else { const n0 = s.cron.n; C.cronFinish(s, s.cron.n % 2); ok(s.cron.n === n0 + 1, 'crónica escrita'); } }
      { const cu = s.cron.cur, co = cu && C.cronObj(s); if (co && R() < .5) { if (co.k === 'visit') C.ev(s, 'visit', { z: co.z }); else if (co.k === 'kill') C.ev(s, 'kill', { type: co.type || 'eco' }); } }
      for (const w of Object.keys(C.NPC)) { const f = C.sideFor(s, w); if (!f) continue; if (!f.st) C.sideAccept(s, f.q.id); else { if (f.q.o.k === 'giveCh') C.giveChispas(s, f.q.id); C.sideFinish(s, f.q.id); } }
      if (!s.clan.id && R() < .3) C.clanJoin(s, pk3(R), 1e12 + sec * 1000); C.eventSync(s, 1e12 + sec * 1000 * 300); C.achCheck(s); if (sec % 3600 < 60) C.clanWeek(s, 1e12 + sec * 1000 * 400);
      if (R() < .1) { const bi = Math.floor(R() * 99); if (C.addFriend(s, bi) && s.party.length < 2) C.setParty(s, bi, true); }
      /* antes del torneo: si no, con la misión de torneo activa la historia no avanzaba nunca (fallo del simulador hasta 1.2.2) */
      while (C.stepDone(s)) { const dp = C.decPend(s); if (dp) C.decide(s, dp, Math.floor(R() * 3)); C.advance(s); }
      if (C.poder(s) >= C.TOUR.req && (ob.k === 'tourney' || R() < .08)) {
        const open = C.LEAGUES.filter(L => C.leagueOpen(s, L.id)), lg = open[Math.floor(R() * open.length)].id;
        const rk = tourney(s, R, sk, lg), res = C.applyTour(s, rk, lg); stats.tours++; stats.minRank = Math.min(stats.minRank, rk); stats.lg[lg] = (stats.lg[lg] || 0) + 1;
        ok(res.pct === (res.first ? Math.min(25, C.lossPct(rk)) : C.lossPct(rk)), 'pérdida inconsistente en torneo');
        if (C.palco(s, rk) && R() < .5 + sk * .4) C.ev(s, 'boss', { who: C.stepObj(s).who });
        sec += 420; C.tick(s, 420); continue;
      }
      { // quien juega va a lo que pide la misión: jefes, cofres y crónicas (el tiempo se descuenta igual)
        const go = o => { if (!o) return; if (o.k === 'kill' && C.FOES[o.type] && C.FOES[o.type].boss) { const rg = { reyeco: 0, alfa: 1, golem: 2 }[o.type]; if (C.poder(s) < [0, 110, 450][rg]) return; if (R() < .35 + sk * .5) C.killReward(s, o.type, C.ringPower(s, rg) * 1.15, R); sec += 60; C.tick(s, 60); }
          else if (o.k === 'chest') { C.ev(s, 'chest', {}); sec += 60; C.tick(s, 60); } };
        go(ob); const c3 = s.cron.cur && C.cronObj(s); if (c3 && (ob.k === 'cron' || R() < .3) && c3.k !== 'tourney') { for (let i = 0; i < 4; i++) { C.ev(s, c3.k, { st: c3.st, type: c3.type || 'eco', z: c3.z, n: 1 }); sec += 10; C.tick(s, 10); } }
      }
    }
    // actividad de 1 bloque (≈ 4 s)
    const dt = 4;
    if (act === 'train') {
      const k = ['saco', 'kata', 'medita'][Math.floor(R() * 3)];
      if (k === 'saco') for (let i = 0; i < 16; i++) { const q = R() < sk ? 1.25 : R() < .7 ? 1 : .6; if (C.train(s, 'saco', q) < 0) { C.train(s, 'medita', .8); if (s.tyc.pan) C.eat(s); break; } }
      else if (k === 'kata') for (let i = 0; i < 3; i++) { const q = R() < sk ? 1.25 : R() < .6 ? .6 : 0; if (C.train(s, 'kata', q) < 0) break; if (q > 1) C.ev(s, 'perf', { st: 'tec' }); }
      else if (R() < .5) { const q = R() < sk ? 1.25 : .8; C.train(s, 'medita', q); if (q > 1) C.ev(s, 'perf', { st: 'esp' }); }
    } else if (act === 'farm') {
      const P = C.poder(s), ring = P >= 450 && R() < .5 ? 2 : P >= 110 ? (R() < .7 ? 1 : 0) : 0, f = fight(s, ring, R, sk);
      hp -= f.taken; if (hp <= 0) { s.cnt.deaths++; stats.deaths++; s.oro -= Math.floor(s.oro * .05); hp = f.max; sec += 10; }
      else { C.killReward(s, f.type, f.eP, R); if (ring === 2 && R() < .03 * sk) C.killReward(s, 'golem', C.ringPower(s, 2) * 1.1, R); if (R() < .02 * sk) C.killReward(s, ring ? 'alfa' : 'reyeco', C.ringPower(s, ring) * 1.15, R); }
      hp = Math.min(f.max, hp + f.max * .012 * 3 * f.ttk);
      sec += Math.max(0, f.ttk - dt);
    } else { for (let i = 0; i < 12; i++) { C.tapOro(s); C.ev(s, 'anvil', {}); } if (s.story.i >= C.STI.a1 && R() < .05) C.ev(s, 'find', { id: 'gato' }); if (R() < .3) C.fishCatch(s, C.fishRoll(R, sk)); if (R() < .2) C.cookRound(s, 1 + Math.floor(R() * 5));
      if (R() < .08) C.furnBuy(s, C.FURN[Math.floor(R() * C.FURN.length)].id); if (R() < .05) C.styleBuy(s, ['tigre', 'grulla', 'dragon'][Math.floor(R() * 3)]); if (R() < .02) C.setPet(s, C.PETS[Math.floor(R() * 3)].id);
      for (const k of ['plot', 'lv', 'auto']) if (R() < .1) C.farmBuy(s, k); s.farm.p.forEach((x, i) => { if (x >= 1) C.farmHarvest(s, i); else if (R() < .3) C.farmWater(s, i); });
      if (R() < .05) { const bag = { o: 0, ch: 0, gem: 0, n: 0 }; const n = 1 + Math.floor(R() * 4); for (let i = 0; i < n; i++) { const L = C.chestLoot(s, R, Math.min(2, i)); bag.o += L.o; bag.ch += L.ch; bag.gem += L.gem; bag.n++; } if (R() < .4 + sk * .5) C.bankBag(s, bag); } }
    C.tick(s, dt); sec += dt;
    if (s.story.i < lastStory) fail('la historia retrocedió en partida ' + g); lastStory = s.story.i;
    if (sec % 600 < dt) { // cada 10 min: validar y guardar/cargar
      const v = C.validate(s); if (v.length) fail('partida ' + g + ' inválida: ' + v.join('; '));
      const s2 = C.deserialize(C.serialize(s)); if (!s2 || C.serialize(s2) !== C.serialize(s)) fail('guardar/cargar no es idéntico en partida ' + g + (s2 ? ': ' + Object.keys(s).filter(k => JSON.stringify(s[k]) !== JSON.stringify(s2[k])).join(',') : ''));
    }
    for (const L of [10, 20, 40, 60, 80, 100]) { stats['n' + L] = stats['n' + L] || []; mark(stats['n' + L], s.niv.l >= L, 'n' + L); }
    stats.paso = stats.paso || {}; C.STORY.forEach((q, i) => mark(stats.paso[q.id] = stats.paso[q.id] || [], s.story.i > i, 'm' + i));
    mark(stats.p120, C.poder(s) >= 120, 'a'); mark(stats.p600, C.poder(s) >= 600, 'b');
    mark(stats.act2, C.STORY[s.story.i].act >= 2, 'c'); mark(stats.act3, C.STORY[s.story.i].act >= 3, 'd'); mark(stats.fin, C.STORY[s.story.i].id === 'ep', 'e');
  }
  stats.ach += Object.keys(s.ach).length;
  stats.side += Object.values(s.side).filter(x => x.s === 2).length; stats.friends += s.friends.length; stats.cron = (stats.cron || 0) + s.cron.n;
  stats.story.push(s.story.i); stats.maxP = Math.max(stats.maxP, C.poder(s)); if (s.ending) stats.ending++;
  const v = C.validate(s); if (v.length) fail('partida ' + g + ' final inválida: ' + v.join('; '));
}
const med = a => { if (!a.length) return '—'; const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1].toFixed(1) + ' min (' + a.length + '/' + N + ')'; };
console.log('──────── SIMULACIÓN · ' + N + ' partidas × ' + MIN + ' min de juego · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s ────────');
console.log('Mediana hasta Poder 120 (torneo):', med(stats.p120));
console.log('Mediana hasta Poder 600 (Guerrero):', med(stats.p600));
console.log('Mediana hasta Acto II:', med(stats.act2), '· Acto III:', med(stats.act3), '· Epílogo:', med(stats.fin));
console.log('Torneos jugados:', stats.tours, '· mejor puesto:', stats.minRank, '· KOs en Tierras:', stats.deaths, '· finales elegidos:', stats.ending, '· poder máx:', C.fmt(stats.maxP));
console.log('Mediana hasta nivel:', [10, 20, 40, 60, 80, 100].map(L => L + ' → ' + med(stats['n' + L])).join(' · '));
console.log('Torneos por liga:', JSON.stringify(stats.lg));
console.log('Logros (media):', (stats.ach / N).toFixed(1), 'de', C.ACH.length);
console.log('Secundarias completadas (media):', (stats.side / N).toFixed(1), 'de', C.SIDE.length, '· amigos (media):', (stats.friends / N).toFixed(1));
console.log('Crónicas del Valle (capítulos de media):', ((stats.cron || 0) / N).toFixed(1));
console.log('Misión media alcanzada:', (stats.story.reduce((a, b) => a + b, 0) / N).toFixed(1), 'de', C.STORY.length);
console.log('Mediana en que se termina cada misión:', C.STORY.slice(9).map(q => q.id + ' ' + med(stats.paso[q.id] || [])).join(' · '));
// equilibrio: el primer torneo debe llegar entre 3 y 25 minutos de juego
const m120 = stats.p120.slice().sort((a, b) => a - b)[stats.p120.length >> 1];
ok(stats.p120.length >= N * .95, 'menos del 95% llega a 120 de poder');
ok(m120 > 3 && m120 < 25, 'ritmo del primer torneo fuera de rango (' + m120 + ' min)');
if (MIN >= 600) ok(stats.fin.length >= N * .85, 'la historia no se puede terminar: solo ' + stats.fin.length + ' de ' + N + ' llegan al Epílogo en ' + MIN + ' min');
console.log(fails ? 'SIM: ' + fails + ' FALLO(S)' : 'SIM OK · 0 errores · todas las invariantes se cumplen');
process.exit(fails ? 1 : 0);
