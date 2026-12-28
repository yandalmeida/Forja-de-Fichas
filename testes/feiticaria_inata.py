"""Feitiçaria Inata (feiticeiro 2024): +1 na CD das magias de feiticeiro e vantagem no ataque mágico, na ficha e na mesa. Uso: python testes/feiticaria_inata.py"""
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
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=open(os.path.join(RAIZ,'novidades.json'),encoding='utf8').read(),content_type='application/json') if '/novidades.json' in r.request.url and not VJ.get('cai') else r.abort() if '/novidades.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'feiticeiro','n':5,'sk':'draconica'}];f['attr']={'for':8,'des':14,'con':14,'int':10,'sab':10,'car':18};f['res']={}; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':'Imobilizar Pessoa','nv':2,'cls':'feiticeiro','prep':True}]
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
    def lancar(nome, alvos):
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:385,y:315})");W(200)
            ok_bt=P.locator('[data-a=aoeok]')
            if not ok_bt.count(): return 'área sem botão de confirmar'
            ok_bt.first.click();W(800)
        return ''
    efs=lambda g,t:E(g,f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    def falha(alvo):
        # a salvaguarda pedida mais nova: o mestre rola pelo monstro; a jogadora aplica como falha
        sid=None
        for _ in range(15):  # o pedido chega ao banco simulado com algum atraso
            W(200)
            sid=E(P,"(salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('%s')).slice(-1)[0]||{}).id"%alvo)
            if sid: break
        if not sid: return 'sem pedido de salvaguarda: '+str(E(P,"JSON.stringify([salvaguardasPedidas().length,MAPA.aoe?1:0,document.querySelector('#modalroot').innerText.slice(0,150)])"))
        E(P,f"(()=>{{const r=respostasDaSalvaguarda('{sid}').find(x=>x.dados.tok==='{alvo}');if(r)r.dados.ok=false;act.svcond({{dataset:{{v:'{sid}'}}}})}})()");W(900)
        return sid
    def limpa(t):
        E(G,f"(()=>{{const t=MAPA.toks.get('{t}');salvaDadosDoToken(t,{{efs:undefined,cond:[],hp:60}})}})()");W(400)
    # ficha sem a Feitiçaria Inata: CD 8 + 3 (prof.) + 4 (CAR) = 15
    LE="(()=>{const f=fichaAberta(),c=calcula(f),k=contaDaMagia(f,c,f.magias[0]);return [c.casters[0].dc,k.dc,k.adv,cdDeMagiaDa(c,'feiticeiro')]})()"
    E(P,"idDaFichaAberta='fA'")
    ok('sem a Feitiçaria Inata: CD 15 no cartão e na magia',E(P,LE)==[15,15,False,15],E(P,LE))
    r=lancar('Imobilizar Pessoa',['tO']);ok('conjura sem a Inata',not r,r);W(600)
    cd=lambda:E(P,"(salvaguardasPedidas().slice(-1)[0]||{dados:{}}).dados.cd")
    ok('salvaguarda pedida com CD 15',cd()==15,cd())
    # liga a Feitiçaria Inata
    E(P,"idDaFichaAberta='fA';act.inata()");W(400)
    ok('liga a Feitiçaria Inata',E(P,"fichaAberta().inataOn")==True)
    ok('com a Inata: cartão e magia CD 16 com vantagem; característica da classe fica 15',E(P,LE)==[16,16,True,15],E(P,LE))
    aba=E(P,"abaMagiasHTML(fichaAberta(),calcula(fichaAberta()))")
    ok('a aba de magias mostra CD 16 e o aviso da Inata','<small>CD de resistência</small><b>16</b>' in aba and 'Feitiçaria Inata: +1 na CD' in aba,aba[aba.find('CD de resist'):][:200])
    ok('o botão de ataque mágico leva a vantagem','data-a="spatk"' in aba and 'data-adv="1"' in aba)
    E(P,"window.__rl=[];const _r=rolaD20;rolaD20=(l,b,x)=>{window.__rl.push(x&&x.adv?1:0)};act.spatk({dataset:{v:'7',l:'Feiticeiro',adv:'1'}});rolaD20=_r")
    ok('o ataque mágico rola com vantagem',E(P,"window.__rl")==[1],E(P,"window.__rl"))
    n0=E(P,"salvaguardasPedidas().length")
    r=lancar('Imobilizar Pessoa',['tO']);ok('conjura com a Inata',not r,r);W(600)
    ok('salvaguarda pedida com CD 16',cd()==16 and E(P,"salvaguardasPedidas().length")>n0,cd())
    # desligar volta ao normal
    E(P,"idDaFichaAberta='fA';act.inata()");W(400)
    ok('desligada: volta a CD 15',E(P,LE)==[15,15,False,15],E(P,LE))
    # dura 1 minuto: o relógio da ficha põe "Feitiçaria Inata" no token com 10 rodadas; quando o efeito some, a ficha desliga
    ef=lambda:E(G,"JSON.stringify((efeitosDoToken(MAPA.toks.get('tA')).find(e=>e.n==='Feitiçaria Inata')||{}).rest??null)")
    E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.res={};f.relogios={}});act.inata()")
    for _ in range(30):
        W(200)
        if ef()!='null': break
    ok('ligada: o token mostra "Feitiçaria Inata" com 10 rodadas',ef()=='10',[ef(),E(P,"JSON.stringify(minhaFicha().relogios)")])
    ok('o aviso de ligar diz que desliga sozinha',E(P,"historicoDeRolagens.some(h=>/1 minuto \(10 rodadas\)/.test(h.d))"))
    W(800);E(P,"salvaDadosDoToken(MAPA.toks.get('tA'),{efs:efeitosDoToken(MAPA.toks.get('tA')).filter(e=>e.n!=='Feitiçaria Inata')})")
    for _ in range(30):
        W(200)
        if not E(P,"!!minhaFicha().inataOn"): break
    ok('o minuto acabou (o efeito saiu do token): a ficha desliga sozinha',not E(P,"!!minhaFicha().inataOn"),E(P,"JSON.stringify([minhaFicha().inataOn,minhaFicha().relogios])"))
    ok('e a CD volta a 15',E(P,LE)==[15,15,False,15],E(P,LE))
    # desligar no botão tira o efeito do token
    E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.res={}});act.inata()")
    for _ in range(30):
        W(200)
        if ef()!='null': break
    for _ in range(30):  # o aparelho dela anota que viu o efeito (ficha.relogios) e aí desliga
        W(200)
        if E(P,"!!(minhaFicha().relogios||{}).inataOn"): break
    E(P,"idDaFichaAberta='fA';act.inata()")
    for _ in range(30):
        W(200)
        if ef()=='null': break
    ok('desligada no botão: o efeito sai do token',ef()=='null',ef())
    # e acaba com o combate
    E(P,"idDaFichaAberta='fA';mudaFicha(f=>{f.res={}});act.inata()");W(300)
    ok('ligada outra vez',E(P,"!!fichaAberta().inataOn"))
    ok('fim do combate desliga a Inata',E(P,"(()=>{const f=clone(fichaAberta());return fimDeCombateNaFicha(f)&&!f.inataOn})()")==True)
    ok('sem erros de pagina',not errs,errs)
    print('%d ok, %d falhas'%tuple(F))
    sys.exit(1 if F[1] else 0)
