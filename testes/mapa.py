"""Importar mapa com paredes, tela para TV, armadilhas, saque dividido e cenas. Uso: python testes/mapa.py"""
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
    import base64,struct,zlib
    def png(w,h):
        raw=b''.join(b'\0'+b'\x60\x70\x50'*w for _ in range(h));ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
        return base64.b64encode(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b'')).decode()
    # saque dividido e XP
    ok('divide com sobra',pode(G,"divideMoedas(10,3).join()")=='4,3,3' and pode(G,"divideMoedas(2,3).join()")=='1,1,0')
    E(G,"SESSAO.tema={...(SESSAO.tema||{}),rg:{...REGRAS_PADRAO,prog:'xp',nv:5}};MAPA.sqItens=[{n:'Corda',q:1},{n:'Gema rara',q:2}];abreJanela(saqueModalHTML())");G.select_option('#sq-p','div');G.fill('#sq-po','75');G.fill('#sq-xp','300');G.fill('#sq-n','Baú');G.click('[data-a=sqenvia]');W(1200)
    q=json.loads(E(G,"JSON.stringify(saques().map(o=>[o.dados.para,o.dados.po,o.dados.itens.map(x=>x.n).join()]))"));ok('ouro para cada um e itens soltos',sorted(q)==sorted([['ana',75,''],['todos',0,'Corda'],['todos',0,'Gema rara']]),q);ok('XP somado',pode(G,"xpDe('ana')")==6800,pode(G,"xpDe('ana')"))
    p0=pode(P,"+(minhaFicha().moedas||{}).po||0");E(P,"fechaJanela();saqueRecebeJanela()");W(300);ok('jogadora recebe as tres partes',P.locator('[data-a=sqpega]').count()==3);E(P,"act.sqpega({dataset:{v:saques().find(o=>o.dados.po).id}})");W(600);ok('ouro entra na ficha',pode(P,"minhaFicha().moedas.po")==p0+75,pode(P,"minhaFicha().moedas.po"));E(P,"fechaJanela()");E(G,"fechaJanela()")
    # armadilhas
    tk=lambda g,i,x,y:(E(g,"(()=>{const t=MAPA.toks.get('%s');t.x=%d;t.y=%d;return gravaMovimento(t)})()"%(i,x,y)),W(700))
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false}})");tk(G,'tA',315,315)
    G.evaluate("()=>1");E(G,"gatilhoAperta({x:530,y:590})");G.fill('#ga-n','Fosso');G.fill('#ga-t','O chão cede.');G.fill('#ga-d','2d6');G.select_option('#ga-p','perfurante');G.click('[data-a=gatsalva]');W(600)
    ok('armadilha oculta para a jogadora',pode(G,"gatilhosDoMapa().length")==1 and pode(P,"gatilhosDoMapa().length")==0);tk(P,'tA',315,595);pv=pode(P,"minhaFicha().pv.atual");tk(P,'tA',735,595);W(900)
    ok('passar por cima dispara e tira PV',pode(P,"minhaFicha().pv.atual")==pv-6,(pv,pode(P,"minhaFicha().pv.atual")));ok('segura no lugar da armadilha',pode(G,"[MAPA.toks.get('tA').x,MAPA.toks.get('tA').y].join()")=='525,595',pode(G,"[MAPA.toks.get('tA').x,MAPA.toks.get('tA').y].join()"));ok('uma vez so',pode(G,"gatilhosDoMapa()[0].dados.off")==1)
    tk(P,'tA',735,595);tk(P,'tA',315,595);ok('desarmada nao dispara de novo',pode(P,"minhaFicha().pv.atual")==pv-6)
    E(G,"(()=>{const o=gatilhosDoMapa()[0];return gravaObjeto({...o,dados:{...o.dados,off:undefined,perg:1,quem:'todos'}})})()");W(400);tk(G,'tG',385,735);tk(G,'tG',525,595);ok('pergunta ao mestre antes',G.locator('[data-a=gatvai]').count()==1);G.screenshot(path=os.path.join(SAIDA,'gat.png'));hp=pode(G,"MAPA.toks.get('tG').dados.hp");G.click('[data-a=gatvai]');W(600);ok('mestre confirma: dano no goblin',pode(G,"MAPA.toks.get('tG').dados.hp")==hp-6)
    E(G,"(()=>{const o=gatilhosDoMapa()[0];return gravaObjeto({...o,dados:{...o.dados,off:undefined,perg:0}})})()");dados(G,'tB',{'alt':6});tk(G,'tB',385,595);hp=pode(G,"MAPA.toks.get('tB').dados.hp");tk(G,'tB',665,595);ok('quem voa passa',pode(G,"MAPA.toks.get('tB').dados.hp")==hp)
    # importar mapa
    mapa={'format':.3,'resolution':{'map_origin':{'x':0,'y':0},'map_size':{'x':20,'y':10},'pixels_per_grid':40},'line_of_sight':[[{'x':2,'y':2},{'x':5,'y':2},{'x':8,'y':2},{'x':8,'y':6}]],'objects_line_of_sight':[[{'x':12,'y':1},{'x':12,'y':3}]],'portals':[{'position':{'x':8,'y':7},'bounds':[{'x':8,'y':6},{'x':8,'y':7}],'closed':True}],'lights':[{'position':{'x':4,'y':4},'range':8,'color':'ffffffff'}],'image':png(800,400)}
    arq=os.path.join(SAIDA,'m.dd2vtt');open(arq,'w').write(json.dumps(mapa));E(G,"act.mpmapa()");G.set_input_files('#mp-vtt',arq);W(2500)
    q=json.loads(E(G,"JSON.stringify({w:larguraDoMapa(),h:alturaDoMapa(),c:tamanhoDaCelula(),m:muros().length,p:muros().filter(o=>o.dados.porta).length,pts:(muros().find(o=>o.dados.pts.length>2)||{dados:{}}).dados.pts,l:luzes().map(o=>o.dados),on:configDaLuz().on})"))
    ok('tamanho e grade certos',q['w']==800 and q['h']==400 and q['c']==40,q);ok('paredes e porta',q['m']==3 and q['p']==1 and q['on'],q);ok('ponto no meio da reta sai',q['pts']==[[80,80],[320,80],[320,240]],q['pts']);ok('luz em metros, metade fraca',[(x['r'],x['r2'],x['x']) for x in q['l']]==[(6,6,160)],q['l'])
    W(800);ok('jogadora recebe mapa e paredes',pode(P,"larguraDoMapa()+'|'+muros().length")=='800|3',pode(P,"larguraDoMapa()+'|'+muros().length"));open(arq,'w').write('isto nao');E(G,"act.mpmapa()");G.set_input_files('#mp-vtt',arq);W(500);ok('arquivo errado explica','não é um arquivo Universal VTT' in G.locator('#mp-st').inner_text(),G.locator('#mp-st').inner_text());E(G,"fechaJanela()")
    ok('ninguem fica fora do mapa novo',pode(G,"[...MAPA.toks.values()].every(t=>t.x<=larguraDoMapa()&&t.y<=alturaDoMapa())")==True)
    # cenas com paredes
    n0=pode(G,"gatilhosDoMapa().length");G.evaluate("()=>window.__ev(\"cenaSalva('Com paredes')\")");W(900);E(G,"apagaObjetos([...muros(),...luzes(),...gatilhosDoMapa()].map(o=>o.id))");W(400);G.evaluate("()=>window.__ev(\"cenaCarrega(cenas()[0].id)\")");W(2000);ok('cena devolve paredes, luz e armadilha',pode(G,"[muros().length,luzes().length,gatilhosDoMapa().length].join()")=='3,1,%d'%n0,pode(G,"[muros().length,luzes().length,gatilhosDoMapa().length].join()"))
    # conferencia leve nao apaga o que e fixo
    E(G,"OBJETOS_DA_MESA.fullS=SESSAO.id;OBJETOS_DA_MESA.full=Date.now();carregaObjetosDaMesa()");W(500);ok('conferencia leve mantem as paredes',pode(G,"muros().length")==3)
    # TV
    gb=pode(G,"[...MAPA.toks.values()].find(t=>t.nome==='Goblin').id");E(G,"(()=>{const t=MAPA.toks.get('%s');t.oculto=true;return gravaColunasDoToken(t.id,{oculto:true})})()"%gb);W(300);w0=E(G,"localStorage.getItem('DB')")
    V=novo('gm');V.goto('http://forja.test/?u=gm#tv')
    # espera a TV ficar pronta, em vez de um tempo fixo: com a máquina cheia, 2,5 s nem sempre bastavam
    V.wait_for_function("window.__ev&&window.__ev(\"!!SESSAO&&MAPA.toks.has('tA')&&!!document.querySelector('#mapaToks [data-tok=tA]')\")",timeout=20000);V.wait_for_timeout(500);V.screenshot(path=os.path.join(SAIDA,'tv.png'))
    ok('TV mostra o mapa sem controles',V.locator('#mapa').is_visible() and not V.locator('.mprail').is_visible() and not V.locator('#mpIni').is_visible());ok('TV nao mostra o que esta oculto',V.locator('#mapaToks [data-tok="'+gb+'"]').count()==0 and V.locator('#mapaToks [data-tok=tA]').count()==1)
    ok('TV nao e mestre nem ve armadilha',pode(V,"SESSAO.souMestre+'|'+gatilhosDoMapa().length")=='false|0',pode(V,"SESSAO.souMestre+'|'+gatilhosDoMapa().length"));E(V,"gravaObjeto({id:'zz',tipo:'nota',dados:{}})");V.wait_for_timeout(300);ok('TV nunca grava','"zz"' not in E(G,"localStorage.getItem('DB')"))
    E(G,"MAPA.vw={x:0,y:0,z:2,ok:true};act.tvsegue();aplicaVista()");W(700);ok('TV segue a visao do mestre',abs(pode(V,"MAPA.tvV.x")-pode(G,"(()=>{const r=$('#mapa').getBoundingClientRect();return r.width/4})()"))<3,pode(V,"JSON.stringify(MAPA.tvV)"));E(G,"act.tvsegue()");W(400);ok('desligar volta ao mapa todo',pode(V,"MAPA.tvV")==None)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:2,vez:'ie-tO',cid:'c9',tt:{}}})");W(1600);ok('TV mostra a ordem de combate','Rodada 2' in V.locator('#tvBar').inner_text() and V.locator('#tvBar .on').inner_text()=='Orc',V.locator('#tvBar').inner_text());V.screenshot(path=os.path.join(SAIDA,'tv2.png'));ok('sessao do mestre continua de pe',pode(G,"!!SESSAO&&localStorage.getItem('forja.sessao')==='S'")==True)
    ok('sem erros de script',not errs,errs);b.close()
print(F);sys.exit(1 if F[1] else 0)
