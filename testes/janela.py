"""Janela de reação: depois do acerto e antes do dano, salvaguardas que falham, revides e quedas a 0. Uso: python testes/janela.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'ladino','n':5,'sk':''}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Rapieira','dado':'1d8','tipo':'perfurante','flag':'f','attr':'auto'},{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2},{'nome':'Escudo Arcano','nv':1},{'nome':'Raio de Gelo','nv':0},{'nome':'Invisibilidade','nv':2},{'nome':'Bola de Fogo','nv':3},{'nome':'Fogo das Fadas','nv':1}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    db['registros'].append({'user_id':'beto','kind':'ficha','id':'fB','data':{**f,'id':'fB','dono':'beto','nome':'Beto','classes':[{'c':'guerreiro','n':9,'sk':''}],'magias':[],'updatedAt':1}})
    db['sessao_membros'].append({'user_id':'beto','nick':'beto','ficha_id':'fB','sessao':'S','privada':True});db['sessao_membros'][1]['privada']=True
    db['sessao_tokens']=[t for t in db['sessao_tokens'] if t['id']!='tB']+[T('tB','Beto',315,385,dono='beto',membro='beto')]
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');B=novo('beto');B.goto('http://forja.test/?u=beto#sessao');P.wait_for_timeout(1500)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x);W=lambda n=700:P.wait_for_timeout(n)
    for g in(G,P,B):E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(1200);E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG'],['ie-S-beto','Beto',3,'tB','beto']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    RR=[1]
    for g in(G,P,B):E(g,"window._fila=[]");g.evaluate("()=>{crypto.getRandomValues=a=>{if(a.length===1&&a instanceof Uint32Array){const f=window._fila;a[0]=f.length?f.shift()-1:2;return a}return Crypto.prototype.getRandomValues.call(crypto,a)}}")
    def ficha(g,x,fid):E(g,"(()=>{const f=fichas['%s'];f.slots={};f.res={};f.rx={};f.reaM={};f.esc={};f.tl=[];f.insp=false;f.dmgX={};f.conc='';f.magias=[];f.sis='2024';%s;f.pv={atual:20,temp:0};f.pv.bonus=60;salvaFicha(f)})()"%(fid,x));W(1600)
    def rodada(vez='ie-tO'):
        RR[0]+=1
        for g in(G,P,B):E(g,"fechaJanela();fechaReacao();COMBATE.pend=null;danoEsperando=null;MAPA.dnPend=null;MAPA.oa=[];REACOES_PEDIDAS.fila=[];window._fila=[]")
        E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:%d,vez:'%s',cid:'c1',tt:{'ie-S-ana':%d,'ie-tO':%d,'ie-tG':%d,'ie-S-beto':%d}}});['tO','tG'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{hp:60,cond:[],efs:undefined}));['tA','tB'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{cond:[],efs:undefined}))"%(RR[0],vez,*[RR[0]]*4));W(800)
    def orc(d20,alvo='tA',bonus=5,extra=''):E(G,"marcaAlvos(['%s']);window._fila=[%d];rolaD20('Orc · Ataque · Garra',%d,{ataque:true,cbOk:true,ecoOk:true,src:'tO',tipo:'cortante',alc:{t:'cac',n:1.5},after:{label:'Dano · Garra',expr:'1d8+3',tipo:'cortante'}%s})"%(alvo,d20,bonus,extra));W(700)
    cx=lambda g:g.locator('#reaRoot').inner_text() if g.locator('#reaRoot').count() else '';bt=lambda g,n:(g.locator('#reaRoot .reao .btn:has-text("%s")'%n).first.click(timeout=4000),W(1200));nao=lambda g:(g.locator('#reaRoot .reanao').click(timeout=4000),W(1200));toast=lambda g:g.locator('#toast').inner_text()
    ESC="f.classes=[{c:'mago',n:5,sk:''}];f.magias=[{nome:'Escudo Arcano',nv:1}]";pv=lambda g:E(g,"minhaFicha().pv.atual");eco=lambda g,t:E(g,"economiaDe(MAPA.toks.get('%s')).re||0"%t)
    ficha(P,ESC,'fA');ficha(B,"f.classes=[{c:'mago',n:5,sk:''}]",'fB');ca=E(P,"calcula(minhaFicha()).ca");d=ca-5+2
    # @parte 1
    # ---- acerto: pergunta antes do dano
    rodada();E(P,"abreJanela('<p>minha janela</p>')");orc(d);t=cx(P);ok('escudo oferecido logo no acerto','Escudo Arcano' in t and 'ainda não foi rolado' in t and 'contra CA %d'%ca in t,t);ok('aparece por cima sem fechar a janela aberta','minha janela' in P.locator('#modalroot').inner_text());P.screenshot(path=os.path.join(SAIDA,'janela.png'))
    ok('mestre ve que esta esperando','Esperando a reação' in toast(G) and 'Esperando a reação' in E(G,'pendenteHTML()'));E(G,"act.dano()");W(400);ok('dano nao sai antes da resposta',not E(G,"!!MAPA.dnPend") and pv(P)==20);bt(P,'Escudo Arcano')
    ok('o ataque erra','O ATAQUE ERROU' in toast(G) and 'Escudo Arcano' in toast(G) and not E(G,"!!COMBATE.pend"),toast(G));ok('sem dano, espaco e reacao gastos, CA +5',pv(P)==20 and E(P,"+minhaFicha().slots[1]")==1 and eco(P,'tA')==1 and E(G,"infoDoToken(MAPA.toks.get('tA')).ca")==ca+5,(pv(P),E(P,"minhaFicha().slots"),eco(P,'tA')))
    ficha(P,ESC,'fA');orc(d+3);ok('reacao do turno ja gasta: nao pergunta',not cx(P) and not E(G,"!!COMBATE.pend&&!!COMBATE.pend.espera"))
    rodada();orc(d);E(G,"act.dano()");W(300);nao(P);ok('recusou: o dano pedido sai sozinho',E(G,"!!MAPA.dnPend&&MAPA.dnPend.alvos.join()")=='tA' and E(P,"+minhaFicha().slots[1]||0")==0,E(G,"JSON.stringify(MAPA.dnPend)"));E(G,"act.aplicadano({dataset:{v:'todos'}})");W();ok('e nao pergunta de novo no dano',not cx(P) and pv(P)<20,(cx(P),pv(P)))
    ficha(P,ESC,'fA');rodada();orc(20);t=cx(P);ok('20 natural: o escudo ainda é oferecido, só para os próximos ataques','Escudo Arcano' in t and 'ainda acerta' in t,t);nao(P)
    rodada();orc(min(19,ca-5+6),bonus=6);t=cx(P);ok('total alto demais: oferece avisando que este ataque acerta (o +5 fica até o próximo turno)','ainda acerta' in t,t);nao(P)
    rodada();E(P,"(()=>{const f=fichas.fA;f.reaM={'Escudo Arcano':'n'};salvaFicha(f)})()");W(1600);orc(d);ok('nao oferecer: respeita',not cx(P));rodada();E(P,"(()=>{const f=fichas.fA;f.reaM={'Escudo Arcano':'s'};salvaFicha(f)})()");W(1600);orc(d);W(600);ok('usar sempre: sai sozinho',not cx(P) and 'O ATAQUE ERROU' in toast(G) and E(P,"+minhaFicha().slots[1]")==1,toast(G))
    ficha(P,ESC,'fA');rodada();orc(d);P.locator('#reaRoot [data-ream]').first.select_option('n');W(300);ok('da para escolher na propria caixa',E(P,"minhaFicha().reaM['Escudo Arcano']")=='n');nao(P)
    ficha(P,ESC,'fA');rodada();orc(d,extra=",cond:['envenenado'],efn:'Garra suja'");ok('condicao espera a reacao','envenenado' not in E(G,"(MAPA.toks.get('tA').dados.cond||[]).join()"));bt(P,'Escudo Arcano');ok('e nao entra se o ataque errar','envenenado' not in E(G,"(MAPA.toks.get('tA').dados.cond||[]).join()"));ficha(P,ESC,'fA');rodada();orc(d,extra=",cond:['envenenado'],efn:'Garra suja'");nao(P);W(400);ok('entra se a pessoa deixar','envenenado' in E(G,"(MAPA.toks.get('tA').dados.cond||[]).join()"))
    ficha(P,ESC,'fA');rodada();E(P,"COMBATE.foraDoAr=true");orc(d);W(3400);ok('jogador fora do ar: segue em 3 s',E(G,"!!COMBATE.pend&&!COMBATE.pend.espera"));E(P,"COMBATE.foraDoAr=false")
    # ---- monstro apara o ataque do jogador
    E(G,"(()=>{const t=MAPA.toks.get('tO'),m={...t.dados.mon,re:[{n:'Aparar',t:'O orc soma 3 à CA contra esse ataque corpo a corpo.'}]};salvaDadosDoToken(t,{mon:m})})()");ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:''}]",'fA');rodada('ie-S-ana');E(P,"marcaAlvos(['tO']);window._fila=[8];rolaD20('Ataque · Espada',5,{ataque:true,cbOk:true,ecoOk:true,src:'tA',tipo:'cortante',alc:{t:'cac',n:1.5},after:{label:'Dano · Espada',expr:'1d8',tipo:'cortante'}})");W(800);ok('mestre decide o Aparar do monstro','Aparar' in cx(G),cx(G));bt(G,'Aparar');ok('jogador ve que errou','O ATAQUE ERROU' in toast(P),toast(P))
    # ---- aliado com ficha privada
    ficha(P,"f.classes=[{c:'clerigo',n:9,sk:'luz'}]",'fA');rodada();ok('a ficha privada nao chega ao colega',not E(B,"!!fichaDoMembro('ana').f"));orc(13,'tB',8);ok('clarao protetor do aliado, no acerto','Clarão Protetor' in cx(P),cx(P));E(G,"window._fila=[]");E(P,"window._fila=[2]");bt(P,'Clarão Protetor');ok('o novo dado faz o ataque errar','O ATAQUE ERROU' in toast(G),toast(G))
    W(1200);ok('clarao aprimorado (luz 2024, 6º): o alvo ganha PV temporarios',E(B,"+(minhaFicha().pv.temp||0)")>0,E(B,"JSON.stringify(minhaFicha().pv)"));E(B,"(()=>{const f=minhaFicha();f.pv.temp=0;salvaFicha(f)})()");W(400)
    ficha(P,"f.classes=[{c:'guerreiro',n:9,sk:''}];f.tl=[{k:'intercepta'}]",'fA');rodada();E(G,"danoAplica('tB',12,'cortante','Garra',false,true,0,{t:18,n:13,m:0,a:13,ca:12,s:'tO',c:true})");W(1200);ok('dano em quem tem colega privado: pergunta ao app do colega','Interceptação' in cx(P),cx(P));bt(P,'Interceptação');ok('interceptacao reduz',8<pv(B)<20,pv(B))
    # @parte 2
    # ---- salvaguardas
    def pede(tok,at,cd,cond=None,dano=None,mg=1):E(G,"pedeSalvaguarda({mg:%d,alvos:['%s'],at:'%s',cd:%d,nome:'Teste',cond:%s,dano:%s})"%(mg,tok,at,cd,json.dumps(cond),json.dumps(dano)));W(900)
    def rola(g,*d20):E(g,"window._fila=%s"%list(d20));g.locator('[data-a=svrola]').first.click();W(900)
    res=lambda:E(G,"(()=>{const sv=salvaguardasPedidas().pop();const r=respostasDaSalvaguarda(sv.id)[0];return r&&r.dados})()");fecha=lambda:(E(G,"apagaObjetos(salvaguardasPedidas().flatMap(s=>[s.id,...respostasDaSalvaguarda(s.id).map(x=>x.id)]))"),W(500))
    ficha(B,"f.classes=[{c:'guerreiro',n:9,sk:''}];f.insp=true",'fB');ficha(P,"f.classes=[{c:'mago',n:5,sk:''}]",'fA');rodada();pede('tB','sab',18);rola(B,5);t=cx(B);ok('falhou: oferece Indomavel e Inspiracao Heroica','Indomável' in t and 'soma 9' in t and 'Inspiração Heroica' in t,t);E(B,"window._fila=[15]");B.screenshot(path=os.path.join(SAIDA,'resgate.png'));bt(B,'Indomável');r=res();ok('rola de novo somando o nivel e passa',r and r['ok'] and E(B,"minhaFicha().res.indom")==1,r);fecha()
    pede('tB','sab',25);rola(B,5);ok('inspiracao: gasta e usa o novo dado','Inspiração Heroica' in cx(B));E(B,"window._fila=[2]");bt(B,'Inspiração Heroica');nao(B) if cx(B) else 0;r=res();ok('vale o novo resultado, mesmo pior',r and r['n']==2 and not r['ok'] and not E(B,"minhaFicha().insp"),r);fecha()
    ficha(B,"f.classes=[{c:'mago',n:5,sk:''}];f.armadura='nenhuma';f.escudo=false;f.defesa=undefined",'fB');pede('tB','for',12);bb=E(B,"calcula(minhaFicha()).sv.for");rola(B,20);r=res();ok('20 natural nao e passe automatico',r and r['ok']==(20+bb>=12),r);fecha();pede('tB','for',30);rola(B,20);r=res();ok('20 natural contra CD 30 falha',r and not r['ok'],r);fecha()
    ficha(P,"f.classes=[{c:'artifice',n:9,sk:''}];f.attr={...f.attr,int:18}",'fA');rodada();bb=E(B,"calcula(minhaFicha()).sv.sab");pede('tB','sab',10+bb+2);rola(B,10);ok('Lampejo de Genialidade pergunta ao artifice','Lampejo de Genialidade' in cx(P) and 'Beto' in cx(P),cx(P));bt(P,'Lampejo');r=res();ok('soma INT e a salvaguarda passa',r and r['ok'] and eco(P,'tA')==1,r);fecha()
    ficha(P,"f.classes=[{c:'bardo',n:9,sk:''}]",'fA');rodada();pede('tB','sab',14,['amedrontado']);rola(B,3);ok('Contraencanto contra amedrontado','Contraencanto' in cx(P),cx(P));E(B,"window._fila=[4,19]");bt(P,'Contraencanto');r=res();ok('rola com vantagem',r and r['n']==19 and r['ok'],r);fecha();rodada();pede('tB','sab',14);rola(B,3);ok('sem medo nem encanto: nao aparece',not cx(P));fecha()
    ficha(B,"f.classes=[{c:'ladino',n:9,sk:''}]",'fB');rodada();pede('tB','des',5,None,{'expr':'8d6','tipo':'fogo','metade':True});rola(B,15);r=res();ok('Evasao marcada',r and r['ok'] and r.get('ev')==1,r);E(G,"act.svdano({dataset:{v:salvaguardasPedidas().pop().id}})");W(1000);ok('passou com Evasao: nenhum dano',pv(B)==20,pv(B))
    ok('Evasao na falha: metade',E(G,"danoDaSalvaguarda({dano:{metade:true}},{ok:false,ev:1},21)")==10);ok('Resistencia a Magia: vantagem so contra magia',E(G,"(()=>{const t=MAPA.toks.get('tG'),a=t.dados;t.dados={...a,mon:{...monstroVazio(),tr:[{n:'Resistência à Magia',t:'x'}]}};const r=[1,0].map(mg=>ajusteDaSalvaguarda(vantagemNoTeste(t,'sv','sab'),t,{dados:{at:'sab',mg}}).v.length);t.dados=a;return r.join()})()")=='1,0')
    # ---- quedas a 0
    bate=lambda tok,v,tipo='cortante',q='null':(E(G,"danoAplica('%s',%d,'%s','Golpe',false,true,0,%s)"%(tok,v,tipo,q)),W(1100))
    ficha(P,"f.especie=Object.keys(ESPECIES).find(k=>ESPECIES[k].n==='Orc');f.classes=[{c:'guerreiro',n:5,sk:''}]",'fA');rodada();bate('tA',21);ok('Resistencia Implacavel: 1 PV',pv(P)==1,pv(P));bate('tA',9);ok('so uma vez',pv(P)==0)
    rodada();ficha(P,"f.especie='humano';f.classes=[{c:'barbaro',n:12,sk:''}];f.dmgX={furia:true}",'fA');E(P,"window._fila=[15]");bate('tA',21,'fogo');ok('Furia Implacavel 2024: o dobro do nivel',pv(P)==24 and E(P,"minhaFicha().rx.implac")==1,(pv(P),E(P,"minhaFicha().rx")));E(P,"idDaFichaAberta='fA';act.longo()");ok('descanso longo zera a CD',not E(P,"minhaFicha().rx.implac"))
    E(G,"(()=>{const t=MAPA.toks.get('tG');salvaDadosDoToken(t,{hp:5,mon:{...monstroVazio(),tr:[{n:'Fortitude Morta-viva',t:'x'}]}})})()");W(300);E(G,"window._fila=[18]");bate('tG',8);ok('zumbi fica com 1 PV',E(G,"+MAPA.toks.get('tG').dados.hp")==1);E(G,"window._fila=[20]");bate('tG',3,'radiante');ok('radiante derruba',E(G,"+MAPA.toks.get('tG').dados.hp")==0)
    # @parte 1
    # ---- revides
    ficha(P,"f.classes=[{c:'barbaro',n:14,sk:'furioso'}]",'fA');rodada();bate('tA',5,'cortante',"{t:18,n:13,m:0,a:13,ca:12,s:'tO',c:true}");ok('Retaliacao oferecida','Retaliação' in cx(P),cx(P));P.locator('#reaRoot [data-a=oaatk]').first.click();W();ok('ataque de retaliacao sai e gasta a reacao',eco(P,'tA')==1 and 'reação' in toast(P).lower() or eco(P,'tA')==1,toast(P))
    ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:'mestre'}];f.esc={man:['riposte','aparar']}",'fA');rodada();orc(2);W(500);ok('Contra-ataque quando o inimigo erra','Contra-ataque' in cx(P),cx(P));E(P,"window._fila=[19]");P.locator('#reaRoot [data-a=oaatk]').first.click();W();ok('gasta o dado e soma no dano',E(P,"minhaFicha().res.sup")==1 and E(P,"!!COMBATE.pend&&COMBATE.pend.partes.some(x=>x[0]==='1d8')"),E(P,"JSON.stringify(COMBATE.pend)"))
    ficha(P,"f.classes=[{c:'guerreiro',n:5,sk:'mestre'}];f.esc={man:['aparar']}",'fA');rodada();bate('tA',9,'cortante',"{t:18,n:13,m:0,a:13,ca:12,s:'tO',c:true}");ok('manobra Aparar oferecida no dano','Aparar' in cx(P) and 'reduz' in cx(P),cx(P));nao(P)
    # ---- painel na ficha
    ficha(P,ESC+";f.magias.push({nome:'Contramágica',nv:3,prep:false})",'fA');E(P,"abreFicha('fA');abaDaFicha='combate';desenhaFicha()");W(400);P.locator('.reacfg summary').click();W(200);t=P.locator('.reacfg').inner_text();ok('ficha lista as reacoes e o estado','Escudo Arcano' in t and 'pronta' in t and 'não preparada' in t,t);P.locator('.reacfg').scroll_into_view_if_needed();P.screenshot(path=os.path.join(SAIDA,'reacfg.png'));P.locator('.reacfg [data-ream="Escudo Arcano"]').select_option('s');W(200);ok('escolha pela ficha',E(P,"fichas.fA.reaM['Escudo Arcano']")=='s')
    P.set_viewport_size({'width':390,'height':844});E(P,"(()=>{const f=fichas.fA;f.reaM={};salvaFicha(f)})()");rodada();orc(d);ok('funciona na ficha, no celular','Escudo Arcano' in cx(P) and E(P,"document.documentElement.scrollWidth<=innerWidth"),cx(P));P.screenshot(path=os.path.join(SAIDA,'janela_cel.png'));bt(P,'Escudo Arcano')
    ficha(P,"f.sis='2024';f.especie='troll_amani';f.classes=[{c:'guerreiro',n:5,sk:''}];f.pv.atual=3",'fA');v=E(P,"vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),false).v");E(P,"(()=>{const f=fichas.fA;f.pv.atual=calcula(f).pv;salvaFicha(f)})()");W(1800);ok('troll ferido ataca com vantagem','Frenesi Sangrento' in v and 'Frenesi Sangrento' not in E(P,"vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),false).v"),v)
    ok('sem erros de pagina',not errs,errs);print(F);b.close()
sys.exit(1 if F[1] else 0)
