"""SW5e: contra-ataques e golpes extras das maestrias, e as linhagens do Nikto e do Theelin. Uso: python testes/sw5e_contra_ataques.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

FICHA="""exemplo();const f=Object.values(fichas)[0];Object.assign(f,{id:'sw',nome:'Kira',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec','sw5e_wh'],
  especie:'human',re:[],bg:'',feats:[],tl:[],magias:[],inv:[],classes:[{c:'sw_guerreiro',n:5,sk:''}],attr:{for:16,des:14,con:12,int:10,sab:10,car:10},
  itens:[],armas:[],defesa:[],defArm:'',defEsc:'',armadura:'nenhuma',escudo:false});fichas={sw:f};arrumaFicha(f);idDaFichaAberta='sw';"""

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    g.click('.sisSel [data-v=sw5e]'); W(500); E(FICHA+"0")


    E("window.__f=(classe,n,sk,mais)=>{const f=clone(fichas.sw);Object.assign(f,{id:'t',classes:[{c:classe,n,sk:sk||''}],nivel:n,especie:'nautolan',esc:{},tl:[],armas:[],res:{},dmgX:{},skills:{},defesa:[],escudo:0,defEsc:'',armadura:'nenhuma',attr:{for:16,des:14,con:14,int:16,sab:14,car:16}},mais||{});return fichas.t=arrumaFicha(f)}")
    J=lambda s:json.loads(E('JSON.stringify('+s+')'))
    usos=lambda *a:{x[0]:x[1:] for x in J("(f=>recursosDaFicha(f,calcula(f)).map(r=>[r.n,r.max,r.rest]))(__f(%s))"%','.join(json.dumps(x,ensure_ascii=False) for x in a))}

    # ---------- linhagens ----------
    N=lambda k,extra='{}',esp='nikto':"(f=>f)(__f('sw_guerreiro',5,'',{especie:'%s',espEsc:'%s',...%s}))"%(esp,k,extra)
    ok('Nikto e Theelin têm cinco opções',J("['nikto','theelin'].map(k=>Object.keys(TRACOS[k].esc.op).length)")==[5,5])
    r=J("[tracosDe(%s).dv,tracosDe(%s).dv]"%(N('sul'),N('verde'))); ok('Nikto do Sul enxerga no escuro a 18 m; o Verde não',r==[18,0] or r==[18,None],r)
    r=J("movimentoDe(%s)"%N('palido')); ok('Pálido nada a 9 m',r.get('nado')==9,r); r=J("movimentoDe(%s)"%N('verde')); ok('Verde escala a 9 m',r.get('escal')==9,r)
    a,b_=E("calcula(%s).sk.sobr"%N('vermelho')),E("calcula(%s).sk.sobr"%N('verde')); ok('Vermelho é proficiente em Sobrevivência',a-b_==3,[a,b_])
    ok('Verde e o Theelin desarmado têm ataque natural de 1d4',J("[tracosDe(%s),tracosDe(%s),tracosDe(%s)].map(t=>(t.nat||[]).map(n=>n.dado).join())"%(N('verde'),N('desarmado',esp='theelin'),N('sul')))==['1d4','1d4',''])
    us=lambda js:J("(f=>recursosDaFicha(f,calcula(f)).map(r=>r.n))(%s)"%js)
    ok('Reflexos Aguçados: contador só para quem escolheu','Reflexos Aguçados' in us(N('reflexos',esp='theelin')) and not {'Mutação','Reflexos Aguçados'}&set(us(N('cascos',esp='theelin'))),us(N('cascos',esp='theelin')))
    E("%s;idDaFichaAberta='t';abaDaFicha='carac';location.hash='#ficha';desenhaFicha()"%N('')); W(700)
    g.locator('#v-ficha #espesc').select_option('sul'); W(500)
    ok('a escolha é feita na ficha e o traço mostra só ela',E("fichas.t.espEsc")=='sul' and 'Do Sul' in g.locator('#v-ficha .card',has_text='Traços de Nikto').inner_text() and 'Gluss' not in g.locator('#v-ficha .card',has_text='Traços de Nikto').inner_text().split('Adaptação')[-1],g.locator('#v-ficha .card',has_text='Traços de Nikto').inner_text()[:500])
    ids=J("escGrupos(%s).filter(x=>x.g.id.startsWith('sw_d_esp')).map(x=>x.g.n)"%N('cascos',esp='theelin')); ok('Theelin escolhe também um idioma',any(x.startswith('Idioma') for x in ids),ids)
    ok('Humano escolhe o idioma a mais',any(x.startswith('Idioma') for x in J("escGrupos(__f('sw_guerreiro',1,'',{especie:'human'})).map(x=>x.g.n)")))

    # ---------- quem oferece o quê ----------
    ME="{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s'],sw_d_interrupcao:['interrompe_forca']}}"
    bot=lambda m:J("ACOES_DOS_LIVROS.filter(a=>a.id.startsWith('mg_')&&a.quando(fichas.t)).map(a=>a.id)") if not E("void __f('sw_guerreiro',9,'',%s)"%(ME%m)) else []
    ok('cada maestria mostra só o seu botão',[bot(m) for m in ('dual_wield_mastery','snapshot_mastery','counterstrike_mastery','area_mastery')]==[['mg_duas'],['mg_tiro'],['mg_antecipa'],[]])
    ok('o revide aparece na lista de reações da ficha',J("revidesDoSw5e(__f('sw_guerreiro',9,'',%s))"%(ME%'berserk_mastery'))==['Revide: Berserker'])
    ok('Interrupção pede qual tipo de poder vigiar',any('Interrupção' in x for x in J("escGrupos(__f('sw_guerreiro',9,'',%s)).map(x=>x.g.n)"%(ME%'disruption_mastery'))))
    ok('nenhum erro na página',not erros,erros[:3])
    F1=E("(f=>{f.pv.atual=40;return JSON.stringify(f)})(__f('sw_guerreiro',9,'',{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['guerrilla_mastery']},especie:'zabrak',armas:['blaster_rifle','lightsaber'].map(k=>({...swArmaDaFicha(SW_ARMAS[k],fichas.sw),prof:true}))}))")
    b.close()

    # ================= na mesa (mestre e jogadora) =================
    h2=h
    h2=h2.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
    h2=h2.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h2,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(F1); f.update({'dono':'ana','id':'fA','nome':'Lia'})
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':{'sis':'sw5e'},'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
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
    ok('mesa aberta com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    muda=lambda js:(E(P,"mudaFicha(f=>{%s})"%js),W(500))
    maes=lambda m:muda("f.esc={sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}"%m)
    E(P,"idDaFichaAberta='fA'"); W(300)
    # troca a maestria da Lia e espera o mestre receber a ficha
    def esc(m):
        muda("f.esc={sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s'],sw_d_interrupcao:['interrompe_forca']};f.armadura='nenhuma';f.defesa=[];f.defArm='';f.defEsc='';f.escudo=false"%m)
        for _ in range(40):
            if E(G,"(f=>f&&(f.esc.sw_d_mae_estrategista||[])[0])(infoDoToken(MAPA.toks.get('tA')).f)")==m: return
            W(250)
        print('o mestre não recebeu a maestria',m)
    # combate ligado, vez do orc: Lia (tA, 315,315) reage ao Orc (tO, colado) e ao Goblin (tG, longe)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-tO','Orc',20,'tO'],['ie-S-ana','Lia',10,'tA','ana'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok}}))"); W(500)
    A_(G,'iniini'); W(700)
    zera=lambda:(E(P,"MAPA.oa=[];$('#oam')&&fechaJanela();gravaEconomia(MAPA.toks.get('tA'),{re:0});COMBATE.reac=false"),E(G,"MAPA.oa=[]"),W(300))
    oa=lambda:json.loads(E(P,"JSON.stringify(MAPA.oa.filter(o=>o.e==='tA').map(o=>[o.mot&&o.mot.n,o.a,(o.mot&&o.mot.pen)||0,(o.mot&&o.mot.dado)||'']))"))
    esc('equilibrium_mastery'); zera(); E(P,"respostaAoErro(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"); W(400)
    ok('Equilíbrio: quem erra leva o revide, sem a proficiência',oa()==[['Revide: Equilíbrio','tO',4,'']],oa())
    # o ataque da reação sai com a penalidade, uma vez só
    E(P,"window.__pen=[];const _r=rolaDados20;rolaDados20=(l,b,x)=>{window.__pen.push([+x.pen||0,!!x.oa,b]);return _r(l,b,x)};0")
    A_(P,'oaatk',v=E(P,"MAPA.oa.find(o=>o.e==='tA').id"),k='1'); W(700); r=P.evaluate("window.__pen")
    ok('o ataque da reação tira 4 uma vez e gasta a reação',len(r)==1 and r[0][:2]==[-4,True] and E(P,"economiaDe(MAPA.toks.get('tA')).re")==1,r)
    E(P,"fechaJanela();COMBATE.pend=null"); 
    esc('berserk_mastery'); zera(); E(P,"respostaAoFerimento(MAPA.toks.get('tA'),{s:'tO',c:true},5)"); W(400); ok('Berserker: revida quem feriu de perto, com +4 no dano',oa()==[['Revide: Berserker','tO',0,'4']],oa())
    zera(); E(P,"respostaAoFerimento(MAPA.toks.get('tA'),{s:'tG',c:true},5)"); W(300); ok('de longe, não revida',oa()==[],oa())
    esc('assisting_mastery'); zera(); E(P,"respostaAoErro(MAPA.toks.get('tA'),MAPA.toks.get('tO'));respostaAoFerimento(MAPA.toks.get('tA'),{s:'tO',c:true},5)"); W(300); ok('sem a maestria, nada é oferecido',oa()==[],oa())
    esc('onslaught_mastery'); W(600); zera(); E(G,"pedeCondicoes(['tO'],['caido'],'teste',{src:'tG'})"); W(900); ok('Investida: quem cai ao lado provoca o ataque',[x[0] for x in oa()]==['Revide: Investida'],oa())
    zera(); E(G,"levantaDoChao(MAPA.toks.get('tO'))"); W(900); ok('e quem se levanta também',[x[0] for x in oa()]==['Revide: Investida'],[oa(),E(G,"MAPA.toks.get('tO').dados.cond")])
    esc('snapshot_mastery'); W(600); zera(); E(G,"movimentoReage(MAPA.toks.get('tG'),315+70*9,315,315+70*5,315)"); W(900); ok('Tiro Rápido: reage a quem chega a 9 m',[x[0] for x in oa()]==['Revide: Tiro Rápido'],oa())
    r=E(P,"oportunidadeCard(MAPA.oa.find(o=>o.e==='tA'),true)"); ok('e a caixa só mostra o blaster',r.count('data-a="oaatk"')==1 and 'data-k="0"' in r,r[-500:])
    esc('disruption_mastery'); W(600); zera(); E(G,"conjuracaoReage(MAPA.toks.get('tO'))"); W(900); ok('Interrupção: reage a quem conjura a até 9 m',[x[0] for x in oa()]==['Revide: Interrupção'],oa())
    muda("f.reaM={'Revide: Interrupção':'n'}"); W(400); zera(); E(G,"conjuracaoReage(MAPA.toks.get('tO'))"); W(800); ok('desligada na ficha, não pergunta',oa()==[],oa()); muda("f.reaM={}")
    # Formação: o Orc erra um aliado colado na Lia
    E(G,"novoToken&&0"); esc('formation_mastery'); W(500); zera(); E(G,"(t=>{t.x=315;t.y=385;t.membro='ana';})(MAPA.toks.get('tG'));reacoesAoAtaque(MAPA.toks.get('tO'),['tG'],[]);(t=>{t.x=735;t.y=315;t.membro=null})(MAPA.toks.get('tG'))"); W(900)
    ok('Formação: ataca quem errou o aliado, sem a proficiência',[x[:3] for x in oa()]==[['Revide: Formação','tO',4]],oa())
    # golpe extra: uma vez por turno, sem a proficiência
    for _ in range(3):
        if E(P,'ehMinhaVez()'): break
        A_(G,'inipasso',v='1'); W(500)
    esc('dual_wield_mastery'); zera(); E(P,"marcaAlvos(['tO']);idDaFichaAberta='fA';window.__pen=[];0"); A_(P,'livroacao',v='mg_duas'); W(700); r=P.evaluate("window.__pen")
    ok('Duas Armas: golpe extra com −4',len(r)==1 and r[0][0]==-4,r); E(P,"fechaJanela();COMBATE.pend=null;marcaAlvos(['tO'])"); W(200)
    A_(P,'livroacao',v='mg_duas'); W(500); ok('só uma vez por turno',len(P.evaluate("window.__pen"))==1,P.evaluate("window.__pen"))
    ok('nenhum erro na mesa',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
