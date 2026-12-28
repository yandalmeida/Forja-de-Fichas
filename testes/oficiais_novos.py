"""Livros oficiais novos: o que ainda era só texto (40-ficha/248 e mod/ficha/248).
Uso: python testes/oficiais_novos.py"""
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
        ficha([{'c': c, 'n': n, **({'sk': sk if '_' in sk else ('phb14_' if sis == '2014' else '') + sk} if sk else {})}], **{'sis': sis, 'slots': {}, 'conc': '', 'armas': [ESPADA, ARCO], 'magias': [], 'dmgX': {}, 'itens': [], 'insp': False, 'mestreTatico': '', 'infernal': '', 'elemMonge': '', 'armasVinc': [], 'erasPericia': '', 'leiPronta': 0, 'armaMaldita': '', 'armasKensei': [], 'sombraRoubada': 0, 'curaForte': 0, 'amuletos': 0, 'estrela': '', 'pedraTrans': '', 'inimFav': [], 'esc': {}, 'terceiroOlho': '', 'faseLua': '', 'faseNova': 0, 'saves': {}, 'menteLivre': '', 'pedra24': [], 'modsRean': [], 'pactUsed': 0, **x}); veste('nenhuma'); W(400)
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
    meus = lambda marca: J("[...MAPA.toks.values()].filter(t=>t.dados.%s).map(t=>({id:t.id,hp:t.dados.hp,max:t.dados.max,ca:t.dados.ca,tam:t.dados.mon.tam,desl:t.dados.mon.desl,tr:t.dados.mon.tr.map(a=>a.n),ac:t.dados.mon.ac.map(a=>a.dano),efs:t.dados.efs||[],temp:t.dados.temp||0,fica:t.dados.invFica||0}))" % marca)
    aj = lambda t='tO', **d: ajuste(t, src='tA', mg=1, **d)['d']
    # ---- Heróis de Faerûn
    N4('bardo', 6, 'fr24_lua'); usa('luarcura', ['tB']); ok('Bênção do Luar: primeiro a magia', hp('tB') == 10, aviso()); usa('luarbencao'); a = hp('tB'); usa('luarcura', ['tB']); ok('e cura 2d4', 2 <= hp('tB') - a <= 8 and gastos('Raio Lunar com Bênção') == 1, hp('tB'))
    N4('bardo', 14, 'fr24_lua'); usa('eclipse', ['tB']); ok('Eclipse no 14º: o aliado também some', 'invisivel' in conds('tB') and 'invisivel' in conds('tA'), conds('tB'))
    N4('clerigo', 6, 'fr24_conhecimento24'); a = conta('sv'); ok('Mente Livre: proficiente em INT', a['int'] == 6 and a['con'] == 3, a); N4('clerigo', 6, 'fr24_conhecimento24', saves={'int': 1}); usa_com('mentelivre', 'con'); ok('se já era, escolhe outra', conta('sv')['con'] == 6 and conta('sv')['int'] == 6, conta('sv'))
    N4('feiticeiro', 6, 'fr24_fogomagico'); E(P, "mudaFicha(f=>{f.res={pontos:6}})"); W(300); usa('absorvemagia'); ok('Absorver Magias: devolve 1d4 pontos', 2 <= gastos('pontos') <= 5, gastos('pontos'))
    N4('guerreiro', 15, 'fr24_estandarte'); x = J("ajudasNaSalvaguarda(MAPA.toks.get('tA'),MAPA.toks.get('tB'),{at:'sab',cd:15,tot:5,cond:[]})"); ok('Resiliência Compartilhada: rola de novo com +15', any(o['n'] == 'Resiliência Compartilhada' and o.get('b') == 15 and o.get('novo') for o in x), x)
    E(P, "salvaguardaAjudaUsa({e:'tA',ds:{t:'tB'}},ajudasNaSalvaguarda(MAPA.toks.get('tA'),MAPA.toks.get('tB'),{at:'sab',cd:15,tot:5,cond:[]})[0],r=>{window.__r=r})"); W(500); ok('gasta Indomável, não a reação', gastos('Indomável') == 1 and not eco('re') and J('window.__r').get('novo') == 1, [gastos('Indomável'), eco('re'), J('window.__r')])
    N4('ladino', 17, 'fr24_tres'); r_ = J("(()=>{const r=leExpressao('9d6m3+2');return [r[0].n,r[0].min,r[1].k,comPisoNoFurtivo(fichaAberta(),'9d6')]})()"); fixa(P, 0); t_ = E(P, "rolaExpressao('9d6m3').total"); fixa(P); ok('Encarnação do Terror: 1 e 2 valem 3', r_ == [9, 3, 2, '9d6m3'] and t_ == 27, [r_, t_]); E(P, "mudaFicha(f=>{const r=recursoPorNome(f,['Sede de Sangue']);f.res={[r.id]:1};descansoDosOficiais(f)})"); ok('Sede de Sangue volta no descanso curto', gastos('Sede de Sangue') == 0)
    N4('ladino', 16, 'fr24_tres'); ok('antes do 17º, não', E(P, "comPisoNoFurtivo(fichaAberta(),'8d6')") == '8d6')
    N4('mago', 10, 'fr24_cantante24', dmgX={'cancao': True}); x = reacoes(30, 'cortante'); ok('Canção de Defesa: gasta um espaço e reduz', any('Can' in k for k in x), x)

    # ---- Arcana Unleashed
    N4('bruxo', 14, 'au24_vestigio'); usa_com('vestigio', 'corruptor'); W(1200); ok('Poder do Vestígio: a mesma resistência que ele', len(meus('vestDe')) == 1 and defesa('fogo') == 10 and defesa('radiante') == 20, [meus('vestDe'), defesa('fogo')])
    v_ = meus('vestDe')[0]; E(P, "salvaDadosDoToken(MAPA.toks.get('%s'),{hp:0})" % v_['id']); W(500); ok('caiu: sem resistência', defesa('fogo') == 20); usa('recupvest'); W(600); ok('Recuperação do Vestígio: volta cheio, por um espaço de pacto', meus('vestDe')[0]['hp'] == v_['max'] and J('fichaAberta().pactUsed') == 1 and eco('re') == 1, meus('vestDe')); E(P, 'MAPA.tele=null'); vez()
    usa('semelhavida'); W(600); m_ = meus('vestDe')[0]; ok('Semelhança de Vida: espírito com os PV dele como temporários', m_['temp'] > 40 and m_['hp'] == v_['max'] and gastos('Semelhança de Vida') == 1, m_)
    N4('clerigo', 6, 'au24_arcano24'); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{efs:[{id:'e1',n:'Teia',mag:'Teia',src:'tO'}]})"); W(); usa('recdissipa', ['tB']); ok('Recuperação Dissipadora: tira a magia', not ef('tB', 'Teia') and gastos('Recuperação Dissipadora') == 1, efs('tB'))
    N4('guerreiro', 18, 'au24_arqueiro24'); usa_com('tirocurvo', '1', ['tG']); ok('Tiro Curvo: ação bônus', eco('bo') == 1, aviso()); E(P, 'fechaJanela()'); vez(); usa_com('tiromagistral', '1', ['tG']); ok('Tiro Magistral: reação', eco('re') == 1, aviso()); E(P, 'fechaJanela()'); ok('só com munição', J("armasDeMunicao({ficha:fichaAberta()}).length") == 1)
    r = J("(()=>{const f=clone(fichaAberta()),t=recursoPorNome(f,['Tiro Arcano']);f.res={[t.id]:1};recuperacoesNaIniciativa(f);return f.res[t.id]})()"); ok('Tiro Sempre Pronto: volta 1 na iniciativa', r == 0, r); vez(); usa_com('municaomag', 'vinha'); ok('Munição Mágica: ação e uso', eco('ac') == 1 and gastos('Munição Mágica') == 1)
    N4('mago', 14, 'au24_conjurador24', conc='Invocar Fera'); E(P, "criaInvocacao(fichaAberta(),2,'invocar fera','Terra','Invocar Fera')"); W(1500); i_ = chamados('Invocar Fera'); usa('dividinvoca', [i_[0]['id']] if i_ else []); W(1500); d_ = chamados('Invocar Fera'); ok('Invocações Divididas: dois com metade dos PV', len(i_) == 1 and len(d_) == 2 and all(x['hp'] == i_[0]['hp'] // 2 for x in d_), [i_, d_])
    N4('mago', 6, 'au24_necromante24'); monstro('tB', tipoM='Morto-vivo', nome='Zumbi', pv=40, ca=10); a = hp('tB'); E(P, "grimorioCura(fichaAberta(),{nome:'Animar Mortos'},2)"); W(700); ok('Grimório da Necromancia: cura círculo + nível', hp('tB') - a == 8, [a, hp('tB')]); ok('e dá resistência a necrótico', defesa('necrótico') == 10); a = hp('tB'); E(P, "grimorioCura(fichaAberta(),{nome:'Bola de Fogo'},3)"); W(500); ok('só com necromancia', hp('tB') == a)
    N4('mago', 6, 'au24_transmutador24'); a = conta('desl'); usa_com('pedra24', 'fogo'); ok('Pedra do Transmutador: CON e resistência', conta('sv')['con'] == 6 and defesa('fogo') == 10, [conta('sv'), defesa('fogo')]); usa_com('pedra24', 'desl'); ok('trocar tira a de antes', conta('desl') == a + 3 and defesa('fogo') == 20)
    N4('mago', 10, 'au24_transmutador24'); usa_com('pedra24', 'escuro'); usa_com('pedra24', 'forca'); ok('Pedra Potente: dois benefícios', len(J('fichaAberta().pedra24')) == 2 and 'Pedra Potente' in ' '.join(vant('for')) and E(P, "visaoNoEscuro(MAPA.toks.get('tA'))") >= 18, [vant('for')])
    N4('monge', 11, 'au24_mistico24'); marca('tO'); A_(P, 'atordoar', r='foco'); W(900); ok('Golpe Focado: desvantagem contra as suas magias', 'Golpe Focado' in aj() and 'Golpe Focado' not in ajuste('tO', src='tB', mg=1)['d'], [efs('tO'), aj(), aviso()])

    # ---- Ravenloft: Os Horrores Interiores
    N4('bruxo', 6, 'rv24_mortovivo24'); usa('tocamorte24'); ok('Tocado pela Morte: a magia vira necrótica', converte('Raio de Bruxa')[0] == 'necrótico', converte('Raio de Bruxa')); N4('bruxo', 6, 'rv24_mortovivo24', dmgX={'pavor': True}); usa('tocamorte24'); x = converte('Raio de Bruxa'); ok('no Pavor, mais um dado da magia', x == ['necrótico', '+1d12'], x)
    N4('feiticeiro', 6, 'rv24_sombras24'); usa_com('mauagouro', 'semconc'); W(900); ok('Feras de Mau Agouro: 3 pontos e ação bônus', gastos('pontos') == 3 and eco('bo') == 1 and 'Terra' in M2(P), M2(P)[:200]); E(P, "fechaJanela();criaInvocacao(fichaAberta(),2,'invocar fera','Terra','Feras de Mau Agouro')"); W(1500); f_ = meus('invMag'); f_ = chamados('Feras de Mau Agouro'); ok('fica sem concentração', len(f_) == 1 and E(P, "MAPA.toks.get('%s').dados.invFica" % f_[0]['id']) == 1, f_)
    E(P, "(()=>{const o=MAPA.toks.get('tO'),f=MAPA.toks.get('%s');f.x=o.x+tamanhoDaCelula();f.y=o.y;gravaMovimento(f)})()" % f_[0]['id']); W(600); ok('inimigo a 1,5 m dela: desvantagem', 'Feras de Mau Agouro' in aj() and 'Feras de Mau Agouro' not in aj('tG'), [aj(), aj('tG')])
    N4('ladino', 9, 'rv24_fantasma24'); usa('guardaamuleto24'); vez(); usa('guardaamuleto24'); vez(); usa('guardaamuleto24'); ok('dois amuletos no máximo', J('fichaAberta().amuletos') == 2, aviso()); ok('vantagem em CON', 'Lembranças dos Mortos' in vant('con'), vant('con')); usa_com('quebraamuleto24', 'pergunta'); ok('Augúrio: gasta um', J('fichaAberta().amuletos') == 1); E(P, "mudaFicha(f=>descansoDosOutrosOficiais(f))"); ok('o descanso longo completa dois', J('fichaAberta().amuletos') == 2); ok('sem botão repetido', not tem_botao('quebraamuleto') and tem_botao('quebraamuleto24'))
    N4('patrulheiro', 11, 'rv24_oco'); usa_com('raizesestr', 'lentidao', ['tO']); ok('Raízes: só transformado', not ef('tO', 'Raízes')); E(P, "pedeCondicoes(['tA'],[],'Ira Selvagem',{src:'tA',n:10,q:'ini',anc:'src',ca:2})"); W(500); usa_com('raizesestr', 'lentidao', ['tO']); ok('Lentidão: 3 m a menos', (ef('tO', 'Raízes') or {}).get('vp') == -3, efs('tO'))
    N4('artifice', 9, 'rv24_reanimador'); usa_com('modrean', 'ferocidade'); usa_com('modrean', 'inchado'); usa_com('modrean', 'umido'); ok('duas modificações no 9º: sai a mais antiga', J('fichaAberta().modsRean') == ['inchado', 'umido'], J('fichaAberta().modsRean')); usa('reanima'); W(1800); m_ = meus('reanDe'); ok('companheiro Grande, explosão com INT e Úmido', m_ and m_[0]['tam'] == 'Grande' and m_[0]['ac'][1] == '4d4+3' and any(q.get('ret') == '3' for q in m_[0]['efs']), m_)
    N4('artifice', 15, 'rv24_reanimador'); usa('reanima'); W(1500); E(P, "mudaFicha(f=>{f.pv.atual=20})"); W(500); h_ = meus('reanDe')[0]['hp']; vez(); usa('transfvida'); W(900); ok('Transferência de Vida: você ganha os PV dele', J('fichaAberta().pv.atual') == min(20 + h_, conta('pv')) and meus('reanDe')[0]['hp'] == 0, [J('fichaAberta().pv.atual'), h_])

    # ---- Eberron e Beyond Drops
    N4('artifice', 15, 'ef24_cartografo'); usa('portoseguro', ['tB']); ok('Porto Seguro: fica com o dobro do nível em PV', hp('tB') == 30, hp('tB')); usa('movengenhoso'); ok('Movimento Engenhoso: teletransporte de 9 m', J('MAPA.tele&&MAPA.tele.alcance') == 9); E(P, 'MAPA.tele=null')
    N4('druida', 14, 'dd24_enxame'); usa_com('chamaenxame24', 'srd_swarm_of_rats'); W(1500); m_ = meus('enxDe'); ok('Enxame Fortalecido: + 3 × nível em PV e SAB na CA', m_ and m_[0]['hp'] == 14 + 42 and m_[0]['ca'] == 13 and gastos('forma') == 1, m_); usa_com('mordeenxame', 'necrótico', ['tO']); W(500); ok('morde e derruba', hp('tO') < 60 and (sv('Domínio Daninho') or {}).get('at') == 'for', [hp('tO'), svs()]); ok('Domínio Daninho: sem os Protetores, sem resistência', defesa('cortante') == 20, defesa('cortante')); vez(); usa('protdaninho'); ok('com eles, metade', defesa('cortante') == 10)
    N4('guerreiro', 10, 'dd24_pesar'); usa_com('desespero', 'perdido', ['tO']); s_ = sv('Perdido') or {}; ok('Golpes Perturbadores: Perdido', s_.get('at') == 'car' and s_.get('cond') == ['cego'], svs()); limpa(); usa_com('desespero', 'exausto', ['tO']); ok('Exausto', (sv('Exausto') or {}).get('at') == 'con')

    # ---- a resistência só vale quando a característica está ativa, e a das criaturas não é sua
    N4('druida', 10, 'mar'); a = defesa('frio'); usa_mar = E(P, "act.iramar({dataset:{}})"); W(600); ok('Nascido da Tempestade: só com a Ira do Mar', a == 20 and defesa('frio') == 10, [a, defesa('frio')])
    N4('druida', 10, 'na_feras'); ok('Fortalecer Invocações: é das feras', defesa('cortante') == 20)
    N4('mago', 14, 'na_automatos'); a = defesa('cortante'); N4('mago', 14, 'na_planar'); ok('Reforçar Autômato é do autômato; Viajante dos Planos começa desligado', a == 20 and defesa('cortante') == 20, [a, defesa('cortante')])

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
