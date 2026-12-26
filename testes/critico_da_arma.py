"""Margem de crítico por arma (10-nucleo/029): D&D fica com a melhor, SW5e soma. Uso: python testes/critico_da_arma.py"""
import os,sys
from playwright.sync_api import sync_playwright
RAIZ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));FOTOS=os.environ.get('FOTOS')
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1200,'height':900});er=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(600)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s);C=lambda s:g.click('#modalroot '+s);W=lambda n=200:g.wait_for_timeout(n);prev=lambda:g.locator('#iePrev').inner_text()
    foto=lambda n:FOTOS and g.screenshot(path=os.path.join(FOTOS,n+'.png'))
    crit=lambda i=0:E("contaDoAtaque(fichaAberta(),fichaAberta().armas[%d],calcula(fichaAberta())).crit"%i)
    # ---- D&D, na ficha
    E("act.exemplo();mudaFicha(f=>{f.itens=[];f.defesa=[];f.armas=[{nome:'Velha',dado:'1d8',tipo:'cortante',flag:'',prof:true,bonus:0,attr:'for',ativa:true}];f.classes=[{c:'guerreiro',n:5,sk:'',sub:''}]});abaDaFicha='inv';desenhaFicha();0")
    ok('arma antiga, sem o campo: crítico só com 20',crit()==20)
    g.locator('[data-a=armedit][data-v="0"]').click();ok('o editor abre no normal',g.input_value('#ie-mc')=='0' and g.locator('label[for=ie-mc]').inner_text()=='Crítico com');g.select_option('#ie-mc','1');ok('a prévia mostra','Crítico com 19–20' in prev(),prev());foto('critico_editor');C('[data-a=eqsalva]');W()
    ok('salvou',E("fichaAberta().armas[0].mcr")==1 and crit()==19);ok('o inventário mostra','crítico com 19–20' in g.locator('.rs',has_text='Velha').inner_text())
    E("abaDaFicha='combate';desenhaFicha();0");W();ok('a linha do ataque mostra','crítico com 19–20' in g.locator('.wp',has_text='Velha').inner_text(),g.locator('.wp').first.inner_text());foto('critico_combate')
    rola=lambda d:(g.evaluate("d=>{window.__r=window.__r||Math.random;Math.random=()=>(d-.5)/20;const c=crypto.getRandomValues;window.__c=window.__c||c.bind(crypto);crypto.getRandomValues=a=>{const m=2**(8*a.BYTES_PER_ELEMENT);for(let i=0;i<a.length;i++)a[i]=Math.floor((d-1)+20*Math.floor(m/40));return a}}",d),E("(()=>{let r;const v=rolaD20;act.atk({dataset:{v:'0'}});return 0})()"),W(500),g.evaluate("()=>{Math.random=window.__r;crypto.getRandomValues=window.__c}"),E("danoEsperando&&danoEsperando.crit"))[-1]
    a19,a18=rola(19),rola(18);ok('tirar 19 é crítico, 18 não',a19 is True and not a18,(a19,a18));E("mudaFicha(f=>{f.armas[0].mcr=0})");n19=rola(19);ok('sem a margem, 19 não é crítico',not n19,n19)
    # classe com margem própria: não soma, vale a melhor
    E("mudaFicha(f=>{f.classes=[{c:'guerreiro',n:5,sk:'campeao',sub:'Campeão'}];f.armas[0].mcr=1})");ok('Campeão com arma 19–20: continua 19–20',crit()==19,crit());E("mudaFicha(f=>{f.armas[0].mcr=3})");ok('arma melhor que o Campeão: vale a da arma',crit()==17,crit());E("mudaFicha(f=>{f.armas[0].mcr=0})");ok('arma comum do Campeão: vale a dele',crit()==19)
    E("mudaFicha(f=>{f.classes=[{c:'guerreiro',n:5,sk:'',sub:''}];Object.assign(f.armas[0],{mcr:2,sintReq:true,sint:false})})");a=crit();E("mudaFicha(f=>{f.armas[0].sint=true})");ok('arma que pede sintonização: só vale sintonizada',a==20 and crit()==18,(a,crit()))
    E("mudaFicha(f=>{Object.assign(f.armas[0],{mcr:'x',sintReq:false})})");x=crit();E("mudaFicha(f=>{f.armas[0].mcr=99})");ok('valor estranho não quebra',x==20 and crit()==2,(x,crit()))
    # ---- item mágico e Oficina
    E("mudaFicha(f=>{f.armas=[]});abaDaFicha='inv';desenhaFicha();0");g.click('[data-a=imnovo]');C('[data-a=ietipo][data-v=arma]');g.fill('#ie-nome','Fio da Aurora');g.select_option('#ie-mc','2');ok('item mágico: prévia','Crítico com 18–20' in prev(),prev());C('[data-a=iesalva]');W();ok('item mágico entra com a margem',crit()==18)
    g.locator('[data-a=armedit][data-v="0"]').click();ok('reabrir mostra a margem',g.input_value('#ie-mc')=='2');g.select_option('#ie-mc','0');C('[data-a=eqsalva]');W();ok('voltar ao normal',crit()==20)
    E("location.hash='#oficina';tipoNaOficina='arma';0");W(500);E("desenhaOficina()");g.locator('[data-a=hbnovo]').first.click();g.fill('#ie-nome','Navalha');g.select_option('#ie-mc','1');C('[data-a=eqsalva]');W(300);ok('arma da Oficina guarda e mostra',E("Object.values(CRIACOES).find(h=>h.nome==='Navalha').mcr")==1 and 'crítico com 19–20' in g.locator('#v-oficina').inner_text())
    E("abreFicha(Object.keys(fichas)[0]);abaDaFicha='inv';desenhaFicha();0");W();g.select_option('#eq-add','h'+E("Object.values(CRIACOES).find(h=>h.nome==='Navalha').id"));g.locator('[data-a=eqadd]').click();W();ok('e leva a margem para a ficha',E("fichaAberta().armas.at(-1).nome")=='Navalha' and crit(1)==19)
    # ---- SW5e: soma com a afiada e com a classe
    E("(()=>{const f={...clone(fichaAberta()),id:'sw1',mundo:'sw5e',sis:'2014',packs:['sw5e','sw5e_ec'],especie:'human',nome:'SW',classes:[{c:'sw_guerreiro',n:6,sk:'sw5e_assault_specialist',sub:''}],armas:[]};salvaFicha(f)})()");g.goto('http://forja.test/?n=2');W(900);E("carregaSw5e(true).then(()=>{abreFicha('sw1');mudaFicha(f=>{f.armas=swArmasDaFicha(SW_ARMAS.jagged_vibroblade,f)});abaDaFicha='inv';desenhaFicha()})");W(1200)
    ok('SW5e: afiada + Especialista de Assalto = 18',crit()==18,crit());g.locator('[data-a=armedit][data-v="0"]').click();ok('SW5e: o campo fala em aumento',g.locator('label[for=ie-mc]').inner_text()=='Margem de crítico');g.select_option('#ie-mc','1');ok('SW5e: prévia','Margem de crítico +1' in prev(),prev());C('[data-a=eqsalva]');W();ok('SW5e: a margem da arma soma, 17–20',crit()==17,crit())
    g.set_viewport_size({'width':360,'height':740});g.locator('[data-a=armedit][data-v="0"]').click();W();ok('celular: o editor não vaza',g.evaluate("()=>{const b=document.querySelector('.ieb');return b.scrollWidth<=b.clientWidth}"));foto('critico_celular')
    ok('nenhum erro na página',not er,er[:3]);b.close()
print(F);sys.exit(1 if F[1] else 0)
