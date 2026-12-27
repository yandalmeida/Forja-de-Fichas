"""Dados que talentos somam a testes de perícia (fx.skd): Marcas do Dragão e parecidos. Uso: python testes/dados_nas_pericias.py"""
import os,sys,re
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
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';f.tl=[...(f.tl||[]),{k:'mk_sentinela',n:'Marca da Sentinela'}];salvaFicha(f);abreFicha(f.id)");g.wait_for_timeout(600)
    ok('Marca da Sentinela: 1d4 em Percepção e Intuição',E("JSON.stringify([dadosNaPericia(fichaAberta(),'perc'),dadosNaPericia(fichaAberta(),'intu')])")=='[[["1d4","Marca da Sentinela"]],[["1d4","Marca da Sentinela"]]]')
    ok('Marca da Sentinela: nada em Atletismo',E("dadosNaPericia(fichaAberta(),'atle').length")==0)
    # o teste de Percepção soma o d4 sozinho: total = d20 + bônus + d4
    E("window.__rol=[];const o=mostraRolagem;mostraRolagem=x=>{window.__rol.push(x);return o(x)}")
    E("act.skr({dataset:{v:'perc'}})");g.wait_for_timeout(500)
    r=E("JSON.stringify(window.__rol.pop())");import json;r=json.loads(r)
    m=re.search(r'd20\[(\d+)\].*?\+(\d+).*Marca da Sentinela \+1d4\[(\d)\]',r['det'])
    ok('o teste de Percepção mostra e soma o 1d4 da marca',bool(m) and r['total']==int(m.group(1))+int(m.group(2))+int(m.group(3)),r['det'])
    E("act.skr({dataset:{v:'atle'}})");g.wait_for_timeout(500)
    r=json.loads(E("JSON.stringify(window.__rol.pop())"))
    ok('o teste de Atletismo não soma a marca','Marca' not in r['det'],r['det'])
    ok('a linha de Percepção mostra o +1d4',E("abaGeralHTML(fichaAberta(),calcula(fichaAberta())).includes('+1d4')"))
    # Marcas de 2024 com ferramenta: a Marca da Criação vale em qualquer ferramenta de artesão
    E("mudaFicha(f=>{f.tl=f.tl.filter(t=>t.k!=='mk_sentinela');f.tl.push({k:'mk_criacao',n:'Marca da Criação'})})")
    ok('Marca da Criação: 1d4 em Arcanismo',E("dadosNaPericia(fichaAberta(),'arca').length")==1)
    ok('Marca da Criação: 1d4 com ferramentas de ferreiro (artesão)',E("dadosNaFerramenta(fichaAberta(),'ferreiro').length")==1)
    ok('Marca da Criação: nada com ferramentas de ladrão',E("dadosNaFerramenta(fichaAberta(),'ladrao').length")==0)
    E("act.ferr({dataset:{v:'ferreiro'}})");g.wait_for_timeout(400)
    r=json.loads(E("JSON.stringify(window.__rol.pop())"))
    ok('o teste com ferramentas de ferreiro soma o 1d4 da marca','Marca da Criação +1d4' in r['det'],r['det'])
    # todas as marcas de 2024 e os talentos de origem com 1d4
    esperado={'mk_criacao':['arca'],'mk_sentinela':['intu','perc'],'mk_hospitalidade':['pers'],'mk_cura':['medi'],'mk_protecao':['inve'],'mk_tempestade':['acro'],'mk_deteccao':['inve','intu'],'mk_passagem':['atle','acro'],'mk_sombra':['furt','atua'],'mk_escrita':['hist'],'mk_localizacao':['perc','sobr'],'mk_trato':['natu','ades'],'au_eloquencia':['enga','inti','pers'],'au_coveiro':['hist','medi']}
    tem=json.loads(E("JSON.stringify(Object.fromEntries(%s.map(k=>[k,Object.keys((TALENTOS_E_ITENS.T[k].fx||{}).skd||{}).sort()])))"%json.dumps(list(esperado))))
    ok('todas as Marcas do Dragão de 2024, Eloquência e Coveiro com as perícias certas',all(tem[k]==sorted(v) for k,v in esperado.items()),{k:tem[k] for k in esperado if tem[k]!=sorted(esperado[k])})
    # marcas de 2014 (espécies)
    E("mudaFicha(f=>{f.sis='2014';f.tl=[];f.especie='marca_passagem'})")
    ok('Marca da Passagem (2014, espécie): 1d4 em Acrobacia',E("JSON.stringify(dadosNaPericia(fichaAberta(),'acro'))")=='[["1d4","Marca da Passagem (humano)"]]',E("JSON.stringify(dadosNaPericia(fichaAberta(),'acro'))"))
    ok('Marca da Passagem (2014): 1d4 com veículos terrestres',E("dadosNaFerramenta(fichaAberta(),'vterrestre').length")==1)
    marcas14=json.loads(E("JSON.stringify(Object.entries(window.TRACOS).filter(([k])=>k.startsWith('marca_')).map(([k,t])=>[k,Object.keys(t.skd||{}).length]))"))
    ok('todas as marcas de 2014 somam em ao menos uma perícia',marcas14 and all(n>=1 for k,n in marcas14),marcas14)
    # vedalken: na perícia escolhida da espécie
    E("mudaFicha(f=>{f.especie='vedalken';f.skE=['medi']})")
    ok('Vedalken: 1d4 na perícia escolhida (Medicina) e não nas outras',E("dadosNaPericia(fichaAberta(),'medi').length")==1 and E("dadosNaPericia(fichaAberta(),'arca').length")==0)
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
