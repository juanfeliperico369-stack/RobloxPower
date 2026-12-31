/* BRAZALETES DEL PODER · interfaz: portada, creación, HUD, diálogos, paneles, minijuegos, guardado, entrada. */
var SKEY = C.SAVE_KEY;
var DLG = { q: null, i: 0, cb: null, full: '', shown: 0, tm: 0 }, PANEL = null, SC = { busy: 0 }, lastRank = -1, installEv = null;

/* ---------- avisos ---------- */
function toast(m, c) { var d = document.createElement('div'); d.className = c || ''; d.textContent = m; var t = $('toast'); t.appendChild(d); while (t.children.length > 3) t.removeChild(t.firstChild); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2800); }
function mk(tag, cls, txt, st) { var e = document.createElement(tag); e.className = cls; e.textContent = txt; if (st) e.style.cssText = st; return e; } /* texto plano: nunca HTML */
function banner(big, small) { var b = $('banner'); b.textContent = ''; b.appendChild(mk('div', 'mega', String(big))); if (small) b.appendChild(mk('span', 'kick', String(small))); }
function whisper(t) { var b = $('banner'); b.textContent = ''; b.appendChild(mk('span', 'kick', String(t), 'color:#c77dff;font-size:24px')); }
function feed(h) { var f = $('feed'), d = document.createElement('div'); d.innerHTML = h; f.appendChild(d); while (f.children.length > 5) f.removeChild(f.firstChild); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 7000); }
function tbar(h) { $('tbar').innerHTML = h; }
function flashScreen() { if (S && S.cfg.calm) return; var f = $('fade'); f.style.background = '#5a0010'; f.classList.add('fl', 'on'); setTimeout(function () { f.classList.remove('on'); setTimeout(function () { f.classList.remove('fl'); f.style.background = '#000'; }, 300); }, 90); }
var tipQ = [], tipT = 0;
function tip(id, text, now) { if (!S || S.tips[id]) return; S.tips[id] = 1; if (now) { tipQ.unshift(text); nextTip(); return; } tipQ.push(text); if (!tipT) nextTip(); }
function nextTip() {
  var c = $('coach'); clearTimeout(tipT); tipT = 0;
  if (!tipQ.length) { c.hidden = true; return; }
  c.innerHTML = '<b>PIP TE DICE:</b>' + esc(tipQ.shift()); c.hidden = false; tipT = setTimeout(nextTip, 6500);
}
$('coach').addEventListener('click', nextTip);
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ---------- HUD ---------- */
function zoneTitle() {
  var z = C.ZONES[MAP.id];
  if (z) { $('zK').textContent = z.k; $('zN').textContent = z.n; }
  else if (mode === 'night') { $('zK').textContent = 'TORNEO · FASE 1'; $('zN').textContent = 'La Noche'; }
  else if (mode === 'cerco') { $('zK').textContent = 'TORNEO · FASE 2'; $('zN').textContent = 'El Cerco'; }
  else { $('zK').textContent = 'TORNEO · DUELO'; $('zN').textContent = TR && TR.boss ? 'Palco de Vant' : 'Arena'; }
}
function hudFull() { lastRank = lastRank < 0 ? C.rankOf(C.poder(S)) : lastRank; hud(); questBox(); }
function hud() {
  if (!S) return;
  var p = C.poder(S); $('cP').textContent = C.fmt(p); $('cO').textContent = C.fmt(S.oro); $('cG').textContent = C.fmt(S.gemas); $('cC').textContent = C.fmt(S.chispas);
  if (P) { $('bHp').style.width = Math.max(0, P.hp / P.cs.maxHp * 100) + '%'; $('bAu').style.width = P.aura + '%'; }
  $('bEn').style.width = (S.en / C.enMax(S) * 100) + '%';
  var E = C.EL[C.eqB(S).el];
  var b = $('bAct'); if (curInter && !paused) { b.hidden = false; if (b.textContent !== curInter.label) b.textContent = curInter.label; } else b.hidden = true;
  var r = C.rankOf(p); if (lastRank >= 0 && r > lastRank) { banner('¡' + C.RANKS[r][1].toUpperCase() + '!', 'Nuevo rango alcanzado'); sfx('up'); vib([30, 30, 60]); }
  lastRank = r; RU.hud($('nivB')); questBox();
  if (P && P.aura >= 100 && mode === 'world' && P.des <= 0) tip('desp', 'Aura al 100 %: toca la cuenta dorada ¡YA! y DESPIERTA. Unos segundos con más fuerza y poderes gratis.');
  if (S && S.cnt.kills >= 8 && mode === 'world') tip('carga', 'Mantén la gema y suéltala cuando brille: golpe cargado, corta los ataques rojos. Deslízala para esquivar.');
  if (P && P.aura >= E.cost && mode === 'world') tip('poder', 'Tu AURA está lista: toca el botón morado de PODER (' + E.sk + ').');
  if (time - (hud.mt || 0) > .2) { hud.mt = time; drawMini(); }
}
function questBox() {
  var st = C.STORY[S.story.i], pr = C.stepProg(S), o0 = C.stepObj(S), u = S.cron.cur;
  if ((!o0 || o0.k === 'none') && u) { var cp = C.cronProg(S); $('qA').textContent = 'CRÓNICA Nº ' + (S.cron.n + 1) + ' · CAPÍTULO ' + (u.c + 1) + '/3'; $('qT').textContent = C.HILOI[u.h].t; $('qH').textContent = C.cronHint(S) + (cp[1] > 1 ? '  ·  ' + cp[0] + '/' + cp[1] : ''); $('qP').style.width = Math.min(100, cp[0] / cp[1] * 100) + '%'; return; }
  $('qA').textContent = (st.act <= 5 ? 'ACTO ' + ['I', 'II', 'III', 'IV', 'V'][st.act - 1] : 'EPÍLOGO') + ' · MISIÓN ' + (S.story.i + 1);
  $('qT').textContent = st.t; $('qH').textContent = C.stepHint(S) + (pr[1] > 1 ? '  ·  ' + C.fmt(pr[0]) + '/' + C.fmt(pr[1]) : '');
  $('qP').style.width = Math.min(100, pr[0] / pr[1] * 100) + '%';
}

/* ---------- diálogos cómic ---------- */
function dialog(lines, cb) {
  if (!lines || !lines.length) { if (cb) cb(); return; }
  if (DLG.q) { var prev = DLG.cb; DLG.q = DLG.q.concat(lines); DLG.cb = function () { if (prev) prev(); if (cb) cb(); }; return; }
  DLG.q = lines; DLG.i = 0; DLG.cb = cb; paused++; $('dlg').hidden = false; showLine();
}
function portrait(cnv, who) {
  var g = cnv.getContext('2d'), L = who === 'yo' ? playerLook() : NPCL[who] || NPCL.nar;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.NPC[who] ? shade(C.NPC[who].c, .45) : '#0f5c66'; g.fillRect(0, 0, cnv.width, cnv.height);
  g.fillStyle = 'rgba(0,0,0,.25)'; for (var y = 0; y < cnv.height; y += 8) for (var x = (y / 8 & 1) * 4; x < cnv.width; x += 8) g.fillRect(x, y, 2, 2);
  g.save(); g.translate(cnv.width / 2, cnv.height + 30); g.scale(3.2, 3.2); drawAvatar(g, 0, 0, L, { dir: 0, el: C.NPC[who] ? C.NPC[who].c : '#fff', mad: who === 'vant' }); g.restore();
}
function showLine() {
  var l = DLG.q[DLG.i], who = l[0], N = C.NPC[who] || { n: who === 'yo' ? S.name : '', c: '#fff' }, cls = who === 'nar' ? 'nar' : who === 'vant' ? 'vil' : '';
  $('dlg').innerHTML = '<div class="panel ' + cls + '">' + (who === 'nar' ? '' : '<canvas width="168" height="200"></canvas>') + '<div style="flex:1;min-width:0"><div class="who" style="color:' + (who === 'nar' ? '#f0b429' : who === 'vant' ? '#c77dff' : '#8a1219') + '">' + esc(N.n || '') + '</div><div class="say"></div></div><div class="nx">▸ TOCA</div></div>';
  var c = $('dlg').querySelector('canvas'); if (c) portrait(c, who);
  DLG.full = l[1].replace(/\{n\}/g, S ? S.name : ''); DLG.shown = 0; clearInterval(DLG.tm);
  var say = $('dlg').querySelector('.say');
  DLG.tm = setInterval(function () { DLG.shown += 2; say.textContent = DLG.full.slice(0, DLG.shown); if (DLG.shown >= DLG.full.length) clearInterval(DLG.tm); }, 22);
  if (who !== 'nar') tone(who === 'vant' ? 160 : 520, .05, 'square', .04);
}
function dlgNext() {
  if (!DLG.q) return;
  if (DLG.shown < DLG.full.length) { DLG.shown = DLG.full.length; clearInterval(DLG.tm); $('dlg').querySelector('.say').textContent = DLG.full; return; }
  DLG.i++; if (DLG.i < DLG.q.length) { showLine(); return; }
  clearInterval(DLG.tm); $('dlg').hidden = true; paused = Math.max(0, paused - 1); var cb = DLG.cb; DLG.q = null; DLG.cb = null; if (cb) cb();
}
$('dlg').addEventListener('pointerdown', function (e) { e.preventDefault(); dlgNext(); });

/* ---------- historia ---------- */
var FLAV = {
  ren: [['ren', 'La técnica vence a la fuerza bruta. Golpea con ritmo: ni muy lento, ni a lo loco.'], ['ren', 'Si te cansas, medita. Tu energía vuelve con cada respiración.'], ['ren', 'Mejorar el equipo del Dojo multiplica todo tu entrenamiento.']],
  tobias: [['tobias', 'Un brazalete mejor nunca se pierde, ni en el torneo. Es lo único que te llevas siempre.'], ['tobias', 'El Espíritu es magia tangible: cuanto más alto, más produce tu negocio.'], ['tobias', 'Las chispas salen de las Tierras Rotas. Sin chispas no hay forja.']],
  kira: [['kira', 'Anillo 1: Ecos y lobos. Anillo 2: bandidos. Anillo 3: rivales y el Gólem. Elige según tu poder.'], ['kira', 'Si ves un círculo rojo en el suelo, sal de ahí. Usa la esquiva: te hace invulnerable un instante.'], ['kira', 'Los rivales también entrenan. Pelean bien y esquivan. Respétalos.']],
  pip: [['pip', '¡Hola, {n}! ¿Sabías que el tablón tiene misiones nuevas cada día?'], ['pip', 'El ranking muestra a los cien mejores de Ánima. ¡Algún día estarás arriba!'], ['pip', 'Si pierdes en el torneo, una parte de tu poder vuelve como Legado. Nada se pierde del todo.']],
  heraldo: [['heraldo', '¡El Torneo Mundial te espera! Cien entran, uno gana.']],
  dax: [['dax', 'Estoy entrenando desde cero. Es raro… pero se siente honesto.'], ['dax', 'Si quedas mal en el torneo, no te rindas. Yo casi lo hago.']],
  nima: [['nima', 'El valor de una persona no cabe en un número, {n}.'], ['nima', 'Ayudar a otros también te hace fuerte. Solo que no sale en el ranking.']],
  elio: [['elio', 'La niebla miente: hace parecer que estás solo. No lo estás.'], ['elio', 'Si la luz baja de 30%, busca llamas o sal. Volver a casa también es ganar.']],
  rosa: [['rosa', '¡Hola, mijo! ¿Ya regaste? La tierra no tiene prisa, pero tampoco se olvida.'], ['rosa', 'Mis ayudantes cosechan aunque tú duermas. Contrata alguno en la mesa de la Granja.']],
  sol: [['sol', '¡Hola, {n}! Soy la Capitana Sol. En Ánima nadie llega lejos solo.'], ['sol', 'Cada semana los clanes suman esfuerzo. Todos reciben premio: el primer puesto, un poco más.'], ['sol', 'Un clan no es para presumir. Es para no rendirse cuando estás cansado.']]
};
function talkTo(key) {
  var o = C.stepObj(S);
  if (o && o.k === 'talk' && C.who(S, o.who) === key) { dialog(C.stepDialog(S, 'd') || [[key, '…']], function () { C.ev(S, 'talk', { who: key }); storyCheck(); }); return; }
  if (o && o.k === 'give' && C.who(S, o.who) === key) {
    if (S.oro >= o.oro) { dialog(C.stepDialog(S, 'd'), function () { S.oro -= o.oro; C.ev(S, 'give', { who: key }); toast('Diste ' + o.oro + ' de oro a Dax 💛', 'ok'); storyCheck(); }); }
    else dialog([[key, 'Necesito ' + o.oro + ' de oro para reconstruir mi taller… Si algún día puedes, te lo agradecería.']]);
    return;
  }
  if (o && o.k === 'choice' && key === 'nima') { showChoice(); return; }
  var sq = C.sideFor(S, key);
  if (sq && sq.st && sq.q.o.k === 'giveCh' && C.giveChispas(S, sq.q.id)) toast('Entregaste ' + sq.q.o.n + ' chispas ✧', 'ok');
  if (sq && sq.st && C.sideReady(S, sq.q.id)) { var q0 = sq.q; dialog(q0.e, function () { C.sideFinish(S, q0.id); sfx('win'); banner('¡SECUNDARIA COMPLETA!', q0.t); toast(rewardText(q0.r) + (q0.title ? ' · título: ' + q0.title : ''), 'gold'); refreshCombat(); save(); hudFull(); }); return; }
  if (sq && !sq.st) { var q1 = sq.q; dialog(q1.d, function () { C.sideAccept(S, q1.id); sfx('up'); toast('Nueva misión secundaria: ' + q1.t, 'ok'); save(); }); return; }
  if (sq && sq.st) { dialog([[key, '(' + sq.q.t + ') ' + sq.q.h + ' · ' + Math.min(sq.st.n, sq.q.o.n) + '/' + sq.q.o.n]]); return; }
  var f = FLAV[key] || [[key, '…']], l = f[(S.cnt.taps + S.cnt.kills + (time | 0)) % f.length];
  dialog([l], function () { if (key === 'ren') openPanel('gear'); else if (key === 'tobias') openPanel('forge'); else if (key === 'heraldo') openPanel('tour'); else if (key === 'sol') openPanel('clan'); else if (key === 'rosa') openPanel('granja'); });
}
function rewardText(r) { var a = []; if (r.oro) a.push('+' + C.fmt(r.oro) + ' oro'); if (r.gemas) a.push('+' + r.gemas + ' gemas'); if (r.chispas) a.push('+' + r.chispas + ' chispas'); return a.length ? 'Recompensa: ' + a.join(' · ') : 'Misión completada'; }
function calma() { return !MAP || (!MAP.dark && !foes().some(function (f) { return dist(f, P) < 240; })); }
function storyCheck(force) {
  if (!S || SC.busy || DLG.q || (mode !== 'world' && !force) || paused) return;
  for (var sid in S.side) { var sx = S.side[sid]; if (sx.s === 1 && !sx.nt && C.sideReady(S, sid)) { sx.nt = 1; toast('Secundaria lista: vuelve con ' + C.NPC[C.SIDEI[sid].who].n + ' ✓', 'gold'); sfx('up'); } }
  if (actoCheck()) return;
  if (!force && !calma()) return;
  if (!force && RU.tic()) return;
  var st = C.STORY[S.story.i];
  if (S.story.seen !== st.id) { S.story.seen = st.id; var i = C.stepDialog(S, 'i'); if (i) { SC.busy = 1; dialog(i, function () { SC.busy = 0; questBox(); }); return; } }
  var dp = C.decPend(S); if (dp) { openPanel('ruDec', dp); return; }
  if (C.stepDone(S)) {
    SC.busy = 1; var e = C.stepDialog(S, 'e');
    var fin = function () { var r = st.r; C.advance(S); sfx('up'); banner('¡MISIÓN COMPLETA!', st.t); toast(rewardText(r || {}), 'gold'); refreshCombat(); save(); hudFull(); SC.busy = 0; RU.aplicar(); if (C.STORY[S.story.i].id === 'c6') setTimeout(showChoice, 1600); };
    if (e) dialog(e, fin); else fin();
    return;
  }
  cronCheck();
}
var CRW = 20; /* respiro entre crónicas (segundos de juego) */
function cronCheck() {
  var u = S.cron.cur;
  if (!u) {
    if (!C.cronOpen(S) || time < CRW) return;
    C.tempSync(S, Date.now()); u = C.cronNew(S); if (!u) return;
    SC.busy = 1; sfx('up'); banner('NUEVA CRÓNICA', C.HILOI[u.h].t);
    dialog(C.cronText(S), function () { SC.busy = 0; tip('cronica', 'Las Crónicas de Ánima nacen de lo que haces: quién te conoce, tus amigos y tu rival. Míralas en Menú → Crónicas.'); toast('📜 ' + C.cronHint(S), 'gold'); save(); questBox(); });
    return;
  }
  if (!C.cronDone(S)) return;
  if (u.c < 2) { C.cronStep(S); SC.busy = 1; sfx('win'); banner('¡CAPÍTULO COMPLETO!', C.HILOI[u.h].t + ' · ' + u.c + '/3'); hudFull(); dialog(C.cronText(S), function () { SC.busy = 0; toast('📜 ' + C.cronHint(S), 'gold'); save(); questBox(); }); return; }
  sfx('up'); openPanel('cronFin');
}
function showChoice() {
  openPanel('choice');
}
var ENDS = {
  compartir: [['nima', 'Rompiste el Brazalete del Origen. Su luz volvió a cada persona de Ánima.'], ['dax', 'El torneo sigue… pero ahora el poder perdido regresa a la gente.'], ['vant', '…Gracias. Por primera vez en años no me siento vacío.'], ['nar', 'FIN · CORAZÓN DE ÁNIMA. El mundo sigue. Tú también.']],
  corona: [['nima', 'Te quedaste con el Brazalete del Origen. Tu poder es inmenso.'], ['vant', 'Ahora lo entiendes. Aquí arriba se está muy solo.'], ['nar', 'FIN · EL NUEVO ANFITRIÓN. Tu historia sigue: la grandeza también se mide en lo que compartes.']]
};

