"""Oportunidades de dano: Ataque Furtivo, Golpe Astuto, Destruição Divina, uma vez por turno e ataque que errou por pouco. Uso: python testes/oportunidades.py"""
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
    def novo_turno(r):E(P,"fechaJanela();COMBATE.pend=null;MAPA.dnPend=null;danoEsperando=null");E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'ie-S-ana',cid:'c1',tt:{'ie-S-ana':%d}}})"%(r,r));W(500)
    def ataca(arma,*d20,alvo='tO',modo=0):E(P,"marcaAlvos(['%s']);modoDoD20=%d;window._fila=%s;act.atk({dataset:{v:'%d'}})"%(alvo,modo,list(d20),arma));W(900)
    rola=lambda:(E(P,"window._fila=[];act.pendrola()"),W(350))
    md=lambda:P.locator('#modalroot').inner_text()
    E(P,"idDaFichaAberta=minhaFicha().id");ok('jogadora e ladina',E(P,"nivelNaClasse(minhaFicha(),'ladino')")==5)
    ataca(0,15);ok('acertou com aliado colado: oferece furtivo',E(P,"(COMBATE.pend.sit||[]).map(x=>x.id).join()")=='furtivo' and 'Beto' in E(P,"COMBATE.pend.sit[0].mot"),E(P,"JSON.stringify(COMBATE.pend)"));rola()
    ok('pergunta antes de rolar','Ataque Furtivo' in md() and '+3d6' in md() and 'Golpe Astuto' in md(),md());P.screenshot(path=os.path.join(SAIDA,'sit1.png'))
    P.click('[data-a=sitvai][data-v="1"]');W(400);d=E(P,"({e:MAPA.dnPend.v,l:historicoDeRolagens.slice(0,3).map(h=>h.l+' '+h.d).join(' | ')})");ok('furtivo entra no dano','Ataque Furtivo' in d['l'] and d['e']==3+9+E(P,"calcula(minhaFicha()).m.des"),d);ok('marcado como usado no turno',E(P,"situacaoUsou(MAPA.toks.get('tA'),'furtivo')"))
    E(P,"MAPA.dnPend=null;gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})");W(300);ataca(0,15);ok('uma vez por turno',not E(P,"(COMBATE.pend.sit||[]).length"),E(P,"JSON.stringify(COMBATE.pend)"))
    novo_turno(2);ataca(1,15);ok('espada longa nao da furtivo',E(P,"!!COMBATE.pend&&!(COMBATE.pend.sit||[]).length"))
    novo_turno(3);E(G,"(()=>{const t=MAPA.toks.get('tB');t.x=1225;t.y=805;gravaMovimento(t)})()");W(600);ataca(0,15);ok('sem aliado nem vantagem: nao oferece',E(P,"!!COMBATE.pend&&!(COMBATE.pend.sit||[]).length"),E(P,"JSON.stringify(COMBATE.pend)"))
    novo_turno(4);ataca(0,15,4,modo=1);ok('com vantagem: oferece','vantagem' in (E(P,"((COMBATE.pend.sit||[])[0]||{}).mot||''")));novo_turno(5);ataca(0,15,14,modo=-1);ok('com desvantagem: nao oferece',E(P,"!!COMBATE.pend&&!(COMBATE.pend.sit||[]).length"))
    # Golpe Astuto
    novo_turno(6);ataca(0,15,4,modo=1);rola();P.click('[data-a=sitgol][data-k=derruba]');ok('trocar dado diminui o furtivo','+2d6' in md(),md());P.click('[data-a=sitvai][data-v="1"]');W(1300)
    sv=E(G,"(()=>{const x=salvaguardasPedidas().pop();return x&&x.dados})()");ok('golpe astuto pede salvaguarda',sv and sv['at']=='des' and sv['cond']==['caido'] and sv['alvos']==['tO'] and sv['cd']==8+E(P,"calcula(minhaFicha()).pb+calcula(minhaFicha()).m.des"),sv)
    # escolhas do jogador
    novo_turno(7);E(P,"mudaFicha(f=>{f.sit={furtivo:'s'}})");ataca(0,15,4,modo=1);rola();ok('sempre: entra sem perguntar',not md().strip() and 'Ataque Furtivo' in E(P,"historicoDeRolagens.slice(0,3).map(h=>h.l+' '+h.d).join(' | ')"),md())
    novo_turno(8);E(P,"mudaFicha(f=>{f.sit={furtivo:'n'}})");ataca(0,15,4,modo=1);ok('nunca: nao oferece',E(P,"!!COMBATE.pend&&!(COMBATE.pend.sit||[]).length"))
    novo_turno(9);E(P,"mudaFicha(f=>{f.sit={}})");ataca(0,15,4,modo=1);rola();P.locator('[data-sitm=furtivo]').last.select_option('s');P.click('[data-a=sitvai][data-v="0"]');W(400);ok('so o dano normal','Ataque Furtivo' not in E(P,"$('#toast .l').textContent") and not E(P,"situacaoUsou(MAPA.toks.get('tA'),'furtivo')"));ok('escolha fica na ficha',E(P,"minhaFicha().sit.furtivo")=='s')
    # combate automatico desligado pelo mestre: tudo como antes
    novo_turno(10);E(G,"act.cbopt({dataset:{v:'sit'}})");W(500);ataca(0,15,4,modo=1);ok('mestre desliga: sem oferta',E(P,"!!COMBATE.pend&&!COMBATE.pend.sit"));E(G,"act.cbopt({dataset:{v:'sit'}})");W(500)
    # paladino: gasta espaco e acao bonus; guerreiro: manobra e ataque preciso
    E(P,"mudaFicha(f=>{f.sit={};f.classes=[{c:'paladino',n:5,sk:''}];f.slots={};f.dmgX={}})");novo_turno(11);ataca(1,15);s1=E(P,"JSON.stringify(COMBATE.pend.sit)");rola();ok('destruicao divina oferecida, sem marcar sozinha','Destruição Divina' in md() and P.locator('[data-a=sitliga][data-v=smite]').get_attribute('aria-pressed')=='false',s1)
    P.click('[data-a=sitliga][data-v=smite]');P.click('[data-a=sitesp][data-k="2"]');W(100);P.screenshot(path=os.path.join(SAIDA,'sit2.png'));P.click('[data-a=sitvai][data-v="1"]');W(600);ok('gasta o espaco e a acao bonus',E(P,"minhaFicha().slots[2]")==1 and E(P,"economiaDe(MAPA.toks.get('tA')).bo")==1 and 'radiante' in E(P,"MAPA.dnPend.tipo"),E(P,"[minhaFicha().slots,economiaDe(MAPA.toks.get('tA')),MAPA.dnPend]"))
    E(P,"mudaFicha(f=>{f.classes=[{c:'guerreiro',n:5,sk:'mestre'}];f.res={};f.slots={}})");novo_turno(12);hit=E(P,"contaDoAtaque(minhaFicha(),minhaFicha().armas[1],calcula(minhaFicha())).hit");ataca(1,12-hit-2);W(500);ok('errou por pouco: oferece Ataque Preciso','Ataque Preciso' in md() and 'Errou por pouco' in md(),md())
    if P.locator('[data-a=siterro]').count():P.click('[data-a=siterro]');W(600);ok('ataque preciso vira acerto e gasta o dado',E(P,"!!COMBATE.pend&&COMBATE.pend.alvos.join()==='tO'&&minhaFicha().res.sup===1"),E(P,"[COMBATE.pend,minhaFicha().res]"));ok('depois oferece manobra','manobra' in E(P,"(COMBATE.pend.sit||[]).map(x=>x.id).join()"))
    # magias: borrao, imagem espelhada e armadura de agathys
    E(P,"mudaFicha(f=>{f.magias=['Borrão','Imagem Espelhada','Armadura de Agathys','Passos Longos'].map(n=>({nome:n,nv:n==='Borrão'||n==='Imagem Espelhada'?2:1}));f.sit={}})")
    def conj(n,lv):E(P,"MAPA.alvos=new Set();COMBATE.livre=true;conjuraMagia(minhaFicha().magias.findIndex(m=>m.nome==='%s'),'free',%d)"%(n,lv));W(900);E(P,"fechaJanela()")
    ef=lambda g,t:E(g,"JSON.parse(JSON.stringify(efeitosDoToken(MAPA.toks.get('%s'))))"%t)
    novo_turno(13);conj('Borrão',2);x=[e for e in ef(G,'tA') if e['n']=='Borrão'];ok('borrao: quem ataca tem desvantagem',x and x[0]['ac']==-1 and 'Borrão' in E(G,"vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).d.join()"),ef(G,'tA'))
    novo_turno(14);conj('Passos Longos',1);ok('passos longos: +3 m',E(P,"deslocamentoDe(MAPA.toks.get('tA')).v")==12,E(P,"deslocamentoDe(MAPA.toks.get('tA'))"))
    novo_turno(15);conj('Armadura de Agathys',2);x=[e for e in ef(G,'tA') if 'Agathys' in e['n']];ok('agathys no 2o circulo revida 10',x and x[0].get('ret')=='10' and x[0].get('rtp')=='frio',ef(G,'tA'))
    E(P,"mudaFicha(f=>{f.pv.temp=10})");W(500);E(G,"(()=>{const t=MAPA.toks.get('tO');t.x=385;t.y=315;gravaMovimento(t);salvaDadosDoToken(t,{hp:60,cond:[],efs:undefined})})()");W(500)
    E(G,"efeitoRevida(MAPA.toks.get('tA'),MAPA.toks.get('tO'),true)");W(1500);ok('quem bate de perto sofre o revide',E(G,"MAPA.toks.get('tO').dados.hp")==50,E(G,"MAPA.toks.get('tO').dados.hp"));E(P,"mudaFicha(f=>{f.pv.temp=0})");W(500);E(G,"efeitoRevida(MAPA.toks.get('tA'),MAPA.toks.get('tO'),true)");W(900);ok('sem PV temporario agathys para',E(G,"MAPA.toks.get('tO').dados.hp")==50)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:[{id:'im1',n:'Imagem Espelhada',img:3,cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})");novo_turno(16);ataca(1,15,5,1,1);W(700);ok('duplicata desvia o golpe e some',not E(P,"!!COMBATE.pend") and ef(G,'tO')[0]['img']==2 and 'duplicata' in E(P,"$('#toast .d').textContent"),(ef(G,'tO'),E(P,"$('#toast .d').textContent")))
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})");W(300);ataca(1,15,1,2);W(500);ok('d6 baixo: acerta de verdade',E(P,"!!COMBATE.pend") and ef(G,'tO')[0]['img']==2,ef(G,'tO'))
    # magias com decisao: santuario, duelo compelido, comando
    E(G,"(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{hp:60,cond:[],efs:[{id:'sn1',n:'Santuário',san:30,cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})})()");novo_turno(17);ataca(1,2,15);ok('santuario: falhou na SAB, o ataque nao sai','Santuário' in md() and not E(P,"!!COMBATE.pend"),md());E(P,"fechaJanela()")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:[{id:'sn2',n:'Santuário',san:10,cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})");novo_turno(18);ataca(1,20,15);ok('santuario: passou, ataca',E(P,"!!COMBATE.pend"),E(P,"$('#toast').textContent"))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:[{id:'du1',n:'Duelo Compelido',due:1,src:'tA',cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})");W(500);van=lambda b:E(G,"vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('%s')).d.join()"%b);ok('duelo: desvantagem so contra os outros','Duelo Compelido' in van('tB') and 'Duelo' not in van('tA'),(van('tA'),van('tB')))
    E(P,"mudaFicha(f=>{f.magias=[{nome:'Comando',nv:1},{nome:'Santuário',nv:1}]})");novo_turno(19);E(P,"menuDeConjurar(0)");W(400);ok('comando pergunta a ordem','Qual é a ordem' in md() and 'Cair' in md(),md());E(P,"fechaJanela()")
    cm=E(P,"['Cair','Parar','Fugir'].map(o=>{const f=minhaFicha(),sp=f.magias[0],e=efeitoMagia(f,{...magiaDoCatalogo(f,'Comando'),tpE:o},sp);return[(e.cond||[]).join(),!!e.vel0]})");ok('comando: cada ordem com o seu efeito',cm==[['caido',False],['incapacitado',True],['',False]],cm)
    novo_turno(20);conj('Santuário',1);x=[e for e in ef(G,'tA') if e['n']=='Santuário'];ok('santuario conjurado guarda a CD',x and x[0].get('san')==E(P,"contaDaMagia(minhaFicha(),calcula(minhaFicha()),minhaFicha().magias[1]).dc"),ef(G,'tA'))
    ataca(1,15);W(700);ok('atacar encerra o proprio santuario',not [e for e in ef(G,'tA') if e['n']=='Santuário'],ef(G,'tA'))
    E(P,"mudaFicha(f=>{f.classes=[{c:'ladino',n:13,sk:'ww24_espadachim'}];f.sit={}})");novo_turno(21);ataca(0,15,14,modo=1);rola();ok('espadachim: golpes astutos dele',all(n in md() for n in('Provocar','Deslumbrar','Revigorar','Postura de Aparo')),md());E(P,"fechaJanela()")
    E(P,"mudaFicha(f=>{f.classes=[{c:'ladino',n:13,sk:'assassino'}]})");novo_turno(22);ataca(0,15,14,modo=1);rola();ok('outro ladino nao os tem','Provocar' not in md() and 'Golpe Astuto' in md(),md());E(P,"fechaJanela();mudaFicha(f=>{f.classes=[{c:'guerreiro',n:5,sk:'mestre'}]})")
    # efeitos novos: PV temporarios por turno, queda a 0 vira 1, CA minima, voo, maldicao, palavras de poder
    E(P,"mudaFicha(f=>{f.classes=[{c:'guerreiro',n:5,sk:'mestre'}];f.pv={atual:20,temp:0};f.magias=['Heroísmo','Proteção contra a Morte','Voo','Pele de Árvore','Rogar Maldição','Aumentar/Reduzir','Palavra de Poder: Matar','Palavra de Poder: Atordoar'].map(n=>({nome:n,nv:1}))})")
    ix=lambda n:E(P,"minhaFicha().magias.findIndex(m=>m.nome==='%s')"%n)
    novo_turno(30);E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined,cond:[]})");W(300);conj('Heroísmo',1);x=[e for e in ef(G,'tA') if e['n']=='Heroísmo'];ok('heroismo: imune a amedrontado e cura temporaria',x and x[0].get('ic')=='amedrontado' and x[0]['per']['tp']=='temp' and E(G,"imuneCondicao(MAPA.toks.get('tA'),'amedrontado')"),ef(G,'tA'))
    E(G,"efeitosNoTurno(entradaDoToken(MAPA.toks.get('tA')),'ini')");W(1500);ok('heroismo: ganha os temporarios no comeco do turno',E(P,"minhaFicha().pv.temp")==int(x[0]['per']['e']) if x else False,E(P,"JSON.stringify(minhaFicha().pv)"))
    conj('Proteção contra a Morte',4);E(P,"mudaFicha(f=>{f.pv={atual:8,temp:0}})");W(400);E(G,"danoAplica('tA',15,'fogo','teste',false,true)");W(1500);ok('protecao contra a morte: fica com 1 PV e acaba',E(P,"minhaFicha().pv.atual")==1 and not [e for e in ef(G,'tA') if e.get('dw')],(E(P,"JSON.stringify(minhaFicha().pv)"),ef(G,'tA')))
    E(P,"mudaFicha(f=>{f.pv={atual:20,temp:0}})");conj('Voo',3);ok('voo: 18 m',E(P,"deslocamentoDe(MAPA.toks.get('tA')).v")==18,E(P,"deslocamentoDe(MAPA.toks.get('tA'))"));E(P,"mudaFicha(f=>{f.conc=''})")
    conj('Pele de Árvore',2);ok('pele de arvore: CA minima 17',E(G,"infoDoToken(MAPA.toks.get('tA')).ca")>=17,E(G,"infoDoToken(MAPA.toks.get('tA')).ca"))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60,cond:[],efs:[{id:'rm1',n:'Rogar Maldição',hx:'1d8',src:'tA',cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})");novo_turno(31);ataca(1,15);E(P,"window._fila=[];act.pendrola()");W(400)
    if md().strip():P.click('[data-a=sitvai][data-v="0"]');W(400)
    ok('maldicao soma necrotico',E(P,"!!MAPA.dnPend&&/necr/.test(MAPA.dnPend.tipo)"),E(P,"JSON.stringify(MAPA.dnPend)"))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:undefined});salvaDadosDoToken(MAPA.toks.get('tA'),{efs:[{id:'en1',n:'Raio Enfraquecedor',dm:'-1d8',tn:'for',cond:[],rest:10,q:'ini',anc:'alvo',ts:Date.now()}]})");novo_turno(32);ataca(1,15);v0=E(P,"COMBATE.pend&&COMBATE.pend.expr");E(P,"window._fila=[];act.pendrola()");W(400)
    if md().strip():P.click('[data-a=sitvai][data-v="0"]');W(400)
    ok('enfraquecido causa menos dano','Raio Enfraquecedor' in E(P,"$('#toast .l').textContent") and E(P,"MAPA.dnPend.v")>=0,(v0,E(P,"MAPA.dnPend.v"),E(P,"$('#toast .l').textContent")));ok('enfraquecido: desvantagem em FOR',E(P,"vantagemNoTeste(MAPA.toks.get('tA'),'chk','for').d.length")==1 and not E(P,"vantagemNoTeste(MAPA.toks.get('tA'),'sv','des').d.length"))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined})");E(P,"MAPA.dnPend=null");novo_turno(33)
    op=E(P,"['Rogar Maldição','Aumentar/Reduzir','Olhar Penetrante','Cegueira/Surdez'].map(n=>tipoPergunta(magiaDoCatalogo(minhaFicha(),n)).length)");ok('magias com escolha perguntam',op==[9,2,3,2],op)
    def pal(n,hp):E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{hp:%d,max:200,cond:[],efs:undefined})"%hp);W(400);E(P,"MAPA.alvos=new Set(['tG']);COMBATE.livre=true;conjuraMagia(%d,'free',9)"%ix(n));W(1500);E(P,"fechaJanela()");return E(G,"MAPA.toks.get('tG').dados")
    r=pal('Palavra de Poder: Atordoar',140);ok('palavra: 150 PV ou menos atordoa','atordoado' in r['cond'] and r['efs'][0]['rep']['at']=='con',r);r=pal('Palavra de Poder: Atordoar',180);ok('palavra: mais de 150 so para','atordoado' not in r['cond'] and r['efs'][0].get('vel0')==1,r)
    r=pal('Palavra de Poder: Matar',90);ok('palavra: mata ate 100 PV',r['hp']==0,r);r=pal('Palavra de Poder: Matar',180);ok('palavra: acima de 100 sofre dano',0<180-r['hp']<=144,r)
    E(P,"abreFichaRapida();abaDaFicha='combate';desenhaFicha()");W(400);ok('preferencias na ficha',P.locator('.sitcfg [data-sitm]').count()>=2)
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
