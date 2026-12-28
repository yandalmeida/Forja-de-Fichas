"""Contramágica, reações que protegem aliados e magias de monstro. Uso: python testes/reacoes.py"""
import os,sys,json,time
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
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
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
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()')); ok('ataques por acao = 2',E(P,'quantosAtaques(minhaFicha())')==2)
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()')); E(P,"MAPA.iniAb=true;desenhaIniciativa()"); E(G,"MAPA.iniAb=true;desenhaIniciativa()")
    ok('painel de acoes',P.locator('.ecob').count()==1 and G.locator('.ecob').count()==1)
    # ===== preparo =====
    E(P,"idDaFichaAberta='fA'")
    M_='#modalroot';eco=lambda g,t:E(g,f"economiaDe(MAPA.toks.get('{t}'))");PV=lambda:E(P,"minhaFicha().pv.atual");hp=lambda:E(G,"+MAPA.toks.get('tG').dados.hp")
    foto=lambda g,n:g.screenshot(path=os.path.join(SAIDA,n))
    def limpa():
        for g in(G,P):E(g,"REACOES_PEDIDAS.ped.forEach(s=>s.fim(null));REACOES_PEDIDAS.fila=[];MAPA.rq=[];gravaPedidos();ajudaGrava([]);MAPA.aoe=null;desenhaAreaCaixa();fechaJanela();$('#toast').classList.remove('show')")
        E(G,"salvaguardasPedidas().length&&apagaObjetos(salvaguardasPedidas().map(s=>s.id))")
        for t in('tA','tO','tG'):E(G,f"salvaDadosDoToken(MAPA.toks.get('{t}'),{{eco:undefined,mu:undefined,cond:[],efs:undefined,hp:60,temp:0}})")
        W(450)
    RE="{n:'Magia Protetora (3/dia)',atk:'',t:'O mago lança Contramágica ou Escudo Arcano em resposta ao gatilho.'}"
    def mago(tok,con=10,cd=14,re=RE,lado='ini'):
        E(G,f"salvaDadosDoToken(MAPA.toks.get('{tok}'),{{lado:'{lado}',mon:{{...monstroVazio(),at:{{for:10,des:10,con:{con},int:20,sab:10,car:10}},nd:'5',ac:[{{n:'Garra',atk:5,dano:'1d6',td:'cortante',t:'',al:'alcance 1,5 m'}},{{n:'Conjuração',atk:'',t:'O mago lança uma das magias a seguir (CD de salvaguarda {cd}, +7 para acertar com ataques mágicos): — À vontade: Luz, Mísseis Mágicos — 2/dia cada: Bola de Fogo (versão de nível 4), Invisibilidade (só em si, nunca em outros)'}}],re:[{re}]}}}})");W(400)
    def ana(js):
        E(P,"(()=>{const f=minhaFicha();idDaFichaAberta=f.id;f.slots={};f.pactUsed=0;f.conc='';f.res={};f.tl=[];f.pv.atual=calcula(f).pv;"+js+";salvaFicha(f)})()")
        for _ in range(100):
            W(200);E(G,"relogioDosMembros=0") if _%10==9 else 0
            k=lambda g,f:E(g,"(()=>{const f="+f+";return JSON.stringify([f.sis,f.classes,f.tl,f.magias,f.slots,f.res].map(x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.entries(x).filter(e=>+e[1]).sort():x))})()")
            if k(G,"fichaDoMembro('ana').f")==k(P,"arrumaFicha(clone(minhaFicha()))"):break
        else:print('ficha nao chegou ao mestre')
    def vez(q):
        for _ in range(8):
            if E(G,f"ehAVezDoToken(MAPA.toks.get('{q}'))"):break
            E(G,"iniciativaAvanca(1)");W(400)
        limpa()
    usa=lambda g,q:(g.locator(f'#rpm [data-v="{q}"]').click(timeout=3000),W(900))
    pede=lambda g:g.locator('#rpm').inner_text() if g.locator('#rpm').count() else ''
    conj=lambda n,l:(E(P,f"COMBATE.mag=null;menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{n}'))"),W(200),P.locator(f"{M_} [data-a=docast][data-k=slot][data-l='{l}']").first.click(),W(700))
    monc=lambda t,n:(E(G,f"marcaAlvos(['tA']);monstroConjura('{t}',monstroMagias(infoDoToken(MAPA.toks.get('{t}')).mon).L.findIndex(x=>x.n==='{n}'))"),W(800))
    E(P,"(()=>{const f=minhaFicha();f.slots={3:1};f.res={zz:2};salvaFicha(f)})()");W(700);ok('gasto de espacos e usos chega na hora',E(G,"fichaDoMembro('ana').f.slots[3]+fichaDoMembro('ana').f.res.zz")==3)
    # @parte 1
    # ===== leitura da conjuracao =====
    x=E(G,"JSON.stringify(SRDMON.filter(m=>['ac','tr','bo'].some(g=>(m[g]||[]).some(x=>/conjura/i.test(x.n||'')&&/vontade/i.test(x.t||'')))).filter(m=>{const g=monstroMagias(m);return!g||!g.L.length||g.L.some(x=>x.n.length>45||/[()]/.test(x.n))}).map(m=>m.nome))");ok('le a conjuracao de todos os monstros',x=='[]',x)
    # ===== jogadora conjura, monstro interrompe =====
    mago('tO',1,40);ana("f.sis='2024';f.classes=[{c:'mago',n:9}];f.magias=[{nome:'Bola de Fogo',nv:3},{nome:'Contramágica',nv:3},{nome:'Mísseis Mágicos',nv:1},{nome:'Invisibilidade',nv:2}]");vez('tA')
    conj('Invisibilidade',2);ok('mestre recebe o pedido','Interromper a magia' in pede(G) and 'Invisibilidade' in pede(G),pede(G));ok('jogadora ve que esta aguardando','Alguém pode reagir' in P.locator(M_).inner_text());ok('nada gasto enquanto espera',not E(P,"+(fichaAberta().slots[2]||0)"));foto(G,'cm1.png');foto(P,'cm2.png')
    P.evaluate('()=>{window.__g=crypto.getRandomValues;window.__m=Math.random;Math.random=()=>0.3;Crypto.prototype.getRandomValues=function(a){for(let i=0;i<a.length;i++)a[i]=4;return a}}')  # sem 20 natural
    usa(G,0);P.evaluate('()=>{Math.random=window.__m;Crypto.prototype.getRandomValues=window.__g}');ok('interrompida: na regra 2024 o espaco volta, a acao nao',not E(P,"+(fichaAberta().slots[2]||0)") and eco(P,'tA').get('ac')==1 and 'foi interrompida' in P.locator('#toast').inner_text(),(E(P,"fichaAberta().slots"),eco(P,'tA'),P.locator('#toast').inner_text()));foto(P,'cm2b.png')
    ok('reacao e uso do dia do monstro gastos',eco(G,'tO').get('re')==1 and E(G,"(usosDoToken(MAPA.toks.get('tO')).dia||{})['re.0']")==1);ok('janelas fecharam',P.locator(M_).inner_text()=='' and G.locator(M_).inner_text()=='');ok('a magia nao fez efeito','invisivel' not in E(P,"condicoesDe(MAPA.toks.get('tA')).join()"))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(300);conj('Invisibilidade',2);ok('monstro sem reacao: magia sai direto',E(P,"+fichaAberta().slots[2]")==1 and not pede(G),E(P,"fichaAberta().slots"))
    limpa();conj('Invisibilidade',2);usa(G,-1);ok('deixar passar: magia sai',E(P,"+fichaAberta().slots[2]")==2,E(P,"fichaAberta().slots"))
    limpa();E(P,"COMBATE.mag=null;menuDeConjurar(0,true)");W(200);P.locator(f"{M_} [data-a=docast][data-k=slot][data-l='3']").click();W(600);ok('area so abre depois da resposta',not E(P,"!!MAPA.aoe") and 'Bola de Fogo' in pede(G));usa(G,-1);ok('e abre',E(P,"!!MAPA.aoe"))
    limpa();E(G,"(()=>{const t=MAPA.toks.get('tO');t.x+=70*14;return gravaMovimento(t)})()");W(300);conj('Invisibilidade',2);ok('a mais de 18 m nao pergunta',not pede(G));E(G,"(()=>{const t=MAPA.toks.get('tO');t.x-=70*14;return gravaMovimento(t)})()")
    limpa();E(G,"COMBATE.foraDoAr=true");ana("");conj('Invisibilidade',2);W(3500);ok('mestre fora do ar: segue em 3 s',E(P,"+fichaAberta().slots[2]")==1 and P.locator(M_).inner_text()=='',(E(P,"fichaAberta().slots"),P.locator(M_).inner_text()));E(G,"COMBATE.foraDoAr=false")
    # ===== monstro conjura, jogadora interrompe =====
    E(G,"localStorage.areaAuto='0'")
    mago('tO',1,14,'');vez('tO');E(P,"(()=>{const f=fichaAberta();f.sis='2014';f.slots={};salvaFicha(f)})()");W(800)
    monc('tO','Bola de Fogo');tx=pede(P);ok('regra 2014: escolhe o espaco','espaço de 3º' in tx and 'espaço de 4º' in tx and '4º círculo' in tx,tx);foto(P,'cm3.png')
    P.locator('#rpm button:has-text("espaço de 4º")').click();W(900);ok('4o contra 4o interrompe e gasta o espaco',E(P,"+fichaAberta().slots[4]")==1 and eco(P,'tA').get('re')==1 and E(G,"salvaguardasPedidas().length")==0,(E(P,"fichaAberta().slots"),eco(P,'tA'),E(G,"salvaguardasPedidas().length")));ok('uso diario do monstro gasto',E(G,"(usosDoToken(MAPA.toks.get('tO')).dia||{})['mg.bola de fogo']")==1)
    limpa();monc('tO','Bola de Fogo');usa(P,-1);ok('deixou passar: salvaguarda pedida com a CD do monstro',E(G,"salvaguardasPedidas().some(s=>/Bola de Fogo/.test(s.dados.nome)&&s.dados.cd===14&&s.dados.dano.expr==='8d6+1d6')"),E(G,"JSON.stringify(salvaguardasPedidas().map(s=>s.dados))"))
    limpa();E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{mu:{dia:{'mg.bola de fogo':2}}})");W(300);monc('tO','Bola de Fogo');ok('usos do dia acabaram','Indisponível' in G.locator(M_).inner_text())
    limpa();E(G,"marcaAlvos(['tA']);monstroConjura('tO',0)");W(400);ok('truque nao pergunta',not pede(P))
    limpa();E(G,"act.mpmonver({dataset:{v:'tO'}})");W(400);ok('botoes de magia na ficha do monstro',G.locator('[data-a=moncast]').count()==4);foto(G,'cm4.png')
    E(P,"(()=>{const f=fichaAberta();f.sis='2024';f.slots={};salvaFicha(f)})()");W(600);limpa();monc('tO','Invisibilidade');usa(P,0);ok('regra 2024: monstro com CON 1 rola',E(P,"+fichaAberta().slots[3]")==1 and eco(P,'tA').get('re')==1,E(P,"fichaAberta().slots"))
    # cadeia
    mago('tG');limpa();monc('tO','Bola de Fogo');s3=E(P,"+fichaAberta().slots[3]||0");usa(P,0);ok('a contramagica tambem pode ser interrompida','Contramágica' in pede(G),pede(G));usa(G,-1);ok('cadeia termina',E(G,"REACOES_PEDIDAS.ped.size")+E(P,"REACOES_PEDIDAS.ped.size")==0 and E(P,"+fichaAberta().slots[3]")==s3+1,(E(P,"fichaAberta().slots"),s3))
    # ===== jogadora protege um aliado do mestre =====
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ali',mon:undefined});");E(G,"(()=>{const t=MAPA.toks.get('tG'),a=MAPA.toks.get('tA');t.x=a.x;t.y=a.y+70;return gravaMovimento(t)})()");limpa()
    bate=lambda v,t,n,m=0,a=0,ca=12,tok='tG':(E(G,f"danoAplica('{tok}',{v},'cortante','Garra',false,true,0,{{t:{t},n:{n},m:{m},a:{a},ca:{ca},s:'tO',c:true}})"),W(800))
    ana("f.classes=[{c:'guerreiro',n:9}];f.tl=[{k:'intercepta'}];f.magias=[]");bate(9,15,10);ok('interceptacao oferecida e dano segurado','Interceptação' in pede(P) and hp()==60,(pede(P),hp()));foto(P,'cm5.png');usa(P,0);ok('reduz 1d10+PB e gasta a reacao',hp()>=56 and eco(P,'tA').get('re')==1,(hp(),eco(P,'tA')))
    limpa();bate(9,15,10);usa(P,-1);ok('deixar passar: dano inteiro',hp()==51 and not eco(P,'tA').get('re'),hp())
    limpa();E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:1})");W(300);bate(9,15,10);ok('reacao ja usada: nao pergunta',not pede(P) and hp()==51,hp())
    limpa();ana("f.classes=[{c:'paladino',n:7,sk:'xge_redencao',sub:'Redenção'}]");pv=PV();bate(9,15,10);usa(P,0);ok('aura do guardiao recebe no lugar',hp()==60 and PV()==pv-9,(hp(),pv,PV()))
    # Marca da Sentinela: os dois trocam de lugar e o golpe acerta quem protege, com o tipo do dano
    ONDE="['tA','tG'].map(id=>{const t=MAPA.toks.get(id);return [t.x,t.y]})";USOS="(()=>{const f=minhaFicha(),c=calcula(f),r=recursosDaFicha(f,c).find(r=>/^Guardião Vigilante/.test(r.n));return r?[r.max,+(f.res||{})[r.id]||0]:null})()"
    limpa();ana("f.sis='2024';f.classes=[{c:'guerreiro',n:9}];f.tl=[{k:'mk_sentinela'}];f.magias=[]");pv=PV();onde=E(G,ONDE);bate(9,15,10);ok('marca da sentinela: oferece a troca','Guardião Vigilante' in pede(P) and 'troca de lugar' in pede(P),pede(P));foto(P,'sentinela.png');usa(P,0);W(500)
    ok('o golpe acerta quem protege',hp()==60 and PV()==pv-9,(hp(),pv,PV()));ok('trocaram de lugar, nas duas telas',E(G,ONDE)==onde[::-1] and E(P,ONDE)==onde[::-1],(onde,E(G,ONDE),E(P,ONDE)))
    ok('gasta 1 uso (proficiencia por descanso longo) e a reacao',E(P,USOS)==[4,1] and eco(P,'tA').get('re')==1,(E(P,USOS),eco(P,'tA')))
    limpa();E(P,"(()=>{const f=minhaFicha(),r=recursosDaFicha(f,calcula(f)).find(r=>/^Guardião Vigilante/.test(r.n));f.res[r.id]=4;salvaFicha(f)})()");W(900);bate(9,15,10);ok('sem usos: nao oferece',not pede(P) and hp()==51,(pede(P),hp()))
    limpa();ana("");E(G,"danoAplica('tG',9,'fogo','Armadilha',false,true,0)");W(700);ok('dano que nao e ataque: nao oferece',not pede(P),pede(P))
    # no acerto, antes do dano: o golpe inteiro muda de alvo, com o efeito extra
    volta=lambda:(E(G,"['tA','tG'].forEach((id,i)=>{const t=MAPA.toks.get(id);[t.x,t.y]=%s[i];gravaMovimento(t)})"%json.dumps(onde)),W(500))
    def golpe():
        G.evaluate('()=>{window.__g=crypto.getRandomValues;window.__m=Math.random;Math.random=()=>0.6;Crypto.prototype.getRandomValues=function(a){for(let i=0;i<a.length;i++)a[i]=12;return a}}')
        E(G,"marcaAlvos(['tG']);danoEsperando=null;COMBATE.livre=true;rolaD20('Orc · Garra',30,{ataque:true,src:'tO',ecoOk:true,cbOk:true,tipo:'cortante',alc:{t:'cac',n:18},cond:['envenenado'],efn:'Veneno da garra',ef:{src:'tO',n:2,q:'fim',anc:'alvo'},after:{label:'Dano · Garra',expr:'9',tipo:'cortante'}})");W(900)
        G.evaluate('()=>{Math.random=window.__m;Crypto.prototype.getRandomValues=window.__g}')
    volta();limpa();ana("f.tl=[{k:'mk_sentinela'}]");pv=PV();golpe();tx=pede(P);ok('ja no acerto oferece a troca','Guardião Vigilante' in tx and 'dano ainda não foi rolado' in tx,tx);usa(P,0);W(700)
    ok('trocam de lugar antes do dano',E(G,ONDE)==onde[::-1] and PV()==pv,(onde,E(G,ONDE),pv,PV()))
    conds=lambda t:E(G,"condicoesDe(MAPA.toks.get('%s')).join()"%t)
    ok('o efeito do golpe vai para quem protegeu','envenenado' in conds('tA') and 'envenenado' not in conds('tG'),(conds('tA'),conds('tG')))
    ok('o dano espera pelo novo alvo',E(G,"danoEsperando&&danoEsperando.alvos.join()")=='tA',E(G,"danoEsperando&&danoEsperando.alvos"))
    E(G,"act.dano()");W(400);E(G,"act.aplicadano({dataset:{v:'todos'}})") if E(G,"!!(MAPA.dnPend&&!MAPA.dnPend.ok)") else 0;W(900)
    ok('e acerta so ele',PV()==pv-9 and hp()==60,(pv,PV(),hp()))
    volta();limpa();golpe();usa(P,-1);W(500);ok('deixar passar: tudo no alvo original','envenenado' in conds('tG') and E(G,"danoEsperando.alvos.join()")=='tG' and E(G,ONDE)==onde,(conds('tG'),E(G,ONDE)))
    E(G,"danoEsperando=null;COMBATE.pend=null;MAPA.dnPend=null")
    # montados: a sela troca de dono
    monta=lambda quem,m:(E(G,"(()=>{const c=MAPA.toks.get('tO'),t=MAPA.toks.get('%s');salvaDadosDoToken(t,{mont:%s})})()"%(quem,"'%s'"%m if m else 'undefined')),W(300))
    cav={'id':'tCv','sessao':'S','dono':'gm','membro':None,'nome':'Cavalo','cor':None,'img':None,'img2':None,'x':onde[0][0],'y':onde[0][1],'tam':2,'oculto':False,'dados':{'hp':30,'max':30,'ca':10,'cond':[]}}
    E(G,"(async()=>{const t=%s;await SUPABASE.from('sessao_tokens').insert(t)})()"%json.dumps(cav));W(1500)
    if E(P,"MAPA.toks.has('tCv')") and E(G,"MAPA.toks.has('tCv')"):
        mont=lambda:E(G,"['tA','tG'].map(id=>(montariaDe(MAPA.toks.get(id))||{}).id||'')")
        volta();limpa();monta('tA','tCv');bate(9,15,10);usa(P,0);W(700);ok('quem protege sai da sela e o aliado monta',mont()==['','tCv'] and E(G,ONDE)==onde[::-1] and hp()==60,(mont(),E(G,ONDE),hp()))
        monta('tG','');volta();limpa();E(G,"(()=>{const c=MAPA.toks.get('tCv'),t=MAPA.toks.get('tG');c.x=t.x;c.y=t.y;return gravaMovimento(c)})()");monta('tG','tCv');bate(9,15,10);usa(P,0);W(700);ok('aliado montado: quem protege toma a sela',mont()==['tCv',''],mont())
        monta('tA','');monta('tG','')
    else: ok('cavalo no mapa',False)
    E(G,"apagaToken&&0") if False else E(G,"(async()=>{await SUPABASE.from('sessao_tokens').delete().eq('id','tCv')})()");W(900);volta()
    limpa();ana("f.sis='2014';f.tl=[];f.especie='marca_sentinela'");bate(9,15,10);tx=pede(P);usa(P,0);ok('especie de 2014: 1 uso',"Guardião Vigilante" in tx and E(P,USOS)==[1,1],(tx,E(P,USOS)))
    E(P,"(()=>{const f=minhaFicha();f.especie='humano';f.sis='2024';salvaFicha(f)})()");E(G,"['tA','tG'].forEach((id,i)=>{const t=MAPA.toks.get(id);[t.x,t.y]=%s[i];gravaMovimento(t)})"%json.dumps(onde));W(600)
    limpa();ana("f.classes=[{c:'mago',n:9,sk:'abjurador',sub:'Abjurador'}]");bate(9,15,10);usa(P,0);ok('protecao projetada absorve',hp()==60 and E(P,"+fichaAberta().res.protecao")==9,(hp(),E(P,"fichaAberta().res")))
    limpa();ana("f.classes=[{c:'bardo',n:9,sk:'conhecimento',sub:'Conhecimento'}]");bate(9,12,10);tx=pede(P);ok('palavras cortantes: ataque ou dano','no ataque' in tx and 'no dano' in tx,tx);usa(P,0);ok('12 contra CA 12: erra e gasta inspiracao',hp()==60 and E(P,"+fichaAberta().res.insp")==1,(hp(),E(P,"fichaAberta().res")))
    limpa();ana("f.classes=[{c:'clerigo',n:9,sk:'luz',sub:'Luz'}]");bate(9,30,15,-1);ok('ataque ja com desvantagem: clarao nao aparece',not pede(P) and hp()==51,hp());limpa();bate(9,20,18,1,2);usa(P,0);ok('com vantagem vale o primeiro dado',hp()==60 and E(P,"+fichaAberta().res.clarao")==1,(hp(),E(P,"fichaAberta().res")))
    limpa();ana("");pv=PV();bate(5,20,18,1,2,12,'tA');tx=P.locator('#rcm').inner_text() if P.locator('#rcm').count() else '';ok('clarao protetor tambem em si','Clarão Protetor' in tx,tx);P.locator('#rcm [data-v="0"]').click();W(700);ok('e o ataque erra',PV()==pv,(pv,PV()))
    limpa();ana("");E(P,"abreJanela('<p>outra janela</p>')");bate(9,30,15);ok('nao cobre outra janela','outra janela' in P.locator(M_).inner_text() and hp()==60);E(P,"fechaJanela()");W(700);ok('aparece quando ela fecha','Clarão' in pede(P));usa(P,-1)
    limpa();E(P,"COMBATE.foraDoAr=true");bate(9,30,15);W(3500);ok('jogador sem resposta: segue em 3 s',hp()==51,hp());E(P,"COMBATE.foraDoAr=false")
    limpa();bate(9,30,15);ok('segurou',hp()==60 and E(G,"ajudaLe().length")==1);G.reload();W(1500);E(G,"abaDaSessao='mapa';desenhaMesa()");W(1600);E(G,"passaObjetosDaMesa()");[W(400) for _ in range(25) if hp()==60];ok('recarregar nao perde o dano segurado',hp()==51 and E(G,"ajudaLe().length")==0,(hp(),E(G,"ajudaLe().length")))
    limpa();E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ini'})");W(300);bate(9,30,15);ok('inimigo nao e protegido',not pede(P) and hp()==51,hp())
    ok('monstro com Escudo Arcano',E(G,"(()=>{const t=MAPA.toks.get('tO');t.dados.mon.re=["+RE+"];return reacaoMonstro(t,9,{t:14,n:8,ca:12}).map(x=>x.n).join()})()")=='Escudo Arcano')
    # ===== sentinela na porta da morte: critico vira acerto normal =====
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ali'})");limpa();ana("f.classes=[{c:'clerigo',n:9,sk:'xge_sepultura',sub:'Sepultura'}]")
    E(G,"danoAplica('tG',20,'cortante','Garra',false,true,true,{t:25,n:20,m:0,a:20,ca:12,s:'tO',c:true,vn:12,vt:20})");W(800);ok('sentinela oferecida com o dano normal','vira acerto normal: 12' in pede(P),pede(P));usa(P,0);ok('entra o dano normal',hp()==48,hp())
    limpa();bate(9,15,10);ok('sem critico nao oferece',not pede(P))
    x=E(P,"(()=>{const q=[...Array(60)].map(()=>rolaPartes([['2d6+3','fogo']],true,''));return q.every(r=>r.norm>=5&&r.norm<=15&&r.total>=r.norm)&&q.some(r=>r.total>r.norm)})()");ok('dano normal de um critico usa metade dos dados',x)
    # ===== auras =====
    limpa();ana("f.classes=[{c:'paladino',n:7,sk:'ancioes',sub:'Anciões'}]");da=lambda tp,v=10,t='tG':E(G,f"danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('{t}')),'{tp}',{v}).v")
    ok('aura dos ancioes protege o aliado',da('necrótico')==5 and da('fogo')==10,(da('necrótico'),da('fogo')));ok('inimigo na aura nao',da('necrótico',10,'tO')==10);ok('a propria ficha conta uma vez so',E(P,"danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('tA')),'psíquico',10).v")==5)
    E(G,"(()=>{const t=MAPA.toks.get('tG');t.y+=70*3;return gravaMovimento(t)})()");W(300);ok('fora da aura nao',da('necrótico')==10);E(G,"(()=>{const t=MAPA.toks.get('tG');t.y-=70*3;return gravaMovimento(t)})()");W(300)
    E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['incapacitado']})");W(500);ok('paladino incapacitado: aura apaga',da('necrótico')==10)
    limpa();ana("f.sis='2014';f.classes=[{c:'paladino',n:7,sk:'phb14_ancioes',sub:'Anciões'}]");ok('2014: so dano de magia',da('fogo;ms')==5 and da('fogo')==10,(da('fogo;ms'),da('fogo')))
    limpa();ana("f.sis='2024';f.classes=[{c:'paladino',n:10,sk:'devocao',sub:'Devoção'}]");E(G,"pedeCondicoes(['tG'],['amedrontado','enfeiticado','caido'],'Teste')");W(500);ok('coragem e devocao barram a condicao',E(G,"MAPA.toks.get('tG').dados.cond.join()")=='caido',E(G,"MAPA.toks.get('tG').dados.cond"))
    E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{auras:[{n:'Aura de Gelo',r:3,cor:'#fff',sv:0,res:'frio'}]})");W(500);ok('aura personalizada com resistencia',da('frio')==5);E(P,"abaDaFicha='combate';window._defOpen=1;idDaFichaAberta='fA';abreFichaRapida&&abreFichaRapida()");W(500);E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{auras:undefined});fechaFichaRapida(true)");W(400)
    # @parte 2
    # ===== ignorar resistencia =====
    ana("f.tl=[{k:'elemental'}];f.ignE=['fogo'];f.classes=[{c:'mago',n:9}];f.armas=[{nome:'Adaga',dado:'1d4',tipo:'perfurante',flag:''}]")
    ok('avisa quando falta escolher o tipo',E(P,"(()=>{const f=clone(minhaFicha());const a=/escolha o tipo do Adepto/.test(defesaPainel(f));f.ignE=[];return!a&&/escolha o tipo do Adepto/.test(defesaPainel(f))})()"))
    I=lambda o='{mag:1}':E(P,f"defesasIgnoradas(minhaFicha(),{o})")
    dc=lambda tp,v=10:E(P,f"danoDepoisDasDefesas([{{tp:'res',t:['fogo','veneno','frio','cortante'],n:'',on:true}}],'{tp}',{v})")
    ok('adepto so em magia',I()=='!fogo,^fogo' and I('{}')=='',(I(),I('{}')));x=dc('fogo;ms'+I());ok('magia de fogo ignora',x['v']==10 and 'ignora' in x['txt'],x);ok('frio nao ignora',dc('frio;ms'+I())['v']==5);ok('imunidade continua',E(P,"danoDepoisDasDefesas([{tp:'imu',t:['fogo'],n:'',on:true}],'fogo;ms!fogo',10).v")==0);ok('por tipo',dc('fogo=6+frio=4;ms!fogo')['v']==8,dc('fogo=6+frio=4;ms!fogo'))
    ok('1 no dado vale 2',E(P,"[...Array(80)].every(()=>rolaPartes([['4d4','fogo']],false,'ms!fogo,^fogo').total>=8)") and E(P,"[...Array(300)].some(()=>rolaPartes([['1d4','frio']],false,'ms!fogo,^fogo').total===1)"));ok('o texto do tipo continua limpo',E(P,"textoDoTipoDeDano('fogo;ms!fogo,^fogo')")=='fogo')
    E(P,"(()=>{const f=minhaFicha();f.tl=[{k:'t_envenenador'},{k:'e_ofensiva'}];f.armas[0].obs='Ignora resistência a frio.';salvaFicha(f)})()");x=I('{w:minhaFicha().armas[0]}');ok('envenenador, dadiva e texto da arma',all(k in x for k in('veneno','cortante','concussão','frio')),x)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{res:'fogo',hp:60,mon:{...MAPA.toks.get('tO').dados.mon,re:[]}})");W(500);E(P,"COMBATE.igProx=false;act.ignresantes({setAttribute(){},textContent:''});MAPA.dnPend={alvos:['tO'],v:8,tipo:'fogo',de:'x'};mostraRolagem({label:'x',total:8,det:'',aplica:true})");W(900);ok('botao ignorar resistencia',E(G,"+MAPA.toks.get('tO').dados.hp")==52,E(G,"+MAPA.toks.get('tO').dados.hp"));E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{res:undefined})")
    # ===== mira das magias de monstro =====
    E(G,"localStorage.areaAuto='1'")
    mago('tO',10,14,'');limpa();ana("");vez('tO');E(G,"marcaAlvos([]);monstroConjura('tO',monstroMagias(infoDoToken(MAPA.toks.get('tO')).mon).L.findIndex(x=>x.n==='Bola de Fogo'))");W(700);ok('abre a mira sem pedir alvo',E(G,"!!MAPA.aoe&&MAPA.aoe.tok==='tO'&&MAPA.aoe.cd===14") and G.locator('#mpAoeBox [data-a=aoeok]').count()==1);G.screenshot(path=os.path.join(SAIDA,'aoe1.png'))
    G.click('#mpAoeBox [data-a=aoecancela]');W(500);ok('cancelar devolve o uso e a acao',not E(G,"(usosDoToken(MAPA.toks.get('tO')).dia||{})['mg.bola de fogo']") and not eco(G,'tO').get('ac'),(E(G,"usosDoToken(MAPA.toks.get('tO'))"),eco(G,'tO')))
    E(G,"monstroConjura('tO',monstroMagias(infoDoToken(MAPA.toks.get('tO')).mon).L.findIndex(x=>x.n==='Bola de Fogo'))");W(600);E(G,"posicionaArea({x:MAPA.toks.get('tA').x,y:MAPA.toks.get('tA').y})");G.click('#mpAoeBox [data-a=aoeok]');W(900);ok('confirma e pede salvaguarda a quem esta dentro',E(G,"salvaguardasPedidas().some(s=>s.dados.cd===14&&s.dados.alvos.includes('tA'))"),E(G,"JSON.stringify(salvaguardasPedidas().map(s=>s.dados))"))
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area'||o.tipo==='sv').map(o=>o.id))");limpa()
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{mon:{...MAPA.toks.get('tO').dados.mon,ac:[{n:'Conjuração',atk:'',t:'CD de salvaguarda 15: — À vontade: Muralha de Fogo'}]}})");W(400);E(G,"monstroConjura('tO',0)");W(600);G.click('#mpAoeBox [data-a=aoeok]');W(700);x=E(G,"JSON.stringify(zonas().map(o=>[o.dados.z.src,o.dados.z.mag,o.dados.z.tr[0].dano&&tipoDoDano(o.dados.z.tr[0].dano)]))");ok('area que fica no mapa pertence ao monstro','"tO"' in x and 'fogo;ms' in x,x);W(4500);ok('e continua enquanto ele se concentra',E(G,"zonas().length")==1);E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:[]})");W(400);E(G,"zonaVigia()");W(500);ok('some quando a concentracao acaba',E(G,"zonas().length")==0)
    # ===== regra de recarga =====
    cfg=lambda k,v:(E(G,f"gravaObjeto({{id:'cfg-'+SESSAO.id,tipo:'cfg',dados:{{...configDoCombate(),{k}:{v}}}}})"),W(500))
    limpa();ana("f.sis='2024';f.classes=[{c:'guerreiro',n:11}];f.tl=[];f.itens=[];f.armas=[{nome:'Pistola',dado:'1d10',tipo:'perfurante',flag:'r',mun:'',props:[]},{nome:'Arco longo',dado:'1d8',tipo:'perfurante',flag:'r',mun:'',props:[]}]");vez('tA')
    at=lambda i:(E(P,f"fechaJanela();idDaFichaAberta='fA';marcaAlvos(['tO']);COMBATE.conf=true;act.atk({{dataset:{{v:'{i}'}}}});COMBATE.conf=false"),W(500));atq=lambda:(eco(P,'tA').get('ac',0),eco(P,'tA').get('atq'))
    at(0);at(0);ok('regra desligada: atira de novo',atq()==(1,1),atq());E(P,"salvaDadosDoToken(meuTokenNaCena(),{eco:undefined})");W(300)
    cfg('rec','true');ok('regra chega ao jogador',E(P,"regraMarcada('rec')"));at(0);ok('primeiro disparo sai',atq()==(1,2),atq());at(0);tx=P.locator(M_).inner_text();ok('segundo e barrado','precisa recarregar' in tx and atq()==(1,2) and 'mesmo assim' not in tx,(tx,atq()));P.screenshot(path=os.path.join(SAIDA,'rec.png'))
    at(1);ok('outra arma usa o ataque que sobrou',atq()==(1,1),atq());at(0);ok('continua barrada na mesma acao','precisa recarregar' in P.locator(M_).inner_text())
    E(P,"fechaJanela();gravaEconomia(meuTokenNaCena(),{acx:1})");W(300);at(0);P.click('[data-a=recvai][data-v=nova]');W(500);ok('acao extra libera um disparo',atq()==(2,2),atq())
    ok('talentos livram',E(P,"(()=>{const w={nome:'Besta leve',props:[]};return temRecarga({tl:[]},w)&&!temRecarga({tl:[{k:'besteiro'}]},w)&&!temRecarga({tl:[{k:'t_atirador'}]},{nome:'Pistola'})&&temRecarga({tl:[{k:'besteiro'}]},{nome:'Pistola'})&&!temRecarga({tl:[]},{nome:'Arco longo'})&&!temRecarga({tl:[]},{nome:'Pistola',props:['municao']})})()"));cfg('rec','false')
    # ===== resumo =====
    E(G,"gravaObjeto({...objetoDaIniciativa(),dados:{...objetoDaIniciativa().dados,cid:'res1'}})");W(400);limpa();mago('tO');E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:12,max:60});salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ini',hp:60})");ana("f.classes=[{c:'guerreiro',n:9}];f.tl=[];f.pv.atual=20");vez('tA')
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:12})");W(400);R_=lambda:json.loads(E(G,"leResumo()?JSON.stringify(somaResumo()):'null'"));li=lambda n:next((x[1:] for x in R_()['L'] if x[0]==n),None)
    E(P,"danoAplica('tO',5,'fogo','x',false,true)");W(700);ok('dano da jogadora no monstro',li('Lia')==[5,0,0,0] and li('Orc')==[0,5,0,0],R_())
    E(G,"danoAplica('tA',4,'fogo','Garra',false,true,0,{t:30,n:15,ca:12,s:'tO',c:true})");W(900);E(P,"leRolagensPedidas().length&&reacaoResolve(-1)");W(500);ok('dano do monstro na jogadora chega ao mestre',li('Orc')==[4,5,0,0],R_())
    E(G,"desfazerVolta(1)");W(700);ok('desfazer tira do resumo',li('Orc')==[0,5,0,0],(R_(),E(G,"JSON.stringify(resumoDoCombate.ev)")))
    E(P,"danoAplica('tA',6,'','Cura',true,true)");W(600);ok('cura conta',li('Lia')[2]>0,R_());E(P,"danoAplica('tO',9,'fogo','x',false,true)");W(800);x=R_();ok('derrubou e XP',li('Lia')[3]==1 and x['xp']==1800,x)
    G.reload();W(1500);E(G,"abaDaSessao='mapa';desenhaMesa()");[W(400) for _ in range(25) if not E(G,'!!objetoDaIniciativa()')];ok('recarregar mantem o resumo',R_()['xp']==1800)
    E(G,"act.inifim({dataset:{ok:1}})");W(1200);tx=G.locator(M_).inner_text();ok('mostra no fim do combate','Resumo do combate' in tx and '1.800 XP' in tx and 'Lia' in tx,tx);G.screenshot(path=os.path.join(SAIDA,'rs1.png'));G.click('[data-a=rsmostra]');W(600);tx=P.locator(M_).inner_text();ok('jogadores veem sem o XP','Resumo do combate' in tx and 'XP' not in tx,tx);E(P,"fechaJanela()");E(G,"fechaJanela();MAPA.iniAb=true;desenhaIniciativa()");W(300);ok('da para rever depois',G.locator('[data-a=rsver]').count()==1)
    # ===== grupos =====
    E(G,"(()=>{const m=MAPA.toks.get('tO').dados.mon;['Lobo 1','Lobo 2','Lobo 3'].forEach((n,i)=>{const t={id:'L'+i,sessao:'S',dono:'gm',membro:null,nome:n,cor:null,x:600+i*70,y:600,tam:1,oculto:false,dados:{hp:10,max:10,mon:m,cond:[]}};MAPA.toks.set(t.id,t);SUPABASE.from('sessao_tokens').insert([t]).then(()=>{})})})()");W(600)
    E(G,"gravaObjeto({id:'cfg-'+SESSAO.id,tipo:'cfg',dados:{...configDoCombate(),grp:true}}).then(()=>act.inimodo?act.inimodo():0)");W(500);E(G,"act.inimapa()");W(900);x=E(G,"JSON.stringify(entradasDaIniciativa().map(e=>[e.dados.n,(e.dados.toks||[]).length]))");ok('tres lobos, uma iniciativa','["Lobo ×3",3]' in x and x.count('Lobo')==1 and 'Orc' in x,x)
    E(G,"act.iniini()");W(700);E(G,"(async()=>{for(let k=0;k<8&&!ehAVezDoToken(MAPA.toks.get('L0'));k++)await iniciativaAvanca(1)})()");W(1500);ok('vez do grupo vale para todos',E(G,"['L0','L1','L2'].every(i=>ehAVezDoToken(MAPA.toks.get(i)))") and not E(G,"ehAVezDoToken(MAPA.toks.get('tO'))"))
    E(G,"MAPA.iniAb=true;desenhaIniciativa()");W(300);ok('escolhe quem age',G.locator('[data-a=veztok]').count()==3,G.locator('#mpIni').inner_text());G.locator('[data-a=veztok]').nth(1).click();W(300);ok('painel mostra o escolhido','Ações de Lobo 2' in G.locator('#mpIni').inner_text(),G.locator('#mpIni').inner_text());G.screenshot(path=os.path.join(SAIDA,'grp.png'))
    E(G,"gastaAcao({tp:'ac'},MAPA.toks.get('L1'))");W(300);ok('cada um tem a sua acao',eco(G,'L1').get('ac')==1 and not eco(G,'L0').get('ac') and eco(G,'L0').get('k'))
    E(G,"danoAplica('L0',20,'fogo','x',false,true)");W(500);E(G,"desenhaIniciativa()");W(200);ok('um caido nao tira a vez','2 de 3 de pé' in (E(G,"MAPA.iniTab='ordem';desenhaIniciativa();document.querySelector('#mpIni').textContent")),E(G,"document.querySelector('#mpIni').textContent"))
    E(G,"tokenApagar(['L0'])");W(700);x=E(G,"JSON.stringify(entradasDaIniciativa().filter(e=>e.dados.toks&&/Lobo/.test(e.dados.n)).map(e=>[e.dados.n,e.dados.tok,e.dados.toks]))");ok('apagar um mantem o grupo',x=='[["Lobo ×2","L1",["L1","L2"]]]',x)
    E(G,"danoAplica('L1',20,'fogo','x',false,true);danoAplica('L2',20,'fogo','x',false,true)");W(700);E(G,"iniciativaAvanca(1)");W(800);E(G,"(async()=>{for(let k=0;k<4;k++)await iniciativaAvanca(1)})()");W(1500);ok('grupo todo caido e pulado',not E(G,"ehAVezDoToken(MAPA.toks.get('L1'))"))
    ok('sem erros de pagina',not errs,errs);b.close()
print(F)
sys.exit(1 if F[1] or F[0]<(20 if os.environ.get('PARTE') else 40) else 0)
