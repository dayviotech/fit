#!/usr/bin/env python3
"""Monta as páginas do site a partir de ferramentas/paginas/*.html.

Cada página começa com um bloco de cabeçalho:
    titulo: ...
    descricao: ...
    caminho: /personal/
    menu: personal            (qual item do menu fica marcado)
    ---
e depois o conteúdo do <main>. O topo, o menu mobile, o rodapé e as metatags
(SEO, Open Graph) são iguais em todas as páginas e ficam aqui, num lugar só.

Uso: python3 ferramentas/montar.py   (gera index.html, personal/index.html, alunos/index.html)
"""
import pathlib, html

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://fit.dayvio.tech'
CADASTRO = '/checkout.html?plano=plus'
ENTRAR = 'https://app.dayvio.tech'

MENU = [
    ('inicio', 'Início', '/'),
    ('personal', 'Para personal trainers', '/personal/'),
    ('alunos', 'Para alunos', '/alunos/'),
    ('funcionalidades', 'Funcionalidades', '/#funcionalidades'),
    ('planos', 'Planos', '/#planos'),
    ('faq', 'Perguntas frequentes', '/#faq'),
]

SAIDA = {'index.html': 'index.html', 'personal.html': 'personal/index.html', 'alunos.html': 'alunos/index.html'}

ICONE_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
ICONE_FECHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'


def head(m):
    t, d, c = html.escape(m['titulo']), html.escape(m['descricao']), m['caminho']
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{SITE}{c}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#0A0A0B">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Dayvio Fit">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{SITE}{c}">
<meta property="og:image" content="{SITE}/assets/og-dayvio-fit.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/marca/icon-aluno.png">
<link rel="apple-touch-icon" href="/assets/marca/icon-aluno.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=20261210d">
{m.get('extra_head', '')}
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
'''


def topo(ativo):
    itens = ''.join(
        f'<li><a href="{h}"{" aria-current=\"page\"" if k == ativo else ""}>{n}</a></li>' for k, n, h in MENU)
    gaveta = ''.join(f'<li><a href="{h}">{n}</a></li>' for k, n, h in MENU)
    return f'''<header class="topo" id="topo">
  <div class="wrap">
    <a class="logo" href="/" aria-label="Dayvio Fit, página inicial"><img src="/assets/marca/icon-aluno.png" alt="" width="34" height="34"><span>DAYVIO <b>FIT</b></span></a>
    <nav aria-label="Principal"><ul class="menu">{itens}</ul></nav>
    <div class="topo-acoes">
      <a class="entrar" href="{ENTRAR}">Entrar</a>
      <a class="btn btn-prim" href="{CADASTRO}">Começar grátis</a>
    </div>
    <button class="abrir-menu" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="gaveta">{ICONE_MENU}</button>
  </div>
</header>
<div class="gaveta" id="gaveta" hidden>
  <div class="gaveta-topo">
    <a class="logo" href="/"><img src="/assets/marca/icon-aluno.png" alt="" width="34" height="34"><span>DAYVIO <b>FIT</b></span></a>
    <button class="abrir-menu fechar" type="button" aria-label="Fechar menu" style="display:grid">{ICONE_FECHAR}</button>
  </div>
  <nav aria-label="Menu"><ul>{gaveta}</ul></nav>
  <div class="btns">
    <a class="btn btn-prim" href="{CADASTRO}">Começar grátis</a>
    <a class="btn btn-sec" href="{ENTRAR}">Entrar</a>
  </div>
</div>
'''


RODAPE = f'''<footer class="rodape">
  <div class="wrap">
    <div class="rodape-grade">
      <div class="sobre">
        <a class="logo" href="/"><img src="/assets/marca/icon-aluno.png" alt="" width="34" height="34"><span>DAYVIO <b>FIT</b></span></a>
        <p>Gestão para personal trainers e app de treino para os alunos. Um produto da <a href="https://www.dayvio.tech">Dayvio Tech</a>.</p>
      </div>
      <div>
        <h2>Produto</h2>
        <ul>
          <li><a href="/alunos/">Dayvio Fit</a></li>
          <li><a href="/personal/">Dayvio Fit Personal</a></li>
          <li><a href="/#funcionalidades">Funcionalidades</a></li>
          <li><a href="/#planos">Planos</a></li>
        </ul>
      </div>
      <div>
        <h2>Suporte</h2>
        <ul>
          <li><a href="https://wa.me/5511975099042?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida%20sobre%20o%20Dayvio%20Fit.">WhatsApp</a></li>
          <li><a href="mailto:contato@dayvio.tech">contato@dayvio.tech</a></li>
          <li><a href="/#faq">Perguntas frequentes</a></li>
          <li><a href="/excluir-conta.html">Excluir conta</a></li>
        </ul>
      </div>
      <div>
        <h2>Institucional</h2>
        <ul>
          <li><a href="https://www.dayvio.tech">Sobre a Dayvio Tech</a></li>
          <li><a href="/privacidade.html">Política de Privacidade</a></li>
          <li><a href="/termos.html">Termos de Uso</a></li>
          <li><a href="https://www.youtube.com/@dayviotech">YouTube</a></li>
        </ul>
      </div>
    </div>
    <div class="rodape-base">
      <span>© 2026 Dayvio Tecnologia Ltda</span>
      <span>Dayvio Fit é um produto da <a href="https://www.dayvio.tech">Dayvio Tech</a></span>
    </div>
  </div>
</footer>
<script src="/assets/site.js?v=20261210d" defer></script>
</body>
</html>
'''


def montar(arq):
    bruto = arq.read_text(encoding='utf-8')
    cab, corpo = bruto.split('\n---\n', 1)
    m = {}
    for linha in cab.strip().splitlines():
        k, v = linha.split(':', 1)
        m[k.strip()] = v.strip()
    corpo = corpo.replace('{{CADASTRO}}', CADASTRO).replace('{{ENTRAR}}', ENTRAR)
    return head(m) + topo(m.get('menu', '')) + f'<main id="conteudo">\n{corpo}\n</main>\n' + RODAPE


if __name__ == '__main__':
    for fonte, destino in SAIDA.items():
        alvo = RAIZ / destino
        alvo.parent.mkdir(parents=True, exist_ok=True)
        alvo.write_text(montar(RAIZ / 'ferramentas' / 'paginas' / fonte), encoding='utf-8')
        print('gerado', destino)
