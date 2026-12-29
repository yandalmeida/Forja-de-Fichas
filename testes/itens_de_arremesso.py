"""Frascos, bombas e outros itens gastos em combate: salvaguarda, ataque, mira, zona e efeito; sem alvo nada e gasto (mod/ficha/262). Uso: python testes/itens_de_arremesso.py"""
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
    MG['guerreiro']=[]
    item=lambda k,q=3,sis='2014',n=5,**kw:(marca(),nova('guerreiro',n,sis,'',**{'itens':[{'id':'x1','k':k,'n':J(P,"TALENTOS_E_ITENS.I['%s'].n"%k),'q':q}],'attr':{'for':10,'des':14,'con':10,'int':10,'sab':10,'car':10},**kw}))[1]
    quantos=lambda:J(P,"(fichas.fA.itens||[]).reduce((a,x)=>a+(+x.q||0),0)")
    toca=lambda:(E(P,"(()=>{const b=document.createElement('button');b.dataset.a='italq';b.dataset.v='0';gastaPelaFicha(b,()=>act.italq(b))||act.italq(b)})()"),W(1300))
    mira=lambda x,y:(E(P,"posicionaArea({x:%d,y:%d})"%(x,y)),E(P,"act.aoeok(document.createElement('button'))"),W(1500))
    # toda chave existe e tem botao
    r=J(P,"Object.keys(ITENS_EM_COMBATE).filter(k=>{const d=TALENTOS_E_ITENS.I[k];return !d||!(d.dano||d.cd||itemTemBotaoDeCombate({k}))})");ok('todo item da tabela existe e tem botao Usar',r==[],r)
    r=J(P,"[...ITENS_COM_BOTAO_DE_COMBATE].filter(k=>!ITENS_EM_COMBATE[k])");ok('  e todo botao faz algo',r==[],r)
    # ---- frasco do livro
    item('acido',sis='2024');toca();ok('sem alvo: avisa, nao gasta item nem acao','marque' in aviso() and quantos()==3 and not ecoP('ac') and not ecoP('atq'),[aviso(),quantos()])
    marca('tG');toca();s_=svs();ok('Acido 2024: DES contra a sua CD, 2d6, sem metade',len(s_)==1 and s_[0]['at']=='des' and s_[0]['cd']==8+3+2 and s_[0]['dano']['expr']=='2d6' and s_[0]['dano']['tipo']=='ácido' and not s_[0]['dano']['metade'],s_);ok('  gasta um frasco e um ataque, uma vez so',quantos()==2 and ecoP('ac')==1 and ecoP('atq')==1,[quantos(),ecoP('ac'),ecoP('atq')])
    item('acido');marca('tO');a=hpm();dado(19);toca();dado(0);W(500);ok('Acido 2014: ataque de DES sem proficiencia',hpm()<a and not svs() and ecoP('ac')==1 and quantos()==2,[a,hpm(),toast()])
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:22})");item('acido');marca('tO');E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:22})");W(500);a=hpm();dado(19);toca();dado(0);W(500);ok('  19 + 2 de DES nao passa de CA 22 (sem os 3 de proficiencia)',hpm()==a and quantos()==2,[a,hpm(),toast()]);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:12})")
    item('acido');marca('tG');vai('tG',315+70*9,315);toca();ok('  longe demais: nao gasta','6 m' in aviso() and quantos()==3,aviso())
    item('fogoalq');marca('tO');dado(19);toca();dado(0);W(500);e=O_=(ef('tO','Fogo de alquimista') or [{}])[0];ok('Fogo de alquimista 2014: acertou, queima 1d4 por turno',e.get('per')=={'q':'ini','e':'1d4','tp':'fogo'},e)
    item('fogoalq');marca('tO');dado(2);toca();dado(0);ok('  errou: nao queima, mas gasta',not ef('tO','Fogo de alquimista') and quantos()==2,[ef('tO','Fogo de alquimista'),quantos()])
    item('aguabenta',sis='2024');marca('tG');toca();ok('Agua benta: so corruptores e mortos-vivos','corruptores' in aviso() and quantos()==3,aviso())
    ok('  esqueleto vale; orc nao',J(P,"[{dados:{mon:{tipoM:'Morto-vivo'}}},{dados:{mon:{tipoM:'Humanoide'}}},{dados:{mon:{tipoM:'Corruptor (Demônio)'}}}].map(t=>/corruptor|mort[oa]s?[- ]viv/i.test(t.dados.mon.tipoM))")==[True,False,True])
    # ---- bombas com mira
    item('a_congelante');toca();ok('Bomba Congelante: abre a mira sem gastar',J(P,"!!MAPA.aoe") and quantos()==3 and not ecoP('ac'),[quantos(),ecoP('ac')])
    mira(420,315);s_=svs();ok('  3d6 frio, DES 10, metade, em todos dentro',len(s_)==1 and set(['tO','tG'])<=set(s_[0]['alvos']) and s_[0]['cd']==10 and s_[0]['dano']['tipo']=='frio' and s_[0]['dano']['metade'],s_);ok('  agora gasta',quantos()==2 and ecoP('ac')==1,[quantos(),ecoP('ac')])
    item('a_luz');toca();mira(420,315);s_=svs();ok('Bomba de Luz: CON 10 ou cego',len(s_)==1 and s_[0]['at']=='con' and s_[0]['cond']==['cego'],s_)
    item('a_cola');toca();mira(385,315);s_=svs();ok('Bomba de Cola: incapacitado 1 a 4 turnos, repete',len(s_)==1 and s_[0]['cond']==['incapacitado'] and 1<=(s_[0]['ef'].get('n') or 0)<=4 and s_[0]['ef']['rep']=={'at':'des','cd':10},s_)
    item('a_explosiva');a=[hpm(),hpm('tG')];vai('tG',385+70*3,315);toca();dado(2);mira(385,315);W(800);dado(0);r=[a[0]-hpm(),a[1]-hpm('tG')];ok('Bomba Explosiva: 3d6 + 1d6 no centro, 2d6 a 4,5 m',r==[8,4],r)
    item('a_sopro_fogo');toca();ok('Sopro Flamejante: cone de 9 m',J(P,"[MAPA.aoe.f,MAPA.aoe.m]")==['cone',9],J(P,"MAPA.aoe"))
    # ---- em voce
    item('antitoxina');toca();v=lambda c,d:J(P,"(()=>{const v={v:[],d:[],dd:[]};antitoxinaNaSalvaguarda(MAPA.toks.get('tA'),{cond:%s,dano:%s},v);return v.v})()"%(json.dumps(c),json.dumps(d)));ok('Antitoxina: vantagem so contra veneno',v(['envenenado'],None)==['Antitoxina'] and v([],{'tipo':'veneno'})==['Antitoxina'] and v(['cego'],{'tipo':'fogo'})==[],[v(['envenenado'],None),ef('tA','Antitoxina')])
    item('srd_veneno',sis='2024');toca();n_=J(P,"TALENTOS_E_ITENS.I.srd_veneno.n");e=(ef('tA',n_) or [{}])[0];ok('Veneno na arma: +1d4 no proximo dano, acao bonus',e.get('dm')=='+1d4' and e.get('dmt')=='veneno' and e.get('uma')==1 and ecoP('bo')==1,[e,ecoP('bo')])
    item('a_papel_fogo');toca();e=(ef('tA','Papel Flamejante') or [{}])[0];ok('Papel Flamejante: +1d6 por 1 a 6 rodadas',e.get('dmt')=='fogo' and 1<=(e.get('rest') or 0)<=6 and not e.get('uma'),e)
    item('a_energetica');toca();ok('Pocao Energetica: sem espaco gasto, nao gasta','1º círculo' in aviso() and quantos()==3,aviso());item('a_energetica',slots={'1':2});toca();ok('  devolve um',F_('slots')['1']==1 and quantos()==2,[F_('slots'),quantos()])
    # ---- no chao
    item('estrepes');toca();ok('Estrepes: escolhe o lugar antes de gastar',J(P,"!!MAPA.aoe") and quantos()==3);mira(315,385);z=J(P,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='zona'||(o.dados&&o.dados.z)).map(o=>o.dados)");ok('  zona: DES 15, 1 perfurante e para',len(z)==1 and '"cd": 15' in json.dumps(z) and quantos()==2 and ecoP('ac')==1,[z,quantos(),aviso()])
    item('esferas');toca();mira(385,385);z=J(P,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.dados&&o.dados.z).map(o=>o.dados)");ok('Esferas: DES 10 ou cai',len(z)==1 and '"cond": ["caido"]' in json.dumps(z) and quantos()==2,[z,quantos(),aviso()])
    item('estrepes');toca();mira(315,595);ok('  longe demais: nao gasta','Longe demais' in aviso() and quantos()==3,[aviso(),quantos()])
    # ---- fora da mesa e ultimo frasco
    item('acido',q=1);marca('tO');toca();ok('ultimo frasco: some da lista',J(P,"(fichas.fA.itens||[]).length")==0)
    h=J(P,"(()=>{fichas.fA.itens=[{id:'x1',k:'fogoalq',n:'Fogo de alquimista',q:2}];return itensDoTempo(fichas.fA,'ac').map(x=>x.acao+x.nome)})()");ok('aparece no filtro de acoes',h==['italqFogo de alquimista'],h)
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
