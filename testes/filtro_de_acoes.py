"""Filtro Ação, Bônus e Reação do painel de combate (mod/mesa/056): mostra só o que gasta aquilo e dá para usar. Uso: python testes/filtro_de_acoes.py"""
import json
import os
import time

from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAIDA = os.path.join(AQUI, 'saida')
os.makedirs(SAIDA, exist_ok=True)
conta = [0, 0]


def le(*caminho):
    return open(os.path.join(RAIZ, *caminho), encoding='utf8').read()


def ok(nome, certo, extra=''):
    conta[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:500]))


html = le('index.html')
FIM = '\nabreRota();\n}'
i = html.rindex(FIM)
html = html[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + html[i + len(FIM):]
banco = '<script>window.NUVEM={url:"http://x",chave:"k"};' + le('testes', 'banco_falso.js') + '</script>'
html = html.replace('<script src="config.js" data-ext></script>', banco)
# cada aba é uma pessoa (?u=nome): o aparelho de cada uma guarda separado, e o banco (DB) é o mesmo
SEPARA = '''<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;
for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>'''
html = html.replace('<head>', SEPARA, 1)


def token(id_, nome, x, **mais):
    base = dict(id=id_, sessao='S', dono='gm', membro=None, nome=nome, cor=None, img=None, img2=None, x=x, y=315, tam=1, oculto=False, dados={})
    return {**base, **mais}


def responde(rota):
    endereco = rota.request.url
    if '/versao.json' in endereco:
        return rota.fulfill(body='{"v":""}', content_type='application/json')
    if '/novidades.json' in endereco:
        return rota.fulfill(body=le('novidades.json'), content_type='application/json')
    if endereco.startswith('http://forja.test/'):
        return rota.fulfill(body=html, content_type='text/html')
    return rota.abort()


with sync_playwright() as p:
    navegador = p.chromium.launch(args=['--process-per-site'])
    contexto = navegador.new_context(viewport={'width': 1400, 'height': 900}, reduced_motion='reduce')
    contexto.route('**/*', responde)
    erros = []

    def abre(quem, resto=''):
        g = contexto.new_page()
        g.on('pageerror', lambda e: erros.append(quem + ': ' + str(e)))
        g.goto('http://forja.test/?u=' + quem + resto)
        return g

    E = lambda g, s: g.evaluate('s=>window.__ev(s)', s)
    J = lambda g, s: json.loads(E(g, 'JSON.stringify(' + s + ')') or 'null')
    W = lambda t=400: P.wait_for_timeout(t)

    def espera(condicao, segundos=8):
        fim = time.time() + segundos
        while time.time() < fim:
            if condicao():
                return True
            W(150)
        return False

    s = abre('seed')
    s.wait_for_timeout(500)
    E(s, 'exemplo()')
    base = J(s, 'arrumaFicha(clone(Object.values(fichas)[0]))')
    base.update(dono='ana', sis='2024', updatedAt=1, itens=[], slots={}, res={}, especie='humano', tl=[], feats=[], inv=[])
    magia = lambda nome, nv: {'nome': nome, 'nv': nv, 'prep': True}
    arma = lambda nome, *props: {'id': nome, 'nome': nome, 'dado': '1d6', 'tipo': 'cortante', 'flag': 'f', 'props': list(props), 'prof': True}
    ladina = {**base, 'id': 'fA', 'nome': 'Lia', 'classes': [{'c': 'ladino', 'n': 5}, {'c': 'clerigo', 'n': 5}],
              'armas': [arma('Espada curta', 'leve', 'acuidade'), arma('Adaga', 'leve', 'acuidade')],
              'magias': [magia('Chama Sagrada', 0), magia('Palavra Curativa', 1), magia('Curar Ferimentos', 1), magia('Escudo Arcano', 1)],
              'itens': [{'id': 'p', 'k': 'pocao', 'n': 'Poção de Cura', 'q': 2}]}
    db = {
        'sessoes': [{'id': 'S', 'nome': 'Mesa', 'mestre': 'gm', 'tema': None, 'tema_v': 0}],
        'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fA', 'data': ladina}],
        'sessao_membros': [{'user_id': 'gm', 'nick': 'gm', 'ficha_id': None, 'sessao': 'S'}, {'user_id': 'ana', 'nick': 'ana', 'ficha_id': 'fA', 'sessao': 'S'}],
        'sessao_mapa': [{'sessao': 'S', 'v': 1, 'iv': 0, 'w': 2100, 'h': 1050, 'grade': {'on': True, 'cel': 70, 'ox': 0, 'oy': 0, 'm': 1.5, 'cor': 'escura'}, 'fog': ''}],
        'sessao_tokens': [token('tA', 'Lia', 315, dono='ana', membro='ana'), token('tO', 'Orc', 385, dados={'hp': 300, 'max': 300, 'ca': 5, 'cond': [], 'mon': {
            'nome': 'Orc', 'desl': '9 m', 'tam': 'Médio', 'at': {}, 'pv': '300', 'ca': '5', 'ac': [{'n': 'Machado', 'atk': '5', 'd': '1d12+3', 'td': 'cortante', 't': 'Ataque corpo a corpo'}],
            'bo': [{'n': 'Mordida', 'atk': '5', 'd': '1d4', 'td': 'perfurante', 't': 'Ataque corpo a corpo'}], 're': [{'n': 'Aparar', 't': 'Soma 2 na CA contra um ataque.'}]}})],
    }
    chave = J(s, "Object.entries(TALENTOS_E_ITENS.I).filter(([k,d])=>d.uso&&/cura/i.test(d.n)).map(([k,d])=>[k,d.n])[0]")
    db['registros'][0]['data']['itens'][0].update(k=chave[0], n=chave[1])
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}', db)
    s.close()
    G = abre('gm', '#sessao')
    P = abre('ana', '#sessao')
    W(1500)
    for g in (G, P):
        E(g, "abaDaSessao='mapa';desenhaMesa()")
    W(1200)
    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{}});"
         "[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO']].forEach(([id,n,v,tok,u])=>"
         "gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1")
    W(900)
    E(G, 'act.iniini({dataset:{}},{});1')
    ok('começa na vez da Lia', espera(lambda: E(P, 'iniciativaLigada()&&ehMinhaVez()')))
    painel = P.locator('.ecob').first
    filtra = lambda g, t: (g.locator('.ecol [data-v=%s]' % t).click(), g.wait_for_timeout(400))
    texto = lambda g=P: g.locator('.ecob').first.inner_text()
    tem = lambda tx, *nomes: all(n in tx for n in nomes)
    eco = lambda: J(P, "economiaDe(MAPA.toks.get('tA'))")
    foto = lambda nome: P.screenshot(path=os.path.join(SAIDA, nome))

    tudo = texto()
    ok('sem filtro, o painel é o de sempre', tem(tudo, 'Espada curta', 'Esquivar', 'Desengajar') and P.locator('.filtroTopo').count() == 0, tudo)
    filtra(P, 'ac')
    tx = texto()
    ok('Ação: armas, magias de ação e ações comuns', tem(tx, 'Com a ação', 'Espada curta', 'Chama Sagrada', 'Curar Ferimentos', 'Expulsar', 'Esquivar', 'Ajudar'), tx)
    ok('Ação: nada de ação bônus nem de reação', not any(n in tx for n in ('Palavra Curativa', 'Escudo Arcano', 'Desengajar', 'Mira Firme', chave[1])), tx)
    ok('tocar no filtro não gasta nada', not eco().get('ac'), eco())
    foto('filtro_acao.png')
    filtra(P, 'bo')
    tx = texto()
    ok('Bônus: segunda arma, magia, poção e Ação Ardilosa', tem(tx, 'Segunda arma leve', 'Palavra Curativa', chave[1], 'Desengajar', 'Disparada', 'Esconder', 'Mira Firme'), tx)
    ok('Bônus: nada do que gasta a ação', not any(n in tx for n in ('Chama Sagrada', 'Esquivar', 'Agarrar', 'Expulsar')), tx)
    foto('filtro_bonus.png')
    filtra(P, 're')
    tx = texto()
    ok('Reação: Escudo Arcano e ataque de oportunidade', tem(tx, 'Escudo Arcano', 'Ataque de oportunidade') and 'Chama Sagrada' not in tx and 'Inspiração Heroica' not in tx, tx)
    foto('filtro_reacao.png')
    filtra(P, 're')
    ok('tocar de novo mostra tudo', texto() == tudo, texto())

    # poção pelo filtro: gasta uma e a ação bônus
    filtra(P, 'bo')
    painel.locator('[data-faz=itusar]').click()
    W(700)
    ok('beber a poção gasta a poção e a ação bônus', eco().get('bo') == 1 and J(P, 'minhaFicha().itens[0].q') == 1, (eco(), J(P, 'minhaFicha().itens')))
    ok('e avisa que a ação bônus já foi', 'já usada neste turno' in texto(), texto())
    # segunda arma: gasta a ação bônus e dá mais um ataque
    E(P, "gravaEconomia(MAPA.toks.get('tA'),{bo:undefined})")
    W()
    painel.locator('[data-a=ataquebonus]').first.click()
    W(500)
    ok('ataque bônus: gasta o bônus, dá um ataque e volta às armas', eco().get('bo') == 1 and eco().get('atq') == 1 and 'Espada curta' in texto(), (eco(), texto()))

    # magia sem espaço some; habilidade sem uso também
    E(P, "(()=>{const f=minhaFicha();f.slots={1:9,2:9,3:9,4:9,5:9};f.res={...f.res,canal_c:9};salvaFicha(f)})();gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined,atq:0});1")
    W(500)
    filtra(P, 'ac')
    tx = texto()
    ok('sem espaço e sem uso: a magia e a habilidade saem da lista', 'Curar Ferimentos' not in tx and 'Expulsar' not in tx and 'Chama Sagrada' in tx, tx)
    # Expulsar gasta a ação (antes não gastava)
    E(P, "(()=>{const f=minhaFicha();f.res={};salvaFicha(f)})();gastaAcao('ac',MAPA.toks.get('tA'));1")
    W()
    ok('habilidade da ficha desconta a ação do turno', eco().get('ac') == 1, eco())

    # todas as classes: o filtro não quebra
    ruins = J(P, "(()=>{const t=MAPA.toks.get('tA'),f0=minhaFicha(),ruim=[];const guarda=clone(f0);"
                 "for(const sis of ['2024','2014'])for(const c of ['barbaro','bardo','bruxo','clerigo','druida','feiticeiro','guerreiro','ladino','mago','monge','paladino','patrulheiro','artifice'])"
                 "{Object.assign(f0,{sis,classes:[{c,n:11}],res:{},slots:{}});for(const k of ['ac','bo','re'])try{const h=opcoesDaFichaHTML(t,k);if(/undefined|NaN|null/.test(h))ruim.push([sis,c,k])}catch(e){ruim.push([sis,c,k,String(e)])}}"
                 "Object.assign(f0,guarda);return ruim})()")
    ok('as 13 classes, nas duas edições, abrem os três filtros', ruins == [], ruins)
    bonus_de = lambda c, n, sis='2024': J(P, "(()=>{const f=minhaFicha(),g=clone(f);Object.assign(f,{sis:'%s',classes:[{c:'%s',n:%d}],res:{},slots:{},dmgX:{},updatedAt:Math.random()});const d=document.createElement('div');d.innerHTML=opcoesDaFichaHTML(MAPA.toks.get('tA'),'bo');Object.assign(f,g);return [...d.querySelectorAll('.atkb b')].map(x=>x.textContent)})()" % (sis, c, n))
    ok('bárbaro: Fúria', 'Entrar em fúria' in bonus_de('barbaro', 5), bonus_de('barbaro', 5))
    ok('guerreiro: Retomar o Fôlego', 'Retomar o Fôlego' in bonus_de('guerreiro', 5), bonus_de('guerreiro', 5))
    ok('monge: Rajada de Golpes', 'Rajada de Golpes' in bonus_de('monge', 5), bonus_de('monge', 5))
    ok('paladino: Cura pelas Mãos é bônus em 2024 e ação em 2014', 'Cura pelas Mãos' in bonus_de('paladino', 5) and 'Cura pelas Mãos' not in bonus_de('paladino', 5, '2014'))

    # habilidades que abrem uma janela: a escolha gasta a ação; cancelar não gasta
    limpa = "gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined,atq:0});marcaAlvos([]);fechaJanela();idDaFichaAberta='fA';"
    vira = lambda classe, nivel, sk='', sis='2024': (E(P, "(()=>{const f=minhaFicha();Object.assign(f,{sis:'%s',classes:[{c:'%s',n:%d,sk:'%s'}],res:{},slots:{},estrela:''});salvaFicha(f)})();%s1" % (sis, classe, nivel, sk, limpa)), W(300))
    usa = lambda acao, **d: (P.evaluate('([a,d])=>window.__ev("act")[a]({dataset:d})', [acao, d]), W(300))
    gastou = lambda: [eco().get('ac') or 0, eco().get('bo') or 0]
    vira('feiticeiro', 9)
    usa('fonte')
    ok('Fonte de Magia: abrir a janela não gasta', gastou() == [0, 0], gastou())
    usa('fonteOk', k='cria', v='2')
    ok('criar espaço gasta a ação bônus', gastou() == [0, 1] and J(P, 'minhaFicha().res.pontos') == 3, (gastou(), J(P, 'minhaFicha().res')))
    E(P, limpa + '1')
    usa('fonteOk', k='vira', v='1')
    ok('em 2024, espaço vira ponto sem gastar ação', gastou() == [0, 0] and J(P, 'minhaFicha().res.pontos') == 2, (gastou(), J(P, 'minhaFicha().res')))
    vira('druida', 10, 'estrelas')
    usa('estrelaliga', v='arqueiro')
    ok('Forma Estrelada gasta a ação bônus', gastou() == [0, 1] and J(P, 'minhaFicha().estrela') == 'arqueiro', (gastou(), J(P, 'minhaFicha().estrela')))
    E(P, limpa + '1')
    usa('estrelaliga', v='dragao')
    ok('trocar de constelação não gasta', gastou() == [0, 0] and J(P, 'minhaFicha().estrela') == 'dragao', gastou())
    vira('monge', 6, 'misericordia')
    usa('maocura', r='foco')
    ok('Mão da Cura gasta a ação', gastou() == [1, 0] and J(P, 'minhaFicha().res.foco') == 1, (gastou(), J(P, 'minhaFicha().res')))
    vira('paladino', 8)
    usa('maosUsar')
    P.fill('#maos-v', '5')
    P.click('[data-a=maosCura]')
    W(500)
    ok('Cura pelas Mãos gasta a ação bônus', gastou() == [0, 1] and J(P, 'minhaFicha().res.maos') == 5, (gastou(), J(P, 'minhaFicha().res')))
    usa('maosUsar')
    P.fill('#maos-v', '5')
    P.click('[data-a=maosCura]')
    W(500)
    ok('com a ação bônus já usada, avisa e não cura de novo', 'bônus' in P.locator('#modalroot').inner_text() and J(P, 'minhaFicha().res.maos') == 5, P.locator('#modalroot').inner_text())
    E(P, limpa + '1')
    # os mesmos botões, tocados na própria ficha (o clique passa pelo clique geral do site)
    toca = lambda acao, **d: (P.evaluate("([a,d])=>{const b=document.createElement('button');b.dataset.a=a;Object.assign(b.dataset,d);document.body.append(b);b.click();b.remove()}", [acao, d]), W(400))
    casos = [
        ('bárbaro: Fúria', 'barbaro', 5, '', '2024', 'dxtog', {'v': 'furia'}, [0, 1]),
        ('feiticeiro: Feitiçaria Inata', 'feiticeiro', 5, '', '2024', 'inata', {}, [0, 1]),
        ('samurai: Espírito de Luta', 'guerreiro', 5, 'xge_samurai', '2014', 'espguerreiro', {}, [0, 1]),
    ]
    for nome, classe, nivel, sk, sis, acao, dados, esperado in casos:
        vira(classe, nivel, sk, sis)
        toca(acao, **dados)
        ok('pela ficha, ' + nome + ' gasta', gastou() == esperado, (gastou(), J(P, '[minhaFicha().res,minhaFicha().classes]')))
    vira('feiticeiro', 5)
    E(P, 'minhaFicha().inataOn=true')
    toca('inata')
    ok('desligar a Feitiçaria Inata é livre', gastou() == [0, 0] and not J(P, '!!minhaFicha().inataOn'), gastou())
    frasco = J(P, "Object.keys(TALENTOS_E_ITENS.I).find(k=>/^Ácido/.test(TALENTOS_E_ITENS.I[k].n))")
    veneno = J(P, "Object.keys(TALENTOS_E_ITENS.I).find(k=>/^Veneno Básico/.test(TALENTOS_E_ITENS.I[k].n))")
    bolsa = lambda: E(P, "minhaFicha().itens=[{id:'p',k:'%s',n:'Poção de Cura',q:9},{id:'a',k:'%s',n:'Ácido (frasco)',q:9},{id:'v',k:'%s',n:'Veneno Básico',q:9}];1" % (chave[0], frasco, veneno))
    for sis, esperados in (('2024', ([0, 1], [1, 0], [0, 1])), ('2014', ([1, 0], [1, 0], [1, 0]))):
        for indice, (item, acao) in enumerate((('poção', 'itusar'), ('ácido', 'italq'), ('veneno', 'italq'))):
            vira('guerreiro', 5, '', sis)
            bolsa()
            # o frasco pede um alvo a até 6 m (mod/ficha/262)
            E(P, "MAPA.alvos=new Set([...MAPA.toks.values()].filter(t=>t.id!=='tA').slice(0,1).map(t=>(Object.assign(t,{x:MAPA.toks.get('tA').x+70,y:MAPA.toks.get('tA').y}),t.id)));1")
            toca(acao, v=str(indice))
            ok('pela ficha, %s em %s' % (item, sis), gastou() == esperados[indice] and J(P, 'minhaFicha().itens[%d].q' % indice) == 8, (gastou(), J(P, 'minhaFicha().itens')))
            if item == 'ácido':
                ok('ácido em %s: %s' % (sis, 'troca um ataque e sobra outro' if sis == '2024' else 'gasta a ação toda'), (eco().get('atq') or 0) == (1 if sis == '2024' else 0), eco())
    vira('guerreiro', 5)
    bolsa()
    E(P, "gravaEconomia(MAPA.toks.get('tA'),{bo:1});1")
    W()
    toca('itusar', v='0')
    ok('sem ação bônus, a ficha avisa e não gasta a poção', J(P, 'minhaFicha().itens[0].q') == 9 and P.locator('#modalroot').inner_text() != '', J(P, 'minhaFicha().itens[0]'))
    E(P, limpa + "minhaFicha().itens=[];1")
    vira('ladino', 5)
    if os.environ.get('RUIDO'):
        for c in ('barbaro','bardo','bruxo','clerigo','druida','feiticeiro','guerreiro','ladino','mago','monge','paladino','patrulheiro','artifice'):
            print(c, J(P, "(()=>{const f=minhaFicha(),g=clone(f);Object.assign(f,{classes:[{c:'%s',n:11}],res:{},slots:{},dmgX:{},updatedAt:Math.random()});const o=['ac','bo','re'].map(k=>{const d=document.createElement('div');d.innerHTML=opcoesDaFichaHTML(MAPA.toks.get('tA'),k);return [k,[...d.querySelectorAll('.atkb b,li')].map(x=>x.textContent).slice(k=='ac'?2:0).join('; '),'TEXTO',[...d.querySelectorAll('.filtroTexto .chip')].map(x=>x.textContent).join('; ')]});Object.assign(f,g);return o})()" % c))
    # fora da vez: dá para planejar, sem usar
    filtro_antes = E(P, "filtroDeAcao(MAPA.toks.get('tA'))")
    E(G, 'iniciativaAvanca(1);1')
    espera(lambda: not E(P, 'ehMinhaVez()'))
    W(500)
    filtra(P, 'bo')
    ok('fora da vez: mostra para planejar, com os botões parados', P.locator('.filtroEspera[disabled] .atkb').count() > 0 and 'na sua vez' in texto(), texto())
    # o mestre filtra o monstro
    E(G, 'MAPA.iniAb=true;desenhaIniciativa()')
    W(500)
    ok('monstro sem filtro: ação e bônus', tem(texto(G), 'Machado', 'Mordida'), texto(G))
    filtra(G, 'bo')
    ok('monstro, Bônus: só a mordida', 'Mordida' in texto(G) and 'Machado' not in texto(G), texto(G))
    filtra(G, 're')
    ok('monstro, Reação: Aparar', 'Aparar' in texto(G) and 'Mordida' not in texto(G), texto(G))
    E(G, 'iniciativaAvanca(1);1')
    espera(lambda: E(P, 'ehMinhaVez()'))
    W(500)
    ok('o filtro cai quando a vez muda', filtro_antes == 'ac' and E(P, "filtroDeAcao(MAPA.toks.get('tA'))") == '', filtro_antes)

    # celular: o filtro mostra as opções na gaveta curta
    P.set_viewport_size({'width': 390, 'height': 844})
    W(500)
    E(P, "gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:undefined});act.ecofiltro({dataset:{id:'tA',v:'bo'}})")
    W(500)
    ok('no celular as opções aparecem', P.locator('.filtrando .ecog').is_visible() and P.locator('.filtrando .atkb').first.is_visible())
    foto('filtro_celular.png')

    ok('sem erros de página', not erros, erros[:3])
    navegador.close()
print(conta)
raise SystemExit(1 if conta[1] else 0)
