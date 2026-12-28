"""Poderes pequenos: Tiro Astuto, Intensidade Inigualavel, Infusao de Luz e outros (mod/ficha/258). Uso: python testes/poderes_pequenos.py"""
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
    # ---- imunidade
    d=lambda tp,t_,l:J(P,"danoDepoisDasDefesas([{tp:'%s',t:['fogo','perfurante'],on:true,n:''}],'%s',%d).v"%(tp,t_,l))
    ok('imunidade: normal, vencida e virando resistencia',[d('imu','fogo',10),d('imu','fogo;!*',10),d('imu','fogo;!*,imu',10),d('imu','fogo;!*,imu2',10),d('res','fogo;!*,imu2',10)]==[0,0,10,5,10],[d('imu','fogo',10),d('imu','fogo;!*',10),d('imu','fogo;!*,imu',10),d('imu','fogo;!*,imu2',10),d('res','fogo;!*,imu2',10)])
    MG['guerreiro']=MG['paladino']=MG['xama']=[]
    r=J(P,"[tiposIgnoradosNoTexto('O dano das suas armas de fogo ignora resistências e imunidades.',{w:{nome:'Pistola',base:'Pistola'}}),tiposIgnoradosNoTexto('O dano das suas armas de fogo ignora resistências e imunidades.',{w:{nome:'Espada'}}),tiposIgnoradosNoTexto('Seus ataques ignoram resistência a frio.',{w:{nome:'Espada'}})]");ok('Tiro Astuto: so arma de fogo',sorted(r[0])==['*','imu'] and r[1]==[] and r[2]==['frio'],r)
    # ---- Cavaleiro do Dragao
    nova('cavdragao',7,'2014','cd_matador',elemDragao='fogo');marca('tG');usa('sopromeu');s_=svs();ok('Expulsao Draconica: acao, DES',len(s_)==1 and s_[0]['at']=='des' and ecoP('ac')==1 and not s_[0]['dano'].get('ig'),[s_,aviso()])
    nova('cavdragao',10,'2014','cd_matador',elemDragao='fogo');marca('tG');usa('soprodragao');s_=svs();ok('  no 10o, fura a imunidade',len(s_)==1 and s_[0]['dano'].get('ig')=='!*,imu2',s_)
    # ---- Infusao de Luz
    nova('paladino',15,'2024','ww24_sagrado',res={'maos':40});E(P,"MAPA.dnPend={alvos:['tG'],v:12,tipo:'radiante;ms',de:'x'};act.aplicadano({dataset:{v:'tG'}})");W(900);ok('Infusao de Luz: devolve o dano',F_('res')['maos']==28,F_('res'))
    E(P,"MAPA.dnPend={alvos:['tG'],v:12,tipo:'radiante',de:'arma'};act.aplicadano({dataset:{v:'tG'}})");W(700);ok('  so com magia',F_('res')['maos']==28,F_('res'))
    E(P,"MAPA.dnPend={alvos:['tG'],v:10,tipo:'radiante=4+fogo=6;ms',de:'x'};act.aplicadano({dataset:{v:'tG'}})");W(700);ok('  so a parte radiante',F_('res')['maos']==24,F_('res'))
    usa('infusaoluz','50');ok('  a mao, ate encher',F_('res')['maos'] in (0,None) if 'maos' in F_('res') else True,F_('res'))
    nova('paladino',14,'2024','ww24_sagrado',res={'maos':40});E(P,"MAPA.dnPend={alvos:['tG'],v:12,tipo:'radiante;ms',de:'x'};act.aplicadano({dataset:{v:'tG'}})");W(700);ok('  so no 15o',F_('res')['maos']==40)
    # ---- Poder sem Limites
    nova('espadachim',18,'2014','ee2_elemental',elemEspirito='fogo',armas=[ESP]);usa('semlimites');ok('Poder sem Limites: guardado',F_('semLimites')==1)
    r=J(P,"(()=>{const p={alvos:['tO'],atq:{tO:{s:'tA',t:20,ca:12}},expr:'1d8+3d6',partes:[['1d8','cortante'],['3d6','fogo']],tipo:'cortante',label:'x'};rolaDanoNosAlvos(p);return [MAPA.dnPend.tipo,p.fl]})()");ok('  3d6 de fogo = 18',r and 'fogo=18' in r[0],r);W(500);ok('  e acaba',not F_('semLimites'))
    # ---- Transmutacao Fortalecida
    nova('mago',6,'2024','au24_transmutador24');usa('transmutamais');r=lambda n,m='slot':J(P,"(()=>{const f=clone(fichas.fA);return circuloDaTransmutacao({ficha:f,modo:'%s',d:MAGIAS_DND.porNome['%s'],lv:2})})()"%(m,n));ok('Transmutacao Fortalecida: +1 circulo',[r('alterar-se'),r('orbe cromático'),r('alterar-se','free')]==[3,2,2],[r('alterar-se'),r('orbe cromático'),r('alterar-se','free')])
    # ---- Constituicao Sombria
    nova('guerreiro',15,'2024','dd24_pesar');usa('consombria');usa('consombria');ok('Constituicao Sombria: CD 15, 20, 25',J(P,"cdDaConstituicaoSombria(fichas.fA)")==25 and 'CD 20' in P.locator('body').inner_text(),aviso());a=J(P,"(()=>{const f=clone(fichas.fA);descansoDosOficiais(f);return cdDaConstituicaoSombria(f)})()");ok('  volta a 15 no descanso',a==15,a)
    # ---- Monge Cambaleante
    nova('monge',11,'2024','ww24_cervejas');usa('cambaleante');ok('Cambaleante: pede outra acao bonus','ação bônus' in aviso() and ecoP('esq')==0,aviso());E(P,"gravaEconomia(MAPA.toks.get('tA'),{bo:1})");W(500);usa('cambaleante');ok('  esquiva por 1 foco',ecoP('esq')==1 and F_('res').get('foco')==1,[ecoP('esq'),F_('res')])
    # ---- Palavras Ecoadas
    nova('xama',14,'2014','xm_perdao');marca();usa('palavraseco');ok('Palavras Ecoadas: pede aliados','aliados' in aviso(),aviso())
    # ---- Avatar da Velocidade
    nova('mistico',14,'2014','mi_avatar');ok('Avatar da Velocidade: nao vale para ele mesmo',E(P,"caRapida(MAPA.toks.get('tA'),'dash')")=='ac')
    r=J(P,"(()=>{const a=MAPA.toks.get('tA'),b={...a,id:'tZ',x:a.x+70};return [avatarDaVelocidadePerto(b),avatarDaVelocidadePerto({...b,x:a.x+70*8})]})()");ok('  aliado a 9 m, sim; longe, nao',r==[True,False],r)
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
