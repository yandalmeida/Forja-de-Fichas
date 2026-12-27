"""Bloco L (conferência): as automações de D&D de 24/12 jogadas numa mesa simulada, mestre e jogadora em dois navegadores. Uso: python testes/dnd_conferencia.py"""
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':17}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Globo de Invulnerabilidade',6),('Campo Antimagia',8),('Lentidão',3),('Raio Guiador',1),('Polimorfia',4),('Rajada Mística',0),('Passo Nebuloso',2),('Lufada de Vento',2),('Arma Mágica',2),('Bola de Fogo',3),('Mísseis Mágicos',1),('Desintegrar',6)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Bran',385,455,dono='bia',membro='bia',dados={'hp':30,'max':30,'ca':14,'cond':[]})]}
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
    def lancar(nome, alvos, pos=(385,315), manter=False):
        # manter: não tira a concentração de antes (a área de concentração some junto com ela)
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{"+("" if manter else "f.conc='';")+"f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if os.environ.get('DIAG'): print('DIAG',nome,E(P,"JSON.stringify([!!MAPA.aoe,MAPA.aoe&&MAPA.aoe.lab,[...MAPA.alvos]])"))
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:%d,y:%d})"%pos);W(200)
            ok_bt=P.locator('[data-a=aoeok]')
            if not ok_bt.count(): return 'área sem botão de confirmar'
            ok_bt.first.click();W(800)
        return ''
    efs=lambda g,t:E(g,f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    def falha(alvo):
        # a salvaguarda pedida mais nova: o mestre rola pelo monstro; a jogadora aplica como falha
        sid=None
        for _ in range(15):  # o pedido chega ao banco simulado com algum atraso
            W(200)
            sid=E(P,"(salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('%s')).slice(-1)[0]||{}).id"%alvo)
            if sid: break
        if not sid: return 'sem pedido de salvaguarda: '+str(E(P,"JSON.stringify([salvaguardasPedidas().length,MAPA.aoe?1:0,document.querySelector('#modalroot').innerText.slice(0,150)])"))
        E(P,f"(()=>{{const r=respostasDaSalvaguarda('{sid}').find(x=>x.dados.tok==='{alvo}');if(r)r.dados.ok=false;act.svcond({{dataset:{{v:'{sid}'}}}})}})()");W(900)
        return sid
    def limpa(t):
        E(G,f"(()=>{{const t=MAPA.toks.get('{t}');salvaDadosDoToken(t,{{efs:undefined,cond:[],hp:60}})}})()");W(400)
    # ---------- Globo de Invulnerabilidade ----------
    r=lancar('Globo de Invulnerabilidade',['tA']);ok('Globo: conjura',not r,r)
    z=E(P,"JSON.stringify((zonas()[0]||{}).dados||{})");z=json.loads(z)
    ok('Globo: a área guarda o círculo que barra (6º → até o 5º)',(z.get('z') or {}).get('gi')==5,z.get('z'))
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(600)
    # o mestre põe um Globo em volta do goblin (longe da jogadora: quem conjura de dentro do Globo não é barrado) (cópia da área, ancorada nele)
    z['a']={'x':735,'y':315};z['b']={'x':875,'y':315};z['z'].update(src='tG',anc='tG',gi=5);z['z'].pop('conc',None);z['z'].pop('mag',None)
    E(G,"gravaObjeto({id:'zgi',tipo:'area',dono:'gm',dados:%s})"%json.dumps(z));W(900)
    ok('Globo: a jogadora vê a área do goblin',E(P,"zonas().some(o=>o.id==='zgi')"))
    def nada_no_goblin(nome):
        n0=E(P,"salvaguardasPedidas().length");hp0=E(G,"MAPA.toks.get('tG').dados.hp")
        r=lancar(nome,['tG'],(735,315));W(800)
        sv=E(P,"salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('tG')).length")
        return r,sv,E(G,"MAPA.toks.get('tG').dados.hp")-hp0,[x.get('n') for x in efs(G,'tG')]
    r,sv,dhp,e=nada_no_goblin('Lentidão');ok('Globo: Lentidão (3º) de fora não pede salvaguarda ao goblin',not r and sv==0,(r,sv,e))
    r,sv,dhp,e=nada_no_goblin('Polimorfia');ok('Globo: Polimorfia (4º) de fora não afeta o goblin',not r and sv==0 and 'Polimorfia' not in e,(r,sv,e))
    r,sv,dhp,e=nada_no_goblin('Raio Guiador');ok('Globo: Raio Guiador (ataque, 1º) de fora não marca o goblin',not r and 'Raio Guiador' not in e and dhp==0,(r,e,dhp))
    r,sv,dhp,e=nada_no_goblin('Mísseis Mágicos');ok('Globo: Mísseis Mágicos de fora não têm alvo no goblin',not r and not E(P,"MAPA.dnPend&&(MAPA.dnPend.alvos||[]).includes('tG')"),(r,E(P,"JSON.stringify(MAPA.dnPend)")))
    r,sv,dhp,e=nada_no_goblin('Desintegrar');ok('Globo: Desintegrar (6º) passa e pede a salvaguarda',not r and sv==1,(r,sv,E(P,"JSON.stringify([MAGIAS_DND.porNome['desintegrar']&&MAGIAS_DND.porNome['desintegrar'].kind,salvaguardasPedidas().slice(-1).map(x=>x.dados),document.querySelector('#rolagens,.rolagem')&&1])")))
    # ---------- Campo Antimagia ----------
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(600)
    r=lancar('Campo Antimagia',['tA']);ok('Campo Antimagia: conjura',not r,r)
    ok('Campo Antimagia: a área marca que barra tudo',E(P,"zonas().some(o=>o.dados.z.am===1)"),E(P,"JSON.stringify(zonas().map(o=>o.dados.z))"))
    limpa('tO');sv0=E(P,"salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('tO')).length")
    r=lancar('Raio Guiador',['tO'],manter=True);W(800)
    ok('Campo Antimagia: o Raio Guiador lançado de dentro não sai do campo',not r and not any(x.get('n')=='Raio Guiador' for x in efs(G,'tO')),(r,efs(G,'tO')))
    r=lancar('Mísseis Mágicos',['tG'],manter=True);W(800)
    ok('Campo Antimagia: nem Mísseis Mágicos no goblin, fora do campo (quem conjura está dentro)',not r and not E(P,"MAPA.dnPend&&(MAPA.dnPend.alvos||[]).includes('tG')"),E(P,"JSON.stringify(MAPA.dnPend)"))
    # ---------- reações ao sofrer dano (Fuga Nebulosa, Campo Protetor) ----------
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(400)
    def espera(f,n=20):
        # o pedido de reação vai e volta pelo banco simulado: espera até a condição valer (ou desiste)
        for _ in range(n):
            if f(): return True
            W(250)
        return False
    def prep(js):
        E(P,"fechaJanela();(()=>{const f=fichaAberta();f.sis='2024';f.magias=[];f.feats=[];f.slots={};f.res={};f.conc='';f.pv.atual=60;f.pv.temp=0;"+js+";f.pv.atual=calcula(f).pv;salvaFicha(f)})();gravaEconomia(MAPA.toks.get('tA'),{re:undefined})");W(300)
    ca=E(P,"infoDoToken(MAPA.toks.get('tA')).ca");PV=lambda:E(P,"minhaFicha().pv.atual")
    def bate(v):
        ca=E(P,"infoDoToken(MAPA.toks.get('tA')).ca")
        E(G,f"danoAplica('tA',{v},'cortante','Garra',false,true,false,{{t:{ca+1},n:12,ca:{ca},c:true,s:'tO'}})");W(1000)
    ops=lambda:[x.split('\n')[0].replace('⚡ ','') for x in P.locator('#rcm [data-a=reacusa]').all_inner_texts()]
    prep("f.classes=[{c:'bruxo',n:6,sk:'arquifada'}];f.magias=[{nome:'Passo Nebuloso',nv:2,prep:true}]")
    pv0=PV();bate(8);o=ops();ok('Fuga Nebulosa: oferecida quando o orc acerta',any('Fuga Nebulosa' in x for x in o),o)
    if any('Fuga Nebulosa' in x for x in o):
        P.locator('#rcm [data-a=reacusa]').nth([i for i,x in enumerate(o) if 'Fuga Nebulosa' in x][0]).click();W(1300)
        if P.locator('[data-a=docast]').count(): P.locator('[data-a=docast]').first.click();W(900)
        espera(lambda:pv0-PV()==8)
        ok('Fuga Nebulosa: sofre o dano e o mapa espera o toque do teleporte',pv0-PV()==8 and E(P,"!!MAPA.tele&&MAPA.tele.tok==='tA'"),(PV(),E(P,"JSON.stringify(MAPA.tele)"),M2(P)[:200]))
        E(P,"teleporteNoToque({x:595,y:455})");W(900)
        ok('Fuga Nebulosa: o mestre vê a jogadora no lugar novo',E(G,"(t=>t.x+','+t.y)(MAPA.toks.get('tA'))")=='595,455',E(G,"(t=>t.x+','+t.y)(MAPA.toks.get('tA'))"))
        E(P,"(t=>{t.x=315;t.y=315;gravaMovimento(t)})(MAPA.toks.get('tA'))");W(600)
    prep("f.classes=[{c:'guerreiro',n:3,sk:'psiquico'}];f.attr.int=16")
    pv0=PV();bate(30);o=ops();ok('Campo Protetor: oferecido ao guerreiro psíquico',any('Campo Protetor' in x for x in o),o)
    if any('Campo Protetor' in x for x in o):
        P.locator('#rcm [data-a=reacusa]').nth([i for i,x in enumerate(o) if 'Campo Protetor' in x][0]).click();W(600)
        espera(lambda:pv0-PV()>=21)
        ok('Campo Protetor: o dano cai em 1d6 + INT e gasta o dado',21<=pv0-PV()<=26 and E(P,"+(minhaFicha().res||{}).psi")==1,(pv0,PV(),E(P,"JSON.stringify(minhaFicha().res)"),E(P,"[...document.querySelectorAll('.aviso,.toast,#avisos *')].map(e=>e.innerText).slice(-3).join(' | ')")))
    # ---------- metamagia numa Bola de Fogo: Potencializada (rola de novo os dados baixos) e Cuidadosa (aliado passa sozinho) ----------
    prep("f.classes=[{c:'feiticeiro',n:5}];f.attr.car=18;f.magias=[{nome:'Bola de Fogo',nv:3,prep:true,cls:'feiticeiro'}]")
    limpa('tO');E(P,"COMBATE.meta=new Set(['potencializada','cuidadosa'])")
    r=lancar('Bola de Fogo',['tO'])
    ok('Metamagia: Bola de Fogo conjurada com Potencializada e Cuidadosa',not r,r)
    sv=E(P,"JSON.stringify((salvaguardasPedidas().filter(x=>x.dados.nome==='Bola de Fogo').slice(-1)[0]||{}).dados||null)");sv=json.loads(sv) if sv!='null' else None
    ok('Potencializada: o pedido de salvaguarda leva quantos dados rolar de novo (CAR = 4)',bool(sv) and (sv.get('dano') or {}).get('rr')==4,sv)
    ok('Cuidadosa: o aliado (Bran) fica fora da salvaguarda; o orc entra',bool(sv) and 'tB' not in sv.get('alvos',[]) and 'tO' in sv.get('alvos',[]),sv and sv.get('alvos'))
    ok('Metamagia: gastou 2 Pontos de Feitiçaria',E(P,"+(minhaFicha().res||{}).pontos")==2,E(P,"JSON.stringify(minhaFicha().res)"))
    if sv:
        hp0=E(G,"MAPA.toks.get('tO').dados.hp");falha('tO');W(600)
        # a jogadora rola o dano da salvaguarda (quem não respondeu conta como falha: o 2º clique confirma)
        E(P,"(async()=>{const o=salvaguardasPedidas().filter(x=>x.dados.nome==='Bola de Fogo').slice(-1)[0];const r=o&&respostasDaSalvaguarda(o.id).find(x=>x.dados.tok==='tO');if(r)r.dados.ok=false;const b=document.createElement('button');b.dataset.v=o.id;await act.svdano(b);if(!b.disabled)await act.svdano(b)})()");W(1500)
        ok('Potencializada: o orc que falha leva o dano todo (8d6, com os baixos rolados de novo)',8<=hp0-E(G,"MAPA.toks.get('tO').dados.hp")<=48,(hp0,E(G,"MAPA.toks.get('tO').dados.hp")))
    # ---------- Explosão Elemental (monge dos Elementos de 2024, 6º) ----------
    prep("f.classes=[{c:'monge',n:6,sk:'elementos'}];f.attr.sab=16")
    E(P,"marcaAlvos(['tO','tG','tB'])");E(P,"act.explosaoel({dataset:{t:'fogo'}})");W(900)
    sv=E(P,"JSON.stringify((salvaguardasPedidas().filter(x=>x.dados.nome==='Explosão Elemental').slice(-1)[0]||{}).dados||null)");sv=json.loads(sv)
    ok('Explosão Elemental: pede DES aos inimigos marcados, não ao aliado',bool(sv) and sorted(sv['alvos'])==['tG','tO'] and sv['at']=='des',sv)
    ok('Explosão Elemental: 3d8 de fogo, metade se passar, e gasta 2 Focos',bool(sv) and sv['dano']['expr']=='3d8' and sv['dano'].get('metade') and E(P,"+(minhaFicha().res||{}).foco")==2,(sv,E(P,"JSON.stringify(minhaFicha().res)")))
    if sv:
        hp0=E(G,"MAPA.toks.get('tO').dados.hp")
        E(P,"(async()=>{const o=salvaguardasPedidas().filter(x=>x.dados.nome==='Explosão Elemental').slice(-1)[0];const b=document.createElement('button');b.dataset.v=o.id;await act.svdano(b);if(!b.disabled)await act.svdano(b)})()");W(1500)
        ok('Explosão Elemental: o dano chega ao orc (quem não respondeu conta como falha)',3<=hp0-E(G,"MAPA.toks.get('tO').dados.hp")<=24,(hp0,E(G,"MAPA.toks.get('tO').dados.hp")))
    # ---------- Galhos da Árvore (bárbaro da Árvore do Mundo de 2024, 6º) ----------
    prep("f.classes=[{c:'barbaro',n:6,sk:'arvore'}];f.dmgX={furia:1};f.attr.for=18")
    limpa('tG');E(P,"marcaAlvos(['tG'])")
    E(P,"act.galhos()");W(700)
    if P.locator('#rcm [data-a],.modal [data-a=acaook]').count() and E(P,"!!document.querySelector('[data-a=acaook]')"): P.locator('[data-a=acaook]').first.click();W(700)
    r=falha('tG');ok('Galhos da Árvore: pede FOR ao goblin a 9 m',r and not str(r).startswith('sem'),r);W(900)
    e=efs(G,'tG');ok('Galhos da Árvore: quem falha fica com deslocamento 0',any(x.get('n')=='Galhos da Árvore' and x.get('vel0') for x in e),e)
    ok('Galhos da Árvore: e é puxado para perto',E(G,"MAPA.toks.get('tG').x")<735,E(G,"MAPA.toks.get('tG').x"))
    # ---------- Vingador Implacável (paladino da Vingança, 7º): ataque de oportunidade que acerta ----------
    mv=lambda g,t,dx,dy:(E(g,f"(()=>{{const t=MAPA.toks.get('{t}');MAPA.drag={{id:'{t}',x0:t.x,y0:t.y,moved:true}};t.x+={dx};t.y+={dy};mapaArrastaFim(false)}})()"),W(400))
    prep("f.classes=[{c:'paladino',n:7,sk:'vinganca'}];f.attr.for=20")
    E(G,"(t=>{t.x=385;t.y=315;gravaMovimento(t)})(MAPA.toks.get('tO'))");E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:5,cond:[],efs:undefined})");W(600)
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:undefined})");E(P,"fechaJanela()");W(300)
    while P.locator('#reaRoot .reanao').count(): P.locator('#reaRoot .reanao').first.click();W(400)
    # o resto da conferência joga sem oportunidade (cfg opo:false); aqui ela volta a valer
    cfg=E(G,"JSON.stringify((OBJETOS_DA_MESA.m.get('cfg-S')||{}).dados||{})");E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{...%s,opo:true}})"%cfg);W(700)
    # o orc só provoca ao se mover na vez dele: o mestre passa a vez até o orc
    for _ in range(3):
        if E(G,"ehAVezDoToken(MAPA.toks.get('tO'))"): break
        A_(G,'inipasso',v='1');W(700)
    E(P,"fechaJanela()");W(200)
    mv(G,'tO',70*3,0)
    espera(lambda:P.locator('#reaRoot [data-a=oaatk]').count())  # o pedido demora com a máquina ocupada
    tem=P.locator('#reaRoot [data-a=oaatk]').count()
    ok('Vingador: a paladina recebe o ataque de oportunidade',tem>=1,P.locator('#reaRoot').inner_text()[:200])
    if tem:
        acertou=False
        for _ in range(4):  # CA 5: só não acerta com 1 natural
            P.locator('#reaRoot [data-a=oaatk]').first.click()
            # com a máquina ocupada (testes em paralelo) o aviso demora: espera até 5 s
            if espera(lambda:'Vingador Implacável' in E(P,"document.body.innerText")): acertou=True;break
            # errou: fecha a janela "Quer usar algo?", que segura o ataque, e o orc volta e provoca de novo, com o movimento do turno zerado
            E(P,"fechaJanela()");E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:undefined})");W(400)
            E(G,"(t=>{t.x=385;t.y=315;gravaMovimento(t);gravaEconomia(t,{mv:0})})(MAPA.toks.get('tO'))");W(400);mv(G,'tO',70*3,0)
            if not espera(lambda:P.locator('#reaRoot [data-a=oaatk]').count()): break
        ok('Vingador: ao acertar avisa que pode andar metade do deslocamento',acertou,E(P,"document.body.innerText.slice(-300)"))
        espera(lambda:any(x.get('n')=='Vingador Implacável' for x in efs(G,'tO')));e=efs(G,'tO');ok('Vingador (2024): o orc atingido fica com deslocamento 0',any(x.get('n')=='Vingador Implacável' and x.get('vel0') for x in e),e)
    # ---------- poções com efeito, bebidas na mesa ----------
    prep("f.classes=[{c:'guerreiro',n:5}];f.itens=[{k:'m_p_velocidade',n:'Poção de Velocidade',q:1},{k:'m_p_heroismo',n:'Poção de Heroísmo',q:1},{k:'m_p_resist',n:'Poção de Resistência',q:2}]")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined})");W(1500)
    espera(lambda:E(G,"infoDoToken(MAPA.toks.get('tA')).ca")==E(P,"calcula(minhaFicha()).ca"))  # a ficha nova demora a chegar ao mestre
    ca0=E(G,"infoDoToken(MAPA.toks.get('tA')).ca");v0=E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")
    i=lambda n:E(P,"minhaFicha().itens.findIndex(x=>x.n===%r)"%n)
    E(P,"act.itusar({dataset:{v:'%d'}})"%i('Poção de Velocidade'));W(1200)
    espera(lambda:E(G,"infoDoToken(MAPA.toks.get('tA')).ca")==ca0+2)
    ok('Poção de Velocidade: o mestre vê +2 de CA e o deslocamento dobrado',E(G,"infoDoToken(MAPA.toks.get('tA')).ca")==ca0+2 and E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")==2*v0,(ca0,E(G,"infoDoToken(MAPA.toks.get('tA')).ca"),v0,E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")))
    ok('Poção de Velocidade: sai do inventário',i('Poção de Velocidade')==-1)
    E(P,"act.itusar({dataset:{v:'%d'}})"%i('Poção de Heroísmo'));W(1200)
    ok('Poção de Heroísmo: 10 PV temporários e o bônus no token',E(P,"minhaFicha().pv.temp")==10 and any(x.get('n')=='Poção de Heroísmo' for x in efs(G,'tA')),(E(P,"minhaFicha().pv.temp"),efs(G,'tA')))
    E(P,"mudaFicha(f=>{f.pv.temp=0})");W(300)
    E(P,"act.itusar({dataset:{v:'%d'}})"%i('Poção de Resistência'));W(500)
    ok('Poção de Resistência: pergunta o tipo',P.locator('#modalroot [data-a=itusar][data-t=fogo]').count()==1)
    P.locator('#modalroot [data-a=itusar][data-t=fogo]').click();W(1200)
    ok('Poção de Resistência: gasta uma das duas',E(P,"minhaFicha().itens.find(x=>x.n==='Poção de Resistência').q")==1)
    pv0=PV();E(G,"danoAplica('tA',20,'fogo','Sopro',false,true,false,null)");W(400);espera(lambda:PV()<pv0)
    ok('Poção de Resistência: o fogo do mestre chega pela metade',pv0-PV()==10,(pv0,PV()))
    # ---------- itens com poder: Botas da Velocidade ----------
    prep("f.classes=[{c:'guerreiro',n:5}];f.itens=[{k:'m_botas_velocidade',n:'Botas da Velocidade',q:1,eq:1,sint:1},{k:'m_p_velocidade',n:'Poção de Velocidade',q:1}]")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:[],efs:undefined})");E(P,"gravaEconomia(MAPA.toks.get('tA'),{bo:undefined,ac:undefined})");W(1500)
    v0=E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")
    E(P,"usaPoder('bvel')");W(700)
    if E(P,"!!document.querySelector('#modalroot [data-a=acaook],#modalroot .btn.pri')"): P.locator('#modalroot .btn.pri').first.click();W(700)
    espera(lambda:E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")==2*v0)
    ok('Botas da Velocidade: o mestre vê o deslocamento dobrado',E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")==2*v0,(v0,E(G,"deslocamentoDe(MAPA.toks.get('tA')).v"),efs(G,'tA'),M2(P)[:150] if 'M2' in dir() else ''))
    ok('Botas da Velocidade: gasta o uso do dia',E(P,"+(minhaFicha().res||{}).ip_bvel")==1,E(P,"JSON.stringify(minhaFicha().res)"))
    E(P,"act.itusar({dataset:{v:'%d'}})"%E(P,"minhaFicha().itens.findIndex(x=>x.n==='Poção de Velocidade')"));W(1500)
    ok('Botas + Poção de Velocidade: dobrar duas vezes não quadruplica',E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")==2*v0,(v0,E(G,"deslocamentoDe(MAPA.toks.get('tA')).v")))
    print('erros',errs);print(F);sys.exit(1 if F[1] else 0)
