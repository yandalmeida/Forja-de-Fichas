"""Caçador de Sangue, Ninja, Xamã e Pirata (bloco H), numa mesa simulada (mestre e jogadora em dois navegadores).
Uso: python testes/homebrew1.py"""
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
    MALD = {'rituais': ['chamas', 'gelo'], 'maldicoes': ['amarracao', 'semolhos', 'fantoche', 'desvio', 'marcado', 'mutuo', 'quebra', 'purgacao']}

    # ---- Caçador de Sangue: ritual
    ficha(um('cacador', 11, 'bh_licantropo'), esc=MALD); antes = conta('pv'); liga('ritual'); d = danos()['ritual']
    ok('Ritual das Chamas: 1d8 de fogo no 11º', d['e'] == '1d8' and d['tp'] == 'fogo', d)
    ok('PV máximo cai no valor do nível e o PV atual acompanha', conta('pv') == antes - 11 and E(P, 'fichaAberta().pv.atual') == antes - 11, [antes, conta('pv')])
    usa('ritualtipo'); ok('trocar ritual pergunta qual', P.locator('#modalroot [data-a=livroacao]').count() == 2)
    P.locator('#modalroot [data-e=gelo]').click(); W(400); ok('e troca para frio', danos()['ritual']['tp'] == 'frio')
    liga('marcado'); ok('Maldição do Marcado: dobra o dado e gasta um uso', danos()['marcado']['e'] == '1d8' and E(P, 'fichaAberta().res.maldito') == 1)
    E(P, 'act.curto()'); W(500); ok('o descanso curto encerra o ritual', conta('pv') == antes)
    ficha(um('cacador', 20, 'bh_licantropo'), esc=MALD); a = conta('pv'); liga('ritual')
    ok('no 20º não reduz o PV máximo', conta('pv') == a); E(P, 'mudaFicha(f=>{f.pv.atual=10})'); ok('e com menos de 1/4 dos PV o dado sai no máximo', danos()['ritual']['e'] == '10')
    ficha(um('cacador', 3, 'bh14_espectros'), esc=MALD); usa_com('ritualtipo', 'alvorada'); liga('ritual')
    ok('Ritual da Alvorada: radiante; + SAB só contra morto-vivo', danos()['ritual']['tp'] == 'radiante' and 'alvorada' not in danos())
    ficha(um('cacador', 11, 'bh_espectros'), esc=MALD); usa_com('ritualtipo', 'alvorada'); liga('ritual'); ok('no 11º, + SAB contra qualquer criatura', danos()['alvorada']['e'] == '3')

    # ---- maldições
    H = um('cacador', 11, 'bh_licantropo')
    ficha(H, esc=MALD); usa('mald_amarracao', ['tO']); ok('a maldição pergunta normal ou amplificada, sem gastar antes', P.locator('#modalroot [data-a=livroacao]').count() == 2 and not E(P, 'fichaAberta().res.maldito'))
    P.locator('#modalroot [data-e=normal]').click(); W(700); x = sv('Amarração')
    ok('Amarração: FOR ou deslocamento 0', x and x['at'] == 'for' and x['cd'] == 15 and x['ef'].get('vel0'), x)
    ok('gastou um uso e a ação bônus', E(P, 'fichaAberta().res.maldito') == 1 and E(P, "+economiaDe(MAPA.toks.get('tA')).bo") == 1)
    ficha(H, esc=MALD); usa_com('mald_semolhos', 'normal', ['tO']); e = ef('tO', 'Sem Olhos')
    ok('Sem Olhos: −SAB no próximo ataque', e and e['da'] == '-3' and e['atk'] == 2, e)
    ficha(H, esc=MALD); a = E(P, 'fichaAberta().pv.atual'); usa_com('mald_semolhos', 'ampla', ['tO']); e = ef('tO', 'Sem Olhos')
    ok('amplificada: vale em todos os ataques e custa um dado do ritual', e and not e.get('atk') and 1 <= a - E(P, 'fichaAberta().pv.atual') <= 8, [e, a, E(P, 'fichaAberta().pv.atual')])
    ficha(H, esc=MALD); usa_com('mald_desvio', 'normal'); ok('Desvio: + SAB nas salvaguardas, com a reação', (ef('tA', 'Desvio') or {}).get('ds') == '+3' and E(P, "+economiaDe(MAPA.toks.get('tA')).re") == 1)
    ficha(H, esc=MALD); usa_com('mald_mutuo', 'normal'); E(P, "danoNaFicha(MAPA.toks.get('tA'),11,'cortante','Orc',false,false,{s:'tO',c:true})"); W(900)
    ok('Sofrimento Mútuo: o orc sofre metade', hp('tO') == 55, hp('tO'))
    ficha(H, esc=MALD); usa_com('mald_quebra', 'normal', ['tO']); ok('Quebrador de Feitiços: desvantagem num ataque', (ef('tO', 'Quebrador') or {}).get('aa') == -1)
    ficha(H, esc=MALD); usa('mald_semolhos'); ok('sem alvo marcado: avisa e não gasta', not E(P, 'fichaAberta().res.maldito'))

    # ---- Licantropo
    ficha(H, esc=MALD); ca = conta('ca'); usa('hibrida'); E(P, 'sincronizaArmasDosLivros(fichaAberta())')
    ok('forma híbrida: +1 na CA', conta('ca') == ca + 1, [ca, conta('ca')])
    garras = lambda i: E(P, "extrasDoAtaque(fichaAberta(),calcula(fichaAberta()),{...fichaAberta().armas.find(a=>a.livro),nome:'%s'},{a:'for'}).hit" % i)
    ok('garras 1d8 com + metade da proficiência só no ataque delas', J('fichaAberta().armas.filter(a=>a.livro).map(a=>[a.dado,a.bonus])') == [['1d8', 0]] and [garras('Garras híbridas'), garras('Adaga')] == [2, 0], [garras('Garras híbridas'), garras('Adaga')])
    ok('+ metade da proficiência no dano corpo a corpo', danos()['hibridano']['e'] == '2')
    ok('resistência a dano físico não mágico', any(d['n'] == 'Transformação Híbrida' and d['tp'] == 'res' and d.get('nm') and d['on'] for d in J('defesasDaFicha(fichaAberta())')))
    ok('vantagem em Força na mesa e ação bônus no 11º', (ef('tA', 'Híbrida') or {}).get('tp') == 'for' and E(P, "+economiaDe(MAPA.toks.get('tA')).bo") == 1)
    E(P, 'mudaFicha(f=>{f.pv.atual=10})'); W(300); usa('regenera'); ok('regenera 1 + CON abaixo da metade', E(P, 'fichaAberta().pv.atual') == 14)
    usa('fimhibrida'); E(P, 'sincronizaArmasDosLivros(fichaAberta())'); W(300); ok('voltar ao normal tira tudo', conta('ca') == ca and not ef('tA', 'Híbrida') and not J('fichaAberta().armas.filter(a=>a.livro)'))

    # ---- Mutante
    todos = ['celeridade', 'impermeavel', 'potencia', 'rapidez', 'sagacidade', 'cautela', 'reconstrucao', 'eterM', 'precisaoM', 'mobilidade']
    def bebe(*quais):
        ficha(um('cacador', 15, 'bh_mutante'), esc={'mutagenicos': todos})
        a = J('(({at,ca,ini,desl,crit})=>({at,ca,ini,desl,crit}))(calcula(fichaAberta()))')
        for q in quais: E(P, "gravaEconomia(MAPA.toks.get('tA'),{bo:undefined})"); usa_com('mutagenico', q)
        return a, J('(({at,ca,ini,desl,crit})=>({at,ca,ini,desl,crit}))(calcula(fichaAberta()))')
    a, d = bebe('potencia'); ok('Potência: + mutação em FOR e − em DES', d['at']['for'] == a['at']['for'] + 4 and d['at']['des'] == a['at']['des'] - 4, d)
    a, d = bebe('sagacidade'); ok('Sagacidade: + SAB e − CA', d['at']['sab'] == a['at']['sab'] + 4 and d['ca'] == a['ca'] - 4, [a, d])
    a, d = bebe('cautela', 'rapidez'); ok('Cautela e Rapidez juntas: +8 na iniciativa e +6 m', d['ini'] == a['ini'] + 8 and d['desl'] == a['desl'] + 6, [a, d])
    a, d = bebe('precisaoM'); ok('Precisão: crítico com 18', d['crit'] == 18, d)
    bebe('impermeavel', 'eterM'); L = J('defesasDaFicha(fichaAberta())')
    ok('Impermeável: resiste a perfurante e fraco a cortante', any(x['tp'] == 'res' and x['t'] == ['perfurante'] and x['on'] for x in L) and any(x['tp'] == 'vul' and x['t'] == ['cortante'] and x['on'] for x in L), L)
    ok('Éter: voo de 6 m', J('movimentoDe(fichaAberta())').get('voo') == 6)
    ok('a ficha mostra o que está ativo, com Encerrar', 'Impermeável' in E(P, 'faixaDosEfeitosAtivosHTML(fichaAberta())'))
    E(P, "act.fimmutagenico({dataset:{v:'eterM'}})"); W(300); ok('Encerrar tira só aquele', J('fichaAberta().mutagenicos') == ['impermeavel'], J('[fichaAberta().mutagenicos,String(act.fimmutagenico)]'))
    E(P, 'act.longo()'); W(700); ok('o descanso encerra os outros', not J('fichaAberta().mutagenicos||null'))

    # ---- Ninja
    r = [(ficha(um('ninja', n, 'nj_lobo')), danos().get('golpeprec', {}).get('e'))[1] for n in (4, 5, 10, 14, 18, 20)]
    ok('Golpe Preciso cresce com o nível; d12 no Lobo Solitário 20º', r == [None, '1d4', '1d6', '2d6', '2d8', '3d12'], r)
    ficha(um('ninja', 15, 'nj_fantasma')); E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')"); ok('Sempre Alerta: vantagem na 1ª rodada contra quem não agiu', danos().get('sempreal', {}).get('adv'))
    usa('passosombra'); ok('Passo das Sombras: invisível, 1 ponto e ação bônus', 'invisivel' in J("condicoesDe(MAPA.toks.get('tA'))") and 1 in J('Object.values(fichaAberta().res)'))
    ficha(um('ninja', 6, 'nj_fantasma')); usa('esquivafant'); e = ef('tA', 'Esquiva Fantasma'); ok('Esquiva Fantasma: desvantagem contra você', e and e['ac'] == -1 and e['tps'] == 'des', e)

    # ---- Xamã
    ficha(um('xama', 3, 'xm_perdao')); usa_com('disparovozes', 'amedrontado', ['tO']); x = sv('Disparo de Vozes'); ok('Disparo de Vozes: SAB ou amedrontado', x and x['cond'] == ['amedrontado'] and x['at'] == 'sab', x)
    ficha(um('xama', 14, 'xm_vinganca'), slots={}); usa_com('raivaesp', '3', ['tO']); ok('Raiva Espiritual: gasta o espaço e causa 3d8', 3 <= 60 - hp('tO') <= 24 and J('fichaAberta().slots')['3'] == 1, [hp('tO'), J('fichaAberta().slots')])
    usa('escudoesp'); E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{}}})"); W(700); ok('Escudo Espiritual: SAB + CON temporários ao acertar', temp() == 6, temp())

    # ---- Pirata
    r = [(ficha(um('pirata', n, 'pi_temivel')), danos()['duelo']['e'])[1] for n in (1, 7, 13, 19)]; ok('Dado de Duelo: d6, d8, d10, d12', r == ['1d6', '1d8', '1d10', '1d12'], r)
    E(P, 'mudaFicha(f=>{f.pv.atual=5})'); W(200); ok('Morte Certa: dobra com menos de 1/3 dos PV', danos()['duelo']['e'] == '2d12')
    ficha(um('pirata', 6, 'pi_temivel'))
    r = lambda t, n=10: J("(()=>{const f=fichaAberta(),c=calcula(f);return reacoesDoPirata(f,c,{s:'tO',c:true,n:%d,t:c.ca+%d}).map(o=>o.n)})()" % (n, t))
    ok('Adepto em Esgrima: +4 no 6º, só se fizer errar', r(3) == ['Adepto em Esgrima', 'Escorregadio como uma Enguia'] and r(4) == ['Escorregadio como uma Enguia'] and r(3, 20) == r(4), [r(3), r(4), r(3, 20)])
    ficha(um('pirata', 9, 'pi_temivel')); usa('imponente'); x = sv('Figura Imponente'); ok('Figura Imponente: SAB, amedrontado e 12d4', x and sorted(x['alvos']) == ['tG', 'tO'] and '12d4' in json.dumps(x), x)
    ficha(um('pirata', 18, 'pi_temivel')); usa('palavraterror', ['tO']); x = sv('Palavras de Terror'); ok('Palavras de Terror: 3 × CAR e paralisado no 18º', x and x['dano']['expr'] == '9' and x['cond'] == ['paralisado'], x)
    ficha(um('pirata', 3, 'pi_astuto')); usa('tirobarato', ['tO']); x = sv('Tiro Barato'); ok('Tiro Barato: DES ou cego', x and x['at'] == 'des' and x['cond'] == ['cego'], x)
    usa_com('bomba', 'estilhaco', ['tO']); ok('bomba de estilhaço: 5d6 no alvo', 5 <= 60 - hp('tO') <= 30, hp('tO'))
    ok('outra classe não ganha nada disso', (ficha(um('guerreiro', 20, 'phb14_campeao')), not {'ritual', 'duelo', 'golpeprec'} & set(danos()) and 'livroacao' not in botoes())[1])

    # ---- na tela
    ficha(um('cacador', 11, 'bh_licantropo'), esc=MALD); usa('hibrida'); E(P, "abreFicha('fA')"); W(700)
    P.get_by_role('tab', name='Combate').or_(P.locator('button:has-text("Combate")')).first.click(); W(500)
    botao = P.locator('[data-v=mald_semolhos]').first; ok('as maldições escolhidas aparecem ao lado de Sangue Maldito', botao.count() == 1 and botao.is_visible())
    botao.scroll_into_view_if_needed(); P.screenshot(path=os.path.join(SAIDA, 'homebrew1.png'))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
