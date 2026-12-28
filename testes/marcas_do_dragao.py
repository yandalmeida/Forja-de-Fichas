"""Evoluções das marcas do dragão (40-ficha/230 e mod/ficha/230): as 13 Marcas Maiores e a Marca Potente, na ficha e na mesa.
Uso: python testes/marcas_do_dragao.py"""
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
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e,str(e.stack)[:260].replace(chr(10),' ')))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f=json.loads(ex); f['dono']='ana';f['id']='fA'; f['nome']='Lia'; f['classes']=[{'c':'guerreiro','n':5}]; f['sis']='2024'; f['tl']=[]; f['itens']=[]; f['defM']=[]
    f['slots']={}; f['packs']=['ef24','ebr']; f['armas']=[{'nome':'Espada longa','dado':'1d8','tipo':'cortante','flag':'','attr':'auto'}]
    f['magias']=[]
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tL','Lobo',385,385,dono='ana',dados={'hp':30,'max':30,'ca':13,'cond':[],'mon':{**mon,'tipoM':'Fera'}}),T('tB','Bento',315,385,dados={'hp':10,'max':40,'ca':12,'cond':[],'lado':'ali'}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in(G,P): E(g,"abaDaSessao='mapa';desenhaMesa()")
    W(900)
    ok('mapa com 5 tokens nos dois',E(G,'MAPA.toks.size')==5 and E(P,'MAPA.toks.size')==5)
    M2=lambda g:g.locator('#modalroot').inner_text()
    # combate ativo e vez da jogadora (as magias ofensivas só valem em combate)
    E(G,"gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1");W()
    E(G,"gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}})");A_(G,'iniini');W()
    ok('vez da jogadora',E(P,'ehMinhaVez()'))


    # deixa a ficha com a marca (e a evolução), no nível pedido, tudo sem usar; m = magias a mais
    def poe(marca, *mais, classe='mago', nivel=9, m=()):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(1300)
        tl=[{'k':marca,'ab':'int'}]+[{'k':k,'a':'int','ab':'sab'} for k in mais]
        E(P,"idDaFichaAberta='fA';fechaJanela();mudaFicha(f=>{f.classes=[{c:'%s',n:%d,sk:''}];f.tl=%s;f.magias=%s.map(n=>{const s=MAGIAS_DND.porNome[n.toLowerCase()];return{nome:s.n,nv:s.nv,dano:'',prep:true,cls:'%s',ab:'',tag:''}});delete f.semSempre;f.res={};f.slots={};f.hd=[];f.conc='';f.pv.atual=40;f.pv.max=60;f.pv.temp=0;f.attr.int=16;f.attr.sab=14;f.attr.con=14});desenhaFicha();gravaEconomia(MAPA.toks.get('tA'),{re:undefined,ac:undefined,bo:undefined});MAPA.alvos.clear();fechaReacao()"%(classe,nivel,json.dumps(tl),json.dumps(list(m)),classe)); W(900)
        for _ in range(25):  # o mestre decide com a cópia dele: espera a ficha nova chegar lá
            if E(G,"JSON.stringify(((fichaDoMembro('ana')||{}).f||{}).tl)")==json.dumps(tl,separators=(',',':')): break
            W(200)
        else: print('   a ficha não chegou ao mestre',tl)
    limpa=lambda:(E(G,"['tA','tO','tB','tG','tL'].forEach(id=>{const t=MAPA.toks.get(id);salvaDadosDoToken(t,{cond:[],ef:[],exa:undefined,hp:(t.dados||{}).max})})"),W(700))
    marca=lambda *ids:(E(P,"MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i))"%json.dumps(ids)),W(150))
    onde=lambda n:E(P,"minhaFicha().magias.findIndex(m=>m.nome===%s)"%json.dumps(n))
    recurso=lambda n:json.loads(E(P,"JSON.stringify((()=>{const f=minhaFicha(),r=recursosDaFicha(f,calcula(f)).find(r=>r.n.startsWith(%s));return r?{...r,u:+(f.res||{})[r.id]||0}:null})())"%json.dumps(n)))
    efeitos=lambda t,g=None:json.loads(E(g or G,"JSON.stringify(efeitosDoToken(MAPA.toks.get('%s')))"%t))
    tela=lambda:E(P,"[...document.querySelectorAll('.reanao')].map(x=>x.parentElement.innerText).join(' ')")
    livre=lambda:E(P,"!economiaDe(MAPA.toks.get('tA')).re")
    def conjura(nome,texto='Grátis'):
        A_(P,'cast',v=str(onde(nome))); W(400); menu=M2(P); b_=P.locator('#modalroot button',has_text=texto)
        if b_.count(): b_.first.click()
        W(2200); return menu

    # ---- ficha: todas existem, com nome em inglês, +1, pré-requisito e dado maior ----
    chaves=json.loads(E(P,"JSON.stringify(Object.keys(TALENTOS_E_ITENS.T).filter(k=>/^gm_/.test(k)))"))
    ok('as 14 evoluções estão no catálogo',len(chaves)==14,chaves)
    ok('cada uma pede uma marca que existe e dá +1',E(P,"Object.values(TALENTOS_E_ITENS.T).filter(t=>t.pede).every(t=>t.a&&(t.pede==='marca'||TALENTOS_E_ITENS.T[t.pede]))"))
    ok('as magias das listas existem',E(P,"Object.values(TALENTOS_E_ITENS.T).filter(t=>t.marca).flatMap(t=>t.marca).every(n=>MAGIAS_DND.porNome[n.toLowerCase()])") and E(P,"Object.values(TALENTOS_E_ITENS.T).filter(t=>t.marca).length")==12)
    poe('mk_sombra')
    lista=lambda q='':E(P,"(()=>{escolhaDeTalento={cats:['geral'],q:%s,cat:''};const d=document.createElement('div');d.innerHTML=listaDeTalentosHTML(minhaFicha());return JSON.stringify([...d.querySelectorAll('[data-v^=gm_]')].map(b=>[b.dataset.v,b.disabled]))})()"%json.dumps(q))
    ok('a lista só mostra a evolução da marca que a ficha tem e a Potente',sorted(json.loads(lista()))==[['gm_potente',False],['gm_sombra',False]],lista())
    lista('greater mark of healing'); W(900)  # os nomes em inglês chegam na primeira busca
    ok('na busca as outras aparecem apagadas',['gm_cura',True] in json.loads(lista('greater mark of healing')),lista('greater mark of healing'))
    dado=lambda k:E(P,"JSON.stringify(fontesDeDadosNosTestes(minhaFicha()))")
    ok('antes: 1d4 em Furtividade','1d4' in dado(0) and '1d6' not in dado(0),dado(0))
    poe('mk_sombra','gm_sombra'); ok('com a Maior: 1d6','1d6' in dado(0) and '1d4' not in dado(0),dado(0))
    ok('o catálogo do mago mostra as magias da marca',E(P,"magiasDaListaDaMarca(minhaFicha()).includes('Escuridão')"))

    # ---- Potente ----
    poe('mk_criacao','gm_potente',nivel=9)
    ok('Potente: as 9 da lista ficam sempre preparadas',E(P,"minhaFicha().magias.filter(m=>m.tag==='sempre').length")>=9,E(P,"minhaFicha().magias.map(m=>m.nome).join()"))
    r=recurso('Espaço da Marca'); ok('Potente: 1 espaço de 5º no nível 9, volta no curto',r and '5º' in r['n'] and r['max']==1 and r['rest']=='curto',r)
    menu=conjura('Identificar','Espaço da Marca'); ok('Potente: o menu oferece e gasta só o espaço da marca','Espaço da Marca 5º' in menu and recurso('Espaço da Marca')['u']==1 and not any(E(P,"Object.values(minhaFicha().slots)")),[menu[:300],recurso('Espaço da Marca')])
    poe('mk_criacao','gm_potente',m=['Bola de Fogo']); A_(P,'cast',v=str(onde('Bola de Fogo'))); W(300); ok('Potente: não serve para outras magias','Espaço da Marca' not in M2(P),M2(P)[:200]); E(P,'fechaJanela()')
    ok('Potente: no nível 4 o espaço é de 2º',E(P,"circuloDoEspacoDaMarca({lvl:4})")==2 and E(P,"circuloDoEspacoDaMarca({lvl:20})")==5)

    # ---- as que saem em 3º círculo ----
    for mk,gm,nome in [('mk_criacao','gm_criacao','Arma Mágica'),('mk_sombra','gm_sombra','Invisibilidade')]:
        circ=lambda:E(P,"circuloPelaMarca(minhaFicha(),recursoDaMagiaGratis(minhaFicha(),calcula(minhaFicha()),'%s'),minhaFicha().magias[%d])"%(nome,onde(nome)))
        poe(mk); a=circ(); poe(mk,gm); A_(P,'cast',v=str(onde(nome))); W(300); bt=P.locator('#modalroot button',has_text='Grátis').first.get_attribute('data-l'); E(P,'fechaJanela()')
        ok(nome+': 2º sem a Maior, 3º com ela',a==2 and circ()==3 and bt=='3',[a,circ(),bt])

    # ---- Cura ----
    poe('mk_cura'); a=recurso('Curar Ferimentos')['max']; poe('mk_cura','gm_cura'); ok('Cura: grátis proficiência vezes',a==1 and recurso('Curar Ferimentos')['max']==4,[a,recurso('Curar Ferimentos')])
    ok('Cura: 1 e 2 contam como 3, só em Curar Ferimentos',E(P,"pisoDaCura(minhaFicha(),{nome:'Curar Ferimentos'})")==3 and E(P,"pisoDaCura(minhaFicha(),{nome:'Palavra Curativa'})")==0 and all(E(P,"rolaExpressao('2d8',0,3).total")>=6 for _ in range(40)))

    # ---- conjuradas pela marca ----
    limpa(); poe('mk_deteccao','gm_deteccao'); marca('tB'); conjura('Ver o Invisível'); ok('Detecção: o aliado marcado também vê o invisível',any(e.get('vo') for e in efeitos('tB')),efeitos('tB'))
    limpa(); poe('mk_tempestade','gm_tempestade'); conjura('Lufada de Vento'); ok('Tempestade: voo de 18 m, preso à concentração',any(e.get('vv')==18 and e.get('conc') for e in efeitos('tA')),efeitos('tA'))
    limpa(); poe('mk_tempestade'); conjura('Lufada de Vento'); ok('sem a Maior não há voo',not any(e.get('vv') for e in efeitos('tA')),efeitos('tA'))
    limpa(); poe('mk_localizacao','gm_localizacao'); ok('Localização: alcance dobra só com o uso grátis',E(P,"alcancePelaMarca(minhaFicha(),{nome:'Marca do Caçador'},{n:27}).n")==54); marca('tO'); conjura('Marca do Caçador')
    E(G,"poeEfeito(MAPA.toks.get('tO'),['invisivel'],'teste',{livre:1})"); W(700)
    ok('Localização: o alvo invisível não atrapalha quem marcou',E(P,"atacaSemVer(MAPA.toks.get('tA'),MAPA.toks.get('tO'))") is True and E(P,"recursosDaFicha(minhaFicha(),calcula(minhaFicha())).length>0"),efeitos('tO'))
    ok('depois do uso grátis o alcance volta ao normal',E(P,"alcancePelaMarca(minhaFicha(),{nome:'Marca do Caçador'},{n:27}).n")==27)
    limpa(); poe('mk_passagem','gm_passagem'); marca('tB'); E(P,"window.__av=[];const o=avisaNaMesa;window.__ev2=1"); conjura('Passo Nebuloso'); ok('Passagem: o aliado é avisado de que pode se teletransportar','Marca Maior da Passagem' in P.locator('body').inner_text() or 'Marca Maior da Passagem' in P.locator('body').text_content())

    # ---- botões ----
    limpa(); poe('mk_aberrante','gm_aberrante'); marca('tO'); A_(P,'livroacao',v='marcainspira'); P.locator('#modalroot button',has_text='2 dados').click(); W(1500)
    pvs=json.loads(E(P,"JSON.stringify([minhaFicha().pv.temp,minhaFicha().hd])")); hp=E(G,"MAPA.toks.get('tO').dados.hp")
    ok('Marca da Inspiração: 2 dados de vida, PV temporários = dano + CON',sum(int(x or 0) for x in (pvs[1].values() if isinstance(pvs[1],dict) else pvs[1]))==2 and 60-hp>=2 and pvs[0]==60-hp+2 and recurso('Marca da Inspiração')['u']==1,[pvs,hp])
    r=recurso('Fortitude Aberrante'); ok('Fortitude: 1d6 e volta no curto','1d6' in r['n'] and r['rest']=='curto',r)
    op=lambda at,tot=9:json.loads(E(P,"JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'%s',{tot:%d,cd:14,n:3,b:2},new Set()).filter(o=>o.n==='Fortitude Aberrante'))"%(at,tot)))
    ok('Fortitude: oferecida ao falhar em CON, se ainda alcança',len(op('con'))==1 and op('con')[0]['soma']=='1d6' and not op('des') and not op('con',5),[op('con'),op('des')])
    poe('mk_aberrante'); ok('Fortitude da marca comum: 1d4',op('con',11) and op('con',11)[0]['soma']=='1d4' and not op('con',9),op('con',11))
    antes=len(op('con',11)); E(P,"gravaEconomia(MAPA.toks.get('tA'),{re:1})"); W(); ok('sem reação não oferece',antes==1 and not op('con',11))
    limpa(); poe('mk_aberrante'); marca('tO'); A_(P,'livroacao',v='surtoaberrante'); W(1300); tmp=E(P,"+minhaFicha().pv.temp||0"); hp=60-E(G,"MAPA.toks.get('tO').dados.hp"); ok('Surto: par dá PV temporários, ímpar fere o marcado',(tmp>0 and tmp%2==0 and hp==0) or (tmp==0 and hp%2==1),[tmp,hp])

    limpa(); poe('mk_trato','gm_trato'); marca('tO'); A_(P,'livroacao',v='subjugar'); W(600); ok('Subjugar: não vale em quem não é fera',recurso('Subjugar')['u']==0 or E(G,"tipoDaCriaturaDoToken(MAPA.toks.get('tO'))||''")=='',recurso('Subjugar'))
    poe('mk_trato','gm_trato'); marca('tL'); A_(P,'livroacao',v='subjugar'); W(1300)
    ok('Subjugar: gasta 1 uso e quem falha fica amedrontado',recurso('Subjugar')['u']==1 and ('amedrontado' in json.dumps(efeitos('tL')) or 'Subjugar Animal' in P.locator('body').inner_text()),[efeitos('tL'),recurso('Subjugar')])
    poe('mk_trato','gm_trato'); marca('tL')
    pedido=json.loads(E(P,"(()=>{act.livroacao({dataset:{v:'subjugar'}});return JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').map(o=>o.dados).pop()||null)})()"))
    ok('Subjugar: SAB contra 8 + SAB + proficiência',bool(pedido) and pedido['at']=='sab' and pedido['cd']==14 and pedido['alvos']==['tL'],pedido); W(1200)

    limpa(); poe('mk_hospitalidade','gm_hospitalidade'); E(G,"const t=MAPA.toks.get('tA');ganhaExaustao(MAPA.toks.get('tA'),2)"); W(800); conjura('Purificar Alimentos')
    ok('Hospitalidade: ao conjurar Purificar Alimentos, a mesa oferece','Hospitalidade Inspirada' in M2(P),M2(P)[:200]); P.locator('#modalroot button',has_text='Usar').last.click(); W(1500)
    ok('Hospitalidade: PV temporários 4 + SAB e um nível de exaustão a menos',E(P,"+minhaFicha().pv.temp")==6 and E(G,"+MAPA.toks.get('tA').dados.exa")==1 and recurso('Hospitalidade')['u']==1,[E(P,"minhaFicha().pv.temp"),E(G,"MAPA.toks.get('tA').dados.exa")])
    ok('Hospitalidade: o aliado perto também ganha',E(G,"+MAPA.toks.get('tB').dados.tmp||+MAPA.toks.get('tB').dados.temp||0")==6,E(G,"JSON.stringify(MAPA.toks.get('tB').dados)"))
    limpa(); poe('mk_escrita','gm_escrita'); marca('tB'); conjura('Compreender Idiomas'); ok('Escrita: a mesa oferece','Escrita Inspirada' in M2(P),M2(P)[:200]); marca('tB'); P.locator('#modalroot button',has_text='Usar').last.click(); W(1300)
    ok('Escrita: o aliado entende e fala por telepatia',any('telepatia' in str(e.get('nt')) for e in efeitos('tB')) and recurso('Escrita Inspirada')['u']==1,efeitos('tB'))

    # ---- reações ----
    golpe=lambda alvo,ds="{t:14,n:9,m:0,a:9,ca:12,s:'tO',c:true}":(E(G,"danoAplica('%s',7,'cortante','Garra',false,true,0,%s)"%(alvo,ds)),W(1300))
    limpa(); poe('mk_protecao','gm_protecao'); golpe('tA'); ok('Proteção Aprimorada: atacaram você, a mesa pergunta','Proteção Aprimorada' in tela(),tela())
    P.locator('button',has_text='Proteção Aprimorada').last.click(); W(1500); ok('gasta 1 uso e a reação',recurso('Proteção Aprimorada')['u']==1 and not livre(),recurso('Proteção Aprimorada'))
    limpa(); poe('mk_protecao','gm_protecao'); golpe('tB'); ok('Proteção Aprimorada: vale para um aliado perto','Proteção Aprimorada' in tela(),tela())
    limpa(); poe('mk_protecao'); golpe('tA'); ok('sem a Maior não pergunta','Proteção Aprimorada' not in tela(),tela())
    limpa(); poe('mk_sentinela','gm_sentinela'); golpe('tB'); ok('Sentinela: o Guardião Vigilante avisa do ataque','você ataca na mesma reação' in tela(),tela())
    P.locator('button',has_text='Guardião Vigilante').last.click(); W(3000); ok('Sentinela: depois da troca vem o ataque','Marca Maior da Sentinela' in E(P,"document.body.innerText"),E(P,"JSON.stringify(MAPA.oa)"))
    ok('e o ataque não pede outra reação',E(P,"MAPA.oa.some(o=>o.mot&&o.mot.gratis&&o.a==='tO')"),E(P,"JSON.stringify(MAPA.oa)"))

    # ---- montaria ----
    limpa(); poe('mk_trato','gm_trato'); E(G,"salvaDadosDoToken(MAPA.toks.get('tA'),{mont:'tL'})"); W(700)
    # o ataque de verdade: rola com a arma, clica no dano
    E(G,"salvaDadosDoToken(MAPA.toks.get('tO'),{ca:1,mon:{...MAPA.toks.get('tO').dados.mon,ca:'1'},hp:60})"); W(700)
    def ataca(alvo,flag=''):
        # dado preso em 10: com 1 natural o ataque erra, e errando a marca não vale mesmo
        E(P,"window.__sorteio=window.__sorteio||crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a.fill(9);0")
        E(P,"mudaFicha(f=>{f.insp=false;f.armas[0].flag='%s'});gravaEconomia(MAPA.toks.get('tA'),{ac:undefined,atq:undefined});fechaJanela();0"%flag); marca(alvo); W(300)
        A_(P,'atk',v='0'); W(1500); E(P,"crypto.getRandomValues=window.__sorteio;0")
        E(P,"act.dano()"); W(700); return M2(P)
    tx=ataca('tO'); ok('Trato: acertou montado, a montaria pode atacar ou se mover','Lobo' in tx and 'Garra' in tx and 'Mover' in tx,tx[:200])
    b_=P.locator('#modalroot button',has_text='Garra')
    if b_.count(): b_.first.click(); W(1500)
    ok('Trato: o ataque é da montaria e gasta a reação dela',E(P,"!!economiaDe(MAPA.toks.get('tL')).re") and livre(),E(P,"JSON.stringify(economiaDe(MAPA.toks.get('tL')))"))
    tx=ataca('tO'); ok('Trato: sem a reação da montaria não oferece','pode reagir' not in tx,tx[:100])
    E(P,"gravaEconomia(MAPA.toks.get('tL'),{re:undefined})"); W(); tx=ataca('tO','r'); ok('Trato: com arco não vale','pode reagir' not in tx,tx[:100])

    ok('nenhum erro nas páginas',not errs,errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
