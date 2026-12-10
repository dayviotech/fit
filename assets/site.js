// Dayvio Fit — comportamento do site (menu, conversa do Davy, jornada, capítulos do vídeo)
(function () {
  // topo com borda ao rolar
  var topo = document.getElementById('topo');
  var marcar = function () { topo && topo.classList.toggle('rolou', window.scrollY > 8); };
  window.addEventListener('scroll', marcar, { passive: true }); marcar();

  // menu mobile
  var gaveta = document.getElementById('gaveta');
  var abrir = document.querySelector('.topo .abrir-menu');
  var fechar = gaveta && gaveta.querySelector('.fechar');
  function setMenu(aberto) {
    if (!gaveta) return;
    gaveta.hidden = !aberto;
    abrir.setAttribute('aria-expanded', aberto);
    document.body.style.overflow = aberto ? 'hidden' : '';
    if (aberto) fechar.focus(); else abrir.focus();
  }
  abrir && abrir.addEventListener('click', function () { setMenu(true); });
  fechar && fechar.addEventListener('click', function () { setMenu(false); });
  gaveta && gaveta.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gaveta && !gaveta.hidden) setMenu(false); });

  // conversa do Davy (abas com exemplos)
  document.querySelectorAll('[data-davy]').forEach(function (bloco) {
    var abas = bloco.querySelectorAll('[role="tab"]');
    var paineis = bloco.querySelectorAll('[role="tabpanel"]');
    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () {
        abas.forEach(function (a, j) { a.setAttribute('aria-selected', i === j); a.tabIndex = i === j ? 0 : -1; });
        paineis.forEach(function (p, j) { p.hidden = i !== j; });
      });
      aba.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        var n = abas[(i + d + abas.length) % abas.length]; n.focus(); n.click();
      });
    });
  });

  // jornada do aluno: botões de rolagem
  document.querySelectorAll('[data-jornada]').forEach(function (b) {
    var trilho = document.getElementById(b.getAttribute('data-jornada'));
    b.addEventListener('click', function () {
      trilho.scrollBy({ left: (b.dataset.dir === 'mais' ? 1 : -1) * 280, behavior: 'smooth' });
    });
  });

  // vídeo de demonstração: capítulos
  var video = document.getElementById('video-demo');
  if (video) {
    var caps = document.querySelectorAll('[data-t]');
    caps.forEach(function (c) {
      c.addEventListener('click', function () {
        video.currentTime = parseFloat(c.dataset.t);
        video.play().catch(function () {});
      });
    });
    video.addEventListener('timeupdate', function () {
      var t = video.currentTime, atual = null;
      caps.forEach(function (c) { if (parseFloat(c.dataset.t) <= t + 0.2) atual = c; });
      caps.forEach(function (c) { c.classList.toggle('ativo', c === atual); });
    });
  }
})();
