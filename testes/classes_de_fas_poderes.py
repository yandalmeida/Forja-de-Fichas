"""Classes de fas e de prestigio: poderes das classes que faltavam (mod/ficha/260). Uso: python testes/classes_de_fas_poderes.py"""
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
    ESP={'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','prof':True,'ativa':True}
    ecoP=lambda k:J(P,"economiaDe(MAPA.toks.get('tA')).%s||0"%k)
    DISC={}
    ops=J(P,"Object.entries(PSIONICA_DND.D).flatMap(([k,d])=>d.op.map((o,j)=>[o[0],k,j]))")
    for n_,k_,j_ in ops: DISC[n_]=(k_,j_)
    psi=lambda n,custo=None:(E(P,"(()=>{document.querySelectorAll('[id^=psc-]').forEach(e=>e.remove());%s;usaPsionico('%s',%d)})()"%(("const e=document.createElement('input');e.id='psc-%s-%d';e.value=%d;document.body.append(e)"%(*DISC[n],custo)) if custo else '',*DISC[n])),W(1300))
    gasto=lambda:(F_('res') or {}).get('psi',0)
    A=lambda n:(ef('tA',n) or [{}])[0]
    O=lambda n:(ef('tO',n) or [{}])[0]
    m=lambda n=9,sk='mi_wujen',**k:(marca(),nova)[1]('mistico',n,'2014',sk,**{'psi':{'disc':[],'tal':[],'foco':''},**k})
    ouve=lambda:E(P,"window.__pd=[];1")
    ESP={'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','prof':True,'ativa':True}
    for c_ in ('eterna','fenix','garra','rubi','acolito','academico','cozinheiro','pirata'): MG[c_]=[]
    MG['fenix']=[('Bola de Fogo',3)]
    fx=lambda c,n:(nova(c,n,'2014',''),J(P,"fontesDasClassesDeFas(fichas.fA).map(x=>x[0])"))[1]
    r=[fx('cacador',10),fx('cacador',11),fx('cavdragao',6),fx('eterna',5),fx('acolito',3)];ok('vantagens em pericia no nivel certo',r==[[],['Perdição do Caçador'],['Sentidos de Dragão'],['Conhecimento Eterno'],['Pele da Danação']],r)
    im=lambda:J(P,"Object.keys(condicaoImunidadeFicha(fichas.fA))");ok('Pele da Danacao: nao fica envenenado',im()==['envenenado'],im())
    nova('cozinheiro',9,'2014','');ok('Estomago de Avestruz: idem',im()==['envenenado'],im());nova('cozinheiro',8,'2014','');ok('  so no 9o',im()==[],im())
    # salvaguardas
    aj=lambda at:J(P,"(()=>{const v={v:[],d:[],dd:[],pen:0};salvaguardaDasClassesDeFas(MAPA.toks.get('tA'),{at:'%s'},v);return [v.v,v.dd]})()"%at)
    nova('acolito',3,'2014','');ok('Pele da Danacao: vantagem em CAR',aj('car')==[['Pele da Danação'],[]] and aj('sab')==[[],[]],aj('car'))
    nova('academico',14,'2014','');r=aj('des');ok('Defesas Calculadas: + INT',len(r[1])==1 and r[1][0][1]=='Defesas Calculadas' and int(r[1][0][0])==J(P,"calcula(fichas.fA).m.int"),r)
    # Mistico
    m(4,saves={'int':1,'sab':1});a=J(P,"calcula(fichas.fA).sv");usa('forcamente','con');b=J(P,"calcula(fichas.fA).sv");ok('Forca da Mente: SAB vira CON',a['sab']-b['sab']==2 and b['con']-a['con']==2,[a,b])
    m(10);E(P,"mudaFicha(f=>{f.pv.atual=30})");W(400);a=J(P,"calcula(fichas.fA).pv");usa('consomepsi');marca('tO');psi('Rajada Psiônica',5);ok('Consumo: 5 PV e 5 do maximo, nenhum psi',F_('pv')['atual']==25 and J(P,"calcula(fichas.fA).pv")==a-5 and gasto()==0 and not F_('consomePsi'),[F_('pv'),a,gasto(),aviso()])
    ok('  uma vez',J(P,"usosQueSobram(fichas.fA,recursoPorNome(fichas.fA,['Consumo de Energia']))")==0)
    m(11);marca('tO');usa('maestriapsi');ok('Maestria: 9 pontos e a acao',(F_('psiMaestria') or {}).get('pontos')==9 and ecoP('ac')==1,[F_('psiMaestria'),aviso()]);psi('Rajada Psiônica',5);psi('Rajada Psiônica',4);ok('  duas disciplinas sem outra acao nem psi',(F_('psiMaestria') or {}).get('pontos')==0 and gasto()==0,[F_('psiMaestria'),gasto(),aviso()])
    J(P,"(fichas.fA.psiMaestria={pontos:9,turno:'outro'},1)");ok('  acaba com o turno',J(P,"maestriaAberta(fichas.fA)")==0)
    # Pirata
    nova('pirata',15,'2014','',armas=[ESP]);marca('tO');usa('mestreesgrima','0');ok('Mestre da Esgrima: so depois da reacao','Adepto' in aviso(),aviso());E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:1})");W(500);a=hpm();dado(19);usa('mestreesgrima','0');W(900);dado(0);ok('  contra-ataque','Mestre da Esgrima' in P.locator('body').inner_text(),[a,hpm(),aviso()])
    usa('seguirinimigo');
    # Marca da Morte
    nova('espadachim',20,'2014','',espiritos=999);ok('Marca da Morte: 1000 espiritos',not tem_('marcamorte'));nova('espadachim',20,'2014','',espiritos=1000);marca('tG');usa('marcamorte');s_=svs();ok('  CON 15 ou incapacitada',len(s_)==1 and s_[0]['at']=='con' and s_[0]['cd']==15 and s_[0]['cond']==['incapacitado'],s_)
    # Lamina Eterna
    nova('eterna',10,'2014','',armas=[ESP]);usa('ataqueguiado');ok('Ataque Guiado: acao bonus',F_('golpeGuiado')==1 and ecoP('bo')==1)
    r=J(P,"(()=>{const g=x=>{const p={alvos:['tO'],atq:{tO:{}},fl:x};golpeGuiado(p);return p.fl};return [g('ms'),g(''),g('')]})()");ok('  um acerto de arma, nao de magia',r==['ms','!*',''],r)
    marca('tO');a=hpm();dado(19);usa('ilhatemporal','0');W(900);dado(0);ok('Ilha Temporal: reacao e dano',ecoP('re')==1 and hpm()<a and ecoP('ac')==0,[a,hpm(),ecoP('re'),aviso()])
    # Fenix de Jade
    nova('fenix',9,'2014','');usa('golpeacelerado');r=J(P,"[tempoComGolpeAcelerado(fichas.fA,'ac'),tempoComGolpeAcelerado(fichas.fA,'re')]");ok('Golpe Acelerado: acao vira bonus',r==['bo','re'],r);E(P,"gastaGolpeAcelerado(fichas.fA,'ac')");W(500);ok('  uma magia so',not F_('magiaAcelerada'))
    # Garra Sangrenta
    AD={'nome':'Adaga','base':'Adaga','dado':'1d4','tipo':'perfurante','flag':'f','props':['leve'],'attr':'auto','prof':True,'ativa':True}
    q=lambda n:(nova('garra',n,'2014','',armas=[AD,{**AD,'nome':'Adaga 2'}]),J(P,"(ataquesPorAcao(fichas.fA).bo.find(x=>x.n==='Segunda arma leve')||{}).q"))[1]
    r=[q(1),q(2)];ok('Duas Armas Superior: dois ataques',r==[1,2],r)
    # Rubi
    r=[(nova('rubi',n,'2014',''),J(P,"!!calcula({...fichas.fA,defesa:[{id:'d1',n:'Placas',t:'armadura',k:'placas'}],defArm:'d1'}).furtDes"))[1] for n in (2,3)];ok('Armadura Discreta',r==[True,False],r)
    # Academico
    nova('academico',18,'2014','');usa('execrelampago');ok('Execucao Relampago: so sem reacao','ainda' in aviso(),aviso());E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:1})");W(500);usa('execrelampago');ok('  devolve a reacao',ecoP('re')==0 and len(ef('tA','Execução Relâmpago'))==1);E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:1})");W(500);usa('execrelampago');ok('  uma por rodada','rodada' in aviso() and ecoP('re')==1,aviso())
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
