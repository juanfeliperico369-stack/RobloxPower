/* Brazaletes del Poder · 3D · vida3d.js (Claude B, 21-dic-2026)
   El resto del juego 2D, ahora en 3D: las Tierras Rotas con sus tres anillos (Ecos, Lobos y Bandidos),
   los jefes (Gólem de Obsidiana, Rey Eco y Alfa de Ceniza), las misiones secundarias y Bigotes, el Códice
   del Origen, los clanes, los logros, el ranking, los eventos de la semana, la casa (muebles, armario y
   mascotas), el chat seguro con gestos, otros jugadores en la Plaza, los amigos y el grupo, las viñetas de cada acto y la pausa saludable (Ánima).
   tools/build.js lo pega DENTRO del mismo cierre que juego3d.js, después de él: usa sus variables y envuelve
   sus funciones (act, hit, hud, foes, draw, step, talk, meta, tabs) sin cambiar ese archivo. Todas las reglas
   vienen de core.js, igual que en el 2D: la partida es la misma en las dos vistas. */
(function () {
  var act0 = act, hit0 = hit, hud0 = hud, foes0 = foes, draw0 = draw, step0 = step, talk0 = talk, meta0 = meta;
  var TZ = W.ZONAS.filter(function (z) { return z.id === 'tierras'; })[0];
  var SOL = W.PIEZAS.filter(function (p) { return p.sol; });
  function libre(x, z) {
    for (var i = 0; i < SOL.length; i++) { var c = SOL[i], dx = x - c.x, dz = z - c.z;
      if (c.box) { var b = c.box, co = Math.cos(b.ry), si = Math.sin(b.ry), lx = dx * co - dz * si, lz = dx * si + dz * co; if (Math.abs(lx) < b.s[0] / 2 + 0.8 && Math.abs(lz) < b.s[2] / 2 + 0.8) return false; }
      else if (Math.hypot(dx, dz) < c.r + 0.8) return false; }
    return true;
  }
  function enTierras() { return !TR && Math.hypot(PL.x - TZ.x, PL.z - TZ.z) < TZ.r + 2; }
  function msgArriba(t) { toast(t); }

  /* ---------- las Tierras Rotas: anillo 2 (Lobos) y anillo 3 (Bandidos) alrededor del anillo de los Ecos ---------- */
  var JEFES = { golem: { x: 0, z: 56, ring: 2, k: 1.1, cada: 60, ic: '🗿' }, reyeco: { x: -10, z: 50, ring: 0, k: 1.15, cada: 90, ic: '👑' }, alfa: { x: 10, z: 52, ring: 1, k: 1.15, cada: 90, ic: '🐺' } };
  var JT = { golem: 0, reyeco: 0, alfa: 45 }, VIVO = {}, MIOS = { lobo: 1, bandido: 1, golem: 1, reyeco: 1, alfa: 1 }, bandaT = 0;
  function mk(t, x, z, eP, extra) {
    var fs = C.foeStats(t, eP, C.FOE_EL[t]), f = { t: t, ar: 'banda', x: x, z: z, hx: x, hz: z, hp: Math.max(fs.hp, 1), max: Math.max(fs.hp, 1), dmg: fs.dmg, sp: C.FOES[t].sp / 40, eP: eP, el: C.FOE_EL[t], cd: 1.5, die: 0.6, kb: 0, a: 0 };
    for (var k in extra) f[k] = extra[k]; FOE.push(f); return f;
  }
  function banda(dt) {
    var dentro = enTierras();
    if (!dentro) { FOE = FOE.filter(function (f) { return f.ar !== 'banda' || f.hp <= 0; }); VIVO = {}; }
    for (var j in JT) JT[j] = Math.max(0, JT[j] - dt);
    if (!dentro) return;
    for (var t in JEFES) {
      var J = JEFES[t], v = VIVO[t];
      if (v && v.hp <= 0) { VIVO[t] = null; JT[t] = J.cada; toast('¡' + C.FOES[t].n.toUpperCase() + ' CAE! ' + (t === 'reyeco' ? 'Las luces perdidas vuelven a casa.' : t === 'golem' ? 'La obsidiana se apaga.' : 'La manada se dispersa.')); save(); }
      else if (!v && JT[t] <= 0 && Math.hypot(PL.x - J.x, PL.z - J.z) > 6) { VIVO[t] = mk(t, J.x, J.z, C.ringPower(S, J.ring) * J.k, { boss: 1, st: 'idle', cd: 2 }); toast(J.ic + ' ' + C.FOES[t].n + ' apareció en las Tierras Rotas'); }
    }
    if ((bandaT -= dt) > 0) return; bandaT = 1;
    ['lobo', 'bandido'].forEach(function (t, i) {
      var n = FOE.filter(function (f) { return f.t === t && f.hp > 0 && f.ar === 'banda'; }).length;
      if (n >= (t === 'lobo' ? 4 : 3) || Math.random() > 0.55) return;
      for (var k = 0; k < 8; k++) { var a = Math.random() * 6.283, d = 11 + Math.random() * 4, x = TZ.x + Math.cos(a) * d, z = TZ.z + Math.sin(a) * d;
        if (libre(x, z) && Math.hypot(x - PL.x, z - PL.z) > 7) { mk(t, x, z, C.ringPower(S, i + 1)); break; } }
    });
  }
  /* los jefes pelean distinto: el Gólem golpea el suelo, el Rey Eco llama a sus hijos y el Alfa embiste en línea recta */
  function jefes(dt, st) {
    FOE.forEach(function (f) {
      if (!f.boss || f.hp <= 0) return; var F = C.FOES[f.t], dx = PL.x - f.x, dz = PL.z - f.z, d = Math.hypot(dx, dz);
      f.cd -= dt; f.kb = Math.max(0, f.kb - dt); f.hx = f.hx || f.x;
      if (f.st === 'carga') { f.x += f.dx * 16 * dt; f.z += f.dz * 16 * dt; if (!f.dio && Math.hypot(PL.x - f.x, PL.z - f.z) < 1.4 && !PL.dead) { f.dio = 1; golpeRival(f, st); PL.hitT = 0.2; } if ((f.t2 -= dt) <= 0) { f.st = 'idle'; f.cd = F.cd; } return; }
      if (f.wd > 0) {
        if ((f.wd -= dt) > 0) return; f.wd = 0; f.cd = F.cd;
        if (f.t === 'alfa') { f.st = 'carga'; f.t2 = 0.45; f.dio = 0; return; }
        var r = f.t === 'golem' ? 3.2 : 2.6; if (d <= r && !PL.dead) golpeRival(f, st); else float('¡FALLÓ!', f.x, 3, f.z, 'g');
        return;
      }
      f.a = Math.atan2(dx, dz);
      var lejos = d > 15 || !enTierras();
      if (lejos) { var hx = f.hx - f.x, hz = (f.hz || f.z) - f.z, hl = Math.hypot(hx, hz); if (hl > 0.5) { f.x += hx / hl * f.sp * 0.5 * dt; f.z += hz / hl * f.sp * 0.5 * dt; } f.hp = Math.min(f.max, f.hp + f.max * 0.05 * dt); return; }
      if (f.t === 'reyeco' && (f.sum = (f.sum || 6) - dt) <= 0) { f.sum = 9; for (var i = 0; i < 2; i++) mk('eco', f.x + (i ? 1.5 : -1.5), f.z + 1, C.ringPower(S, 0)); float('¡HIJOS DEL ECO!', f.x, 4, f.z); }
      if (f.t === 'alfa' && d < 9 && d > 2 && f.cd <= 0) { f.wd = F.wind; f.dx = dx / d; f.dz = dz / d; float('¡VA A EMBESTIR!', f.x, 3, f.z, 'r'); return; }
      var alc = f.t === 'golem' ? 2.4 : 1.9;
      if (d <= alc && f.cd <= 0 && !PL.dead) { f.wd = F.wind; return; }
      if (d > alc * 0.8 && !f.kb) { var sp = f.t === 'alfa' ? f.sp * 0.55 : f.sp; f.x += dx / d * sp * dt; f.z += dz / d * sp * dt; }
    });
  }
  foes = function (dt) {
    var todo = FOE; FOE = todo.filter(function (f) { return !f.boss; }); foes0(dt); var nuevos = FOE.filter(function (f) { return todo.indexOf(f) < 0; }); FOE = todo.concat(nuevos);
    jefes(dt, stats());
    if (PL.hp <= 0 && !PL.dead && !TR) { PL.dead = 1.5; S.cnt.deaths++; soltarBolsa('Caíste'); toast('Caíste. Vuelves a la Plaza sin perder nada.', true); }
  };
  /* el golpe empuja menos a los jefes */
  hit = function () { var pos = FOE.filter(function (f) { return f.boss; }).map(function (f) { return [f, f.x, f.z]; }); hit0(); pos.forEach(function (p) { var f = p[0]; f.x = p[1] + (f.x - p[1]) * 0.25; f.z = p[2] + (f.z - p[2]) * 0.25; }); };

  /* ---------- Bigotes y el Códice: lugares que solo aparecen cuando toca ---------- */
  var FRAGP = { f1: [-10, -10], f2: [-42, -8], f3: [44, -6], f4: [-13, 38], f5: [13, 38], f6: [0, 29], f7: [-8, -46] };
  var GATO = { id: 'gato', k: 'buscar', x: 11.5, z: -9.5, r: 1.8 }, EXTRA = [];
  function lugares() {
    EXTRA.forEach(function (e) { var i = W.ESTACIONES.indexOf(e); if (i >= 0) W.ESTACIONES.splice(i, 1); }); EXTRA = [];
    var g = S.side.gato; if (!VISITA && g && g.s === 1 && g.n < 1) EXTRA.push(GATO);
    C.FRAG.forEach(function (f) { var p = FRAGP[f.id]; if (p && !S.frag[f.id] && !VISITA) EXTRA.push({ id: 'frag:' + f.id, k: 'frag', frag: f.id, x: p[0], z: p[1], r: 1.7 }); });
    EXTRA.forEach(function (e) { W.ESTACIONES.push(e); });
  }
  var miauT = 0;
  act = function () {
    if (!near || busy()) { act0(); return; }
    if (near.k === 'buscar') { C.ev(S, 'find', { id: 'gato' }); PL.hitT = 0.2; toast('¡Encontraste a Bigotes! Llévalo con Pip 🐱'); save(); lugares(); return; }
    if (near.k === 'frag') { var f = C.FRAGI[near.frag], r = C.fragTake(S, near.frag); if (r) { save(); lugares(); openPan('page', { f: f, all: r === 'all' }); } return; }
    if (near.id === 'casa') { openPan('casa'); return; }
    act0();
  };
  /* el botón de acción del 2D también llama a la versión nueva */
  $('bAct').removeEventListener('click', act0); $('bAct').addEventListener('click', function () { act(); });
  $('bHit').removeEventListener('click', hit0); $('bHit').addEventListener('click', function () { hit(); });
  hud = function () {
    hud0(); var a = $('bAct');
    if (near && near.k === 'buscar') a.textContent = '¿UN MAULLIDO?'; else if (near && near.k === 'frag') a.textContent = 'LEER FRAGMENTO'; else if (near && near.id === 'casa') a.textContent = 'ENTRAR A CASA';
  };

  /* ---------- hablar: primero la historia; después las misiones secundarias de cada NPC (igual que el 2D) ---------- */
  talk = function (key) {
    if (talk0(key)) return true; if (VISITA) return false;
    var sq = C.sideFor(S, key); if (!sq) return false;
    if (sq.st && sq.q.o.k === 'giveCh' && C.giveChispas(S, sq.q.id)) toast('Entregaste ' + sq.q.o.n + ' chispas ✧');
    if (sq.st && C.sideReady(S, sq.q.id)) { var q0 = sq.q; dialog(q0.e, function () { C.sideFinish(S, q0.id); toast('¡SECUNDARIA COMPLETA! ' + q0.t + ' · ' + rewardText(q0.r) + (q0.title ? ' · título: ' + q0.title : '')); save(); lugares(); }); return true; }
    if (sq.st) { dialog([[key, sq.q.h + ' (' + C.fmt(Math.min(sq.st.n, sq.q.o.n)) + '/' + C.fmt(sq.q.o.n) + ')']]); return true; }
    var q1 = sq.q; dialog(q1.d, function () { C.sideAccept(S, q1.id); toast('Nueva misión secundaria: ' + q1.t); save(); lugares(); questBox(); }); return true;
  };
  /* la flecha dorada también lleva al jefe que pide la historia */
  meta = function () {
    var o = C.stepObj(S);
    if (o && o.k === 'kill' && JEFES[o.type]) { var v = VIVO[o.type], J = JEFES[o.type]; return v && v.hp > 0 ? { x: v.x, z: v.z } : { x: J.x, z: J.z }; }
    if (o && o.k === 'kill' && (o.type === 'lobo' || o.type === 'bandido')) return { x: TZ.x, z: TZ.z + 12 };
    return meta0();
  };

  /* ---------- calendario: eventos de la semana, clanes y logros (cada 10 s, como el 2D) ---------- */
  var calT = 0, actoVisto = -1, sesT = 0, pausaEn = 45 * 60;
  function calendario() {
    if (VISITA) return; var now = Date.now(), prev = S.evt, id = C.eventSync(S, now), e = C.EVENTI[id];
    if (prev && prev !== id && e) toast('Evento de la semana: ' + e.ic + ' ' + e.n + ' · ' + e.d);
    var r = C.clanWeek(S, now); if (r) toast('Tu clan quedó ' + r.place + '.º. Aportaste ' + r.pts + ' puntos: +' + r.gems + ' ◆');
    C.achCheck(S).forEach(function (aid, k) { var A = C.ACHI[aid]; setTimeout(function () { toast('🏅 Logro: ' + A.t + ' · +' + A.g + ' ◆'); }, 400 + k * 1400); });
    if (C.dailyCheck(S, now)) toast('¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón');
  }
  var ACTOS = {
    2: { k: 'ACTO II', t: 'Fragmentos', f: [['🏟️', 'Tras tu primer torneo, algo cambió en el Coliseo.'], ['💎', 'Dax encontró una piedra que late como un corazón.'], ['🗿', 'El Gólem de Obsidiana guarda el resto del secreto.']] },
    3: { k: 'ACTO III', t: 'El precio del poder', f: [['🔮', 'Nima ve sombras donde otros solo ven luces.'], ['🎩', 'El Anfitrión colecciona algo más que trofeos.'], ['🏆', 'Para salvar Ánima tendrás que llegar a la cima.']] },
    4: { k: 'ACTO IV', t: 'Lo que no se olvida', f: [['🕯️', 'La final terminó, pero las luces robadas siguen perdidas.'], ['🌑', 'Vant espera solo en el Coliseo vacío.'], ['🤝', 'Perdonar no es olvidar: es decidir quién eres.']] },
    5: { k: 'EPÍLOGO', t: 'Ánima libre', f: [['🎉', 'El Festival del Origen une a todo el pueblo.'], ['✨', 'Tu brazalete ya no mide lo que tienes, sino lo que haces.'], ['📖', 'La historia sigue. Tú también.']] }
  };
  function actoCheck() {
    if (ED.id !== 'anima' || VISITA) return true; if (busy() || TR) return false; var a = C.STORY[S.story.i].act;
    if (!ACTOS[a] || S.tips['acto' + a]) return true; S.tips['acto' + a] = 1; save(); openPan('acto', { n: a }); return true;
  }
  step = function (dt) {
    step0(dt); banda(dt);
    if ((calT -= dt) <= 0) { calT = 10; calendario(); }
    if (actoVisto !== S.story.i && actoCheck()) actoVisto = S.story.i;
    if (ED.id === 'anima' && !VISITA && !document.hidden) { sesT += dt; if (sesT >= pausaEn && !busy() && !TR) { pausaEn = sesT + 45 * 60; openPan('pausa', { min: Math.round(sesT / 60) }); } }
    var g = EXTRA.indexOf(GATO) >= 0 && Math.hypot(PL.x - GATO.x, PL.z - GATO.z) < 9; if (g && (miauT -= dt) <= 0) { miauT = 4; float('miau…', GATO.x, 1.6, GATO.z); }
    if (MASCOTA.on) mascota(dt); vidaSocial(dt);
    jefeBarra();
    if (GESTO.t > 0) GESTO.t -= dt;
  };

  /* ---------- la barra del jefe (usa el cartel del torneo cuando no hay torneo) ---------- */
  var barra = false;
  function jefeBarra() {
    if (TR) { barra = false; return; } var b = null, bd = 16;
    FOE.forEach(function (f) { if (f.boss && f.hp > 0) { var d = Math.hypot(f.x - PL.x, f.z - PL.z); if (d < bd) { bd = d; b = f; } } });
    if (b) { var p = C.clamp(b.hp / b.max, 0, 1), n = Math.round(p * 10); tb(JEFES[b.t].ic + ' ' + C.FOES[b.t].n.toUpperCase() + '  ' + '█'.repeat(n) + '░'.repeat(10 - n) + ' ' + Math.ceil(p * 100) + '%'); barra = true; }
    else if (barra) { tb(''); barra = false; }
  }

  /* ---------- la mascota te sigue; los gestos y el chat seguro ---------- */
  var MASCOTA = { on: false, x: 0, z: 0, walk: 0 }, GESTO = { t: 0, k: '' };
  function petSync() { MASCOTA.on = !!(S.pet && C.petOwned(S, S.pet)); MASCOTA.x = PL.x + 1; MASCOTA.z = PL.z + 1; }
  function mascota(dt) {
    var tx = PL.x - Math.sin(PL.a) * 1.3 + Math.cos(PL.a) * 0.7, tz = PL.z - Math.cos(PL.a) * 1.3 - Math.sin(PL.a) * 0.7, dx = tx - MASCOTA.x, dz = tz - MASCOTA.z, l = Math.hypot(dx, dz);
    if (l > 20) { MASCOTA.x = tx; MASCOTA.z = tz; } else if (l > 0.4) { var sp = Math.min(l * 4, 9); MASCOTA.x += dx / l * sp * dt; MASCOTA.z += dz / l * sp * dt; MASCOTA.walk += dt * 12; MASCOTA.a = Math.atan2(dx, dz); }
  }
  function dibujaMascota() {
    var x = MASCOTA.x, z = MASCOTA.z, a = MASCOTA.a || 0, b = Math.abs(Math.sin(MASCOTA.walk)) * 0.12, fx = Math.sin(a), fz = Math.cos(a);
    if (S.pet === 'luci') { var y = 1.6 + Math.sin(time * 4) * 0.25; part('caja', x, y, z, 0.22, 0.22, 0.22, time * 3, hexRGB('#f0b429'), 1); part('caja', x, y + 0.05, z, 0.5, 0.05, 0.12, time * 9, hexRGB('#f2e8d5'), 1); return; }
    var c = hexRGB(S.pet === 'zorro' ? '#e8742c' : '#8d8676');
    part('caja', x, 0.18 + b, z, 0.36, 0.3, 0.6, a, c); part('caja', x + fx * 0.36, 0.38 + b, z + fz * 0.36, 0.32, 0.3, 0.3, a, c);
    part('cono', x + fx * 0.36 + Math.cos(a) * 0.1, 0.68 + b, z + fz * 0.36 - Math.sin(a) * 0.1, 0.1, 0.16, 0.1, a, c); part('cono', x + fx * 0.36 - Math.cos(a) * 0.1, 0.68 + b, z + fz * 0.36 + Math.sin(a) * 0.1, 0.1, 0.16, 0.1, a, c);
    part('caja', x - fx * 0.38, 0.36 + b, z - fz * 0.38, 0.08, 0.36, 0.08, a, S.pet === 'zorro' ? hexRGB('#f2e8d5') : c);
  }

  /* ---------- dibujo: los enemigos nuevos con su forma, Bigotes y los fragmentos ---------- */
  function lobo(f, s, k) {
    var a = f.a, fx = Math.sin(a), fz = Math.cos(a), c = hexRGB(f.t === 'alfa' ? '#4a3a36' : '#6e6a66'), b = Math.sin(time * 9 + f.x) * 0.05, baja = f.wd > 0 ? -0.15 : 0;
    part('caja', f.x, (0.35 + b) * s, f.z, 0.5 * s * k, 0.45 * s * k, 1.1 * s * k, a, c);
    part('caja', f.x + fx * 0.65 * s, (0.6 + b + baja) * s, f.z + fz * 0.65 * s, 0.38 * s * k, 0.36 * s * k, 0.42 * s * k, a, c);
    part('caja', f.x + fx * 0.86 * s, (0.66 + b + baja) * s, f.z + fz * 0.86 * s, 0.3 * s * k, 0.06, 0.06, a, hexRGB('#ff4d2e'), 1);
    for (var i = 0; i < 4; i++) part('caja', f.x + fx * (i < 2 ? 0.35 : -0.35) * s + Math.cos(a) * (i % 2 ? 0.18 : -0.18) * s, 0, f.z + fz * (i < 2 ? 0.35 : -0.35) * s - Math.sin(a) * (i % 2 ? 0.18 : -0.18) * s, 0.14 * s, 0.38 * s, 0.14 * s, a, c);
    if (f.t === 'alfa') part('caja', f.x + fx * 0.3 * s, 0.85 * s, f.z + fz * 0.3 * s, 0.7 * s, 0.3 * s, 0.5 * s, a, hexRGB('#e0262f'), 1);
  }
  function enemigo(f) {
    var k = f.hp > 0 ? 1 : Math.max(0.01, f.die / 0.6), s = f.t === 'golem' ? 2.2 : f.t === 'reyeco' ? 2 : f.t === 'alfa' ? 1.6 : 1, top = 1.7;
    if (f.t === 'lobo' || f.t === 'alfa') { lobo(f, s, k); top = 1.4 * s; }
    else if (f.t === 'bandido') { person(f.x, f.z, f.a, { skin: 2, shirt: 3, hair: 1 }, null, time * 6, f.wd > 0 ? 0.2 : 0, k); part('caja', f.x, 1.92 * k, f.z, 0.66, 0.12, 0.6, f.a, hexRGB('#e0262f')); top = 2.5; }
    else if (f.t === 'golem') {
      var g = hexRGB('#2a2630'), gl2 = hexRGB('#a42cff'), fx = Math.sin(f.a), fz = Math.cos(f.a), up = f.wd > 0 ? 0.6 : 0;
      part('caja', f.x, 0, f.z, 1.6 * k, 1.4 * k, 1.1 * k, f.a, g); part('caja', f.x, 1.4 * k, f.z, 2.2 * k, 1.5 * k, 1.4 * k, f.a, g); part('caja', f.x + fx * 0.2, 2.9 * k, f.z + fz * 0.2, 1 * k, 0.8 * k, 0.9 * k, f.a, g);
      part('caja', f.x + fx * 0.66, 3.2 * k, f.z + fz * 0.66, 0.6 * k, 0.12, 0.05, f.a, gl2, 1); part('caja', f.x + fx * 0.72, 2 * k, f.z + fz * 0.72, 0.1, 0.9 * k, 0.05, f.a + 0.3, gl2, 1);
      [1, -1].forEach(function (sd) { part('caja', f.x + Math.cos(f.a) * 1.4 * sd, 1.1 * k + up, f.z - Math.sin(f.a) * 1.4 * sd, 0.6 * k, 1.8 * k, 0.6 * k, f.a, g); });
      if (f.wd > 0) part('cil', f.x, 0.04, f.z, 3.2 * (1 - f.wd / C.FOES.golem.wind), 0.03, 3.2 * (1 - f.wd / C.FOES.golem.wind), 0, hexRGB('#e0262f'), 1);
      top = 4;
    } else if (f.t === 'reyeco') {
      var bob = Math.sin(time * 6 + f.x) * 0.1;
      part('cil', f.x, bob, f.z, 1.1 * k, 2.4 * k, 1.1 * k, 0, hexRGB('#2a1f3a')); part('caja', f.x + Math.sin(f.a) * 0.9, 1.6 * k + bob, f.z + Math.cos(f.a) * 0.9, 1 * k, 0.2, 0.1, f.a, hexRGB('#ff2fb3'), 1);
      for (var i = 0; i < 5; i++) { var aa = i / 5 * 6.283 + time * 0.5; part('cono', f.x + Math.cos(aa) * 0.75, 2.4 * k + bob, f.z + Math.sin(aa) * 0.75, 0.22, 0.5, 0.22, 0, hexRGB('#f0b429'), 1); }
      if (f.wd > 0) part('cil', f.x, 0.04, f.z, 2.6, 0.03, 2.6, 0, hexRGB('#a42cff'), 1);
      top = 3.2;
    }
    if (f.t === 'alfa' && (f.wd > 0 || f.st === 'carga')) part('caja', f.x + f.dx * 4.5, 0.05, f.z + f.dz * 4.5, 1.4, 0.03, 9, Math.atan2(f.dx, f.dz), hexRGB('#e0262f'), 1);
    if (f.hp > 0) part('caja', f.x, top, f.z, (f.boss ? 2.2 : 1.1) * C.clamp(f.hp / f.max, 0.02, 1), 0.12, 0.12, CAM.yaw + 1.5708, hexRGB(f.boss ? '#ff2fb3' : '#e0262f'), 1);
  }
  draw = function () {
    var todo = FOE; FOE = todo.filter(function (f) { return !MIOS[f.t]; }); draw0(); FOE = todo;
    todo.forEach(function (f) { if (MIOS[f.t]) enemigo(f); });
    EXTRA.forEach(function (e) {
      if (e.k === 'buscar') { var c = hexRGB('#3a3a44'), y = Math.abs(Math.sin(time * 2)) * 0.05; part('caja', e.x, 0.1 + y, e.z, 0.4, 0.3, 0.55, 0.6, c); part('caja', e.x + 0.18, 0.38 + y, e.z + 0.28, 0.3, 0.28, 0.28, 0.6, c); part('caja', e.x - 0.12, 0.3, e.z - 0.3, 0.07, 0.4, 0.07, 0.6, c); part('caja', e.x + 0.24, 0.45 + y, e.z + 0.43, 0.2, 0.05, 0.03, 0.6, hexRGB('#2dffb3'), 1); }
      else part('caja', e.x, 1.1 + Math.sin(time * 2.5 + e.x) * 0.15, e.z, 0.5, 0.65, 0.06, time * 1.2, hexRGB('#f2e8d5'), 1);
    });
    if (MASCOTA.on && !TR) dibujaMascota(); dibujaGente();
    if (!VISITA && !TR) NPCPOS.forEach(function (e) { var sq = C.sideFor(S, e.npc); if (sq && (!sq.st || C.sideReady(S, sq.q.id))) part('caja', e.x, 3.3 + Math.sin(time * 4) * 0.15, e.z, 0.18, 0.55, 0.18, time, hexRGB(sq.st ? '#2dffb3' : '#f0b429'), 1); });
    if (GESTO.t > 0 && GESTO.k === 'baile') PL.a += DT * 9;
  };

  /* ---------- paneles nuevos: Clan, Logros, Códice, Ranking, Chat, la casa, las viñetas y la pausa ---------- */
  MENU.clan = MENU.logros = MENU.codice = MENU.rank = MENU.chat = 1;
  tabs = function (on) {
    return '<div class="tabs">' + [['mision', 'Misión'], ['cron', 'Crónicas'], ['tablon', 'Tablón'], ['clan', 'Clan'], ['logros', 'Logros'], ['codice', 'Códice'], ['rank', 'Ranking'], ['armario', 'Armario'], ['tienda', 'Tienda'], ['amigos', 'Amigos'], ['chat', 'Chat']]
      .map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '"' + (t[0] === on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + bt('close', '', 'Volver', 'red') + '</div>';
  };
  var mision0 = PANS.mision;
  PANS.mision = function () {
    var h = mision0().replace(/<p>Maestra Ren[^<]*<\/p>$/, '<p>Maestra Ren (Dojo) vende el equipo y los estilos; Don Tobías (Forja) forja los brazaletes. Tu casa está en la Villa Serena.</p>');
    var act = [], hechas = 0; C.SIDE.forEach(function (q) { var st = S.side[q.id]; if (st && st.s === 2) hechas++; else if (st && st.s === 1) act.push(q); });
    h += '<span class="k">SECUNDARIAS · ' + hechas + ' / ' + C.SIDE.length + ' HECHAS</span>';
    if (!act.length) h += '<p>Habla con la gente de Ánima: muchos necesitan una mano (el «!» dorado sobre su cabeza).</p>';
    act.forEach(function (q) { var st = S.side[q.id]; h += fila('📌', esc(q.t) + ' · ' + esc(C.NPC[q.who].n), esc(q.h) + ' · ' + C.fmt(Math.min(st.n, q.o.n)) + '/' + C.fmt(q.o.n), C.sideReady(S, q.id) ? '<span class="tag">¡Lista! Vuelve con ' + esc(C.NPC[q.who].n) + '</span>' : ''); });
    return h;
  };
  PANS.rank = function () {
    var b = C.board(S), me = 0; b.forEach(function (x, i) { if (x.me) me = i; });
    var h = '<span class="k">RANKING MUNDIAL · TU PUESTO #' + (me + 1) + ' DE ' + b.length + '</span><h2>Top de Ánima</h2>';
    b.forEach(function (x, i) { if (i < 20 || Math.abs(i - me) < 3) h += fila('#' + (i + 1), (x.me ? '<b style="color:var(--acc)">' : '') + C.EL[x.el].ic + ' ' + esc(x.n) + (x.me ? ' (tú)</b>' : ''), C.fmt(x.p) + ' ⚡'); });
    return h;
  };
  PANS.clan = function () {
    var now = Date.now(), c = C.CLANI[S.clan.id], h = '<span class="k">CLANES DE ÁNIMA · SEMANA ' + C.weekKey(now) + '</span>';
    if (!c) { h += '<h2>Elige tu clan</h2><p>Meta semanal cooperativa: todos los clanes reciben premio. Puedes cambiar de clan cada 24 h, sin costo.</p>'; C.CLANS.forEach(function (k) { h += fila(k.ic, '<span style="color:' + k.c + ';text-shadow:1px 1px 0 #0b0b0f">' + esc(k.n) + '</span>', esc(k.d), bt('clanJoin', k.id, 'Unirme', 'red', VISITA)); }); return h; }
    var st = C.clanStand(S, now), mx = Math.max.apply(null, st) || 1, p = S.clan.pts, nxt = p < 50 ? 50 : p < 200 ? 200 : p < 500 ? 500 : 0;
    h += '<h2 style="color:' + c.c + ';text-shadow:2px 2px 0 #0b0b0f">' + c.ic + ' ' + esc(c.n) + '</h2><p>' + esc(c.d) + '</p>';
    C.CLANS.forEach(function (k, i) { h += '<p class="k" style="color:' + k.c + '">' + k.ic + ' ' + esc(k.n) + ' · ' + C.fmt(st[i]) + ' pts' + (k.id === c.id ? ' (tu clan)' : '') + '</p><div style="height:12px;border:2px solid #0b0b0f;background:#f2e8d5"><i style="display:block;height:100%;width:' + (st[i] / mx * 100) + '%;background:' + k.c + '"></i></div>'; });
    h += '<div class="vin">TU APORTE ESTA SEMANA: ' + Math.floor(p) + ' PTS' + (nxt ? ' · PRÓXIMO PREMIO PERSONAL A ' + nxt : ' · ¡PREMIO PERSONAL MÁXIMO!') + '<br>Enemigo 1 · edificio 1 · perfecto 0.5 · saco 0.2 · fragmento 10 · torneo hasta 20</div>';
    h += '<p>Al terminar la semana (lunes UTC): 1.º +30 ◆ · 2.º +20 ◆ · 3.º +15 ◆, más +5/+10/+15 ◆ por tu aporte (50/200/500).' + (S.clan.last && S.clan.last.w ? ' Semana pasada: puesto ' + S.clan.last.place + ', +' + S.clan.last.gems + ' ◆.' : '') + '</p><div class="tabs">';
    C.CLANS.forEach(function (k) { if (k.id !== c.id) h += bt('clanJoin', k.id, 'Cambiar a ' + k.ic, 'blk', VISITA); });
    return h + '</div>';
  };
  PANS.logros = function () {
    var n = 0; C.ACH.forEach(function (a) { if (S.ach[a.id]) n++; });
    var h = '<span class="k">LOGROS · ' + n + ' / ' + C.ACH.length + ' · CADA UNO DA GEMAS UNA SOLA VEZ</span><h2>Logros</h2>';
    C.ACH.forEach(function (a) { var ok = !!S.ach[a.id], v = Math.min(C.achVal(S, a), a.n); h += fila(ok ? '🏅' : '🔒', esc(a.t), esc(a.d) + (ok ? '' : ' · ' + C.fmt(v) + '/' + C.fmt(a.n)), ok ? '<span class="tag">+' + a.g + ' ◆</span>' : '<span class="tag">' + a.g + ' ◆</span>'); });
    return h;
  };
  PANS.codice = function () {
    var n = C.fragCount(S), h = '<span class="k">CÓDICE DEL ORIGEN · ' + n + ' / ' + C.FRAG.length + '</span><h2>Códice</h2><p>Los fragmentos son páginas que brillan por el mundo. Cada uno: +10 Legado y +5 ◆. Completa el Códice y serás «Guardián del Origen».</p>';
    C.FRAG.forEach(function (f) { var ok = S.frag[f.id]; h += ok ? '<div class="vin"><b>' + esc(f.t) + '</b><br>' + f.p.map(esc).join(' ') + '</div>' : fila('❔', '???', 'Busca una página brillante en ' + esc(C.ZONES[f.z].n)); });
    return h;
  };
  PANS.chat = function () {
    var h = '<span class="k">CHAT SEGURO · SOLO FRASES AMABLES</span><h2>Chat rápido</h2><p>Gestos:</p><div class="tabs">' + bt('emote', 'saludo', '👋 Saludar', 'tea') + bt('emote', 'baile', '💃 Bailar', 'tea') + bt('emote', 'sentar', '🪑 Sentarse', 'tea') + '</div><p>Frases:</p><div class="tabs">';
    C.CHAT.forEach(function (t, i) { h += bt('say', i, esc(t), 'blk'); });
    return h + '</div>';
  };
  PANS.page = function (a) {
    var f = a.f, n = C.fragCount(S);
    return '<span class="k">CÓDICE DEL ORIGEN · FRAGMENTO ' + n + ' / ' + C.FRAG.length + '</span><h2>' + esc(f.t) + '</h2>' + f.p.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') +
      '<p><b>+10 Legado · +5 ◆' + (a.all ? ' · ¡Códice completo! +200 Legado y título «Guardián del Origen»' : '') + '</b></p>' + bt('close', '', 'Guardar en el Códice', 'red');
  };
  PANS.casa = function () {
    var cf = C.comfort(S), h = '<span class="k">VILLA SERENA · ● ' + C.fmt(S.oro) + '</span><h2>Mi casa</h2><p>Confort ' + cf + ': tu energía se recupera ' + cf * 2 + '% más rápido.</p><p class="k">MUEBLES</p>';
    C.FURN.forEach(function (f) { h += fila(f.ic, esc(f.n), 'Confort +' + f.cf, S.house.f[f.id] ? '<span class="tag">En casa</span>' : bt('furn', f.id, C.fmt(f.c) + ' ●', 'gold', cuesta(f.c))); });
    h += '<p class="k">TU ASPECTO</p>';
    [['skin', 'Piel'], ['shirt', 'Ropa'], ['hair', 'Cabello']].forEach(function (k) {
      h += '<p>' + k[1] + '</p><div class="tabs">' + C.LOOK[k[0]].map(function (col, i) { return '<button data-a="look" data-v="' + k[0] + ':' + i + '" aria-label="' + k[1] + ' ' + (i + 1) + '" style="min-width:44px;background:' + col + (S.look[k[0]] === i ? ';outline:3px solid var(--acc)' : '') + '"' + (VISITA ? ' disabled' : '') + '></button>'; }).join('') + '</div>';
    });
    h += '<p class="k">MASCOTAS · SE GANAN AYUDANDO, NUNCA SE COMPRAN</p>';
    C.PETS.forEach(function (q) { var own = C.petOwned(S, q.id), on = S.pet === q.id; h += fila(q.ic, esc(q.n), own ? 'Te acompaña por todo Ánima.' : '🔒 ' + esc(q.how), own ? (on ? bt('pet', '', 'Dejar en casa', 'blk') : bt('pet', q.id, 'Llevar', 'tea')) : ''); });
    return h + bt('rest', '', '🛏️ Descansar (energía llena)', 'tea', VISITA || !S.house.f.cama) + ' ' + bt('close', '', 'Volver', 'blk');
  };
  PANS.acto = function (a) {
    var A = ACTOS[a.n]; return '<span class="k">' + esc(A.k) + ' · ÁNIMA · VIÑETAS</span><h2>' + esc(A.t) + '</h2>' + A.f.map(function (v) { return '<div class="vin"><b style="font-size:28px">' + v[0] + '</b> ' + esc(v[1]) + '</div>'; }).join('') + bt('close', '', 'Seguir la historia', 'red');
  };
  PANS.pausa = function (a) {
    return '<span class="k">PAUSA SALUDABLE · ' + a.min + ' MIN</span><h2>¿Un respiro?</h2><p>Llevas <b>' + a.min + ' minutos</b> jugando. Buen momento para estirarte, tomar agua y descansar la vista mirando algo lejano unos segundos.</p>' + bt('close', '', 'Seguir jugando', 'tea') + ' ' + bt('pausaSalir', '', 'Guardar y salir', 'red');
  };
  ACTS.clanJoin = function (v) { var r = C.clanJoin(S, v, Date.now()); if (r === true) { toast('¡Bienvenida, bienvenido al ' + C.CLANI[v].n + '! ' + C.CLANI[v].ic); save(); } else if (r === 'espera') toast('Puedes cambiar de clan una vez cada 24 h', true); renderPan(); };
  ACTS.furn = function (v) { if (C.furnBuy(S, v)) { toast(C.FURNI[v].ic + ' ' + C.FURNI[v].n + ' ya está en tu casa'); save(); } renderPan(); };
  ACTS.look = function (v) { var q = v.split(':'); if (C.setLook(S, q[0], +q[1])) save(); renderPan(); };
  ACTS.pet = function (v) { if (C.setPet(S, v)) { petSync(); save(); } renderPan(); };
  ACTS.rest = function () { if (!S.house.f.cama) return; S.en = C.enMax(S); toast('Dormiste un rato: energía llena'); save(); renderPan(); };
  ACTS.emote = function (v) { closePan(); GESTO.k = v; GESTO.t = v === 'baile' ? 2.5 : 1.5; if (v === 'saludo') PL.hitT = 0.6; float(v === 'saludo' ? '👋' : v === 'baile' ? '💃' : '🪑', PL.x, 2.8, PL.z); };
  ACTS.pausaSalir = function () { save(); closePan(); running = false; $('cover').hidden = false; $('cvTxt').textContent = 'Partida guardada. Descansa: aquí te esperamos.'; };


  /* ---------- otros jugadores en la Plaza, amigos y grupo (hasta 2 aliados que te siguen y pelean contigo) ---------- */
  var GENTE = [], ALI = [], RESP = ['¡Hola! 👋', '😄', 'GG', '¡Vamos al torneo!', 'Tú puedes 💪', '¡Qué combo!'];
  function gente() {
    GENTE = []; if (!S || !S.bots.length) return; var P0 = W.ZONAS[0];
    for (var i = 0; GENTE.length < 5 && i < S.bots.length; i += 7) { if (S.party.indexOf(i) >= 0) continue;
      var a = Math.random() * 6.283, d = 4 + Math.random() * 8; GENTE.push({ bi: i, x: P0.x + Math.cos(a) * d, z: P0.z + Math.sin(a) * d, tx: 0, tz: 0, t: 0, a: 0, walk: 0 }); }
  }
  function aliados() { ALI = S.party.filter(function (bi) { return S.bots[bi]; }).map(function (bi, k) { return { bi: bi, x: PL.x - 1 + k * 2, z: PL.z + 1.5, a: 0, walk: 0, cd: 0, hitT: 0, slot: k }; }); }
  function lookDe(bi) { var h = S.bots[bi].h || bi * 37; return { skin: h % 5, shirt: h % C.LOOK.shirt.length, hair: h % C.LOOK.hair.length }; }
  function mover(o, tx, tz, sp, dt) { var dx = tx - o.x, dz = tz - o.z, l = Math.hypot(dx, dz); if (l < 0.3) return false; var m = Math.min(l, sp * dt); o.x += dx / l * m; o.z += dz / l * m; o.a = Math.atan2(dx, dz); o.walk += dt * 9; return true; }
  function vidaSocial(dt) {
    var P0 = W.ZONAS[0];
    GENTE.forEach(function (g) {
      if ((g.t -= dt) <= 0) { g.t = 2 + Math.random() * 5; for (var k = 0; k < 6; k++) { var a = Math.random() * 6.283, d = 3 + Math.random() * 10, x = P0.x + Math.cos(a) * d, z = P0.z + Math.sin(a) * d; if (libre(x, z)) { g.tx = x; g.tz = z; break; } } }
      if (g.tx) mover(g, g.tx, g.tz, 2.2, dt);
    });
    ALI.forEach(function (a) {
      a.cd -= dt; a.hitT = Math.max(0, a.hitT - dt); if (TR) return;
      var d = Math.hypot(PL.x - a.x, PL.z - a.z); if (d > 25) { a.x = PL.x - 1; a.z = PL.z + 1; }
      var f = null, bd = 8; if (enTierras() && !PL.dead) FOE.forEach(function (q) { if (q.hp <= 0 || q.t === 'sombra' || q.duel) return; var dd = Math.hypot(q.x - PL.x, q.z - PL.z); if (dd < bd) { bd = dd; f = q; } });
      if (f) {
        if (Math.hypot(f.x - a.x, f.z - a.z) > 1.6) { mover(a, f.x, f.z, 6, dt); return; }
        a.a = Math.atan2(f.x - a.x, f.z - a.z); if (a.cd > 0) return; a.cd = 0.8; a.hitT = 0.2;
        var dm = f.max * (f.boss ? 0.02 : 0.07); f.hp -= dm; float(C.fmt(dm), f.x, 2.2, f.z, 'g');
        if (f.hp <= 0) { var r = C.killReward(S, f.t, f.eP); if (r) float('+' + r.g.toFixed(1) + ' poder  +● ' + r.o, f.x, 2.8, f.z, 'g'); var gg = C.friendXP(S, a.bi, f.boss ? 5 : 0.5); if (gg) toast(S.bots[a.bi].n + ' te regaló ' + gg + ' ◆ (¡amistad!)'); }
        return;
      }
      var tx = PL.x - Math.sin(PL.a) * 2 + Math.cos(PL.a) * (a.slot ? 1.3 : -1.3), tz = PL.z - Math.cos(PL.a) * 2 - Math.sin(PL.a) * (a.slot ? 1.3 : -1.3);
      if (Math.hypot(tx - a.x, tz - a.z) > 1) mover(a, tx, tz, d > 8 ? 10 : 6.5, dt);
    });
  }
  function dibujaGente() {
    GENTE.forEach(function (g) { var b = S.bots[g.bi]; person(g.x, g.z, g.a, lookDe(g.bi), hexRGB(C.EL[b.el].c), g.walk, 0, 1); });
    if (!TR) ALI.forEach(function (a) { var b = S.bots[a.bi]; person(a.x, a.z, a.a, lookDe(a.bi), hexRGB(C.EL[b.el].c), a.walk, a.hitT, 1); part('cil', a.x, 0.06, a.z, 0.7, 0.02, 0.7, 0, hexRGB('#2dffb3'), 1); });
  }
  function charla(t) {
    float(t, PL.x, 3, PL.z, 'g');
    GENTE.forEach(function (g) {
      if (Math.hypot(g.x - PL.x, g.z - PL.z) > 9) return; var b = S.bots[g.bi];
      if (t.indexOf('Amigos') >= 0) setTimeout(function () { var ok = !VISITA && Math.random() < 0.6 && C.addFriend(S, g.bi); float(b.n + ': ' + (ok ? '¡Sí! 🤝' : S.friends.some(function (f) { return f.bi === g.bi; }) ? '¡ya somos amigos! :D' : 'jaja luego'), g.x, 2.8, g.z); if (ok) { toast('¡Nuevo amigo: ' + b.n + '! Invítalo a tu grupo en Menú → Amigos'); save(); } }, 600 + Math.random() * 1200);
      else if (Math.random() < 0.6) setTimeout(function () { float(b.n + ': ' + RESP[Math.random() * RESP.length | 0], g.x, 2.8, g.z); }, 700 + Math.random() * 1500);
    });
  }
  MENU.amigos = 1;
  PANS.amigos = function () {
    var h = '<span class="k">AMIGOS · ' + S.friends.length + ' / 12 · GRUPO ' + S.party.length + ' / 2</span><h2>Amigos</h2><p>Cerca de otros jugadores de la Plaza, abre Chat y di «¿Amigos?». Hasta 2 amigos van en tu grupo: te siguen y pelean contigo en las Tierras Rotas. Cada 25 de amistad te regalan 3 ◆.</p>';
    if (!S.friends.length) h += '<p><b>Aún no tienes amigos. ¡Ve a la Plaza y saluda!</b></p>';
    S.friends.forEach(function (f) { var b = S.bots[f.bi], inP = S.party.indexOf(f.bi) >= 0; if (!b) return; h += fila(C.EL[b.el].ic, esc(b.n) + (inP ? ' · en tu grupo' : ''), '⚡ ' + C.fmt(b.p) + ' · amistad ' + Math.floor(f.af) + '/100 ' + '❤'.repeat(Math.floor(f.af / 25)), bt('party', f.bi, inP ? 'Sacar' : 'Invitar', inP ? 'blk' : 'tea', VISITA || (!inP && S.party.length >= 2))); });
    return h;
  };
  ACTS.party = function (v) { var bi = +v, on = S.party.indexOf(bi) < 0; if (C.setParty(S, bi, on)) { toast(on ? S.bots[bi].n + ' se une a tu grupo 🤝' : S.bots[bi].n + ' salió del grupo'); aliados(); gente(); save(); } renderPan(); };
  ACTS.say = function (v) { closePan(); var t = C.CHAT[+v]; if (t) charla(t); };

  /* ---------- arranque ---------- */
  if (S) { lugares(); petSync(); gente(); aliados(); }
  if (QA && window.__bdp3d) { window.__bdp3d.jefes = function () { return VIVO; }; window.__bdp3d.extra = function () { return EXTRA; }; window.__bdp3d.lugares = lugares; window.__bdp3d.act = function () { act(); }; window.__bdp3d.hit = function () { hit(); }; window.__bdp3d.talk = function (k) { return talk(k); }; }
})();
