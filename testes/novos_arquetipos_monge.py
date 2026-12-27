"""Novos Arquétipos, monge: contas, reações, botões e efeitos conferidos no livro (40-ficha/239 e mod/ficha/239).
Uso: python testes/novos_arquetipos_monge.py"""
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
    PUNHO, KATANA = A(nome='Golpe desarmado', dado='1d8'), A(nome='Espada longa', base='Espada longa', dado='1d8', tipo='cortante')
    veste = lambda a: (E(P, "mudaFicha(f=>{delete f.defesa;f.escudo=false;f.armadura='%s';atualizaDefesas(f)})" % a), W(500))
    def MO(n, sk, armadura='nenhuma', **x):
        N('monge', n, sk, slots={}, conc='', armas=[PUNHO, KATANA], magias=[], mantras=[], akasha=0, tatuagens=[], bebado=0, **x); veste(armadura)
    chi = lambda: gastos('foco')
    maxchi = lambda: J("recursoDoMonge(fichaAberta(),calcula(fichaAberta())).max")
    espacos = lambda: J('fichaAberta().slots')
    eco = lambda k: E(P, "economiaDe(MAPA.toks.get('tA')).%s" % k)
    tela = lambda: P.locator('body').inner_text()
    zera = lambda: (E(P, "mudaFicha(f=>{f.res={}});COMBATE.us={}"), vez(), W(400))
    perto()

    # ---- Aço
    MO(6, 'aco', armadura='couro'); E(P, "mudaFicha(f=>{f.attr.sab=18;f.attr.des=14})"); W(400); ok('Monge de Ferro: couro + SAB, e o movimento continua', conta('ca') == 11 + 4 and conta('desl') > 9 and J('treinoDe(fichaAberta())').get('md') is True, [conta('ca'), conta('desl')])
    veste('gibao'); ok('média: até +2', conta('ca') == 12 + 2, conta('ca'))
    usa_com('punhoferro', '3'); d = danos().get('punhoferro') or {}; ok('Punho de Ferro brutal: 4 dados, 3 pontos, vantagem e crítico 18', d.get('e') == '4d8' and chi() == 3 and conta('crit') == 18 and ef('tA', 'Punho')['aa'] == 1, [d, chi(), conta('crit')])
    E(P, "efeitosDeTerAtacado({extra:{},src:MAPA.toks.get('tA'),alvos:[MAPA.toks.get('tO')]},[])"); W(500); ok('num golpe só', not danos().get('punhoferro') and conta('crit') == 20)
    MO(4, 'aco'); usa('punhoferro'); ok('no 4º, três dados e 1 ponto', (danos().get('punhoferro') or {}).get('e') == '3d6' and chi() == 1, danos()); vez(); usa('defblindada'); ok('Defesa Blindada', defesa('cortante') == 10); vez(); usa('posmontanha'); ok('Posição da Montanha', ef('tA', 'Posição')['tp'] == 'for')
    MO(17, 'aco'); usa('desarmeferoz', ['tO']); x = sv('Desarme') or {}; ok('Desarme Feroz: 2 pontos, sem dano', x.get('cd') == 8 + 6 + 3 and x['efOk']['aa'] == -1 and hp('tO') == 60 and chi() == 2, x); limpa()
    vez(); usa('contraaco', ['tO']); ok('Contra-Ataque: crítico', hp('tO') < 60 and chi() == 5 and eco('re') == 1 and 'crítico' in tela(), [hp('tO'), chi()])

    # ---- Mestre Bêbado
    MO(17, 'bebado'); ok('sóbrio, sem técnicas', not tem_botao('escorreagua')); usa('bebeforte'); ok('bêbado: vantagem em Acrobacia e técnicas', conta('it.skv').get('acro') == 1 and tem_botao('escorreagua') and eco('bo') == 1 and not eco('ac'))
    vez(); usa('escorreagua'); ok('Escorrer pede o agarrão', chi() == 0); E(P, "pedeCondicoes(['tA'],['agarrado'],'Agarrar',{src:'tO',livre:1,esc:12})"); W(600); usa('escorreagua'); W(500); ok('Escorrer: solta e bate', 'agarrado' not in conds('tA') and hp('tO') < 60 and chi() == 1, [conds('tA'), hp('tO')])
    usa('duastecnicas'); ok('segunda técnica na mesma ação bônus', not eco('bo')); usa('arremessaatord', ['tO']); ok('Arremesso Atordoante: CON', (sv('Atordoante') or {}).get('cond') == ['atordoado']); limpa(); usa('duastecnicas'); ok('só duas', eco('bo') == 1)
    vez(); usa('contrarasteira', ['tO']); ok('Contra-Rasteira na reação', eco('re') == 1)
    vez(); usa('halitofogo'); a = area(); ok('Hálito: cone, 12d6, 5 pontos', a.get('f') == 'cone' and a['d']['expr'] == '12d6' and a['cd'] == 8 + 6 + 3 and chi() == 8, [a, chi()]); E(P, 'MAPA.aoe=null')
    vez(); fixa(P, 19); usa('recuperaebria'); ok('Recuperação Ébria: SAB em pontos', chi() == 8 - 3, chi()); fixa(P); usa('bebeforte'); ok('passa', not tem_botao('escorreagua'))

    # ---- Monge Tatuado
    MO(11, 'tatuado'); [(usa_com('despertatat', t), zera()) for t in ('carvalho', 'dragao', 'fenix', 'serpente')]; ok('três despertas no 11º; a mais antiga adormece', J('fichaAberta().tatuagens') == ['dragao', 'fenix', 'serpente'], J('fichaAberta().tatuagens'))
    ok('Tatuagem de Poder: vantagens fixas', vant('sab', cond=['amedrontado']) == ['Tatuagem do Dragão'] and vant('des', dano={'tipo': 'fogo'}) == ['Tatuagem da Fênix'] and vant('con', cond=['envenenado']) == ['Tatuagem da Serpente'] and vant('sab') == [])
    usa_com('usatatuagem', 'dragao'); ok('Dragão: voo neste turno', ef('tA', 'Dragão')['vv'] == conta('desl') and chi() == 1); h = hp('tO'); usa_com('usatatuagem', 'fenix', ['tO']); ok('Fênix: 1d6 de fogo', hp('tO') == h - 6, [h, hp('tO')])
    usa_com('usatatuagem', 'serpente', ['tO']); ok('Serpente: CON ou envenenado', (sv('Serpente') or {}).get('cond') == ['envenenado']); limpa()
    MO(17, 'tatuado', ); E(P, "mudaFicha(f=>{f.tatuagens=['tigre','garca']})"); W(400); usa_com('usatatuagem', 'garca'); ok('Garça: vantagem em DES', ef('tA', 'Garça')['tp'] == 'des'); usa_com('usatatuagem', 'tigre', ['tO']); ok('Tigre disputa', 'Tatuagem do Tigre' in tela())
    zera(); usa_com('desencarna', 'tigre'); x = sv('Desencarnar') or {}; ok('Desencarnar: 10d8, empurra e a tatuagem adormece', x.get('dano', {}).get('expr') == '10d8' and x['ef']['emp'] == 1 and 'tO' in x['alvos'] and chi() == 5 and J('fichaAberta().tatuagens') == ['garca'], x); limpa()

    # ---- Ninjútsu
    MO(12, 'ninjutsu'); ok('Golpe Súbito 4d8, armas e Furtividade', (danos().get('golpesubito') or {}).get('e') == '4d8' and E(P, "profArma({...fichaAberta()},calcula(fichaAberta()),fichaAberta().armas[1])") and conta('it.skv').get('furt') == 1, danos())
    usa_com('bombaninja', '2'); ok('Bomba: invisível até atacar', 'invisivel' in conds('tA') and ef('tA', 'Bomba')['atk'] == 2 and chi() == 2); vez(); usa_com('bombaninja', '4'); ok('com 4 pontos, atacar não revela', 'atk' not in ef('tA', 'Bomba') and chi() == 6, ef('tA', 'Bomba')); zera(); usa('percepsobre'); ok('Percepção às cegas', ef('tA', 'Percepção')['vi'] == 3 and chi() == 3)
    MO(17, 'ninjutsu'); usa('passofantasma'); ok('Passo Fantasma', defesa('cortante') == 10 and defesa('cortante;m') == 20 and defesa('veneno') == 10 and E(P, "imuneCondicao(MAPA.toks.get('tA'),'agarrado')") and chi() == 5 and gastos('Passo Fantasma') == 1, [defesa('cortante'), defesa('veneno')])

    # ---- Punho Sagrado
    MO(17, 'punho'); ok('Chama Sagrada', 'Chama Sagrada' in {m['nome'] for m in J('magiasSempreDaFicha(fichaAberta())')}); usa_com('energiainterior', '4'); r = J("[circuloComSangue({lv:1,contas:calcula(fichaAberta())})]"); vez(); E(P, "mudaFicha(f=>{f.res={}})"); W(300); usa_com('energiainterior', '6'); r += J("[circuloComSangue({lv:3,contas:calcula(fichaAberta())})]"); ok('Energia Divina Interior: +2, até o 4º', r == [3, 4], r)
    zera(); usa('punhochamas', ['tO']); x = sv('Chama') or {}; ok('Punho de Chamas: 4d8 com desvantagem', x.get('dano', {}).get('expr') == '4d8' and x.get('des') == ['tO'] and chi() == 1, x); limpa(); usa_com('rajadachamas', '2', ['tO']); ok('Rajada: uma por golpe', len([x for x in svs() if 'Chama Sag' in x['nome']]) == 2 and chi() == 3, svs()); limpa()
    vez(); c = E(P, "infoDoToken(MAPA.toks.get('tA')).ca"); usa_com('armadurainterior', '3'); ok('Armadura Interior: +3 na CA, 3 pontos e o espaço', E(P, "infoDoToken(MAPA.toks.get('tA')).ca") == c + 3 and defesa('cortante') == 10 and chi() == 6 and espacos().get('3') == 1, [chi(), espacos()])

    # ---- Sadhaka
    MO(17, 'sadhaka'); m0 = maxchi(); usa_com('mantrapoder', 'fisico'); ok('mantra físico: resistência e −6 pontos', defesa('cortante') == 10 and defesa('cortante;m') == 20 and maxchi() == m0 - 6, [maxchi(), m0])
    usa_com('mantrapoder', 'salva'); W(700); ok('dois mantras no 11º', maxchi() == m0 - 11 and (ef('tA', 'Mantra') or {}).get('ds') == '1d4' and defesa('cortante') == 10); usa_com('mantrapoder', 'dano'); W(700); ok('o terceiro tira o mais antigo', maxchi() == m0 - 9 and defesa('cortante') == 20 and (danos().get('mantrasadhaka') or {}).get('e') == '1d4', [maxchi(), J('fichaAberta().mantras')])
    usa_com('mantrapoder', 'salva'); usa_com('mantrapoder', 'dano'); W(700); ok('escolher de novo desliga', maxchi() == m0 and not ef('tA', 'Mantra')); usa_com('mantrapoder', 'magia'); ok('resistência a magia', defesa('fogo;s') == 10 and defesa('fogo') == 20, [defesa('fogo;s'), defesa('fogo')]); usa_com('mantrapoder', 'magia')
    usa('akashainterior'); ok('Akasha: 1d10 no 17º soma ao máximo', maxchi() == m0 + 10 or maxchi() == m0 + J('fichaAberta().akasha'), maxchi()); ok('Concentração Inabalável: +8 por dado de vida', E(P, 'curaDoSadhaka(fichaAberta())') == 8)
    vez(); usa_com('nirvana', '8'); ok('Presciência por 8 pontos', chi() == 8 and ef('tA', 'Presci')['ac'] == -1); vez(); usa_com('nirvana', '6'); ok('Vazio Mental por 6', chi() == 14 and defesa('psíquico') == 0 and E(P, "imuneCondicao(MAPA.toks.get('tA'),'enfeiticado')"), defesa('psíquico'))

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
