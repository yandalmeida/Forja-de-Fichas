"""Habilidades que pediam "marque os alvos" abrem a mira do mapa: Arma de Sopro, Medo do Dragão, Explosão Elemental e ações de área dos livros. Uso: python testes/mira_das_habilidades.py"""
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
    def espera(condicao, vezes=40):
        # o GitHub é mais lento: espera a mira ou a janela aparecer em vez de um tempo fixo
        for _ in range(vezes):
            if E(P,condicao): return True
            W(200)
        return False
    limpa=lambda:(E(P,"MAPA.aoe=null;MAPA.alvos=new Set();fechaJanela&&fechaJanela();desenhaMapaObjetos()"),W(200))
    ficha("f.sis='2024';f.especie='draconato';f.espEsc='vermelho';f.classes=[{c:'guerreiro',n:5,sk:''}];delete f.areas;f.res={}")
    limpa()
    E(P,"MAPA.toks.get('tU').x=315+70*2;desenhaMapaTokens()");W(200)
    E(P,"armaDeSopro()");W(400)
    ok('2024, ninguém marcado: pergunta cone ou linha',E(P,"document.querySelectorAll('[data-a=soproforma]').length")==2)
    E(P,"act.soproforma({dataset:{v:'cone'}})");espera("!!MAPA.aoe")
    aoe=json.loads(E(P,"JSON.stringify(MAPA.aoe&&{f:MAPA.aoe.f,L:MAPA.aoe.L,nome:MAPA.aoe.nome})") or 'null')
    ok('escolheu cone: a mira abre como cone de 4,5 m',aoe and aoe['f']=='cone' and abs(aoe['L']-210)<1,aoe)
    E(P,"posicionaArea({x:315+70*3,y:315});desenhaAreaCaixa()");W(300)
    ok('o goblin à frente fica dentro do cone',E(P,"alvosDaArea().map(t=>t.id).join()")=='tU',E(P,"alvosDaArea().map(t=>t.id).join()"))
    E(P,"act.aoeok({dataset:{}})");W(900)
    ok('ao confirmar, o goblin fica marcado e o sopro segue',E(P,"MAPA.alvos.has('tU')") and not E(P,"!!MAPA.aoe"),E(P,"[...MAPA.alvos].join()"))
    limpa()
    ficha("f.areas={'arma de sopro':{f:'linha',m:9,w:1.5}};f.res={}")
    E(P,"armaDeSopro()");W(400)
    ok('com a área editada na ficha, não pergunta e abre a linha de 9 m',E(P,"MAPA.aoe&&MAPA.aoe.f")=='linha' and abs(E(P,"MAPA.aoe.L")-420)<1)
    limpa()
    ficha("f.sis='2014';f.espEsc='azul';delete f.areas;f.res={}")
    E(P,"armaDeSopro()");W(400)
    ok('2014, ancestral azul: linha de 9 m direto',E(P,"MAPA.aoe&&MAPA.aoe.f")=='linha' and abs(E(P,"MAPA.aoe.L")-420)<1,E(P,"MAPA.aoe&&MAPA.aoe.f"))
    limpa()
    ficha("f.espEsc='vermelho';f.res={}")
    E(P,"armaDeSopro()");W(400)
    ok('2014, ancestral vermelho: cone de 4,5 m',E(P,"MAPA.aoe&&MAPA.aoe.f")=='cone')
    limpa()
    ficha("f.res={}")
    E(P,"rugidoDoDragao()");espera("!!MAPA.aoe")
    ok('Medo do Dragão: emanação de 9 m',E(P,"MAPA.aoe&&MAPA.aoe.em&&MAPA.aoe.f")=='circ' and abs(E(P,"MAPA.aoe.L")-420)<1)
    limpa()
    # ação de área genérica dos livros
    E(P,"ACOES_DOS_LIVROS.push({id:'tstarea',n:'Teste de Área',dica:'x',quando:()=>true});PASSOS_DOS_LIVROS.tstarea={mesa:true,impede:({eu})=>marcadosNoAlcance(eu,9).length?'':'marque',area:{f:'cone',m:9,lab:'Cone de 9 m'},faz:()=>{window.__fez=(window.__fez||0)+1}}")
    E(P,"usaAcaoDoLivro('tstarea')");espera("!!MAPA.aoe")
    ok('ação de livro com área: sem marcados, abre a mira',E(P,"MAPA.aoe&&MAPA.aoe.nome")=='Teste de Área')
    E(P,"posicionaArea({x:315+70*3,y:315});desenhaAreaCaixa()");W(200)
    E(P,"act.aoeok({dataset:{}})");W(900)
    ok('ao confirmar, a ação acontece com os atingidos marcados',E(P,"window.__fez")==1 and E(P,"MAPA.alvos.has('tU')"),E(P,"window.__fez"))
    limpa()
    ok('as ações de cone dos livros têm a mira (Arco de Abraxas, sopros de Fizban, Maestria do Gelo)',all(E(P,"!!(PASSOS_DOS_LIVROS['%s']||{}).area"%k) for k in ['arcoabras','soprodrag','soprodraco','maestriagelo']))
    # habilidade que vale só para parte dos atingidos: confere a lista antes de seguir
    E(P,"window.__fez=0;window.__quem='';ACOES_DOS_LIVROS.push({id:'tstparte',n:'Teste Parcial',dica:'x',quando:()=>true});PASSOS_DOS_LIVROS.tstparte={mesa:true,impede:({eu})=>marcadosNoAlcance(eu,9).length?'':'marque',area:{f:'cubo',m:6,livre:1,lab:'Cubo de 6 m',escolhe:t=>t.id==='tU'},faz:()=>{window.__fez++;window.__quem=[...MAPA.alvos].join()}}")
    E(P,"usaAcaoDoLivro('tstparte')");espera("!!MAPA.aoe")
    E(P,"MAPA.aoe.a={x:315-140,y:315-140};MAPA.aoe.b={x:315+280,y:315+280};desenhaAreaCaixa()");W(200)
    ok('o cubo pega você e o goblin',set(E(P,"alvosDaArea().map(t=>t.id).join()").split(','))=={'tA','tU'},E(P,"alvosDaArea().map(t=>t.id).join()"))
    E(P,"act.aoeok({dataset:{}})")
    P.wait_for_selector('[data-a=miraquem]',timeout=8000)
    chips=json.loads(E(P,"JSON.stringify([...document.querySelectorAll('[data-a=miraquem]')].map(b=>[b.dataset.v,b.classList.contains('on')]))"))
    ok('pergunta quem conta, com só o goblin já marcado',dict(chips)=={'tA':False,'tU':True},chips)
    ok('ainda não usou a habilidade',E(P,"window.__fez")==0)
    E(P,"act.miraconta()");W(700)
    ok('ao usar, só o goblin fica marcado e a habilidade acontece',E(P,"window.__fez")==1 and E(P,"window.__quem")=='tU',[E(P,"window.__fez"),E(P,"window.__quem")])
    limpa()
    E(P,"usaAcaoDoLivro('tstparte')")
    espera("!!MAPA.aoe")
    E(P,"MAPA.aoe.a={x:315-140,y:315-140};MAPA.aoe.b={x:315+280,y:315+280};act.aoeok({dataset:{}})")
    P.wait_for_selector('[data-a=miraquem][data-v=tU]',timeout=8000)
    E(P,"document.querySelector('[data-a=miraquem][data-v=tU]').click()");W(200)
    E(P,"act.miraconta()");W(300)
    ok('tirando todos, avisa e não usa','Ninguém escolhido' in E(P,"($('#mq-st')||{}).textContent||''") and E(P,"window.__fez")==1)
    limpa()
    ok('Abjurar o Extraplanar, Encantar Feras e Plantas e Presença Feérica abrem a mira com a lista',all(E(P,"!!((PASSOS_DOS_LIVROS['%s']||{}).area||{}).escolhe"%k) for k in ['abjuraextra','encantabicho','presfeerica']))
    ok('no Abjurar, quem não é extraplanar vem desmarcado',E(P,"PASSOS_DOS_LIVROS.abjuraextra.area.escolhe(MAPA.toks.get('tU'),MAPA.toks.get('tA'))")==False)
    ok('na Presença Feérica, você mesmo não conta',E(P,"PASSOS_DOS_LIVROS.presfeerica.area.escolhe(MAPA.toks.get('tA'),MAPA.toks.get('tA'))")==False)
    ok('Dente do Dragão: pilar de 1,5 m a até 18 m',E(P,"JSON.stringify([PASSOS_DOS_LIVROS.dentedragao.area.m,PASSOS_DOS_LIVROS.dentedragao.area.alcance])")=='[1.5,18]')
    ok('Presença Feérica: o cubo fica colado em você (até 3 m)',E(P,"PASSOS_DOS_LIVROS.presfeerica.area.alcance")==3)
    # ações de área dos monstros que não são magia: o ponto tem alcance
    AC="(()=>{const m=SRDMON.find(x=>x.nome==='%s');const a=[...(m.ac||[]),...(m.bo||[]),...(m.le||[])].find(y=>y.n.startsWith('%s'));return JSON.stringify(areaDaAcao(a))})()"
    for nome,acao,alc in [('Dragão Branco Adulto','Explosão Congelante',36),('Macaco Gigante','Arremesso de Pedregulho',27),('Boca Balbuciante','Cuspe Cegante',9),('Dragão Verde Ancião','Miasma Nocivo',27)]:
        a=json.loads(E(P,AC%(nome,acao)) or 'null')
        ok('%s · %s: alcance de %d m'%(nome,acao,alc),a and a.get('alcance')==alc,a)
    cone=json.loads(E(P,AC%('Dragão Branco Adulto','Sopro')) or 'null')
    ok('sopro em cone do dragão sai dele: sem limite de ponto',cone and not cone.get('alcance'),cone)
    of=json.loads(E(P,"JSON.stringify(areaDaAcao({k:'sv',sv:'des',cd:15,arF:'esfera',arM:'6',ate:'18',n:'Bola',t:''}))"))
    ok('ação da Oficina com "a até 18 m": alcance de 18 m',of and of.get('alcance')==18,of)
    ok('o mesmo teste de alcance da mira vale para o monstro',E(P,"areaPassaDoAlcance({f:'circ',m:6,a:{x:315+70*40,y:315},tok:'tU',alcance:36})")>36)
    ok('sem erros na página',not errs,errs)
    print(F[0],'ok,',F[1],'falhas');sys.exit(1 if F[1] else 0)
