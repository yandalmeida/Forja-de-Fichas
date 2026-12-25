"""Cavaleiro do Dragão, Espadachim Espiritual, Acadêmico e Místico (bloco I), numa mesa simulada.
Uso: python testes/homebrew2.py"""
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
    arma = lambda n: J("(()=>{const f=fichaAberta();const x=extrasDoAtaque(f,calcula(f),{nome:'%s',dado:'1d8',tipo:'cortante',flag:'',props:[]},{a:'for'});return {hit:x.hit,e:x.e,et:x.et||[]}})()" % n)
    res = lambda i: E(P, "+((fichaAberta().res||{})['%s'])||0" % i)
    vez = lambda: E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,atq:0,bo:undefined,re:undefined,us:{},dx:0})")

    # ---- Cavaleiro do Dragão
    ficha(um('cavdragao', 18, 'cd_sangue')); ca = conta('ca'); ok('o botão do sopro aparece e está ligado', 'data-v="soprodragao" title' in botoes(), botoes()[:300]); usa('soprodragao', ['tO'])
    ok('sopro sem elemento escolhido: avisa', not sv('Sopro do Dragão'))
    usa_com('elemdragao', 'frio'); usa('soprodragao', ['tO', 'tG']); x = sv('Sopro do Dragão')
    ok('Sopro do Dragão: DES, dano do nível e do elemento, metade se passar', x and x['at'] == 'des' and x['dano']['tipo'] == 'frio' and x['dano']['metade'] and x['cd'] == 17, x)
    d = danos(); ok('Lâmina do Dragão: +3d6 do elemento', d['lamdragao']['e'] == '3d6' and d['lamdragao']['tp'] == 'frio')
    ok('Arte do Cavaleiro: + metade da proficiência no ataque e no dano', d['artecav']['hit'] == 3 and d['artecav']['e'] == '3', d['artecav'])
    ok('Escamas de Dragão: imune ao elemento', any(z['n'] == 'Escamas de Dragão' and z['tp'] == 'imu' and z['t'] == ['frio'] for z in J('defesasDaFicha(fichaAberta())')))
    ficha(um('cavdragao', 9, 'cd_sangue')); ok('e +1 na CA a partir do 10º', conta('ca') == ca - 1, [ca, conta('ca')])
    usa('rugido'); x = sv('Rugido do Medo'); ok('Rugido do Medo: SAB ou amedrontado', x and sorted(x['alvos']) == ['tG', 'tO'] and x['cond'] == ['amedrontado'], x)
    ficha(um('cavdragao', 20, 'cd_matador')); ca = conta('ca'); usa('semelhanca'); ok('Semelhança Dracônica: +2 na CA', conta('ca') == ca + 2)
    usa('semelhanca'); ok('e recolhe', conta('ca') == ca)
    r = J("(()=>{const f=fichaAberta(),c=calcula(f);return ['fogo','cortante'].map(t=>reacoesDoHomebrew2(f,c,null,20,t).map(o=>[o.n,o.fx(20)]))})()")
    ok('Combustível do Matador: só dano elemental, metade', r == [[['Combustível do Matador', 10]], []], r)

    # ---- Espadachim Espiritual
    ficha(um('espadachim', 6, 'ee2_ceifeiro')); ca = J("tokenAC?tokenAC(MAPA.toks.get('tA')):0") if E(P, "typeof tokenAC!=='undefined'") else conta('ca')
    d = danos()['pactoesp']; ok('Dado do Pacto em todo ataque desde o 5º', d['sempre'] and d['e'].startswith('1d'), d)
    usa('manifesta'); ok('Manifestação pergunta qual', P.locator('#modalroot [data-a=livroacao]').count() == 2); E(P, 'fechaJanela()')
    usa_com('manifesta', 'manifdev'); d = danos().get('manifdano'); e = ef('tA', 'Manifestação'); ok('Ataque Devastador: +SAB no ataque e no dano, −SAB na CA', d and d['hit'] == 3 and d['e'] == '3' and e['ca'] == -3 and res('manif') == 1, [d, e])
    usa('fimmanifesta'); ok('encerrar tira tudo', 'manifdano' not in danos() and not ef('tA', 'Manifestação'))
    ficha(um('espadachim', 9, 'ee2_ceifeiro'), espiritos=29); ok('29 espíritos: nada', 'espiritos' not in danos()); usa_com('espiritos', '1')
    ok('30 espíritos: +1 no ataque', danos()['espiritos']['hit'] == 1 and danos()['espiritos']['e'] == ''); E(P, 'mudaFicha(f=>{f.espiritos=600})'); ok('600: arma +2', danos()['espiritos']['hit'] == 2 and danos()['espiritos']['e'] == '2')
    ficha(um('espadachim', 15, 'ee2_ceifeiro')); usa('marcaespirito', ['tO']); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); ok('Marca Espiritual: vantagem contra o marcado', danos().get('marcaesp', {}).get('adv'))
    E(P, "MAPA.alvos.clear();MAPA.alvos.add('tG')"); ok('e não contra outro', 'marcaesp' not in danos())
    ficha(um('espadachim', 7, 'ee2_elemental')); usa_com('elemespirito', 'fogo'); usa_com('manifesta', 'manifprot'); d = danos(); ok('Lâmina Elemental: pacto de fogo e + metade da SAB na manifestação', d['pactoesp']['tp'] == 'fogo' and d['maniffur']['e'] == '1', d)

    # ---- Acadêmico
    ficha(um('academico', 6, 'sc_tatico'), esc={'manAcad': ['aparar']}); usa('analisa', ['tO']); ok('Análise Crítica marca o alvo', ef('tO', 'Análise Crítica'))
    liga('manacad'); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); d = danos(); ok('Manobra gasta superioridade e soma o dado da análise', d['manacad']['gasta'] == 'supacad' and d['analised']['e'] == '1d6', d)
    E(P, "MAPA.alvos.clear();MAPA.alvos.add('tG')"); ok('sem análise no alvo, sem dado a mais', 'analised' not in danos())
    vez(); usa('avaliacao'); ok('Avaliação de Combate sem dado gasto: não gasta o uso', not any(J('Object.values(fichaAberta().res)')))
    E(P, 'mudaFicha(f=>{f.res.supacad=2})'); W(200); usa('avaliacao'); ok('com dado gasto: recupera um', res('supacad') == 1)
    r = J("reacoesDoHomebrew2(fichaAberta(),calcula(fichaAberta()),{t:15,s:'tO'},20,'cortante').map(o=>[o.n,o.res])"); ok('Aparar do Acadêmico na janela de reação', r == [['Aparar do Acadêmico', 'supacad']], r)
    ficha(um('academico', 17, 'sc_politico')); usa('chamadovit', ['tB']); e = ef('tB', 'Chamado à Vitória'); ok('Chamado à Vitória: o aliado guarda um dado', e and e['bi'] == 'd12' and res('supacad') == 1, e)
    ficha(um('academico', 11, 'sc_medico')); E(G, "salvaDadosDoToken(MAPA.toks.get('tB'),{hp:0})"); W(); usa('ressuscitar', ['tB']); ok('Ressuscitar: volta com 1 PV', hp('tB') == 1, hp('tB'))

    # ---- Místico
    ficha(um('mistico', 14, 'mi_lamina')); E(P, 'sincronizaArmasDosLivros(fichaAberta())'); ok('Potência Psiônica: 2d8 no 14º', danos()['potpsi']['e'] == '2d8')
    ok('Lâmina Mental entra nos ataques', J('fichaAberta().armas.filter(a=>a.livro).map(a=>[a.nome,a.dado,a.tipo])') == [['Lâmina Mental', '1d8', 'psíquico']])
    usa_com('aprimoralam', '2'); E(P, 'sincronizaArmasDosLivros(fichaAberta())'); ok('Aprimorar: 5 psi dão +2', J('fichaAberta().armas.filter(a=>a.livro).map(a=>[a.nome,a.bonus])') == [['Lâmina Mental +2', 2]] and res('psi') == 5, J('fichaAberta().res'))
    usa('laminacons'); ok('Lâmina Consumidora: devolve 2 psi', res('psi') == 3)
    vez(); usa('aparalamina'); ok('+2 na CA até o próximo turno', (ef('tA', 'Aparar') or {}).get('ca') == 2)
    ficha(um('mistico', 14, 'mi_imortal')); usa('vontadeimortal'); ok('Vontade Imortal com PV: não gasta', res('psi') == 0); E(P, 'mudaFicha(f=>{f.pv.atual=0})'); W(200); usa('vontadeimortal')
    ok('com 0 PV: 5 psi e nível + CON', E(P, 'fichaAberta().pv.atual') == 17 and res('psi') == 5, [E(P, 'fichaAberta().pv.atual'), res('psi')])
    usa('resilpsi'); e = ef('tA', 'Resiliência'); ok('Resiliência Psiônica: INT temporários no começo do turno', e and e['per'] == {'e': '3', 'tp': 'temp', 'q': 'ini'}, e)
    ficha(um('mistico', 3, 'mi_nomade')); r = J("reacoesDoHomebrew2(fichaAberta(),calcula(fichaAberta()),{t:15,s:'tO'},9,'cortante').map(o=>[o.n,o.fx(9)])"); ok('Memória de Mil Passos: o ataque erra', r == [['Memória de Mil Passos', 0]], r)
    ficha(um('mistico', 14, 'mi14_desperto')); usa('espectral'); ok('Forma Espectral: resistência a todo dano', (ef('tA', 'Espectral') or {}).get('res') == 'todos')
    ok('outra classe não ganha nada disso', (ficha(um('guerreiro', 20, 'phb14_campeao')), 'livroacao' not in botoes() and not {'artecav', 'pactoesp', 'manacad', 'potpsi'} & set(danos()))[1])
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
