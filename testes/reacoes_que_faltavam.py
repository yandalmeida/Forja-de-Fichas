"""Reações de talento, espécie e item que o site não oferecia na hora certa (40-ficha/232, mod/ficha/232 e mod/mesa/232).
Uso: python testes/reacoes_que_faltavam.py"""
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

    tela = lambda: E(P, "[...document.querySelectorAll('.reanao')].map(x=>x.parentElement.innerText).join(' ')")
    pv = lambda: E(P, 'minhaFicha().pv.atual')
    livre = lambda: E(P, "!economiaDe(MAPA.toks.get('tA')).re")
    recurso = lambda n: E(P, "(()=>{const f=minhaFicha();return (usoDaReacao(f,calcula(f),%s)||{}).sobra??null})()" % json.dumps(n))
    pedidos = lambda nome: json.loads(E(G, "JSON.stringify([...OBJETOS_DA_MESA.m.values()].filter(o=>o.tipo==='sv'&&o.dados.nome===%s).map(o=>o.dados))" % json.dumps(nome)))
    efeitos = lambda t: json.loads(E(G, "JSON.stringify(efeitosDoToken(MAPA.toks.get('%s')))" % t))
    condicoes = lambda t: json.loads(E(G, "JSON.stringify(condicoesDe(MAPA.toks.get('%s')))" % t))

    # ajuste: código que mexe na ficha f (talento, espécie, item)
    def poe(ajuste):
        while P.locator('.reanao').count(): P.locator('.reanao').first.click(); W(1300)
        E(G, "['tA','tO','tB'].forEach(id=>tiraEfeito(id,efeitosDoToken(MAPA.toks.get(id)).map(e=>e.id)));['tA','tO','tB'].forEach(id=>salvaDadosDoToken(MAPA.toks.get(id),{cond:[]}));salvaDadosDoToken(MAPA.toks.get('tB'),{hp:40})")
        E(P, "MAPA.tele=null;idDaFichaAberta='fA';mudaFicha(f=>{f.sis='2024';delete f.mundo;f.tl=[];f.itens=[];f.defesa=[];f.especie='humano';f.res={};f.hd=[];f.slots={};f.insp=false;f.classes=[{c:'guerreiro',n:5,sk:''}];f.armas=[{nome:'Espada longa',dado:'1d8',tipo:'cortante',flag:'',attr:'auto'}];f.pv.atual=40;f.pv.max=60;f.pv.temp=0;%s});gravaEconomia(MAPA.toks.get('tA'),{re:undefined,esq:undefined});0" % ajuste)
        for _ in range(25):
            if E(P, "minhaFicha().updatedAt") == E(G, "((fichaDoMembro('ana')||{}).f||{}).updatedAt"): break
            W(200)
    talento = lambda k, a='': "f.tl=[{k:'%s',a:'%s'}]" % (k, a)
    SW5E = {'trandoshan', 'tognath', 'clawdite', 'quermian', 'xexto'}  # em ficha de SW5e: os usos por descanso vêm de lá
    especie = lambda k: "f.especie='%s'" % k + (";f.sis='2014';f.mundo='sw5e';f.classes=[{c:'sw_guerreiro',n:5,sk:''}]" if k in SW5E else '')
    item = lambda k: "adicionaItem(f,'%s');f.itens.forEach(x=>{x.eq=true;x.sint=true})" % k
    arma = lambda k: "f.armas.push({nome:TALENTOS_E_ITENS.I['m_%s'].n,mk:'m_%s',dado:'1d8',tipo:'cortante',flag:'',attr:'auto',ativa:true,sint:true})" % (k, k)

    def escolhe(texto):
        P.locator('button', has_text=texto).last.click(); W(1700)
    ATAQUE = {'t': 13, 'n': 9, 'm': 0, 'a': 9, 'ca': 12, 's': 'tO', 'c': True}
    def bate(v=8, tipo='cortante', alvo='tA', ataque=True, **k):
        E(G, "danoAplica('%s',%d,'%s','Garra',false,true,0,%s)" % (alvo, v, tipo, json.dumps({**ATAQUE, **k}) if ataque else 'null')); W(1200)
    # o que a reação oferece, sem passar pela tela
    def ao_dano(tipo='cortante', v=8, fonte='tO', ataque=True, **k):
        return json.loads(E(P, "(()=>{const f=minhaFicha();return JSON.stringify(reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),%d,'%s',%s,'Garra',%s).map(o=>o.n))})()" % (v, tipo, json.dumps({**ATAQUE, 's': fonte, **k}) if ataque else 'null', json.dumps(fonte))))
    def na_salvaguarda(at='des', **k):
        return json.loads(E(P, "JSON.stringify(salvaguardaOpcoes(minhaFicha(),calcula(minhaFicha()),'%s',%s,new Set()).map(o=>o.n))" % (at, json.dumps({'tot': 12, 'cd': 15, 'n': 8, 'b': 4, **k}))))

    # ---- cada uma aparece quando deve e só quando deve ----
    # nome, ajuste, situação em que vale, situação em que não vale (None = vale para qualquer dano)
    CASOS = [
        ('Desvanecer', talento('x_desvanecer'), {}, None),
        ('Resistência Reativa', talento('ftd_cromatico'), {'tipo': 'fogo'}, {'tipo': 'cortante'}),
        ('Represália Telecinética', talento('ftd_gema'), {}, {'fonte': 'tG'}),
        ('Retaliação Gélida', talento('bgg_furia'), {}, {'ataque': False}),
        ('Fuga Nebulosa', talento('bgg_astucia'), {}, None),
        ('Dádiva da Resistência a Energia', talento('e_energia'), {'tipo': 'frio'}, {'tipo': 'cortante'}),
        ('Guarda de Vitalidade', talento('as_cacador'), {'tipo': 'necrótico'}, {'tipo': 'fogo'}),
        ('Grito Sobrenatural', talento('rvg_sussurros'), {'t': 14}, {'t': 25}),
        ('Passo da Névoa', talento('rvg_nevoa'), {}, {'v': 90}),
        ('Carne Endurecida', talento('as_dor'), {}, {'tipo': 'fogo'}),
        ('Lutador Esquivo', talento('wg_esquivo'), {}, {'v': 90}),
        ('Proteção Celestial', talento('psc_justo'), {}, None),
        ('Asas Protetoras', talento('ftd_metalico'), {'t': 14}, {'n': 20, 't': 24}),
        ('Segunda Chance', talento('x_segunda_chance'), {}, {'ataque': False}),
        ('Magia do Manto Branco', talento('dlq_branco') + ";f.classes=[{c:'mago',n:5,sk:''}]", {}, None),
        ('Desviar do Hadozee', especie('hadozee'), {}, None),
        ('Trava de Emergência', especie('mecagnomo'), {'v': 25}, {'v': 2}),
        ('Regenerativo', especie('trandoshan'), {}, {'v': 90}),
        ('Nervos Primitivos', especie('tognath'), {}, None),
        ('Rosto Perturbador', especie('clawdite'), {}, {'ataque': False}),
        ('Bordão do Acrobata', arma('dm_bordao_acrobata'), {'c': False}, {'c': True}),
        ('Marca Sombria', item('m_tc_tat_sombra'), {}, None),
        ('Escudo da Runa Uven', item('m_mm_escudo_uven'), {}, {'ataque': False}),
        ('Medalha da Tartaruga', item('m_cn_tartaruga'), {}, {'ataque': False}),  # o +5 dura até o próximo turno: vale até em acerto alto
        ('Lingote da Runa Skold', item('m_sk_lingote_skold'), {}, {'m': -1}),
        ('Crânios Tagarelas', item('m_au_cajado_cranios_tagarela'), {}, {'m': -1}),
        ('Arquivo da Astromancia', item('m_tc_arquivo_astros'), {}, {'t': 22}),
        ('Broche dos Elementos', item('m_nf_broche'), {'tipo': 'elétrico'}, {'tipo': 'radiante'}),
        ('Orbe de Proteção', item('m_eb_orbe_escudo'), {'tipo': 'radiante'}, {'tipo': 'fogo'}),
        ('Atlas dos Horizontes Sem Fim', item('m_tc_atlas'), {}, {'ataque': False}),
        ('Anel da Perfídia', item('m_ca_anel_traicao'), {}, None),
        ('Broquel de Safira', item('m_fz_broquel_safira'), {}, {'fonte': 'tG'}),
        ('Escudo do Cavaleiro', item('m_dm_escudo_cavaleiro'), {}, {'t': 30}),
    ]
    limpa = "0"
    poe(limpa); nada = set(ao_dano()) | set(ao_dano('fogo')) | set(ao_dano('radiante'))
    ok('sem nada disso na ficha, nada é oferecido', not nada & {c[0] for c in CASOS}, nada)
    for nome, ajuste, vale, naoVale in CASOS:
        poe(ajuste); tem = ao_dano(**vale); ok(nome + ': aparece', nome in tem, tem)
        if naoVale is not None: tem = ao_dano(**naoVale); ok(nome + ': não aparece fora de hora', nome not in tem, [naoVale, tem])
        ok(nome + ': está na lista de reações da ficha', E(P, "reacaoLista(minhaFicha(),calcula(minhaFicha())).some(([n,falta])=>n===%s&&!falta)" % json.dumps(nome)))
    for nome, ajuste, uso in [(c[0], c[1], c[0]) for c in CASOS if c[0] in ('Desvanecer', 'Resistência Reativa', 'Desviar do Hadozee', 'Marca Sombria', 'Medalha da Tartaruga')] + [('Escudo da Runa Uven', item('m_mm_escudo_uven'), 'Runa Uven')]:
        poe(ajuste + ";const u=usoDaReacao(f,calcula(f),'%s');f.res[u.id]=99" % uso); ok(nome + ': sem uso, não aparece', nome not in ao_dano('fogo') and nome not in ao_dano(), ao_dano())
    # Medalha da Tartaruga num acerto alto: aparece avisando que este ataque acerta, e não apaga o dano (o +5 fica para os próximos)
    poe(item('m_cn_tartaruga'))
    alto = json.loads(E(P, "(()=>{const f=minhaFicha(),o=reacaoFicha(f,calcula(f),MAPA.toks.get('tA'),8,'cortante',%s,'Garra','tO').find(o=>o.n==='Medalha da Tartaruga');return JSON.stringify(o?[o.d,o.fx(8)]:null)})()" % json.dumps({**ATAQUE, 't': 30})))
    ok('Medalha da Tartaruga: acerto alto ainda oferece e mantém o dano', alto and 'ainda acerta' in alto[0] and alto[1]['v'] == 8, alto)
    poe(arma('gr_cajado_cego')); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{alt:3})"); W(); voando = ao_dano(); E(G, "salvaDadosDoToken(MAPA.toks.get('tO'),{alt:undefined})"); W()
    ok('Cajado Ofusca-Céu: só contra quem está voando', 'Cajado Ofusca-Céu' in voando and 'Cajado Ofusca-Céu' not in ao_dano(), voando)

    # ---- salvaguardas que falharam ----
    MENTE = {'cond': ['amedrontado']}
    for nome, ajuste, vale, naoVale in [
        ('Passo da Sorte', especie('harengon'), ('des', {}), ('sab', {})),
        ('Reforço em CON', talento('au_anatomia'), ('con', {}), ('des', {})),
        ('Firmar-se', talento('rv_sobrevivente'), ('sab', MENTE), ('sab', {})),
        ('Simbiose Sustentada', talento('rvg_simbiose'), ('int', {}), ('int', {'tot': 2})),
        ('Dois Cérebros', especie('quermian'), ('sab', {}), ('des', {})),
        ('Mente Dividida', especie('xexto'), ('sab', {}), ('des', {})),
        ('Armadura Antimagia', "f.defesa=[{id:'d1',n:'Armadura Antimagia',mk:'m_bm_armadura_antimagia',t:'armadura',k:'placas',sint:true}];f.defArm='d1'", ('for', {'mg': 1}), ('for', {})),
        ('Escaravelho da Proteção', item('m_escaravelho'), ('for', {'mg': 1}), ('for', {})),
    ]:
        poe(ajuste); a = na_salvaguarda(vale[0], **vale[1]); b_ = na_salvaguarda(naoVale[0], **naoVale[1])
        ok(nome + ': aparece na salvaguarda certa', nome in a and nome not in b_, [a, b_])
    poe(especie('harengon')); E(G, "salvaDadosDoToken(MAPA.toks.get('tA'),{cond:['caido']})"); W(); ok('Passo da Sorte: caído, não', 'Passo da Sorte' not in na_salvaguarda('des'))
    poe(especie('harengon')); E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:1})"); W(); ok('Passo da Sorte: reação já usada, não', 'Passo da Sorte' not in na_salvaguarda('des'))
    na_mesa = lambda alvo, tot: json.loads(E(P, "JSON.stringify(ajudasNaSalvaguarda(MAPA.toks.get('tA'),MAPA.toks.get('%s'),{tot:%d,cd:15}).map(o=>o.n))" % (alvo, tot)))
    poe(talento('au_pressagios')); ok('Premonição Prestativa: em mim e no aliado a 9 m, se 1d4 resolver', 'Premonição Prestativa' in na_mesa('tA', 12) and 'Premonição Prestativa' in na_mesa('tB', 12) and not na_mesa('tB', 9), [na_mesa('tB', 12), na_mesa('tB', 9)])
    poe(item('m_tc_arquivo_astros')); ok('Arquivo da Astromancia: também na salvaguarda', 'Arquivo da Astromancia' in na_mesa('tB', 12))

    # ---- na mesa, com o jogador e o mestre ----
    poe(talento('x_desvanecer')); bate(); ok('Desvanecer: a mesa pergunta', 'Desvanecer' in tela(), tela()); escolhe('Desvanecer')
    ok('sofre o dano, fica invisível, gasta o uso e a reação', pv() == 32 and 'invisivel' in condicoes('tA') and recurso('Desvanecer') == 0 and not livre(), [pv(), condicoes('tA'), recurso('Desvanecer')])
    poe(talento('ftd_cromatico')); bate(9, 'fogo'); escolhe('Resistência Reativa'); ok('Resistência Reativa: metade do dano', pv() == 36, pv())
    poe(talento('ftd_gema', 'car')); bate(); escolhe('Represália Telecinética'); W(700); sv = pedidos('Represália Telecinética')
    ok('Represália: o atacante faz FOR contra 2d8, com empurrão', len(sv) == 1 and sv[0]['at'] == 'for' and sv[0]['alvos'] == ['tO'] and sv[0]['dano']['expr'] == '2d8' and sv[0]['ef']['emp'], sv)
    poe(talento('bgg_furia', 'con')); bate(); escolhe('Retaliação Gélida'); W(700); sv = pedidos('Retaliação Gélida')
    ok('Retaliação Gélida: CON, frio e deslocamento 0', len(sv) == 1 and sv[0]['at'] == 'con' and sv[0]['dano']['tipo'] == 'frio' and sv[0]['ef']['vel0'], sv)
    poe(talento('bgg_astucia')); bate(9); escolhe('Fuga Nebulosa'); W(500); ok('Fuga Nebulosa: metade do dano e o teleporte de 9 m espera o toque', pv() == 36 and E(P, 'MAPA.tele&&MAPA.tele.alcance') == 9, [pv(), E(P, 'JSON.stringify(MAPA.tele)')])
    poe(talento('as_dor')); bate(); escolhe('Carne Endurecida'); W(500); a = pv(); E(P, "gravaEconomia(MAPA.toks.get('tA'),{re:1})"); W(300); bate(8); ok('Carne Endurecida: o próximo golpe já vem pela metade', a == 32 and pv() == 28, [a, pv()])
    poe(talento('wg_esquivo')); bate(); escolhe('Lutador Esquivo'); W(500); ok('Lutador Esquivo: fica Esquivando', E(G, "!!economiaDe(MAPA.toks.get('tA')).esq"))
    poe(especie('hadozee')); bate(20); escolhe('Desviar do Hadozee'); ok('Hadozee: reduz 1d6 + proficiência', 24 <= pv() <= 29, pv())
    poe(especie('trandoshan')); bate(20); escolhe('Regenerativo'); W(700); ok('Regenerativo: sofre o dano, cura e gasta 1 dado de vida', pv() > 20 and E(P, "+(minhaFicha().hd||{})[0]") == 1, [pv(), E(P, "JSON.stringify(minhaFicha().hd)")])
    poe(talento('psc_justo')); hp = lambda: E(G, "MAPA.toks.get('tB').dados.hp"); bate(20, alvo='tB'); ok('Proteção Celestial: pergunta quando ferem o aliado', 'Proteção Celestial' in tela(), tela())
    escolhe('Proteção Celestial'); ok('e reduz o dano dele', 24 <= hp() <= 33 and recurso('Proteção Celestial') == 2, [hp(), recurso('Proteção Celestial')])
    poe(talento('dlq_branco') + ";f.classes=[{c:'mago',n:5,sk:''}]"); bate(20, alvo='tB'); escolhe('Magia do Manto Branco'); ok('Manto Branco: gasta um espaço de 1º', E(P, "+minhaFicha().slots[1]") == 1 and hp() > 20, [E(P, "JSON.stringify(minhaFicha().slots)"), hp()])
    cargas = lambda: E(P, "minhaFicha().itens[0].cg")
    poe(item('m_nf_broche')); bate(25, 'frio'); escolhe('Broche dos Elementos'); ok('Broche: reduz 2d10 e gasta 1 carga', 17 <= pv() <= 35 and cargas() == 2, [pv(), cargas()])
    poe(item('m_mm_escudo_uven')); bate(25); escolhe('Runa Uven'); ok('Runa Uven: dano 0, uma vez por dia', pv() == 40 and recurso('Runa Uven') == 0, [pv(), recurso('Runa Uven')])
    poe(item('m_ca_anel_traicao')); antes = E(G, "['tO','tB','tG'].map(i=>MAPA.toks.get(i).dados.hp).reduce((a,b)=>a+b)"); bate(6); escolhe('Anel da Perfídia'); W(900)
    ok('Anel da Perfídia: outra criatura sofre o dano', pv() == 40 and E(G, "['tO','tB','tG'].map(i=>MAPA.toks.get(i).dados.hp).reduce((a,b)=>a+b)") == antes - 6, pv())
    # Defesas Sedutoras de 2024: só a metade era automática
    poe("f.classes=[{c:'bruxo',n:10,sk:'arquifada'}]"); bate(12); escolhe('Defesas Sedutoras'); W(700); sv = pedidos('Defesas Sedutoras')
    ok('Defesas Sedutoras: metade, e o atacante faz SAB ou sofre o mesmo em psíquico', pv() == 34 and len(sv) == 1 and sv[0]['at'] == 'sab' and sv[0]['dano']['expr'] == '6' and sv[0]['dano']['tipo'] == 'psíquico', [pv(), sv])

    poe(especie('clawdite') + ";const u=usoDaReacao(f,calcula(f),'Rosto Perturbador');f.res[u.id]=1"); ok('Rosto Perturbador: gasto, não aparece de novo', 'Rosto Perturbador' not in ao_dano(), ao_dano())

    # no acerto, antes do dano: o Atlas faz o ataque errar, gasta a carga e abre o teleporte
    poe(item('m_tc_atlas'))
    E(P, "(()=>{const t=MAPA.toks.get('tA'),d={t:'tA',v:1,tipo:'cortante',de:'Garra',q:%s};const o=opcoesDeCa(t,t,d).find(o=>/Atlas/.test(o.n));window.__r=null;acaoUsa({e:'tA',tp:'ac',ds:d},o,r=>window.__r=r)})();0" % json.dumps(ATAQUE)); W(1200)
    ok('Atlas: o ataque erra, gasta 1 carga e a reação, e o teleporte de 3 m espera o toque', E(P, '__r&&__r.v') == 0 and cargas() == 2 and not livre() and E(P, 'MAPA.tele&&MAPA.tele.alcance') == 3, [E(P, 'JSON.stringify(__r)'), cargas()])

    # ---- revides ----
    oas = lambda: json.loads(E(P, "JSON.stringify(MAPA.oa.map(o=>({n:(o.mot||{}).n,van:(o.mot||{}).van})))"))
    limpa_oa = lambda: (E(P, "MAPA.oa=[];if(document.querySelector('#oam'))fechaReacao();0"), W(200))
    limpa_oa(); poe(especie('draconato_ravenita')); bate(5); ok('Investida Vingativa: pergunta o ataque', any(o['n'] == 'Investida Vingativa' for o in oas()), oas())
    limpa_oa(); poe(arma('dm_espada_resposta')); bate(5); ok('Espada da Resposta: ataque com vantagem', [o for o in oas() if o['n'] == 'Espada da Resposta' and o.get('van')], oas())
    ok('e só a espada aparece para revidar', 'Espada longa' not in P.locator('#oam').inner_text() and 'Resposta' in P.locator('#oam').inner_text(), P.locator('#oam').inner_text()[:300] if P.locator('#oam').count() else 'sem caixa')
    E(P, "window.__van=[];COMBATE.oa=true;COMBATE.vanNoRevide=true;__van.push(!!completaAtaque({ataque:true}).adv);COMBATE.vanNoRevide=false;__van.push(!!completaAtaque({ataque:true}).adv);COMBATE.oa=false;0")
    ok('a vantagem vale só para esse ataque', E(P, "JSON.stringify(__van)") == '[true,false]', E(P, "JSON.stringify(__van)"))
    P.locator('#oam button', has_text='Resposta').first.click(); W(1500); ok('atacar com ela gasta a reação e não deixa vantagem sobrando', not livre() and not E(P, "!!COMBATE.vanNoRevide"), livre())
    E(P, "COMBATE.pend=null;danoEsperando=null;fechaJanela();0"); limpa_oa()
    poe(arma('ca_haste_demonio')); bate(5, s='tG', c=True); ok('Haste de Osso: fora do alcance, não', not oas(), oas()); limpa_oa()

    # ---- erraram, e passou na salvaguarda ----
    poe(talento('pp_sentinela', 'car')); E(P, "respostaAoErro(MAPA.toks.get('tA'),MAPA.toks.get('tO'));0"); W(700); ok('Alvo Evanescente: pergunta quando erram', 'Alvo Evanescente' in tela(), tela())
    escolhe('Alvo Evanescente'); ok('fica invisível e gasta o uso', 'invisivel' in condicoes('tA') and recurso('Alvo Evanescente') == 0 and not livre(), condicoes('tA'))
    poe(talento('pp_baluarte', 'car')); antes = E(G, "MAPA.toks.get('tO').dados.hp")
    E(G, "pedeSalvaguarda({alvos:['tA'],at:'des',cd:1,nome:'Sopro',src:'tO'})"); W(1200); P.locator('#svpm button', has_text='Rolar').first.click(); W(1500)
    ok('Surto Vingativo: pergunta quando passa na salvaguarda', 'Surto Vingativo' in tela(), tela()); escolhe('Surto Vingativo'); W(700)
    ok('e quem forçou a salvaguarda sofre 1d10 de fogo', 1 <= antes - E(G, "MAPA.toks.get('tO').dados.hp") <= 10 and recurso('Surto Vingativo') == 2, [antes, E(G, "MAPA.toks.get('tO').dados.hp"), recurso('Surto Vingativo')])

    ok('nenhum erro nas páginas', not errs, errs[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
