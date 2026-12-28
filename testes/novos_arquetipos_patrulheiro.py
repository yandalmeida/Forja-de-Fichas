"""Novos Arquétipos, patrulheiro: vantagens, contas, reações, botões e efeitos conferidos no livro (40-ficha/241 e mod/ficha/241).
Uso: python testes/novos_arquetipos_patrulheiro.py"""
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
    def PT(n, sk, sis='2024', **x):
        limpa(); E(P, "COMBATE.us={}"); E(G, "['tO','tB','tG','tA'].forEach(i=>{const t=MAPA.toks.get(i);salvaDadosDoToken(t,{efs:[],cond:[],...(i==='tA'?{}:{hp:i==='tB'?10:60})})})")
        ficha(um('patrulheiro', n, 'na_' + sk), **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'inimFav': [], 'flechasPerf': 0, 'itens': [], **x}); veste('nenhuma'); E(P, "mudaFicha(f=>{f.attr.sab=16;f.attr.des=16;f.attr.for=10})"); W(500)
    veste = lambda a: (E(P, "mudaFicha(f=>{delete f.defesa;f.escudo=false;f.armadura='%s';atualizaDefesas(f)})" % a), W(400))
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

    # ---- Arqueiro da Floresta Alta
    PT(7, 'floresta'); a = J("[alcanceDoGolpe(fichaAberta(),fichaAberta().armas[1]).r,alcanceDaArma(fichaAberta().armas[1]).r]"); ok('Visão Aguçada: o dobro do alcance e vantagem em Percepção', a[0] == [x * 2 for x in a[1]] and conta('it.skv').get('perc') == 1, a)
    fixa(P, 13); usa('entalhaflecha'); q = J("(fichaAberta().itens||[]).filter(i=>i.n==='Flechas').map(i=>i.q)"); ok('Entalhar: 2d10 flechas na mochila', len(q) == 1 and 2 <= q[0] <= 20, q); usa('entalhaflecha'); ok('soma nas que já tem', len(J("fichaAberta().itens.filter(i=>i.n==='Flechas')")) == 1); fixa(P)
    ok('Esconder custa a ação', rapido('esc') == 'ac'); usa('terrenofav'); E(P, "situacaoMarca(MAPA.toks.get('tA'),'tirodelonge')"); ok('Atirar e Esconder: ação bônus', rapido('esc') == 'bo' and rapido('dash') == 'ac')
    PT(15, 'floresta'); E(P, "mudaFicha(f=>{f.flechasPerf=2})"); W(300); E(P, "desenhaFicha()"); W(300); E(P, "sincronizaArmasDosLivros(fichaAberta())"); W(300); f_ = J("fichaAberta().armas.filter(a=>/perfeita/.test(a.nome))"); ok('flecha perfeita: 1d10 e crítico 19', len(f_) == 1 and f_[0]['dado'] == '1d10' and E(P, "contaDoAtaque(fichaAberta(),fichaAberta().armas.find(a=>/perfeita/.test(a.nome)),calcula(fichaAberta())).crit") == 19, f_)
    ataca(arma=2, extra="{t:'dist',r:[90,360],base:'Arco longo'}"); ok('cada tiro gasta uma', J('fichaAberta().flechasPerf') == 1)
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:20})"); W(400); vez(); fixa(P, 13); usa_com('tiromisericord', '1', ['tO']); W(900); fixa(P); x = sv('Misericórdia') or {}; ok('Tiro de Misericórdia: CON ou 10d8', x.get('dano', {}).get('expr') == '10d8' and x['at'] == 'con' and gastos('Tiro de Misericórdia') == 1, x); limpa()

    # ---- Batedor
    PT(3, 'batedor'); ok('Escaramuça só depois de 6 m', 'escaramuca' not in danos()); anda(6); ok('andou: +2d6', danos().get('escaramuca', {}).get('e') == '2d6'); r = J("reacoesDosPatrulheiros(fichaAberta(),calcula(fichaAberta()),{t:18,n:12,m:0,ca:14,c:true,s:'tO'}).map(o=>o.n)"); ok('reação: desvantagem no ataque', r == ['Escaramuça'], r)
    ataca(False); ok('errou o primeiro: o segundo não ganha', E(P, "situacaoUsou(MAPA.toks.get('tA'),'escaramuca')") is True); 
    PT(11, 'batedor'); ok('+3 m, e Disparada e Desengajar com a bônus', conta('desl') == 15 and rapido('dash') == 'bo' and rapido('des') == 'bo', conta('desl')); r = J("reacoesDosPatrulheiros(fichaAberta(),calcula(fichaAberta()),{t:18,n:12,m:0,ca:14,c:true,s:'tO'}).map(o=>o.n)"); ok('ataque de oportunidade erra', 'Movimento de Batedor' in r, r)
    ok('Percepção Instintiva', conta('iniVant') is True and conta('it.skv').get('inve') == 1); veste('gibao'); ok('de armadura média, só os 3 m do Errante', conta('desl') == 12 and rapido('dash') == 'ac', conta('desl'))
    PT(15, 'batedor'); ok('Liberdade de Movimentos', E(P, "imuneCondicao(MAPA.toks.get('tA'),'contido')&&imuneCondicao(MAPA.toks.get('tA'),'paralisado')") is True)

    # ---- Flagelo dos Inimigos
    monstro('tO', tipoM='Dragão (cromático)', nd='3'); PT(3, 'flagelo', sis='2014'); [usa_com('inimigofav', t) for t in ('Besta', 'Dragão', 'Fada')]; ok('2014, 3º: dois favoritos; sai o mais antigo', J('fichaAberta().inimFav') == ['Dragão', 'Fada'], J('fichaAberta().inimFav')); usa_com('inimigofav', 'Fada'); ok('escolher de novo tira', J('fichaAberta().inimFav') == ['Dragão'])
    r = J("reacoesDosPatrulheiros(fichaAberta(),calcula(fichaAberta()),{t:18,n:12,m:0,ca:14,c:true,s:'tO'}).map(o=>o.n)"); r2 = J("reacoesDosPatrulheiros(fichaAberta(),calcula(fichaAberta()),{t:18,n:12,m:0,ca:14,c:true,s:'tG'}).map(o=>o.n)"); ok('Esquiva Predileta só contra o favorito', r == ['Esquiva Predileta'] and r2 == [], [r, r2])
    PT(15, 'flagelo', inimFav=['Dragão']); marca('tO'); ok('Caçador: vantagem e +1d8', 'Caçador de Inimigos' in v()['v'] and danos().get('cacainimigo', {}).get('e') == '1d8' and 'Caçador de Inimigos' not in v('tA', 'tG')['v'], [v(), danos().get('cacainimigo')])
    ataca(False); ok('só no primeiro ataque do turno', 'Caçador de Inimigos' not in v()['v'] and E(P, "situacaoUsou(MAPA.toks.get('tA'),'cacainimigo')") is True)
    e = lambda at, de: J("esquivaNaSalvaguarda(fichaAberta(),'%s',{fonte:'%s'})" % (at, de)); ok('13º: mais um d20 na salvaguarda', (e('des', 'tO') or {}).get('maior') == 1 and e('con', 'tO') is None and e('des', 'tG') is None)
    vez(); fixa(P, 19); usa('estudainimigo', ['tO']); fixa(P); ok('Estudar: pergunta o que ver', 'Classe de Armadura' in tela()); E(P, "act.estudavejo({dataset:{v:'ca'}})"); W(300); ok('mostra o dado', 'Classe de Armadura: 12' in tela(), tela()[-400:]); E(P, 'fechaJanela()')
    vez(); usa_com('inimizadeimed', '4:Humanoide'); W(400); E(G, "0"); ok('Inimizade Imediata', J('fichaAberta().slots').get('4') == 1 and (ef('tA', 'Inimizade') or {}).get('nt') == 'Humanoide' and E(P, "ehInimigoFavorito(fichaAberta(),MAPA.toks.get('tG'))") is True, [efs('tA'), J('fichaAberta().slots')])

    # ---- Guardião Selvagem
    PT(11, 'guardiao'); p0 = conta('pas'); ok('Instinto Animal: +5 na passiva e iniciativa', p0 == 10 + conta('sk.perc') + 5 and conta('iniVant') is True, [p0, conta('sk.perc')]); ok('sem o Grito, dois ataques', J('ataquesPorAcao(fichaAberta())')['n'] == 2)
    usa('gritoprim'); W(500); E(P, "sincronizaArmasDosLivros(fichaAberta())"); W(400); n_ = J("fichaAberta().armas.map(a=>a.nome)"); ok('Grito: mordida e garras, 4 ataques, Disparada bônus', 'Mordida do Grito' in n_ and 'Garras do Grito' in n_ and J('ataquesPorAcao(fichaAberta())')['n'] == 4 and gastos('Grito Primitivo') == 1, [n_, J('ataquesPorAcao(fichaAberta())')])
    ok('vantagem contra medo e em Intimidação', vant('sab', cond=['amedrontado']) == ['Grito Primitivo'] and vant('sab') == [] and conta('it.skv').get('inti') == 1); vez(); ok('Disparada com a bônus', rapido('dash') == 'bo'); usa('botedilacera'); ok('Bote pede a corrida', not ef('tA', 'Bote')); E(P, "gravaEconomia(MAPA.toks.get('tA'),{bo:1,mv:6})"); W(400); usa('botedilacera'); i_ = n_.index('Garras do Grito')
    d = [x for x in J("danosExtras(fichaAberta(),calcula(fichaAberta()))") if x['id'] == 'botedilacera']; ataca(arma=i_); W(600); x = sv('Bote') or {}; ok('Bote: +1d8 e FOR ou cai', len(d) == 1 and x.get('at') == 'for' and x['cond'] == ['caido'], [d, x]); limpa()
    usa('fimdogrito'); E(P, "sincronizaArmasDosLivros(fichaAberta())"); W(400); ok('acabou: as armas saem', not any('Grito' in x for x in J("fichaAberta().armas.map(a=>a.nome)")))
    PT(15, 'guardiao'); c0 = conta('ca'); usa('terrenofav'); ok('Território de Caça', conta('ca') == c0 + 1 and conta('it.skv').get('furt') == 1 and vant('for') == ['Território de Caça'] and 'Território de Caça' in v()['v'], [c0, conta('ca'), v()]); ataca(); ok('só no primeiro ataque', 'Território de Caça' not in v()['v'])

    # ---- Mestre das Bestas
    PT(7, 'feras'); l = J("bestasDaPatrulha({ficha:fichaAberta()}).map(x=>x[0])"); ok('besta até ND 1/4 no 7º', 'srd_wolf' in l and 'srd_black_bear' not in l, len(l)); usa_com('chamabesta', 'srd_wolf'); W(1200)
    b_ = J("(()=>{const t=minhaBesta(MAPA.toks.get('tA'));return t&&{id:t.id,ca:t.dados.ca,hp:t.dados.hp,ac:t.dados.mon.ac[0],n:ataquesDoMonstro(t.dados.mon).n}})()"); ok('lobo treinado: CA, ataque e dano + proficiência, 4 PV por nível, 2 ataques', b_ and b_['ca'] == 15 and b_['hp'] == 28 and b_['ac']['atk'] == 7 and b_['ac']['dano'] == '1d6+2+3' and b_['n'] == 2, b_)
    PT(15, 'feras'); usa_com('forcabesta', '2'); W(500); ok('Compartilhar Magias: +2d6 no dano dela', (ef(b_['id'], 'Compartilhar') or {}).get('dm') == '+2d6' and J('fichaAberta().slots').get('2') == 1, efs(b_['id'])); ataca(); ok('Companheiro de Caça: vantagem dela', 'Companheiro de Caça' in v(b_['id'], 'tO')['v'] and 'Companheiro de Caça' not in v('tB', 'tO')['v'], v(b_['id'], 'tO'))
    usa_com('chamabesta', 'srd_wolf'); W(800); ok('trocar não duplica', J("[...MAPA.toks.values()].filter(t=>t.dados.compSrc==='tA').length") == 1)

    # ---- Rastreador Urbano
    PT(15, 'urbano'); ok('Persuasão treinada', J("calcula(fichaAberta()).sk.pers") >= 5 or E(P, "periciaDoArquetipo(fichaAberta(),'pers')") is True); usa('nacidade'); ok('na cidade: vantagens', all(conta('it.skv').get(k) == 1 for k in ('pers', 'perc', 'inve')), conta('it.skv'))
    usa_com('buscaabater', '2', ['tO']); ok('Buscar e Abater: +2d10 no próximo ataque', danos().get('buscaabate', {}).get('e') == '2d10' and J('fichaAberta().slots').get('2') == 1, danos()); ataca(); ok('acertou: +SAB por 1 minuto', ['3', 'Buscar e Abater'] in v()['dd'] and 'buscaabate' not in danos(), [v(), efs('tO')])
    vez(); usa_com('lidercacada', 'aliados', ['tO']); ok('Líder: vantagem só para os aliados', 'Líder de Caçada' in v('tB', 'tO')['v'] and 'Líder de Caçada' not in v()['v'] and eco('bo') == 1, v('tB', 'tO')); vez(); fixa(P, 13); usa_com('lidercacada', '0', ['tO']); W(600); fixa(P); x = sv('Líder') or {}; ok('Golpe que cansa: CON ou exaustão', x.get('at') == 'con' and x['ef']['exa'] == 1, x); limpa()

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
