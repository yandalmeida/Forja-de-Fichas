"""Novos Arquétipos, druida: contas, reações, botões e efeitos conferidos no livro (40-ficha/234 e mod/ficha/234).
Uso: python testes/novos_arquetipos_druida.py"""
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

    # ---- Infestação
    N('druida', 14, 'infestacao'); perto(); monstro('tO', tipoM='Humanoide'); r = J("recargaDe(fichaAberta(),{n:'Drenar Energia'})"); ok('Drenar Energia devolve até 7 círculos no 14º', r == {'orc': 7, 'max': 5}, r)
    usa('auraantinat'); x = sv('Aura') or {}; ok('Aura Antinatural: SAB, desvantagem em testes e salvaguardas', x.get('at') == 'sab' and 'tO' in x['alvos'] and x['ef']['sm'] == -1 and 'des' in x['ef']['tkn'] and x['efOk']['n'] == 14400, x); limpa()
    monstro('tO', tipoM='Planta'); usa('auraantinat'); ok('planta só se afasta, sem salvaguarda', 'afastar' in (ef('tO', 'Aura') or {}).get('nt', '') and 'tO' not in (sv('Aura') or {}).get('alvos', [])); limpa()
    usa_com('explodeinfectado', '3'); a = area(); ok('Infectado explode: DES 15, 3d8 em 3 m', a.get('cd') == 15 and a['d']['expr'] == '3d8' and a['m'] == 3, a); E(P, "MAPA.aoe=null;0")
    usa_com('corromper', 'vinhas'); ok('Corromper a Natureza gasta o uso', gastos('Corromper a Natureza') == 1)

    # ---- Vida
    N('druida', 14, 'vida'); usa('ervascurativas', ['tB']); W(400); ok('Ervas Curativas: 1d8 + SAB', hp('tB') == 19, hp('tB'))
    usa('celebracaovida'); ok('Celebração da Vida: vantagem em CON por 24 horas', J("['sv','chk'].every(t=>vantagemNoTeste(MAPA.toks.get('tB'),t,'con').v.includes('Celebração da Vida'))"), efs('tB'))

    # ---- Fadas
    N('druida', 14, 'fadas'); monstro('tO', tipoM='Fada'); ok('Personalidade Feérica: só contra fera, fada e planta', 'Personalidade Feérica' in vantMagia("'tO'") and not vantMagia("'tG'"), [vantMagia("'tO'"), vantMagia("'tG'")]); monstro('tO', tipoM='Humanoide')
    usa('passoarvore'); ok('passo entre árvores pede a forma', not J("MAPA.tele||null"))
    usa('criaturafaeria'); ok('Criatura de Faéria: vantagem contra magia', 'Criatura de Faéria' in vantMagia(), vantMagia()); usa('passoarvore'); ok('na forma, teleporta 18 m e gasta 3 m', (J("MAPA.tele||null") or {}).get('alcance') == 18 and E(P, "economiaDe(MAPA.toks.get('tA')).mv") == 3); E(P, "MAPA.tele=null;0")
    usa('invisfaeria'); ok('Invisibilidade com a ação bônus, com concentração', 'invisivel' in E(P, "condicoesDe(MAPA.toks.get('tA'))") and E(P, 'fichaAberta().conc') == 'Invisibilidade')

    # ---- Feras
    N('druida', 6, 'feras'); usa('chamadoselv'); ok('Chamado Selvagem no 6º: só feras até ND 2', 'ND 2' in M2(P) and 'ND 3' not in M2(P)); usa_com('chamadoselv', 'srd_wolf'); W(1500); r = chamados('Chamado Selvagem'); ok('a fera entra no mapa', len(r) == 1 and r[0]['n'] == 'Lobo' and gastos('Chamado Selvagem') == 1, r)
    usa('vinculoselv', ['tB']); ok('Vínculo Selvagem: vantagem no próximo ataque', (ef('tB', 'Vínculo') or {}).get('uma') == 1)
    N('druida', 16, 'feras'); r = J("PASSOS_DOS_LIVROS.convocanciao.escolhas({ficha:fichaAberta()}).length"); ok('Ancião: escolhe entre as da natureza até ND 8', r > 80, r)
    usa_com('convocanciao', 'srd_wolf'); W(5000); r = chamados('Convocar Ancião'); ok('lobos em grupo, fortalecidos', len(r) == 8 and 'não mágico' in r[0]['res'], [len(r), r[:1]])
    r = E(P, "danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'cortante',20).v" % r[0]['id']); ok('com metade do dano físico', r == 10, r)
    E(P, "mudaFicha(f=>{f.conc=''})"); W(3500); E(P, "cuidaDaMinhaConcentracao()"); W(2500); r = chamados('Convocar Ancião'); ok('acabou a concentração, somem', len(r) == 0, len(r))

    # ---- Mundos
    N('druida', 14, 'mundos'); usa('atalhoplanar'); ok('Atalho Planar gasta um espaço de 3º', J('fichaAberta().slots').get('3') == 1 and gastos('Atalho Planar') == 1)

    # ---- Verdejante
    N('druida', 1, 'x'); base = conta('ca'); N('druida', 14, 'verdejante'); ok('Aspecto de Árvore: +1 na CA', conta('ca') == base + 1, [base, conta('ca')])
    usa('aliadoplanta'); r = J("PASSOS_DOS_LIVROS.aliadoplanta.escolhas({ficha:fichaAberta()})"); ok('Aliado Planta: plantas até ND 1', r and all('ND 2' not in n for _, n in r), r)
    usa_com('aliadoplanta', 'srd_awakened_shrub'); W(1500); r = chamados('Aliado Planta'); ok('com proficiência e 4 × nível de PV', len(r) == 1 and r[0]['hp'] == 56 and r[0]['ca'] == 14, r)
    usa('senhorverde'); W(1800); r = chamados('Chamado do Senhor Verdejante'); ok('Senhor Verdejante: um ent sem fala e sem Animar Árvores', len(r) == 1 and r[0]['int'] == 1 and not [a for a in r[0]['ac'] if 'nimar' in a] and E(P, 'fichaAberta().conc') == 'Chamado do Senhor Verdejante', r)

    for chave in ('infestacao', 'fadas', 'mundos'):
        N('druida', 17, chave); M = J("Object.values(magiasDaSubclasse(fichaAberta(),fichaAberta().classes[0]).S.mag).flat().filter(n=>!MAGIAS_DND.porNome[n.toLowerCase()])"); ok('magias do círculo com o nome do site: ' + chave, M == [], M)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
