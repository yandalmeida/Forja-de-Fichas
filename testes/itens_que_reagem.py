"""Itens que só gastavam o uso: Lâmina da Sorte refaz a salvaguarda, Cajado do Enxame de Insetos põe a nuvem no mapa, Desejo guardado conjura. Uso: python testes/itens_que_reagem.py"""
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


    def ganha(k):
        E(P,"mudaFicha(f=>{f.itens=[];f.armas=[];f.magias=[];f.res={};ganhaItemDoCatalogo(f,'m_%s');(f.armas||[]).concat(f.itens||[]).forEach(x=>{x.sint=true;x.eq=true;x.ativa=true})})"%k);W(300)
    pid=lambda n:E(P,"(poderesDosItens(fichaAberta()).find(o=>o.p.n==='%s')||{p:{}}).p.id"%n)
    # Lâmina da Sorte
    ganha('esp_sorte')
    OP="JSON.stringify(salvaguardaOpcoes(fichaAberta(),calcula(fichaAberta()),'des',{tot:5,cd:15,n:3,b:2},new Set()))"
    op=E(P,OP)
    ok('Lâmina da Sorte: salvaguarda que falhou ganha "rola de novo"','Lâmina da Sorte' in op and '"de_novo":1' in op,op[:300])
    E(P,"mudaFicha(f=>{f.res['ip_%s']=1})"%pid('Sorte: rolar de novo'));W(200)
    ok('usada no dia, a opção some','Lâmina da Sorte' not in E(P,OP))
    ok('o Desejo guardado conjura a magia Desejo',E(P,"JSON.stringify(poderesDosItens(fichaAberta()).find(o=>o.p.n==='Desejo').p)").find('"ef":"magia"')>=0)
    # Cajado do Enxame de Insetos
    ganha('cajado_insetos')
    nuvem=pid('Nuvem de insetos')
    E(P,"usaPoder('%s')"%nuvem);W(1500)
    E(P,"document.querySelectorAll('[data-a]').forEach(b=>{if(/^(ok|sim|confirma)/i.test(b.dataset.a))b.click()})");W(500)
    area=E(P,"JSON.stringify([...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='area'&&o.dados.n==='Nuvem de insetos'))")
    ok('a nuvem aparece no mapa, em volta do token',area and '"f":"circ"' in area,area)
    if area:
        d=json.loads(area)['dados']
        ok('a nuvem tem 9 m de raio e dura 10 minutos (100 rodadas)',abs((d['b']['x']-d['a']['x'])-70*6)<2 and d['z']['rest']==100,[d['b']['x']-d['a']['x'],d['z']['rest']])
    ok('gastou 1 carga do cajado',E(P,"poderesDosItens(fichaAberta()).find(o=>o.p.n==='Nuvem de insetos').x.cg")==9,E(P,"poderesDosItens(fichaAberta()).find(o=>o.p.n==='Nuvem de insetos').x.cg"))
    E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:true,amb:'claro'}})");W(500)
    ok('de dentro da nuvem, não se enxerga o alvo (névoa)',E(P,"motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tU'))")=='névoa',E(P,"motivoDeNaoVer(MAPA.toks.get('tA'),MAPA.toks.get('tU'))"))
    # Máscara do Dragão: resistência lendária 1× por dia
    ganha('td_mascara_vermelha')
    op=E(P,OP)
    ok('Máscara do Dragão: salvaguarda que falhou pode virar sucesso (resistência lendária)','Resistência lendária' in op and '"passa":1' in op,op[:300])
    E(P,"mudaFicha(f=>{f.res['ip_%s']=1})"%pid('Resistência lendária'));W(200)
    ok('gasta no dia, some','Resistência lendária' not in E(P,OP))
    # CA que estava só no texto
    E(P,"mudaFicha(f=>{f.defArm=null;f.defEsc=null;(f.defesa||[]).forEach(d=>d.eq=false)})");W(200)
    ca0=E(P,"(()=>{const f=fichaAberta();f.itens=[];f.armas=[];return calcula(f).ca})()")
    ganha('ca_bracadeiras_asmodeus')
    ca1=E(P,"calcula(fichaAberta()).ca")
    ok('Braçadeiras de Asmodeus: +2 na CA sem armadura',ca1-ca0==2,[ca0,ca1])
    ganha('ca_torre_ferro')
    ca2=E(P,"calcula(fichaAberta()).ca")
    ok('Torre de Ferro Forjado empunhada: +2 na CA',ca2-ca0==2,[ca0,ca2,E(P,"JSON.stringify(fichaAberta().armas.map(a=>[a.nome,a.fx,a.ativa]))")])
    # Amuleto de Engrenagens: o próximo ataque tira 10 no d20
    E(G,"gravaObjeto({id:'din-S',tipo:'din',dados:{on:false}})");W(300)
    ganha('x_amuleto_relogio')
    E(P,"usaPoder('%s')"%pid('O d20 do ataque vira 10'));W(1200)
    ok('Amuleto de Engrenagens: o token fica marcado com o d20 = 10',E(P,"(pressagioDoToken(MAPA.toks.get('tA'))||{}).pres")==10,E(P,"JSON.stringify(efeitosDoToken(MAPA.toks.get('tA')))")[:300])
    nat=E(P,"(()=>{const r=rolaDados20('teste',5,{ataque:true,src:'tA'});return r.dadoNoModo(r.modo)})()")
    ok('o ataque seguinte tira 10 no d20',nat==10,nat)
    ok('e a marca some depois do ataque',E(P,"!pressagioDoToken(MAPA.toks.get('tA'))"))
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
