"""Habilidades de subclasse que tinham ficado à mão (40-ficha/221), numa mesa simulada. Uso: python testes/sobras_de_classe.py"""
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
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5}]; f['sis']='2014'; f['tl']=[]; f['itens']=[]; f['defM']=[]
    f['slots']={}; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tB','Bento',315,385,dados={'hp':10,'max':40,'ca':12,'cond':[],'lado':'ali'}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 4 tokens nos dois',E(G,'MAPA.toks.size')==4 and E(P,'MAPA.toks.size')==4)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))

    J = lambda x: json.loads(E(P, 'JSON.stringify(' + x + ')'))
    def ficha(classes, especie='humano', sis='2014', **extra):
        """troca a ficha da jogadora: classes, espécie, atributos fixos (+3 em tudo), recursos cheios e a economia do turno zerada"""
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,conc:'',magias:[],armas:[],sit:{}},x);
          for(const k in f.attr)f.attr[k]=16;delete f.conto;f.pv={atual:calcula(f).pv,temp:0}});
          gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0});fechaJanela();MAPA.alvos.clear()})(%s)"""
          % ','.join(json.dumps(v) for v in (classes, especie, sis, extra)))
        E(G, "['tA','tO','tG','tB'].forEach(i=>salvaDadosDoToken(MAPA.toks.get(i),{efs:undefined,cond:[],temp:0,...(i==='tB'?{hp:10}:i==='tA'?{}:{hp:60})}))"); W(500)
    um = lambda c, n, sk: [{'c': c, 'n': n, 'sk': sk}]
    def usa(acao, alvos=(), q=0):
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',%d)})()" % (json.dumps(list(alvos)), acao, q)); W(700)
    svs = lambda: J("salvaguardasPedidas().map(x=>x.dados)")
    def sv(nome):
        L = [x for x in svs() if nome in str(x.get('nome') or x.get('n'))]
        return L[-1] if L else None
    efs = lambda t: E(P, f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    ef = lambda t, n: next((x for x in efs(t) if n in x.get('n', '')), None)
    hp = lambda t: E(P, f"(infoDoToken(MAPA.toks.get('{t}')).pv||[0])[0]")
    temp = lambda: E(P, "+fichaAberta().pv.temp||0")
    danos = lambda: {d['id']: d for d in J("danosExtras(fichaAberta(),calcula(fichaAberta()))")}
    botoes = lambda: E(P, "(()=>{const f=fichaAberta();return recursosHTML(f,calcula(f))+acoesDosLivrosHTML(f)})()")

    def usa_com(acao, escolha, alvos=()):
        """como usa(), já com a resposta da pergunta (ritual, maldição normal ou amplificada, bomba...)"""
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));usaAcaoDoLivro('%s',0,'%s')})()" % (json.dumps(list(alvos)), acao, escolha)); W(700)
    conta = lambda x: J('calcula(fichaAberta()).' + x)
    liga = lambda i: (E(P, "act.dxtog({dataset:{v:'%s'}})" % i), W(500))
    res = lambda i: E(P, "+((fichaAberta().res||{})['%s'])||0" % i)
    vez = lambda: E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0})")
    ww = lambda c, n, sk, **x: ficha(um(c, n, 'ww24_' + sk), sis='2024', **x)
    F_ = {'dmgX': {'furia': True}}

    zona=lambda n:next((z for z in J("[...OBJETOS_DA_MESA.m.values()].filter(o=>o.dados&&o.dados.z).map(o=>o.dados.z)") if n==z.get('n')),None)
    ultima=lambda:E(P,"(historicoDeRolagens[0]||{}).l||''")
    def poe():
        E(P,"posicionaArea({x:385,y:315})");W(200);P.locator('[data-a=aoeok]').first.click();W(900)
    espada=[{'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','props':['versátil']}]
    arco=[{'nome':'Arco longo','base':'Arco longo','dado':'1d8','tipo':'perfurante','flag':'r','attr':'auto'}]

    # ---- Bardo
    ficha(um('bardo',14,'xge_glamour'),sis='2024');usa_com('mantomaj','Parar',['tO']);x=sv('Comando');ok('Manto da Majestade: Comando com SAB e gasta o uso',x and x['at']=='sab' and x['cond']==['incapacitado'] and res('sub_bardo_xge_glamour_1')==1 and ef('tA','Manto da Majestade'),x)
    ok('e concentra',E(P,"fichaAberta().conc")=='Manto da Majestade');vez();usa_com('mantomaj','Cair',['tO']);x=sv('Comando: Cair');ok('de novo sem gastar outro uso',x and res('sub_bardo_xge_glamour_1')==1,x)
    ficha(um('bardo',14,'tce_criacao'),sis='2024');usa_com('mote','5',['tO']);A_(P,'moteusa',v='ataque');W(700);x=sv('Mote');ok('Mote no ataque: CON ou o valor do dado em trovejante',x and x['at']=='con' and x['dano']['expr']=='5' and x['dano']['tipo']=='trovejante',x)
    usa_com('mote','5',['tB']);A_(P,'moteusa',v='salvaguarda');W(900);ok('Mote na salvaguarda: dado + CAR em PV temporários',E(G,"MAPA.toks.get('tB').dados.temp")==8,E(G,"MAPA.toks.get('tB').dados.temp"))
    ficha(um('bardo',14,'danca'),sis='2024');E(G,"MAPA.toks.get('tB')");ok('Evasão Coordenada vale para o aliado colado que faz a mesma salvaguarda',J("[['tA','tB'],['tB']].map(L=>evasaoCoordenada(MAPA.toks.get('tB'),{dados:{alvos:L}}))")==[True,False])
    ficha(um('bardo',6,'tdr_tragedia'),sis='2024');usa('arrogancia',['tO']);ok('Conto da Arrogância: crítico com 18, só com arma',J("[criticoContra(MAPA.toks.get('tO'),20,false),criticoContra(MAPA.toks.get('tO'),20,true)]")==[18,20],efs('tO'))

    # ---- Guerreiro, ladino, monge, paladino e patrulheiro
    for classe,n,sk,acao,arma,nome in (('guerreiro',15,'xge_samurai','golperapido',espada,'Golpe Rápido'),('guerreiro',18,'xge_cavaleiro','defvigilante',espada,'Defensor Vigilante'),('guerreiro',7,'xge_arqueiro','tirocurvado',arco,'Tiro Curvado'),('monge',17,'phb14_sombra','oportuno',espada,'Oportunista'),('patrulheiro',15,'xge_exterminador','contraexter',espada,'Contra-ataque do Exterminador')):
        ficha(um(classe,n,sk),armas=arma);usa_com(acao,'0',['tO']);ok(nome+': ataca com a arma no alvo marcado',nome in ultima(),ultima())
    ficha(um('paladino',15,'vinganca'),sis='2024',armas=espada);usa_com('almaving','0',['tO']);ok('Alma da Vingança: só contra o alvo do Voto','Voto' in P.locator('#toast').inner_text()+P.locator('#sesAv').inner_text())
    ficha(um('paladino',15,'vinganca'),sis='2024',armas=espada,dmgX={'votoini':True});usa_com('almaving','0',['tO']);ok('com o Voto ligado, ataca','Alma da Vingança' in ultima(),ultima())
    ficha(um('patrulheiro',7,'xge_exterminador'));usa('defsobre');ok('Defesa Sobrenatural rola 1d6','Defesa Sobrenatural' in ultima(),ultima())
    ficha(um('ladino',17,'trapaceiro'));usa('ladraomag',['tO']);x=sv('Ladrão');ok('Ladrão de Magias: INT de quem conjurou',x and x['at']=='int',x);vez();usa('ladraomag',['tO']);ok('uma vez por descanso longo',res('up_ladraomag')==1)
    ficha(um('paladino',10,'xge_conquista'));E(G,"poeEfeito(MAPA.toks.get('tO'),['amedrontado'],'Medo',{src:'tA',n:5});poeEfeito(MAPA.toks.get('tG'),['amedrontado'],'Medo',{src:'tA',n:5})");W(600)
    ok('Aura da Conquista: quem tem medo e está perto não anda; longe, anda',J("['tO','tG'].map(i=>deslocamentoDe(MAPA.toks.get(i)).v>0)")==[False,True],J("deslocamentoDe(MAPA.toks.get('tO'))"))
    for _ in range(30):
        if E(G,"!!presoNaConquista(MAPA.toks.get('tO'))"): break  # a ficha dela leva um tempo até chegar ao mestre
        W(500)
    E(G,"auraDaConquistaFere(MAPA.toks.get('tO'),'ini')");W(700);ok('e sofre metade do nível em psíquico no começo do turno',hp('tO')==55,hp('tO'))

    # ---- Bárbaro
    ficha(um('barbaro',10,'arvore'),sis='2024',armas=espada);ok('Raízes Golpeadoras: +3 m na sua vez',J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0]).n")==4.5,J("alcanceDoGolpe(fichaAberta(),fichaAberta().armas[0])"))
    ficha(um('barbaro',14,'xge_fanatico'),dmgX={'furia':True});E(P,"mudaFicha(f=>{f.pv.atual=0})");W(500);ok('Fúria Além da Morte: 0 PV em fúria não derruba',not E(P,"infoDoToken(MAPA.toks.get('tA')).cond.includes('inconsciente')"));E(P,"mudaFicha(f=>{f.dmgX={}})");W(500);ok('acabou a fúria, cai',E(P,"infoDoToken(MAPA.toks.get('tA')).cond.includes('inconsciente')"))
    ficha(um('barbaro',9,'na_elemental'),dmgX={'furia':True},elemFuria='agua');d=danos();ok('Fúria Elemental: 1d8 no 9º, uma vez só',d.get('elemfuria',{}).get('e')=='1d8' and 'furiaelem' not in d)

    # ---- Druida e espadachim: áreas
    ficha(um('druida',14,'tce_esporos'),dmgX={'simbiose':True});usa('esporosesp');poe();z=zona('Esporos Espalhados');ok('Esporos Espalhados: cubo que pede CON, 2d10',z and z['tr'][0]['sv']=='con' and z['tr'][0]['dano']['expr']=='2d10' and z['rest']==10,z)
    ficha(um('espadachim',18,'ee2_ceifeiro'));usa('circabsor');poe() if E(P,"!!MAPA.aoe") else None;z=zona('Círculo de Absorção');ok('Círculo de Absorção: segue você, 4d8 com metade',z and z.get('em') and z['tr'][0]['dano']['expr']=='4d8',z)

    # ---- Feiticeiro, clérigo e mago
    ficha(um('feiticeiro',14,'mecanica'),sis='2024');usa('transe');ok('Transe da Ordem: d20 vale no mínimo 10 e ninguém tem vantagem',E(P,"minimoDoTranse()")==10 and E(G,"minimoDoTranse()")==0 and E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['cego']}),vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).v.length")==0,efs('tA'))
    ficha(um('clerigo',17,'luz'),sis='2024');usa('coroaluz',['tO']);ok('Coroa de Luz: desvantagem contra magia radiante, não contra frio',J("['radiante','frio'].map(tipo=>coroaAtrapalha(MAPA.toks.get('tO'),{mg:1,nome:'x',dano:{tipo}}))")==[True,False],efs('tO'))
    ficha(um('mago',14,'phb14_transmutacao'));usa_com('mestretrans','panaceia',['tB']);W(500);ok('Mestre Transmutador: Panaceia devolve todos os PV',hp('tB')==40,hp('tB'))
    ficha(um('mago',10,'tdr_sangue'),sis='2024');usa_com('explosang','3');x=J("fichaAberta().pv.atual");ok('Explosão Sanguínea: sofre o círculo e rola de novo INT dados',J("magiaPotencializada(fichaAberta())")=={'rr':3} and x==J("calcula(fichaAberta()).pv")-3,x)
    ficha(um('mago',6,'phb14_necromancia'));a=J("(()=>{const s=servosMortosVivos(fichaAberta()),m=s.ajusta(SRDMON.find(m=>m.id==='srd_zombie'));return [s.extra,m.pv,m.ac[0].dano]})()");ok('Servos Mortos-Vivos: um a mais, +nível em PV e +proficiência no dano',a==[1,21,'1d8+1+3'],a)
    ficha(um('mago',6,'tce_escribas'));usa('mentemanif');W(900);ok('Mente Manifesta aparece no mapa',E(P,"[...MAPA.toks.values()].some(t=>(t.dados||{}).menteDe==='tA')"))
    ok('todo botão novo aparece só para quem tem a habilidade',not any('data-v="%s"'%i in botoes() for i in('mantomaj','mote','oportuno','transe')))
    ok('nenhum erro nas páginas',not errs,errs[:4]);b.close()
print(f'\n{F[0]} ok, {F[1]} falhas');sys.exit(1 if F[1] else 0)
