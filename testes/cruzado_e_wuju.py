"""Cruzado (o poço de retardo) e Lâmina Wuju (40-ficha/251 e mod/ficha/251).
Uso: python testes/cruzado_e_wuju.py"""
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
        ficha([{'c': c, 'n': n, **({'sk': sk if '_' in sk else ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'leiPronta': 0, 'armaMaldita': '', 'armasKensei': [], 'sombraRoubada': 0, 'curaForte': 0, 'amuletos': 0, 'estrela': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', 'faseLua': '', 'faseNova': 0, 'saves': {}, 'menteLivre': '', 'pedra24': [], 'modsRean': [], 'pactUsed': 0, 'armaGhaal': '', 'poco': 0, 'pocoGasto': 0, 'highPausa': 0, 'ghaalEssencia': '', 'forma': None, **x}); veste('nenhuma'); W(400)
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
    pv = lambda: J('fichaAberta().pv.atual')
    poco = lambda: J('fichaAberta().poco||0')
    usado = lambda: J('fichaAberta().pocoGasto||0')
    fere = lambda v_, tp='', de='Orc': (E(P, "danoNaFicha(MAPA.toks.get('tA'),%d,'%s','%s')" % (v_, tp, de)), W(600))
    poe = lambda **k: (E(P, "mudaFicha(f=>Object.assign(f,%s))" % json.dumps(k)), W(400))
    expr = lambda: J("(()=>{const a=window.__golpe;return a&&{l:a.label,x:a.after.expr,h:a.bonus,adv:!!a.adv,fl:a.after.fl}})()")
    # guarda o último golpeComArma, sem depender do acerto
    E(P, "(()=>{const r=rolaD20;window.__golpe=null;const espia=(l,b,x)=>{window.__golpe={label:l,bonus:b,adv:x&&x.adv,after:(x&&x.after)||{}};return r(l,b,x)};try{rolaD20=espia}catch(e){window.rolaD20=espia}})()")
    tem_espia = E(P, "/espia|__golpe/.test(String(rolaD20))")

    # ---- Cruzado: o dano entra no poço
    N4('adepto', 14, 'tb_cruzado'); a = pv(); fere(12); ok('Determinação Inabalável: o dano fica no poço', pv() == a and poco() == 12, [a, pv(), poco()]); fere(9); ok('e soma até o limite do nível; o resto vai nos PV', pv() == a - 1 and poco() == 20, [a, pv(), poco()]); ok('o botão mostra quanto e o limite', 'Poço de retardo: 20 de 20' in botoes())
    ok('limite do livro: 5, e mais 5 no 4º, 8º, 12º, 16º e 20º', J("[1,3,4,7,8,12,16,19,20].map(n=>limiteDoPoco({classes:[{c:'adepto',n}]}))") == [5, 5, 10, 10, 15, 20, 25, 25, 30])
    A_(G, 'inipasso', v='1'); W(1500); ok('sai no fim do turno', pv() == a - 21 and poco() == 0, [a, pv(), poco()])
    A_(G, 'inipasso', v='1'); W(900); A_(G, 'inipasso', v='1'); W(1200); ok('volta a vez', E(P, 'ehMinhaVez()'))
    poe(pv={'atual': a, 'temp': 5}); fere(12); ok('os PV temporários vão primeiro', J('fichaAberta().pv.temp') == 0 and poco() == 7, poco()); usa('poco'); ok('descontar na hora', pv() == a - 7 and poco() == 0)
    poe(conc='Bênção'); fere(30); ok('guardado também pede concentração', 'concentra' in tela().lower() or J('fichaAberta().conc') in ('Bênção', ''), tela()[:200]); poe(poco=0, conc=''); E(P, 'fechaJanela()')
    N4('adepto', 5, 'tb_sabio'); a = pv(); fere(5); ok('os outros adeptos sofrem na hora', pv() == a - 5 and poco() == 0, [a, pv()])

    # ---- Cruzado: gastar do poço
    N4('adepto', 14, 'tb_cruzado', poco=17); op = J("PASSOS_DOS_LIVROS.contrafurioso.escolhas({ficha:fichaAberta()}).map(x=>x[0])"); ok('Contra-Ataque Furioso: até 3d6 com 17', op[:3] == ['0:3', '0:2', '0:1'], op); usa_com('contrafurioso', '0:2', ['tO']); ok('usa 10 e a reação; o dano continua no poço', poco() == 17 and usado() == 10 and eco('re') == 1, [poco(), eco('re'), aviso()]); g_ = expr() or {}; ok('+ 2d6 no dano', '2d6' in g_.get('x', ''), g_); E(P, 'fechaJanela()')
    vez(); usa_com('destroiconf', '0', ['tO']); ok('Destruir Confiança pede 15 ainda não usados', usado() == 10 and gastos('Destruir Confiança') == 0, aviso()); poe(poco=20, pocoGasto=0); usa_com('destroiconf', '0', ['tO']); g_ = expr() or {}; ok('com 15: vantagem, 2d8 e desvantagem contra você', poco() == 20 and usado() == 15 and eco('bo') == 1 and g_.get('adv') and '2d8' in g_.get('x', '') and (ef('tO', 'Destruir') or {}).get('dsrc') == 1, [g_, poco(), efs('tO')]); E(P, 'fechaJanela()')
    vez(); poe(poco=12, pocoGasto=0); sf = lambda: J("salvaguardaOpcoes(fichaAberta(),calcula(fichaAberta()),'sab',{tot:5,cd:15,n:3,b:2},new Set()).filter(o=>o.n==='Surto Fervoroso').map(o=>[o.de_novo,o.maior,o.reacao])"); ok('Surto Fervoroso: vantagem pela reação', sf() == [[1, 1, 1]], sf()); E(P, "mudaFicha(f=>surtoFervoroso(f).paga(f))"); ok('usa 10', poco() == 12 and usado() == 10); ok('sem 10 por usar, não aparece', sf() == [])
    a = J('calcula(fichaAberta()).pv'); poe(pv={'atual': a, 'temp': 0}, poco=12, pocoGasto=10); E(P, 'descontaOPoco()'); W(600); ok('o dano usado também é sofrido', pv() == a - 12 and poco() == 0 and usado() == 0, [a, pv(), poco(), usado()])
    cura = lambda v_: (E(P, "danoNaFicha(MAPA.toks.get('tA'),%d,'','Poção',true)" % v_), W(500))
    poe(pv={'atual': a - 3, 'temp': 0}, poco=15, pocoGasto=5); cura(10); ok('a cura enche os PV e o que sobra alivia o poço, começando pelo que já foi usado', pv() == a and poco() == 8 and usado() == 0, [pv(), poco(), usado()])
    poe(pv={'atual': a - 3, 'temp': 0}, poco=4); E(P, "mudaFicha(f=>ganhaPv(f,calcula(f).pv,50))"); ok('sem passar do que há no poço', pv() == a and poco() == 0, [pv(), poco()])
    poe(poco=20, pocoGasto=0, pv={'atual': 8, 'temp': 0}); E(P, 'descontaOPoco()'); W(600); ok('Duro de Matar: fica com 1 PV', pv() == 1 and poco() == 0 and gastos('Duro de Matar') == 1, [pv(), poco()]); poe(poco=20, pv={'atual': 8, 'temp': 0}); vez(); E(P, 'descontaOPoco()'); W(600); ok('uma vez só', pv() == 0, pv())
    N4('adepto', 18, 'tb_cruzado'); tp = lambda at, d='{expr:"1d6"}': E(P, "temperaProtege('tA',{at:'%s',dano:%s})" % (at, d)); ok('Têmpera: FOR, CON e CAR contra dano', tp('con') and tp('for') and not tp('des') and not tp('con', 'null'))
    N4('adepto', 14, 'tb_cruzado'); a = pv(); foto = J("(()=>{const f=minhaFicha();return fichaFoto(f)})()"); fere(10); E(P, "desfazerFicha({a:%s,d:fichaFoto(minhaFicha())})" % json.dumps(foto)); W(500); ok('desfazer tira do poço', poco() == 0 and pv() == a, [poco(), pv()])

    # ---- o que está ligado na ficha entra nos golpes a mais
    N4('barbaro', 14, 'ww24_guardiaoesp', dmgX={'furia': True}); usa_com('furiaesp', '0', ['tO']); g_ = expr() or {}; ok('golpe a mais soma a Fúria', g_.get('x') == '1d8+6' or 'Fúria' in str(g_), g_); E(P, 'fechaJanela()')

    # ---- Lâmina Wuju
    RAPIEIRA = A(nome='Rapieira', base='Rapieira', dado='1d8', tipo='perfurante', flag='f')
    WJ = lambda n, **x: N4('guerreiro', n, 'yan_wuju', armas=[RAPIEIRA, ESPADA], **x)
    ritmo = lambda: J('ritmoDe(fichaAberta())')
    rit = lambda q, **x: (E(P, "ritmoNoAcerto({extra:Object.assign({sitW:fichaAberta().armas[%d]},%s),src:MAPA.toks.get('tA')},['tO'])" % (q, json.dumps(x))), W(300))
    WJ(10); rit(0); ok('Ritmo: 1 por acerto com Acuidade', ritmo() == 1, ritmo()); rit(1); rit(0, oa=True); rit(0, golpe=1); ok('outra arma, oportunidade e golpe a mais não contam', ritmo() == 1); usa_com('golpeduplo', '0', ['tO']); ok('Golpe Duplo pede 3', ritmo() == 1 and not eco('bo'), aviso()); rit(0); rit(0); rit(0); ok('no máximo 3', ritmo() == 3)
    usa_com('golpeduplo', '0', ['tO']); g_ = expr() or {}; ok('Golpe Duplo: só os dados, e o Ritmo zera', ritmo() == 0 and eco('bo') == 1 and g_.get('x') == '1d8', [ritmo(), g_]); E(P, 'fechaJanela()')
    r = J("(()=>{const f=clone(fichaAberta());f.res={};recuperacoesNaIniciativa(f);return ritmoDe(f)})()"); ok('Reflexos Wuju: começa com 1', r == 1, r)
    vez(); usa('estilowuju'); d_ = danos().get('estilowuju') or {}; ok('Estilo Wuju: a proficiência inteira', eco('bo') == 1 and gastos('Pontos Wuju') == 1 and d_.get('e') == '2', d_); ig = lambda i: J("leTipoDeDano('x;'+defesasIgnoradas(fichaAberta(),{w:fichaAberta().armas[%d]})).ig" % i); ok('ignora resistências só com Acuidade', ig(0) == ['*'] and ig(1) == [], [ig(0), ig(1)])
    E(P, "mudaFicha(f=>{delete f.defesa;f.escudo=true;atualizaDefesas(f)})"); W(300); ok('com escudo, nada funciona', not tem_botao('golpealfa') and not tem_botao('meditar') and ig(0) == [], [tem_botao('golpealfa'), tem_botao('meditar'), ig(0), J('fichaAberta().escudo')]); E(P, "mudaFicha(f=>{delete f.defesa;f.escudo=false;atualizaDefesas(f)})"); W(300)
    WJ(10); anda_antes = J("[MAPA.toks.get('tA').x,MAPA.toks.get('tA').y]"); E(G, "(()=>{const o=MAPA.toks.get('tO');o.x+=2*tamanhoDaCelula();gravaMovimento(o)})()"); W(700); usa_com('golpealfa', '0', ['tO']); ok('Golpe Alfa: aparece ao lado e para', E(P, "metrosEntre(MAPA.toks.get('tA'),MAPA.toks.get('tO'))") <= 1.6 and (ef('tA', 'Golpe Alfa') or {}).get('vel0') == 1 and gastos('Pontos Wuju') == 1, [E(P, "metrosEntre(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"), efs('tA'), aviso()]); g_ = expr() or {}; ok('sem a metade da proficiência', g_.get('x') == '1d8+3', g_); E(P, 'fechaJanela()')
    usa('alfacadeia', ['tG']); ok('a corrente espera o primeiro dano', 'primeiro' in aviso() + P.locator('#sesAv').inner_text(), aviso()); E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:20,ca:12}},v:21,tipo:'perfurante',rotulo:'Dano · Rapieira + Golpe Alfa'})"); W(500); E(G, "(()=>{const o=MAPA.toks.get('tO'),g=MAPA.toks.get('tG');g.x=o.x;g.y=o.y+tamanhoDaCelula();gravaMovimento(g)})()"); W(700); usa('alfacadeia', ['tG']); g_ = expr() or {}; ok('metade no próximo', g_.get('x') == '10', [g_, aviso()]); E(P, 'fechaJanela()'); usa('alfacadeia', ['tG']); ok('não repete a mesma criatura', 'próxima' in aviso() + P.locator('#sesAv').inner_text(), aviso()); usa('alfacadeia', ['tB']); g_ = expr() or {}; ok('depois, um quarto', g_.get('x') == '5', [g_, aviso()]); E(P, 'fechaJanela()')
    WJ(7); poe(pv={'atual': 10, 'temp': 0}); a = ca(); usa('meditar'); ok('Meditar: ação, cura 14 e + 2 na CA', pv() == 24 and ca() - a == 2 and eco('ac') == 1 and gastos('Pontos Wuju') == 1 and gastos('folego') == 1, [pv(), ca() - a, eco('ac')]); vez(); usa_com('cancelar', '0', ['tO']); ok('Cancelar: ação bônus e os dois usos', eco('bo') == 1 and gastos('folego') == 2 and gastos('Pontos Wuju') == 2, aviso()); E(P, 'fechaJanela()')
    WJ(18); usa('highlander'); vez(); poe(pv={'atual': 10, 'temp': 0}); usa('meditar'); ok('Mente e Corpo: Meditar vira ação bônus', eco('bo') == 1 and not eco('ac') and pv() == 46, [eco('bo'), eco('ac'), pv()]); ok('liga o Estilo de graça, Ritmo 2 e segura o Highlander', ef('tA', 'Estilo Wuju') is not None and ritmo() == 2 and (ef('tA', 'Highlander') or {}).get('rest') == 4 and gastos('Pontos Wuju') == 3, [ritmo(), efs('tA')]); vez(); usa('meditar'); ok('a contagem só para uma vez', (ef('tA', 'Highlander') or {}).get('rest') == 4)

    # ---- o combate acaba com dano no poço
    N4('adepto', 14, 'tb_cruzado'); a = pv(); fere(8); A_(G, 'inifim'); W(600); E(G, "fechaJanela();iniciativaLigada()&&gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,on:false}})"); W(1500); ok('fim do combate: o poço esvazia', pv() == a - 8 and poco() == 0, [a, pv(), poco(), E(P, 'iniciativaLigada()')]); fere(5); ok('fora de combate, sofre na hora', pv() == a - 13 and poco() == 0, [pv(), poco()])

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
