"""Ataque em grupo: monstros da mesma vez atacam juntos o mesmo alvo (mod/mesa/171). Uso: python testes/ataque_em_grupo.py"""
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
    f['slots']={str(n):9 for n in range(1,10)};  # sem espaços de magia até a parte 4 (o Escudo Arcano agora aparece em todo acerto)
    f['pv']['atual']=20; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Escudo Arcano',1),('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bram',735,315,dono='beto',membro='beto'),T('tG','Orc 2',315,385,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tH','Orc 3',245,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tL','Orc 4',1155,875,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tN','Guarda',385,385,dados={'hp':5,'max':8,'ca':5,'lado':'ali','cond':[]})]}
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
    PN=lambda:G.locator('.atks').first.inner_text()
    atq=lambda i:E(G,"(e=>[+e.ac||0,+e.atq||0])(economiaDe(MAPA.toks.get('%s')))"%i)
    pv=lambda:E(P,"+fichas.fA.pv.atual")
    dado=lambda n:E(G,"window.__rv=window.__rv||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?(a[0]=%d,a):__rv(a);1"%(n-1))
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})")
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,cid:'t1',vez:'ie-tO',tt:{'ie-tO':1}}});[['ie-S-ana','Lia',8,'tA','ana'],['ie-tO','Orcs',20,'tO']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(id==='ie-tO'?{toks:['tO','tG','tH','tL']}:{}),...(u?{u}:{})}}));1");W(900);E(G,"marcaAlvos(['tA']);MAPA.iniAb=true;desenhaIniciativa()");W(400)
    tx=PN();ok('oferece os 3 que alcancam e conta o que esta longe','Os 3 atacam juntos' in tx and '1 longe' in tx,tx);ok('o arco vai com os 4','Os 4 atacam juntos' in tx,tx)
    G.screenshot(path=os.path.join(SAIDA,'grupo1.png'))
    # 1) todos acertam: um ataque gasto de cada um, nada aplicado ainda
    dado(15);a0=pv();G.click('[data-a=mongrupo][data-i="1"]');W(1500);tx=M2();ok('janela unica com os tres','3 de 3' in tx and 'd20[15] +6 = 21' in tx and 'Orc 2' in tx and 'Orc 3' in tx and 'Orc 4' not in tx,tx)
    ok('cada um gastou um ataque',atq('tO')==[1,1] and atq('tG')==[1,1] and atq('tH')==[1,1] and atq('tL')==[0,0],[atq(x) for x in('tO','tG','tH','tL')]);ok('dano espera o mestre',pv()==a0 and 'Aplicar (18)' in tx,(pv(),tx))
    ok('jogadora ve o resumo, sem a CA',E(P,"document.body.innerText").find('3/3')>=0 or E(P,"JSON.stringify(rolagensDaMesa||[])").find('3/3')>=0)
    ok('marca do mestre continua',E(G,"[...MAPA.alvos].join()")=='tA')
    G.screenshot(path=os.path.join(SAIDA,'grupo2.png'));G.set_viewport_size({'width':390,'height':844});W(300);G.screenshot(path=os.path.join(SAIDA,'grupo3.png'));ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391"));G.set_viewport_size({'width':1400,'height':900})
    G.click('#modalroot button[data-a=fechamodal]');W(300);ok('fechou sem aplicar: o painel guarda','Dano do grupo a aplicar: 18' in PN(),PN());G.click('[data-a=gruver]');W(300);G.click('[data-a=gruaplica]');W(2500)
    ok('os tres golpes entram na ficha',pv()==a0-18,(a0,pv()));ok('nao da para aplicar de novo','a aplicar' not in PN(),PN())
    # 2) segundo ataque: ela cai no primeiro golpe e o resto fica de fora
    W(300);E(G,"fechaJanela()");G.click('[data-a=mongrupo][data-i="1"]');W(1500);G.click('[data-a=gruaplica]');W(2500);tx=M2();ok('para quando o alvo cai',pv()==0 and 'resto do dano ficou de fora' in tx and 'Aplicar o resto mesmo assim (12)' in tx,(pv(),tx));ok('sem falha extra de morte',E(P,"+((fichas.fA.morte||{}).f||0)")==0,E(P,"JSON.stringify(fichas.fA.morte)"))
    E(G,"fechaJanela()");W(200);ok('sem ataques, o botao some','Garra' in PN() and 'Os 3 atacam' not in PN(),PN())
    # 3) erro e critico
    E(P,"(()=>{const f=fichas.fA;f.pv.atual=40;salvaFicha(f)})()");W(1200);E(G,"['tO','tG','tH','tL'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{eco:undefined}));marcaAlvos(['tA'])");W(600)
    dado(2);G.click('[data-a=mongrupo][data-i="1"]');W(1200);tx=M2();ok('todos erram: nada a aplicar','0 de 3' in tx and 'Aplicar' not in tx,tx);E(G,"fechaJanela()")
    dado(20);E(G,"['tO','tG','tH'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{eco:undefined}))");W(600);G.click('[data-a=mongrupo][data-i="1"]');W(1500);tx=M2();ok('critico dobra os dados',tx.count('crítico')==3 and 'Aplicar (21)' in tx,tx);E(G,"fechaJanela();GOLPES_DO_GRUPO.golpes=[]")
    # 4) Escudo Arcano no primeiro golpe vale para os outros
    E(P,"(()=>{const f=fichas.fA;f.slots={1:0};salvaFicha(f)})()");ca=E(G,"infoDoToken(MAPA.toks.get('tA')).ca");dado(max(2,ca-6));E(G,"['tO','tG','tH'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{eco:undefined}));desenhaIniciativa()");W(900)
    G.click('[data-a=mongrupo][data-i="1"]');W(1500);cx=E(P,"($('#reaRoot')||{innerText:''}).innerText+$('#modalroot').innerText");ok('a jogadora pode reagir ao primeiro golpe','Escudo Arcano' in cx,cx);ok('o grupo espera por ela','O grupo está atacando' in PN(),PN())
    P.locator('button:has-text("Escudo Arcano")').first.click();W(3000);tx=M2();ok('o escudo segura os tres','0 de 3' in tx and 'errou (reação)' in tx and tx.count('(reação)')==1,tx);E(G,"fechaJanela()")
    # 5) alvo do mestre, Santuario e jogador
    dado(15);E(G,"['tO','tG','tH','tL'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{eco:undefined}));marcaAlvos(['tN'])");W(700);G.click('[data-a=mongrupo][data-i="1"]');W(1500);G.click('[data-a=gruaplica]');W(900);ok('alvo do mestre cai e para',E(G,"+MAPA.toks.get('tN').dados.hp")==0 and 'ficou de fora' in M2(),(E(G,"JSON.stringify([MAPA.toks.get('tN').dados,GOLPES_DO_GRUPO,infoDoToken(MAPA.toks.get('tN')).pv])"),M2()));E(G,"fechaJanela()")
    E(G,"['tO','tG','tH','tL'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{eco:undefined}));poeEfeito(MAPA.toks.get('tN'),[],'Santuário',{san:13,n:10});salvaDadosDoToken(MAPA.toks.get('tN'),{hp:8});marcaAlvos(['tN'])");W(700);ok('Santuario: um por vez','juntos' not in PN(),PN())
    ok('jogador nao tem o botao',E(P,"!document.querySelector('[data-a=mongrupo]')"));ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
