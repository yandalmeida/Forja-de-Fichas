"""Mapa com andares. Uso: python testes/andares.py"""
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
    tk=lambda g,i,x,y:(E(g,"(()=>{const t=MAPA.toks.get('%s');t.x=%d;t.y=%d;return gravaMovimento(t)})()"%(i,x,y)),W(500))
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false}})");im=os.path.join(SAIDA,'andar.png');open(im,'wb').write(base64.b64decode(png(1500,1050)))
    E(G,"act.andabre()");G.set_input_files('[data-andimg=""]',im);W(1800)
    a=pode(G,"MAPA.and");ok('novo andar criado e aberto',bool(a) and pode(G,"andares().length")==1 and '1º andar' in G.locator('.andl').first.inner_text(),a);G.screenshot(path=os.path.join(SAIDA,'andares.png'));E(G,"fechaJanela()")
    ok('mestre ve a imagem do andar e nenhum token',G.locator('#mapaImg').is_visible() and G.locator('#mapaToks .tok').count()==0);ok('jogadora segue no terreo',pode(P,"MAPA.and||''")=='' and P.locator('#mapaToks .tok').count()==4,(pode(P,"MAPA.and"),P.locator('#mapaToks .tok').count()))
    # paredes so do andar
    E(G,"gravaObjeto({id:'mu9',tipo:'muro',dados:{pts:[[420,100],[420,900]]}})");W(400);ok('parede fica no andar',pode(G,"OBJETOS_DA_MESA.m.get('mu9').dados.and")==a and pode(P,"muros().length")==0)
    # levar o grupo
    E(G,"act.andleva({dataset:{v:'%s'}})"%a);W(900);ok('jogadora muda de andar junto',pode(P,"MAPA.and")==a and P.locator('#mapaToks .tok').count()==1,(pode(P,"MAPA.and"),P.locator('#mapaToks .tok').count()));ok('e ve a imagem dele',P.locator('#mapaImg').is_visible());E(G,"fechaJanela()");P.screenshot(path=os.path.join(SAIDA,'andar-jog.png'))
    ok('quem esta em outro andar nao e alcancado',pode(G,"metrosEntre(MAPA.toks.get('tA'),MAPA.toks.get('tO'))")>1000 and pode(G,"avisoDoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),null)")=='está em outro andar')
    ok('jogadora nao ve o nome de quem esta em outro andar',pode(P,"nomeVisto(MAPA.toks.get('tO'))")=='Criatura não vista')
    ok('parede do andar vale so nele',pode(G,"[cobertura({id:'x',x:315,y:315,tam:1,dados:{and:MAPA.and}},{id:'y',x:525,y:315,tam:1,dados:{and:MAPA.and}},1),cobertura({id:'x',x:315,y:315,tam:1,dados:{}},{id:'y',x:525,y:315,tam:1,dados:{}},1)].join()")=='9,0')
    # escada: entrada no andar, saida no terreo
    E(G,"act.mptp();passagemAperta({x:315,y:595})");W(200);E(G,"vaiAoAndar('')");W(300);E(G,"passagemAperta({x:735,y:735})");W(500);d=json.loads(E(G,"JSON.stringify(passagensDoMapa()[0].dados)"));ok('escada liga os dois andares, ida e volta',d['and']==a and d['b']['and']=='' and d['ida']==True and d['n'].startswith('Escada'),d);E(G,"act.mptp()")
    P.evaluate("()=>document.querySelector('#mapa').scrollIntoView({block:'center'})");tk(P,'tA',315,315);W(300)
    P.evaluate("s=>window.__ev(s)","(()=>{const t=MAPA.toks.get('tA');MAPA.drag={id:'tA',x0:t.x,y0:t.y,moved:true};t.x=315;t.y=595;return mapaArrastaFim(false)})()");W(900)
    q=pode(P,"(()=>{const t=MAPA.toks.get('tA');return [andarDe(t),t.x,t.y,MAPA.and].join()})()");ok('pisar na escada troca de andar',q==',735,735,',q);ok('mapa da jogadora acompanha',P.locator('#mapaToks .tok').count()==4)
    # nevoa por andar
    E(G,"MAPA.fogAb=true;nevoaValida().on=true;MAPA.fog.bits.fill(0);mapaNevoaSalva()");W(900);ok('nevoa do terreo',pode(P,"!!(MAPA.fog&&MAPA.fog.on)")==True);E(G,"MAPA.fogAb=false;vaiAoAndar('%s')"%a);W(300);ok('andar de cima sem nevoa',pode(G,"!!(MAPA.fog&&MAPA.fog.on)")==False)
    E(G,"MAPA.fogAb=true;nevoaValida().on=true;MAPA.fog.bits.fill(1);mapaNevoaSalva()");W(900);E(G,"MAPA.fogAb=false;vaiAoAndar('')");W(200);ok('cada andar guarda a sua',pode(G,"MAPA.fog.on&&MAPA.fog.bits[0]")==0 and pode(G,"(OBJETOS_DA_MESA.m.get('%s').dados.fog||'').length"%a)>10);E(G,"nevoaValida().on=false;mapaNevoaSalva()");W(700)
    # gatilho no outro andar nao dispara
    E(G,"gravaObjeto({id:'gat1',tipo:'gat',oculto:true,dados:{x:525,y:595,q:1,n:'Teto',dano:'1d6',and:'%s',quem:'todos'}})"%a);W(300);hp=pode(G,"MAPA.toks.get('tG').dados.hp");tk(G,'tG',385,595);tk(G,'tG',665,595);W(400);ok('armadilha de outro andar nao dispara',pode(G,"MAPA.toks.get('tG').dados.hp")==hp)
    # desfazer nao muda de andar
    E(G,"anotaDesfazer('nota',()=>apagaObjetos(['mu9']));vaiAoAndar('')");W(300);E(G,"desfazObjeto()");W(400);ok('desfazer devolve ao andar certo',pode(G,"OBJETOS_DA_MESA.m.get('mu9').dados.and")==a,pode(G,"JSON.stringify(OBJETOS_DA_MESA.m.get('mu9'))"))
    # cena com andares
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{and:'%s'})"%a);W(300);G.evaluate("()=>window.__ev(\"cenaSalva('Torre')\")");W(900);ok('cena guarda a imagem do andar',pode(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='cand').length")==1);E(G,"act.andapaga({dataset:{v:'%s',ok:1}})"%a);W(900);ok('apagar o andar leva paredes e devolve os tokens',pode(G,"[andares().length,muros().length,andarDe(MAPA.toks.get('tG'))].join()")=='0,0,' and pode(G,"!!OBJETOS_DA_MESA.m.get('mu9')")==False,pode(G,"[andares().length,muros().length,andarDe(MAPA.toks.get('tG'))].join()"));E(G,"fechaJanela()")
    G.evaluate("()=>window.__ev(\"cenaCarrega(cenas()[0].id)\")");W(2500);q=json.loads(E(G,"JSON.stringify({n:andares().map(o=>o.dados.n),w:muros(andares()[0].id).length,g:nomeDoAndar(andarDe([...MAPA.toks.values()].find(t=>t.nome==='Goblin'))),i:(andarNoDesfazer.get(andares()[0].id)||{}).i?1:0,tp:passagensDoMapa().length&&andarDeEntrada(passagensDoMapa()[0].dados)===andares()[0].id})"));ok('carregar a cena refaz o andar inteiro',q=={'n':['1º andar'],'w':1,'g':'1º andar','i':1,'tp':True},q)
    ok('sem erros de script',not errs,errs);b.close()
print(F);sys.exit(1 if F[1] else 0)
