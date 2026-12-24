"""Cada sistema só mostra o que é dele: o D&D não vê fichas, armaduras, itens, classes e poderes do SW5e, e a ficha de SW5e não vê
homebrew nem textos do D&D. Cada caso aqui foi um erro de verdade (22/12/2026). Uso: python testes/sistemas_separados.py"""
import os, sys
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}')
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]


def ok(nome, condicao, extra=''):
    F[0 if condicao else 1] += 1
    print(('ok   ' if condicao else 'FALHA') + ' ' + nome + ('' if condicao else '  >> ' + str(extra)))


# uma ficha de D&D e uma de SW5e (a de SW5e com classe do SW5e), um talento e um item homebrew do D&D
SEMEIA = r"""(()=>{exemplo();const d=fichaAberta();d.nome='Paladina DnD';d.tokAnel={e:'prata'};salvaFicha(d);
  const s=arrumaFicha(clone(d));s.id='swx';s.nome='Guardiao SW';s.mundo='sw5e';s.sis='2014';s.packs=['sw5e'];s.especie='human';
  s.classes=[{c:'sw_guardiao',n:3,sk:''}];s.tokAnel={e:'prata'};s.magias=[];fichas.swx=s;salvaFicha(s);
  CRIACOES.hbtal={id:'hbtal',tipo:'tal',nome:'Talento da Oficina',updatedAt:1};CRIACOES.hbit={id:'hbit',tipo:'item',nome:'Item da Oficina',updatedAt:1};
  gravaCriacoes();registraCriacoes();return [d.id,s.id]})()"""

with sync_playwright() as p:
    navegador = p.chromium.launch()
    g = navegador.new_page(viewport={'width': 1300, 'height': 900})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))
    g.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.goto('http://forja.test/')
    g.wait_for_timeout(400)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s)
    W = g.wait_for_timeout
    dnd, sw = E(SEMEIA)
    W(200)

    # Oficina: tokens só do sistema aberto, com lixeira; a do SW5e mostra os personagens de SW5e
    E("poeModo('dnd');tipoNaOficina='tok';location.hash='#oficina'")
    W(400)
    nomes = g.locator('#v-oficina .card.fc .fcabre').all_inner_texts()
    ok('Oficina do D&D: só o token do personagem de D&D', nomes == ['Paladina DnD'], nomes)
    ok('Oficina do D&D: o token estilizado tem lixeira', g.locator('#v-oficina [data-a=ftokapagar]').count() == 1)
    E("poeModo('sw5e');location.hash='#inicio'")
    W(200)
    E("location.hash='#oficina'")
    W(400)
    nomes = g.locator('#v-oficina .card.fc .fcabre').all_inner_texts()
    ok('Oficina do SW5e: os tokens dos personagens de SW5e', nomes == ['Guardiao SW'], nomes)

    # assistente de criação: o rascunho sempre é do sistema aberto
    E("rascunho=null;location.hash='#nova'")
    W(400)
    classes = E("[...document.querySelectorAll('#w-cl option')].map(o=>o.value)")
    ok('#nova direto no SW5e: só classes do SW5e', classes and all(c.startswith('sw_') for c in classes), classes[:4])
    E("poeModo('dnd');location.hash='#inicio'")
    W(200)
    E("location.hash='#nova'")
    W(400)
    classes = E("[...document.querySelectorAll('#w-cl option')].map(o=>o.value)")
    ok('voltar ao assistente depois de trocar para o D&D: rascunho de D&D', 'guerreiro' in classes and not any(c.startswith('sw_') for c in classes), classes[:4])
    E("poeModo('cpr');location.hash='#inicio'")
    W(200)
    E("rascunhoCyberpunk=null;location.hash='#nova'")
    W(500)
    ok('#nova direto no Cyberpunk: assistente do Cyberpunk', 'Sistema de regras' not in g.inner_text('#v-nova'), g.inner_text('#v-nova')[:120])
    E("poeModo('dnd');location.hash='#inicio'")
    W(300)

    # ficha de D&D: nada do SW5e na loja, no "Adicionar", no catálogo de magias
    E(f"abreFicha('{dnd}')")
    W(400)
    g.click('#v-ficha [data-a=tab][data-v=inv]')
    W(300)
    armaduras = g.locator('#eq-add optgroup[label=Armaduras] option').evaluate_all('L=>L.map(o=>o.value)')
    ok('D&D, Adicionar: nenhuma armadura do SW5e', armaduras and not any(v.startswith('asw_') for v in armaduras), armaduras)
    loja = E("LOJA.lista=null;itensDaLoja().filter(x=>/^asw_|^isw5e_/.test(x.id)).length")
    ok('D&D, loja: nada do SW5e', loja == 0, loja)
    E("catalogoMagia({})")
    W(300)
    g.fill('#cmq', 'Desarme da')
    W(400)
    ok('D&D, catálogo de magias: não manda ligar o livro do SW5e', 'SW5e' not in g.locator('#modalroot').inner_text())
    E('fechaJanela()')
    mcl = E("maestriaOpcoes('').includes('Consular')")
    ok('D&D, bônus de item por classe: sem classes do SW5e', not mcl)
    E("location.hash='#inicio'")
    W(200)

    # ficha de SW5e: sem homebrew do D&D, sem textos e livros do D&D, subir de nível sem classe do D&D
    E("poeModo('sw5e')")
    E(f"abreFicha('{sw}')")
    W(400)
    tals = E("abreEscolhaDeTalento({});[...document.querySelectorAll('#modalroot [data-a=ftsel]')].map(b=>b.innerText)")
    ok('SW5e, talentos: nada da Oficina do D&D', not any('Talento da Oficina' in t for t in tals), [t for t in tals if 'Oficina' in t])
    ok('SW5e, talentos: sem o botão de criar talento homebrew', g.locator('#modalroot [data-a=hbtalnovo]').count() == 0)
    E('fechaJanela()')
    g.click('#v-ficha [data-a=tab][data-v=inv]')
    W(300)
    ok('SW5e, inventário: sem o item da Oficina do D&D', 'Item da Oficina' not in g.inner_text('#v-ficha'))
    ok('SW5e, inventário: sem "Criar item mágico"', g.locator('#v-ficha [data-a=imnovo]').count() == 0)
    g.click('#v-ficha [data-a=tab][data-v=perso]')
    W(300)
    texto = g.inner_text('#v-ficha')
    ok('SW5e, Regras: diz SW5e e não mostra os livros do D&D', 'SW5e' in texto and 'D&D 5e (2014)' not in texto and 'Livros extras' not in texto)
    g.click('#v-ficha [data-a=tab][data-v=magias]')
    W(300)
    g.click('#v-ficha [data-a=mcnova]')
    W(300)
    t = g.locator('#modalroot').inner_text()
    ok('SW5e, poder personalizado: nome e "À vontade"', 'Poder personalizado' in t and 'À vontade' in t and 'Truque' not in t, t[:80])
    E('fechaJanela()')
    E("act.lvl()")
    W(300)
    nova = E("subidaDeNivel && subidaDeNivel.nc")
    ok('SW5e, subir de nível: a nova classe sugerida é do SW5e', str(nova).startswith('sw_'), nova)
    E('fechaJanela()')

    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
sys.exit(1 if F[1] else 0)
