"""Criatura oculta pelo mestre: some na hora da tela dos jogadores, e o mestre é avisado quando alguém a sentiria. Uso: python testes/ocultos_e_sentidos.py"""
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

    tem=lambda t:E(P,"MAPA.toks.has('%s')"%t)
    oculta=lambda t:(A_(G,'mpocul',v=t),W(700))
    cartao=lambda:' | '.join(x for x in G.locator('#mpSvBox .card').all_inner_texts() if 'criatura oculta' in x).replace('\n',' ')
    clica=lambda a:(G.locator('#mpSvBox [data-a=%s]'%a).first.click(),W(1300))

    # ---------- ocultar ----------
    E(P,"marcaAlvos(['tZ'])"); W(300); oculta('tZ'); ok('ocultar tira a criatura da tela e dos alvos do jogador na hora',not tem('tZ') and E(P,"MAPA.alvos.size")==0,tem('tZ'))
    oculta('tV'); ok('sem sentido ligado, o mestre não recebe aviso',cartao()=='',cartao())
    A_(P,'sentido'); W(1200); r=P.inner_text('body')
    ok('o jogador não descobre nada sozinho','Nenhum celestial, corruptor ou morto-vivo' in r and marcas()==[],r[-400:]); E(P,"fechaJanela()")
    r=cartao(); ok('o mestre é avisado dos dois mortos-vivos, e só deles','Lia' in r and 'Vampiro' in r and 'Zumbi' in r and 'Sentido Divino' in r and 'Bandido' not in r,r)
    G.screenshot(path=os.path.join(RAIZ,'testes','saida','ocultos-mestre.png'))
    ok('o jogador não vê esse aviso','criatura oculta' not in P.inner_text('body'))

    # ---------- não contar ----------
    clica('ocultocala'); ok('Não contar: o aviso some e nada muda',cartao()=='' and not tem('tV') and E(G,"%s.oculto"%TK('tV')))
    limpa(); muda("f.res={}"); A_(P,'sentido'); W(1200); ok('usar de novo pergunta de novo','Vampiro' in cartao(),cartao())

    # ---------- deixar sentir ----------
    clica('ocultosente'); W(600); ok('Deixar sentir: duas marcas, sem token nem nome',marcas()==[['tV','Morto-vivo'],['tZ','Morto-vivo']] and not aparece('tV') and not aparece('tZ') and 'Vampiro' not in P.inner_text('#mapaToks'),marcas())
    ok('o zumbi ficou escondido, e o vampiro continuou só invisível',json.loads(E(G,"JSON.stringify(['tZ','tV'].map(t=>[MAPA.toks.get(t).oculto,efeitosDoToken(MAPA.toks.get(t)).map(e=>e.n).join()]))"))==[[False,'Escondido'],[False,'']] and cartao()=='')
    P.screenshot(path=os.path.join(RAIZ,'testes','saida','ocultos-jogador.png'))
    E(G,"salvaDadosDoToken(%s,{efs:[]})"%TK('tA')); W(900); ok('acabou o sentido: some tudo',marcas()==[] and not aparece('tZ'))

    # ---------- enxergar o invisível ----------
    oculta('tV'); E(P,"salvaDadosDoToken(%s,{vinv:{on:true,r:0}})"%TK('tA')); W(1200); r=cartao(); ok('Ver o Invisível: a Lia veria o vampiro, que está invisível','veria Vampiro' in r and 'Deixar ver' in r,r)
    clica('ocultosente'); W(500); ok('Deixar ver: o token aparece inteiro para ela',aparece('tV') and marcas()==[],marcas())
    ok('2024: também acha quem se escondeu',aparece('tZ')); muda("f.sis='2014'"); E(P,"desenhaMapaTokens()"); W(300); ok('2014: ver o invisível não acha quem se escondeu, mas acha o invisível',not aparece('tZ') and aparece('tV'))
    muda("f.sis='2024'"); E(G,"salvaDadosDoToken(%s,{efs:[],cond:[]})"%TK('tZ')); W(500); oculta('tZ'); ok('oculta sem estar invisível: ver o invisível não basta',cartao()=='',cartao())
    E(P,"salvaDadosDoToken(%s,{vinv:undefined})"%TK('tA')); W(500)

    # ---------- percepção às cegas (2014 e parede) ----------
    muda("f.sis='2024';f.classes=[{c:'patrulheiro',n:18,sk:''}]"); [(E(G,"desenhaMapaTokens()"),W(400)) for _ in range(20) if not cartao()]; r=cartao(); ok('percepção às cegas: o mestre é avisado','percepção às cegas' in r and 'Zumbi' in r,r)
    E(G,"window.__c=cobertura;cobertura=()=>9;desenhaMapaTokens()"); ok('com parede no meio, não',cartao()=='',cartao()); E(G,"cobertura=__c;desenhaMapaTokens()"); W(300)
    clica('ocultosente'); W(500); ok('Deixar ver: aparece para ela',aparece('tZ'))
    ok('nenhum erro',not errs,errs[:3]); b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
