"""Transformação ligada a um poder da ficha: usar o poder veste a forma e muda o token para todos, e o fim do efeito desfaz.
Uso: python testes/transformacao_ligada.py"""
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
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},conc:'',magias:[],armas:[],sit:{}},x);
          for(const k in f.attr)f.attr[k]=16;delete f.conto;delete f.tfAtiva;f.tfs=[];f.pv={atual:calcula(f).pv,temp:0}});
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


    aasimar = [{'c': 'guerreiro', 'n': 5, 'sk': 'campeao'}]
    IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAApElEQVR4nO3QMQ0AIBDAwNeGdySx44CVDpdUQHNz9tKj+X4QDxAgQIAAhQMECBAgQOEAAQIECFA4QIAAAQIUDhAgQIAAhQMECBAgQOEAAQIECFA4QIAAAQIUDhAgQIAAhQMECBAgQOEAAQIECFA4QIAAAQIUDhAgQIAAhQMECBAgQOEAAQIECFA4QIAAAQIUDhAgQIAAhQMECBAgQOEAAQIE6GcXeG90KpEkSZoAAAAASUVORK5CYII='  # quadrado amarelo de 96 px
    token = lambda g: json.loads(E(g, "JSON.stringify((t=>({tam:t.tam,nome:nomeVisto(t),forma:!!t.dados.forma,img:MAPA.imgs2[t.id]||''}))(MAPA.toks.get('tA')))"))
    ativa = lambda: E(P, "(transformacaoAtiva(fichaAberta())||{}).n||''")
    def forma(nome, liga, **x):
        E(P, "mudaFicha(f=>{f.tfs.push({...editorDeTransformacaoNova(),...%s})})" % json.dumps({'n': nome, 'liga': liga, **x})); W(200)

    # ---- pelo editor, como a pessoa faz
    ficha(aasimar, 'aasimar', '2024'); E(P, "abreFicha('fA')"); W(600)
    E(P, "act.tfnova()"); W(200)
    P.fill('#tfe-n', 'Serafim')
    opcoes = P.locator('#tfe-liga option').all_inner_texts()
    ok('o editor lista os poderes da ficha e as formas da Revelação', {'Revelação Celestial', 'Revelação Celestial: Asas Celestiais', 'Surto de Ação', 'Mãos Curativas'} <= set(opcoes), opcoes)
    ok('sem ligação, não pergunta sobre a volta', P.locator('#tfEd [data-k=volta]').count() == 0)
    P.select_option('#tfe-liga', label='Revelação Celestial'); W(200)
    ok('com ligação, "voltar quando acabar" vem ligado', 'on' in (P.locator('#tfEd [data-k=volta]').get_attribute('class') or ''))
    ok('trocar a ligação não perde o que já foi escrito', P.input_value('#tfe-n') == 'Serafim')
    P.select_option('#tfe-tam', '2'); E(P, "transformacaoEditada.img=%s" % json.dumps(IMG))
    E(P, "desenhaEditorDeTransformacao()"); W(200)
    P.screenshot(path=os.path.join(SAIDA, 'transformacao_ligada_editor.png'))
    P.click('#tfEd [data-a=tfesalva]'); W(400)
    ok('a ficha mostra com o que a forma ativa', 'Ativa com Revelação Celestial' in E(P, "transformacaoHTML(fichaAberta(),calcula(fichaAberta()))"))
    ok('salvar não transforma', ativa() == '')

    # ---- usar a Revelação muda o token para todos
    normal = token(G)
    A_(P, 'revelacao', v='asas'); W(1500)
    ok('usar a Revelação Celestial veste a forma', ativa() == 'Serafim', ativa())
    t = token(G)
    ok('o mestre vê o token com imagem, nome e tamanho da forma', t['forma'] and t['nome'] == 'Serafim' and t['tam'] == 2 and t['img'] == IMG, [t['nome'], t['tam'], t['img'][:40]])
    ok('a Revelação continua funcionando (voo e dano extra)', ef('tA', 'Asas Celestiais') and 'revelacao' in danos(), efs('tA'))
    for g_ in (G, P): E(g_, "location.hash='#sessao'")
    W(900); G.screenshot(path=os.path.join(SAIDA, 'transformacao_ligada_token.png'))
    desenhada = "[...document.querySelectorAll('img,[style*=url],image')].filter(e=>(e.outerHTML||'').includes('%s')&&e.getBoundingClientRect().width>40).length" % IMG[-60:]
    ok('a imagem da forma aparece no mapa do mestre e da jogadora', E(G, desenhada) > 0 and E(P, desenhada) > 0, [E(G, desenhada), E(P, desenhada)])
    E(P, "abreFicha('fA')"); W(400)
    E(P, "mudaFicha(f=>{fimDeCombateNaFicha(f)})"); W(1500); t = token(G)
    ok('fim do combate: a forma sai e o token volta', ativa() == '' and not t['forma'] and t['nome'] == normal['nome'] and t['tam'] == 1, [ativa(), t['nome'], t['tam']])

    # ---- uma forma para cada revelação
    ficha(aasimar, 'aasimar', '2024'); forma('Alado', 'forma:asas'); forma('Sombrio', 'forma:mortalha')
    A_(P, 'revelacao', v='mortalha'); W(900)
    ok('cada forma da Revelação veste a sua', ativa() == 'Sombrio', ativa())

    # ---- só gastar o uso no contador também vale; devolver o uso, não
    ficha(aasimar, 'aasimar', '2024'); forma('Serafim', 'uso:Revelação Celestial')
    rid = E(P, "recursosDaFicha(fichaAberta(),calcula(fichaAberta())).find(r=>/Revelação/.test(r.n)).id")
    E(P, "mudaFicha(f=>{f.res['%s']=1})" % rid); W(700)
    ok('gastar o uso no contador ativa', ativa() == 'Serafim')
    E(P, "act.tfsai()"); W(700); E(P, "mudaFicha(f=>{f.res['%s']=0})" % rid); W(500)
    ok('voltar pelo botão funciona e devolver o uso não ativa', ativa() == '')

    # ---- fúria, magia e formas com usos próprios
    ficha([{'c': 'barbaro', 'n': 5, 'sk': 'phb14_furioso'}]); forma('Fera', 'uso:Fúria', pvt='7')
    A_(P, 'dxtog', v='furia'); W(900)
    ok('entrar em Fúria veste a forma e dá os PV temporários dela', ativa() == 'Fera' and temp() == 7, [ativa(), temp()])
    A_(P, 'dxtog', v='furia'); W(900)
    ok('sair da Fúria desfaz', ativa() == '')
    ficha([{'c': 'barbaro', 'n': 5, 'sk': 'phb14_furioso'}]); forma('Fera', 'uso:Fúria', volta=False)
    A_(P, 'dxtog', v='furia'); W(700); A_(P, 'dxtog', v='furia'); W(700)
    ok('com "voltar" desligado, a forma fica', ativa() == 'Fera')
    ficha([{'c': 'mago', 'n': 9}], magias=[{'nome': 'Velocidade', 'nv': 3, 'cls': 'mago', 'prep': True}]); forma('Relâmpago', 'magia:Velocidade')
    E(P, "marcaAlvos(['tA']);conjuraMagia(0,'slot',3)"); W(1200)
    ok('conjurar a magia ligada veste a forma', ativa() == 'Relâmpago', [ativa(), E(P, "fichaAberta().conc")])
    E(P, "mudaFicha(f=>{f.conc=''})"); W(900)
    ok('perder a concentração desfaz', ativa() == '')
    ficha(aasimar, 'aasimar', '2024'); forma('Rara', 'uso:Surto de Ação', usos=1)
    E(P, "mudaFicha(f=>{f.res['tf_'+f.tfs[0].id]=1})"); E(P, "mudaFicha(f=>{f.res.surto=1})"); W(700)
    ok('forma sem usos próprios sobrando não entra', ativa() == '')

    # ---- desfazer e recarregar a página
    ficha(aasimar, 'aasimar', '2024'); forma('Veloz', 'uso:Surto de Ação')
    W(900); P.reload(); W(1800); E(P, "abreFicha('fA')"); W(700)
    E(P, "mudaFicha(f=>{f.res.surto=1})"); W(900)
    ok('depois de recarregar, o primeiro uso já ativa', ativa() == 'Veloz', ativa())
    E(P, "act.tfsai()"); W(600); E(P, "mudaFicha(f=>{f.res.surto=0})"); W(700)
    E(P, "HISTORICO_DA_FICHA.mudo++;fichaAberta().res.surto=1;salvaFicha(fichaAberta());HISTORICO_DA_FICHA.mudo--"); W(500)
    ok('desfazer uma mudança não transforma', ativa() == '')
    ficha(aasimar, 'aasimar', '2024'); forma('Solta', ''); A_(P, 'tfentra', v='0'); W(600)
    ok('transformação sem ligação segue pelo botão', ativa() == 'Solta')
    A_(P, 'revelacao', v='asas'); W(600); E(P, "mudaFicha(f=>{fimDeCombateNaFicha(f)})"); W(600)
    ok('e o fim do combate não mexe nela', ativa() == 'Solta')
    # ---- o tempo acaba: ficha, dano extra e transformação saem sozinhos (mod/ficha/218)
    marca = lambda k: E(P, "!!(fichaAberta().dmgX||{}).%s" % k)
    minutos = lambda n: (E(G, "efeitosPassamTempo(%s)" % n), W(4500))
    for tipo in ('asas', 'brilho', 'mortalha'):
        ficha(aasimar, 'aasimar', '2024', relogios={}); forma('Serafim', 'uso:Revelação Celestial'); A_(P, 'revelacao', v=tipo); W(2500)
        e = ef('tA', 'Revelação Celestial'); ok('Revelação (' + tipo + '): o token mostra as 10 rodadas', e and e['rest'] == 10 and ativa() == 'Serafim', [efs('tA'), ativa()])
        if tipo == 'asas': minutos(0.5); ok('com meio minuto ela continua', marca('revelacao') and ef('tA', 'Revelação')['rest'] == 5 and ativa() == 'Serafim', efs('tA'))
        minutos(1); ok('Revelação (' + tipo + '): no fim do minuto, dano extra e token voltam', not marca('revelacao') and ativa() == '' and not token(G)['forma'] and not ef('tA', 'Revelação'), [marca('revelacao'), ativa(), efs('tA')])
    ficha(aasimar, 'aasimar', '2024', relogios={}); A_(P, 'revelacao', v='brilho'); W(2500); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{efs:efeitosDoToken(MAPA.toks.get('tA')).map(e=>({...e,rest:1}))})"); W(600)
    E(G, "efeitosNoTurno(entradasDaIniciativa().find(e=>tokensDaEntrada(e).some(t=>t.id==='tA')),'ini',false)"); W(4500)
    ok('também acaba na virada de turno', not marca('revelacao'), efs('tA'))
    ficha([{'c': 'barbaro', 'n': 5, 'sk': 'phb14_furioso'}], relogios={}); forma('Fera', 'uso:Fúria'); A_(P, 'dxtog', v='furia'); W(2500); ok('Fúria de 2014: 10 rodadas no token', (ef('tA', 'Fúria') or {}).get('rest') == 10, efs('tA'))
    minutos(1); ok('Fúria acaba com o minuto e a forma sai', not marca('furia') and ativa() == '')
    A_(P, 'dxtog', v='furia'); W(2500); A_(P, 'dxtog', v='furia'); W(4500); ok('desligar no botão tira o efeito do token', not ef('tA', 'Fúria') and not marca('furia'), efs('tA'))
    A_(P, 'dxtog', v='furia') if E(P, "(fichaAberta().res.furia||0)<3") else None; W(2500); P.reload(); W(1500); E(P, "location.hash='#sessao'"); W(1200); E(P, "abaDaSessao='mapa';desenhaMesa()"); W(2500); E(P, "abreFicha('fA')"); W(600); ok('recarregar a página não apaga nem repete o relógio', marca('furia') and sum(e['n'] == 'Fúria' for e in efs('tA')) == 1, [marca('furia'), efs('tA')]); minutos(1); ok('e o tempo continua valendo', not marca('furia'))
    ficha(aasimar, 'aasimar', '2024', relogios={}); forma('Morcego', '', dur='1 minuto'); A_(P, 'tfentra', v='0'); W(2500); ok('transformação com "1 minuto" escrito ganha relógio', (ef('tA', 'Forma: Morcego') or {}).get('rest') == 10, efs('tA')); minutos(1); ok('e acaba sozinha', ativa() == '' and not token(G)['forma'])
    ficha(aasimar, 'aasimar', '2024', relogios={}); forma('Sapo', '', dur='até desfazer'); A_(P, 'tfentra', v='0'); W(2500); minutos(60); ok('"até desfazer" não acaba sozinha', ativa() == 'Sapo' and not ef('tA', 'Forma'))
    ficha([{'c': 'barbaro', 'n': 9, 'sk': 'phb14_furioso'}], relogios={}); A_(P, 'dxtog', v='furia'); W(2500); A_(P, 'dxtog', v='furia'); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{efs:undefined})"); W(200); A_(P, 'dxtog', v='furia'); W(3500)
    ok('desligar e religar logo em seguida começa outro relógio', marca('furia') and (ef('tA', 'Fúria') or {}).get('rest') == 10, [marca('furia'), efs('tA')])
    ok('lê o tempo escrito', E(P, "['1 minuto','2 horas','3 rodadas','uma hora','até desfazer',''].map(rodadasDoTexto).join()") == '10,1200,3,600,0,0', E(P, "['1 minuto','2 horas','3 rodadas','uma hora','até desfazer',''].map(rodadasDoTexto).join()"))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
