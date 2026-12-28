"""Itens do Arcana Unleashed conferidos com o livro: numeros fixados e poderes agindo na mesa. Uso: python testes/itens_do_arcana.py"""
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
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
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
    I=lambda k:J(P,"TALENTOS_E_ITENS.I['m_au_%s']||null"%k)
    def sv(k): return [(x['sv']['at'],x['sv']['cd'],x['sv'].get('dano'),x['sv'].get('cond'),x.get('cg'),x.get('max')) for x in (I(k) or {}).get('pw') or [] if x.get('ef')=='sv']
    ok('Cajado Esmagador: CON 17, 10d8, 1x por dia',sv('cajado_cranios_esmagador')==[('con',17,'10d8',['caido'],None,1)],sv('cajado_cranios_esmagador'))
    ok('Bastao Sonifero: CON 17 ou inconsciente',sv('bastao_sono')==[('con',17,None,['inconsciente'],None,1)],sv('bastao_sono'))
    ok('Fole: 1 carga num alvo, 3 no cone',sv('fole')==[('con',15,None,['incapacitado'],1,None),('con',15,None,['incapacitado'],3,None)],sv('fole'))
    ok('Varinha dos Dentes: 1d8 por carga, ate 3',[(x[2],x[4]) for x in sv('varinha_dentes')]==[('1d8',1),('2d8',2),('3d8',3)],sv('varinha_dentes'))
    ok('Dissuasor: SAB 15 e FOR 15',[x[:2] for x in sv('dissuasor')]==[('sab',15),('for',15)],sv('dissuasor'))
    ok('Cajado de Diamante: atordoa com CON 17 por 2 cargas',sv('cajado_diamante')==[('con',17,None,['atordoado'],2,None)],sv('cajado_diamante'))
    ok('as tres adagas pedem sintonia',all(I(k).get('sint') for k in('adaga_tres','adaga_dez','adaga_muitas')))
    ok('nenhum poder antigo sobrou',[k for k in('fole','varinha_dentes','bastao_flor') if any(x.get('ef')=='cura' or (x.get('sv') or {}).get('dano') in('3d8','2d6') and k!='varinha_dentes' for x in I(k)['pw'])]==[])
    ens=J(P,"[\"Martialist's Quarterstaff\",\"Magewright's Gloves\",\"Masquerader's Brooch\",\"Traveler's Pearl\",'Necklace of the Beastly Familiar (Giant Octopus)','(Giant Scorpion)','(Hippopotamus)','(Tyrannosaurus Rex)'].filter(n=>!itensDaLoja().some(x=>(x.en||'').includes(n)))")
    ok('os 8 que faltavam estao na loja, com o nome em ingles',ens==[],ens)
    J(P,"(fichas.fA.pv={atual:60,temp:0},salvaFicha(fichas.fA),1)")
    tem('au_cajado_egide');ok('Egide: +3 e resistencia a necrotico',espera(lambda:'necrótico' in J(G,"JSON.stringify(defesasDoToken(MAPA.toks.get('tA')))").lower()) and J(P,"fichas.fA.armas[0].bonus")==3,J(G,"defesasDoToken(MAPA.toks.get('tA'))"))
    E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)");ok('aura: resiste a frio e psiquico por 1 hora',espera(lambda:all(x in J(G,"JSON.stringify(defesasDoToken(MAPA.toks.get('tA')))").lower() for x in('frio','psíquico'))),J(G,"MAPA.toks.get('tA').dados.efs"))
    tem('au_arma_ondas_ascendente');ok('Ondas Ascendente: voa 9 m',J(P,"movimentoDe(fichas.fA,calcula(fichas.fA)).voo")==9,J(P,"movimentoDe(fichas.fA,calcula(fichas.fA))"))
    ped=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.at,o.dados.cd,o.dados.cond,(o.dados.dano||{}).expr||null])")
    tem('au_varinha_dentes');E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO')");c0=J(P,"fichas.fA.itens[0].cg");E(P,"usaPoder(poderesDosItens(fichas.fA)[2].p.id)");W(900);E(P,"act.aoeok({disabled:false,dataset:{}})");W(900);
    ok('tres cargas: DES 15, 3d8 e envenenado',espera(lambda:['des',15,['envenenado'],'3d8'] in ped()),ped());ok('gasta as tres',J(P,"fichas.fA.itens[0].cg")==c0-3,(c0,J(P,"fichas.fA.itens[0].cg")))
    tem('au_bordao_marcial');E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO');usaPoder(poderesDosItens(fichas.fA)[2].p.id)");ok('Bordao do Marcialista: FOR 13 ou cai',espera(lambda:['for',13,['caido'],None] in ped()),ped())
    # segunda leva: idolos, varinhas, bola, incensario...
    mgs=lambda k:[(x['n'],x['mg']['nv'],x['mg'].get('cd'),x.get('cg')) for x in (I(k) or {}).get('pw') or [] if x.get('ef')=='magia']
    ok('Incensario: cinco magias com CD 18',mgs('incensario')==[('Bênção',1,18,1),('Dissipar Magia',3,18,3),('Remover Maldição',3,18,3),('Banimento',4,18,4),('Círculo de Poder',5,18,5)],mgs('incensario'))
    ok('Cajado dos Perdidos: Labirinto e Teletransporte',[x[0] for x in mgs('cajado_perdidos')]==['Labirinto','Teletransporte'],mgs('cajado_perdidos'))
    ok('Varinha do Sono: Sono CD 15 e Cochilo por 3',mgs('varinha_sono')==[('Sono',1,15,1),('Cochilo',3,None,3)],mgs('varinha_sono'))
    ok('Agulha: SAB 15, nao CAR',sv('agulha_nomeador')[0][:2]==('sab',15),sv('agulha_nomeador'));ok('Destruidor: quatro tamanhos de lugar',[(x[1],x[2]) for x in sv('bola_oficina')]==[(18,'6d6+5'),(17,'4d6+4'),(15,'2d6+2'),(14,'1d6+1')],sv('bola_oficina'))
    tem();ca=J(P,"calcula(fichas.fA).ca");tem('au_idolo_oxidado');ok('Idolo Escurecido: +1 na CA',J(P,"calcula(fichas.fA).ca")==ca+1,(ca,J(P,"calcula(fichas.fA).ca")))
    tem('au_bracelete_ancora');r=J(P,"afiadorDeMente(fichas.fA,{concentracao:1})");ok('Bracelete-Ancora: mantem a concentracao',bool(r) and r['passa']==1,r)
    tem('au_municao_provoca');E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO');usaPoder(poderesDosItens(fichas.fA)[0].p.id)");ok('Municao Provocadora: CAR 13 ou sem reacao',espera(lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].some(o=>o.tipo==='sv'&&o.dados.at==='car'&&o.dados.cd===13&&o.dados.ef&&o.dados.ef.sr)")),J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados)"))
    # terceira leva
    ok('Rouxinol: nove magias, CD 18, custos do livro',[(x[0],x[2],x[3]) for x in mgs('rouxinol')]==[('Detectar o Bem e o Mal',18,None),('Falar com Animais',18,None),('Acalmar Emoções',18,1),('Lentidão',18,2),('Compulsão',18,3),('Restauração Maior',18,4),('Bola de Fogo Retardada',18,6),('Rajada Prismática',18,6),('Contramágica',18,None)],mgs('rouxinol'))
    ok('Chaveiro: seis chaves que nao voltam',[(x['max'],x['rest']) for x in I('castela')['pw']]==[(6,'nunca')],I('castela'))
    faltam=J(P,"Object.entries(LIVROS.ITM).filter(([k])=>k.startsWith('au_')).flatMap(([k,v])=>(v.pw||[]).filter(p=>p.ef==='magia'&&!magiaDoCatalogo(fichas.fA,p.n)).map(p=>k+': '+p.n))");ok('toda magia dos itens do livro existe no site',faltam==[],faltam)
    # quem ja tinha o item com o poder antigo guardado na ficha
    J(P,"(()=>{const f=fichas.fA;const velho=(k,n,ef,mais)=>({k,n:k,q:1,eq:true,sint:true,max:0,cg:3,pw:[{id:'v'+k,n,ac:'ac',ef,...mais}]});f.armas=[];f.itens=[velho('m_au_bastao_flor','Flor que cura','cura',{v:'2d4'}),velho('m_au_fole','Sugar o ar','sv',{sv:{at:'con',cd:15,dano:'3d8',tipo:'necrótico'}}),velho('m_capa_deslocamento','Imagem deslocada','mesa',{m:{ac:-1,n:1}})];atualizaDefesas(f);salvaFicha(f);return 1})()")
    r=J(P,"poderesDosItens(fichas.fA).map(o=>o.p.n)");ok('ficha antiga: os poderes errados somem e os do livro entram',not {'Flor que cura','Sugar o ar','Imagem deslocada'}&set(r) and {'Praga de Insetos','Sufocar um alvo','Névoa Mortal'}<=set(r),r)
    ok('sem erros na pagina',errs==[],errs)
print('\n%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
