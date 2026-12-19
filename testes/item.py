"""Editor de item: na ficha e na Oficina. Uso: python testes/item.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    def abre(w=1200,hh=900):
        g=b.new_context(viewport={'width':w,'height':hh}).new_page();g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script("localStorage.setItem('forja.semconta','1')")
        g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('#')[0]=='http://forja.test/' else r.abort());g.goto('http://forja.test/');g.wait_for_timeout(600);return g
    g=abre();E=lambda s:g.evaluate('s=>window.__ev(s)',s);C=lambda s:g.click('#modalroot '+s);W=lambda n=150:g.wait_for_timeout(n)
    E("act.exemplo();upd(f=>{f.itens=[];f.armas=[];f.defesa=[];f.escudo=false});tab='inv';renderFicha();0")
    nov=lambda t,n:(g.click('[data-a=imnovo]'),C('[data-a=ietipo][data-v=%s]'%t),g.fill('#ie-nome',n))
    prev=lambda:g.locator('#iePrev').inner_text()
    # vazio: nada de campos que o tipo não usa
    g.click('[data-a=imnovo]');ok('abre enxuto',g.locator('#modalroot .iebo').count()==1 and g.locator('#ie-wb').count()==0,g.locator('#modalroot .iebo').count())
    C('[data-a=iesalva]');ok('sem nome: aponta o campo','nome' in g.locator('#hberr').inner_text() and E("document.activeElement.id")=='ie-nome')
    # clicar fora não fecha; Esc guarda o rascunho; Cancelar descarta
    g.fill('#ie-nome','Meio pronto');g.mouse.click(5,450);ok('clicar fora nao perde o item',g.locator('#ie-nome').count()==1);g.keyboard.press('Escape');W();g.click('[data-a=imnovo]');ok('rascunho volta',g.input_value('#ie-nome')=='Meio pronto');C('.iefo [data-a=iefecha]');g.click('[data-a=imnovo]');ok('cancelar descarta',g.input_value('#ie-nome')=='');C('.ieh [data-a=iefecha]')
    # arma
    nov('arma','Lamina');i=E("WP.findIndex(x=>x[0]==='Espada longa')");g.select_option('#ie-wb',str(i));g.fill('#ie-xd','fogo');C('[data-a=iesalva]');ok('dano extra invalido','1d6' in g.locator('#hberr').inner_text());g.fill('#ie-xd','1d6');g.select_option('#ie-_xt','frio');C('[data-a=iemag][data-v="2"]');C('[data-a=iebadd][data-k=dres]');C('[data-a=iesalva]');ok('resistencia sem tipo','tipo de dano' in g.locator('#hberr').inner_text());g.select_option('#ie-dres','fogo');C('[data-a=ierar][data-v=raro]')
    t=prev();ok('previa acompanha',all(x in t for x in ['Lamina','1d8+2 cortante + 1d6 frio','Acerto +2','Resistência a fogo','raro']),t);C('[data-a=iesalva]');W()
    a=E("(()=>{const a=F().armas[0];return[a.nome,a.dado,a.tipo,a.bonus,a.bdano,a.ativa,a.fx.res]})()");ok('arma na ficha',a==['Lamina','1d8+1d6','cortante + frio',2,2,True,'fogo'],a)
    # armadura, escudo, poção, anel
    ca=lambda:E("calc(F()).ca");nov('armadura','Cota');g.select_option('#ie-ab','couro');C('[data-a=iemag][data-v="1"]');ok('CA nao se repete nos bonus',g.locator('[data-a=iebadd][data-k=ca]').count()==0);C('[data-a=iesalva]');W();c1=ca();ok('armadura vestida',E("F().defesa.map(d=>[d.n,d.bonus])")==[['Cota',1]],c1)
    nov('escudo','Broquel');C('[data-a=iemais][data-k=eb][data-d="-1"]');C('[data-a=iesalva]');W();ok('escudo com a base escolhida',E("F().defesa.filter(d=>d.t==='escudo').map(d=>[d.n,d.base,d.bonus])")==[['Broquel',1,0]])
    nov('pocao','Gole');g.fill('#ie-uso','2d4+2');C('[data-a=iesalva]');W();ok('pocao com Beber',g.locator('.rs',has_text='Gole').locator('[data-a=itusar]').count()==1)
    c2=ca();nov('anel','Anel');C('[data-a=iebadd][data-k=ca]');C('[data-a=iemais][data-k=ca][data-d="1"]');C('[data-a=iebadd][data-k=setA]');g.select_option('#ie-setA','int');g.fill('#ie-setV','21');C('[data-a=iesalva]');W();ok('anel ja equipado e valendo',ca()==c2+2 and E("calc(F()).at.int")==21,(c2,ca()))
    nov('anel','Maldito');C('[data-a=iebadd][data-k=ca]');g.fill('#ie-ca','-1');ok('bonus negativo','-1 CA' in prev(),prev());C('[data-a=iebadd][data-k=sv]');C('[data-a=iebrm][data-k=sv]');C('[data-a=iesalva]');W();ok('bonus removido nao vale',E("Object.values(HB).find(h=>h.nome==='Maldito').sv")==0 and ca()==c2+1)
    # Oficina: edita o mesmo registro, e itens antigos abrem com tudo
    E("HB.velho={id:'velho',tipo:'item',nome:'Velho',kg:1,sint:true,ca:1,sv:0,setA:'for',setV:19,uso:'',cargas:3,r:'Texto',updatedAt:1};persistHB();injectHB();location.hash='#oficina';ofTipo='item';0");W(500);E("renderOficina()");g.locator('[data-a=hbedit][data-id=velho]').first.click();t=prev();ok('item antigo abre inteiro',all(x in t for x in ['Velho','+1 CA','Força passa a ser 19','3 cargas','sintonização','Texto']),t);g.fill('#ie-nome','Novo nome');C('[data-a=iesalva]');W();v=E("HB.velho");ok('salva por cima sem sobras',v['nome']=='Novo nome' and v['ca']==1 and v['setV']==19 and not [k for k in v if k[0]=='_'],v)
    g.locator('[data-a=hbnovo]').first.click();g.fill('#ie-nome','<img src=x onerror=window.__x=1>');g.fill('#ie-r','<img src=x onerror=window.__x=1>');C('[data-a=iesalva]');W(300);ok('criar na Oficina',E("Object.values(HB).some(h=>/^<img/.test(h.nome))") and not E("window.__x"))
    E("hbe=clone(HB.velho);renderHbe()");C('[data-a=hbdel]');W();ok('apagar',E("!!HB.velho.deleted"))
    # telas
    for w in (320,390,768,1200):
        q=abre(w,740);q.evaluate("window.__ev(`act.exemplo();tab='inv';renderFicha();act.imnovo();hbe.tp='arma';hbe._sep=true;IE_BON.forEach(x=>IEB.add(x[0]));hbe.setA='for';hbe.setV=19;hbe.pw.push({id:'x',n:'Clarao',ac:'bo',ef:'rola',v:'2d6',max:1,rest:'longo'});ieRe();0`)");q.wait_for_timeout(200)
        r=q.evaluate("(()=>{const b=document.querySelector('.ieb'),L=b.getBoundingClientRect();return[b.scrollWidth-b.clientWidth,[...document.querySelectorAll('.ie button,.ie input,.ie select,.ie h3')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>L.right+1||r.left<L.left-1)}).map(e=>e.id||e.dataset.a),document.querySelector('[data-a=iesalva]').getBoundingClientRect().bottom<=innerHeight,[...document.querySelectorAll('.iet button')].filter(e=>e.scrollWidth>e.clientWidth+1).length]})()");ok('cabe em %d px'%w,r[0]<=0 and not r[1] and r[2] and r[3]==0,r)
    ok('sem erros de pagina',not er,er);print(F);b.close()
sys.exit(1 if F[1] else 0)
