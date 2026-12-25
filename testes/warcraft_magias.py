"""Magias e habilidades do livro de World of Warcraft (catalogos/warcraft.js, 40-ficha/222) numa mesa simulada. Uso: python testes/warcraft_magias.py"""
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
            E(P,"posicionaArea({x:385,y:315})");W(200);P.evaluate("document.querySelector('[data-a=aoeok]').click()");W(900)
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

    P.set_default_timeout(4000)
    pega=lambda *n:aprende(*n)
    def subclasse(classe,sk,nivel,**extra):
        E(P,"((c,k,n,x)=>{mudaFicha(f=>{Object.assign(f,{classes:[{c,n,sk:k}],...x})})})(%s)"%','.join(json.dumps(x) for x in (classe,sk,nivel,extra)));W(300)
    # ---- nenhuma dá erro ao conjurar
    nomes=J(P,"Object.keys(WARCRAFT.EN)")
    ok('66 magias do livro',len(nomes)==66,len(nomes))
    ok('todas no catálogo, com descrição',J(P,"Object.keys(WARCRAFT.EN).filter(n=>!MAGIAS_DND.porNome[n.toLowerCase()]||!MAGTX[n])")==[],'')
    mudas=[]
    for n in nomes:
        antes=len(errs);aprende(n)
        try: conj(n,['tO'])
        except Exception as erro: mudas.append((n,'janela aberta: '+M2(P)[:120]))
        if len(errs)>antes: mudas.append(n)
        E(P,"fechaJanela();MAPA.aoe=null");E(G,"salvaguardasPedidas().forEach(o=>apagaObjetos(o.id))")
    ok('todas conjuram sem erro',not mudas,mudas);limpaTudo()

    # ---- efeitos
    pega('Correntes de Gelo','Inverno Implacável','Foice Gélida','Nova do Caos','Espinhos Demoníacos','Marca Ígnea','Metamorfose','Horror Psíquico','Maldição da Agonia','Fogo Lunar')
    conj('Correntes de Gelo',['tO']);x=sv('Correntes');ok('Correntes de Gelo: metade do deslocamento',x and x['ef']['vel']==0.5,x)
    conj('Inverno Implacável',['tO']);x=sv('Inverno');ok('Inverno Implacável: quem passa também fica lento',x and x.get('efOk') and x['efOk']['vp']==-6 and x['ef']['vp']==-6,x);limpaTudo()
    conj('Foice Gélida',['tO']);x=sv('Foice');ok('Foice Gélida: −3 m por 1 minuto',x and x['ef']['vp']==-3 and x['ef']['n']==10,x);limpaTudo()
    conj('Nova do Caos',['tO']);x=sv('Nova do Caos');ok('Nova do Caos: dano inteiro mesmo passando, e atordoa',x and x['dano']['metade']==2 and x['cond']==['atordoado'],x);limpaTudo()
    conj('Espinhos Demoníacos');e=ef('tA','Espinhos');ok('Espinhos Demoníacos: +2 na CA e devolve 10',e and e['ca']==2 and e['ret']=='10',e);limpaTudo()
    conj('Metamorfose',(),'Vingança');e=ef('tA','Metamorfose');ok('Metamorfose (Vingança): +2 na CA',e and e['ca']==2,e);limpaTudo()
    conj('Horror Psíquico',['tO']);falha('tO');L=efs(G,'tO');ok('Horror Psíquico: medo por 1 minuto e atordoado só no começo',len(L)==2 and {c for e in L for c in e['cond']}=={'amedrontado','atordoado'},L);limpaTudo()
    conj('Maldição da Agonia',['tO']);falha('tO');e=ef('tO','Maldição da Agonia');ok('Maldição da Agonia: repete e machuca de novo',e and e['rep']['dn']['e']=='1d6',e)
    E(G,"danoNaFalhaRepetida(MAPA.toks.get('tO'),efeitosDoToken(MAPA.toks.get('tO'))[0])");W(500);e=ef('tO','Maldição da Agonia');ok('e o dado cresce',e and e['rep']['dn']['e']=='1d8',e);limpaTudo()
    conj('Marca Ígnea',['tO']);falha('tO');e=ef('tO','Marca Ígnea')
    ok('Marca Ígnea: metade do dano dele em mim',e and J(P,"[marcaIgneaReduz(MAPA.toks.get('tA'),'tO',20),marcaIgneaReduz(MAPA.toks.get('tA'),'tG',20)]")==[10,20],e);limpaTudo()

    # ---- áreas e armadilhas
    pega('Erupção Flamejante','Armadilha Congelante','Armadilha Explosiva','Mão de Gul’dan','Chuva de Estrelas','Consagração')
    conj('Erupção Flamejante');W(3000);z=zona('Erupção Flamejante');ok('Erupção Flamejante: o chão fica difícil e tem fim',z and z.get('dif') and z.get('rest'),z);limpaTudo()
    conj('Armadilha Congelante');W(900);z=zona('Armadilha Congelante');ok('Armadilha Congelante: quem entra faz CON ou fica contido',z and z['tr'][0]['w']==['ent'] and z['tr'][0]['sv']=='con' and z['tr'][0]['cond']==['contido'],z);limpaTudo()
    conj('Armadilha Explosiva');W(900);z=zona('Armadilha Explosiva');ok('Armadilha Explosiva: passar evita o dano',z and z['tr'][0]['dano']['metade'] is False,z);limpaTudo()
    conj('Mão de Gul’dan');W(900);z=zona('Gul’dan');ok('Mão de Gul’dan: fogo e necrótico em quem entra',z and z['tr'][0]['dano']['tipo']=='fogo e necrótico',z);limpaTudo()
    subclasse('druida','',11);conj('Chuva de Estrelas');W(900);z=zona('Chuva de Estrelas');ok('Chuva de Estrelas: dano igual ao nível de druida',z and z['tr'][0]['dano']['expr']=='11',z);limpaTudo()

    # ---- ataques e curas
    ok('número de ataques por círculo',J(P,"[ataquesDaMagia('Golpe Lazúli',1),ataquesDaMagia('Rajada de Estilhaços',5),ataquesDaMagia('Arremessar Glaive',3),ataquesDaMagia('Chama Viva',5),ataquesDaMagia('Bola de Fogo',3)]")==[2,5,4,3,1])
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{lado:'ali',hp:30})");pega('Oração da Recomposição');W(400)
    conj('Oração da Recomposição',['tG']);e=ef('tG','Recomposição');ok('Oração da Recomposição protege o alvo',e and e['rcp']['v']>=5,e)
    E(G,"danoAplica('tG',5,'','teste',false,true)");W(1200);t=[x for x in toks() if x['id']=='tG'][0]
    outro=ef('tA','Recomposição');ok('ao se ferir, ele se cura e a proteção pula',t['d']['hp']>25 and not ef('tG','Recomposição') and outro,(t['d'],outro));limpaTudo()

    # ---- quem vê, reações e golpes
    ok('magia de subclasse só aparece para ela',J(P,"(()=>{const f=fichaAberta(),n=Object.keys(WARCRAFT.SO)[0];const fora=magiaServeNaSubclasse(f,n);return [fora,magiaServeNaSubclasse({...f,classes:[{c:'x',n:3,sk:WARCRAFT.SO[n]}]},n),magiaServeNaSubclasse(f,'Bola de Fogo')]})()")==[False,True,True])
    pega('Escudo Divino','Dilatação Temporal','Prece Guiada')
    E(P,"mudaFicha(f=>{f.slots={};f.pv={atual:30,temp:0,bonus:60}})");r=J(P,"reacoesEmMagiaDoWarcraft(fichaAberta(),calcula(fichaAberta()),10).map(o=>o.n)");ok('reações: Escudo Divino, Dilatação Temporal e Prece Guiada',r==['Escudo Divino','Dilatação Temporal','Prece Guiada'],r)
    E(P,"protegeComEscudoDivino()");W(700);ok('Escudo Divino: imune a tudo',J(G,"danoDepoisDasDefesas(defesasDoToken(MAPA.toks.get('tA')),'fogo',20).v")==0,efs(G,'tA'));limpaTudo()
    pega('Golpe Sanguessuga','Picada da Serpente');E(P,"mudaFicha(f=>{f.pv.atual=10})")
    ok('golpes conjurados no acerto',J(P,"destruicoesNoAcerto(fichaAberta(),calcula(fichaAberta()),{corpo:true},MAPA.toks.get('tA'),[1,2]).map(o=>o.n)")!=[])
    E(P,"golpeDeWarcraftAplica(DESTRUICOES['golpe sanguessuga'],'Golpe Sanguessuga',1,15,MAPA.toks.get('tA'),['tO']);golpeDeWarcraftAplica(DESTRUICOES['picada da serpente'],'Picada da Serpente',1,15,MAPA.toks.get('tA'),['tG'])");W(1200)
    ok('Golpe Sanguessuga cura',pvA()['atual']>10,pvA());e=ef('tG','Picada');ok('Picada da Serpente: envenenado, com novo teste e 2d6',e and 'envenenado' in e['cond'] and e['rep']['dn']['e']=='2d6',e);limpaTudo()

    # ---- armas, talento e botões
    E(P,"mudaFicha(f=>{f.armas=[{nome:'Gélido Lamento',base:'Espada grande',mk:'m_ww_gelida',dado:'2d6',tipo:'cortante',sint:1}]})");r=J(P,"(()=>{const L=[];danosDasArmasWarcraft({ficha:fichaAberta()},o=>L.push(o));return L.map(o=>o.e+' '+o.tp)})()");ok('Gélido Lamento: +2d12 de frio',r==['2d12 frio'],r)
    ok('Punhos da Fúria: 1 vira 2',J(P,"(()=>{const f={...fichaAberta(),tl:[{k:'wg_punhos'}]};return [minimoDaArma(f,{nome:'Adaga'}),minimoDaArma(f,{nome:'Ataque desarmado'}),minimoDaArma(f,{nome:'Espada longa'})]})()")==[2,2,0])
    subclasse('barbaro','ww24_elementos',14);ok('Totem aparece para o caminho dos Elementos',E(P,"temTotens(fichaAberta())"))
    E(P,"marcaAlvos([])");E(P,"pulsaTotem({eu:MAPA.toks.get('tA'),escolha:'prisao'})");W(900);e=ef('tO','Pulso');ok('Totem da Prisão Terrestre: inimigos perto perdem 3 m',e and e['vp']==-3 and ef('tA','Totem'),efs(G,'tO'));limpaTudo()
    E(P,"marcaAlvos(['tO'])");E(P,"sobrecarregaElemento({eu:MAPA.toks.get('tA'),ficha:fichaAberta(),contas:calcula(fichaAberta()),escolha:'lava'},MAPA.toks.get('tO'),'2d4')");W(800);e=ef('tO','Em chamas');ok('Sobrecarga Elemental: a lava deixa em chamas',e and e['per']['e']=='1d4',e);limpaTudo()

    ok('nenhum erro nas páginas',not errs,errs[:4])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