/* ---------- Crónicas de Ánima y Armario ---------- */
function cronHTML() {
  var c = S.cron, tp = C.TEMPI[c.temp] || C.tempOf(Date.now()), u = c.cur, h = '<div class="band"><span class="spaced">TEMPORADA ' + tp.ic + ' ' + tp.n.toUpperCase() + '</span><span class="spaced">' + c.sel + ' SELLOS</span></div><h2 class="mega">Crónicas</h2>';
  if (!C.cronOpen(S)) return h + '<p class="kick">Las Crónicas de Ánima se abren cuando el Heraldo te invita al Torneo Mundial (Acto I). Son historias que nacen de lo que haces y nunca se acaban.</p>';
  h += '<p class="kick">' + tp.d + ' Cada temporada dura 4 semanas y vuelve: nada se pierde para siempre.</p><div class="row" style="margin:6px 0">';
  ['rastro', 'aura', 'capa'].forEach(function (cat, k) { var id = cat + '_' + tp.id, ok = S.cos[id]; h += '<span class="tag ' + (ok ? 'ok' : '') + '">' + (ok ? '✔ ' : C.TEMPSEL[k] + ' sellos · ') + C.COSMI[id].n + '</span> '; });
  h += '</div>';
  if (u) { var p = C.cronProg(S); h += '<div class="film cronfilm"><b class="gold">Nº ' + (c.n + 1) + ' · ' + C.HILOI[u.h].t + ' · capítulo ' + (u.c + 1) + '/3</b><br>' + esc(C.NPC[u.w].n) + ' te pidió ayuda.<br>' + esc(C.cronHint(S)) + ' · ' + p[0] + '/' + p[1] + '</div>'; }
  else h += '<p class="m">Pronto alguien te buscará con una historia nueva.</p>';
  var m = c.mem; h += '<div class="kv" style="margin-top:8px"><b>Ánima te conoce por</b><span>💛 bondad ' + m.b + ' · 🔥 valor ' + m.v + ' · 🧠 ingenio ' + m.i + '</span><b>Tu rival</b><span>' + (c.nem >= 0 ? esc(S.bots[c.nem].n) + ' (te recuerda)' : 'ninguno… por ahora') + '</span></div>';
  h += '<div class="spaced gold" style="margin:12px 0 6px">Tus Anales</div>';
  if (!c.an.length) h += '<p class="m">Aquí quedará escrita tu historia: la que nadie escribió antes que tú.</p>';
  c.an.forEach(function (e) { h += '<div class="film cronfilm"><b class="gold">Nº ' + e.t + '</b> · ' + esc(C.cronAnal(S, e)) + '</div>'; });
  return h;
}

