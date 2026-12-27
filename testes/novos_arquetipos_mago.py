"""Novos Arquétipos, mago: contas, reações, botões e efeitos conferidos no livro (40-ficha/238 e mod/ficha/238).
Uso: python testes/novos_arquetipos_mago.py"""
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

    ARCO = {'nome': 'Arco longo', 'base': 'Arco longo', 'dado': '1d8', 'tipo': 'perfurante', 'flag': 'r', 'attr': 'auto', 'bonus': 0, 'props': ['municao', 'pesada', 'duas'], 'ativa': True, 'kg': 0}
    def MA(n, sk, **x):
        N('mago', n, sk, slots={}, conc='', armas=[ARCO], magias=[], tl=[], **x); W(500)
    espacos = lambda: J('fichaAberta().slots')
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    tela = lambda: P.locator('body').inner_text()
    escolhas = lambda i: J("PASSOS_DOS_LIVROS['%s'].escolhas({ficha:fichaAberta(),contas:calcula(fichaAberta()),eu:MAPA.toks.get('tA')})" % i)
    limpaMapa = lambda: (E(G, "tokenApagar([...MAPA.toks.values()].filter(t=>t.dados.invMag).map(t=>t.id))"), W(700))
    plano = lambda: E(P, "planoBase(MAPA.toks.get('tA'))")

    # ---- Arquearia Arcana
    MA(6, 'arquearia'); ok('treino com arcos e Percepção; Ataque Extra', E(P, "profArma(fichaAberta(),calcula(fichaAberta()),fichaAberta().armas[0])") and conta('sk.perc') >= 3 + conta('pb') and E(P, 'quantosAtaques(fichaAberta())') == 2, conta('sk.perc'))
    magico = lambda: E(P, "tiroEhMagico(fichaAberta(),calcula(fichaAberta()),fichaAberta().armas[0])"); a = magico(); usa('tiroarcanomago'); ok('Tiro Arcano: mágico e +3 do maior espaço livre, sem gastar', not a and magico() and (danos().get('tiroarcanomago') or {}).get('e') == '3' and espacos() == {}, danos())
    E(P, "efeitosDeTerAtacado({extra:{},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('tO')]},[])"); W(600); ok('só no próximo ataque', not magico())
    MA(7, 'arquearia'); ok('7º: com espaço de 4º livre, toda flecha é mágica', magico()); E(P, "mudaFicha(f=>{f.slots={4:1}})"); W(300); ok('sem ele, não', not magico())
    MA(14, 'arquearia'); usa('flechaencant'); ok('Flecha Encantada', bool(ef('tA', 'Flecha')) and gastos('Flecha Encantada') == 1); usa('soltamagia', ['tO']); ok('acertou: a próxima conjuração já está paga', E(P, 'COMBATE.livre') is True and not ef('tA', 'Flecha')); E(P, 'COMBATE.livre=false')
    vez(); fixa(P, 19); usa_com('chuvaflechas', 'cinco', ['tO']); W(700); ok('Chuva: cinco no mesmo, com espaço de 5º', hp('tO') <= 60 - 5 * 4 and espacos().get('5') == 1 and gastos('Chuva de Flechas') == 1, [hp('tO'), espacos()]); fixa(P)

    # ---- Demonologia
    MA(10, 'demonologia'); monstro('tO', tipoM='Corruptor (Demônio)'); ok('Persuasão e Enganação', conta('sk.pers') == 3 + conta('pb') and conta('sk.enga') == 3 + conta('pb'))
    r = J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tO'),{dados:{at:'sab',cond:['enfeiticado'],src:'tA'}}).d"); s_ = J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tO'),{dados:{at:'sab',cond:['amedrontado'],src:'tA'}}).d"); ok('Ludibriar: corruptor com desvantagem contra o meu encanto', r == ['Ludibriar Corruptor'] and s_ == [], [r, s_])
    ok('Resistir à Corrupção', vant('con', src='tO') == ['Resistir à Corrupção'] and vant('con', src='tG') == [], vant('con', src='tO'))
    e = escolhas('convocavil'); ok('Convocação Vil: corruptores até ND 6 com espaço de 5º', len(e) > 3 and all('ND 7' not in x[1] and 'ND 8' not in x[1] for x in e) and any('ND 5' in x[1] or 'ND 6' in x[1] for x in e), e[:4])
    nd = next(x for x in e if 'ND 5' in x[1]); usa_com('convocavil', nd[0]); W(1500); c = chamados('Convocação Vil'); ok('entra no mapa e gasta o 4º círculo', len(c) == 1 and c[0]['nd'] == '5' and espacos().get('4') == 1 and E(P, 'fichaAberta().conc') == 'Convocação Vil', [c, espacos()]); limpaMapa()
    MA(14, 'demonologia'); ok('com a cabala, ND maior', 'ND 1' in escolhas('ritualcabala')[0][1] and len(escolhas('ritualcabala')) > len(escolhas('convocavil')), escolhas('ritualcabala')[:2]); monstro('tO', tipoM='Humanoide')

    # ---- Alquimia
    MA(10, 'alquimia'); usa_com('itemalquimico', 'acido', ['tO']); W(700); ok('Ácido: 2d6 + INT', hp('tO') == 60 - 15, hp('tO')); vez(); usa_com('itemalquimico', 'fogo', ['tO']); W(700); ok('Fogo alquímico queima', (ef('tO', 'Fogo') or {}).get('per', {}).get('e') == '1d4', efs('tO'))
    vez(); usa_com('itemalquimico', 'cola', ['tO']); W(700); ok('Bolsa de cola: contido, FOR 12', 'contido' in conds('tO') and ef('tO', 'Bolsa')['rep']['cd'] == 12); vez(); usa_com('itemalquimico', 'trovao', ['tO']); W(500); x = sv('Pedra') or {}; ok('Pedra trovão: CON 12', x.get('cd') == 12 and x['cond'] == ['surdo'] and x['dano']['expr'] == '1d4+3', x); limpa(); fixa(P)
    vez(); usa_com('itemalquimico', 'antidoto'); ok('Antídoto: resistência', defesa('veneno') == 10); vez(); usa_com('itemalquimico', 'solar'); a = area(); ok('Bastão solar: CON ou cego', a.get('sv') == 'con' and a['cd'] == 12 and a['c'] == ['cego'], a); E(P, 'MAPA.aoe=null')
    vez(); usa_com('bombaalq', 'flamejante'); a = area(); ok('Bomba flamejante: 8d6, metade, CD de magia', a.get('d', {}).get('expr') == '8d6' and a['d']['metade'] and a['cd'] == 8 + conta('pb') + 3 and gastos('Bombas Alquímicas') == 1, a); E(P, 'MAPA.aoe=null')
    vez(); usa_com('bombaalq', 'fumegante'); a = area(); ok('Bomba fumegante: nuvem que tapa a visão', a.get('m') == 6 and a['z']['rest'] == 10 and E(P, "MAGIAS_QUE_TAPAM.test('Bomba fumegante')"), a); E(P, 'MAPA.aoe=null')
    usa('homunculo'); W(1200); usa('homunculo'); W(1500); ok('um homúnculo só', len(chamados('Homúnculo')) == 1, chamados('Homúnculo')); limpaMapa()

    # ---- Autômatos
    MA(10, 'automatos'); ok('Consertar fora do limite', 'Consertar' in {m['nome'] for m in J('magiasSempreDaFicha(fichaAberta())')}); e = escolhas('automato'); ok('autômato até ND 5', len(e) > 20 and 'ND 5' in e[0][1], e[:2])
    nd = next(x for x in e if 'ND 4' in x[1]); usa_com('automato', nd[0]); W(1500); c = J("[...MAPA.toks.values()].filter(t=>t.dados.invMag==='Autômato').map(t=>[t.dados.mon.tipoM,t.dados.mon.at.int,t.dados.mon.imu,t.dados.mon.imuC,t.dados.mon.res,t.dados.mon.tr.some(x=>x.n==='Resistência à Magia'),t.id])"); ok('constructo, sem mente, reforçado; ND 4 gasta o 3º', len(c) == 1 and c[0][0] == 'Constructo' and c[0][1] == 3 and 'Psíquico' in c[0][2] and 'Exausto' in c[0][3] and 'não mágico' in c[0][4] and c[0][5] and espacos().get('3') == 1, [c, espacos()])
    ok('resiste e é imune', E(P, "danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'cortante',20).v" % c[0][6]) == 10 and E(P, "danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'psíquico',20).v" % c[0][6]) == 0)
    E(G, "(()=>{const a=MAPA.toks.get('tA'),b=MAPA.toks.get('%s');b.x=a.x;b.y=a.y+tamanhoDaCelula()*(((+b.tam||1)+1)/2);gravaMovimento(b);salvaDadosDoToken(b,{hp:5})})()" % c[0][6]); W(900); vez(); usa_com('reconstroiauto', '2'); W(700); ok('Reconstrução Mística: 2d8 + INT', hp(c[0][6]) == 5 + 12 + 3 and espacos().get('2') == 1, hp(c[0][6]))
    nd = next(x for x in e if 'ND 1)' in x[1]); usa_com('automato', nd[0]); W(1500); c = chamados('Autômato'); ok('só um ativo', len(c) == 1 and c[0]['nd'] == '1', c); limpaMapa()
    MA(14, 'automatos'); vez(); usa_com('convocaauto', nd[0]); W(1200); ok('Convocar Constructo: um círculo acima', len(chamados('Autômato')) == 1 and espacos() == {'2': 1}, espacos()); limpaMapa()

    # ---- Navegação Planar
    MA(6, 'planar'); ok('Acesso Planar: só os dois ecos', [x[0] for x in escolhas('acessoplanar')] == ['feerico', 'sombrio']); usa_com('acessoplanar', 'feerico'); ok('viaja com espaço de 3º', plano() == 'feerico' and espacos().get('3') == 1 and gastos('Acesso Planar') == 1, plano())
    vez(); usa('voltaplanar'); ok('volta atordoado', plano() == 'material' and 'atordoado' in conds('tA')); MA(14, 'planar'); ok('todos os planos no 10º', len(escolhas('acessoplanar')) > 2); a = vant('sab', src='tO'); usa_com('acessoplanar', 'astral'); ok('fora daqui, vantagem contra os nativos', a == [] and vant('sab', src='tO') == ['Viajante dos Planos'] and espacos().get('5') == 1, [a, vant('sab', src='tO')]); E(P, "salvaDadosDoToken(MAPA.toks.get('tA'),{plano:undefined})"); W(400)

    # ---- Teurgia
    MA(10, 'teurgia'); ok('Religião e armadura leve', conta('sk.reli') == 3 + conta('pb') and J('treinoDe(fichaAberta())').get('l') is True); r = J("escolhasDeMagia(fichaAberta()).map(r=>[r.id,r.lista,vagasDaEscolha(fichaAberta(),r,r.circulos?0:1),vagasDaEscolha(fichaAberta(),r,6)])"); ok('Adepto Divino: 2 truques e SAB + 5 magias de clérigo até o 5º', r == [['teurgiatruque', 'clerigo', 2, 0], ['teurgiamagia', 'clerigo', 8, 0]], r)
    E(P, "act.catmag({dataset:{l:'clerigo',esc:'teurgiamagia',nv:''}});escolheDoCatalogo(MAGIAS_DND.porNome['curar ferimentos'])"); W(700); m = J("fichaAberta().magias.filter(m=>m.escolha)"); ok('a escolhida fica no grimório e conta no limite', len(m) == 1 and not m[0].get('tag') and m[0]['cls'] == 'mago', m); E(P, "fechaJanela();(()=>{const b={dataset:{k:'teurgiamagia',v:fichaAberta().magias.findIndex(m=>m.escolha)}};act.magescolhe(b)})()"); W(600); ok('e sai quando desfaz', J("fichaAberta().magias.filter(m=>/Curar Ferimentos/i.test(m.nome))") == [], J("fichaAberta().magias"))
    vez(); usa('misticismo'); ok('Misticismo: ação bônus e a próxima conjuração livre', eco('bo') and E(P, 'COMBATE.livre') is True and gastos('Canalizar Divindade') == 1); E(P, 'COMBATE.livre=false'); vez(); usa('recuperadiv'); ok('Recuperação Divina', gastos('Canalizar Divindade') == 0 and espacos().get('3') == 1, espacos())
    MA(14, 'teurgia'); vez(); usa('pedeintervencao'); ok('Intervenção Divina', gastos('Intervenção Divina') == 1 and 'd100 contra 14' in tela())

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
