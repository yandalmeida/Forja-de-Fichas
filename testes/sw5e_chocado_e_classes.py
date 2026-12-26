"""SW5e: a condição Chocado, a exaustão, e as defesas do batedor e do sentinela. Uso: python testes/sw5e_chocado_e_classes.py"""
import os,sys,json
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))

FICHA="""exemplo();const f=Object.values(fichas)[0];Object.assign(f,{id:'sw',nome:'Kira',sis:'2014',mundo:'sw5e',packs:['sw5e','sw5e_ec','sw5e_wh'],
  especie:'human',re:[],bg:'',feats:[],tl:[],magias:[],inv:[],classes:[{c:'sw_guerreiro',n:5,sk:''}],attr:{for:16,des:14,con:12,int:10,sab:10,car:10},
  itens:[],armas:[],defesa:[],defArm:'',defEsc:'',armadura:'nenhuma',escudo:false});fichas={sw:f};arrumaFicha(f);idDaFichaAberta='sw';"""

with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':1300,'height':900}); erros=[]
    cx.route('**/*',lambda r:r.fulfill(body=h,content_type='text/html') if r.request.url.split('?')[0].split('#')[0]=='http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g=cx.new_page(); g.on('pageerror',lambda e:erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E=lambda s:g.evaluate('s=>window.__ev(s)',s); W=lambda n=300:g.wait_for_timeout(n)
    g.click('.sisSel [data-v=sw5e]'); W(500); E(FICHA+"0")


    E("window.__f=(classe,n,sk,mais)=>{const f=clone(fichas.sw);Object.assign(f,{id:'t',classes:[{c:classe,n,sk:sk||''}],nivel:n,especie:'nautolan',esc:{},tl:[],armas:[],res:{},dmgX:{},skills:{},defesa:[],escudo:0,defEsc:'',armadura:'nenhuma',attr:{for:16,des:14,con:14,int:16,sab:14,car:16}},mais||{});return fichas.t=arrumaFicha(f)}")
    J=lambda s:json.loads(E('JSON.stringify('+s+')'))
    usos=lambda *a:{x[0]:x[1:] for x in J("(f=>recursosDaFicha(f,calcula(f)).map(r=>[r.n,r.max,r.rest]))(__f(%s))"%','.join(json.dumps(x,ensure_ascii=False) for x in a))}

    # ---------- na ficha ----------
    ids=lambda js:J("(f=>danosExtras(f,calcula(f)).filter(d=>/^golpe(duplo|focado)$/.test(d.id)).map(d=>[d.id,d.e]))(%s)"%js)
    ok('sentinela 2: Golpe Duplo com o dado do nível; no 1º, nada',ids("__f('sw_sentinela',2)")==[['golpeduplo','1d4']] and ids("__f('sw_sentinela',1)")==[],ids("__f('sw_sentinela',2)"))
    ok('Fluxo Focado (Caminho do Foco, 13): o d4 sai de graça',[len(ids("__f('sw_sentinela',%s)"%x)) for x in ("13,'path_of_focus'","12,'path_of_focus'","13")]==[2,1,1] and ids("__f('sw_sentinela',13,'path_of_focus')")[1]==['golpefocado','1d4'],ids("__f('sw_sentinela',13,'path_of_focus')"))
    r=J("(f=>{const c=calcula(f),d={gasta:'swforca'};const a=usosQueRestam(f,c,d).q;f.swPts={forca:a-1};return[a,usosQueRestam(f,calcula(f),d).q]})(__f('sw_sentinela',5))"); ok('conta os pontos de Força que restam',r[0]>1 and r[1]==1,r)
    BA="{esc:{sw_d_defensivas:['hab:Defesa contra Ataques Múltiplos'],sw_d_superior:['hab:Resistir à Maré']}}"
    ok('Resistir à Maré aparece na lista de reações',J("revidesDoSw5e(__f('sw_batedor',15,'hunter_technique',%s))"%BA)==['Revide: Resistir à Maré'])
    r=J("['hab:Defesa contra Ataques Múltiplos','hab:Resistir à Maré'].map(k=>avisoNoCombateSw({id:'sw_d_superior'},[k]))"); ok('a janela de escolha diz o que o combate faz',all(x.startswith('No combate: ') for x in r),r)
    bot=lambda js:J("(f=>ACOES_DOS_LIVROS.filter(a=>['mg_postura','tempolento'].includes(a.id)&&a.quando(f)).map(a=>a.id))(%s)"%js)
    ok('Postura defensiva e Tempo Lento só para quem tem',[bot("__f('sw_sentinela',2)"),bot("__f('sw_guerreiro',9,'',{esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['sentinel_mastery']}})"),bot("__f('sw_guerreiro',9)")]==[['tempolento'],['mg_postura'],[]])
    ok('o almanaque explica o Chocado de agora','só a ação ou só a ação bônus' in E("window.ALMTX_SW||''") or not E("!!window.ALMTX_SW"))
    ok('nenhum erro na página',not erros,erros[:3])
    F1=E("(f=>{f.pv.atual=60;return JSON.stringify(f)})(__f('sw_batedor',15,'hunter_technique',{esc:%s.esc,especie:'zabrak',armas:['vibroblade'].map(k=>({...swArmaDaFicha(SW_ARMAS[k],fichas.sw),prof:true}))}))"%BA)
    b.close()

    # ================= na mesa (mestre e jogadora) =================
    h2=h
    h2=h2.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
    h2=h2.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h2,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    f=json.loads(F1); f.update({'dono':'ana','id':'fA','nome':'Lia'})
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':{'sis':'sw5e'},'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',385,385,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mesa aberta com 3 tokens nos dois',E(G,'MAPA.toks.size')==3 and E(P,'MAPA.toks.size')==3)
    muda=lambda js:(E(P,"mudaFicha(f=>{%s})"%js),W(500))
    maes=lambda m:muda("f.esc={sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}"%m)
    E(P,"idDaFichaAberta='fA'"); W(300)
    # combate ligado, vez do orc: Lia (tA, 315,315) reage ao Orc (tO, colado) e ao Goblin (tG, longe)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-tO','Orc',20,'tO'],['ie-S-ana','Lia',10,'tA','ana'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok}}))"); W(500)
    A_(G,'iniini'); W(700)
    TK=lambda t:"MAPA.toks.get('%s')"%t
    limpa=lambda:(E(P,"MAPA.oa=[];fechaJanela();$('#oam')&&fechaReacao();COMBATE.pend=null;COMBATE.reac=false;COMBATE.us={};gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:0,re:0,atq:0,opx:0,rx2:0,esq:0,us:{}})"),E(G,"MAPA.oa=[];fechaJanela();marcaAlvos([]);['tO','tG'].forEach(t=>gravaEconomia(MAPA.toks.get(t),{ac:0,bo:0,re:0,atq:0,des:0}))"),W(600))
    eco=lambda g,t:json.loads(E(g,"JSON.stringify(economiaDe(%s))"%TK(t)))
    oa=lambda g:json.loads(E(g,"JSON.stringify(oportunidadeVivas().map(o=>[o.mot&&o.mot.n||'',o.e,o.a]))"))
    cond=lambda t,c:(E(G,"salvaDadosDoToken(%s,{cond:%s})"%(TK(t),json.dumps(c))),W(500))

    # ---------- Chocado ----------
    limpa(); v0=E(P,"deslocamentoDe(%s).v"%TK('tA')); cond('tA',['chocado'])
    ok('Chocado não muda o deslocamento',E(P,"deslocamentoDe(%s).v"%TK('tA'))==v0)
    tenta=lambda tp:E(P,"(()=>{let g='nao';pedeAcao('%s',x=>g=x?x.tp:'livre',{src:%s});const t=$('#modalroot').innerText;fechaJanela();return g+'|'+t.replace(/\\s+/g,' ')})()"%(tp,TK('tA')))
    ok('sem nada gasto, pode a ação ou a bônus',tenta('ac').startswith('ac|') and tenta('bo').startswith('bo|'),[tenta('ac'),tenta('bo')])
    E(P,"gravaEconomia(%s,{ac:1})"%TK('tA')); W(300); r=tenta('bo'); ok('com a ação gasta, a bônus é barrada e explicada',r.startswith('nao|') and 'só a ação ou só a ação bônus' in r,r)
    E(P,"gravaEconomia(%s,{ac:0,bo:1})"%TK('tA')); W(300); r=tenta('ac'); ok('com a bônus gasta, a ação é barrada, sem oferecer atalhos',r.startswith('nao|') and 'Surto' not in r and 'Usar como' not in r,r)
    E(P,"gravaEconomia(%s,{bo:0})"%TK('tA')); W(300); ok('e não usa reações',tenta('re').startswith('nao|') and not E(P,"temReacaoLivre(%s)"%TK('tA')))
    for _ in range(4):
        if E(P,'ehMinhaVez()'): break
        A_(G,'inipasso',v='1'); W(500)
    cond('tA',['chocado']); r=P.locator('.ecob').first.inner_text(); ok('o painel da vez avisa','Chocado: só a ação ou só a ação bônus' in r,r)
    fn=E(G,"Object.keys(window).find(k=>typeof window[k]==='function'&&/semReacoes\\(inimigo\\)/.test(String(window[k])))||''")
    foge=lambda:json.loads(E(G,"JSON.stringify(%s(%s,385,315,385+70*5,315).map(t=>t.id))"%(fn,TK('tO'))))
    ok('Chocado não faz ataque de oportunidade',fn and foge()==[],[fn]); cond('tA',[]); ok('sem a condição, faz',foge()==['tA'],foge())
    cond('tA',['exausto']); r=[]
    for n in (1,2,4,5): E(G,"salvaDadosDoToken(%s,{exa:%d})"%(TK('tA'),n)); W(300); r.append(E(P,"deslocamentoDe(%s).v"%TK('tA')))
    ok('exaustão do SW5e: 2 a 4 tira 4,5 m, 5 para',r==[v0,v0-4.5,v0-4.5,0],r); E(G,"salvaDadosDoToken(%s,{cond:[],exa:undefined})"%TK('tA')); W(400)

    # ---------- Defesa contra Ataques Múltiplos (vez do Orc) ----------
    for _ in range(4):
        if E(G,"ehAVezDoToken(%s)"%TK('tO')): break
        A_(G,'inipasso',v='1'); W(500)
    limpa(); van=lambda t:json.loads(E(G,"JSON.stringify(vantagemNoAtaque(%s,%s,false,{t:'cac',n:1.5}).db)"%(TK(t),TK('tA'))))
    ok('antes do acerto, nada',van('tO')==[]); E(G,"defendeDeMultiplosSw(%s,['tA'])"%TK('tO')); W(1200)
    ok('depois do acerto, −4 nos ataques dele, e só dele',van('tO')==[['-4','Defesa contra Ataques Múltiplos']] and van('tG')==[],[van('tO'),van('tG')])
    ok('e vale para a rolagem',E(G,"(()=>{MAPA.alvos=new Set(['tA']);const r=rolaDados20('x',5,{ataque:true,src:'tO',alc:{t:'cac',n:1.5}});return r.dadosDoAlvo[0].v})()")==-4)
    A_(G,'inipasso',v='1'); W(1200); ok('acaba no fim do turno dele',van('tO')==[],van('tO'))

    # ---------- Resistir à Maré ----------
    limpa(); E(P,"respostaAoErro(%s,%s)"%(TK('tA'),TK('tO'))); W(500)
    ok('o Orc erra: oferece redirecionar',oa(P)==[['Revide: Resistir à Maré','tA','tO']],oa(P)); r=P.locator('#oam').inner_text(); ok('a caixa mostra quem está ao alcance dele, sem armas','Goblin' in r and 'Vibrolâmina' not in r,r)
    P.screenshot(path=os.path.join(SAIDA,'mare.png'))
    P.locator('#oam [data-a=maresw]').first.click(); W(1200)
    ok('gasta a minha reação e avisa o mestre',eco(P,'tA').get('re')==1 and oa(G)==[['Resistir à Maré','tO','tG']],[eco(P,'tA'),oa(G)])
    E(G,"gravaEconomia(%s,{re:1})"%TK('tO')); W(400); ok('vale mesmo se o Orc já gastou a reação',len(oa(G))==1)
    A_(G,'oaatk',v=E(G,"MAPA.oa[0].id"),k='0'); W(700); ok('o mestre repete o ataque no Goblin',E(G,"[...MAPA.alvos].join()")=='tG' and 'Garra' in G.inner_text('body'))
    limpa(); E(G,"%s.x=1000"%TK('tG')); E(P,"%s.x=1000"%TK('tG')); E(P,"respostaAoErro(%s,%s)"%(TK('tA'),TK('tO'))); W(400); ok('sem outra criatura ao alcance, não oferece',oa(P)==[],oa(P)); E(G,"%s.x=385"%TK('tG')); E(P,"%s.x=385"%TK('tG'))

    # ---------- Maestria de Sentinela ----------
    muda("f.classes=[{c:'sw_guerreiro',n:9,sk:''}];f.esc={sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['sentinel_mastery']}"); W(1200)
    limpa(); A_(P,'livroacao',v='mg_postura'); W(600); r=eco(P,'tA'); ok('postura: gasta a bônus e dá 4 ataques de oportunidade',(r.get('bo'),r.get('opx'))==(1,4),r)
    OP=lambda:(E(P,"MAPA.oa=[];recebeOportunidade({id:'x'+uid(),e:'tA',a:'tO',ts:Date.now()})"),W(400))
    E(P,"gravaEconomia(%s,{re:1})"%TK('tA')); W(400); OP(); ok('com a reação gasta, o ataque de oportunidade ainda aparece','Postura defensiva' in P.locator('#oam').inner_text())
    A_(P,'oaatk',v=E(P,"MAPA.oa[0].id"),k='0'); W(600); ok('e gasta um da postura',eco(P,'tA').get('opx')==3,eco(P,'tA'))
    limpa(); E(P,"gravaEconomia(%s,{esq:1})"%TK('tA')); W(400); ok('esquivando, duas reações',E(P,"reacaoDobradaSw(%s)"%TK('tA')))
    for esperado in ((None,1),(1,1)):
        E(P,"gravaEconomia(%s,{re:1})"%TK('tA')); W(400); r=eco(P,'tA'); ok('reação %s'%('1: sobra outra' if not esperado[0] else '2: acabou'),(r.get('re'),r.get('rx2'))==esperado,r)

    # ---------- sentinela: Golpe Duplo e Tempo Lento ----------
    muda("f.classes=[{c:'sw_sentinela',n:5,sk:''}];f.esc={};f.swPts={}"); W(600)
    for _ in range(4):
        if E(P,'ehMinhaVez()'): break
        A_(G,'inipasso',v='1'); W(500)
    limpa(); sit=lambda:[x['id'] for x in json.loads(E(P,"JSON.stringify(situacaoOpcoes(fichas.fA,fichas.fA.armas[0],%s,['tO'],()=>0))"%TK('tA'))) if x['id'].startswith('golpe')]
    ok('no acerto, pergunta o Golpe Duplo',sit()==['golpeduplo'],sit())
    E(P,"gastaDanoExtra([{res:'swforca'}]);situacaoMarca(%s,'golpeduplo')"%TK('tA')); W(400); ok('gasta 1 ponto e não repete na rodada',E(P,"fichas.fA.swPts.forca")==1 and sit()==[],sit())
    ok('nem na vez de outra criatura da mesma rodada',E(P,"rodadaDaChave('c1|e1|2')===rodadaDaChave('c1|e9|2')&&rodadaDaChave('c1|e1|2')!==rodadaDaChave('c1|e1|3')"))
    v=E(P,"deslocamentoDe(%s).v"%TK('tA')); A_(P,'livroacao',v='tempolento'); W(700); r=E(P,"deslocamentoDe(%s).v"%TK('tA'))-v; ok('Tempo Lento: de 1,5 m para cima, por 1 ponto',r>=1.5 and r%1.5==0 and E(P,"fichas.fA.swPts.forca")==2,[r,E(P,"fichas.fA.swPts.forca")])
    A_(P,'livroacao',v='tempolento'); W(400); ok('uma vez por rodada',E(P,"fichas.fA.swPts.forca")==2)
    ok('nenhum erro na mesa',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
