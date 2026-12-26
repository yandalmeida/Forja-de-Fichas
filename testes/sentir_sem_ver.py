"""Sentir sem ver: Sentido Divino e parecidos marcam o lugar da criatura invisível sem revelá-la; percepção às cegas a enxerga. Uso: python testes/sentir_sem_ver.py"""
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
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'paladino','n':5,'sk':''}],sis='2024',slots={},magias=[{'nome':'Detectar o Bem e o Mal','nv':1},{'nome':'Detectar Pensamentos','nv':2}])
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    MON=lambda n,tp,**k:dict(nome=n,tipoM=tp,at={'for':10,'des':10,'con':10,'int':k.get('int',10),'sab':10,'car':10},idi=k.get('idi','Comum'),sent=k.get('sent',''),pv=30,ca=12,ac=[])
    X=lambda i,n,x,y,tp,cond=(),**k:T(i,n,x,y,dados={'hp':30,'max':30,'ca':12,'cond':list(cond),'mon':MON(n,tp,**k),'lado':'ini'})
    TOKENS=[X('tV','Vampiro',525,315,'Morto-vivo',['invisivel']),X('tB','Bandido',455,455,'Humanoide',['invisivel']),X('tZ','Zumbi',315,525,'Morto-vivo',int=3,idi='—'),X('tG','Golem',665,315,'Constructo',['invisivel'],int=3,idi='—')]
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),*TOKENS]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    cor=lambda g:next((t for t in st(g) if t['d'].get('corcelDe')=='fA'),None)
    TK=lambda t:"MAPA.toks.get('%s')"%t
    dados=lambda t,d:(E(G,"salvaDadosDoToken(%s,%s)"%(TK(t),json.dumps(d))),W(500))
    marcas=lambda:P.evaluate("[...document.querySelectorAll('#mapaToks .presenca')].map(e=>[e.dataset.presenca,e.textContent]).sort()")
    aparece=lambda t:P.locator('#mapaToks .tok[data-tok=%s]'%t).count()==1
    limpa=lambda:(E(G,"MAPA.toks.forEach(t=>efeitosDoToken(t).length&&salvaDadosDoToken(t,{efs:[]}))"),W(700),E(P,"MAPA.alvos.size&&marcaAlvos([]);fechaJanela()"),W(200))
    van=lambda a='tA',b='tV':json.loads(E(P,"JSON.stringify((v=>[v.v,v.d])(vantagemNoAtaque(%s,%s,false,{t:'cac',n:1.5})))"%(TK(a),TK(b))))
    muda=lambda js:(E(P,"mudaFicha(f=>{%s},fichas.fA)"%js),W(900))

    # ---------- Sentido Divino ----------
    ok('antes: os invisíveis não aparecem e não há marca',[aparece(t) for t in('tV','tB','tZ','tG')]==[False,False,True,False] and marcas()==[],marcas())
    A_(P,'sentido'); W(1200)
    ok('Sentido Divino: marca só o vampiro, dizendo o que é',marcas()==[['tV','Morto-vivo']],marcas())
    ok('ele continua invisível: sem token, sem nome',not aparece('tV') and 'Vampiro' not in P.inner_text('body') and E(P,"condicoesDe(%s).includes('invisivel')"%TK('tV')))
    r=P.inner_text('body'); ok('o resultado conta os dois e não entrega o nome','Criatura não vista (morto-vivo, 5 m)' in r or 'Criatura não vista' in r and 'Zumbi' in r,r[-500:])
    x=P.evaluate("(()=>{const m=document.querySelector('.presenca').getBoundingClientRect(),z=document.querySelector('.tok[data-tok=tZ]').getBoundingClientRect();return [m.x+m.width/2,m.y+m.height/2,z.x+z.width/2,z.y+z.height/2,m.width]})()")
    ok('a marca está no quadrado dele',abs((x[0]-x[2])-(x[3]-x[1]))<2 and x[4]>10,x)
    P.locator('.presenca').click(); W(500); ok('tocar na marca escolhe o alvo',E(P,"[...MAPA.alvos].join()")=='tV' and P.locator('.presenca[aria-pressed=true]').count()==1)
    ok('e o ataque continua com desvantagem',van()[1]==['alvo Invisível'],van()); P.locator('.presenca').click(); W(400); ok('tocar de novo tira',E(P,"MAPA.alvos.size")==0)
    ok('o mestre não vê marcas, vê o token',G.locator('.presenca').count()==0 and G.locator('.tok[data-tok=tV]').count()==1)
    E(G,"%s.x=595;gravaMovimento(%s)"%(TK('tV'),TK('tV'))); W(1000); r=P.evaluate("document.querySelector('.presenca').style.left"); ok('a marca acompanha a criatura',r=='595px',r)
    E(G,"%s.x=315+70*13;gravaMovimento(%s)"%(TK('tV'),TK('tV'))); W(1000); ok('além de 18 m, some',marcas()==[],marcas()); E(G,"%s.x=525;gravaMovimento(%s)"%(TK('tV'),TK('tV'))); W(1000)
    E(P,"window.__c=cobertura;cobertura=()=>9;desenhaMapaTokens()"); W(200); ok('atrás de cobertura total, não sente',marcas()==[]); E(P,"cobertura=__c;desenhaMapaTokens()"); W(200)
    dados('tV',{'cond':[]}); ok('se ele fica visível, a marca dá lugar ao token',aparece('tV') and marcas()==[]); dados('tV',{'cond':['invisivel']})
    E(G,"%s.oculto=true"%TK('tV')); E(P,"%s.oculto=true;desenhaMapaTokens()"%TK('tV')); ok('o que o mestre escondeu não é entregue',marcas()==[]); E(P,"%s.oculto=false;desenhaMapaTokens()"%TK('tV')); E(G,"%s.oculto=false"%TK('tV'))
    r=json.loads(E(P,"JSON.stringify(efeitosDoToken(%s).map(e=>[e.n,e.rest,e.q]))"%TK('tA'))); ok('2024: dura 10 minutos',r==[['Sentido Divino',100,'ini']],r)
    limpa(); ok('acabou o efeito, acabou a marca',marcas()==[])
    muda("f.sis='2014';f.res={}"); A_(P,'sentido'); W(900); r=json.loads(E(P,"JSON.stringify(efeitosDoToken(%s).map(e=>[e.rest,e.q]))"%TK('tA'))); ok('2014: até o fim do próximo turno',r==[[1,'fim']] and len(marcas())==1,[r,marcas()]); muda("f.sis='2024'"); limpa()

    # ---------- magias ----------
    dados('tA',{}); E(P,"conjuraMagia(0,'free',1)"); W(1200); ok('Detectar o Bem e o Mal: 9 m',marcas()==[['tV','Morto-vivo']],[marcas(),E(P,"JSON.stringify(efeitosDoToken(%s))"%TK('tA'))]); limpa()
    E(P,"conjuraMagia(1,'free',2)"); W(1200); ok('Detectar Pensamentos: só mentes que pensam, sem dizer o que são',marcas()==[['tB','Presença'],['tV','Presença']],marcas()); limpa()
    E(G,"poeEfeito(%s,[],'Ponta Mental',{src:'tA',loc:{}})"%TK('tB')); W(900); ok('Ponta Mental: sei onde ele está e ataco sem desvantagem',marcas()==[['tB','Presença']] and van('tA','tB')[1]==[],[marcas(),van('tA','tB')])
    ok('e ele me ataca sem a vantagem de invisível','Invisível' not in van('tB','tA')[0] and 'Invisível' in van('tV','tA')[0],[van('tB','tA'),van('tV','tA')]); limpa()

    # ---------- sentidos que estão sempre ligados ----------
    S=lambda js:json.loads(E(P,"JSON.stringify((s=>[s.ve,s.chao,s.sabe,s.sabeEscondido,s.semPena])(sentidosDaFicha(arrumaFicha({...clone(fichas.fA),id:'x'+uid(),%s}))))"%js))
    for n,js,q in [('patrulheiro 18 (2014)',"sis:'2014',classes:[{c:'patrulheiro',n:18,sk:''}]",[0,0,9,False,True]),('patrulheiro 18 (2024)',"sis:'2024',classes:[{c:'patrulheiro',n:18,sk:''}]",[9,0,0,False,False]),
      ('ladino 14 (2014)',"sis:'2014',classes:[{c:'ladino',n:14,sk:''}]",[0,0,3,True,False]),('ladino 13 não',"sis:'2014',classes:[{c:'ladino',n:13,sk:''}]",[0,0,0,False,False]),
      ('SW5e: togruta',"sis:'2014',especie:'togruta',classes:[{c:'sw_guerreiro',n:1,sk:''}]",[0,9,0,False,False])]:
        r=S(js); ok(n,r==q,r)
    r=json.loads(E(P,"JSON.stringify([['Percepção às cegas de 4,5 m.'],['Em fúria, percepção às cegas de 9 m.'],['Ação: visão verdadeira de 9 m.'],['x; ou sentido sísmico de 9 m.'],['Sentido sísmico 18 m']].map(t=>(s=>[s.ve,s.chao])(sentidosDosTextos(t))))")); ok('sentido que precisa ligar não conta',r==[[4.5,0],[0,0],[0,0],[0,0],[0,18]],r)
    muda("f.sis='2014';f.classes=[{c:'patrulheiro',n:18,sk:''}]"); W(500); E(P,"desenhaMapaTokens()"); ok('Sentidos Selvagens (2014): marca os invisíveis a 9 m, e ataca sem desvantagem',[m[0] for m in marcas()]==['tB','tG','tV'] and van()[1]==[],[marcas(),van()])
    E(G,"salvaDadosDoToken(%s,{efs:[{id:'e1',n:'Escondido',cond:['invisivel'],src:'tB'}]})"%TK('tB')); W(700); ok('mas não quem se escondeu',[m[0] for m in marcas()]==['tG','tV'],marcas()); limpa(); dados('tB',{'cond':['invisivel']})
    muda("f.sis='2024';f.classes=[{c:'patrulheiro',n:18,sk:''}]"); E(P,"desenhaMapaTokens()"); W(300); ok('percepção às cegas (2024) mostra o token inteiro',aparece('tV') and aparece('tB') and aparece('tG') and marcas()==[],marcas()); ok('sem desvantagem',van()[1]==[],van())
    muda("f.classes=[{c:'guerreiro',n:3,sk:''}]"); E(P,"desenhaMapaTokens()"); W(300); ok('quem não tem o sentido não vê nada',not aparece('tV') and marcas()==[],marcas())

    # ---------- sinais do mapa: ping e números que sobem ----------
    E(P,"mostraPing({x:455,y:315,n:'aqui',c:'#f5c542'});numeroFlutuante('tA','-5','#f00')")
    ok('o ping e os números aparecem na tela',P.evaluate("['.ping','.flt'].map(s=>document.querySelector(s)?.getBoundingClientRect().width>5)")==[True,True] and P.evaluate("document.querySelectorAll('#mapaFx').length")==1)

    # ---------- monstro ----------
    dados('tA',{'cond':['invisivel']}); per=lambda s:(E(G,"(t=>{t.dados.mon={...t.dados.mon,sent:'%s'}})(%s)"%(s,TK('tZ'))),E(G,"monstroPercebe(%s,%s)"%(TK('tZ'),TK('tA'))))[1]
    ok('monstro comum não percebe o herói invisível',per('Visão no escuro 18 m')==False); ok('com percepção às cegas, percebe',per('Percepção às cegas 9 m, Visão no escuro 18 m')==True); ok('com sentido sísmico também',per('Sentido sísmico 18 m')==True)
    ok('às cegas ataca sem desvantagem; pelo chão, com',(per('Percepção às cegas 9 m'),json.loads(E(G,"JSON.stringify(vantagemNoAtaque(%s,%s,false,{t:'cac',n:1.5}).d)"%(TK('tZ'),TK('tA')))))[1]==[] and (per('Sentido sísmico 18 m'),json.loads(E(G,"JSON.stringify(vantagemNoAtaque(%s,%s,false,{t:'cac',n:1.5}).d)"%(TK('tZ'),TK('tA')))))[1]==['alvo Invisível'])
    ok('nenhum erro',not errs,errs[:3]); b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
