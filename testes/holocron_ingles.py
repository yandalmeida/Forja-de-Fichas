"""Holocron (SW5e): as classes trazem o nome original em inglês, e a busca acha pelo nome em inglês. Uso: python testes/holocron_ingles.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

ESPERADO={'Berserker':'Berserker','Consular':'Consular','Engenheiro':'Engineer','Guerreiro':'Fighter','Guardião':'Guardian','Monge':'Monk',
          'Operativo':'Operative','Erudito':'Scholar','Batedor':'Scout','Sentinela':'Sentinel'}

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    g.click('.sisSel [data-v=sw5e]'); W(500)
    classes=json.loads(E("modulo('holocron').then(M=>JSON.stringify(M.indiceDoHolocron().filter(v=>v.sec==='classes').map(v=>[v.n,v.en])))"))
    mapa={n:en for n,en in classes}
    for nome,en in ESPERADO.items():
        ok(f'classe {nome} tem o nome em inglês {en}', mapa.get(nome)==en, mapa.get(nome))
    achou=json.loads(E("modulo('holocron').then(M=>JSON.stringify(M.indiceDoHolocron().filter(v=>v.sec==='classes'&&v.en==='Engineer').map(v=>v.n)))"))
    ok('a busca pelo nome em inglês acha a classe', achou==['Engenheiro'], achou)
    ok('sem erro de página', not erros, erros)
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
