"""Dano sem perguntar: o dano rolado com alvos já é aplicado; só pergunta quando o golpe corpo a corpo pode derrubar (não letal). Reações sem prazo. Uso: python testes/dano_automatico.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??0)')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    cx.route('**/*',lambda r:r.fulfill(body='{"v":""}',content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(s.evaluate('''()=>window.__ev(`exemplo();JSON.stringify(arrumaFicha(clone(Object.values(fichas)[0])))`)'''))
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'guerreiro','n':5,'sk':''}],sis='2024',especie='humano',itens=[],inv=[])
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tU','Goblin',315+70*8,315,tam=1,dados={'hp':30,'max':30,'ca':11,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))


    def espera(g, condicao, vezes=40):
        for _ in range(vezes):
            if E(g,condicao): return True
            W(200)
        return False
    HP="(MAPA.toks.get('tU').dados||{}).hp"
    hp0=E(G,HP)
    E(P,"MAPA.alvos=new Set(['tU']);rolaDanoNosAlvos({alvos:['tU'],expr:'5',tipo:'cortante',label:'Golpe de teste'})")
    espera(G,"%s===%d"%(HP,hp0-5))
    ok('o dano rolado vai direto para o alvo, sem clicar em Aplicar',E(G,HP)==hp0-5,[hp0,E(G,HP)])
    aviso=E(P,"document.querySelector('#toast').innerText")
    ok('o aviso mostra que o dano foi para o alvo','Aplicado em' in aviso or 'Dano enviado' in aviso,aviso[:200])
    ok('e não sobra botão de aplicar',not E(P,"!!document.querySelector('#toast [data-a=aplicadano]')"))
    # "Não letal" marcado antes de rolar: vale para o golpe corpo a corpo, sem perguntar depois
    hp1=E(G,HP)
    E(P,"COMBATE.nlProx=false;act.naoletalantes({setAttribute(){},textContent:''});rolaDanoNosAlvos({alvos:['tU'],expr:'1',tipo:'cortante',label:'Golpe leve',atq:{tU:{c:true}}})")
    espera(G,"%s===%d"%(HP,hp1-1))
    ok('golpe corpo a corpo com "Não letal" marcado antes: aplica e leva o não letal',E(G,HP)==hp1-1 and E(P,"MAPA.dnPend.nl")==1,[E(G,HP),E(P,"MAPA.dnPend.nl")])
    ok('a marca vale só para um dano',E(P,"COMBATE.nlProx")==False)
    hp1=E(G,HP)
    E(P,"rolaDanoNosAlvos({alvos:['tU'],expr:'2',tipo:'fogo',label:'Raio',atq:{tU:{c:false}}})")
    espera(G,"%s===%d"%(HP,hp1-2))
    ok('ataque à distância aplica sozinho',E(G,HP)==hp1-2,E(G,HP))
    # cura continua pelo botão
    ok('cura sem alvo marcado continua pelo botão',E(P,"(()=>{MAPA.dnPend={alvos:['tU'],v:3,cura:1,tipo:''};aplicaDanoSozinho();return !MAPA.dnPend.foi})()"))
    hp2=E(G,HP)
    E(P,"MAPA.dnPend={alvos:['tU'],v:3,cura:1,tipo:'',de:'Curar Ferimentos',marcados:1};mostraRolagem({label:'Curar',total:3,det:'',aplica:true})")
    espera(G,"%s===%d"%(HP,hp2+3))
    ok('cura com o alvo marcado antes de conjurar vai direto',E(G,HP)==hp2+3,[hp2,E(G,HP)])
    # pela magia de verdade: marcou a si mesmo e conjurou Curar Ferimentos
    E(P,"mudaFicha(f=>{f.classes=[{c:'clerigo',n:3,sk:''}];f.magias=[{nome:'Curar Ferimentos',nv:1,prep:true,cls:'clerigo'}];f.pv.atual=5;f.slots={}})");W(300)
    E(P,"MAPA.alvos=new Set(['tA']);conjuraMagia(0,'free',1)")
    espera(P,"minhaFicha().pv.atual>5")
    ok('Curar Ferimentos em quem estava marcado: a ficha já recebe a cura',E(P,"minhaFicha().pv.atual")>5,E(P,"minhaFicha().pv.atual"))
    # reações sem prazo
    ok('reação pedida a outro aparelho não tem prazo',E(P,"TEMPO_DO_PEDIDO===Infinity"))
    E(P,"window.__r=null;void reacaoEscolhe('Teste','Quer usar?',[{n:'Algo',d:'faz algo'}],null).then(k=>window.__r=k)");W(600)
    ok('a janela de reação não some sozinha',E(P,"window.__r===null && !!document.querySelector('[data-a=revai]')"))
    E(P,"document.querySelector('[data-a=revai][data-v=\"-1\"]').click()");W(300)
    ok('fecha quando a pessoa responde',E(P,"window.__r")==-1)
    # cura de monstro em alvo marcado vai direto (mestre)
    E(G,"(()=>{const t=MAPA.toks.get('tU');t.dados.hp=1;MAPA.alvos=new Set(['tU']);rolaMagiaDoMonstro({token:t,x:{n:'Curar Ferimentos',lv:1},nome:'Goblin',lab:'magia',tipo:'',dm:'5',alvos:['tU'],kind:'CURA'})})()")
    espera(G,HP+">1")
    ok('cura do monstro no alvo marcado vai direto',E(G,HP)==6,[E(G,HP),E(G,"JSON.stringify(MAPA.dnPend)")])
    E(G,"MAPA.alvos=new Set()")
    # o mestre segue por um jogador que está esperando uma reação
    uP=E(P,"usuarioLogado.id")
    E(P,"window.__pulou=0;REACOES_PEDIDAS.ped.set('x1',{id:'x1',m:new Map([['tU',1]]),ini:Date.now(),ate:Infinity,esp:'Teste',fim:()=>{window.__pulou=1;REACOES_PEDIDAS.ped.delete('x1')}})")
    E(G,"ouveReacoesPedidas({k:'espm',id:'x1',esp:'Ataque de teste',nomes:'Goblin',u:usuarioLogado.id,de:'%s'})"%uP);W(400)
    painel=E(G,"pendenteHTML()")
    ok('o painel do mestre mostra a reação que o jogador espera, com "Seguir sem esperar"','data-a="rppula"' in painel and 'Ataque de teste' in painel,painel[:300])
    E(G,"act.rppula({dataset:{v:'x1'}})")
    espera(P,"window.__pulou===1")
    ok('o mestre seguiu: o jogador para de esperar',E(P,"window.__pulou")==1 and 'rppula' not in E(G,"pendenteHTML()"))
    # lembrete para quem está demorando
    E(P,"document.body.insertAdjacentHTML('beforeend','<div id=rpm></div>');lembraDaReacaoParada({chegou:Date.now()-5000})")
    ok('antes de um minuto, sem lembrete',not E(P,"!!document.querySelector('#rplembra')"))
    E(P,"lembraDaReacaoParada({chegou:Date.now()-61000})")
    ok('depois de um minuto, aparece o lembrete na caixa da reação',E(P,"!!document.querySelector('#rplembra')"))
    E(P,"document.querySelector('#rpm').remove()")
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
