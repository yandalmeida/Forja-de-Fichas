"""Magias mais usadas numa mesa simulada (mestre e jogadora em dois navegadores): o que cada uma faz sozinha. Uso: python testes/magias_mesa.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    def lancar(nome, alvos):
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:385,y:315})");W(200)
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
    # Bênção: aliados marcados (aqui, ela mesma) somam 1d4 em ataques e salvaguardas
    r=lancar('Bênção',['tA']);ok('Bênção: conjura',not r,r)
    e=efs(P,'tA');ok('Bênção: efeito com +1d4 em ataques e salvaguardas',any(x.get('n')=='Bênção' and x.get('da')=='1d4' and x.get('ds')=='1d4' for x in e),e)
    # Velocidade: +2 na CA e deslocamento dobrado
    r=lancar('Velocidade',['tA']);ok('Velocidade: conjura',not r,r)
    e=efs(P,'tA');ok('Velocidade: +2 na CA e deslocamento dobrado',any(x.get('n')=='Velocidade' and x.get('ca')==2 and x.get('vel')==2 for x in e),e)
    ok('Velocidade: a Bênção caiu (só uma concentração)',not any(x.get('n')=='Bênção' for x in efs(P,'tA')),efs(P,'tA'))
    # Lentidão no orc: salvaguarda de SAB; na falha, −2 na CA e metade do deslocamento, repete no fim do turno
    limpa('tO');r=lancar('Lentidão',['tO']);ok('Lentidão: conjura',not r,r)
    sid=falha('tO');e=efs(G,'tO');ok('Lentidão: quem falha fica com −2 na CA e metade do deslocamento',any(x.get('n')=='Lentidão' and x.get('ca')==-2 and x.get('vel')==0.5 for x in e),(sid,e))
    # Padrão Hipnótico: enfeitiçado e incapacitado
    limpa('tO');r=lancar('Padrão Hipnótico',['tO']);ok('Padrão Hipnótico: conjura',not r,r)
    sid=falha('tO');c=E(G,"condicoesDe(MAPA.toks.get('tO'))");ok('Padrão Hipnótico: enfeitiçado e incapacitado',{'enfeiticado','incapacitado'}<=set(c),(sid,c))
    # Medo: amedrontado
    limpa('tO');r=lancar('Medo',['tO']);sid=falha('tO');c=E(G,"condicoesDe(MAPA.toks.get('tO'))");ok('Medo: amedrontado',not r and 'amedrontado' in c,(r,sid,c))
    # Banimento: incapacitado (e some do mapa para o mestre decidir)
    limpa('tO');r=lancar('Banimento',['tO']);sid=falha('tO');c=E(G,"condicoesDe(MAPA.toks.get('tO'))");ok('Banimento: incapacitado',not r and 'incapacitado' in c,(r,sid,c))
    # Polimorfia: aviso para usar a ficha da fera
    limpa('tO');r=lancar('Polimorfia',['tO']);sid=falha('tO');e=efs(G,'tO');ok('Polimorfia: marca o alvo como transformado',not r and any(x.get('n')=='Polimorfia' for x in e),(r,sid,e))
    # Auxílio no goblin: +5 máximo e atuais
    limpa('tO');E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{hp:50,max:60})");W(300);r=lancar('Auxílio',['tG']);W(600)
    ok('Auxílio: +5 PV máximos e atuais na criatura',not r and E(G,"MAPA.toks.get('tG').dados.max")==65 and E(G,"MAPA.toks.get('tG').dados.hp")==55,(r,E(G,"MAPA.toks.get('tG').dados")))
    # Escudo da Fé: +2 na CA de quem recebe
    r=lancar('Escudo da Fé',['tA']);e=efs(P,'tA');ok('Escudo da Fé: +2 na CA',not r and any(x.get('n')=='Escudo da Fé' and x.get('ca')==2 for x in e),(r,e))
    # Imobilizar Monstro: paralisado, repete a salvaguarda
    limpa('tO');r=lancar('Imobilizar Monstro',['tO']);sid=falha('tO');c=E(G,"condicoesDe(MAPA.toks.get('tO'))");e=efs(G,'tO')
    ok('Imobilizar Monstro: paralisado e repete a salvaguarda',not r and 'paralisado' in c and any(x.get('rep') for x in e),(r,sid,c,e))
    # Sono (2024): incapacitado na falha
    limpa('tO');r=lancar('Sono',['tO']);sid=falha('tO');c=E(G,"condicoesDe(MAPA.toks.get('tO'))");ok('Sono: incapacitado',not r and 'incapacitado' in c,(r,sid,c))
    # Fogo das Fadas: quem falha dá vantagem nos ataques contra ele
    limpa('tO');r=lancar('Fogo das Fadas',['tO']);sid=falha('tO');e=efs(G,'tO');ok('Fogo das Fadas: ataques contra o alvo com vantagem',not r and any(x.get('n')=='Fogo das Fadas' and x.get('ac')==1 for x in e),(r,sid,e))
    # Raio Guiador: com CA 1 o raio acerta e o próximo ataque contra o alvo tem vantagem
    limpa('tO');E(G,"(()=>{const t=MAPA.toks.get('tO');salvaDadosDoToken(t,{ca:1,mon:{...t.dados.mon,ca:'1'}})})()");W(400)
    for tentativa in range(3):  # um 1 natural erra mesmo com CA 1: tenta de novo
        r=lancar('Raio Guiador',['tO'])
        for _ in range(15):  # o efeito vai do aparelho da jogadora para o do mestre
            W(200);e=efs(G,'tO')
            if e: break
        if e: break
    ok('Raio Guiador: acerto deixa vantagem para o próximo ataque',not r and any(x.get('n')=='Raio Guiador' and x.get('ac')==1 for x in e),(r,e,M2(P)[:200]))
    # Arma Espiritual: em 2024 é concentração; em 2014 não, mas também pode atacar de novo com a ação bônus
    limpa('tO');r=lancar('Arma Espiritual',['tO']);E(P,"desenhaFicha&&abaDaFicha&&0");W(300)
    ok('Arma Espiritual (2024): concentra e oferece usar de novo',not r and E(P,"fichaAberta().conc")=='Arma Espiritual' and E(P,"!!magiaDeNovoDe(fichaAberta())"),(r,E(P,"fichaAberta().conc")))
    E(P,"mudaFicha(f=>{f.sis='2014';f.conc=''})");W(300);r=lancar('Arma Espiritual',['tO'])
    ok('Arma Espiritual (2014): sem concentração, fica ativa e oferece usar de novo',not r and not E(P,"fichaAberta().conc") and E(P,"fichaAberta().magiaAtiva")=='Arma Espiritual' and E(P,"(magiaDeNovoDe(fichaAberta())||{}).acao")=='bo',(r,E(P,"[fichaAberta().conc,fichaAberta().magiaAtiva]")))
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{bo:undefined})");W(200);E(P,"act.magiadenovo()");W(400)
    ok('Arma Espiritual (2014): usar de novo gasta a ação bônus',E(P,"!!economiaDe(MAPA.toks.get('tA')).bo"),E(P,"JSON.stringify(economiaDe(MAPA.toks.get('tA')))"))
    E(P,"act.fimmagiaativa()");W(200);ok('Arma Espiritual (2014): encerrar tira a magia ativa',not E(P,"fichaAberta().magiaAtiva"))
    E(P,"mudaFicha(f=>{f.sis='2024'})");W(300)
    # Esfera Flamejante: a esfera vira uma área que se move; levar a esfera até o orc pede a salvaguarda dele
    limpa('tO');E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela();marcaAlvos([])")
    E(P,"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='Esfera Flamejante'))");W(250);P.locator('[data-a=docast][data-k=slot]').first.click();W(600)
    E(P,"posicionaArea({x:1000,y:700})");W(200);P.locator('[data-a=aoeok]').first.click();W(900)
    za=E(P,"([...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='area'&&/esfera/i.test(o.dados.n||''))||{}).id")
    ok('Esfera Flamejante: vira uma área no mapa',bool(za),E(P,"JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.dados.n))"))
    if za:
        n0=E(P,"salvaguardasPedidas().length");A_(P,'zonamove',v=za);E(P,"posicionaArea({x:385,y:315})");W(200);P.locator('[data-a=aoeok]').first.click()
        pedido=None
        for _ in range(15):
            W(200);pedido=E(P,"(salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('tO')).slice(-1)[0]||{}).id")
            if pedido: break
        ok('Esfera Flamejante: levar a esfera até o orc pede a salvaguarda dele',bool(pedido),E(P,"JSON.stringify(salvaguardasPedidas().map(x=>x.dados.alvos))"))
    # Escuridão: a área tapa a visão de quem está dentro
    limpa('tO');E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false,luz:true}})");W(400);r=lancar('Escuridão',['tO'])
    ok('Escuridão: vira uma área no mapa',not r and E(P,"[...OBJETOS_DA_MESA.m.values()].some(o=>o.tipo==='area'&&/escurid/i.test(o.dados.n||''))"),r)
    ok('Escuridão: a jogadora deixa de ver o orc lá dentro',E(P,"motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tO'))")!='',E(P,"motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tO'))"))
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");E(P,"apagaObjetos(...[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(500)
    # Convocar Relâmpagos: o raio pede a salvaguarda de quem está no ponto escolhido, e dá para chamar outro raio depois
    limpa('tO');r=lancar('Convocar Relâmpagos',['tO']);sid=falha('tO')
    ok('Convocar Relâmpagos: pede a salvaguarda de quem está no raio',not r and bool(sid) and not str(sid).startswith('sem'),(r,sid))
    ok('Convocar Relâmpagos: oferece chamar outro raio (ação)',(E(P,"(magiaDeNovoDe(fichaAberta())||{}).acao") or '')=='ac',E(P,"JSON.stringify(magiaDeNovoDe(fichaAberta()))"))
    # Rajada Mística com Bruxaria: o dano do raio já vem com o 1d6 necrótico
    limpa('tO');E(P,"window.__depois=null;const _r=rolaD20;rolaD20=function(l,b,x){if(x&&x.ataque)__depois=x.after;return _r.apply(this,arguments)}")
    E(P,"mudaFicha(f=>{f.conc='Bruxaria'})");W(200)
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela();marcaAlvos(['tO']);menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='Rajada Mística'))");W(250)
    bt=P.locator('[data-a=docast]');bt.first.click() if bt.count() else None;W(700)
    d=E(P,"__depois")
    ok('Rajada Mística com Bruxaria: o dano soma 1d6 necrótico',bool(d) and 'Bruxaria' in d.get('label','') and ['1d6','necrótico'] in d.get('partes',[]),d)
    # Presságio de um adivinho num teste rolado na ficha da jogadora
    E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:[{id:'pz',n:'Presságio (4)',pres:4,src:'tO',rest:1}]})");W(400)
    E(P,"act.chk({dataset:{v:'for'}})");W(500)
    tx=P.evaluate("()=>document.querySelector('#toast').innerHTML")
    ok('Presságio num teste de atributo: o d20 vira o valor e o efeito sai','o d20 vira 4' in tx and not any(x.get('pres') for x in efs(P,'tA')),tx[:300])
    # Restauração Menor no orc envenenado (token do mestre): o pedido chega ao mestre e a condição sai
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{efs:undefined,cond:['envenenado'],hp:60})");W(500)
    r=lancar('Restauração Menor',['tO'])
    c=[]
    for _ in range(10):
        W(300);c=E(G,"condicoesDe(MAPA.toks.get('tO'))")
        if 'envenenado' not in c: break
    ok('Restauração Menor: o orc deixa de estar envenenado',not r and 'envenenado' not in c,(r,c))
    # Poção de Velocidade bebida na mesa: efeito no token de quem bebe
    E(P,"mudaFicha(f=>{f.itens=[{k:'m_p_velocidade',n:'Poção de Velocidade',q:1}]});salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined})");W(400)
    E(P,"act.itusar({dataset:{v:'0'}})");W(700)
    e=efs(P,'tA');ok('Poção de Velocidade: +2 na CA e deslocamento dobrado no token',any(x.get('n')=='Poção de Velocidade' and x.get('ca')==2 and x.get('vel')==2 for x in e),e)
    # Lufada de Vento no orc: quem falha na FOR é empurrado 4,5 m
    limpa('tO');E(G,"(()=>{const t=MAPA.toks.get('tO');t.x=385;t.y=315;gravaMovimento(t)})()");W(400)
    r=lancar('Lufada de Vento',['tO']);sid=falha('tO');W(600);x=E(G,"MAPA.toks.get('tO').x")
    ok('Lufada de Vento: quem falha é empurrado 4,5 m',not r and x>=385+3*70-1,(r,sid,x))
    ok('Lufada de Vento: oferece soprar de novo (ação bônus)',(E(P,"(magiaDeNovoDe(fichaAberta())||{}).acao") or '')=='bo')
    # Aprimorar Atributo em si: escolhe Força e passa a ter vantagem nos testes de Força, não nas salvaguardas
    E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined})");W(300)
    E(P,"mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela();marcaAlvos(['tA'])");W(150)
    E(P,"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='Aprimorar Atributo'))");W(250)
    op=P.locator('#modalroot button',has_text='Força')
    if op.count(): op.first.click();W(300)
    bt=P.locator('[data-a=docast][data-k=slot]');r='' if bt.count() else 'sem botão de espaço'
    if bt.count(): bt.first.click();W(800)
    v=E(P,"JSON.stringify([vantagemNoTeste(MAPA.toks.get('tA'),'chk','for').v,vantagemNoTeste(MAPA.toks.get('tA'),'sv','for').v])")
    ok('Aprimorar Atributo: vantagem nos testes do atributo, não nas salvaguardas',not r and json.loads(v)[0] and not json.loads(v)[1],(r,v,M2(P)[:200],efs(P,'tA'),E(P,"fichaAberta().conc"),E(P,"document.querySelector('#toast').innerText")))
    # Passo Nebuloso: toque no mapa a até 9 m leva o token; longe demais não
    E(P,"mudaFicha(f=>{f.conc=''})");r=lancar('Passo Nebuloso',[]);W(400)
    ok('Passo Nebuloso: o mapa espera o toque',not r and E(P,"!!MAPA.tele"),(r,E(P,"MAPA.tele")))
    E(P,"teleporteNoToque({x:315+10*70,y:315})");W(300);longe=E(P,"!!MAPA.tele")
    E(P,"teleporteNoToque({x:315+5*70,y:315})");W(700)
    ok('Passo Nebuloso: longe demais pede outro ponto; perto teleporta',longe and E(G,"MAPA.toks.get('tA').x")==315+5*70,(longe,E(G,"MAPA.toks.get('tA').x")))
    E(P,"(()=>{const t=MAPA.toks.get('tA');t.x=315;t.y=315;gravaMovimento(t);MAPA.tele=null})()");W(400)
    # Animar Mortos (3º círculo): escolhe esqueletos e aparece um token com a ficha do SRD
    n0=E(G,'MAPA.toks.size');r=lancar('Animar Mortos',[]);W(300)
    bt=P.locator('#modalroot [data-a=animamortos][data-k=esqueleto]')
    if bt.count(): bt.first.click();W(1200)
    ok('Animar Mortos: um esqueleto com a ficha do SRD',not r and E(G,'MAPA.toks.size')==n0+1 and E(G,"[...MAPA.toks.values()].some(t=>(t.dados||{}).animDe&&t.dados.mon.nome==='Esqueleto')"),(r,n0,E(G,'MAPA.toks.size'),M2(P)[:150]))
    # Invocar Dragão: forma = tipo do sopro; o espírito tem Dilacerar e a Arma de Sopro com a CD das magias
    E(P,"mudaFicha(f=>{f.conc=''})");r=lancar('Invocar Dragão',[]);W(300)
    bt=P.locator('#modalroot [data-a=invforma][data-v=Fogo]')
    if bt.count(): bt.first.click();W(1500)
    d=E(P,"JSON.stringify(([...MAPA.toks.values()].find(t=>(t.dados||{}).invMag==='Invocar Dragão')||{dados:{}}).dados.mon||null)")
    m=json.loads(d) or {}
    ok('Invocar Dragão: Espírito Dracônico com Dilacerar e sopro de fogo',not r and m.get('ca')==19 and any(a.get('sv')=='des' and a.get('td')=='Fogo' for a in m.get('ac',[])),(r,{k:m.get(k) for k in ('nome','ca','pv')},M2(P)[:150]))
    # ---- magias que faltavam (20-mesa/061-magias-que-faltavam.js)
    # Braços de Hadar: quem falha fica sem reações até o começo do próprio turno
    E(P,"fechaJanela();apagaObjetos(salvaguardasPedidas().map(x=>x.id))");W(400)
    E(P,"mudaFicha(f=>{f.conc=''})");limpa('tO');E(G,"(()=>{const t=MAPA.toks.get('tO'),a=MAPA.toks.get('tA');t.x=a.x+70;t.y=a.y;gravaMovimento(t)})()");W(500)
    r=lancar('Braços de Hadar',['tO']);sid=falha('tO');e=efs(G,'tO')
    ok('Braços de Hadar: quem falha fica sem reações',not r and any(x.get('n')=='Braços de Hadar' and x.get('sr') for x in e),(r,sid,e))
    # Assassino Fantasmagórico: a falha na salvaguarda repetida causa o dano de novo
    limpa('tO');r=lancar('Assassino Fantasmagórico',['tO']);sid=falha('tO');e=[x for x in efs(G,'tO') if x.get('n')=='Assassino Fantasmagórico']
    ok('Assassino Fantasmagórico: desvantagem, repete SAB e guarda o dano repetido',not r and e and e[0].get('aa')==-1 and (e[0].get('rep') or {}).get('dn',{}).get('e')=='4d10',(r,sid,e))
    if e:
        E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60})");W(300)
        E(G,"danoNaFalhaRepetida(MAPA.toks.get('tO'),efeitosDoToken(MAPA.toks.get('tO')).find(x=>x.n==='Assassino Fantasmagórico'))");W(700)
        ok('Assassino Fantasmagórico: falhar de novo tira 4d10 psíquico',4<=60-E(G,"MAPA.toks.get('tO').dados.hp")<=40,E(G,"MAPA.toks.get('tO').dados.hp"))
    # Transferência de Vida: Lia sofre o dano necrótico e o goblin recupera o dobro
    E(P,"mudaFicha(f=>{f.conc='';f.pv.atual=calcula(f).pv})");E(G,"(()=>{const t=MAPA.toks.get('tG'),a=MAPA.toks.get('tA');t.x=a.x+140;t.y=a.y;gravaMovimento(t);salvaDadosDoToken(t,{hp:1,max:200,efs:undefined})})()");W(600)
    pv0=E(P,"fichaAberta().pv.atual");r=lancar('Transferência de Vida',['tG']);W(900)
    perdeu=pv0-E(P,"fichaAberta().pv.atual");ganhou=E(G,"MAPA.toks.get('tG').dados.hp")-1
    ok('Transferência de Vida: você sofre o dano e o alvo recupera o dobro',not r and perdeu>=4 and ganhou==2*perdeu,(r,pv0,perdeu,ganhou))
    # Globo de Invulnerabilidade: um ataque mágico contra quem está protegido nem é rolado
    E(P,"window.__barra=barreiraContraMagia;barreiraContraMagia=t=>t&&t.id==='tO'?'Globo de Invulnerabilidade':'';window.__rolou=0;const _r2=rolaD20;rolaD20=function(l,b,x){if(x&&x.ataque)__rolou++;return _r2.apply(this,arguments)}")
    limpa('tO');r=lancar('Raio Guiador',['tO']);W(300)
    ok('Globo de Invulnerabilidade: o ataque mágico não atinge quem está dentro',not r and E(P,"__rolou")==0,(r,E(P,"__rolou"),M2(P)[:150]))
    r=lancar('Raio Guiador',['tO','tG']);W(300)
    ok('Globo de Invulnerabilidade: com outro alvo, o ataque segue só contra ele',not r and E(P,"__rolou")==1 and E(P,"[...MAPA.alvos]")==['tG'],(r,E(P,"__rolou"),E(P,"[...MAPA.alvos]")))
    E(P,"barreiraContraMagia=__barra");W(200)
    P.screenshot(path=os.path.join(SAIDA,'magias_mesa.png'))
    ok('sem erros de pagina',not errs,errs)
    b.close()
print(F)
sys.exit(1 if F[1] else 0)
