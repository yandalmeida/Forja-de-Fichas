"""Guia de Xanathar: o que ainda era só texto (40-ficha/246 e mod/ficha/246).
Uso: python testes/xanathar_completo.py"""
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
    def LJ(c, n, sk='', sis='2014', **x):
        """limpa a mesa e abre a ficha com uma classe e subclasse do Livro do Jogador"""
        limpa(); E(P, "COMBATE.us={}"); E(G, "['tO','tB','tG','tA'].forEach(i=>{const t=MAPA.toks.get(i);salvaDadosDoToken(t,{efs:[],cond:[],vinv:undefined,...(i==='tA'?{}:{hp:i==='tB'?10:60})})})")
        ficha([{'c': c, 'n': n, **({'sk': sk if '_' in sk else ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'leiPronta': 0, 'armaMaldita': '', 'armasKensei': [], 'sombraRoubada': 0, 'curaForte': 0, 'amuletos': 0, 'estrela': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', **x}); veste('nenhuma'); W(400)
    PUNHO = A(nome='Golpe desarmado', dado='1d6')
    aviso = lambda: E(P, "($('#toast')||{}).innerText||''")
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

    X_ = lambda c, n, sk, **x: LJ(c, n, 'xge_' + sk, **x)
    at_ = lambda i=0: J("(()=>{const f=fichaAberta();const k=contaDoAtaque(f,f.armas[%d],calcula(f));return [k.a,k.dmg,k.pr]})()" % i)
    attr = lambda **k: (E(P, "mudaFicha(f=>Object.assign(f.attr,%s))" % json.dumps(k)), W(300))
    # ---- bardo, bruxo
    X_('bardo', 6, 'sussurros'); usa('roubasombra'); ok('Manto dos Sussurros: captura com a reação', J('fichaAberta().sombraRoubada') == 1 and eco('re') == 1 and gastos('Manto dos Sussurros') == 1); usa('vestesombra'); ok('veste por 1 hora', ef('tA', 'Manto dos Sussurros') is not None and eco('ac') == 1); vez(); usa('vestesombra'); ok('e desfaz', not ef('tA', 'Manto dos Sussurros') and not J('fichaAberta().sombraRoubada'), efs('tA'))
    X_('bruxo', 1, 'laminamaldita'); attr(car=20); a = at_(); usa_com('armamaldita', 'Espada longa'); ok('Guerreiro Maldito: CAR na arma escolhida', a[0] == 'for' and at_()[0] == 'car' and at_()[1] == '1d8+5', [a, at_()]); ok('só nela', at_(1)[0] == 'des', at_(1))
    ok('arma de duas mãos não serve', J("nomesDasArmas({armas:[{nome:'Montante',base:'Montante',props:['duas']},{nome:'Adaga',base:'Adaga'}]},deUmaMao)") == ['Adaga'])

    # ---- druida, feiticeiro
    X_('druida', 14, 'pastor'); usa_com('chamafiel', 'srd_wolf'); ok('Chamado de Fidelidade: só caído', gastos('Chamado de Fidelidade') == 0, aviso()); E(P, "mudaFicha(f=>{f.pv.atual=0})"); W(400); usa_com('chamafiel', 'srd_wolf'); W(1500); c_ = chamados('Chamado de Fidelidade'); d_ = J("SRDMON.find(m=>m.id==='srd_wolf').pv"); ok('quatro lobos, com 2 PV a mais por dado de vida', len(c_) == 4 and all(x['hp'] == d_ + 4 for x in c_), [d_, c_]); ok('sem concentração', not J('fichaAberta().conc'))
    ok('outros não ganham o bônus', J("invocadorPoderoso(fichaAberta(),{tipoM:'Elemental',pv:10,pvD:'2d8'}).pv") == 10 and J("invocadorPoderoso(fichaAberta(),{tipoM:'Fada',pv:10,pvD:'3d6'}).pv") == 16)
    X_('feiticeiro', 6, 'almafavorecida'); usa('curaforte'); ok('Cura Fortalecida: 1 ponto', gastos('pontos') == 1 and J('fichaAberta().curaForte') == 1); fixa(P, 0); x = J("(()=>{const r=curaFortalecida(fichaAberta());return [r.n,rolaExpressao('2d8',false,0,{n:99}).total]})()"); fixa(P); ok('os dados baixos rolam de novo, uma vez só', x[0] == 99 and not J('fichaAberta().curaForte') and J("curaFortalecida(fichaAberta())===undefined"), x)

    # ---- guerreiro, ladino
    cus = lambda: E(P, "montariaCusto(MAPA.toks.get('tA'))"); X_('guerreiro', 3, 'cavaleiro'); a = cus(); LJ('guerreiro', 3, 'cavaleiro'); ok('Nascido para a Sela: montar custa 1,5 m', a == 1.5 and cus() > 4, [a, cus()])
    X_('ladino', 13, 'inquiridor'); c_ = lambda q: J("olhaComCalma(fichaAberta(),'%s')" % q); ok('Olhar Constante: Percepção e Investigação', c_('perc') and c_('inve') and not c_('furt')); anda(9); ok('não depois de correr', not c_('perc')); anda(0); usa_com('olhardetalhe', 'perc'); ok('Olhar do Detalhe: ação bônus', eco('bo') == 1); usa('olharinflex'); ok('Olhar Inflexível: gasta o uso', gastos('Olhar Inflexível') == 1 and eco('ac') == 1)
    X_('ladino', 13, 'espadachim'); usa('manobraeleg'); ok('Manobra Elegante: vantagem em Acrobacia e Atletismo', conta('it.skv').get('acro') == 1 and conta('it.skv').get('atle') == 1); A_(P, 'skr', v='acro'); W(400); ok('num teste só', not conta('it.skv').get('atle'))

    # ---- monge
    X_('monge', 11, 'bebado'); usa('sortebebado'); a = J("[juntaVantagem({v:[],d:['x']}),juntaVantagem({v:[],d:['x']})]"); W(300); ok('Sorte do Bêbado: a rolagem inteira fica sem desvantagem', a == [0, 0] and gastos('ki') == 2, a); ok('só a próxima', J("juntaVantagem({v:[],d:['x']})") == -1)
    raj = lambda: J("(ataquesPorAcao(fichaAberta()).bo.find(x=>x.n==='Rajada de Golpes')||{}).q"); a = raj(); X_('monge', 17, 'bebado'); ok('Frenesi do Bêbado: três golpes a mais', a == 2 and raj() == 5, [a, raj()])
    X_('monge', 11, 'kensei'); attr(des=20, **{'for': 10}); a = at_(); usa_com('armakensei', 'Espada longa'); ok('arma de kensei: DES e proficiência', a[0] == 'for' and at_()[0] == 'des' and at_()[2] is True, [a, at_()]); X_('monge', 17, 'kensei'); usa_com('armakensei', 'Espada longa'); ok('dado de Artes Marciais, se maior', at_()[1].startswith('1d10'), at_()); ok('mágica no 6º', J("kenseiEhMagica(fichaAberta(),fichaAberta().armas[0])") is True and not J("kenseiEhMagica(fichaAberta(),fichaAberta().armas[1])")); a = ca(); usa('apararagil'); ok('Aparar Ágil: +2 na CA', ca() - a == 2)

    # ---- patrulheiro e clérigo
    X_('patrulheiro', 7, 'horizonte'); usa('passoetereo'); pl = lambda: J("MAPA.toks.get('tA').dados.plano||''"); ok('Passo Etéreo: vai ao Plano Etéreo', pl() == 'etereo' and gastos('Passo Etéreo') == 1 and eco('bo') == 1); vira('tA', 'fim'); ok('volta no fim do turno', pl() == '', pl())
    LJ('clerigo', 17, 'xge14_forja'); a = defesa('cortante'); veste('placas'); b_ = defesa('cortante'); P_ = J("Object.keys(ARMADURAS).find(k=>ARMADURAS[k][2]==='p')"); veste(P_); ok('Santo da Forja: física só com armadura pesada', a == 20 and defesa('cortante') < 20, [a, b_, P_, defesa('cortante')]); veste('nenhuma'); ok('imune a fogo sempre', defesa('fogo') == 0)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
