"""Combate: concentração, paredes, surpresa, flanco, agarrar, ajudar e esconder. Uso: python testes/combate.py"""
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
    # concentracao
    E(P,"idDaFichaAberta=minhaFicha().id")
    E(P,"mudaFicha(f=>{f.conc='Invisibilidade'})");W(300);dados(P,'tA',{'cond':['atordoado']});W(3500)
    ok('atordoado perde a concentracao',pode(P,"minhaFicha().conc")=='' ,pode(P,"minhaFicha().conc"));dados(P,'tA',{'cond':[]})
    dados(G,'tO',{'cond':['concentrando'],'hp':5});E(G,"window._fila=[20];danoAplica('tO',9,'cortante','x')");W(500)
    ok('monstro a 0 PV perde a concentracao sem teste','concentrando' not in pode(G,"MAPA.toks.get('tO').dados.cond"),pode(G,"MAPA.toks.get('tO').dados.cond"));dados(G,'tO',{'cond':[],'hp':60});E(G,"window._fila=[]")
    ok('CD da concentracao: 30 no maximo em 2024',pode(G,"(()=>{const t={...MAPA.toks.get('tO'),dados:{...MAPA.toks.get('tO').dados,cond:['concentrando']}};return concentracaoTesta(t,90).dc})()")==30)
    # rastejar em terreno dificil custa 3 por quadrado
    E(G,"gravaObjeto({id:'arT',tipo:'area',dados:{f:'circ',a:{x:315,y:700},b:{x:665,y:700},z:{n:'Lama',dif:1,tr:[]}}})");W(500)
    d=pode(P,"(()=>{const t={...MAPA.toks.get('tA'),x:385,y:700,dados:{cond:['caido']}};return movimentoDistancia(t,315,700)})()");ok('caido em terreno dificil: 4,5 m por quadrado',abs(d-4.5)<.01,d);E(G,"apagaObjetos('arT')");W(300)
    # paredes
    E(G,"gravaObjeto({id:'mu1',tipo:'muro',dados:{pts:[[600,100],[600,600]]}})");W(400)
    A="MAPA.aoe={f:'circ',m:6,L:280,a:{x:500,y:315},b:{x:780,y:315},sv:'des',cd:15,nome:'Bola'%s};const r=alvosDaArea().map(t=>t.id).sort().join();MAPA.aoe=null;return r"
    ok('parede protege da area',pode(G,"(()=>{"+A%""+"})()")=='tA,tB,tO',pode(G,"(()=>{"+A%""+"})()"))
    ok('magia que contorna cantos atinge',('tG' in str(pode(G,"(()=>{"+A%",canto:1"+"})()"))))
    E(G,"gravaObjeto({id:'mu1',tipo:'muro',dados:{pts:[[600,318],[600,600]]}})");W(400)
    c_=pode(G,"cobertura({id:'_org',x:500,y:315,tam:.1},MAPA.toks.get('tG'),1)");ok('meia parede da cobertura',c_ in(2,5),c_)
    v=pode(G,"ajusteDaSalvaguarda(vantagemNoTeste(MAPA.toks.get('tG'),'sv','des'),MAPA.toks.get('tG'),{dados:{at:'des',org:{x:500,y:315}}}).dd.map(x=>x[0]).join()");ok('cobertura entra na salvaguarda de DES',v==str(c_),v)
    ok('cobertura nao entra em CON',pode(G,"ajusteDaSalvaguarda(vantagemNoTeste(MAPA.toks.get('tG'),'sv','con'),MAPA.toks.get('tG'),{dados:{at:'con',org:{x:500,y:315}}}).dd.length")==0);E(G,"apagaObjetos('mu1')");W(300)
    # surpresa
    E(G,"window._fila=[2];act.inisur({dataset:{v:'ie-tO'}})");W(500);ok('2024: surpreso fica com a menor iniciativa',pode(G,"OBJETOS_DA_MESA.m.get('ie-tO').dados.v")==2,pode(G,"JSON.stringify(OBJETOS_DA_MESA.m.get('ie-tO').dados)"))
    E(G,"MAPA.iniAb=true;MAPA.iniTab='ordem';desenhaIniciativa()");W(300);ok('mestre ve o botao de surpresa',G.locator('[data-a=inisur]').count()==3);G.screenshot(path=os.path.join(SAIDA,'combate3.png'))
    E(G,"act.inisur({dataset:{v:'ie-tO'}})");W(500);ok('tirar devolve a iniciativa',pode(G,"OBJETOS_DA_MESA.m.get('ie-tO').dados.v")==10 and not pode(G,"!!OBJETOS_DA_MESA.m.get('ie-tO').dados.sur"))
    E(P,"mudaFicha(f=>{f.sis='2014'})");W(900);E(G,"act.inisur({dataset:{v:'ie-tO'}})");vez('ie-tO',1)
    ok('2014: surpreso nao anda nem reage',pode(G,"(()=>{const t=MAPA.toks.get('tO');return regraDe(t)+motivoDeNaoAgir(t)+deslocamentoDe(t).v+temReacaoLivre(t)})()")=='2014surpreso0false',pode(G,"(()=>{const t=MAPA.toks.get('tO');return regraDe(t)+motivoDeNaoAgir(t)+deslocamentoDe(t).v+temReacaoLivre(t)})()"))
    E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,tf:{'ie-tO':1}}})");W(400);ok('depois do primeiro turno reage',pode(G,"temReacaoLivre(MAPA.toks.get('tO'))")==True)
    E(G,"act.inisur({dataset:{v:'ie-tO'}})");E(P,"mudaFicha(f=>{f.sis='2024'})");W(900)
    # enfeiticado
    dados(P,'tA',{'cond':['enfeiticado'],'efs':[{'id':'e1','n':'Encanto','cond':['enfeiticado'],'src':'tO','livre':1}]})
    ok('enfeiticado nao ataca quem enfeiticou','enfeiti' in str(pode(P,"avisoDoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),null)")) and not pode(P,"avisoDoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tG'),null)"));dados(P,'tA',{'cond':[],'efs':[]})
    # imunidade a condicao da ficha
    C="(()=>{const f=arrumaFicha(clone(minhaFicha()));f.id='z'+Math.random();f.sis='%s';f.classes=[%s];f.dmgX=%s;return Object.keys(condicaoImunidadeFicha(f)).sort().join()})()"
    B=C%('2014',"{c:'barbaro',n:6,sk:'phb14_furioso'}",'%s')
    ok('Furia Irracional so em furia',pode(P,B%'{furia:1}')=='amedrontado,enfeiticado' and pode(P,B%'{}')=='',(pode(P,B%'{furia:1}'),pode(P,B%'{}')))
    ok('2014: Pureza Corporal',pode(P,C%('2014',"{c:'monge',n:10,sk:''}",'{}'))=='envenenado')
    ok('Palavras de Interrupcao nao da imunidade',pode(P,C%('2024',"{c:'bardo',n:3,sk:'conhecimento'}",'{}'))=='')
    ok('quem nao tem imunidade segue sem',pode(P,"JSON.stringify(condicaoImunidadeFicha(minhaFicha()))")=='{}',pode(P,"JSON.stringify(condicaoImunidadeFicha(minhaFicha()))"))
    # flanco: Lia 315, Orc 385, Beto 455, em linha
    V="vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),null,{t:'cac',n:1.5}).v.includes('Flanqueando')"
    ok('flanco comeca desligado',pode(P,V)==False);E(G,"act.cbopt({dataset:{v:'flq'}})");W(500);ok('flanco ligado da vantagem',pode(P,V)==True,pode(P,V))
    ok('aliado na diagonal nao flanqueia',pode(P,"(()=>{const b=MAPA.toks.get('tB'),y=b.y;b.y=245;const r="+V+";b.y=y;return r})()")==False);E(G,"act.cbopt({dataset:{v:'flq'}})");W(300)
    # acoes
    vez('ie-S-ana',3);ok('botoes novos no turno',all(P.locator('[data-a=ecoac][data-v=%s]'%x).count()>0 for x in('aga','aju','esc')),P.locator('#mpIni').inner_text());P.screenshot(path=os.path.join(SAIDA,'combate1.png'))
    E(P,"act.ecoac({dataset:{v:'dash',id:'tA'}})");W(400);ok('ladino dispara com a acao bonus',pode(P,"(()=>{const e=economiaDe(MAPA.toks.get('tA'));return [e.bo||0,e.ac||0,e.dx||0].join()})()")=='1,0,1',pode(P,"JSON.stringify(economiaDe(MAPA.toks.get('tA')))"))
    E(P,"act.ecoac({dataset:{v:'aga',id:'tA'}})");W(300);t_=P.locator('#modalroot').inner_text();ok('janela de agarrar mostra a CD','Orc' in t_ and 'CD' in t_ and 'Goblin' not in t_,t_);P.screenshot(path=os.path.join(SAIDA,'combate2.png'))
    E(G,"window._fila=[1]");P.click('[data-a=ctfaz][data-v=aga]');W(3500);ok('alvo falhou: agarrado e com deslocamento 0',pode(G,"condicoesDe(MAPA.toks.get('tO')).includes('agarrado')&&deslocamentoDe(MAPA.toks.get('tO')).v===0")==True,pode(G,"JSON.stringify(MAPA.toks.get('tO').dados.efs)+salvaguardasPedidas().length"))
    ok('gastou um ataque da acao',pode(P,"economiaDe(MAPA.toks.get('tA')).ac")==1)
    vez('ie-tO',3);E(G,"window._fila=[20];act.ecoac({dataset:{v:'sol',id:'tO'}})");W(700);ok('soltar-se tira o agarrado',not pode(G,"condicoesDe(MAPA.toks.get('tO')).includes('agarrado')"))
    vez('ie-S-ana',4);x0=pode(G,"MAPA.toks.get('tO').x");E(G,"(()=>{const t=MAPA.toks.get('tB');t.y=805;gravaMovimento(t)})()");W(300);E(P,"act.ecoac({dataset:{v:'aga',id:'tA'}})");E(G,"window._fila=[1]");W(300);P.click('[data-a=ctfaz][data-v=emp]');W(3500);ok('empurrou um quadrado',pode(G,"MAPA.toks.get('tO').x")==x0+70,(x0,pode(G,"MAPA.toks.get('tO').x")))
    E(G,"(()=>{const t=MAPA.toks.get('tO');t.x=%d;gravaMovimento(t)})()"%x0);W(400)
    vez('ie-S-ana',5);E(P,"act.ecoac({dataset:{v:'aju',id:'tA'}})");W(900);ok('ajudar: vantagem contra o alvo','Ajuda de Lia' in str(pode(G,"vantagemNoAtaque(MAPA.toks.get('tB'),MAPA.toks.get('tO'),null,null).v.join()")))
    E(G,"efeitosDeQuemAtacou(null,[MAPA.toks.get('tO')])");W(500);ok('a ajuda vale uma vez','Ajuda de Lia' not in str(pode(G,"vantagemNoAtaque(MAPA.toks.get('tB'),MAPA.toks.get('tO'),null,null).v.join()")))
    vez('ie-S-ana',6);E(P,"window._fila=[20];act.ecoac({dataset:{v:'esc',id:'tA'}})");W(600);ok('esconder: invisivel e gasta a bonus',pode(P,"condicoesDe(MAPA.toks.get('tA')).includes('invisivel')&&economiaDe(MAPA.toks.get('tA')).bo===1")==True)
    E(P,"efeitosDeQuemAtacou(MAPA.toks.get('tA'),[],true)");W(500);ok('atacar revela',not pode(P,"condicoesDe(MAPA.toks.get('tA')).includes('invisivel')"))
    vez('ie-S-ana',7);E(P,"window._fila=[2];act.ecoac({dataset:{v:'esc',id:'tA'}})");W(500);ok('furtividade baixa nao esconde',not pode(P,"condicoesDe(MAPA.toks.get('tA')).includes('invisivel')"))
    ok('sem erros de script',not errs,errs);b.close()
print(F);sys.exit(1 if F[1] else 0)
