"""Espaços de magia ajustados à mão: pôr e tirar espaços por círculo e no pacto, sem passar de zero, somando com a classe ao subir de nível. Uso: python testes/espacos_ajustados.py"""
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


    ficha=lambda js:(E(P,"mudaFicha(f=>{%s})"%js),W(150))
    muda=lambda k,v:(E(P,"act.ajespmuda({dataset:{k:'%s',v:'%s'}})"%(k,v)),W(150))
    S=lambda:json.loads(E(P,"JSON.stringify(calcula(fichaAberta()).slots)"))
    ficha("f.classes=[{c:'mago',n:3,sk:''}];f.slots={};delete f.ajEsp;f.pactUsed=0")
    ok('mago 3: 4 espaços de 1º e 2 de 2º',S()==[4,2],S())
    html=E(P,"espacosDeMagiaHTML(fichaAberta(),calcula(fichaAberta()))")
    ok('o cartão de espaços tem o botão Ajustar','data-a="ajesp"' in html)
    E(P,"act.ajesp()");W(300)
    ok('a janela de ajuste abre com os 9 círculos',E(P,"document.querySelectorAll('[data-a=ajespmuda][data-v=\"1\"]').length")==9)
    muda(1,1)
    ok('+1 no 1º círculo: 5 espaços',S()==[5,2],S())
    ok('a janela mostra o total novo e o ajuste','classe 4 · +1' in E(P,"document.querySelector('.modal,dialog,[role=dialog]')?.textContent||document.body.textContent"))
    muda(3,1)
    ok('dá para pôr espaço num círculo que a classe ainda não dá (3º)',S()==[5,2,1],S())
    muda(2,-1);muda(2,-1);muda(2,-1)
    ok('tirar espaços para em zero',S()==[5,0,1] and E(P,"fichaAberta().ajEsp[2]")==-2,[S(),E(P,"JSON.stringify(fichaAberta().ajEsp)")])
    ok('círculo zerado não desenha linha','2º círculo' not in E(P,"espacosDeMagiaHTML(fichaAberta(),calcula(fichaAberta()))"))
    ficha("f.slots={1:5}")
    muda(1,-1)
    ok('tirar espaço gasto: o gasto acompanha o total',E(P,"fichaAberta().slots[1]")==4,E(P,"fichaAberta().slots[1]"))
    ficha("f.classes=[{c:'mago',n:5,sk:''}]")
    ok('ao subir de nível, a classe continua somando (mago 5 = 4/3/2, com ajuste 4/1/3)',S()==[4,1,3],S())
    E(P,"act.ajespzera()");W(200)
    ok('Voltar ao normal tira todo ajuste',S()==[4,3,2] and not E(P,"!!fichaAberta().ajEsp"),S())
    ficha("f.classes=[{c:'bruxo',n:2,sk:''}];f.inv=[]")
    muda('p',1)
    ok('pacto: +1 espaço (bruxo 2 = 3)',E(P,"calcula(fichaAberta()).pact.q")==3,E(P,"calcula(fichaAberta()).pact.q"))
    ficha("f.classes=[{c:'guerreiro',n:5,sk:''}];f.ajEsp={1:2}")
    ok('quem não conjura também pode ganhar espaços (dádiva do mestre)',S()==[2] and 'data-a="slot"' in E(P,"espacosDeMagiaHTML(fichaAberta(),calcula(fichaAberta()))"),S())
    ficha("delete f.ajEsp")
    ok('guerreiro sem ajuste não mostra o cartão',E(P,"espacosDeMagiaHTML(fichaAberta(),calcula(fichaAberta()))")=='')
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
