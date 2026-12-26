"""Sugestoes do Montar encontro pelo nivel e tamanho do grupo (mod/mesa/175). Uso: python testes/sugestoes_do_encontro.py"""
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
    ruins=J("(()=>{let r=0,vazios=[];for(const n of [1,2,3,5,8,11,15,20])for(const q of [1,2,4,6])for(const sis of ['2014','2024'])ENCONTRO_XP[sis].n.forEach((_,d)=>{const p={sis,pcs:Array(q).fill(n),dificuldade:d},e=encaixesDoGrupo(p);let ha=0;encontroTodos().forEach(([,c])=>{const x=e(c.nd);if(!x.quantas)return;ha++;const k=encontroCalcula(sis,p.pcs,[{nd:c.nd,q:x.quantas}]);if(k.d!==d||x.quantas>q*2||desafioEmNumero(c.nd)>n+(n<5?2:4))r++});if(!ha)vazios.push([sis,n,q,d])});return [r,vazios]})()")
    ok('tudo o que sugere da a dificuldade pedida, em qualquer grupo',ruins[0]==0,ruins[0]);print('grupos sem nenhuma sugestao:',ruins[1]);ok('quase todo grupo tem sugestao',len(ruins[1])<=12,len(ruins[1]))
    E(G,"act.encabrir()");W(900);G.click('[data-a=encgrupo][data-v=niveis]');G.fill('#enc-p','5, 5, 5, 5');W(300);tx=L();ok('diz para quem e a lista','4 personagens de nível 5' in tx and 'luta moderada' in tx,tx[:200]);ok('separa por quantidade','Uma basta' in tx and 'De 2 a 4' in tx and 'Em bando' in tx,tx[:300]);ok('mistura niveis de desafio',len(set(J("[...document.querySelectorAll('#encS .enci')].map(b=>String(monstroDoEncontro(b.dataset.v).nd))")))>=5);ok('nada forte demais nem fraco','forte demais' not in tx and 'fraca' not in tx)
    nd=lambda:J("[...document.querySelectorAll('#encS .enci')].map(b=>desafioEmNumero(monstroDoEncontro(b.dataset.v).nd))");a=nd();G.screenshot(path=os.path.join(SAIDA,'sugestoes1.png'))
    G.fill('#enc-p','1, 1, 1, 1');W(300);b_=nd();ok('mudar o nivel muda a lista na hora',max(b_)<max(a) and max(b_)<=3,(max(a),max(b_)));G.fill('#enc-p','15, 15, 15, 15');W(300);c=nd();ok('grupo forte nao recebe bicho fraco',min(c)>=2,min(c))
    G.fill('#enc-p','5, 5');W(200);d=nd();ok('grupo menor, criaturas mais fracas',max(d)<=max(a),(max(d),max(a)));G.fill('#enc-p','5, 5, 5, 5');W(200)
    G.select_option('#encp-dificuldade','2');W(200);ok('segue a dificuldade','luta alta' in L() and 'Uma basta' in L() and max(nd())>max(a),L()[:120]);G.select_option('#encp-familia','Dragão');W(200);fam=J("[...new Set([...document.querySelectorAll('#encS .enci')].map(b=>familiaDaCriatura(monstroDoEncontro(b.dataset.v))))]");ok('segue o tipo de criatura',fam in(['Dragão'],[]),fam);G.select_option('#encp-familia','');G.select_option('#encp-dificuldade','1');W(200)
    k=G.locator('#encS .enci').nth(3).inner_text();G.locator('#encS .enci').nth(3).click();W(200);ok('somar uma criatura nao mexe na lista debaixo do dedo',G.locator('#encS .enci').nth(3).inner_text()==k);E(G,"ENCONTRO.L=[];abreEncontro()");W(300)
    G.fill('#enc-q','tarrasque');W(200);ok('a busca acha qualquer uma e avisa','Tarrasque' in L() and 'forte demais' in L(),L());G.fill('#enc-q','rato');W(200);ok('avisa a fraca','fraca para o grupo' in L(),L()[:200]);G.fill('#enc-q','');G.fill('#enc-p','');W(200);ok('sem niveis, pede os niveis','Escreva os níveis' in L(),L())
    G.fill('#enc-p','3, 4, 5');W(200);G.click('[data-a=encsis][data-v="2014"]');W(400);ok('nas regras de 2014 tambem','níveis 3 a 5' in L() and 'luta média' in L(),L()[:200])
    G.set_viewport_size({'width':390,'height':844});W(300);G.locator('#encS').scroll_into_view_if_needed();G.screenshot(path=os.path.join(SAIDA,'sugestoes2.png'));ok('cabe no celular',G.evaluate("()=>document.documentElement.scrollWidth<=391"))
    ok('sem erro de pagina',not errs,errs);b.close()
print(f"{F[0]} ok, {F[1]} falhas");sys.exit(1 if F[1] else 0)
