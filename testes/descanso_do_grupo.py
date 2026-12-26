"""Descanso do grupo: o mestre escolhe quem descansa e acompanha; o jogador gasta dados de vida ali mesmo (mod/mesa/174). Uso: python testes/descanso_do_grupo.py"""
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
    f['slots']={'1':0};f['pv']['atual']=20; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Escudo Arcano',1),('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bram',735,315,dono='beto',membro='beto'),T('tG','Orc 2',315,385,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tH','Orc 3',245,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tL','Orc 4',1155,875,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tN','Guarda',385,385,dados={'hp':0,'max':8,'ca':5,'lado':'ali','cond':['inconsciente'],'mu':{'rec':{'ac.3':1},'dia':{'ac.1':1}}})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 7 tokens nos dois',E(G,'MAPA.toks.size')==7 and E(P,'MAPA.toks.size')==7)
    B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');W(1200);E(B,"abaDaSessao='mapa';desenhaMesa()");W(600)
    M2=lambda g=None:(g or G).locator('#modalroot').inner_text()
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    M2=lambda g=None:(g or G).locator('#modalroot').inner_text()
    pv=lambda g,i:E(g,"+fichas.%s.pv.atual"%i)
    fecha=lambda g:E(g,"fechaJanela()")
    # 1) o botao aparece no painel fora de combate, e abre a escolha
    E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300);G.locator('.mpov [data-a=descabre]').first.click();W(400);tx=M2()
    ok('janela com tipo, jogadores e vida','Curto' in tx and 'Longo' in tx and 'Lia · 20/' in tx and 'Bram · 20/' in tx and 'Guarda' in tx,tx);G.screenshot(path=os.path.join(SAIDA,'descanso1.png'))
    # 2) curto so para a Lia
    G.click('[data-a=descquem][data-v=beto]');W(200);G.locator('#modalroot [data-a=grupodesc]').click();W(1800);tx=M2();ok('mestre acompanha quem falta','Lia' in tx and 'esperando' in tx and 'Bram' not in tx,tx)
    ok('o relogio andou 1 hora',E(G,"objetoDeAmbiente('rel').dados.min")==540);ok('quem ficou de fora nao recebe',E(B,"!$('#descMeu')"))
    tx=M2(P);ok('a jogadora recebe com os dados de vida','Descanso curto' in tx and '20 de' in tx and 'Gastar 1d6' in tx and '9 restam' in tx,tx);P.screenshot(path=os.path.join(SAIDA,'descanso2.png'))
    P.click('[data-a=descdado]');W(900);a=pv(P,'fA');tx=M2(P);ok('gastar um dado cura e atualiza ali mesmo',a>20 and ('%d de'%a) in tx and '8 restam' in tx and J(P,"fichas.fA.hd")['0' if isinstance(J(P,"fichas.fA.hd"),dict) else 0]==1,(a,tx))
    E(P,"fichas.fA.pactUsed=2");P.click('#modalroot [data-a=grupodescaplica]');W(1800);ok('terminar aplica o descanso curto',E(P,"+fichas.fA.pactUsed")==0 and pv(P,'fA')==a)
    tx=M2();ok('o mestre ve que ela descansou, sem reabrir','✅ descansou' in tx and 'Todos descansaram' in tx and ('%d/'%a) in tx,tx)
    ok('guarda: no curto volta so a recarga',J(G,"MAPA.toks.get('tN').dados.mu")=={'dia':{'ac.1':1}} and E(G,"+MAPA.toks.get('tN').dados.hp")==0,J(G,"MAPA.toks.get('tN').dados"))
    # 3) longo para os dois; Bram diz agora nao e o mestre avisa de novo
    G.click('[data-a=descnovo]');W(200);G.click('[data-a=desctipo][data-v=longo]');W(200);G.click('[data-a=descquem][data-v=beto]');W(200);G.locator('#modalroot [data-a=grupodesc]').click();W(1800)
    ok('os dois recebem','Descanso longo' in M2(P) and 'Descanso longo' in M2(B),(M2(P),M2(B)));B.locator('#modalroot button[data-a=fechamodal]').click();P.click('#modalroot [data-a=grupodescaplica]');W(1800)
    ok('vida cheia e dados de vida de volta',pv(P,'fA')==E(P,"calcula(fichas.fA).pv") and not E(P,"+(fichas.fA.hd||{})[0]||0"));tx=M2();ok('um descansou, o outro nao','✅' in tx and 'esperando' in tx,tx);ok('nao insiste sozinho',E(B,"(descansoDoGrupoConfere(),!$('#descMeu'))"))
    G.click('[data-a=desclembra]');W(1800);ok('avisar de novo chega em quem falta',E(B,"!!$('#descMeu')") and E(P,"!$('#descMeu')"));B.click('#modalroot [data-a=grupodescaplica]');W(1800);ok('todos descansaram','Todos descansaram' in M2(),M2())
    ok('guarda: no longo volta inteiro',J(G,"(d=>[d.hp,d.mu||0,d.cond])(MAPA.toks.get('tN').dados)")==[8,0,[]],J(G,"MAPA.toks.get('tN').dados"));ok('inimigos nao se curam pelo descanso',E(G,"+MAPA.toks.get('tO').dados.hp")==60);ok('respostas do descanso anterior foram limpas',E(G,"respostasDoDescanso().length")==2,E(G,"respostasDoDescanso().length"))
    # 4) outra janela aberta espera; combate avisa; saque nao se confunde
    fecha(G);E(P,"abreJanela('<p>lendo</p>')");A_(G,'descabre');ok('tudo respondido: abre pronto para outro','Quem descansa' in M2());E(G,"DESCANSO_ESCOLHIDO.tipo='curto'");E(G,"descansoDoGrupo('curto')");W(1500);ok('nao cobre a janela de quem esta lendo','lendo' in M2(P));fecha(P);W(3200);ok('chega quando ela fecha',E(P,"!!$('#descMeu')"))
    ok('resposta de descanso nao vira saque',E(G,"quemPegouSaque(undefined).length")==0 or E(G,"saquesPendentes().length")==0);fecha(P);fecha(G)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,cid:'c',vez:'x'}})");W(700);A_(G,'descnovo');ok('avisa se ha combate','combate em andamento' in M2(),M2());ok('jogador nao tem o botao',E(P,"MAPA.iniAb=true;desenhaIniciativa();!document.querySelector('[data-a=descabre]')"))
    G.set_viewport_size({'width':390,'height':844});W(300);G.screenshot(path=os.path.join(SAIDA,'descanso3.png'));ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391"))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
