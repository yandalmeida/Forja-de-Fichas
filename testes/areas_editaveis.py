"""Área editável na ficha: magia e habilidade com forma e tamanho próprios, que a mira do mapa usa. Uso: python testes/areas_editaveis.py"""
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


    ficha=lambda js:(E(P,"mudaFicha(f=>{%s})"%js),W(200))
    ficha("f.classes=[{c:'mago',n:5,sk:''}];f.magias=[{nome:'Bola de Fogo',nv:3,prep:true,cls:'mago'}];delete f.areas;f.feats=[]")
    AREA="(areaDaMagia(fichaAberta(),magiaDoCatalogo(fichaAberta(),'Bola de Fogo'),fichaAberta().magias[0])||{lab:'nenhuma'}).lab"
    ok('Bola de Fogo do livro: esfera de 6 m',E(P,AREA).startswith('Esfera de 6'),E(P,AREA))
    E(P,"infoMagia(0)");W(400)
    ok('a janela da magia mostra a área e o botão Editar área',E(P,"!!document.querySelector('[data-a=areaed][data-g=m]')") and 'Área: Esfera de 6' in E(P,"document.body.innerText"))
    E(P,"act.areaed({dataset:{n:'Bola de Fogo',g:'m'}})");W(300)
    ok('o editor mostra a área do livro','Do livro: Esfera de 6' in E(P,"document.body.innerText"))
    E(P,"$('#ae-f').value='esfera';$('#ae-m').value='';act.areaok({dataset:{n:'Bola de Fogo',g:'m'}})");W(200)
    ok('sem tamanho, não salva e pede os metros',E(P,"$('#ae-st')&&$('#ae-st').textContent")=='Diga o tamanho em metros.' and not E(P,"!!fichaAberta().areas"))
    E(P,"$('#ae-m').value='9';act.areaok({dataset:{n:'Bola de Fogo',g:'m'}})");W(300)
    ok('salva: Bola de Fogo vira esfera de 9 m',E(P,AREA).startswith('Esfera de 9'),[E(P,AREA),E(P,"JSON.stringify(fichaAberta().areas)")])
    mira=json.loads(E(P,"JSON.stringify(areaComAjuste({nome:'Bola de Fogo',f:'circ',m:6,lab:'x'}))"))
    ok('a mira da magia abre com 9 m',mira['m']==9 and mira['f']=='circ',mira)
    E(P,"act.areaed({dataset:{n:'Bola de Fogo',g:'m'}})");W(300)
    E(P,"$('#ae-f').value='';act.areaok({dataset:{n:'Bola de Fogo',g:'m'}})");W(300)
    ok('"Nenhuma" tira a área (vira alvo único)',E(P,AREA)=='nenhuma')
    E(P,"act.areaorig({dataset:{n:'Bola de Fogo'}})");W(300)
    ok('Voltar ao do livro: esfera de 6 m de novo',E(P,AREA).startswith('Esfera de 6'))
    # habilidade (característica própria)
    ficha("f.feats=[{n:'Explosão Arcana',t:'Cada criatura num cone de 4,5 m faz uma salvaguarda de Destreza.',nv:1}]")
    html=E(P,"abaCaracteristicasHTML(fichaAberta(),calcula(fichaAberta()))")
    ok('habilidade com área no texto ganha o botão 🎯','data-a="areaed"' in html and 'Explosão Arcana' in html)
    E(P,"act.areaed({dataset:{n:'Explosão Arcana',g:'h'}})");W(300)
    ok('o editor da habilidade lê a área do texto','Do livro: Cone de 4,5' in E(P,"document.body.innerText"),E(P,"document.body.innerText")[-300:])
    E(P,"$('#ae-f').value='linha';$('#ae-m').value='9';$('#ae-w').value='1,5';act.areaok({dataset:{n:'Explosão Arcana',g:'h'}})");W(300)
    ok('a ficha marca "área editada"','área editada' in E(P,"abaCaracteristicasHTML(fichaAberta(),calcula(fichaAberta()))"))
    E(P,"comecaArea({nome:'Explosão Arcana',f:'cone',m:4.5,lab:'Cone de 4,5 m',inst:true})");W(400)
    aoe=json.loads(E(P,"JSON.stringify({f:MAPA.aoe&&MAPA.aoe.f,L:MAPA.aoe&&MAPA.aoe.L,W:MAPA.aoe&&MAPA.aoe.W})"))
    ok('a mira da habilidade abre como linha de 9 × 1,5 m',aoe['f']=='linha' and abs(aoe['L']-420)<1 and abs(aoe['W']-70)<1,aoe)
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    outro=json.loads(E(P,"JSON.stringify(areaComAjuste({nome:'Explosão Arcana',f:'cone',m:4.5,tok:'tU'}))"))
    ok('mira de outro token (monstro com o mesmo nome) não muda',outro['f']=='cone' and outro['m']==4.5,outro)
    # área com nome diferente da característica: fica em "Áreas usadas no mapa"
    E(P,"comecaArea({nome:'Esporos Espalhados',f:'cubo',m:3,livre:1,lab:'Cubo de 3 m',inst:true})");W(500)
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    html=E(P,"abaCaracteristicasHTML(fichaAberta(),calcula(fichaAberta()))")
    ok('a área usada no mapa aparece em "Áreas usadas no mapa" com o 🎯','Áreas usadas no mapa' in html and 'Esporos Espalhados' in html,'')
    E(P,"act.areaed({dataset:{n:'Esporos Espalhados',g:'v'}})");W(300)
    ok('o editor mostra a área usada como a original','Do livro: Cubo de 3' in E(P,"document.body.innerText"))
    E(P,"$('#ae-f').value='quadrado';$('#ae-m').value='6';act.areaok({dataset:{n:'Esporos Espalhados',g:'v'}})");W(300)
    E(P,"comecaArea({nome:'Esporos Espalhados',f:'cubo',m:3,livre:1,lab:'Cubo de 3 m',inst:true})");W(400)
    ok('da próxima vez a mira abre com 6 m',abs(E(P,"MAPA.aoe&&MAPA.aoe.L")-280)<1,E(P,"MAPA.aoe&&MAPA.aoe.L"))
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ok('magia não entra na lista de áreas usadas',not E(P,"!!(fichaAberta().areasVistas||{})['bola de fogo']"))
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
