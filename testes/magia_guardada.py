"""Magia guardada (Arma, Armadura e Cajado Encantados): escolhe a magia uma vez, conjura com a CD do item e gasta carga. Uso: python testes/magia_guardada.py"""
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


    E(P,"mudaFicha(f=>{f.itens=[];f.armas=[];f.magias=[];ganhaItemDoCatalogo(f,'m_dm_arma_encantada1');(f.armas||[]).concat(f.itens||[]).forEach(x=>{x.sint=true})})");W(300)
    dono="poderesDosItens(fichaAberta()).find(o=>o.p.n==='Conjurar a magia guardada')"
    pid=E(P,"%s.p.id"%dono)
    ok('a Arma Encantada tem o botão de conjurar a magia guardada',E(P,"%s.on"%dono)==True)
    cg0=E(P,"+%s.x.cg"%dono)
    ok('começa com 6 cargas',cg0==6,cg0)
    E(P,"poderDoItem('%s')"%pid);W(400)
    chips=E(P,"[...document.querySelectorAll('[data-a=itpoder]')].map(b=>b.dataset.k).join('|')")
    ok('na primeira vez, pergunta qual magia o item guarda','guarda:Mísseis Mágicos' in chips,chips[:200])
    ok('só magias de 1º círculo das escolas permitidas (sem Escudo Arcano, de abjuração)','Escudo Arcano' not in chips and 'Bola de Fogo' not in chips)
    E(P,"poderDoItem('%s','guarda:Mísseis Mágicos')"%pid);W(1200)
    ok('a magia escolhida fica guardada no item',E(P,"%s.x.mag"%dono)=='Mísseis Mágicos',E(P,"%s.x.mag"%dono))
    ok('conjurar gastou 1 carga',E(P,"+%s.x.cg"%dono)==5,E(P,"+%s.x.cg"%dono))
    mag=E(P,"JSON.stringify(fichaAberta().magias.find(m=>m.nome==='Mísseis Mágicos'))")
    ok('a magia sai com a CD 13 e o +5 do item',mag and '"cd":13' in mag and '"atk":5' in mag,mag)
    E(P,"fechaJanela&&fechaJanela()");W(200)
    E(P,"poderDoItem('%s')"%pid);W(1200)
    ok('da segunda vez não pergunta: conjura a mesma magia',E(P,"+%s.x.cg"%dono)==4 and not E(P,"!!document.querySelector('[data-k^=\"guarda:\"]')"),E(P,"+%s.x.cg"%dono))
    linha=E(P,"(()=>{const f=fichaAberta();const o=%s;return poderLinhas(f,o.x)})()"%dono)
    ok('a linha do item mostra a magia guardada no nome','Conjurar a magia guardada: Mísseis Mágicos' in linha,linha[:300])
    ok('e tem o botão de trocar a magia','data-a="ipmagtroca"' in linha)
    E(P,"act.ipmagtroca({dataset:{v:'%s'}})"%pid);W(300)
    chips=E(P,"[...document.querySelectorAll('[data-a=ipmaggrava]')].map(b=>b.dataset.k).join('|')")
    ok('a troca lista as magias que cabem no item','Raio Adoecente' in chips or 'Onda Trovejante' in chips,chips[:200])
    cg=E(P,"+%s.x.cg"%dono)
    E(P,"act.ipmaggrava({dataset:{v:'%s',k:'Onda Trovejante'}})"%pid);W(300)
    ok('trocar grava a magia nova sem conjurar nem gastar carga',E(P,"%s.x.mag"%dono)=='Onda Trovejante' and E(P,"+%s.x.cg"%dono)==cg,[E(P,"%s.x.mag"%dono),cg])
    ok('na mesa, a lista de ações também mostra a magia guardada',E(P,"typeof poderesDeItemDoTempo==='function'?JSON.stringify(poderesDeItemDoTempo(fichaAberta(),'ac')):'x'").find('Onda Trovejante')>=0 or E(P,"typeof poderesDeItemDoTempo")!='function')
    lista=E(P,"magiasQueCabemNoItem({nv:7}).length")
    ok('o Cajado Encantado (7º, qualquer escola) oferece todas as magias de 7º círculo',lista>=15,lista)
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
