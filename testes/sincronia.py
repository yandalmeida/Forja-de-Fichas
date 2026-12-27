"""Corridas de rede: duas pessoas mexendo no mesmo token com atraso. Uso: python testes/sincronia.py"""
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
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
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
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()')); ok('ataques por acao = 2',E(P,'quantosAtaques(minhaFicha())')==2)
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()')); E(P,"MAPA.iniAb=true;desenhaIniciativa()"); E(G,"MAPA.iniAb=true;desenhaIniciativa()")
    ok('painel de acoes',P.locator('.ecob').count()==1 and G.locator('.ecob').count()==1)
    import time
    [g.evaluate('()=>{window.__lat=120}') for g in (G,P)]
    # (0) simulador: escritas simultaneas em colunas diferentes se perdem?
    P.evaluate('()=>{window.__semRLS=1}') # mede o simulador: aqui a jogadora grava num token do mestre, o que o banco recusaria
    perd=0
    for k in range(25):
        G.evaluate("k=>{window.__q=window.__ev(`SUPABASE.from('sessao_tokens').update({cor:'c${k}'}).eq('id','tG').then(()=>0)`)}",k);P.evaluate("k=>{window.__q=window.__ev(`SUPABASE.from('sessao_tokens').update({nome:'n${k}'}).eq('id','tG').then(()=>0)`)}",k);G.wait_for_timeout(330)
        r=G.evaluate("()=>{const x=JSON.parse(localStorage.DB).sessao_tokens.find(x=>x.id==='tG');return[x.cor,x.nome]}");perd+=r!=[f'c{k}',f'n{k}']
    P.evaluate('()=>{delete window.__semRLS}')
    ok('simulador nao perde escritas',perd<=1,perd)
    # (1) eco de dados com posicao antiga
    r=E(P,"""(async()=>{let volta=0;for(let k=0;k<15;k++){const t=MAPA.toks.get('tA');const X=300+k*7;gravaEconomia(t,{mv:k});t.x=X;gravaMovimento(t);for(let j=0;j<35;j++){await new Promise(r=>setTimeout(r,8));if(Math.abs(MAPA.toks.get('tA').x-X)>1){volta++;break}}await new Promise(r=>setTimeout(r,350))}return volta})()""");ok('token nao volta ao lugar',r==0,r)
    # (2) objeto orfao
    r=E(P,"""(async()=>{let n=0;for(let k=0;k<15;k++){const t=MAPA.toks.get('tA');gravaMovimento(t);await new Promise(r=>setTimeout(r,350));salvaDadosDoToken(t,{zz:k});if((MAPA.toks.get('tA').dados||{}).zz!==k)n++;await new Promise(r=>setTimeout(r,350))}return n})()""");ok('mudanca logo apos outra nao se perde',r==0,r)
    # (3) dois clientes mudam dados diferentes ao mesmo tempo
    n=0
    for k in range(20):
        G.evaluate("k=>{window.__ev(`salvaDadosDoToken(MAPA.toks.get('tA'),{aG:${k}})`);return 0}",k);P.evaluate("k=>{window.__ev(`salvaDadosDoToken(MAPA.toks.get('tA'),{aP:${k}})`);return 0}",k);G.wait_for_timeout(500)
        d=G.evaluate("()=>JSON.parse(localStorage.DB).sessao_tokens.find(x=>x.id==='tA').dados");n+=not(d.get('aG')==k and d.get('aP')==k)
    ok('duas pessoas ao mesmo tempo',n==0,n)
    n=0
    for k in range(20):
        for g,q in((G,'aG'),(P,'aP')): g.evaluate("([q,k])=>{const t=Date.now();setTimeout(()=>window.__ev(`salvaDadosDoToken(MAPA.toks.get('tA'),{${q}:${k}})`),Math.ceil(t/200)*200+200-t);return 0}",[q,100+k])
        G.wait_for_timeout(700)
        d=G.evaluate("()=>JSON.parse(localStorage.DB).sessao_tokens.find(x=>x.id==='tA').dados");n+=not(d.get('aG')==100+k and d.get('aP')==100+k)
    ok('no mesmo instante',n==0,n)
    # a mesa busca as fichas quando alguem avisa que mudou, nao a cada 15 s
    E(G,"window.__n=0;const o=puxaMembros;puxaMembros=function(){window.__n++;return o()};relogioDosMembros=Date.now()-5000");E(P,"(()=>{const f=minhaFicha();filaDeAvisos.k[f.id]=null;f.notas='a';salvaFicha(f)})()");P.wait_for_timeout(5000);E(G,"window.__n=0;relogioDosMembros=Date.now()-5000")
    E(P,"(()=>{const f=minhaFicha();f.pv.atual=Math.max(1,f.pv.atual-1);salvaFicha(f)})()");P.wait_for_timeout(5000);ok('PV nao faz a mesa baixar tudo',E(G,"window.__n")==0,E(G,"window.__n"))
    E(P,"(()=>{const f=minhaFicha();f.nome='Lia Nova';salvaFicha(f)})()");P.wait_for_timeout(5000);ok('nome novo chega em segundos, sem baixar as fichas de todos',E(G,"window.__n")==0 and E(G,"fichaDoMembro('ana').f.nome")=='Lia Nova',(E(G,"window.__n"),E(G,"fichaDoMembro('ana').f.nome")))
    b.close()
print(F)
sys.exit(1 if F[1] else 0)
