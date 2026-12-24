"""Ação Preparar e reações a movimento, ataque e magia. Uso: python testes/preparar.py"""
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
    db['registros'].append({'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Beto','classes':[{'c':'guerreiro','n':9,'sk':''}],'magias':[],'updatedAt':1}})
    db['sessao_membros'].append({'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S','privada':True});db['sessao_membros'][1]['privada']=True
    db['sessao_tokens']=[t for t in db['sessao_tokens'] if t['id']!='tB']+[T('tB','Beto',315,385,dono='beto',membro='beto')]
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');P.wait_for_timeout(1500)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=700:P.wait_for_timeout(n)
    for g in(G,P,B):E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(1200);E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG'],['ie-S-beto','Beto',3,'tB','beto']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    RR=[1]
    for g in(G,P,B):E(g,"window._fila=[]");g.evaluate("()=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    def ficha(g,x,fid):E(g,"(()=>{const f=fichas['%s'];f.slots={};f.res={};f.rx={};f.reaM={};f.esc={};f.tl=[];f.insp=false;f.dmgX={};f.conc='';f.magias=[];f.sis='2024';%s;f.pv={atual:20,temp:0};f.pv.bonus=60;salvaFicha(f)})()"%(fid,x));W(1600)
    def rodada(vez='ie-tO'):
        RR[0]+=1
        for g in(G,P,B):E(g,"fechaJanela();fechaReacao();COMBATE.pend=null;danoEsperando=null;MAPA.dnPend=null;MAPA.oa=[];REACOES_PEDIDAS.fila=[];window._fila=[]")
        E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'%s',cid:'c1',tt:{'ie-S-ana':%d,'ie-tO':%d,'ie-tG':%d,'ie-S-beto':%d}}});['tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{hp:60,cond:[],efs:undefined}));['tA','tB'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{cond:[],efs:undefined}))"%(RR[0],vez,*[RR[0]]*4));W(800)
    def orc(d20,alvo='tA',bonus=5,extra=''):E(G,"marcaAlvos(['%s']);window._fila=[%d];rolaD20('Orc · Ataque · Garra',%d,{ataque:true,cbOk:true,ecoOk:true,src:'tO',tipo:'cortante',alc:{t:'cac',n:1.5},after:{label:'Dano · Garra',expr:'1d8+3',tipo:'cortante'}%s})"%(alvo,d20,bonus,extra));W(700)
    cx=lambda g:g.locator('#reaRoot').inner_text() if g.locator('#reaRoot').count() else '';bt=lambda g,n:(g.locator('#reaRoot .reao .btn:has-text("%s")'%n).first.click(timeout=4000),W(1200));nao=lambda g:(g.locator('#reaRoot .reanao').click(timeout=4000),W(1200));toast=lambda g:g.locator('#toast').inner_text()
    eco=lambda g,t:E(g,"JSON.parse(JSON.stringify(economiaDe(MAPA.toks.get('%s'))))"%t)
    poe=lambda t,x,y:(E(G,"(()=>{const t=MAPA.toks.get('%s');t.x=%d;t.y=%d;return gravaMovimento(t)})()"%(t,x,y)),W(500))
    # anda como quem arrasta: pelo mesmo caminho do mapa
    anda=lambda t,x,y:(E(G,"(()=>{const t=MAPA.toks.get('%s'),a=t.x,b=t.y;t.x=%d;t.y=%d;if(movimentoConta(t,a,b)!==false)gravaMovimento(t)})()"%(t,x,y)),W(900))
    ARM="f.armas=[{nome:'%s',dado:'1d10',tipo:'cortante',flag:'',attr:'for'%s}]"
    poe('tB',315,1015)
    # ---- arma de haste
    ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:''}];f.tl=[{k:'haste'}];"+ARM%('Glaive',",props:['pesada','alcance']"),'fA');poe('tO',735,315);rodada();anda('tO',455,315);ok('entrou no alcance de 3 m: Ataque Reativo','Ataque Reativo' in cx(P) and 'Orc' in cx(P),cx(P));P.locator('#reaRoot [data-a=oaatk]').first.click();W();ok('ataca com a reacao',eco(P,'tA').get('re')==1 and 'Glaive' in toast(P),(eco(P,'tA'),toast(P)))
    rodada();anda('tO',385,315);ok('ja estava no alcance: nao pergunta',not cx(P),cx(P));poe('tO',735,315);rodada();anda('tO',525,315);ok('ainda fora do alcance: nao pergunta',not cx(P))
    ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:''}];f.tl=[{k:'haste'}];"+ARM%('Espada longa',''),'fA');poe('tO',735,315);rodada();anda('tO',385,315);ok('sem arma de haste: nao pergunta',not cx(P),cx(P))
    # ---- sentinela
    ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:''}];f.tl=[{k:'sentinela'}];"+ARM%('Espada longa',''),'fA');poe('tO',385,315);poe('tB',385,385);rodada();orc(19,'tB',20);ok('sentinela: acertou um aliado ao lado','Sentinela' in cx(P),cx(P));nao2=lambda:(P.locator('#reaRoot [data-a=oanao]').first.click(),W(500));nao2()
    rodada();orc(2,'tB',-5);ok('2024: errou, nao dispara',not cx(P),cx(P));rodada();orc(19,'tA',20);ok('atacou a propria pessoa: nao dispara','Sentinela' not in cx(P));rodada();E(G,"act.ecoac({dataset:{id:'tO',v:'des'}})");W(700);ok('Desengajar ao lado tambem dispara','Sentinela' in cx(P) and 'Desengajar' in cx(P),cx(P));nao2()
    ficha(P,"f.sis='2014';f.classes=[{c:'guerreiro',n:5,sk:''}];f.tl=[{k:'sentinela14'}];"+ARM%('Espada longa',''),'fA');rodada();orc(2,'tB',-5);ok('2014: basta atacar','Sentinela' in cx(P),cx(P));nao2();E(P,"(()=>{const f=fichas.fA;f.reaM={Sentinela:'n'};salvaFicha(f)})()");W(1500);rodada();orc(2,'tB',-5);ok('nao oferecer: respeita',not cx(P))
    ficha(P,"f.sis='2014';f.classes=[{c:'guerreiro',n:5,sk:''}];f.tl=[{k:'matamagos14'}];"+ARM%('Espada longa',''),'fA');rodada();E(G,"conjuracaoReage(MAPA.toks.get('tO'))");W();ok('Matador de Magos','conjurou ao lado' in cx(P),cx(P));nao2()
    # ---- conjurador de guerra
    ficha(P,"f.classes=[{c:'mago',n:5,sk:''}];f.tl=[{k:'guerra'}];f.magias=[{nome:'Raio de Gelo',nv:0},{nome:'Bola de Fogo',nv:3},{nome:'Imobilizar Pessoa',nv:2}]",'fA');rodada();anda('tO',595,315);t=cx(P);ok('oportunidade com magia de um alvo so','Raio de Gelo' in t and 'Imobilizar Pessoa' in t and 'Bola de Fogo' not in t,t);P.locator('#reaRoot [data-k^=m]:has-text("Raio de Gelo")').click();W(900);ok('conjura com a reacao',eco(P,'tA').get('re')==1 and 'Raio de Gelo' in toast(P),(eco(P,'tA'),toast(P)))
    # ---- preparar
    poe('tO',735,315);ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:''}];"+ARM%('Arco longo',''),'fA');E(P,"(()=>{const f=fichas.fA;f.armas[0].flag='r';salvaFicha(f)})()");rodada('ie-S-ana');E(P,"act.ecoac({dataset:{id:'tA',v:'prep'}})");W(300);P.select_option('#pp-m','3');P.screenshot(path=os.path.join(SAIDA,'preparar.png'));P.click('[data-a=prepok]');W(900);e=eco(P,'tA')
    ok('preparar gasta a acao',e.get('ac')==1 and e['prep']['g']=='perto' and e['prep']['r']['n']=='Arco longo',e);W(3000);ok('a mesa ve que preparou, sem o gatilho',E(G,"rolagensDaMesa.some(x=>/Preparar/.test(x.label)&&!/Arco/.test(x.det||''))"),E(G,"rolagensDaMesa.map(x=>x.label+'|'+x.det)"));ok('painel mostra o que esta preparado','Preparado' in E(P,'economiaHTML()') and 'chegar a 3 m' in E(P,'economiaHTML()'),E(P,'economiaHTML()')[-600:])
    E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-tO'}})");W(700);anda('tO',525,315);ok('longe do gatilho: nada',not cx(P));anda('tO',455,315);ok('gatilho de distancia','O gatilho aconteceu' in cx(P) and 'Arco longo' in cx(P),cx(P));P.screenshot(path=os.path.join(SAIDA,'gatilho.png'));ok('aviso aparece uma vez so',P.locator('[data-a=oaatk]').count()==1);nao2();ok('esperar mantem preparado',eco(P,'tA').get('prep') is not None and not eco(P,'tA').get('re'))
    E(P,"marcaAlvos(['tO']);act.ecoac({dataset:{id:'tA',v:'solta'}})");W(900);e=eco(P,'tA');ok('soltar na mao: ataque sai e gasta a reacao',e.get('re')==1 and not e.get('prep') and 'Arco longo' in toast(P),(e,toast(P)))
    # magia preparada
    poe('tO',735,315);ficha(P,"f.classes=[{c:'mago',n:5,sk:''}];f.magias=[{nome:'Raio Guiador',nv:1},{nome:'Voo',nv:3}]",'fA');rodada('ie-S-ana');pr=lambda g,m,alv='':(E(P,"act.ecoac({dataset:{id:'tA',v:'prep'}})"),W(200),P.select_option('#pp-g',g),P.locator('#pp-r').select_option(label=[x for x in P.locator('#pp-r option').all_inner_texts() if x.startswith(m)][0]),P.click('[data-a=prepok]'),W(1000));pr('ataca','Raio Guiador')
    ok('magia preparada gasta espaco e concentracao',E(P,"+minhaFicha().slots[1]")==1 and 'preparada' in E(P,"minhaFicha().conc"),E(P,"[minhaFicha().slots,minhaFicha().conc]"));E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-tO'}})");W(700);orc(2,'tB',-5);ok('gatilho de ataque','Raio Guiador' in cx(P),cx(P));P.locator('#reaRoot [data-a=oaatk]').first.click();W(1000);ok('solta sem gastar outro espaco e libera a concentracao','Raio Guiador' in toast(P) and E(P,"+minhaFicha().slots[1]")==1 and not E(P,"minhaFicha().conc"),(toast(P),E(P,"[minhaFicha().slots,minhaFicha().conc]")))
    ficha(P,"f.classes=[{c:'mago',n:5,sk:''}];f.magias=[{nome:'Raio Guiador',nv:1}]",'fA');rodada('ie-S-ana');pr('mexe','Raio Guiador');E(P,"(()=>{const f=minhaFicha();f.conc='';salvaFicha(f)})()");W(500);E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-tO'}})");W(700);anda('tO',665,315);ok('perdeu a concentracao: a magia se foi',not cx(P) and not eco(P,'tA').get('prep'),cx(P))
    ficha(P,"f.classes=[{c:'mago',n:5,sk:''}];f.magias=[{nome:'Raio Guiador',nv:1}]",'fA');rodada('ie-S-ana');pr('conjura','Raio Guiador');E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-tO'}})");W(600);rodada('ie-S-ana');W(900);ok('voltou o turno: se dissipa',not E(P,"minhaFicha().conc") and not eco(P,'tA').get('prep'),(E(P,"minhaFicha().conc"),eco(P,'tA')))
    # monstro preparado e gatilho livre
    poe('tO',595,315);rodada();E(G,"act.ecoac({dataset:{id:'tO',v:'prep'}})");W(300);G.select_option('#pp-g','mexe');G.select_option('#pp-a','tA');G.click('[data-a=prepok]');W(900);ok('mestre prepara pelo monstro',eco(G,'tO')['prep']['r']['n']=='Garra',eco(G,'tO'));E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'ie-S-ana'}})");W(700);E(P,"(()=>{const t=MAPA.toks.get('tA'),a=t.x,b=t.y;t.y+=70;if(movimentoConta(t,a,b)!==false)gravaMovimento(t)})()");W(900);ok('mestre recebe o gatilho no painel','Garra' in E(G,"combateExtraHTML()") and 'Ação preparada' in E(G,"combateExtraHTML()"),E(G,"combateExtraHTML()")[:400])
    rodada('ie-S-ana');E(P,"act.ecoac({dataset:{id:'tA',v:'prep'}})");W(200);P.select_option('#pp-g','mao');P.fill('#pp-t','o portão <b>abrir</b>');P.select_option('#pp-r','x');P.fill('#pp-x','Fecho a porta');P.set_viewport_size({'width':390,'height':844});W(200);ok('janela cabe no celular',E(P,"document.documentElement.scrollWidth<=innerWidth"));P.click('[data-a=prepok]');W(700);ok('gatilho escrito aparece sem HTML','&lt;b&gt;' in E(P,"economiaHTML()") and '<b>abrir' not in E(P,"economiaHTML()"));E(P,"act.ecoac({dataset:{id:'tA',v:'solta'}})");W(600);ok('solta a acao descrita','Fecho a porta' in toast(P) and eco(P,'tA').get('re')==1,toast(P))
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
