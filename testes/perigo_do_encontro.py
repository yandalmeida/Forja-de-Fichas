"""Leitura do perigo ao montar o encontro e antes de comecar o combate (mod/mesa/173). Uso: python testes/perigo_do_encontro.py"""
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
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    ok('media dos dados',J(G,"['2d6+3','1d8','d4-1','10','1d6+1d4+2'].map(mediaDosDados)")==[10,4.5,1.5,10,8],J(G,"['2d6+3','1d8','d4-1','10','1d6+1d4+2'].map(mediaDosDados)"))
    g=J(G,"golpeMaisForte(SRDMON.find(m=>m.nome==='Ogro'))");ok('golpe mais forte do Ogro',g['media']==13,g)
    r=J(G,"SRDMON.map(m=>[m.nd,golpeMaisForte(m).media,m.nome]).filter(x=>!(x[1]>=0)||x[1]>400)");ok('todo o bestiario da um numero',r==[],r[:5])
    P2=lambda d,cr,nv,pj:J(G,"perigoDoEncontro({d:%d,n:%d},%s.map(([n,q])=>({criatura:SRDMON.find(m=>m.nome===n),q})),%s,%s)"%(d,sum(q for _,q in cr),json.dumps(cr),json.dumps(nv),json.dumps(pj)))
    pj=lambda *v:[{'nome':n,'nivel':3,'pv':a,'max':30} for n,a in zip(['Lia','Bram','Téo','Iva'],v)]
    r=P2(1,[['Ogro',1]],[3]*4,pj(30,30,30,30));ok('grupo inteiro: segue o XP',r['nome']=='Luta equilibrada' and any('cair rápido' in m for m in r['motivos']),r)
    r=P2(1,[['Ogro',1]],[3]*4,pj(9,12,30,30));ok('avisa quem cai num golpe e sobe o perigo',r['nome']=='Luta dura' and 'Lia e Bram' in r['motivos'][0] and '13' in r['motivos'][0],r)
    r=P2(1,[['Ogro',1]],[3]*4,pj(5,5,5,5));ok('grupo muito ferido: perigosa',r['nome']=='Luta perigosa' and any('17% da vida' in m for m in r['motivos']),r)
    r=P2(0,[['Goblin Guerreiro' if E(G,"!!SRDMON.find(m=>m.nome==='Goblin Guerreiro')") else E(G,"SRDMON.find(m=>/Goblin/.test(m.nome)).nome"),9]],[3]*4,pj(30,30,30,30));ok('muitas criaturas',any('9 criaturas contra 4' in m for m in r['motivos']),r)
    r=P2(3,[['Tarrasque',1]],[3]*4,[]);ok('ND muito acima, mesmo sem fichas',any('bem acima' in m for m in r['motivos']),r)
    # na janela de montar
    E(G,"abreEncontro()");W(500);ok('vazio nao da palpite','Luta' not in M2(),M2()[-300:]);E(G,"act.encmais({dataset:{v:'s:'+SRDMON.find(m=>m.nome==='Ogro').id}})");W(300);tx=M2();ok('a leitura aparece ao escolher','Para o grupo agora: Luta ' in tx,tx[-500:])
    E(P,"(()=>{const f=fichas.fA;f.pv.atual=4;salvaFicha(f)})()");W(1500);E(G,"desenhaEncontro()");tx=M2();ok('usa a vida de agora','Lia' in tx and 'derrubar' in tx,tx[-500:])
    G.locator('#encM').scroll_into_view_if_needed();G.screenshot(path=os.path.join(SAIDA,'perigo1.png'));G.click('[data-a=encgrupo][data-v=niveis]');G.fill('#enc-p','3, 3, 3');W(300);ok('niveis mudados a mao: nao fala da vida de agora','derrubar' not in G.locator('#encM').inner_text())
    G.set_viewport_size({'width':390,'height':844});W(300);G.locator('#encM').scroll_into_view_if_needed();G.screenshot(path=os.path.join(SAIDA,'perigo2.png'));ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391"));G.set_viewport_size({'width':1400,'height':900});E(G,"fechaJanela()")
    # no painel, antes de comecar
    E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300);pn=lambda g:g.evaluate("()=>[...document.querySelectorAll('.mpov')].map(x=>x.innerText).join(' ')")
    ok('fora de combate o painel nao da palpite','Luta ' not in pn(G),pn(G));E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}})");W(900);tx=pn(G);ok('preparando: le os inimigos do mapa','Luta ' in tx and 'Orc' in tx,tx);G.screenshot(path=os.path.join(SAIDA,'perigo3.png'))
    E(P,"MAPA.iniAb=true;desenhaIniciativa()");W(300);ok('jogador nao ve','Luta ' not in pn(P),pn(P));E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,cid:'c',vez:'x'}})");W(700);ok('com o combate correndo, some','Luta ' not in pn(G))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
