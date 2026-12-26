"""Uma sessao inteira, com mestre e dois jogadores, pelos botoes de verdade: encontro, luta, XP, tesouro e descanso. Uso: python testes/sessao_inteira.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':5}]; f['sis']='2024'
    f['slots']={};f['attr']={'for':18,'des':14,'con':14,'int':18,'sab':12,'car':10};f['armadura']='nenhuma';f['pv']['atual']=30; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Escudo Arcano',1),('Bola de Fogo',3),('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','classes':[{'c':'guerreiro','n':5}],'magias':[],'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,525,dono='ana',membro='ana'),T('tB','Bram',455,525,dono='beto',membro='beto')]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com os 2 personagens nos dois',E(G,'MAPA.toks.size')==2 and E(P,'MAPA.toks.size')==2)
    B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');W(1200);E(B,"abaDaSessao='mapa';desenhaMesa()");W(600)
    M2=lambda g=None:(g or G).locator('#modalroot').inner_text()
    M2=lambda g:g.locator('#modalroot').inner_text()
    pn=lambda g:g.evaluate("()=>[...document.querySelectorAll('.mpov')].map(x=>x.innerText).join(' ')")
    vez=lambda:E(G,"nomeDeQuemEstaNaVez()");toast=lambda g:E(g,"$('#toast').innerText")
    dado=lambda g,n:E(g,"window.__rv=window.__rv||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?(a[0]=%d,a):__rv(a);1"%(n-1))
    onde=lambda g,i:g.evaluate("i=>{const r=document.querySelector(`#mapaToks [data-tok=\"${i}\"]`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",i)
    passa=lambda:(G.locator('.mpov [data-a=inipasso][data-v="1"]:visible').first.click(),W(1500))
    ate=lambda quem:[passa() for _ in range(6) if not vez().startswith(quem)]
    hp=lambda i:E(G,"+(infoDoToken(MAPA.toks.get('%s')).pv||[0])[0]"%i)
    dado(G,5);dado(P,18);dado(B,17)
    # 1) o mestre monta o encontro com o painel de combate ja aberto
    E(G,"MAPA.iniAb=true;desenhaIniciativa();act.encabrir()");W(1200);gr=G.locator('#encG').inner_text();ok('grupo lido das fichas da mesa',gr.count('nível 5')==2,gr)
    for nome,q in(('Goblin Guerreiro',4),('Ogro',1)):
        G.fill('#enc-q',nome);W(300)
        for _ in range(q): G.locator('.enci').filter(has_text=nome).first.click();W(100)
    ok('guia no meio do mapa vazio',E(G,"!!$('#mpGuia .guia')&&!$('#mpGuia .canto')"));G.click('[data-a=encmapa]');W(3000)
    ok('painel aberto passa a oferecer o comeco',G.locator('.mpov [data-a=encomeca]').count()==2,pn(G));ok('guia sai de cima das criaturas',E(G,"!$('#mpGuia .guia')||!!$('#mpGuia .canto')"));ok('jogador nao ve as escondidas',E(P,"MAPA.toks.size")==2)
    # 2) iguais na mesma vez, e comeca
    G.locator('.mpov [data-a=cbopt][data-v=grp]').click();W(700);ok('iguais juntos fica ligado',E(G,"regraMarcada('grp')") and G.locator('.mpov [data-a=cbopt][data-v=grp]').is_checked());G.locator('.mpov [data-a=encomeca][data-v=todos]').click();W(4500)
    ids=json.loads(E(G,"JSON.stringify([...MAPA.toks.values()].filter(t=>!t.membro).map(t=>t.id))"));ok('goblins dividem a vez',E(G,"entradasDaIniciativa().length")==4 and 'Goblin Guerreiro ×4' in pn(G),pn(G)[-300:]);ok('guia some na luta',E(G,"!$('#mpGuia .guia')"));E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:5})"%ids[4]);W(300)
    # 3) Bram derruba um goblin com a espada, pelo painel
    ate('Bram');x,y=json.loads(E(G,"JSON.stringify((t=>[t.x,t.y])(MAPA.toks.get('tB')))"));r=onde(G,ids[0]);z=E(G,"MAPA.vw.z");gx,gy=json.loads(E(G,"JSON.stringify((t=>[t.x,t.y])(MAPA.toks.get('%s')))"%ids[0]))
    G.mouse.move(*r);G.mouse.down();[G.mouse.move(r[0]+(x+70-gx)*z*k/4,r[1]+(y-gy)*z*k/4,steps=3) for k in(1,2,3,4)];G.mouse.up();W(900);E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:3})"%ids[0]);W(600)
    B.locator('.atks .atkb').first.click();W(400);B.mouse.click(*onde(B,ids[0]));W(1300);ok('Bram acerta','ACERTOU' in toast(B),toast(B));B.locator('#toast [data-a=dano]').click();W(1000);B.locator('#toast [data-a=aplicadano]').first.click();W(1500)
    ok('goblin cai',hp(ids[0])==0);ok('quem caiu deixa de ser alvo',E(B,"MAPA.alvos.size")==0 and 'escolha a arma' in pn(B),pn(B)[:300])
    # 4) os goblins de pe atacam juntos
    dado(G,15);ate('Goblin');b_=G.locator('.atks [data-a=mongrupo]').first;ok('os 3 de pe atacam juntos','Os 3 atacam juntos' in b_.inner_text(),pn(G)[:500]);h0=hp('tB');b_.click();W(2000);ok('todos acertam','3 de 3' in G.locator('#modalroot').inner_text());G.click('[data-a=gruaplica]');W(1800);ok('dano na ficha do Bram',hp('tB')<h0,(h0,hp('tB')));E(G,'fechaJanela()')
    # 5) o Ogro acerta a Lia: o aviso de reacao diz a arma
    ate('Ogro');dado(G,8);E(G,"marcaAlvos(['tA'])");E(G,"(t=>act.monacao({dataset:{id:t.id,g:'ac',i:String(infoDoToken(t).mon.ac.findIndex(a=>/Azagaia/.test(a.n)))}}))(MAPA.toks.get('%s'))"%ids[4]);W(1500);tx=E(P,"($('#reaRoot')||{innerText:''}).innerText");ok('reacao com o nome da arma','com Azagaia' in tx and 'com Ogro' not in tx,tx);P.locator('#reaRoot button').first.click();W(1500);E(G,"fechaJanela()")
    # 6) Bola de Fogo encerra a luta
    dado(G,2);ate('Lia');P.locator('[data-a=magpainel]').click();W(400);P.locator('.atks button',has_text='Bola de Fogo').click();W(800);P.locator('#modalroot button',has_text='Espaço de 3').first.click();W(1200);r=onde(P,ids[2]);P.mouse.click(r[0],r[1]-60);W(500);P.locator('#mpAoeBox [data-a=aoeok]').click();W(2500);P.locator('[data-a=svdano]:visible').first.click();W(2500)
    tx=P.locator('#modalroot').inner_text();ok('resultado de todos numa janela','Falharam' in tx and 'Ogro' in tx,tx);ok('inimigos no chao',all(hp(i)==0 for i in ids),[hp(i) for i in ids]);E(P,'fechaJanela()')
    # 7) fim: XP, tesouro e caidos
    E(G,'fechaJanela()')
    for _ in range(2): G.locator('.mpov [data-a=inifim]:visible').first.click();W(1300)
    tx=G.locator('#modalroot').inner_text();ok('fim com o XP dos 5','650 XP' in tx and 'caídos (5)' in tx,tx);ok('fim da luta limpa os alvos',E(P,"MAPA.alvos.size")==0 and E(G,"MAPA.alvos.size")==0)
    G.check('[data-fim=darXp]');W(200);G.check('[data-fim=darTesouro]');W(200);G.fill('#fim-ouro','31');G.screenshot(path=os.path.join(SAIDA,'sessao_fim.png'));G.click('[data-a=fimconclui]');W(3000);ok('mapa limpo e XP dado',E(G,"MAPA.toks.size")==2 and E(G,"JSON.stringify(SESSAO.tema.xp)")=='{"ana":325,"beto":325}',E(G,"JSON.stringify(SESSAO.tema.xp)"))
    for g,f_ in((P,'fA'),(B,'fB')):
        o0=E(g,"+fichas.%s.moedas.po||0"%f_);g.locator('#modalroot [data-a=sqpega]').first.click();W(1200);ok('ouro na ficha '+f_,E(g,"+fichas.%s.moedas.po||0"%f_)-o0 in(15,16))
    # 8) descanso longo, com a vida certa na janela do mestre
    G.locator('.mpov [data-a=descabre]:visible').click();W(400);G.click('[data-a=desctipo][data-v=longo]');W(200);G.locator('#modalroot [data-a=grupodesc]').click();W(2200)
    for g in(P,B): g.locator('[data-a=grupodescaplica]').click();W(2000)
    tx=G.locator('#modalroot').inner_text();mx=[E(P,"calcula(fichas.fA).pv"),E(B,"calcula(fichas.fB).pv")];ok('mestre ve a vida cheia dos dois',all('%d/%d PV'%(m,m) in tx for m in mx) and 'Todos descansaram' in tx,tx);E(G,'fechaJanela()')
    # 9) caido: sem botoes de ataque; descanso avisa
    E(B,"(()=>{const f=fichas.fB;f.pv.atual=0;salvaFicha(f)})()");W(1500);E(G,"DESCANSO_ESCOLHIDO.novo=true;act.descabre()");W(500);ok('descanso avisa quem esta com 0 PV','Bram com 0 PV' in G.locator('#modalroot').inner_text(),G.locator('#modalroot').inner_text());ok('inconsciente nao ve ataques',E(B,"(t=>{t.dados={...t.dados,cond:['inconsciente']};return ataquesNoPainelHTML(t)})(MAPA.toks.get('tB'))")=='')
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
