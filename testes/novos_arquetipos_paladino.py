"""Novos Arquétipos, paladino: auras, contas, reações, botões e efeitos conferidos no livro (40-ficha/240 e mod/ficha/240).
Uso: python testes/novos_arquetipos_paladino.py"""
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

    A = lambda **x: {'tipo': 'concussão', 'flag': '', 'attr': 'auto', 'prof': True, 'bonus': 0, 'props': [], 'ativa': True, 'kg': 0, **x}
    ESPADA, ARCO = A(nome='Espada longa', base='Espada longa', dado='1d8', tipo='cortante'), A(nome='Arco longo', base='Arco longo', dado='1d8', tipo='perfurante', flag='r', props=['municao'])
    def PA(n, sk, **x):
        limpa(); E(G, "['tO','tB','tG','tA'].forEach(i=>{const t=MAPA.toks.get(i);salvaDadosDoToken(t,{efs:[],cond:[],...(i==='tA'?{}:{hp:i==='tB'?10:60})})})")
        N('paladino', n, sk, **{'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, **x}); E(P, "mudaFicha(f=>{f.attr.car=18})"); W(500)
    canal = lambda: gastos('canal_p')
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    tela = lambda: P.locator('body').inner_text()
    ajuste = lambda t, **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('%s'),{dados:%s})" % (t, json.dumps({'at': 'sab', **d})))
    vira = lambda t, m: (E(G, "efeitosNoTurnoSemZonas({dados:{tok:'%s'},id:'x'},'%s')" % (t, m)), W(1500))
    golpe = lambda arma='Espada longa', tipo='cortante', alvo='tO', s='tA': J("(()=>{const p={alvos:['%s'],atq:{'%s':{s:'%s'}},expr:'1d8+3',tipo:'%s',label:'Dano · %s'};efeitoDanoMuda(p);return {x:partesDoDano(p.expr,p.tipo),p:p.partes||null,nl:p.nl||0,label:p.label}})()" % (alvo, alvo, s, tipo, arma))
    ca = lambda: E(P, "infoDoToken(MAPA.toks.get('tA')).ca")
    zera = lambda: (E(P, "mudaFicha(f=>{f.res={}});COMBATE.us={}"), vez(), W(400))
    perto()

    # ---- Danação
    PA(7, 'danacao'); ok('magias do juramento', {'Perdição', 'Coroa da Loucura'} <= {m['nome'] for m in J('magiasSempreDaFicha(fichaAberta())')})
    ok('Aura: inimigo perto sem reações, longe com', E(P, "[semReacoes(MAPA.toks.get('tO')),semReacoes(MAPA.toks.get('tB')),semReacoes(MAPA.toks.get('tG'))]") == [True, False, False])
    ok('Aura: −CAR contra medo', ajuste('tO', cond=['amedrontado'])['dd'] == [['-4', 'Aura de Danação']] and ajuste('tO', cond=['caido'])['dd'] == [], ajuste('tO', cond=['amedrontado']))
    monstro('tO', imuC='Amedrontado'); ok('imunidade ao medo cai, com vantagem', not E(P, "imuneCondicao(MAPA.toks.get('tO'),'amedrontado')") and ajuste('tO', cond=['amedrontado'])['v'] != []); monstro('tO', nd='12'); ok('ND maior continua imune', E(P, "imuneCondicao(MAPA.toks.get('tO'),'amedrontado')") is True); monstro('tO', imuC='', nd='1')
    usa_com('laminamaldicao', '0'); ok('Lâmina Amaldiçoada', canal() == 1 and ef('tA', 'Lâmina')['nt'] == 'Espada longa'); acerta('perfurante', 'Arco longo'); ok('outra arma não amaldiçoa', not ef('tO', 'Golpe amal')); acerta('cortante', 'Espada longa'); x = ef('tO', 'Golpe amal') or {}; ok('−1d6 no ataque e no dano', x.get('da') == '-1d6' and x.get('dm') == '-1d6', x)
    vez(); usa('medoparalisa', ['tO']); x = sv('Medo Par') or {}; ok('Medo Paralisante: SAB', x.get('at') == 'sab' and x['ef']['rep']['longe'] == 3 and x['cd'] == 8 + 3 + 4, x); limpa()
    E(P, "pedeCondicoes(['tO'],['amedrontado'],'Medo Paralisante',{src:'tA',n:10,q:'ini',anc:'src',rep:{at:'sab',cd:15,q:'fim',longe:3},mais:{src:'tA',n:10,q:'ini',anc:'src',rot:' (parado)',vel0:1,uma:1,seCond:'amedrontado'}})"); W(700)
    ok('parado, e perto não repete', J("deslocamentoDe(MAPA.toks.get('tO'))")['v'] == 0 and E(P, "podeRepetirAgora(MAPA.toks.get('tO'),efeitosDoToken(MAPA.toks.get('tO')).find(e=>e.rep))") is False)
    E(P, "efeitosDeQuemAtacou(MAPA.toks.get('tA'),[MAPA.toks.get('tO')],false,true)"); W(600); ok('atacado, volta a andar com medo', J("deslocamentoDe(MAPA.toks.get('tO'))")['v'] > 0 and 'amedrontado' in conds('tO'), J("deslocamentoDe(MAPA.toks.get('tO'))"))
    PA(20, 'danacao'); E(G, "(()=>{const o=MAPA.toks.get('tO'),g=MAPA.toks.get('tG');g.x=o.x+2*tamanhoDaCelula();g.y=o.y;gravaMovimento(g)})()"); W(600)
    usa('pesadelo', ['tO']); x = sv('Pesadelo') or {}; ok('Pesadelo Interior', x.get('dano', {}).get('expr') == '4d10' and x['dano']['metade'] and x['ef']['src'] == 'tG' and x['ef']['per']['e'] == '2d10', x); limpa()
    vez(); usa('medorecorre', ['tO']); ok('Medo Recorrente', ef('tO', 'Recorrente')['aa'] == -1 and eco('bo') == 1)

    # ---- Equilíbrio
    PA(7, 'equilibrio'); monstro('tO', res='fogo', imu='frio'); ok('Aura de Equidade: resistência some, imunidade vira metade', defesa('fogo', 'tO') == 20 and defesa('frio', 'tO') == 10, [defesa('fogo', 'tO'), defesa('frio', 'tO')]); monstro('tO', res='', imu='')
    ok('a sua ficha não ganha resistência', defesa('cortante') == 20); usa('combsingular', ['tO']); W(400)
    v = lambda a, b: J("vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('%s'),null,{t:'cac',n:1.5}).v" % (a, b)); ok('Combate Singular: vantagem dos dois lados', 'Combate Singular' in v('tA', 'tO') and 'Combate Singular' in v('tO', 'tA') and 'Combate Singular' not in v('tA', 'tG'))
    ok('metade do dano com os outros', J("[['tG','tA'],['tO','tA'],['tB','tA'],['tG','tO'],['tB','tG']].map(([a,o])=>dueloReduz(MAPA.toks.get(a),o,20))") == [10, 20, 10, 10, 20], J("[['tG','tA'],['tO','tA'],['tB','tA'],['tG','tO'],['tB','tG']].map(([a,o])=>dueloReduz(MAPA.toks.get(a),o,20))"))
    vez(); usa('sacrifglorioso'); h = hp('tB'); vira('tB', 'fim'); ok('Sacrifício: aliado +2 no fim do turno', ef('tA', 'Sacrif')['per']['e'] == '1d4' and hp('tB') == h + 2, [h, hp('tB')])
    PA(15, 'equilibrio'); s = J("(()=>{const d=danosExtras(fichaAberta(),calcula(fichaAberta())).find(x=>x.id==='smite');return [d.tp,d.e(1),d.e(3),d.e(5)]})()"); ok('Destruição Igualitária: 3d8 a 6d8 de energia', s == ['energia', '3d8', '5d8', '6d8'], s)
    PA(20, 'equilibrio'); usa('trazequilibrio', ['tO']); ok('só ferido', gastos('Trazer o Equilíbrio') == 0); E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(500); fixa(P, 19); usa('trazequilibrio', ['tO']); W(1200); fixa(P)
    ok('Trazer o Equilíbrio: volta à metade e o alvo sofre', E(P, "fichaAberta().pv.atual===Math.floor(calcula(fichaAberta()).pv/2)") and hp('tO') < 60, [E(P, 'fichaAberta().pv.atual'), hp('tO')])

    # ---- Liberdade
    PA(7, 'liberdade'); ok('Aura de Libertação', ajuste('tB', cond=['contido'])['v'] == ['Aura de Libertação'] and ajuste('tA', cond=['agarrado'])['v'] == ['Aura de Libertação'] and ajuste('tO', cond=['contido'])['v'] == [], ajuste('tB', cond=['contido']))
    usa('mantoanarquico'); c0 = ca(); fixa(G, 2); vira('tA', 'ini'); W(700); ok('Manto: ímpar na CA', ca() == c0 + 3, [c0, ca()]); fixa(G, 3); vira('tA', 'ini'); W(700); ok('Manto: par no ataque', (ef('tA', 'Manto: ataque') or {}).get('da') == '4' and ca() == c0, efs('tA'))
    vez(); usa('toquelivre'); ok('Toque sem condição não gasta', canal() == 1); E(P, "pedeCondicoes(['tA'],['paralisado'],'Teste',{src:'tO',livre:1})"); W(600); usa('toquelivre'); W(700); ok('Toque Libertador em si, mesmo paralisado', 'paralisado' not in conds('tA') and E(P, "imuneCondicao(MAPA.toks.get('tA'),'paralisado')") and canal() == 2, conds('tA'))
    PA(20, 'liberdade'); ok('Espírito Livre', E(P, "imuneCondicao(MAPA.toks.get('tA'),'enfeiticado')") is True); usa_com('viajamundos', 'srd_unicorn'); W(1500); r = chamados('Viajar pelos Mundos'); ok('portal: unicórnio, com espaço de 5º', len(r) == 1 and J('fichaAberta().slots').get('5') == 1, r)

    # ---- Misericórdia
    PA(7, 'misericordia'); ok('Aura de Resiliência para os dois', defesa('veneno') == 10 and defesa('necrótico', 'tB') == 10 and defesa('necrótico', 'tO') == 20 and defesa('cortante') == 20, [defesa('veneno'), defesa('necrótico', 'tB'), defesa('cortante')])
    ok('cair ali já estabiliza', J("(()=>{const f=clone(fichaAberta());return [quedaNaAura(f),f.morte]})()")[1] == {'s': 3, 'f': 0})
    usa('atqmisericord'); g = golpe(); ok('Ataque Misericordioso: radiante e não mata', g['p'][0][1] == 'radiante' and g['nl'] == 1 and ef('tB', 'Misericordioso'), g); monstro('tO', tipoM='Morto-vivo'); g = golpe(); ok('+1d6 em morto-vivo, que morre', g['p'][-1] == ['1d6', 'radiante'] and g['nl'] == 0, g)
    vez(); usa('guardiaovida', ['tO']); x = sv('Guardião') or {}; ok('Guardião no morto-vivo: vulnerável', 'cortante' in (x.get('ef') or {}).get('vul', ''), x); limpa(); monstro('tO', tipoM='Humanoide')
    E(P, "mudaFicha(f=>{f.res={}})"); vez(); usa('guardiaovida', ['tB']); W(500); a = E(P, 'fichaAberta().pv.atual'); h = hp('tB'); E(G, "aplicaDanoDe('tO','tB',8,'cortante','x')"); W(1200); ok('Guardião da Vida: metade no aliado, o mesmo em você', hp('tB') == h - 4 and E(P, 'fichaAberta().pv.atual') == a - 4, [h, hp('tB'), a, E(P, 'fichaAberta().pv.atual')])
    E(G, "aplicaDanoDe('tO','tB',2,'fogo','x')"); W(900); ok('fogo não passa', E(P, 'fichaAberta().pv.atual') == a - 4)
    PA(20, 'misericordia'); usa('virtudevida', ['tB']); W(500); ok('Virtude da Vida: 70 PV', hp('tB') == 40 and gastos('Virtude da Vida') == 1); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{hp:3})"); W(400); vez(); usa('martir'); W(900); ok('Mártir: cura aliados e fere você', hp('tB') > 3 and not sv('Mártir') and E(P, "fichaAberta().pv.atual<calcula(fichaAberta()).pv"), hp('tB'))

    # ---- Ordenação
    PA(7, 'ordenacao'); ok('Aura de Autoridade', 'Aura de Autoridade' in J("vantagemNoTeste(MAPA.toks.get('tO'),'sv','car').d") and 'Aura de Autoridade' in J("vantagemNoTeste(MAPA.toks.get('tO'),'chk','car').d") and J("vantagemNoTeste(MAPA.toks.get('tO'),'sv','sab').d") == [] and J("vantagemNoTeste(MAPA.toks.get('tB'),'sv','car').d") == [])
    usa('incentivagrupo'); ok('Incentivar: +CAR no dano', ef('tB', 'Incentivar')['dm'] == '4'); vez(); usa_com('proibicao', 'parado', ['tO']); x = sv('Proibição') or {}; ok('Proibição: contido', x.get('cond') == ['contido'] and x['at'] == 'car' and x['ef']['rep']['at'] == 'car', x); limpa()
    PA(20, 'ordenacao'); ok('Vontade Indomável', J("[foraDaVontade({nome:'Comando'},['tA','tB']),foraDaVontade({nome:'Bola de Fogo'},['tA'])]") == [['tB'], ['tA']] and E(P, "imuneCondicao(MAPA.toks.get('tA'),'enfeiticado')"))
    usa('sentencamorte', ['tO']); x = sv('Sentença') or {}; ok('Sentença de Morte', x.get('at') == 'car' and x['ef']['zera'] == 1 and gastos('Sentença de Morte') == 1, x); limpa()

    # ---- Pureza
    PA(15, 'pureza'); al = lambda: J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])"); ok('antes, 1,5 m', al()['n'] == 1.5); usa('golpelonge'); g = golpe(); ok('Golpes Longínquos: 9 m, energia, voo 15', al()['t'] == 'dist' and al()['r'] == [9, 9] and g['p'][0][1] == 'energia' and g['nl'] == 0 and ef('tA', 'Golpes')['vv'] == 15, [al(), g])
    ok('Destruição Divina com o arco', E(P, "danosExtras(fichaAberta(),calcula(fichaAberta())).find(x=>x.id==='smite').w({corpo:false})") is True)
    ok('sem o botão antes', not tem_botao('curapureza')); vez(); usa('mantempureza'); h = hp('tB'); usa('curapureza', ['tB']); W(500); ok('Manter a Pureza: +CAR PV', tem_botao('curapureza') and hp('tB') == h + 4, [h, hp('tB')])
    monstro('tO', tipoM='Morto-vivo'); usa('barraimpuro', ['tO']); x = sv('Integridade') or {}; ok('Aura de Integridade: morto-vivo com desvantagem', x.get('des') == ['tO'] and x['at'] == 'car', x); limpa(); monstro('tO', tipoM='Celestial'); usa('barraimpuro', ['tO']); ok('celestial passa', not sv('Integridade'))
    PA(20, 'pureza'); usa('flechaassassina', ['tO']); ok('Flecha não vale em celestial', gastos('Flecha Assassina') == 0); monstro('tO', tipoM='Humanoide', at={'for': 16, 'des': 10, 'con': 1, 'int': 8, 'sab': 8, 'car': 8}); fixa(P, 13); usa('flechaassassina', ['tO']); W(1500); fixa(P); ok('Flecha Assassina: 0 PV se falhar', hp('tO') == 0 or 'passou' in tela(), hp('tO'))

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
