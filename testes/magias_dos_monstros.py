"""Magias lançadas por monstros: lista de Conjuração e ações que dizem "lança X" (mod/mesa/163). Uso: python testes/magias_dos_monstros.py"""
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
    J=lambda g,x:json.loads(E(g,'JSON.stringify('+x+')') or 'null')
    tok=lambda i:J(G,"(t=>t&&({d:t.dados,tam:t.tam}))(MAPA.toks.get('%s'))"%i)
    efs=lambda i:J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%i)
    def poe(id_):
        antes=set(J(G,"[...MAPA.toks.keys()]"));E(G,"act.mptoksrd({dataset:{id:'%s'}})"%id_);W(1000)
        return next(iter(set(J(G,"[...MAPA.toks.keys()]"))-antes))

    # ---- leitura do texto das ações ----
    todas=J(G,"""(()=>{const r={};for(const m of monstrosDoLivro())for(const g of ['ac','bo','re','le'])for(const a of m[g]||[]){const x=magiasDaAcao(m,a);if(x)r[m.nome+'/'+a.n.replace(/ \\(.*/,'')]=[x.cd,x.ak,x.vezes,x.L.map(l=>l.n+':'+l.lv+(l.emSi?'*':''))]}return r})()""")
    ok('mais de 40 ações de lançar magia viram botão',len(todas)>40,len(todas))
    ok('Diabo do Fosso: Bola de Fogo de 5º duas vezes, CD 21, e as duas trocas',todas.get('Diabo do Fosso/Conjuração do Fogo Infernal')==[21,13,2,['Bola de Fogo:5','Imobilizar Monstro:7','Muralha de Fogo:4']],todas.get('Diabo do Fosso/Conjuração do Fogo Infernal'))
    ok('Diabrete: Invisibilidade em si',(todas.get('Diabrete/Invisibilidade') or [0,0,0,[]])[3]==['Invisibilidade:2*'],todas.get('Diabrete/Invisibilidade'))
    ok('o bônus escrito na ação vale',(todas.get('Dragão da Revoada Bronze/Lança de Luz') or [0,0])[1]==14,todas.get('Dragão da Revoada Bronze/Lança de Luz'))
    ok('Contramágica e Escudo ficam com o aviso automático',not any(re.match('Contram|Escudo Arcano',l) for v in todas.values() for l in v[3]))
    ok('lança de verdade não é magia','Salamandra/Lança Flamejante' not in todas and 'Diabo do Gelo/Lança de Gelo' not in todas)
    sem=J(G,"[...new Set(monstrosDoLivro().flatMap(m=>((monstroMagias(m)||{}).L||[]).filter(x=>!MAGIAS_DND.porNome[x.n.toLowerCase()]).map(x=>x.n)))]")
    ok('toda magia das listas existe no catálogo',sem==[],sem)

    E(G,"window.__roda=crypto.getRandomValues.bind(crypto);window.__baixo=()=>{crypto.getRandomValues=a=>(a.fill(0),a)};window.__solta=()=>{crypto.getRandomValues=window.__roda};1")
    def vez(t): E(G,"(()=>{const i=objetoDaIniciativa();const e=[...OBJETOS_DA_MESA.m.values()].find(o=>o.tipo==='ie'&&o.dados.tok==='%s');i.dados.vez=e.id;gravaObjeto(i)})()"%t);W(400)
    def livre(t,alvos,**d):
        E(G,"(()=>{const t=MAPA.toks.get('%s');fechaJanela();COMBATE.repeteMagia=null;salvaDadosDoToken(t,{eco:undefined,mu:{},cond:[],...%s});marcaAlvos(%s)})()"%(t,json.dumps(d),json.dumps(alvos)));W(300)
    def nova(id_):
        t=poe(id_);E(G,"gravaObjeto({id:'ie-%s',tipo:'ie',dono:'gm',dados:{n:'M',v:3,d:0,tok:'%s'}})"%(t,t));W(300);vez(t);return t
    def conjura(t,nome): E(G,"monstroConjura('%s',monstroMagias(infoDoToken(MAPA.toks.get('%s')).mon).L.findIndex(x=>x.n==='%s'))"%(t,t,nome));W(700)
    def acao(t,g,nome,v='undefined'):
        E(G,"(()=>{const t=MAPA.toks.get('%s');lancaMagiaDaAcao(t,'%s',infoDoToken(t).mon['%s'].findIndex(a=>a.n.startsWith('%s')),%s)})()"%(t,g,g,nome,v));W(700)
    ids=J(G,"Object.fromEntries(monstrosDoLivro().map(m=>[m.nome,m.id]))")
    def limpa(t): E(G,"salvaDadosDoToken(MAPA.toks.get('%s'),{efs:undefined,cond:[],hp:60})"%t);W(400)
    nomes=lambda t:[e['n'] for e in efs(t)]
    pede=lambda:J(G,"(salvaguardasPedidas().slice(-1)[0]||{dados:{}}).dados")

    # ---- cura, bênção e restauração (ação bônus de sacerdote) ----
    sac=nova(ids['Sacerdote']);livre(sac,['tO'],)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{hp:20,cond:['envenenado']})");W()
    acao(sac,'bo','Auxílio Divino');ok('com várias magias, pergunta qual','Qual magia?' in M2(G),M2(G)[:80])
    G.locator('#modalroot [data-a=monlanca]',has_text='Bênção').click();W(800)
    ok('Bênção vai para o aliado marcado, não só para quem lança',nomes('tO')==['Bênção'] and nomes(sac)==[],[nomes('tO'),nomes(sac)])
    ok('gastou 1 dos 3 usos e a concentração começou',tok(sac)['d']['mu']['dia'].get('bo.0')==1 and tok(sac)['d'].get('concMag')=='Bênção',tok(sac)['d'].get('mu'))
    livre(sac,['tO']);acao(sac,'bo','Auxílio Divino',3)
    ok('Restauração Menor tira a condição do alvo','envenenado' not in (tok('tO')['d'].get('cond') or []),tok('tO')['d'].get('cond'))
    livre(sac,['tO']);E(G,"MAPA.dnPend=null");acao(sac,'bo','Auxílio Divino',2)
    ok('Palavra Curativa rola a cura no alvo',J(G,"MAPA.dnPend&&[MAPA.dnPend.alvos,MAPA.dnPend.cura]")==[['tO'],1])
    limpa('tO');E(G,"pedeCondicoes(['tA'],[],'Bênção',{src:'tA',da:'1d4',n:10,q:'ini',anc:'src',mag:'Bênção'})");W(600)
    livre(sac,['tA']);acao(sac,'bo','Auxílio Divino',1)
    ok('Dissipar Magia encerra a magia do alvo','Bênção' not in nomes('tA'),nomes('tA'))

    # ---- escolha: Comando do vampiro (ação lendária) ----
    vam=nova(ids['Vampiro']);livre(vam,['tA']);antes=E(G,'salvaguardasPedidas().length')
    A_(G,'leusa',id=vam,i=str(E(G,"infoDoToken(MAPA.toks.get('%s')).mon.le.findIndex(a=>a.n==='Seduzir')"%vam)));W()
    ok('Comando pergunta a ordem','Qual é a ordem?' in M2(G),M2(G)[:80])
    G.locator('#modalroot [data-a=monescolhe]',has_text='Cair').click();W(900)
    d=pede();ok('a salvaguarda sai com a ordem escolhida e a CD da ação',E(G,'salvaguardasPedidas().length')==antes+1 and d.get('cd')==17 and d.get('cond')==['caido'],d)
    ok('gastou a ação lendária',tok(vam)['d']['mu'].get('le')==1,tok(vam)['d'].get('mu'))

    # ---- em si mesmo, teleporte e plano etéreo ----
    dia=nova(ids['Diabrete']);livre(dia,['tO']);limpa('tO');acao(dia,'ac','Invisibilidade')
    ok('Invisibilidade em si ignora o alvo marcado',nomes(dia)==['Invisibilidade'] and nomes('tO')==[],[nomes(dia),nomes('tO')])
    mago=nova(ids['Mago']);livre(mago,[]);acao(mago,'bo','Passo Nebuloso')
    ok('Passo Nebuloso espera o toque no mapa, com o token do monstro',J(G,"MAPA.tele&&[MAPA.tele.tok,MAPA.tele.alcance]")==[mago,9],J(G,'MAPA.tele'))
    E(G,"MAPA.tele=null")
    fan=nova(ids['Fantasma']);livre(fan,[]);acao(fan,'ac','Forma Etérea')
    ok('Forma Etérea põe o monstro no Plano Etéreo',tok(fan)['d'].get('plano')=='etereo')

    # ---- duas vezes, e concentração nova apagando a área velha ----
    fos=nova(ids['Diabo do Fosso']);livre(fos,[]);acao(fos,'bo' if E(G,"infoDoToken(MAPA.toks.get('%s')).mon.bo.some(a=>/Infernal/.test(a.n))"%fos) else 'ac','Conjuração do Fogo',0)
    ok('Bola de Fogo abre a mira com CD 21',J(G,"MAPA.aoe&&MAPA.aoe.cd")==21,J(G,'!!MAPA.aoe'))
    E(G,"posicionaArea({x:315,y:315})");W(200);G.locator('[data-a=aoeok]').first.click();W(900)
    ok('ainda falta a segunda',J(G,"COMBATE.repeteMagia&&COMBATE.repeteMagia.faltam")==1)
    acao(fos,'bo' if E(G,"infoDoToken(MAPA.toks.get('%s')).mon.bo.some(a=>/Infernal/.test(a.n))"%fos) else 'ac','Conjuração do Fogo',0)
    ok('a segunda sai sem pedir recarga nem ação','Indisponível' not in M2(G) and J(G,'!!MAPA.aoe'),M2(G)[:90]);E(G,"MAPA.aoe=null")
    dri=nova(ids['Drider']);livre(dri,[]);acao(dri,'bo','Magia da Rainha',0);E(G,"posicionaArea({x:735,y:315})");W(200);G.locator('[data-a=aoeok]').first.click();W(900)
    minhas="zonas().filter(o=>o.dados.z.src==='%s').map(o=>o.dados.z.n)"%dri
    ok('Escuridão fica no mapa',len(J(G,minhas))==1,J(G,minhas))
    livre(dri,['tO'],cond=['concentrando']);acao(dri,'bo','Magia da Rainha',1);W(400)
    ok('a concentração nova apaga a área da antiga',J(G,minhas)==[] and tok(dri)['d'].get('concMag')=='Fogo das Fadas',[J(G,minhas),tok(dri)['d'].get('concMag')]);E(G,"MAPA.aoe=null")

    # ---- PV temporários, raios e usar de novo ----
    naga=nova(ids['Naga Sereia']);livre(naga,[]);acao(naga,'bo','Armadura de Agathys')
    ok('Armadura de Agathys de 5º: 25 PV temporários e 25 de frio em quem acertar',tok(naga)['d'].get('temp')==25 and (efs(naga) or [{}])[0].get('ret')=='25',[tok(naga)['d'].get('temp'),efs(naga)])
    lista=lambda *m:{'n':'Conjuração','atk':'','t':'O monstro lança uma das magias a seguir (CD de salvaguarda 15, +7 para acertar): — 1/dia cada: '+', '.join(m)}
    E(G,"salvaDadosDoToken(MAPA.toks.get('tG'),{mon:{...monstroVazio(),nd:'9',ac:[%s]}})"%json.dumps(lista('Raio Ardente','Esquentar Metal','Assassino Fantasmagórico','Mísseis Mágicos')));W(500);vez('tG')
    E(G,"__baixo()")
    livre('tG',['tO']);conjura('tG','Raio Ardente');ok('Raio Ardente: faltam 2 raios',J(G,"COMBATE.repeteMagia&&COMBATE.repeteMagia.faltam")==2,J(G,'COMBATE.repeteMagia||0'))
    conjura('tG','Raio Ardente');conjura('tG','Raio Ardente')
    ok('os três raios saíram gastando um uso só',J(G,'COMBATE.repeteMagia')is None and tok('tG')['d']['mu']['dia'].get('mg.raio ardente')==1,tok('tG')['d']['mu'])
    conjura('tG','Raio Ardente');ok('a quarta avisa que acabou','Indisponível' in M2(G),M2(G)[:60]);E(G,'fechaJanela()')
    livre('tG',['tO']);conjura('tG','Esquentar Metal')
    ok('concentrando, o botão vira usar de novo',E(G,"!!continuaMagiaDoMonstro(MAPA.toks.get('tG'),'Esquentar Metal')"))
    E(G,"MAPA.dnPend=null");conjura('tG','Esquentar Metal')
    ok('queima de novo sem gastar outro uso',J(G,"!!MAPA.dnPend") and tok('tG')['d']['mu']['dia'].get('mg.esquentar metal')==1,tok('tG')['d']['mu'])
    livre('tG',['tO','tA']);E(G,"MAPA.dnPend=null");conjura('tG','Mísseis Mágicos')
    ok('Mísseis Mágicos se dividem entre os alvos',J(G,"MAPA.dnPend&&Object.values(MAPA.dnPend.vs||{}).length")==2,J(G,'MAPA.dnPend||0'))
    livre('tG',['tA']);conjura('tG','Assassino Fantasmagórico');d=pede()
    ok('Assassino Fantasmagórico repete o dano a cada falha',((d.get('ef') or {}).get('rep') or {}).get('dn')=={'e':'4d10','tp':'psíquico'},d.get('ef'))
    E(G,"__solta()")
    # a ficha do monstro no mapa mostra os botões
    livre(sac,[]);E(G,"(()=>{const t=MAPA.toks.get('%s');monstrosMostrados['tk_%s']={...monstroVazio(),...infoDoToken(t).mon,id:'tk_%s'}})()"%(sac,sac,sac))
    ok('a ficha mostra um botão por magia',E(G,"(fichaDoMonstroHTML(monstrosMostrados['tk_%s']).match(/data-a=\"monlanca\"/g)||[]).length"%sac)==4)
    ok('sem erro de página',not errs,errs[:3])
    b.close()
print('%d ok, %d falhas'%(F[0],F[1]));sys.exit(1 if F[1] else 0)
