"""Monstros do livro de World of Warcraft (catalogos/warcraftmon.js): contas das fichas, bestiário, Tomo e ataques na mesa. Uso: python testes/warcraft_monstros.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'mago','n':9}]; f['sis']='2024'
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[{'nome':n,'nv':v,'cls':'mago'} for n,v in [('Bênção',1),('Velocidade',3),('Restauração Menor',2),('Lufada de Vento',2),('Aprimorar Atributo',2),('Passo Nebuloso',2),('Porta Dimensional',4),('Animar Mortos',3),('Invocar Dragão',5),('Lentidão',3),('Padrão Hipnótico',3),('Polimorfia',4),('Banimento',4),('Auxílio',2),('Medo',3),('Escudo da Fé',1),('Imobilizar Monstro',5),('Sono',1),('Fogo das Fadas',1),('Raio Guiador',1),('Arma Espiritual',2),('Esfera Flamejante',2),('Escuridão',2),('Convocar Relâmpagos',3),('Rajada Mística',0),('Bruxaria',1),('Braços de Hadar',1),('Assassino Fantasmagórico',4),('Transferência de Vida',3)]]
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
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    E(G,"window.WW=MONSTROS_WARCRAFT;1")
    ok('84 monstros do livro',J(G,"WW.length")==84 and J(G,"new Set(SRDMON.concat(WW).map(m=>m.id)).size")==414)
    CONTAS="""(()=>{const med=e=>{let t=0;String(e).replace(/\\s/g,'').replace(/([+-]?)(\\d+)d(\\d+)|([+-]?\\d+)/g,(m,s,q,f,n)=>{t+=f?+q*(+f+1)/2:+n;return ''});return Math.floor(t)};
      const L=m=>['tr','ac','bo','re','le'].flatMap(g=>m[g].map(a=>({m,g,a})));const T=WW.flatMap(L);
      return {pv:WW.filter(m=>med(m.pvD)!==m.pv).map(m=>m.nome),
        media:T.flatMap(({m,a})=>[...a.t.matchAll(/(\\d+) \\((\\d+d\\d+[\\d\\s+-]*)\\)/g)].filter(x=>med(x[2])!==+x[1]).map(x=>m.nome+' '+x[0])),
        ataque:T.filter(({m,a})=>a.atk!==''&&a.atk!=null&&!Object.values(m.at).some(v=>Math.floor((v-10)/2)+proficienciaDoDesafio(m.nd)===a.atk)).map(({m,a})=>m.nome+' '+a.n),
        ingles:T.filter(({a})=>/[$?]|\\b(the|and|target|damage|feet|save|creature)\\b/i.test(a.n+' '+a.t)).map(({m,a})=>m.nome+' '+a.n),
        cd:T.filter(({a})=>a.sv&&!a.t.includes('CD '+a.cd)).map(({m,a})=>m.nome+' '+a.n),
        vazio:T.filter(({a})=>!a.t&&!a.dano).map(({m,a})=>m.nome+' '+a.n)}})()"""
    c=J(G,CONTAS)
    ok('PV e médias de dano batem com os dados',not c['pv'] and not c['media'],(c['pv'],c['media']))
    # duas armas mágicas do livro (+3) passam do bônus comum
    ok('bônus de ataque bate com atributo e ND',sorted(c['ataque'])==['Anduin Wrynn Shalamayne','Arthas, o Lich Rei Gélido Lamento'],c['ataque'])
    ok('nada em inglês nem vazio, e a CD do texto é a da conta',not c['ingles'] and not c['vazio'] and not c['cd'],c)
    # bestiário e Tomo
    E(G,"(()=>{const d=document.createElement('div');d.id='prova';d.innerHTML='<div><input id=pq><span class=srdc></span></div><div id=pl>'+srdListaHTML('tok')+'</div>';document.body.append(d);document.querySelector('#pq').value='warcraft';srdFiltra(document.querySelector('#pq'),document.querySelector('#pl'))})()")
    ok('procurar "warcraft" mostra só os do livro',G.evaluate("[...document.querySelectorAll('#pl .srdl')].filter(x=>!x.hidden).length")==84)
    E(G,"document.querySelector('#prova').remove()")
    E(G,"act.srdver({dataset:{id:'ww_illidan_stormrage'}})");W(400)
    t=M2(G);ok('ficha do Illidan abre com ações lendárias',all(x in t for x in('Illidan','Impacto Flamejante','Arrancar a Alma','Forma Demoníaca')),t[:300])
    G.screenshot(path=os.path.join(SAIDA,'warcraft_illidan.png'));E(G,"fechaJanela()")
    # na mesa
    E(G,"act.mptoksrd({dataset:{id:'ww_ragnaros'}})");W(1200)
    t=J(G,"[...MAPA.toks.values()].map(t=>({id:t.id,n:t.nome,d:t.dados,tam:t.tam})).filter(t=>!['tA','tO','tG'].includes(t.id))")
    ok('Ragnaros entra no mapa: Imenso, 296 PV, CA 20',len(t)==1 and t[0]['d']['hp']==296 and t[0]['d']['ca']==20 and t[0]['tam']==4,t and (t[0]['n'],t[0]['tam'],t[0]['d'].get('hp')))
    ok('imune a fogo na mesa',J(G,"danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('%s')),'fogo',20).v"%t[0]['id'])==0)
    # copiar para a Oficina
    E(G,"act.srdcopia({dataset:{id:'ww_murloc_forager'}})");W(500)
    ok('copiar para a Oficina',J(G,"Object.values(CRIACOES).filter(c=>c.nome==='Murloc Coletor'&&!c.fonte&&c.tipo==='mon').length")==1)
    P.evaluate("location.hash='#tomo/criaturas/ww_ragnaros'");W(3000)
    t=P.evaluate("document.body.innerText");ok('está no Tomo, com o selo do livro','Ragnaros' in t and 'Impacto de Magma' in t and 'Warcraft' in t,t[:400])
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
