"""Os outros livros oficiais: o que ainda era só texto (40-ficha/247 e mod/ficha/247).
Uso: python testes/outros_oficiais.py"""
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
        ficha([{'c': c, 'n': n, **({'sk': sk if '_' in sk else ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'leiPronta': 0, 'armaMaldita': '', 'armasKensei': [], 'sombraRoubada': 0, 'curaForte': 0, 'amuletos': 0, 'estrela': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', 'faseLua': '', 'faseNova': 0, **x}); veste('nenhuma'); W(400)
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

    espacos = lambda n: E(P, "+((fichaAberta().slots||{})[%d])||0" % n)
    meus = lambda marca: J("[...MAPA.toks.values()].filter(t=>t.dados.%s).map(t=>({id:t.id,hp:t.dados.hp,tam:t.dados.mon.tam,ac:t.dados.mon.ac.map(a=>a.dano),efs:t.dados.efs||[],temp:t.dados.temp||0}))" % marca)
    # ---- Costa da Espada
    LJ('bruxo', 1, 'scag14_imortal'); monstro('tO', tipoM='Morto-vivo'); x = J("(()=>{const r=entreOsMortos(MAPA.toks.get('tA'),MAPA.toks.get('tO'));return r&&[r.san,r.sanN]})()"); ok('Entre os Mortos: morto-vivo faz SAB antes de atacar', x == [13, 'Entre os Mortos'] or (x and x[1] == 'Entre os Mortos'), x)
    monstro('tO', tipoM='Humanoide'); ok('os outros não', E(P, "entreOsMortos(MAPA.toks.get('tA'),MAPA.toks.get('tO'))") is None)
    LJ('clerigo', 6, 'scag14_arcano'); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{efs:[{id:'e1',n:'Teia',mag:'Teia',src:'tO'},{id:'e2',n:'Bênção',mag:'Bênção',src:'tA'}]})"); W(); usa('quebramagia', ['tB']); ok('Quebrar Magia: sai a do inimigo e fica a do aliado', not ef('tB', 'Teia') and ef('tB', 'Bênção') is not None, efs('tB'))
    LJ('guerreiro', 6, 'scag14_purpura'); a = conta('sk')['pers']; LJ('guerreiro', 7, 'scag14_purpura'); ok('Diplomata Real: Persuasão com o dobro da proficiência', a == 6 and conta('sk')['pers'] == 9, [a, conta('sk')['pers']])

    # ---- Wildemount
    LJ('guerreiro', 18, 'egw_eco', '2024'); ok('Avatar do Eco pede o eco', (usa('avatareco'), eco('ac'))[1] in (0, None), eco('ac')); usa('manifestaeco') if E(P, "!!PASSOS_DOS_LIVROS.manifestaeco") else E(P, "manifestaEco({ficha:fichaAberta(),contas:calcula(fichaAberta())})"); W(1200)
    ok('um eco', len(meus('ecoDe')) == 1, meus('ecoDe')); usa('legiaoeco'); W(1200); ok('Legião de Um: dois', len(meus('eco2De')) == 1, meus('eco2De')); vez()
    usa('avatareco'); ok('Avatar do Eco: cego e surdo no corpo', set(['cego', 'surdo']) <= set(conds('tA')) and eco('ac') == 1, conds('tA')); vez(); usa('avatareco'); ok('volta sem gastar ação', not ef('tA', 'Avatar do Eco') and not eco('ac'), efs('tA'))
    le = J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).find(r=>r.n==='Liberar Encarnação')"); r = J("(()=>{const f=clone(fichaAberta());f.res={'%s':%d};const n=recuperacoesNaIniciativa(f);return [n,f.res['%s']]})()" % (le['id'], le['max'], le['id'])); ok('na iniciativa volta 1 Liberar Encarnação', r[1] == le['max'] - 1 and 'Legião de Um' in ' '.join(r[0]), r)

    # ---- Ravenloft
    LJ('bruxo', 6, 'vrgr_mortovivo', '2024'); usa('tocatumulo'); x = golpe(); ok('Tocado pelo Túmulo: o golpe vira necrótico', x['p'] == [['1d8+3', 'necrótico']], x); usa('tocatumulo'); ok('uma vez por turno', 'por turno' in aviso(), aviso())
    LJ('bruxo', 6, 'vrgr_mortovivo', '2024', dmgX={'pavor': True}); usa('tocatumulo'); ok('na Forma do Pavor, um dado a mais', (ef('tA', 'Tocado') or {}).get('dm') == '+1d8', efs('tA'))
    LJ('bruxo', 14, 'vrgr_mortovivo', '2024'); usa('projetaesp'); ok('Projeção Espiritual: resistência, voo e concentração', defesa('cortante') == 10 and defesa('fogo') == 20 and J('fichaAberta().conc') == 'Projeção Espiritual' and (ef('tA', 'Projeção') or {}).get('vv') == 9 and gastos('Projeção Espiritual') == 1, efs('tA'))

    # ---- Fizban e Gigantes
    LJ('patrulheiro', 7, 'ftd_draco', '2024'); usa_com('invocadraco', 'fogo'); W(1200); ok('Laço de Presa e Escama: você resiste ao elemento', defesa('fogo') == 10 and defesa('frio') == 20, efs('tA')); d_ = meus('dracoDe'); ok('draco Médio, com 1d6 a mais', d_ and d_[0]['tam'] == 'Médio' and '1d6+3+1d6' in d_[0]['ac'][0], d_)
    alc = lambda i=0: J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[%d])" % i)
    LJ('barbaro', 3, 'bgg_gigante', '2024'); a = alc()['n']; LJ('barbaro', 3, 'bgg_gigante', '2024', dmgX={'furia': True}); b_ = alc()['n']; LJ('barbaro', 14, 'bgg_gigante', '2024', dmgX={'furia': True}); ok('Devastação do Gigante: 3 m em fúria, 4,5 m no 14º', [a, b_, alc()['n']] == [1.5, 3, 4.5], [a, b_, alc()['n']]); LJ('barbaro', 3, 'bgg_gigante', '2024'); liga('furia'); W(500); tm = lambda: E(P, "+MAPA.toks.get('tA').tam"); a = tm(); liga('furia'); W(500); ok('fica Grande na fúria e volta ao normal', a == 2 and tm() == 1, [a, tm()]); ok('arma de longe não muda', alc(1)['t'] != 'cac')

    LJ('patrulheiro', 15, 'ftd_draco', '2024'); x = reacoes(20, 'cortante'); ok('Vínculo Aperfeiçoado: reação dá metade do dano', any('Vínculo Aperf' in k and q['v'] == 10 for k, q in x.items()), x)

    # ---- ignorar resistência: só o tipo que a característica diz
    ig = lambda **o: sorted(q for q in J("leTipoDeDano('x;'+defesasIgnoradas(fichaAberta(),%s)).ig" % (o.get('o') or '{}')))
    LJ('clerigo', 6, 'dmo14_morte'); ok('Destruição Inescapável: só necrótico, e só nas magias', ig() == ['necrótico'] and ig(o='{w:fichaAberta().armas[0]}') == [], [ig(), ig(o='{w:fichaAberta().armas[0]}')])
    LJ('bruxo', 6, 'rv24_mortovivo24', '2024'); ok('Tocado pela Morte: só necrótico, também com arma', ig() == ['necrótico'] == ig(o='{w:fichaAberta().armas[0]}'), ig())
    LJ('guerreiro', 7, 'fan14_renegado', armas=[ESPADA, A(nome='Pistola', base='Pistola', dado='1d10', tipo='perfurante', flag='r')]); ok('Tiro Astuto: só armas de fogo', ig(o='{w:fichaAberta().armas[0]}') == [] and ig(o='{w:fichaAberta().armas[1]}') == ['*', 'imu'], [ig(o='{w:fichaAberta().armas[1]}')])
    LJ('artifice', 9, 'rv24_reanimador', '2024'); ok('Reanimação Aprimorada: é do companheiro, não sua', ig() == [], ig())

    # ---- Dragonlance
    LJ('feiticeiro', 14, 'dlq_lunar', '2024'); usa_com('faselua', 'cheia'); ok('primeira fase de graça', J('fichaAberta().faseLua') == 'cheia' and not eco('bo') and gastos('pontos') == 0); ok('Lua Cheia: vantagem em Investigação e Percepção', conta('it.skv').get('perc') == 1 and conta('it.skv').get('inve') == 1)
    usa_com('faselua', 'nova'); ok('Crescer e Minguar: ação bônus e 1 ponto', J('fichaAberta().faseLua') == 'nova' and eco('bo') == 1 and gastos('pontos') == 1, [eco('bo'), gastos('pontos')]); ok('Lua Nova: Furtividade', conta('it.skv').get('furt') == 1 and not conta('it.skv').get('perc'))
    usa('dadivalunar'); ok('Dádivas Lunares: devolve 1 ponto', gastos('pontos') == 0 and gastos('Dádivas Lunares') == 1, gastos('Dádivas Lunares')); E(P, "mudaFicha(f=>descansoDosOutrosOficiais(f))"); vez(); a = defesa('radiante'); usa_com('faselua', 'crescente'); ok('Lua Crescente: resistência a necrótico e radiante, só nela', a == 20 and defesa('radiante') == 10 and defesa('necrótico') == 10, [a, defesa('radiante')]); ok('depois do descanso longo, de graça', not eco('bo') and J('fichaAberta().faseLua') == 'crescente')

    # ---- Amonkhet e Unearthed Arcana
    LJ('clerigo', 1, 'psa14_solidariedade'); usa_com('acaosolid', '0', ['tO']); ok('Ação Solidária: ataque como ação bônus', eco('bo') == 1 and gastos('Ação Solidária') == 1, [eco('bo'), gastos('Ação Solidária'), aviso()]); E(P, 'fechaJanela()')
    LJ('clerigo', 6, 'psa14_forca'); usa('rhonas'); ok('Bênção de Rhonas: reação e Canalizar', eco('re') == 1 and gastos('canal_c') == 1, [eco('re'), gastos('canal_c')])
    LJ('clerigo', 17, 'uat_destino'); usa('visoesfuturo'); e_ = ef('tA', 'Visões do Futuro') or {}; ok('Visões do Futuro: Presciência', e_.get('aa') == 1 and e_.get('sm') == 1 and e_.get('ac') == -1 and 'Visões do Futuro' in v('tO', 'tA')['d'], [e_, v('tO', 'tA')])
    LJ('druida', 14, 'uat_primevo'); usa_com('flageloant', '3'); ok('Flagelo dos Antigos pede o companheiro', espacos(3) == 0, aviso()); E(P, "companheiroPrimevo({eu:MAPA.toks.get('tA'),ficha:fichaAberta(),contas:calcula(fichaAberta())})"); W(1200); usa_com('flageloant', '3'); W(800); m_ = meus('primevoDe'); ok('gasta o espaço e fortalece', espacos(3) == 1 and m_ and m_[0]['temp'] == 30 and any(q.get('dm') == '+1d8+3' for q in m_[0]['efs']), m_)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
