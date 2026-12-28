"""Bruxo e patrulheiro numa luta: invocacoes, arma do pacto, malefícios, taticas do cacador e as magias (mod/ficha/255). Uso: python testes/bruxo_e_patrulheiro.py"""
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
    f.update(classes=[{'c':'bruxo','n':5}],especie='humano',nome='Lia',res={},pactUsed=0,dmgX={},feats=[],tl=[],insp=False,conc='',itens=[],defesa=[],pv={'atual':60,'temp':0},attr={'for':10,'des':16,'con':14,'int':10,'sab':16,'car':18})
    f['armas']=[{'nome':'Arco longo','base':'Arco longo','dado':'1d8','tipo':'perfurante','flag':'r','attr':'auto','prof':True,'ativa':True},{'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','ativa':True}]
    MG={'bruxo':[('Rajada Mística',0),('Bruxaria',1)],'patrulheiro':[('Golpe Constritor',1),('Passos sem Rastro',2),('Flecha Relâmpago',3)]}
    f['magias']=[{'nome':n,'nv':v,'cls':'bruxo','prep':True} for n,v in MG['bruxo']]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':200,'max':200,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',455,315,dados={'hp':200,'max':200,'ca':12,'cond':[]}),T('tK','Kobold',315,455,dados={'hp':200,'max':200,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W(700)
    E(P,"idDaFichaAberta='fA'")
    def tem(*ks): J(P,"(()=>{const f=fichas.fA;f.armas=[];f.itens=[];f.res={};f.defesa=[];f.defArm='';f.defEsc='';%s.forEach(k=>{ganhaItemDoCatalogo(f,k,17)});f.armas.forEach(a=>a.sint=true);f.defesa.forEach(d=>d.sint=true);f.itens.forEach(x=>{x.eq=true;x.sint=true});salvaFicha(f);return 1})()"%json.dumps(['m_'+k for k in ks]));E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(450)
    def espera(f,t=6000):
        a=time.time()
        while time.time()-a<t/1000:
            if f(): return True
            W(150)
        return False
    tx=lambda:P.locator('#modalroot').inner_text()
    marca=lambda *a:(E(P,"MAPA.alvos.clear();%s.forEach(a=>MAPA.alvos.add(a));desenhaMapa()"%json.dumps(list(a))),W(200))
    eco=lambda:(E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})"),W(600))
    dado=lambda n,g=P:E(g,"window.__c=window.__c||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(!%d)return window.__c(a);a.fill(%d);return a};0"%(n,max(0,n-1)))
    hpm=lambda t='tO':J(G,"MAPA.toks.get('%s').dados.hp"%t)
    fic=lambda:J(P,"[fichas.fA.pv,fichas.fA.res,fichas.fA.slots,fichas.fA.dmgX]")
    toast=lambda g=P:g.locator('#toast').inner_text().replace(chr(10),' | ')
    ef=lambda t,n:[e for e in J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%t) if e['n']==n]
    svs=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados)")
    aviso=lambda:toast()+' '+P.locator('#sesAv').inner_text()
    def nova(cl,nv,sis,sk='',**k):
        E(P,"MAPA.aoe=null;MAPA.tele=null;fechaJanela()");E(G,"OBJETOS_DA_MESA.m.forEach((o,k)=>{if(['sv','area','zona','svr'].includes(o.tipo))apagaObjetos([k])});['tO','tG','tK','tA'].forEach(t=>salvaDadosDoToken(MAPA.toks.get(t),{hp:t==='tA'?undefined:200,cond:[],efs:[],eco:undefined}));lugar={tA:[315,315],tO:[385,315],tG:[455,315],tK:[315,455]}".replace('lugar={','window.__l={')+";Object.entries(window.__l).forEach(([t,[x,y]])=>{const o=MAPA.toks.get(t);o.x=x;o.y=y;gravaMovimento(o)});1")
        J(P,"(Object.assign(fichas.fA,%s),['armaPacto','tipoPacto','bruxAlvo'].forEach(c=>delete fichas.fA[c]),COMBATE.us={},COMBATE.atacou=null,salvaFicha(fichas.fA),1)"%json.dumps({'sis':sis,'classes':[{'c':cl,'n':nv,'sk':sk}],'magias':[{'nome':n,'nv':v,'cls':cl,'prep':True} for n,v in MG[cl]],'slots':{},'pactUsed':0,'conc':'','inv':[],'esc':{},'pacto':'','dmgX':{},'res':{},**k}));W(1100)
    vai=lambda t,x,y:(E(G,"(()=>{const o=MAPA.toks.get('%s');o.x=%d;o.y=%d;gravaMovimento(o)})()"%(t,x,y)),W(600))
    conta=lambda i:J(P,"(c=>[c.hit,c.dmg])(contaDoAtaque(fichas.fA,fichas.fA.armas[%d],calcula(fichas.fA)))"%i)
    lança=lambda i,m='livre',nv=0:(E(P,"conjuraMagia(%d,'%s',%d)"%(i,m,nv)),W(1500))
    conc=lambda:J(P,"conjuradorDeGuerra(fichas.fA,{v:[],d:[]}).v")
    # ---- invocacoes
    for sis,k in(('2024','mente24'),('2014','mentetce')):
        nova('bruxo',5,sis,inv=[]);ok(sis+': sem a invocacao, concentracao normal',conc()==[],conc())
        nova('bruxo',5,sis,inv=[k]);ok(sis+': Mente Sobrenatural da vantagem na concentracao',conc()==['Mente Sobrenatural'],conc())
    alc=lambda:J(P,"alcanceDaRajada(fichas.fA,fichas.fA.magias[0],{r:[36,36]}).r[0]")
    for sis,inv,m in(('2014',[],36),('2014',['lanca'],90),('2024',[],36),('2024',['lanca24'],81),('2024',['lanca24#Rajada Mística'],81)):
        nova('bruxo',5,sis,inv=inv);ok('%s %s: Rajada Mistica alcanca %d m'%(sis,inv,m),alc()==m,alc())
    nova('bruxo',5,'2014',inv=['lanca']);vai('tO',315+70*40,315);marca('tO');dado(10);lança(0);ok('  a 60 m, a rajada sai',J(P,"!!document.querySelector('[data-a=\"dano\"]')") or 'acert' in aviso().lower(),aviso())
    # ---- Garra de Hadar e Lanca da Letargia
    nova('bruxo',5,'2014',inv=['hadar','letargia']);vai('tO',315+70*4,315);x0=J(G,"MAPA.toks.get('tO').x");marca('tO');dado(15);lança(0)
    ok('Garra de Hadar puxa 3 m',espera(lambda:J(G,"MAPA.toks.get('tO').x")==x0-140),(x0,J(G,"MAPA.toks.get('tO').x")))
    ok('Lanca da Letargia tira 3 m',espera(lambda:any(e.get('vel')==-3 for e in ef('tO','Lança da Letargia'))),J(G,"efeitosDoToken(MAPA.toks.get('tO'))"))
    lança(0);W(700);ok('  e so uma vez por turno',J(G,"MAPA.toks.get('tO').x")==x0-140,J(G,"MAPA.toks.get('tO').x"))
    # ---- Pacto da Lamina
    nova('bruxo',5,'2024',inv=['pactolam24','golpe24']);a=conta(1)
    A_(P,'livroacao',v='armapacto');W(700)
    ok('Pacto da Lamina: a unica arma corpo a corpo e escolhida',J(P,"fichas.fA.armaPacto")=='Espada longa',J(P,"fichas.fA.armaPacto"));d=conta(1)
    ok('  2024: ataca com CAR e proficiencia (+7, 1d8+4)',d[0]==7 and '4' in str(d[1]),(a,d));ok('  o arco nao muda',conta(0)[0]==6 or conta(0)[0]==3,conta(0))
    A_(P,'livroacao',v='tipopacto');P.locator('#modalroot button',has_text='Radiante').click();W(500);marca('tO');dado(15);A_(P,'atk',v='1');W(1300);dado(4);A_(P,'dano');P.locator('#modalroot button',has_text='Só o dano normal').click();W(900)
    ok('  o dano sai radiante',J(P,"tipoDeDanoDaArma(fichas.fA,fichas.fA.armas[1])")=='radiante' and espera(lambda:'radiante' in P.locator('body').inner_text().lower()),aviso());E(P,"fechaJanela()")
    so=lambda i:J(P,"danosExtras(fichas.fA,calcula(fichas.fA)).filter(d=>/Golpe (Sobrenatural|M)|Bebedor/.test(d.n)).map(d=>!d.w||d.w({arma:fichas.fA.armas[%d]}))"%i)
    ok('  Golpe Sobrenatural so na arma do pacto',so(1)==[True] and so(0)==[False],(so(1),so(0)))
    nova('bruxo',5,'2014',pacto='lamina');A_(P,'livroacao',v='armapacto');W(700);ok('2014: proficiencia, sem CAR (+3)',conta(1)[0]==3,conta(1))
    nova('bruxo',5,'2014',pacto='tomo');ok('2014, outro pacto: sem o botao',not J(P,"temPactoDaLamina(fichas.fA)"))
    nova('bruxo',12,'2014',pacto='lamina',inv=['bebvida','br_athame','lamsed'],armaPacto='Espada longa');W(300)
    ex=lambda i:J(P,"(x=>x.e.map((e,i)=>[String(e).replace('+',''),(x.et||[])[i]]))(extrasDoAtaque(fichas.fA,calcula(fichas.fA),fichas.fA.armas[%d],{hit:5,dmg:'1d8'}))"%i);n_=lambda:J(P,"ataquesPorAcao(fichas.fA).n")
    J(P,"(fichas.fA.armaPacto='Espada longa',fichas.fA.dmgX={bebvida:1,athame:1},salvaFicha(fichas.fA),1)");W(400)
    ok('Bebedor de Vida e Athame: necrotico, so na arma do pacto',ex(1)==[['4','necrótico'],['1d4','necrótico']] and ex(0)==[],(ex(1),ex(0)));ok('Lamina Sedenta: 2 ataques',n_()==2,n_())
    nova('bruxo',12,'2024',inv=['pactolam24','lamsed24','lamdevor24']);ok('Lamina Devoradora: 3 ataques',n_()==3,n_())
    J(P,"(fichas.fA.armaPacto='Espada longa',salvaFicha(fichas.fA),1)");W(400);q_=lambda:J(P,"economiaDe(MAPA.toks.get('tA')).atq");at=lambda i:(marca('tO'),A_(P,'atk',v=str(i)),W(1300),E(P,"fechaJanela()"))
    eco();at(0);ok('  comecando pelo arco, a acao da 1 ataque',q_()==0,q_());eco();at(1);ok('  com a arma do pacto, 3',q_()==2,q_());at(0);ok('  o ataque extra nao sai com o arco',q_()==2 and 'só com Espada longa' in aviso(),(q_(),aviso()));at(1);ok('  e sai com a arma do pacto',q_()==1,q_())
    J(P,"(delete fichas.fA.armaPacto,salvaFicha(fichas.fA),1)");W(400);eco();at(0);ok('  sem escolher a arma do pacto, vale como antes',q_()==2,q_());eco()
    # ---- Maleficios
    nova('bruxo',7,'2014',inv=['enlouq','implacavel']);marca('tO');A_(P,'livroacao',v='enlouquece');W(600);ok('Maleficio Enlouquecedor pede alvo da Bruxaria',hpm()==200,aviso())
    lança(1,'pact',1);E(P,"fechaJanela()");eco();A_(P,'livroacao',v='enlouquece')
    ok('  fere o amaldicoado e quem esta a 1,5 m dele',espera(lambda:(hpm('tO'),hpm('tG'),hpm('tK'))==(196,196,200)),(hpm('tO'),hpm('tG'),hpm('tK')))
    eco();A_(P,'livroacao',v='persegue');W(400);ok('Maleficio Implacavel abre o teleporte de 9 m',J(P,"MAPA.tele&&MAPA.tele.alcance")==9);E(P,"MAPA.tele=null")
    # ---- patrulheiro: taticas do cacador
    colosso=lambda:J(P,"danosExtras(fichas.fA,calcula(fichas.fA)).some(d=>/Colosso/.test(d.n))")
    for sis,c in(('2024','cacador24'),('2014','cacador14')):
        nova('patrulheiro',7,sis,'cacador',esc={c:['colossos']});ok(sis+': Matador de Colossos escolhido',colosso())
        nova('patrulheiro',7,sis,'cacador',esc={c:['hordas','multi']});ok(sis+': com Hordas, sem Colossos',not colosso())
        marca('tG');dado(15);A_(P,'livroacao',v='horda');W(700);ok('  Horda: antes de atacar, recusa','primeiro' in aviso(),aviso());marca('tO');A_(P,'atk',v='0');W(1300);E(P,"fechaJanela()")
        marca('tK');A_(P,'livroacao',v='horda');W(700);ok('  Horda: longe do primeiro, recusa','marque outra' in aviso(),aviso())
        marca('tG');A_(P,'livroacao',v='horda');W(700);b_=P.locator('#modalroot button',has_text='Arco longo')
        if b_.count(): b_.first.click()
        ok('  Horda: o segundo ataque sai',espera(lambda:J(P,"situacaoUsou(MAPA.toks.get('tA'),'horda')") and 'Destruidor' in P.locator('body').inner_text()),aviso());E(P,"fechaJanela()")
        W(600);A_(P,'livroacao',v='horda');W(600);ok('  Horda: uma vez por turno','neste turno' in aviso(),aviso())
        # Ataques Multiplos: na vez do Orc, ele acerta
        A_(G,'inipasso',v='1');W(1200);vez=J(G,"ehAVezDoToken(MAPA.toks.get('tO'))");ok('  vez do Orc',vez)
        E(G,"defendeDeMultiplos(MAPA.toks.get('tO'),['tA'])");v=lambda t:J(G,"(c=>[c.db.map(x=>x[0]),c.d])(vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('tA'),null,{t:'cac',n:1.5}))"%t)
        N_='Defesa contra Ataques Múltiplos';ok('  Ataques Multiplos vale contra quem acertou',espera(lambda:(N_ in v('tO')[1]) if sis=='2024' else ('-4' in v('tO')[0])),v('tO'));ok('  e nao contra outro',N_ not in v('tG')[1] and '-4' not in v('tG')[0],v('tG'))
        A_(G,'inipasso',v='1');W(1200);ok('  acaba com o turno',espera(lambda:not ef('tA',N_)),ef('tA',N_));A_(G,'inipasso',v='1');W(1000)
        if not J(P,"ehAVezDoToken(MAPA.toks.get('tA'))"): A_(G,'inipasso',v='1');W(1000)
    # ---- as taticas de 2014 que faltavam: Matador de Gigantes, Vontade de Aco, Rajada, Giro, Evasao, Resistir a Mare
    TK="MAPA.toks.get('tA')";OR="MAPA.toks.get('tO')"
    medo=lambda:J(P,"vantagemDosLivrosNaSalvaguarda(%s,'sab',['amedrontado'])||''"%TK);eva=lambda:J(P,"salvaguardaEvasao(%s,{dados:{at:'des',dano:{expr:'8d6',metade:true}}})"%TK)
    revide=lambda acao:(E(P,"MAPA.oa=[];regraLigada('rea');%s;0"%acao),W(700),J(P,"MAPA.oa.map(o=>o.mot&&o.mot.n)"))[2]
    ERRO="respostaAoErro(%s,%s)"%(TK,OR);FERE="respostaAoFerimento(%s,{s:'tO'},5)"%TK
    botoes=lambda:J(P,"ACOES_DOS_LIVROS.filter(a=>/^(giro|rajada)cacador$/.test(a.id)&&a.quando(fichas.fA)).map(a=>a.id)")
    nova('patrulheiro',15,'2014','cacador',esc={'cacador14':['colossos','escapar']});ok('sem as escolhas: nada disso',medo()=='' and not eva() and revide(ERRO)==[] and revide(FERE)==[] and botoes()==[],(medo(),eva(),botoes()))
    nova('patrulheiro',15,'2014','cacador',esc={'cacador14':['gigantes','aco','giro','evasao']});ok('Vontade de Aco: vantagem contra medo',medo()=='Vontade de Aço',medo());ok('Evasao: vale para o Cacador',eva())
    ok('Matador de Gigantes: criatura Media nao conta',revide(ERRO)==[]);E(P,OR+".tam=2");GI=['Revide: Matador de Gigantes'];ok('  Grande que erra ou acerta: oferece o revide',revide(ERRO)==GI and revide(FERE)==GI,J(P,"MAPA.oa"));E(P,OR+".tam=1;MAPA.oa=[];fechaJanela();desenhaSalvaguardas()")
    ok('Ataque Giratorio: botao',botoes()==['girocacador'],botoes());vai('tG',315,385);marca();dado(15);A_(P,'livroacao',v='girocacador');W(1300);ok('  acerta os dois em volta',J(P,"[...MAPA.alvos].sort()")==['tG','tO'],(J(P,"[...MAPA.alvos]"),aviso()))
    nova('patrulheiro',15,'2014','cacador',esc={'cacador14':['rajada','mare']});ok('Rajada: botao',botoes()==['rajadacacador']);A_(P,'livroacao',v='rajadacacador');W(900);ok('  abre a mira de 3 m',J(P,"MAPA.aoe&&[MAPA.aoe.f,MAPA.aoe.m]")==['circ',3],J(P,"MAPA.aoe"));E(P,"MAPA.aoe=null")
    ok('Resistir a Mare: oferece jogar o golpe no vizinho',revide(ERRO)==['Revide: Resistir à Maré'],J(P,"MAPA.oa"));ok('  com o botao do Goblin',P.locator('[data-a=maresw]',has_text='Goblin').count()>0,tx()[:200]);E(P,"MAPA.oa=[];fechaJanela();desenhaSalvaguardas()")
    nova('patrulheiro',15,'2024','cacador',esc={'cacador14':['aco','evasao','gigantes']});ok('2024: as de 2014 nao valem',medo()=='' and not eva())
    # ---- magias do patrulheiro
    nova('patrulheiro',9,'2024','cacador');marca();fu=J(P,"calcula(fichas.fA).sk.furt");lança(1,'slot',2)
    R='Passos sem Rastro';ok('Passos sem Rastro: +10 em Furtividade',espera(lambda:J(P,"bonusNaPericia(MAPA.toks.get('tA'),'furt')")==10),J(P,"efeitosDoToken(MAPA.toks.get('tA'))"));ok('  so em Furtividade, e nao nos inimigos',J(P,"bonusNaPericia(MAPA.toks.get('tA'),'acro')")==0 and J(G,"bonusNaPericia(MAPA.toks.get('tO'),'furt')")==0)
    dado(5);A_(P,'skr',v='furt');W(900);ok('  a rolagem soma os 10',str(5+fu+10) in P.locator('body').inner_text() and '+10 de magia' in P.locator('body').inner_text(),(fu,aviso()))
    nova('patrulheiro',9,'2024','cacador');marca('tO');dado(2,G);lança(0,'slot',2);C_='Golpe Constritor (2º)'
    ok('Golpe Constritor: quem falha fica contido, sem dano na hora',espera(lambda:any('contido' in e.get('cond',[]) for e in ef('tO',C_))) and hpm()==200,(hpm(),ef('tO',C_)))
    ok('  e sofre 2d6 no comeco do turno dele, no 2o circulo',[e['per'] for e in ef('tO',C_)]==[{'q':'ini','e':'2d6','tp':'perfurante'}],ef('tO',C_));dado(0,G)
    nova('patrulheiro',9,'2024','cacador');marca('tO');dado(15);lança(2,'slot',4);vai('tK',455,455);A_(P,'dano') if P.locator('[data-a=dano]').count() else None;W(1200)
    s_=[x for x in svs() if 'em volta' in x['nome']];ok('Flecha Relampago: DES de quem esta a 3 m do alvo, 3d8 no 4o circulo',len(s_)==1 and s_[0]['dano']['expr']=='3d8' and s_[0]['dano']['metade'] and 'tO' not in json.dumps(s_[0]['alvos']) and 'tG' in json.dumps(s_[0]['alvos']),svs())
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
