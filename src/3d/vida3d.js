/* Brazaletes del Poder · 3D · vida3d.js (Claude B, 21-dic-2026)
   El resto del juego 2D, ahora en 3D: las Tierras Rotas con sus tres anillos (Ecos, Lobos y Bandidos),
   los jefes (Gólem de Obsidiana, Rey Eco y Alfa de Ceniza), el Códice del Origen, los logros, los eventos
   de la semana, el chat seguro con gestos, otros jugadores en la Plaza, los amigos y el grupo, las viñetas de cada acto y la pausa saludable (Ánima).
   tools/build.js lo pega DENTRO del mismo cierre que juego3d.js, después de él: usa sus variables y envuelve
   sus funciones (act, hit, hud, foes, draw, step, meta, tabs). Las secundarias, Bigotes, el ranking, los clanes,
   la granja, la casa y la mascota ya están en juego3d.js (Claude A, 0.13.0) sin cambiar ese archivo. Todas las reglas
   vienen de core.js, igual que en el 2D: la partida es la misma en las dos vistas. */
(function () {
  var act0 = act, hit0 = hit, hud0 = hud, foes0 = foes, draw0 = draw, step0 = step, meta0 = meta;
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

  /* ---------- el Códice: páginas que brillan por el mundo hasta que las lees ---------- */
  var FRAGP = { f1: [6, -11], f2: [-42, -8], f3: [44, -6], f4: [-13, 38], f5: [13, 38], f6: [0, 29], f7: [-8, -46] };
  var EXTRA = [];
  function lugares() {
    EXTRA.forEach(function (e) { var i = W.ESTACIONES.indexOf(e); if (i >= 0) W.ESTACIONES.splice(i, 1); }); EXTRA = [];
    C.FRAG.forEach(function (f) { var p = FRAGP[f.id]; if (p && !S.frag[f.id] && !VISITA) EXTRA.push({ id: 'frag:' + f.id, k: 'frag', frag: f.id, x: p[0], z: p[1], r: 1.7 }); });
    EXTRA.forEach(function (e) { W.ESTACIONES.push(e); });
  }
  act = function () {
    if (!near || busy()) { act0(); return; }
    if (near.k === 'frag') { var f = C.FRAGI[near.frag], r = C.fragTake(S, near.frag); if (r) { save(); lugares(); openPan('page', { f: f, all: r === 'all' }); } return; }
    act0();
  };
  /* el botón de acción del 2D también llama a la versión nueva */
  $('bAct').removeEventListener('click', act0); $('bAct').addEventListener('click', function () { act(); });
  hud = function () {
    hud0(); var a = $('bAct');
    if (near && near.k === 'frag') a.textContent = 'LEER FRAGMENTO';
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
    5: { k: 'ACTO V', t: 'La centésima página', f: [['📖', 'Al Códice le falta una página. No la arrancaron: se borró sola.'], ['🌫️', 'Lo que estaba escrito ahí, la gente lo está olvidando.'], ['✒️', 'Alguien borra las historias. Alguien tiene que volver a contarlas.']] },
    6: { k: 'EPÍLOGO', t: 'Ánima libre', f: [['🎉', 'El Festival del Origen une a todo el pueblo.'], ['✨', 'Tu brazalete ya no mide lo que tienes, sino lo que haces.'], ['📖', 'La historia sigue. Tú también.']] }
  };
  function actoCheck() {
    if (VISITA) return true; if (busy() || TR || QUIET) return false; var a = C.STORY[S.story.i].act;
    if (!ACTOS[a] || S.tips['acto' + a]) return true; S.tips['acto' + a] = 1; save(); openPan('acto', { n: a }); return true;
  }
  step = function (dt) {
    step0(dt); banda(dt); if (!TR && !VISITA) semPaso(dt);
    if ((calT -= dt) <= 0) { calT = 10; calendario(); }
    if (actoVisto !== S.story.i && actoCheck()) actoVisto = S.story.i;
    if (!VISITA && !document.hidden) { sesT += dt; if (sesT >= pausaEn && !busy() && !TR && !QUIET) { pausaEn = sesT + 45 * 60; openPan('pausa', { min: Math.round(sesT / 60) }); } }
    vidaSocial(dt);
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

  /* ---------- los gestos ---------- */
  var GESTO = { t: 0, k: '' };

  /* ---------- dibujo: los enemigos nuevos con su forma y los fragmentos ---------- */
  var BANDIDO = { skin: '#c68642', shirt: '#4a3a52', pants: '#2a1f26', hair: '#1b1b22', pei: 'puas', traje: 'chaleco', ojo: '#e0262f', mad: 1, cinta: '#e0262f', m: 'm_panuelo', mc: '#e0262f' };
  function enemigo(f) {
    var k = f.hp > 0 ? 1 : Math.max(0.01, f.die / 0.6), s = f.t === 'golem' ? 2.2 : f.t === 'reyeco' ? 2 : f.t === 'alfa' ? 1.6 : 1, top = 1.7;
    if (f.t === 'lobo' || f.t === 'alfa') { lobo3(f, s, k, f.t === 'alfa'); top = 1.75 * s; }
    else if (f.t === 'bandido') { person(f.x, f.z, f.a, BANDIDO, null, time * 9, f.wd > 0 ? 0.2 : 0, k); top = 2.85; }
    else if (f.t === 'golem') {
      golem3(f, 1.05 * k, f.wd > 0);
      if (f.wd > 0) part('cil', f.x, 0.04, f.z, 3.2 * (1 - f.wd / C.FOES.golem.wind), 0.03, 3.2 * (1 - f.wd / C.FOES.golem.wind), 0, hexRGB('#e0262f'), 1);
      top = 4.6;
    } else if (f.t === 'reyeco') {
      eco3(f, 1.9, k, true);
      if (f.wd > 0) part('cil', f.x, 0.04, f.z, 2.6, 0.03, 2.6, 0, hexRGB('#a42cff'), 1);
      top = 4.4;
    }
    if (f.t === 'alfa' && (f.wd > 0 || f.st === 'carga')) part('caja', f.x + f.dx * 4.5, 0.05, f.z + f.dz * 4.5, 1.4, 0.03, 9, Math.atan2(f.dx, f.dz), hexRGB('#e0262f'), 1);
    if (f.hp > 0) part('caja', f.x, top, f.z, (f.boss ? 2.2 : 1.1) * C.clamp(f.hp / f.max, 0.02, 1), 0.12, 0.12, CAM.yaw, hexRGB(f.boss ? '#ff2fb3' : '#e0262f'), 1);
  }
  draw = function () {
    var todo = FOE; FOE = todo.filter(function (f) { return !MIOS[f.t]; }); draw0(); FOE = todo;
    todo.forEach(function (f) { if (MIOS[f.t]) enemigo(f); });
    EXTRA.forEach(function (e) {
      gema3(e.x, 1.3 + Math.sin(time * 2.5 + e.x) * 0.15, e.z, hexRGB('#39c8ff'), 1.5);
    });
    dibujaGente(); if (!TR && !VISITA) semPinta();
    if (!VISITA && !TR) NPCPOS.forEach(function (e) { var sq = C.sideFor(S, e.npc); if (sq && (!sq.st || C.sideReady(S, sq.q.id))) part('caja', e.x, 3.3 + Math.sin(time * 4) * 0.15, e.z, 0.18, 0.55, 0.18, time, hexRGB(sq.st ? '#2dffb3' : '#f0b429'), 1); });
    if (GESTO.t > 0 && GESTO.k === 'baile') PL.a += DT * 9;
  };

  /* ---------- paneles nuevos: Logros, Códice, Amigos, Chat, las viñetas y la pausa (Clan y Ranking son de juego3d.js) ---------- */
  MENU.clan = MENU.logros = MENU.codice = MENU.rank = MENU.chat = MENU.ajus = 1;
  tabs = function (on) {
    return '<div class="tabs">' + [['mision', 'Misión'], ['ruta', 'La Ruta'], ['novela', 'Novela'], ['coop', 'En compañía'], ['cron', 'Crónicas'], ['tablon', 'Tablón'], ['clan', 'Clan'], ['logros', 'Logros'], ['codice', 'Códice'], ['rank', 'Ranking'], ['armario', 'Armario'], ['tienda', 'Tienda'], ['amigos', 'Amigos'], ['chat', 'Chat'], ['ajus', 'Ajustes']]
      .filter(function (t) { return t[0] === on || RU.abre(t[0]); }).map(function (t) { return '<button data-a="tab" data-v="' + t[0] + '"' + (t[0] === on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + bt('close', '', 'Volver', 'red') + '</div>';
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
  PANS.acto = function (a) {
    var A = ACTOS[a.n]; return '<span class="k">' + esc(A.k) + ' · ÁNIMA · VIÑETAS</span><h2>' + esc(A.t) + '</h2>' + A.f.map(function (v) { return '<div class="vin"><b style="font-size:28px">' + v[0] + '</b> ' + esc(v[1]) + '</div>'; }).join('') + bt('close', '', 'Seguir la historia', 'red');
  };
  PANS.pausa = function (a) {
    return '<span class="k">PAUSA SALUDABLE · ' + a.min + ' MIN</span><h2>¿Un respiro?</h2><p>Llevas <b>' + a.min + ' minutos</b> jugando. Buen momento para estirarte, tomar agua y descansar la vista mirando algo lejano unos segundos.</p>' + bt('close', '', 'Seguir jugando', 'tea') + ' ' + bt('pausaSalir', '', 'Guardar y salir', 'red');
  };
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
      if (t === C.CHAT[8]) setTimeout(function () { var ok = !VISITA && Math.random() < 0.6 && C.addFriend(S, g.bi); float(b.n + ': ' + (ok ? '¡Sí! 🤝' : S.friends.some(function (f) { return f.bi === g.bi; }) ? '¡ya somos amigos! :D' : 'jaja luego'), g.x, 2.8, g.z); if (ok) { toast('¡Nuevo amigo: ' + b.n + '! Invítalo a tu grupo en Menú → Amigos'); save(); } }, 600 + Math.random() * 1200);
      else if (Math.random() < 0.6) setTimeout(function () { float(b.n + ': ' + RESP[Math.random() * RESP.length | 0], g.x, 2.8, g.z); }, 700 + Math.random() * 1500);
    });
  }
  MENU.amigos = 1;
  PANS.amigos = function () {
    var h = '<span class="k">AMIGOS · ' + S.friends.length + ' / 12 · GRUPO ' + S.party.length + ' / 2</span><h2>Amigos</h2><p>Cerca de otros aprendices en la Plaza, abre Chat y di «¿Amigos?». Hasta 2 amigos van en tu grupo: te siguen y pelean contigo en las Tierras Rotas. Cada 25 de amistad te regalan 3 ◆.</p>';
    if (!S.friends.length) h += '<p><b>Aún no tienes amigos. ¡Ve a la Plaza y saluda!</b></p>';
    S.friends.forEach(function (f) { var b = S.bots[f.bi], inP = S.party.indexOf(f.bi) >= 0; if (!b) return; h += fila(C.EL[b.el].ic, esc(b.n) + (inP ? ' · en tu grupo' : ''), '⚡ ' + C.fmt(b.p) + ' · amistad ' + Math.floor(f.af) + '/100 ' + '❤'.repeat(Math.floor(f.af / 25)), bt('party', f.bi, inP ? 'Sacar' : 'Invitar', inP ? 'blk' : 'tea', VISITA || (!inP && S.party.length >= 2))); });
    return h;
  };
  ACTS.party = function (v) { var bi = +v, on = S.party.indexOf(bi) < 0; if (C.setParty(S, bi, on)) { toast(on ? S.bots[bi].n + ' se une a tu grupo 🤝' : S.bots[bi].n + ' salió del grupo'); aliados(); gente(); save(); } renderPan(); };
  ACTS.say = function (v) { closePan(); var t = C.CHAT[+v]; if (t) { charla(t); COOP.di(+v); } };

  /* ---------- la semilla de tinta (C.SEM): el cometa cae en las Tierras Rotas y el Tintero está a la entrada de la Plaza ---------- */
  var TIN = { x: 6, z: 12.5 }, sT = 45, sCom = null, sSem = null, sLl = 0, sEt = 0, sSal = 0, AZ = [0.22, 0.78, 1];
  function semPaso(dt) {
    PL.freno = sLl ? C.semVel(sEt) : 1; if (PL.dead) { if (sLl) { sLl = sEt = 0; sT = C.SEM.cada; toast('La semilla se rompió al caer. Caerá otro cometa.', true); } return; }
    if (sCom) { if ((sCom.t -= dt) <= 0) { sSem = { x: sCom.x, z: sCom.z, t: C.SEM.espera }; sCom = null; chispas(sSem.x, 1, sSem.z, AZ, 50); EFE.push({ k: 'onda', x: sSem.x, z: sSem.z, c: AZ, r: 4, l: 0.6, m: 0.6 }); } return; }
    if (sSem) { if ((sSem.t -= dt) <= 0) { sSem = null; sT = C.SEM.cada; toast('La semilla se secó. Caerá otro cometa.', true); } else if (Math.hypot(PL.x - sSem.x, PL.z - sSem.z) < 1.5) { sSem = null; sLl = 0.001; sEt = 1; sSal = 3; toast('¡Llevas la semilla! Crece mientras la cargas; plántala en el Tintero de la Plaza.'); } return; }
    if (sLl) {
      sLl += dt; var e = C.semEtapa(sLl); if (e > sEt) { sEt = e; float('¡CRECE! x' + e, PL.x, 3.6, PL.z, 'g'); }
      if ((sSal -= dt) <= 0) { sSal = 7 - sEt; if (FOE.filter(function (f) { return f.ar === 'caza' && f.hp > 0; }).length < 2 + sEt) for (var k = 0, a = Math.random() * 6.283; k < 8; k++, a += 0.8) { var x = PL.x + Math.cos(a) * 7, z = PL.z + Math.sin(a) * 7; if (libre(x, z)) { mk('eco', x, z, C.ringPower(S, 0), { ar: 'caza' }); chispas(x, 1, z, [0.6, 0.2, 1], 14); break; } } }
      if (Math.hypot(PL.x - TIN.x, PL.z - TIN.z) < 2.4) {
        var r = C.semPlanta(S, sEt, Math.random); sLl = sEt = 0; sT = C.SEM.cada; FOE.forEach(function (f) { if (f.ar === 'caza') f.hp = 0; }); chispas(TIN.x, 1.6, TIN.z, AZ, 60); EFE.push({ k: 'onda', x: TIN.x, z: TIN.z, c: AZ, r: 5, l: 0.7, m: 0.7 });
        toast('¡Floreció! x' + r.e + ': +● ' + C.fmt(r.o) + ' +✧' + r.ch); if (r.b) toast((r.b.nu ? '¡Nuevo bicho de tinta: ' : 'Subió de nivel: ') + C.BICHI[r.b.id].n); save();
      } return;
    }
    if (enTierras() && (sT -= dt) <= 0) for (var j = 0; j < 30; j++) { var b = Math.random() * 6.283, q = 4 + Math.random() * 10, X = TZ.x + Math.cos(b) * q, Y = TZ.z + 2 + Math.sin(b) * q; if (libre(X, Y) && Math.hypot(X - PL.x, Y - PL.z) > 5) { sCom = { x: X, z: Y, t: 3 }; toast('☄ ¡Cometa de tinta! Trae su semilla al Tintero de la Plaza.'); break; } }
  }
  function semBola(x, y, z, e) { var r = 0.22 + e * 0.11; part('esf', x, y, z, r, r * 1.15, r, time, [0.07, 0.16, 0.28], 0); part('esf', x - r * 0.35, y + r * 0.4, z + r * 0.5, r * 0.32, r * 0.32, r * 0.32, 0, AZ, 1); part('cono', x, y + r * 1.25, z, 0.1, 0.3, 0.1, time, [0.18, 1, 0.7], 0); for (var i = 0; i < e; i++) part('esf', x + Math.cos(time * 2 + i * 6.283 / e) * (r + 0.3), y, z + Math.sin(time * 2 + i * 6.283 / e) * (r + 0.3), 0.07, 0.07, 0.07, 0, AZ, 1); }
  function semPinta() {
    part('cil', TIN.x, 0.55, TIN.z, 0.95, 1.1, 0.95, 0, [0.11, 0.16, 0.27], 0); part('cil', TIN.x, 1.2, TIN.z, 0.6, 0.25, 0.6, 0, [0.06, 0.09, 0.16], 0); part('cil', TIN.x, 1.34, TIN.z, 0.45, 0.04, 0.45, 0, AZ, 1);
    if (sLl) { part('aro', TIN.x, 0.12, TIN.z, 2.4, 0.3, 2.4, 0, AZ, 1); semBola(PL.x, 2.9 + sEt * 0.12 + Math.sin(time * 5) * 0.06, PL.z, sEt); }
    if (sSem) { semBola(sSem.x, 0.8 + Math.sin(time * 4) * 0.12, sSem.z, 1); part('cil', sSem.x, 4, sSem.z, 0.09, 8, 0.09, 0, AZ, 1); }
    if (sCom) { var k = sCom.t / 3; part('cil', sCom.x, 0.05, sCom.z, 1.7, 0.03, 1.7, 0, [0.05, 0.05, 0.08], 0); part('aro', sCom.x, 0.1, sCom.z, 1.7, 0.2, 1.7, 0, AZ, 1); part('esf', sCom.x + k * 6, 0.5 + k * 16, sCom.z - k * 6, 0.55, 0.55, 0.55, time * 5, [0.06, 0.06, 0.1], 0); for (var i = 1; i < 6; i++) part('esf', sCom.x + (k + i * 0.05) * 6, 0.5 + (k + i * 0.05) * 16, sCom.z - (k + i * 0.05) * 6, 0.4 - i * 0.06, 0.4 - i * 0.06, 0.4 - i * 0.06, 0, AZ, 1); }
  }
  SEM3 = { meta: function () { return TR ? null : sLl ? TIN : sSem || sCom; }, qa: function (o) { if (o.t !== undefined) sT = o.t; if (o.lleva) { sLl = o.lleva; sEt = C.semEtapa(sLl); sSem = sCom = null; } return { t: sT, com: sCom, sem: sSem, lleva: sLl, et: sEt, tin: TIN }; } };

  /* ---------- arranque ---------- */
  if (S) { lugares(); gente(); aliados(); }
  if (QA && window.__bdp3d) { window.__bdp3d.jefes = function () { return VIVO; }; window.__bdp3d.extra = function () { return EXTRA; }; window.__bdp3d.lugares = lugares; window.__bdp3d.act = function () { act(); }; window.__bdp3d.hit = function () { hit(); }; window.__bdp3d.talk = function (k) { return talk(k); }; }
})();
