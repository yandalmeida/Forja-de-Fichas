"""Novos Arquétipos, ladino: contas, reações, botões e efeitos conferidos no livro (40-ficha/237 e mod/ficha/237).
Uso: python testes/novos_arquetipos_ladino.py"""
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

    J = lambda x: json.loads(E(P, 'JSON.stringify(' + x + ')'))
    def ficha(classes, especie='humano', sis='2014', **extra):
        """troca a ficha da jogadora: classes, espécie, atributos fixos (+3 em tudo), recursos cheios e a economia do turno zerada"""
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
          for(const k in f.attr)f.attr[k]=16;delete f.conto;f.pv={atual:calcula(f).pv,temp:0}});
          gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0});fechaJanela();MAPA.alvos.clear()})(%s)"""
          % ','.join(json.dumps(v) for v in (classes, especie, sis, extra)))
        E(G, "['tA','tO','tG','tB'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{efs:undefined,cond:[],temp:0,...(i==='tB'?{hp:10}:i==='tA'?{}:{hp:60})}))"); W(500)
    um = lambda c, n, sk: [{'c': c, 'n': n, 'sk': sk}]
    def usa(acao, alvos=(), q=0):
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',%d)})()" % (json.dumps(list(alvos)), acao, q)); W(700)
    svs = lambda: J("salvaguardasPedidas().map(x=>x.dados)")
    def sv(nome):
        L = [x for x in svs() if nome in str(x.get('nome') or x.get('n'))]
        return L[-1] if L else None
    efs = lambda t: E(P, f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    ef = lambda t, n: next((x for x in efs(t) if n in x.get('n', '')), None)
    hp = lambda t: E(P, f"(infoDoToken(MAPA.toks.get('{t}')).pv||[0])[0]")
    temp = lambda: E(P, "+fichaAberta().pv.temp||0")
    danos = lambda: {d['id']: d for d in J("danosExtras(fichaAberta(),calcula(fichaAberta()))")}
    botoes = lambda: E(P, "(()=>{const f=fichaAberta();return recursosHTML(f,calcula(f))+acoesDosLivrosHTML(f)})()")

    def usa_com(acao, escolha, alvos=()):
        """como usa(), já com a resposta da pergunta (ritual, maldição normal ou amplificada, bomba...)"""
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',0,'%s')})()" % (json.dumps(list(alvos)), acao, escolha)); W(700)
    conta = lambda x: J('calcula(fichaAberta()).' + x)
    liga = lambda i: (E(P, "act.dxtog({dataset:{v:'%s'}})" % i), W(500))
    res = lambda i: E(P, "+((fichaAberta().res||{})['%s'])||0" % i)
    vez = lambda: E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0})")
    ww = lambda c, n, sk, **x: ficha(um(c, n, 'ww24_' + sk), sis='2024', **x)
    s24 = lambda c, n, sk, **x: ficha(um(c, n, sk), sis='2024', **x)
    s14 = lambda c, n, sk, **x: ficha(um(c, n, 'phb14_' + sk), sis='2014', **x)
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))

    N = lambda c, n, sk, **x: ficha(um(c, n, 'na_' + sk), sis='2024', **x)
    FURIA = {'furia': True}
    vant = lambda at='sab', **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:%s}).v" % json.dumps({'at': at, **d}))
    acerta = lambda tipo, rotulo='Machado': (E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:16,ca:12}},v:9,vs:{},tps:{},tipo:'%s',rotulo:'%s · dano',de:'ana'})" % (tipo, rotulo)), W(1500))
    conds = lambda t: E(P, "condicoesDe(MAPA.toks.get('%s'))" % t)

    fixa = lambda g, n=29: g.evaluate("n=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){a[0]=n;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}", n)
    limpa = lambda: (E(G, "apagaObjetos(salvaguardasPedidas().map(x=>x.id))"), W(400))
    monstro = lambda t, **x: (E(G, "(()=>{const t=MAPA.toks.get('%s');salvaDadosDoToken(t,{mon:{...t.dados.mon,...%s}})})()" % (t, json.dumps(x))), W(400))
    reacoes = lambda dano, tipo, ataque='null': {o['n'] + '|' + o['d'].split(' ')[0]: o for o in J("(()=>{const f=fichaAberta();return reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),%d,'%s',%s,'x').map(o=>({n:o.n,d:o.d,v:[].concat(o.fx(%d)).map(x=>x.v??x)[0]}))})()" % (dano, tipo, ataque, dano))}
    defesa = lambda tipo, t='tA': E(P, "danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'%s',20).v" % (t, tipo))
    converte = lambda nome, nv=0: J("(()=>{const d=magiaConvertida({nome:'%s'},{...MAGIAS_DND.porNome['%s']});return [d.tipo,d.dadoExtra||'']})()" % (nome, nome.lower()))
    fixa(P)

    perto = lambda: (E(G, "(()=>{const a=MAPA.toks.get('tA'),o=MAPA.toks.get('tO');o.x=a.x+tamanhoDaCelula();o.y=a.y;gravaMovimento(o)})()"), W(600))
    area = lambda: J("MAPA.aoe&&{f:MAPA.aoe.f,m:MAPA.aoe.m,sv:MAPA.aoe.sv,cd:MAPA.aoe.cd,d:MAPA.aoe.dano,c:MAPA.aoe.cond,z:MAPA.aoe.z}") or {}
    critico = lambda: E(P, "criticoViraNormal(MAPA.toks.get('tA'))")

    vantMagia = lambda src='null': J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:{at:'sab',mg:1,src:%s}}).v" % src)
    chamados = lambda nome: J("[...MAPA.toks.values()].filter(t=>t.dados.invMag==='%s').map(t=>({n:t.dados.mon.nome,nd:t.dados.mon.nd,tp:t.dados.mon.tipoM,ca:t.dados.ca,hp:t.dados.hp,res:t.dados.mon.res,int:t.dados.mon.at.int,ac:t.dados.mon.ac.map(a=>a.n+' '+a.atk+' '+a.dano),id:t.id}))" % nome)

    A = lambda **x: {'tipo': 'perfurante', 'flag': '', 'attr': 'auto', 'prof': True, 'bonus': 0, 'props': [], 'ativa': True, 'kg': 0, **x}
    ADAGA = A(nome='Adaga', base='Adaga', dado='1d4', flag='f', props=['acuidade', 'leve', 'arremesso'])
    ESPADA = A(nome='Rapieira', base='Rapieira', dado='1d8', flag='f', props=['acuidade'])
    def LA(n, sk, armas=(ADAGA, ESPADA), **x):
        N('ladino', n, sk, slots={}, conc='', naSombra='', armas=list(armas), **x); W(400)
    vantAtq = lambda a='tA', b='tO': J("(()=>{const x=vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('%s'),null,null);return [x.v,x.d]})()" % (a, b))
    tela = lambda: P.locator('body').inner_text()
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    turno = lambda t: (E(G, "efeitosNoTurno(entradaDoToken(MAPA.toks.get('%s')),'ini')" % t), W(1000))
    plano = lambda: E(P, "planoBase(MAPA.toks.get('tA'))")
    CD = lambda: 8 + conta('pb') + 3

    # ---- Caçador de Tesouros
    LA(17, 'tesouros'); ok('escalada de 6 m', J('movimentoDe(fichaAberta())').get('escal') == 6, J('movimentoDe(fichaAberta())'))
    usa_com('invasor', 'armadilha'); ok('procurar com vantagem', 'Procurar armadilha' in tela())
    ok('Fuga Sobrenatural: vantagem contra ficar preso', vant('for', cond=['agarrado']) != [] and vant('for', cond=['paralisado']) != [] and vant('for', cond=['caido']) == [], [vant('for', cond=[c]) for c in ('agarrado', 'contido', 'paralisado', 'caido')])
    arma = lambda sv_: (E(G, "gatilhoDispara({id:'x',dados:{n:'Dardos',x:0,y:0,dano:'20',tp:'perfurante',sv:%s,cd:12}},MAPA.toks.get('tA'))" % sv_), W(900))
    a = E(P, 'fichaAberta().pv.atual'); arma("''"); ok('armadilha: metade do dano', E(P, 'fichaAberta().pv.atual') == a - 10, [a, E(P, 'fichaAberta().pv.atual')])
    arma("'des'"); x = sv('Dardos') or {}; ok('e vantagem na salvaguarda', x.get('van') == ['tA'] and x['dano']['expr'] == '10', x); limpa()
    LA(17, 'face'); W(2500); a = E(P, 'fichaAberta().pv.atual'); arma("''"); ok('sem a subclasse, dano inteiro', E(P, 'fichaAberta().pv.atual') == a - 20, [a, E(P, 'fichaAberta().pv.atual')])
    LA(17, 'tesouros'); vez(); usa('fugasobre'); ok('atravessa a barreira', E(P, 'MAPA.tele&&MAPA.tele.nome') == 'Fuga Sobrenatural'); E(P, 'MAPA.tele=null')

    # ---- Dançarino das Sombras
    LA(17, 'sombras'); usa('projecaosombra', ['tO']); ok('Projeção: só nas sombras', not eco('ac'))
    usa_com('camuflasombra', 'sombra'); ok('Camuflagem: vantagem em Furtividade e desvantagem para quem ataca', conta('it.skv').get('furt') == 1 and 'Camuflagem Sombria' in vantAtq('tO', 'tA')[1], vantAtq('tO', 'tA'))
    ok('visão no escuro de 18 m', E(P, 'visaoNoEscuroDaFicha(fichaAberta())') >= 18, E(P, 'visaoNoEscuroDaFicha(fichaAberta())'))
    E(P, "pedeCondicoes(['tA'],['invisivel'],'Escondido',{src:'tA',atk:2,livre:1})"); W(500); usa_com('projecaosombra', '1', ['tO']); W(900); ok('Projeção: ataca e continua escondido', eco('ac') == 1 and 'Projeção' in tela() and bool(ef('tA', 'Escondido')), efs('tA')); E(P, 'COMBATE.sit=null;fechaJanela()')
    E(P, "efeitosDeTerAtacado({extra:{},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('tO')]},['tO'])"); W(500); ok('um ataque comum revela', not ef('tA', 'Escondido'))
    vez(); usa('formasombra'); ok('Forma: resistência não mágica e vantagem nas sombras', defesa('cortante') == 10 and defesa('cortante;m') == 20 and 'Forma de Sombra' in vantAtq()[0], [defesa('cortante'), vantAtq()])
    usa_com('camuflasombra', 'luz'); x = ef('tA', 'Forma de Sombra') or {}; ok('luz plena: desvantagem', x.get('aa') == -1 and x.get('sm') == -1 and not ef('tA', 'Camuflagem'), x)
    vez(); usa('umbralgratis'); ok('Umbral na forma: não gasta uso', plano() == 'sombrio' and gastos('Viagem Umbral') == 0 and ef('tA', 'Viagem')['vel'] == 2, plano()); turno('tO'); a = plano(); turno('tA'); ok('volta no começo do meu turno, só no meu', a == 'sombrio' and plano() == 'material', [a, plano()])
    vez(); usa('umbralgratis'); ok('uma vez por rodada', plano() == 'material'); vez(); usa('viagemumbral'); ok('ou gastando um uso', plano() == 'sombrio' and gastos('Viagem Umbral') == 1); turno('tA')

    # ---- Face Fantasmagórica
    LA(17, 'face'); ok('Intimidação treinada, com vantagem', conta('it.skv').get('inti') == 1 and conta('sk.inti') == 3 + conta('pb') and vant('sab', cond=['amedrontado']) != [], [conta('sk.inti'), vant('sab', cond=['amedrontado'])])
    usa('apavora', ['tO']); x = sv('Apavorante') or {}; ok('Ataque Apavorante: SAB, 1 minuto', x.get('cd') == CD() and x['cond'] == ['amedrontado'] and x['ef']['rep']['q'] == 'fim' and x['efOk']['n'] == 14400, x); limpa()
    vez(); usa('pavoratorm', ['tO']); ok('Pavor pede o medo', hp('tO') == 60); usa('intimidou', ['tO']); ok('Intimidei: amedrontado', 'amedrontado' in conds('tO'))
    fixa(P, 9); vez(); usa('pavoratorm', ['tO']); ok('Pavor: 4d10 na reação', hp('tO') == 60 - 40 and eco('re') == 1, hp('tO')); fixa(P)
    vez(); usa('pesadelofurt', ['tO']); ok('Pesadelo: some para ele', 'Pesadelo Furtivo' in vantAtq()[0] and 'Pesadelo Furtivo' in vantAtq('tO', 'tA')[1], [vantAtq(), vantAtq('tO', 'tA')])
    E(G, "(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{efs:undefined,cond:[],mon:{...t.dados.mon,imuC:'Amedrontado'}})})()"); W(500); vez(); usa('invertemedo', ['tO']); x = sv('Inversão') or {}; ok('17º: imune só ganha vantagem', x.get('van') == ['tO'] and x['ef']['fura'] == 1, x); limpa()
    usa('intimidou', ['tO']); ok('e o medo pega', 'amedrontado' in conds('tO')); LA(13, 'face'); usa('intimidou', ['tO']); ok('no 13º, imune é imune', 'amedrontado' not in conds('tO')); monstro('tO', imuC='')

    # ---- Lâmina Invisível
    LA(9, 'invisivel'); ok('Ataque Extra', E(P, 'quantosAtaques(fichaAberta())') >= 2)
    vez(); usa_com('laminaveloz', '0', ['tO']); W(900); ok('Lâmina Veloz: só com arma leve perfurante', gastos('Lâmina Veloz') == 1 and 'Lâmina Veloz' in tela() and J("armasPara(fichaAberta(),ehLevePerfurante)") == [['0', 'Adaga']], J("armasPara(fichaAberta(),ehLevePerfurante)"))
    ok('soma os dados do Furtivo no dano', E(P, 'dadosDoFurtivo(fichaAberta())') == '5d6' and '5d6' in J("danoEsperando||{}").get('expr', ''), J("danoEsperando||{}")); E(P, 'danoEsperando=null;fechaJanela()')
    LA(17, 'invisivel'); vez(); usa('laminafurtiva'); golpe = "{t:%d,n:12,c:true,s:'tO',ca:13}"; r = [J("(()=>{const f=fichaAberta(),o=reacoesDosLadinos(f,calcula(f),%s)[0];return o.fx(20).v})()" % (golpe % t)) for t in (16, 30)]; ok('Lâmina Furtiva: Prestidigitação no lugar da CA', r == [0, 20], r)
    ok('à distância, não', J("reacoesDosLadinos(fichaAberta(),calcula(fichaAberta()),{t:16,n:12,c:false,s:'tO',ca:13})") == []); E(P, "revideDaLaminaFurtiva('tO')"); W(900); ok('e revida', 'Lâmina Furtiva' in tela() and '9d6' in J("danoEsperando||{}").get('expr', '')); E(P, 'danoEsperando=null;fechaJanela()')
    vez(); usa('somenamultidao'); ok('some na multidão até atacar', 'invisivel' in conds('tA') and ef('tA', 'Desaparecer')['atk'] == 2)

    # ---- Larápio de Almas
    LA(17, 'larapio'); E(P, "mudaFicha(f=>{f.pv.atual=20});COMBATE.us={}"); W(400); usa('furtovida', ['tO']); x = sv('Furto de Vida') or {}; ok('Furto de Vida: CON e o dano do Furtivo', x.get('cd') == CD() and x['ef']['fere']['e'] == '54' and x['efOk']['fere']['e'] == '27', x); limpa()
    E(P, "pedeCondicoes(['tO'],[],'Furto de Vida',{src:'tA',fere:{e:'30',tp:'necrótico'}})"); W(1500); ok('falhou: o ladino recupera o mesmo', hp('tO') == 30 and E(P, 'fichaAberta().pv.atual') == 50, [hp('tO'), E(P, 'fichaAberta().pv.atual')])
    E(P, "pedeCondicoes(['tO'],[],'Furto de Vida (passou)',{src:'tA',fere:{e:'5',tp:'necrótico'}})"); W(1500); ok('passou: não recupera', hp('tO') == 25 and E(P, 'fichaAberta().pv.atual') == 50, [hp('tO'), E(P, 'fichaAberta().pv.atual')])
    usa('drenamistica', ['tO']); ok('um por turno, no lugar do Furtivo', not sv('Drenar')); E(P, "COMBATE.us={}"); vez(); usa('drenamistica', ['tO']); ok('Drenar: CAR', (sv('Drenar') or {}).get('at') == 'car'); limpa()
    usa_com('armadrenada', '4'); ok('arma drenada: +4 e mágica', (ef('tA', 'Arma dren') or {}).get('dm') == '+4' and E(P, 'armaDrenouMagia(fichaAberta(),fichaAberta().armas[0])'))
    usa('usurpaalma', ['tO']); ok('Usurpar a Alma: CON ou morre', (sv('Usurpar') or {}).get('ef', {}).get('zera') == 1); limpa()
    E(P, "pedeCondicoes(['tO'],[],'Usurpar a Alma',{src:'tA',zera:1})"); W(1500); ok('matou: vantagem em tudo', hp('tO') == 0 and vant('con') == [] and 'Alma usurpada' in J("vantagemNoTeste(MAPA.toks.get('tA'),'chk','for').v") and 'Alma usurpada' in J("vantagemNoTeste(MAPA.toks.get('tA'),'sv','for').v"), efs('tA'))
    LA(17, 'larapio'); usa('usurpaalma', ['tO']); ok('com 60 PV, não', not sv('Usurpar')); monstro('tG', tipoM='Constructo'); E(P, "COMBATE.us={}"); E(G, "(()=>{const a=MAPA.toks.get('tA'),b=MAPA.toks.get('tG');b.x=a.x;b.y=a.y-tamanhoDaCelula();gravaMovimento(b)})()"); W(500); usa('furtovida', ['tG']); ok('constructo não', not sv('Furto')); vez(); fixa(P, 19); usa('sentevida'); ok('Sentir Vida: conta os vivos', '2 criaturas vivas' in tela(), tela()[-400:]); fixa(P)

    # ---- Mimetizador
    LA(17, 'mimetizador'); ok('Enganação e Intuição', conta('sk.enga') == 3 + conta('pb') and conta('sk.intu') == 3 + conta('pb'))
    monstro('tO', nd='3', ac=[{'n': 'Garra', 'atk': '5', 'dano': '1d6'}, {'n': 'Sopro (Recarga 5-6)', 't': 'x'}], tr=[{'n': 'Faro Aguçado', 't': 'x'}])
    r = J("[false,true].map(l=>habilidadesCopiaveis({eu:MAPA.toks.get('tA'),ficha:fichaAberta()},l).map(x=>x[0]))") if usa('copiahab', ['tO']) or True else 0; ok('o que dá para copiar', r == [['Garra', 'Faro Aguçado'], ['Sopro (Recarga 5-6)']], r); E(P, 'fechaJanela()')
    fixa(P, 19); usa_com('copiahab', 'Garra', ['tO']); ok('copia por 1 hora', bool(ef('tA', 'Copiada: Garra')) and gastos('Copiar Habilidade') == 1, efs('tA'))
    usa_com('simulamagia', '4'); ok('Simular Conjuração até o 4º', bool(ef('tA', 'Magia copiada')))
    vez(); usa_com('usurpacarac', 'Garra', ['tO']); ok('Usurpar: CAR', (sv('Usurpar') or {}).get('at') == 'car'); limpa(); monstro('tO', nd='12'); usa_com('simulaavanc', 'Sopro (Recarga 5-6)', ['tO']); ok('ND alto demais', gastos('Simulação Avançada') == 0)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
