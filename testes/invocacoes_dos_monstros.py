"""Criaturas chamadas por monstros e começar o combate com um toque (mod/mesa/167 e 168). Uso: python testes/invocacoes_dos_monstros.py"""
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
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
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
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))



    for g in (G,P): g.evaluate("()=>Promise.all([modulo('oficina'),modulo('mesa')])")
    W()

    ids=J(G,"Object.fromEntries(monstrosDoLivro().map(m=>[m.nome,m.id]))")
    def nova(nome,**col):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%ids[nome]);W(900);t=next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
        E(G,"gravaObjeto({id:'ie-%s',tipo:'ie',dono:'gm',dados:{n:'M',v:3,d:0,tok:'%s'}})"%(t,t));W(300);vez(t);return t
    def vez(t): E(G,"(()=>{const i=objetoDaIniciativa();const e=[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='ie'&&(o.dados.tok==='%s'||(o.dados.toks||[]).includes('%s')));i.dados.vez=e.id;gravaObjeto(i)})()"%(t,t));W(400)
    def usa(t,g,nome): E(G,"(()=>{const t=MAPA.toks.get('%s');fechaJanela();salvaDadosDoToken(t,{eco:undefined});chamaPelaAcao(t,'%s',infoDoToken(t).mon['%s'].findIndex(a=>a.n.startsWith(\"%s\")))})()"%(t,g,g,nome));W(1300)
    chamadas=lambda t:J(G,"[...MAPA.toks.values()].filter(x=>(x.dados||{}).invSrc==='%s').map(x=>({id:x.id,n:x.dados.mon.nome,hp:x.dados.hp,o:x.oculto,lado:ladoDe(x),ini:(e=>e&&[e.dados.v,e.dados.d])(entradaDoToken(x))}))"%t)
    apaga=lambda t:(E(G,"tokenApagar([...MAPA.toks.values()].filter(x=>x.id==='%s'||(x.dados||{}).invSrc==='%s').map(x=>x.id))"%(t,t)),W(700))
    # ---- pela ação
    esp=nova('Espectro Sombrio');usa(esp,'ac','Criar Espectro');c=chamadas(esp)
    ok('Criar Espectro põe um Espectro, do lado dele, logo depois na iniciativa',len(c)==1 and c[0]['n']=='Espectro' and c[0]['hp']==22 and c[0]['ini']==[3,-0.5] and c[0]['lado']=='ini',c)
    E(G,"fechaJanela();monstrosMostrados['tk_%s']={...monstroVazio(),...infoDoToken(MAPA.toks.get('%s')).mon,id:'tk_%s'}"%(esp,esp,esp));ok('a ficha tem o botão',"Chamar Espectro" in E(G,"fichaDoMonstroHTML(monstrosMostrados['tk_%s'])"%esp))
    E(G,"(async()=>{const t=MAPA.toks.get('%s');for(let i=0;i<8;i++)await chamaCriaturas(t,leInvocacao(infoDoToken(t).mon.ac.find(a=>/Criar/.test(a.n))))})()"%esp);W(4500);ok('nunca passa de sete',len(chamadas(esp))==7,len(chamadas(esp)));apaga(esp)
    fur=nova('Furbolg Totêmico');usa(fur,'bo','Totem Abrasador');c=chamadas(fur);ok('o totem tem PV e ataque próprios',len(c)==1 and c[0]['hp']==10 and J(G,"MAPA.toks.get('%s').dados.mon.ac[0].dano"%c[0]['id'])=='4d6',c)
    W(3200);E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:0});vigiaCriaturasChamadas()"%fur);W(900);ok('e some quando o dono cai',chamadas(fur)==[],chamadas(fur));apaga(fur)
    # ---- pela magia
    lich=nova('Lich');E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{eco:undefined});gravaColunasDoToken('%s',{oculto:true});MAPA.toks.get('%s').oculto=true;monstroConjura('%s',monstroMagias(infoDoToken(MAPA.toks.get('%s')).mon).L.findIndex(x=>x.n==='Animar Mortos'))"%(lich,lich,lich,lich,lich));W(700)
    ok('Animar Mortos pergunta o que levantar','Esqueletos' in M2(G) and 'Zumbis' in M2(G),M2(G)[:100]);G.locator('#modalroot [data-a=moninvoca]',has_text='Zumbis').click();W(1200);c=chamadas(lich)
    ok('o zumbi do Lich escondido também entra escondido',len(c)==1 and c[0]['n']=='Zumbi' and c[0]['o'],c);n=J(P,"[...MAPA.toks.values()].filter(t=>!/^t[AOG]$/.test(t.id)).map(t=>[t.nome,t.oculto])");ok('e o jogador não recebe o zumbi',not any('Zumbi' in x[0] for x in n),n);apaga(lich)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{hp:60,cond:[],mon:{...monstroVazio(),nd:'9',ac:[{n:'Conjuração',atk:'',t:'O monstro lança uma das magias a seguir (CD de salvaguarda 15, +7 para acertar): — À vontade: Invocar Dragão, Criar Mortos-Vivos, Luz'}]}})");W(400);vez('tG')
    conjura=lambda n:(E(G,"fechaJanela();salvaDadosDoToken(MAPA.toks.get('tG'),{eco:undefined});monstroConjura('tG',monstroMagias(infoDoToken(MAPA.toks.get('tG')).mon).L.findIndex(x=>x.n==='%s'))"%n),W(700))
    conjura('Invocar Dragão');G.locator('#modalroot [data-a=moninvoca]').first.click();W(1200);c=chamadas('tG');ok('espírito invocado usa o ataque do monstro',len(c)==1 and J(G,"MAPA.toks.get('%s').dados.mon.ac.some(a=>a.atk===7)"%c[0]['id']),c)
    W(3200);E(G,"vigiaCriaturasChamadas()");W(400);ok('fica enquanto ele se concentra',len(chamadas('tG'))==1);E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{cond:[]});vigiaCriaturasChamadas()");W(900);ok('some quando a concentração acaba',chamadas('tG')==[],chamadas('tG'))
    # ---- dividir
    pud=nova('Pudim Negro');hp=J(G,"MAPA.toks.get('%s').dados.hp"%pud);n0=E(G,'MAPA.toks.size');E(G,"fechaJanela();salvaDadosDoToken(MAPA.toks.get('%s'),{eco:undefined});danoAplica('%s',5,'cortante','Espada')"%(pud,pud));W(500)
    ok('corte no Pudim oferece dividir','pode se dividir' in M2(G),M2(G)[:80]);G.locator('[data-a=mondivide]').click();W(1200)
    d=J(G,"[...MAPA.toks.values()].filter(t=>/Pudim/.test(t.nome)).map(t=>[t.dados.mon.tam,t.dados.hp,t.tam,!!entradaDoToken(t)])");ok('vira dois Médios com metade dos PV, os dois na iniciativa',len(d)==2 and all(x[0]=='Médio' and x[1]==hp//2 and x[2]==1 and x[3] for x in d),d)
    ok('gastou a reação',J(G,"economiaDe(MAPA.toks.get('%s')).re"%pud)==1);E(G,"tokenApagar([...MAPA.toks.values()].filter(t=>/Pudim/.test(t.nome)).map(t=>t.id))");W(700)
    # ---- criar na Oficina
    r=J(G,"""(()=>{const m={...monstroVazio(),nd:'3'},a=acaoPronta(m,{n:'Uivo',k:'inv',inv:'Lobo',invQ:'1d4+1',some:'1'}),x=leInvocacao(a);return [x&&x.nome,x&&x.quantos,x&&x.vida,a.t,leituraDoCombate(m,{n:'Uivo',k:'inv',inv:'Lobo',invQ:'2'},'ac').faz[0],faltaNaAcao(m,{k:'inv',inv:'Bicho',invQ:'x'}).length]})()""")
    ok('ação criada na Oficina que chama criaturas',r[:3]==['Lobo','1d4+1',1] and '2 × Lobo' in r[4] and r[5]==2,r)
    r=J(G,"(()=>{const c=montaChefe({base:clone(monstrosDoLivro().find(m=>m.nome==='Ogro')),nome:'C',tema:'bruto',vida:1,fases:0,lendarias:0,resistencias:0,covil:1});return [c.cov[2],c.covil.split('\\\\n')[2],!!leInvocacao({n:'',t:c.covil})]})()");ok('os Reforços do covil já vêm com um capanga da família',r[0]['k']=='inv' and r[2],r)
    # ---- começar com um toque
    E(G,"act.inifim({dataset:{ok:1}})");W(500);E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='ie'||o.tipo==='ini').map(o=>o.id))");W(700)
    lobo="{k:'s:'+monstrosDoLivro().find(m=>m.nome==='Lobo').id,q:2}";E(G,"ENCONTRO.L=[%s];act.encmapa({})"%lobo);W(1500)
    ok('o aviso do encontro oferece começar',G.locator('#toast [data-a=encomeca]').count()==2);E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300);ok('e o painel de combate também','Encontro escondido' in G.locator('body').inner_text() and '2 × Lobo' in G.locator('body').inner_text())
    G.screenshot(path=os.path.join(SAIDA,'encontro_escondido.png'))
    E(G,"(()=>{const b=[...document.querySelectorAll('[data-a=encomeca][data-v=todos]')].pop();b.click()})()");W(3500)
    r=J(G,"[iniciativaLigada(),[...MAPA.toks.values()].filter(t=>/^Lobo/.test(t.nome)).map(t=>[t.oculto,!!entradaDoToken(t),t.dados.enc||0]),!!entradaDoToken(MAPA.toks.get('tA')),encontroEscondido().length]");ok('um toque mostra, rola por todos e começa',r[0] and len(r[1])==2 and all(x==[False,True,0] for x in r[1]) and r[2] and r[3]==0,r)
    W(500);ok('o jogador vê os lobos e o combate começado',E(P,"iniciativaLigada()") and E(P,"document.querySelectorAll('#mapaToks .tok').length")==5,E(P,"document.querySelectorAll('#mapaToks .tok').length"));G.screenshot(path=os.path.join(SAIDA,'combate_comecado.png'))
    v=E(G,'objetoDaIniciativa().dados.vez');E(G,"ENCONTRO.L=[%s];act.encmapa({})"%lobo);W(1500);E(G,"document.querySelector('#toast [data-a=encomeca]').click()");W(2500)
    r=J(G,"[objetoDaIniciativa().dados.vez,objetoDaIniciativa().dados.r,[...MAPA.toks.values()].filter(t=>/^Lobo/.test(t.nome)&&entradaDoToken(t)&&!t.oculto).length]");ok('com a luta correndo, só entram na ordem',r[0]==v and r[2]==4,r)
    # esperar os jogadores
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='ie'||o.tipo==='ini').map(o=>o.id));tokenApagar([...MAPA.toks.values()].filter(t=>/^Lobo/.test(t.nome)).map(t=>t.id))");W(900)
    E(G,"ENCONTRO.L=[%s];act.encmapa({})"%lobo);W(1500);G.locator('#toast [data-a=encomeca][data-v=espera]').click();W(2500)
    r=J(G,"[iniciativaLigada(),objetoDaIniciativa().dados.prep,!!entradaDoToken(MAPA.toks.get('tA')),[...MAPA.toks.values()].filter(t=>/^Lobo/.test(t.nome)&&entradaDoToken(t)).length]");ok('ou espera os jogadores rolarem',r==[False,True,False,2],r)
    ok('sem erro de página',not errs,errs[:3]);b.close()
print('%d ok, %d falhas'%(F[0],F[1]));sys.exit(1 if F[1] else 0)
