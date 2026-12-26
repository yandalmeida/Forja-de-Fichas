"""Cartões da Oficina com três botões (apagar, pasta, compartilhar): o título e a linha de baixo não podem ficar espremidos,
nem com letra Maior. Uso: python testes/oficina_cartao.py"""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
def arquivo(r):
    caminho=os.path.join(RAIZ,r.request.url.split('forja.test/')[-1].split('?')[0])
    if r.request.url.split('?')[0].rstrip('/').endswith('forja.test'): return r.fulfill(body=h,content_type='text/html')
    return r.fulfill(path=caminho) if os.path.isfile(caminho) else r.fulfill(body='{}',content_type='application/json')
with sync_playwright() as p:
    b=p.chromium.launch()
    for largura,letra in [(820,''),(820,'1.2'),(360,'')]:
        cx=b.new_context(viewport={'width':largura,'height':900},reduced_motion='reduce');cx.route('**/*',arquivo)
        g=cx.new_page();erros=[];g.on('pageerror',lambda e:erros.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(700)
        E=lambda s:g.evaluate('s=>window.__ev(s)',s)
        for k,(n,t,tp) in enumerate([('Cavaleiro Espectral','Médio','Morto-vivo'),('Corsel Invernal','Grande','Monstruosidade')]):
            E(f"CRIACOES['m{k}']={{...monstroVazio(),...criacaoNova('mon'),id:'m{k}',tipo:'mon',nome:{n!r},tam:{t!r},tipoM:{tp!r},nd:'4',ca:20}}")
        # com conta aparece o terceiro botão (compartilhar), o caso que espremia o texto
        E("usuarioLogado={id:'u',email:'a@b'};nuvemDasFichas=nuvemDasFichas||{};visitante=false")
        if letra: E("document.documentElement.style.setProperty('--zt',%r)"%letra)
        E("location.hash='#oficina';abreRota()");g.wait_for_timeout(900);E("tipoNaOficina='mon';desenhaOficina()");g.wait_for_timeout(600)
        nome=f'{largura}px, letra {letra or "Normal"}'
        cartao=g.locator('.card.fc').first
        ok(nome+': cartão com os três botões',cartao.locator('[data-a=crshare]').count()==1)
        # o título cabe em no máximo duas linhas e nenhuma palavra é cortada no meio
        linhas=E("(()=>{const t=document.querySelector('.card.fc h3'),c=getComputedStyle(t);const lh=parseFloat(c.lineHeight)||parseFloat(c.fontSize)*1.2;return Math.round(t.getBoundingClientRect().height/lh/(parseFloat(getComputedStyle(document.querySelector('#v-oficina')).zoom)||1))})()")
        larg=E("document.querySelector('.card.fc h3').getBoundingClientRect().width")
        ok(nome+': título em até duas linhas',linhas<=2,(linhas,larg))
        meta=E("(()=>{const m=document.querySelector('.card.fc .meta');return m.getBoundingClientRect().width/m.closest('.card').getBoundingClientRect().width})()")
        ok(nome+': a linha de baixo usa mais da metade do cartão',meta>0.5,meta)
        ok(nome+': sem erros',not erros,erros)
        g.locator('.card.fc').first.locator('xpath=..').screenshot(path=os.path.join(SAIDA,f'oficina_cartao_{largura}_{letra or "1"}.png'))
        cx.close()
    print(F);sys.exit(1 if F[1] else 0)
