"""Monge e druida numa luta: Artes Marciais, Desviar Ataques, Forma Selvagem (40-ficha/256 e mod/ficha/256). Uso: python testes/monge_e_druida.py"""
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
    MG={'bruxo':[],'monge':[],'guerreiro':[],'druida':[('Curar Ferimentos',1),('Fogo das Fadas',1)]}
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
        J(P,"(Object.assign(fichas.fA,%s),['golpeForca','forma','armadura','escudo'].forEach(c=>delete fichas.fA[c]),COMBATE.us={},COMBATE.atacou=null,salvaFicha(fichas.fA),1)"%json.dumps({'sis':sis,'classes':[{'c':cl,'n':nv,'sk':sk}],'magias':[{'nome':n,'nv':v,'cls':cl,'prep':True} for n,v in MG[cl]],'slots':{},'pactUsed':0,'conc':'','inv':[],'esc':{},'pacto':'','dmgX':{},'res':{},'armas':[],'skills':{},**k}));W(1100)
    vai=lambda t,x,y:(E(G,"(()=>{const o=MAPA.toks.get('%s');o.x=%d;o.y=%d;gravaMovimento(o)})()"%(t,x,y)),W(600))
    conta=lambda i:J(P,"(c=>[c.hit,c.dmg])(contaDoAtaque(fichas.fA,fichas.fA.armas[%d],calcula(fichas.fA)))"%i)
    lança=lambda i,m='livre',nv=0:(E(P,"conjuraMagia(%d,'%s',%d)"%(i,m,nv)),W(1500))
    conc=lambda:J(P,"conjuradorDeGuerra(fichas.fA,{v:[],d:[]}).v")
    LAN={'nome':'Lança','base':'Lança','dado':'1d6','tipo':'perfurante','flag':'','attr':'auto','ativa':True};ESP={**LAN,'nome':'Espada longa','base':'Espada longa','dado':'1d8'}
    sinc=lambda:(E(P,"sincronizaArmasDosLivros(fichas.fA);1"),W(500))
    arm=lambda:J(P,"fichas.fA.armas.map(a=>(c=>[a.nome,c.hit,c.dmg])(contaDoAtaque(fichas.fA,a,calcula(fichas.fA))))")
    muda=lambda **k:(J(P,"(Object.assign(fichas.fA,%s),salvaFicha(fichas.fA),1)"%json.dumps(k)),W(500))
    ecoT=lambda:J(P,"economiaDe(MAPA.toks.get('tA'))");fA=lambda c:J(P,"fichas.fA."+c)
    # ---- Artes Marciais (DES 16, FOR 10)
    for sis,nv,h_,d in(('2024',5,6,'1d8+3'),('2014',5,6,'1d6+3'),('2024',17,9,'1d12+3'),('2014',17,9,'1d10+3')):
        nova('monge',nv,sis,armas=[LAN,ESP]);sinc();a=arm()
        ok('%s, monge %d: golpe desarmado entra sozinho com DES e o dado certo'%(sis,nv),['Ataque Desarmado',h_,d] in a,a);ok('  a lanca tambem e arma de monge',a[0][1]==h_ and a[0][2]==d,a);ok('  a espada longa nao',a[1][2]=='1d8',a)
    ok('com escudo: perde Artes Marciais',J(P,"[ehArmaDeMonge(fichas.fA,fichas.fA.armas[0]),ehArmaDeMonge({...fichas.fA,escudo:true},fichas.fA.armas[0]),ehArmaDeMonge({...fichas.fA,armadura:'couro'},fichas.fA.armas[0])]")==[True,False,False])
    nova('monge',5,'2024',armas=[{**LAN,'nome':'Punhos','base':'','dado':'1d4'}]);sinc();ok('quem ja anotou o dele fica com o seu, sem repetir',arm()==[['Punhos',6,'1d8+3']],arm())
    nova('guerreiro',5,'2024');sinc();ok('guerreiro sem estilo: nada entra',arm()==[],arm())
    nova('guerreiro',5,'2024',tl=[{'k':'desarmado'}]);sinc();ok('Luta Desarmada: 1d8 de maos livres',[a[2] for a in arm()]==['1d8'],arm());ok('  1d6 com escudo',J(P,"dadoDesarmado({...fichas.fA,escudo:true})")=='1d6');muda(tl=[])
    # ---- Golpes Fortalecidos e Golpes de Ki
    tipo=lambda:J(P,"tipoDeDanoDaArma(fichas.fA,fichas.fA.armas[0])");marcaA=lambda:J(P,"marcaDaArma(fichas.fA,calcula(fichas.fA),fichas.fA.armas[0])")
    nova('monge',6,'2024');sinc();A_(P,'livroacao',v='golpeforca');W(500);ok('Golpes Fortalecidos: energia',tipo()=='energia',tipo());A_(P,'livroacao',v='golpeforca');W(500);ok('  e volta ao normal',tipo()=='concussão',tipo())
    nova('monge',6,'2014');sinc();ok('Golpes de Ki: conta como magico no 6o',marcaA().startswith('m'),marcaA());nova('monge',5,'2014');sinc();ok('  e nao no 5o',not marcaA().startswith('m'),marcaA())
    # ---- Golpe Atordoante
    for sis,q,vezes in(('2024','foco',1),('2014','ki',2)):
        nova('monge',6,sis);marca('tO');A_(P,'atordoar',r=q);W(700);A_(P,'atordoar',r=q);W(700);ok(sis+': Golpe Atordoante %dx no turno'%vezes,fA('res.'+q)==vezes,(fA('res'),aviso()))
    # ---- Desviar Ataques e devolver
    r_=lambda tp,c:J(P,"(()=>{COMBATE.desviou=null;const o=[],f=fichas.fA;reacaoDeCaracteristica(f,calcula(f),3,{c:%s,t:15,s:'tO'},()=>0,'%s',false,16,[{n:f.sis==='2014'?'Defletir Projéteis':'Desviar Ataques',t:'Reação: reduz o dano',l:6}],(op,d,fx)=>o.push(fx(3).v));return [o,COMBATE.desviou]})()"%(c,tp))
    nova('monge',6,'2024');marca('tO');A_(P,'livroacao',v='devolve24');W(500);ok('Devolver o Ataque: so depois de zerar','zerar' in aviso() and not svs(),aviso())
    x=r_('concussao','true');ok('  dano zerado fica anotado',x[0]==[0] and x[1]['tipo']=='concussão' and x[1]['corpo'],x);A_(G,'fechamodal');dado(2,G);A_(P,'livroacao',v='devolve24');W(1500);sid=J(P,"[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='sv').id");A_(P,'svdano',v=sid,ok='1')
    ok('  o alvo faz DES e sofre; gasta 1 Foco',espera(lambda:hpm()<200) and fA('res.foco')==1,(hpm(),fA('res'),aviso()));dado(0,G)
    A_(P,'livroacao',v='devolve24');W(500);ok('  uma devolucao por ataque',fA('res.foco')==1,fA('res'))
    nova('monge',6,'2014');ok('2014: golpe corpo a corpo nao se deflete',r_('cortante','true')[0]==[]);r_('perfurante','false');marca('tK');dado(15);A_(P,'livroacao',v='devolve14');ok('  projetil devolvido a 3 m fere e gasta 1 ki',espera(lambda:hpm('tK')<200) and fA('res.ki')==1,(hpm('tK'),fA('res'),aviso()));dado(0)
    # ---- 18o
    nova('monge',18,'2024');A_(P,'livroacao',v='defesasuperior');W(900);e_=ef('tA','Defesa Superior');ok('Defesa Superior: 3 Focos e resistencia, menos energia',fA('res.foco')==3 and len(e_)==1 and 'veneno' in e_[0]['res'] and 'energia' not in e_[0]['res'],(fA('res'),e_))
    nova('monge',18,'2014');A_(P,'livroacao',v='corpovazio');W(900);ok('Corpo Vazio: 4 ki, acao, invisivel',fA('res.ki')==4 and ecoT().get('ac')==1 and 'invisivel' in J(G,"condicoesDe(MAPA.toks.get('tA'))"),(fA('res'),ecoT()))
    nova('monge',7,'2014');E(G,"pedeCondicoes(['tA'],['amedrontado'],'Susto',{src:'tO',n:10})");W(900);A_(P,'livroacao',v='mentetranquila');W(900);ok('Mente Tranquila tira o medo e gasta a acao','amedrontado' not in J(G,"condicoesDe(MAPA.toks.get('tA'))") and ecoT().get('ac')==1,(J(G,"condicoesDe(MAPA.toks.get('tA'))"),ecoT(),aviso()))
    # ---- Forma Selvagem
    URSO=J(P,"BESTAS.findIndex(b=>b[0]==='Urso Pardo')");LOBO=J(P,"BESTAS.findIndex(b=>b[0]==='Lobo')");AGUIA=J(P,"BESTAS.findIndex(b=>b[0]==='Águia')")
    vira=lambda i:(A_(P,'formaentrar',v=str(i)),W(1200))
    for sis,sk,q in(('2024','lua','bo'),('2024','terra','bo'),('2014','lua','bo'),('2014','terra','ac')):
        nova('druida',8,sis,sk,armas=[LAN]);vira(LOBO);ok('%s %s: virar fera gasta a %s'%(sis,sk,'acao' if q=='ac' else 'acao bonus'),ecoT().get(q)==1 and not ecoT().get('ac' if q=='bo' else 'bo') and fA('res.forma')==1,(ecoT(),fA('res')))
    nova('druida',8,'2024','lua',armas=[LAN]);n0=J(P,"(c=>[c.sv.for,c.sv.sab,c.pv,c.sk.atle])(calcula(fichas.fA))");vira(URSO);n1=J(P,"(c=>[c.sv.for,c.sv.sab,c.pv,c.sk.atle])(calcula(fichas.fA))")
    ok('Urso: FOR 19 na salvaguarda e na pericia; SAB e PV continuam',(n1[0]-n0[0],n1[1]-n0[1],n1[2]-n0[2],n1[3]-n0[3])==(4,0,0,4),(n0,n1))
    ok('  Lua, 8o nivel: 24 PV temporarios e CA 16 (13 + SAB)',fA('pv.temp')==24 and J(P,"calcula(fichas.fA).ca")==16,(fA('pv'),J(P,"calcula(fichas.fA).ca")))
    ok('  anda 12 m e escala 9 m',J(P,"[calcula(fichas.fA).desl,movimentoDe(fichas.fA)]")==[12,{'escal':9}],J(P,"[calcula(fichas.fA).desl,movimentoDe(fichas.fA)]"))
    ok('  ataques do urso na lista, com os numeros dele',arm()[1:]==[['Mordida · Urso Pardo',6,'1d8+4'],['Garras · Urso Pardo',6,'2d6+4']],arm());ok('  Ataques Multiplos: 2',J(P,"ataquesPorAcao(fichas.fA).n")==2)
    painel=J(P,"armasNoPainelHTML(MAPA.toks.get('tA'),fichas.fA,calcula(fichas.fA))");ok('  o painel mostra so os da fera','Urso Pardo' in painel and 'Lança' not in painel)
    marca('tO');A_(P,'atk',v='0');W(600);ok('  a lanca nao ataca na forma','só os ataques da fera' in aviso() and not ecoT().get('ac'),(aviso(),ecoT()))
    dado(15);A_(P,'atk',v='1');W(1300);dado(4);A_(P,'dano');W(500);b_=P.locator('#modalroot button',has_text='Só o dano normal');b_.count() and b_.click();W(1000);dado(0);ok('  a mordida fere e sobra 1 ataque',hpm()<200 and ecoT().get('atq')==1,(hpm(),ecoT()));E(P,"fechaJanela()")
    im=lambda n:J(P,"formaImpedeMagia(fichas.fA,{nome:'%s'})"%n);ok('  Lua de 2024: conjura as do circulo, e so elas',im('Curar Ferimentos')=='' and im('Fogo das Fadas')!='',(im('Curar Ferimentos'),im('Fogo das Fadas')));A_(P,'cast',v='1');W(400);ok('  a ficha avisa','não conjura' in aviso(),aviso())
    A_(P,'formasair');W(500);ok('  sair tambem e acao bonus (ja gasta)',bool(fA('forma')) and 'bônus' in tx().lower(),tx()[:120]);E(P,"fechaJanela()");eco();A_(P,'formasair');W(1000);ok('  voltou: so a lanca na lista',not fA('forma') and len(arm())==1 and ecoT().get('bo')==1,(arm(),ecoT()));ok('  e os numeros de antes',J(P,"(c=>[c.sv.for,c.sv.sab,c.pv,c.sk.atle])(calcula(fichas.fA))")==n0)
    nova('druida',18,'2014','lua');vira(URSO);ok('Magias da Fera (18o): conjura transformado',im('Fogo das Fadas')=='')
    nova('druida',8,'2014','lua');vira(AGUIA);ok('2014: na aguia nada se conjura; voa 18 m',im('Curar Ferimentos')!='' and J(P,"movimentoDe(fichas.fA).voo")==18,J(P,"movimentoDe(fichas.fA)"))
    eco();vira(LOBO);ok('  trocar de fera na luta gasta outro uso',fA('res.forma')==2,fA('res'));marca('tO');dado(15);dado(2,G);i_=J(P,"fichas.fA.armas.findIndex(a=>a.fera!==undefined)");A_(P,'atk',v=str(i_));ok('  mordida do lobo derruba quem falha em FOR',espera(lambda:'caido' in J(G,"condicoesDe(MAPA.toks.get('tO'))")),(svs(),aviso()));dado(0);dado(0,G);E(P,"fechaJanela()")
    nova('druida',8,'2024','lua');vira(LOBO);E(G,"pedeCondicoes(['tA'],['atordoado'],'Pancada',{src:'tO',n:1})");ok('2024: atordoado perde a forma',espera(lambda:not fA('forma')),fA('forma'))
    # ---- magias do druida: ataque magico corpo a corpo com inimigo colado, alcances e Esquentar Metal
    nova('druida',7,'2024','terra',magias=[{'nome':n,'nv':v,'cls':'druida','prep':True} for n,v in[('Chicote de Espinhos',0),('Esquentar Metal',2)]])
    alc=lambda n,sis='2024':J(P,"alcanceMagia(magiaDoCatalogo({...fichas.fA,sis:'%s'},'%s'))"%(sis,n))
    ok('Chicote de Espinhos: corpo a corpo, 9 m',alc('Chicote de Espinhos')=={'t':'cac','n':9},alc('Chicote de Espinhos'));ok('Produzir Chamas: 18 m, e 9 m em 2014',alc('Produzir Chamas')['r'][0]==18 and alc('Produzir Chamas','2014')['r'][0]==9,(alc('Produzir Chamas'),alc('Produzir Chamas','2014')))
    ok('Toque Vampirico, Lamina Flamejante e Selvageria Primal: a 1,5 m',[alc(n)['t'] for n in('Toque Vampírico','Lâmina Flamejante','Selvageria Primal')]==['cac']*3);ok('Toque Arrepiante e Raio de Fogo seguem como eram',alc('Raio de Fogo')['t']=='dist',alc('Raio de Fogo'))
    marca('tO');dado(10);E(P,"conjuraMagia(0,'livre',0)");W(1300);ok('  o chicote nao tem desvantagem com inimigo colado','desvantagem' not in toast() and 'ACERTOU' in toast(),toast());E(P,"fechaJanela()")
    dado(2,G);marca('tO');E(P,"conjuraMagia(1,'slot',2)");ok('Esquentar Metal: queima e quem falha em CON ataca com desvantagem',espera(lambda:hpm()<200 and any(e.get('aa')==-1 for e in J(G,"efeitosDoToken(MAPA.toks.get('tO'))"))),(hpm(),svs(),J(G,"efeitosDoToken(MAPA.toks.get('tO'))")));dado(0);dado(0,G)
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
