"""Montar encontro le o grupo e a forca de quem esta na mesa, e a lista completa a luta (mod/mesa/175 e 176). Uso: python testes/grupo_do_encontro.py"""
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
    f['slots']={'1':0};f['pv']['atual']=20; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Escudo Arcano',1),('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'tipoM':'Humanoide','desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'5','ac':[{'n':'Ataques Múltiplos','t':'Faz dois ataques de Garra.'},{'n':'Garra','atk':'auto','a':'for','al':'alcance 1,5 m','dano':'1d6+mod','td':'cortante','t':''},{'n':'Arco curto','atk':'auto','a':'des','al':'distância 24/96 m','dano':'1d6+mod','td':'perfurante','t':''},{'n':'Olhar (Recarga 5–6)','atk':'','sv':'sab','cd':'13','dano':'2d6','td':'psíquico','t':'Uma criatura que o monstro vê. Metade do dano se passar.'},{'n':'Rugido','t':'Só assusta.'}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}},{'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Bram','updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'},{'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bram',735,315,dono='beto',membro='beto'),T('tG','Orc 2',315,385,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tH','Orc 3',245,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tL','Orc 4',1155,875,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tN','Guarda',385,385,dados={'hp':5,'max':8,'ca':5,'lado':'ali','cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 7 tokens nos dois',E(G,'MAPA.toks.size')==7 and E(P,'MAPA.toks.size')==7)
    B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');W(1200);E(B,"abaDaSessao='mapa';desenhaMesa()");W(600)
    M2=lambda g=None:(g or G).locator('#modalroot').inner_text()
    J=lambda x:json.loads(E(G,'JSON.stringify('+x+')') or 'null')
    L=lambda:G.locator('#encS').inner_text()
    # personagens comuns contam pelo nivel; os fora do comum, nao
    MK="""const mk=(c,n,at,ca,arma,extra,mais)=>{const f=arrumaFicha(Object.assign(clone(membrosDaMesa.find(m=>m.ficha).ficha),{id:'z'+Math.random(),updatedAt:Math.random(),classes:[{c,n}],attr:at,race:'',lin:'',bonus:{},eq:[],inv:[],feats:[],tl:[],itens:[],armas:arma?[arma]:[]},extra||{}));return forcaDoPersonagem(f,Object.assign({},calcula(f),{ca},mais||{}))};
    const alto=n=>n<4?16:n<8?18:20,G=n=>({for:alto(n),des:12,con:15,int:8,sab:12,car:10}),M=n=>({for:8,des:14,con:14,int:alto(n),sab:12,car:10}),D=n=>({for:8,des:alto(n),con:14,int:10,sab:12,car:12}),espada={nome:'Espada Longa',dado:'1d8',prof:true};"""
    r=J("(()=>{"+MK+"return [1,3,5,8,11,17].flatMap(n=>[mk('guerreiro',n,G(n),n<5?17:18,espada),mk('barbaro',n,G(n),15,{nome:'Machado Grande',dado:'1d12',prof:true}),mk('mago',n,M(n),n<5?15:16),mk('ladino',n,D(n),n<5?15:17,{nome:'Rapieira',dado:'1d8',prof:true,flag:'f'})].map(x=>x.nivel-n))})()")
    ok('24 personagens comuns contam pelo nivel',len(r)==24 and not any(r),r)
    r=J("(()=>{"+MK+"return [mk('guerreiro',5,G(8),21,{...espada,bonus:3}),mk('guerreiro',5,{for:10,des:10,con:8,int:10,sab:10,car:10},10,espada),mk('guerreiro',5,G(5),18,null),mk('guerreiro',5,G(5),18,espada,{gest:true,classes:[{c:'guerreiro',n:5},{c:'mago',n:5,lado:1}]}),mk('guerreiro',20,G(20),30,{...espada,bonus:3})]})()")
    ok('itens fortes: conta mais, com motivo',r[0]['ajuste']>=1 and 'acerta mais' in r[0]['motivos'],r[0]);ok('fraco: conta menos, no maximo 2',r[1]['ajuste']==-2 and r[1]['motivos'],r[1]);ok('sem ataque anotado nao perde forca',r[2]['ajuste']==0,r[2]);ok('gestalt conta mais',r[3]['ajuste']>=1 and 'gestalt' in r[3]['motivos'],r[3]);ok('nunca passa de 20',r[4]['nivel']==20,r[4])
    # a janela
    E(G,"act.encabrir()");W(900);g=lambda:G.locator('#encG').inner_text();ok('abre com quem esta na mesa','Lia' in g() and 'Bram' in g() and G.locator('#encG .encpc.on').count()==2,g())
    fs=J("personagensDaMesa().map(p=>[p.nivel,p.forca.nivel])");ok('conta pela forca',J('ENCONTRO.pcs')==[x[1] for x in fs] and fs[0][0]!=fs[0][1] and 'conta como' in g(),(fs,g()));G.screenshot(path=os.path.join(SAIDA,'grupo1.png'))
    G.click('[data-encforca]');W(200);ok('da para contar so o nivel',J('ENCONTRO.pcs')==[x[0] for x in fs] and 'conta como' not in g());G.click('[data-encforca]');W(200)
    G.locator('.encpc').first.click();W(200);ok('tirar quem faltou',len(J('ENCONTRO.pcs'))==1 and 'fora desta luta' in g() and '1 personagem' in G.locator('#encS').inner_text(),g());G.locator('.encpc').nth(1).click();W(200);ok('sem ninguem, pede quem vai lutar','Escolha quem vai lutar' in G.locator('#encS').inner_text());G.locator('.encpc').first.click();G.locator('.encpc').nth(1).click();W(200)
    E(P,"(()=>{const f=fichas.fA;f.classes[0].n=12;salvaFicha(f)})()");W(1500);E(G,"abreEncontro()");W(300);ok('subiu de nivel: ja conta','nível 12' in g(),g())
    G.click('[data-a=encgrupo][data-v=niveis]');W(200);ok('escolher os niveis vem preenchido',G.input_value('#enc-p')=='12, 9',G.input_value('#enc-p'));G.fill('#enc-p','5, 5, 5, 5');W(200)
    # completar a luta
    OG="'s:'+SRDMON.find(m=>m.nome==='Ogro').id";L=lambda:G.locator('#encS').inner_text()
    G.fill('#enc-q','ogro');W(200);G.locator('#encS .enci').filter(has_text='Ogro').first.click();G.fill('#enc-q','');W(1200);tx=L();ok('diz que falta chegar','Para chegar a uma luta moderada' in tx and 'Combinam com Ogro' in tx,tx[:300])
    ruins=J("(()=>{const p=pedidoDaVez(),e=encaixesDoGrupo(p);return [...document.querySelectorAll('#encS .enci')].filter(b=>{const c=monstroDoEncontro(b.dataset.v),q=e(c.nd).quantas,k=encontroCalcula(p.sis,p.pcs,[...p.fixas,{nd:c.nd,q}]);return !q||k.d!==p.dificuldade||k.n>8}).length})()");ok('tudo o que aparece completa a luta',ruins==0 and G.locator('#encS .enci').count()>5,ruins)
    ok('as que combinam sao da mesma familia',J("(()=>{const h=[...document.querySelectorAll('#encS h4')][0];let n=h.nextElementSibling,r=[];while(n&&n.className==='encsu'){r.push(familiaDaCriatura(monstroDoEncontro(n.firstChild.dataset.v)));n=n.nextElementSibling}return [...new Set(r)]})()")==['Gigante'],L()[:300]);G.screenshot(path=os.path.join(SAIDA,'grupo2.png'))
    b2=G.locator('#encS .encsu>.btn').first;q=int(b2.get_attribute('data-q'));n0=J("ENCONTRO.L.reduce((a,x)=>a+x.q,0)");b2.click();W(100);ok('por todas de uma vez',J("ENCONTRO.L.reduce((a,x)=>a+x.q,0)")==n0+q and 'Moderada' in G.locator('.encd').inner_text(),G.locator('#encM').inner_text()[:300]);W(1100);ok('avisa que a luta ja esta no ponto','A luta já está moderada' in L(),L()[:200])
    E(G,"act.encmais({dataset:{v:'s:'+SRDMON.find(m=>m.nome==='Tarrasque').id}})");W(1200);ok('avisa que passou','já passou de moderada' in L() and G.locator('#encS .enci').count()==0,L()[:200]);G.fill('#enc-q','ogro');W(200);ok('na busca diz que nao cabe','não cabe mais nesta luta' in L(),L()[:200]);G.fill('#enc-q','')
    while G.locator('.encx').count(): G.locator('[data-a=encq][data-v="-1"]').last.click()
    W(200);ok('tirar tudo volta ao comeco','Uma basta' in L() and 'Para 4 personagens' in L(),L()[:200])
    G.click('[data-a=encgrupo][data-v=mesa]');W(200);G.set_viewport_size({'width':390,'height':844});W(300);G.screenshot(path=os.path.join(SAIDA,'grupo3.png'));ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391&&document.querySelector('.encw').scrollWidth<=document.querySelector('.encw').clientWidth+1"))
    E(G,"membrosDaMesa.forEach(m=>{m.ficha=null});Object.keys(fichasEmCache).forEach(k=>delete fichasEmCache[k]);ENCONTRO.pcs=null;abreEncontro()");W(300);ok('sem fichas: escolher os niveis','Ninguém trouxe ficha' in g() and G.input_value('#enc-p')=='1, 1, 1, 1',g())
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
