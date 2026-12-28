"""Livros de fãs: o que ainda era só texto (40-ficha/249 e mod/ficha/249).
Uso: python testes/fas_completo.py"""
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
        ficha([{'c': c, 'n': n, **({'sk': sk if '_' in sk else ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'leiPronta': 0, 'armaMaldita': '', 'armasKensei': [], 'sombraRoubada': 0, 'curaForte': 0, 'amuletos': 0, 'estrela': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', 'faseLua': '', 'faseNova': 0, 'saves': {}, 'menteLivre': '', 'pedra24': [], 'modsRean': [], 'pactUsed': 0, 'armaGhaal': '', 'ghaalEssencia': '', 'forma': None, **x}); veste('nenhuma'); W(400)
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

    N4 = lambda c, n, sk, **x: LJ(c, n, sk, '2024', **x)
    PISTOLA = A(nome='Pistola', base='Pistola', dado='1d10', tipo='perfurante', flag='r')
    forma = lambda on: (E(P, "mudaFicha(f=>{f.forma=%s})" % ("{mon:'srd_wolf',nome:'Lobo',pv:11}" if on else 'null')), W(400))
    # ---- golpes a mais
    for id_, c, k, n, e_ in (('furiaesp', 'barbaro', 'ww24_guardiaoesp', 14, None), ('frenesimist', 'cacador', 'bh_almaprofana', 7, 'bo'), ('kogeki', 'ninja', 'nj_lobo', 14, 'bo'), ('totsugeki', 'ninja', 'nj_lobo', 17, 're'), ('reflexolam', 'ninja', 'nj_shinobi', 6, None), ('espiritomag', 'espadachim', 'ee2_conjurador', 7, 'bo')):
        N4(c, n, k); usa_com(id_, '0', ['tO']); ok(id_ + ': botão e economia', tem_botao(id_) and (eco(e_) == 1 if e_ else not eco('bo') and not eco('re')) and 'fA' in E(P, 'fichaAberta().id'), [eco('bo'), eco('re'), aviso()]); E(P, 'fechaJanela()')
    N4('barbaro', 14, 'ww24_guardiaoesp'); usa_com('furiaesp', '0', ['tO']); E(P, 'fechaJanela()'); usa_com('furiaesp', '0', ['tO']); ok('uma vez por turno', 'por turno' in aviso() + P.locator('#sesAv').inner_text(), aviso())
    N4('monge', 11, 'ww24_cervejas', armas=[ESPADA, PUNHO]); usa_com('tecbebado', '1', ['tO']); ok('Técnica do Bêbado: + 3 m e só desarmado', (ef('tA', 'Técnica') or {}).get('vp') == 3 and J("PASSOS_DOS_LIVROS.tecbebado.escolhas({ficha:fichaAberta()}).length") == 1, efs('tA')); E(P, 'fechaJanela()')

    # ---- Warcraft
    N4('paladino', 20, 'ww24_sagrado'); usa('libertacura', ['tB']); ok('Libertação Sagrada: primeiro a aura', hp('tB') == 10); usa('libertasag'); a = hp('tB'); usa('libertacura', ['tB']); ok('cura CAR + proficiência', hp('tB') - a == 9 and gastos('Libertação Sagrada') == 1, hp('tB')); a = hp('tB'); usa('auraportador', ['tB']); ok('Portador da Luz: 1d6', 1 <= hp('tB') - a <= 6)
    N4('paladino', 20, 'ww24_ebano'); usa('aspectocav'); ok('Aspecto dos Cavaleiros', ef('tA', 'Aspecto') is not None and eco('bo') == 1)
    N4('patrulheiro', 15, 'ww24_demonios'); r = J("(()=>{const f=clone(fichaAberta()),t=recursoPorNome(f,['Fragmentos de Alma']);f.res={[t.id]:t.max};recuperacoesNaIniciativa(f);return t.max-f.res[t.id]})()"); ok('Estilhaçar Almas: 1 fragmento na iniciativa', r == 1, r)

    # ---- Tal'Dorei
    N4('feiticeiro', 6, 'tdr_runa'); usa_com('aprimorasig', 'teste'); ok('Aprimoramento Sigílico: teste, por uma runa', (ef('tA', 'Aprimoramento') or {}).get('tk') == 'for des con' and gastos('Runas carregadas') == 1 and eco('re') == 1, efs('tA')); vez(); usa_com('aprimorasig', 'salva'); ok('salvaguarda: 1×/descanso longo', gastos('Aprimoramento: salvaguarda') == 1 and gastos('Runas carregadas') == 2); ok('depois, só teste', J("PASSOS_DOS_LIVROS.aprimorasig.escolhas({ficha:fichaAberta()}).length") == 1)
    N4('mago', 14, 'tdr_sangue'); a = defesa('cortante'); E(P, "mudaFicha(f=>{f.conc='Teia';f.pv.atual=20})"); W(500); ok('Mais Denso que Água: só concentrado', a == 20 and defesa('cortante') == 10, [a, defesa('cortante')]); E(P, "aplicaDanoDe('tA','tA',5,'','Curar Ferimentos',true)"); W(700); ok('cura mágica: + proficiência', J('fichaAberta().pv.atual') == 30, J('fichaAberta().pv.atual')); E(P, "aplicaDanoDe('tA','tA',5,'','Poção',true)"); W(700); ok('outra cura, não', J('fichaAberta().pv.atual') == 35, J('fichaAberta().pv.atual')); usa_com('canalsangue', '1'); ok('Canalização de Sangue: 1d10', 25 <= J('fichaAberta().pv.atual') <= 34)
    N4('clerigo', 6, 'tdr_lua'); usa('duasluas'); ok('Duas Luas: precisa da primeira', gastos('canal_c') == 0); E(P, "mudaFicha(f=>{f.conc='Teia'})"); usa('duasluas'); ok('gasta o Canalizar', gastos('canal_c') == 1 and 'Teia' in (ef('tA', 'Duas Luas') or {}).get('nt', ''))

    # ---- Runeterra e Explorando Eberron
    N4('monge', 6, 'fan_facaalma'); usa('visaoaura', ['tO']); ok('Visão da Aura: SAB', (sv('Visão da Aura') or {}).get('at') == 'sab' and eco('ac') == 1)
    N4('bardo', 6, 'exe_endecha'); usa('vozcomando', ['tB']); ok('Voz de Comando: pede a Inspiração', not eco('re')); E(P, "pedeCondicoes(['tB'],[],'Inspiração de Bardo',{src:'tA',n:600,q:'ini',anc:'src',bi:'d8'})"); W(500); usa('vozcomando', ['tB']); ok('gasta o dado e soma no dano', not ef('tB', 'Inspiração') and (ef('tB', 'Voz de Comando') or {}).get('dm') == '+1d8' and eco('re') == 1, efs('tB'))
    N4('clerigo', 6, 'exe_mentepsi'); a = [ajuste('tB', at='sab')['dd'], ajuste('tB', at='des')['dd'], ajuste('tO', at='sab')['dd']]; ok('Âncora Gestalt: + 2 em INT, SAB e CAR dos aliados', ['2', 'Âncora Gestalt'] in a[0] and not a[1] and not a[2], a)
    N4('druida', 14, 'exe_forjados'); a = [defesa('cortante'), defesa('veneno')]; forma(True); ok('Círculo dos Forjados: resistências só na Forma Selvagem', a == [20, 20] and defesa('cortante') == 10 and defesa('veneno') == 0, [a, defesa('cortante'), defesa('veneno')]); forma(False)
    N4('monge', 17, 'exe_armaviva'); a = ca(); usa_com('formaperf', 'coracao'); ok('Coração Forjado: + SAB na CA', ca() - a == 3 and eco('re') == 1); a = hp('tO'); usa_com('formaperf', 'manto', ['tO']); ok('Manto do Pesadelo: metade do nível', a - hp('tO') == 8, [a, hp('tO')])
    N4('artifice', 15, 'exe_forja'); usa_com('ghaal', 'Espada longa'); usa_com('ghaalperf', 'fogo'); x = danos(); ok("Ghaal'shaarat: + 3 e 1d6 de fogo", x.get('ghaal', {}).get('hit') == 3 and x.get('ghaalel', {}).get('tp') == 'fogo', x); usa_com('ghaalperf', 'mente firme'); ok('ou mente firme', defesa('psíquico') == 10 and 'ghaalel' not in danos(), [defesa('psíquico'), list(danos())])
    tr = lambda nv: J("(()=>{const c=calcula(fichaAberta()),k=contaDaMagia(fichaAberta(),c,{nome:'x',nv:%d,cls:'artifice'});return [k.dc,k.atk]})()" % nv); N4('artifice', 9, 'exe_inovador'); ok('Prodígio dos Truques: + 2 nos truques', [a - b_ for a, b_ in zip(tr(0), tr(1))] == [2, 2], [tr(0), tr(1)])

    # ---- Bruxa-Rainha, Aranha, Wuju, Pistoleiro
    N4('bruxo', 3, 'br_rainha'); a = hp('tB'); usa_com('infusaobruxa', 'cura', ['tB']); ok('Infusão: cura', hp('tB') > a and gastos('Infusão da Bruxa (doses)') == 1, [hp('tB'), aviso()]); usa_com('infusaobruxa', 'sono', ['tO']); ok('sono: CAR', (sv('Infusão') or {}).get('cond') == ['inconsciente'])
    N4('druida', 14, 'ar_aranha', slots={}); ok('Ataque Primordial: mágico só na forma', not E(P, 'feraMagica(fichaAberta())')); forma(True); ok('e na forma, sim', E(P, 'feraMagica(fichaAberta())') and tem_botao('curaaranha')); forma(False); usa('conjmaiores', ['tB']); ok('Conjurações Maiores: 30 temporários', E(P, "MAPA.toks.get('tB').dados.temp") == 30)
    N4('guerreiro', 18, 'yan_wuju'); usa('highlander'); h_ = ef('tA', 'Highlander') or {}; ok('Highlander: 2 pontos, 3 rodadas, + 3 m', gastos('Pontos Wuju') == 2 and h_.get('vp') == 3 and h_.get('rest') == 3 and eco('bo') == 1, h_); E(P, "pedeCondicoes(['tA'],['agarrado','contido'],'Rede',{src:'tO'})"); W(600); ok('sem agarrado nem contido', not {'agarrado', 'contido'} & set(conds('tA')), conds('tA')); usa('highmais'); ok('+ 1 rodada', (ef('tA', 'Highlander') or {}).get('rest') == 4, efs('tA')); usa('cacadaimpl'); ok('Caçada Implacável: 1 ponto', gastos('Pontos Wuju') == 1)
    N4('guerreiro', 18, 'crm_pistoleiro', armas=[ESPADA, PISTOLA]); cr = lambda i: J("contaDoAtaque(fichaAberta(),fichaAberta().armas[%d],calcula(fichaAberta())).crit" % i); ok('Intenção Cruel: 19 só com arma de fogo', [cr(0), cr(1)] == [20, 19], [cr(0), cr(1)])
    E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:22,ca:12}},v:14,crit:true,tipo:'perfurante',rotulo:'Pistola · dano',de:'ana'})"); W(800); ok('os tiros do Renegado também são armas de fogo', J("[ehArmaDeFogo({nome:'Tiro do Atirador (36 m)'}),ehArmaDeFogo({nome:'Arco longo'})]") == [True, False]); ok('Crítico Hemorrágico: metade depois', (ef('tO', 'Hemorr') or {}).get('per', {}).get('e') == '7', efs('tO'))

    # ---- Caçador de Sangue, Ninja, Místico, Xamã, Pirata
    N4('cacador', 6, 'bh_licantropo'); a = conta('desl'); N4('cacador', 7, 'bh_licantropo'); b_ = conta('desl'); N4('cacador', 15, 'bh_licantropo'); ok('Proeza do Perseguidor: + 3 m', b_ == a + 3, [a, conta('desl'), J('fontesDosFas(fichaAberta())')]); a = v()['v']; E(P, "mudaFicha(f=>{f.dmgX={hibrida:true}})"); E(G, "(()=>{const b=MAPA.toks.get('tB'),o=MAPA.toks.get('tO');b.x=o.x;b.y=o.y+tamanhoDaCelula();gravaMovimento(b)})()"); W(700); ok('Vontade de Ferro: matilha na forma híbrida', 'Táticas de Matilha' not in a and 'Táticas de Matilha' in v()['v'], [a, v()]); E(G, "(()=>{const b=MAPA.toks.get('tB'),a=MAPA.toks.get('tA');b.x=a.x;b.y=a.y+tamanhoDaCelula();gravaMovimento(b)})()"); W(500)
    N4('cacador', 11, 'bh_mutante'); usa('metabestranho'); ok('Metabolismo Estranho', gastos('Metabolismo Estranho') == 1 and eco('bo') == 1)
    N4('ninja', 17, 'nj_fantasma'); usa('visaofant'); ok('Visão Fantasmagórica: vê o invisível', (ef('tA', 'Visão Fant') or {}).get('vo') == 1 and J('fichaAberta().conc') == 'Visão Fantasmagórica')
    N4('mistico', 6, 'mi_desperto'); usa('ondapsi', ['tO']); ok('Onda Psiônica: desvantagem na próxima', (ef('tO', 'Onda') or {}).get('sm') == -1)
    N4('xama', 6, 'xm_perdao'); a = hp('tB'); E(P, "MAPA.alvos.clear();espiritoDeSacrificio(fichaAberta(),3)"); W(700); ok('Espírito de Sacrifício: cura o círculo', hp('tB') - a == 3, [a, hp('tB')])
    N4('pirata', 20, 'pi_temivel'); a = hp('tO'); usa_com('auraterrivel', 'dano', ['tO', 'tG']); ok('Aura Terrível: 6d12 em cada', a - hp('tO') >= 6 and gastos('Aura Terrível') == 1, [a, hp('tO')])

    # ---- Cavaleiro do Dragão, Espadachim, Cozinheiro, Acadêmico
    N4('cavdragao', 15, 'cd_dragoon'); usa_com('canalizadrag', '4'); ok('Poder do Dragão: + CAR no dano', (ef('tA', 'Poder do Dragão') or {}).get('dm') == '+4', efs('tA'))
    N4('cavdragao', 15, 'cd_matador'); usa('interlend', ['tO']); ok('Interferência Lendária: reação', eco('re') == 1 and gastos('Interferência Lendária') == 1)
    N4('espadachim', 10, 'ee2_ceifeiro'); usa('caminhasomb'); ok('Caminhante das Sombras: some até o próximo turno', 'invisivel' in conds('tA'))
    N4('cozinheiro', 14, 'cz_mestrecuca'); usa('ataquenocivo', ['tO']); ok('Ataque Nocivo', (ef('tO', 'Nocivo') or {}).get('uds') == 1)
    N4('academico', 11, 'sc_politico'); monstro('tO', tipoM='Humanoide'); a = ajuste('tO', src='tA', cond=['enfeiticado'])['d']; ok('Presença Sedutora: humanoide a 9 m', 'Presença Sedutora' in a and 'Presença Sedutora' not in ajuste('tO', src='tA', cond=['caido'])['d'], a)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
