"""Varre o catálogo: monta todas as classes e subclasses, confere defesas e ataques de monstro. Uso: python testes/catalogo.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)

h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nabreRota();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
ruim=0
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();erros=[];pg.on('pageerror',lambda e:erros.append(str(e)));pg.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url=='http://forja.test/' else r.abort());pg.goto('http://forja.test/');pg.wait_for_timeout(800)
    for arq in('catalogo_fichas.js','catalogo_defesas.js','catalogo_conteudo.js'):
        R=pg.evaluate('s=>window.__ev(s)',open(os.path.join(AQUI,arq),encoding='utf8').read());print(('ok   ' if not R['falhas'] else 'FALHA'),arq,{k:v for k,v in R.items() if k!='falhas'});[print('   ',x) for x in R['falhas'][:20]];ruim+=len(R['falhas'])
    v=json.load(open(os.path.join(RAIZ,'versao.json'),encoding='utf8'))['v'];a=pg.evaluate("()=>window.__ev('APP_VER')");print('ok   ' if v==a else 'FALHA','versao.json igual a APP_VER',v,a);ruim+=v!=a
    N=json.load(open(os.path.join(RAIZ,'novidades.json'),encoding='utf8'));vs=[x['v'] for x in N];T=json.load(open(os.path.join(RAIZ,'versao.json'),encoding='utf8')).get('t')
    for n,c in(('novidades.json tem a versão atual no topo',vs[0]==a),('versões sem repetir, da mais nova para a mais antiga',vs==sorted(set(vs),reverse=True)),('toda entrada tem título, data e texto',all(x.get('titulo') and x.get('data') and (x.get('novo') or x.get('melhor') or x.get('corrigido')) for x in N)),('versao.json leva o título da novidade',T==N[0]['titulo'])):print('ok   ' if c else 'FALHA',n);ruim+=not c
    print('ok   ' if not erros else 'FALHA','sem erros de página',erros[:3]);ruim+=len(erros);b.close()
sys.exit(1 if ruim else 0)
