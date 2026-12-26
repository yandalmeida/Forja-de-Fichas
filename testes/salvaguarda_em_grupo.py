"""Resultado da salvaguarda de varios alvos numa janela so (mod/mesa/172). Uso: python testes/salvaguarda_em_grupo.py"""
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
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bram',735,315,dono='beto',membro='beto'),T('tG','Orc 2',315,385,dados={'hp':20,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tH','Orc 3',245,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tL','Orc 4',1155,875,dados={'hp':10,'max':60,'ca':12,'mon':{**mon,'res':'fogo'},'cond':[]}),T('tN','Guarda',385,385,dados={'hp':5,'max':8,'ca':5,'lado':'ali','cond':[]})]}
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
    dado=lambda n:E(G,"window.__rv=window.__rv||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?(a[0]=%d,a):__rv(a);1"%(n-1))
    hp=lambda i:E(G,"+MAPA.toks.get('%s').dados.hp"%i)
    pede=lambda x:(E(G,"pedeSalvaguarda(%s);1"%x),W(1500))
    aplica=lambda a='svdano':(G.locator('[data-a=%s]'%a).first.click(),W(1500))
    # 1) todos falham: 8d6 com o dado em 5 = 40... o d6 repete a face do d20
    dado(3);pede("{alvos:['tO','tG','tL'],at:'des',cd:15,nome:'Bola de Fogo',dano:{expr:'8d6',tipo:'fogo',metade:true}}")
    ok('cada um rolou sozinho',E(G,"respostasDaSalvaguarda(salvaguardasPedidas()[0].id).length")==3);aplica();tx=M2()
    ok('uma janela com todos',"Falharam (3)" in tx and 'Orc 2' in tx and 'Orc 4' in tx and 'Passaram' not in tx and 'CD 15' in tx,tx)
    ok('dano de cada um, com resistencia','−24' in tx and '−12' in tx and 'resistência' in tx,tx);ok('diz quem caiu e a vida dos outros',tx.count('caiu')==2 and '36 de 60 PV' in tx,tx)
    ok('o dano entrou de verdade',[hp('tO'),hp('tG'),hp('tL')]==[36,0,0],[hp('tO'),hp('tG'),hp('tL')])
    G.screenshot(path=os.path.join(SAIDA,'salva1.png'));E(G,"fechaJanela()")
    # 2) misturado: quem passa sofre metade; e a condicao aparece em quem falhou
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60});salvaDadosDoToken(MAPA.toks.get('tH'),{hp:60,mon:{...MAPA.toks.get('tH').dados.mon,at:{...MAPA.toks.get('tH').dados.mon.at,des:30}}})");W(600)
    dado(9);pede("{alvos:['tO','tH'],at:'des',cd:15,nome:'Onda',dano:{expr:'2d6',tipo:'trovejante',metade:true},cond:['caido']}");aplica();tx=M2()
    ok('separa quem falhou de quem passou','Falharam (1)' in tx and 'Passaram (1)' in tx and tx.index('Falharam')<tx.index('Passaram'),tx);ok('metade para quem passou','−6' in tx and '−3' in tx,tx);ok('condicao so em quem falhou',tx.count('Caído')==1 and E(G,"condicoesDe(MAPA.toks.get('tO')).includes('caido')&&!condicoesDe(MAPA.toks.get('tH')).includes('caido')"),tx);E(G,"fechaJanela()")
    # 3) um alvo so: o aviso de sempre
    dado(3);pede("{alvos:['tO'],at:'des',cd:15,nome:'Chama',dano:{expr:'1d6',tipo:'fogo'}}");aplica();ok('com um alvo nao abre janela',E(G,"!$('#modalroot').innerHTML") and 'Chama' in E(G,"$('#toast').innerText"))
    # 4) janela aberta nao e trocada
    pede("{alvos:['tO','tH'],at:'des',cd:15,nome:'Rajada',dano:{expr:'1d6',tipo:'frio'}}");E(G,"abreJanela('<p>minha anotação</p>');act.svdano({dataset:{v:salvaguardasPedidas()[0].id}})");W(1200);ok('nao toma o lugar de outra janela','minha anotação' in M2(),M2());E(G,"fechaJanela()")
    # 5) quem conjura e a jogadora: ela ve o resultado, sem a vida dos monstros
    E(P,"pedeSalvaguarda({alvos:['tO','tH'],at:'des',cd:15,nome:'Mãos Flamejantes',dano:{expr:'3d6',tipo:'fogo',metade:true}});1");W(1800);h0=hp('tO');P.locator('[data-a=svdano]').first.click();W(2000);tx=M2(P);ok('jogadora ve o resultado','Mãos Flamejantes' in tx and 'Orc' in tx,tx);ok('sem a vida dos monstros',' PV' not in tx,tx);ok('dano chega ao mestre',hp('tO')<h0,(h0,hp('tO')))
    G.set_viewport_size({'width':390,'height':844});ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391"))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
