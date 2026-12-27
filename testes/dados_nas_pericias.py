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
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
