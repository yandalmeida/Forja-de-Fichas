"""Auras dos monstros na virada do turno e criaturas engolidas (mod/mesa/162). Uso: python testes/auras_dos_monstros.py"""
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
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
    nomes=lambda i,g:[a['n'] for a in tok(i)['d']['mon'][g]]

    x=J(G,"(()=>{const S=SRDMON.concat(MONSTROS_WARCRAFT);return S.flatMap(m=>m.tr.map(t=>[m.nome+'/'+t.n,leAura(t)])).filter(x=>x[1]).map(([n,a])=>[n,a.quando,a.r,a.quem,!!a.imune])})()")
    d=dict((a[0],a[1:]) for a in x)
    ok('auras lidas do bestiário',len(d)>=19 and 'Emissário do Vazio/Presença Ameaçadora' in d and d['Balor/Aura de Fogo']==['fimDoMonstro',1.5,'todos',False] and d['Senhor do Abismo/Aura de Medo']==['ini',6,'inimigos',True] and d['Lívido/Fedor'][0]=='ini' and d['Comandante Springvale/Aura de Profanação'][0]=='fim',d)
    ok('traço que não é aura fica de fora',not any('Conciliábulo' in n or 'Sentir' in n or 'Vinculado' in n for n in d))

    def poe(id_,x=None,y=None):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(900)
        i=next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))
        if x is not None: E(G,"(t=>{t.x=%d;t.y=%d;desenhaMapaTokens();gravaColunasDoToken(t.id,{x:t.x,y:t.y})})(MAPA.toks.get('%s'))"%(x,y,i));W(400)
        return i
    def turno(tk,momento):
        E(G,"(async()=>{aurasJaFeitas.clear();const e=entradaDoToken(MAPA.toks.get('%s'))||{id:'ie-x',dados:{tok:'%s'}};await aurasNoTurno(e,'%s');await engolidosNoTurno(e,'%s')})()"%(tk,tk,momento,momento));W(1200)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{hp:60});salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60})");W(300)
    # Balor ao lado do goblin (735,315): fogo em quem está a até 1,5 m, no fim do turno dele
    r=poe('ww_ragnaros',945,315);E(G,"gravaObjeto({id:'ie-r',tipo:'ie',dono:'gm',dados:{n:'Ragnaros',v:2,d:0,tok:'%s'}})"%r);W(500)
    turno(r,'fim');ok('Aura de Fogo do Ragnaros fere quem está perto e o põe em chamas com 1d12',tok('tG')['d']['hp']<60 and any(e['n']=='Em chamas' and e['per']['e']=='1d12' for e in efs('tG')),(tok('tG')['d']['hp'],efs('tG')))
    ok('quem está longe não sofre',tok('tO')['d']['hp']==60 and not efs('tO'))
    hp=tok('tG')['d']['hp'];E(G,"aurasNoTurno(entradaDoToken(MAPA.toks.get('%s')),'fim')"%r);W(700);ok('não fere duas vezes no mesmo turno',tok('tG')['d']['hp']==hp)
    ok('o círculo da aura aparece no mapa',J(G,"aurasDoToken(MAPA.toks.get('%s')).map(a=>[a.n,a.r])"%r)==[['Aura de Fogo',3]])
    E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{hp:0});salvaDadosDoToken(MAPA.toks.get('tG'),{efs:undefined,hp:60})"%r);W(500);turno(r,'fim');ok('morto não tem aura',tok('tG')['d']['hp']==60)
    # Senhor do Abismo: só inimigos, com salvaguarda e imunidade para quem passa
    s1=poe('ww_pit_lord',385,525);J(G,"1")
    turno('tA','ini');sv=J(G,"salvaguardasPedidas().map(o=>({id:o.id,...o.dados}))");x=[v for v in sv if v['nome']=='Aura de Medo'];ok('Aura de Medo pede SAB 21 a quem começa o turno ali',len(x)==1 and x[0]['alvos']==['tA'] and x[0]['cd']==21 and x[0]['cond']==['amedrontado'],sv)
    turno('tO','ini');ok('aliado do monstro não é afetado',len([v for v in J(G,"salvaguardasPedidas().map(o=>o.dados)") if v['nome']=='Aura de Medo'])==1)
    E(G,"pedeCondicoes(['tA'],[],'Aura de Medo: imune',{src:'%s',livre:1})"%s1);W(800);E(G,"salvaguardasPedidas().forEach(o=>apagaObjetos(o.id))");W(400);turno('tA','ini');ok('quem já passou fica imune',J(G,"salvaguardasPedidas().length")==0,J(G,"efeitosDoToken(MAPA.toks.get('tA'))"))

    # o resultado entra sozinho: quem falha fica com medo, quem passa fica imune
    E(G,"novoToken({dono:'gm',nome:'Guarda',tam:1,x:385,y:455,dados:{hp:30,max:30,ca:12,lado:'ali',cond:[],mon:{...monstroVazio(),nome:'Guarda',at:{...monstroVazio().at,sab:24}}}})");W(700);E(G,"window.tB=[...MAPA.toks.values()].find(t=>t.nome==='Guarda').id")
    b2=E(G,"window.tB")
    for dado,rotulo in((0,'falha'),(4294967294,'passa')):
        E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{cond:[],efs:undefined})"%b2);W(300)
        # o app do mestre rola sozinho pelos bonecos dele
        E(G,"window.__s=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a.fill(%d);return a}"%dado);turno(b2,'ini');E(G,"act.svrola&&salvaguardasPedidas().filter(s=>!respostasDaSalvaguarda(s.id).length).forEach(s=>act.svrola({dataset:{v:s.id,t:'%s'}}))"%b2);W(600);E(G,"crypto.getRandomValues=window.__s")
        W(2200);e=efs(b2);c=tok(b2)['d'].get('cond') or []
        ok('quem '+rotulo+' na aura: o resultado entra sozinho',('amedrontado' in c) if not dado else any(x['n']=='Aura de Medo: imune' for x in e),(c,e,J(G,"salvaguardasPedidas().map(o=>[o.id,o.dados.nome])")))

    # ---- engolir
    x=J(G,"SRDMON.flatMap(m=>['ac','bo'].flatMap(g=>m[g]).map(a=>[m.nome,leEngolir(a)])).filter(x=>x[1])");e=dict(x);ok('cinco monstros engolem',sorted(e)==['Behir','Kraken','Remorhaz','Tarrasque','Verme Púrpura'],sorted(e))
    ok('dois danos do Remorhaz, e o do Kraken sai no turno do engolido',e['Remorhaz']['eng']['d']==[['3d6','Ácido'],['3d6','Fogo']] and e['Kraken']['eng']['de']=='alvo' and e['Tarrasque']['eng']['lim']==60,(e['Remorhaz'],e['Kraken']))
    v=poe('srd_purple_worm',1200,700);E(G,"gravaObjeto({id:'ie-v',tipo:'ie',dono:'gm',dados:{n:'Verme',v:1,d:0,tok:'%s'}})"%v)
    E(G,"pedeCondicoes(['tG'],['agarrado'],'Mordida',{src:'%s',livre:1,esc:19})"%v);W(500)
    E(G,"(c=>pedeCondicoes(['tG'],c.cond,'Engolir',c.ef))(condicoesNaSalvaguarda(MAPA.toks.get('%s').dados.mon.bo.find(a=>a.n.startsWith('Engolir')),'%s'))"%(v,v));W(900)
    c=sorted(tok('tG')['d']['cond']);ok('engolido: cego e contido, e o agarrão acaba',c==['cego','contido'],c)
    E(G,"(t=>{t.x=905;t.y=560;gravaMovimento(t)})(MAPA.toks.get('%s'))"%v);W(700);r=J(G,"['tG','%s'].map(i=>[MAPA.toks.get(i).x,MAPA.toks.get(i).y])"%v);ok('o engolido anda junto com o monstro',r[0]==r[1]==[905,560],r)
    hp=tok('tG')['d']['hp'];turno(v,'ini');ok('sofre ácido no começo do turno do verme',tok('tG')['d']['hp']<hp,tok('tG')['d']['hp'])
    E(G,"aplicaDanoDe('tG','%s',40,'Cortante','Espada')"%v);W(700);ok('o dano de dentro é contado',tok(v)['d'].get('engD',{}).get('v')==40,tok(v)['d'].get('engD'))
    E(G,"window.__s=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a.fill(0);return a}");turno(v,'fim');E(G,"crypto.getRandomValues=window.__s");c=tok('tG')['d'].get('cond');ok('passou de 30 e falhou em CON: solta o goblin, Caído',c==['caido'] and not efs('tG'),(c,efs('tG')))
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{cond:[]});(c=>pedeCondicoes(['tG'],c.cond,'Engolir',c.ef))(condicoesNaSalvaguarda(MAPA.toks.get('%s').dados.mon.bo.find(a=>a.n.startsWith('Engolir')),'%s'))"%(v,v));W(700)
    E(G,"danoAplica('%s',9999,'','teste')"%v);W(900);ok('se o monstro morre, quem estava dentro sai',tok('tG')['d'].get('cond')==['caido'],tok('tG')['d'])
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
