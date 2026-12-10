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
  // vídeo da demonstração: toca sozinho (sem som) quando aparece na tela
  if (video && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) video.play().catch(function () {}); else video.pause();
    }, { threshold: .35 }).observe(video);
  }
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

// Davy: conversa animada (roda sozinha; as abas escolhem o exemplo)
(function () {
  var caixa = document.getElementById('davy-msgs');
  if (!caixa) return;
  var campo = document.getElementById('davy-digitando');
  var status = document.getElementById('davy-status');
  var pausa = document.getElementById('davy-pausa');
  var abas = document.querySelectorAll('[data-cena]');
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CENAS = [
    [
      { eu: 'Quem está devendo?' },
      { ele: '1 mensalidade em atraso:<br><b>Diego Nunes</b>, R$ 420,00, venceu há 6 dias.' },
      { eu: 'O Diego pagou hoje, pode marcar' },
      { ele: 'Confira antes de confirmar:', card: ['Marcar como paga', 'Aluno: Diego Nunes<br>Valor: R$ 420,00 · vencimento 04/12'] },
      { aperta: true },
      { ele: '<span class="ok">✓ Pronto.</span> Marquei a mensalidade do Diego como paga.' }
    ],
    [
      { eu: 'Monta o treino da Juliana com esta planilha', anexo: 'treino-juliana.xlsx' },
      { ele: 'Li a planilha e preparei o treino. Confira antes de confirmar:', card: ['Criar treino', 'Juliana Freitas · Força e Definição<br>Qua: Pernas e Glúteos · Sex: Costas e Bíceps · Sáb: Peito e Ombros<br>Agachamento Livre 4×10, 30 kg, descanso 60 s'] },
      { aperta: true },
      { ele: '<span class="ok">✓ Treino criado.</span> Já está no app da Juliana.' }
    ],
    [
      { eu: 'O que tenho na agenda amanhã?' },
      { ele: 'Amanhã você tem 3 aulas presenciais:<br>17:00 Ana Paula Ribeiro<br>18:15 Bruno Carvalho<br>19:30 Diego Nunes' },
      { eu: 'Tem algum pedido pendente?' },
      { ele: 'Juliana Freitas pediu para trocar a aula de segunda, 09:00, por terça, 10:00.', card: ['Aprovar remarcação', 'Juliana Freitas<br>Seg 14/12 09:00 → Ter 15/12 10:00'] },
      { aperta: true },
      { ele: '<span class="ok">✓ Remarcado.</span> Avisei a Juliana pelo app.' }
    ]
  ];
  var cena = 0, passo = 0, timer = null, parado = false, visivel = true, iniciou = false;

  function el(html, cls) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; }
  function add(n) { caixa.appendChild(n); while (caixa.children.length > 7) caixa.removeChild(caixa.firstChild); }
  function msgEle(p) {
    var h = p.ele;
    if (p.card) h += '<div class="confirma"><b>' + p.card[0] + '</b>' + p.card[1] + '</div><div class="acoes"><span>Cancelar</span><span class="sim">Confirmar</span></div>';
    return el(h, 'msg ele');
  }
  function msgEu(p) {
    var h = p.anexo ? '<span class="arquivo">📎 ' + p.anexo + '</span>' + p.eu : p.eu;
    return el(h, 'msg eu' + (p.anexo ? ' anexo' : ''));
  }
  function espera(ms, fn) { timer = setTimeout(fn, ms); }

  function digitar(texto, fim) {
    var i = 0; campo.classList.add('escrevendo'); campo.textContent = '';
    (function letra() {
      if (parado) return;
      campo.textContent = texto.slice(0, ++i);
      if (i < texto.length) espera(38, letra);
      else espera(350, function () { campo.classList.remove('escrevendo'); campo.textContent = 'Escreva um pedido…'; fim(); });
    })();
  }

  function proximo() {
    if (parado || !visivel) return;
    var roteiro = CENAS[cena];
    if (passo >= roteiro.length) { espera(3200, function () { trocar((cena + 1) % CENAS.length, true); }); return; }
    var p = roteiro[passo++];
    if (p.eu) {
      digitar(p.eu, function () { add(msgEu(p)); espera(500, proximo); });
    } else if (p.ele) {
      var dots = el('<i></i><i></i><i></i>', 'digitando'); add(dots);
      status.textContent = 'digitando…'; status.classList.add('on');
      espera(1300, function () {
        dots.remove(); status.textContent = 'assistente com IA'; status.classList.remove('on');
        add(msgEle(p)); espera(p.card ? 1500 : 1800, proximo);
      });
    } else if (p.aperta) {
      var bts = caixa.querySelectorAll('.sim'); var b = bts[bts.length - 1];
      if (b) { b.classList.add('apertou'); espera(450, function () { b.classList.remove('apertou'); b.textContent = 'Confirmado'; espera(600, proximo); }); }
      else proximo();
    }
  }

  function trocar(n, auto) {
    clearTimeout(timer); cena = n; passo = 0; caixa.innerHTML = '';
    abas.forEach(function (a) { a.setAttribute('aria-pressed', String(+a.dataset.cena === n)); });
    if (calmo) { mostrarTudo(); return; }
    espera(auto ? 300 : 150, proximo);
  }
  function mostrarTudo() {
    CENAS[cena].forEach(function (p) { if (p.eu) add(msgEu(p)); else if (p.ele) add(msgEle(p)); });
  }

  abas.forEach(function (a) { a.addEventListener('click', function () { parado = false; pausa.textContent = '❚❚'; trocar(+a.dataset.cena); }); });
  pausa.addEventListener('click', function () {
    parado = !parado; pausa.textContent = parado ? '▶' : '❚❚';
    pausa.setAttribute('aria-label', parado ? 'Continuar animação' : 'Pausar animação');
    if (!parado) { clearTimeout(timer); proximo(); }
  });
  // só anima quando a seção está na tela
  if ('IntersectionObserver' in window && !calmo) {
    visivel = false;
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !visivel) { visivel = true; clearTimeout(timer); if (!iniciou) { iniciou = true; trocar(0); } else proximo(); }
      visivel = v;
    }, { threshold: .3 }).observe(document.getElementById('davy-chat'));
  }
  mostrarTudo(); // em repouso a conversa já aparece completa
})();
