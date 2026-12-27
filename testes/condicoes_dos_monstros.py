"""Condições dos ataques e poderes de monstro, lidas do texto e aplicadas na mesa (mod/mesa/161). Uso: python testes/condicoes_dos_monstros.py"""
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
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    def lancar(nome, alvos):
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:385,y:315})");W(200)
            ok_bt=P.locator('[data-a=aoeok]')
            if not ok_bt.count(): return 'área sem botão de confirmar'
            ok_bt.first.click();W(800)
        return ''
    efs=lambda g,t:E(g,f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    def falha(alvo):
        # a salvaguarda pedida mais nova: o mestre rola pelo monstro; a jogadora aplica como falha
        sid=None
        for _ in range(15):  # o pedido chega ao banco simulado com algum atraso
            W(200)
            sid=E(P,"(salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('%s')).slice(-1)[0]||{}).id"%alvo)
            if sid: break
        if not sid: return 'sem pedido de salvaguarda: '+str(E(P,"JSON.stringify([salvaguardasPedidas().length,MAPA.aoe?1:0,document.querySelector('#modalroot').innerText.slice(0,150)])"))
        E(P,f"(()=>{{const r=respostasDaSalvaguarda('{sid}').find(x=>x.dados.tok==='{alvo}');if(r)r.dados.ok=false;act.svcond({{dataset:{{v:'{sid}'}}}})}})()");W(900)
        return sid
    def limpa(t):
        E(G,f"(()=>{{const t=MAPA.toks.get('{t}');salvaDadosDoToken(t,{{efs:undefined,cond:[],hp:60}})}})()");W(400)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
    nomes=lambda i,g:[a['n'] for a in tok(i)['d']['mon'][g]]

    # ---- o leitor
    LE=lambda nome,acao:J(G,"(()=>{const m=SRDMON.concat(MONSTROS_WARCRAFT).find(m=>m.nome===%s);const a=['ac','bo','re','le'].flatMap(g=>m[g]).find(a=>a.n.startsWith(%s));return leAcaoDoMonstro(a)})()"%(json.dumps(nome),json.dumps(acao)))
    x=LE('Aboleth','Tentáculo')['acerto'];ok('agarrão: CD de fuga e só em Grande ou menor',x==[{'cond':['agarrado'],'esc':14,'tmx':3}],x)
    x=LE('Assassino','Espada Curta')['acerto'];ok('duração no turno de quem atacou',x[0]['cond']==['envenenado'] and x[0]['dur']=={'n':1,'q':'ini','anc':'src'},x)
    x=LE('Basilisco','Olhar')['salva']['efeitos'][0];ok('segunda falha petrifica',x['cond']==['contido'] and x['rep']['falha']=='petrificado',x)
    x=LE('Chuul','Tentáculos Par')['salva']['efeitos'][0];ok('"enquanto Envenenado, Paralisado" vira um efeito só',x['cond']==['envenenado','paralisado'] and x['rep']['at']=='con',x)
    x=LE('Vrock','Esporos')['salva']['efeitos'][0];ok('dano por turno lido do texto',x['per']=={'q':'ini','e':'1d10','tp':'Veneno'},x)
    x=LE('Filhote de Dragão de Cobre','Sopro Len')['salva']['efeitos'][0];ok('metade do deslocamento e sem reações, com prazo',x['vel']==0.5 and x['sr']==1 and x['dur']['anc']=='alvo',x)
    x=LE('Kraken','Engolir');ok('engolir fica com o mestre',not x['salva']['efeitos'] and x['confere'],x)
    x=J(G,"""(()=>{let lidas=0,faltam=[];for(const m of SRDMON.concat(MONSTROS_WARCRAFT))for(const g of['ac','bo','re','le'])for(const a of m[g]){if((a.atk===''||a.atk==null)&&!(a.sv&&a.cd))continue;const l=leAcaoDoMonstro(a);if(l.acerto.length||(l.salva&&l.salva.efeitos.length))lidas++;else if(/o alvo[^.]*fica com as? condiç/.test(a.t)&&!l.confere.length)faltam.push(m.nome+' '+a.n)}return{lidas,faltam}})()""")
    ok('240 ações lidas e nenhuma condição esquecida em silêncio',x['lidas']>=240 and not x['faltam'],x)

    # ---- na mesa, com o ataque de verdade
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(900)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
    def limpa(i): E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{efs:undefined,cond:[],exa:undefined,hp:60});salvaguardasPedidas().forEach(o=>apagaObjetos(o.id))"%i);W(400)
    def usa(tok_,nome,alvos,d20=4294967294,grupo='ac'):
        E(G,"marcaAlvos(%s);act.mpmonver({dataset:{v:'%s'}})"%(json.dumps(alvos),tok_))
        i=E(G,"MAPA.toks.get('%s').dados.mon.%s.findIndex(a=>a.n.startsWith(%s))"%(tok_,grupo,json.dumps(nome)))
        E(G,"window.__s=window.__s||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=%d;return a}"%d20)
        sv=E(G,"!!MAPA.toks.get('%s').dados.mon.%s[%d].sv"%(tok_,grupo,i))
        E(G,"MAPA.aoe=null;COMBATE.cmA=null;act.%s({dataset:{id:'tk_%s',g:'%s',i:'%d'}})"%('monsv_' if sv else 'monatk_',tok_,grupo,i));W(1300)
        if E(G,"!!MAPA.aoe"): E(G,"MAPA.aoe=null")
        E(G,"crypto.getRandomValues=window.__s;fechaJanela()")
    conds=lambda i:sorted((tok(i)['d'].get('cond') or []))
    a=poe('srd_wolf');usa(a,'Mordida',['tG']);ok('Mordida do lobo derruba o goblin',conds('tG')==['caido'],tok('tG')['d']);limpa('tG')
    b_=poe('srd_adult_red_dragon');E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:200})"%b_);usa(a,'Mordida',[b_]);ok('mas não derruba um dragão Enorme',conds(b_)==[],conds(b_))
    u=poe('srd_chuul');usa(u,'Pinça',['tG']);e=[x for x in efs('tG') if 'agarrado' in x['cond']];ok('Pinça agarra, com a CD para fugir',len(e)==1 and e[0]['esc']==14 and e[0]['src']==u,efs('tG'))
    E(G,"window.__s=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=4294967294;return a};disputaEscapa(MAPA.toks.get('tG'));crypto.getRandomValues=window.__s");W(500);ok('e dá para escapar pelo botão de sempre',conds('tG')==[],conds('tG'));limpa('tG')
    m=poe('srd_minotaur_of_baphomet');usa(m,'Chifrada',['tG']);ok('sem ter corrido, a Chifrada não derruba: avisa o mestre',conds('tG')==[],conds('tG'))
    E(G,"gravaObjeto({id:'ie-m',tipo:'ie',dono:'gm',dados:{n:'Minotauro',v:3,d:0,tok:'%s'}})"%m);W(600)
    r=J(G,"(()=>{const t=MAPA.toks.get('%s');const a=t.dados.mon.ac.find(a=>a.n.startsWith('Chifrada'));gravaEconomia(t,{mv:12});return [economiaLigada(t),correuNoTurno(t,3),(condicoesNoAtaque(a,t.id).cond||null)]})()"%m)
    ok('com o movimento contado, correr o bastante derruba',r==[True,True,['caido']],r)
    x=LE('Minotauro de Baphomet','Chifrada')['acerto'][0];ok('e lembra o dano extra da corrida',x['extra'].startswith('10 (3d6)') or 'd' in x['extra'],x)
    limpa('tG')
    n=poe('srd_vrock')
    x=J(G,"(()=>{const a=SRDMON.find(m=>m.nome==='Vrock');const x=['ac','bo'].flatMap(g=>a[g]).find(a=>a.n.startsWith('Guincho'));return condicoesNaSalvaguarda(x,'%s')})()"%n);ok('Guincho leva o atordoado para o pedido de salvaguarda',x['cond']==['atordoado'] and x['ef']['n']==1,x);limpa('tG')

    # ---- efeitos em cadeia, exaustão e segunda falha
    E(G,"(e=>pedeCondicoes(['tG'],e.cond,'Tridente',e.ef))((e=>({cond:e.cond,ef:e}))(moldeDosEfeitos(leAcaoDoMonstro(MONSTROS_WARCRAFT.find(m=>m.id==='ww_naga_myrmidon').ac.find(a=>a.n==='Tridente')).acerto,'tO')))");x0=E(G,"MAPA.toks.get('tG').x");W(700)
    ok('Tridente derruba e puxa',conds('tG')==['caido'] and E(G,"MAPA.toks.get('tG').x")<735,(conds('tG'),E(G,"MAPA.toks.get('tG').x")));limpa('tG')
    for _ in range(2): E(G,"poeEfeito(MAPA.toks.get('tG'),[],'Peso',{src:'tO',exa:1})");W(300)
    ok('exaustão soma os níveis',tok('tG')['d'].get('exa')==2 and 'exausto' in conds('tG'),tok('tG')['d']);limpa('tG')
    x=J(G,"segundaFalha({id:'x',n:'Sopro',cond:['incapacitado'],rep:{at:'con',cd:13,falha:'paralisado',falhaRep:1,falhaDur:10}},'paralisado',{id:'tG'})");ok('segunda falha: paralisado por 1 minuto, repetindo a salvaguarda',x['cond']==['paralisado'] and x['rest']==10 and x['rep']=={'at':'con','cd':13,'q':'fim'},x)
    # ---- dano de quem correu até o alvo
    E(G,"fechaJanela();marcaAlvos(['tG'])");CORRE=lambda i,mv:E(G,"gravaEconomia(MAPA.toks.get('%s'),{mv:%s})"%(i,mv))
    PARTES=lambda i,acao:J(G,"(()=>{const t=MAPA.toks.get('%s'),m={...monstroVazio(),...t.dados.mon},a=m.ac.find(a=>a.n.startsWith('%s'));return danoComCorrida(danoDoMonstro(m,a),monstroPartes(m,a),condicoesNoAtaque(a,t.id))})()"%(i,acao))
    CORRE(m,12);x=PARTES(m,'Chifrada');ok('minotauro que correu: 3d6 perfurante a mais, sozinho',x['partes'][-1]==['3d6','perfurante'] and x['expr'].endswith('+3d6'),x)
    CORRE(m,0);x=PARTES(m,'Chifrada');ok('sem correr, só o dano normal',len(x['partes'])==1,x)
    CORRE(m,12);E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{mon:{...(MAPA.toks.get('tG').dados.mon||{}),tam:'Enorme'}})");W(300);x=PARTES(m,'Chifrada');ok('alvo grande demais não leva o dano da corrida',len(x['partes'])==1,x)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{mon:undefined})");W(300)
    c=poe('srd_giant_seahorse');E(G,"gravaObjeto({id:'ie-c',tipo:'ie',dono:'gm',dados:{n:'Cavalo-marinho',v:2,d:0,tok:'%s'}})"%c);W(500);E(G,"marcaAlvos(['tG'])")
    CORRE(c,9);x=PARTES(c,'Aríete');ok('cavalo-marinho que correu: 2d8+2 no lugar do dano normal',x['expr']=='2d8+2' and len(x['partes'])==1,x)
    # ---- Majestade Inquebrável: a de 2024 depois do acerto, a de 2014 antes do ataque
    def protege(ef): E(G,"majestadeJaTestada.clear();santuarioJaTestado.clear();salvaDadosDoToken(MAPA.toks.get('tG'),{cond:[],efs:undefined});poeEfeito(MAPA.toks.get('tG'),[],'Majestade Inquebrável',{src:'tG',n:10,q:'ini',anc:'src',%s})"%ef);W(500)
    ATACA=lambda:(E(G,"fechaJanela();MAPA.atkTok='tO';marcaAlvos(['tG']);rolaD20('Orc · Garra',30,{ataque:true,src:'tO',eco:'nada',crit:20,after:{label:'Dano',expr:'1d6'}});MAPA.atkTok=null"),W(700),E(G,"document.body.innerText"))[2]
    E(G,"crypto.getRandomValues=a=>{a.fill(9);return a}")
    protege('maj:30');x=ATACA();ok('2024: falhou em CAR, o acerto vira erro','a Majestade fez errar' in x,x[-300:])
    n=x.count('a Majestade fez errar');x=ATACA();ok('só no primeiro acerto do turno',x.count('a Majestade fez errar')<=n and E(G,"majestadeDesvia(MAPA.toks.get('tG'),MAPA.toks.get('tO'))")=='',x[-300:])
    protege('maj:2');x=ATACA();ok('passou em CAR: acerta','ACERTOU' in x,x[-300:])
    protege("san:30,sanA:'car',sanN:'Majestade Inquebrável'");r=E(G,"marcaAlvos(['tG']);santuarioDeixaAtacar(MAPA.toks.get('tO'),()=>{})");x=M2(G);ok('2014: falhou em CAR, escolhe outro alvo',r is False and 'Majestade Inquebrável' in x and 'CAR' in x,x)
    E(G,"fechaJanela()");protege("san:2,sanA:'car',sanN:'Majestade Inquebrável'");ok('2014: passou, pode atacar',E(G,"santuarioDeixaAtacar(MAPA.toks.get('tO'),()=>{})") is True)
    x=E(G,"efeitoDetalhe(efeitosDoToken(MAPA.toks.get('tG'))[0])");ok('o efeito diz o que faz','CAR CD 2' in x,x)
    E(G,"crypto.getRandomValues=window.__s;fechaJanela()")
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
