"""Cyberpunk RED: modo de sistema, convivência com o D&D, tema, ficha, criação e Tomo. Uso: python testes/cyberpunk.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)[:900]))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read();i=h.rindex('\nroute();\n}');h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
# uma ficha de D&D e uma de Cyberpunk, sem dono (sem conta)
SEMEIA=r"""(()=>{const d=tmFicha('guerreiro',3,'','24',12);d.id='dnd1';d.nome='Aria do D&D';delete d.dono;fichas.dnd1=d;
 fichas.cp1=norm({id:'cp1',sis:'cpr',nome:'V do Cyberpunk'});persist();return Object.keys(fichas).join()})()"""
def abrir(b,**kw):
    g=b.new_page(viewport={'width':kw.get('w',1200),'height':900},reduced_motion=kw.get('rm','no-preference'));er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1')"+(";localStorage.setItem('forja.perfil',JSON.stringify({sis:'%s'}))"%kw['sis'] if kw.get('sis') else ''))
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort())
    g.goto('http://forja.test/');g.wait_for_timeout(700)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s)
    return g,er,E
def vai(g,E,hs):
    E("location.hash='%s'"%hs);g.wait_for_timeout(350)
with sync_playwright() as p:
    b=p.chromium.launch()
    g,er,E=abrir(b)
    ok('modo padrao e dnd',E("modoSis()")=='dnd' and E("document.documentElement.dataset.sis")=='dnd')
    r=json.loads(E("JSON.stringify((()=>{const f=norm({id:'x',sis:'cpr',nome:'V'});return{sis:f.sis,cl:'classes' in f,tl:'tl' in f,cp:!!f.cp}})())"))
    ok('norm preserva ficha cpr',r=={'sis':'cpr','cl':False,'tl':False,'cp':True},r)
    E(SEMEIA)
    for hs in ['inicio','tomo','sessoes','oficina','conta','novidades','inicio']:vai(g,E,hs)
    lista=E("[...document.querySelectorAll('#lista [data-a=abrir]')].map(e=>e.dataset.id).join()")
    ok('convivencia: telas do D&D abrem sem erro com ficha cpr guardada',not er,er[:3])
    ok('convivencia: a lista do D&D so mostra fichas de D&D',lista=='dnd1',lista)
    r=json.loads(E("JSON.stringify({s:sesFichas().map(f=>f.id),t:ftokMeus().map(f=>f.id)})"))
    ok('convivencia: mesa de D&D nao oferece ficha cpr',('cp1' not in r['s']) and ('cp1' not in r['t']) and 'dnd1' in r['t'],r)
    E("poeModo('cpr')");g.wait_for_timeout(300)
    lista=E("[...document.querySelectorAll('#lista [data-a=abrir]')].map(e=>e.dataset.id).join()")
    ok('troca de modo: cpr mostra so fichas cpr',E("modoSis()")=='cpr' and E("document.documentElement.dataset.sis")=='cpr' and lista=='cp1',lista)
    E("poeModo('dnd')");g.wait_for_timeout(300)
    ok('troca de modo: volta para o D&D',E("[...document.querySelectorAll('#lista [data-a=abrir]')].map(e=>e.dataset.id).join()")=='dnd1')
    E("openFicha('cp1')");g.wait_for_timeout(400)
    ok('abrir ficha cpr com o modo em D&D troca o modo',E("modoSis()")=='cpr' and E("view")=='ficha' and not er,[E("modoSis()"),E("view"),er[:2]])
    E("openFicha('dnd1')");g.wait_for_timeout(400)
    ok('abrir ficha de D&D com o modo em cpr volta para o D&D',E("modoSis()")=='dnd' and E("view")=='ficha' and not er,er[:2])
    E("poeModo('cpr');location.hash='inicio'");g.wait_for_timeout(300);E("act.fcmenu({dataset:{id:'cp1'}})");g.wait_for_timeout(200)
    ok('menu da ficha cpr abre sem o editor de token de D&D',not er and E("!!document.querySelector('#modalroot [data-a=fcdup]')") and not E("!!document.querySelector('#modalroot [data-a=fctok]')"),er[:2])
    E("closeModal();act.fcdup({dataset:{id:'cp1'}})");g.wait_for_timeout(200)
    ok('duplicar ficha cpr gera outra ficha cpr',E("Object.values(fichas).filter(f=>f.sis==='cpr'&&!f.deleted).length")==2 and not er,er[:2])
    r=json.loads(E("JSON.stringify((()=>{const t=JSON.stringify(fichas.cp1),f=norm(JSON.parse(t));return f.sis})())"))
    ok('ficha cpr exportada e lida de novo continua cpr',r=='cpr',r)
    ok('sem erros de pagina',not er,er[:3]);g.close()
    print(F);b.close()
sys.exit(1 if F[1] else 0)
