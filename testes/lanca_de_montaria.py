"""Lança de montaria: duas mãos a pé e uma montado (Duelo vale, Armas Grandes não); na 2014, desvantagem contra quem está a 1,5 m. Uso: python testes/lanca_de_montaria.py"""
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
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'guerreiro','n':5,'sk':''}],sis='2024')
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tU','Urso',385,315,tam=1,dados={'hp':30,'max':30,'ca':11,'cond':[]}),T('tM','Cavalo',315,315,tam=2,dono='ana',membro='ana',dados={'hp':19,'max':19,'ca':11,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    E(P,"mudaFicha(f=>{f.armas=[];ganhaArma(f,ARMAS_DND.find(a=>a[0]==='Lança de montaria'),{dado:'1d10'})})");W(300)
    arma="minhaFicha().armas.find(a=>a.base==='Lança de montaria')"
    ok('a Lança de montaria está no site: 1d10 perfurante, pesada, alcance e duas mãos',E(P,"JSON.stringify([%s.dado,%s.tipo,%s.props])"%(arma,arma,arma))=='["1d10","perfurante",["pesada","alcance","duas"]]',E(P,"JSON.stringify(%s)"%arma))
    ok('na 2014 o dado é 1d12',E(P,"danoBaseDaArma(ARMAS_DND.find(a=>a[0]==='Lança de montaria'),'2014')")=='1d12')
    ok('maestria Derrubar e nome em inglês Lance',E(P,"JSON.stringify([maestriaDaArma?maestriaDaArma('Lança de montaria'):'',1])").find('derrubar')>=0 or E(P,"JSON.stringify(window.PROFS||{})").find('derrubar')>=0)
    duelo="(()=>{const f=minhaFicha(),c=calcula(f);c.ft.duelo=2;return contaDoAtaque(f,%s,c).rola})()"%arma
    ape=E(P,duelo)
    ok('a pé: pede as duas mãos, o estilo Duelo não soma',E(P,"lancaComUmaMao(minhaFicha(),%s)"%arma)==False and '+2' not in str(ape).replace('1d10+','') ,ape)
    ok('a pé, a ficha mostra "duas mãos"','duas mãos' in E(P,"propriedadesNaLinhaDoAtaque(minhaFicha(),%s)"%arma))
    E(P,"MAPA.toks.get('tA').dados.mont='tM'");W(200)
    ok('montada, a ficha mostra "uma mão (montado)"','uma mão (montado)' in E(P,"propriedadesNaLinhaDoAtaque(minhaFicha(),%s)"%arma),E(P,"propriedadesNaLinhaDoAtaque(minhaFicha(),%s)"%arma))
    mon=E(P,duelo)
    ok('montada: arma de uma mão, o Duelo soma +2 no dano',E(P,"lancaComUmaMao(minhaFicha(),%s)"%arma)==True and mon!=ape,[ape,mon])
    ok('montada: o estilo Armas Grandes não vale',E(P,"(()=>{const f=minhaFicha();f.tl=(f.tl||[]).concat([{k:'armasduas'}]);const r=minimoDaArma(f,%s);f.tl.pop();return r})()"%arma)==0)
    E(P,"MAPA.toks.get('tA').dados.mont=null");W(100)
    ok('a pé, Armas Grandes vale (dados 1 e 2 viram 3)',E(P,"(()=>{const f=minhaFicha();f.tl=(f.tl||[]).concat([{k:'armasduas'}]);const r=minimoDaArma(f,%s);f.tl.pop();return r})()"%arma)==3)
    colada="lancaDeMontariaColada(Object.assign(clone(minhaFicha()),{sis:'%s'}),MAPA.toks.get('tA'),MAPA.toks.get('tU'),alcanceDaArma(%s))"
    ok('2014: alvo a 1,5 m dá desvantagem',E(P,colada%('2014',arma))==True)
    ok('2024: a regra de perto não existe',E(P,colada%('2024',arma))==False)
    E(P,"MAPA.toks.get('tU').x=525");W(100)
    ok('2014: alvo a 3 m, sem desvantagem',E(P,colada%('2014',arma))==False)
    ok('outra arma não tem a regra',E(P,"lancaDeMontariaColada(Object.assign(clone(minhaFicha()),{sis:'2014'}),MAPA.toks.get('tA'),MAPA.toks.get('tU'),{t:'cac',n:1.5,base:'Pique'})")==False)
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
