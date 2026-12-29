"""Livro do Jogador de 2014: subclasses que eram só texto (40-ficha/244 e mod/ficha/244).
Uso: python testes/livro_do_jogador_2014.py"""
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
        ficha([{'c': c, 'n': n, **({'sk': ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', **x}); veste('nenhuma'); W(400)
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

    # ---- bárbaro e bruxo
    LJ('barbaro', 6, 'totemico'); a = E(P, 'capacidadeDeCarga(fichaAberta(),calcula(fichaAberta()))'); E(P, "mudaFicha(f=>{f.esc={totem14:['urso3','urso6']}})"); W(300); ok('Aspecto da Besta, Urso: o dobro da carga', E(P, 'capacidadeDeCarga(fichaAberta(),calcula(fichaAberta()))') == 2 * a); E(P, "mudaFicha(f=>{f.dmgX={furia:true}})"); W(300); ok('o espírito escolhido em "Espíritos Totêmicos" também vale na fúria', defesa('fogo') == 10 and defesa('psíquico') == 20, [defesa('fogo'), defesa('psíquico')])
    # Totêmico: os cinco animais nos três níveis, numa pergunta só
    totem = lambda *k: (E(P, "mudaFicha(f=>{f.esc={totem14:%s};f.dmgX={furia:true}})" % json.dumps(k)), W(400))
    LJ('barbaro', 14, 'totemico'); x = J("escGrupos(fichaAberta()).filter(x=>/^totem/.test(x.g.id)).map(x=>[x.g.id,x.max,x.g.o.length])"); ok('o totem é perguntado uma vez só, com os cinco animais', x == [['totem14', 3, 15]], x)
    x = J("arrumaFicha({...clone(fichaAberta()),esc:{totem:['alce']}}).esc"); ok('a escolha antiga passa para a pergunta que ficou', x == {'totem14': ['alce3']}, x)
    x = J("arrumaFicha({...clone(fichaAberta()),esc:{totem:['alce'],totem14:['lobo3','urso6']}}).esc"); ok('  e não troca o que já estava lá', x == {'totem14': ['lobo3', 'urso6']}, x)
    d = conta('desl'); totem('alce3'); ok('Alce: +4,5 m em fúria', conta('desl') == d + 4.5, [d, conta('desl')])
    veste('placas'); y = conta('desl'); E(P, "mudaFicha(f=>{f.dmgX={}})"); W(300); ok('  de armadura pesada, não', conta('desl') == y, [y, conta('desl')]); veste('nenhuma')
    totem('aguia3'); a = rapido('dash'); b_ = rapido('des'); E(P, "mudaFicha(f=>{f.dmgX={}})"); W(300); ok('Águia: Disparada com a ação bônus, só em fúria', [a, b_, rapido('dash')] == ['bo', 'ac', 'ac'], [a, b_, rapido('dash')])
    totem('lobo3', 'tigre6'); E(P, 'desenhaFicha()'); W(300); x = J("escGrupos(fichaAberta()).filter(x=>x.g.promessa).map(x=>[x.g.n,x.max,x.g.o.length])"); ok('Aspecto do Tigre: duas perícias de quatro', x == [['Aspecto do Tigre: perícia', 2, 4]], x)
    totem('lobo3', 'urso6', 'alce14'); vez(); usa('alceatropela', ['tO']); x = sv('Sintonia do Alce') or {}; ok('Sintonia do Alce: FOR ou cai e sofre 1d12 + FOR', x.get('at') == 'for' and x.get('cd') == 8 + conta('pb') + conta('m.for') and x.get('cond') == ['caido'] and eco('bo') == 1, x)
    totem('lobo3', 'urso6', 'tigre14'); vez(); anda(3); usa('tigrebote', ['tO']); a = eco('bo'); anda(6); usa_com('tigrebote', '0', ['tO']); ok('Sintonia do Tigre: ataque com a ação bônus depois de 6 m', a is None and eco('bo') == 1, [a, eco('bo')])
    E(P, "mudaFicha(f=>{f.dmgX={}})"); W(300); ok('  fora da fúria os botões somem', 'tigrebote' not in botoes()); anda(0)
    LJ('bruxo', 1, 'corruptor'); x = J("temporarioFontes(fichaAberta(),calcula(fichaAberta())).map(x=>[x.k,x.v])"); ok('Bênção do Obscuro desde o 1º nível em 2014', ['sombrio', 4] in x, x); LJ('bruxo', 1, 'corruptor', sis='2024'); ok('em 2024, só no 3º', not J("temporarioFontes(fichaAberta(),calcula(fichaAberta()))"))

    # ---- clérigo
    LJ('clerigo', 6, 'conhecimento'); a = conta('sk.arca'); usa_com('eras', 'arca'); ok('Conhecimento das Eras: proficiência emprestada', conta('sk.arca') - a == 3 and gastos('canal_c') == 1 and eco('ac') == 1); usa('fimeras'); ok('e acaba', conta('sk.arca') == a); vez()
    E(P, "mudaFicha(f=>{f.res={}})"); W(300); usa('lepensa', ['tO']); x = sv('Ler Pensamentos') or {}; ok('Ler Pensamentos: SAB', x.get('at') == 'sab' and x['ef']['nt'], x); limpa(); E(G, "poeEfeito(MAPA.toks.get('tO'),[],'Ler Pensamentos',{src:'tA',n:10,q:'ini',anc:'src',livre:1,nt:'lidos'})"); W(500); vez(); usa('sugerepensa'); ok('Sugestão sem salvaguarda, com concentração', ef('tO', 'Sugestão') and not ef('tO', 'Ler') and J('fichaAberta().conc') == 'Sugestão' and not sv('Sugestão'), efs('tO'))
    LJ('clerigo', 17, 'natureza'); usa('senhornatureza'); ok('Senhor da Natureza: só com alguém enfeitiçado', eco('bo') is None); E(G, "poeEfeito(MAPA.toks.get('tO'),['enfeiticado'],'Enfeitiçar Animais e Plantas',{src:'tA',n:10,q:'ini',anc:'src'})"); W(500); usa('senhornatureza'); ok('dá a ordem', ef('tO', 'Senhor da Natureza') is not None and eco('bo') == 1)
    LJ('clerigo', 2, 'guerra'); ok('Ataque Dirigido: +10 já existia', danos().get('golpeg', {}).get('hit') == 10)

    # ---- druida
    LJ('druida', 14, 'terra'); monstro('tO', tipoM='Fada', imuC=''); filtra = lambda c, s_='tO': J("foraDaProtecaoNatural({src:'%s',cond:['%s']},['tA','tB'])" % (s_, c)); ok('Proteção Natural: fada não enfeitiça nem amedronta', filtra('enfeiticado') == ['tB'] and filtra('amedrontado') == ['tB'] and filtra('caido') == ['tA', 'tB'], filtra('enfeiticado')); monstro('tO', tipoM='Humanoide'); ok('humanoide, sim', filtra('enfeiticado') == ['tA', 'tB'])
    x = J("santuarioNatural(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"); monstro('tO', tipoM='Besta'); y = J("santuarioNatural(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"); ok('Santuário Natural: só feras e plantas, CD das magias', x is None and y and y['san'] == 8 + 5 + 3, [x, y]); fixa(G, 0); E(G, "MAPA.alvos.clear();MAPA.alvos.add('tA');fechaJanela()"); r_ = E(G, "santuarioDeixaAtacar(MAPA.toks.get('tO'),()=>{})"); ok('a fera que falha não ataca', r_ is False, r_); E(G, "fechaJanela();MAPA.alvos.clear()"); fixa(G)
    ok('Caminho da Floresta: vantagem contra plantas de magia', 'Caminho da Floresta' in ajuste('tA', nome='Crescer Espinhos')['v'] and 'Caminho da Floresta' not in ajuste('tA', nome='Bola de Fogo')['v'])
    LJ('druida', 6, 'lua'); E(P, "mudaFicha(f=>{f.forma={i:0,pv:5}})"); W(300); ok('Ataque Primitivo: golpes mágicos em forma de fera', J("feraMagica(fichaAberta())") is True); E(P, "mudaFicha(f=>{f.forma=null})"); W(300)

    # ---- feiticeiro, guerreiro, ladino
    LJ('feiticeiro', 18, 'selvagem'); fixa(P, 13); usa_com('bombardeio', 'd8', ['tO']); fixa(P); h_ = hp('tO'); usa_com('bombardeio', 'd8', ['tO']); ok('Bombardeio de Magia: mais um dado, 1× por turno', h_ < 60 and hp('tO') == h_, [h_, hp('tO')])
    LJ('guerreiro', 7, 'mestre'); usa_com('comparainim', 'for+ca', ['tO']); ok('Conheça Seu Inimigo: só fora de combate', 'fora de combate' in aviso(), aviso()); E(P, "marcaAlvos(['tO']);comparaComigo({eu:MAPA.toks.get('tA'),contas:calcula(fichaAberta()),escolha:'for+con'})"); W(300); x = aviso(); ok('compara duas coisas', 'Força: igual' in x and 'Constituição: inferior' in x, x)
    LJ('ladino', 9, 'ladrao'); s_ = lambda: J("andaNaSurdina(fichaAberta(),'furt')"); ok('Furtividade Suprema (2014): vantagem parado', s_() is True and J("andaNaSurdina(fichaAberta(),'perc')") is False); anda(9); ok('não depois de correr', s_() is False); anda(0)
    LJ('ladino', 3, 'trapaceiro'); usa_com('maomalab', 'pres'); ok('Mão Malabarista: ação bônus', eco('bo') == 1)

    # ---- mago
    LJ('mago', 14, 'encantamento'); usa('apagamemoria', ['tO']); ok('Alterar Memórias: só em quem você enfeitiçou', not sv('Alterar')); E(G, "poeEfeito(MAPA.toks.get('tO'),['enfeiticado'],'Enfeitiçar Pessoa',{src:'tA',n:10,q:'ini',anc:'src'})"); W(500); usa('apagamemoria', ['tO']); x = sv('Alterar') or {}; ok('INT ou esquece 4 horas', x.get('at') == 'int' and '4 h' in x['ef']['nt'], x)
    LJ('mago', 6, 'transmutacao'); usa_com('pedratrans', 'fogo'); ok('Pedra: resistência', defesa('fogo') == 10 and defesa('frio') == 20); a = conta('sv.con'); usa_com('pedratrans', 'con'); ok('Pedra: proficiência em CON', conta('sv.con') - a == 3 and defesa('fogo') == 20); a = conta('it.desl'); usa_com('pedratrans', 'desl'); ok('Pedra: +3 m', conta('it.desl') - a == 3); usa_com('pedratrans', 'frio', ['tB']); ok('Pedra com um aliado: sai de você', defesa('frio', 'tB') == 10 and defesa('frio') == 20 and conta('it.desl') == a, [efs('tB')])

    # ---- monge e patrulheiro
    LJ('monge', 3, 'sombra'); usa_com('artessombrias', 'Silêncio'); W(600); ok('Artes Sombrias: 2 pontos de ki e a magia sai', gastos('ki') == 2 and any(m['nome'] == 'Silêncio' for m in J('fichaAberta().magias')) and J('fichaAberta().conc') == 'Silêncio' and J('fichaAberta().slots') == {}, [gastos('ki'), J('fichaAberta().conc')]); E(P, "MAPA.aoe=null;fechaJanela()")
    monstro('tO', tipoM='Morto-vivo'); LJ('patrulheiro', 20, 'cacador', inimFav=['Mortos-vivos']); fav = J("ehInimigoFavorito(fichaAberta(),MAPA.toks.get('tO'))"); I_ = J("INIMIGOS_FAVORITOS"); E(P, "mudaFicha(f=>{f.inimFav=INIMIGOS_FAVORITOS.filter(x=>/morto/i.test(x))})"); W(300)
    M_ = lambda alvo='tO', falta=2: J("matadorNoErro(fichaAberta(),MAPA.toks.get('tA'),MAPA.toks.get('%s'),%d).map(x=>x.d.hit)" % (alvo, falta)); ok('Matador de Inimigos: +SAB no ataque que errou, contra favorito', M_() == [3] and M_('tG') == [] and M_(falta=5) == [], [fav, I_[:4], M_(), M_('tG')]); O_ = lambda alvo: J("situacaoOpcoes(fichaAberta(),fichaAberta().armas[0],MAPA.toks.get('tA'),['%s'],()=>0).map(x=>x.id)" % alvo); ok('ou no dano, só contra favorito', 'matador14' in O_('tO') and 'matador14' not in O_('tG'), [O_('tO'), O_('tG')]); E(P, "situacaoMarca(MAPA.toks.get('tA'),'matador14')"); ok('1× por turno', M_() == [])
    LJ('patrulheiro', 11, 'feras'); usa_com('companheiro14', 'srd_wolf'); W(900); b_ = J("(()=>{const t=minhaBesta(MAPA.toks.get('tA'));return t&&{ca:t.dados.ca,hp:t.dados.hp,ac:t.dados.mon.ac[0],n:ataquesDoMonstro(t.dados.mon).n}})()"); ok('Companheiro animal: proficiência somada, 4 PV por nível, 2 ataques no 11º', b_ and b_['hp'] == 44 and b_['ca'] == 16 and b_['ac']['dano'].endswith('+4') and b_['n'] == 2, b_); L_ = J("criaturasAte(['Besta'],0.25,'Médio').map(x=>x[1])"); ok('só feras de ND 1/4 ou menos', len(L_) > 5 and not any('ND 1)' in x or 'ND 1/2' in x for x in L_), L_[:5]); vez(); usa_com('treinofera', 'desengajar'); ok('Treinamento Excepcional (2014) na fera chamada', eco('bo') == 1, aviso())

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
