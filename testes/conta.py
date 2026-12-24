"""Página da conta: foto, temas, letras, efeitos, sincronia entre aparelhos e separação entre usuários. Uso: python testes/conta.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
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
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5},{'c':'mago','n':5}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    base=E(P,"getComputedStyle(document.body).backgroundColor");perfil=lambda u:E(G,"(JSON.parse(localStorage.DB).registros.find(r=>r.kind==='perfil'&&r.user_id==='%s')||{}).data||null"%u)
    P.click('#contaBtn');W(400);ok('nome no topo abre a pagina da conta',E(P,"view==='conta'&&!$('#v-conta').hidden"));ok('frase do critico','perfeito' in P.locator('.frase').inner_text() and 'Nyckollas' in P.locator('.frase').inner_text())
    P.click('[data-a=pftema][data-v="2"]');W(200);ok('tema muda o site na hora',E(P,"getComputedStyle(document.body).backgroundColor")!=base and P.locator('.tm.on').get_attribute('data-v')=='2')
    pv=E(P,"[...document.querySelectorAll('.tmv')].map(e=>getComputedStyle(e).backgroundColor)");ok('previas tem cores proprias',len(set(pv))>=7,pv)
    P.click('[data-a=pfset][data-k=fonte][data-v=medieval]');P.click('[data-a=pfset][data-k=tam][data-v="1.2"]');W(1200);d=perfil('ana');ok('vai para a conta',d and d['tema']['fundo']=='noite' and d['tema']['fonte']=='medieval' and d['tam']=='1.2',d);ok('so o dono grava',perfil('gm') is None)
    ok('fonte e tamanho aplicados',E(P,"getComputedStyle(document.documentElement).getPropertyValue('--ff').includes('Medieval')&&getComputedStyle($('#v-conta')).zoom==='1.2'&&!!document.querySelector('link[data-fam=MedievalSharp]')"))
    E(P,"(async()=>{const c=document.createElement('canvas');c.width=600;c.height=400;const x=c.getContext('2d');x.fillStyle='#2266cc';x.fillRect(0,0,600,400);const b=await new Promise(r=>c.toBlob(r,'image/png')),dt=new DataTransfer();dt.items.add(new File([b],'a.png',{type:'image/png'}));const f=$('#pf-f');f.files=dt.files;f.dispatchEvent(new Event('change',{bubbles:true}))})()");W(1500)
    ok('foto aparece no topo e na pagina',E(P,"!!$('#contaBtn .ctav img')&&!!$('.cfoto img')"));ft=(perfil('ana') or {}).get('foto','');ok('foto pequena e na conta',ft.startswith('data:image/jpeg') and len(ft)<60000,len(ft))
    E(P,"localStorage.removeItem('forja.perfil')");P.reload();P.wait_for_timeout(1500);ok('outro aparelho recebe foto e tema',E(P,"!!$('#contaBtn .ctav img')&&PERFIL.tema.fundo==='noite'&&PERFIL.tam==='1.2'"))
    E(P,"PERFIL.dono='gm';localStorage.setItem('forja.perfil',JSON.stringify({...PERFIL,dono:'gm',foto:'data:image/png;base64,AAAA',updatedAt:Date.now()+1e6}))");P.reload();P.wait_for_timeout(1500);ok('perfil de outra pessoa no aparelho e descartado',E(P,"PERFIL.dono==='ana'&&PERFIL.foto!=='data:image/png;base64,AAAA'") and perfil('ana')['foto']==ft)
    E(P,"abreF=Object.keys(fichas)[0];fichas[abreF].tema={cor:'verde'};idDaFichaAberta=abreF;abaDaFicha='geral';vaiPara('ficha')");W(500);ok('ficha usa a propria cor sobre o tema do site',E(P,"getComputedStyle(document.documentElement).getPropertyValue('--acc').includes('#2f8a3e')&&getComputedStyle(document.documentElement).getPropertyValue('--bg').includes('0b0f1e')"))
    E(P,"fichas[abreF].tema={};vaiPara('conta')");W(400);P.fill('#ac-nick','Ana, a Brava');P.click('[data-a=salvanick]');W(400);ok('apelido muda no topo',P.locator('#contaBtn').inner_text().strip()=='Ana, a Brava' and 'salvo' in P.locator('#ac-mn').inner_text(),P.locator('#contaBtn').inner_text())
    P.click('[data-a=pftog][data-k=brasas]');W(100);ok('chave desliga as brasas',E(P,"!fundoLigado()&&PERFIL.ef.brasas===false"));P.click('[data-a=pftog][data-k=calmo]');W(100);ok('menos movimento',E(P,"document.documentElement.classList.contains('calmo')&&semAnimacao()"))
    P.click('[data-a=pfreset]');W(200);ok('volta ao padrao',E(P,"getComputedStyle(document.body).backgroundColor")==base)
    E(P,"PERFIL.tema={cor:'custom',hex:'#fff;}*{display:none'};aplicaPerfil()");ok('cor estranha nao quebra a pagina',E(P,"getComputedStyle(document.body).display")!='none')
    for w_ in(1560,1100,390,340):
        P.set_viewport_size({'width':w_,'height':844});E(P,"PERFIL={dono:'ana'};aplicaPerfil();desenhaConta()");W(150);ok('sem rolagem lateral em %d'%w_,E(P,'document.documentElement.scrollWidth')<=w_,E(P,'document.documentElement.scrollWidth'))
    P.screenshot(path=os.path.join(SAIDA,'conta.png'),full_page=True);G.set_viewport_size({'width':1400,'height':900});E(G,"vaiPara('conta')");W(400);G.screenshot(path=os.path.join(SAIDA,'conta_pc.png'),full_page=True)
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
