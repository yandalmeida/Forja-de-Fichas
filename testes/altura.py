"""Altura, caminho com curvas, escuridão, paredes, medo, arrastar, covil e dano não letal. Uso: python testes/altura.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'ladino','n':5,'sk':''}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Rapieira','dado':'1d8','tipo':'perfurante','flag':'f','attr':'auto'},{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()'))
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    W(700);E(G,"iniciativaAvanca&&gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,vez:'ie-S-ana',cid:'c1',tt:{'ie-S-ana':1}}})");W(900)
    # rolagens previsiveis: cada d20 sai de uma fila; o resto dos dados sai 3
    E(P,"window._fila=[];window._dado=crypto.getRandomValues.bind(crypto)");P.evaluate("()=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    def vez(u,r):E(P,"fechaJanela();COMBATE.pend=null;MAPA.dnPend=null;danoEsperando=null");E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'%s',cid:'c1',tt:{'%s':%d},tf:%s}})"%(r,u,u,r,"{}" if r==1 else "{'ie-tO':1,'ie-S-ana':1,'ie-tG':1}"));W(500)
    pode=lambda g,x:E(g,'(()=>{try{return '+x+'}catch(e){return "ERRO "+e}})()')
    # dados do mestre tambem previsiveis
    G.evaluate("()=>{window._fila=[];crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    dados=lambda g,i,d:(E(g,"salvaDadosDoToken(MAPA.toks.get('%s'),%s)"%(i,json.dumps(d))),W(350))
    E(P,"idDaFichaAberta=minhaFicha().id")
    tk=lambda g,i,x,y:(E(g,"(()=>{const t=MAPA.toks.get('%s');t.x=%d;t.y=%d;return gravaMovimento(t)})()"%(i,x,y)),W(300))
    J="MAPA.toks.get('tA')";O_="MAPA.toks.get('tO')";GB="MAPA.toks.get('tG')"
    # altura
    ok('lado a lado: 1 quadrado',pode(P,"quadradosEntre(%s,%s)"%(J,O_))==1)
    dados(G,'tO',{'alt':9});ok('altura conta na distancia',pode(P,"metrosEntre(%s,%s)"%(J,O_))==9,pode(P,"metrosEntre(%s,%s)"%(J,O_)))
    ok('corpo a corpo nao alcanca quem voa','fora do alcance' in str(pode(P,"avisoDoAtaque(%s,%s,{t:'cac',n:1.5})"%(J,O_))));ok('selo de altura no token',P.locator('#mapaToks [data-tok=tO] .tkalt').inner_text()=='↑9 m')
    A="(()=>{MAPA.aoe={f:'circ',m:6,L:280,a:{x:385,y:315},b:{x:665,y:315},alt:%s,nome:'Bola'};const r=alvosDaArea().map(t=>t.id).sort().join();MAPA.aoe=null;return r})()"
    ok('esfera no chao nao pega quem esta a 9 m',pode(G,A%0)=='tA,tB',pode(G,A%0));ok('esfera la em cima pega so quem voa',pode(G,A%12)=='tO',pode(G,A%12))
    vez('ie-tO',2);E(G,"act.mpalt({dataset:{id:'tO',v:'1'}})");W(400);ok('subir gasta movimento',pode(G,"[alturaDe(%s),economiaDe(%s).mv].join()"%(O_,O_))=='10.5,1.5',pode(G,"[alturaDe(%s),economiaDe(%s).mv].join()"%(O_,O_)))
    E(G,"window._fila=[];act.mpcai({dataset:{id:'tO'}})");W(700);q=pode(G,"[alturaDe(%s),%s.dados.hp,condicoesDe(%s).includes('caido')].join()"%(O_,O_,O_));ok('queda de 10,5 m: 3d6 e caido',q=='0,51,true',q)
    dados(G,'tO',{'hp':60,'cond':[]});dados(G,'tO',{'alt':1.5});vez('ie-tO',3);E(G,"MAPA.oa=[];alturaMuda(%s,6)"%O_);W(900);ok('subir saindo do alcance provoca oportunidade',P.locator('#reaRoot [data-a=oaatk]').count()>=1);E(P,"fechaReacao();MAPA.oa=[];fechaJanela()");E(G,"MAPA.oa=[]");dados(G,'tO',{'alt':None})
    # caminho com curvas
    vez('ie-S-ana',4);tk(G,'tO',1225,805);tk(G,'tB',1225,665)
    bx=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.left,r.top]}");V=lambda:json.loads(E(P,"JSON.stringify([MAPA.vw.x,MAPA.vw.y,MAPA.vw.z])"))
    def xy(x,y):v=V();return bx[0]+v[0]+x*v[2],bx[1]+v[1]+y*v[2]
    def arrasta(L,pausa=650):
        P.mouse.move(*xy(*L[0]));P.mouse.down()
        for k,p in enumerate(L[1:]):
            P.mouse.move(*xy(*p),steps=6);P.wait_for_timeout(pausa if k<len(L)-2 else 60)
        P.mouse.up();W(700)
    P.evaluate("()=>document.querySelector('#mapa').scrollIntoView({block:'center'})");bx=P.evaluate("()=>{const r=document.querySelector('#mapa').getBoundingClientRect();return[r.left,r.top]}")
    arrasta([(315,315),(315,455),(455,455)]);q=pode(P,"[%s.x,%s.y,economiaDe(%s).mv].join()"%(J,J,J));ok('curva: 2 + 2 quadrados = 6 m',q=='455,455,6',q);P.screenshot(path=os.path.join(SAIDA,'curva.png'))
    vez('ie-S-ana',5);tk(P,'tA',315,315);arrasta([(315,315),(455,455)]);q=pode(P,"economiaDe(%s).mv"%J);ok('reto na diagonal: 3 m',q==3,q)
    # paredes
    vez('ie-S-ana',6);tk(P,'tA',315,315);E(G,"gravaObjeto({id:'mu1',tipo:'muro',dados:{pts:[[420,140],[420,560]]}})");W(500);arrasta([(315,315),(525,315)]);q=pode(P,"%s.x"%J);ok('parede segura o token do jogador',q==385,q)
    vez('ie-S-ana',7);tk(P,'tA',315,315);E(G,"gravaObjeto({id:'mu1',tipo:'muro',dados:{pts:[[420,140],[420,560]],porta:true,aberta:true}})");W(500);arrasta([(315,315),(525,315)]);ok('porta aberta deixa passar',pode(P,"%s.x"%J)==525,pode(P,"%s.x"%J))
    ok('mestre atravessa',pode(G,"muroSegura(%s)"%O_)==False);E(G,"apagaObjetos('mu1')");W(300)
    # medo
    tk(P,'tA',315,315);tk(G,'tO',665,315);vez('ie-S-ana',8);dados(P,'tA',{'cond':['amedrontado'],'efs':[{'id':'m1','n':'Medo','cond':['amedrontado'],'src':'tO','livre':1}]})
    arrasta([(315,315),(455,315)]);ok('amedrontado nao se aproxima',pode(P,"%s.x"%J)==315,pode(P,"%s.x"%J));arrasta([(315,315),(315,455)]);ok('mas pode andar para o lado',pode(P,"%s.y"%J)==455,pode(P,"%s.y"%J));dados(P,'tA',{'cond':[],'efs':[]})
    # arrastar quem esta agarrado
    tk(P,'tA',315,315);tk(G,'tO',385,315);vez('ie-S-ana',9);dados(G,'tO',{'cond':['agarrado'],'efs':[{'id':'g1','n':'Agarrar','cond':['agarrado'],'src':'tA','livre':1}]})
    arrasta([(315,315),(315,455)]);W(1200);q=pode(G,"[%s.x,%s.y].join()"%(O_,O_));ok('agarrado vai junto',q=='385,455',q);ok('arrastar custa o dobro',pode(P,"economiaDe(%s).mv"%J)==6,pode(P,"economiaDe(%s).mv"%J));dados(G,'tO',{'cond':[],'efs':[]})
    # escuridao
    tk(P,'tA',315,315);tk(G,'tO',385,315);tk(G,'tG',735,315);E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:true,amb:'escuro'}})");W(500);dados(P,'tA',{'ve':0});dados(G,'tG',{'ve':18})
    q=pode(P,"(()=>{const v=vantagemNoAtaque(%s,%s,null,null);return v.d.join()+'|'+v.v.join()})()"%(J,GB));ok('no escuro: ataque com desvantagem','não enxerga o alvo (escuro)' in q and 'alvo não enxerga' not in q,q)
    q=pode(P,"vantagemNoAtaque(%s,%s,null,null).v.join()"%(GB,J));ok('quem enxerga no escuro tem vantagem','alvo não enxerga você' in q,q)
    E(G,"gravaObjeto({id:'lzz',tipo:'luz',dados:{x:735,y:385,r:6,r2:6}})");W(500);ok('luz perto do alvo resolve',pode(P,"motivoDeNaoVer(%s,%s)"%(J,GB))=='',pode(P,"motivoDeNaoVer(%s,%s)"%(J,GB)));E(G,"apagaObjetos('lzz')");W(300)
    ok('quem nao enxerga nao faz oportunidade',pode(G,"podeVer(%s,%s)"%(J,GB))==False);E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:false,amb:'escuro'}})");W(500);ok('visao dinamica desligada: nada muda',pode(P,"motivoDeNaoVer(%s,%s)"%(J,GB))=='')
    E(G,"gravaObjeto({id:'nev',tipo:'area',dados:{n:'Nuvem de Névoa',f:'circ',a:{x:735,y:315},b:{x:875,y:315}}})");W(400);ok('nevoa atrapalha os dois',pode(P,"motivoDeNaoVer(%s,%s)+motivoDeNaoVer(%s,%s)"%(J,GB,GB,J))=='névoanévoa');E(G,"apagaObjetos('nev')");W(300)
    # nao letal
    dados(G,'tO',{'hp':4});E(G,"danoAplica('tO',9,'cortante','x',false,true,false,{t:20,n:12,ca:12,c:true,s:'tA',nl:1})");W(500);q=pode(G,"[%s.dados.hp,condicoesDe(%s).join()].join()"%(O_,O_));ok('nao letal em 2024: 1 PV e desacordado',q=='1,inconsciente',q);dados(G,'tO',{'hp':60,'cond':[]})
    ok('opcao so em corpo a corpo',pode(P,"[podeNL({alvos:['tO'],atq:{tO:{c:true}}}),podeNL({alvos:['tO'],atq:{tO:{c:false}}}),podeNL({alvos:['tO']})].join()")=='true,false,false')
    # cura em morto
    E(P,"mudaFicha(f=>{f.pv.atual=0;f.morte={s:0,f:3}})");W(300);E(P,"danoAplica('tA',8,'','Curar Ferimentos',true)");W(400);ok('cura comum nao levanta morto',pode(P,"minhaFicha().pv.atual")==0);E(P,"danoAplica('tA',1,'','Revivificar',true)");W(400);ok('Revivificar levanta',pode(P,"[minhaFicha().pv.atual,minhaFicha().morte.f].join()")=='1,0');E(P,"mudaFicha(f=>{f.pv.atual=30})")
    # covil
    E(G,"MAPA.iniAb=true;MAPA.iniTab='turno';desenhaIniciativa()")
    E(G,"act.covabre()");G.fill('#cov-t','Tremor: todos caem\nNévoa: cobre 6 m');E(G,"act.covok()");W(900);ok('covil entra em 20, depois dos empates',pode(G,"entradasDaIniciativa().map(e=>e.dados.n).slice(0,2).join()")=='Lia,Covil',pode(G,"entradasDaIniciativa().map(e=>e.dados.n).join()"))
    ok('jogador nao ve a lista do covil',pode(P,"!objetoDoCovil()||!!OBJETOS_DA_MESA.m.get('cov-S').oculto")==True);vez('ie-cov-S',10);E(G,"act.covusa({dataset:{v:'0'}})");W(400);ok('usada: trava nesta rodada',G.locator('[data-a=covusa]:disabled').count()==2);G.screenshot(path=os.path.join(SAIDA,'covil.png'));vez('ie-cov-S',11);ok('na rodada seguinte, so a repetida fica travada',G.locator('[data-a=covusa]:disabled').count()==1,G.locator('[data-a=covusa]:disabled').count())
    E(G,"MAPA.sel='tO';desenhaMapaTokens()");W(400);G.screenshot(path=os.path.join(SAIDA,'altura.png'))
    ok('sem erros de script',not errs,errs);b.close()
print(F);sys.exit(1 if F[1] else 0)
