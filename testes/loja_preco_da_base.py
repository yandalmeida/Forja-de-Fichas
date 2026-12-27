"""Item mágico feito de um item comum custa a raridade mais o item comum (Armadura de Adamante de placas = 400 + 1.500).
Uso: python testes/loja_preco_da_base.py"""
import os, sys, json
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
k = '\nabreRota();\n}'
i = h.rindex(k)
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len(k):]
F = [0, 0]


def ok(nome, certo, extra=''):
    F[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)))


with sync_playwright() as p:
    b = p.chromium.launch()
    cx = b.new_context(viewport={'width': 1300, 'height': 950})
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page()
    errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto('http://forja.test/')
    g.wait_for_timeout(700)
    E = lambda s: g.evaluate("s=>window.__ev(s)", s)
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';salvaFicha(f);abreFicha(f.id)")
    g.wait_for_timeout(500)
    E("act.ljabre()")
    g.wait_for_timeout(500)
    produto = lambda chave: json.loads(E("JSON.stringify(itensDaLoja().find(y=>y.k==='%s')||null)" % chave))
    ad = produto('m_arm_adamante')
    ok('Armadura de Adamante: o produto mostra a raridade (400) e pede a armadura de base', ad['pr'] == 400 and ad['base'] == 'a', ad)
    ok('a base só pode ser média ou pesada, menos gibão', 'placas' in ad['opcoes'] and 'gibao' not in ad['opcoes'] and 'couro' not in ad['opcoes'], ad.get('opcoes'))
    E("act.ljadd({dataset:{v:'im_arm_adamante'}, textContent:''})")
    g.wait_for_timeout(300)
    linha = json.loads(E("JSON.stringify(LOJA.cesta.find(l=>l.id==='im_arm_adamante'))"))
    ok('na cesta começa de cota de malha: 400 + 75', linha['b'] == 'malha' and linha['pr'] == 475, linha)
    E("(()=>{const s=document.querySelector('[data-ljbase]');s.value='placas';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    g.wait_for_timeout(300)
    linha = json.loads(E("JSON.stringify(LOJA.cesta.find(l=>l.id==='im_arm_adamante'))"))
    ok('escolhendo placas: 400 + 1.500 = 1.900', linha['b'] == 'placas' and linha['pr'] == 1900, linha)
    opcoes = E("[...document.querySelectorAll('[data-ljbase] option')].map(o=>o.value).join(',')")
    ok('a lista da cesta só oferece as armaduras permitidas', 'placas' in opcoes and 'couro' not in opcoes, opcoes)
    ok('Placas Anãs (muito rara, sempre de placas): 40.000 + 1.500', produto('m_arm_ana')['pr'] == 41500, produto('m_arm_ana'))
    ok('Cota Élfica (rara, camisão de malha): 4.000 + 50', produto('m_arm_elfica')['pr'] == 4050, produto('m_arm_elfica'))
    ok('Lâmina Solar (rara, espada longa fixa): 4.000 + 15', produto('m_esp_solar')['pr'] == 4015, produto('m_esp_solar'))
    ok('escudo mágico soma o escudo: Escudo do Dragão de Prata 4.000 + 10', produto('m_escudo_dragao_prata')['pr'] == 4010, produto('m_escudo_dragao_prata'))
    ok('Armadura +1 pede a armadura de base (somada na cesta)', produto('m_arm1')['base'] == 'a' and produto('m_arm1')['pr'] == 4000, produto('m_arm1'))
    ok('Escudo +1 soma o escudo: 400 + 10', produto('m_esc1')['pr'] == 410, produto('m_esc1'))
    repetidos = json.loads(E("JSON.stringify((L=>L.filter((x,i)=>L.findIndex(y=>y.kind===x.kind&&y.n===x.n)!==i).map(x=>x.n))(itensDaLoja()))"))
    ok('nenhum item aparece duas vezes na loja', not repetidos, repetidos[:10])
    ok('item que não vem de item comum fica só com a raridade (Manto de Proteção)', produto('m_manto_protecao')['pr'] == 400 if produto('m_manto_protecao') else True, produto('m_manto_protecao'))
    E("LOJA.pagar=false;act.ljok()")
    g.wait_for_timeout(500)
    nome = E("(fichaAberta().defesa.find(d=>d.mk==='m_arm_adamante')||{}).n")
    ok('na ficha, o nome diz a armadura de base', nome == 'Armadura de Adamante (Placas)', nome)
    ok('sem erros na página', not errs, errs)
    print(F[0], 'ok,', F[1], 'falhas')
    sys.exit(1 if F[1] else 0)
