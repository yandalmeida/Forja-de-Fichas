"""Novos Arquétipos, bruxo: contas, reações, botões e efeitos conferidos no livro (40-ficha/232 e mod/ficha/232).
Uso: python testes/novos_arquetipos_bruxo.py"""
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

    # ---- A Morte
    N('bruxo', 14, 'morte'); ok('Dança da Morte: imune a necrótico e veneno, e às três condições', defesa('necrótico') == 0 and defesa('veneno') == 0 and all(E(P, "imuneCondicao(MAPA.toks.get('tA'),'%s')" % c) for c in ('enfeiticado', 'envenenado', 'exausto')), [defesa('necrótico'), defesa('veneno')])
    ok('Rigor Mortis: resiste só a dano físico não mágico', [defesa('cortante'), defesa('cortante;m')] == [10, 20], [defesa('cortante'), defesa('cortante;m')])
    N('bruxo', 6, 'morte'); ok('Cria da Não-Vida: resistência a necrótico e veneno', [defesa('necrótico'), defesa('veneno'), defesa('cortante')] == [10, 10, 20])
    usa('toquemortal', ['tO']); ok('Toque Mortal: só em quem está a 0 PV, e não gasta', gastos('Toque Mortal') == 0)
    monstro('tO', tipoM='Humanoide'); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:0})"); W(400); usa('toquemortal', ['tO']); W(1200)
    z = J("[...MAPA.toks.values()].filter(t=>t.dados.toqueMortal).map(t=>infoDoToken(t).nome)"); ok('e o zumbi se levanta', len(z) == 1 and 'Zumbi' in z[0] and gastos('Toque Mortal') == 1, z)
    N('bruxo', 14, 'morte'); monstro('tO', tipoM='Morto-vivo', nd='10'); usa('dancamorte', ['tO']); ok('Comandar morto-vivo: Persuasão contra 10 + ND', not ef('tO', 'Dança da Morte'), [efs('tO'), E(P, "calcula(fichaAberta()).sk.pers"), E(P, "desafioDe(MAPA.toks.get('tO'))")]); fixa(P, 18); vez(); usa('dancamorte', ['tO']); ok('passou: cumpre a ordem', ef('tO', 'Dança da Morte')); fixa(P)
    N('bruxo', 10, 'morte'); E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(400); E(P, "danoNaFicha(MAPA.toks.get('tA'),8,'fogo','Orc',false,false,null)"); W(700); r = J("[fichaAberta().pv.atual,fichaAberta().morte]"); ok('Rigor Mortis: cai estável', r[0] == 0 and r[1]['s'] == 3 and r[1]['f'] == 0, r)

    # ---- O Arcanjo Vingador
    N('bruxo', 14, 'arcanjo'); monstro('tO', tipoM='Humanoide', nd='1/2'); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); ok('Poder Angelical no 12º: 2d8', danos()['angelical']['e'] == '2d8', danos()['angelical'])
    ok('Virtudes Celestiais: vantagem contra medo', 'Virtudes Celestiais' in J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:{at:'sab',cond:['amedrontado']}}).v"))
    usa('vinganca', ['tO']); x = sv('Vingança') or {}; e_ = x.get('ef') or {}; ok('Marca da Vingança: CAR, repete, e gasta o uso', x.get('at') == 'car' and not x.get('des') and e_.get('rep', {}).get('at') == 'car' and gastos('Marca da Vingança') == 1, x); limpa()
    monstro('tO', tipoM='Corruptor', imu='radiante'); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); ok('contra corruptor, 4d8', danos()['angelical']['e'] == '4d8'); N('bruxo', 14, 'arcanjo'); usa('vinganca', ['tO']); x = sv('Vingança') or {}; ok('corruptor faz com desvantagem, e nas repetições também', x.get('des') == ['tO'] and x['ef']['rep'].get('des') == 1, x); limpa()
    E(P, "pedeCondicoes(['tO'],[],'Marca da Vingança',%s)" % json.dumps(x['ef'])); W(500); ok('perde a imunidade e fica vulnerável', defesa('radiante', 'tO') == 40, defesa('radiante', 'tO')); monstro('tO', tipoM='Humanoide', imu='')

    # ---- O Espírito Heroico
    N('bruxo', 14, 'heroico'); golpe = "{t:22,n:15,c:true,s:'tO',ca:12}"; r = reacoes(10, 'cortante', golpe); ok('golpe comum: sem Retaliação', not [k for k in r if 'Retalia' in k], list(r))
    r = reacoes(20, 'cortante', "{t:30,n:20,c:true,s:'tO',ca:12,vt:20,vn:10}"); ok('crítico: metade do dano', [o['v'] for k, o in r.items() if 'Retalia' in k] == [10], r)
    pv = E(P, "fichaAberta().pv.atual"); r = reacoes(pv + 5, 'cortante', golpe); ok('cairia: fica com 1 PV ou metade', [o['v'] for k, o in r.items() if 'Retalia' in k] == [pv - 1, (pv + 5) // 2], r)
    E(P, "marcaParaRetaliar('tO')"); W(500); r = J("(()=>{const p={alvos:['tO'],atq:{tO:{s:'tA'}},expr:'1d6',tipo:'fogo',label:'x'};efeitoDanoMuda(p);return [p.partes,vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO')).v,vantagemNoAtaque(MAPA.toks.get('tB'),MAPA.toks.get('tO')).v]})()")
    ok('depois, vantagem e +1d8 do tipo do ataque, só para mim', r[0] == [['1d6', 'fogo'], ['1d8', 'fogo']] and 'Retaliação Resoluta' in r[1] and 'Retaliação Resoluta' not in r[2], r)
    usa('avatarespirit'); x = ef('tA', 'Avatar') or {}; r = J("['arma',1].map(m=>vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tG'),null,{t:'corpo',n:1.5,...(m===1?{mag:1}:{})}).v.includes('Avatar Espiritual'))")
    ok('Avatar Espiritual: + CAR nas salvaguardas, vantagem só com arma', x.get('ds') == '3' and r == [True, False] and defesa('cortante') == 10, [x, r])

    # ---- O Supragênio
    N('bruxo', 12, 'supragenio'); usa('conjelemental'); ok('sem gênio escolhido, avisa e não gasta', E(P, "economiaDe(MAPA.toks.get('tA')).bo") is None)
    usa_com('supragenio', 'efreeti'); ok('Efreeti: resistência a fogo e vantagem em Intimidação', defesa('fogo') == 10 and J('calcula(fichaAberta()).it.skv') == {'inti': 1}, [defesa('fogo'), J('calcula(fichaAberta()).it.skv')])
    usa('conjelemental'); r = [converte('Raio de Gelo'), converte('Rajada Mística')]; ok('Conjuração Elemental: fogo e +2d6, numa magia só', r[0] == ['fogo', '+2d6'] and r[1][1] == '', r)
    vez(); usa('conjelemental'); converte('Rajada Mística'); E(P, "COMBATE.rai={q:1};0"); r = converte('Rajada Mística'); E(P, "COMBATE.rai=null;0"); ok('os outros raios trocam de tipo, sem o dado extra', r == ['fogo', ''], r)
    vez(); usa('conjelemental'); r = J("(()=>{const f=fichaAberta(),c=calcula(f),d=magiaConvertida({nome:'Raio de Gelo'},MAGIAS_DND.porNome['raio de gelo']);return danoDoAtaqueMagico({ficha:f,contas:c,lab:'x',dm:'1d8',d,token:MAPA.toks.get('tA')}).partes})()"); ok('e entra no dano do ataque', r == [['1d8', 'fogo'], ['2d6', 'fogo']], r)
    r = J("(()=>{COMBATE.conversao=null;const f=fichaAberta();return danoDaSubclasseNaMagia(f,calcula(f),{...MAGIAS_DND.porNome['bola de fogo'],dadoExtra:'+2d6'},{nome:'Bola de Fogo'},'8d6')})()"); ok('e no dano das magias com salvaguarda', r == '8d6+2d6', r)
    usa('formaprodigiosa'); ok('Forma Prodigiosa: voo e imunidade', (ef('tA', 'Forma Prod') or {}).get('vv') and defesa('fogo') == 0, ef('tA', 'Forma Prod'))
    N('bruxo', 14, 'supragenio'); fixa(P, 10); usa('desejoordem'); ok('Desejo: 11 no d100 contra 17, atendeu', 'conjura Desejo' in P.locator('body').inner_text()); fixa(P)

    # ---- O Titã Caído
    N('bruxo', 14, 'tita'); usa_com('manipenergia', 'trovejante'); r = [converte('Bola de Fogo'), converte('Rajada Mística')]; ok('Manipulação de Energia: só em magia de ataque', r == [['fogo', ''], ['trovejante', '+1d8']] and gastos('Manipulação de Energia') == 1, r)
    vez(); usa('incentivotita'); ok('Incentivo Titânico: imune a medo, vantagem em testes e salvaguardas', E(P, "imuneCondicao(MAPA.toks.get('tB'),'amedrontado')") and J("['chk','sv'].every(t=>vantagemNoTeste(MAPA.toks.get('tB'),t,'des').v.includes('Incentivo Titânico'))"), efs('tB'))
    ok('Bênção do Empíreo: vantagem contra magia', 'Bênção do Empíreo' in vant(mg=1), vant(mg=1))
    vez(); usa('pseudotita'); d = danos().get('pseudotita') or {}; ok('Pseudo-Titã: Força 21, +1d8, voo e gasta o uso', conta('at')['for'] == 21 and d.get('e') == '1d8' and (ef('tA', 'Pseudo') or {}).get('vv') and gastos('Pseudo-Titã') == 1, [conta('at'), d])
    acerta('cortante;m'); x = sv('Pseudo') or {}; ok('acerto com arma pede CON CD 15 ou atordoa', x.get('cd') == 15 and x.get('cond') == ['atordoado'], x); limpa(); acerta('fogo;ms'); ok('magia não', not sv('Pseudo'))
    vez(); usa_com('manipenergia', 'fogo'); ok('na forma, Manipulação de graça', gastos('Manipulação de Energia') == 1)
    usa('pseudotita'); ok('toca de novo e volta ao normal', conta('at')['for'] == 16 and not ef('tA', 'Pseudo') and gastos('Pseudo-Titã') == 1)

    # ---- O Vazio
    N('bruxo', 14, 'vazio'); E(G, "(()=>{const a=MAPA.toks.get('tA'),o=MAPA.toks.get('tO');MAPA.pos=[o.x,o.y];o.x=a.x+tamanhoDaCelula();o.y=a.y;gravaMovimento(o)})()"); W(600)
    usa('toquevazio', ['tO']); x = sv('Toque do Vazio') or {}; ok('Toque do Vazio: 1d8 + CAR e CON ou contido', hp('tO') == 51 and x.get('at') == 'con' and x.get('cond') == ['contido'] and x.get('cd') == 16, [hp('tO'), x]); limpa()
    usa('toquevaziomais', ['tO']); ok('somado a outra magia', hp('tO') == 42 and sv('Toque do Vazio')); limpa()
    r = reacoes(30, 'fogo'); ok('Proteção do Vácuo: zera, mesmo sem ataque', [o['v'] for k, o in r.items() if 'Vácuo' in k] == [0], r)
    vez(); usa('esquecimento', ['tO']); x = sv('Esquecimento') or {}; ok('Manto do Esquecimento: INT', x.get('at') == 'int', x); limpa()
    vez(); usa('esferaoblit'); E(P, "act.aoeok()") if False else A_(P, 'aoeok'); W(900); z = J("zonas().map(o=>o.dados.z)"); ok('Esfera de Obliteração: DES no fim do turno, move, concentra e poupa você', len(z) == 1 and z[0]['mov'] == 1 and z[0]['poupa'] == 'tA' and z[0]['tr'][0]['w'] == ['fim'] and E(P, 'fichaAberta().conc') == 'Esfera de Obliteração', z)
    E(P, "mudaFicha(f=>{f.conc=''})"); W(1500); ok('perdeu a concentração, a esfera some', J('zonas().length') == 0)

    for chave in ('morte', 'arcanjo', 'heroico', 'supragenio', 'tita', 'vazio'):
        N('bruxo', 14, chave); M = J("(()=>{const t=(opcoesDeFeitico(fichaAberta()).find(x=>x.n==='Lista de Magias Expandida')||{}).t||'';return t.replace(/^[^:]*: /,'').split(';').flatMap(x=>x.trim().replace(/^\\dº /,'').replace(/\\.$/,'').split(/ e (?=[A-Z])/)).filter(n=>!MAGIAS_DND.porNome[n.toLowerCase()])})()")
        ok('magias extras com o nome do site: ' + chave, M == [], M)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
