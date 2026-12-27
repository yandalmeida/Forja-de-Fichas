"""Arma da Fúria do Dragão (Fizban, 4 etapas) e Escudo do Dragão de Prata (Curse of Strahd). Uso: python testes/itens_dragao.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
k='\nabreRota();\n}';i=h.rindex(k);h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len(k):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1300,'height':950})
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(700)
    E=lambda s:g.evaluate("s=>window.__ev(s)",s)
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';f.classes=[{c:'guerreiro',n:5}];salvaFicha(f);abreFicha(f.id)");g.wait_for_timeout(500)
    ok('os 5 itens estão no catálogo com nome em inglês',all(E("!!TALENTOS_E_ITENS.I['m_%s'] && /%s/.test(window.EQUIP_SRD.en['m_%s']||'')"%(k,en,k)) for k,en in [('furia_dragao_1','Slumbering'),('furia_dragao_2','Stirring'),('furia_dragao_3','Wakened'),('furia_dragao_4','Ascendant'),('escudo_dragao_prata','Silver Dragon')]))
    # escudo
    ca0=E("calcula(fichaAberta()).ca");ini0=E("calcula(fichaAberta()).ini")
    E("mudaFicha(f=>ganhaItemDoCatalogo(f,'m_escudo_dragao_prata'))");g.wait_for_timeout(300)
    ok('Escudo do Dragão de Prata vira escudo empunhado: +4 na CA (2 do escudo + 2)',E("calcula(fichaAberta()).ca")==ca0+4,[ca0,E("calcula(fichaAberta()).ca")])
    ok('Escudo do Dragão de Prata: +2 na iniciativa',E("calcula(fichaAberta()).ini")==ini0+2,[ini0,E("calcula(fichaAberta()).ini")])
    # arma desperta (rapieira)
    E("mudaFicha(f=>ganhaItemDoCatalogo(f,'m_furia_dragao_3',ARMAS_DND.findIndex(a=>a[0]==='Rapieira')))");g.wait_for_timeout(300)
    i=E("fichaAberta().armas.length-1")
    a=json.loads(E("JSON.stringify(fichaAberta().armas[%d])"%i))
    ok('Desperta: rapieira +2 (ataque e dano), pede sintonia',a['base']=='Rapieira' and a['bonus']==2 and a['bdano']==2 and a['sintReq'],a)
    E("mudaFicha(f=>{f.armas[%d].sint=true})"%i)
    extras=lambda:json.loads(E("JSON.stringify((f=>{const c=calcula(f),a=f.armas[%d];const x=extrasDoAtaque(f,c,a,contaDoAtaque(f,a,c));return [x.e,x.et]})(fichaAberta()))"%i))
    ok('Desperta: +2d6 do tipo do sopro (fogo até escolher)',extras()==[['2d6'],['fogo']],extras())
    E("act.soprotipo({dataset:{v:'%d',k:'frio'}})"%i);g.wait_for_timeout(200)
    ok('escolher o sopro: o dano extra vira frio',extras()==[['2d6'],['frio']],extras())
    ok('o botão do sopro aparece ao lado do ataque','Sopro: frio' in E("botaoDaArmaEspecialHTML(fichaAberta(),fichaAberta().armas[%d],%d)"%(i,i)))
    pw=json.loads(E("JSON.stringify(poderesDosItens(fichaAberta()).filter(o=>o.on).map(o=>o.p))"))
    ok('Desperta: cone 1×/dia, DES CD 16, 8d6',any(x['id']=='furiacone3' and x['sv']['cd']==16 and x['sv']['dano']=='8d6' and x['max']==1 for x in pw),pw)
    ok('o cone usa o tipo escolhido na arma',E("tipoDoSopro(fichaAberta().armas[%d])"%i)=='frio')
    ok('o texto do cone diz "do tipo do sopro"','do tipo do sopro' in E("poderEfeitoTexto(TALENTOS_E_ITENS.I.m_furia_dragao_3.pw[0])"))
    # as outras etapas
    for chave,bonus,dado in [('furia_dragao_1',0,None),('furia_dragao_2',1,'1d6'),('furia_dragao_4',3,'3d6')]:
        E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_%s',ARMAS_DND.findIndex(a=>a[0]==='Espada longa'));f.armas[f.armas.length-1].sint=true})"%chave);g.wait_for_timeout(200)
        j=E("fichaAberta().armas.length-1");a=json.loads(E("JSON.stringify(fichaAberta().armas[%d])"%j))
        x=json.loads(E("JSON.stringify((f=>{const c=calcula(f),a=f.armas[%d];return extrasDoAtaque(f,c,a,contaDoAtaque(f,a,c)).e})(fichaAberta()))"%j))
        ok(f'{chave}: +{bonus} e {dado or "sem dado extra"}',a['bonus']==bonus and ((dado in x) if dado else not x),[a['bonus'],x])
    ok('Ascendente: cone de 18 m, CD 18, 12d6',E("JSON.stringify(TALENTOS_E_ITENS.I.m_furia_dragao_4.pw[0].sv)")=='{"at":"des","cd":18,"dano":"12d6","tipo":"sopro","metade":1}')
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
