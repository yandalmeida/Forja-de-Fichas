"""Mesa de Cyberpunk RED: mestre e jogadora em dois navegadores, sobre o banco simulado. Uso: python testes/cyberpunk_mesa.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(s.evaluate("""()=>window.__ev(`JSON.stringify(norm({id:'cA',sis:'cpr',nome:'Agulha',dono:'ana',cp:{papel:'solo',hab:4,at:{int:5,ref:8,des:6,tec:5,cool:6,fvo:6,sor:5,mov:6,tco:6,emp:6},sol:{ini:2},
      armad:{cabeca:{k:'armorjack_l',n:'Armorjack Leve',pb:11,pbAt:11},corpo:{k:'kevlar',n:'Kevlar',pb:7,pbAt:6}},cyber:[{n:'Kerenzikov',parte:'Neural',hum:7}]}}))`)"""))
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Night City','mestre':'gm','tema':{'sis':'cpr'},'tema_v':0},{'id':'D','nome':'Mesa de D&D','mestre':'gm','tema':None,'tema_v':0}],
     'registros':[{'user_id':'ana','kind':'ficha','id':'cA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'cA','sessao':'S'},{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'D'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':2,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Agulha',315,315,dono='ana',membro='ana'),T('tB','Booster',385,315,dados={'hp':30,'max':30,'ca':7,'ref':6,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1400)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=500:P.wait_for_timeout(n)
    ok('abrir a mesa de Cyberpunk liga o modo Cyberpunk nos dois',E(G,"modoSis()")=='cpr' and E(P,"modoSis()")=='cpr' and E(G,"document.documentElement.dataset.sis")=='cpr')
    ok('sem o painel de regras de D&D na mesa',E(G,"document.querySelector('#sesRg').innerHTML")=='')
    tx=E(G,"document.querySelector('#sesMesa').innerText")
    ok('aba Mesa mostra a ficha de Cyberpunk: papel, PV, PB e REF','Agulha' in tx and 'Solo' in tx and 'PV 40/40' in tx and 'PB 11/6' in tx and 'REF 8' in tx,tx)
    G.screenshot(path=os.path.join(SAIDA,'cpr_mesa.png'))
    ok('a jogadora usa a ficha de Cyberpunk na mesa',E(P,"minhaFicha()&&minhaFicha().id")=='cA' and E(P,"[...document.querySelectorAll('#ses-mf option')].map(o=>o.value).join()")==',cA')
    E(P,"almAbre()");P.wait_for_timeout(300);al=E(P,"document.querySelector('#modalroot').innerText")
    ok('almanaque da mesa de Cyberpunk mostra as regras de Cyberpunk',('DV por alcance' in al) and ('Vantagem e desvantagem' not in al) and not E(P,"[...document.querySelectorAll('#modalroot .almed button')].some(b=>b.offsetParent)"),al[:300])
    E(P,"ALM.cat='Ataques';almPinta()");P.wait_for_timeout(200);P.screenshot(path=os.path.join(SAIDA,'cpr_almanaque.png'));E(P,"ALM.cat='';almPinta()")
    E(P,"ALM.q='esquivar';almPinta()");P.wait_for_timeout(200)
    ok('busca no almanaque de Cyberpunk',"Esquivar de balas" in E(P,"document.querySelector('#modalroot .almr').innerText"))
    E(P,"ALM.q='';closeModal()")
    ok('aba Regras da mesa de Cyberpunk usa o almanaque de Cyberpunk',E(G,"(()=>{sesAba='regras';renderSessao();const t=document.querySelector('#v-sessao').innerText;sesAba='mesa';renderSessao();return t.includes('Cyberpunk RED')&&t.includes('Disparo automático')})()"))
    for g in(G,P):E(g,"sesAba='mapa';renderSessao()")
    W(900)
    ok('token da jogadora com PV da ficha e PB do corpo',E(G,"JSON.stringify(mpInfo(MP.toks.get('tA')).pv)")=='[40,40]' and E(G,"mpInfo(MP.toks.get('tA')).ca")==6,E(G,"JSON.stringify(mpInfo(MP.toks.get('tA')))")[:300])
    ok('ferramentas so de D&D somem do mapa',not E(G,"!!document.querySelector('[data-a=encabrir]')") and not E(G,"!!document.querySelector('[data-a=svnovo]')"))
    E(G,"MP.iniAb=true;iniRender()");ok('sem acoes de covil no combate',not E(G,"!!document.querySelector('[data-a=covabre]')"))
    E(G,"act.inimodo()");W(400);E(G,"window.__r=Math.random;Math.random=()=>.35;act.inimapa().then(()=>Math.random=window.__r)");W(800)
    ok('iniciativa: REF + 1d10, com Kerenzikov e a Reacao de Iniciativa do Solo',E(G,"(iniEnts().find(e=>e.dados.u==='ana')||{dados:{}}).dados.v")==8+4+2+2 and E(G,"(iniEnts().find(e=>e.dados.tok==='tB')||{dados:{}}).dados.v")==6+4,E(G,"JSON.stringify(iniEnts().map(e=>e.dados))"))
    E(P,"MP.sel='tA';mpSelRender()");E(P,"window.__r=Math.random;Math.random=()=>.0");E(P,"(()=>{const e=iniEnts().find(e=>e.dados.u==='ana');return moApaga([e.id])})()");W(500)
    E(P,"document.querySelector('#mapaSel [data-a=initok]').click()");W(600);E(P,"Math.random=window.__r")
    ok('a jogadora rola a propria iniciativa e ve a conta',E(G,"(iniEnts().find(e=>e.dados.u==='ana')||{dados:{}}).dados.v")==1+8+2+2 and '1d10 1 + REF 8 + Kerenzikov 2 + Reação de Iniciativa 2 = 13' in P.locator('#toast').inner_text(),P.locator('#toast').inner_text())
    E(G,"MP.iniAb=true;iniRender()");G.wait_for_timeout(300);G.screenshot(path=os.path.join(SAIDA,'cpr_mapa.png'))
    E(G,"danoAplica('tA',12,'','Booster')");P.wait_for_timeout(4000)
    ok('dano do mestre entra na ficha da jogadora',E(P,"minhaFicha().pv.atual")==28 and 'Dano recebido' in P.locator('#toast').inner_text(),[E(P,"minhaFicha().pv.atual"),P.locator('#toast').inner_text()])
    E(G,"danoAplica('tA',10,'','Booster')");P.wait_for_timeout(4000)
    ok('passar da metade avisa Gravemente ferido',E(P,"minhaFicha().pv.atual")==18 and 'Gravemente ferido' in P.locator('#toast').inner_text(),P.locator('#toast').inner_text())
    E(P,"danoAplica('tA',5,'','Medtech',true)");W(500)
    ok('cura na propria ficha',E(P,"minhaFicha().pv.atual")==23)
    E(G,"danoAplica('tB',9,'','Agulha')");W(500)
    ok('dano em PNJ do mestre',E(G,"MP.toks.get('tB').dados.hp")==21)
    G.wait_for_timeout(3500);ok('a mesa ve os PV novos da jogadora',E(G,"mpInfo(MP.toks.get('tA')).pv[0]")==23,E(G,"mpInfo(MP.toks.get('tA')).pv"))
    E(G,"act.mptoknovo()");G.wait_for_timeout(500);mt=E(G,"document.querySelector('#modalroot').innerText")
    ok('novo token na mesa de Cyberpunk: PB e REF, sem monstros de D&D','PB da armadura' in mt and 'REF (iniciativa)' in mt and 'SRD' not in mt and 'CA (opcional)' not in mt,mt[:400])
    E(G,"document.querySelector('#tk-n').value='Segurança';document.querySelector('#tk-pv').value='35';document.querySelector('#tk-ca').value='11';document.querySelector('#tk-ref').value='7';document.querySelector('[data-a=mptokcria]').click()");G.wait_for_timeout(700)
    ok('token novo guarda PV, PB e REF',E(G,"JSON.stringify((t=>t&&[t.dados.hp,t.dados.ca,t.dados.ref])([...MP.toks.values()].find(t=>t.nome==='Segurança')))")=='[35,11,7]')
    E(G,"closeModal();location.hash='sessoes'");G.wait_for_timeout(800)
    lt=E(G,"document.querySelector('#v-sessoes').innerText")
    ok('lista de mesas no modo Cyberpunk: so as de Cyberpunk, com aviso das outras','Night City' in lt and 'Mesa de D&D' not in lt and '1 mesa de D&D' in lt,lt[:500])
    ok('criar mesa no modo Cyberpunk nao pede as regras de D&D','Criar mesa de Cyberpunk' in lt)
    E(G,"document.querySelector('#ses-n').value='Afterlife';document.querySelector('[data-a=sescriar]').click()");G.wait_for_timeout(1500)
    ok('mesa nova nasce de Cyberpunk',E(G,"SES&&SES.nome")=='Afterlife' and E(G,"sesCpr(SES)") and E(G,"view")=='sessao',[E(G,"SES&&SES.nome"),E(G,"view")])
    E(G,"location.hash='sessoes'");G.wait_for_timeout(500);E(G,"poeModo('dnd')");G.wait_for_timeout(600);lt=E(G,"document.querySelector('#v-sessoes').innerText")
    ok('no modo D&D a lista mostra as de D&D',('Mesa de D&D' in lt) and 'Night City' not in lt,lt[:400])
    E(G,"sesAbrir('D').then(()=>{location.hash='sessao'})");G.wait_for_timeout(1500)
    E(G,"almAbre()");G.wait_for_timeout(300);ok('na mesa de D&D o almanaque continua o de D&D','Vantagem e desvantagem' in E(G,"document.querySelector('#modalroot').innerText"));E(G,"closeModal()")
    ok('mesa de D&D continua com regras e no modo D&D',E(G,"modoSis()")=='dnd' and E(G,"!!document.querySelector('#v-sessao [data-v=regras]')"))
    ok('sem erros de pagina',not errs,errs[:3])
    b.close()
print(F)
sys.exit(1 if F[1] else 0)
