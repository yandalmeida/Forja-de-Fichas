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
    # ---------- tema e tela inicial ----------
    g,er,E=abrir(b)
    cor=lambda v:E("getComputedStyle(document.documentElement).getPropertyValue('%s').trim()"%v)
    acc0,h10=cor('--acc'),E("[...document.querySelectorAll('#hero h1')].filter(e=>e.offsetParent).map(e=>e.innerText).join()")
    ok('seletor de sistema na tela inicial',E("document.querySelectorAll('#hero [data-a=sis]').length")==2 and E("document.querySelector('#hero [data-a=sis][data-v=dnd]').getAttribute('aria-pressed')")=='true')
    E("document.querySelector('#hero [data-a=sis][data-v=cpr]').click()");g.wait_for_timeout(400)
    ok('tema cpr: cor neon e fonte futurista',cor('--acc').lower()=='#ff3355' and 'Orbitron' in cor('--ff'),[cor('--acc'),cor('--ff')])
    ok('tema cpr: tela inicial fala de Cyberpunk e troca o d20 pelo d10',('edgerunner' in E("document.querySelector('#hero').innerText").lower()) and E("document.querySelector('#d20wrap').offsetParent===null") and E("document.querySelector('#d10wrap').offsetParent!==null"))
    ok('tema cpr: sem Oficina e sem Importar; Sessoes avisa que chega depois',E("[...document.querySelectorAll('#hero .atalhos>*')].filter(e=>e.offsetParent).map(e=>e.textContent).join('|')").count('|')==1 and 'próxima etapa' in E("document.querySelector('#hero .atalhos').textContent"),E("document.querySelector('#hero .atalhos').textContent"))
    E("document.querySelector('[data-a=cpEmBreve]').click()");g.wait_for_timeout(300)
    ok('tema cpr: Sessoes nao abre a mesa de D&D',E("view")=='inicio' and not er,[E("view"),er[:2]])
    E("document.querySelector('#d10wrap').click()");g.wait_for_timeout(900)
    n=E("+document.querySelector('#d10n').textContent")
    ok('d10 da tela inicial rola de 1 a 10',1<=n<=10,n)
    ok('tema cpr: brasas desligadas',E("!document.querySelector('#brasas').classList.contains('on')"))
    E("document.querySelector('#sisBt').click()");g.wait_for_timeout(400)
    ok('botao do topo volta para o D&D',E("modoSis()")=='dnd' and cor('--acc')==acc0 and E("[...document.querySelectorAll('#hero h1')].filter(e=>e.offsetParent).map(e=>e.innerText).join()")==h10,[cor('--acc'),acc0])
    ok('sem erros de pagina no tema',not er,er[:3]);g.close()
    for sis in ('dnd','cpr'):
        g,er,E=abrir(b,w=320,sis=sis)
        E(SEMEIA);E("route()");g.wait_for_timeout(300)
        ok('tela inicial cabe em 320 px ('+sis+')',E("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1") and not er,[E("document.documentElement.scrollWidth"),er[:2]]);g.close()
    g,er,E=abrir(b,rm='reduce',sis='cpr')
    ok('movimento reduzido: nada anima no visual cpr',E("document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#d10wrap,.cpfundo')).length")==0);g.close()
    print(F);b.close()
sys.exit(1 if F[1] else 0)
