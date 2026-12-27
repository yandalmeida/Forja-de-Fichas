"""Novos Arquétipos, guerreiro: contas, reações, botões e efeitos conferidos no livro (40-ficha/236 e mod/ficha/236).
Uso: python testes/novos_arquetipos_guerreiro.py"""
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

    A = lambda **x: {'tipo': 'cortante', 'flag': '', 'attr': 'auto', 'prof': True, 'bonus': 0, 'props': [], 'ativa': True, 'kg': 0, **x}
    ESPADA = A(nome='Espada longa', base='Espada longa', dado='1d8')
    ARCO = A(nome='Arco longo', base='Arco longo', dado='1d8', flag='r', tipo='perfurante', props=['municao', 'pesada', 'duas'])
    LANCA = A(nome='Lança', base='Lança', dado='1d6', tipo='perfurante', props=['arremesso', 'versatil'])
    def GU(n, sk, armas=(ESPADA,), **x):
        N('guerreiro', n, sk, slots={}, conc='', meditacao=[], armas=list(armas), escudo=False, armadura='nenhuma', estabulo={}, itens=[], **x); W(500)
    vantAtq = lambda alc: J("(()=>{const x=vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),null,%s);return [x.v,x.d]})()" % alc)
    alc = lambda i=0: J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[%d])" % i)
    extra = lambda i: (danos().get(i) or {}).get('e')
    def ataca(acertou=True):
        E(P, "efeitosDeTerAtacado({extra:{alc:alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('tO')]},%s)" % ("['tO']" if acertou else '[]')); W(700)
    acertaTiro = lambda rotulo='Dano · Arco longo', crit='false': (E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:16,ca:12,c:false}},v:9,vs:{},tps:{},tipo:'perfurante',crit:%s,rotulo:'%s'})" % (crit, rotulo)), W(1500))
    atq = lambda: E(P, "economiaDe(MAPA.toks.get('tA')).atq")

    # ---- Atirador
    GU(6, 'atirador', [ARCO]); usa('tirorapido'); ok('Tiro Rápido: mais um ataque, com desvantagem', atq() == 1 and 'Tiro Rápido' in vantAtq("{t:'dist',r:[45,180]}")[1])
    ataca(False); ok('e só nesse ataque, mesmo errando', not ef('tA', 'Tiro Rápido'))
    GU(16, 'atirador', [ARCO]); ok('Acrobacia treinada', conta('sk.acro') == conta('pb') + 3, conta('sk.acro'))
    usa('tirocerteiro'); ok('Tiro Certeiro: um ataque, vantagem e 5d10', atq() == 1 and extra('tirocerteiro') == '5d10' and 'Tiro Certeiro' in vantAtq('null')[0] and gastos('Tiro Certeiro') == 1, [atq(), danos()])
    ataca(); acertaTiro('Dano · Arco longo + Tiro Certeiro'); x = sv('Tiro Certeiro') or {}; ok('e CON ou debilitado', not ef('tA', 'Tiro Certeiro') and x.get('cd') == 8 + conta('pb') + 3 and x['ef']['aa'] == -1 and x['ef']['tkn'] == 'for des' and x['ef']['rep']['at'] == 'con', x); limpa()
    vez(); E(P, 'COMBATE.us={}'); p1 = vantAtq("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])")[0]; ataca(); p2 = vantAtq("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])")[0]; ok('Pontaria Aguçada: só no primeiro ataque com arco do turno', 'Pontaria Aguçada' in p1 and 'Pontaria Aguçada' not in p2, [p1, p2])
    E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{alt:6})"); E(P, "MAPA.alvos.add('tO')"); W(500); ok('Melhor Posição: +2 em quem está mais baixo', extra('melhorposicao') == '2', danos()); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{alt:0})"); W(400); ok('no mesmo plano, não', not extra('melhorposicao'))
    GU(18, 'atirador', [ARCO]); ataca(); acertaTiro(); ok('Um Tiro, uma Morte: com 60 PV, nada', not sv('Um Tiro'))
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:38})"); W(400); ataca(); acertaTiro(); ok('com 38 PV, só no crítico', not sv('Um Tiro')); ataca(); acertaTiro(crit='true'); ok('no crítico, CON ou cai a 0', (sv('Um Tiro') or {}).get('ef', {}).get('zera') == 1); limpa()
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:20})"); W(400); ataca(); acertaTiro(); ok('com 20 PV, em qualquer acerto', (sv('Um Tiro') or {}).get('at') == 'con'); limpa()
    acerta('perfurante'); ok('golpe corpo a corpo não conta', not sv('Um Tiro')); limpa()

    # ---- Cavaleiro
    GU(9, 'cavaleiro', [LANCA, ESPADA]); r = J("PASSOS_DOS_LIVROS.montariafiel.escolhas({ficha:fichaAberta()})"); r12 = J("PASSOS_DOS_LIVROS.montariafiel.escolhas({ficha:{...fichaAberta(),classes:[{c:'guerreiro',n:12,sk:'na_cavaleiro'}]}})")
    ok('Montaria Fiel: cavalo de guerra primeiro, voadoras só no 12º', r[0][0] == 'srd_warhorse' and len(r12) > len(r) and not any('Hipogrifo' in x[1] or 'ND 1)' in x[1] for x in r), r[:4])
    usa_com('montariafiel', 'srd_warhorse'); usa_com('montariafiel', 'srd_warhorse'); m = J("montariasDaFicha(fichaAberta()).map(m=>[m.nome,m.max])"); ok('uma só, com 45 PV', len(m) == 1 and m[0][1] == 45, m)
    monta = lambda sim: (E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{mont:%s})" % ("'tB'" if sim else 'undefined')), W(600))
    GU(20, 'cavaleiro', [LANCA, ESPADA]); usa('investidaimp'); ok('a pé, sem investida', atq() == 0)
    caB = lambda: E(P, "infoDoToken(MAPA.toks.get('tB')).ca"); ca0 = caB(); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{lado:'ali'})"); monta(True)
    ok('Cavaleiro Protetor: a proficiência na CA da montaria', caB() == ca0 + 6 and E(P, "bonusDoCavaleiro(MAPA.toks.get('tO'))") == 0, [ca0, caB()])
    r = J("opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tB'),{v:20,tipo:'fogo'}).map(o=>[o.n,o.fx(20).v])"); ok('e metade do dano dela, com a reação', ['Cavaleiro Protetor', 10] in r, r)
    usa('investidaimp'); d = J("['Lança','Espada longa'].map((n,i)=>danosExtras(fichaAberta(),calcula(fichaAberta())).filter(d=>/^investida/.test(d.id)&&d.w(dadosDaArma(fichaAberta().armas[i],{a:'for'}))).map(d=>d.e))"); ok('Investida no 20º: 8d8 com lança, 6d8 com espada', d == [['8d8'], ['6d8']] and atq() == 1, d)
    vez(); usa_com('ordemmontaria', 'desengajar'); ok('comandar: desengajar vale para os dois', J("['tA','tB'].map(i=>economiaDe(MAPA.toks.get(i)).des)")[0] == 1)
    vez(); usa('atropelar'); a = area(); ok('Atropelar: linha com o deslocamento dela', a.get('f') == 'linha' and a.get('sv') == 'des' and a['c'] == ['caido'] and a['d']['metade'], a); E(P, 'MAPA.aoe=null'); monta(False)

    # ---- Defensor
    GU(9, 'defensor'); usa('posturadefensor'); ok('Postura: pede armadura e escudo', not ef('tA', 'Postura'))
    def comEscudo(n): GU(n, 'defensor'); E(P, "mudaFicha(f=>{f.armadura='placas';f.escudo=true;delete f.defesa;atualizaDefesas(f)})"); W(500)
    comEscudo(18); usa('posturadefensor'); ok('Postura: resistência física, FOR e DES e metade do deslocamento', defesa('cortante') == 10 and defesa('fogo') == 20 and vant('des') == ['Postura Defensiva'] and vant('sab') == [] and ef('tA', 'Postura')['vel'] == .5, efs('tA'))
    r = [[k for k in reacoes(20, 'cortante', "{t:conta,n:10,c:true,s:'tO',ca:18}".replace('conta', str(t))) if 'Postura' in k] for t in (20, 21)]; ok('reação de +3 na CA, só quando basta', len(r[0]) == 1 and not r[1], r)
    usa('fimpostura'); ok('ação bônus encerra', not ef('tA', 'Postura') and gastos('Postura Defensiva') == 1)
    vez(); E(G, "(()=>{const a=MAPA.toks.get('tA'),b=MAPA.toks.get('tB');b.x=a.x;b.y=a.y+tamanhoDaCelula();gravaMovimento(b)})()"); W(600); usa('protegealiado', ['tB']); ok('Proteger Aliado: o bônus muda de dono', (ef('tB', 'Proteger') or {}).get('ca') == 2 and (ef('tA', 'Escudo com') or {}).get('ca') == -2, [efs('tB'), efs('tA')])
    vez(); usa('provocar', ['tO']); x = sv('Provocar') or {}; ok('Provocar: SAB e só ataca você', x.get('at') == 'sab' and x['ef']['due'] == 1 and x['efOk']['n'] == 14400, x); limpa()
    vez(); usa('golpeprovocado', ['tO']); ok('golpe só em quem está provocado', atq() == 0)
    E(P, "pedeCondicoes(['tO'],[],'Provocar',{src:'tA',due:1,livre:1})"); W(700); usa('golpeprovocado', ['tO']); ok('com ele provocado, mais um ataque', atq() == 1); vez(); usa('provocar', ['tO']); ok('estende sem salvaguarda', not sv('Provocar'))
    r = J("salvaguardaOpcoes(fichaAberta(),calcula(fichaAberta()),'sab',{tot:8,cd:15,n:5,b:3},new Set()).map(o=>[o.n,o.maior,o.reacao])"); ok('Surto Defensivo na salvaguarda', ['Surto Defensivo', 1, 1] in r, r)
    E(P, "pedeCondicoes(['tA'],['amedrontado'],'Medo',{src:'tO',rep:{at:'sab',cd:15,q:'fim'}})"); W(600); vez(); usa('baluarteprot'); ok('Baluarte: o efeito acaba', not ef('tA', 'Medo'), efs('tA'))

    # ---- Kensai
    GU(18, 'kensai'); ok('proficiência na iniciativa', conta('ini') == 3 + conta('pb') and not conta('iniVant'), conta('ini'))
    usa_com('meditalamina', 'intuicao'); usa_com('meditalamina', 'espirito'); ok('Meditação Perfeita: dois benefícios', conta('iniVant') and vant('sab', cond=['amedrontado']) == ['Força de Espírito'] and vant('sab', cond=['enfeiticado']) == [])
    E(P, "mudaFicha(f=>{f.res={}})"); W(300); usa_com('meditalamina', 'uno'); usa_com('meditalamina', 'materia'); ok('nova meditação troca os dois', not conta('iniVant') and extra('unoespada') == '1d8' and (ef('tA', 'Percepção da') or {}).get('vi') == 3)
    E(P, "mudaFicha(f=>{f.res={}})"); W(300); usa_com('meditalamina', 'protecao'); r = [k for k in reacoes(20, 'cortante', "{t:14,n:10,c:true,s:'tO',ca:13}") if 'Sobrenatural' in k]; ok('Proteção Sobrenatural: +3 na CA', len(r) == 1 and not ef('tA', 'Percepção da'), r)
    E(P, 'COMBATE.us={}'); vez(); usa('iaijutsu', ['tO']); v = E(P, "minhaIniciativa(MAPA.toks.get('tA'))"); ok('Iaijutsu: vantagem e a iniciativa no dano', extra('iaijutsu') == '%d+1d20c' % v and v > 0 and 'Iaijutsu' in vantAtq('null')[0], [extra('iaijutsu'), v])
    r = J("[rolaExpressao('%d+1d20c').total,rolaExpressao('%d+1d20c',true).total]" % (v, v)); ok('1d20 só no crítico', r == [v, v + 10], r); ataca(False); ok('errou: acabou', not extra('iaijutsu')); usa('iaijutsu', ['tO']); ok('uma vez por combate', not extra('iaijutsu'))

    perto(); vez(); fixa(P, 19); usa_com('iairreacao', '0', ['tO']); W(1200); ok('de reação: ataca quem tem iniciativa menor', E(P, "economiaDe(MAPA.toks.get('tA')).re") == 1 and 'Iaijutsu' in P.locator('body').inner_text()); fixa(P); E(P, 'fechaJanela()')

    # ---- Correntes
    GU(3, 'correntes'); armas3 = J("armasDosLivros(fichaAberta()).map(a=>a.nome)"); GU(15, 'correntes'); armas15 = J("armasDosLivros(fichaAberta()).map(a=>a.nome+' '+a.dado)"); ok('armas da subclasse', armas3 == ['Corda com gancho', 'Corrente'] and 'Corrente farpada 1d10' in armas15, [armas3, armas15])
    i = J("fichaAberta().armas.findIndex(a=>a.nome==='Corrente')"); ok('Alcance Estendido: 4,5 m só nas correntes', alc(i)['n'] == 4.5 and alc(0)['n'] == 1.5 and E(P, "temArmaDeAlcance(MAPA.toks.get('tA'))") == 4.5, [alc(i), alc(0)])
    perto(); usa('prendecorrente', ['tO']); x = sv('Preso') or {}; ok('agarrar: salvaguarda em 2024', x.get('cond') == ['agarrado'], x); limpa()
    vez(); usa_com('manobracorrente', 'rasteira', ['tO']); ok('manobra pede o alvo preso', 'caido' not in conds('tO'))
    preso = "pedeCondicoes(['tO'],['agarrado'],'Preso na corrente',{src:'tA',livre:1})"; E(P, preso); W(600); vez(); usa_com('manobracorrente', 'rasteira', ['tO']); W(600); ok('Rasteira: cai, solta e sofre 1d10', 'caido' in conds('tO') and 'agarrado' not in conds('tO') and hp('tO') == 50, [conds('tO'), hp('tO')])
    E(P, preso); W(600); vez(); usa_com('manobracorrente', 'enrolar', ['tO']); W(500); ok('Enrolar: contido', 'contido' in conds('tO'))
    GU(18, 'correntes'); vez(); fixa(P, 19); perto(); i = J("fichaAberta().armas.findIndex(a=>a.nome==='Corrente')"); usa_com('ataquegiratorio', str(i)); W(600); ok('Ataque Giratório fere quem está ao alcance', hp('tO') < 60 and gastos('Ataque Giratório') == 1, hp('tO')); fixa(P)

    # ---- Arremesso
    GU(3, 'arremesso'); ok('Arremesso Versátil: espada longa a 6/18 m', alc()['arr'] == [6, 18])
    GU(10, 'arremesso'); E(P, "mudaFicha(f=>{f.armas[0].arremessadas=1})"); W(400); vez(); usa_com('armavolta', '0'); ok('Ataque de Retorno: volta para a mão', not E(P, 'fichaAberta().armas[0].arremessadas') and E(P, "economiaDe(MAPA.toks.get('tA')).bo"))
    longe = "{t:'cac',n:0.5,arr:[6,18],base:'Espada longa'}"; antes = vantAtq(longe)[1]; vez(); usa('estremecedor'); depois = vantAtq(longe)[1]; ok('Estremecedor: inimigo colado não atrapalha e oportunidade a 6 m', 'inimigo colado' in antes and 'inimigo colado' not in depois and E(P, "temArmaDeAlcance(MAPA.toks.get('tA'))") == 6, [antes, depois])
    GU(18, 'arremesso'); E(P, "MAPA.alvos.add('tO')"); ok('no 11º, volta sozinha', not E(P, 'vaiArremessar(fichaAberta(),fichaAberta().armas[0])')); vez(); fixa(P, 19); usa_com('laminagiratoria', '0'); W(500); ok('Lâmina Giratória', hp('tO') < 60, hp('tO')); fixa(P)

    # ---- o efeito que vale num ataque só (também de outros livros)
    por = lambda **x: (E(P, "pedeCondicoes(['tA'],[],'Mirar',%s)" % json.dumps({'src': 'tA', 'uma': 1, **x})), W(500))
    por(aa=1); ataca(); ok('vantagem num ataque só acaba depois dele', not ef('tA', 'Mirar'))
    por(aa=1, dm='+2d8'); ataca(); ok('com dano a mais, espera o dano', bool(ef('tA', 'Mirar'))); E(P, "efeitoDanoMuda({alvos:['tO'],atq:{tO:{s:'tA'}},expr:'1d8',tipo:'cortante'})"); W(500); ok('e acaba nele', not ef('tA', 'Mirar'))
    por(aa=1, dm='+2d8'); ataca(False); ok('ou se errar', not ef('tA', 'Mirar'))
    E(P, "pedeCondicoes(['tO'],[],'Alvo',{src:'tA',uma:1,ac:1})"); W(500); ataca(); ok('no alvo, continua acabando', not ef('tO', 'Alvo'))

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
