"""Subclasses dos outros livros oficiais (40-ficha/215), numa mesa simulada.
Uso: python testes/livros_oficiais.py"""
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
        E(P, """((c,e,s,x)=>{idDaFichaAberta='fA';mudaFicha(f=>{Object.assign(f,{classes:c,especie:e,sis:s,res:{},dmgX:{},relogios:{},mutagenicos:[],ritualTipo:'',elemDragao:'',elemEspirito:'',espiritos:0,laminaMental:0,adiada:0,agucar:0,bastiaoLei:0,maximiza:'',sobrecargas:0,forma:null,slots:{},conc:'',magias:[],armas:[],sit:{}},x);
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
    tem_botao = lambda i: 'data-v="%s"' % i in botoes()
    gastos = lambda n: E(P, "(()=>{const f=fichaAberta(),r=recursosDaFicha(f,calcula(f)).find(r=>r.id==='%s'||r.n==='%s');return r?+(f.res||{})[r.id]||0:-1})()" % (n, n))
    pv = lambda v=None: E(P, 'fichaAberta().pv.atual') if v is None else (E(P, 'mudaFicha(f=>{f.pv.atual=%d})' % v), W(200))[1]
    tem = lambda c, t='tO': c in J("condicoesDe(MAPA.toks.get('%s'))" % t)
    tele = lambda: (E(P, 'MAPA.tele&&MAPA.tele.alcance'), E(P, 'MAPA.tele=null'))[0]
    N = lambda c, n, sk, **x: ficha(um(c, n, sk), sis='2024', **x)
    V = lambda c, n, sk, **x: ficha(um(c, n, sk.replace('_', '14_', 1)), sis='2014', **x)
    reac = lambda q="{t:20,s:'tO',c:true}": J("reacoesDosOficiais(fichaAberta(),calcula(fichaAberta()),%s).map(o=>o.n)" % q)
    criatura = lambda marca: J("[...MAPA.toks.values()].filter(t=>(t.dados||{}).%s).map(t=>[t.id,+t.dados.ca,+t.dados.max])" % marca)
    limpa = lambda: E(G, "[...MAPA.toks.values()].filter(t=>!['tA','tO','tG','tB'].includes(t.id)).forEach(t=>MAPA.toks.delete(t.id))")

    # ---- Gigantes, Guia do Mestre de 2014, Dragonlance
    V('barbaro', 14, 'bgg_gigante'); a = 'cutelo' in danos(); E(P, "mudaFicha(f=>{f.dmgX={furia:true}})"); usa_com('elemcutelo', 'fogo'); d = danos().get('cutelo'); ok('Cutelo Elemental só em fúria: 2d6 de fogo no 14º', not a and d and d['e'] == '2d6' and d['tp'] == 'fogo', d)
    usa('arremessapod', ['tO']); x = sv('Arremesso Poderoso'); ok('Arremesso Poderoso: FOR', x and x['at'] == 'for', x)
    V('clerigo', 6, 'dmo_morte'); d = danos().get('toquemortecl'); ok('Toque da Morte: 5 + 2 × nível, gasta Canalizar', d and d['e'] == '17' and d['gasta'] == 'canal_c', d)
    V('paladino', 20, 'dmo_quebrador'); ok('Aura de Ódio soma CAR sempre', (danos().get('auraodio') or {}).get('e') == '3'); usa('aspectoterr', ['tO']); x = sv('Aspecto Terrível'); ok('Aspecto Terrível: SAB, amedrontado', x and x['cond'] == ['amedrontado'] and gastos('canal_p') == 1, x)
    vez(); usa('senhorterror'); vez(); ok('Senhor do Terror: desvantagem contra você', (ef('tA', 'Senhor do Terror') or {}).get('ac') == -1); usa('sombraataca', ['tO']); ok('as sombras atacam', E(P, "document.body.innerText.includes('Senhor do Terror')"))
    V('feiticeiro', 18, 'dlq_lunar'); usa_com('fenomenolunar', 'nova', ['tO']); x = sv('Nova'); ok('Lua Nova: 3d10 e invisível', x and x['dano']['expr'] == '3d10' and tem('invisivel', 'tA'), x)
    vez(); usa_com('fenomenolunar', 'crescente'); ok('Lua Crescente: 18 m', tele() == 18)

    # ---- Wildemount
    limpa(); V('guerreiro', 15, 'egw_eco'); usa('manifestaeco'); W(600); c = criatura('ecoDe'); ok('Eco: CA 14 + proficiência e 1 PV', c and c[0][1:] == [19, 1], c)
    antes = J("(()=>{const t=MAPA.toks.get('tA');return [t.x,t.y]})()"); vez(); usa('trocaeco'); depois = J("(()=>{const t=MAPA.toks.get('tA'),e=[...MAPA.toks.values()].find(t=>(t.dados||{}).ecoDe);return [[t.x,t.y],[e.x,e.y]]})()"); ok('troca de lugar com o eco', depois[1] == antes and depois[0] != antes, [antes, depois])
    vez(); usa('encarnacao'); ok('Liberar Encarnação: mais um ataque', E(P, "economiaDe(MAPA.toks.get('tA')).atq") == 1 and gastos('Liberar Encarnação') == 1); usa('potencialeco'); ok('Recuperar Potencial: PV temporários', temp() >= 5); limpa()
    V('mago', 14, 'egw_cronurgia'); usa('estase', ['tO']); x = sv('Estase'); ok('Estase Momentânea: CON, incapacitado', x and x['at'] == 'con' and x['cond'] == ['incapacitado'], x); usa_com('futuroconv', 'passa'); ok('Futuro Convergente: exaustão', tem('exausto', 'tA'))
    V('mago', 14, 'egw_graviturgia'); usa_com('densidade', 'dobro', ['tB']); e = ef('tB', 'Densidade'); ok('Ajustar Densidade no aliado: direto', e and e['vp'] == -3, e); usa_com('atracaoviol', '1d10', ['tO']); ok('Atração Violenta', 1 <= 60 - hp('tO') <= 10); usa('horizontepuxa', ['tO']); x = sv('Horizonte'); ok('Horizonte: FOR 2d10', x and x['at'] == 'for' and x['dano']['metade'], x)

    # ---- Fizban
    V('monge', 11, 'ftd_dragao'); usa_com('soprodrag', 'fogo', ['tO']); x = sv('Sopro do Dragão'); ok('Sopro: 3 dados de Artes Marciais no 11º', x and x['dano']['expr'] == '3d8', x); usa_com('aspectowyrm', 'frio'); ok('Aspecto do Wyrm: resistência a você e ao aliado', ef('tA', 'Wyrm') and ef('tB', 'Wyrm'), efs('tB'))
    V('patrulheiro', 15, 'ftd_draco'); usa_com('invocadraco', 'ácido'); W(600); c = criatura('dracoDe'); ok('Draco: CA 14 + proficiência e 5 + 5 × nível', c and c[0][1:] == [19, 80], c); vez(); usa_com('soprodraco', 'ácido', ['tO']); x = sv('Sopro do Draco'); ok('Sopro do Draco: 10d6', x and x['dano']['expr'] == '10d6', x); limpa()

    # ---- Faerûn
    N('bardo', 14, 'fr24_lua'); usa('eclipse', ['tB']); ok('Eclipse: Inspiração no aliado, invisível e 9 m', ef('tB', 'Inspiração') and tem('invisivel', 'tA') and tele() == 9 and gastos('insp') == 1, efs('tB')); a = hp('tB'); usa_com('vitalunar', 'livre', ['tB']); ok('Vitalidade Lunar: 1d6 sem gastar', 1 <= hp('tB') - a <= 6 and gastos('insp') == 1)
    N('clerigo', 17, 'fr24_conhecimento24'); usa('presciencia'); ok('Presciência Divina', (ef('tA', 'Presciência') or {}).get('aa') == 1)
    N('feiticeiro', 18, 'fr24_fogomagico'); usa_com('fogomagico', 'radiante', ['tO']); ok('Fogo Radiante: 1d8', 1 <= 60 - hp('tO') <= 8); usa('coroafogo'); ok('Coroa: voo de 18 m', (ef('tA', 'Coroa') or {}).get('vv') == 18)
    N('guerreiro', 7, 'fr24_estandarte'); a = hp('tB'); usa('recgrupo'); ok('Recuperação em Grupo: 1d4 + nível no aliado', 8 <= hp('tB') - a <= 11 and ef('tB', 'Táticas'), hp('tB'))
    N('ladino', 13, 'fr24_tres'); usa_com('alianca', 'bhaal'); ok('Aliança Terrível: resistência a veneno', E(P, "defesasDaFicha(fichaAberta(),calcula(fichaAberta())).some(d=>/Aliança/.test(d.n)&&d.t.includes('veneno'))")); usa('sedesangue', ['tO']); ok('Sede de Sangue: teletransporte e aura de INT', tele() == 9 and hp('tO') == 57, hp('tO')); usa('aterroriza', ['tO']); x = sv('Aterrorizar'); ok('Aterrorizar: SAB', x and x['cond'] == ['amedrontado'], x)
    N('mago', 14, 'fr24_cantante24'); a = conta('ca'); E(P, "act.cancaolamina({dataset:{v:'1'}})"); W(700); ok('Canção da Lâmina de 2024: + INT na CA', conta('ca') - a == 3, [a, conta('ca')]); ok('e INT com a arma', E(P, "atributoDoArtifice({...fichaAberta()},{nome:'Rapieira'},{m:{int:4,des:1,for:1}},'des')") == 'int'); ok('sem o dano da versão de 2014', 'cancaovit' not in danos())
    N('paladino', 15, 'fr24_genios'); usa_com('destelem', 'dao', ['tO']); ok('Destruição do Dao: agarrado e contido', tem('agarrado') and tem('contido') and gastos('canal_p') == 1); usa_com('auraelem', 'fogo'); ok('Aura Elemental no aliado', (ef('tB', 'Aura') or {}).get('res') == 'fogo', efs('tB')); ok('Repreensão Elemental na reação', reac() == ['Repreensão Elemental'], reac())
    N('patrulheiro', 15, 'fr24_inverno'); ok('Golpes Polares: 1d6 no 11º', danos()['polares']['e'] == '1d6'); usa('geadacacador'); ok('Geada do Caçador', temp() >= 16); a = hp('tB'); usa('almafort'); ok('Alma Fortificante cura o aliado', hp('tB') - a >= 16); ok('Retaliação Arrepiante', reac() == ['Retaliação Arrepiante']); usa('assombra'); usa('assombrafrio'); ok('Assombração Congelada: 2d4 de frio', 2 <= 60 - hp('tO') <= 8, hp('tO'))

    # ---- Ravenloft de 2024
    N('bardo', 6, 'rv24_espiritos24'); usa_com('espirito24', '9'); ok('espírito guardado', E(P, 'fichaAberta().conto24.n') == 9 and gastos('insp') == 1); vez(); usa('libera24', ['tO']); x = sv('Incendiário'); ok('Incendiário: 4 dados, DES', x and x['dano']['expr'].startswith('4d') and not E(P, 'fichaAberta().conto24'), x)
    N('bruxo', 14, 'rv24_mortovivo24'); usa('pavor24'); ok('Forma do Pavor de 2024: PV temporários, voo e resistência', temp() >= 15 and ef('tA', 'Pavor Superior') and J('fichaAberta().dmgX.pavor')); E(P, "mudaFicha(f=>{f.pv={atual:5,temp:0}});danoNaFicha(MAPA.toks.get('tA'),12,'fogo','Orc',false,false,{s:'tO'})"); W(1500); x = sv('Casca'); ok('Casca Necrótica: de pé com o dobro do nível', pv() == 28 and x and x['at'] == 'con', [pv(), x])
    N('clerigo', 17, 'rv24_sepultura24'); usa('caminhosep24', ['tO']); e = ef('tO', 'Sepultura'); ok('Caminho para a Sepultura: desvantagem', e and e['aa'] == -1 and e['sm'] == -1, e); usa('fechasep24', ['tO']); ok('encerra com + nível de dano', hp('tO') == 43 and not ef('tO', 'Sepultura'), hp('tO')); a = hp('tB'); usa('guardalma24', ['tB']); ok('Guardião de Almas: 2 × nível', hp('tB') == min(40, a + 34), hp('tB'))
    N('feiticeiro', 18, 'rv24_sombras24'); usa('andasombra24'); ok('Caminhar nas Sombras: 36 m', tele() == 36); usa('umbral24'); ok('Forma Umbral gasta o uso', ef('tA', 'Umbral') and gastos('Forma Umbral') == 1)
    r = J("(()=>{const f=clone(fichaAberta()),c=calcula(f);return [forcaDoTumulo(f,c,-20,false).hp,forcaDoTumulo(f,c,5,false)]})()"); ok('Força do Túmulo: CAR + nível, uma vez', r == [21, None], r)
    N('ladino', 13, 'rv24_fantasma24'); E(P, "lamentoMarca(fichaAberta(),MAPA.toks.get('tA'),['tO'])"); ok('Lamentos do Túmulo de 2024', E(P, 'lamentoPode()')); usa('fantasmal24'); ok('Caminhada Fantasma', (ef('tA', 'Fantasm') or {}).get('vv') == 3)
    N('patrulheiro', 15, 'rv24_oco'); usa('iraselvagem'); x = sv('Aura Inquietante'); ok('Ira Selvagem: +2 na CA e aura', (ef('tA', 'Ira Selvagem') or {}).get('ca') == 2 and x and gastos('marca') == 1, x); pv(5); usa('podfaminto'); ok('Poder Faminto cura', pv() >= 9); pv(5); E(P, "danoNaFicha(MAPA.toks.get('tA'),9,'fogo','Orc',false,false,{s:'tO'})"); W(900); ok('Guardião Ancestral: volta com 2 × nível', pv() == 30, pv())
    N('artifice', 9, 'rv24_reanimador'); a = hp('tB'); usa('choquevida', ['tB']); x = sv('Choque de Vida'); ok('Choque de Vida: nível em PV e 2d4 em volta', hp('tB') - a == 9 and x and x['dano']['expr'] == '2d4', x); vez(); usa('reanima'); W(600); c = criatura('reanDe'); ok('Companheiro Reanimado: 5 + 5 × nível', c and c[0][1:] == [13, 50], c); limpa()

    # ---- Eberron, Drops e Arcana Unleashed
    N('artifice', 5, 'ef24_cartografo'); usa('saltoportal'); ok('Salto de Portal: 3 m por metade do deslocamento', tele() == 3 and E(P, "economiaDe(MAPA.toks.get('tA')).dx") == -0.5)
    N('druida', 14, 'dd24_enxame'); usa('protdaninho'); ok('Protetores Daninhos: Desengajar e resistência', E(P, "economiaDe(MAPA.toks.get('tA')).des") == 1 and 'cortante' in (ef('tA', 'Daninhos') or {}).get('res', '')); usa('infestaalvo', ['tO']); x = sv('Infestar'); ok('Infestar: CON 1d8', x and x['dano']['expr'] == '1d8', x)
    N('guerreiro', 18, 'dd24_pesar'); usa_com('desespero', 'pavor', ['tO']); ok('Golpe Desesperador: dano e Pavor', hp('tO') < 60 and (ef('tO', 'Pavor') or {}).get('sm') == -1); usa('mantoluto'); ok('Manto do Luto na reação', reac() == ['Manto do Luto'], reac()); usa('aparicao', ['tO']); ok('Aparição Temida', tele() == 9 and sv('Aparição'))
    N('bruxo', 6, 'au24_vestigio'); usa_com('vestigio', 'corruptor'); W(600); c = criatura('vestDe'); ok('Vestígio: CA 13 + CAR e 4 + 4 × nível', c and c[0][1:] == [16, 28], c); limpa(); usa_com('vestigio', 'celestial'); W(500); a = hp('tB'); vez(); usa('poderdivino', ['tB']); ok('Poder Divino celestial cura', hp('tB') > a); limpa()
    N('clerigo', 3, 'au24_arcano24'); usa('modmagia', ['tO']); ok('Modificar Magia: −1d6 na salvaguarda', (ef('tO', 'Modificar') or {}).get('ds') == '-1d6')
    N('guerreiro', 10, 'au24_arqueiro24'); usa_com('tiroarcano', 'agarrador', ['tO']); x = sv('Tiro Agarrador'); ok('Tiro Agarrador: um dado e FOR', hp('tO') < 60 and x and x['at'] == 'for' and x['cond'] == ['contido'], x); usa_com('tiroarcano', 'perfurante', ['tO', 'tG']); x = sv('Tiro Perfurante'); ok('Tiro Perfurante: DES, metade', x and x['dano']['metade'] and len(x['alvos']) == 2, x)
    N('mago', 6, 'au24_conjurador24'); usa('transposicao24'); ok('Transposição: 18 m no 6º', tele() == 18); usa('invocadura', ['tB']); ok('Invocações Duradouras', ef('tB', 'Invocações') and E(P, "+MAPA.toks.get('tB').dados.temp") == 12)
    N('mago', 10, 'au24_encantador24'); usa('hipnotico24', ['tO']); x = sv('Hipnótica'); ok('Presença Hipnótica', x and x['cond'] == ['enfeiticado', 'incapacitado'], x); ok('Encanto Instintivo na reação', reac() == ['Encanto Instintivo'], reac())
    r = J("(()=>{const o=reacoesDosOficiais(fichaAberta(),calcula(fichaAberta()),{t:20,s:'tO',c:true})[0].fx(10);return [o.v,o.tx]})()"); ok('Encanto Instintivo: SAB decide', r[0] in (0, 10) and 'SAB' in r[1], r)
    N('mago', 14, 'au24_necromante24'); usa('fortmorto', ['tB']); ok('Fortalecer Mortos-Vivos: nível em PV temporários', E(P, "+MAPA.toks.get('tB').dados.temp") == 14)
    N('monge', 6, 'au24_mistico24', res={'foco': 4}); usa_com('focomistico', '1'); ok('Foco Místico: o espaço vira Foco', gastos('foco') == 3 and E(P, 'fichaAberta().slots[1]') == 1)

    N('guerreiro', 20, 'campeao'); ok('outra subclasse não ganha nada disso', not any(tem_botao(i) for i in ('eclipse', 'tiroarcano', 'manifestaeco', 'desespero', 'recgrupo', 'soprodrag')))
    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
