"""Reações na virada dos turnos: alguém termina ou começa o turno perto de você (mod/mesa/235), e as transformações que as ligam.
Uso: python testes/reacoes_da_virada.py"""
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e,str(e.stack)[:260].replace(chr(10),' ')))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5}]; f['sis']='2014'; f['tl']=[]; f['itens']=[]; f['defM']=[]
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bento',315,385,dados={'hp':10,'max':40,'ca':12,'cond':[],'lado':'ali'}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))

    tela = lambda: E(P, "[...document.querySelectorAll('.reanao')].map(x=>x.parentElement.innerText).join(' ')")
    pv = lambda: E(P, 'minhaFicha().pv.atual')
    livre = lambda: E(P, "!economiaDe(MAPA.toks.get('tA')).re")
    recurso = lambda n: E(P, "(()=>{const f=minhaFicha();return (usoDaReacao(f,calcula(f),%s)||{}).sobra??null})()" % json.dumps(n))
    pedidos = lambda nome: json.loads(E(G, "JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome===%s).map(o=>o.dados))" % json.dumps(nome)))
    efeitos = lambda t: json.loads(E(G, "JSON.stringify(efeitosDoToken(MAPA.toks.get('%s')))" % t))
    condicoes = lambda t: json.loads(E(G, "JSON.stringify(condicoesDe(MAPA.toks.get('%s')))" % t))

    # ajuste: código que mexe na ficha f (talento, espécie, item)
    def poe(ajuste):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(1300)
        E(G, "['tA','tO','tB'].forEach(id=>tiraEfeito(id,efeitosDoToken(MAPA.toks.get(id)).map(e=>e.id)));['tA','tO','tB'].forEach(id=>salvaDadosDoToken(MAPA.toks.get(id),{cond:[]}));salvaDadosDoToken(MAPA.toks.get('tB'),{hp:40})")
        E(P, "MAPA.tele=null;idDaFichaAberta='fA';mudaFicha(f=>{f.sis='2024';delete f.mundo;f.tl=[];f.itens=[];f.defesa=[];f.especie='humano';f.res={};f.hd=[];f.slots={};f.insp=false;f.classes=[{c:'guerreiro',n:5,sk:''}];f.esc={};f.dmgX={};f.armas=[{nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'auto'}];f.pv.atual=40;f.pv.max=60;f.pv.temp=0;%s});gravaEconomia(MAPA.toks.get('tA'),{re:undefined,esq:undefined,bo:undefined});0" % ajuste)
        for _ in range(25):
            if E(P, "minhaFicha().updatedAt") == E(G, "((fichaDoMembro('ana')||{}).f||{}).updatedAt"): break
            W(200)
    talento = lambda k, a='': "f.tl=[{k:'%s',a:'%s'}]" % (k, a)
    SW5E = {'trandoshan', 'tognath', 'clawdite', 'quermian', 'xexto'}  # em ficha de SW5e: os usos por descanso vêm de lá
    especie = lambda k: "f.especie='%s'" % k + (";f.sis='2014';f.mundo='sw5e';f.classes=[{c:'sw_guerreiro',n:5,sk:''}]" if k in SW5E else '')
    item = lambda k: "adicionaItem(f,'%s');f.itens.forEach(x=>{x.eq=true;x.sint=true})" % k
    arma = lambda k: "f.armas.push({nome:TALENTOS_E_ITENS.I['m_%s'].n,mk:'m_%s',dado:'1d8',tipo:'cortante',flag:'',attr:'auto',ativa:true,sint:true})" % (k, k)

    def escolhe(texto):
        P.locator('button', has_text=texto).last.click(); W(1700)
    ATAQUE = {'t': 13, 'n': 9, 'm': 0, 'a': 9, 'ca': 12, 's': 'tO', 'c': True}
    def bate(v=8, tipo='cortante', alvo='tA', ataque=True, **k):
        E(G, "danoAplica('%s',%d,'%s','Garra',false,true,0,%s)" % (alvo, v, tipo, json.dumps({**ATAQUE, **k}) if ataque else 'null')); W(1200)
    # o que a reação oferece, sem passar pela tela
    def ao_dano(tipo='cortante', v=8, fonte='tO', ataque=True, **k):
        return json.loads(E(P, "(()=>{const f=minhaFicha();return JSON.stringify(reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),%d,'%s',%s,'Garra',%s).map(o=>o.n))})()" % (v, tipo, json.dumps({**ATAQUE, 's': fonte, **k}) if ataque else 'null', json.dumps(fonte))))
    def na_salvaguarda(at='des', **k):
        return json.loads(E(P, "JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'%s',%s,new Set()).map(o=>o.n))" % (at, json.dumps({'tot': 12, 'cd': 15, 'n': 8, 'b': 4, **k}))))

    onde = lambda t, g=None: json.loads(E(g or G, "JSON.stringify([MAPA.toks.get('%s').x,MAPA.toks.get('%s').y])" % (t, t)))
    lista = lambda: json.loads(E(P, "JSON.stringify(reacaoLista(minhaFicha(),calcula(minhaFicha())).map(x=>x[0]))"))
    vez = lambda: E(G, "nomeDeQuemEstaNaVez()")
    def poe_token(x, y, orc=(385, 315)):
        E(G, "[['tA',%d,%d],['tO',%d,%d]].forEach(([i,x,y])=>{const t=MAPA.toks.get(i);t.x=x;t.y=y;gravaMovimento(t)})" % (x, y, *orc)); W(500)
    def ate(nome):  # passa a vez até ser a vez de alguém
        for _ in range(6):
            if vez() == nome: return
            while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
            E(G, "iniciativaAvanca(1);0"); W(1500)
    def orc_termina():
        ate('Orc'); W(900)
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
        E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:undefined});MAPA.tele=null;0"); W(400)
        E(G, "iniciativaAvanca(1);0"); W(2300)
    def orc_comeca():
        ate('Lia'); W(900)
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
        E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:undefined});MAPA.tele=null;0"); W(400)
        E(G, "iniciativaAvanca(1);0"); W(2300)
    def logo(texto):
        P.locator('button', has_text=texto).last.click()
        for _ in range(20):
            if pedidos('Galhos da Árvore') or pedidos('Puxão do Guardião') or pedidos('Dádiva do Terror'): return
            W(50)
    toca = lambda x, y: (E(P, "teleporteNoToque({x:%d,y:%d});0" % (x, y)), W(700))
    classe = lambda c, sk, n, sis='2024': "f.sis='%s';f.classes=[{c:'%s',n:%d,sk:'%s'}]" % (sis, c, n, sk)

    # ---- Escaramuça (Batedor): o caminho todo ----
    BATEDOR = classe('ladino', 'xge_batedor', 5)
    poe(BATEDOR); poe_token(315, 315); orc_termina()
    ok('Escaramuça: o inimigo ao lado terminou o turno, a mesa pergunta', 'Escaramuça' in tela() and '4,5 m' in tela(), tela())
    escolhe('Escaramuça'); ok('gasta a reação e espera o toque no mapa', not livre() and E(P, "!!(MAPA.tele&&MAPA.tele.andando)"), E(P, "JSON.stringify(MAPA.tele)"))
    toca(315, 735); ok('longe demais: não anda e deixa tentar de novo', onde('tA') == [315, 315] and E(P, "!!MAPA.tele"), onde('tA'))
    toca(105, 315); W(500); ok('até 4,5 m: anda, sem ataque de oportunidade', onde('tA') == [105, 315] and E(G, "MAPA.oa.length") == 0 and not E(P, "!!MAPA.tele"), [onde('tA'), E(G, "MAPA.oa.length")])
    ok('e não gasta o deslocamento do turno', not E(G, "+economiaDe(MAPA.toks.get('tA')).mv||0"), E(G, "economiaDe(MAPA.toks.get('tA')).mv"))
    poe(BATEDOR); orc_termina(); ok('inimigo longe: não pergunta', 'Escaramuça' not in tela(), tela())
    poe(BATEDOR); poe_token(315, 315); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{lado:'ali'})"); W(); orc_termina(); ok('aliado: não pergunta', 'Escaramuça' not in tela(), tela())
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{lado:undefined})"); W()
    poe(BATEDOR); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['agarrado']})"); W(); orc_termina(); ok('agarrado, com deslocamento 0: não pergunta', 'Escaramuça' not in tela(), tela())
    poe(BATEDOR); ate('Orc'); W(600); E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:1})"); W(400); E(G, "iniciativaAvanca(1);0"); W(2200); ok('reação já usada: não pergunta', 'Escaramuça' not in tela(), tela())
    poe(BATEDOR); ate('Goblin'); W(500); E(G, "iniciativaAvanca(-1);0"); W(2200); ok('o mestre voltou a vez: não pergunta', 'Escaramuça' not in tela(), tela())
    for _ in range(3): E(G, "iniciativaAvanca(1);0"); W(1200)  # a vez que voltou só conta de novo na rodada seguinte
    E(G, "gravaObjeto({id:'mu1',tipo:'muro',dados:{pts:[[210,200],[210,450]]}})"); W()
    if E(P, "muros(andarDe(MAPA.toks.get('tA'))).length"):
        poe(BATEDOR); poe_token(315, 315); orc_termina(); escolhe('Escaramuça'); toca(105, 315); ok('parede no caminho: não atravessa', onde('tA') == [315, 315], onde('tA'))
        E(G, "apagaObjetos(['mu1'])"); W()
    else: ok('parede de teste existe', False, 'muro não entrou')

    # ---- as outras de andar ----
    poe(talento('pp_elisio', 'car')); poe_token(315, 315); orc_termina(); ok('Diplomata do Elísio: pergunta', 'Diplomata do Elísio' in tela(), tela())
    transforma = lambda k: (E(P, "act.livroacao({dataset:{v:'%s'}});0" % k), W(1300))
    ate('Lia'); poe("f.especie='worgen'"); orc_termina(); ok('Voo Sombrio: sem a forma, não pergunta', 'Voo Sombrio' not in tela(), tela())
    ate('Lia'); poe("f.especie='worgen'"); transforma('voosombrio')
    ef = [e for e in efeitos('tA') if e['n'] == 'Voo Sombrio']
    ok('worgen: o botão dá PV temporários, +3 m e resistência a necrótico', E(P, "minhaFicha().pv.temp") == 6 and ef and ef[0]['vp'] == 3 and ef[0]['res'] == 'necrótico' and E(P, "deslocamentoDe(MAPA.toks.get('tA')).v") == 12, [E(P, "minhaFicha().pv.temp"), ef])
    orc_termina(); ok('e na forma a mesa pergunta', 'Voo Sombrio' in tela() and '3 m' in tela(), tela())
    for k, ver in (('transmorfo24_passos', lambda e: e.get('vp') == 3), ('transmorfo24_besta', lambda e: e.get('ca') == 1), ('transmorfo24_caca', lambda e: e.get('tk') == 'sab'), ('transmorfo_presas', lambda e: 'mordida' in e.get('nt', ''))):
        ate('Lia'); poe("f.especie='%s'" % k + (";f.sis='2014'" if '24' not in k else '')); transforma('transmorfa')
        ef = [e for e in efeitos('tA') if e['n'] == 'Transformação']; ok(k + ': transforma, com PV temporários e o benefício', ef and ver(ef[0]) and E(P, "minhaFicha().pv.temp") > 0, [ef, E(P, "minhaFicha().pv.temp"), tela()])
        if k == 'transmorfo24_passos': orc_termina(); ok('Passos Longos: a mesa pergunta', 'Passos Longos' in tela(), tela())

    # ---- Puxão do Guardião (Armeiro) ----
    GUARDIAO = classe('artifice', 'tce_armeiro', 15) + ";f.esc={modeloArm:['%s']}"
    poe(GUARDIAO % 'guardiao'); poe_token(175, 315); orc_termina(); ok('Puxão do Guardião: a 4,5 m, pergunta', 'Puxão do Guardião' in tela(), tela())
    if 'Puxão' in tela(): logo('Puxão do Guardião'); ok('quem terminou o turno faz FOR, e gasta a reação e o uso', len(pedidos('Puxão do Guardião')) == 1 and not livre(), [pedidos('Puxão do Guardião'), livre()]); W(1500)
    poe(GUARDIAO % 'infiltrador'); orc_termina(); ok('no modelo Infiltrador, não', 'Puxão' not in tela(), tela())
    poe_token(315, 315)

    # ---- Movimento Inspirador (Dança) ----
    poe(classe('bardo', 'danca', 6)); poe_token(315, 315); orc_termina(); ok('Movimento Inspirador: pergunta', 'Movimento Inspirador' in tela(), tela())
    escolhe('Movimento Inspirador'); ok('gasta uma Inspiração e a reação, e anda', E(P, "+minhaFicha().res.insp") == 1 and not livre() and E(P, "!!(MAPA.tele&&MAPA.tele.andando)"), E(P, "JSON.stringify(minhaFicha().res)"))
    E(P, "MAPA.tele=null;0"); poe(BATEDOR); E(P, "convidaParaAndar(MAPA.toks.get('tA'),'Movimento Inspirador');0"); W(700); ok('o aliado recebe o convite', 'Movimento Inspirador' in tela(), tela())
    escolhe('Movimento Inspirador'); ok('e anda com a reação dele', not livre() and E(P, "!!(MAPA.tele&&MAPA.tele.andando)")); E(P, "MAPA.tele=null;0")

    # ---- começo do turno ----
    poe(classe('barbaro', 'arvore', 6) + ";f.dmgX={furia:true}"); orc_comeca(); ok('Galhos da Árvore: em fúria, pergunta no começo do turno', 'Galhos da Árvore' in tela(), tela())
    logo('Galhos da Árvore'); sv = pedidos('Galhos da Árvore'); ok('e quem começou o turno faz FOR', len(sv) == 1 and sv[0]['alvos'] == ['tO'] and not livre(), [sv, livre()])
    poe(classe('barbaro', 'arvore', 6) + ";f.dmgX={}"); orc_comeca(); ok('sem fúria, não', 'Galhos' not in tela(), tela())
    poe(classe('druida', 'tce_esporos', 6)); orc_comeca(); ok('Halo de Esporos: pergunta', 'Halo de Esporos' in tela(), tela())
    escolhe('Halo de Esporos'); W(800); sv = pedidos('Halo de Esporos'); ok('e pede CON', len(sv) == 1 and sv[0]['at'] == 'con' and not livre(), [sv, livre()])
    poe(talento('de_terror', 'car')); orc_comeca(); ok('Dádiva do Terror: sem medo, não', 'Fujam' not in tela(), tela())
    poe(talento('de_terror', 'car')); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['amedrontado']})"); W(); orc_comeca(); ok('Dádiva do Terror: amedrontado, pergunta', 'Fujam, Tolos!' in tela(), tela())
    logo('Fujam, Tolos!'); ok('SAB ou passa o turno fugindo', len(pedidos('Dádiva do Terror')) == 1, pedidos('Dádiva do Terror'))

    # ---- fora da virada ----
    oas = lambda: json.loads(E(P, "JSON.stringify(MAPA.oa.map(o=>(o.mot||{}).n))"))
    poe(talento('de_almas', 'con')); E(G, "abateAvisa({tok:'tO',x:385,y:315,tam:1,n:'Orc'});0"); W(900); ok('Bebedor de Almas: inimigo caiu, pergunta', 'Sugar a Vida' in tela(), tela())
    escolhe('Sugar a Vida'); W(500); maximo = E(P, "calcula(minhaFicha()).pv"); ok('recupera até 50 PV', pv() == min(maximo, 90) and pv() > 40 and not livre(), [pv(), maximo])
    poe(classe('guerreiro', 'au24_arqueiro24', 18)); E(P, "MAPA.oa=[];respostaAoErro(MAPA.toks.get('tA'),MAPA.toks.get('tO'));0"); W(800); ok('Tiros Magistrais: erraram, pergunta', 'Tiros Magistrais' in tela(), tela())
    escolhe('Tiros Magistrais'); ok('anda e pode atirar na mesma reação', E(P, "!!(MAPA.tele&&MAPA.tele.andando)") and 'Tiros Magistrais' in oas() and not livre(), oas())
    E(P, "MAPA.tele=null;MAPA.oa=[];if(document.querySelector('#oam'))fechaReacao();0"); W(300)
    poe("f.especie='viashino';f.sis='2014';f.armas=f.armas.concat(armasDosLivros(f))"); bate(5); ok('Cauda Chicoteante: pergunta e mostra só a cauda', 'Cauda Chicoteante' in oas() and 'Espada longa' not in P.locator('#oam').inner_text(), [oas(), E(P, "JSON.stringify(minhaFicha().armas.map(a=>a.nome))")])
    E(P, "MAPA.oa=[];if(document.querySelector('#oam'))fechaReacao();0")

    # ---- na lista de reações da ficha ----
    for nome, ajuste in (('Escaramuça', BATEDOR), ('Galhos da Árvore', classe('barbaro', 'arvore', 6)), ('Halo de Esporos', classe('druida', 'tce_esporos', 6)), ('Fujam, Tolos!', talento('de_terror')), ('Voo Sombrio', "f.especie='worgen'")):
        poe(ajuste); ok(nome + ': está na lista de reações', nome in lista(), lista())

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
