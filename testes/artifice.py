"""Artífice na mesa (bloco G): Artilheiro, Ferreiro de Batalha, Alquimista e Armeiro. Uso: python testes/artifice.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.environ.get('HTML') or os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)
F=[0,0]
def ok(n,c,x=''):
    F[0 if c else 1]+=1; print(('ok   ' if c else 'FALHA')+' '+n+('' if c else '  >> '+str(x)))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--process-per-site']); cx=b.new_context(viewport={'width':1400,'height':900},reduced_motion='reduce')
    VJ={'v':''};cx.route('**/*',lambda r:r.fulfill(body=json.dumps(VJ),content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h,content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs=[]
    def novo(u):
        g=cx.new_page(); g.on('pageerror',lambda e:(errs.append(u+': '+str(e)),print('ERRO',u,e))); return g
    s=novo('seed'); s.goto('http://forja.test/?u=seed'); s.wait_for_timeout(500)
    s.evaluate('''()=>{const f=window.__ev("exemplo()||Object.values(fichas)[0]");}''')
    ex=s.evaluate('''()=>window.__ev(`JSON.stringify((()=>{const f=arrumaFicha(clone(Object.values(fichas)[0]));return f})())`)''')
    f = json.loads(ex)
    f.update(dono='ana', id='fA', nome='Lia', sis='2024', classes=[{'c': 'artifice', 'n': 5, 'sk': 'tce_artilheiro'}], slots={}, res={}, magias=[], esc={}, itens=[], armas=[], dmgX={}, sit={}, pactUsed=0)
    f['attr'] = {'for': 10, 'des': 12, 'con': 14, 'int': 18, 'sab': 10, 'car': 8}
    T=lambda i,n,x,y,**k:dict(id=i,sessao='S',dono=k.get('dono','gm'),membro=k.get('membro'),nome=n,cor=None,img=None,img2=None,x=x,y=y,tam=1,oculto=False,dados=k.get('dados',{}))
    mon={'desl':'9 m','at':{'for':16,'des':10,'con':10,'int':8,'sab':8,'car':8},'nd':'1','ac':[{'n':'Garra','atk':'auto','a':'for','dano':'1d6+mod','td':'cortante','t':''}],'imuC':'Envenenado','pv':'60','ca':'12'}
    db={'sessoes':[{'id':'S','nome':'Mesa','mestre':'gm','tema':None,'tema_v':0}],'registros':[{'user_id':'ana','kind':'ficha','id':'fA','data':{**f,'updatedAt':1}}],
     'sessao_membros':[{'user_id':'gm','nick':'gm','ficha_id':None,'sessao':'S'},{'user_id':'ana','nick':'ana','ficha_id':'fA','sessao':'S'}],
     'sessao_mapa':[{'sessao':'S','v':1,'iv':0,'w':1500,'h':1050,'grade':{'on':True,'cel':70,'ox':0,'oy':0,'m':1.5,'cor':'escura'},'fog':''}],
     'sessao_tokens':[T('tA','Lia',315,315,dono='ana',membro='ana'),T('tO','Orc',385,315,dados={'hp':60,'max':60,'ca':12,'mon':mon,'cond':[]}),T('tG','Goblin',735,315,dados={'hp':60,'max':60,'ca':12,'cond':[]}),T('tB','Beto',455,315,dono='gm',dados={'hp':30,'max':30,'ca':12,'cond':[],'lado':'ali'})]}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}',db); s.close()
    G=novo('gm');G.goto('http://forja.test/?u=gm#sessao');P=novo('ana');P.goto('http://forja.test/?u=ana#sessao');P.wait_for_timeout(1200)
    E=lambda g,x:g.evaluate('s=>window.__ev(s)',x)
    A_=lambda g_,a,**d:(g_.evaluate('([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev("act")[a](b,{target:b})}',[a,d]),g_.wait_for_timeout(250))
    W=lambda n=500:P.wait_for_timeout(n)
    for g in (G, P): E(g, "abaDaSessao='mapa';desenhaMesa()")
    W(900)
    J = lambda g, x: json.loads(E(g, 'JSON.stringify(' + x + ')'))
    # troca a subclasse e o nível da ficha da mesa, com tudo descansado
    def vira(sk, n, **mais):
        extra = {'classes': [{'c': 'artifice', 'n': n, 'sk': sk}], 'res': {}, 'slots': {}, 'armas': [], 'esc': {}, 'elixires': [], 'dmgX': {}, **mais}
        E(P, "idDaFichaAberta=minhaFicha().id;mudaFicha(f=>{Object.assign(f," + json.dumps(extra) + ");f.pv.atual=10;f.pv.temp=0})"); W(600)
    alvos = lambda *ids: E(P, "marcaAlvos(" + json.dumps(list(ids)) + ")")
    ficha = lambda x: J(P, "(()=>{const f=minhaFicha(),c=calcula(f);return " + x + "})()")
    token = lambda tipo: J(P, "criaturasDoArtifice(minhaFicha(),'%s').map(t=>({id:t.id,x:t.x,y:t.y,...t.dados}))" % tipo)
    limpa = lambda: (E(G, "[...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv').forEach(o=>apagaObjetos(o.id))"), W(300))
    salva = lambda nome: J(G, "([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome==='%s').map(o=>o.dados)[0])||null" % nome)
    livre = lambda: E(P, "fechaJanela();COMBATE.livre=false;MAPA.dnPend=null;COMBATE.pend=null")

    # ---- Artilheiro
    vira('tce_artilheiro', 5)
    ok('recurso do canhão tem o botão', ficha("botoesDoArtifice(f,recursoDoArtifice(f,'Canhão Místico'),'').includes('artcanhoes')"))
    A_(P, 'artcanhao', t='balista'); W(900)
    c = token('canhao')
    ok('canhão no mapa: CA 18, 5 × nível de PV, gasta o uso do dia', len(c) == 1 and c[0]['ca'] == 18 and c[0]['hp'] == 25 and ficha("sobraNoArtifice(f,recursoDoArtifice(f,'Canhão Místico'))") == 0, c)
    A_(P, 'artcanhao', t='chamas'); W(500)
    ok('antes do 15º, um canhão por vez', len(token('canhao')) == 1)
    cid = c[0]['id']
    alvos('tO'); E(P, "window.__d20=null;window.__o=rolaD20;rolaD20=(l,b,x)=>{window.__d20=[l,b,x]}")
    A_(P, 'artdispara', k=cid); r = J(P, "window.__d20&&[__d20[0],__d20[1],__d20[2].after.expr,__d20[2].ef.mt,calcula(minhaFicha()).casters[0].atk]")
    ok('Balista: ataque mágico, 2d8 e empurra 1,5 m', r and r[1] == r[4] and r[2] == '2d8' and r[3] == 1.5, r)
    E(P, "rolaD20=window.__o"); livre()
    A_(P, 'artdispensa', k=cid); W(700)
    ok('dispensar tira o canhão do mapa', len(token('canhao')) == 0)
    A_(P, 'artcanhao', t='chamas'); W(900)
    c = token('canhao'); ok('sem uso do dia, gasta o menor espaço', len(c) == 1 and ficha('f.slots["1"]') == 1, ficha('f.slots'))
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60})"); alvos('tO', 'tG'); A_(P, 'artdispara', k=c[0]['id']); W(700)
    s = salva('Lança-chamas')
    ok('Lança-chamas: DES, 2d8 de fogo, só quem está a 4,5 m', s and s['at'] == 'des' and s['alvos'] == ['tO'] and s['dano']['expr'] == '2d8' and s['dano']['metade'], s); limpa()
    vira('tce_artilheiro', 15); alvos()
    E(P, "salvaDadosDoToken(criaturasDoArtifice(minhaFicha(),'canhao')[0],{hp:0})"); W(400)
    ok('canhão destruído não dispara', E(P, "canhaoNoAlcance(minhaFicha(),'%s')" % c[0]['id']) is None)
    A_(P, 'artdispensa', k=c[0]['id']); W(600)
    A_(P, 'artcanhao', t='protetor'); W(900); A_(P, 'artcanhao', t='chamas'); W(900)
    c = token('canhao'); ok('15º: dois canhões, em quadrados diferentes', len(c) == 2 and all(x['forte'] for x in c) and (c[0]['x'], c[0]['y']) != (c[1]['x'], c[1]['y']), [(x['x'], x['y']) for x in c])
    prot = [x for x in c if x['canT'] == 'protetor'][0]; cham = [x for x in c if x['canT'] == 'chamas'][0]
    A_(P, 'artdispara', k=prot['id']); W(700)
    ok('Protetor: PV temporários para você', ficha('f.pv.temp') >= 5, ficha('f.pv.temp'))
    ok('Posição Fortificada: meia cobertura a até 3 m, só para aliados', E(P, "canhaoDaCobertura(MAPA.toks.get('tA'))") and not E(P, "canhaoDaCobertura(MAPA.toks.get('tO'))") and E(P, "vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).cob") == 2, E(P, "vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).cob"))
    P.screenshot(path=os.path.join(SAIDA, 'artifice_canhao.png'))
    A_(P, 'artdetona', k=cham['id']); W(900)
    s = salva('Canhão detonado')
    ok('Detonar: 3d8 de energia em quem está a 6 m, e o canhão some', s and s['dano']['expr'] == '3d8' and 'tO' in s['alvos'] and 'tG' not in s['alvos'] and len(token('canhao')) == 1, s); limpa()
    A_(P, 'artdispensa', k=prot['id']); W(500)
    r = ficha("""(()=>{const m={nome:'Raio de Fogo',cls:'artifice',nv:0},l=(t,k)=>({tipo:t,kind:k});const d=(m,x)=>danoDoArtificeNaMagia(f,c,x,m,'1d10');
      return [d(m,l('fogo','ATQ')),d(m,l('','CURA')),d({...m,cls:'mago'},l('fogo','ATQ'))]})()""")
    ok('Arma de Fogo Arcana: +1d8 no dano das magias de artífice', r == ['1d10+1d8', '1d10', '1d10'], r)

    # ---- Ferreiro de Batalha
    vira('tce_ferreiro', 9)
    A_(P, 'artdefensor', t='novo'); W(900)
    d = token('defensor')
    ok('Defensor de Aço: CA 15, 2 + INT + 5 × nível', len(d) == 1 and d[0]['ca'] == 15 and d[0]['hp'] == 2 + ficha('c.m.int') + 45, d)
    ac = d[0]['mon']['ac'][0]; ok('Dilacerar: o seu ataque mágico, 1d8 + proficiência', ac['atk'] == ficha('c.casters[0].atk') and ac['dano'] == '1d8+4', ac)
    E(P, "salvaDadosDoToken(defensorDe(minhaFicha()),{hp:10})"); W(400); alvos(); A_(P, 'artreparo'); W(600)
    ok('Reparo cura o defensor e conta no dia', token('defensor')[0]['hp'] >= 16 and ficha('f.res.art_reparo') == 1, [token('defensor')[0]['hp'], ficha('f.res')])
    E(P, "window.__a=null;window.__o=abreAtaqueDoToken;abreAtaqueDoToken=(t,i)=>{window.__a=[t.id,i]}"); alvos('tO'); A_(P, 'artcomanda')
    ok('Comandar abre o Dilacerar do defensor', J(P, 'window.__a') == [d[0]['id'], 0]); E(P, "abreAtaqueDoToken=window.__o")
    # Desviar Ataque: o atacante precisa estar a 1,5 m do defensor
    E(P, "(()=>{const t=defensorDe(minhaFicha());t.x=385;t.y=385})()")
    op = lambda alvo: J(P, "opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('%s'),{v:9,q:{s:'tO',t:16,n:12,ca:14,m:0}}).map(o=>o.n)" % alvo)
    ok('Desviar Ataque aparece para proteger você', 'Desviar Ataque (Defensor de Aço)' in op('tA'), op('tA'))
    # com a iniciativa ligada, quem gasta a reação é o defensor
    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO']].forEach(([id,n,v,tok,u])=>gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}))"); W(700)
    did = d[0]['id']; E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:true,r:1,vez:'ie-tO',cid:'c1',tt:{'ie-tO':1,'ie-S-ana':1}}})"); W(800)
    E(P, "defensorNaIniciativa(MAPA.toks.get('tA'),defensorDe(minhaFicha()))"); W(500)
    ok('o defensor entra na iniciativa logo depois de você', E(P, "entradasDaIniciativa().some(e=>e.dados.tok==='%s'&&e.dados.v===20&&e.dados.d<0)" % did))
    r = J(P, "(()=>{const o=opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tA'),{v:9,q:{s:'tO',t:16,n:12,ca:14,m:0}}).find(x=>/Desviar/.test(x.n));o.fx(9);gravaEconomia(MAPA.toks.get('tA'),{re:1});return 1})()"); W(500)
    r = J(P, "[!!economiaDe(MAPA.toks.get('tA')).re,!!MAPA.toks.get('%s').dados.reagiu]" % did)
    ok('a reação gasta é a do defensor, não a sua', r == [False, True], r); ok('defensor sem reação não desvia de novo', 'Desviar Ataque (Defensor de Aço)' not in op('tA'))
    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}})"); W(500)
    E(P, "(()=>{const t=defensorDe(minhaFicha());t.x=1085;t.y=805})()"); ok('longe do atacante, não', 'Desviar Ataque (Defensor de Aço)' not in op('tA'))
    # INT e Descarga
    r = ficha("""(()=>{const w={nome:'Espada longa',dado:'1d8',flag:'',attr:'auto',bonus:1},n={...w,bonus:0};
      return [contaDoAtaque(f,w,c).a,contaDoAtaque(f,n,c).a,contaDoAtaque(f,{...w,attr:'for'},c).a,
      danosExtras(f,c).filter(o=>o.id==='descarga').map(o=>[o.e,o.w(dadosDaArma(w,{a:'for'})),o.w(dadosDaArma(n,{a:'for'}))])]})()""")
    ok('INT só com arma mágica no automático; Descarga 2d6 só com arma mágica', r == ['int', 'for', 'for', [['2d6', True, False]]], r)
    r = ficha("situacaoOpcoes({...f,armas:[]},{nome:'Espada longa',dado:'1d8',flag:'',attr:'auto',bonus:1},MAPA.toks.get('tA'),['tO'],()=>0).map(o=>o.n)")
    ok('Descarga é oferecida ao acertar', 'Descarga Arcana' in r, r)
    pv = ficha('f.pv.atual'); alvos(); A_(P, 'artdescura'); W(500)
    ok('Descarga: a outra metade cura', ficha('f.pv.atual') > pv and ficha("sobraNoArtifice(f,recursoDoArtifice(f,'Descarga Arcana'))") == 3, ficha('f.pv.atual'))
    E(P, "salvaDadosDoToken(defensorDe(minhaFicha()),{hp:0})"); W(400); A_(P, 'artdefensor', t='volta'); W(700)
    ok('Reanimar gasta um espaço e volta com os PV cheios', token('defensor')[0]['hp'] == 51 and ficha('f.slots["1"]') == 1, [token('defensor')[0]['hp'], ficha('f.slots')])
    vira('tce14_ferreiro', 15, sis='2014'); ok('15º (e 2014): CA 17 e Descarga de 4d6', ficha("[monstroDoDefensor(f,c).ca,dadosDaDescarga(f)]") == [17, '4d6'])
    E(P, "tokenApagar([defensorDe(minhaFicha()).id])"); W(400)

    # ---- Alquimista
    vira('tce_alquimista', 9, sis='2024'); alvos()
    A_(P, 'artelixir', t='d6'); W(300)
    ok('sortear faz um elixir e gasta o do dia', len(ficha('f.elixires')) == 1 and ficha("sobraNoArtifice(f,recursoDoArtifice(f,'Elixir Experimental'))") == 1, ficha('f.elixires'))
    P.screenshot(path=os.path.join(SAIDA, 'artifice_elixir.png'))
    A_(P, 'artelixir', t='3'); W(300); ok('escolher gasta um espaço', ficha('f.elixires')[-1] == '3' and ficha('f.slots["1"]') == 1)
    A_(P, 'artbebe', v='1'); W(700)
    r = J(P, "efeitosDoToken(MAPA.toks.get('tA')).map(e=>[e.n,e.ca])")
    ok('Resiliência: +1 CA no token, PV temporários do 9º e o elixir some', ['Elixir: Resiliência', 1] in r and ficha('f.pv.temp') >= 6 and len(ficha('f.elixires')) == 1, [r, ficha('f.pv.temp')])
    pv = ficha('f.pv.atual'); E(P, "mudaFicha(f=>{f.elixires=['1']})"); A_(P, 'artbebe', v='0'); W(600)
    ok('elixir de Cura recupera PV', ficha('f.pv.atual') > pv)
    E(P, "salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['cego']})"); W(400); A_(P, 'artmagia', r=ficha("recursoDoArtifice(f,'Restauração Menor').id")); W(900)
    ok('Restauração Menor sem espaço tira a condição', 'cego' not in (J(P, "MAPA.toks.get('tA').dados.cond") or []) and ficha("sobraNoArtifice(f,recursoDoArtifice(f,'Restauração Menor'))") == 3, J(P, "MAPA.toks.get('tA').dados.cond"))
    r = ficha("""(()=>{const m={nome:'x',cls:'artifice',nv:1},d=(t,k)=>danoDoArtificeNaMagia(f,c,{tipo:t,kind:k},m,'1d8');return [d('ácido','ATQ'),d('frio','ATQ'),d('','CURA')]})()""")
    ok('Sábio Alquímico: + INT em cura, ácido, fogo, necrótico e veneno', r == ['1d8+4', '1d8', '1d8+4'], r)
    E(P, "mudaFicha(f=>{f.elixires=['1','2']})"); E(P, "act.longo()"); W(500); ok('descanso longo leva os elixires', not ficha('f.elixires||null'), ficha('f.elixires||null'))
    vira('tce_alquimista', 15); E(P, "mudaFicha(f=>{f.pv.atual=1})"); A_(P, 'artmagia', r=ficha("recursoDoArtifice(f,'Cura (').id")); W(700)
    ok('Cura (15º): 70 PV', ficha('f.pv.atual') == min(71, ficha('c.pv')), ficha('f.pv.atual'))
    ok('Maestria Química: resiste a ácido e veneno e não fica envenenado', ficha("defesasDaFicha(f).filter(d=>d.on&&d.tp==='res').flatMap(d=>d.t).filter(t=>t==='ácido'||t==='veneno').length") >= 2 and ficha("!!condicaoImunidadeFicha(f).envenenado"))

    # ---- Armeiro
    vira('tce_armeiro', 5, esc={'modeloArm': ['guardiao']}); E(P, "sincronizaArmasDaArmadura(minhaFicha())"); W(300)
    r = ficha("[f.armas.map(w=>w.nome),contaDoAtaque(f,f.armas[0],c).a,contaDoAtaque(f,f.armas[0],c).dmg]")
    ok('Guardião: manoplas com INT', r == [['Manoplas Trovejantes'], 'int', '1d8+4'], r)
    E(P, "armaduraAcertou(minhaFicha(),MAPA.toks.get('tA'),['tO'],minhaFicha().armas[0])"); W(900)
    r = J(G, "[vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tB')).d,vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).d]")
    ok('quem foi acertado tem desvantagem contra os outros', 'Manoplas Trovejantes' in r[0] and 'Manoplas Trovejantes' not in r[1], r)
    E(P, "mudaFicha(f=>{f.pv.temp=0})"); A_(P, 'artcampo', r=ficha("recursoDoArtifice(f,'Campo Defensivo').id")); W(400)
    ok('Campo Defensivo: um só recurso, PV temporários = nível', ficha('f.pv.temp') == 5 and ficha("recursosDaFicha(f,c).filter(r=>/Campo Defensivo/.test(r.n)).length") == 1, ficha('f.pv.temp'))
    vira('tce_armeiro', 15, esc={'modeloArm': ['guardiao']}); alvos('tO'); A_(P, 'artpuxao', r=ficha("recursoDoArtifice(f,'Puxão').id")); W(700)
    s = salva('Puxão do Guardião'); ok('Puxão: FOR ou puxa 7,5 m', s and s['at'] == 'for' and s['ef']['mt'] == -7.5, s); limpa()
    vira('tce_armeiro', 15, esc={'modeloArm': ['infiltrador']}); E(P, "sincronizaArmasDaArmadura(minhaFicha())"); W(300)
    r = ficha("[f.armas.map(w=>w.nome),alcanceDaArma(f.armas[0]).r,(c.it.skv||{}).furt,c.it.desl,danosExtras(f,c).filter(o=>o.id==='raio_arm'&&o.w(dadosDaArma(f.armas[0],{a:'int'}))).length]")
    ok('Infiltrador: lançador 27/90 m, +1,5 m, vantagem em Furtividade e +1d6', r == [['Lançador de Raios'], [27, 90], 1, 1.5, 1], r)
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{efs:[]})"); W(400); E(P, "armaduraAcertou(minhaFicha(),MAPA.toks.get('tA'),['tO'],minhaFicha().armas[0])"); W(900)
    r = J(G, "[vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA')).d,vantagemNoAtaque(MAPA.toks.get('tB'),MAPA.toks.get('tO')).v]")
    ok('15º: o alvo brilha', 'Brilho do Infiltrador' in r[0] and any('Brilho' in x for x in r[1]), r)

    # outras classes não mudam
    vira('x', 5, classes=[{'c': 'mago', 'n': 5, 'sk': ''}]); E(P, "sincronizaArmasDaArmadura(minhaFicha())")
    ok('outra classe: sem armas, sem botões, sem dano extra', ficha("[f.armas.length,botoesDoArtifice(f,{id:'x',n:'Canhão Místico'},''),fontesDoArtifice(f).length,danosExtras(f,c).filter(o=>o.id==='descarga'||o.id==='raio_arm').length]") == [0, '', 0, 0])
    ok('sem erros na página', not errs, errs)
    b.close()
print(F); sys.exit(1 if F[1] else 0)
