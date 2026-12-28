"""Traços de espécie que eram só texto (40-ficha/242 e mod/ficha/242): armas naturais, alcance, ajudas quando erra ou falha,
botões e escolhas. Uso: python testes/tracos_de_especie.py"""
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
    gastos = lambda n: E(P, "(()=>{const r=recursoDaEspecie(fichaAberta(),null,'%s');return r?+(fichaAberta().res||{})[r.id]||0:-1})()" % n)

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
    def RA(esp, sis='2024', n=5, **x):
        limpa(); E(P, "COMBATE.us={}"); E(G, "['tO','tB','tG','tA'].forEach(i=>{const t=MAPA.toks.get(i);salvaDadosDoToken(t,{efs:[],cond:[],...(i==='tA'?{}:{hp:i==='tB'?10:60})})})")
        ficha(um('guerreiro', n, ''), **{'sis': sis, 'especie': esp, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'res': {}, 'hd': [0], 'insp': False, 'magiaInterior': '', 'adaptacoes': None, 'letargia': 0, **x}); E(P, "mudaFicha(f=>{f.attr.con=14;f.attr.for=16;f.attr.des=14;f.attr.car=14})"); W(400); E(P, "sincronizaArmasDosLivros(fichaAberta())"); W(400)
    nomes = lambda: J("fichaAberta().armas.map(a=>a.nome)")
    resg = lambda **t: J("resgatesDosTracos(fichaAberta(),calcula(fichaAberta()),%s).map(o=>[o.n,o.soma||o.passa])" % json.dumps({'tot': 12, 'cd': 14, 'n': 8, 'cond': [], **t}))
    dash = lambda: (E(P, "gravaEconomia(MAPA.toks.get('tA'),{dx:1,mv:6})"), W(400))
    v = lambda a='tA', b='tO', al="{t:'cac',n:1.5}": J("vantagemNoAtaque(MAPA.toks.get('%s'),MAPA.toks.get('%s'),null,%s)" % (a, b, al))
    ataca = lambda acertou=True, alvo='tO', arma=0, extra="{t:'cac',n:1.5}": (E(P, "efeitosDeTerAtacado({extra:{alc:%s,sitW:fichaAberta().armas[%d]},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('%s')]},%s)" % (extra, arma, alvo, "['%s']" % alvo if acertou else '[]')), W(900))
    marca = lambda *t: E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i))})()" % json.dumps(list(t)))
    anda = lambda m: (E(P, "gravaEconomia(MAPA.toks.get('tA'),{mv:%s})" % m), W(400))
    rapido = lambda x: E(P, "caRapida(MAPA.toks.get('tA'),'%s')" % x)
    canal = lambda: gastos('canal_p')
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    tela = lambda: P.locator('body').inner_text()
    ajuste = lambda t, **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('%s'),{dados:%s})" % (t, json.dumps({'at': 'sab', **d})))
    vira = lambda t, m: (E(G, "efeitosNoTurnoSemZonas({dados:{tok:'%s'},id:'x'},'%s')" % (t, m)), W(1500))
    golpe = lambda arma='Espada longa', tipo='cortante', alvo='tO', s='tA': J("(()=>{const p={alvos:['%s'],atq:{'%s':{s:'%s'}},expr:'1d8+3',tipo:'%s',label:'Dano · %s'};efeitoDanoMuda(p);return {x:partesDoDano(p.expr,p.tipo),p:p.partes||null,nl:p.nl||0,label:p.label}})()" % (alvo, alvo, s, tipo, arma))
    ca = lambda: E(P, "infoDoToken(MAPA.toks.get('tA')).ca")
    zera = lambda: (E(P, "mudaFicha(f=>{f.res={}});COMBATE.us={}"), vez(), W(400))
    perto()

    # ---- armas naturais: todas as espécies de D&D que têm
    for esp, arma, dado in (('centauro', 'Cascos', '1d6'), ('leonino', 'Garras', '1d4'), ('minotauro', 'Chifres', '1d6'), ('satiro', 'Chifrada', '1d6'), ('tortuga', 'Garras', '1d6'), ('tauren_mulgore', 'Chifres', '1d6'), ('dhampir24', 'Mordida Vampírica', '1d4')):
        RA(esp); a = J("fichaAberta().armas.filter(a=>a.livro).map(a=>[a.nome,a.dado])"); ok(esp + ': arma natural na lista', [arma, dado] in a and len(a) == 1, a)
    RA('centauro', '2014'); ok('2014: cascos 1d4', J("fichaAberta().armas.filter(a=>a.livro).map(a=>a.dado)") == ['1d4']); RA('aarakocra'); ok('quem já tinha não repete', nomes().count('Garras') == 1, nomes())

    # ---- ataque
    RA('bugbear'); ok('Membros Longos: 3 m no seu turno', J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])")['n'] == 3)
    E(G, "(()=>{const o=MAPA.toks.get('tO'),a=MAPA.toks.get('tA');window.__x0=o.x;o.x=a.x+40*tamanhoDaCelula();gravaMovimento(o)})()"); W(700); L = "{t:'dist',r:[45,180],base:'Arco longo'}"
    longe = 'longo alcance' in v('tA', 'tO', L)['d']; RA('aven_falcao'); ok('Olhos de Falcão: longe sem desvantagem', longe and 'longo alcance' not in v('tA', 'tO', L)['d'], [longe, v('tA', 'tO', L)])
    RA('giff'); ok('Giff: só com arma de fogo', 'longo alcance' in v('tA', 'tO', L)['d'] and 'longo alcance' not in v('tA', 'tO', "{t:'dist',r:[9,180],base:'Pistola'}")['d']); ok('Centelha Astral: +proficiência de energia', danos().get('centelha', {}).get('e') == '3' and danos()['centelha']['tp'] == 'energia', danos()); E(G, "(()=>{const o=MAPA.toks.get('tO');o.x=window.__x0;gravaMovimento(o)})()"); W(600)
    for esp, acertou, sai in (('humano_kessig', False, True), ('pandaren', False, False), ('pandaren', True, True), ('humano', True, False)):
        RA(esp); vez(); E(P, "gravaEconomia(MAPA.toks.get('tA'),{fe:[]})"); W(300); ataca(acertou); ok(esp + (' acertou' if acertou else ' errou') + ': ' + ('sai sem revide' if sai else 'leva revide'), ('tO' in (J("economiaDe(MAPA.toks.get('tA'))").get('fe') or [])) == sai, J("economiaDe(MAPA.toks.get('tA'))"))
    RA('autognomo'); ok('Feito para o Sucesso: 1d4 no ataque que errou por pouco', [x['d']['id'] for x in J("ajudasNoErro(fichaAberta(),3)")] == ['feitosucesso'] and J("ajudasNoErro(fichaAberta(),5)") == []); ok('e na salvaguarda', resg() == [['Feito para o Sucesso', '1d4']], resg())
    RA('glitchling'); ok('Equilibrar o Caos: 8 vale 10', resg() == [['Equilibrar o Caos', '2']] and resg(n=11) == [] and [x['mx'] for x in J("caosNoErro(fichaAberta(),7,3)")] == [3] and J("caosNoErro(fichaAberta(),7,4)") == [], resg())
    RA('khoravar'); ok('Resiliência à Letargia', resg(cond=['inconsciente'], n=12) == [['Resiliência à Letargia', 1]] and resg(n=12) == []); E(P, "mudaFicha(f=>{f.letargia=2})"); W(200); ok('só depois dos descansos', resg(cond=['inconsciente'], n=12) == []); E(P, "act.longo()"); W(500); ok('cada descanso longo conta', J('fichaAberta().letargia') == 1)

    # ---- d20 e Inspiração
    RA('khenra', '2014'); ok('Khenra sem o gêmeo: imune a medo', E(P, "imuneCondicao(MAPA.toks.get('tA'),'amedrontado')") is True); usa('gemeokhenra'); ok('com o gêmeo: o 1 rola de novo', E(P, "imuneCondicao(MAPA.toks.get('tA'),'amedrontado')") is False and E(P, 'temSorteDoHalfling(fichaAberta())') is True)
    RA('troll_zandalari'); E(P, "favorDosLoa(fichaAberta(),2)"); W(1100); ok('Loa: 2 não dá nada', not J('!!fichaAberta().insp')); E(P, "favorDosLoa(fichaAberta(),1)"); W(1100); ok('Favor dos Loa: 1 dá Inspiração', J('!!fichaAberta().insp'))
    RA('troll_amani', hd=[2], insp=True); E(P, "gastaInspiracao(fichaAberta())"); W(400); ok('Vigor Amani: volta um dado de vida', J('fichaAberta().hd["0"]') == 1, J('fichaAberta().hd'))
    RA('humano'); E(P, "act.longo()"); W(500); ok('Engenhoso: Inspiração no descanso longo', J('!!fichaAberta().insp'))
    RA('draenei_draenei'); E(P, "presencaHeroica(fichaAberta(),{nome:'Bola de Fogo'})"); W(300); ok('outra magia não dá', not J('!!fichaAberta().insp')); E(P, "presencaHeroica(fichaAberta(),{nome:'Palavra Curativa'})"); W(400); ok('Presença Heroica', J('!!fichaAberta().insp') and gastos('Presença Heroica') == 1, J('tracosDe(fichaAberta()).mag'))

    # ---- testes, escolhas
    RA('gnomo_profundo'); usa('camufla'); ok('Camuflagem: vantagem no próximo', conta('it.skv').get('furt') == 1 and gastos('Camuflagem Svirfneblin') == 1); E(P, "act.skr({dataset:{v:'furt'}})"); W(500); ok('só um teste', conta('it.skv').get('furt') is None, conta('it.skv'))
    RA('duskling'); d0 = conta('desl'); usa_com('magiainterior', 'mobilidade'); ok('Magia Interior: mobilidade', conta('desl') == d0 + 3); usa_com('magiainterior', 'ardor'); ok('trocar gasta uso; ardor contra medo', gastos('Trocar Magia Interior') == 1 and vant('sab', cond=['amedrontado']) == ['Ardor'] and conta('desl') == d0, [gastos('Trocar Magia Interior'), vant('sab', cond=['amedrontado'])])
    RA('hibrido_simic', '2014'); c0 = conta('ca'); usa_com('adaptaanimal', 'escalada'); usa_com('adaptaanimal5', 'carapaca'); ok('Simic: carapaça', conta('ca') == c0 + 1, [c0, conta('ca')]); usa_com('adaptaanimal5', 'cuspe'); vez(); usa('cuspeacido', ['tO']); x = sv('Cuspe') or {}; ok('cuspe ácido', x.get('dano', {}).get('expr') == '2d10' and x['cd'] == 8 + 3 + 2 and J('fichaAberta().res.cuspeacido') == 1, x); limpa()
    RA('hibrido_simic', '2014', n=4, adaptacoes={'a': 'planar', 'b': 'carapaca'}); ok('antes do 5º não vale', not tem_botao('adaptaanimal5') and E(P, "adaptouSe(fichaAberta(),'carapaca')") is False)
    RA('tiefling_abissal', '2014', magias=[]); usa('arcanaabissal'); usa('arcanaabissal'); m_ = J("fichaAberta().magias.filter(m=>m.tag==='Arcana Abissal').map(m=>m.nv)"); ok('Arcana Abissal: três magias, sem acumular', sorted(m_) == [0, 2, 2], m_)

    # ---- botões na mesa
    RA('leonino'); usa('rugidoleao'); x = sv('Rugido') or {}; ok('Rugido: SAB, CD de CON', x.get('at') == 'sab' and x['cond'] == ['amedrontado'] and x['cd'] == 13, x); limpa()
    RA('draconato_metalico'); usa_com('sopmetalico', 'repulsao', ['tO']); x = sv('Metálico') or {}; ok('Sopro Metálico: repulsão', x.get('at') == 'for' and x['ef']['mt'] == 6 and x['cond'] == ['caido'], x); limpa()
    RA('minotauro'); vez(); usa('chifresempurra', ['tO']); ok('Chifres pedem um acerto antes', not sv('Marteladores')); ataca(); usa('chifresempurra', ['tO']); x = sv('Marteladores') or {}; ok('Chifres Marteladores', x.get('cd') == 14 and x['ef']['mt'] == 3 and eco('bo') == 1, x); limpa()
    vez(); usa('investchifre', ['tO']); ok('Investida pede a corrida', not eco('bo')); dash(); usa('investchifre', ['tO']); ok('Investida Chifruda', eco('bo') == 1)
    RA('tauren_mulgore'); vez(); usa('pisaoguerra', ['tO']); x = sv('Pisão') or {}; ok('Pisão de Guerra', x.get('cond') == ['atordoado'] and x['cd'] == 14, x); limpa(); RA('tauren_altamontanha'); vez(); usa('investemontanha', ['tO']); x = sv('Montanha') or {}; ok('Investida da Montanha', x.get('dano', {}).get('expr') == '6' and eco('des') == 1, x); limpa()
    RA('terrano'); h = hp('tB'); vez(); usa('azerita', ['tO', 'tB']); W(500); x = sv('Azerita') or {}; ok('Surto de Azerita: cura e fere', hp('tB') > h and x.get('dano', {}).get('expr') == '2d10' and x['alvos'] == ['tO'], [h, hp('tB'), x]); limpa()
    RA('renegado'); E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(300); usa('toquetumulo', ['tO']); W(900); ok('Toque do Túmulo: fere e cura igual', 60 - hp('tO') == E(P, 'fichaAberta().pv.atual') - 5 > 0, [hp('tO'), E(P, 'fichaAberta().pv.atual')])
    RA('lupino'); vez(); ataca(); usa_com('boteferal', 'cai', ['tO']); ok('Bote Feral', (sv('Bote') or {}).get('cond') == ['caido']); limpa(); usa_com('boteferal', 'cai', ['tO']); ok('1×/turno', not sv('Bote'))
    RA('tortuga'); vez(); c0 = ca(); usa('casco'); W(400); ok('Casco: +4, parado, vantagem em FOR e CON', ca() == c0 + 4 and 'caido' in conds('tA') and J("deslocamentoDe(MAPA.toks.get('tA'))")['v'] == 0 and all(J("vantagemNoTeste(MAPA.toks.get('tA'),'sv','%s').v" % a) for a in ('for', 'con')) and E(P, "semReacoes(MAPA.toks.get('tA'))"), [c0, ca(), efs('tA')]); usa('saidocasco'); W(700); ok('sair', ca() == c0 and not ef('tA', 'Casco'), efs('tA'))
    RA('elfo_astral'); vez(); usa('passoestelar'); ok('Passo Estelar: 9 m', J('MAPA.tele')['alcance'] == 9 and eco('bo') == 1); RA('harengon'); vez(); usa('saltocoelho'); ok('Salto do Coelho: 1,5 × proficiência', J('MAPA.tele')['alcance'] == 4.5); E(P, 'MAPA.tele=null')
    RA('revenant_humano', '2014'); E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(500); vira('tA', 'ini'); W(600); ok('Natureza Implacável: +1 PV', E(P, 'fichaAberta().pv.atual') == 6, E(P, 'fichaAberta().pv.atual'))

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
