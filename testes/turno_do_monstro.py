"""Turno do monstro no painel: ataques com um toque e alvo mais perto sugerido (mod/mesa/170). Uso: python testes/turno_do_monstro.py"""
import os,sys,json,time,re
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bram',735,315,dono='beto',membro='beto'),T('tG','Orc 2',735,455,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4)
    B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');W(1200);E(B,"abaDaSessao='mapa';desenhaMesa()");W(600)
    PN=lambda g=None:(g or G).locator('.atks').first.inner_text()
    marca=lambda:json.loads(E(G,"JSON.stringify([...MAPA.alvos])"))
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})")
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,cid:'t1',vez:'ie-tO',tt:{'ie-tO':1}}});[['ie-S-ana','Lia',8,'tA','ana'],['ie-tO','Orcs',20,'tO']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(id==='ie-tO'?{toks:['tO','tG']}:{}),...(u?{u}:{})}}));1");W(900);E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300)
    tx=PN();ok('painel mostra os ataques e o alvo mais perto','Atacar Lia' in tx and 'mais perto' in tx and 'Garra' in tx and 'Arco curto' in tx and 'CD 13' in tx,tx)
    ok('acao so de texto nao vira botao','Rugido' not in tx,tx);ok('Ataques Multiplos aparece como lembrete','dois ataques de Garra' in tx);ok('nada foi marcado ainda',marca()==[])
    ok('sugestoes por distancia','Lia · 1,5 m' in tx and 'Bram · 7,5 m' in tx and tx.index('Lia ·')<tx.index('Bram ·') and 'Orc 2 ·' not in tx,tx)
    G.screenshot(path=os.path.join(SAIDA,'turno1.png'))
    # um toque ataca
    G.click('[data-a=monacao][data-i="1"]');W(900);ok('um toque marca e ataca a Lia',marca()==['tA'] and E(G,"+economiaDe(MAPA.toks.get('tO')).atq")==1,(marca(),E(G,"JSON.stringify(economiaDe(MAPA.toks.get('tO')))")))
    ok('a rolagem saiu',E(G,"$('#toast').innerText").find('Garra')>=0,E(G,"$('#toast').innerText"));E(G,"fechaJanela()")
    # trocar de alvo: fora do alcance avisa quanto falta
    E(G,"$('#toast').innerHTML=''");G.click('[data-a=monalvo][data-v=tB]');W(300);tx=PN();ok('troca de alvo com um toque',marca()==['tB'] and 'Atacar Bram' in tx,tx);ok('diz quanto falta andar','chegue 6 m mais perto' in tx,tx)
    E(G,"gravaEconomia(MAPA.toks.get('tO'),{mv:9})");W(400);E(G,"desenhaIniciativa()");ok('sem movimento, diz que esta longe','longe demais: está a 7,5 m' in PN(),PN())
    # segunda criatura do grupo nao herda a marca
    E(G,"gravaEconomia(MAPA.toks.get('tO'),{ac:1,atq:0})");W(400);E(G,"desenhaIniciativa()");ok('oferece a proxima do grupo','Agora Orc 2' in PN(),PN());G.click('.atks [data-a=veztok]');W(400);tx=PN();ok('a outra recebe a sugestao dela, sem herdar','Atacar Bram' in tx and 'o mais perto' in tx,tx)
    # caido e invisivel
    E(G,"MAPA.toks.get('tB').dados={...MAPA.toks.get('tB').dados,cond:['invisivel']};desenhaIniciativa()");ok('invisivel deixa de ser a sugestao',E(G,"alvosDaVez(MAPA.toks.get('tG'))[0].id")=='tA');E(G,"MAPA.toks.get('tB').dados.cond=[]")
    E(B,"(()=>{const f=fichas.fB;f.pv.atual=0;salvaFicha(f)})()");W(1500);ok('caido nao e sugerido',E(G,"alvosDaVez(MAPA.toks.get('tG'))[0].id")=='tA',E(G,"JSON.stringify(infoDoToken(MAPA.toks.get('tB')).pv)"))
    # alvo marcado pelo mestre manda
    E(G,"marcaAlvos(['tB','tA'])");W(300);ok('marca do mestre manda','2 alvos' in PN(),PN());E(G,"marcaAlvos([])")
    # salvaguarda e recarga
    E(G,"desenhaIniciativa()");G.click('[data-a=monacao][data-i="3"]');W(900);ok('salvaguarda pedida ao sugerido',marca()==['tA'] and E(P,"document.body.innerText").find('Olhar')>=0,marca());ok('gasta a recarga','sem usos agora' in PN(),PN())
    E(G,"fechaJanela()");E(P,"fechaJanela()")
    # virar o turno limpa a marca do painel; vez do jogador nao tem o painel
    E(G,"iniciativaAvanca(1)");W(1200);ok('virar o turno limpa a marca',marca()==[] and E(G,"!document.querySelector('[data-a=monacao]')"),marca());ok('jogador nao ve os ataques do monstro',E(P,"!document.querySelector('[data-a=monacao]')"))
    E(G,"iniciativaAvanca(1)");W(1200);G.set_viewport_size({'width':390,'height':844});W(500);G.screenshot(path=os.path.join(SAIDA,'turno2.png'));ok('cabe no celular',G.evaluate("()=>{const m=document.querySelector('.atks');return !!m&&m.scrollWidth<=m.clientWidth+1}"))
    r=json.loads(E(G,"""(()=>{const t=MAPA.toks.get('tG'),de=t.dados,ruim=[],sem=[];let maior=['',0];for(const m of SRDMON){t.dados={...de,mon:m,mu:undefined};try{const h=turnoDoMonstroHTML(t),n=(h.match(/data-a="monacao"/g)||[]).length;if(/undefined|NaN|null/.test(h.replace(/title="[^"]*"/g,'')))ruim.push(m.nome);if(!n&&!h.includes('magpainel'))sem.push(m.nome);if(n>maior[1])maior=[m.nome,n]}catch(e){ruim.push(m.nome+': '+e.message)}}t.dados=de;return JSON.stringify({n:SRDMON.length,ruim,sem,maior})})()"""))
    print(r['n'],'criaturas; sem botao:',len(r['sem']),r['sem'][:25],'; mais botoes:',r['maior']);ok('todo o bestiario desenha o painel',r['n']>300 and not r['ruim'],r['ruim'][:10]);ok('quase toda criatura tem o que usar',len(r['sem'])<r['n']*.05,len(r['sem']))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
