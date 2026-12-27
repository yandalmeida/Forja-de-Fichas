"""Itens mágicos oficiais que faltavam (catalogos/itens_oficiais.js): todos com nome em inglês e os automáticos funcionando. Uso: python testes/itens_oficiais.py"""
import os,sys,json,re
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
k='\nabreRota();\n}';i=h.rindex(k);h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len(k):]
chaves=re.findall(r'^  (\w+):\{n:',open(os.path.join(RAIZ,'src','catalogos','itens_oficiais.js'),encoding='utf8').read(),re.M)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1;print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch();cx=b.new_context(viewport={'width':1300,'height':950})
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.goto('http://forja.test/');g.wait_for_timeout(700)
    E=lambda s:g.evaluate("s=>window.__ev(s)",s)
    faltam=E("(L=>L.filter(k=>!TALENTOS_E_ITENS.I['m_'+k]||TALENTOS_E_ITENS.I['m_'+k].cat!=='Mágico'))(%s)"%json.dumps(chaves))
    ok(f'os {len(chaves)} itens estão na loja como mágicos',not faltam,faltam)
    sem=E("(L=>L.filter(k=>!(window.EQUIP_SRD.en||{})['m_'+k]))(%s)"%json.dumps(chaves))
    ok('todos têm nome em inglês',not sem,sem)
    ok('a busca acha pelo nome em inglês (Cloak of Invisibility)',E("window.EQUIP_SRD.en.m_dm_capa_invisibilidade")=='Cloak of Invisibility')
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';f.classes=[{c:'guerreiro',n:5}];salvaFicha(f);abreFicha(f.id)");g.wait_for_timeout(500)
    ca0=E("calcula(fichaAberta()).ca")
    E("mudaFicha(f=>ganhaItemDoCatalogo(f,'m_dm_escudo_cavaleiro'))");g.wait_for_timeout(200)
    ok('Escudo do Cavaleiro sem sintonia: só os +2 do escudo',E("calcula(fichaAberta()).ca")==ca0+2,[ca0,E("calcula(fichaAberta()).ca")])
    E("mudaFicha(f=>{f.defesa[f.defesa.length-1].sint=true})");g.wait_for_timeout(200)
    ok('Escudo do Cavaleiro sintonizado: +2 além do escudo',E("calcula(fichaAberta()).ca")==ca0+4,[ca0,E("calcula(fichaAberta()).ca")])
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_dm_alaude_trovao');f.armas[f.armas.length-1].sint=true})");g.wait_for_timeout(200)
    j=E("fichaAberta().armas.length-1")
    x=json.loads(E("JSON.stringify((f=>{const c=calcula(f),a=f.armas[%d];const e=extrasDoAtaque(f,c,a,contaDoAtaque(f,a,c));return [a.base,e.e,e.et]})(fichaAberta()))"%j))
    ok('Alaúde do Trovão: clava com +2d8 trovejante',x==['Clava',['2d8'],['trovejante']],x)
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_dm_capa_invisibilidade');const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true})");g.wait_for_timeout(200)
    pw=json.loads(E("JSON.stringify(poderesDosItens(fichaAberta()).filter(o=>o.on).map(o=>o.p.n))"))
    ok('Capa da Invisibilidade: o poder aparece com cargas',('Ficar invisível (1 hora)' in pw) and E("(fichaAberta().itens.find(i=>i.k==='m_dm_capa_invisibilidade')||{}).cg")==3,[pw,E("JSON.stringify(fichaAberta().itens.slice(-1)[0])")])
    E("mudaFicha(f=>{ganhaItemDoCatalogo(f,'m_dm_cota_efreeti');const it=f.itens[f.itens.length-1];it.eq=true;it.sint=true})");g.wait_for_timeout(200)
    ok('Cota do Efreeti: imunidade a fogo vale sozinha','fogo' in json.dumps(E("JSON.stringify(defesasDaFicha?defesasDaFicha(fichaAberta()):(calcula(fichaAberta()).imu||''))"),ensure_ascii=False),E("Object.keys(calcula(fichaAberta())).join(',')"))
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
