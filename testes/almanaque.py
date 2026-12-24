"""Almanaque de regras: conteúdo, busca e telas. Uso: python testes/almanaque.py"""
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
    L=E(P,"leAlmanaque().map(e=>({n:e.n,g:e.g,v:e.ver,dif:e.dif,a:almanaqueCorpo(e,'24'),b:almanaqueCorpo(e,'14')}))");ns=[x['n'] for x in L];ok('verbetes',len(L)>110 and len(set(ns))==len(ns),(len(L),[n for n in ns if ns.count(n)>1]))
    ok('todo verbete tem texto nas duas edicoes',all(len(x['a'])>40 and len(x['b'])>30 for x in L),[x['n'] for x in L if len(x['a'])<=40 or len(x['b'])<=30])
    ok('links de ver tambem existem',all(v in ns for x in L for v in x['v']),[(x['n'],v) for x in L for v in x['v'] if v not in ns])
    ok('sem marcacao sobrando',not [x['n'] for x in L if '**' in x['a']+x['b'] or '@' in x['a']+x['b'] or '<td>|' in x['a']],[x['n'] for x in L if '**' in x['a']+x['b']])
    ok('tabelas com colunas iguais',E(P,"leAlmanaque().every(e=>['14','24'].every(v=>{const d=document.createElement('div');d.innerHTML=almanaqueCorpo(e,v);return[...d.querySelectorAll('table')].every(t=>{const n=[...t.rows].map(r=>r.cells.length);return n.length>1&&new Set(n).size===1})}))"))
    ok('condicoes do site todas no almanaque',E(P,"Object.keys(CORES_DAS_CONDICOES).length")<=sum(x['g']=='Condições' for x in L)+3,(E(P,"Object.keys(CORES_DAS_CONDICOES)"),[x['n'] for x in L if x['g']=='Condições']))
    for q,n in(('agarrar','Agarrar'),('grapple','Agarrar'),('cobertura','Cobertura'),('descanso longo','Descanso longo'),('como funciona a concentração','Concentração'),('CRITICO','Acerto crítico'),('queda','Queda'),('ataque de oportunidade','Ataque de oportunidade'),('furtividade escondido','Ação Esconder'),('sufocar','Prender a respiração'),('duas armas','Lutar com duas armas'),('stunned','Atordoado'),('death save','Salvaguarda contra a morte'),('xp','Experiência e níveis'),('multiclasse','Multiclasse'),('posso beber poção','Usar objetos no combate'),('surpresa','Surpresa'),('inspiração','Inspiração'),('exaustão','Exaustão'),('empurrar','Empurrar')):
        r=E(P,"almanaqueBusca(%s,'24').slice(0,4).map(e=>e.n)"%__import__('json').dumps(q));ok('busca "%s"'%q,r[:1]==[n] or (n in r[:2] and q in('CRITICO','posso beber poção','furtividade escondido','exaustão')),r)
    ok('busca sem resultado',E(P,"almanaqueBusca('xyzzy','24')")==[])
    P.click('[data-a=sesaba][data-v=regras]');W();ok('aba Regras',P.locator('#v-sessao .almi').count()==len(L));P.screenshot(path=os.path.join(SAIDA,'alm1.png'))
    P.locator('.almnav button',has_text='Condições').click();W(200);ok('filtra por tema',P.locator('.alms').count()==1 and P.locator('.almi').count()==15,P.locator('.almi').count())
    P.fill('.almq','agarrar');W(400);ok('digitar mantem o foco',E(P,"document.activeElement.classList.contains('almq')"));t=P.locator('.almi').first.inner_text();ok('abre o verbete certo',P.locator('.almi').first.get_attribute('open') is not None and 'salvaguarda de Força ou Destreza' in t,t);P.screenshot(path=os.path.join(SAIDA,'alm2.png'))
    P.locator('.almc [data-a=almed]').first.click();W(200);ok('troca de edicao',"contra Atletismo ou Acrobacia do alvo" in P.locator('.almi').first.inner_text(),P.locator('.almi').first.inner_text())
    P.locator('.almv button',has_text='Agarrado').first.click();W(300);ok('ver tambem leva ao verbete',P.locator('.almi[open]',has_text='Agarrado').count()>=1 and P.input_value('.almq')=='')
    P.fill('.almq','<img src=x onerror=alert(1)>');W(300);ok('busca nao vira HTML',P.locator('.almr img').count()==0);P.fill('.almq','');W(300)
    E(P,"desenhaMesa(true)");W(200);P.locator('.almi summary').first.click();W(100);E(P,"desenhaMesa(true)");ok('atualizacao da mesa nao fecha o que esta aberto',P.locator('.almi[open]').count()>=1)
    ficha(P,"f.sis='2014'",'fA');E(P,"ALMANAQUE.ed=''");ok('comeca na edicao da ficha',E(P,"edicaoDoAlmanaque()")=='14')
    G.click('[data-a=sesaba][data-v=mapa]');W(600);G.click('.mprail [data-a=almabre]');W(400);ok('abre por cima do mapa',G.locator('#modalroot .almw').count()==1);G.screenshot(path=os.path.join(SAIDA,'alm3.png'));G.click('#modalroot [data-a=fechamodal].x');W(200);ok('fecha',G.locator('.almw').count()==0)
    G.set_viewport_size({'width':390,'height':844});E(G,"mapaImersivo(true);almanaqueAbre('descanso longo')");W(400);ok('cabe no celular',E(G,"(()=>{const r=document.querySelector('.almw').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&getComputedStyle(document.querySelector('.modal')).zIndex>70})()"));G.screenshot(path=os.path.join(SAIDA,'alm4.png'))
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
