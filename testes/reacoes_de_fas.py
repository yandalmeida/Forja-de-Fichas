"""Reações das subclasses de fãs e dos livros menores (40-ficha/237, mod/ficha/237 e mod/mesa/237).
Uso: python testes/reacoes_de_fas.py"""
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

    tela = lambda: E(P, "[...document.querySelectorAll('.reanao')].map(x=>x.parentElement.innerText).join(' ')")
    pv = lambda: E(P, 'minhaFicha().pv.atual')
    livre = lambda: E(P, "!economiaDe(MAPA.toks.get('tA')).re")
    recurso = lambda n: E(P, "(()=>{const f=minhaFicha();return (usoDaReacao(f,calcula(f),%s)||{}).sobra??null})()" % json.dumps(n))
    pedidos = lambda nome: json.loads(E(G, "JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome===%s).map(o=>o.dados))" % json.dumps(nome)))
    efeitos = lambda t: json.loads(E(G, "JSON.stringify(efeitosDoToken(MAPA.toks.get('%s')))" % t))
    condicoes = lambda t: json.loads(E(G, "JSON.stringify(condicoesDe(MAPA.toks.get('%s')))" % t))

    # ajuste: código que mexe na ficha f (talento, espécie, item)
    def poe(ajuste):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(1300)
        E(G, "['tA','tO','tB'].forEach(id=>tiraEfeito(id,efeitosDoToken(MAPA.toks.get(id)).map(e=>e.id)));['tA','tO','tB'].forEach(id=>salvaDadosDoToken(MAPA.toks.get(id),{cond:[]}));salvaDadosDoToken(MAPA.toks.get('tB'),{hp:40})")
        E(P, "MAPA.tele=null;idDaFichaAberta='fA';mudaFicha(f=>{f.sis='2024';delete f.mundo;f.tl=[];f.itens=[];f.defesa=[];f.especie='humano';f.res={};f.hd=[];f.slots={};f.insp=false;f.classes=[{c:'guerreiro',n:5,sk:''}];f.esc={};f.dmgX={};f.armas=[{nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'auto'}];f.pv.atual=40;f.pv.max=60;f.pv.temp=0;%s});gravaEconomia(MAPA.toks.get('tA'),{re:undefined,esq:undefined,bo:undefined});0" % ajuste)
        for _ in range(25):
            if E(P, "minhaFicha().updatedAt") == E(G, "((fichaDoMembro('ana')||{}).f||{}).updatedAt"): break
            W(200)
    talento = lambda k, a='': "f.tl=[{k:'%s',a:'%s'}]" % (k, a)
    SW5E = {'trandoshan', 'tognath', 'clawdite', 'quermian', 'xexto'}  # em ficha de SW5e: os usos por descanso vêm de lá
    especie = lambda k: "f.especie='%s'" % k + (";f.sis='2014';f.mundo='sw5e';f.classes=[{c:'sw_guerreiro',n:5,sk:''}]" if k in SW5E else '')
    item = lambda k: "adicionaItem(f,'%s');f.itens.forEach(x=>{x.eq=true;x.sint=true})" % k
    arma = lambda k: "f.armas.push({nome:TALENTOS_E_ITENS.I['m_%s'].n,mk:'m_%s',dado:'1d8',tipo:'cortante',flag:'',attr:'auto',ativa:true,sint:true})" % (k, k)

    def escolhe(texto):
        P.locator('button', has_text=texto).last.click(); W(1700)
    ATAQUE = {'t': 13, 'n': 9, 'm': 0, 'a': 9, 'ca': 12, 's': 'tO', 'c': True}
    def bate(v=8, tipo='cortante', alvo='tA', ataque=True, **k):
        E(G, "danoAplica('%s',%d,'%s','Garra',false,true,0,%s)" % (alvo, v, tipo, json.dumps({**ATAQUE, **k}) if ataque else 'null')); W(1200)
    # o que a reação oferece, sem passar pela tela
    def ao_dano(tipo='cortante', v=8, fonte='tO', ataque=True, **k):
        return json.loads(E(P, "(()=>{const f=minhaFicha();return JSON.stringify(reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),%d,'%s',%s,'Garra',%s).map(o=>o.n))})()" % (v, tipo, json.dumps({**ATAQUE, 's': fonte, **k}) if ataque else 'null', json.dumps(fonte))))
    def na_salvaguarda(at='des', **k):
        return json.loads(E(P, "JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'%s',%s,new Set()).map(o=>o.n))" % (at, json.dumps({'tot': 12, 'cd': 15, 'n': 8, 'b': 4, **k}))))

    onde = lambda t, g=None: json.loads(E(g or G, "JSON.stringify([MAPA.toks.get('%s').x,MAPA.toks.get('%s').y])" % (t, t)))
    lista = lambda: json.loads(E(P, "JSON.stringify(reacaoLista(minhaFicha(),calcula(minhaFicha())).map(x=>x[0]))"))
    vez = lambda: E(G, "nomeDeQuemEstaNaVez()")
    def poe_token(x, y, orc=(385, 315)):
        E(G, "[['tA',%d,%d],['tO',%d,%d]].forEach(([i,x,y])=>{const t=MAPA.toks.get(i);t.x=x;t.y=y;gravaMovimento(t)})" % (x, y, *orc)); W(500)
    def ate(nome):  # passa a vez até ser a vez de alguém
        for _ in range(6):
            if vez() == nome: return
            while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
            E(G, "iniciativaAvanca(1);0"); W(1500)
    def orc_termina():
        ate('Orc'); W(900)
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
        E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:undefined});MAPA.tele=null;0"); W(400)
        E(G, "iniciativaAvanca(1);0"); W(2300)
    def orc_comeca():
        ate('Lia'); W(900)
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
        E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:undefined});MAPA.tele=null;0"); W(400)
        E(G, "iniciativaAvanca(1);0"); W(2300)
    def logo(texto):
        P.locator('button', has_text=texto).last.click()
        for _ in range(20):
            if pedidos('Galhos da Árvore') or pedidos('Puxão do Guardião') or pedidos('Dádiva do Terror'): return
            W(50)
    toca = lambda x, y: (E(P, "teleporteNoToque({x:%d,y:%d});0" % (x, y)), W(700))
    classe = lambda c, sk, n, sis='2024': "f.sis='%s';f.classes=[{c:'%s',n:%d,sk:'%s'}]" % (sis, c, n, sk)

    # os próximos dados que saem num aparelho; depois volta o acaso
    dados = lambda g, *n: E(g, """window.__c=window.__c||crypto.getRandomValues.bind(crypto);window.__fila=%s;
      crypto.getRandomValues=a=>{if(!__fila.length)return __c(a);const d=__fila.shift();for(let i=0;i<a.length;i++)a[i]=d-1+20*1000;return a};0""" % json.dumps(n))
    solta = lambda g: E(g, "if(window.__c)crypto.getRandomValues=__c;0")
    rolagens = lambda g: E(g, "(ROLAGENS_TESTE||[]).join(' | ')")
    for g in (G, P): E(g, "window.ROLAGENS_TESTE=[];(()=>{const m=mostraRolagem;mostraRolagem=(r,...a)=>{ROLAGENS_TESTE.push(r.label+' = '+r.total+' '+String(r.det||'').replace(/<[^>]*>/g,''));return m(r,...a)}})();0")
    def limpa_rol():
        for g in (G, P): E(g, "ROLAGENS_TESTE.length=0;0")

    C = classe
    # ---- sofreu dano ou foi acertado: aparece quando deve, e só quando deve ----
    for nome, ajuste, vale, naoVale in [
        ('Reflexão Rotunda (empurrar)', C('cozinheiro', '', 6), {}, {'c': False}),
        ('Reflexão Rotunda (derrubar)', C('cozinheiro', '', 6), {}, {'fonte': 'tG'}),
        ('Dados Viciados (1)', C('ladino', 'fan_curinga', 5), {}, {'t': 25}),
        ('Dados Viciados (3)', C('ladino', 'fan_curinga', 17), {'t': 25}, {'t': 40}),
        ('Coração Forjado', C('monge', 'exe_armaviva', 17) + ";f.attr.sab=16", {}, {'t': 25}),
        ('Fuga na Tinta', C('bruxo', 'fan_kraken', 6), {}, {'v': 90}),
        ('Deslocamento Temporal', C('mago', 'egw_cronurgia', 3), {}, {'ataque': False}),
        ('Futuro Convergente', C('mago', 'egw_cronurgia', 14), {'n': 20, 't': 25}, {'ataque': False}),
        ('Conto da Arrogância', C('bardo', 'tdr_tragedia', 6), {'vn': 4, 'vt': 8}, {}),
    ]:
        poe(ajuste); a, b_ = ao_dano(**vale), ao_dano(**naoVale); ok(nome + ': só na hora certa', nome in a and nome not in b_, [a, b_])
    poe(C('ladino', 'fan_curinga', 5)); ok('Dados Viciados: no 5º, só um dado', 'Dados Viciados (2)' not in ao_dano(), ao_dano())
    poe(C('mago', 'egw_cronurgia', 3)); ok('Futuro Convergente: antes do 14º, não', 'Futuro Convergente' not in ao_dano(), ao_dano())
    for c, sk in (('eterna', ''), ('ladino', 'fan_curinga'), ('pirata', '')):
        poe(C(c, sk, 15)); L = ao_dano(); ok(c + ': nenhuma reação repetida', len(L) == len(set(L)), L)

    poe(C('bruxo', 'na_heroico', 14)); L = ao_dano(v=45); ok('duas escolhas com o mesmo nome continuam as duas', L.count('Retaliação Resoluta') == 2, L)

    # ---- na mesa ----
    limpa_oa = lambda: (E(P, "MAPA.oa=[];if(document.querySelector('#oam'))fechaReacao();0"), W(200))
    oas = lambda: json.loads(E(P, "JSON.stringify(MAPA.oa.map(o=>(o.mot||{}).n))"))
    poe(C('cozinheiro', '', 6)); bate(); P.locator('button', has_text='Reflexão Rotunda (derrubar)').last.click(); sv = []
    for _ in range(40):  # sem dano, a salvaguarda some da mesa assim que todos rolam
        sv = sv or pedidos('Reflexão Rotunda'); W(50)
    ok('Reflexão Rotunda: o atacante faz DES ou cai', pv() == 32 and len(sv) == 1 and sv[0]['at'] == 'des' and sv[0]['cond'] == ['caido'], sv)
    # no acerto, antes do dano
    def no_acerto(nome, d=None, **k):
        if d: dados(P, *d)
        E(P, "(()=>{const t=MAPA.toks.get('tA'),d={t:'tA',v:1,tipo:'cortante',de:'Garra',q:%s};const o=opcoesDeCa(t,t,d).find(o=>o.n===%s);window.__r=null;if(o)acaoUsa({e:'tA',tp:'ac',ds:d},o,r=>window.__r=r)})();0" % (json.dumps({**ATAQUE, **k}), json.dumps(nome))); W(1300)
        if d: solta(P)
        return json.loads(E(P, "JSON.stringify(window.__r)")) or {}
    poe(C('ladino', 'fan_curinga', 9)); r = no_acerto('Dados Viciados (2)', (3, 2), t=15); ok('Dados Viciados: tira os dois dados do ataque e gasta os dois', r.get('v') == 0 and recurso('Dados Viciados') == 3 and not livre(), [r, recurso('Dados Viciados')])
    poe(C('monge', 'exe_armaviva', 17) + ";f.attr.sab=16"); r = no_acerto('Coração Forjado'); ok('Coração Forjado: o ataque erra e a CA fica até o próximo turno', r.get('v') == 0 and any(e['n'] == 'Coração Forjado' and e['ca'] == 3 for e in efeitos('tA')), [r, efeitos('tA')])
    poe(C('mago', 'egw_cronurgia', 14)); r = no_acerto('Futuro Convergente', n=20, t=25); ok('Futuro Convergente: até o 20 natural erra, e custa 1 de exaustão', r.get('v') == 0 and 'exausto' in condicoes('tA'), [r, condicoes('tA')])
    limpa_oa(); poe(C('pirata', '', 15)); r = no_acerto('Adepto em Esgrima'); W(700); ok('Mestre da Esgrima: depois do erro, o contra-ataque', r.get('v') == 0 and 'Mestre da Esgrima' in oas(), [r, oas()]); limpa_oa()
    # o eco no lugar do guerreiro
    poe(C('guerreiro', 'egw_eco', 10)); ok('Mártir Sombrio: sem eco no mapa, não', 'Mártir Sombrio' not in ao_dano(), ao_dano())
    E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{ecoDe:'tA',hp:1,max:1,ca:12})"); W(); ok('com o eco, sim', 'Mártir Sombrio' in ao_dano(), ao_dano())
    r = no_acerto('Mártir Sombrio'); W(700); ok('o eco leva o golpe e some', r.get('v') == 0 and E(G, "MAPA.toks.get('tB').dados.hp") == 0 and recurso('Mártir Sombrio') == 0, [r, E(G, "MAPA.toks.get('tB').dados.hp")])
    E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{ecoDe:undefined,hp:40,max:40})"); W()
    # crítico no aliado: o bardo marca o arrogante
    poe(C('bardo', 'tdr_tragedia', 6)); E(G, "danoAplica('tB',20,'cortante','Garra',false,true,true,{t:25,n:20,m:0,a:20,ca:12,s:'tO',c:true,vn:12,vt:20})"); W(1300); ok('Conto da Arrogância: crítico no aliado, pergunta', 'Conto da Arrogância' in tela(), tela())
    escolhe('Conto da Arrogância'); W(700); ok('quem acertou sofre críticos com 18, e gasta uma Inspiração', any(e['n'] == 'Conto da Arrogância' and e['crt'] == 18 for e in efeitos('tO')) and E(P, "+minhaFicha().res.insp") == 1, [efeitos('tO'), E(P, "JSON.stringify(minhaFicha().res)")])

    # ---- salvaguardas ----
    poe(C('adepto', 'tb_lamina', 6)); ok('Clareza de Batalha: só em DES', 'Clareza de Batalha' in na_salvaguarda('des') and 'Clareza de Batalha' not in na_salvaguarda('sab'), na_salvaguarda('des'))
    poe(C('adepto', 'tb_sabio', 6)); fora = na_salvaguarda('for'); poe(C('adepto', 'tb_sabio', 6) + ";f.man={post:'x'}"); ok('Postura Defensiva: só com uma postura', 'Postura Defensiva' in na_salvaguarda('for') and 'Postura Defensiva' not in fora, [fora, na_salvaguarda('for')])
    poe(C('feiticeiro', 'tdr_runa', 7)); ok('Aprimoramento Sigílico: FOR, DES ou CON', 'Aprimoramento Sigílico' in na_salvaguarda('con') and 'Aprimoramento Sigílico' not in na_salvaguarda('car'), na_salvaguarda('con'))
    na_mesa = lambda alvo, at='sab': json.loads(E(P, "JSON.stringify(ajudasNaSalvaguarda(MAPA.toks.get('tA'),MAPA.toks.get('%s'),{tot:3,cd:15,at:'%s'}).map(o=>o.n))" % (alvo, at)))
    poe(C('clerigo', 'tdr_lua', 6)); ok('Clareza de Catha: na salvaguarda de SAB do aliado', 'Clareza de Catha' in na_mesa('tB') and 'Clareza de Catha' not in na_mesa('tB', 'des'), na_mesa('tB'))
    poe(C('mago', 'egw_cronurgia', 14)); perto = na_mesa('tB', 'des'); poe_token(315, 945, (385, 315)); longe = na_mesa('tB', 'des'); poe_token(315, 315)
    ok('Cronurgia: a 9 m as duas; a 12 m, só o Futuro Convergente', {'Deslocamento Temporal', 'Futuro Convergente'} <= set(perto) and longe == ['Futuro Convergente'], [perto, longe])
    # o caminho todo: a salvaguarda de alguém falha e a ajuda muda o resultado
    poe(C('mago', 'egw_cronurgia', 14)); E(P, "window.__s=null;const f0=minhaFicha();salvaguardaResgata(f0,calcula(f0),MAPA.toks.get('tA'),{dados:{at:'des',nome:'Sopro'}},{n:2,tot:4,b:2,cd:15}).then(r=>window.__s=r);0"); W(1500)
    ok('a mesa pergunta', 'Futuro Convergente' in tela(), tela()); escolhe('Futuro Convergente'); W(700); ok('e a salvaguarda passa', (E(P, "__s&&__s.tot") or 0) >= 15 and 'exausto' in condicoes('tA'), [E(P, "JSON.stringify(__s)"), condicoes('tA')])

    # ---- erraram ----
    erra = lambda: (limpa_oa(), E(P, "respostaAoErro(MAPA.toks.get('tA'),MAPA.toks.get('tO'));0"), W(700))
    poe(C('monge', 'tdr_cobalto', 6)); erra(); ok('Extrair Aspectos: sem ter analisado o alvo, não', not oas(), oas())
    ate('Lia'); E(P, "marcaAlvos(['tO']);act.livroacao({dataset:{v:'extraiasp'}});0"); W(1200); E(P, "fechaJanela();0"); erra(); ok('depois de analisar, responde ao erro', 'Extrair Aspectos' in oas(), [oas(), efeitos('tO')])
    limpa_oa(); poe(C('espadachim', 'ee2_conjurador', 15) + ";f.magias=[{nome:'Raio de Fogo',nv:0,prep:true,cls:'espadachim',ab:'car',dano:'1d10 energia',tag:''}]"); erra()
    ok('Impulsão Arcana: oferece só magias', 'Impulsão Arcana' in oas() and 'Espada longa' not in P.locator('#oam').inner_text() and 'Raio de Fogo' in P.locator('#oam').inner_text(), [oas(), P.locator('#oam').inner_text()[:300] if P.locator('#oam').count() else ''])
    limpa_oa()

    # ---- 1 natural ----
    poe(C('bardo', 'tdr_tragedia', 6) + ";f.res={insp:1}"); dados(G, 1); E(G, "marcaAlvos(['tO']);rolaD20('Bento · Ataque · Espada',5,{ataque:true,cbOk:true,ecoOk:true,src:'tB',alc:{t:'cac',n:1.5}});0"); W(1300); solta(G)
    ok('Poesia na Miséria: um aliado tirou 1, pergunta', 'Poesia na Miséria' in tela(), tela()); escolhe('Poesia na Miséria'); ok('e recupera uma Inspiração', E(P, "+minhaFicha().res.insp") == 0 and not livre(), E(P, "JSON.stringify(minhaFicha().res)"))

    # ---- quem chega e quem sai ----
    anda = lambda x0, x1: (E(G, "(()=>{const t=MAPA.toks.get('tO');t.x=%d;gravaMovimento(t);movimentoReage(t,%d,315,%d,315)})();0" % (x1, x0, x1)), W(1300))
    ate('Orc'); W(500); poe(C('eterna', '', 15)); poe_token(315, 315, (595, 315)); limpa_oa(); anda(595, 455); ok('Ilha Temporal: a 3 m ainda não', 'Ilha Temporal' not in tela(), tela())
    anda(455, 385); ok('Ilha Temporal: chegou ao lado, pergunta', 'Ilha Temporal' in tela(), tela()); escolhe('Ilha Temporal'); ok('e abre os ataques', any('Ilha Temporal' in n for n in oas()) and recurso('Ilha Temporal') == 0, oas()); limpa_oa()
    poe(C('paladino', 'tdr_mar', 15)); poe_token(315, 315, (455, 315)); hp = lambda: E(G, "MAPA.toks.get('tO').dados.hp"); antes = hp(); anda(455, 385); ok('Águas Tempestuosas: entrou no alcance, pergunta', 'Águas Tempestuosas' in tela(), tela()); escolhe('Águas Tempestuosas'); W(700)
    ok('1d12 e FOR ou cai', 1 <= antes - hp() <= 12 and len(pedidos('Águas Tempestuosas')) <= 1 and not livre(), [antes, hp()])
    poe(C('paladino', 'tdr_mar', 15)); poe_token(315, 315, (385, 315)); anda(385, 455); ok('e também quando sai', 'Águas Tempestuosas' in tela() and 'saiu' in tela(), tela())

    nomes = lambda: json.loads(E(P, "JSON.stringify(reacaoLista(minhaFicha(),calcula(minhaFicha())).map(x=>x[0]))"))
    for nome, ajuste in (('Poesia na Miséria', C('bardo', 'tdr_tragedia', 6)), ('Ilha Temporal', C('eterna', '', 15)), ('Futuro Convergente', C('mago', 'egw_cronurgia', 14))):
        poe(ajuste); L = nomes(); ok(nome + ': está na lista de reações', nome in L, L)
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
