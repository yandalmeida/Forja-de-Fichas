"""Artífice de 2024 (Eberron: Forja do Artífice): a classe, os planos de itens e as cinco subclasses, na ficha e na mesa.
Uso: python testes/artifice_2024.py"""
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
    f.update(dono='ana', id='fA', nome='Lia', sis='2024', classes=[{'c': 'artifice', 'n': 5, 'sk': ''}], packs=['ef24'], slots={}, res={}, magias=[], esc={}, itens=[], armas=[], dmgX={}, sit={}, pactUsed=0)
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


    nomes = lambda: ficha("Array.from({length:20},(_,i)=>i+1).flatMap(l=>REGRAS_DND.doNivel('artifice',l,f.classes[0].sk,edicaoDaClasse(f,'artifice')).map(t=>t.n))")
    # ---- qual versão a ficha usa
    vira('', 1, packs=['ef24'], sis='2024')
    ok('só com a Forja do Artífice ligada, a classe aparece na lista', E(P, "especieLiberada({sis:'2024',packs:['ef24']},CLASSES.artifice)") and not E(P, "especieLiberada({sis:'2014',packs:['ef24']},CLASSES.artifice)") and not E(P, "especieLiberada({sis:'2024',packs:[]},CLASSES.artifice)"))
    n = nomes(); ok('a classe nova: Funileiro, Replicar, Ajustar e Artifício Avançado', all(x in n for x in ['Magia do Funileiro', 'Replicar Item Mágico', 'Ajustar Item Mágico', 'Artifício Avançado', 'Dádiva Épica']) and 'Infundir Item' not in n, n)
    vira('tce_armeiro', 9, packs=['tce', 'ef24']); n = nomes()
    ok('quem já tem subclasse da Tasha continua com a antiga', 'Infundir Item' in n and 'Magia do Funileiro' not in n and ficha("escGrupos(f).some(g=>g.g.id==='infusoes')") and ficha("planosDoArtificeHTML(f)") == '', n[:6])
    vira('tce14_armeiro', 9, sis='2014', packs=['tce']); ok('2014 também', 'Infundir Item' in nomes())
    vira('ef24_armeiro', 9, sis='2024', packs=['ef24'])
    ok('subclasses novas na lista, com o livro', ficha("Object.keys(REGRAS_DND.SUB.artifice).filter(k=>/^ef24_/.test(k)).length") == 5)
    t = lambda sk, c='artifice', sis='2024': ficha("(()=>{const x=treinoDe({...f,sis:'%s',classes:[{c:'%s',n:5,sk:'%s'}]});return [x.p,x.fontes.map(z=>z[1].join()).join()]})()" % (sis, c, sk))
    ok('Armeiro: armadura pesada (nova e da Tasha)', t('ef24_armeiro')[0] and t('tce_armeiro')[0])
    ok('Ferreiro: armas marciais; Artilheiro: só as marciais à distância', 'armas marciais' in t('ef24_ferreiro')[1] and 'Mosquete' in t('ef24_artilheiro')[1] and 'armas marciais' not in t('ef24_artilheiro')[1], [t('ef24_ferreiro'), t('ef24_artilheiro')])
    ok('o mesmo erro nas outras classes: clérigo da Forja e da Vida (2014)', t('xge_forja', 'clerigo')[0] and t('phb14_vida', 'clerigo', '2014')[0] and not t('luz', 'clerigo')[0])

    # ---- números da classe
    r = []
    for nv in (1, 9, 14, 20):
        vira('ef24_ferreiro' if nv > 2 else '', nv); r.append(ficha("[limiteMagia(f,c,c.casters[0]).n,truquesConhecidos(c.casters[0]),limiteDeSintonia(f),planosConhecidos(f),itensAoMesmoTempo(f)]"))
    ok('preparadas, truques, sintonia, planos e itens por nível', r == [[2, 2, 3, 0, 0], [9, 2, 3, 5, 3], [11, 4, 5, 7, 5], [15, 4, 6, 8, 6]], r)
    rest = lambda nv: (vira('ef24_ferreiro', nv), ficha("recursosDaFicha(f,c).find(r=>r.id==='lampejo').rest"))[1]
    ok('Lampejo: longo no 7º, 1 uso no curto no 14º', rest(7) == 'longo' and rest(14) == 'curto1', [rest(7), rest(14)])
    ok('Consertar vem com a classe', ficha("f.magias.some(m=>m.nome==='Consertar'&&m.tag==='sempre')"))
    ok('todas as magias das subclasses existem', E(P, "Object.entries(REGRAS_DND.SUB.artifice).filter(([k])=>/^ef24_/.test(k)).flatMap(([,s])=>Object.values(s.mag).flat()).filter(n=>!MAGIAS_DND.porNome[n.toLowerCase()]).join()") == '')
    ok('itens dos planos e do Funileiro existem', E(P, "[...Object.values(ARTIF.PLANOS).flat(),...ARTIF.MIUDEZAS].filter(k=>!TALENTOS_E_ITENS.I[k]).join()") == '')

    # ---- planos
    vira('ef24_ferreiro', 6, planosArt=[], itens=[], defesa=[], artFeitos=0)
    pos = lambda: ficha("planosPossiveis(f)")
    p6 = pos(); ok('6º: planos do 2º e do 6º, itens comuns, sem os do 10º', 'm_ef_afiador' in p6 and 'esc1' in p6 and 'arm1' in p6 and 'esc2' not in p6 and ficha("planosPossiveis(f).filter(k=>TALENTOS_E_ITENS.I[k].rar==='comum').length") > 20, p6)
    ok('nada de poção comum nem de incomum aberto antes do 10º', ficha("planosPossiveis(f).filter(k=>/^Poção/.test(TALENTOS_E_ITENS.I[k].n)).length") == 0 and 'm_manto_prot' not in p6)
    for k in ['esc1', 'm_ef_afiador', 'm_varinha_mm', 'm_arma1', 'm_bolsa']: A_(P, 'planoaprende', v=k)
    ok('aprende 5 planos no 6º', len(ficha('f.planosArt')) == 5 and 'Aprender plano' not in ficha('planosDoArtificeHTML(f)'))
    A_(P, 'planocria', v='esc1'); ok('cria o escudo +1, que vai para as defesas', ficha("f.defesa.filter(x=>x.art).map(x=>[x.t,x.bonus])") == [['escudo', 1]], ficha('f.defesa'))
    A_(P, 'planocria', v='m_ef_afiador'); ok('item com sintonização já vem sintonizado e em uso', ficha("f.itens.filter(x=>x.art).map(x=>[x.k,x.sint,x.eq])") == [['m_ef_afiador', True, True]], ficha('f.itens'))
    A_(P, 'planocria', v='m_bolsa'); ok('só dois por descanso longo', ficha('itensCriados(f).length') == 2)
    E(P, 'act.longo()'); W(500); A_(P, 'planocria', v='m_varinha_mm'); W(200)
    A_(P, 'planocria', v='m_arma1'); ok('arma: pergunta em qual arma', P.locator('#planobase').count() == 1); P.locator('#planobase').select_option(label='Espada longa'); P.locator('[data-a=planobase]').click(); W(500)
    ok('arma +1 criada; passando de 3, some o mais antigo (o escudo)', ficha("f.armas.filter(x=>x.art).map(x=>[x.nome,x.bonus])") == [['Espada longa +1', 1]] and ficha('itensCriados(f).map(a=>a.k)') == ['m_ef_afiador', 'm_varinha_mm', 'm_arma1'] and ficha('f.defesa.filter(x=>x.art).length') == 0, ficha('itensCriados(f)'))
    A_(P, 'planocria', v='m_arma1'); ok('um item por plano', ficha('itensCriados(f).length') == 3)
    # Carregar
    E(P, "mudaFicha(f=>{f.itens.find(x=>x.k==='m_varinha_mm').cg=2;f.slots={}})"); A_(P, 'planoajusta', v='carregar'); bt = P.locator('#modalroot button', has_text='2º'); ok('Carregar: oferece só o item que gastou cargas', bt.count() == 1 and 'Afiador' not in P.locator('#modalroot').inner_text(), P.locator('#modalroot').inner_text())
    bt.click(); W(500); ok('devolve cargas iguais ao círculo e gasta o espaço', ficha("f.itens.find(x=>x.k==='m_varinha_mm').cg") == 4 and ficha('f.slots["2"]') == 1, ficha('f.slots'))
    E(P, "mudaFicha(f=>{const p=poderesDoItem(f.itens.find(x=>x.k==='m_ef_afiador'))[0];f.itens.find(x=>x.k==='m_ef_afiador').pw=[p];f.res['ip_'+p.id]=3})"); A_(P, 'planocarrega', v=ficha("itensCriados(f)[0].id"), l='2'); W(300); ok('vale também para cargas guardadas no poder do item', ficha("f.res['ip_'+poderesDoItem(f.itens.find(x=>x.k==='m_ef_afiador'))[0].id]") == 1, ficha('f.res'))
    # Transmutar e Drenar
    A_(P, 'planoajusta', v='transmutar'); P.locator('#modalroot button', has_text='Varinha de Mísseis Mágicos → Bolsa de Carga').click(); W(500)
    ok('Transmutar troca o item e gasta o uso', 'm_bolsa' in ficha('itensCriados(f).map(a=>a.k)') and 'm_varinha_mm' not in ficha('itensCriados(f).map(a=>a.k)') and ficha('f.res.transmutar') == 1, ficha('itensCriados(f)'))
    E(P, "mudaFicha(f=>{f.slots={}});abaDaFicha='magias';desenhaFicha()"); A_(P, 'planodrena', v=ficha("itensCriados(f).find(a=>a.k==='m_bolsa').id")); W(500)
    ok('Drenar: o item some e aparece um espaço de 2º a mais', ficha('itensCriados(f).length') == 2 and ficha('f.slots["2"]') == -1 and ficha("(espacosDeMagiaHTML(f,c).match(/de 2º círculo/g)||[]).length") == ficha('c.slots[1]') + 1, [ficha('f.slots'), ficha('c.slots')])
    A_(P, 'planotira', v='m_arma1'); ok('esquecer o plano apaga o item dele', ficha("f.armas.filter(x=>x.art).length") == 0 and 'm_arma1' not in ficha('f.planosArt'))
    # Funileiro
    vira('ef24_ferreiro', 6); A_(P, 'livroacao', v='funileiro', e='corda'); W(400); tem = ficha("f.itens.filter(x=>x.artTemp).map(x=>x.k)"); uso = ficha('f.res.funileiro'); E(P, 'act.longo()'); W(500)
    ok('Magia do Funileiro: cria, gasta um uso e some no descanso longo', tem == ['corda'] and uso == 1 and ficha("f.itens.filter(x=>x.artTemp).length") == 0, [tem, uso])
    # 9º do Armeiro
    vira('ef24_armeiro', 9); ok('Armeiro Aprimorado: mais um plano e mais um item', ficha('[planosConhecidos(f),itensAoMesmoTempo(f)]') == [6, 4])
    # Enganar a Morte
    vira('ef24_ferreiro', 20, planosArt=['m_bolsa'], itens=[], artFeitos=0); A_(P, 'planocria', v='m_bolsa'); W(300)
    ok('Enganar a Morte: gasta o item e fica com 20 PV', J(P, "(()=>{const f=clone(minhaFicha()),q=quedaDosLivros(f,calcula(f));return [q&&q.hp,itensCriados(f).length]})()") == [20, 0])
    vira('ef24_ferreiro', 11); ok('Item de Armazenar Magia: escolha de 1º a 3º, 2 × INT usos', ficha("(()=>{const r=escolhasDeMagia(f).find(r=>r.id==='armazenar');return [r.vezes(f),regraAceita(f,r,MAGIAS_DND.porNome['invisibilidade']),regraAceita(f,r,MAGIAS_DND.porNome['alarme'])]})()") == [8, True, False])
    A_(P, 'catmag', l='artifice', esc='armazenar', nv=''); W(500); E(P, "fechaJanela()")
    E(P, "mudaFicha(f=>{const r=escolhasDeMagia(f).find(r=>r.id==='armazenar');const m={nome:'Invisibilidade',nv:2,dano:'',prep:true,cls:'artifice',ab:'',tag:'sempre',auto:'nova'};f.magias.push(m);marcaEscolha(m,r,f)})"); W(300)
    A_(P, 'cast', v=str(ficha("f.magias.findIndex(m=>m.nome==='Invisibilidade')"))); W(400); tx = P.locator('#modalroot').inner_text(); ok('conjura só pelos usos do objeto', '8/8' in tx and 'Espaço de' not in tx, tx[:200]); E(P, 'fechaJanela()')

    # ---- Artilheiro
    vira('ef24_artilheiro', 9); A_(P, 'artcanhao', t='livre'); W(900); c = token('canhao'); ok('um canhão só, CA 18 e 45 PV', len(c) == 1 and c[0]['ca'] == 18 and c[0]['hp'] == 45 and c[0]['mon']['nome'] == 'Canhão Místico', c)
    h_ = ficha('canhaoHTML(f)'); ok('escolhe a opção a cada disparo', all(x in h_ for x in ['Lança-chamas', 'Balista de Força', 'Protetor', '3d10']))
    alvos('tO'); A_(P, 'artdispara', k=c[0]['id'], t='chamas'); W(700); s = salva('Lança-chamas'); ok('Lança-chamas: 3d8 no 9º', s and s['dano']['expr'] == '3d8', s); limpa()
    E(P, "mudaFicha(f=>{f.pv.temp=0});MAPA.alvos.clear()"); livre(); A_(P, 'artdispara', k=c[0]['id'], t='protetor'); W(700); ok('Protetor: 2d8 + INT no 9º', ficha('f.pv.temp') >= 6, ficha('f.pv.temp'))
    livre(); E(P, "canhaoSofreuDano(MAPA.toks.get('tA'),minhaFicha())"); E(G, "salvaDadosDoToken(MAPA.toks.get('%s'),{hp:30})" % c[0]['id']); W(900); E(P, "canhaoSofreuDano(MAPA.toks.get('tA'),minhaFicha())"); W(300)
    ok('o canhão sofreu dano: a mesa pergunta se detona', 'O canhão sofreu dano' in P.locator('#modalroot').inner_text(), P.locator('#modalroot').inner_text()[:100])
    A_(P, 'artdetona', k=c[0]['id']); W(900); s = salva('Canhão detonado'); ok('Detonar: 3d10', s and s['dano']['expr'] == '3d10' and len(token('canhao')) == 0, s); limpa()

    # ---- Ferreiro
    vira('ef24_ferreiro', 9); A_(P, 'artdefensor', t='novo'); W(900); d = token('defensor')
    ok('Defensor: CA 12 + INT, 5 + 5 × nível, Dilacerar 1d8 + 2 + INT', d and d[0]['ca'] == 16 and d[0]['hp'] == 50 and d[0]['mon']['ac'][0]['dano'] == '1d8+6', d and [d[0]['ca'], d[0]['hp'], d[0]['mon']['ac'][0]['dano']])
    ok('pode trocar um ataque pelo Dilacerar', 'no lugar de um ataque' in ficha('defensorHTML(f,c)')); E(P, "tokenApagar([defensorDe(minhaFicha()).id])"); W(400)

    # ---- Alquimista
    vira('ef24_alquimista', 9); ok('4 elixires no 9º', ficha("recursoDoArtifice(f,'Elixir Experimental').max") == 4)
    e_ = ficha('elixiresDaFicha(f)'); ok('efeitos do 9º', e_['1']['cura'] == '3d8' and e_['2']['mesa']['vp'] == 4.5 and e_['3']['mesa']['n'] == 600 and e_['5']['mesa']['vv'] == 6 and '6' not in e_, e_)
    E(P, "abreJanela(elixirHTML(fichaAberta(),true))"); W(200); ok('tirou 6: escolhe o efeito', 'escolha o efeito' in P.locator('#modalroot').inner_text()); P.locator('#modalroot button', has_text='Resiliência').click(); W(400)
    ok('o escolhido não gasta espaço', ficha('f.elixires') == ['3'] and not ficha('f.slots["1"]||0'), [ficha('f.elixires'), ficha('f.slots')])
    E(P, "mudaFicha(f=>{f.pv.temp=0})"); alvos(); A_(P, 'artbebe', v='0'); W(600); ok('beber não dá mais PV temporários', ficha('f.pv.temp') == 0 and any(x == 'Elixir: Resiliência' for x in J(P, "efeitosDoToken(MAPA.toks.get('tA')).map(e=>e.n)")))
    r = ficha("""(()=>{const m={nome:'x',cls:'artifice',nv:1},d=(t,k)=>danoDoArtificeNaMagia(f,c,{tipo:t,kind:k},m,'1d8');return [d('ácido','ATQ'),d('necrótico','ATQ'),d('','CURA')]})()"""); ok('Sábio Alquímico: sem o necrótico', r == ['1d8+4', '1d8', '1d8+4'], r)
    vira('ef24_alquimista', 15); ok('Caldeirão Borbulhante pronto e com uso grátis', ficha("f.magias.some(m=>m.nome==='Caldeirão Borbulhante')") and ficha("!!recursoDaMagiaGratis(f,c,'Caldeirão Borbulhante')"))
    E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{hp:60})"); W(300); alvos('tO'); A_(P, 'livroacao', v='erupcao'); W(900); hp = J(G, "MAPA.toks.get('tO').dados.hp"); ok('Erupção: 2d8 de energia no marcado', 44 <= hp <= 58, hp)

    # ---- Armeiro
    def modelo(m, nv): vira('ef24_armeiro', nv, esc={'modeloArm24': [m]}, artGigante=None, tokTam=''); E(P, "sincronizaArmasDaArmadura(minhaFicha())"); W(300); return ficha("[f.armas[0].nome,contaDoAtaque(f,f.armas[0],c).a,contaDoAtaque(f,f.armas[0],c).dmg]")
    r = [modelo('encouracado', 5), modelo('encouracado', 9), modelo('guardiao', 15), modelo('infiltrador', 15)]
    ok('armas dos modelos por nível, com INT e o +1 do 9º', r == [['Demolidor de Força', 'int', '1d10+4'], ['Demolidor de Força', 'int', '1d10+5'], ['Pulso Trovejante', 'int', '1d10+5'], ['Lançador de Raios', 'int', '2d6+5']], r)
    rec = lambda n: ficha("(recursosDaFicha(f,c).find(r=>r.n==='%s')||{}).max||0" % n)
    ok('Infiltrador 15: voo INT vezes; o puxão é do Guardião', rec('Voo do Infiltrador') == 4 and rec('Puxão do Guardião') == 0)
    A_(P, 'livroacao', v='vooinfiltrador'); W(900); ok('Voo: o dobro do deslocamento', any((x or 0) >= 18 for x in J(P, "efeitosDoToken(MAPA.toks.get('tA')).map(e=>e.vv)")), J(P, "efeitosDoToken(MAPA.toks.get('tA'))"))
    modelo('guardiao', 9); E(P, "mudaFicha(f=>{f.pv.atual=calcula(f).pv;f.pv.temp=0})"); A_(P, 'livroacao', v='campo24'); a = ficha('f.pv.temp'); E(P, "mudaFicha(f=>{f.pv.atual=5})"); A_(P, 'livroacao', v='campo24'); W(300); ok('Campo Defensivo: só ferido, sem limite de usos', a == 0 and ficha('f.pv.temp') == 9, [a, ficha('f.pv.temp')])
    modelo('encouracado', 5); alc = ficha('alcanceDaArma(f.armas[0]).n'); A_(P, 'livroacao', v='gigante'); W(900)
    ok('Estatura Gigante: token Grande e alcance de 4,5 m', alc == 3 and ficha('alcanceDaArma(f.armas[0]).n') == 4.5 and J(G, "MAPA.toks.get('tA').tam") == 2, [alc, ficha('alcanceDaArma(f.armas[0]).n'), J(G, "MAPA.toks.get('tA').tam")])
    E(P, "armaduraAcertou(minhaFicha(),MAPA.toks.get('tA'),['tO'],minhaFicha().armas[0])"); W(300); ok('acertou alguém menor: empurra ou puxa', 'Empurrar 3 m' in P.locator('#modalroot').inner_text()); x0 = J(G, "MAPA.toks.get('tO').x"); A_(P, 'artempurra', v='tO', m='3'); W(1200); ok('e o alvo se move', J(G, "MAPA.toks.get('tO').x") > x0, [x0, J(G, "MAPA.toks.get('tO').x")])
    A_(P, 'livroacao', v='desgigante'); W(900); ok('volta ao tamanho e ao alcance normais', J(G, "MAPA.toks.get('tA').tam") == 1 and ficha('alcanceDaArma(f.armas[0]).n') == 3)

    # ---- Servo Homúnculo
    vira('ef24_ferreiro', 5); E(P, "criaturasDaMagia({ficha:minhaFicha(),magia:{nome:'Servo Homúnculo',cls:'artifice'},lv:2})"); W(1500)
    s = J(P, "[...MAPA.toks.values()].filter(t=>(t.dados.mon||{}).id==='servo_homunculo').map(t=>[t.dados.hp,t.dados.ca,t.dados.mon.ac[0].dano,t.dados.mon.ac[0].atk])"); ok('Servo Homúnculo no mapa: CA 13, 15 PV, 1d6 + 2', s == [[15, 13, '1d6+2', ficha('c.casters[0].atk')]], s)

    E(P, "criaturasDaMagia({ficha:minhaFicha(),magia:{nome:'Servo Homúnculo',cls:'artifice'},lv:3})"); W(1800); ok('conjurar de novo troca o homúnculo', J(P, "[...MAPA.toks.values()].filter(t=>(t.dados.mon||{}).id==='servo_homunculo').map(t=>t.dados.hp)") == [20])

    # ---- telas
    vira('ef24_ferreiro', 6, planosArt=['m_ef_afiador', 'm_bolsa'], itens=[]); E(P, "abreFicha(minhaFicha().id)"); W(900); E(P, "abaDaFicha='caract';desenhaFicha()"); W(500)
    A_(P, 'planocria', v='m_bolsa'); W(400); A_(P, 'planoabre'); W(300); P.fill('#planoq', 'winding path'); W(300); ok('procura o plano pelo nome em inglês', 'Botas do Caminho Sinuoso' in P.locator('#planolista').inner_text(), P.locator('#planolista').inner_text()[:200])
    P.screenshot(path=os.path.join(SAIDA, 'artifice_2024_planos.png')); E(P, 'fechaJanela()')
    ok('sem erros na página', not errs, errs)
    b.close()
print(F); sys.exit(1 if F[1] else 0)
