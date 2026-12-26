"""As últimas magias (mod/ficha/219) numa mesa simulada: efeito, área, criaturas, dreno e contas próprias. Uso: python testes/magias_finais.py"""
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
    M=lambda nome:E(P,"MAGIAS_DND.porNome['%s'].nv"%nome.lower())
    def aprende(*nomes, sis='2024', classe='mago', nivel=20):
        lista=[{'nome':n,'nv':M(n),'cls':classe} for n in nomes]
        E(P,"((l,s,c,n)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{magias:l,sis:s,classes:[{c,n,sk:''}],conc:'',slots:{},dmgX:{},relogios:{},itens:[]});for(const k in f.attr)f.attr[k]=16;f.pv={atual:20,temp:0,bonus:60}})})(%s)"%','.join(json.dumps(x) for x in (lista,sis,classe,nivel)));W(400)
    def conj(nome, alvos=(), escolha=None, circulo=None):
        E(P,"mudaFicha(f=>{f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,mgs:0,mgb:undefined,rai:undefined});fechaJanela();MAPA.aoe=null")
        E(P,"marcaAlvos(%s)"%json.dumps(list(alvos)));W(150)
        E(P,"menuDeConjurar(fichaAberta().magias.findIndex(m=>m.nome===%s))"%json.dumps(nome));W(300)
        if escolha: P.locator('[data-a=magtipo]',has_text=escolha).first.click();W(300)
        if P.locator('[data-a=castja]').count(): P.locator('[data-a=castja]').first.click();W(300)
        bt=P.locator('[data-a=docast][data-k=slot]'+('[data-l="%d"]'%circulo if circulo else ''))
        if bt.count(): bt.first.click();W(700)
        if E(P,"!!MAPA.aoe"):
            # a salvaguarda da área anterior pode abrir atrasada por cima do botão (a Lia também está na área)
            E(P,"posicionaArea({x:385,y:315})");W(200);E(P,"fechaJanela()");P.locator('[data-a=aoeok]').first.click();W(900)
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    ef=lambda t,n:next((x for x in efs(G,t) if n in x.get('n','')),None)
    toks=lambda:J(G,"[...MAPA.toks.values()].map(t=>({id:t.id,n:t.nome,d:t.dados,tam:t.tam}))")
    zona=lambda n:next((z for z in J(G,"zonas().map(o=>o.dados.z)") if n in z.get('n','')),None)
    svs=lambda:J(P,"salvaguardasPedidas().map(x=>x.dados)")
    def sv(n):
        L=[x for x in svs() if n in str(x.get('nome'))]; return L[-1] if L else None
    def limpaTudo():
        E(G,"[...MAPA.toks.values()].filter(t=>!['tA','tO','tG'].includes(t.id)).length&&tokenApagar([...MAPA.toks.keys()].filter(i=>!['tA','tO','tG'].includes(i)));zonas().forEach(o=>apagaObjetos(o.id))")
        for t in('tA','tO','tG'): E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{efs:undefined,cond:[],temp:0%s})"%(t,'' if t=='tA' else ',hp:60'))
        E(P,"mudaFicha(f=>{f.conc=''})");W(700)
    pvA=lambda:J(P,"minhaFicha().pv")

    # ---- efeitos
    aprende('Geada','Lufada','Andar no Vento','Vento Protetor','Ruína Elemental','Acalmar Emoções','Cochilo','Investidura de Vento','Antipatia/Simpatia')
    conj('Geada',['tO']);x=sv('Geada');ok('Geada: CON e desvantagem no próximo ataque',x and x['at']=='con' and x['ef']['aa']==-1 and x['ef']['atk']==1,x)
    conj('Lufada',['tO']);x=sv('Lufada');ok('Lufada: FOR ou empurra 1,5 m',x and x['at']=='for' and x['ef'].get('emp') and x['ef']['mt']==1.5,x)
    conj('Andar no Vento');e=ef('tA','Andar no Vento');ok('Andar no Vento: voo 90 m, resiste a dano físico e não cai',e and e['vv']==90 and e['res']=='físico' and E(P,"imuneCondicao(MAPA.toks.get('tA'),'caido')"),e);limpaTudo()
    conj('Vento Protetor');e=ef('tA','Vento Protetor');z=zona('Vento Protetor');ok('Vento Protetor: surdo, terreno difícil e segue você',e and e['adist'] and 'surdo' in e['cond'] and z and z.get('dif') and z.get('em'),(e,z))
    ok('e atrapalha só armas à distância',J(G,"[{t:'dist'},{t:'cac'},{t:'dist',mag:1}].map(a=>vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA'),null,a).d.includes('Vento'))")==[True,False,False]);limpaTudo()
    conj('Ruína Elemental',['tO'],'fogo');falha('tO');E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{res:'fogo, frio'})");W(400)
    ok('Ruína Elemental: perde só a resistência escolhida',J(G,"['fogo','frio'].map(t=>danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('tO')),t,20).v)")==[20,10],efs(G,'tO'));E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{res:undefined})");limpaTudo()
    conj('Acalmar Emoções',['tO'],'Medo e encanto');x=sv('Acalmar');ok('Acalmar Emoções: CAR, imune a medo e encanto',x and x['at']=='car' and x['ef']['ic']==['enfeiticado','amedrontado'],x);limpaTudo()
    conj('Cochilo',['tG']);e=ef('tG','Cochilo');ok('Cochilo: inconsciente por 10 minutos',e and 'inconsciente' in e['cond'] and e['rest']==100,e);limpaTudo()
    conj('Investidura de Vento');e=ef('tA','Investidura de Vento');ok('Investidura de Vento: voa 18 m e ainda não causa dano',e and e['vv']==18 and e['adist'] and not sv('Investidura'),e)
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,mgs:0});marcaAlvos([])");A_(P,'magiadenovo');W(500)
    if E(P,"!!MAPA.aoe"): E(P,"posicionaArea({x:385,y:315})");W(200);P.locator('[data-a=aoeok]').first.click();W(900)
    x=sv('Investidura');ok('usada de novo: redemoinho com CON, 2d10 e empurrão de 3 m',x and x['at']=='con' and x['dano']['expr']=='2d10' and x['ef'].get('emp') and x['ef']['mt']==3,x);limpaTudo()
    conj('Antipatia/Simpatia',['tO'],'Antipatia');x=sv('Antipatia');ok('Antipatia: SAB ou amedrontado',x and x['at']=='sab' and x['cond']==['amedrontado'],x);limpaTudo()

    # ---- áreas
    aprende('Terra em Erupção','Transmutar Rocha','Muralha de Areia','Muralha Prismática','Inverter a Gravidade','Concha Antivida')
    conj('Terra em Erupção');x=sv('Terra em Erupção');z=zona('Terra em Erupção');ok('Terra em Erupção: DES 3d12',x and x['at']=='des' and x['dano']['expr']=='3d12',x)
    W(3500);z=zona('Terra em Erupção');ok('e o terreno difícil fica no mapa',z and z.get('dif'),z);limpaTudo()
    conj('Transmutar Rocha');W(900);x=sv('Transmutar');z=zona('Transmutar');ok('Transmutar Rocha: FOR ou contido, terreno difícil',z and z.get('dif') and z['tr'][0]['sv']=='for' and z['tr'][0]['cond']==['contido'],(x,z));limpaTudo()
    conj('Muralha de Areia');W(900);z=zona('Muralha de Areia');ok('Muralha de Areia: cega quem está dentro',z and z['tr'][0]['cond']==['cego'] and z.get('dif'),z);limpaTudo()
    conj('Muralha Prismática');z=zona('Muralha Prismática');ok('Muralha Prismática: sete camadas, cinco com 12d6',z and len(z['tr'])==7 and [c['dano']['expr'] for c in z['tr'] if c.get('dano')]==['12d6']*5,z);limpaTudo()
    conj('Inverter a Gravidade');x=sv('Inverter');ok('Inverter a Gravidade: DES na área',x and x['at']=='des' and x['ef'].get('vel0') and zona('Inverter'),x);limpaTudo()

    # ---- criaturas
    aprende('Dança Macabra','Criar Mortos-Vivos','Encontrar Montaria Maior','Servo Minúsculo','Invocar Demônio Maior','Inseto Gigante','Familiar de Batalha','Montaria Fantasma','Invocar Demônios Menores')
    def cria(nome,escolha=None,circulo=None,espirito=None):
        conj(nome,(),None,circulo);W(500)
        b_=P.locator('[data-a=criaturamagia]',has_text=escolha) if escolha else None
        if b_ and b_.count(): b_.first.click()
        if espirito: P.locator('[data-a=invforma]',has_text=espirito).first.click()
        W(2500);return [t for t in toks() if t['id'] not in('tA','tO','tG')]
    t=cria('Dança Macabra','Esqueletos',6);ok('Dança Macabra no 6º: sete esqueletos com +3',len(t)==7 and t[0]['d']['mon']['ac'][0]['dano'].endswith('+3') and t[0]['d']['invMag']=='Dança Macabra',[x['n'] for x in t])
    E(P,"mudaFicha(f=>{f.conc=''})");W(6000);ok('e somem quando a concentração acaba',len(toks())==3,[x['n'] for x in toks()]);limpaTudo()
    t=cria('Criar Mortos-Vivos','Lívidos',8);ok('Criar Mortos-Vivos no 8º: dois Lívidos',len(t)==2 and 'Lívido' in t[0]['n'],[x['n'] for x in t]);limpaTudo()
    t=cria('Encontrar Montaria Maior','Pégaso');ok('Montaria Maior: um pégaso com INT 6 ou mais',len(t)==1 and 'Pégaso' in t[0]['n'] and t[0]['d']['mon']['at']['int']>=6,t);limpaTudo()
    t=cria('Servo Minúsculo',None,4);ok('Servo Minúsculo no 4º: três, CA 15 e 10 PV',len(t)==3 and t[0]['d']['ca']==15 and t[0]['d']['hp']==10,[x['n'] for x in t]);limpaTudo()
    t=cria('Montaria Fantasma');ok('Montaria Fantasma: 30 m e some com qualquer dano',len(t)==1 and t[0]['d']['mon']['desl']=='30 m' and t[0]['d']['hp']==1,t);limpaTudo()
    conj('Invocar Demônio Maior');W(500);tx=M2(P);ok('Demônio Maior no 4º: só até ND 5',('Quasit' in tx or 'Dretch' in tx) and 'Vrock' not in tx and 'Ferrugem' not in tx,tx);limpaTudo()
    t=cria('Invocar Demônios Menores','Dretch');ok('Demônios Menores: hostis',len(t) in(2,4,8) and all(x['d'].get('lado')=='ini' for x in t),[x['n'] for x in t]);limpaTudo()
    t=cria('Inseto Gigante',espirito='Aranha',circulo=5);ok('Inseto Gigante (2024) no 5º: CA 16, 40 PV',len(t)==1 and t[0]['d']['ca']==16 and t[0]['d']['hp']==40 and len(t[0]['d']['mon']['ac'])==2,t);limpaTudo()
    t=cria('Familiar de Batalha',espirito='Bruto');W(4500);ok('Familiar de Batalha: CA 15, 30 PV e fica sem concentração',len(toks())==4 and t[0]['d']['ca']==15 and t[0]['d']['hp']==30,[x['n'] for x in toks()]);limpaTudo()
    aprende('Inseto Gigante',sis='2014');t=cria('Inseto Gigante','3 aranhas');ok('Inseto Gigante (2014): três aranhas gigantes',len(t)==3,[x['n'] for x in t]);limpaTudo()

    # ---- contas próprias
    aprende('Palavra de Poder: Fortalecer','Curar em Massa','Inundação de Energia Negativa','Parar o Tempo','Bom Fruto','Remover Maldição','Lábia','Golpe do Vento de Aço','Enervação','Toque Vampírico','Mão Arcana','Bordão Místico','Guardião da Natureza')
    conj('Palavra de Poder: Fortalecer',['tO','tG']);W(600);ok('Palavra Fortalecer: 60 temporários para cada um dos dois',J(G,"['tO','tG'].map(i=>MAPA.toks.get(i).dados.temp)")==[60,60]);limpaTudo()
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:5,cond:['cego']});salvaDadosDoToken(MAPA.toks.get('tG'),{hp:30})");W(500);conj('Curar em Massa',['tO','tG']);W(900)
    ok('Curar em Massa: enche os PV e tira cego',J(G,"['tO','tG'].map(i=>MAPA.toks.get(i).dados.hp)")==[60,60] and not J(G,"MAPA.toks.get('tO').dados.cond"),J(G,"MAPA.toks.get('tO').dados"));limpaTudo()
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{mon:{...monstroVazio(),tipoM:'Morto-vivo',pv:'60'}})");W(400);conj('Inundação de Energia Negativa',['tG']);W(700);ok('Inundação: morto-vivo ganha temporários em vez de sofrer',J(G,"MAPA.toks.get('tG').dados.temp")>=2 and J(G,"MAPA.toks.get('tG').dados.hp")==60);E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{mon:undefined})");limpaTudo()
    conj('Bom Fruto');i=J(P,"fichaAberta().itens");ok('Bom Fruto: dez no inventário',len(i)==1 and i[0]['q']==10,i);A_(P,'itusar',v='0');ok('cada um cura 1 PV',pvA()['atual']==21 and J(P,"fichaAberta().itens")[0]['q']==9,pvA());E(P,'mudaFicha(f=>{f.pv.atual=20})')
    E(G,"poeEfeito(MAPA.toks.get('tO'),[],'Rogar Maldição',{src:'tG',tn:'for',n:10})");W(500);conj('Remover Maldição',['tO']);W(800);ok('Remover Maldição tira Rogar Maldição',not ef('tO','Rogar'),efs(G,'tO'));limpaTudo()
    conj('Lábia');ok('Lábia: Persuasão com no mínimo 15 no dado',J(P,"pisoDaPericia(fichaAberta(),'pers')")=={'min':15} and J(P,"pisoDaPericia(fichaAberta(),'atle')")=={});limpaTudo()
    conj('Enervação',['tO']);x=sv('Enervação');ok('Enervação: DES 4d8, metade se passar',x and x['at']=='des' and x['dano']['expr']=='4d8' and x['dano']['metade'],x)
    E(G,"aplicaDanoDe('tA','tO',21,'necrótico','Enervação')");W(1500);ok('e quem conjurou recupera metade do dano',pvA()['atual']==30,pvA())
    E(P,"mudaFicha(f=>{f.pv.atual=20})");E(G,"aplicaDanoDe('tA','tO',9,'fogo','Bola de Fogo')");W(1200);ok('outra magia não cura',pvA()['atual']==20,pvA());limpaTudo()
    conj('Mão Arcana',['tO'],'Agarradora');x=sv('Mão Arcana');ok('Mão Agarradora: DES ou agarrado, sem dano',x and x['at']=='des' and x['cond']==['agarrado'] and not x['dano'],x)
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined,mgs:0});marcaAlvos(['tO'])");A_(P,'magiadenovo');W(300);tx=M2(P);P.locator('[data-a=denovoqual]',has_text='Vigorosa').click();W(900)
    x=sv('Mão Arcana');ok('Mão Arcana de novo: pergunta e empurra',"Punho Cerrado" in tx and x and x['at']=='for' and x['ef'].get('emp'),(tx[:80],x));limpaTudo()
    conj('Golpe do Vento de Aço',['tO']);ok('Golpe do Vento de Aço: cinco ataques',J(P,"economiaDe(MAPA.toks.get('tA')).rai")['q']==4);limpaTudo()
    E(P,"mudaFicha(f=>{f.armas=[{nome:'Bordão',dado:'1d6',tipo:'concussão',flag:'',attr:'auto'}];f.attr.for=8;f.attr.int=18})");conj('Bordão Místico');c=J(P,"contaDoAtaque(fichaAberta(),fichaAberta().armas[0],calcula(fichaAberta()))");ok('Bordão Místico no 20º: 2d6 com INT',c['a']=='int' and c['dmg'].startswith('2d6'),c)
    W(2500);e=ef('tA','Bordão');ok('e dura 1 minuto no token',e and e['rest']==10,e);E(G,"efeitosPassamTempo(1)");W(4500);ok('acaba sozinho',not J(P,"!!fichaAberta().dmgX.bordao"));limpaTudo()
    conj('Guardião da Natureza',(),'Árvore Grandiosa');ok('Árvore Grandiosa: 10 PV temporários e vantagem em CON',pvA()['temp']==10 and (ef('tA','Guardião') or {}).get('tps')=='con',(pvA(),efs(G,'tA')))
    limpaTudo()
    # ---- pergaminhos e itens (mod/ficha/220)
    def itens(*lista): E(P,"mudaFicha(f=>{f.itens=%s;f.conc='';f.slots={}});gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,mgs:0,rai:undefined})"%json.dumps(list(lista)));W(300)
    perg={'k':'m_perg3','n':'Pergaminho de Magia (3º)','q':2,'kg':0,'max':0,'cg':0};html=lambda:E(P,"fichaAberta().itens.map((x,i)=>itemLinhaHTML(fichaAberta(),x,i)).join('')")
    aprende();E(P,"mudaFicha(f=>{f.classes=[{c:'mago',n:5,sk:''}]})");itens(perg);ok('pergaminho em branco pede a magia','data-a="peresc"' in html())
    A_(P,'peresc',v='0');op=P.locator('#per-m').inner_text();ok('a lista traz só magias de 3º','Bola de Fogo' in op and 'Mísseis Mágicos' not in op);P.locator('#per-m').select_option('Bola de Fogo');P.locator('[data-a=perguarda]').click();W(400)
    i=J(P,"fichaAberta().itens");ok('escreve num só da pilha',[(x['q'],x.get('magia')) for x in i]==[(1,None),(1,'Bola de Fogo')],i)
    E(P,"marcaAlvos(['tO'])");A_(P,'perler',v='1');W(500)
    if E(P,"!!MAPA.aoe"): E(P,"posicionaArea({x:385,y:315})");W(200);P.locator('[data-a=aoeok]').first.click();W(900)
    x=sv('Bola de Fogo');ok('ler conjura com a CD do pergaminho, sem gastar espaço',x and x['cd']==15 and x['dano']['expr']=='8d6' and J(P,"fichaAberta().slots")=={},x)
    i=J(P,"fichaAberta().itens");ok('e gasta só aquele pergaminho',len(i)==1 and not i[0].get('magia'),i)
    n=J(P,"fichaAberta().magias.length");itens({**perg,'q':1,'magia':'Curar Ferimentos'});A_(P,'perler',v='0');ok('magia fora da sua lista não é lida',len(J(P,"fichaAberta().itens"))==1 and J(P,"fichaAberta().magias.length")==n)
    itens({**perg,'n':'Pergaminho de Magia (9º)','q':1,'magia':'Desejo'});E(P,"window.__s=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{a[0]=1;return a}");A_(P,'perler',v='0');E(P,"crypto.getRandomValues=window.__s");W(300);ok('círculo alto demais: falhar no teste gasta o pergaminho sem conjurar',J(P,"fichaAberta().itens")==[] and not J(P,"fichaAberta().magias.some(m=>m.nome==='Desejo')"))
    A_(P,'longo');W(400);ok('descanso longo limpa a magia lida',not J(P,"fichaAberta().magias.some(m=>m.tag==='Pergaminho')"))
    itens({'k':'m_bastao_absorcao','n':'Bastão da Absorção','q':1,'sint':True,'kg':0,'max':0,'cg':0});A_(P,'absorve',v='0',n='3');W(400);E(P,"mudaFicha(f=>{f.slots={2:1}})");ok('Bastão da Absorção guarda 3',J(P,"fichaAberta().itens[0].guarda")==3 and 'Recuperar espaço (3)' in html());A_(P,'absorveusa',v='0',n='2');ok('e devolve um espaço de 2º',J(P,"fichaAberta().itens[0].guarda")==1 and J(P,"+fichaAberta().slots[2]")==0)
    itens({'k':'m_broche_escudo','n':'Broche Escudo','q':1,'sint':True,'eq':True,'kg':0,'max':0,'cg':0});W(900);ok('Broche Escudo: Mísseis Mágicos não atingem',J(P,"semQuemIgnoraMisseis(['tA','tO'])")==['tO'])
    aprende('Parar o Tempo')
    conj('Parar o Tempo');ok('Parar o Tempo não dá erro',True)
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
