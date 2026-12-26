"""SW5e: Saraivada, Ataque Giratório, Ashla, Bogan, e granadas, minas, cartuchos, munição especial e venenos. Uso: python testes/sw5e_area_e_explosivos.py"""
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

    # ---------- o texto de cada item do catálogo vira números ----------
    L=lambda k:J("(e=>e&&{...e,ef:e.efeito(e.cd)})(lerExplosivo('%s'))"%k)
    r=J("""Object.entries(TALENTOS_E_ITENS.I).filter(([k,i])=>/^sw5e_/.test(k)&&familiaDoExplosivo(k)&&/salvaguarda de ... CD/i.test(i.r)).map(([k,i])=>[k,lerExplosivo(k),i.r])""")
    ok('lê todos os explosivos e munições do catálogo',len(r)>250 and all(x[1] for x in r),len(r))
    sem=[x[0] for x in r if not x[1]['dano'] and 'd' in x[2].split('CD',1)[1] and __import__('re').search(r'CD \d+[^.]*?\d+d\d+',x[2])]; ok('nenhum dano fica de fora',not sem,sem[:6])
    sem=[x[0] for x in r if x[1]['familia'] not in('acerto','veneno') and not x[1]['areas']]; ok('todo explosivo e cartucho projetor tem área',not sem,sem[:6])
    sem=J("""Object.entries(TALENTOS_E_ITENS.I).filter(([k,i])=>/^sw5e_/.test(k)&&familiaDoExplosivo(k)&&/fica(r|m)? (também )?(surd|ceg|choc|amed|atord|enven)|derrubado|nível de lent/.test(i.r)&&!lerExplosivo(k)?.efeito(14)).map(x=>x[0])"""); ok('nenhuma condição fica de fora',not sem,sem[:6])
    r=J("""Object.entries(TALENTOS_E_ITENS.I).filter(([k,i])=>/^sw5e_/.test(k)&&EXPLOSIVO_DE_USAR.test(k)&&!lerExplosivo(k)).map(x=>x[0])"""); ok('todo item com o botão Usar é entendido',not r,r[:6])
    r=L('sw5e_thermal_detonator'); ok('detonador térmico: dois danos, raio de 6 m e derruba',(r['dano'],r['areas'][0]['area']['m'],r['ef']['cond'])==({'expr':'2d6+2d10','tipo':'fogo e cinético','metade':True},6,['caido']),r)
    r=L('sw5e_grenade_stun'); ok('atordoante: atordoado até o fim do turno e inconsciente por 1 minuto, repetindo',(r['ef']['cond'],r['ef']['ef']['n'],r['ef']['ef']['mais']['cond'],r['ef']['ef']['mais']['rep'])==(['atordoado'],1,['inconsciente'],{'at':'con','cd':14,'q':'fim'}),r)
    r=L('sw5e_grenade_cryo'); ok('criogênica: −4,5 m de deslocamento por 1 minuto',(r['ef']['cond'],r['ef']['ef']['vp'],r['ef']['ef']['n'])==([],-4.5,10),r)
    r=L('sw5e_mine_gas'); ok('mina de gás: 2d6, área de 4,5 m que fica',(r['dano']['expr'],r['fica'],r['areas'][0]['area']['m'])==('2d6',True,4.5),r)
    r=L('sw5e_ap_grenade_gas_3'); ok('granada de gás mortal: CD 20, 8d6, envenenado na névoa',(r['cd'],r['dano']['expr'],r['ef'])==(20,'8d6',{'cond':['envenenado'],'ef':{'zn':1}}),r)
    r=L('sw5e_projector_canister_corrosive'); ok('cilindro corrosivo: linha (3 usos) ou cone, desvantagem no próximo ataque',([a['usos'] for a in r['areas']],r['ef']['ef'].get('aa'))==([3,1],-1),r)
    ok('lança-granadas não é granada',E("familiaDoExplosivo('sw5e_ap_grenade_launcher_1')")=='')
    ME="{attr:{for:14,des:16,con:12,int:18,sab:10,car:10},esc:{sw_cl_guerreiro:['mastery_strategist'],sw_d_mae_estrategista:['%s']}}"
    C=lambda m,k,b=0,n=9:J("(f=>(c=>[c.cd,c.dano&&c.dano.expr])(contaDoExplosivo(f,calcula(f),lerExplosivo('%s'),%d)))(__f('sw_guerreiro',%d,'',%s))"%(k,b,n,ME%m))
    ok('sem a maestria vale a CD do item',C('area_mastery','sw5e_grenade_plasma',1)==[14,'2d10'],C('area_mastery','sw5e_grenade_plasma',1))
    ok('Explosivos: 8 + 4 + 4 = 16; baixando, 12 e +4 no dano',[C('explosives_mastery','sw5e_grenade_plasma',b) for b in(0,1)]==[[16,'2d10'],[12,'2d10+4']],C('explosives_mastery','sw5e_grenade_plasma',1))
    ok('a CD do item vale quando é maior',C('explosives_mastery','sw5e_ap_grenade_plasma_2')[0]==18)
    ok('sem dano não há o que trocar',C('explosives_mastery','sw5e_grenade_flash',1)==[16,None])
    ok('Venenos: soma o dobro',C('poisoner_mastery','sw5e_poison',1)==[12,'2d4+8'],C('poisoner_mastery','sw5e_poison',1))
    ok('Área: nos cartuchos projetores',C('area_mastery','sw5e_projector_tank_cryo',1)==[12,'2d4+4'])
    r=J("['explosives_mastery','poisoner_mastery','area_mastery','ashla','bogan','hab:Saraivada','hab:Ataque Giratório'].map(k=>/^sw|_mastery/.test(k)?avisoNoCombateSw({id:'sw_maestrias'},[k]):avisoNoCombateSw({id:'sw_d_afinidade'},[k]))"); ok('a janela de escolha diz o que o combate faz',all(x.startswith('No combate: ') for x in r),r)

    # ---------- munição na arma ----------
    r=J("(f=>{const w=swArmaDaFicha(SW_ARMAS.rocket_launcher,f),t=swArmaDaFicha(SW_ARMAS.blaster_rifle,f);const v=()=>[w.dado,w.tipo];const a=v();municaoNaArma(w,{k:'sw5e_rocket_ion'});const b=v();municaoNaArma(t,{k:'sw5e_cryo_cell'});const c=t.tipo;municaoNaArma(t,{k:'sw5e_power_cell'});return[a,b,c,t.tipo,t.dado,usaMunicao(w)]})(fichas.sw)")
    ok('o lança-foguetes ganha o dado do foguete, e a célula troca o tipo do dano',r[:4]==[['',''],['2d6','cinético'],'frio','energia'] and r[5],r)

    # ---------- Bogan ----------
    r=J("[4,6,8,10,12].map(d=>Math.min(...Array.from({length:300},()=>sorteiaComPiso(d,'limiar'))))"); ok('limiar por dado: 2, 2, 3, 4, 5',r==[2,2,3,4,5],r)
    BO="{esc:{sw_d_afinidade:['%s']}}"; mm=lambda a,p_:E("(f=>marcasDaMagia(f,Object.values(window.SW5E.PODERES).find(p=>p.esc==='%s')))(__f('sw_consular',5,'',%s))"%(p_,BO%a))
    ok('Bogan marca só os poderes sombrios',[mm('bogan','Sombra'),mm('bogan','Luz'),mm('ashla','Sombra')]==['!~','',''],[mm('bogan','Sombra'),mm('bogan','Luz'),mm('ashla','Sombra')])
    ok('e o dano rolado respeita o mínimo',E("Math.min(...Array.from({length:200},()=>rolaPartes([['4d10','necrótico']],false,'ms!~').total??rolaPartes([['4d10','necrótico']],false,'ms!~').tot))")>=16)

    # ---------- Ashla fora da mesa ----------
    r=J("(f=>{f.pv.atual=calcula(f).pv;const a=[calcula(f).pv,f.pv.atual],m=MAGIAS_DND.lista.find(p=>p.esc==='Luz'&&+p.nv===2);ashlaAoConjurar(f,{nome:m.n},2);const b=[calcula(f).pv,f.pv.atual];ashlaAoConjurar(f,{nome:m.n},1);const c=[calcula(f).pv,f.pv.atual];ashlaNaFicha(f,0);return[a,b,c,[calcula(f).pv,f.pv.atual]]})(__f('sw_consular',5,'',%s))"%(BO%'ashla'))
    ok('Ashla: +2 no máximo e nos atuais; um poder novo troca o anterior; no fim, volta',[[x[0]-r[0][0],x[1]-r[0][0]] for x in r]==[[0,0],[2,2],[1,1],[0,0]],r)

    # ---------- inventário ----------
    E("(f=>{f.itens=['grenade_plasma','missile_fragmentation','slug_cartridge'].map(k=>({k:'sw5e_'+k,n:TALENTOS_E_ITENS.I['sw5e_'+k].n,q:2,kg:0,eq:false,sint:false,max:0,cg:0}))})(__f('sw_guerreiro',9,'',%s));idDaFichaAberta='t'"%(ME%'explosives_mastery'))
    r=J("fichas.t.itens.map((x,i)=>botaoDoExplosivoHTML(fichas.t,x,i))"); ok('Usar na granada, troca de CD no míssil, nada no cartucho comum',['Usar' in r[0],'mais dano' in r[1],r[2]]==[True,True,''],r)
    E("act.explosivo({dataset:{v:0}})"); W(300); r=g.locator('#modalroot').inner_text(); ok('a janela mostra as duas opções com a conta','CD 16 · 2d10 energia' in r and 'CD 12 · 2d10+4 energia' in r,r)
    g.locator('[data-a=explosivovai]').first.click(); W(500); ok('sem mapa, rola e gasta uma',E("fichas.t.itens[0].q")==1); E("fechaJanela()")
    ok('nenhum erro na página',not erros,erros[:3])
    F1=E("""(f=>{f.pv.atual=40;f.itens=[['grenade_plasma',3],['mine_plasma',1],['projector_canister_cryo',1],['poison',2],['rocket_fragmentation',2],['grenade_incendiary',1],['gas_cartridge',5]].map(([k,q])=>({k:'sw5e_'+k,n:TALENTOS_E_ITENS.I['sw5e_'+k].n,q,kg:0,eq:false,sint:false,max:0,cg:0,mid:'m_'+k}));
      return JSON.stringify(f)})(__f('sw_guerreiro',9,'',{attr:{for:14,des:16,con:12,int:18,sab:10,car:10},esc:{},especie:'zabrak',armas:['blaster_rifle','vibroblade','rocket_launcher','slugthrower'].map(k=>({...swArmaDaFicha(SW_ARMAS[k],fichas.sw),prof:true}))}))""")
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
    for _ in range(3):
        if E(P,'ehMinhaVez()'): break
        A_(G,'inipasso',v='1'); W(500)
    novo_turno=lambda:(E(P,"fechaJanela();COMBATE.pend=null;gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:0,re:0,atq:0});MAPA.aoe=null;[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&podeMexerNoObjeto(o)).forEach(o=>apagaObjetos(o.id))"),W(500))
    svs=lambda:json.loads(E(P,"JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados))"))
    eco=lambda:E(P,"+economiaDe(MAPA.toks.get('tA')).ac||0"); q=lambda k:E(P,"(x=>x?x.q:0)(fichas.fA.itens.find(x=>x.k==='sw5e_%s'))"%k); idx=lambda k:E(P,"fichas.fA.itens.findIndex(x=>x.k==='sw5e_%s')"%k)
    mira=lambda x,y,dx=0:E(P,"(a=>{const d=[a.b.x-a.a.x,a.b.y-a.a.y];a.a={x:%d,y:%d};a.b={x:%d+d[0],y:%d+d[1]}})(MAPA.aoe)"%(x,y,x,y))
    confirma=lambda:(A_(P,'aoeok'),W(700))

    # granada: a ação e o item só saem quando o lugar é confirmado
    maes('explosives_mastery'); novo_turno(); A_(P,'explosivovai',v=str(idx('grenade_plasma')),t='0'); W(300)
    ok('a granada abre a mira sem gastar nada',E(P,"MAPA.aoe&&MAPA.aoe.m")==3 and eco()==0 and q('grenade_plasma')==3)
    ok('a mira não oferece pular a área sem pagar','aoesem' not in E(P,'areaCaixaHTML()') and 'aoesem' in E(P,"(a=>{const p=a.paga;delete a.paga;const h=areaCaixaHTML();a.paga=p;return h})(MAPA.aoe)"))
    mira(315+70*20,315); confirma(); ok('longe demais: não arremessa e continua mirando',bool(E(P,"!!MAPA.aoe")) and q('grenade_plasma')==3 and eco()==0)
    mira(385,350); confirma(); r=svs()
    ok('confirmada: gasta a ação e uma granada, e pede DES CD 16 aos três',len(r)==1 and (r[0]['at'],r[0]['cd'],sorted(r[0]['alvos']),r[0]['dano']['expr'])==('des',16,['tA','tG','tO'],'2d10') and eco()==1 and q('grenade_plasma')==2,[r,eco(),q('grenade_plasma')])
    ok('com vantagem para quem jogou, só ele',r and r[0].get('van')==['tA'],r)
    novo_turno(); A_(P,'explosivovai',v=str(idx('grenade_plasma')),t='0',b='1'); W(300); mira(420,350); confirma(); r=svs(); ok('trocando CD por dano: CD 12 e 2d10+4',r and (r[0]['cd'],r[0]['dano']['expr'])==(12,'2d10+4'),r)
    novo_turno(); maes('area_mastery'); A_(P,'explosivovai',v=str(idx('grenade_plasma')),t='0'); W(300); mira(420,350); confirma(); r=svs(); ok('sem a maestria: CD 14 e sem vantagem',r and r[0]['cd']==14 and not r[0].get('van'),r)

    # granada que deixa a área
    novo_turno(); A_(P,'explosivovai',v=str(idx('grenade_incendiary')),t='0'); W(300); mira(700,700); confirma()
    r=json.loads(E(P,"JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area'&&o.dados.z).map(o=>o.dados.z))")); ok('a incendiária deixa o chão em chamas por 1 minuto',len(r)==1 and r[0]['rest']==10 and r[0]['tr'][0]['dano']['expr']=='2d8' and r[0]['tr'][0]['sv']=='des' and not svs(),r)
    E(P,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').forEach(o=>apagaObjetos(o.id))"); W(300)

    # mina: armar é a ação, detonar não gasta
    novo_turno(); i_=str(idx('mine_plasma')); A_(P,'explosivovai',v=i_,arma='1'); W(500); ok('armar a mina gasta a ação',eco()==1 and E(P,"fichas.fA.itens[%s].armadas"%i_)==1 and q('mine_plasma')==0)
    A_(P,'explosivo',v=i_); r=P.locator('#modalroot').inner_text(); ok('depois oferece Detonar','Detonar' in r and 'Armar' not in r.split('Detonar')[1],r); E(P,'fechaJanela()')
    A_(P,'explosivovai',v=i_,t='0'); W(300); mira(420,350); confirma(); ok('detonar pede a salvaguarda, sem outra ação, e a mina some',len(svs())==1 and eco()==1 and idx('mine_plasma')==-1,[svs(),eco()])

    # cartucho projetor: três linhas ou um cone; a cobertura cai um passo
    novo_turno(); i_=str(idx('projector_canister_cryo')); A_(P,'explosivovai',v=i_,t='0'); W(300); E(P,"(a=>{a.a={x:315,y:315};a.b={x:315+a.L,y:315}})(MAPA.aoe)"); confirma(); r=svs()
    ok('cilindro criogênico em linha: só o Orc, CD 16, −4,5 m',len(r)==1 and r[0]['alvos']==['tO'] and r[0]['cd']==16 and r[0].get('cobMenos')==1 and r[0]['ef']['vp']==-4.5,r)
    ok('sobram dois disparos',E(P,"fichas.fA.itens[%s].disparos"%i_)==2)
    r=J_=E(P,"(c=>{const g=cobertura;return [5,2].map(v=>{cobertura=()=>v;const x=[salvaguardaCobre(MAPA.toks.get('tO'),{dados:{at:'des',org:{x:1,y:1}}}),salvaguardaCobre(MAPA.toks.get('tO'),{dados:{at:'des',org:{x:1,y:1},cobMenos:1}})];cobertura=g;return x}).join('|')})()"); ok('três quartos vira metade, e metade some',r=='5,2|2,0',r)
    novo_turno(); maes('poisoner_mastery')

    # veneno na lâmina
    ds="const _d=rolaDados20;rolaDados20=(l,b,x)=>{const o=_d(l,b,x);o.a=o.b=window.__d20||15;if(o.pares)o.pares=o.pares.map((p,i)=>i?[2,2]:[15,15]);return {...o,dadoNoModo:()=>o.a,dadoDoAlvo:k=>o.pares?o.pares[k][0]:o.a}};0"
    A_(P,'explosivovai',v=str(idx('poison')),t='1'); W(500); r=json.loads(E(P,"JSON.stringify([fichas.fA.armas[1].veneno,fichas.fA.itens.find(x=>x.k==='sw5e_poison').q])")); ok('o veneno vai para a vibrolâmina: CD 16, dois acertos',(r[0]['cd'],r[0]['resta'],r[1])==(16,2,1) and eco()==1,r)
    ok('e aparece na linha do ataque','2 acertos' in E(P,"venenoNaArmaHTML(fichas.fA.armas[1])"))
    E(P,ds); E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{cond:['envenenado']})"); W(500); novo_turno(); E(P,"marcaAlvos(['tO'])"); A_(P,'atk',v='1'); W(1500); r=svs()
    ok('no acerto, o alvo faz CON contra o veneno, com desvantagem por já estar envenenado',len(r)==1 and (r[0]['at'],r[0]['cd'],r[0]['dano']['expr'],r[0].get('des'))==('con',16,'2d4',['tO']),r)
    ok('e resta um acerto',E(P,"fichas.fA.armas[1].veneno.resta")==1)
    E(P,"window.__d20=2"); novo_turno(); E(P,"marcaAlvos(['tO'])"); A_(P,'atk',v='1'); W(1200); ok('errando, o veneno continua',not svs() and E(P,"fichas.fA.armas[1].veneno.resta")==1,svs())

    # foguete: explode mesmo errando · cartucho de gás: só no acerto
    muda("f.armas[2].mun='m_rocket_fragmentation';municaoNaArma(f.armas[2],{k:'sw5e_rocket_fragmentation'});f.armas[3].mun='m_gas_cartridge'"); novo_turno(); E(P,"marcaAlvos(['tO'])"); A_(P,'atk',v='2'); W(1500); r=svs()
    ok('o foguete erra e explode do mesmo jeito, em todos a até 4,5 m',len(r)==1 and r[0]['dano']['expr']=='2d10' and sorted(r[0]['alvos'])==['tA','tG','tO'] and q('rocket_fragmentation')==1,[r,q('rocket_fragmentation')])
    novo_turno(); E(P,"marcaAlvos(['tO'])"); A_(P,'atk',v='3'); W(1200); ok('cartucho de gás que erra não faz nada',not svs(),svs())
    E(P,"window.__d20=15"); novo_turno(); E(P,"marcaAlvos(['tG'])"); A_(P,'atk',v='3'); W(1500); r=svs(); ok('e no acerto pede CON e envenena',len(r)==1 and (r[0]['at'],r[0]['cond'],r[0]['alvos'])==('con',['envenenado'],['tG']),r)

    # Ataque Giratório e Saraivada: um d20 por alvo
    MU=lambda n:muda("f.classes=[{c:'sw_batedor',n:11,sk:'hunter_technique'}];f.esc={sw_d_multiplo:['hab:%s']}"%n)
    MU('Ataque Giratório'); novo_turno(); E(P,"marcaAlvos([])"); A_(P,'livroacao',v='giratorio',e='1'); W(1500); r=P.locator('#toast').inner_text() if P.locator('#toast').count() else P.inner_text('body')
    ok('Giratório: ataca os dois em volta com a ação, cada um com o seu dado',eco()==1 and sorted(json.loads(E(P,"JSON.stringify([...MAPA.alvos])")))==['tG','tO'] and 'um d20 para cada alvo' in r and '1 de 2' in r,[eco(),r[-600:]])
    MU('Saraivada'); novo_turno(); E(P,"marcaAlvos([])"); g0=q('gas_cartridge'); A_(P,'livroacao',v='saraivada',e='3'); W(500); ok('Saraivada: mira 3 m sem gastar',E(P,"MAPA.aoe&&MAPA.aoe.m")==3 and eco()==0)
    mira(385,350); confirma(); W(900); r=P.inner_text('body'); ok('e atira em cada inimigo, não em mim, gastando uma munição por alvo',eco()==1 and sorted(json.loads(E(P,"JSON.stringify([...MAPA.alvos])")))==['tG','tO'] and g0-q('gas_cartridge')==2 and '1 de 2' in r,[eco(),g0,q('gas_cartridge')])

    # Ashla na mesa
    muda("f.classes=[{c:'sw_consular',n:9,sk:''}];f.esc={sw_d_afinidade:['ashla']};f.pv.atual=30"); novo_turno(); pv=E(P,"calcula(fichas.fA).pv"); LUZ="{nome:MAGIAS_DND.lista.find(p=>p.esc==='Luz'&&+p.nv===3).n}"
    E(P,"marcaAlvos([]);ashlaAoConjurar(fichas.fA,%s,3)"%LUZ); W(900); ok('Ashla em mim: +3',E(P,"[calcula(fichas.fA).pv-%d,fichas.fA.pv.atual].join()"%pv)=='3,33',E(P,"[calcula(fichas.fA).pv-%d,fichas.fA.pv.atual].join()"%pv))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ali'})"); W(500); E(P,"(t=>{t.dados.lado='ali'})(MAPA.toks.get('tG'));marcaAlvos(['tG']);ashlaAoConjurar(fichas.fA,%s,2)"%LUZ); W(1500)
    ok('no aliado marcado, sai de mim e vai para ele',E(P,"[calcula(fichas.fA).pv-%d,fichas.fA.pv.atual].join()"%pv)=='0,33' and E(G,"[MAPA.toks.get('tG').dados.max,MAPA.toks.get('tG').dados.hp].join()")=='62,62',[E(P,"[calcula(fichas.fA).pv-%d,fichas.fA.pv.atual].join()"%pv),E(G,"JSON.stringify(MAPA.toks.get('tG').dados)")])
    ok('nenhum erro na mesa',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
