"""O que acontece sozinho em volta do ataque: aviso que nao cobre o dano, area dos poderes de item (mod/ficha/251) e dano no fim do turno. Uso: python testes/area_dos_itens.py"""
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
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',455,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tK','Kobold',315,455,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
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
    toast=lambda:P.locator('#toast').inner_text()
    marca=lambda *a:(E(P,"MAPA.alvos.clear();%s.forEach(a=>MAPA.alvos.add(a));desenhaMapa()"%json.dumps(list(a))),W(200))
    eco=lambda:(E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})"),W(600))
    dado=lambda n:E(P,"window.__c=window.__c||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(!%d)return window.__c(a);a.fill(%d);return a};0"%(n,max(0,n-1)))
    svs=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.nome,o.dados.alvos.slice().sort()])")
    hp=lambda:J(G,"['tO','tG','tK'].map(t=>MAPA.toks.get(t).dados.hp)")
    # 20 com a Furia do Dragao: o dano nos vizinhos nao cobre o ataque
    tem('furia_dragao_3');J(P,"(fichas.fA.classes=[{c:'guerreiro',n:8}],fichas.fA.armas[0].sopro='radiante',salvaFicha(fichas.fA),1)")
    marca('tO');dado(20);A_(P,'atk',v='0');W(1800)
    ok('20 natural: o vizinho sofre 5',hp()==[60,55,60],hp());ok('e o resultado do ataque continua na tela','20 NATURAL' in toast() and 'Rolar dano' in toast(),toast())
    dado(3);E(P,"act.dano()");W(900);m=P.locator('#modalroot')
    if m.locator('text=Só o dano normal').count(): m.locator('text=Só o dano normal').click();m.locator('button:has-text("Rolar dano")').last.click();W(900)
    ok('o dano do critico rola','Dano' in toast() and '2d8' in toast() and '4d6' in toast(),toast());dado(0);E(P,"fechaJanela()")
    # cone: abre a mira mesmo com um alvo ja marcado, e so gasta ao confirmar
    eco();gasto=lambda:J(P,"Object.values(fichas.fA.res).reduce((a,b)=>a+b,0)");usa=lambda i=0:(E(P,"usaPoder(poderesDosItens(fichas.fA)[%d].p.id)"%i),W(900))
    marca('tO');usa();ok('cone de 9 m: abre a mira',J(P,"[MAPA.aoe.f,MAPA.aoe.m]")==['cone',9],J(P,"!!MAPA.aoe"));ok('sem gastar ainda',gasto()==0,gasto())
    E(P,"act.aoeok({disabled:false,dataset:{}})");ok('confirmou: todos do cone fazem a salvaguarda',espera(lambda:len(svs())==1 and svs()[0][1]==['tG','tO']),svs());ok('gastou o uso',gasto()==1,gasto())
    # emanacao de quem voce escolhe
    E(G,"OBJETOS_DA_MESA.m.forEach((o,k)=>{if(o.tipo==='sv')apagaObjetos([k])})");W(600);tem('maca_terror');marca();usa();ok('Maca do Terror: emanacao de 9 m, so inimigos',J(P,"[MAPA.aoe.m,MAPA.aoe.em,MAPA.aoe.soInimigos]")==[9,1,1])
    E(P,"act.aoeok({disabled:false,dataset:{}})");ok('pega os tres',espera(lambda:len(svs())==1 and svs()[0][1]==['tG','tK','tO']),svs())
    # alvo unico sem ninguem marcado: nao gasta
    tem('eb_chicote_dyrrn');marca();usa();ok('sem alvo marcado, nada e gasto',gasto()==0,gasto())
    ok('toda chave da tabela existe no catalogo',J(P,"Object.keys(AREA_DO_ITEM).filter(k=>!TALENTOS_E_ITENS.I['m_'+k]||!TALENTOS_E_ITENS.I['m_'+k].pw.some(p=>p.ef==='sv'&&AREA_DO_ITEM[k](p)))")==[],J(P,"Object.keys(AREA_DO_ITEM).filter(k=>!TALENTOS_E_ITENS.I['m_'+k]||!TALENTOS_E_ITENS.I['m_'+k].pw.some(p=>p.ef==='sv'&&AREA_DO_ITEM[k](p)))"))
    # Brilho Interior e Consumo Radiante no fim do turno
    vez=lambda:J(G,"objetoDaIniciativa().dados.vez");E(P,"fechaJanela()")
    def turno():
        a=hp();E(G,"iniciativaAvanca(1)");W(2200);return [x-y for x,y in zip(a,hp())]
    J(P,"(Object.assign(fichas.fA,{especie:'aasimar',revelacao:'brilho',dmgX:{revelacao:true}}),salvaFicha(fichas.fA),1)");W(700)
    ok('Brilho Interior: proficiencia em quem esta a 3 m, no fim do meu turno',vez()=='ie-S-ana' and turno()==[3,3,3],(vez(),hp()));ok('no turno dos outros, nada',turno()==[0,0,0],hp())
    ok('no combate, o botao some',J(P,"PODERES_DOS_LIVROS.find(p=>p.id==='brilho').quando(fichas.fA)") is False if E(P,"typeof PODERES_DOS_LIVROS")=='object' else True)
    turno();J(P,"(fichas.fA.dmgX={},salvaFicha(fichas.fA),1)");W(700);ok('transformacao desligada: nada',turno()==[0,0,0],hp())
    ok('sem erros na pagina',not errs,errs)
    b.close()
print('\n%d ok, %d falhas'%tuple(F)); sys.exit(1 if F[1] else 0)
