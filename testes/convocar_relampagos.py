"""Convocar Relâmpagos: o raio atinge 1,5 m em volta do ponto (não os 18 m da nuvem), nas duas edições, ao conjurar e ao chamar outro raio. Uso: python testes/convocar_relampagos.py"""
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
    ficha("f.classes=[{c:'druida',n:5,sk:''}];f.magias=[{nome:'Convocar Relâmpagos',nv:3,prep:true,cls:'druida'}];delete f.areas;f.conc='';f.slots={}")
    AREA="JSON.stringify(areaDaMagia(fichaAberta(),magiaDoCatalogo(fichaAberta(),'Convocar Relâmpagos'),fichaAberta().magias[0]))"
    for sis in ['2024','2014']:
        ficha("f.sis='%s'"%sis)
        a=json.loads(E(P,AREA) or 'null')
        ok('%s: a área do raio é 1,5 m em volta do ponto (não a nuvem de 18 m)'%sis,a and a['f']=='circ' and a['m']==1.5,a)
    ficha("f.sis='2024'")
    E(P,"conjuraMagia(0,'free',3)");W(900)
    aoe=json.loads(E(P,"JSON.stringify(MAPA.aoe&&{L:MAPA.aoe.L,sv:MAPA.aoe.sv,dano:MAPA.aoe.dano,lab:MAPA.aoe.lab})") or 'null')
    ok('ao conjurar, a mira abre com 1,5 m de raio e pede DES',aoe and abs(aoe['L']-70)<1 and aoe['sv']=='des',aoe)
    ok('o dano é 3d10 elétrico, metade se passar',aoe and '3d10' in json.dumps(aoe.get('dano')) and 'el' in json.dumps(aoe.get('dano')),aoe and aoe.get('dano'))
    # alcance: o ponto do raio fica sob a nuvem (até 36 m + 18 m na 2024)
    ok('a mira sabe o alcance: 54 m na 2024',E(P,"MAPA.aoe&&MAPA.aoe.alcance")==54,E(P,"MAPA.aoe&&MAPA.aoe.alcance"))
    E(P,"MAPA.aoe.a={x:315+70*40,y:315};MAPA.aoe.b={x:315+70*41,y:315};desenhaAreaCaixa()");W(300)
    ok('longe demais: avisa na mira e não deixa confirmar',E(P,"areaPassaDoAlcance(MAPA.aoe)")>54 and E(P,"!!document.querySelector('[data-a=aoeok][disabled]')") and 'Longe demais' in E(P,"document.body.innerText"))
    E(P,"act.aoeok({dataset:{}})");W(300)
    ok('confirmar longe demais não lança',E(P,"!!MAPA.aoe"))
    E(P,"MAPA.aoe.a={x:315+70*10,y:315};MAPA.aoe.b={x:315+70*11,y:315};desenhaAreaCaixa()");W(300)
    ok('dentro do alcance, confirma normalmente',E(P,"areaPassaDoAlcance(MAPA.aoe)")==0 and E(P,"!!document.querySelector('[data-a=aoeok]:not([disabled])')"))
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ficha("f.sis='2014'")
    E(P,"conjuraMagia(0,'free',3)");W(900)
    ok('na 2014 a nuvem fica acima de você: alcance de 18 m',E(P,"MAPA.aoe&&MAPA.aoe.alcance")==18,E(P,"MAPA.aoe&&MAPA.aoe.alcance"))
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ficha("f.sis='2024';f.magias.push({nome:'Bola de Fogo',nv:3,prep:true,cls:'druida'})")
    E(P,"conjuraMagia(1,'free',3)");W(900)
    ok('as outras magias também: Bola de Fogo com alcance de 45 m',E(P,"MAPA.aoe&&MAPA.aoe.alcance")==45,E(P,"MAPA.aoe&&MAPA.aoe.alcance"))
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ok('cone e emanação saem de você: sem limite de ponto',E(P,"areaPassaDoAlcance({f:'cone',m:4.5,a:{x:9999,y:9999},tok:'tA',alcance:1})")==0 and E(P,"areaPassaDoAlcance({f:'circ',em:1,m:3,a:{x:9999,y:9999},tok:'tA',alcance:1})")==0)
    ficha("f.conc='Convocar Relâmpagos'")
    de=json.loads(E(P,"JSON.stringify(magiaDeNovoDe(fichaAberta()))") or 'null')
    ok('concentrando, aparece "Usar de novo" com a ação (outro raio)',de and de['acao']=='ac',de)
    E(P,"usarMagiaDeNovo()");W(900)
    E(P,"document.querySelectorAll('[data-a]').forEach(b=>{if(/^(acaook|usaacao|simacao)$/.test(b.dataset.a))b.click()})");W(500)
    L=E(P,"MAPA.aoe&&MAPA.aoe.L")
    ok('outro raio: a mira abre de novo com 1,5 m',L is not None and abs(L-70)<1,L)
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ficha("f.conc='';f.relampagoTempestade=true")
    E(P,"conjuraMagia(0,'free',3)");W(900)
    ok('numa tempestade, cada raio soma +1d10',E(P,"MAPA.aoe&&MAPA.aoe.dano&&MAPA.aoe.dano.expr").replace(' ','').endswith('+1d10'),E(P,"MAPA.aoe&&MAPA.aoe.dano&&MAPA.aoe.dano.expr"))
    E(P,"MAPA.aoe=null;desenhaMapaObjetos()")
    ficha("delete f.relampagoTempestade")
    E(P,"fechaJanela();abreJanela(janelaDeConjurarHTML(fichaAberta(),fichaAberta().magias[0],3,magiaDoCatalogo(fichaAberta(),'Convocar Relâmpagos'),[]))");W(500)
    ok('a janela de conjurar tem a caixa da tempestade',E(P,"!!document.querySelector('#cm-tempestade')"),E(P,"(document.querySelector('#modalroot')||{}).innerText||''")[:300])
    E(P,"const c=document.querySelector('#cm-tempestade');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))");W(300)
    ok('marcar a caixa guarda na ficha',E(P,"!!fichaAberta().relampagoTempestade"))
    E(P,"fechaJanela()")
    ok('Meteoros Minúsculos de Melf também lança de novo (ação bônus)',E(P,"MAGIA_DE_NOVO['meteoros minúsculos de melf'].acao[2024]")=='bo')
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
