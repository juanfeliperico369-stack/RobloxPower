/* BRAZALETES DEL PODER · coop.js — tu partida en compañía (hasta 4 personas), sin servidores del juego:
   quien crea la sala es el servidor (WebRTC) y decide todo lo compartido; cada quien guarda SU partida.
   · En la misma red Wi-Fi (o compartiendo internet / Bluetooth del teléfono) no sale nada de tu casa.
   · Por internet se usa un servidor público STUN solo para que los dos equipos se encuentren.
   La invitación es un código que se copia y se pega. Los mensajes son datos con límites: nunca texto libre ni HTML. */
var COOP = (function () {
  var C = window.BDP, H = null, U = null, MAXP = 3, V = 1;
  var X = { rol: '', yo: 0, gente: {}, reto: null, inter: 0, paso: '', codigo: '', pc: null, msg: '', mis: null, host: '' }, PCS = {}, sigId = 1, acum = {}, tEnv = 0, tPos = 0;
  var OKEV = { train: 1, kill: 1, fish: 1, cook: 1, harvest: 1, chest: 1, build: 1, anvil: 1, perf: 1 };
  function ent(v, a, z) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= a && v <= z; }
  function num(v, m) { return typeof v === 'number' && isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0; }
  function soporta() { return typeof RTCPeerConnection === 'function'; }
  function activos() { return Object.keys(PCS).filter(function (k) { return PCS[k].on; }); }

  /* ---------- códigos cortos: solo viaja lo imprescindible de la conexión ---------- */
  function b64(o) { var t = unescape(encodeURIComponent(JSON.stringify(o))); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64(t) { try { t = String(t).replace(/\s+/g, ''); if (t.length < 20 || t.length > 6000) return null; return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return null; } }
  function resumen(sdp, tipo) {
    var g = function (r) { var m = sdp.match(r); return m ? m[1] : ''; }, cs = [], vistos = {};
    (sdp.match(/a=candidate:[^\r\n]+/g) || []).forEach(function (l) { var p = l.slice(12).split(' '); if (p[2].toLowerCase() !== 'udp' || cs.length >= 6) return; var k = p[4] + ':' + p[5]; if (vistos[k]) return; vistos[k] = 1; cs.push([p[4], +p[5], p[7] === 'srflx' ? 1 : 0, +p[3]]); });
    return b64({ v: V, t: tipo, u: g(/a=ice-ufrag:([^\r\n]+)/), p: g(/a=ice-pwd:([^\r\n]+)/), f: g(/a=fingerprint:sha-256 ([^\r\n]+)/i).replace(/:/g, ''), c: cs });
  }
  function armar(cod, tipo) {
    var o = deB64(cod); if (!o || o.v !== V || o.t !== tipo) return null;
    if (!/^[\w+\/-]{4,64}$/.test(o.u) || !/^[\w+\/-]{20,128}$/.test(o.p) || !/^[0-9A-Fa-f]{64}$/.test(o.f) || !Array.isArray(o.c) || o.c.length > 6) return null;
    var L = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', 'a=ice-ufrag:' + o.u, 'a=ice-pwd:' + o.p, 'a=fingerprint:sha-256 ' + o.f.toUpperCase().match(/../g).join(':'), 'a=setup:' + (tipo === 'offer' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:65536'];
    for (var i = 0; i < o.c.length; i++) { var c = o.c[i]; if (!Array.isArray(c) || !/^[0-9A-Za-z.:-]{3,64}$/.test(c[0]) || !ent(c[1], 1, 65535) || !ent(c[3], 0, 4294967295)) return null; L.push('a=candidate:' + (i + 1) + ' 1 udp ' + c[3] + ' ' + c[0] + ' ' + c[1] + ' typ ' + (c[2] ? 'srflx raddr 0.0.0.0 rport 0' : 'host')); }
    return { type: tipo, sdp: L.join('\r\n') + '\r\n' };
  }
  function nuevaPC() { return new RTCPeerConnection({ iceServers: X.inter ? [{ urls: 'stun:stun.l.google.com:19302' }] : [] }); }
  function reunir(pc) { return new Promise(function (ok) { if (pc.iceGatheringState === 'complete') { ok(); return; } var f = function () { if (pc.iceGatheringState === 'complete') ok(); }; pc.addEventListener('icegatheringstatechange', f); setTimeout(ok, 4000); }); }

  /* ---------- crear sala, invitar, unirse ---------- */
  function invitar() {
    if (!soporta()) { H.toast('Este dispositivo no permite partidas en compañía', 1); return; }
    if (activos().length >= MAXP) { H.toast('La sala está llena (4 personas)', 1); return; }
    X.rol = 'host'; X.yo = 0; X.paso = 'espera'; X.codigo = ''; if (X.pc) { try { X.pc.close(); } catch (e) { } } H.re();
    Object.keys(PCS).forEach(function (k) { if (!PCS[k].on) delete PCS[k]; });
    var pc = X.pc = nuevaPC(), id = sigId++, ch = pc.createDataChannel('bdp'); conectar(ch, id, pc);
    pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return reunir(pc); }).then(function () { if (X.pc !== pc) return; X.codigo = resumen(pc.localDescription.sdp, 'offer'); X.paso = 'invita'; H.re(); }).catch(function () { falla('No se pudo crear la invitación'); });
  }
  function aceptar(cod) { /* el anfitrión pega la respuesta */
    var d = armar(cod, 'answer'); if (!d || !X.pc) { H.toast('Ese código de respuesta no es válido', 1); return; }
    X.pc.setRemoteDescription(d).then(function () { X.paso = 'uniendo'; H.re(); }).catch(function () { H.toast('Ese código de respuesta no es válido', 1); });
  }
  function unirme(cod) {
    if (!soporta()) { H.toast('Este dispositivo no permite partidas en compañía', 1); return; }
    var d = armar(cod, 'offer'); if (!d) { H.toast('Ese código de invitación no es válido', 1); return; }
    salir(1); X.rol = 'guest'; X.paso = 'espera'; X.codigo = ''; H.re();
    var pc = X.pc = nuevaPC(); pc.ondatachannel = function (ev) { conectar(ev.channel, 0, pc); };
    pc.setRemoteDescription(d).then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); }).then(function () { return reunir(pc); }).then(function () { if (X.pc !== pc) return; X.codigo = resumen(pc.localDescription.sdp, 'answer'); X.paso = 'responde'; H.re(); }).catch(function () { falla('No se pudo leer la invitación'); });
  }
  function falla(t) { X.paso = ''; X.codigo = ''; if (X.rol === 'guest') X.rol = ''; H.toast(t, 1); H.re(); }
  function salir(callado) {
    Object.keys(PCS).forEach(function (k) { try { PCS[k].ch.close(); PCS[k].pc.close(); } catch (e) { } }); PCS = {}; if (X.pc) { try { X.pc.close(); } catch (e2) { } }
    var i = X.inter; X = { rol: '', yo: 0, gente: {}, reto: null, inter: i, paso: '', codigo: '', pc: null, msg: '', mis: null, host: '' }; acum = {}; if (!callado) { H.toast('Saliste de la sala'); H.re(); }
  }
  function conectar(ch, id, pc) {
    var q = PCS[id] = { ch: ch, pc: pc, on: 0, n: 0, t: Date.now() };
    ch.onopen = function () { q.on = 1; X.pc = null; X.codigo = ''; X.paso = ''; manda(q, hola(X.yo)); if (X.rol === 'host') { manda(q, { k: 'id', i: id }); Object.keys(X.gente).forEach(function (g) { manda(q, X.gente[g].hola); }); manda(q, estado()); } H.sfx('win'); H.toast('¡Ya están en la misma partida! 🤝'); H.re(); };
    ch.onmessage = function (ev) { var a = Date.now(); if (a - q.t > 1000) { q.t = a; q.n = 0; } if (++q.n > 80 || typeof ev.data !== 'string' || ev.data.length > 1500) return; var m = null; try { m = JSON.parse(ev.data); } catch (e) { return; } if (m && typeof m === 'object') recibe(m, id, q); };
    ch.onclose = function () { if (!PCS[id]) return; delete PCS[id]; if (X.rol === 'host') { quita(id); todos({ k: 'fuera', i: id }); H.re(); } else if (X.rol === 'guest') { salir(1); H.toast('La sala se cerró. Tu partida está guardada.'); H.re(); } };
    pc.onconnectionstatechange = function () { if (pc.connectionState === 'failed') { if (q.on) ch.onclose(); else { delete PCS[id]; falla('No se pudo conectar. Prueben en la misma red Wi-Fi o activen «Por internet»'); } } };
  }
  function manda(q, m) { try { if (q.ch.readyState === 'open' && q.ch.bufferedAmount < 60000) q.ch.send(JSON.stringify(m)); } catch (e) { } }
  function todos(m, menos) { Object.keys(PCS).forEach(function (k) { if (+k !== menos) manda(PCS[k], m); }); }
  function quita(id) { var g = X.gente[id]; if (g) H.toast(g.n + ' salió de la sala'); delete X.gente[id]; }

  /* ---------- mensajes ---------- */
  function hola(i) { var S = H.S(), v = {}; C.VISK.forEach(function (k) { v[k] = S.vis[k]; }); return { k: 'hola', i: i, n: S.name, l: [S.look.skin, S.look.shirt, S.look.hair], el: C.eqB(S).el, nv: S.niv.l, p: Math.floor(C.poder(S)), tt: S.title, v: v }; }
  function estado() { var S = H.S(), o = C.stepObj(S), p = C.stepProg(S); return { k: 'est', r: X.reto ? { i: X.reto.i, n: X.reto.n, t: Math.max(0, Math.round((X.reto.f - Date.now()) / 1000)) } : null, m: o && o.k !== 'none' ? { i: S.story.i, a: Math.floor(p[0]), b: p[1] } : null }; }
  function limpiaHola(m) {
    var L = C.LOOK, l = Array.isArray(m.l) ? m.l : [], v = {}, vv = m.v && typeof m.v === 'object' ? m.v : {};
    C.VISK.forEach(function (k) { var c = typeof vv[k] === 'string' && Object.prototype.hasOwnProperty.call(C.COSMI, vv[k]) ? C.COSMI[vv[k]] : null; v[k] = c && c.cat === k ? c.id : ''; });
    var el = typeof m.el === 'string' && Object.prototype.hasOwnProperty.call(C.EL, m.el) ? m.el : 'fuego', tt = C.migrate({ name: 'X', stats: { fue: 1, tec: 1, esp: 1 }, title: m.tt }).title;
    return { n: C.cleanName(m.n) || 'Héroe', l: [ent(l[0], 0, L.skin.length - 1) ? l[0] : 0, ent(l[1], 0, L.shirt.length - 1) ? l[1] : 0, ent(l[2], 0, L.hair.length - 1) ? l[2] : 0], el: el, nv: ent(m.nv, 1, 100) ? m.nv : 1, p: Math.max(0, num(m.p, 1e15)), tt: tt, v: v };
  }
  function recibe(m, de, q) {
    var host = X.rol === 'host', id = host ? de : ent(m.i, 0, 9999) ? m.i : -1;
    if (m.k === 'hola') { if (id < 0 || (!host && id === X.yo && X.yo)) return; if (!X.gente[id] && Object.keys(X.gente).length >= MAXP) return; var g = limpiaHola(m), vj = X.gente[id]; g.pos = vj && vj.pos; g.hola = { k: 'hola', i: id, n: g.n, l: g.l, el: g.el, nv: g.nv, p: g.p, tt: g.tt, v: g.v }; X.gente[id] = g; if (!vj) H.toast(g.n + ' está en tu partida 🤝'); if (host) todos(g.hola, de); H.re(); return; }
    if (m.k === 'id' && !host) { if (ent(m.i, 1, 9999)) X.yo = m.i; return; }
    var gg = X.gente[id];
    if (m.k === 'pos' && gg) { if (typeof m.z !== 'string' || m.z.length > 16) return; var P = { z: m.z, w: m.w === 3 ? 3 : 2, x: num(m.x, 1e5), y: num(m.y, 1e5), d: num(m.d, 10), a: m.a ? 1 : 0, t: Date.now() }; gg.pos = P; if (!gg.dib || gg.dib.z !== P.z || gg.dib.w !== P.w || Math.hypot(gg.dib.x - P.x, gg.dib.y - P.y) > (P.w === 3 ? 12 : 400)) gg.dib = { z: P.z, w: P.w, x: P.x, y: P.y, d: P.d, walk: 0, mv: 0, atk: 0 }; if (host) todos({ k: 'pos', i: id, z: P.z, w: P.w, x: P.x, y: P.y, d: P.d, a: P.a }, de); return; }
    if (m.k === 'di' && gg) { if (!ent(m.c, 0, C.CHAT.length - 1)) return; gg.bub = { t: C.CHAT[m.c], life: 4 }; H.toast(gg.n + ': ' + C.CHAT[m.c]); if (host) todos({ k: 'di', i: id, c: m.c }, de); return; }
    if (m.k === 'fuera' && !host) { quita(id); H.re(); return; }
    if (m.k === 'ap' && host && gg && Array.isArray(m.e)) { var ah = Date.now(), cupo = Math.min(80, (q.cu === undefined ? 80 : q.cu) + (ah - (q.ap || ah)) * 0.04); q.ap = ah; /* con tope por segundo: nadie termina la misión de otro de golpe, y una entrega que llega tarde no se pierde */
      m.e.slice(0, 12).forEach(function (x) { if (!x || !OKEV[x.t] || !ent(x.n, 1, 60) || cupo < x.n) return; cupo -= x.n; aporta(x.t, { st: typeof x.s === 'string' ? x.s : undefined, type: typeof x.y === 'string' ? x.y : undefined }, x.n, 1); }); q.cu = cupo; return; }
    if (m.k === 'est' && !host) {
      var r = m.r && ent(m.r.i, 0, C.RETOS.length - 1) ? m.r : null; X.reto = r ? { i: r.i, n: Math.max(0, num(r.n, 1e6)), f: Date.now() + Math.max(0, num(r.t, 3600)) * 1000 } : null;
      X.mis = m.m && ent(m.m.i, 0, C.STORY.length - 1) ? { t: C.STORY[m.m.i].t, a: num(m.m.a, 1e12), b: num(m.m.b, 1e12) } : null; H.re('coop'); return;
    }
    if (m.k === 'gana' && !host && ent(m.r, 0, C.RETOS.length - 1) && X.reto && X.reto.i === m.r) premio(m.r);
  }
  /* todo lo que hace el equipo suma al reto y a la misión de historia de quien creó la sala */
  function aporta(t, d, n, deOtro) {
    if (X.reto && C.retoMatch(X.reto.i, t, d)) { X.reto.n += n; X.suc = 1; if (X.reto.n >= C.RETOS[X.reto.i].n) { var i = X.reto.i; todos({ k: 'gana', r: i }); premio(i); } }
    if (deOtro) { var S = H.S(), o = C.stepObj(S); if (o && o.k !== 'oro' && C.match(o, t, d)) { S.story.n += n; X.suc = 1; } }
  }
  function premio(i) { var S = H.S(); X.reto = null; C.retoPrem(S, i); H.sfx('win'); H.toast('¡Reto cumplido entre todos! ' + C.RETOS[i].t + ' · +10 ◆'); H.save(); H.re(); }
  function reto(i) { if (X.rol !== 'host' || !C.RETOS[i]) return; X.reto = { i: i, n: 0, f: Date.now() + 1200000 }; todos(estado()); H.toast('Reto en marcha: ' + C.RETOS[i].t); H.re(); }
  C.onEv = function (s, t, d) {
    if (!X.rol || !H || s !== H.S() || !OKEV[t]) return; var n = Math.max(1, Math.round(d.n || 1)); if (X.rol === 'host') { aporta(t, d, n, 0); return; }
    var k = t + '|' + (d.st || '') + '|' + (d.type || ''); acum[k] = (acum[k] || 0) + n;
  };
  function tic(dt) { /* lo llama cada vista en su bucle */
    if (!X.rol || !activos().length) return; tPos += dt; tEnv += dt;
    if (tPos > .12) { tPos = 0; var p = H.pos(); if (p) { p.k = 'pos'; p.i = X.yo; todos(p); } }
    if (tEnv > 1) { tEnv = 0; if (X.rol === 'guest') { var e = Object.keys(acum).slice(0, 12).map(function (k) { var q = k.split('|'), n = Math.min(60, acum[k]); return { t: q[0], s: q[1] || undefined, y: q[2] || undefined, n: n }; }); acum = {}; if (e.length) manda(PCS[0], { k: 'ap', e: e }); } else { if (X.reto && Date.now() > X.reto.f) { X.reto = null; X.suc = 1; H.toast('Se acabó el tiempo del reto. ¡Otra vez!'); H.re(); } if (X.suc || !(X.lat = ((X.lat || 0) + 1) % 5)) { X.suc = 0; todos(estado()); } } }
    Object.keys(X.gente).forEach(function (k) { var g = X.gente[k], q = g.dib, P = g.pos; if (g.bub && (g.bub.life -= dt) <= 0) g.bub = null; if (!q || !P) return; var f = Math.min(1, dt * 9), dx = P.x - q.x, dy = P.y - q.y; q.mv = Math.hypot(dx, dy) > (P.w === 3 ? .06 : 2.5) ? 1 : 0; q.x += dx * f; q.y += dy * f; q.d = P.d; q.atk = P.a; if (q.mv) q.walk += dt * 11; });
  }
  function cerca(z, w) { return Object.keys(X.gente).map(function (k) { return X.gente[k]; }).filter(function (g) { return g.dib && g.dib.w === w && (w === 3 || g.dib.z === z) && Date.now() - g.pos.t < 6000; }); }
  function di(c) { if (X.rol) todos({ k: 'di', i: X.yo, c: c }); }

  /* ---------- panel ---------- */
  function panel() {
    var h = '<div class="ru">' + U.cinta('#2a2060', X.rol ? 'SALA ABIERTA · ' + (Object.keys(X.gente).length + 1) + ' / 4' : 'HASTA 4 PERSONAS', 'En compañía', 'Cada quien juega con su personaje y guarda su propia partida.');
    if (!soporta()) return h + '<div class="ruV">Este dispositivo no permite partidas en compañía.</div></div>';
    if (H.visita()) return h + '<div class="ruV">Crea tu personaje primero y vuelve aquí.</div></div>';
    var L = Object.keys(X.gente);
    if (L.length) h += '<div class="ruV"><b>Están contigo</b>' + L.map(function (k) { var g = X.gente[k]; return '<div>' + C.EL[g.el].ic + ' <strong>' + H.esc(g.n) + '</strong> · NV ' + g.nv + ' · ⚡ ' + C.fmt(g.p) + (g.tt ? ' · ' + H.esc(g.tt) : '') + (g.pos && C.ZONES[g.pos.z] ? ' · ' + C.ZONES[g.pos.z].n : '') + '</div>'; }).join('') + '</div>';
    if (X.reto) { var R = C.RETOS[X.reto.i], q = Math.min(R.n, X.reto.n); h += '<div class="ruV osc" style="--ru:#2dffb3"><b>' + R.ic + ' ' + R.t + '</b>' + R.d + '.<div class="ruB"><i style="width:' + q / R.n * 100 + '%"></i></div>' + q + ' / ' + R.n + ' · quedan ' + Math.max(0, Math.ceil((X.reto.f - Date.now()) / 60000)) + ' min</div>'; }
    if (X.rol === 'guest' && X.mis) h += '<div class="ruV"><b>Misión de la sala: ' + X.mis.t + '</b>Lo que hagas también ayuda a esta misión.' + (X.mis.b > 1 ? ' ' + C.fmt(X.mis.a) + ' / ' + C.fmt(X.mis.b) : '') + '</div>';
    if (X.paso === 'espera') h += '<div class="ruV">Preparando el código…</div>';
    if (X.paso === 'uniendo') h += '<div class="ruV">Conectando… puede tardar unos segundos.</div>';
    if (X.paso === 'invita') h += '<div class="ruV"><b>1 · Envía esta invitación</b><textarea class="ruTa" readonly>' + X.codigo + '</textarea><span class="ruf">El código incluye la dirección de red de tu dispositivo. Envíalo solo a alguien que conozcas.</span><div class="ruR">' + U.b('coCopia', '', 'Copiar', 'tea') + U.b('coEnvia', '', 'Enviar', 'pap') + '</div><b>2 · Pega la respuesta de tu amigo</b><textarea class="ruTa" id="coIn" placeholder="Código de respuesta"></textarea>' + U.b('coAcepta', '', 'Conectar', 'red') + '</div>';
    if (X.paso === 'responde') h += '<div class="ruV"><b>Envía esta respuesta a quien te invitó</b><textarea class="ruTa" readonly>' + X.codigo + '</textarea><div class="ruR">' + U.b('coCopia', '', 'Copiar', 'tea') + U.b('coEnvia', '', 'Enviar', 'pap') + '</div>Cuando la pegue, entrarás solo. No cierres el juego.</div>';
    if (X.rol === 'host' && L.length) h += '<div class="ruV"><b>Retos de la sala</b>Todo lo que haga cualquiera suma. Premio para cada quien: 500 de experiencia, 10 ◆ y oro.<div class="ruP">' + C.RETOS.map(function (r, i) { return '<div class="ruC"><b>' + r.ic + ' ' + r.t + '</b><span>' + r.d + '</span>' + U.b('coReto', i, 'Empezar', 'tea', !!X.reto) + '</div>'; }).join('') + '</div></div>';
    if (!X.paso && X.rol !== 'guest' && L.length < MAXP) h += '<div class="ruV"><b>Invita a alguien</b>Tu partida será la sala: tus misiones de historia avanzan también con lo que haga tu equipo.<div class="ruR">' + U.b('coInv', '', 'Crear invitación', 'red') + U.b('coInter', '', X.inter ? '🌐 Por internet: sí' : '🏠 Solo en mi red', 'pap') + '</div><span class="ruf">«Solo en mi red» funciona sin internet, con el mismo Wi-Fi o compartiendo la conexión del teléfono por Wi-Fi o Bluetooth. «Por internet» usa un servidor público para que los dos equipos se encuentren; ambos verán la dirección de internet del otro, así que juega solo con gente que conozcas.</span></div>';
    if (!X.paso && !X.rol) h += '<div class="ruV"><b>¿Te invitaron?</b><textarea class="ruTa" id="coIn" placeholder="Pega aquí el código de invitación"></textarea>' + U.b('coUne', '', 'Unirme', 'tea') + '</div>';
    if (X.rol) h += '<div class="ruR">' + U.b('coSal', '', X.rol === 'host' ? 'Cerrar la sala' : 'Salir de la sala', 'blk') + '</div>';
    return h + '<p>Solo frases seguras: no hay chat libre.</p></div>';
  }
  function val() { var i = document.getElementById('coIn'); return i ? i.value : ''; }
  function usar(h, u) {
    H = h; U = u; h.paneles.coop = panel; var A = h.acciones;
    A.coInv = invitar; A.coAcepta = function () { aceptar(val()); }; A.coUne = function () { unirme(val()); }; A.coSal = function () { salir(); }; A.coReto = function (v) { reto(+v); };
    A.coInter = function () { X.inter = X.inter ? 0 : 1; h.re(); }; A.coCopia = function () { u.copiar(X.codigo); }; A.coEnvia = function () { u.compartir(X.codigo, 'Juega conmigo a ' + ED.name); };
  }
  return { usar: usar, tic: tic, cerca: cerca, di: di, get x() { return X; }, invitar: invitar, aceptar: aceptar, unirme: unirme, salir: salir, reto: reto, avisa: function () { if (X.rol) todos(hola(X.yo)); } };
})();
