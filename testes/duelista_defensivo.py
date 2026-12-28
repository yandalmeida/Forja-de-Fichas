"""Defesas que duram além do ataque: Duelista Defensivo, Escudo Arcano e Defesa contra Ataques Múltiplos do caçador, contra um Aboleth que ataca duas vezes. Uso: python testes/duelista_defensivo.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Danju'; f['classes']=[{'c':'ladino','n':8,'sk':'trapaceiro'}]; f['sis']='2024'
    f['attr']={'car':13,'con':13,'des':20,'for':8,'int':14,'sab':10}; f['slots']={}; f['magias']=[]; f['res']={}; f['itens']=[]
    f['tl']=[{'k':'musico','n':'Músico','src':'bg'},{'k':'sortudo','n':'Sortudo','src':'Humano (Versátil)'},{'a':'des','k':'duelista','n':'Duelista Defensivo','src':'Ladino 4'}]
    f['armas']=[{'q':4,'attr':'auto','dado':'1d4','flag':'f','nome':'Adaga','prof':True,'tipo':'perfurante','ativa':True,'bonus':0},{'attr':'auto','dado':'1d6','flag':'f','nome':'Espada curta','prof':True,'tipo':'perfurante','ativa':True,'bonus':0},{'attr':'auto','dado':'1d6','flag':'r','nome':'Arco curto','prof':True,'tipo':'perfurante','ativa':True,'bonus':0}]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'ac':[{'n':'Tentáculo','a':'for','atk':9,'al':'alcance 4,5 m','td':'Concussão','dano':'2d6+5','t':'Se o alvo for uma criatura Grande ou menor, fica Agarrado (fuga CD 14).'}],'at':{'for':21,'des':9,'con':15,'int':18,'sab':15,'car':18},'nd':'10','pv':'150','ca':'17','desl':'3 m'}
    mon0={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Danju',175,245,dono='ana',membro='ana'),{**T('tO','Aboleth',280,210,dados={'hp':133,'max':150,'ca':17,'mon':mon,'cond':[]}),'tam':2},T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3,(E(G,'MAPA.toks.size'),E(P,'MAPA.toks.size')))
    ok('ficha do jogador',E(P,'!!minhaFicha()'))
    # combate: Lia 20, Orc 10, Goblin 5
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Danju',20,'tA','ana'],['ie-tO','Aboleth',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()')); E(P,"MAPA.iniAb=true;desenhaIniciativa()"); E(G,"MAPA.iniAb=true;desenhaIniciativa()")
    ok('painel de acoes',P.locator('.ecob').count()==1 and G.locator('.ecob').count()==1)
    E(P,"idDaFichaAberta='fA'")
    for _ in range(40):
        W(200)
        if E(G,"!!(fichaDoMembro('ana').f||{}).tl&&fichaDoMembro('ana').f.tl.some(t=>t.k==='duelista')"): break
    ca=E(G,"fichaDoMembro('ana').c.ca");pb=E(G,"fichaDoMembro('ana').c.pb")
    print('CA',ca,'PB',pb,'metros',E(G,"metrosEntre(MAPA.toks.get('tO'),MAPA.toks.get('tA'))"))
    def vez(q):
        for _ in range(8):
            if E(G,f"ehAVezDoToken(MAPA.toks.get('{q}'))"):break
            E(G,"iniciativaAvanca(1)");W(400)
    def zera():
        for g in(G,P):E(g,"REACOES_PEDIDAS.ped.forEach(s=>s.fim(null));REACOES_PEDIDAS.fila=[];fechaJanela();$('#toast').classList.remove('show')")
        for t in('tA','tO'):E(G,f"salvaDadosDoToken(MAPA.toks.get('{t}'),{{eco:undefined,efs:undefined,cond:[]}})")
        E(P,"mudaFicha(f=>{f.pv.atual=calcula(f).pv})");W(500)
    def ataca(total):
        d20=total-9
        E(G,"marcaAlvos(['tA']);act.mpmonver({dataset:{v:'tO'}})")
        E(G,"window.__s=window.__s||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{for(let i=0;i<a.length;i++)a[i]=%d;return a}"%(d20-1))
        E(G,"MAPA.aoe=null;COMBATE.cmA=null;act.monatk_({dataset:{id:'tk_tO',g:'ac',i:'0'}})");W(300)
        E(G,"crypto.getRandomValues=window.__s")
    def pergunta():
        for _ in range(25):
            W(200)
            t=P.locator('#rpm').inner_text() if P.locator('#rpm').count() else ''
            if t: return t
        return ''
    def escolhe():
        P.locator('#rpm button',has_text='Duelista Defensivo').first.click();W(1500)
        rola_dano()
    def rola_dano():
        # o mestre rola o dano, se o ataque ainda acertou (sem acerto, não há botão)
        bt=G.locator('#toast [data-a=dano]')
        if bt.count() and bt.first.is_visible(): bt.first.click();W(1200)
        return bt.count()
    PVd=lambda:E(P,"minhaFicha().pv.atual")
    efs=lambda:E(G,"JSON.stringify(efeitosDoToken(MAPA.toks.get('tA')).map(e=>[e.n,e.cac]))")
    vez('tO');zera()
    # 1) acerto que a proficiência desfaz: escolhe, erra e fica +PB contra corpo a corpo
    pv0=PVd();ataca(ca+1);t=pergunta()
    ok('acerto por pouco: oferece o Duelista Defensivo dizendo que erra','Duelista Defensivo' in t and 'erra' in t,t)
    escolhe()
    ok('escolheu: o ataque erra e não tira PV',PVd()==pv0,[pv0,PVd()])
    ok('fica +%d na CA contra corpo a corpo até o próximo turno'%pb,'"Duelista Defensivo",%d'%pb in efs(),efs())
    # 2) o segundo Tentáculo (Ataques Múltiplos) já compara com a CA maior: CA + 2 erra sem perguntar
    ataca(ca+2);W(1500);tinha=rola_dano();W(800)
    ok('o segundo ataque com CA+2 erra por causa do bônus',PVd()==pv0 and not tinha and not pergunta(),[pv0,PVd(),tinha])
    # 3) ataque alto (CA + PB + 1): em 2024 ainda oferece, porque o bônus vale para os próximos ataques
    zera();pv0=PVd();ataca(ca+pb+1);t=pergunta()
    ok('acerto alto: ainda oferece (2024), avisando que este acerta','Duelista Defensivo' in t and 'ainda acerta' in t,t)
    escolhe()
    for _ in range(20):
        W(250)
        if PVd()<pv0: break
    ok('este ataque acerta e tira PV',PVd()<pv0,[pv0,PVd()])
    ok('mas o bônus fica para os próximos',('"Duelista Defensivo",%d'%pb) in efs(),efs())
    # 4) 2014: só vale para este ataque, então só aparece quando faz errar
    zera();E(P,"mudaFicha(f=>{f.tl=f.tl.map(t=>t.k==='duelista'?{...t,k:'duelista14'}:t)})")
    for _ in range(40):
        W(200)
        if E(G,"fichaDoMembro('ana').f.tl.some(t=>t.k==='duelista14')"): break
    ataca(ca+pb+1);t=pergunta()
    ok('2014: acerto alto não oferece','Duelista' not in t,t)
    zera();ataca(ca+1);t=pergunta()
    ok('2014: acerto por pouco oferece','Duelista Defensivo' in t,t)
    # mesmo cuidado no Escudo Arcano (+5 até o próximo turno): num acerto alto ainda é oferecido e não apaga o dano
    esc=json.loads(E(G,'''JSON.stringify((()=>{const f=arrumaFicha({...clone(fichaDoMembro('ana').f),classes:[{c:'mago',n:5}],magias:[{nome:'Escudo Arcano',nv:1,prep:true}],slots:{},tl:[]});
      const c=calcula(f),L=q=>reacaoFicha(f,c,MAPA.toks.get('tA'),9,'concussão',q,'Tentáculo').filter(o=>/Escudo Arcano/.test(o.n));
      const alto=L({t:c.ca+6,n:15,ca:c.ca,c:true,s:'tO'})[0],baixo=L({t:c.ca+1,n:6,ca:c.ca,c:true,s:'tO'})[0];
      const fa=alto&&alto.fx(9);return [!!alto,alto&&alto.d,fa&&fa.v,baixo&&baixo.fx(9)]})())'''))
    ok('Escudo Arcano do jogador: acerto alto oferece, avisa e mantém o dano; acerto baixo faz errar',esc[0] and 'ainda acerta' in esc[1] and esc[2]==9 and esc[3]==0,esc)
    RE="{n:'Magia Protetora',atk:'',t:'O mago lança Escudo Arcano em resposta ao gatilho.'}"
    m=json.loads(E(G,"JSON.stringify((()=>{const t=MAPA.toks.get('tO');t.dados.mon.re=["+RE+"];const L=q=>reacaoMonstro(t,9,q).filter(o=>o.n==='Escudo Arcano');const a=L({t:30,n:20,ca:17})[0],b=L({t:18,n:9,ca:17})[0];return [!!a,a&&a.fx(9).v,a&&a.fx(9).ca,b&&b.fx(9).v]})())"))
    ok('Escudo Arcano do monstro: acerto alto (até 20 natural) ainda oferece o +5 e mantém o dano',m==[True,9,5,0],m)
    # Defesa contra Ataques Múltiplos (patrulheiro Caçador 7º): depois do primeiro acerto, protege dos outros ataques do mesmo monstro no turno
    def vira(js):
        E(P,"mudaFicha(f=>{"+js+"})")
        for _ in range(40):
            W(200)
            if E(G,"JSON.stringify(fichaDoMembro('ana').f.esc||{})")==E(P,"JSON.stringify(minhaFicha().esc||{})") and E(G,"fichaDoMembro('ana').f.sis")==E(P,"minhaFicha().sis"): break
    vira("f.tl=[];f.classes=[{c:'patrulheiro',n:7,sk:'cacador'}];f.sis='2024';f.esc={cacador24:['colossos','multi']}")
    zera();vez('tO');ca=E(G,"fichaDoMembro('ana').c.ca");ataca(ca+5);W(1200)
    for g in(G,P):E(g,"REACOES_PEDIDAS.ped.forEach(s=>s.fim(null));fechaJanela()")
    dsv=E(G,"JSON.stringify(vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).d)")
    ok('2024: depois do acerto, o Aboleth tem desvantagem nos outros ataques contra o caçador','Defesa contra Ataques Múltiplos' in dsv,[dsv,E(G,"JSON.stringify(efeitosDoToken(MAPA.toks.get('tO')))")])
    ok('2024: contra outro alvo, sem desvantagem','Defesa contra Ataques Múltiplos' not in E(G,"JSON.stringify(vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tG')).d)"))
    vira("f.sis='2014';f.esc={cacador14:['colossos','multi']}")
    zera();vez('tO');ca=E(G,"fichaDoMembro('ana').c.ca");ataca(ca+5);W(1200)
    for g in(G,P):E(g,"REACOES_PEDIDAS.ped.forEach(s=>s.fim(null));fechaJanela()")
    pen=E(G,"JSON.stringify(vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).db)")
    ok('2014: depois do acerto, os outros ataques dele contra o caçador têm −4 (o mesmo que +4 na CA)','-4' in pen and 'Defesa contra Ataques Múltiplos' in pen,pen)
    vira("f.esc={cacador14:['colossos']}")
    zera();vez('tO');ataca(ca+5);W(1200)
    ok('sem a escolha, nada muda','Defesa contra' not in E(G,"JSON.stringify(vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')))"))
    # Ataque Descuidado (bárbaro): atacando com ele, a guarda fica aberta: ataques contra ele têm vantagem até o próximo turno dele
    vira("f.sis='2024';f.esc={};f.classes=[{c:'barbaro',n:5,sk:'furioso'}];f.dmgX={descuid:true};f.armas=[{nome:'Machado grande',dado:'1d12',tipo:'cortante',flag:'',attr:'for',prof:true,ativa:true},{nome:'Arco curto',dado:'1d6',tipo:'perfurante',flag:'r',attr:'des',prof:true,ativa:true}]")
    zera();vez('tA');E(P,"idDaFichaAberta='fA'")
    vant=lambda:E(G,"JSON.stringify(vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).v)")
    ok('antes de atacar, o Aboleth não tem vantagem','Ataque Descuidado' not in vant(),vant())
    E(P,"fechaJanela();marcaAlvos(['tO']);COMBATE.conf=true;act.atk({dataset:{v:'1'}});COMBATE.conf=false");W(1500)
    ok('com o arco (DES), o Descuidado não vale e a guarda segue fechada','Ataque Descuidado' not in vant(),vant())
    E(P,"fechaJanela();gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0});marcaAlvos(['tO']);COMBATE.conf=true;act.atk({dataset:{v:'0'}});COMBATE.conf=false");W(1500)
    ok('com o machado (FOR) descuidado: ataques contra ele têm vantagem','Ataque Descuidado' in vant(),[vant(),E(G,"JSON.stringify(efeitosDoToken(MAPA.toks.get('tA')))")])
    # o Descuidado só vale no próprio turno: fora dele (ataque de oportunidade) não dá vantagem
    adv=lambda:E(P,"(()=>{const f=minhaFicha();const c=calcula(f);return extrasDoAtaque(f,c,f.armas[0],contaDoAtaque(f,f.armas[0],c)).adv})()")
    ok('no turno do bárbaro, o machado leva a vantagem do Descuidado',adv()==True)
    vez('tO')
    ok('fora do turno dele (oportunidade), sem a vantagem do Descuidado',adv()==False)
    # Golpe Brutal (bárbaro 9º, 2024): ligado antes de atacar, abre mão da vantagem do Descuidado; na janela, só sem vantagem
    vira("f.classes=[{c:'barbaro',n:9,sk:'furioso'}];f.dmgX={descuid:true,brutal:true}")
    vez('tA')
    ok('Golpe Brutal ligado: o ataque sai sem a vantagem do Descuidado',adv()==False)
    E(P,"mudaFicha(f=>{f.dmgX={descuid:true}})");W(300)
    ok('sem o Golpe Brutal: volta a vantagem',adv()==True)
    jan=lambda m:E(P,"(()=>{const f=minhaFicha();return situacaoOpcoes(f,f.armas[0],MAPA.toks.get('tA'),['tO'],()=>%d).some(o=>o.id==='brutal')})()"%m)
    ok('na janela do acerto: ataque que saiu com vantagem não oferece o Golpe Brutal',jan(1)==False)
    ok('ataque sem vantagem, com o Descuidado ligado: oferece',jan(0)==True)
    E(P,"mudaFicha(f=>{f.dmgX={}})");W(300)
    ok('sem o Ataque Descuidado ligado: não oferece',jan(0)==False)
    E(P,"mudaFicha(f=>{f.dmgX={descuid:true,brutal:true}})");W(300)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined})");W(500)
    E(P,"descuidadoAbreGuarda({extra:{ataque:true,adv:false},src:MAPA.toks.get('tA')})");W(800)
    ok('abrindo mão da vantagem pelo Golpe Brutal, a guarda abre do mesmo jeito','Ataque Descuidado' in vant(),vant())
    # Abandono Imprudente (Furioso de Batalha 6º): PV temporários a cada turno em que usa o Descuidado em fúria, não só ao ligar
    vira("f.sis='2014';f.classes=[{c:'barbaro',n:6,sk:'scag_batalha'}];f.dmgX={furia:true,descuid:true}")
    tmp=lambda:E(G,"+(infoDoToken(MAPA.toks.get('tA')).temp||0)")
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined,temp:0})");E(P,"mudaFicha(f=>{f.pv.temp=0})");W(600)
    vez('tA');E(P,"descuidadoAbreGuarda({extra:{ataque:true,adv:true},src:MAPA.toks.get('tA')})")
    for _ in range(20):
        W(250)
        if tmp()>0: break
    ok('Abandono Imprudente: descuidado em fúria no turno dá PV temporários (CON)',tmp()==E(P,"Math.max(1,calcula(minhaFicha()).m.con)"),[tmp(),E(P,"JSON.stringify(minhaFicha().pv)")])
    vira("f.sis='2024';f.classes=[{c:'barbaro',n:9,sk:'furioso'}];f.dmgX={descuid:true,brutal:true}")
    # Frenesi (Furioso 3º, 2024): em fúria e usando o Ataque Descuidado, com ou sem vantagem
    fren=lambda m:E(P,"(()=>{const f=minhaFicha();return situacaoOpcoes(f,f.armas[0],MAPA.toks.get('tA'),['tO'],()=>%d).some(o=>o.id==='frenesi')})()"%m)
    E(P,"mudaFicha(f=>{f.dmgX={furia:true,descuid:true}})");W(300)
    ok('Frenesi: em fúria e descuidado, vale com vantagem',fren(1)==True)
    E(P,"mudaFicha(f=>{f.dmgX={furia:true,descuid:true,brutal:true}})");W(300)
    ok('Frenesi: abrindo mão da vantagem pelo Golpe Brutal, vale do mesmo jeito',fren(0)==True)
    E(P,"mudaFicha(f=>{f.dmgX={furia:true}})");W(300)
    ok('Frenesi: vantagem de outro lugar, sem o Descuidado, não vale',fren(1)==False)
    vira("f.classes=[{c:'barbaro',n:5,sk:'furioso'}];f.dmgX={descuid:true}")
    # característica escrita à mão: "+N na CA" com "até o começo do seu próximo turno" fica no token e aparece em todo acerto
    def feat(t):
        vira("f.dmgX={};f.feats=[{n:'Guarda Firme',t:'"+t+"'}]")
    opc=lambda q:json.loads(E(G,"JSON.stringify(reacaoFicha(fichaDoMembro('ana').f,fichaDoMembro('ana').c,MAPA.toks.get('tA'),9,'concussão',%s,'Tentáculo','tO').filter(o=>o.n==='Guarda Firme').map(o=>[o.d,typeof o.fx==='function'?o.fx(9):null,!!o.paga]))"%json.dumps(q)))
    feat('Reação: +2 na CA até o começo do seu próximo turno.')
    for _ in range(30):
        W(200)
        if E(G,"(fichaDoMembro('ana').f.feats||[]).length"): break
    ca=E(G,"fichaDoMembro('ana').c.ca")
    alto=opc({'t':ca+5,'n':15,'ca':ca,'c':True,'s':'tO'});baixo=opc({'t':ca+1,'n':6,'ca':ca,'c':True,'s':'tO'})
    ok('texto com "até o começo do seu próximo turno": acerto alto oferece, avisa e mantém o dano',len(alto)==1 and 'ainda acerta' in alto[0][0] and alto[0][1]['v']==9 and alto[0][2],alto)
    ok('e no acerto baixo faz errar e deixa o bônus',len(baixo)==1 and baixo[0][1]==0 and baixo[0][2],baixo)
    feat('Reação: +2 na CA contra um ataque.')
    for _ in range(30):
        W(200)
        if 'contra um ataque' in E(G,"JSON.stringify(fichaDoMembro('ana').f.feats||[])"): break
    ok('sem dizer que dura: só quando faz errar, como antes',opc({'t':ca+5,'n':15,'ca':ca,'c':True,'s':'tO'})==[] and len(opc({'t':ca+1,'n':6,'ca':ca,'c':True,'s':'tO'}))==1)
    # Combatente Perspicaz (ladino Inquisitivo, 1 minuto): agora tem relógio, como a Fúria
    rel=E(P,"JSON.stringify(relogiosLigados({dmgX:{perspicaz:true}}).map(r=>[r.id,r.nomes[0],r.rodadas]))")
    ok('Combatente Perspicaz tem relógio de 1 minuto',rel=='[["perspicaz","Combatente Perspicaz",10]]',rel)
    ok('Solo Profanado acaba com o combate',E(P,"(()=>{const f=clone(minhaFicha());f.dmgX={soloprof:true};fimDeCombateNaFicha(f);return !f.dmgX.soloprof})()"))
    ok('sem erros de pagina',not errs,errs)
    b.close()
print('%d ok, %d falhas'%tuple(F))
sys.exit(1 if F[1] else 0)
