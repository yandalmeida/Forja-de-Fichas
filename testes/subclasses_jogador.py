"""Subclasses do Livro do Jogador, 2024 e 2014 (40-ficha/212), numa mesa simulada.
Uso: python testes/subclasses_jogador.py"""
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

    # ---- cada botão aparece na sua edição, e não na outra
    r = [(s24('barbaro', 14, 'furioso'), tem_botao('intimida24'), tem_botao('intimida14')), (s14('barbaro', 14, 'furioso'), tem_botao('intimida24'), tem_botao('intimida14'))]
    ok('Presença Intimidante: a de 2024 e a de 2014 não se misturam', [x[1:] for x in r] == [(True, False), (False, True)], r)
    s24('monge', 17, 'sombra'); ok('nível e edição do Manto de Sombras', tem_botao('mantosombra24') and not tem_botao('mantosombra14'))

    # ---- Bárbaro
    s24('barbaro', 14, 'furioso'); usa('intimida24'); x = sv('Presença Intimidante'); ok('SAB, amedrontado, repete no fim do turno', x and x['cond'] == ['amedrontado'] and x['ef']['rep']['at'] == 'sab' and x['cd'] == 16, x)
    vez(); usa('intimida24'); ok('sem usos, paga com uma Fúria', gastos('furia') == 1 and gastos('Presença Intimidante') == 1, [gastos('furia'), gastos('Presença Intimidante')])
    s24('barbaro', 14, 'coracao'); ok('Poder do Selvagem só em fúria', not tem_botao('poderselvagem')); E(P, "mudaFicha(f=>{f.dmgX={furia:true}})"); usa_com('poderselvagem', 'falcao'); ok('Falcão: voo', (ef('tA', 'Falcão') or {}).get('vv', 0) > 0)
    usa_com('poderselvagem', 'carneiro', ['tO']); ok('Carneiro: derruba', 'caido' in J("condicoesDe(MAPA.toks.get('tO'))"))

    # ---- Bruxo e Bardo
    s14('bruxo', 14, 'arquifada'); usa_com('presfeerica', 'enfeiticado', ['tO']); x = sv('Presença Feérica'); ok('Presença Feérica: SAB ou enfeitiçado', x and x['cond'] == ['enfeiticado'], x)
    r = J("reacoesDaBase(fichaAberta()).map(o=>o.n)"); ok('Névoa de Fuga na janela de reação', r == ['Névoa de Fuga'], r)
    s14('bruxo', 14, 'corruptor'); usa('inferno14', ['tO']); ok('Lançar no Inferno: 10d10', hp('tO') <= 50 and gastos('Lançar no Inferno') == 1, hp('tO'))
    s24('bruxo', 14, 'celestial'); usa('vingabras', ['tB']); ok('Vingança Abrasadora: levanta o aliado e queima em volta', hp('tB') == 30 and hp('tO') < 60 and 'cego' in J("condicoesDe(MAPA.toks.get('tO'))"), [hp('tB'), hp('tO')])

    # ---- Clérigo
    s24('clerigo', 17, 'enganacao'); usa('duplicidade'); d = danos().get('duplicvan'); ok('Duplicidade: vantagem para ligar', d and d['adv'] and gastos('canal_c') == 1); E(P, 'mudaFicha(f=>{f.pv.atual=10})'); W(200); usa('fimduplic'); ok('no 17º, encerrar cura o nível de clérigo', E(P, 'fichaAberta().pv.atual') == 27 and 'duplicvan' not in danos())
    s14('clerigo', 6, 'luz'); usa('radiancia14'); x = sv('Radiância do Amanhecer'); ok('Radiância do Amanhecer: 2d10 + nível', x and x['dano']['expr'] == '2d10+6' and x['at'] == 'con', x)
    s14('clerigo', 6, 'tempestade'); usa('golpetrov', ['tO']); W(400); ok('Golpe Trovejante empurra 3 m', E(P, "Math.round(metrosEntre(MAPA.toks.get('tA'),MAPA.toks.get('tO'))*10)/10") >= 3.9, E(P, "metrosEntre(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"))
    E(G, "(()=>{const t=MAPA.toks.get('tO');t.x=385;t.y=315;gravaMovimento(t)})()"); W(600)
    maxima = lambda expr, nv, lv, tipo: J("(()=>{const f=clone(fichaAberta());const r=danoMaximoDaMagia({ficha:f,d:{nv:%d,tipo:'%s'},lv:%d},'%s');return [r,f.maximiza||'',f.sobrecargas||0,f.pv.atual]})()" % (nv, tipo, lv, expr))
    usa('iradestrutiva'); ok('Ira Destrutiva: máximo só no elétrico ou trovejante', maxima('8d6', 3, 3, 'elétrico')[0] == '48' and maxima('8d6', 3, 3, 'fogo')[0] == '8d6', maxima('8d6', 3, 3, 'elétrico'))
    A = lambda n, tipo, eu='tA', q='{t:16,ca:15,n:10,m:0,s:"tO"}': J("opcoesDeAjuda(MAPA.toks.get('%s'),MAPA.toks.get('tA'),{v:20,tipo:'%s',q:%s}).filter(o=>o.n==='%s').map(o=>o.n)" % (eu, tipo, q, n))
    s14('clerigo', 6, 'natureza'); ok('Atenuar Elementos: só dano elemental', A('Atenuar Elementos', 'fogo') and not A('Atenuar Elementos', 'cortante'))

    # ---- Druida e Feiticeiro
    s24('druida', 14, 'lua', forma={'i': 0, 'pv': 5}); ok('Forma Lunar: +2d10 radiante transformado', danos().get('formalunar', {}).get('e') == '2d10')
    s14('druida', 6, 'lua', forma={'i': 0, 'pv': 1}); usa_com('curafera', '2'); ok('curar a fera gasta o espaço', J('fichaAberta().slots')['2'] == 1 and E(P, 'fichaAberta().forma.pv') > 1, J('fichaAberta().forma'))
    s24('feiticeiro', 18, 'aberrante'); usa('implosao'); x = sv('Implosão'); ok('Implosão Distorcida: FOR ou 3d10 e teletransporte de 36 m', x and x['at'] == 'for' and x['dano']['metade'] and E(P, 'MAPA.tele&&MAPA.tele.alcance') == 36, x); E(P, 'MAPA.tele=null')
    s24('feiticeiro', 6, 'mecanica'); usa_com('bastiaolei', '3'); ok('Bastião da Lei: 3 pontos guardam 3d8', gastos('pontos') == 3 and E(P, 'fichaAberta().bastiaoLei') == 3)
    r = J("(()=>{const o=reacoesDaBase(fichaAberta())[0];const v=o.fx(30);o.apos();return [o.n,v.v]})()"); W(300); ok('e a janela de reação gasta os dados', r[0] == 'Bastião da Lei' and 6 <= r[1] <= 27 and not E(P, 'fichaAberta().bastiaoLei'), r)
    s24('feiticeiro', 6, 'selvagem'); usa_com('dobrasorte', 'mais'); a = gastos('pontos'); s14('feiticeiro', 6, 'selvagem'); usa_com('dobrasorte', 'menos'); ok('Dobrar a Sorte: 1 ponto em 2024 e 2 em 2014', [a, gastos('pontos')] == [1, 2], [a, gastos('pontos')])
    usa('mares'); ok('Marés do Caos liga a vantagem', E(P, 'modoDoD20') == 1); E(P, 'modoDoD20=0')
    s24('feiticeiro', 14, 'draconica'); usa('asas24'); vez(); usa('asas24'); ok('Asas de Dragão: voo de 18 m, e de novo por 3 pontos', ef('tA', 'Asas')['vv'] == 18 and gastos('pontos') == 3, gastos('pontos'))

    # ---- Guerreiro e Ladino
    s24('guerreiro', 15, 'psiquico'); usa('baluarte'); ok('Baluarte de Força: +2 na CA em você e no aliado', (ef('tA', 'Baluarte') or {}).get('ca') == 2 and (ef('tB', 'Baluarte') or {}).get('ca') == 2)
    s24('ladino', 17, 'assassino'); usa('golpemortal'); ok('Golpe Mortal sem dano rolado: avisa', not sv('Golpe Mortal')); E(P, "MAPA.dnPend={v:33,tipo:'perfurante',alvos:['tO'],vs:{},tps:{},de:'ana'};depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{}}})"); usa('golpemortal'); x = sv('Golpe Mortal')
    E(P, 'MAPA.dnPend=null'); ok('CON ou o mesmo dano de novo', x and x['at'] == 'con' and x['dano']['expr'] == '33' and not x['dano']['metade'], x)
    for sis, sk in (('2024', 'alma'), ('2014', 'tce14_alma')):
        ficha(um('ladino', 17, sk), sis=sis); usa('telepsi'); a = E(P, 'MAPA.tele&&MAPA.tele.alcance'); E(P, 'MAPA.tele=null'); ok(sis + ': Teletransporte Psíquico, 3 m × o dado', a and a >= 3 and a % 3 == 0, [a, tem_botao('telepsi'), J('recursosDaFicha(fichaAberta(),calcula(fichaAberta())).map(r=>[r.id,r.n])')])
        ok(sis + ': Golpes Teleguiados', 'teleguiado' in danos())
        usa('rasgarmente', ['tO']); vez(); usa('rasgarmente', ['tO']); ok(sis + ': Rasgar a Mente, e de novo por 3 dados', sv('Rasgar a Mente')['cond'] == ['atordoado'] and gastos('Energia Psiônica') == 4, [gastos('Energia Psiônica'), gastos('Rasgar a Mente'), [z.get('nome') for z in svs()]])

    # ---- Mago
    s24('mago', 14, 'evocador'); usa('sobrecanaliza'); ok('Sobrecanalizar: dano máximo até o 5º círculo', maxima('8d6', 3, 3, 'fogo')[:3] == ['48', '', 1] and maxima('10d6', 6, 6, 'fogo')[0] == '10d6', maxima('8d6', 3, 3, 'fogo'))
    E(P, 'mudaFicha(f=>{f.sobrecargas=1})'); r = maxima('8d6', 3, 3, 'fogo'); a = E(P, 'fichaAberta().pv.atual'); ok('no segundo uso, 2d12 por círculo em você', 6 <= a - r[3] <= 72, [a, r])
    s14('mago', 6, 'adivinhacao', slots={'1': 2}); usa('espadivinha'); ok('recupera um espaço gasto', J('fichaAberta().slots')['1'] == 1, J('fichaAberta().slots'))
    s14('mago', 14, 'encantamento'); usa('hipnotico', ['tO']); x = sv('Olhar Hipnótico'); ok('Olhar Hipnótico: enfeitiçado, incapacitado e parado', x and x['cond'] == ['enfeiticado', 'incapacitado'] and x['ef']['vel0'], x)
    s14('mago', 14, 'conjuracao'); usa('invocaresist', ['tB']); ok('Invocações Resistentes: 30 PV temporários', E(P, "+(MAPA.toks.get('tB').dados.tmp||MAPA.toks.get('tB').dados.temp)||0") == 30, J("MAPA.toks.get('tB').dados"))

    # ---- Monge, Paladino e Patrulheiro
    s14('monge', 6, 'mao'); E(P, 'mudaFicha(f=>{f.pv.atual=5})'); W(200); usa('integridade'); a = E(P, 'fichaAberta().pv.atual'); s24('monge', 6, 'mao'); E(P, 'mudaFicha(f=>{f.pv.atual=5})'); W(200); usa('integridade'); ok('Integridade: 3 × nível em 2014, dado + SAB em 2024', a == 23 and 9 <= E(P, 'fichaAberta().pv.atual') <= 16, [a, E(P, 'fichaAberta().pv.atual')])
    s24('monge', 17, 'misericordia'); usa('misericordia', ['tB']); ok('Misericórdia Suprema: 5 Focos e 4d10 + SAB', gastos('foco') == 5 and hp('tB') >= 17, [gastos('foco'), hp('tB')])
    queda = "(()=>{const f=clone(fichaAberta());f.res={};const q=quedaSegura(f,calcula(f));return q&&q.hp})()"
    s24('paladino', 15, 'ancioes'); a = E(P, queda); s14('paladino', 15, 'ancioes'); ok('Sentinela Imortal: 1 + 3 × nível em 2024, 1 em 2014', [a, E(P, queda)] == [46, 1], [a, E(P, queda)])
    s24('paladino', 15, 'gloria'); ok('Defesa Gloriosa: só quando + CAR faz errar', A('Defesa Gloriosa', 'cortante') and not A('Defesa Gloriosa', 'cortante', 'tA', '{t:25,ca:15,n:12,m:0,s:"tO"}'))
    s24('patrulheiro', 15, 'sombrio'); ok('Esquiva Sombria: o atacante rola de novo', A('Esquiva Sombria', 'cortante'))
    s24('patrulheiro', 11, 'cacador'); usa('presasuperior', ['tG']); ok('Presa Superior: 1d6 na outra criatura', 1 <= 60 - hp('tG') <= 6, hp('tG'))

    # ---- movimento e visão que vêm da subclasse e da espécie (40-ficha/229) valem no token
    anda = lambda: E(P, "deslocamentoDe(MAPA.toks.get('tA')).v")
    ve_no_escuro = lambda: E(P, "visaoNoEscuro(MAPA.toks.get('tA'))")
    s24('barbaro', 14, 'fanatico', dmgX={'furia': True}); usa('furiadeuses'); x = ef('tA', 'Fúria dos Deuses') or {}
    ok('Fúria dos Deuses: voo e resistência por 1 minuto, 1×', x.get('vv') == 12 and 'necrótico' in x.get('res', '') and gastos('Fúria dos Deuses') == 1, [x, gastos('Fúria dos Deuses')])
    s24('barbaro', 14, 'xge_fanatico', dmgX={'furia': True}); ok('o Fanático do Xanathar não tem a Fúria dos Deuses', not tem_botao('furiadeuses'))
    s24('druida', 10, 'mar'); E(P, 'act.iramar()'); W(700); x = ef('tA', 'Nascido da Tempestade') or {}
    ok('Ira do Mar no 10º: voo e resistências', x.get('vv') == 9 and 'trovejante' in x.get('res', ''), x)
    s24('druida', 9, 'mar'); E(P, 'act.iramar()'); W(700); ok('no 9º, ainda não', not ef('tA', 'Nascido da Tempestade'))
    s14('guerreiro', 1, '', especie='aarakocra', armadura=''); ok('aarakocra anda o voo dela no mapa', anda() == 15, anda())
    s24('guerreiro', 5, '', especie='draconato_gema'); E(P, "act.voodrac({dataset:{v:'Voo da Gema'}})"); W(700); x = ef('tA', 'Voo da Gema') or {}
    ok('Voo da Gema: 1 minuto de voo', x.get('vv') == 9, x)
    s24('patrulheiro', 3, 'sombrio', especie='humano'); ok('Visão Umbral vale no escuro do mapa', ve_no_escuro() == 18, ve_no_escuro())

    # ---- vantagem em salvaguarda contra uma condição, lida do texto
    vant = lambda at='sab', **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:%s}).v" % json.dumps({'at': at, **d}))
    s24('feiticeiro', 6, 'aberrante', especie='humano'); r = [vant(cond=['amedrontado']), vant(cond=['cego']), vant()]; ok('Defesas Psíquicas: contra amedrontado, não contra cego', r == [['Defesas Psíquicas'], [], []], r)
    s24('guerreiro', 1, '', especie='duergar'); r = [vant('con', cond=['atordoado']), vant('con', cond=['caido'])]; ok('duergar: Fortitude Psiônica contra atordoado', len(r[0]) == 1 and not r[1], r)
    s24('mago', 14, 'abjurador', especie='humano'); r = [vant(mg=1), vant()]; ok('Resistência a Magia aparece uma vez só', r == [['Resistência a Magia'], []], r)
    s24('bardo', 7, 'danca', especie='humano'); ok('Contraencanto não vale sem ser usado', not vant(cond=['amedrontado']))

    # ---- nada disso vaza para subclasses de livros extras com nome parecido
    for c, sk in (('clerigo', 'ww24_sombra'), ('paladino', 'ww24_sagrado'), ('barbaro', 'ww24_elementos')):
        s24(c, 20, sk); r = J("ACOES_DOS_LIVROS.filter(a=>a.quando(fichaAberta())).map(a=>a.id)"); ok(sk + ': só as ações dela', not set(r) & {'mantosombra24', 'intimida24', 'atleta', 'duplicidade'}, r)
    # ---- todos os botões, em todas as subclasses das duas edições, sem erro
    n = J("""(()=>{let n=0;const f0=clone(fichaAberta());for(const [c,S] of Object.entries(REGRAS_DND.SUB)){if(c.startsWith('sw_'))continue;for(const sk of Object.keys(S)){const f={...clone(f0),sis:/14_/.test(sk)?'2014':'2024',classes:[{c,n:20,sk}],res:{},dmgX:{furia:true}};
      const cc=calcula(f);n+=(recursosHTML(f,cc)+acoesDosLivrosHTML(f)).split('livroacao').length-1;danosExtras(f,cc);defesasDaFicha(f)}}return n})()""")
    r = J("""(()=>{const L=[];const f0=clone(fichaAberta());const el=document.createElement('div');for(const [c,S] of Object.entries(REGRAS_DND.SUB)){if(c.startsWith('sw_'))continue;for(const sk of Object.keys(S)){const f={...clone(f0),sis:/14_/.test(sk)?'2014':'2024',classes:[{c,n:20,sk}],res:{},dmgX:{},relogios:{}};
      const cc=calcula(f);for(const r of recursosDaFicha(f,cc)){el.innerHTML=botoesDoRecursoHTML(f,r,1);const n=[...el.querySelectorAll('button')].map(b=>b.textContent.trim());if(new Set(n).size<n.length)L.push([sk,r.n,n])}}}return L})()""")
    ok('nenhum recurso com o mesmo botão duas vezes', not r, r)
    ok('todas as subclasses desenham botões e danos sem erro', n > 200, n)
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