/* ---------- paneles ---------- */
function openPanel(n, a) { if ($('ov').hidden) paused++; $('ov').hidden = false; PANEL = { n: n, a: a, tab: (PANEL && PANEL.n === n && PANEL.tab) || a || '' }; renderPanel(); }
function closePanel() { if (!$('ov').hidden) { $('ov').hidden = true; paused = Math.max(0, paused - 1); } var p = PANEL; PANEL = null; if (S) hudFull(); return p; }
function renderPanel() {
  if (!PANEL) return; var sh = $('ov').querySelector('.sheet'), sc = sh ? sh.scrollTop : 0, fn = PANELS[PANEL.n];
  var h = fn(PANEL.a), pap = ['res', 'cine', 'choice', 'page', 'acto', 'ruNiv', 'ruDec', 'ruAd'].indexOf(PANEL.n) >= 0, nox = ['strat', 'res', 'cine', 'choice', 'page', 'acto', 'pausa', 'ruNiv', 'ruDec', 'ruAd'].indexOf(PANEL.n) >= 0;
  $('ov').innerHTML = '<div class="sheet' + (pap ? ' pap' : '') + '">' + (nox ? '' : '<button class="x" data-a="close" aria-label="Cerrar">✕</button>') + h + '</div>';
  var s2 = $('ov').querySelector('.sheet'); s2.scrollTop = sc; afford();
  var pc = $('ov').querySelector('canvas[data-av]'); if (pc) { var g = pc.getContext('2d'); g.save(); g.translate(pc.width / 2, pc.height - 12); g.scale(2.4, 2.4); drawAvatar(g, 0, 0, playerLook(), { dir: 0, el: brzColor(), aura: auraC() }); g.restore(); }
  TIR.monta();
}
function afford() { var bs = $('ov').querySelectorAll('[data-cost]'); for (var i = 0; i < bs.length; i++) { var c = +bs[i].dataset.cost, k = bs[i].dataset.cur || 'oro'; bs[i].disabled = (S[k] < c) || bs[i].dataset.lock === '1'; } var ls = $('ov').querySelectorAll('[data-live]'); for (i = 0; i < ls.length; i++) ls[i].textContent = C.fmt(S[ls[i].dataset.live]); }
function head(k, t, sub) { return '<div class="band"><span class="spaced">' + k + '</span><span class="spaced">' + C.fmt(S.oro) + ' ●</span></div><h2 class="mega">' + t + '</h2>' + (sub ? '<p class="kick">' + sub + '</p>' : ''); }
function afTxt(el) { var s1 = C.strongVs(el), w1 = C.weakVs(el); return (s1 ? '<br><span class="ok">Fuerte vs ' + C.EL[s1].ic + ' ' + C.EL[s1].n + '</span>' : '') + (w1 ? ' · <span class="bad">débil vs ' + C.EL[w1].ic + ' ' + C.EL[w1].n + '</span>' : ''); }
function item(ic, nm, ds, btn) { return '<div class="it"><div class="ic">' + ic + '</div><div class="tx"><div class="nm">' + nm + '</div><div class="ds">' + ds + '</div></div>' + (btn || '') + '</div>'; }
function bt(a, v, label, cost, cur, cls, lock) { return '<button class="btn sm ' + (cls || '') + '" data-a="' + a + '" data-v="' + (v || '') + '"' + (cost !== undefined ? ' data-cost="' + cost + '" data-cur="' + (cur || 'oro') + '"' : '') + (lock ? ' data-lock="1"' : '') + '>' + label + '</button>'; }
var PANELS = {
  tycoon: function () {
    var h = head('CIUDAD FORJA · TU NEGOCIO', 'Tycoon', 'Tu Espíritu se vuelve magia tangible: producción ×' + C.magia(S).toFixed(2));
    h += '<p class="m">Oro: <b class="gold" data-live="oro"></b> · Producción: <b class="w">' + C.fmt(C.prod(S)) + '/s</b> · Hitos ×2 en nivel 25, 50 y 100.</p><div class="list">';
    C.BLD.forEach(function (d) {
      var n = S.tyc[d.id], c = C.bCost(d.id, n), un = C.bUnlocked(S, d.id);
      h += item(d.ic, d.n + ' · NV ' + n, un ? 'Produce ' + C.fmt(C.bProd(S, d.id)) + '/s · siguiente nivel +' + (d.b * C.bMile(n + 1) * C.magia(S)).toFixed(1) + '/s' : '🔒 Compra primero el edificio anterior', bt('buyB', d.id, C.fmt(c) + ' ●', c, 'oro', '', !un));
    });
    if (S.caja < 8) h += item('🧰', 'Caja fuerte · ' + C.cajaH(S) + ' h', 'Ganancias guardadas mientras no juegas (al 50%).', bt('caja', '', C.fmt(C.cajaCost(S.caja)) + ' ●', C.cajaCost(S.caja)));
    return h + '</div>';
  },
  gear: function () {
    var h = head('DOJO · MAESTRA REN', 'Equipo', 'Multiplica todo lo que entrenas.') + '<div class="list">';
    ['fue', 'tec', 'esp'].forEach(function (k) { var lv = S.gear[k], c = C.gearCost(lv); h += item({ fue: '🥊', tec: '🥋', esp: '🧘' }[k], C.GEAR[k] + ' · NV ' + lv, 'Entrenamiento de ' + k.toUpperCase() + ' ×' + C.gearMul(lv).toFixed(1) + (lv < 20 ? ' → ×' + C.gearMul(lv + 1).toFixed(1) : ' (máximo)'), lv < 20 ? bt('gear', k, C.fmt(c) + ' ●', c) : ''); });
    h += '</div><div class="spaced gold" style="margin:14px 0 6px">Artes marciales · estilos de combate</div><div class="list">';
    Object.keys(C.STYLES).forEach(function (k) { var t = C.STYLES[k], own = S.styles[k], on = S.style === k; h += '<div class="it' + (on ? ' on' : '') + '"><div class="ic">' + t.ic + '</div><div class="tx"><div class="nm">' + t.n + '</div><div class="ds">' + t.d + '</div></div>' + (on ? '<span class="tag gold">Activo</span>' : own ? bt('style', k, 'Usar') : bt('styleBuy', k, C.fmt(C.pr(S, t.c)) + ' ●', C.pr(S, t.c), 'oro', 'red')) + '</div>'; });
    return h + '</div>';
  },
  alq: function () {
    var c = C.elixCost(S.elix), g = C.elixGain(S);
    var h = head('ALQUIMIA', 'Elixires', 'Oro → poder. Cada elixir cuesta un 10% más.');
    h += '<p class="m">Siguiente elixir: <b class="gold">' + C.fmt(c) + ' ●</b> · da <b class="ok">+' + g.toFixed(1) + '</b> a la estadística que elijas.</p><div class="row">' + bt('elix', 'fue', '+ FUERZA', c, 'oro', 'red') + bt('elix', 'tec', '+ TÉCNICA', c, 'oro', 'tea') + bt('elix', 'esp', '+ ESPÍRITU', c, 'oro', '') + '</div>';
    return h;
  },
  pan: function () {
    var c = C.foodCost(S), ok = S.tyc.pan > 0;
    return head('PANADERÍA', 'Comer', 'Recupera 40 de energía para entrenar.') + (ok ? '<p class="m">Energía: <b class="w">' + Math.floor(S.en) + '/' + C.enMax(S) + '</b></p>' + bt('eat', '', 'Comer pan · ' + C.fmt(c) + ' ●', c) + ' ' + bt('cook', '', '👩‍🍳 Cocinar (minijuego)', undefined, '', 'red') : '<p class="bad">Primero compra un Puesto de Pan en la mesa del Tycoon.</p>');
  },
  forge: function () {
    var h = head('FORJA DE DON TOBÍAS', 'Brazaletes', 'Los brazaletes multiplican tu Poder y NUNCA se pierden en el torneo.');
    h += '<p class="m">Chispas: <b class="ok">' + S.chispas + ' ✧</b> · Oro: <b class="gold" data-live="oro"></b></p><div class="list">';
    S.brz.forEach(function (b) {
      var E = C.EL[b.el], Tr = C.TIERS[b.t], nx = C.FORGE[b.t + 1], on = b.id === S.eq;
      h += '<div class="it' + (on ? ' on' : '') + '"><div class="ic">' + E.ic + '</div><div class="tx"><div class="nm" style="color:' + Tr.c + '">' + E.n + ' · ' + Tr.n + ' ×' + Tr.m + '</div><div class="ds">' + E.sk + ': ' + E.d + afTxt(b.el) + '<br><span class="gold">Maestría ' + C.mastLv(b.m) + '/10</span> · poder especial +' + C.mastLv(b.m) * 4 + '% (sube al derrotar enemigos con él)</div></div><div style="display:grid;gap:4px">' + (on ? '<span class="tag gold">Equipado</span>' : bt('equip', b.id, 'Equipar')) + (b.t < 3 ? bt('up', b.id, '↑ ' + C.fmt(C.pr(S, nx.o)) + '● ' + C.pr(S, nx.ch) + '✧', C.pr(S, nx.o), 'oro', 'red', S.chispas < C.pr(S, nx.ch)) : '') + '</div></div>';
    });
    h += '</div><div class="spaced gold" style="margin:14px 0 6px">Forjar nuevo elemento · ' + C.pr(S, C.NEWB.o) + ' ● + ' + C.pr(S, C.NEWB.ch) + ' ✧</div><div class="row">';
    Object.keys(C.EL).forEach(function (k) { if (C.brzOf(S, k)) return; var lk = C.elLocked(S, k); h += bt('newb', k, C.EL[k].ic + ' ' + C.EL[k].n + (lk ? ' 🔒' : ''), C.pr(S, C.NEWB.o), 'oro', 'pap', lk || S.chispas < C.pr(S, C.NEWB.ch)); });
    return h + '</div>';
  },
  shop: function () {
    var h = '<div class="band"><span class="spaced">TIENDA DE GEMAS</span><span class="spaced">' + S.gemas + ' ◆</span></div><h2 class="mega">Gemas</h2><p class="kick">Las gemas no se venden: se ganan jugando, en misiones, niveles, el torneo y el tablón diario.</p><div class="list">';
    C.SHOP.forEach(function (it) {
      if (it.id === 'plata' || it.id === 'oro') {
        var row = '<div class="row" style="margin-top:6px">'; C.ELK5.concat(['sombra', 'luz']).forEach(function (k) { var b = C.brzOf(S, k), t = it.id === 'plata' ? 1 : 2; if (b && b.t >= t) return; row += bt('shop', it.id + ':' + k, C.EL[k].ic, C.pr(S, it.g), 'gemas', 'pap', C.elLocked(S, k)); }); row += '</div>';
        h += '<div class="it"><div class="ic">' + (it.id === 'plata' ? '🥈' : '🥇') + '</div><div class="tx"><div class="nm">' + it.n + ' · ' + it.g + ' ◆</div><div class="ds">' + it.d + '</div>' + row + '</div></div>';
      } else h += item(it.id === 'aura' ? '🖋️' : it.id === 'capa' ? '🦇' : '🧰', it.n, it.d, S.cos[it.id] ? '<span class="tag ok">Tuyo</span>' : bt('shop', it.id, C.pr(S, it.g) + ' ◆', C.pr(S, it.g), 'gemas'));
    });
    return h + '</div><p class="m">Promesa: sin cajas aleatorias pagadas, sin temporizadores de presión. Todo lo que se compra se puede ganar jugando.</p>';
  },
  board: function () {
    var ev = C.EVENTI[S.evt], h = head('TABLÓN DE LA PLAZA', 'Misiones diarias', 'Se renuevan cada día. Cada misión: +3 ◆ y oro.') + (ev ? '<div class="film">EVENTO DE LA SEMANA: ' + ev.ic + ' ' + ev.n.toUpperCase() + ' · ' + ev.d + '<br>Se repite cada 4 semanas: no te pierdes nada.</div>' : '') + '<div class="list">';
    S.daily.q.forEach(function (q, i) { var pr = Math.min(q.p, q.n); h += item(q.done ? '✅' : '📜', q.t, C.fmt(pr) + ' / ' + C.fmt(q.n), q.done ? '<span class="tag ok">Hecha</span>' : bt('claim', i, 'Cobrar', q.n, 'none', '', q.p < q.n)); });
    return h + '</div><p class="m">Volver cada día te regala +5 ◆. Sin castigos si no vienes.</p>';
  },
  rank: function () {
    var b = C.board(S), me = 0; b.forEach(function (x, i) { if (x.me) me = i; });
    var h = head('RANKING DE ÁNIMA', 'Top de Ánima', 'Tu puesto: #' + (me + 1) + ' de 100. Los otros 99 son rivales del juego: crecen contigo y no son personas conectadas.') + '<table class="tb">';
    b.forEach(function (x, i) { if (i < 30 || Math.abs(i - me) < 3) h += '<tr class="' + (x.me ? 'me' : '') + '"><td>#' + (i + 1) + '</td><td>' + C.EL[x.el].ic + ' ' + (x.me ? (C.CLANI[S.clan.id] ? C.CLANI[S.clan.id].ic + ' ' : '') : C.CLANS[i0(x)].ic + ' ') + esc(x.n) + '</td><td style="text-align:right">' + C.fmt(x.p) + ' ⚡</td></tr>'; });
    return h + '</table>';
  },
  tour: function () {
    var p = C.poder(S), first = S.cnt.tours === 0;
    var h = '<div class="band"><span class="spaced">COLISEO DEL ECLIPSE</span><span class="spaced">100 JUGADORES</span></div><h2 class="mega">Torneo Mundial</h2><p class="kick">Cien entran. Uno gana. Todos aprenden lo que valen.</p>';
    h += '<div class="film">FASE 1 · LA NOCHE: sobrevive a las sombras con tu luz (100 → 32).<br>FASE 2 · EL CERCO: la niebla se cierra; quédate dentro (32 → 16).<br>FASE 3 · DUELOS: octavos → final. Antes de cada duelo eliges estrategia y brazalete.<br>REGLA: pierdes el % de tu poder igual a tu puesto. Puesto 50 = −50%. Puesto 2 = −2%. Campeón = 0%.</div>';
    h += '<p>El <b class="gold">25%</b> de lo que pierdas vuelve a ti como <b class="ok">Legado</b>. Tus brazaletes, equipo, casa y negocios <b>nunca</b> se pierden.' + (first ? ' <b class="ok">Primer torneo: el amuleto de Pip limita la pérdida al 25%.</b>' : '') + '</p>';
    h += '<p class="m">Tu poder: <b class="w">' + C.fmt(p) + '</b> · Elige liga (más alta = rivales más fuertes, Noche más larga y más premio):</p><div class="list">';
    C.LEAGUES.forEach(function (L) { var ok = C.leagueOpen(S, L.id), tr = S.trof[L.id]; h += '<div class="it' + (ok ? '' : ' lock') + '"><div class="ic">' + L.ic + '</div><div class="tx"><div class="nm">' + L.n + '</div><div class="ds">Requiere ' + C.fmt(L.req) + ' ⚡ · premios ×' + L.rw + ' · rivales ×' + L.pw + ' · Noche ' + L.night + ' s' + (tr ? ' · tu mejor puesto: #' + tr : '') + '</div></div>' + (ok ? '<button class="btn sm red" data-a="tourGo" data-v="' + L.id + '">Inscribirme</button>' : '<span class="tag">🔒</span>') + '</div>'; });
    return h + '</div><div class="row" style="margin-top:10px"><button class="btn pap" data-a="close">Ahora no</button></div>';
  },
  strat: function (a) {
    var b = a.b, h = '<div class="band"><span class="spaced">TORNEO · ' + a.name + '</span><span class="spaced">PAUSA ESTRATÉGICA</span></div>';
    h += '<h2 class="mega">VS ' + esc(b.n) + '</h2><p class="kick">' + C.EL[b.el].ic + ' ' + C.EL[b.el].n + ' · Poder ' + C.fmt(b.p) + ' · Tú: ' + C.fmt(C.poder(S)) + '</p>';
    var me = C.eqB(S).el, af = C.afin(me, b.el), ad = C.afin(b.el, me);
    h += '<div class="film">TU ' + C.EL[me].n + ' VS SU ' + C.EL[b.el].n + ': ' + (af > 1 ? 'TÚ HACES ×1.25 ✔' : af < 1 ? 'TÚ HACES ×0.8 ✖' : 'DAÑO NORMAL') + ' · ' + (ad > 1 ? 'ÉL TE HACE ×1.25 ✖' : ad < 1 ? 'ÉL TE HACE ×0.8 ✔' : 'ÉL: NORMAL') + '</div>';
    if (S.brz.length > 1) { h += '<p class="m" style="margin-bottom:4px">Cambia de brazalete según su elemento:</p><div class="row">'; S.brz.forEach(function (x) { var a2 = C.afin(x.el, b.el); h += '<button class="btn sm ' + (x.id === S.eq ? '' : 'pap') + '" data-a="stratEq" data-v="' + x.id + '">' + C.EL[x.el].ic + ' ' + C.TIERS[x.t].n + (a2 > 1 ? ' ✔' : a2 < 1 ? ' ✖' : '') + '</button>'; }); h += '</div>'; }
    h += '<p class="m">Elige una ventaja. Se acumulan durante todo el torneo.</p><div class="list">';
    h += item('🎯', 'Concentración', 'Daño +12% (llevas ×' + TR.buf.atk.toFixed(2) + ')', bt('strat', 'atk', 'Elegir', undefined, '', 'red'));
    h += item('🛡️', 'Guardia', 'Vida máxima +15% (llevas ×' + TR.buf.hp.toFixed(2) + ')', bt('strat', 'hp', 'Elegir', undefined, '', 'tea'));
    h += item('🌀', 'Respiración', 'Aura +30% y empiezas con 60 (llevas ×' + TR.buf.au.toFixed(2) + ')', bt('strat', 'au', 'Elegir'));
    return h + '</div>';
  },
  res: function (r) {
    var h = '<div class="band"><span class="spaced">' + C.league(r.liga).n.toUpperCase() + ' · RESULTADO</span><span class="spaced">PAG ' + S.cnt.tours + '</span></div>';
    h += '<div class="spaced" style="color:#8a1219">Tu puesto</div><div class="res-big">#' + r.rank + '</div>';
    h += r.rank === 1 ? '<p class="loss" style="color:#0f5c66">¡Campeón! No pierdes nada.</p>' : '<p class="loss">−' + r.pct + '% de tu poder' + (r.capped ? ' <small style="font-size:.45em">(amuleto de Pip)</small>' : '') + '</p>';
    h += '<div class="kv"><b>Poder antes</b><span>' + C.fmt(r.p0) + '</span><b>Poder ahora</b><span>' + C.fmt(r.p1) + '</span><b>Legado ganado</b><span>+' + r.lg.toFixed(1) + ' (×' + C.mLeg(S).toFixed(3) + ' permanente)</span><b>Premio</b><span>+' + C.fmt(r.oro) + ' ● · +' + r.gem + ' ◆</span></div>';
    var q = r.rank === 1 ? 'Ganaste sin quitarle nada a nadie… ¿o no? Mira quién aplaude en el palco.' : r.rank <= 10 ? 'Tan cerca. El poder vuelve; la experiencia se queda.' : r.rank <= 32 ? 'Sobreviviste a la Noche. Eso ya es mucho.' : 'Caer es parte del camino. Lo que perdiste lo puedes recuperar; lo que aprendiste, no se pierde.';
    return h + '<p class="kick" style="color:#8a1219">“' + q + '”</p><button class="btn red" data-a="resOk">Continuar</button>';
  },
  cine: function (a) { return '<div class="band"><span class="spaced">' + esc(ED.name.toUpperCase()) + '</span><span class="spaced">EDICIÓN ESPECIAL</span></div><h2 class="mega" style="font-size:clamp(40px,12vw,72px)">' + a.t + '</h2><p class="kick" style="color:#8a1219">' + a.s + '</p><button class="btn red" data-a="cineOk">¡Comenzar!</button>'; },
  acto: function (a) {
    var A = ACTOS[a.n]; return '<div class="band"><span class="spaced">' + A.k + '</span><span class="spaced">ÁNIMA · VIÑETAS</span></div><h2 class="mega" style="font-size:clamp(34px,10vw,60px)">' + A.t + '</h2><div class="vins">' +
      A.f.map(function (v, i) { return '<div class="vin v' + i + '"><div class="vic">' + v[0] + '</div><div class="vcap">' + v[1] + '</div></div>'; }).join('') + '</div><button class="btn red" data-a="actoOk">Seguir la historia</button>';
  },
  pausa: function (a) {
    return '<div class="band"><span class="spaced">PAUSA SALUDABLE</span><span class="spaced">' + a.min + ' MIN</span></div><h2 class="mega">¿Un respiro?</h2><p>Llevas <b>' + a.min + ' minutos</b> jugando. Buen momento para estirarte, tomar agua y descansar la vista mirando algo lejano unos segundos.</p>' + sessHTML() +
      '<div class="row" style="margin-top:12px">' + bt('pausaOk', '', 'Seguir jugando', undefined, '', 'tea') + bt('pausaSalir', '', 'Guardar y salir', undefined, '', 'red') + '</div>';
  },
  cronFin: function () {
    var u = S.cron.cur, h = C.HILOI[u.h], o = C.cronOpts(S);
    return '<div class="band"><span class="spaced">CRÓNICA Nº ' + (S.cron.n + 1) + '</span><span class="spaced">TÚ DECIDES</span></div><h2 class="mega">' + h.t + '</h2><p>' + esc(C.cronText(S).slice(-1)[0][1]) + '</p><div class="list">' +
      o.map(function (t, i) { return '<button class="it" data-a="cronOpt" data-v="' + i + '" style="background:' + (i ? '#12061f' : '#0f5c66') + ';color:#fff"><div class="ic">' + ['💛', '🔥', '🧠'][{ b: 0, v: 1, i: 2 }[h.op[i].m]] + '</div><div class="tx"><div class="nm">' + esc(t) + '</div><div class="ds" style="color:#e3d3b0">Ánima recordará tu ' + { b: 'bondad', v: 'valor', i: 'ingenio' }[h.op[i].m] + '</div></div></button>'; }).join('') + '</div>';
  },
  cronRes: function (r) {
    var h = '<div class="band"><span class="spaced">ANALES DE ÁNIMA</span><span class="spaced">Nº ' + r.e.t + '</span></div><h2 class="mega">Queda escrito</h2><div class="film cronfilm">' + esc(C.cronAnal(S, r.e)) + '</div><p class="kick">+8 ◆ · +3 chispas · oro · 1 sello de temporada</p>';
    r.got.forEach(function (id) { h += item('🎁', '¡Premio de temporada! ' + C.COSMI[id].n, 'Póntelo en Menú → Armario'); });
    return h + '<button class="btn red" data-a="cronOk">Seguir</button>';
  },
  choice: function () {
    return '<div class="band"><span class="spaced">ACTO III · LA DECISIÓN</span><span class="spaced">FINAL</span></div><h2 class="mega">El Brazalete del Origen</h2><p>Tienes en tus manos el poder de miles. Nima te mira en silencio.</p><div class="list">' +
      '<button class="it" data-a="choose" data-v="compartir" style="background:#0f5c66;color:#fff"><div class="ic">💛</div><div class="tx"><div class="nm">Romperlo y devolver el poder</div><div class="ds" style="color:#e3d3b0">Ánima entera se fortalece. Tú ganas un gran Legado.</div></div></button>' +
      '<button class="it" data-a="choose" data-v="corona" style="background:#12061f;color:#fff"><div class="ic">👑</div><div class="tx"><div class="nm">Quedártelo</div><div class="ds" style="color:#c77dff">Brazalete de Origen ×4.5 para ti. Te conviertes en el nuevo Anfitrión.</div></div></button></div>';
  },
  clan: function () {
    var now = Date.now(), c = C.CLANI[S.clan.id], h = '<div class="band"><span class="spaced">CLANES DE ÁNIMA</span><span class="spaced">SEMANA ' + C.weekKey(now) + '</span></div>';
    if (!c) {
      h += '<h2 class="mega">Elige tu clan</h2><p class="kick">Meta semanal cooperativa: todos los clanes reciben premio. Puedes cambiar de clan cada 24 h, sin costo.</p><div class="list">';
      C.CLANS.forEach(function (k) { h += item(k.ic, '<span style="color:' + k.c + '">' + k.n + '</span>', k.d, bt('clanJoin', k.id, 'Unirme', undefined, '', 'red')); });
      return h + '</div>';
    }
    var st = C.clanStand(S, now), mx = Math.max.apply(null, st) || 1, p = S.clan.pts, nxt = p < 50 ? 50 : p < 200 ? 200 : p < 500 ? 500 : 0;
    h += '<h2 class="mega" style="color:' + c.c + '">' + c.ic + ' ' + c.n + '</h2><p class="m">' + c.d + '</p><div class="list">';
    C.CLANS.forEach(function (k, i) { h += '<div><div class="m" style="color:' + k.c + '">' + k.ic + ' ' + k.n + ' · ' + C.fmt(st[i]) + ' pts' + (k.id === c.id ? ' (tu clan)' : '') + '</div><div class="bar" style="height:12px"><i style="width:' + (st[i] / mx * 100) + '%;background:' + k.c + '"></i></div></div>'; });
    h += '</div><div class="film">TU APORTE ESTA SEMANA: ' + Math.floor(p) + ' PTS' + (nxt ? ' · PRÓXIMO PREMIO PERSONAL A ' + nxt : ' · ¡PREMIO PERSONAL MÁXIMO!') + '<br>Puntos: enemigo 1 · edificio 1 · kata/respiración perfecta 0.5 · golpe al saco 0.2 · fragmento 10 · torneo hasta 20</div>';
    h += '<p class="m">Al terminar la semana (lunes UTC): 1.º +30 ◆ · 2.º +20 ◆ · 3.º +15 ◆, más +5/+10/+15 ◆ por tu aporte (50/200/500).' + (S.clan.last && S.clan.last.w ? ' Semana pasada: puesto ' + S.clan.last.place + ', +' + S.clan.last.gems + ' ◆.' : '') + '</p>';
    var mem = S.bots.map(function (b, i) { return { b: b, i: i }; }).filter(function (o) { return o.i % 3 === c.i; }).sort(function (a, b) { return b.b.p - a.b.p; }).slice(0, 8);
    h += '<div class="spaced gold" style="margin:10px 0 4px">Miembros destacados</div><table class="tb">' + mem.map(function (o) { return '<tr><td>' + C.EL[o.b.el].ic + ' ' + esc(o.b.n) + '</td><td style="text-align:right">' + C.fmt(o.b.p) + ' ⚡</td></tr>'; }).join('') + '</table>';
    h += '<div class="row" style="margin-top:10px">' + C.CLANS.filter(function (k) { return k.id !== c.id; }).map(function (k) { return bt('clanJoin', k.id, 'Cambiar a ' + k.ic, undefined, '', 'pap'); }).join('') + '</div>';
    return h;
  },
  casa: function () {
    var cf = C.comfort(S), h = head('VILLA SERENA', 'Mi casa', 'Confort ' + cf + ' → tu energía se recupera +' + cf * 2 + '% más rápido.') + '<div class="spaced gold" style="margin:4px 0 6px">Muebles</div><div class="list">';
    C.FURN.forEach(function (f) { h += item(f.ic, f.n, 'Confort +' + f.cf, S.house.f[f.id] ? '<span class="tag ok">En casa</span>' : bt('furn', f.id, C.fmt(C.pr(S, f.c)) + ' ●', C.pr(S, f.c))); });
    h += '</div><div class="spaced gold" style="margin:14px 0 6px">Armario</div><div class="row" style="align-items:flex-start"><canvas data-av width="150" height="170" style="width:88px;height:100px;border:3px solid #f2e8d5;background:#0f5c66"></canvas><div style="flex:1;min-width:180px">';
    [['skin', 'Piel'], ['shirt', 'Ropa'], ['hair', 'Cabello']].forEach(function (k) { h += '<div class="m">' + k[1] + '</div><div class="sw" style="margin-bottom:6px">' + C.LOOK[k[0]].map(function (col, i) { return '<button style="background:' + col + '" class="' + (S.look[k[0]] === i ? 'on' : '') + '" data-a="look" data-v="' + k[0] + ':' + i + '" aria-label="color"></button>'; }).join('') + '</div>'; });
    h += '</div></div><div class="spaced gold" style="margin:14px 0 6px">Mascotas · se ganan ayudando, nunca se compran</div><div class="list">';
    C.PETS.forEach(function (q) { var own = C.petOwned(S, q.id), on = S.pet === q.id; h += item(q.ic, q.n, own ? 'Te acompaña por todo Ánima.' : '🔒 ' + q.how, own ? (on ? bt('pet', '', 'Dejar en casa', undefined, '', 'pap') : bt('pet', q.id, 'Llevar', undefined, '', 'tea')) : ''); });
    return h + '</div><p class="m">Tus amigos te visitan en casa. Puedes descansar en la cama para recuperar toda la energía.</p>';
  },
  granja: function () {
    var f = S.farm, h = head('HUERTOS DEL VALLE', 'Granja', 'Tu Espíritu es magia tangible: crece más rápido y vale más.');
    h += '<div class="kv"><b>Parcelas</b><span>' + f.p.length + ' / 16</span><b>Cosecha cada</b><span>' + C.farmG(S).toFixed(1) + ' s</span><b>Valor por cosecha</b><span>' + C.fmt(C.farmVal(S)) + ' ●</span><b>Ayudantes</b><span>' + f.auto + ' (cosechan solos ' + Math.min(f.p.length, f.auto * 4) + ' parcelas al 60%)</span><b>Listas ahora</b><span>' + f.p.filter(function (x) { return x >= 1; }).length + '</span></div><div class="list" style="margin-top:10px">';
    [['plot', '🌱', 'Nueva parcela', 'Más parcelas = más cosechas (+5% de valor cada una).'], ['lv', '🧪', 'Abono mágico · NV ' + f.lv, 'Cosechas 15% más rápidas y +10% de valor.'], ['auto', '👩‍🌾', 'Contratar ayudante', 'Cosecha 4 parcelas por ti, también sin conexión.']].forEach(function (x) { var c = C.farmCost(S, x[0]); h += item(x[1], x[2], x[3], c ? bt('farm', x[0], C.fmt(c) + ' ●', c) : '<span class="tag ok">Máximo</span>'); });
    return h + '</div><p class="m">Regar cuesta 1 de energía y adelanta 15% una parcela. Cosechar a mano paga el 100%.</p>';
  },
  page: function (a) {
    var f = a.f, n = C.fragCount(S);
    return '<div class="band"><span class="spaced">CÓDICE DEL ORIGEN</span><span class="spaced">FRAGMENTO ' + n + ' / ' + C.FRAG.length + '</span></div><h2 class="mega">' + f.t + '</h2>' + f.p.map(function (x) { return '<p style="font-size:16px">' + x + '</p>'; }).join('') +
      '<p class="kick" style="color:#8a1219">+10 Legado · +5 ◆' + (a.all ? ' · ¡Códice completo! +200 Legado y título “Guardián del Origen”' : '') + '</p><button class="btn red" data-a="pageOk">Guardar en el Códice</button>';
  },
  chat: function () { var h = '<h2 class="mega">Chat rápido</h2><p class="m">Gestos de roleplay:</p><div class="row">' + bt('emote', 'saludo', '👋 Saludar', undefined, '', 'tea') + bt('emote', 'baile', '💃 Bailar', undefined, '', 'tea') + bt('emote', 'sentar', '🪑 Sentarse', undefined, '', 'tea') + '</div><p class="m">Frases seguras para saludar y hacer amigos.</p><div class="row">'; C.CHAT.forEach(function (t, i) { h += bt('say', i, esc(t), undefined, '', 'pap'); }); return h + '</div>'; },
  menu: function () {
    var tabs = [['perfil', 'Perfil'], ['ruta', 'La Ruta'], ['tira', 'La Tira'], ['mis', 'Misiones'], ['novela', 'Novela'], ['armario', 'Armario'], ['coop', 'En compañía'], ['amigos', 'Amigos'], ['clan', 'Clan'], ['logros', 'Logros'], ['codice', 'Códice'], ['brz', 'Brazaletes'], ['rank', 'Ranking'], ['shop', 'Tienda'], ['cron', 'Crónicas'], ['cfg', 'Ajustes'], ['guia', 'Guía']], t = PANEL.tab || 'perfil'; tabs = tabs.filter(function (x) { return x[0] === t || RU.abre(x[0]); });
    var h = '<div class="tabs">' + tabs.map(function (x) { return '<button class="' + (x[0] === t ? 'on' : '') + '" data-a="tab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    if (t === 'rank') return h + PANELS.rank(); if (t === 'shop') return h + PANELS.tiendaR() + PANELS.shop(); if (t === 'ruta' || t === 'novela' || t === 'coop') return h + PANELS[t](); if (t === 'armario') return h + PANELS.armario(PANEL.cat); if (t === 'brz') return h + PANELS.forge().replace(/data-a="(up|newb)"[^>]*>/g, 'disabled>');
    if (t === 'perfil') {
      var cs = C.combat(S), p = C.poder(S), r = C.rankOf(p);
      h += '<div class="row" style="align-items:flex-start"><canvas data-av width="150" height="170" style="width:110px;height:125px;border:3px solid #f2e8d5;background:#0f5c66"></canvas><div style="flex:1;min-width:160px"><h2 class="mega" style="margin:0">' + esc(S.name) + '</h2><p class="kick" style="margin:2px 0">' + C.ORIG[S.origin].ic + ' ' + C.ORIG[S.origin].n + (S.title ? ' · ' + esc(S.title) : '') + '</p><span class="tag gold">' + C.RANKS[r][1] + '</span> <span class="m">' + (r < C.RANKS.length - 1 ? 'siguiente: ' + C.fmt(C.RANKS[r + 1][0]) : 'rango máximo') + '</span></div></div>';
      h += '<div class="film">PODER ' + C.fmt(p) + ' = BASE ' + C.fmt(C.base(S)) + ' × BRAZALETE ' + C.mBr(S) + ' × LEGADO ' + C.mLeg(S).toFixed(3) + '</div>';
      h += '<div class="kv" style="margin-top:8px"><b>Fuerza</b><span>' + S.stats.fue.toFixed(1) + '</span><b>Técnica</b><span>' + S.stats.tec.toFixed(1) + '</span><b>Espíritu</b><span>' + S.stats.esp.toFixed(1) + '</span><b>Vida</b><span>' + cs.maxHp + '</span><b>Daño</b><span>' + cs.atk.toFixed(1) + ' · crítico ' + Math.round(cs.crit * 100) + '%</span><b>Legado</b><span>' + S.legado.toFixed(1) + '</span><b>Enemigos</b><span>' + S.cnt.kills + '</span><b>Torneos</b><span>' + S.cnt.tours + ' · ganados ' + S.cnt.wins + ' · mejor ' + (S.cnt.best ? '#' + S.cnt.best : '—') + '</span><b>Tiempo</b><span>' + Math.floor(S.cnt.play / 60) + ' min</span></div>';
      if (S.tours.length) { h += '<div class="spaced gold" style="margin:12px 0 4px">Historial</div><table class="tb">'; S.tours.slice(0, 6).forEach(function (x) { h += '<tr><td>#' + x.r + '</td><td>−' + x.pct + '%</td><td>' + C.fmt(x.p0) + ' ⚡</td></tr>'; }); h += '</table>'; }
      return h;
    }
    if (t === 'tira') return h + TIR.panel();
    if (t === 'mis') {
      var st = C.STORY[S.story.i], pr = C.stepProg(S);
      h += '<div class="spaced gold">Historia · ' + (st.act <= 5 ? 'Acto ' + ['I', 'II', 'III', 'IV', 'V'][st.act - 1] : 'Epílogo') + '</div><h2 class="mega" style="font-size:36px">' + st.t + '</h2><p>' + C.stepHint(S) + (pr[1] > 1 ? ' · ' + C.fmt(pr[0]) + '/' + C.fmt(pr[1]) : '') + '</p>' + RU.salta();
      h += '<div class="spaced gold" style="margin:12px 0 6px">Secundarias</div><div class="list">';
      C.SIDE.forEach(function (q) { var x = S.side[q.id]; if (!x && S.story.i < C.STI[q.req]) return; h += item(x && x.s === 2 ? '✅' : x ? '📜' : '❔', q.t + ' · ' + C.NPC[q.who].n, x && x.s === 2 ? 'Completada' : x ? q.h + ' · ' + Math.min(x.n, q.o.n) + '/' + q.o.n + (C.sideReady(S, q.id) ? ' · ¡vuelve con ' + C.NPC[q.who].n + '!' : '') : 'Habla con ' + C.NPC[q.who].n + ' (' + C.ZONES[NPCZ[q.who]].n + ')'); });
      h += '</div><div class="spaced gold" style="margin:12px 0 6px">Historia completada</div><div class="list">' + C.STORY.slice(0, S.story.i).map(function (x) { return '<div class="m">✔ ' + x.t + '</div>'; }).join('') + '</div>';
      return h + '<div style="margin-top:12px">' + PANELS.board().replace(/<div class="band">.*?<\/div>/, '') + '</div>';
    }
    if (t === 'amigos') {
      h += '<h2 class="mega">Amigos</h2><p class="m">Cerca de otros aprendices de Ánima, abre 💬 y di «¿Amigos?». Hasta 2 amigos pueden ir en tu grupo: te siguen y pelean contigo en las Tierras Rotas. Cada 25 de amistad te regalan 3 ◆.</p><div class="list">';
      if (!S.friends.length) h += '<p class="kick">Aún no tienes amigos. ¡Ve a la Plaza y saluda!</p>';
      S.friends.forEach(function (f) { var b = S.bots[f.bi], inP = S.party.indexOf(f.bi) >= 0; h += item(C.EL[b.el].ic, esc(b.n) + (inP ? ' · en tu grupo' : ''), '⚡ ' + C.fmt(b.p) + ' · amistad ' + Math.floor(f.af) + '/100 ' + '❤'.repeat(Math.floor(f.af / 25)), bt('party', f.bi, inP ? 'Sacar' : 'Invitar', undefined, '', inP ? 'pap' : 'tea', !inP && S.party.length >= 2)); });
      return h + '</div>';
    }
    if (t === 'logros') {
      var nOk = C.ACH.filter(function (a) { return S.ach[a.id]; }).length;
      h += '<h2 class="mega">Logros</h2><p class="m">' + nOk + ' / ' + C.ACH.length + ' · cada logro da gemas una sola vez.</p><div class="list">';
      C.ACH.forEach(function (a) { var v = Math.min(C.achVal(S, a), a.n), ok = S.ach[a.id]; h += item(ok ? '🏅' : '⬜', a.t + ' · +' + a.g + ' ◆', a.d + (ok ? ' · ¡conseguido!' : ' · ' + C.fmt(v) + ' / ' + C.fmt(a.n)) + '<div class="bar" style="height:7px;margin-top:4px"><i style="width:' + (v / a.n * 100) + '%;background:' + (ok ? '#2dffb3' : '#f0b429') + '"></i></div>'); });
      return h + '</div>';
    }
    if (t === 'cron') return h + cronHTML();
    if (t === 'clan') return h + PANELS.clan().replace(/<div class="band">.*?<\/div>/, '');
    if (t === 'codice') {
      h += '<h2 class="mega">Códice</h2><p class="m">Fragmentos del Brazalete del Origen: ' + C.fragCount(S) + ' / ' + C.FRAG.length + '. Busca haces de luz azul en las zonas.</p><div class="list">';
      C.FRAG.forEach(function (f, i) { var ok = S.frag[f.id]; h += ok ? '<div class="film"><b style="color:#f0b429">' + (i + 1) + '. ' + f.t + '</b><br>' + f.p.join(' ') + '</div>' : item('❔', (i + 1) + '. ???', 'Aún no encontrado · en algún lugar de ' + C.ZONES[f.z].n); });
      return h + '</div>';
    }
    if (t === 'cfg') {
      var on = function (k) { return S.cfg[k] ? 'Sí' : 'No'; };
      h += '<h2 class="mega">Ajustes</h2><p class="m">' + esc(ED.name) + ' · v' + ED.ver + (ED.ver !== ED.core ? ' · reglas ' + ED.core : '') + '</p><div class="list">' + item('🔊', 'Sonido', 'Efectos sintetizados', bt('cfg', 'snd', on('snd'))) + item('🎵', 'Música', 'Melodías por zona', bt('cfg', 'mus', on('mus'))) + item('📱', 'Calidad alta', 'Desactívala en celulares modestos', bt('cfg', 'q', on('q'))) + item('👾', 'Estilo píxel', 'Dibuja el mundo como arte de píxel; apágalo para volver al cómic', bt('cfg', 'px', on('px'))) + item('📳', 'Vibración', 'En golpes y daño', bt('cfg', 'vib', on('vib'))) + item('🔠', 'Texto grande', 'Diálogos, misiones y avisos más grandes', bt('cfg', 'big', on('big'))) + item('🕊️', 'Modo calma', 'Sin destellos ni sacudidas de pantalla (fotosensibilidad)', bt('cfg', 'calm', on('calm'))) + '</div>' + controles(on);
      h += '<div class="spaced gold" style="margin:14px 0 6px">Dificultad</div><div class="list">' + DIFS.map(function (d, i) { return item(['🌱', '⚔', '🔥'][i], d.n, d.d, S.cfg.dif === i ? '<span class="tag ok">Activa</span>' : bt('dif', i, 'Elegir', undefined, '', 'pap')); }).join('') + (S.tod ? '' : item('🧭', 'Modo guiado', 'Las zonas se abren con la historia; apágalo para ir a donde quieras', bt('cfg', 'guia', on('guia')))) + '</div><div class="spaced gold" style="margin:14px 0 6px">Tu sesión</div>' + sessHTML();
      h += '<div class="spaced gold" style="margin:14px 0 6px">Tu partida</div><div class="row">' + (VIEJA.lee() ? bt('deAnima', '', '⇄ Traer mi partida de Ánima', undefined, '', 'blk') : '') + bt('exp', '', '⬇ Exportar partida', undefined, '', 'tea') + bt('imp', '', '⬆ Importar', undefined, '', 'pap') + (GUA.copia() ? bt('expDan', '', '⬇ Copia de la partida dañada', undefined, '', 'blk') : '') + bt('reset', '', 'Borrar partida', undefined, '', 'red') + '</div><p class="m">Se guarda sola en este dispositivo. Exporta un archivo para respaldarla o pasarla a otro teléfono.</p><p class="pag">Versión ' + C.VERSION + '</p>';
      h += '<div class="spaced gold" style="margin:14px 0 6px">Idioma · Language</div>' + idiomas();
      var mm = med(S); h += '<div class="spaced gold" style="margin:14px 0 6px">Medición de la beta</div><p class="m">Se guarda solo en este equipo, sin tu nombre ni ningún dato tuyo, y nunca sale de aquí. Si estás probando el juego, copia el código y envíaselo al autor si quieres.</p>' + (mm ? '<div class="film">' + esc(C.medCode(mm, ED.id)) + '</div>' : '') + '<div class="row">' + bt('medCopy', '', '📋 Copiar código', undefined, '', 'pap') + '</div>';
      return h;
    }
    return h + '<h2 class="mega">Cómo jugar</h2>' + leyenda() +
      '<p><b class="gold">Poder</b> = (Fuerza + Técnica + Espíritu) × brazalete × legado.</p><p><b class="gold">Dojo</b>: entrena con ritmo (saco), precisión (katas) y calma (respiración 4-4).</p><p><b class="gold">Forja</b>: tu negocio produce oro. El Espíritu multiplica la producción. El oro compra elixires, equipo y brazaletes.</p><p><b class="gold">Tierras Rotas</b>: 3 anillos de dificultad. Derrotar enemigos da poder, oro y chispas. Esquiva los círculos rojos.</p><p><b class="gold">Villa Serena</b> (noroeste de la Plaza): tu casa. Muebles = confort (energía más rápida), armario, mascotas y visitas de amigos.</p><p><b class="gold">Ligas</b>: Bronce, Plata, Oro y Leyendas. Más alta = rivales más fuertes y más premio. El torneo tiene 3 fases: la Noche, el Cerco y los duelos.</p><p><b class="gold">Artes marciales</b>: aprende estilos con la Maestra Ren (Tigre, Grulla, Dragón). Cada brazalete gana maestría al usarlo.</p><p><b class="gold">Huertos del Valle</b> (al norte de la Forja): granja tycoon. Riega tocando, cosecha y contrata ayudantes.</p><p><b class="gold">Bosque de la Niebla</b> (al sur de las Tierras Rotas): zona de terror. Tu linterna se gasta; los cofres solo son tuyos si sales con vida.</p><p><b class="gold">Elementos</b>: 🔥 Fuego > 🌀 Viento > ⛰️ Tierra > ⚡ Rayo > 💧 Agua > 🔥 Fuego (×1.25 de daño al que vences, ×0.8 al que te vence). 🌑 Sombra y ✨ Luz se dañan ×1.25 entre sí. Antes de cada duelo puedes cambiar de brazalete.</p><p><b class="gold">Códice</b>: 7 fragmentos del Origen escondidos (haces de luz azul). Cada uno cuenta parte de la historia de Ánima.</p><p><b class="gold">Torneo</b>: pierdes el % de poder igual a tu puesto. El 25% vuelve como Legado. Brazaletes, equipo y negocio nunca se pierden.</p><p class="kick">Juega con calma, toma descansos y trata bien a los demás. El poder no define tu valor.</p>';
  }
};
var ACTS = {
  close: function () { closePanel(); },
  tab: function (v) { PANEL.tab = v; renderPanel(); },
  buyB: function (v) { if (C.buyB(S, v)) { sfx('coin'); refreshForja(); burstUI(); } renderPanel(); },
  caja: function () { C.buyCaja(S); renderPanel(); },
  gear: function (v) { if (C.buyGear(S, v)) sfx('up'); renderPanel(); },
  elix: function (v) { var g = C.buyElix(S, v); if (g) { sfx('up'); toast('+' + g.toFixed(1) + ' ' + v.toUpperCase(), 'ok'); refreshCombat(); } renderPanel(); },
  eat: function () { if (C.eat(S)) { sfx('coin'); toast('+40 energía 🥖', 'ok'); } renderPanel(); },
  equip: function (v) { C.equip(S, +v); refreshCombat(); sfx('up'); renderPanel(); },
  up: function (v) { var r = C.forgeUp(S, +v); toast(r === 'ok' ? '¡Brazalete mejorado!' : r === 'falta' ? 'Te faltan recursos' : 'Ya está al máximo', r === 'ok' ? 'gold' : 'bad'); if (r === 'ok') { sfx('win'); refreshCombat(); } renderPanel(); },
  newb: function (v) { var r = C.forgeNew(S, v); toast(r === 'ok' ? '¡Nuevo brazalete de ' + C.EL[v].n + '!' : r === 'bloqueado' ? 'Se desbloquea con la historia' : 'Te faltan recursos', r === 'ok' ? 'gold' : 'bad'); if (r === 'ok') sfx('win'); renderPanel(); },
  shop: function (v) { var p = v.split(':'), r = C.shopBuy(S, p[0], p[1]); toast(r === 'ok' ? '¡Comprado!' : r === 'falta' ? 'Gemas insuficientes' : r === 'tienes' ? 'Ya lo tienes' : 'No disponible', r === 'ok' ? 'gold' : 'bad'); if (r === 'ok') { sfx('win'); refreshCombat(); save(); } renderPanel(); },
  claim: function (v) { if (C.dailyClaim(S, +v)) { sfx('win'); toast('+3 ◆ y oro', 'gold'); } renderPanel(); },
  tourGo: function (v) { closePanel(); tourStart(v); },
  style: function (v) { C.styleSet(S, v); refreshCombat(); sfx('up'); save(); renderPanel(); },
  styleBuy: function (v) { if (C.styleBuy(S, v)) { sfx('win'); toast('¡Aprendiste el ' + C.STYLES[v].n + '! ' + C.STYLES[v].ic, 'gold'); refreshCombat(); save(); } renderPanel(); },
  furn: function (v) { if (C.furnBuy(S, v)) { sfx('up'); toast(C.FURNI[v].ic + ' ' + C.FURNI[v].n + ' ya está en tu casa', 'ok'); save(); } renderPanel(); },
  look: function (v) { var q = v.split(':'); if (C.setLook(S, q[0], +q[1])) { sfx('ui'); save(); } renderPanel(); },
  pet: function (v) { if (C.setPet(S, v)) { ents = ents.filter(function (e) { return e.k !== 'pet'; }); if (mode === 'world') spawnPet(); sfx('up'); save(); } renderPanel(); },
  strat: function (v) { if (v === 'atk') TR.buf.atk *= 1.12; else if (v === 'hp') TR.buf.hp *= 1.15; else TR.buf.au *= 1.3; var cb = PANEL.a.cb; closePanel(); cb(); },
  resOk: function () { var cb = PANEL.a.cb; closePanel(); cb(); },
  cineOk: function () { var cb = PANEL.a.cb; closePanel(); cb(); },
  actoOk: function () { closePanel(); setTimeout(storyCheck, 300); },
  pausaOk: function () { closePanel(); },
  pausaSalir: function () { closePanel(); save(); showCover(S); },
  dif: function (v) { S.cfg.dif = Math.max(0, Math.min(2, v | 0)); save(); toast('Dificultad: ' + DIFS[S.cfg.dif].n, 'ok'); renderPanel(); },
  deAnima: function () { var st = VIEJA.lee(); if (!st || !confirm('¿Traer la partida de ' + st.name + ' (⚡' + C.fmt(C.poder(st)) + ') de la antigua edición Ánima? Reemplaza la que tienes ahora; expórtala antes si quieres conservarla.')) return; S = st; save(); location.reload(); },
  clanJoin: function (v) { var r = C.clanJoin(S, v, Date.now()); if (r === true) { toast('¡Bienvenida, bienvenido al ' + C.CLANI[v].n + '! ' + C.CLANI[v].ic, 'gold'); sfx('win'); refreshCombat(); save(); if (mode === 'world') { ents = ents.filter(function (e) { return e.k !== 'bot'; }); spawnBots(MAP.id); } } else if (r === 'espera') toast('Solo puedes cambiar de clan una vez cada 24 h', 'bad'); renderPanel(); },
  farm: function (v) { if (C.farmBuy(S, v)) { sfx('up'); toast(v === 'plot' ? '¡Nueva parcela! 🌱' : v === 'lv' ? '¡Abono mejorado! 🧪' : '¡Nuevo ayudante! 👩‍🌾', 'ok'); if (mode === 'world' && MAP.id === 'huertos' && v === 'auto') loadZone('huertos', 'huertos'); save(); } renderPanel(); },
  emote: function (v) { closePanel(); emote(P, v); },
  cook: function () { closePanel(); mgStart('cocina'); },
  stratEq: function (v) { C.equip(S, +v); refreshCombat(); sfx('up'); renderPanel(); },
  pageOk: function () { var all = PANEL.a.all; closePanel(); if (all) { banner('¡GUARDIÁN DEL ORIGEN!', 'Completaste el Códice'); sfx('win'); } hudFull(); },
  cronOpt: function (v) { var r = C.cronFinish(S, +v); if (!r) { closePanel(); return; } sfx('win'); hudFull(); save(); openPanel('cronRes', r); },
  cronOk: function () { closePanel(); CRW = time + 45; achTick(); questBox(); },
  cosm: function (v) { var r = C.cosmBuy(S, v); toast(r === 'ok' ? '¡Es tuyo! Ya lo llevas puesto' : r === 'falta' ? 'Gemas insuficientes' : r === 'tienes' ? 'Ya lo tienes' : 'No disponible', r === 'ok' ? 'gold' : 'bad'); if (r === 'ok') { sfx('win'); save(); } renderPanel(); },
  vis: function (v) { var p = v.split(':'); if (C.visSet(S, p[0], p[1] || '')) { sfx('ui'); save(); } renderPanel(); },
  choose: function (v) { closePanel(); C.choose(S, v); refreshCombat(); save(); sfx('win'); dialog(ENDS[S.ending], function () { banner('FIN', S.title); hudFull(); }); },
  say: function (v) { closePanel(); quickChat(C.CHAT[+v]); COOP.di(+v); },
  party: function (v) { var bi = +v, on = S.party.indexOf(bi) < 0; if (C.setParty(S, bi, on)) { toast(on ? S.bots[bi].n + ' se une a tu grupo 🤝' : S.bots[bi].n + ' salió del grupo', 'ok'); if (mode === 'world') { ents = ents.filter(function (e) { return e.k !== 'ally'; }); spawnParty(); } save(); } renderPanel(); },
  tiAbre: TIR.abre, tiRuta: function (v) { C.tiraRuta(S.tira, +v); save(); renderPanel(); }, tiBicho: function (v) { C.tiraBicho(S, S.tira.bi === v ? '' : v); sfx('ui'); save(); renderPanel(); }, tiFondo: function (v) { TIR.fondo(+v).then(function () { renderPanel(); }); },
  ctl: function (v) { v = v.split(':'); if (v[0] === 'ctT' || v[0] === 'ctO') S.cfg[v[0]] = C.clamp(+v[1] | 0, 0, 2); applyA11y(); save(); renderPanel(); },
  cfg: function (v) { S.cfg[v] = S.cfg[v] ? 0 : 1; applyA11y(); if (v === 'q') { MAPS = {}; resize(); document.body.classList.toggle('low', !S.cfg.q); if (mode === 'world') { var z = MAP.id; MAP = null; loadZone(z); } } save(); renderPanel(); },
  exp: function () { exportSave(); }, expDan: function () { bajaCopia(); },
  medCopy: function () { var m = med(S), t = m ? C.medCode(m, ED.id) : ''; var ok = function () { toast('Código copiado. Envíalo solo si quieres.'); }, no = function () { toast('Mantén pulsado el código de arriba para copiarlo'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no); else no(); },
  imp: function () { $('fileIn').click(); },
  reset: function () { if (confirm('¿Borrar tu partida? Exporta antes si quieres conservarla.') && confirm('¿Seguro? No se puede deshacer.')) { BORRADA = true; try { localStorage.removeItem(SKEY); } catch (e) { } location.reload(); } }
};
RU.usar({ S: function () { return S; }, esc: esc, paneles: PANELS, acciones: ACTS, sfx: sfx, save: save, visita: function () { return false; }, open: openPanel, close: closePanel,
  toast: function (t, m) { toast(t, m ? 'bad' : 'gold'); }, arg: function (v) { if (v !== undefined) PANEL.cat = v; return PANEL && PANEL.a; }, luego: function () { setTimeout(storyCheck, 300); }, ver: function (t) { PANEL = null; openPanel('menu', t); },
  re: function (n) { if (!PANEL || (n && PANEL.n !== n && PANEL.tab !== n)) return; var i = $('coIn'), v = i && i.value, k = i && i.placeholder; renderPanel(); i = $('coIn'); if (i && v && i.placeholder === k) i.value = v; },
  pos: function () { return mode === 'world' && P && !P.dead ? { z: MAP.id, w: 2, x: Math.round(P.x), y: Math.round(P.y), d: P.dir, a: P.atkA > 0 ? 1 : 0 } : null; } });
function burstUI() { parts(P.x, P.y - 30, '#f0b429', 6); }
$('ov').addEventListener('click', function (e) {
  var b = e.target.closest('[data-a]');
  if (!b) { if (e.target === $('ov') && PANEL && ['strat', 'res', 'cine', 'choice', 'ruNiv', 'ruDec', 'ruAd'].indexOf(PANEL.n) < 0) closePanel(); return; }
  if (b.disabled) return; sfx('ui'); var f = ACTS[b.dataset.a]; if (f) f(b.dataset.v, b);
});
function showStrategy(name, b, cb) { openPanel('strat', { name: name, b: b, cb: cb }); }
function showResults(res, cb) { res.cb = cb; sfx(res.rank <= 10 ? 'win' : 'ko'); openPanel('res', res); PANEL.a.cb = cb; }
function cinematic(t, s, cb) { openPanel('cine', { t: t, s: s, cb: cb }); }

/* ---------- guardado ---------- */
/* Idiomas: cada idioma es su propia página (/, /en/, /pt/) con la misma partida. */
function idiomas() { var L = ED.langs || {}, n = ED.langN || {}; return '<nav class="langs" aria-label="Idioma · Language">' + Object.keys(n).map(function (k) { return k === ED.lang ? '<b>' + n[k] + '</b>' : L[k] ? '<a href="' + L[k] + '" hreflang="' + k + '" lang="' + k + '">' + n[k] + '</a>' : ''; }).join('') + '</nav>'; }
var MKEY = 'bdp.med';
function med(s) { try { var m = null; try { m = JSON.parse(localStorage.getItem(MKEY)); } catch (e) { } m = C.medNote(m, s, Date.now(), '2d'); localStorage.setItem(MKEY, JSON.stringify(m)); return m; } catch (e) { return null; } }
var BORRADA = false; /* al borrar, el guardado de cierre no debe volver a escribir la partida */
function save() { if (!S || BORRADA || GUA.cedida) return; med(S); S.last = Date.now(); if (P && mode === 'world') S.hp = P.hp; GUA.escribe(S); }
GUA.usar(function (t) { toast(t, 'bad'); }, function () { if (BORRADA) return; if (mode === 'off') { if ($('cvNew')) showCover(GUA.lee()); return; } paused++; GUA.tapa(); });
function exportSave() {
  save(); var d = new Date(), name = 'brazaletes-' + S.name.replace(/[^\p{L}\p{N}]+/gu, '') + '-' + d.getFullYear() + (d.getMonth() + 1) + d.getDate() + '.json';
  RU.bajar(name, C.serialize(S), 'application/json');
  toast('Partida exportada: ' + name, 'ok');
}
$('fileIn').addEventListener('change', function () {
  var f = this.files && this.files[0]; if (!f) return; if (f.size > 524288) { toast('Archivo demasiado grande (máx. 512 KB)', 'bad'); this.value = ''; return; } var rd = new FileReader();
  rd.onload = function () { var st = GUA.importa(String(rd.result)); if (!st) { toast('Archivo no válido', 'bad'); return; } if (S && !confirm('¿Reemplazar la partida actual por la de ' + st.name + '?')) return; S = st; save(); location.reload(); };
  rd.readAsText(f); this.value = '';
});
document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });
window.addEventListener('pagehide', save);

/* ---------- minijuegos ---------- */
var MG = { on: 0 }, mg = $('mgc').getContext('2d'), MW = 1, MH = 1;
var MGT = { saco: ['Saco de Fuerza', 'Golpea con RITMO (3–6 golpes/s). Spamear sin técnica rinde menos.', '¡Golpe!'], kata: ['Katas de Técnica', 'Toca cuando el anillo coincida con el círculo. Rachas = más difícil y más premio.', '¡Ahora!'], medita: ['Cascada Serena', 'MANTÉN para inhalar 4 s · SUELTA para exhalar 4 s. Recupera energía.', 'Mantén'], yunque: ['Yunque', 'Golpea el yunque para forjar monedas.', '¡Martillo!'], pesca: ['Pesca en la Fuente', 'Lanza cuando la barra esté arriba · espera la picada (¡no antes!) · MANTÉN para subir la zona verde y que el pez quede dentro.', '¡Lanzar!'], cocina: ['Cocina de la Panadería', 'Mira la receta y repítela tocando los ingredientes en el mismo orden. Cada ronda: oro y energía.', 'Ver receta'] };
var INGR = ['🌾', '🥚', '🥛', '🍯'];
function mgStart(kind) {
  MG = { on: 1, kind: kind, t: 0, taps: [], sw: 0, sv: 0, ring: 160, streak: 0, ph: 'idle', inS: 0, outS: 0, din: 0, last: '', lastT: 0, gain: 0, n: 0 };
  paused++; $('mg').hidden = false; $('mgT').textContent = MGT[kind][0]; $('mgH').textContent = MGT[kind][1]; $('mgB').textContent = MGT[kind][2];
  if (kind === 'pesca') { MG.ph = 'cast'; MG.zy = .5; MG.fy = .5; MG.fv = 0; MG.pr = .3; }
  if (kind === 'cocina') { MG.seq = []; MG.ph = 'next'; MG.k = 0; MG.tt = .6; MG.lit = -1; }
  mgResize(); mgStat();
}
function mgEnd() { if (!MG.on) return; MG.on = 0; $('mg').hidden = true; paused = Math.max(0, paused - 1); refreshCombat(); save(); hudFull(); if (MG.n) toast('Sesión: +' + MG.gain.toFixed(1) + (MG.kind === 'yunque' || MG.kind === 'pesca' || MG.kind === 'cocina' ? ' oro' : ' ' + { saco: 'FUE', kata: 'TEC', medita: 'ESP' }[MG.kind]), 'ok'); }
function mgResize() { var c = $('mgc'), r = c.getBoundingClientRect(); MW = Math.max(1, r.width); MH = Math.max(1, r.height); c.width = MW * DPR; c.height = MH * DPR; }
function mgStat() { $('mgS').textContent = MG.kind === 'yunque' || MG.kind === 'pesca' || MG.kind === 'cocina' ? C.fmt(S.oro) + ' ●' : '⚡ ' + Math.floor(S.en) + '/' + C.enMax(S); }
function mgFloat(t, c) { MG.fl = (MG.fl || []).concat([{ t: t, c: c, y: 0, life: 1 }]).slice(-6); }
function cookNext() { MG.seq.push(Math.random() * 4 | 0); MG.ph = 'show'; MG.k = 0; MG.tt = .7; MG.lit = -1; $('mgB').textContent = 'Mirando…'; }
function mgAct(type, e) {
  if (MG.on && MG.kind === 'pesca') {
    if (type === 'up') { MG.hold = 0; return; }
    if (type !== 'down') return; MG.hold = 1;
    if (MG.ph === 'cast') { MG.q = .5 + .5 * Math.sin(MG.t * 3.2); MG.ph = 'wait'; MG.wt = rnd(1.3, 4); $('mgB').textContent = 'Esperando…'; sfx('dash'); mgFloat(MG.q > .85 ? '¡LANZAMIENTO PERFECTO!' : 'Lanzado', MG.q > .85 ? '#2dffb3' : '#fff'); }
    else if (MG.ph === 'wait') { MG.ph = 'cast'; $('mgB').textContent = '¡Lanzar!'; mgFloat('¡Muy pronto! El pez se asustó', '#e0262f'); sfx('hurt'); }
    else if (MG.ph === 'bite') { MG.ph = 'reel'; MG.pr = .35; MG.zy = .5; MG.fy = .5; MG.fv = 0; $('mgB').textContent = 'MANTÉN'; sfx('crit'); }
    return;
  }
  if (MG.on && MG.kind === 'cocina') {
    if (type !== 'down') return;
    if (MG.ph === 'next' || MG.ph === 'fail') { if (MG.ph === 'fail') MG.seq = []; cookNext(); return; }
    if (MG.ph !== 'input' || !e || e.currentTarget !== $('mgc')) return;
    var r = $('mgc').getBoundingClientRect(), x = e.clientX - r.left - MW / 2, y = e.clientY - r.top - MH / 2, idx = (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0);
    MG.lit = idx; MG.litT = .25; tone([523, 659, 784, 988][idx], .12, 'square', .06);
    if (idx !== MG.seq[MG.k]) { MG.ph = 'fail'; $('mgB').textContent = 'Otra vez'; mgFloat('¡Se quemó! Receta de ' + MG.seq.length, '#e0262f'); sfx('hurt'); return; }
    MG.k++;
    if (MG.k >= MG.seq.length) { var o = C.cookRound(S, MG.seq.length); MG.gain += o; MG.n++; mgFloat('¡Ronda ' + MG.seq.length + '! +' + C.fmt(o) + ' ● +8 ⚡', '#f0b429'); sfx('up'); MG.ph = 'next'; $('mgB').textContent = 'Siguiente receta'; mgStat(); }
    return;
  }
  if (!MG.on) return; var now = performance.now() / 1000, k = MG.kind;
  if (k === 'saco' && type === 'down') {
    MG.taps.push(now); MG.taps = MG.taps.filter(function (t) { return now - t < 1.2; });
    var cad = MG.taps.length / 1.2, q = cad > 8 ? .6 : cad >= 2.5 && cad <= 6.5 ? 1.25 : 1;
    var g = C.train(S, 'saco', q); if (g < 0) { mgFloat('SIN ENERGÍA · medita o come pan', '#e0262f'); tip('energia', 'Sin energía. Medita en la cascada (te devuelve energía) o come pan en la Forja.'); return; }
    MG.sv += 5 * (Math.random() < .5 ? 1 : -1); MG.gain += g; MG.n++; MG.last = q > 1 ? 'RITMO PERFECTO ×1.25' : q < 1 ? 'SIN TÉCNICA ×0.6' : 'BIEN'; MG.lastT = .6;
    mgFloat('+' + g.toFixed(2) + ' FUE', q > 1 ? '#f0b429' : '#fff'); sfx(q > 1 ? 'crit' : 'hit'); vib(8);
    if (MG.n % 25 === 0) { mgFloat('¡COMBO ×' + MG.n + '!', '#ff2fb3'); sfx('up'); }
  } else if (k === 'kata' && type === 'down') {
    var d = Math.abs(MG.ring - 55), q2 = d <= 7 ? 1.25 * Math.min(1.6, 1 + MG.streak * .06) : d <= 18 ? .6 : 0;
    var g2 = C.train(S, 'kata', q2); if (g2 < 0) { mgFloat('SIN ENERGÍA', '#e0262f'); return; }
    if (q2 > 1) C.ev(S, 'perf', { st: 'tec' });
    if (q2 > 0) { MG.streak = q2 > 1 ? MG.streak + 1 : 0; MG.gain += g2; MG.n++; mgFloat((q2 > 1 ? '¡PERFECTO! ' : 'BIEN ') + '+' + g2.toFixed(2) + ' TEC', q2 > 1 ? '#f0b429' : '#fff'); sfx(q2 > 1 ? 'crit' : 'hit'); }
    else { MG.streak = 0; mgFloat('FALLO', '#e0262f'); sfx('hurt'); }
    MG.ring = 160;
  } else if (k === 'medita') {
    if (type === 'down') {
      if (MG.ph === 'out') {
        var dout = now - MG.outS, qa = function (x) { return Math.abs(x - 4) < .6 ? 1.25 : Math.abs(x - 4) < 1.4 ? .8 : .3; }, q3 = qa(MG.din) * qa(dout) / 1.25;
        var g3 = C.train(S, 'medita', q3); MG.gain += g3; MG.n++; if (q3 > 1.1) C.ev(S, 'perf', { st: 'esp' });
        mgFloat((q3 > 1.1 ? 'RESPIRACIÓN PERFECTA ' : 'RESPIRACIÓN ') + '+' + g3.toFixed(2) + ' ESP · +12 ⚡', q3 > 1.1 ? '#2dffb3' : '#fff'); sfx('up');
      }
      MG.ph = 'in'; MG.inS = now;
    } else if (type === 'up' && MG.ph === 'in') { MG.din = now - MG.inS; MG.ph = 'out'; MG.outS = now; }
  } else if (k === 'yunque' && type === 'down') {
    var o = C.tapOro(S); MG.gain += o; MG.n++; C.ev(S, 'anvil', {}); MG.sv = 1; mgFloat('+' + C.fmt(o) + ' ●', '#f0b429'); sfx('coin'); vib(6);
  }
  mgStat();
}
function mgUpdate(dt) {
  MG.t += dt; MG.lastT -= dt;
  MG.sv += -MG.sw * 30 * dt; MG.sv *= .96; MG.sw += MG.sv * dt * 4; MG.sw = C.clamp(MG.sw, -1, 1);
  if (MG.kind === 'kata') { MG.ring -= 95 * Math.min(1.8, 1 + MG.streak * .06) * dt; if (MG.ring < 30) { MG.streak = 0; C.train(S, 'kata', 0); mgFloat('TARDE', '#e0262f'); MG.ring = 160; mgStat(); } }
  if (MG.kind === 'yunque') MG.sv = Math.max(0, MG.sv - dt * 6);
  if (MG.kind === 'pesca') {
    if (MG.ph === 'wait') { MG.wt -= dt; if (MG.wt <= 0) { MG.ph = 'bite'; MG.bt = .75; MG.fid = C.fishRoll(Math.random, MG.q || 0); $('mgB').textContent = '¡TIRA!'; sfx('beat'); vib(40); } }
    else if (MG.ph === 'bite') { MG.bt -= dt; if (MG.bt <= 0) { MG.ph = 'cast'; $('mgB').textContent = '¡Lanzar!'; mgFloat('Se escapó… ¡toca apenas pique!', '#e0262f'); } }
    else if (MG.ph === 'reel') {
      var F = C.FISHI[MG.fid], sp = F.sp;
      MG.fv += (Math.random() - .5) * 4.2 * sp * dt; MG.fv *= .96; MG.fy = C.clamp(MG.fy + MG.fv * dt, .05, .95); if (MG.fy <= .05 || MG.fy >= .95) MG.fv *= -.6;
      MG.zy = C.clamp(MG.zy + (MG.hold ? -1.1 : .9) * dt, .14, .86);
      var inside = Math.abs(MG.fy - MG.zy) < .14; MG.pr = C.clamp(MG.pr + (inside ? .3 : -.12 * sp) * dt, 0, 1);
      if (MG.pr >= 1) { var o = C.fishCatch(S, MG.fid); MG.gain += o; MG.n++; mgFloat('¡' + F.ic + ' ' + F.n + '! +' + C.fmt(o) + ' ●', F.i >= 5 ? '#ff2fb3' : F.i >= 3 ? '#f0b429' : '#fff'); sfx(F.i >= 5 ? 'win' : 'coin'); MG.ph = 'cast'; $('mgB').textContent = '¡Lanzar!'; mgStat(); }
      else if (MG.pr <= 0) { mgFloat('El pez rompió el sedal', '#e0262f'); MG.ph = 'cast'; $('mgB').textContent = '¡Lanzar!'; }
    }
  }
  if (MG.kind === 'cocina') {
    MG.litT = (MG.litT || 0) - dt; if (MG.ph !== 'show' && MG.litT <= 0) MG.lit = -1;
    if (MG.ph === 'show') { MG.tt -= dt; if (MG.tt <= 0) { if (MG.lit >= 0) { MG.lit = -1; MG.tt = .18; MG.k++; } else if (MG.k < MG.seq.length) { MG.lit = MG.seq[MG.k]; MG.tt = .5; tone([523, 659, 784, 988][MG.lit], .14, 'square', .05); } else { MG.ph = 'input'; MG.k = 0; $('mgB').textContent = '¡Tu turno!'; } } }
  }
  (MG.fl || []).forEach(function (f) { f.y += dt * 60; f.life -= dt * .9; }); MG.fl = (MG.fl || []).filter(function (f) { return f.life > 0; });
  if ((MG.t * 4 | 0) !== ((MG.t - dt) * 4 | 0)) mgStat();
}
function mgDraw() {
  var g = mg, cx = MW / 2, cy = MH / 2, s = Math.min(MW, MH) / 320;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  var bgc = { saco: '#8a1219', kata: '#0f5c66', medita: '#08343b', yunque: '#33333d', pesca: '#0f5c66', cocina: '#a8740c' }[MG.kind];
  g.fillStyle = bgc; g.fillRect(0, 0, MW, MH);
  g.fillStyle = 'rgba(0,0,0,.22)'; for (var y = 0; y < MH; y += 9) for (var x = (y / 9 & 1) * 4.5; x < MW; x += 9) g.fillRect(x, y, 2, 2);
  g.lineWidth = 3; g.strokeStyle = INK;
  if (MG.kind === 'saco') {
    g.save(); g.translate(cx + 30 * s, cy - 120 * s); g.rotate(MG.sw * .35); g.scale(s, s); g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.stroke(); rr(g, -32, 30, 64, 150, '#e0262f'); rr(g, -32, 80, 64, 14, PAP); g.restore();
    g.save(); g.translate(cx - 70 * s, cy + 90 * s); g.scale(2.6 * s, 2.6 * s); drawAvatar(g, 0, 0, playerLook(), { dir: 3, atk: MG.lastT > .45 ? 1 : 0, el: brzColor() }); g.restore();
    if (MG.lastT > .4) { g.lineWidth = 2; star(g, cx + 10 * s, cy - 20 * s, 34 * s, 14 * s, 10, '#f0b429'); ctext(g, ['¡PAM!', '¡POW!', '¡BAM!'][MG.n % 3], cx + 10 * s, cy - 20 * s, 26 * s, '#fff', -.15); }
    var cad = MG.taps.filter(function (t) { return performance.now() / 1000 - t < 1.2; }).length / 1.2;
    g.fillStyle = INK; g.fillRect(20, MH - 46, MW - 40, 18); var zx = 20 + (MW - 40) * 2.5 / 10, zw = (MW - 40) * 4 / 10; g.fillStyle = '#2dffb3'; g.fillRect(zx, MH - 44, zw, 14);
    g.fillStyle = '#f0b429'; g.fillRect(20 + (MW - 40) * Math.min(1, cad / 10) - 3, MH - 50, 6, 26); g.font = '700 11px Cuerpo, sans-serif'; g.fillStyle = PAP; g.textAlign = 'left'; g.fillText('RITMO ' + cad.toFixed(1) + ' golpes/s', 22, MH - 54);
    if (MG.lastT > 0) ctext(g, MG.last, cx, 40, 20, MG.last.indexOf('PERF') >= 0 ? '#2dffb3' : '#fff');
  } else if (MG.kind === 'kata') {
    g.save(); g.translate(cx, cy); g.lineWidth = 6; g.strokeStyle = PAP; g.beginPath(); g.arc(0, 0, 55 * s, 0, TAU); g.stroke();
    g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 55 * s, 0, TAU); g.stroke();
    var near = Math.abs(MG.ring - 55) <= 7; g.lineWidth = 6; g.strokeStyle = near ? '#2dffb3' : '#f0b429'; g.beginPath(); g.arc(0, 0, Math.max(1, MG.ring * s), 0, TAU); g.stroke(); g.restore();
    g.save(); g.translate(cx, cy + 34 * s); g.scale(1.6 * s, 1.6 * s); drawAvatar(g, 0, 0, playerLook(), { dir: 0, atk: MG.streak % 2, el: brzColor() }); g.restore();
    ctext(g, 'RACHA ×' + MG.streak, cx, 40, 22, '#f0b429');
  } else if (MG.kind === 'medita') {
    var now = performance.now() / 1000, el = MG.ph === 'in' ? now - MG.inS : MG.ph === 'out' ? now - MG.outS : 0;
    var r = MG.ph === 'in' ? 40 + Math.min(el, 6) * 22 : MG.ph === 'out' ? Math.max(40, 40 + Math.min(MG.din, 6) * 22 - el * 22) : 40;
    g.fillStyle = 'rgba(57,200,255,.18)'; g.beginPath(); g.arc(cx, cy, 128 * s, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(242,232,213,.35)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 128 * s, 0, TAU); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#39c8ff'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r * s, 0, TAU); g.fill(); g.stroke();
    g.save(); g.translate(cx, cy + 40 * s); g.scale(1.5 * s, 1.5 * s); drawAvatar(g, 0, 0, playerLook(), { dir: 0, el: brzColor() }); g.restore();
    var lbl = MG.ph === 'in' ? 'INHALA · ' + el.toFixed(1) + 's' : MG.ph === 'out' ? 'EXHALA · ' + el.toFixed(1) + 's' : 'MANTÉN PARA INHALAR';
    ctext(g, lbl, cx, 44, 26, MG.ph === 'in' ? '#2dffb3' : '#f2e8d5');
    g.font = 'italic 14px Georgia, serif'; g.fillStyle = PAP; g.textAlign = 'center'; g.fillText('Respirar despacio también te calma fuera del juego.', cx, MH - 20);
  } else if (MG.kind === 'yunque') {
    g.save(); g.translate(cx, cy + 40 * s); g.scale(s * 2, s * 2); rr(g, -20, -30, 40, 30, '#3a3a46'); rr(g, -46, -52, 92, 22, '#55555f'); g.fillStyle = '#ff7a2e'; g.fillRect(-14, -58, 28, 6); g.strokeRect(-14, -58, 28, 6);
    g.save(); g.translate(30, -60 - (1 - MG.sv) * 30); g.rotate(-.6 + MG.sv * .6); rr(g, -4, -50, 8, 50, '#5a3825'); rr(g, -16, -60, 32, 14, '#1b1b22'); g.restore(); g.restore();
    if (MG.sv > .6) for (var i = 0; i < 8; i++) { g.fillStyle = '#f0b429'; g.fillRect(cx + Math.cos(i) * 60 * s * (1.6 - MG.sv), cy - 30 * s + Math.sin(i * 2) * 30 * s, 5, 5); }
    ctext(g, C.fmt(C.prod(S)) + ' ●/s', cx, 44, 22, '#f0b429');
  }
  if (MG.kind === 'pesca') {
    g.fillStyle = '#39c8ff'; g.globalAlpha = .25; for (var wv = 0; wv < 6; wv++) g.fillRect(0, cy - 40 + wv * 26 + Math.sin(MG.t * 2 + wv) * 6, MW, 3); g.globalAlpha = 1;
    rr(g, 0, MH - 70 * s, MW * .45, 70 * s, '#5a3825');
    g.save(); g.translate(MW * .2, MH - 70 * s); g.scale(1.6 * s, 1.6 * s); drawAvatar(g, 0, 0, playerLook(), { dir: 3, el: brzColor() }); g.restore();
    var bx = cx + 30 * s, by = cy - 10 * s + (MG.ph === 'bite' ? Math.sin(MG.t * 40) * 6 : Math.sin(MG.t * 2) * 3);
    g.strokeStyle = '#f2e8d5'; g.lineWidth = 2; g.beginPath(); g.moveTo(MW * .2 + 30 * s, MH - 150 * s); g.quadraticCurveTo(bx - 40, by - 80, bx, by); g.stroke();
    if (MG.ph !== 'cast') { g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = '#e0262f'; g.beginPath(); g.arc(bx, by, 8, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 8, 0, Math.PI); g.fill(); g.stroke(); }
    if (MG.ph === 'bite') ctext(g, '¡!', bx, by - 40, 46, '#f0b429');
    if (MG.ph === 'cast') { var q = .5 + .5 * Math.sin(MG.t * 3.2); g.fillStyle = INK; g.fillRect(20, 30, 22, MH * .5); g.fillStyle = q > .85 ? '#2dffb3' : '#f0b429'; g.fillRect(22, 30 + MH * .5 * (1 - q), 18, MH * .5 * q); ctext(g, 'FUERZA', 31, 20, 12, PAP); }
    if (MG.ph === 'reel') {
      var x0 = MW - 70, y0 = 40, hh = MH - 120; g.fillStyle = INK; g.fillRect(x0, y0, 40, hh); g.fillStyle = 'rgba(45,255,179,.55)'; g.fillRect(x0 + 2, y0 + hh * (MG.zy - .14), 36, hh * .28);
      ctext(g, C.FISHI[MG.fid].i >= 5 ? '★' : '🐟', x0 + 20, y0 + hh * MG.fy, 22, '#fff', 0, 'sans-serif');
      g.fillStyle = INK; g.fillRect(x0 - 22, y0, 12, hh); g.fillStyle = '#f0b429'; g.fillRect(x0 - 20, y0 + hh * (1 - MG.pr), 8, hh * MG.pr);
    }
    var nsp = C.FISH.filter(function (f) { return S.fish[f.id]; }).length; ctext(g, 'COLECCIÓN ' + nsp + '/' + C.FISH.length, cx, MH - 18, 16, PAP);
  } else if (MG.kind === 'cocina') {
    var cw = Math.min(MW, MH) * .34;
    for (var ii = 0; ii < 4; ii++) { var ix = cx + (ii % 2 ? 1 : -1) * cw * .58, iy = cy + (ii > 1 ? 1 : -1) * cw * .58, on = MG.lit === ii; g.lineWidth = 4; g.strokeStyle = INK; g.fillStyle = on ? '#fff3b0' : PAP; g.fillRect(ix - cw / 2, iy - cw / 2, cw, cw); g.strokeRect(ix - cw / 2, iy - cw / 2, cw, cw); ctext(g, INGR[ii], ix, iy, cw * (on ? .62 : .5), '#fff', 0, 'sans-serif'); }
    ctext(g, MG.ph === 'show' ? 'MIRA LA RECETA…' : MG.ph === 'input' ? 'REPITE · ' + MG.k + '/' + MG.seq.length : MG.ph === 'fail' ? 'TOCA «OTRA VEZ»' : 'RECETA ' + (MG.seq.length + 1), cx, 34, 22, '#fff');
  }
  (MG.fl || []).forEach(function (f, i) { g.globalAlpha = Math.max(0, f.life); ctext(g, f.t, cx, cy - 150 * s - f.y - i * 4, 20, f.c); g.globalAlpha = 1; });
}
function mgDown(e) { e.preventDefault(); au(); mgAct('down', e); }
$('mgB').addEventListener('pointerdown', mgDown); $('mgc').addEventListener('pointerdown', mgDown);
['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { $('mgB').addEventListener(n, function () { mgAct('up'); }); $('mgc').addEventListener(n, function () { mgAct('up'); }); });
$('mgX').addEventListener('click', mgEnd);

/* ---------- entrada ---------- */
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, S && !S.cfg.q ? 1 : 2) * (S && !S.cfg.q ? RSCALE : 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  Z = W > H * 1.25 ? C.clamp(H / (9 * T), .7, Math.max(1.6, H / (15 * T))) : C.clamp(Math.min(W, H) / (9.5 * T), .7, Math.max(1.5, Math.min(W, H) / (15 * T)));
  if (MAP) Z = Math.max(Z, Math.min(W / (MAP.w * T), H / (10 * T))); /* monitores muy anchos: el mapa llena la pantalla */
  if (MG.on) mgResize();
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', function () { joy.id = -1; joy.x = joy.y = 0; $('joy').style.display = 'none'; setTimeout(resize, 250); });
window.addEventListener('keydown', function (e) {
  var k = e.key.toLowerCase(); if (e.target && e.target.tagName === 'INPUT') return;
  if (MG.on) { if ((k === ' ' || k === 'j' || k === 'enter') && !e.repeat) { mgAct('down'); e.preventDefault(); } if (k === 'escape') mgEnd(); return; }
  if (DLG.q) { if (k === ' ' || k === 'enter' || k === 'e') { dlgNext(); e.preventDefault(); } return; }
  if (!$('ov').hidden) { if (k === 'escape' && PANEL && ['strat', 'res', 'cine', 'choice', 'ruNiv', 'ruDec', 'ruAd'].indexOf(PANEL.n) < 0) closePanel(); return; }
  if (mode === 'off') return;
  keys[k] = 1; if (k === ' ' || k.indexOf('arrow') === 0) e.preventDefault();
  if (e.repeat) return; au(); BRZ.tecla(k, 1);
  if (k === 'e' || k === 'enter') interact();
  if (k === 'm' || k === 'escape') openPanel('menu');
});
window.addEventListener('keyup', function (e) { var k = e.key.toLowerCase(); keys[k] = 0; BRZ.tecla(k, 0); if (MG.on && (k === ' ' || k === 'j' || k === 'enter')) mgAct('up'); });
window.addEventListener('blur', function () { keys = {}; joy.id = -1; $('joy').style.display = 'none'; });
cv.addEventListener('pointerdown', function (e) {
  au(); if (mode === 'off' || paused || !P) return;
  if (e.pointerType !== 'mouse' && (S.cfg.zurdo ? e.clientX > W * .5 : e.clientX < W * .5)) { if (joy.id < 0) { joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; var j = $('joy'); j.style.display = 'block'; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstChild.style.transform = ''; try { cv.setPointerCapture(e.pointerId); } catch (er) { } } return; }
  if (e.pointerType === 'mouse') { face(P, (e.clientX - W / 2) / Z + cam.x, (e.clientY - H / 2) / Z + cam.y + 20); if (e.button === 2) inp.sk = 1; else if (e.button === 1) inp.dash = 1; else { BRZ.baja(); ratonAb = 1; } return; }
  inp.atk = 1;
});
var ratonAb = 0; window.addEventListener('pointerup', function () { if (ratonAb) { ratonAb = 0; BRZ.sube(); } });
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
cv.addEventListener('pointermove', function (e) {
  if (e.pointerId !== joy.id) return; var dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, l = Math.hypot(dx, dy), m = 50;
  if (l > m) { dx = dx / l * m; dy = dy / l * m; } joy.x = dx / m; joy.y = dy / m; $('joy').firstChild.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
});
function joyEnd(e) { if (e.pointerId === joy.id) { joy.id = -1; joy.x = joy.y = 0; $('joy').style.display = 'none'; } }
cv.addEventListener('pointerup', joyEnd); cv.addEventListener('pointercancel', joyEnd);
BRZ.usar({
  cfg: function () { return S && S.cfg; }, listo: function () { return !!P && !paused && mode !== 'off' && !P.dead && !MG.on; }, toca: au, aviso: function (t) { if (S) toast(t, 'gold'); },
  golpe: function () { inp.atk = 1; }, suelta: function (t) { inp.suelta = t; }, esquiva: function (x, y) { inp.dash = 1; inp.dx = x || 0; inp.dy = y || 0; }, contra: contra, poder: function () { inp.sk = 1; }, fija: fijar, despierta: despierta,
  accion: function () { if (DLG.q) dlgNext(); else if (MG.on) { mgAct('down'); setTimeout(function () { mgAct('up'); }, 90); } else interact(); }, menu: function () { if (!$('ov').hidden) closePanel(); else if (mode === 'world') openPanel('menu'); },
  mueve: function (x, y) { joy.id = x || y ? 99 : -1; joy.x = x; joy.y = y; }
});
$('bAct').addEventListener('click', function () { au(); interact(); });
$('bMenu').addEventListener('click', function () { au(); sfx('ui'); openPanel('menu'); });
$('bChat').addEventListener('click', function () { au(); sfx('ui'); if (mode === 'world') openPanel('chat'); });
$('nivB').addEventListener('click', function () { au(); sfx('ui'); if (mode !== 'world') return; PANEL = null; openPanel('menu', 'ruta'); });
$('mini').addEventListener('click', function () { var c = this, big = !c.classList.contains('big'); c.classList.toggle('big', big); c.width = big ? 330 : 132; c.height = big ? 260 : 104; drawMini(); });
$('quest').addEventListener('click', function () { au(); sfx('ui'); PANEL = null; openPanel('menu', 'mis'); });

/* ---------- portada y creación ---------- */
var CR = null, coverAnim = 0;
function coverHTML(st) {
  return '<div class="cband"><div>' + 'Nº 1 · El mundo de Ánima' + '</div><div>Funciona sin internet</div></div><div class="cbody port"><div class="cL">' +
    '<div class="srf">RPG de acción · Cómic & anime · Tycoon · Torneo de supervivencia</div>' +
    '<h1 class="mega t1">' + ED.name.split(' ')[0] + '</h1><canvas id="coverCv" width="560" height="560"></canvas><div class="mega t2">del Poder</div></div><div class="cR">' +
    '<p class="kick" style="font-size:19px;color:#ff2fb3;margin:6px 0">¿Cuánto vale tu poder?</p>' +
    '<div class="ctag">Entrena. Forja. <br>Sobrevive a la Noche.</div><div class="cbtns">' +
    (GUA.mala ? '<div class="danada"><b>Tu partida tiene un daño y no se pudo abrir.</b> No se borró: apartamos una copia. Descárgala antes de empezar otra; quizá se pueda reparar.<br><button class="btn blk" id="cvDan">Descargar la copia</button></div>' : '') +
    (st ? '<button class="btn red" id="cvCont">Continuar · ' + esc(st.name) + ' · ⚡' + C.fmt(C.poder(st)) + '</button>' : '') +
    '<button class="btn" id="cvNew">' + (st ? 'Nueva partida' : '¡Jugar!') + '</button><button class="btn pap" id="cvImp">Importar partida</button><a class="btn tea" id="cv3d" href="3d/index.html">Probar en 3D</a>' +
    '<button class="btn blk" id="cvInst" hidden>Instalar app</button></div>' + idiomas() + '</div></div>' +
    '<div class="cfoot"><div class="mega">Revista de aventuras de Ánima</div><div class="adv">Para<b>7–25</b>años</div></div>';
}
function showCover(st) {
  mode = 'off'; var c = $('cover'); c.hidden = false; c.innerHTML = coverHTML(st); coverAnim = 1;
  if (st) $('cvCont').onclick = function () { au(); sfx('ui'); startGame(GUA.lee() || st, false); };
  if ($('cvDan')) $('cvDan').onclick = function () { bajaCopia(); };
  $('cvNew').onclick = function () { au(); sfx('ui'); if (st && !confirm('Empezar una nueva partida borrará la actual en este dispositivo (puedes exportarla antes desde Ajustes). ¿Continuar?')) return; showCreate(); };
  $('cvImp').onclick = function () { au(); $('fileIn').click(); };
  var bi = $('cvInst'); if (installEv) bi.hidden = false; bi.onclick = function () { if (installEv) { installEv.prompt(); installEv = null; bi.hidden = true; } };
}
function bajaCopia() { RU.bajar('partida-danada.json', GUA.copia(), 'application/json'); toast('Copia descargada', 'ok'); }
function drawCover() {
  var c = $('coverCv'); if (!c) { coverAnim = 0; return; } var g = c.getContext('2d'), L = CR ? lookOf(CR) : { skin: '#e0ac69', shirt: '#e0262f', pants: '#1b1b22', hair: '#1b1b22' }, el = CR ? C.EL[CR.el].c : '#39c8ff';
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.save(); g.translate(c.width / 2, c.height / 2); g.rotate(time * .12); g.lineWidth = 4; g.strokeStyle = INK; aroTejido(g, 262, 196, '#e0262f', PAP, 18); g.restore();
  g.save(); g.translate(c.width / 2, c.height / 2); g.rotate(-time * .16); g.lineWidth = 4; g.strokeStyle = INK; aroTejido(g, 190, 146, '#f0b429', '#0f5c66', 16); g.beginPath(); g.arc(0, 0, 142, 0, TAU); g.fillStyle = '#0f5c66'; g.fill(); g.stroke(); g.restore();
  g.save(); g.translate(c.width / 2, c.height - 60); g.scale(6.2, 6.2); drawAvatar(g, 0, 0, L, { dir: 0, atk: Math.sin(time * 2) > .3 ? 1 : 0, el: el, aura: el }); g.restore();
}
function lookOf(o) { return { skin: C.LOOK.skin[o.skin], shirt: C.LOOK.shirt[o.shirt], pants: o.shirt === 7 ? '#33333d' : '#1b1b22', hair: C.LOOK.hair[o.hair] }; }
function showCreate() {
  CR = CR || { name: '', origin: 'discipulo', el: 'fuego', skin: 1, shirt: 0, hair: 0, dif: 1, guia: 1 };
  var c = $('cover'), sw = function (k, arr) { return '<div class="sw">' + arr.map(function (col, i) { return '<button style="background:' + col + '" class="' + (CR[k] === i ? 'on' : '') + '" data-k="' + k + '" data-i="' + i + '" aria-label="color"></button>'; }).join('') + '</div>'; };
  var h = '<div class="cband"><div>Crea tu personaje</div><div>Pág. 2</div></div><div class="cbody" style="text-align:left;align-items:stretch;max-width:640px">';
  h += '<canvas id="coverCv" width="560" height="560" style="width:min(48vw,200px);height:min(48vw,200px);margin:0 auto"></canvas>';
  h += '<div class="spaced gold">Tu nombre</div><input class="inp" id="crName" maxlength="14" placeholder="Escribe tu nombre" value="' + esc(CR.name) + '" autocomplete="off">';
  h += '<div class="spaced gold" style="margin-top:14px">¿Dónde empieza tu historia?</div><div class="opts">' + Object.keys(C.ORIG).map(function (k) { var o = C.ORIG[k]; return '<button class="card' + (CR.origin === k ? ' on' : '') + '" data-o="' + k + '"><div class="nm">' + o.ic + ' ' + o.n + '</div><div class="ds">' + o.d + '</div><div class="ds gold">Empiezas en: ' + C.ZONES[o.z].n + '</div></button>'; }).join('') + '</div>';
  h += '<div class="spaced gold" style="margin-top:14px">Tu primer brazalete</div><div class="opts">' + C.ELK5.map(function (k) { var e = C.EL[k]; return '<button class="card' + (CR.el === k ? ' on' : '') + '" data-e="' + k + '"><div class="nm" style="color:' + e.c + '">' + e.ic + ' ' + e.n + '</div><div class="ds">' + e.sk + ': ' + e.d + afTxt(k) + '</div></button>'; }).join('') + '</div>';
  h += '<div class="spaced gold" style="margin-top:14px">Piel</div>' + sw('skin', C.LOOK.skin) + '<div class="spaced gold" style="margin-top:10px">Ropa</div>' + sw('shirt', C.LOOK.shirt) + '<div class="spaced gold" style="margin-top:10px">Cabello</div>' + sw('hair', C.LOOK.hair);
  if (RU.canal !== 'tienda') h += '<div class="spaced gold" style="margin-top:14px">Modo de juego</div><div class="opts">' + [['🧭 ', 'Guiado', 'Las zonas se abren a medida que avanza la historia. Ideal para empezar.'], ['🗺️ ', 'Libre', 'Todas las zonas abiertas desde el primer minuto. Tú decides a dónde ir.']].map(function (m, i) { return '<button class="card' + (CR.guia === 1 - i ? ' on' : '') + '" data-g="' + (1 - i) + '"><div class="nm">' + m[0] + m[1] + '</div><div class="ds">' + m[2] + '</div></button>'; }).join('') + '</div>';
  h += '<div class="spaced gold" style="margin-top:14px">Dificultad</div><div class="opts">' + DIFS.map(function (d, i) { return '<button class="card' + (CR.dif === i ? ' on' : '') + '" data-d="' + i + '"><div class="nm">' + ['🌱', '⚔', '🔥'][i] + ' ' + d.n + '</div><div class="ds">' + d.d + '</div></button>'; }).join('') + '</div>';
  h += '<div class="cbtns" style="margin:18px auto"><button class="btn red" id="crGo">¡Comenzar la historia!</button><button class="btn pap" id="crBack">Volver</button></div></div>';
  c.innerHTML = h; coverAnim = 1;
  $('crName').addEventListener('input', function () { CR.name = this.value; });
  c.onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return; sfx('ui');
    if (b.dataset.o) CR.origin = b.dataset.o; else if (b.dataset.d) CR.dif = +b.dataset.d; else if (b.dataset.g) CR.guia = +b.dataset.g; else if (b.dataset.e) CR.el = b.dataset.e; else if (b.dataset.k) CR[b.dataset.k] = +b.dataset.i;
    else if (b.id === 'crGo') { var n = C.cleanName(CR.name); if (!n) { toast(/[\p{L}\p{N}]/u.test(CR.name) ? 'Ese nombre no está permitido. Prueba con otro.' : 'Escribe tu nombre para empezar.', 'bad'); $('crName').scrollIntoView({ block: 'center' }); $('crName').focus(); return; } CR.name = n; c.onclick = null; var st = C.newState({ name: n, origin: CR.origin, el: CR.el, skin: CR.skin, shirt: CR.shirt, hair: CR.hair }); st.cfg.dif = CR.dif; st.cfg.guia = CR.guia; startGame(st, true); return; }
    else if (b.id === 'crBack') { c.onclick = null; boot2(); return; }
    else return;
    var sc = c.scrollTop; showCreate(); c.scrollTop = sc;
  };
}
function eventCheck() { var prev = S.evt, id = C.eventSync(S, Date.now()), e = C.EVENTI[id]; if (prev !== id && e) toast('Evento de la semana: ' + e.ic + ' ' + e.n + ' · ' + e.d, 'gold'); }
function achTick() { var got = C.achCheck(S); got.forEach(function (id, k) { var a = C.ACHI[id]; setTimeout(function () { banner('¡LOGRO!', a.t + ' · +' + a.g + ' ◆'); sfx('win'); toast('🏅 Logro: ' + a.t + ' (+' + a.g + ' ◆)', 'gold'); }, k * 1500); }); if (got.length) save(); }
function clanCheck() { eventCheck(); var r = C.clanWeek(S, Date.now()); if (r) { banner('¡SEMANA DE CLAN!', 'Puesto ' + r.place + ' · +' + r.gems + ' ◆'); toast('Tu clan quedó ' + r.place + '.º. Aportaste ' + r.pts + ' pts → +' + r.gems + ' ◆', 'gold'); save(); } }
function i0(x) { for (var i = 0; i < S.bots.length; i++) if (S.bots[i].n === x.n) return i % 3; return 0; }
/* ---------- controles: ajustes y hoja de ayuda (la misma en Ajustes y en la Guía) ---------- */
function leyenda() {
  var F = [['Moverte', 'Arrastra en el lado izquierdo', 'WASD o flechas', 'Palanca izquierda'], ['Golpe', 'Toca la gema', 'J, espacio o clic', '□ / X'], ['Golpe cargado', 'Mantén la gema y suelta', 'Mantén J o clic', 'Mantén □ / X'], ['Esquiva', 'Cuenta Esquiva, o desliza la gema hacia donde quieras', 'L, Shift o clic central', '✕ / A'], ['Contra', 'Cuenta Contra, justo antes del golpe', 'F', '○ / B'], ['Poder', 'Cuenta morada', 'K o clic derecho', '△ / Y'], ['Despertar', 'Aparece con el aura al 100 %', 'R', 'L2 + R2'], ['Fijar rival', 'Cuenta de la mira', 'C', 'R1 / RB'], ['Hablar y usar', 'Botón amarillo', 'E', 'L1 / LB'], ['Menú', '☰', 'M', 'Start']];
  return '<table class="teclas-t"><tr><th></th><th>Dedos</th><th>Teclado y ratón</th><th>Mando</th></tr>' + F.map(function (f) { return '<tr><th>' + f[0] + '</th><td>' + f[1] + '</td><td>' + f[2] + '</td><td>' + f[3] + '</td></tr>'; }).join('') + '</table>';
}
function controles(on) {
  var op = function (k, l) { return l.map(function (n, i) { return bt('ctl', k + ':' + i, n, undefined, '', S.cfg[k] === i ? 'tea' : 'pap'); }).join(' '); };
  return '<div class="spaced gold" style="margin:14px 0 6px">El Brazalete (controles)</div><div class="list">' + item('✋', 'Zurdo', 'Pasa el brazalete a la izquierda y el movimiento a la derecha', bt('cfg', 'zurdo', on('zurdo'))) + item('⚔', 'Golpe automático', 'Al mantener la gema pega sin parar, en vez de cargar', bt('cfg', 'auto', on('auto'))) + '</div><p class="m">Tamaño</p><div class="row">' + op('ctT', ['Pequeño', 'Normal', 'Grande']) + '</div><p class="m">Transparencia</p><div class="row">' + op('ctO', ['Mucha', 'Poca', 'Nada']) + '</div>' + leyenda();
}
function applyA11y() { BRZ.aplica(); document.body.classList.toggle('big', !!S.cfg.big); document.body.classList.toggle('calm', !!S.cfg.calm); }
function showPage(f, all) { openPanel('page', { f: f, all: all }); }
function startGame(st, isNew) {
  S = st; if (isNew && ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4)) S.cfg.q = 0;
  au(); resize(); document.body.classList.toggle('low', !S.cfg.q); applyA11y(); RU.empezar(); $('cover').hidden = true; coverAnim = 0; MAPS = {}; P = null; MAP = null;
  var off = isNew ? null : C.offline(S, Date.now()); S.last = Date.now();
  var gift = C.dailyCheck(S, Date.now());
  $('hud').hidden = false; $('ctl').hidden = false;
  if (!matchMedia('(pointer:coarse)').matches) document.body.classList.add('nomob');
  loadZone(S.zone); save(); sessStart();
  if (C.annulTour(S)) { save(); toast('El torneo se cortó al cerrar el juego: quedó anulado y no perdiste poder.', 'gold'); }
  if (off && off.oro > 1) toast('Mientras no estabas tu negocio ganó ' + C.fmt(off.oro) + ' de oro' + (off.capped ? ' (caja llena)' : ''), 'gold');
  if (isNew) C.eventSync(S, Date.now()); /* la primera vez, menos avisos juntos */
  if (gift && !isNew) toast('¡Regalo diario! +5 ◆ · Nuevas misiones en el tablón', 'gold');
  clanCheck();
  if (isNew) setTimeout(function () { tip('mover', 'Muévete con el joystick (lado izquierdo de la pantalla) o con WASD.'); tip('flecha', 'Sigue la flecha amarilla y el «!» : te llevan a tu misión.'); }, 9000);
  if (isNew) dialog([['nar', 'En Ánima cada persona nace con un brazalete. No responde a lo que deseas: responde a lo que haces.'], ['nar', 'Cada temporada, el Anfitrión organiza el Torneo Mundial. Cien entran. Uno gana. Los demás pierden poder según su puesto.'], ['nar', 'Hoy empieza tu historia, ' + S.name + '. ' + C.ORIG[S.origin].d]], function () { storyCheck(); });
  else setTimeout(storyCheck, 600);
  TIR.entra(); if (!isNew && /[?&]tira=1/.test(location.search)) setTimeout(function () { if (!DLG.q && !PANEL) openPanel('menu', 'tira'); }, 700);
}
/* Primera visita: si el navegador habla otro de nuestros idiomas, se abre en ese. Tocar un idioma lo deja elegido. */
function idiomaAuto() {
  if (!/^https?:$|^app:$/.test(location.protocol) || /[?&]qa=1/.test(location.search)) return false; var g = null, q = '';
  try { g = localStorage.getItem('bdp_lang'); } catch (e) { }
  if (ED.lang !== 'es') { if (g !== ED.lang) ponIdioma(ED.lang); return false; }
  q = g || String(navigator.language || '').slice(0, 2).toLowerCase(); if (q === 'es' || !ED.langs[q] || navigator.onLine === false && !g) return false;
  if (!g) ponIdioma(q); location.replace(ED.langs[q]); return true;
}
function ponIdioma(k) { try { localStorage.setItem('bdp_lang', k); } catch (e) { } }
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.langs a'); if (a) ponIdioma(a.getAttribute('hreflang')); }, true);
function boot2() { if (idiomaAuto()) return; var st = GUA.lee(); med(st); showCover(st); try { if (localStorage.getItem('bdp.unida') === 'aviso') { localStorage.setItem('bdp.unida', '1'); toast('Tu partida de Ánima ya está aquí. Ahora es un solo juego.', 'gold'); } } catch (e) { } }

