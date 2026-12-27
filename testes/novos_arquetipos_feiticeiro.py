"""Novos Arquétipos, feiticeiro: contas, reações, botões e efeitos conferidos no livro (40-ficha/235 e mod/ficha/235).
Uso: python testes/novos_arquetipos_feiticeiro.py"""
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

    pontos = lambda: J("(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>/pontos? de feiti/i.test(r.n));return +(f.res||{})[r.id]||0})()")
    FT = lambda n, sk, **x: N('feiticeiro', n, sk, slots={}, conc='', laminaEnc='', elemLinhagem='', climaAdaptado='', **x)
    espacos = lambda: J('fichaAberta().slots')
    turno = lambda t: (E(G, "efeitosNoTurno(entradaDoToken(MAPA.toks.get('%s')),'ini')" % t), W(1200))

    # ---- Espada
    FT(18, 'espada'); ok('corpo a corpo conta como mágico com espaço livre', J("['','r'].map(flag=>espadaDoFeiticeiroEhMagica(fichaAberta(),calcula(fichaAberta()),{flag}))") == [True, False])
    usa_com('magiaespada', '5'); d = danos().get('magiaespada') or {}; ok('Magia da Espada com espaço de 5º: +3d6 de energia e mais um ataque', d.get('e') == '3d6' and espacos().get('5') == 1 and E(P, "economiaDe(MAPA.toks.get('tA')).atq") == 1, [d, espacos()])
    vez(); usa('estilomist'); d = danos().get('estilomist') or {}; ok('Estilo Místico: 1d10 + nível em PV temporários e + CAR no 1º acerto', temp() == 28 and d.get('e') == '3' and gastos('Estilo Místico de Batalha') == 1, [temp(), d])
    vez(); usa_com('laminaenc', 'critico'); ok('Lâmina Encantada: crítico 19, 4 pontos e concentração', conta('crit') == 19 and pontos() == 4 and E(P, 'fichaAberta().conc') == 'Lâmina Encantada', [conta('crit'), pontos()])
    E(P, "mudaFicha(f=>{f.conc=''})"); W(800); ok('sem concentração, volta a 20', conta('crit') == 20)
    vez(); usa_com('laminaenc', 'fogo'); ok('ou +1d8 de fogo', (danos().get('laminaenc') or {}).get('e') == '1d8')
    FT(14, 'espada'); usa_com('laminaenc', 'vampirica'); E(P, "mudaFicha(f=>{f.pv.atual=20})"); W(400); acerta('cortante'); W(600); ok('ou necrótico que cura o mesmo tanto', hp('tO') == 54 and E(P, 'fichaAberta().pv.atual') == 26, [hp('tO'), E(P, 'fichaAberta().pv.atual')])

    # ---- Sangue
    FT(9, 'sangue'); pv0 = E(P, 'fichaAberta().pv.atual'); usa('sanguetruque'); r = [converte('Bola de Fogo'), J("(()=>{const d=magiaConvertida({nome:'Raio de Gelo'},{...MAGIAS_DND.porNome['raio de gelo']});return [d.tipo,d.dadoExtra]})()")]; ok('Sangue no truque: −2 PV e +1d6 só no truque', E(P, 'fichaAberta().pv.atual') == pv0 - 2 and r == [['fogo', ''], ['frio', '+1d6']], r)
    vez(); usa_com('sanguemagia', '2'); r = J("[circuloComSangue({lv:0}),circuloComSangue({lv:3,contas:calcula(fichaAberta())}),circuloComSangue({lv:3,contas:calcula(fichaAberta())})]"); ok('Sangue na magia: 3º vale 5º, uma vez, e sofre 2d6', r == [0, 5, 3] and E(P, 'fichaAberta().pv.atual') == pv0 - 14, r)
    vez(); usa_com('sanguemagia', '4'); r = E(P, "circuloComSangue({lv:4,contas:calcula(fichaAberta())})"); ok('sem passar do maior círculo que tem', r == 5, r)
    E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(300); vez(); usa_com('energiarev', '3'); ok('Energia Revigorante: 4d6, 2 pontos e o espaço', E(P, 'fichaAberta().pv.atual') == 29 and pontos() == 2 and espacos().get('3') == 1, [E(P, 'fichaAberta().pv.atual'), pontos()])
    FT(18, 'sangue'); monstro('tO', tipoM='Humanoide'); usa_com('vascular', '8', ['tO']); x = sv('Vascular') or {}; ok('Ataque Vascular com 8 pontos: 10d6 e sangra 4d6', x.get('dano', {}).get('expr') == '10d6' and x['ef']['per']['e'] == '4d6' and x['ef']['n'] == 3 and pontos() == 8, x); limpa()
    vez(); usa_com('fontesangue', '5'); ok('Fonte de Sangue: 5d6 por 5 pontos, uma vez', pontos() == 3 and gastos('Fonte de Sangue') == 1, pontos())
    monstro('tG', tipoM='Constructo'); E(P, "mudaFicha(f=>{f.res={}})"); W(300); vez(); usa_com('vascular', '4', ['tG']); ok('constructo não sangra', not sv('Vascular'))

    # ---- Linhagem Elemental
    FT(18, 'elemental'); usa('convertelinhagem'); ok('pede o elemento antes', E(P, "economiaDe(MAPA.toks.get('tA')).bo") is None)
    usa_com('elemlinhagem', 'frio'); ok('resistência ao elemento', defesa('frio') == 10); usa('convertelinhagem'); r = converte('Bola de Fogo'); ok('converte a magia, sem dado extra', r == ['frio', ''], r)
    ok('9º: as magias passam pela resistência ao frio', 'frio' in E(P, "marcasDaMagia(fichaAberta(),MAGIAS_DND.porNome['cone de frio'])"), E(P, "marcasDaMagia(fichaAberta(),MAGIAS_DND.porNome['cone de frio'])"))
    usa_com('elemlinhagem', 'fogo'); vez(); usa('dadivalinhagem'); x = ef('tA', 'Dádiva') or {}; ok('Dádiva do fogo: imune e queima quem acerta', x.get('ret') == '1d6' and defesa('fogo') == 0, [x, E(P,'fichaAberta().elemLinhagem'), J("economiaDe(MAPA.toks.get('tA'))"), efs('tA'), P.locator('body').inner_text()[-300:]])
    vez(); usa('corpoelem'); ok('Corpo Elemental gasta 5 pontos', pontos() == 5)

    # ---- Aberrante
    FT(18, 'aberrante'); a = J("armasDosLivros(fichaAberta()).map(a=>[a.nome,a.dado,a.flag])"); ok('Tentáculo na lista de ataques', ['Tentáculo (ação bônus)', '1d4', 'f'] in a, a)
    ok('Mente Insondável: resiste a psíquico e tem vantagem contra encanto', defesa('psíquico') == 10 and 'Mente Insondável' in J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:{at:'sab',cond:['enfeiticado']}}).v"), defesa('psíquico'))
    usa('olharlouco', ['tO']); x = sv('Olhar') or {}; ok('Olhar Enlouquecedor: SAB; quem passa sofre 4d6', x.get('at') == 'sab' and x['efOk']['fere']['e'] == '4d6' and 'd100' in x['ef']['nt'], x); limpa()
    vez(); usa('reinodistante'); ok('Reino Distante: aberrações até ND 10', 'ND 10' in M2(P) and 'ND 11' not in M2(P), M2(P)[:300])

    # ---- Abissal
    FT(18, 'abissal'); ok('Influência Abissal: vantagem e magias', J('calcula(fichaAberta()).it.skv') == {'pers': 1, 'inti': 1} and {'Enfeitiçar Pessoa', 'Medo'} <= {m['nome'] for m in J('magiasSempreDaFicha(fichaAberta())')} and defesa('fogo') == 10)
    perto(); usa('aurafogo'); ok('Aura de Fogo: 3 pontos', pontos() == 3); turno('tO'); ok('não queima no turno do inimigo', hp('tO') == 60, hp('tO')); E(P, "mudaFicha(f=>{f.pv.atual=50})"); fixa(G, 5); turno('tA'); ok('queima no começo do meu turno, só os outros', hp('tO') == 48 and E(P, 'fichaAberta().pv.atual') == 50, [hp('tO'), E(P, 'fichaAberta().pv.atual')])
    vez(); usa('aurafogo'); ok('de novo: apaga, sem gastar pontos', not ef('tA', 'Aura') and pontos() == 3)
    vez(); usa('resistedem'); ok('Resistência Demoníaca', [defesa('cortante'), defesa('cortante;m')] == [10, 20] and 'Resistência Demoníaca' in vantMagia() and pontos() == 8, pontos())

    # ---- Mutável
    FT(18, 'mutavel'); usa_com('adaptaclima', 'gelado'); ok('Adaptação ao gelo: resiste a frio', defesa('frio') == 10 and defesa('fogo') == 20)
    ok('Metabolismo e Mutação: imune a veneno, sem críticos', defesa('veneno') == 0 and E(P, "imuneCondicao(MAPA.toks.get('tA'),'envenenado')") and critico())
    golpe = "{t:22,n:15,c:true,s:'tO',ca:12}"; r = [[k for k in reacoes(20, tipo, golpe) if 'Pele' in k] for tipo in ('fogo', 'cortante')]; ok('Pele Reflexiva: só contra dano que não é físico, uma opção', len(r[0]) == 1 and not r[1], r)
    E(P, "perguntaSeReflete('tO','fogo')"); W(300); A_(P, 'refleteapele', v='1'); W(800); ok('devolve com um espaço de 1º: 2d8 + CAR', hp('tO') == 60 - 15 and espacos().get('1') == 1, [hp('tO'), espacos()])
    E(P, "mudaFicha(f=>{f.pv.atual=30})"); W(500); turno('tA'); ok('recupera 1 PV no começo do turno', E(P, 'fichaAberta().pv.atual') == 31, E(P, 'fichaAberta().pv.atual'))
    vez(); usa('metabolismo'); ok('Metabolismo: 2d6 + CON por 2 pontos', E(P, 'fichaAberta().pv.atual') == 46 and pontos() == 2, E(P, 'fichaAberta().pv.atual'))
    E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(400); E(P, "danoNaFicha(MAPA.toks.get('tA'),8,'fogo','Orc',false,false,null)"); W(700); r = J("fichaAberta().morte"); ok('cai estável', r['s'] == 3 and r['f'] == 0, r)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
