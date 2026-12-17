"""Contramágica, reações que protegem aliados e magias de monstro. Uso: python testes/reacoes.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nroute();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);route();\n}'+h[i+len('\nroute();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=norm(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5},{'c':'mago','n':5}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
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
    for g in(G,P): E(g,"sesAba='mapa';renderSessao()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MP.toks.size')==3 and E(P,'MP.toks.size')==3,(E(G,'MP.toks.size'),E(P,'MP.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()')); ok('ataques por acao = 2',E(P,'nAtaques(minhaFicha())')==2)
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"moSalva({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>moSalva({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"moSalva({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'cbMinhaVez()')); E(P,"MP.iniAb=true;iniRender()"); E(G,"MP.iniAb=true;iniRender()")
    ok('painel de acoes',P.locator('.ecob').count()==1 and G.locator('.ecob').count()==1)
    # ===== preparo =====
    E(P,"cur='fA'")
    M_='#modalroot';eco=lambda g,t:E(g,f"ecoDe(MP.toks.get('{t}'))");PV=lambda:E(P,"minhaFicha().pv.atual");hp=lambda:E(G,"+MP.toks.get('tG').dados.hp")
    foto=lambda g,n:g.screenshot(path=os.path.join(SAIDA,n))
    def limpa():
        for g in(G,P):E(g,"RP.ped.forEach(s=>s.fim(null));RP.fila=[];MP.rq=[];rqGrava();ajGrava([]);MP.aoe=null;aoeBoxRender();closeModal();$('#toast').classList.remove('show')")
        E(G,"svs().length&&moApaga(svs().map(s=>s.id))")
        for t in('tA','tO','tG'):E(G,f"mpDadosSalva(MP.toks.get('{t}'),{{eco:undefined,mu:undefined,cond:[],efs:undefined,hp:60}})")
        W(450)
    RE="{n:'Magia Protetora (3/dia)',atk:'',t:'O mago lança Contramágica ou Escudo Arcano em resposta ao gatilho.'}"
    def mago(tok,con=10,cd=14,re=RE,lado='ini'):
        E(G,f"mpDadosSalva(MP.toks.get('{tok}'),{{lado:'{lado}',mon:{{...MON0(),at:{{for:10,des:10,con:{con},int:20,sab:10,car:10}},nd:'5',ac:[{{n:'Garra',atk:5,dano:'1d6',td:'cortante',t:'',al:'alcance 1,5 m'}},{{n:'Conjuração',atk:'',t:'O mago lança uma das magias a seguir (CD de salvaguarda {cd}, +7 para acertar com ataques mágicos): — À vontade: Luz, Mísseis Mágicos — 2/dia cada: Bola de Fogo (versão de nível 4), Invisibilidade (só em si, nunca em outros)'}}],re:[{re}]}}}})");W(400)
    def ana(js):
        E(P,"(()=>{const f=minhaFicha();cur=f.id;f.slots={};f.pactUsed=0;f.conc='';f.res={};f.tl=[];f.pv.atual=calc(f).pv;"+js+";save(f)})()")
        for _ in range(100):
            W(200);E(G,"sesTM=0") if _%10==9 else 0
            k=lambda g,f:E(g,"(()=>{const f="+f+";return JSON.stringify([f.sis,f.classes,f.tl,f.magias,f.slots,f.res].map(x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.entries(x).filter(e=>+e[1]).sort():x))})()")
            if k(G,"mpFicha('ana').f")==k(P,"norm(clone(minhaFicha()))"):break
        else:print('ficha nao chegou ao mestre')
    def vez(q):
        for _ in range(8):
            if E(G,f"iniVezTok(MP.toks.get('{q}'))"):break
            E(G,"iniAvanca(1)");W(400)
        limpa()
    usa=lambda g,q:(g.locator(f'#rpm [data-v="{q}"]').click(timeout=3000),W(900))
    pede=lambda g:g.locator('#rpm').inner_text() if g.locator('#rpm').count() else ''
    conj=lambda n,l:(E(P,f"CB.mag=null;castMenu(F().magias.findIndex(m=>m.nome==='{n}'))"),W(200),P.locator(f"{M_} [data-a=docast][data-k=slot][data-l='{l}']").first.click(),W(700))
    monc=lambda t,n:(E(G,f"alvoSet(['tA']);monCast('{t}',monMagias(mpInfo(MP.toks.get('{t}')).mon).L.findIndex(x=>x.n==='{n}'))"),W(800))
    E(P,"(()=>{const f=minhaFicha();f.slots={3:1};f.res={zz:2};save(f)})()");W(700);ok('gasto de espacos e usos chega na hora',E(G,"mpFicha('ana').f.slots[3]+mpFicha('ana').f.res.zz")==3)
    # ===== leitura da conjuracao =====
    x=E(G,"JSON.stringify(SRDMON.filter(m=>['ac','tr','bo'].some(g=>(m[g]||[]).some(x=>/conjura/i.test(x.n||'')&&/vontade/i.test(x.t||'')))).filter(m=>{const g=monMagias(m);return!g||!g.L.length||g.L.some(x=>x.n.length>45||/[()]/.test(x.n))}).map(m=>m.nome))");ok('le a conjuracao de todos os monstros',x=='[]',x)
    # ===== jogadora conjura, monstro interrompe =====
    mago('tO',1,40);ana("f.sis='2024';f.classes=[{c:'mago',n:9}];f.magias=[{nome:'Bola de Fogo',nv:3},{nome:'Contramágica',nv:3},{nome:'Mísseis Mágicos',nv:1},{nome:'Invisibilidade',nv:2}]");vez('tA')
    conj('Invisibilidade',2);ok('mestre recebe o pedido','Interromper a magia' in pede(G) and 'Invisibilidade' in pede(G),pede(G));ok('jogadora ve que esta aguardando','Alguém pode reagir' in P.locator(M_).inner_text());ok('nada gasto enquanto espera',not E(P,"+(F().slots[2]||0)"));foto(G,'cm1.png');foto(P,'cm2.png')
    P.evaluate('()=>{window.__g=crypto.getRandomValues;window.__m=Math.random;Math.random=()=>0.3;Crypto.prototype.getRandomValues=function(a){for(let i=0;i<a.length;i++)a[i]=4;return a}}')  # sem 20 natural
    usa(G,0);P.evaluate('()=>{Math.random=window.__m;Crypto.prototype.getRandomValues=window.__g}');ok('interrompida: na regra 2024 o espaco volta, a acao nao',not E(P,"+(F().slots[2]||0)") and eco(P,'tA').get('ac')==1 and 'foi interrompida' in P.locator('#toast').inner_text(),(E(P,"F().slots"),eco(P,'tA'),P.locator('#toast').inner_text()));foto(P,'cm2b.png')
    ok('reacao e uso do dia do monstro gastos',eco(G,'tO').get('re')==1 and E(G,"(muDe(MP.toks.get('tO')).dia||{})['re.0']")==1);ok('janelas fecharam',P.locator(M_).inner_text()=='' and G.locator(M_).inner_text()=='');ok('a magia nao fez efeito','invisivel' not in E(P,"condDe(MP.toks.get('tA')).join()"))
    E(G,"mpDadosSalva(MP.toks.get('tA'),{eco:undefined})");W(300);conj('Invisibilidade',2);ok('monstro sem reacao: magia sai direto',E(P,"+F().slots[2]")==1 and not pede(G),E(P,"F().slots"))
    limpa();conj('Invisibilidade',2);usa(G,-1);ok('deixar passar: magia sai',E(P,"+F().slots[2]")==2,E(P,"F().slots"))
    limpa();E(P,"CB.mag=null;castMenu(0,true)");W(200);P.locator(f"{M_} [data-a=docast][data-k=slot][data-l='3']").click();W(600);ok('area so abre depois da resposta',not E(P,"!!MP.aoe") and 'Bola de Fogo' in pede(G));usa(G,-1);ok('e abre',E(P,"!!MP.aoe"))
    limpa();E(G,"(()=>{const t=MP.toks.get('tO');t.x+=70*14;return movGrava(t)})()");W(300);conj('Invisibilidade',2);ok('a mais de 18 m nao pergunta',not pede(G));E(G,"(()=>{const t=MP.toks.get('tO');t.x-=70*14;return movGrava(t)})()")
    limpa();E(G,"window.__ou=rpOuve;rpOuve=()=>{}");ana("");conj('Invisibilidade',2);W(3500);ok('mestre fora do ar: segue em 3 s',E(P,"+F().slots[2]")==1 and P.locator(M_).inner_text()=='',(E(P,"F().slots"),P.locator(M_).inner_text()));E(G,"rpOuve=window.__ou")
    # ===== monstro conjura, jogadora interrompe =====
    mago('tO',1,14,'');vez('tO');E(P,"(()=>{const f=F();f.sis='2014';f.slots={};save(f)})()");W(800)
    monc('tO','Bola de Fogo');tx=pede(P);ok('regra 2014: escolhe o espaco','espaço de 3º' in tx and 'espaço de 4º' in tx and '4º círculo' in tx,tx);foto(P,'cm3.png')
    P.locator('#rpm button:has-text("espaço de 4º")').click();W(900);ok('4o contra 4o interrompe e gasta o espaco',E(P,"+F().slots[4]")==1 and eco(P,'tA').get('re')==1 and E(G,"svs().length")==0,(E(P,"F().slots"),eco(P,'tA'),E(G,"svs().length")));ok('uso diario do monstro gasto',E(G,"(muDe(MP.toks.get('tO')).dia||{})['mg.bola de fogo']")==1)
    limpa();monc('tO','Bola de Fogo');usa(P,-1);ok('deixou passar: salvaguarda pedida com a CD do monstro',E(G,"svs().some(s=>/Bola de Fogo/.test(s.dados.nome)&&s.dados.cd===14&&s.dados.dano.expr==='8d6+1d6')"),E(G,"JSON.stringify(svs().map(s=>s.dados))"))
    limpa();E(G,"mpDadosSalva(MP.toks.get('tO'),{mu:{dia:{'mg.bola de fogo':2}}})");W(300);monc('tO','Bola de Fogo');ok('usos do dia acabaram','Indisponível' in G.locator(M_).inner_text())
    limpa();E(G,"alvoSet(['tA']);monCast('tO',0)");W(400);ok('truque nao pergunta',not pede(P))
    limpa();E(G,"act.mpmonver({dataset:{v:'tO'}})");W(400);ok('botoes de magia na ficha do monstro',G.locator('[data-a=moncast]').count()==4);foto(G,'cm4.png')
    E(P,"(()=>{const f=F();f.sis='2024';f.slots={};save(f)})()");W(600);limpa();monc('tO','Invisibilidade');usa(P,0);ok('regra 2024: monstro com CON 1 rola',E(P,"+F().slots[3]")==1 and eco(P,'tA').get('re')==1,E(P,"F().slots"))
    # cadeia
    mago('tG');limpa();monc('tO','Bola de Fogo');s3=E(P,"+F().slots[3]||0");usa(P,0);ok('a contramagica tambem pode ser interrompida','Contramágica' in pede(G),pede(G));usa(G,-1);ok('cadeia termina',E(G,"RP.ped.size")+E(P,"RP.ped.size")==0 and E(P,"+F().slots[3]")==s3+1,(E(P,"F().slots"),s3))
    # ===== jogadora protege um aliado do mestre =====
    E(G,"mpDadosSalva(MP.toks.get('tG'),{lado:'ali',mon:undefined});");E(G,"(()=>{const t=MP.toks.get('tG'),a=MP.toks.get('tA');t.x=a.x;t.y=a.y+70;return movGrava(t)})()");limpa()
    bate=lambda v,t,n,m=0,a=0,ca=12,tok='tG':(E(G,f"danoAplica('{tok}',{v},'cortante','Garra',false,true,0,{{t:{t},n:{n},m:{m},a:{a},ca:{ca},s:'tO',c:true}})"),W(800))
    ana("f.classes=[{c:'guerreiro',n:9}];f.tl=[{k:'intercepta'}];f.magias=[]");bate(9,15,10);ok('interceptacao oferecida e dano segurado','Interceptação' in pede(P) and hp()==60,(pede(P),hp()));foto(P,'cm5.png');usa(P,0);ok('reduz 1d10+PB e gasta a reacao',hp()>=56 and eco(P,'tA').get('re')==1,(hp(),eco(P,'tA')))
    limpa();bate(9,15,10);usa(P,-1);ok('deixar passar: dano inteiro',hp()==51 and not eco(P,'tA').get('re'),hp())
    limpa();E(P,"ecoSet(MP.toks.get('tA'),{re:1})");W(300);bate(9,15,10);ok('reacao ja usada: nao pergunta',not pede(P) and hp()==51,hp())
    limpa();ana("f.classes=[{c:'paladino',n:7,sk:'xge_redencao',sub:'Redenção'}]");pv=PV();bate(9,15,10);usa(P,0);ok('aura do guardiao recebe no lugar',hp()==60 and PV()==pv-9,(hp(),pv,PV()))
    limpa();ana("f.classes=[{c:'mago',n:9,sk:'abjurador',sub:'Abjurador'}]");bate(9,15,10);usa(P,0);ok('protecao projetada absorve',hp()==60 and E(P,"+F().res.protecao")==9,(hp(),E(P,"F().res")))
    limpa();ana("f.classes=[{c:'bardo',n:9,sk:'conhecimento',sub:'Conhecimento'}]");bate(9,12,10);tx=pede(P);ok('palavras cortantes: ataque ou dano','no ataque' in tx and 'no dano' in tx,tx);usa(P,0);ok('12 contra CA 12: erra e gasta inspiracao',hp()==60 and E(P,"+F().res.insp")==1,(hp(),E(P,"F().res")))
    limpa();ana("f.classes=[{c:'clerigo',n:9,sk:'luz',sub:'Luz'}]");bate(9,30,15,-1);ok('ataque ja com desvantagem: clarao nao aparece',not pede(P) and hp()==51,hp());limpa();bate(9,20,18,1,2);usa(P,0);ok('com vantagem vale o primeiro dado',hp()==60 and E(P,"+F().res.clarao")==1,(hp(),E(P,"F().res")))
    limpa();ana("");pv=PV();bate(5,20,18,1,2,12,'tA');tx=P.locator('#rcm').inner_text() if P.locator('#rcm').count() else '';ok('clarao protetor tambem em si','Clarão Protetor' in tx,tx);P.locator('#rcm [data-v="0"]').click();W(700);ok('e o ataque erra',PV()==pv,(pv,PV()))
    limpa();ana("");E(P,"modal('<p>outra janela</p>')");bate(9,30,15);ok('nao cobre outra janela','outra janela' in P.locator(M_).inner_text() and hp()==60);E(P,"closeModal()");W(700);ok('aparece quando ela fecha','Clarão' in pede(P));usa(P,-1)
    limpa();E(P,"window.__ou=rpOuve;rpOuve=()=>{}");bate(9,30,15);W(3500);ok('jogador sem resposta: segue em 3 s',hp()==51,hp());E(P,"rpOuve=window.__ou")
    limpa();bate(9,30,15);ok('segurou',hp()==60 and E(G,"ajLe().length")==1);G.reload();W(1500);E(G,"sesAba='mapa';renderSessao()");W(1600);E(G,"moTick()");[W(400) for _ in range(25) if hp()==60];ok('recarregar nao perde o dano segurado',hp()==51 and E(G,"ajLe().length")==0,(hp(),E(G,"ajLe().length")))
    limpa();E(G,"mpDadosSalva(MP.toks.get('tG'),{lado:'ini'})");W(300);bate(9,30,15);ok('inimigo nao e protegido',not pede(P) and hp()==51,hp())
    ok('monstro com Escudo Arcano',E(G,"(()=>{const t=MP.toks.get('tO');t.dados.mon.re=["+RE+"];return reacMon(t,9,{t:14,n:8,ca:12}).map(x=>x.n).join()})()")=='Escudo Arcano')
    ok('sem erros de pagina',not errs,errs);b.close()
print(F)
sys.exit(1 if F[1] or F[0]<40 else 0)
