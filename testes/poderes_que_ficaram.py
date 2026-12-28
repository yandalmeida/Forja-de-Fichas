"""Poderes que se resolviam a mao: Suspensao Arcana, Lamina Fantasma, Frenesi Embriagado, Armadura de Outrora, Alterar-se e a magia guardada na arma (mod/ficha/259). Uso: python testes/poderes_que_ficaram.py"""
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
    f.update(classes=[{'c':'bruxo','n':5}],especie='humano',nome='Lia',res={},pactUsed=0,dmgX={},feats=[],tl=[],insp=False,conc='',itens=[],defesa=[],pv={'atual':60,'temp':0},attr={'for':10,'des':16,'con':14,'int':10,'sab':16,'car':18})
    f['armas']=[{'nome':'Arco longo','base':'Arco longo','dado':'1d8','tipo':'perfurante','flag':'r','attr':'auto','prof':True,'ativa':True},{'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','ativa':True}]
    MG={'bruxo':[('Rajada Mística',0),('Raio de Bruxa',1),('Bruxaria',1),('Banimento',4)],'mago':[('Bola de Fogo',3),('Orbe Cromático',1),('Alterar-se',2),('Imobilizar Pessoa',2)],'mistico':[],'monge':[],'cavdragao':[]}
    MG['cacador']=MG['bruxo'];MG['ninja']=MG['espadachim']=MG['mago']
    f['magias']=[{'nome':n,'nv':v,'cls':'bruxo','prep':True} for n,v in MG['bruxo']]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':200,'max':200,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',455,315,dados={'hp':200,'max':200,'ca':12,'cond':[]}),T('tK','Kobold',315,455,dados={'hp':200,'max':200,'ca':12,'cond':[]})]}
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
    tx=lambda:P.locator('#modalroot').inner_text()
    marca=lambda *a:(E(P,"MAPA.alvos.clear();%s.forEach(a=>MAPA.alvos.add(a));desenhaMapa()"%json.dumps(list(a))),W(200))
    eco=lambda:(E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{eco:undefined})"),W(600))
    dado=lambda n,g=P:E(g,"window.__c=window.__c||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(!%d)return window.__c(a);a.fill(%d);return a};0"%(n,max(0,n-1)))
    hpm=lambda t='tO':J(G,"MAPA.toks.get('%s').dados.hp"%t)
    fic=lambda:J(P,"[fichas.fA.pv,fichas.fA.res,fichas.fA.slots,fichas.fA.dmgX]")
    toast=lambda g=P:g.locator('#toast').inner_text().replace(chr(10),' | ')
    ef=lambda t,n:[e for e in J(G,"efeitosDoToken(MAPA.toks.get('%s'))"%t) if e['n']==n]
    svs=lambda:J(G,"[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados)")
    aviso=lambda:toast()+' '+P.locator('#sesAv').inner_text()
    def nova(cl,nv,sis,sk='',**k):
        E(P,"MAPA.aoe=null;MAPA.tele=null;fechaJanela()");E(G,"OBJETOS_DA_MESA.m.forEach((o,k)=>{if(['sv','area','zona','svr'].includes(o.tipo))apagaObjetos([k])});['tO','tG','tK','tA'].forEach(t=>salvaDadosDoToken(MAPA.toks.get(t),{hp:t==='tA'?undefined:200,cond:[],efs:[],eco:undefined}));lugar={tA:[315,315],tO:[385,315],tG:[455,315],tK:[315,455]}".replace('lugar={','window.__l={')+";Object.entries(window.__l).forEach(([t,[x,y]])=>{const o=MAPA.toks.get(t);o.x=x;o.y=y;gravaMovimento(o)});1")
        J(P,"(Object.assign(fichas.fA,%s),['contaCinzenta','magiaNaArma','formaAlterada'].filter(c=>!(%s).includes(c)).forEach(c=>delete fichas.fA[c]),COMBATE.us={},COMBATE.atacou=null,salvaFicha(fichas.fA),1)"%(json.dumps({'sis':sis,'classes':[{'c':cl,'n':nv,'sk':sk}],'magias':[{'nome':n,'nv':v,'cls':cl,'prep':True} for n,v in MG[cl]],'slots':{},'pactUsed':0,'conc':'','inv':[],'esc':{},'pacto':'','dmgX':{},'res':{},**k}),json.dumps(list(k))));W(1100)
    vai=lambda t,x,y:(E(G,"(()=>{const o=MAPA.toks.get('%s');o.x=%d;o.y=%d;gravaMovimento(o)})()"%(t,x,y)),W(600))
    conta=lambda i:J(P,"(c=>[c.hit,c.dmg])(contaDoAtaque(fichas.fA,fichas.fA.armas[%d],calcula(fichas.fA)))"%i)
    lança=lambda i,m='livre',nv=0:(E(P,"conjuraMagia(%d,'%s',%d)"%(i,m,nv)),W(1500))
    conc=lambda:J(P,"conjuradorDeGuerra(fichas.fA,{v:[],d:[]}).v")
    usa=lambda k,e='':(E(P,"usaAcaoDoLivro('%s',0,%s)"%(k,json.dumps(e,ensure_ascii=False) if e else 'undefined')),W(1300))
    F_=lambda c:J(P,"fichas.fA.%s||null"%c)
    tem_=lambda k:J(P,"!!ACOES_DOS_LIVROS.find(a=>a.id==='%s'&&a.quando(fichas.fA))"%k)
    ESP={'nome':'Espada longa','base':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto','prof':True,'ativa':True}
    ecoP=lambda k:J(P,"economiaDe(MAPA.toks.get('tA')).%s||0"%k)
    # ---- Suspensao Arcana
    nova('mago',10,'2014','egw_cronurgia');ok('Suspensao: botao de prender',tem_('suspensao') and not tem_('soltaconta'))
    es=J(P,"PASSOS_DOS_LIVROS.suspensao.escolhas({ficha:fichas.fA,contas:calcula(fichas.fA)}).map(e=>e[1])");ok('  so ate o 4o circulo',any('Bola de Fogo (4' in x for x in es) and not any('(5' in x for x in es),es)
    i=E(P,"fichas.fA.magias.findIndex(m=>m.nome==='Bola de Fogo')");usa('suspensao','%d:slot:4'%i)
    ok('  paga o espaco e guarda',F_('contaCinzenta')=={'nome':'Bola de Fogo','lv':4} and F_('slots')=={'4':1} and ecoP('ac')==1,[F_('contaCinzenta'),F_('slots')]);ok('  uma por descanso',E(P,"usosQueSobram(fichas.fA,recursoPorNome(fichas.fA,['Suspensão Arcana']))")==0)
    eco();marca('tO','tG');E(P,"COMBATE.cmA=false");usa('soltaconta');s_=svs();ok('  soltar: DES, 9d6, sem gastar espaco',len(s_)==1 and s_[0]['at']=='des' and '9d6' in s_[0]['dano']['expr'].replace('8d6+1d6','9d6') and F_('slots')=={'4':1} and not F_('contaCinzenta'),[s_,F_('slots'),aviso()])
    nova('mago',10,'2014','egw_cronurgia',contaCinzenta={'nome':'Orbe Cromático','lv':1});marca('tO');dado(15);usa('soltaconta');ok('  magia com escolha: pergunta o tipo','fogo' in tx().lower(),tx()[:100]);E(P,'fechaJanela()')
    a=J(P,"(()=>{const f=clone(fichas.fA);descansoDosOficiais(f);return f.contaCinzenta||null})()");ok('  o descanso apaga a conta',a is None,a);dado(0)
    # ---- Lamina Fantasma
    nova('mistico',14,'2014','mi_lamina',attr={'for':10,'des':10,'con':10,'int':10,'sab':10,'car':10});W(600)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:25})");E(P,"desenhaFicha()");W(600);marca('tO');dado(9);usa('lamfantasma')
    q=J(P,"PASSOS_DOS_LIVROS.lamfantasma.escolhas({ficha:fichas.fA})");ok('Lamina Fantasma: CA 25 vale 10',hpm()<200 or 'ACERTOU' in P.locator('body').inner_text(),[q,hpm(),aviso()]);ok('  gasta a acao',ecoP('ac')==1)
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:12})");dado(0)
    # ---- Frenesi Embriagado
    PU={'nome':'Golpe desarmado','dado':'1d6','tipo':'concussão','flag':'','attr':'auto','prof':True,'ativa':True}
    nova('monge',17,'2024','ww24_cervejas',armas=[PU]);usa('frenesibebado');ok('Frenesi: pede a Defesa Paciente','Defesa Paciente' in aviso(),aviso())
    E(P,"gravaEconomia(MAPA.toks.get('tA'),{esq:1})");W(500);a=J(P,"deslocamentoDe(MAPA.toks.get('tA')).v");dado(15);usa('frenesibebado')
    ok('  acerta so quem esta a 1,5 m',hpm()<200 and hpm('tG')==200,[hpm(),hpm('tG'),aviso()]);s_=svs();ok('  DES ou cai',len(s_)==1 and s_[0]['at']=='des' and s_[0]['cond']==['caido'],s_)
    ok('  anda de novo o deslocamento',J(P,"deslocamentoDe(MAPA.toks.get('tA')).v")==a*2,[a,J(P,"deslocamentoDe(MAPA.toks.get('tA')).v")])
    a=hpm();vai('tA',525,315);usa('frenesibebado');ok('  andou: bate no outro, sem repetir o primeiro',hpm()==a and hpm('tG')<200,[a,hpm(),hpm('tG')]);dado(0)
    # ---- Armadura de Outrora
    nova('cavdragao',9,'2014','cd_dragoon');im=lambda:J(P,"Object.keys(condicaoImunidadeFicha(fichas.fA)).sort()");ok('Armadura de Outrora: so no 10o',im()==[],im())
    nova('cavdragao',10,'2014','cd_dragoon');ok('  veneno, medo e atordoamento',im()==['amedrontado','atordoado','envenenado'],im())
    # ---- Alterar-se
    for sis,sk,dd in(('2014','','1d6'),('2024','','1d6'),('2024','au24_transmutador24','2d6')):
        nova('mago',5,sis,sk);i=E(P,"fichas.fA.magias.findIndex(m=>m.nome==='Alterar-se')");E(P,"COMBATE.tpE={i:%d,t:'Armas naturais',ok:1}"%i);lança(i,'free',2);E(P,"desenhaFicha()");W(700)
        r=J(P,"fichas.fA.armas.filter(a=>a.livro).map(a=>[a.nome,a.dado,a.attr,a.bonus])");n_=sis+' '+(sk or 'mago')
        ok(n_+': armas naturais '+dd,len(r)==1 and r[0][1]==dd and r[0][2:]==(['for',1] if sis=='2014' else ['int',0]),[r,F_('formaAlterada'),F_('conc')]);ok('  efeito no token',len(ef('tA','Alterar-se'))==1,ef('tA','Alterar-se'))
        ok('  vantagem na concentracao so na Maravilhosa',('Alteração Maravilhosa' in conc())==bool(sk),conc())
        eco();usa('mudaforma','Adaptação aquática');E(P,"desenhaFicha()");W(500);ok('  aquatica: nada, e a arma some',J(P,"movimentoDe(fichas.fA,calcula(fichas.fA)).nado")==9 and not J(P,"fichas.fA.armas.filter(a=>a.livro)") and ecoP('ac')==1,[J(P,"movimentoDe(fichas.fA,calcula(fichas.fA))"),aviso()]);ok('  Disparada na agua so na Maravilhosa',tem_('nadorapido')==bool(sk))
        if sk: usa('nadorapido');ok('  acao bonus e disparada',ecoP('bo')==1 and ecoP('dx')==1)
        eco();usa('mudaforma','Mudar de aparência');ok('  aparencia: Enganacao so na Maravilhosa',bool(J(P,"fontesDaFormaAlterada(fichas.fA)"))==bool(sk));ok('  o efeito troca o texto','rosto' in ef('tA','Alterar-se')[0].get('nt',''),ef('tA','Alterar-se'))
        E(P,"mudaFicha(f=>{f.conc=''})");W(400);ok('  sem concentracao, acabou',not tem_('mudaforma') and not J(P,"formaAlteradaDe(fichas.fA)"))
    # ---- magia guardada na arma
    nova('espadachim',10,'2014','ee2_conjurador',armas=[ESP],slots={});J(P,"(fichas.fA.magiaNaArma=null,1)");E(P,"(()=>{const c=window.__pg=1})()")
    q=J(P,"calcula(fichas.fA).slots");i=E(P,"fichas.fA.magias.findIndex(m=>m.nome==='Orbe Cromático')");usa('guardanaarma','%d:slot:1'%i);ok('guardar o Orbe: pergunta o tipo','fogo' in tx().lower() and (F_('magiaNaArma') or {}).get('tipo'),[q,tx()[:80],F_('magiaNaArma'),aviso()]);usa('tipodaarma','frio');ok('  tipo guardado',(F_('magiaNaArma') or {}).get('tipo')=='frio')
    fere=lambda t='tO':(E(P,"depoisDoDanoDosLivros({alvos:['%s'],atq:{%s:{t:22,ca:12}},v:8,tipo:'cortante',rotulo:'Espada longa · dano',de:'ana'})"%(t,t)),W(2600))
    nova('espadachim',10,'2014','ee2_conjurador',armas=[ESP],magiaNaArma={'nome':'Orbe Cromático','lv':1,'tipo':'fogo'});ok('guardada: nao guarda outra',not tem_('guardanaarma') and tem_('largadaarma'))
    E(P,"depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:22,ca:12}},v:8,fl:'ms',rotulo:'magia'})");W(900);ok('  dano de magia nao solta',bool(F_('magiaNaArma')))
    a=hpm();fere();ok('Magia Concentrada: o Orbe entra direto no dano',a-hpm()>=3 and not F_('magiaNaArma'),[a,hpm(),aviso()])
    nova('espadachim',10,'2014','ee2_conjurador',armas=[ESP],magiaNaArma={'nome':'Imobilizar Pessoa','lv':2});fere();ok('  de salvaguarda: pede a salvaguarda','Imobilizar Pessoa' in toast(),aviso())
    nova('ninja',20,'2014','nj_shinobi',armas=[ESP],magiaNaArma={'nome':'Imobilizar Pessoa','lv':2});q=J(P,"magiasQueDaParaGuardar({ficha:{...fichas.fA,slots:{}},contas:{...calcula(fichas.fA),slots:[4,3,3]}},opcoesDaArma(fichas.fA)).map(e=>e[1])");ok('Encantar Lamina: so alvo unico',any('Orbe' in x for x in q) and not any('Bola' in x for x in q),q)
    J(P,"(COMBATE.daArma={vantagem:true,n:'Encantar Lâmina'},1)");marca('tO');q=J(P,"desvantagemDaArma()");J(P,"(COMBATE.daArma=null,1)");ok('  desvantagem na salvaguarda',q=={'des':['tO'],'desN':'Encantar Lâmina'} and J(P,"desvantagemDaArma()")=={},q);fere();ok('  e a magia sai no acerto',not F_('magiaNaArma') and 'Imobilizar' in toast(),toast())
    nova('cacador',11,'2014','bh_almaprofana',armas=[ESP]);q=J(P,"magiasQueDaParaGuardar({ficha:fichas.fA,contas:calcula(fichas.fA)},opcoesDaArma(fichas.fA))");ok('Canalizacao Diabolica: magias de bruxo com espaco de pacto',len(q)>0 and all(':pact:' in x[0] for x in q),[q,J(P,"calcula(fichas.fA).pact||null")])
    if q: usa('guardanaarma',q[0][0]);ok('  paga e guarda',F_('pactUsed')==1 and bool(F_('magiaNaArma')) and ecoP('ac')==1,[F_('pactUsed'),aviso()])
    ok('sem erros na pagina',not errs,errs[:3])
print('%d ok, %d falhas'%tuple(F));sys.exit(1 if F[1] else 0)