/* ---------- bucle principal ---------- */
var RSCALE = 1, TSCALE = 1, hudT = 0, scT = 0, saveT = 0, fpsE = 60, slowT = 0;
function governor(dt) { // 1) baja la calidad; 2) si aún va lento, resolución dinámica al 75%
  if (!S || mode === 'off' || paused || dt <= 0 || (!S.cfg.q && RSCALE < 1)) { slowT = 0; return; }
  fpsE += (1 / dt - fpsE) * .05; slowT = fpsE < 38 ? slowT + dt : 0;
  if (slowT > 6) {
    slowT = 0; fpsE = 60;
    if (S.cfg.q) { ACTS.cfg('q'); toast('Calidad ajustada para tu dispositivo (puedes cambiarla en Ajustes)', 'gold'); }
    else { RSCALE = .75; resize(); }
  }
}
function frame(ts) {
  requestAnimationFrame(frame);
  var dt = Math.min(.05, Math.max(0, (ts - lastTs) / 1000) || 0); lastTs = ts; time += dt;
  try {
    if (S && mode !== 'off' && !TIR.fuera) { TIR.cuadro(dt); C.tick(S, dt); saveT += dt; if (saveT > 10) { saveT = 0; save(); } }
    if (mode !== 'off' && mode !== 'pause' && !paused && P) { var g = dt; if (hitstop > 0) { hitstop -= dt; g = dt * .15; } for (var ts = 0; ts < TSCALE && mode !== 'pause' && !paused; ts++) update(g); scT += dt; if (scT > .5) { scT = 0; storyCheck(); if ((time | 0) % 60 === 0) clanCheck(); if ((time * 2 | 0) % 2 === 0) achTick(); } }
    sessTick(dt);
    if (MG.on) { mgUpdate(dt); mgDraw(); }
    if (mode !== 'off') COOP.tic(dt);
    if (mode !== 'off') render(); else if (coverAnim) drawCover();
    hudT += dt; if (hudT > .1 && S && mode !== 'off') { hudT = 0; hud(); if (PANEL && !$('ov').hidden) afford(); }
    if (mode !== 'off') musicTick();
    BRZ.mando(); if (P && S && mode !== 'off') { var eB = C.EL[C.eqB(S).el]; BRZ.pinta({ c: brzColor(), ic: eB.ic, au: P.aura, sk: P.skCd > 0 ? P.skCd / eB.cd : 0, skOk: P.des > 0 || P.aura >= eB.cost, da: P.dashCd <= 0, co: P.conCd <= 0, fij: !!P.lock, des: P.des / C.COM.des }); }
    governor(dt);
  } catch (e) { errors.push(e.message + ' @ ' + String(e.stack || '').split('\n')[1]); if (errors.length > 60) errors.shift(); }
}
/* ---------- edición Ánima: viñetas de acto, sesión y pausas saludables ---------- */
var ACTOS = {
  2: { k: 'ACTO II', t: 'Fragmentos', f: [['🏟️', 'Tras tu primer torneo, algo cambió en el Coliseo.'], ['💎', 'Dax encontró una piedra que late como un corazón.'], ['🗿', 'El Gólem de Obsidiana guarda el resto del secreto.']] },
  3: { k: 'ACTO III', t: 'El precio del poder', f: [['🔮', 'Nima ve sombras donde otros solo ven luces.'], ['🎩', 'El Anfitrión colecciona algo más que trofeos.'], ['🏆', 'Para salvar Ánima tendrás que llegar a la cima.']] },
  4: { k: 'ACTO IV', t: 'Lo que no se olvida', f: [['🕯️', 'La final terminó, pero las luces robadas siguen perdidas.'], ['🌑', 'Vant espera solo en el Coliseo vacío.'], ['🤝', 'Perdonar no es olvidar: es decidir quién eres.']] },
  5: { k: 'ACTO V', t: 'La centésima página', f: [['📖', 'Al Códice le falta una página. No la arrancaron: se borró sola.'], ['🌫️', 'Lo que estaba escrito ahí, la gente lo está olvidando.'], ['✒️', 'Alguien borra las historias. Alguien tiene que volver a contarlas.']] },
  6: { k: 'EPÍLOGO', t: 'Ánima libre', f: [['🎉', 'El Festival del Origen une a todo el pueblo.'], ['✨', 'Tu brazalete ya no mide lo que tienes, sino lo que haces.'], ['📖', 'La historia sigue. Tú también.']] }
};
function actoCheck() { var a = C.STORY[S.story.i].act; if (!ACTOS[a] || S.tips['acto' + a]) return false; S.tips['acto' + a] = 1; save(); sfx('win'); openPanel('acto', { n: a }); return true; }
var SESS = { t: 0, p0: 0, o0: 0, k0: 0, nextBreak: 45 * 60 };
function sessStart() { SESS.t = 0; SESS.p0 = C.poder(S); SESS.o0 = S.cnt.oroTot; SESS.k0 = S.cnt.kills; SESS.nextBreak = 45 * 60; }
function sessHTML() { var m = Math.floor(SESS.t / 60); return '<div class="film">Esta sesión: <b>' + m + ' min</b> · ⚡ +' + C.fmt(Math.max(0, C.poder(S) - SESS.p0)) + ' poder · ● +' + C.fmt(Math.max(0, S.cnt.oroTot - SESS.o0)) + ' oro · ⚔ ' + C.fmt(Math.max(0, S.cnt.kills - SESS.k0)) + ' enemigos</div>'; }
function sessTick(dt) {
  if (!S || mode === 'off' || document.hidden) return; SESS.t += dt;
  if (SESS.t >= SESS.nextBreak && mode === 'world' && !paused && !DLG.q && !MG.on) { SESS.nextBreak = SESS.t + 45 * 60; openPanel('pausa', { min: Math.round(SESS.t / 60) }); }
}
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; var b = $('cvInst'); if (b) b.hidden = false; });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () { });
/* Ganchos de prueba solo para el bot de QA (?qa=1). En uso normal no se expone nada en window. */
if (/[?&]qa=1(&|$)/.test(location.search)) window.__bdp = {
  C: C, errors: errors, get S() { return S; }, get mode() { return mode; }, get P() { return P; }, get MAP() { return MAP; }, get TR() { return TR; }, get paused() { return paused; },
  ents: function () { return ents; }, go: loadZone, tourStart: tourStart, mg: mgStart, mgAct: mgAct, mgEnd: mgEnd, panel: openPanel, close: closePanel, act: function (a, v) { ACTS[a](v); },
  loadDuelTest: function (pw) { TR = { buf: { atk: 1, hp: 1, au: 1 }, br: [] }; loadDuel({ type: 'duelo', eP: pw, name: 'Prueba', el: 'rayo', look: botLook(120) }); TR.cd = 0; TR.opp.frozen = 0; TR.duelTest = 1; },
  set rscale(v) { RSCALE = v; resize(); }, set ts(v) { TSCALE = Math.max(1, Math.min(8, v | 0)); }, chat: function (t) { quickChat(t); }, dlgNext: dlgNext, get dlg() { return !!DLG.q; }, interact: interact, storyCheck: storyCheck, start: startGame, inp: inp, keys: keys, save: save,
  RU: RU, COOP: COOP, SEMI: SEMI, TIR: TIR, BRZ: BRZ, contra: contra, despierta: despierta, fijar: fijar, zoneOpen: zoneOpen, sess: SESS, set crw(v) { CRW = v; }, storyCheck: storyCheck, ED: ED,
  draw: { avatar: drawAvatar, aro: aroTejido, zocalo: zocalo2, ctext: ctext, NPCL: NPCL },
  nightSkip: function () { if (mode === 'night') TR.t = TR.L.night - .1; }, cercoSkip: function () { if (mode === 'cerco') TR.ct = C.TOUR.cercoT - .1; }, killOpp: function () { if (mode === 'duel' && TR.opp) { TR.opp.hp = 0; TR.cd = 0; } }, hurtMe: function () { if (P) { P.iT = 0; hurtP(1e9); } }
};
resize(); boot2(); requestAnimationFrame(frame);
