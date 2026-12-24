"""SW5e, propriedades das armas: o que se liga antes do ataque, o que pede salvaguarda, FOR ou DES mínima, rajada e disparo rápido; na
ficha e numa mesa simulada. Uso: python testes/sw5e_propriedades.py"""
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


    # ---------- contas (FOR 16, DES 14, proficiência +3) ----------
    E("window.__arma=(k,mods,swm)=>{const a={...swArmaDaFicha(SW_ARMAS[k],fichas.sw),mods:(mods||[]).map(m=>'sw5e_mod_'+m),...(swm?{swm}:{})};swAplicaNaArma(a);return a}")
    conta=lambda k,mods='[]',swm='null':E(f"(f=>{{const a=__arma('{k}',{mods},{swm});const c=calcula(f),k=contaDoAtaque(f,a,c);return [k.hit,k.dmg,k.cd,k.a]}})(fichas.sw)")
    falta=lambda k,mods='[]',swm='null':E(f"(f=>Object.values(swFaltaParaAArma(f,__arma('{k}',{mods},{swm}),calcula(f))))(fichas.sw)")
    tiros=lambda k,mods='[]',swm='null':E(f"(f=>swNoLugarDoAtaque(f,__arma('{k}',{mods},{swm}),calcula(f)).map(t=>[t.p,t.cd,t.gasta,t.expr,t.impede]))(fichas.sw)")
    dano=lambda x:int(x[1].split('+')[-1]) if '+' in x[1] else 0
    a,b_=conta('retrosaber'),conta('retrosaber',swm='{rck:1}'); ok('imprudente: +1 no ataque e no dano',b_[0]==a[0]+1 and dano(b_)==dano(a)+1,[a,b_])
    a,b_=conta('crossguard_saber'),conta('crossguard_saber',swm='{def:1}'); ok('defensiva: -1 no ataque e no dano',b_[0]==a[0]-1 and dano(b_)==dano(a)-1,[a,b_])
    a,b_=conta('incinerator_rifle'),conta('incinerator_rifle',swm='{dir:1}'); ok('cruel: -1 no ataque, +1 no dano, a CD não muda',b_[0]==a[0]-1 and dano(b_)==dano(a)+1 and a[2]==b_[2],[a,b_])
    a,b_=conta('lightbow'),conta('lightbow',swm='{pic:1}'); ok('perfurante: +1 no ataque e -1 no dano',b_[0]==a[0]+1 and dano(b_)==dano(a)-1,[a,b_])
    ca=lambda s:E(f"(f=>{{f.armas=[__arma('crossguard_saber',[],{s})];const v=calcula(f).ca;f.armas=[];return v}})(fichas.sw)")
    ok('defensiva soma na CA',ca('{def:1}')==ca('null')+1,[ca('null'),ca('{def:1}')])
    ok('imprudente tira da CA',E("(f=>{f.armas=[__arma('retrosaber',[],{rck:1})];const v=calcula(f).ca;f.armas=[];return v})(fichas.sw)")==ca('null')-1)
    ok('modo ligado numa mesa que não está mais aberta não vale',ca("{def:{t:'x',k:'1|1'}}")==ca('null'))
    E("fichas.sw.attr.for=12;0"); ok('FOR 12: canhão que pede FOR 15 dá desvantagem',falta('assault_cannon')==['FOR 15'],falta('assault_cannon'))
    ok('e a rajada fica travada',tiros('assault_cannon')[0][4]=='precisa de FOR 15',tiros('assault_cannon'))
    ok('Amortecedor de recuo Mk II: FOR 15 vira 11',falta('assault_cannon',"['recoil_dampener_1']")==[],falta('assault_cannon',"['recoil_dampener_1']"))
    E("fichas.sw.attr.for=16;fichas.sw.attr.des=10;0"); x=conta('smart_pistol'); ok('inteligente usa a DES 15 e a proficiência +2 da arma',x[0]==4 and dano(x)==2,x)
    E("fichas.sw.attr.des=14;0")
    x=tiros('arc_caster'); k=conta('arc_caster'); ok('rajada e disparo rápido: CD 8 + ataque e munição',[t[:3] for t in x]==[['bur',8+k[0],8],['rap',8+k[0],4]],x)
    ok('disparo rápido dobra só os dados da arma',x[1][3]!=x[0][3] and int(x[1][3].split('d')[0])==2*int(x[0][3].split('d')[0]) and x[1][3].split('d',1)[1]==x[0][3].split('d',1)[1],x)
    x=tiros('blaster_rifle',"['burst_core_3']"); ok('Núcleo de rajada: gasta metade da recarga',x and x[0][0]=='bur' and x[0][2]==6,x)
    x=tiros('bitesaber'); ok('mordente: a CD não passa do número da arma',x[0][0]=='bit' and x[0][1]==min(13,8+conta('bitesaber')[0]),x)
    x=E("(()=>{const a=__arma('lightsaber',['bright_crystal_0']);const t=a.tipo;a.mods=[];swAplicaNaArma(a);return [t,a.tipo,SW_ARMAS.lightsaber.tipo]})()"); ok('cristal radiante troca o tipo de dano, e tirar desfaz',x[0]=='fogo' and x[1]==x[2],x)
    ok('ficha de D&D não ganha nada disso',E("(f=>{const d={...f,mundo:undefined};const a=__arma('assault_cannon');const c=calcula(d);return [swExtrasDoAtaque(d,a,contaDoAtaque(d,a,c),c),swNoLugarDoAtaque(d,a,c),swCaDosModos(d),swBotoesDaArmaHTML(d,c,a,0)]})(fichas.sw)")==[{},[],[],''])

    # ---------- pela tela ----------
    E("(f=>{f.attr.for=12;f.armas=['assault_cannon','incinerator_rifle','electrobaton','arc_caster','crossguard_saber'].map(k=>__arma(k));const c=f.armas[3];c.mun='m1';f.itens=[{k:'x',mid:'m1',n:'Célula',q:9,r:''}]})(fichas.sw)")
    g.evaluate("location.hash='#ficha'"); W(700); g.locator('#v-ficha .tabs [data-a=tab]',has_text='Combate').first.click(); W(500)
    t=g.inner_text('#v-ficha'); ok('a linha avisa a exigência e o efeito ao acertar','precisa de FOR 15' in t and 'ao acertar: DES CD 13 ou +1d4 elétrico e chocado' in t,t[-900:])
    linha=lambda i:g.locator('#v-ficha .wp').nth(i)
    ok('rajada travada não clica',linha(0).locator('[data-a=swtiro]').first.is_disabled())
    antes=linha(1).locator('[data-a=atk]').inner_text(); linha(1).locator('[data-a=swmodo][data-k=dir]').click(); W(300)
    ok('ligar cruel muda o botão de ataque',linha(1).locator('[data-a=atk]').inner_text()!=antes and linha(1).locator('[data-k=dir]').get_attribute('aria-pressed')=='true')
    g.screenshot(path=os.path.join(SAIDA,'sw5e_propriedades.png'),full_page=True)
    linha(3).locator('[data-a=swtiro][data-k=bur]').click(); W(500); ok('rajada fora da mesa: rola o dano, mostra a CD e gasta 8',E("fichas.sw.itens[0].q")==1 and 'quem falhar sofre o dano' in g.inner_text('body'),E("fichas.sw.itens"))
    ok('célula gasta não se recupera como flecha',linha(3).locator('[data-a=munrec]').count()==0)
    linha(3).locator('[data-a=swtiro][data-k=rap]').click(); W(400); ok('sem munição para o disparo, avisa e não gasta','este disparo gasta 4' in g.inner_text('#modalroot') and E("fichas.sw.itens[0].q")==1,g.inner_text('#modalroot'))
    g.click('#modalroot button[data-a=fechamodal]'); W(200)
    E("(()=>{rolaD20=(l,v,x)=>{window.__r=[l,!!x.dis,x.disMotivo,x.swAcerto]}})()"); linha(0).locator('[data-a=atk]').click(); W(400)
    r=g.evaluate("window.__r"); ok('o ataque sai com desvantagem e o motivo',r[1] and r[2]=='precisa de FOR 15',r)
    linha(2).locator('[data-a=atk]').click(); W(400); r=g.evaluate("window.__r"); ok('o ataque leva a salvaguarda de quem for acertado',r[3]['lista']==[{'p':'shk','cd':13}],r)
    g.set_viewport_size({'width':390,'height':800}); W(400); ok('celular: a ficha cabe na tela',g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    linha(3).scroll_into_view_if_needed(); g.screenshot(path=os.path.join(SAIDA,'sw5e_propriedades_celular.png'))
    ok('nenhum erro na página',not erros,erros[:3])
    F1=E("(f=>{f.itens=[{k:'x',mid:'m1',n:'Célula',q:20,r:''}];f.attr.for=16;return JSON.stringify(f)})(fichas.sw)")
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
    # combate ativo e vez da jogadora (as poders ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))
    vez=lambda:E(P,"idDaFichaAberta='fA';gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0})")
    marca=lambda *a:(E(P,"marcaAlvos(%s)"%json.dumps(a)),W(200))
    sv=lambda:E(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>[o.dados.nome,o.dados.at,o.dados.cd,o.dados.alvos,o.dados.dano,o.dados.cond,o.dados.van||[]])")
    limpa=lambda:(E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.id))"),W(400))
    vez(); marca('tO','tG'); A_(P,'swtiro',v='3',k='bur'); W(700); x=sv()
    ok('rajada: uma salvaguarda de DES para os dois alvos',len(x)==1 and x[0][1]=='des' and x[0][3]==['tO','tG'] and x[0][4]['expr'],x)
    ok('a rajada gasta a ação e 8 de munição',E(P,"[economiaDe(MAPA.toks.get('tA')).ac,fichas.fA.itens[0].q]")==[1,12],E(P,"[economiaDe(MAPA.toks.get('tA')),fichas.fA.itens]"))
    limpa(); E(P,"MAPA.toks.get('tG').x=315+70*30"); vez(); marca('tG'); E(P,"COMBATE.conf=true"); A_(P,'swtiro',v='3',k='rap'); W(700); x=sv()
    ok('disparo rápido no alcance longo dá vantagem ao alvo',len(x)==1 and x[0][6]==['tG'],x)
    limpa(); vez(); marca('tO','tG'); E(P,"COMBATE.conf=true"); A_(P,'swtiro',v='3',k='rap'); W(500); ok('disparo rápido com dois alvos não sai',sv()==[],sv())
    E(P,"fechaJanela()"); marca('tO'); E(P,"swAoAcertar({lista:[{p:'shk',cd:13},{p:'neu',cd:13}],desarma:15},MAPA.toks.get('tA'),['tO'],['tO'])"); W(800); x=sorted(sv())
    ok('acerto: chocante, neural e desarmar no crítico',[(i[0],i[1],i[2]) for i in x]==[('Chocante','des',13),('Desarmar (larga um objeto)','for',15),('Neural','sab',13)],x)
    limpa(); E(P,"pedeSalvaguarda({alvos:['tO'],at:'des',cd:40,nome:'Chocante',dano:{expr:'1d4',tipo:'elétrico',metade:false},cond:['chocado'],ef:{src:'tA',n:1,q:'fim',anc:'alvo'},src:'tA'})"); W(600)
    sid=E(G,"[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='sv').id"); A_(G,'svrola',v=sid,t='tO'); W(500); A_(P,'svdano',v=sid,ok='1'); W(1200)
    ok('quem falha sofre o dano e fica chocado',E(G,"[MAPA.toks.get('tO').dados.hp<60,condicoesDe(MAPA.toks.get('tO')).includes('chocado')]")==[True,True],E(G,"MAPA.toks.get('tO').dados"))
    vez(); ca0=E(P,"calcula(fichas.fA).ca"); A_(P,'swmodo',v='4',k='def'); W(300)
    ok('defensiva na mesa: CA +1, presa ao turno',E(P,"[calcula(fichas.fA).ca,typeof fichas.fA.armas[4].swm.def]")==[ca0+1,'object'],E(P,"fichas.fA.armas[4].swm"))
    for _ in range(3): A_(G,'inipasso',v='1'); W(300)
    ok('no próximo turno dela, a CA volta sozinha',E(P,"[ehMinhaVez(),calcula(fichas.fA).ca]")==[True,ca0],E(P,"[ehMinhaVez(),calcula(fichas.fA).ca,idDoTurnoAtual(MAPA.toks.get('tA')),fichas.fA.armas[4].swm]"))
    ok('nenhum erro na mesa',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
