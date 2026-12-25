"""World of Warcraft (bloco J): 9 subclasses e o talento Cambalear, numa mesa simulada.
Uso: python testes/warcraft.py"""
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

    # ---- Bárbaro
    ww('barbaro', 9, 'guardiaoesp'); ok('fora da fúria, sem botão', 'data-v="protetores"' not in botoes())
    ww('barbaro', 9, 'guardiaoesp', **F_); ok('em fúria, com botão', 'data-v="protetores"' in botoes())
    usa_com('protetores', 'desafio', ['tO']); ok('Protetores: desvantagem contra os outros', (ef('tO', 'Protetores') or {}).get('due'))
    usa_com('protetores', 'frio', ['tO']); ok('ou 1d4', 1 <= 60 - hp('tO') <= 4, hp('tO'))
    ww('barbaro', 10, 'elementos', **F_); usa_com('elementosfur', 'lava', ['tO']); x = sv('Explosão de Lava')
    ok('Explosão de Lava: DES, 3d4 de fogo, metade se passar', x and x['at'] == 'des' and x['dano']['expr'] == '3d4' and x['dano']['metade'] and x['cd'] == 15, x)
    vez(); usa_com('elementosfur', 'relampago', ['tO']); x = sv('Relâmpago'); ok('o elétrico depois da lava soma 1d8', x and x['dano']['expr'] == '3d6+1d8', x)
    ok('Vínculo Primordial: resistências em fúria', any(z['n'] == 'Vínculo Primordial' and z['on'] for z in J('defesasDaFicha(fichaAberta())')))

    # ---- Clérigo
    ww('clerigo', 6, 'disciplina'); usa('raiosagrado', ['tO', 'tB']); ok('Raio Sagrado: cura o aliado e gasta Canalizar', hp('tB') > 10 and res('canal_c') == 1, hp('tB'))
    vez(); usa('barreiralum', ['tB']); e = ef('tB', 'Barreira'); ok('Barreira Luminosa: resistência a tudo', e and e['res'] == 'todos', e)
    ww('clerigo', 6, 'sombra'); mag = lambda t: E(P, "danoDosLivrosNaMagia(fichaAberta(),calcula(fichaAberta()),{nv:1,tipo:'%s'},{cls:'clerigo'})" % t); antes = mag('necrótico'); usa('formasombria')
    ok('Forma Sombria: +1d6 só em psíquico e necrótico', [antes, mag('necrótico'), mag('fogo')] == ['', '+1d6', ''], [antes, mag('necrótico'), mag('fogo')])
    E(P, 'mudaFicha(f=>{f.pv.atual=5})'); W(200); usa('praga', ['tO']); ok('Praga Devoradora: tira do alvo e devolve em PV', 60 - hp('tO') == E(P, 'fichaAberta().pv.atual') - 5 > 0, [hp('tO'), E(P, 'fichaAberta().pv.atual')])
    r = J("reacoesDoWarcraft(fichaAberta(),calcula(fichaAberta()),{t:15,s:'tO'}).map(o=>[o.n,o.fx(9)])"); ok('Dispersão na janela de reação', r == [['Dispersão', 4]], r)

    # ---- Ladino, Monge
    ww('ladino', 9, 'espadachim'); usa('golpeswow'); ok('9º: Provocar e Deslumbrar', P.locator('#modalroot [data-a=livroacao]').count() == 2); E(P, 'fechaJanela()')
    usa_com('golpeswow', 'provocar', ['tO']); x = sv('Provocar'); ok('Provocar: SAB ou desvantagem contra outros', x and x['at'] == 'sab' and x['ef'].get('due'), x)
    ww('ladino', 13, 'espadachim'); usa_com('golpeswow', 'aparo'); ok('Postura de Aparo: +1d6 na CA', 1 <= (ef('tA', 'Aparo') or {}).get('ca', 0) <= 6)
    ww('monge', 6, 'cervejas'); usa_com('cerveja', 'canela', ['tO']); x = sv('Dragão de Canela'); ok('Dragão de Canela: 4 dados de Artes Marciais e envenenado', x and x['dano']['expr'] == '4d8' and x['cond'] == ['envenenado'], x)
    usa_com('cerveja', 'frio e radiante'); ok('Espírito Celeste: duas resistências', 'radiante' in (ef('tA', 'Celeste') or {}).get('res', ''), ef('tA', 'Celeste'))

    # ---- Paladino
    ww('paladino', 14, 'ebano'); d = danos(); ok('Golpes Rúnicos no lugar dos Golpes Radiantes', d.get('runicos', {}).get('tp') == 'necrótico' and 'radiante' not in d, list(d))
    usa_com('espiralmorte', '2', ['tO']); x = sv('Espiral da Morte'); ok('Espiral da Morte: CON, 2d8 e gasta 2 dados', x and x['dano']['expr'] == '2d8' and 2 in J('Object.values(fichaAberta().res)'), [x, J('fichaAberta().res')])
    ok('aprimorada: + CAR passe ou não', hp('tO') == 57, hp('tO'))
    usa_com('poderrunico', 'gelo', ['tO']); ok('Runa do Gelo: 2d6 de frio', 2 <= 57 - hp('tO') <= 12 and res('canal_p') == 1, hp('tO'))
    ww('paladino', 11, 'sagrado'); ok('os outros paladinos continuam com Golpes Radiantes', 'radiante' in danos()); usa('sinalizador', ['tB']); ok('Sinalizador de Luz no aliado', ef('tB', 'Sinalizador'))

    # ---- Patrulheiro e talento
    ww('patrulheiro', 15, 'demonios'); usa('clivar', ['tO']); x = sv('Clivar Almas'); ok('Clivar Almas: 2d12 + SAB no 15º', x and x['dano']['expr'] == '2d12+3' and not x['dano']['metade'], x)
    ok('Tormento: +1d8 de fogo', danos()['tormento']['e'] == '1d8')
    ficha(um('guerreiro', 8, 'phb14_campeao'), sis='2024', tl=[{'k': 'wg_cambalear', 'nv': 4}]); a = E(P, 'fichaAberta().pv.atual'); E(P, "danoNaFicha(MAPA.toks.get('tA'),10,'cortante','Orc')"); W(700)
    ok('Cambalear: −DES no dano e 1d6 guardado', a - E(P, 'fichaAberta().pv.atual') == 7 and E(P, 'fichaAberta().adiada') == 1, [a, E(P, 'fichaAberta().pv.atual'), E(P, 'fichaAberta().adiada')])
    usa('adiada'); ok('a Reação Adiada zera a reserva', not E(P, 'fichaAberta().adiada'), E(P, 'fichaAberta().adiada'))
    E(P, 'mudaFicha(f=>{f.tl=[]})')
    ok('outra classe não ganha nada disso', (ficha(um('guerreiro', 20, 'phb14_campeao')), 'livroacao' not in botoes() and not {'runicos', 'tormento'} & set(danos()))[1])
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
