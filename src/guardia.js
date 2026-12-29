/* BRAZALETES DEL PODER · guardia.js — cuida la partida (2D y 3D):
   una partida que no se puede leer nunca se pisa (se aparta una copia), si el dispositivo no deja guardar se avisa,
   y si el juego se abre en otra pestaña manda la última: la anterior deja de escribir. */
var GUA = (function () {
  var C = window.BDP, K = C.SAVE_KEY, KD = 'bdp.danada', A = { cedida: 0, ult: 0, avisa: null, cede: null };
  function copia() { try { return localStorage.getItem(KD) || A.mala || ''; } catch (e) { return A.mala || ''; } }
  function lee() {
    var raw = null, st = null; try { raw = localStorage.getItem(K); } catch (e) { } if (raw) st = C.deserialize(raw);
    A.mala = raw && !st ? raw : ''; if (A.mala) try { localStorage.setItem(KD, raw); } catch (e2) { }
    return st;
  }
  function escribe(s) {
    if (A.cedida) return false;
    try { localStorage.setItem(K, C.serialize(s)); A.ult = 0; return true; }
    catch (e) { if (A.avisa && Date.now() - A.ult > 120000) { A.ult = Date.now(); A.avisa('No se pudo guardar: este dispositivo no tiene espacio o no lo permite. Exporta tu partida desde Ajustes.'); } return false; }
  }
  /* un archivo no trae compras: lo comprado vuelve con la cuenta de la tienda, no con la partida de otra persona */
  function importa(txt) {
    var st = C.deserialize(txt), yo = lee(), can = ED.canal; if (!st) return null;
    Object.keys(st.compras).forEach(function (k) { if (k.indexOf('cos_') === 0) { delete st.cos[k.slice(4)]; C.VISK.forEach(function (v) { if (st.vis[v] === k.slice(4)) st.vis[v] = ''; }); } });
    if (can === 'android' || can === 'ios') st.tod = 0;
    st.compras = yo ? yo.compras : {}; if (st.compras.completo) C.unlockAll(st);
    Object.keys(st.compras).forEach(function (k) { if (k.indexOf('cos_') === 0) st.cos[k.slice(4)] = 1; });
    return st;
  }
  function tapa() { /* aviso a pantalla completa en la pestaña que cede */
    A.cedida = 1; if (document.getElementById('cedida')) return; var d = document.createElement('div'); d.id = 'cedida'; d.setAttribute('role', 'alertdialog');
    d.innerHTML = '<div><b>Tu partida está abierta en otra pestaña</b><p>Para no perder nada, aquí quedó en pausa. La otra pestaña es la que guarda.</p><button class="btn red">Seguir aquí</button></div>';
    d.querySelector('button').onclick = function () { location.reload(); }; document.body.appendChild(d);
  }
  window.addEventListener('storage', function (e) { if (e.key === K && A.cede) A.cede(); });
  return { lee: lee, escribe: escribe, importa: importa, copia: copia, tapa: tapa, get cedida() { return A.cedida; }, get mala() { return !!A.mala; }, usar: function (avisa, cede) { A.avisa = avisa; A.cede = cede; } };
})();
