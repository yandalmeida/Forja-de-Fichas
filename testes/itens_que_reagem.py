"""Itens que agem na reação (40-ficha/214): Emblema Guardião, Afiador de Mente e Bastão da Retribuição.
Uso: python testes/itens_que_reagem.py"""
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

    CAIXAS = "[...document.querySelectorAll('.reanao')].map(x=>x.parentElement.innerText).join(' ')"
    tela = lambda: E(P, CAIXAS)
    pv = lambda: E(P, 'minhaFicha().pv.atual')
    gastas = lambda quando: E(P, "(()=>{const o=poderesDosItens(minhaFicha()).find(o=>o.p.reage==='%s');return +(minhaFicha().res||{})['ip_'+o.p.id]||0})()" % quando)
    livre = lambda: E(P, "!economiaDe(MAPA.toks.get('tA')).re")

    def poe(chave, sint=True, usadas=0):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(1300)  # a pergunta de antes não pode sobrar para o próximo caso
        E(P, "idDaFichaAberta='fA';mudaFicha(f=>{f.itens=[];f.res={};adicionaItem(f,'%s');const x=f.itens[0];x.eq=true;x.sint=%s;f.res['ip_'+poderesDoItem(x)[0].id]=%d;f.pv.atual=40;f.conc='';f.insp=false});gravaEconomia(MAPA.toks.get('tA'),{re:undefined});fechaReacao()" % (chave, 'true' if sint else 'false', usadas)); W(900)

    def escolhe(texto):
        P.locator('button', has_text=texto).last.click(); W(1500)

    # ---- Emblema Guardião ----
    critico = lambda alvo: (E(G, "danoAplica('%s',20,'cortante','Garra',false,true,true,{t:25,n:20,m:0,a:20,ca:12,s:'tO',c:true,vn:12,vt:20})" % alvo), W(1100))
    poe('m_tc_emblema'); critico('tA'); ok('Emblema: crítico em mim, a mesa pergunta', 'Emblema Guardião' in tela(), tela())
    escolhe('Emblema Guardião'); ok('entra o dano sem o crítico', pv() == 28, pv()); ok('gasta 1 carga e a reação', gastas('critico') == 1 and not livre(), gastas('critico'))
    poe('m_tc_emblema'); hp = lambda: E(G, "MAPA.toks.get('tB').dados.hp"); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{hp:40})"); W(); critico('tB'); ok('crítico no aliado a 1,5 m: pergunta', 'Emblema Guardião' in tela(), tela())
    escolhe('Emblema Guardião'); ok('e o aliado sofre só o dano normal', hp() == 28 and gastas('critico') == 1, [hp(), gastas('critico')])
    poe('m_tc_emblema'); E(G, "danoAplica('tA',7,'cortante','Garra',false,true,0,{t:23,n:15,ca:12,s:'tO',c:true})"); W(900); ok('acerto comum: não pergunta', 'Emblema' not in tela(), tela())
    poe('m_tc_emblema', sint=False); critico('tA'); ok('sem sintonia: não pergunta', 'Emblema' not in tela(), tela())
    poe('m_tc_emblema', usadas=3); critico('tA'); ok('sem cargas: não pergunta', 'Emblema' not in tela(), tela())
    # mesma falha, achada junto: a habilidade do clérigo da Sepultura não era oferecida quando o crítico era nela mesma
    semItem = "idDaFichaAberta='fA';mudaFicha(f=>{f.itens=[];f.res={};f.pv.atual=40;f.classes=[{c:'%s',n:6,sk:'%s'}]});gravaEconomia(MAPA.toks.get('tA'),{re:undefined});fechaReacao()"
    E(P, semItem % ('clerigo', 'xge14_sepultura')); W(900); critico('tA'); ok('Sentinela na Porta da Morte vale também para si', 'Sentinela na Porta' in tela(), tela())
    P.click('.reanao'); W(1200); E(P, semItem % ('guerreiro', '')); W()

    # ---- Bastão da Retribuição ----
    bate = lambda **k: (E(G, "danoAplica('tA',7,'cortante','Garra',false,true,0,%s)" % json.dumps({'t': 23, 'n': 15, 'ca': 12, 's': 'tO', 'c': True, **k})), W(1000))
    poe('m_eg_bastao_retribuicao'); bate(); ok('Bastão: ao sofrer dano, a mesa pergunta', 'Bastão da Retribuição' in tela(), tela())
    escolhe('Bastão da Retribuição'); W(1500)
    pedido = json.loads(E(G, "JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome==='Bastão da Retribuição').map(o=>o.dados))"))
    ok('o dano entra e o atacante faz DES CD 13 contra 2d10 elétrico', pv() == 33 and len(pedido) == 1 and pedido[0]['at'] == 'des' and pedido[0]['cd'] == 13 and pedido[0]['alvos'] == ['tO'] and pedido[0]['dano']['tipo'] == 'elétrico', [pv(), pedido])
    ok('gasta 1 das 3 cargas e a reação', gastas('dano') == 1 and not livre(), gastas('dano'))
    poe('m_eg_bastao_retribuicao'); bate(c=False, s='tG'); ok('de longe, a até 18 m, também', 'Bastão da Retribuição' in tela(), tela())
    ok('quem já tinha o bastão na ficha passa a ter o dano certo e a recarga', json.loads(E(P, "JSON.stringify(poderesDoItem({k:'m_eg_bastao_retribuicao',pw:[{id:'velho',ef:'sv',cg:1,sv:{tipo:'energia'}}]})[0])")).get('max') == 3)

    # dano sem ataque (magia com salvaguarda, sopro): a mesa sabe quem causou
    def salva(src='tO'):
        E(G, "pedeSalvaguarda({alvos:['tA'],at:'des',cd:40,nome:'Bola de Fogo',src:%s,dano:{expr:'7',tipo:'fogo',metade:true}})" % json.dumps(src)); W(1200)
        P.locator('#svpm button', has_text='Rolar').first.click(); W(1500)
        pedida = E(G, "[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome==='Bola de Fogo').sort((a,b)=>b.dados.ts-a.dados.ts)[0].id")
        A_(G, 'svdano', v=pedida, ok='1'); W(1500)
    poe('m_eg_bastao_retribuicao'); salva(); ok('dano de magia com salvaguarda: também pergunta', 'Bastão da Retribuição' in tela(), tela())
    escolhe('Bastão da Retribuição'); ok('e quem conjurou faz a salvaguarda', E(G, "[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome==='Bastão da Retribuição').filter(o=>o.dados.alvos[0]==='tO').length") == 2 and gastas('dano') == 1, gastas('dano'))
    poe('m_eg_bastao_retribuicao'); salva('ambiente'); ok('armadilha não tem dono: não pergunta', 'Bastão' not in tela() and pv() < 40, [tela(), pv()])
    opcoes_ao_dano = lambda ajuste, fonte: json.loads(E(P, "(()=>{const f=clone(minhaFicha());f.itens=[];(f=>{%s})(f);return JSON.stringify(reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),7,'fogo',null,'Bola de Fogo',%s).map(o=>[o.n,o.contra||'']))})()" % (ajuste, json.dumps(fonte))))
    infernal = "f.classes=[{c:'bruxo',n:5,sk:''}];f.magias=[{nome:'Repreensão Infernal',nv:1,prep:true}];f.pactUsed=0"
    ok('Repreensão Infernal responde a qualquer dano, contra quem o causou', ['Repreensão Infernal', 'tO'] in opcoes_ao_dano(infernal, 'tO') and not opcoes_ao_dano(infernal, 'ambiente') and not opcoes_ao_dano(infernal, 'tA'), opcoes_ao_dano(infernal, 'tO'))
    golias = "f.sis='2024';f.especie='golias';f.espEsc='tempestade'"
    ok('golias da Tempestade também', any('Tempestade' in o[0] for o in opcoes_ao_dano(golias, 'tO')) and not any('Tempestade' in o[0] for o in opcoes_ao_dano(golias, None)), opcoes_ao_dano(golias, 'tO'))

    # ---- Afiador de Mente ----
    poe('m_ef_afiador'); E(P, "mudaFicha(f=>{f.conc='Bênção'})"); W()
    E(P, 'semConcentracaoRola(30,false);0'); W(900); ok('Afiador: falhou na concentração, a mesa pergunta', 'Afiador de Mente' in tela(), tela())
    escolhe('Afiador de Mente'); ok('mantém a concentração, com 1 carga e a reação', E(P, 'minhaFicha().conc') == 'Bênção' and gastas('concentracao') == 1 and not livre(), [E(P, 'minhaFicha().conc'), gastas('concentracao')])
    opcoes = lambda at, conc: json.loads(E(P, "JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'%s',{tot:5,cd:15,n:3,b:2%s},new Set()).map(o=>o.n))" % (at, ',concentracao:1' if conc else '')))
    ok('reação já usada: não oferece', 'Afiador de Mente' not in opcoes('con', True), opcoes('con', True))
    poe('m_ef_afiador'); ok('outra salvaguarda de CON: não oferece', 'Afiador de Mente' in opcoes('con', True) and 'Afiador de Mente' not in opcoes('con', False))
    # o Anel da Evasão tinha a mesma falta: usava a carga sem gastar a reação
    E(P, "mudaFicha(f=>{f.itens=[{k:'anel_evasao',n:'Anel da Evasão',eq:true,sint:true,max:3,cg:3}]})"); W(); tem = opcoes('des', False); E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:1})"); W()
    ok('Anel da Evasão: só com a reação livre', 'Anel da Evasão' in tem and 'Anel da Evasão' not in opcoes('des', False), [tem, opcoes('des', False)])

    poe('m_ef_afiador', usadas=4); E(P, 'act.longo()'); W(700); a = gastas('concentracao'); poe('m_tc_emblema', usadas=3); E(P, 'act.longo()'); W(700)
    ok('descanso longo: 1d4 no Afiador, tudo no Emblema', a in (0, 1, 2, 3) and gastas('critico') == 0, [a, gastas('critico')])
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
