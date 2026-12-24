"""Pastas da Oficina: grupos, pastas, mover, renomear, apagar, arrastar e filtro na mesa. Uso: python testes/pastas.py"""
import os
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:500]))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1280,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort());g.goto('http://forja.test/');g.wait_for_timeout(900)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s);W=lambda t=200:g.wait_for_timeout(t)
    E("(()=>{['Goblin','Lobo','Orc'].forEach((n,i)=>{const id='m'+i;CRIACOES[id]={...monstroVazio(),id,tipo:'mon',nome:n,updatedAt:Date.now()}});gravaCriacoes();tipoNaOficina='mon';location.hash='#oficina';})()");W(500)
    E("desenhaOficina()");W()
    g.click('[data-a=ofpnova][data-v=""]');g.fill('#ofp-n','Mesa do Dragão');g.click('[data-a=ofpnovaok]');W()
    ok('grupo criado aparece vazio',g.locator('.ofpa[data-ofp="Mesa do Dragão"]').count()==1 and 'vazia' in g.locator('.ofpa').inner_text())
    g.click('.ofpa[data-ofp="Mesa do Dragão"] [data-a=ofpnova]');g.fill('#ofp-n','Goblins');g.click('[data-a=ofpnovaok]');W()
    ok('pasta dentro do grupo',E("pastasDoTipo('mon').includes('Mesa do Dragão/Goblins')"))
    g.click('[data-ofid=m0] [data-a=ofmover]');W();g.click('[data-a=ofmoverok][data-v="Mesa do Dragão/Goblins"]');W()
    ok('mover para a pasta',E("CRIACOES.m0.pasta")=='Mesa do Dragão/Goblins' and g.locator('.ofpa.sub [data-ofid=m0]').count()==1)
    g.drag_and_drop('[data-ofid=m1]','.ofpa[data-ofp="Mesa do Dragão"] > .ofph');W()
    ok('arrastar para o grupo',E("CRIACOES.m1.pasta")=='Mesa do Dragão',E("CRIACOES.m1.pasta"))
    g.click('.ofpa[data-ofp="Mesa do Dragão"] > .ofph [data-a=ofpren]');g.fill('#ofp-n','Mesa 1');g.click('[data-a=ofprenok]');W()
    ok('renomear leva as criações junto',E("CRIACOES.m0.pasta")=='Mesa 1/Goblins' and E("CRIACOES.m1.pasta")=='Mesa 1' and E("pastasDoTipo('mon').join()")=='Mesa 1,Mesa 1/Goblins',E("pastasDoTipo('mon').join()"))
    g.click('.ofpa[data-ofp="Mesa 1"] > .ofph [data-a=ofpto]');W()
    ok('fechar o grupo esconde o conteúdo',g.locator('[data-ofid=m0]').count()==0)
    g.click('.ofpa[data-ofp="Mesa 1"] > .ofph [data-a=ofpto]');W()
    ok('filtro de pasta na mesa',E("(()=>{SESSAO={souMestre:true,tema:{}};const s=mapaTokenJanelaHTML();SESSAO=null;return s.includes('id=\"tk-mp\"')&&s.includes('data-p=\"Mesa 1/Goblins\"')})()"))
    g.click('.ofpa[data-ofp="Mesa 1/Goblins"] [data-a=ofpdel]');g.click('[data-a=ofpdelok]');W()
    ok('apagar a pasta devolve para a de cima',E("CRIACOES.m0.pasta")=='Mesa 1' and not E("pastasDoTipo('mon').includes('Mesa 1/Goblins')"))
    g.screenshot(path=os.path.join(RAIZ,'testes','saida','pastas.png'))
    ok('sem erros de página',not er,er[:3])
    b.close()
print(F)
raise SystemExit(1 if F[1] else 0)
