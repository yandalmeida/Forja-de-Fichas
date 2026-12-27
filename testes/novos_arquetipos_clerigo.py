"""Novos Arquétipos, clérigo: contas, reações, botões e efeitos conferidos no livro (40-ficha/233 e mod/ficha/233).
Uso: python testes/novos_arquetipos_clerigo.py"""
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

    # ---- Água
    N('clerigo', 17, 'agua'); usa('lancagelo', ['tO']); ok('Lança de Gelo: ação bônus, 1d6 + SAB e 1d6', hp('tO') == 45 and E(P, "economiaDe(MAPA.toks.get('tA')).bo") == 1 and gastos('Lança de Gelo') == 1, hp('tO'))
    usa('bolhaprot', ['tB']); x = ef('tB', 'Bolha') or {}; ok('Bolha Protetora: resistências, metade do deslocamento e 2 PV por turno', [defesa(t, 'tB') for t in ('fogo', 'cortante', 'cortante;m', 'perfurante')] == [10, 10, 20, 20] and x.get('vel') == 0.5 and x.get('per', {}).get('e') == '2', x)
    vez(); usa('chuvaacida'); A_(P, 'aoeok'); W(900); z = J("zonas().map(o=>o.dados.z)"); ok('Chuva Ácida: DES no fim do turno, 3d8, move e concentra', len(z) == 1 and z[0]['tr'][0]['dano']['expr'] == '3d8' and z[0]['mov'] == 1 and E(P, 'fichaAberta().conc') == 'Chuva Ácida', z)
    E(P, "mudaFicha(f=>{f.conc=''})"); W(1500); ok('sem concentração, a nuvem some', J('zonas().length') == 0); limpa()
    N14 = lambda c, n, sk: ficha(um(c, n, 'na14_' + sk)); N14('clerigo', 14, 'agua'); d = danos().get('golpecl') or {}; ok('Golpe Divino da Água: 2d8 de frio', d.get('e') == '2d8' and 'frio' in d.get('q', ''), d)

    # ---- Criação
    N('clerigo', 17, 'criacao'); ok('antes, crítico normal', not critico()); usa('corpoadamante'); W(300); ok('Corpo de Adamante: CA 23, sem críticos, resistência não mágica', critico() and E(P, "infoDoToken(MAPA.toks.get('tA')).ca") == 23 and [defesa('cortante'), defesa('cortante;m')] == [10, 20], E(P, "infoDoToken(MAPA.toks.get('tA')).ca"))
    vez(); usa('criaconstructo'); ok('Criar Constructo: escolhe entre os de ND até 5', 'ND 5' in M2(P) and 'ND 9' not in M2(P), M2(P)); usa_com('criaconstructo', 'srd_animated_armor'); W(1500); r = J("[...MAPA.toks.values()].filter(t=>t.dados.invMag==='Criar Constructo').length"); ok('e ele entra no mapa', r == 1, r)

    # ---- Mente
    N('clerigo', 17, 'mente'); usa('surtopsiq', ['tO']); W(900); ok('Surto Psíquico: 12, sem salvaguarda acima da metade', hp('tO') == 48 and not sv('Surto'), hp('tO'))
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:35})"); W(400); vez(); usa('surtopsiq', ['tO']); W(1200); x = sv('Surto') or {}; ok('passou da metade: INT ou atordoado', x.get('at') == 'int' and x.get('cond') == ['atordoado'], [hp('tO'), x]); limpa()
    perto(); vez(); usa('ordemmental'); ok('sem ninguém controlado, não gasta a reação', E(P, "economiaDe(MAPA.toks.get('tA')).re") is None)
    pv = hp('tO'); usa('controlemental', ['tO']); x = sv('Controle') or {}; ok('Controle Mental: ataque sem dano e SAB', x.get('at') == 'sab' and hp('tO') == pv, x); limpa()
    E(P, "pedeCondicoes(['tO'],[],'Controle Mental',%s)" % json.dumps(x.get('ef'))); W(500); usa_com('ordemmental', 'atacar'); ok('a ordem gasta a reação', E(P, "economiaDe(MAPA.toks.get('tA')).re") == 1)

    # ---- Terra
    N('clerigo', 6, 'terra'); usa('pedraencantada'); E(P, "sincronizaArmasDosLivros(fichaAberta())"); a = J("fichaAberta().armas.map(a=>[a.nome,a.dado])"); ok('Pedra Encantada entra nos ataques', ['Pedra Encantada (9/27 m)', '1d10'] in a, a)
    usa('soltapedra'); E(P, "sincronizaArmasDosLivros(fichaAberta())"); ok('e sai quando larga', not J("fichaAberta().armas.filter(a=>/Encantada/.test(a.nome)).length") and gastos('Pedra Encantada') == 1)
    usa('abracoterra', ['tO']); x = sv('Abraço') or {}; ok('Abraço da Terra: FOR, agarrado, 2d8 + SAB no fim do turno', x.get('at') == 'for' and x.get('cond') == ['agarrado'] and x['ef']['per']['e'] == '2d8+3', x); limpa()
    N('clerigo', 17, 'terra'); ok('Deslizar na Terra: escavação', J('movimentoDe(fichaAberta()).cav||0'), J('movimentoDe(fichaAberta())'))

    # ---- Ar
    N('clerigo', 5, 'ar'); usa('ventocortante'); a = area(); ok('Vento Cortante: linha de 9 m, 2d10 e caído', a.get('m') == 9 and a['d']['expr'] == '2d10' and a.get('c') == ['caido'], a); E(P, "MAPA.aoe=null;0")
    tiro = "{t:16,n:12,c:%s,s:'tO',ca:12,m:0}"; r = [any('Sopro' in k for k in reacoes(10, tipo, tiro % c)) for tipo, c in (('perfurante', 'false'), ('perfurante', 'true'), ('fogo;ms', 'false'))]; ok('Sopro Defletor: só contra arma à distância', r == [True, False, False], r)
    N14('clerigo', 8, 'ar'); usa('golpedoar'); ok('Golpe Divino do Ar: troca para trovejante', 'trovejante' in danos()['golpecl']['q'], danos()['golpecl'])
    N('clerigo', 17, 'ar'); ok('Andar no Ar: voo', J('movimentoDe(fichaAberta()).voo||0'))

    # ---- Tempo
    N('clerigo', 17, 'tempo'); E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:1})"); usa('acelsubita'); ok('Aceleração Súbita devolve a ação e gasta a bônus', E(P, "[economiaDe(MAPA.toks.get('tA')).ac,economiaDe(MAPA.toks.get('tA')).bo]") == [0, 1])
    usa('vortice', ['tO']); x = sv('Vórtice') or {}; ok('Vórtice Temporal: SAB, repete', x.get('at') == 'sab' and x['ef']['rep']['at'] == 'sab', x); limpa()
    E(P, "pedeCondicoes(['tO'],[],'Vórtice Temporal',%s)" % json.dumps(x.get('ef'))); W(500)
    r = J("(()=>{const o=MAPA.toks.get('tO');return [o.x,o.y]})()"); E(G, "(()=>{const o=MAPA.toks.get('tO');gravaEconomia(o,{x0:o.x,y0:o.y});o.x+=3*tamanhoDaCelula();gravaMovimento(o)})()"); W(700); vez(); usa('puxavortice'); W(900)
    n = E(G, "(()=>{const o=MAPA.toks.get('tO');return [o.x,o.y]})()"); ok('Puxar de volta: ele volta ao começo do turno', n == r, [r, n])
    vez(); usa('surtotemporal', ['tB']); ok('Surto Temporal no aliado', ef('tB', 'Surto Temporal'))

    for chave in ('agua', 'criacao', 'mente', 'terra', 'ar', 'tempo'):
        N('clerigo', 17, chave); M = J("Object.values(magiasDaSubclasse(fichaAberta(),fichaAberta().classes[0]).S.mag).flat().filter(n=>!MAGIAS_DND.porNome[n.toLowerCase()])"); ok('magias do domínio com o nome do site: ' + chave, M == [], M)
        ok('e sempre preparadas: ' + chave, len(J("magiasSempreDaFicha(fichaAberta())")) >= 10)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
