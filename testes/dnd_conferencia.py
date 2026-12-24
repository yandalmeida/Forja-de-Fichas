"""Bloco L (conferência): as automações de D&D de 24/12 jogadas numa mesa simulada, mestre e jogadora em dois navegadores. Uso: python testes/dnd_conferencia.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':17}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Globo de Invulnerabilidade',6),('Campo Antimagia',8),('Lentidão',3),('Raio Guiador',1),('Polimorfia',4),('Rajada Mística',0),('Passo Nebuloso',2),('Lufada de Vento',2),('Arma Mágica',2),('Bola de Fogo',3),('Mísseis Mágicos',1),('Desintegrar',6)]]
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
    def lancar(nome, alvos, pos=(385,315), manter=False):
        # manter: não tira a concentração de antes (a área de concentração some junto com ela)
        E(P,"idDaFichaAberta='fA';mudaFicha(f=>{"+("" if manter else "f.conc='';")+"f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,mgs:0,mgb:undefined});fechaJanela()")
        E(P,"marcaAlvos(%s)"%json.dumps(alvos));W(150)
        E(P,f"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome==='{nome}'))");W(250)
        bt=P.locator('[data-a=docast][data-k=slot]')
        if not bt.count(): return 'sem botão: '+M2(P)[:200]
        bt.first.click();W(700)
        if os.environ.get('DIAG'): print('DIAG',nome,E(P,"JSON.stringify([!!MAPA.aoe,MAPA.aoe&&MAPA.aoe.lab,[...MAPA.alvos]])"))
        if E(P,"!!MAPA.aoe"):
            # magia de área: põe a área em cima do orc e confirma (os alvos dentro dela recebem a salvaguarda)
            E(P,"posicionaArea({x:%d,y:%d})"%pos);W(200)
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
    # ---------- Globo de Invulnerabilidade ----------
    r=lancar('Globo de Invulnerabilidade',['tA']);ok('Globo: conjura',not r,r)
    z=E(P,"JSON.stringify((zonas()[0]||{}).dados||{})");z=json.loads(z)
    ok('Globo: a área guarda o círculo que barra (6º → até o 5º)',(z.get('z') or {}).get('gi')==5,z.get('z'))
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(600)
    # o mestre põe um Globo em volta do goblin (longe da jogadora: quem conjura de dentro do Globo não é barrado) (cópia da área, ancorada nele)
    z['a']={'x':735,'y':315};z['b']={'x':875,'y':315};z['z'].update(src='tG',anc='tG',gi=5);z['z'].pop('conc',None);z['z'].pop('mag',None)
    E(G,"gravaObjeto({id:'zgi',tipo:'area',dono:'gm',dados:%s})"%json.dumps(z));W(900)
    ok('Globo: a jogadora vê a área do goblin',E(P,"zonas().some(o=>o.id==='zgi')"))
    def nada_no_goblin(nome):
        n0=E(P,"salvaguardasPedidas().length");hp0=E(G,"MAPA.toks.get('tG').dados.hp")
        r=lancar(nome,['tG'],(735,315));W(800)
        sv=E(P,"salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('tG')).length")
        return r,sv,E(G,"MAPA.toks.get('tG').dados.hp")-hp0,[x.get('n') for x in efs(G,'tG')]
    r,sv,dhp,e=nada_no_goblin('Lentidão');ok('Globo: Lentidão (3º) de fora não pede salvaguarda ao goblin',not r and sv==0,(r,sv,e))
    r,sv,dhp,e=nada_no_goblin('Polimorfia');ok('Globo: Polimorfia (4º) de fora não afeta o goblin',not r and sv==0 and 'Polimorfia' not in e,(r,sv,e))
    r,sv,dhp,e=nada_no_goblin('Raio Guiador');ok('Globo: Raio Guiador (ataque, 1º) de fora não marca o goblin',not r and 'Raio Guiador' not in e and E(P,"!MAPA.alvos.has('tG')"),(r,e))
    r,sv,dhp,e=nada_no_goblin('Mísseis Mágicos');ok('Globo: Mísseis Mágicos de fora não têm alvo no goblin',not r and not E(P,"MAPA.dnPend&&(MAPA.dnPend.alvos||[]).includes('tG')"),(r,E(P,"JSON.stringify(MAPA.dnPend)")))
    r,sv,dhp,e=nada_no_goblin('Desintegrar');ok('Globo: Desintegrar (6º) passa e pede a salvaguarda',not r and sv==1,(r,sv,E(P,"JSON.stringify([MAGIAS_DND.porNome['desintegrar']&&MAGIAS_DND.porNome['desintegrar'].kind,salvaguardasPedidas().slice(-1).map(x=>x.dados),document.querySelector('#rolagens,.rolagem')&&1])")))
    # ---------- Campo Antimagia ----------
    E(G,"apagaObjetos([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='area').map(o=>o.id))");W(600)
    r=lancar('Campo Antimagia',['tA']);ok('Campo Antimagia: conjura',not r,r)
    ok('Campo Antimagia: a área marca que barra tudo',E(P,"zonas().some(o=>o.dados.z.am===1)"),E(P,"JSON.stringify(zonas().map(o=>o.dados.z))"))
    limpa('tO');sv0=E(P,"salvaguardasPedidas().filter(x=>(x.dados.alvos||[]).includes('tO')).length")
    r=lancar('Raio Guiador',['tO'],manter=True);W(800)
    ok('Campo Antimagia: o Raio Guiador lançado de dentro não sai do campo',not r and E(P,"!MAPA.alvos.has('tO')") and not any(x.get('n')=='Raio Guiador' for x in efs(G,'tO')),(r,efs(G,'tO')))
    r=lancar('Mísseis Mágicos',['tG'],manter=True);W(800)
    ok('Campo Antimagia: nem Mísseis Mágicos no goblin, fora do campo (quem conjura está dentro)',not r and not E(P,"MAPA.dnPend&&(MAPA.dnPend.alvos||[]).includes('tG')"),E(P,"JSON.stringify(MAPA.dnPend)"))
    print('erros',errs);print(F);sys.exit(1 if F[1] else 0)
