"""O dragao do Cavaleiro ataca pelo botao do jogador, Corte Fresco do Cozinheiro e as curas do Academico (mod/ficha/261). Uso: python testes/dragao_e_curas.py"""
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
    MG={'bruxo':[('Rajada Mística',0),('Raio de Bruxa',1),('Bruxaria',1),('Banimento',4)],'mago':[('Bola de Fogo',3),('Orbe Cromático',1),('Alterar-se',2),('Imobilizar Pessoa',2)],'mistico':[],'monge':[],'cavdragao':[]}
    MG['cacador']=MG['bruxo'];MG['ninja']=MG['espadachim']=MG['mago']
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
        J(P,"(Object.assign(fichas.fA,%s),['contaCinzenta','magiaNaArma','formaAlterada'].filter(c=>!(%s).includes(c)).forEach(c=>delete fichas.fA[c]),COMBATE.us={},COMBATE.atacou=null,salvaFicha(fichas.fA),1)"%(json.dumps({'sis':sis,'classes':[{'c':cl,'n':nv,'sk':sk}],'magias':[{'nome':n,'nv':v,'cls':cl,'prep':True} for n,v in MG[cl]],'slots':{},'pactUsed':0,'conc':'','inv':[],'esc':{},'pacto':'','dmgX':{},'res':{},**k}),json.dumps(list(k))));W(1100)
    vai=lambda t,x,y:(E(G,"(()=>{const o=MAPA.toks.get('%s');o.x=%d;o.y=%d;gravaMovimento(o)})()"%(t,x,y)),W(600))
    conta=lambda i:J(P,"(c=>[c.hit,c.dmg])(contaDoAtaque(fichas.fA,fichas.fA.armas[%d],calcula(fichas.fA)))"%i)
    lança=lambda i,m='livre',nv=0:(E(P,"conjuraMagia(%d,'%s',%d)"%(i,m,nv)),W(1500))
    conc=lambda:J(P,"conjuradorDeGuerra(fichas.fA,{v:[],d:[]}).v")
    usa=lambda k,e='':(E(P,"usaAcaoDoLivro('%s',0,%s)"%(k,json.dumps(e,ensure_ascii=False) if e else 'undefined')),W(1300))
    F_=lambda c:J(P,"fichas.fA.%s||null"%c)
    tem_=lambda k:J(P,"!!ACOES_DOS_LIVROS.find(a=>a.id==='%s'&&a.quando(fichas.fA))"%k)
    for c_ in ('cavdragao','cozinheiro','academico'): MG[c_]=[]
    ecoP=lambda k:J(P,"economiaDe(MAPA.toks.get('tA')).%s||0"%k)
    esc=lambda k:J(P,"PASSOS_DOS_LIVROS.%s.escolhas({eu:MAPA.toks.get('tA'),ficha:fichas.fA,contas:calcula(fichas.fA)})"%k)
    impede=lambda k:J(P,"PASSOS_DOS_LIVROS.%s.impede({eu:MAPA.toks.get('tA'),ficha:fichas.fA,contas:calcula(fichas.fA)})"%k)
    # ---- dragao
    nova('cavdragao',2,'2014','');marca('tO');usa('dragaoataca');ok('sem dragao: diz como por no mapa','No mapa' in aviso() and ecoP('bo')==0,aviso())
    P.evaluate("s=>window.__ev(s)","novoToken({dono:usuarioLogado.id,nome:'Brasa',tam:1,x:385,y:245,dados:{mon:{...monstroVazio(),nome:'Brasa',tipoM:'Dragão',pv:80,ca:16,ac:[{n:'Ataques Múltiplos',atk:'',t:'três ataques'},{n:'Mordida',atk:7,a:'for',al:'alcance 1,5 m',dano:'2d6+4',td:'Perfurante',t:''},{n:'Cuspe',atk:6,a:'des',al:'distância 18 m',dano:'1d6',td:'Fogo',t:''},{n:'Sopro',atk:'',sv:'des',cd:13,dano:'6d6',td:'Fogo',t:''}]},hp:80,max:80,ca:16,pub:true}}).then(()=>1)");W(1500)
    D=J(P,"([...MAPA.toks.values()].find(t=>t.nome==='Brasa')||{}).id||''");ok('o dragao esta no mapa',bool(D))
    marca();ok('sem alvo: pede um','marque' in impede('dragaoataca'),impede('dragaoataca'))
    marca('tO');r=[x[1] for x in esc('dragaoataca')];ok('so os ataques com jogada, na acao bonus ou na reacao',r==['Mordida (ação bônus)','Mordida (reação: oportunidade)','Cuspe (ação bônus)','Cuspe (reação: oportunidade)'],r)
    vai('tG',385+70*5,245);marca('tG');r=[x[1] for x in esc('dragaoassalta')];ok('alvo longe: so o ataque que chega',r==['Cuspe'],r)
    vai('tG',385+70*30,245);ok('longe demais de tudo','nenhum ataque' in impede('dragaoataca'),impede('dragaoataca'))
    ecoD=lambda:J(P,"economiaDe(MAPA.toks.get('%s'))||{}"%D)
    marca('tO');a=hpm();dado(19);usa('dragaoataca','bo|%s:1'%D);W(1200);dado(0);ok('Mordida: gasta a sua acao bonus e nao a acao do dragao',ecoP('bo')==1 and ecoP('ac')==0 and not ecoD().get('ac') and not ecoD().get('atq'),[ecoD(),aviso()]);ok('  acerta com o bonus do dragao','+7' in toast() and 'Orc: ACERTOU' in toast(),toast());P.locator('button:has-text("Rolar dano")').first.click();W(1500);ok('  e o dano sai da ficha dele',hpm()<a or '2d6' in toast(),[a,hpm(),toast()])
    a=hpm();usa('dragaoataca','bo|%s:1'%D);ok('  segunda vez no turno: sem acao bonus',hpm()==a,[a,hpm()]);E(P,'fechaJanela()')
    eco();dado(19);usa('dragaoataca','re|%s:1'%D);W(1000);dado(0);ok('oportunidade: gasta a sua reacao',ecoP('re')==1 and ecoP('bo')==0 and 'Mordida' in toast(),toast())
    ok('Assalto so no 14o',not tem_('dragaoassalta'))
    nova('cavdragao',14,'2014','');marca('tO');ok('  aparece no 14o',tem_('dragaoassalta'));dado(19);usa('dragaoassalta','%s:1'%D);W(1000);dado(0);ok('Assalto: acao bonus, um uso, e o dragao desengaja',ecoP('bo')==1 and (F_('res') or {}).get('assaltodrag')==1 and J(P,"semOport(MAPA.toks.get('%s'))"%D),[F_('res'),ef(D,'Assalto do Dragão')])
    # criatura que nao e dragao so vale quando nao ha dragao; a dos outros, nunca
    r=J(P,"dragoesDoCavaleiro(MAPA.toks.get('tA'),fichas.fA).map(t=>t.id)");ok('so a criatura da propria pessoa',r==[D],r)
    # ---- Corte Fresco
    nova('cozinheiro',6,'2014','cz_amassador',res={});marca('tO');usa('cortefresco');s_=svs();ok('Corte Fresco: inimigo faz CON, 2d6 acido, metade',len(s_)==1 and s_[0]['at']=='con' and s_[0]['dano']=={**s_[0]['dano'],'expr':'2d6','tipo':'ácido','metade':True} and F_('res').get('cortefresco')==1,[s_,aviso()])
    nova('cozinheiro',6,'2014','cz_amassador');E(P,"mudaFicha(f=>{f.pv.atual=5})");W(400);marca();usa('cortefresco');ok('  sem ninguem marcado: cura voce',F_('pv')['atual']>5,F_('pv'))
    marca('tG');vai('tG',315+70*8,315);ok('  marcado longe: avisa','passa de 1,5 m' in impede('cortefresco'),impede('cortefresco'));nova('cozinheiro',10,'2014','cz_amassador');vai('tG',315+70*8,315);marca('tG');ok('  no 10o a bolsa dispara',impede('cortefresco')=='',impede('cortefresco'))
    # ---- curas do Academico
    MAN=['socorro','dor','toxinas','sais','reunir']
    A_=lambda n,sk='sc_medico',man=MAN,**k:(marca(),nova('academico',n,'2014',sk,**{'esc':{'manAcad':man},**k}))[1]
    A_(3,man=['socorro']);ok('so as manobras conhecidas',tem_('curasocorro') and not tem_('curasais'));ok('  antes do 6o, 1 dado',[x[0] for x in esc('curasocorro')]==['1'],esc('curasocorro'))
    A_(6);ok('Cirurgiao de Campo: ate 2 dados',[x[0] for x in esc('curasocorro')]==['1','2'])
    E(P,"mudaFicha(f=>{f.pv.atual=3})");W(400);usa('curasocorro','2');ok('  2 dados + INT, gasta 2 e a acao',F_('pv')['atual']>=5 and F_('res').get('supacad')==2 and ecoP('ac')==1,[F_('pv'),F_('res'),aviso()])
    eco();A_(6);x=lambda k,e:J(P,"expressaoDaCura({eu:MAPA.toks.get('tA'),ficha:fichas.fA,contas:calcula(fichas.fA),escolha:'%s'},MAPA.toks.get('tA'),%s)"%(e,k))
    sem=x('false','2');E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:[{id:'an',n:'Análise Crítica',cond:[],src:'tA',ts:Date.now()}]})");W(700);com=x('false','2');dep=x('false','2');ok('  alvo analisado: o dado da analise duas vezes, uma vez por turno',sem.count('d')==1 and com.startswith(sem+'+2d') and dep==sem,[sem,com,dep])
    A_(5);E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:[{id:'an',n:'Análise Crítica',cond:[],src:'tA',ts:Date.now()}]})");W(700);r=x('false','1');ok('  sem o Cirurgiao: um dado da analise','+1d' in r,r)
    A_(6);E(P,"mudaFicha(f=>{f.pv.temp=0})");W(300);usa('curareunir','1');ok('Reunir: PV temporarios e acao bonus',F_('pv').get('temp',0)>0 and ecoP('bo')==1,[F_('pv'),aviso()])
    A_(6);E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['envenenado']})");W(500);usa('curatoxinas','1');ok('Remover Toxinas: tira o veneno',J(P,"(MAPA.toks.get('tA').dados.cond||[]).includes('envenenado')")==False)
    A_(6);marca('tO');ok('inimigo marcado: avisa','aliado' in impede('curasais'),impede('curasais'))
    A_(20);ok('Genio: 1d6 sem gastar',x('false','genio').startswith('1d6') and [y[0] for y in esc('curasais')]==['1','2','genio']);usa('curasais','genio');ok('  nao gasta dado',not (F_('res') or {}).get('supacad'),F_('res'))
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
