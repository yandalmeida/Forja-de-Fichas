"""Novos Arquétipos (Biblioteca Élfica) na mesa: contas, botões e efeitos conferidos no livro (40-ficha/230 e mod/ficha/230).
Uso: python testes/novos_arquetipos.py"""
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

    J = lambda x: json.loads(E(P, 'JSON.stringify(' + x + ')'))
    def ficha(classes, especie='humano', sis='2014', **extra):
        """troca a ficha da jogadora: classes, espécie, atributos fixos (+3 em tudo), recursos cheios e a economia do turno zerada"""
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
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
    s24 = lambda c, n, sk, **x: ficha(um(c, n, sk), sis='2024', **x)
    s14 = lambda c, n, sk, **x: ficha(um(c, n, 'phb14_' + sk), sis='2014', **x)
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))

    N = lambda c, n, sk, **x: ficha(um(c, n, 'na_' + sk), sis='2024', **x)
    FURIA = {'furia': True}
    vant = lambda at='sab', **d: J("ajusteDaSalvaguarda({v:[],d:[],dd:[]},MAPA.toks.get('tA'),{dados:%s}).v" % json.dumps({'at': at, **d}))
    acerta = lambda tipo, rotulo='Machado': (E(P, "depoisDoDanoDosLivros({alvos:['tO'],atq:{tO:{t:16,ca:12}},v:9,vs:{},tps:{},tipo:'%s',rotulo:'%s · dano',de:'ana'})" % (tipo, rotulo)), W(1500))
    conds = lambda t: E(P, "condicoesDe(MAPA.toks.get('%s'))" % t)

    # ---- Bárbaro: Cicatrizes Rúnicas
    N('barbaro', 14, 'runico'); usa('percepcega'); ok('percepção às cegas só com o ritual', not ef('tA', 'Percepção'))
    usa_com('ritualmist', '2'); x = ef('tA', 'Ritual de Misticismo') or {}
    ok('Ritual de Misticismo: 2 horas no 2º círculo e gasta o espaço', x.get('rest') == 1200 and x.get('tk') == 'sab' and J('fichaAberta().slots').get('2') == 1, x)
    ok('e enxerga no escuro do mapa', E(P, "visaoNoEscuro(MAPA.toks.get('tA'))") == 18)
    usa('percepcega'); ok('Percepção às Cegas de 9 m', (ef('tA', 'Percepção') or {}).get('vi') == 9)
    usa_com('cicatrizrit', 'pv'); ok('a cicatriz pergunta o círculo', 'Qual foi o círculo' in M2(P), M2(P)[:200])
    usa_com('cicatrizrit', 'ca:3'); ok('Cicatriz: + o círculo na CA', (ef('tA', 'Cicatriz') or {}).get('ca') == 3)

    r = J("['2024','2014'].map(sis=>efeitoMagia({...clone(fichaAberta()),sis},MAGIAS_DND.porNome['visão no escuro'],{nome:'Visão no Escuro',nv:2})).map(e=>e&&e.dve)"); ok('a magia Visão no Escuro também vale no mapa: 45 m em 2024, 18 m em 2014', r == [45, 18], r)

    # ---- Desistente
    N('barbaro', 14, 'desistente', dmgX=FURIA); ok('Aversão à Magia: vantagem contra magia', vant(mg=1) == ['Aversão à Magia'], vant(mg=1))
    r = J("defesasDaFicha(fichaAberta()).filter(d=>d.on&&d.sp&&d.tp==='res').length"); ok('e resistência ao dano dela', r >= 1, r)
    usa('supersticioso', ['tO']); x = sv('Supersticioso') or {}; ok('Supersticioso Revoltado: SAB, CD 8 + proficiência + CAR', x.get('at') == 'sab' and x.get('cd') == 16, x)
    vez(); usa_com('furiaabsorve', '4'); x = ef('tA', 'Fúria Absorvente') or {}; ok('Fúria Absorvente soma o círculo', x.get('da') == '4' and x.get('dm') == '4', x)
    r = J("[true,false].map(mag=>vantagemNoAtaque(MAPA.toks.get('tO'),MAPA.toks.get('tA'),null,{t:'dist',n:18,mag}).d.includes('Fúria Absorvente'))"); ok('ataque com magia contra você: desvantagem', r == [True, False], r)

    # ---- Furioso Imortal
    N('barbaro', 14, 'imortal', dmgX=FURIA); ok('Fortitude Instintiva: vantagem em CON na fúria', vant('con') == ['Fortitude Instintiva'], vant('con'))
    r = J("(()=>{const t=MAPA.toks.get('tA'),d=t.dados;return [1,2,3].map(exa=>{t.dados={...d,cond:['exausto'],exa};const x=exaustaoDe(t);t.dados=d;return x})})()"); ok('ignora o 1º nível de exaustão', r == [0, 1, 2], r)
    N('barbaro', 14, 'imortal'); r = J("(()=>{const f=clone(fichaAberta());const q=quedaDosArquetipos(f,calcula(f));return [q&&q.hp,f.dmgX.furia,f.res.furia]})()"); ok('cairia a 0 PV: entra em fúria com 1 PV', r == [1, True, 1], r)
    r = J("(()=>{const f=clone(fichaAberta());f.morte={s:0,f:2};const n=[];for(let i=0;i<3;i++)falhasContraAMorte(f,5,0,99,false,n);return [f.morte.f,falhasQueMatam(f)]})()"); ok('só cinco falhas matam', r == [5, 5], r)
    N('barbaro', 14, 'urso'); ok('para os outros, continuam três', E(P, 'falhasQueMatam(fichaAberta())') == 3)

    # ---- Guerreiro Urso
    armas = lambda: {a['nome']: a['dado'] for a in J('armasDosLivros(fichaAberta())')}
    for nivel, forca, mordida, garras in ((3, 19, '1d8', '2d6'), (5, 19, '1d8', '2d4'), (9, 21, '1d8', '2d4'), (11, 21, '2d8', '2d6'), (16, 23, '2d8', '2d6')):
        N('barbaro', nivel, 'urso', dmgX=FURIA); r = [conta('at')['for'], armas().get('Mordida de urso'), armas().get('Garras de urso')]
        ok('urso no nível %d: FOR %d, %s e %s' % (nivel, forca, mordida, garras), r == [forca, mordida, garras], r)
    d = danos(); ok('no 11º, +1d6 nas armas, e nada do Dano de Fúria comum', d.get('ursoarma', {}).get('e') == '1d6' and not any(x['n'] == 'Fúria' and x['e'] for x in d.values() if x['id'] == 'furia' and x['e'] not in ('', '+0')), d.get('furia'))
    acerta('cortante', 'Garras de urso'); ok('Abraço Esmagador: as garras agarram e impedem', {'agarrado', 'contido'} <= set(conds('tO')), conds('tO'))
    N('barbaro', 9, 'urso'); ok('fora da fúria, FOR normal e sem garras', conta('at')['for'] == 16 and not armas())

    # ---- Protetor Tribal
    N('barbaro', 14, 'protetor'); usa('terranatal'); ok('Terra Natal: vantagem em FOR e DES e nas três perícias', 'Terra Natal' in vant('des') and not vant('sab') and set(J('calcula(fichaAberta()).it.skv')) == {'atle', 'furt', 'sobr'}, [vant('des'), J('calcula(fichaAberta()).it.skv')])
    usa('bastiao'); x = sv('Bastião') or {}; ok('Bastião Incansável repete a salvaguarda', (x.get('ef') or {}).get('rep', {}).get('at') == 'sab', x)
    vez(); usa('defensortribo', ['tB']); ok('Defensor da Tribo marca o aliado', ef('tB', 'Defensor da Tribo'))

    # ---- Raivoso Elemental
    for elemento, tipo, at in (('agua', 'frio', 'con'), ('fogo', 'fogo', 'des'), ('terra', 'ácido', 'con')):
        N('barbaro', 10, 'elemental', dmgX=FURIA, elemFuria=elemento); acerta('cortante + ' + tipo); x = sv('Ira Primitiva') or {}
        ok('Ira Primitiva (%s): %s' % (elemento, at.upper()), x.get('at') == at and x.get('cd') == 15, x); E(G, "apagaObjetos(salvaguardasPedidas().map(x=>x.id))"); W(300)
    N('barbaro', 10, 'elemental', dmgX=FURIA, elemFuria='ar'); acerta('cortante + elétrico'); ok('Ira Primitiva (ar): sem reações, sem salvaguarda', (ef('tO', 'Ira Primitiva') or {}).get('sr') == 1)
    acerta('cortante'); ok('Fúria Elemental aparece uma vez só', [d for d in danos() if 'elem' in d] == ['elemfuria'], list(danos()))
    N('barbaro', 6, 'elemental', elemFuria='agua'); a = J('movimentoDe(fichaAberta()).nado'); N('barbaro', 6, 'elemental', elemFuria='terra'); ok('Trilha Primordial: nada ou escala 6 m', a == 6 and J('movimentoDe(fichaAberta()).escal') == 6)

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
