
(function () {
  'use strict';
  var s = document.getElementById('idi'), y = document.getElementById('ya'), q = document.getElementById('aqui');
  s.addEventListener('change', function () { try { localStorage.setItem('bdp_lang', s.options[s.selectedIndex].lang); } catch (e) { } location.href = s.value + location.hash; });
  y.addEventListener('click', function () {
    if (!q.firstChild) { var f = document.createElement('iframe'); f.src = y.parentNode.querySelector('a').href; f.title = 'Brazaletes del Poder'; f.allow = 'fullscreen; clipboard-write'; q.appendChild(f); }
    q.className = 'on'; q.scrollIntoView();
  });
})();
