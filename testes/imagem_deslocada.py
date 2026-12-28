"""Imagem deslocada automatica (mod/mesa/238) e os tres itens do Arcana Unleashed conferidos com o livro. Uso: python testes/imagem_deslocada.py"""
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
    D="vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA'),null,{t:'cac',n:1.5}).d"
    des=lambda n,g=G:n in J(g,D)
    apagada=lambda g=G:J(g,"efeitosDoToken(MAPA.toks.get('tA')).some(e=>e.n===IMAGEM_APAGADA)")
    pv=lambda:J(P,"fichas.fA.pv.atual")
    def vez(ent): E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,vez:'%s'}})"%ent);W(500)
    def dano(n,tipo='cortante'): E(G,"danoAplica('tA',%d,'%s','Orc')"%(n,tipo));W(900)
    CAPA='Capa do Deslocamento'
    J(P,"(fichas.fA.pv={atual:60,temp:0},salvaFicha(fichas.fA),1)")
    tem('capa_deslocamento')
    ok('sem botao: a capa nao tem poder para tocar',J(P,"poderesDosItens(fichas.fA).length")==0)
    ok('vestida e sintonizada: ataque contra com desvantagem, na tela do mestre',espera(lambda:des(CAPA)),J(G,D));ok('e na do jogador',des(CAPA,P))
    J(P,"(fichas.fA.itens[0].sint=false,salvaFicha(fichas.fA),1)");ok('sem sintonia nao vale',espera(lambda:not des(CAPA)));J(P,"(fichas.fA.itens[0].sint=true,salvaFicha(fichas.fA),1)");espera(lambda:des(CAPA))
    ok('nao atrapalha ataque contra outro',CAPA not in J(G,"vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tG'),null,{t:'cac',n:1.5}).d"))
    a=pv();dano(5);ok('o dano entrou',pv()<a,(a,pv()));ok('sofreu dano: apaga',espera(apagada) and not des(CAPA),J(G,D))
    dano(3);ok('outro dano nao repete o efeito',J(G,"efeitosDoToken(MAPA.toks.get('tA')).filter(e=>e.n===IMAGEM_APAGADA).length")==1)
    for _ in range(4):
        E(G,'iniciativaAvanca(1);1');W(500)
        if J(G,"objetoDaIniciativa().dados.vez")=='ie-S-ana': break
    ok('volta no comeco do turno de quem usa',espera(lambda:not apagada() and des(CAPA)),J(G,"[objetoDaIniciativa().dados,MAPA.toks.get('tA').dados.efs]"))
    J(P,"(fichas.fA.pv.temp=10,salvaFicha(fichas.fA),1)");W(300);dano(4);ok('dano que so tirou PV temporario tambem apaga',espera(apagada));E(G,"tiraEfeitoPeloNome(MAPA.toks.get('tA'),IMAGEM_APAGADA)");espera(lambda:not apagada())
    E(G,"danoAplica('tA',4,'','Curar',true)");W(700);ok('cura nao apaga',not apagada())
    cond=lambda *c:(E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:%s})"%json.dumps(list(c))),W(500))
    cond('agarrado');ok('deslocamento 0 (agarrado): nao funciona',not des(CAPA),J(G,"deslocamentoDe(MAPA.toks.get('tA'))"));cond()
    ok('solto: funciona de novo',espera(lambda:des(CAPA)))
    cond('incapacitado');ok('2024: incapacitado ainda vale',des(CAPA),J(G,D));J(P,"(fichas.fA.sis='2014',salvaFicha(fichas.fA),1)");ok('2014: incapacitado apaga',espera(lambda:not des(CAPA)));cond();J(P,"(fichas.fA.sis='2024',salvaFicha(fichas.fA),1)")
    ok('a ficha explica o efeito',J(P,"calcula(fichas.fA).auto.some(x=>/Capa do Deslocamento.*desvantagem/.test(x))"),J(P,"calcula(fichas.fA).auto"))
    # Imitador (SW5e): a imagem volta depois de um minuto
    r=J(P,"(()=>{const g=ESC.G.filter(g=>JSON.stringify(g,(k,v)=>v instanceof RegExp?String(v):v).includes('mimicker'))[0];if(!g)return null;Object.assign(fichas.fA,{mundo:'sw5e',classes:[{c:g.cls,n:9,sk:'gadgeteer_engineering'}],itens:[],esc:{[g.id]:['mimicker']}});salvaFicha(fichas.fA);return [g.id,swVezesEscolhida(fichas.fA,'mimicker'),fonteDaImagemDeslocada(MAPA.toks.get('tA'))]})()")
    ok('Imitador do SW5e tambem protege',bool(r) and r[1]==1 and espera(lambda:des('Imitador')),(r,J(G,D)))
    dano(4);ok('e se apaga por um minuto',espera(apagada) and J(G,"efeitosDoToken(MAPA.toks.get('tA')).find(e=>e.n===IMAGEM_APAGADA).rest")==10,J(G,"efeitosDoToken(MAPA.toks.get('tA'))"))
    J(P,"(Object.assign(fichas.fA,{classes:[{c:'guerreiro',n:9}],esc:{}}),delete fichas.fA.mundo,salvaFicha(fichas.fA),1)");E(G,"tiraEfeitoPeloNome(MAPA.toks.get('tA'),IMAGEM_APAGADA)");W(500)
    # Arcana Unleashed conferidos
    X="(f=>{const x=extrasDoAtaque(f,calcula(f),f.armas[0],{a:'for',dmg:'1d8'});return [x.e,x.et]})(fichas.fA)"
    tem('au_lamina_vida');r=J(P,X);ok('Lamina Suga-Vida: 2d4 necrotico',r==[['2d4'],['necrótico']],r)
    E(P,"armaEspecialNoAcerto(fichas.fA.armas[0],MAPA.toks.get('tA'),['tO'])");ok('e o alvo nao recupera PV',espera(lambda:J(G,"efeitosDoToken(MAPA.toks.get('tO')).some(e=>e.scura)")))
    hp=lambda:J(G,"MAPA.toks.get('tO').dados.hp")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:30})");W(300);E(G,"danoAplica('tO',5,'','Curar',true)");W(600);ok('cura no alvo nao entra',hp()==30,hp())
    tem('au_amuleto_sangue');E(P,"MAPA.alvos.clear();MAPA.alvos.add('tO')");c0=J(P,"fichas.fA.itens[0].cg");E(P,"usaPoder(poderesDosItens(fichas.fA)[0].p.id)")
    ok('Amuleto de Sangue: 2d10 entram mesmo passando',espera(lambda:hp()<=28 and hp()>=10),hp())
    ok('e pede CON 15 contra exaustao',espera(lambda:any(x==['con',15,['exausto'],None] for x in J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.at,o.dados.cd,o.dados.cond,o.dados.dano||null])"))),J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados)"))
    ok('gasta uma carga',J(P,"fichas.fA.itens[0].cg")!=c0,c0)
    tem('au_espada_thay');r=J(P,"poderesDosItens(fichas.fA).map(x=>[x.p.n,(x.p.mg||{}).cd||0])");ok('Espada de Thay: tres destruicoes com CD 15',[x[1] for x in r]==[15,15,15,0],r)
    r=J(P,"(()=>{const f=clone(fichas.fA);const a=quedaSegura(f,calcula(f)),b=quedaSegura(f,calcula(f));return [a&&a.hp,b&&b.hp]})()");ok('e fica com 1 PV uma vez por dia',r[0]==1 and r[1]!=1,r)
    ok('sem erros na pagina',errs==[],errs)
print('\n%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
