"""Fotos dos tokens em sessao_fotos: a linha do token fica sem imagem, quem entra vê as fotos, trocar a imagem e a 2ª forma, colar,
desfazer o apagar, cena, linha antiga com imagem e banco sem a tabela nova. Uso: python testes/mesa_fotos_tokens.py"""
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
PNG2='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCD'
PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYPgPAAEDAQAIicLsAAAAAElFTkSuQmCC'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    cx.route('**/*',lambda r:r.fulfill(body='{"v":""}',content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(s.evaluate('''()=>window.__ev(`exemplo();JSON.stringify(arrumaFicha(clone(Object.values(fichas)[0])))`)'''))
    f.update(dono='ana',id='fA',nome='Lia',classes=[{'c':'paladino','n':5,'sk':''}],sis='2024',slots={},magias=[{'nome':'Encontrar Montaria','nv':2}])
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=k.get('tam',1),oculto=False,dados=k.get('dados',{}))
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tU','Urso',700,700,tam=2,dados={'hp':30,'max':30,'ca':11,'cond':[]}),{**T('tV','Velho',840,840),'img':PNG2}],
     'sessao_fotos':[]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    W=lambda n=500:P.wait_for_timeout(n)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{window.__ev("act")[a]({dataset:d})}',[a,d]),W(400))
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900);E(P,"idDaFichaAberta=minhaFicha().id")
    st=lambda g:json.loads(E(g,"JSON.stringify([...MAPA.toks.values()].map(t=>({id:t.id,x:t.x,y:t.y,tam:t.tam,d:t.dados||{},dono:t.dono,nome:t.nome})))"))
    banco=lambda:json.loads(E(G,"localStorage.getItem('DB')"))
    linha=lambda i:next((t for t in banco()['sessao_tokens'] if t['id']==i),None)
    foto=lambda i:next((t for t in banco().get('sessao_fotos',[]) if t['id']==i),None)
    img=lambda g,i:E(g,"MAPA.imgs['%s']||''"%i)
    # 0) linha antiga com imagem (app velho): a mesa nova ainda mostra
    ok('linha antiga com imagem continua aparecendo',img(P,'tV')==PNG2 and img(G,'tV')==PNG2,[img(P,'tV')[-6:],img(G,'tV')[-6:]])
    # 1) criar token com imagem: a foto vai para sessao_fotos, a linha fica leve
    E(G,"novoToken({nome:'Lobo',img:%s,img2:%s,x:420,y:420,dados:{hp:11,max:11}})"%(json.dumps(PNG),json.dumps(PNG2)));W(1500)
    lobo=next((t for t in banco()['sessao_tokens'] if t.get('nome')=='Lobo'),None)
    ok('token novo: a linha vai sem imagem',lobo and not lobo.get('img') and not lobo.get('img2'),lobo)
    ok('token novo: a foto e a 2ª forma ficam em sessao_fotos',lobo and foto(lobo['id']) and foto(lobo['id'])['img']==PNG and foto(lobo['id'])['img2']==PNG2,foto(lobo['id']) if lobo else None)
    ok('a jogadora vê a foto do token novo',lobo and img(P,lobo['id'])==PNG,img(P,lobo['id'])[-6:] if lobo else '')
    lid=lobo['id']
    # 2) mover não leva a foto
    E(G,"(()=>{const t=MAPA.toks.get('%s');t.x=490;gravaMovimento(t)})()"%lid);W(1200)
    ok('mover: a linha continua sem imagem',not linha(lid).get('img') and linha(lid)['x']==490,linha(lid))
    # 3) trocar a imagem e a 2ª forma
    E(G,"trocaImagemDoToken(MAPA.toks.get('%s'),%s)"%(lid,json.dumps(PNG2)));W(1500)
    ok('trocar a imagem grava em sessao_fotos',foto(lid)['img']==PNG2 and not linha(lid).get('img'),foto(lid))
    ok('trocar a imagem mantém a 2ª forma',foto(lid)['img2']==PNG2,foto(lid))
    ok('a jogadora vê a imagem nova',img(P,lid)==PNG2)
    E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{forma:1},{i2:%s})"%(lid,json.dumps(PNG)));W(1500)
    ok('trocar a 2ª forma grava em sessao_fotos',foto(lid)['img2']==PNG and foto(lid)['img']==PNG2 and not linha(lid).get('img2'),foto(lid))
    # 3b) o aviso do banco ao mover traz a coluna vazia: não pode apagar a foto na tela dos outros
    E(G,"trocaImagemDoToken(MAPA.toks.get('tU'),%s)"%json.dumps(PNG));W(1200)
    E(G,"(()=>{const t=MAPA.toks.get('tU');t.x=770;gravaMovimento(t)})()");W(1500)
    ok('mover não apaga a foto na tela dos outros',img(P,'tU')==PNG and img(G,'tU')==PNG,[img(P,'tU')[-6:],img(G,'tU')[-6:]])
    # 4) trocar a imagem do token antigo passa a foto para a tabela nova
    E(G,"trocaImagemDoToken(MAPA.toks.get('tV'),%s)"%json.dumps(PNG));W(1200)
    ok('token antigo: a imagem nova vai para sessao_fotos',foto('tV') and foto('tV')['img']==PNG,foto('tV'))
    # 5) quem entra depois vê as fotos da tabela nova
    P.close();P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1500);E(P,"abaDaSessao='mapa';desenhaMesa()");P.wait_for_timeout(1500)
    ok('quem entra depois vê a foto e a 2ª forma da tabela nova',img(P,lid)==PNG2 and E(P,"MAPA.imgs2['%s']||''"%lid)==PNG,[img(P,lid)[-6:],E(P,"(MAPA.imgs2['%s']||'').slice(-6)"%lid)])
    ok('quem entra depois vê a imagem nova do token antigo',img(P,'tV')==PNG,img(P,'tV')[-6:])
    # 6) duplicar (o mesmo caminho do colar)
    E(G,"MAPA.sel='%s';MAPA.msel=new Set();duplicaTokens()"%lid);W(1500)
    novos=[t for t in banco()['sessao_tokens'] if (t.get('nome') or '').startswith('Lobo') and t['id']!=lid]
    ok('duplicar: cópia sem imagem na linha e com a foto na tabela',novos and not novos[0].get('img') and foto(novos[0]['id']) and foto(novos[0]['id'])['img']==PNG2,novos)
    # 7) apagar e desfazer
    E(G,"tokenApagar(['%s'])"%lid);W(1200)
    ok('apagar o token apaga a linha',linha(lid) is None)
    E(G,"acaoDeDesfazer&&acaoDeDesfazer()");W(1500)
    ok('desfazer: volta sem imagem na linha e com a foto na tabela',linha(lid) and not linha(lid).get('img') and foto(lid) and foto(lid)['img']==PNG2,[linha(lid),foto(lid)])
    # 8) banco sem a tabela nova: tudo como antes, na linha do token
    for g in (G,P): E(g,"window.__semFotos=true;FOTOS_DA_SESSAO.separadas=null")
    E(G,"novoToken({nome:'Coruja',img:%s,x:560,y:560})"%json.dumps(PNG));W(1500)
    cor_=next((t for t in banco()['sessao_tokens'] if t.get('nome')=='Coruja'),None)
    ok('sem sessao_fotos: a imagem fica na linha do token',cor_ and cor_.get('img')==PNG and not foto(cor_['id']),cor_)
    ok('sem sessao_fotos: a jogadora vê a foto',cor_ and img(P,cor_['id'])==PNG)
    E(G,"trocaImagemDoToken(MAPA.toks.get('%s'),%s)"%(cor_['id'],json.dumps(PNG2)));W(1200)
    ok('sem sessao_fotos: trocar a imagem grava na linha',linha(cor_['id']).get('img')==PNG2)
    print(len(errs),'erros de página');ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
