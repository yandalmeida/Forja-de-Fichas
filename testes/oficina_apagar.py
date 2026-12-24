"""Oficina: apagar um item pela lixeira do cartão (com confirmação). Uso: python testes/oficina_apagar.py"""
import os,sys
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1200,'height':800}); erros=[]
    g.on('pageerror',lambda e:erros.append(str(e)))
    g.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.goto('http://forja.test/'); g.wait_for_timeout(400)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    E("""(()=>{const t=Date.now();CRIACOES.tk1={id:'tk1',tipo:'tok',nome:'Orc de teste',pv:15,ca:13,tam:1,updatedAt:t};CRIACOES.tk2={id:'tk2',tipo:'tok',nome:'Goblin de teste',pv:7,ca:15,tam:1,updatedAt:t};
      CRIACOES.mg1={id:'mg1',tipo:'mag',nome:'Raio de teste',nv:1,esc:'Evocação',cl:['mago'],updatedAt:t};gravaCriacoes();registraCriacoes()})()""")
    E("tipoNaOficina='tok';location.hash='#oficina'"); W(400)
    ok('cada cartão de token tem a lixeira',g.locator('#v-oficina .card.fc [data-a=ofapagar]').count()==2)
    g.screenshot(path=os.path.join(SAIDA,'oficina_apagar.png'))
    g.locator('#v-oficina .card.fc',has_text='Orc de teste').locator('[data-a=ofapagar]').click(); W(250)
    ok('pede confirmação, sem abrir o editor','Apagar “Orc de teste”?' in g.inner_text('#modalroot') and not g.locator('#modalroot [data-a=hbsave]').count())
    g.click('#modalroot button[data-a=fechamodal]'); W(200)
    ok('cancelar não apaga',not E("!!CRIACOES.tk1.deleted") and g.locator('#v-oficina .card.fc',has_text='Orc de teste').count()==1)
    g.locator('#v-oficina .card.fc',has_text='Orc de teste').locator('[data-a=ofapagar]').click(); W(200)
    g.click('#modalroot [data-a=ofapagarok]'); W(300)
    ok('apagar tira o token da lista e da biblioteca',g.locator('#v-oficina .card.fc',has_text='Orc de teste').count()==0 and E("!!CRIACOES.tk1.deleted"))
    ok('o outro token continua',g.locator('#v-oficina .card.fc',has_text='Goblin de teste').count()==1)
    g.reload(); W(500); E("tipoNaOficina='tok';desenhaOficina()"); W(400)
    ok('fica apagado depois de recarregar',E("!CRIACOES.tk1||!!CRIACOES.tk1.deleted") and g.locator('#v-oficina .card.fc',has_text='Orc de teste').count()==0 and g.locator('#v-oficina .card.fc',has_text='Goblin de teste').count()==1)
    E("tipoNaOficina='mag';desenhaOficina()"); W(300)
    ok('outros tipos (magia) também têm a lixeira',g.locator('#v-oficina .card.fc [data-a=ofapagar]').count()==1)
    ok('nenhum erro na página',not erros,erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
