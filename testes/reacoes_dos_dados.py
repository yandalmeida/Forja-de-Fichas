"""Reações que mexem com os dados: Sorte Farta, Tocado por Mythal, Pedra Ioun da Absorção, Fúria Orc; Halo de Esporos de quem chega perto
e o transmorfo da caça (mod/mesa/236, 40-ficha/232). Uso: python testes/reacoes_dos_dados.py"""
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

    # ---- Sorte Farta ----
    SORTE = talento('x_sorte_farta')
    ataque = "marcaAlvos(['tO']);rolaD20('Bento · Ataque · Espada',5,{ataque:true,cbOk:true,ecoOk:true,src:'tB',alc:{t:'cac',n:1.5},tipo:'cortante'});0"
    poe(SORTE); poe_token(315, 315); limpa_rol(); dados(G, 1, 17); E(G, ataque); W(1300)
    ok('Sorte Farta: o aliado tirou 1 no ataque, a mesa pergunta', 'Sorte Farta' in tela() and 'tirou 1' in tela(), tela())
    ok('e a rolagem dele espera', 'Ataque' not in rolagens(G), rolagens(G))
    escolhe('Sorte Farta'); W(800); ok('rola de novo e vale o novo, com a reação gasta', ' = 22 ' in rolagens(G) and 'o 1 virou 17' in rolagens(G) and not livre(), rolagens(G)); solta(G)
    poe(SORTE); limpa_rol(); dados(G, 1, 17); E(G, ataque); W(1300); P.locator('.reanao').first.click(); W(1200); ok('se ela não quiser, fica o 1', ' = 6 ' in rolagens(G) and livre(), rolagens(G)); solta(G)
    poe(SORTE); limpa_rol(); dados(G, 2); E(G, ataque); W(1000); ok('tirou 2: não pergunta', 'Sorte Farta' not in tela() and ' = 7 ' in rolagens(G), [tela(), rolagens(G)]); solta(G)
    poe(SORTE); limpa_rol(); dados(G, 1); E(G, "marcaAlvos(['tA']);rolaD20('Orc · Ataque · Garra',5,{ataque:true,cbOk:true,ecoOk:true,src:'tO',alc:{t:'cac',n:1.5}});0"); W(1000); ok('inimigo tirou 1: não pergunta', 'Sorte Farta' not in tela(), tela()); solta(G)
    poe(SORTE); limpa_rol(); dados(P, 1); E(P, "marcaAlvos(['tO']);rolaD20('Ataque · Espada',5,{ataque:true,cbOk:true,ecoOk:true,src:'tA',alc:{t:'cac',n:1.5}});0"); W(1000); ok('eu mesma tirei 1: não serve para mim', 'Sorte Farta' not in tela(), tela()); solta(P)
    E(P, "fechaJanela();0"); poe(SORTE); poe_token(1155, 945); limpa_rol(); dados(G, 1); E(G, ataque); W(1000); ok('longe demais: não pergunta', 'Sorte Farta' not in tela(), tela()); solta(G); poe_token(315, 315)
    # teste e salvaguarda passam pela mesma pergunta
    poe(SORTE); limpa_rol(); dados(G, 1, 12); E(G, "rolaD20('Bento · Furtividade',2,{presDe:'tB'});0"); W(1300); tem = 'Sorte Farta' in tela()
    if tem: escolhe('Sorte Farta'); W(700)
    ok('vale também para teste', tem and ' = 14 ' in rolagens(G), rolagens(G)); solta(G)
    poe(SORTE); novo_dado = E(G, "window.__n=undefined;sorteFarta(MAPA.toks.get('tB'),'salvaguarda de Destreza').then(n=>window.__n=n);0"); W(1200); ok('e para salvaguarda', 'salvaguarda de Destreza' in tela(), tela()); escolhe('Sorte Farta'); W(500); ok('que recebe um novo d20', 1 <= (E(G, "window.__n") or 0) <= 20, E(G, "window.__n"))

    # ---- Tocado por Mythal ----
    MYTHAL = talento('fg_mythal', 'int')
    MAGICO = {'mg': 3}
    poe(MYTHAL)
    ofertas = lambda **k: json.loads(E(P, "(()=>{const f=minhaFicha();return JSON.stringify(reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),8,'fogo',%s,'Raio','tO').map(o=>o.n))})()" % json.dumps({**ATAQUE, **k})))
    ok('Mythal: só contra ataque mágico', 'Guarda de Mythal' in ofertas(mg=3) and 'Guarda de Mythal' not in ofertas(), [ofertas(mg=3), ofertas()])
    def mythal(d, t=13):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
        poe(MYTHAL); dados(P, d); q = {**ATAQUE, 't': t, 'mg': 3}
        E(P, "(()=>{const t=MAPA.toks.get('tA'),d={t:'tA',v:1,tipo:'fogo',de:'Raio',q:%s};const o=opcoesDeCa(t,t,d).find(o=>/Mythal/.test(o.n));window.__r=null;acaoUsa({e:'tA',tp:'ac',ds:d},o,r=>window.__r=r)})();0" % json.dumps(q)); W(1100); solta(P)
        return E(P, '__r.v'), E(P, '__r.tx')
    r = mythal(20); ok('20: a magia falha', r[0] == 0 and 'a magia falha' in r[1] and recurso('Guarda de Mythal') == 2 and not livre(), [r, recurso('Guarda de Mythal')])
    r = mythal(15); ok('14 a 17: +2 na CA faz errar, e fica por 1 minuto', r[0] == 0 and any(e['n'] == 'Guarda de Mythal' and e['ca'] == 2 for e in efeitos('tA')), [r, efeitos('tA')])
    r = mythal(15, 18); ok('se +2 não basta, ainda acerta', r[0] > 0, r)
    r = mythal(1); sv = [s for s in pedidos('Guarda de Mythal') if s['at'] == 'des']; ok('1 ou 2: quem está a 4,5 m faz DES, 1d8 por círculo', r[0] > 0 and sv and sv[-1]['dano']['expr'] == '3d8' and {'tA', 'tO', 'tB'} <= set(sv[-1]['alvos']), sv)
    r = mythal(12); sv = [s for s in pedidos('Guarda de Mythal') if s['at'] == 'con']; ok('11 a 13: os dois fazem CON ou ficam atordoados', bool(sv) and sorted(sv[-1]['alvos']) == ['tA', 'tO'] and sv[-1]['cond'] == ['atordoado'], sv)
    E(P, "fechaJanela();0"); poe(MYTHAL); ok('na salvaguarda contra magia também', 'Guarda de Mythal' in na_salvaguarda('for', mg=1) and 'Guarda de Mythal' not in na_salvaguarda('for'), na_salvaguarda('for', mg=1))
    dados(P, 20); r = E(P, "JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'for',{tot:5,cd:15,n:5,b:0,mg:1},new Set()).find(o=>/Mythal/.test(o.n)).sorteio())"); solta(P); ok('e no 20 ela passa', json.loads(r)['passa'], r)
    ok('o ataque mágico leva o círculo da magia', E(G, "circuloDoAtaque({label:'Orc · Ataque mágico · Raio Ardente'})") == 2 and E(G, "circuloDoAtaque({label:'Ataque mágico · Rajada Mística'})") == 1)

    # ---- Pedra Ioun da Absorção ----
    PEDRA = item('m_ioun_absorve')
    contra = lambda nv, *alvos: json.loads(E(P, "JSON.stringify(opcoesContraMagia(MAPA.toks.get('tA'),MAPA.toks.get('tO'),{nv:%d,raiz:'tO',alv:%s}).map(o=>o.n))" % (nv, json.dumps(alvos))))
    poe(PEDRA); ok('Pedra Ioun: magia de até 4º que mira só em mim', 'Pedra Ioun da Absorção' in contra(4, 'tA') and not contra(5, 'tA') and not contra(3, 'tA', 'tB') and not contra(3, 'tB'), [contra(4, 'tA'), contra(5, 'tA')])
    E(G, "window.__m='';marcaAlvos(['tA']);esperaContramagica(MAPA.toks.get('tO'),'Raio Ardente',2,()=>__m='saiu',()=>__m='parou');0"); W(1300); ok('a mesa pergunta', 'Pedra Ioun' in tela(), tela())
    escolhe('Pedra Ioun'); W(700); ok('a magia não acontece, e a pedra gasta os círculos dela', E(G, '__m') == 'parou' and recurso('Anular magia (até 4º)') == 18 and not livre(), [E(G, '__m'), recurso('Anular magia (até 4º)')])
    poe(PEDRA + ";const u=usoDaReacao(f,calcula(f),'Anular magia (até 4º)');f.res[u.id]=18"); ok('sem círculos bastantes, não', not contra(3, 'tA') and 'Pedra Ioun da Absorção' in contra(2, 'tA'), [contra(3, 'tA'), contra(2, 'tA')])

    # ---- Fúria Orc ----
    ORC = "f.especie='meio_orc';f.sis='2014';" + talento('x_furia_orc', 'for')
    oas = lambda: json.loads(E(P, "JSON.stringify(MAPA.oa.map(o=>(o.mot||{}).n))"))
    poe(ORC); E(P, "MAPA.oa=[];0"); bate(45); W(900); ok('Fúria Orc: a Resistência Implacável salva e a reação ataca', pv() == 1 and 'Fúria Orc' in oas(), [pv(), oas()])
    E(P, "MAPA.oa=[];if(document.querySelector('#oam'))fechaReacao();0"); extras = json.loads(E(P, "JSON.stringify(danosExtras(minhaFicha(),calcula(minhaFicha())).filter(d=>/^furiaorc/.test(d.id)).map(d=>[d.id,d.e,d.w({arma:minhaFicha().armas[0]})]))"))
    ok('e dá mais um dado da arma, 1× por descanso', extras == [['furiaorc8', '1d8', True]] and recurso('Fúria Orc') == 1, [extras, recurso('Fúria Orc')])

    # ---- Halo de Esporos: quem chega perto ----
    ESPOROS = classe('druida', 'tce_esporos', 6)
    poe(ESPOROS); poe_token(315, 315, (735, 315)); ate('Orc'); W(700)
    while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(500)
    anda = lambda x0, x1: (E(G, "(()=>{const t=MAPA.toks.get('tO');t.x=%d;gravaMovimento(t);movimentoReage(t,%d,315,%d,315)})();0" % (x1, x0, x1)), W(1300))
    anda(735, 595); ok('Halo: a 6 m ainda não pergunta', 'Halo' not in tela(), tela())
    anda(595, 455); ok('Halo: entrou a 3 m, pergunta', 'Halo de Esporos' in tela() and 'chegou perto' in tela(), tela())
    escolhe('Halo de Esporos'); W(700); ok('e pede a salvaguarda', len(pedidos('Halo de Esporos')) == 1 and not livre(), pedidos('Halo de Esporos'))
    poe(ESPOROS); anda(455, 385); ok('já estava perto: não pergunta de novo', 'Halo' not in tela(), tela())

    # ---- transmorfo da caça ----
    vantagens = lambda: E(G, "vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).v.length")
    poe_token(315, 315); ate('Lia'); poe("f.especie='transmorfo24_caca'"); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['contido']})"); W(); antes = vantagens()
    transforma = lambda k: (E(P, "act.livroacao({dataset:{v:'%s'}});0" % k), W(1300))
    transforma('transmorfa'); ok('Transmorfo da caça: transformado, ninguém a 9 m ataca com vantagem', antes > 0 and vantagens() == 0, [antes, vantagens()])
    E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['atordoado']})"); W(); ok('incapacitado, perde a proteção', vantagens() > 0, vantagens())

    nomes = lambda: json.loads(E(P, "JSON.stringify(reacaoLista(minhaFicha(),calcula(minhaFicha())).map(x=>x[0]))"))
    for nome, ajuste in (('Sorte Farta', SORTE), ('Guarda de Mythal', MYTHAL), ('Fúria Orc', ORC)):
        poe(ajuste); ok(nome + ': está na lista de reações', nome in nomes(), nomes())
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
