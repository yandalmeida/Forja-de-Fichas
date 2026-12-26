"""Fim do combate: XP e tesouro opcionais, com escolha de quem recebe, e limpeza dos caídos (mod/mesa/169). Uso: python testes/fim_do_combate.py"""
import os,sys,json,time,re
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');W(1200);E(B,"abaDaSessao='mapa';desenhaMesa()");W(600)
    M2=lambda g:g.locator('#modalroot').inner_text()
    def luta(cid):
        E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:2,cid:'%s'}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1"%cid);W(700)
        E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:5,max:60})");W(400);E(G,"danoAplica('tO',9,'fogo','x',false,true)");W(700)
    def fim(): E(G,"fechaJanela();act.inifim({dataset:{ok:1}})");W(1000)
    fx=lambda:json.loads(E(G,"JSON.stringify((SESSAO.tema||{}).xp||{})"))
    sq=lambda:json.loads(E(G,"JSON.stringify(saques().map(o=>o.dados))"))
    # 1) mesa por marcos: nada vem ligado de XP nem de tesouro
    luta('c1');ok('sem fim, o resumo nao oferece entrega',E(G,"!resumoHTML(somaResumo(),true).includes('fimconclui')"))
    fim();tx=M2(G);ok('janela do fim abre com o que da para entregar','Resumo do combate' in tx and 'Dar XP' in tx and 'Dar tesouro' in tx and 'Tirar do mapa' in tx and '1.800 XP' in tx,tx)
    ok('XP e tesouro comecam desligados',not G.is_checked('[data-fim=darXp]') and not G.is_checked('[data-fim=darTesouro]') and G.is_checked('[data-fim=limpar]'))
    G.click('#modalroot [data-a=fechamodal]');W();ok('fechar nao entrega nada',fx()=={} and sq()==[] and E(G,"MAPA.toks.has('tO')"))
    E(G,"act.rsver()");W(300);ok('da para reabrir depois','Dar XP' in M2(G));G.uncheck('[data-fim=limpar]')
    # 2) XP para um so, com valor mudado
    G.check('[data-fim=darXp]');W(200);ok('avisa que a mesa e por marcos','marcos' in M2(G),M2(G));ok('ja dividido entre os dois','900 XP' in M2(G),M2(G))
    G.click('[data-a=fimquem][data-k=quemXp][data-v=beto]');W(200);ok('um alvo recebe tudo','Cada um recebe 1.800 XP' in M2(G),M2(G))
    G.fill('#fim-xp','500');G.click('[data-a=fimconclui]');W(900);ok('so a Lia ganhou o XP',E(G,"SESSAO.tema.xp.ana>0") and 'beto' not in fx(),fx());ok('desligado, o caido fica',E(G,"MAPA.toks.has('tO')"));ok('jogador ve o aviso',P.evaluate("()=>window.__ev('JSON.stringify([...document.querySelectorAll(\\'body\\')].map(x=>x.innerText))')").find('500 XP')>=0)
    E(G,"act.rsver()");W(300);ok('marca o que ja foi entregue','já entregue' in M2(G) and not G.is_checked('[data-fim=darXp]'),M2(G))
    # 3) tesouro: vazio nao passa, sorteio preenche, item vai para um e ouro divide
    G.check('[data-fim=darTesouro]');W(200);G.click('[data-a=fimconclui]');W(300);ok('tesouro vazio nao sai','vazio' in G.inner_text('#fimErro') and sq()==[])
    G.click('[data-a=fimsorteia]');W(200);ok('sorteio de humanoide traz ouro',int(G.input_value('#fim-ouro') or 0)>0,G.input_value('#fim-ouro'))
    r=json.loads(E(G,"JSON.stringify([...Array(300)].map(()=>sorteiaTesouro([{nd:'5',tp:'Humanoide',chefe:1},{nd:'1/4',tp:'Fera'}])))"))
    ok('chefe sempre deixa item magico',all(any(i['n'] not in('Poção de Cura',) for i in x['itens']) for x in r),r[0]);ok('ouro dentro da faixa',all(30<=x['ouro']<=180 for x in r),sorted(x['ouro'] for x in r)[::299])
    ok('bicho nao tem bolsa',E(G,"[...Array(50)].every(()=>sorteiaTesouro([{nd:'2',tp:'Fera'}]).ouro===0)"));ok('nenhum item de fora dos livros oficiais',E(G,"[...Array(300)].flatMap(()=>sorteiaTesouro([{nd:'18',tp:'Dragão',chefe:1}]).itens).every(i=>saqueItensDoSistema().some(([,x])=>x.n===i.n&&seloDe(x.pk)==='of'))"))
    E(G,"FIM_DO_COMBATE.itens=[];FIM_DO_COMBATE.ouro='';redesenhaFim()");G.fill('#fim-ouro','31');G.click('[data-a=fimitem]:not([data-v])');W(200);G.fill('[data-fimi="0.n"]','Mochila');G.select_option('[data-fimi="0.para"]','beto');G.click('[data-a=fimitem]:not([data-v])');W(200);G.fill('[data-fimi="1.n"]','Coroa torta')
    G.check('[data-fim=darXp]');E(G,"$('#toast').innerHTML='';$('#toast').className=''");W(300);G.screenshot(path=os.path.join(SAIDA,'fim1.png'));G.set_viewport_size({'width':390,'height':844});W(300);G.locator('#fimPartes').scroll_into_view_if_needed();G.screenshot(path=os.path.join(SAIDA,'fim2.png'));ok('cabe no celular',G.evaluate("()=>{const m=document.querySelector('#fimPartes');return m.scrollWidth<=m.clientWidth+1}"))
    G.set_viewport_size({'width':1400,'height':900});G.uncheck('[data-fim=darXp]');W(200);G.check('[data-fim=limpar]');G.click('[data-a=fimconclui]');W(1200);L=sq()
    ok('ouro dividido, Mochila so do Bram, Coroa livre',sorted((x['para'],x['po'],[i['n'] for i in x['itens']]) for x in L)==[('ana',16,[]),('beto',15,['Mochila']),('todos',0,['Coroa torta'])],L)
    ok('Mochila ligada ao catalogo',next(x for x in L if x['para']=='beto')['itens'][0]['k']=='mochila');ok('caido saiu do mapa e o vivo ficou',not E(G,"MAPA.toks.has('tO')") and E(G,"MAPA.toks.has('tG')&&MAPA.toks.has('tA')"))
    E(P,"saqueRecebeJanela()");W(300);ok('Lia ve o ouro dela e a Coroa','16 PO' in M2(P) and 'Coroa' in M2(P) and 'Mochila' not in M2(P),M2(P));ouro=lambda:E(P,"+fichas.fA.moedas.po||0");a=ouro();P.locator('[data-a=sqpega]').first.click();W(900);ok('ouro cai na ficha',ouro()-a in(16,0) and (ouro()-a==16 or 'Coroa' in E(P,"JSON.stringify(fichas.fA.itens)")),(a,ouro()))
    # 4) item livre so para os escolhidos
    E(G,"gravaObjeto({id:'sqx',tipo:'saque',dados:{nome:'x',para:'todos',so:['beto'],itens:[{n:'Anel',q:1,k:''}],po:0,ts:1}})");W(700);ok('livre so para os escolhidos',not E(P,"saquesPendentes().some(o=>o.id==='sqx')") and E(B,"saquesPendentes().some(o=>o.id==='sqx')"))
    ok('jogador nao ve a entrega',E(P,"!resumoHTML({L:[],r:1,min:1,xp:5},true).includes('fimconclui')"))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
