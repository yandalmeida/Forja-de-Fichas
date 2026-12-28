"""As seis magias de Strixhaven e Ravnica na mesa (mod/ficha/252, mod/mesa/252 e app/40-ficha/252), com dois aparelhos.
Uso: python testes/magias_de_strixhaven.py"""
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
    efs = lambda t: E(P, f"efeitosDoToken(MAPA.toks.get('{t}'))") or []
    ef = lambda t, n: next((x for x in efs(t) if n in x.get('n', '')), None)
    def poe(nome, classe='mago', nivel=5, **extra):
        ficha([{'c': classe, 'n': nivel}], **extra)
        E(P, "mudaFicha(f=>{const d=MAGIAS_DND.porNome['%s'];f.magias=[{nome:d.n,nv:d.nv,prep:true}];f.slots={};f.hd={}})" % nome.lower()); W(300)
    def conjura(circulo, alvos=()):
        E(P, "(()=>{MAPA.alvos.clear();%s.forEach(i=>MAPA.alvos.add(i));conjuraMagia(0,%s,%d)})()" % (json.dumps(list(alvos)), "'slot'" if circulo else "'free'", circulo)); W(900)
    def fixa(g, *faces):
        """os próximos dados deste aparelho saem nesta ordem (crypto, como o site sorteia)"""
        g.evaluate("""f=>{window.__fila=f.slice();if(window.__or)return;window.__or=crypto.getRandomValues.bind(crypto);
          crypto.getRandomValues=a=>{if(window.__fila.length&&a.length===1){a[0]=window.__fila.shift()-1;return a}return window.__or(a)}}""", list(faces))
    hp = lambda t: E(P, f"(infoDoToken(MAPA.toks.get('{t}')).pv||[0])[0]")
    slots = lambda n: E(P, "+(fichaAberta().slots[%d]||0)" % n)
    lugar = lambda t, g=None: json.loads(E(g or G, "JSON.stringify([MAPA.toks.get('%s').x,MAPA.toks.get('%s').y])" % (t, t)))
    M = lambda: P.locator('#modalroot').inner_text()

    # ---- catálogo: classes, dois nomes e livro
    novas = J("['Codificar Pensamentos','Farpas Prateadas','Conhecimento Emprestado','Dobra do Vórtice','Murchar e Florescer','Passo Cinético'].map(n=>[n,(MAGIAS_DND.porNome[n.toLowerCase()]||{}).pk,MAGIA_EM_INGLES[n]])")
    ok('as seis existem, com o nome em inglês e o livro', all(a and b and c for a, b, c in novas), novas)
    ok('Dobra do Vórtice e Passo Cinético também são do artífice', J("['dobra do vórtice','passo cinético'].every(n=>MAGIAS_DND.porNome[n].cl.includes('artifice'))"))

    # ---- Passo Cinético: +3 m e sem ataque de oportunidade
    poe('Passo Cinético'); conjura(2)
    e = ef('tA', 'Passo Cinético')
    ok('Passo Cinético: +3 m, com concentração', e and e.get('vp') == 3 and e.get('conc'), e)
    ok('não provoca ataques de oportunidade', E(P, "semOport(MAPA.toks.get('tA'))"))
    poe('Golpe do Zéfiro', 'patrulheiro'); ok('sem a magia, provoca', not E(P, "semOport(MAPA.toks.get('tA'))"))
    conjura(1); ok('o mesmo no Golpe do Zéfiro', E(P, "semOport(MAPA.toks.get('tA'))"), efs('tA'))

    # ---- Conhecimento Emprestado
    poe('Conhecimento Emprestado'); E(P, "mudaFicha(f=>{f.skills={arca:1}})")
    antes = J("calcula(fichaAberta()).sk.hist"); conjura(2)
    ok('Conhecimento Emprestado só oferece o que falta', P.locator('[data-a=periciaemp]').count() == 17, M()[:200])
    P.locator('[data-a=periciaemp][data-v=hist]').click(); W(400)
    ok('a perícia ganha a proficiência', J("calcula(fichaAberta()).sk.hist") == antes + 3, J("calcula(fichaAberta()).sk.hist"))
    A_(P, 'curto'); W(300); ok('e sai no descanso', J("calcula(fichaAberta()).sk.hist") == antes)
    E(P, 'fechaJanela()')

    # ---- Dobra do Vórtice
    poe('Dobra do Vórtice'); fixa(G, 2); l0 = lugar('tO'); conjura(3, ['tO']); W(3500)
    t = J('MAPA.tele')
    ok('quem falha espera o lugar novo, medido do conjurador (27 + 9 m no 3º círculo)', t and t['tok'] == 'tO' and t['de'] == 'tA' and t['alcance'] == 36, t)
    E(P, "teleporteNoToque({x:1015,y:595})"); W(1500)
    ok('o Orc, que é do mestre, vai para lá', lugar('tO') != l0 and abs(lugar('tO')[0] - 1015) < 40, [l0, lugar('tO')])
    E(G, "Object.assign(MAPA.toks.get('tO'),{x:385,y:315});gravaMovimento(MAPA.toks.get('tO'))"); W(500)
    poe('Dobra do Vórtice'); fixa(G, 20); conjura(2, ['tO']); W(3500)
    ok('quem passa fica onde está', not J('MAPA.tele||null'), J('MAPA.tele||null'))
    poe('Dobra do Vórtice'); conjura(2, ['tB'])
    ok('aliado vai sem salvaguarda', (J('MAPA.tele||null') or {}).get('tok') == 'tB' and not J('salvaguardasPedidas().length'), J('MAPA.tele||null'))
    E(P, 'MAPA.tele=null')

    # ---- Murchar e Florescer
    poe('Murchar e Florescer', nivel=5); E(P, "mudaFicha(f=>{f.pv.atual=5})"); W(300)
    a = J("areaDaMagia(fichaAberta(),MAGIAS_DND.porNome['murchar e florescer'],fichaAberta().magias[0])")
    ok('área de 3 m de raio', a['f'] == 'circ' and a['m'] == 3, a)
    E(P, 'COMBATE.cmA=false'); conjura(3, ['tO']); W(500)
    d = J('salvaguardasPedidas().map(x=>x.dados)[0]') or {}
    ok('CON, 3d6 no 3º círculo e metade para quem passa', d.get('at') == 'con' and '2d6+1d6' in str((d.get('dano') or {}).get('expr')) and (d.get('dano') or {}).get('metade'), d)
    ok('pergunta quem se cura, com ficha e do meu lado', P.locator('[data-a=florescequem]').count() == 1, M()[:200])
    P.locator('[data-a=florescequem]').first.click(); W(1500)
    op = P.locator('#rpm [data-a=rpusa]:not([data-v="-1"])')
    ok('até 2 dados de vida no 3º círculo', op.count() == 2, P.locator('#rpm').inner_text() if P.locator('#rpm').count() else 'sem janela')
    op.nth(1).click(); W(1500)
    f_ = J('({pv:fichaAberta().pv.atual,hd:fichaAberta().hd})')
    ok('gasta os dois e cura os dados + modificador', 5 + 2 + 3 <= f_['pv'] <= 5 + 12 + 3 and sum(map(int, dict(enumerate(f_['hd'])).values() if isinstance(f_['hd'], list) else f_['hd'].values())) == 2, f_)
    ok('sem gastar a reação', not E(P, "economiaDe(MAPA.toks.get('tA')).re"))
    E(G, "salvaguardasPedidas().forEach(s=>act.svfecha({dataset:{v:s.id}}))"); W(500)

    # ---- Farpas Prateadas contra um ataque
    poe('Farpas Prateadas')
    o = J("opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tA'),{v:1,tipo:'cortante',q:{t:18,n:15,m:1,ca:15,s:'tO',a:9}}).map(x=>({n:x.n,ac:x.ac,d:x.d}))")
    ok('aparece quando um inimigo acerta, antes do dano', len(o) == 1 and o[0]['n'] == 'Farpas Prateadas' and o[0]['ac'], o)
    longe = J("(()=>{const t=MAPA.toks.get('tO'),x=t.x;t.x=315+70*13;const r=opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tA'),{v:1,tipo:'cortante',q:{t:18,n:15,m:0,ca:15,s:'tO'}}).length;t.x=x;return r})()")
    ok('não alcança um atacante a mais de 18 m', longe == 0, longe)
    ok('protege também um aliado', J("opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tB'),{v:1,tipo:'cortante',q:{t:18,n:15,m:0,ca:15,s:'tO'}}).some(x=>x.n==='Farpas Prateadas')"))
    r = J("(()=>{const fx=opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tA'),{v:9,tipo:'cortante',q:{t:18,n:15,m:0,ca:15,s:'tO'}})[0].fx;const L=[];for(let i=0;i<80;i++)L.push(fx(9).v);return [L.includes(0),L.includes(9)]})()")
    ok('o novo dado pode errar, ou ainda acertar', r == [True, True], r)
    # paga e dá a vantagem
    E(P, "(()=>{const o=opcoesDeAjuda(MAPA.toks.get('tA'),MAPA.toks.get('tA'),{v:9,tipo:'cortante',q:{t:18,n:15,m:0,ca:15,s:'tO'}})[0];reacaoPaga(MAPA.toks.get('tA'),o,{v:9})})()"); W(1800)
    ok('gasta a reação e um espaço de 1º', slots(1) == 1 and E(P, "economiaDe(MAPA.toks.get('tA')).re"), slots(1))
    ok('pergunta quem ganha a vantagem: você ou um aliado', P.locator('[data-a=farpasvan]').count() == 2, M()[:200])
    P.locator('[data-a=farpasvan][data-v=tA]').click(); W(700)
    e = ef('tA', 'Farpas')
    ok('vantagem em ataque e salvaguarda, numa jogada só', e and e.get('aa') == 1 and e.get('sm') == 1 and e.get('uma') and e.get('uds'), e)
    E(P, "gastaNaSalvaguarda(MAPA.toks.get('tA'))"); W(500); ok('a salvaguarda gasta a vantagem', not ef('tA', 'Farpas'))
    ok('sem reação, não oferece de novo', not J("opcoesDeFarpas(MAPA.toks.get('tA'),MAPA.toks.get('tO')).length"))

    # ---- Farpas Prateadas contra a salvaguarda de um monstro, entre aparelhos
    poe('Farpas Prateadas'); fixa(G, 18)
    E(P, "pedeSalvaguarda({alvos:['tO'],at:'sab',cd:15,nome:'Medo',cond:['amedrontado']});1"); W(1800)
    ok('o monstro passou: a jogadora pode usar', P.locator('#rpm').count() == 1 and 'passou na salvaguarda' in P.locator('#rpm').inner_text(), P.locator('#rpm').count())
    ok('o mestre vê a espera e pode seguir sem ela', G.locator('#rpesp [data-a=rpsegue]').count() == 1)
    fixa(P, 3); P.locator('#rpm [data-a=rpusa]').first.click(); W(2500)
    ok('rola 3, fica com o menor e falha', ef('tO', 'Medo') or 'amedrontado' in (J("MAPA.toks.get('tO').dados.cond") or []), [efs('tO'), J("salvaguardasPedidas().flatMap(s=>respostasDaSalvaguarda(s.id).map(r=>r.dados))")])
    ok('gastou o espaço', slots(1) == 1, slots(1))
    W(1200); E(P, 'fechaJanela()')
    ficha([{'c': 'guerreiro', 'n': 5}]); fixa(G, 18)
    E(P, "pedeSalvaguarda({alvos:['tO'],at:'sab',cd:15,nome:'Susto',cond:['amedrontado']});1"); W(1500)
    ok('quem não tem a magia não vê pedido, e o monstro responde na hora', P.locator('#rpm').count() == 0 and not ef('tO', 'Susto'))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
sys.exit(1 if F[1] else 0)
