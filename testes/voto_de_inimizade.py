"""Voto de Inimizade so contra o alvo jurado, e passa adiante quando ele cai (mod/ficha/250 e mod/mesa/239). Uso: python testes/voto_de_inimizade.py"""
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
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',455,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tK','Kobold',315,455,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W(700)
    E(P,"idDaFichaAberta='fA'")
    def tem(*ks): J(P,"(()=>{const f=fichas.fA;f.armas=[];f.itens=[];f.res={};f.defesa=[];f.defArm='';f.defEsc='';%s.forEach(k=>{ganhaItemDoCatalogo(f,k,17)});f.armas.forEach(a=>a.sint=true);f.defesa.forEach(d=>d.sint=true);f.itens.forEach(x=>{x.eq=true;x.sint=true});salvaFicha(f);return 1})()"%json.dumps(['m_'+k for k in ks]));E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(450)
    def espera(f,t=6000):
        a=time.time()
        while time.time()-a<t/1000:
            if f(): return True
            W(150)
        return False
    VOTO='Voto de Inimizade'
    van=lambda alvo,g=P:VOTO in J(g,"vantagemNoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('%s'),null,{t:'cac',n:1.5}).v"%alvo)
    marca=lambda *a:(E(P,"MAPA.alvos.clear();%s.forEach(a=>MAPA.alvos.add(a));desenhaMapa()"%json.dumps(list(a))),W(200))
    jurado=lambda:J(P,"fichas.fA.votoAlvo||null")
    marcado=lambda t:J(G,"efeitosDoToken(MAPA.toks.get('%s')).some(e=>e.n===ALVO_DO_VOTO&&e.src==='tA')"%t)
    ligado=lambda:J(P,"!!(fichas.fA.dmgX||{}).votoini")
    botao=lambda:J(P,"extrasDoAtaque(fichas.fA,calcula(fichas.fA),fichas.fA.armas[0],{hit:5,dmg:'1d8'}).adv")
    hp=lambda t,n:(E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:%d,cond:%s})"%(t,n,'[]' if n else "['inconsciente']")),W(900))
    def nova(sis='2024'):
        if ligado(): A_(P,'dxtog',v='votoini');W(1500)
        E(P,"fechaJanela()");J(P,"(Object.assign(fichas.fA,{sis:'%s',mundo:'',classes:[{c:'paladino',n:8,sk:'vinganca'}],res:{},dmgX:{},itens:[],armas:[{nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'for'}],pv:{atual:60,temp:0}}),delete fichas.fA.votoAlvo,salvaFicha(fichas.fA),1)"%sis);[hp(t,60) for t in('tO','tG','tK')];marca()
    nova()
    marca('tO');A_(P,'dxtog',v='votoini')
    ok('ligou com o Orc marcado: jura contra ele',espera(lambda:jurado()=='tO' and marcado('tO')),(jurado(),ligado()))
    ok('gastou 1 Canalizar Divindade',J(P,"Object.values(fichas.fA.res)")==[1],J(P,"fichas.fA.res"))
    ok('vantagem contra o jurado',van('tO'));ok('o mestre tambem ve',espera(lambda:van('tO',G)),J(G,"(f=>f&&[f.votoAlvo,f.dmgX])(infoDoToken(MAPA.toks.get('tA')).f)"));ok('contra outro, nao',not van('tG') and not van('tK'))
    ok('o botao da ficha nao soma vantagem em todo ataque',not botao());marca();ok('sem alvo marcado, o botao vale como antes',botao())
    marca('tG');A_(P,'atk',v='0');W(1300);ok('atacar outro nao troca o voto',jurado()=='tO',jurado());E(P,"fechaJanela()")
    # ele cai, com dois inimigos perto: pergunta
    marca();hp('tO',0)
    tx=lambda:P.locator('#modalroot').inner_text()
    ok('2024: caiu com dois perto, pergunta',espera(lambda:'Goblin' in tx() and 'Kobold' in tx()),tx());P.locator('#modalroot button',has_text='Kobold').click()
    ok('passou para o escolhido',espera(lambda:jurado()=='tK' and marcado('tK') and van('tK')),jurado());ok('e saiu do que caiu',espera(lambda:not marcado('tO')));ok('sem gastar outro uso',J(P,"Object.values(fichas.fA.res)")==[1])
    hp('tK',0);ok('com um so perto, passa sozinho',espera(lambda:jurado()=='tG'),(jurado(),tx()))
    hp('tG',0);ok('sem ninguem: segue ligado, sem alvo',espera(lambda:jurado() is None) and ligado())
    hp('tO',60);marca('tO');A_(P,'atk',v='0');W(1300);ok('vale contra o proximo atacado',jurado()=='tO',jurado());E(P,"fechaJanela()")
    A_(P,'dxtog',v='votoini');ok('desligou: some o alvo e a marca',espera(lambda:jurado() is None and not marcado('tO')),jurado())
    # 2014: acaba quando o alvo cai, e so alcanca 3 m
    nova('2014');marca('tK');A_(P,'dxtog',v='votoini');W(900);ok('2014: a 3 m, jura',espera(lambda:jurado()=='tK'),jurado());marca();hp('tK',0)
    ok('2014: o alvo caiu, o voto acaba',espera(lambda:not ligado() and jurado() is None),(ligado(),jurado()))
    # mesma causa no Arco Juramentado: dano extra e vantagem so contra o jurado
    nova();J(P,"(()=>{const f=fichas.fA;f.armas=[];ganhaItemDoCatalogo(f,'m_arco_jura',17);f.armas.forEach(a=>a.sint=true);f.itens.forEach(x=>{x.eq=true;x.sint=true});salvaFicha(f);return 1})()");W(500)
    arco=lambda:J(P,"(x=>[x.adv,x.e.join('+')])(extrasDoAtaque(fichas.fA,calcula(fichas.fA),fichas.fA.armas[0],{hit:5,dmg:'1d8'}))")
    marca('tG');A_(P,'dxtog',v='arcojura');W(500);ok('Arco Juramentado: vale contra o jurado',arco()==[True,'3d6'],arco());marca('tK');ok('e nao contra outro',arco()==[False,''],arco())
    marca();hp('tG',0);ok('o jurado caiu: a jura acaba',espera(lambda:not J(P,"!!fichas.fA.dmgX.arcojura")));hp('tG',60)
    # itens do Arcana Unleashed com efeito proprio
    J(P,"(()=>{const f=fichas.fA;Object.assign(f,{sis:'2024',classes:[{c:'feiticeiro',n:8}],res:{},dmgX:{}});ganhaItemDoCatalogo(f,'m_au_orbe_feiticaria',17);ganhaItemDoCatalogo(f,'m_au_municao_dissipa',17);f.itens.forEach(x=>{x.eq=true;x.sint=true});const r=recursosDaFicha(f,calcula(f)).find(r=>/pontos? de feiti/i.test(r.n));f.res[r.id]=5;window.__r=r.id;salvaFicha(f);return 1})()");W(500)
    usa=lambda n:(E(P,"usaPoder(poderesDosItens(fichas.fA).find(o=>o.p.n.startsWith('%s')).p.id)"%n),W(900))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})");W(700)
    pf=lambda:J(P,"fichas.fA.res[window.__r]")
    usa('Recuperar');ok('Orbe da Feiticaria: devolve 2 pontos',espera(lambda:pf()==3),(pf(),tx(),P.locator('#toast').inner_text()));usa('Recuperar');ok('uma vez por dia',pf()==3,pf())
    E(G,"pedeCondicoes(['tO'],[],'Escudo da Fé',{src:'tG',mag:'Escudo da Fé',ca:2,n:10,q:'ini',anc:'src'});pedeCondicoes(['tO'],[],'Pele de Pedra',{src:'tG',mag:'Pele de Pedra',n:10,q:'ini',anc:'src',livre:1})");W(900);marca('tO');usa('Dissipar')
    nomes=lambda:J(G,"efeitosDoToken(MAPA.toks.get('tO')).map(e=>e.n)")
    ok('Municao Dissipadora: acaba ate o 3o circulo e deixa a de 4o',espera(lambda:nomes()==['Pele de Pedra']),nomes())
    ok('sem erros na pagina',not errs,errs)
    b.close()
print('\n%d ok, %d falhas'%tuple(F)); sys.exit(1 if F[1] else 0)
