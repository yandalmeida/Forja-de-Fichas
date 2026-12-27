"""Montado na luta: a montaria joga na vez do dono e anda até o limite dela; e o Escudo Arcano com uso grátis. Uso: python testes/montado_na_luta.py"""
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
    ficha = J(s, 'arrumaFicha(clone(Object.values(fichas)[0]))')
    # Laurent: paladino com a Marca da Sentinela (Escudo Arcano sempre preparado, 1 uso grátis) e espaços de 1º
    ficha.update(id='fA', dono='ana', nome='Laurent', sis='2024', classes=[{'c': 'paladino', 'n': 5}], updatedAt=1, itens=[], slots={}, res={}, especie='humano')
    ficha['tl'] = [{'k': 'mk_sentinela', 'n': 'Marca da Sentinela'}]
    ficha['magias'] = [{'nome': 'Escudo Arcano', 'nv': 1, 'prep': True, 'cls': 'paladino'}]
    cavalo = {'nome': 'Cavalo', 'desl': '18 m', 'tam': 'Grande', 'ac': [], 'at': {}, 'pv': '19', 'ca': '11'}
    db = {
        'sessoes': [{'id': 'S', 'nome': 'Mesa', 'mestre': 'gm', 'tema': None, 'tema_v': 0}],
        'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fA', 'data': ficha}],
        'sessao_membros': [{'user_id': 'gm', 'nick': 'gm', 'ficha_id': None, 'sessao': 'S'}, {'user_id': 'ana', 'nick': 'ana', 'ficha_id': 'fA', 'sessao': 'S'}],
        'sessao_mapa': [{'sessao': 'S', 'v': 1, 'iv': 0, 'w': 3500, 'h': 1050, 'grade': {'on': True, 'cel': 70, 'ox': 0, 'oy': 0, 'm': 1.5, 'cor': 'escura'}, 'fog': ''}],
        'sessao_tokens': [
            # a montaria vem antes do dono na lista: a tela não pode confundir os dois
            token('tC', 'Cavalo', 350, dono='ana', tam=2, dados={'hp': 19, 'max': 19, 'ca': 11, 'desl': 18, 'mon': cavalo, 'montDe': {'f': 'fA', 'm': 'c1'}, 'cond': []}),
            token('tA', 'Laurent', 350, dono='ana', membro='ana', dados={'mont': 'tC'}),
            token('tO', 'Orc', 1715, dados={'hp': 300, 'max': 300, 'ca': 12, 'cond': []}),
            token('tL', 'Lobo', 2100, tam=2, dados={'hp': 30, 'max': 30, 'ca': 12, 'cond': []}),
        ],
    }
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}', db)
    s.close()
    G = abre('gm', '#sessao')
    P = abre('ana', '#sessao')
    W(1500)
    for g in (G, P):
        E(g, "abaDaSessao='mapa';desenhaMesa()")
    W(1200)
    # a linha do cavalo existe no banco (mesas de antes desta versão)
    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}});"
         "[['ie-S-ana','Laurent',20,'tA','ana'],['ie-tC','Cavalo',19,'tC'],['ie-tO','Orc',10,'tO'],['ie-tL','Lobo',5,'tL']].forEach(([id,n,v,tok,u])=>"
         "gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1")
    W(900)
    E(G, 'act.iniini({dataset:{}},{});1')
    ok('a luta começa na vez do Laurent', espera(lambda: E(P, 'iniciativaLigada()&&ehMinhaVez()')))

    fila = lambda g: J(g, 'entradasDaIniciativa().map(e=>e.dados.n)')
    ok('a montaria não tem linha própria na iniciativa', fila(G) == ['Laurent', 'Orc', 'Lobo'] and fila(P) == ['Laurent', 'Orc', 'Lobo'], (fila(G), fila(P)))
    ok('é a vez dela junto com a do dono', J(P, "[ehAVezDoToken(MAPA.toks.get('tC')),economiaLigada(MAPA.toks.get('tC'))]") == [True, True])
    ok('o lobo do mestre, sem ninguém em cima, segue com a vez dele', J(G, "[ehAVezDoToken(MAPA.toks.get('tL')),!!entradaDoToken(MAPA.toks.get('tL'))]") == [False, True])

    # movimento: 18 m = 12 quadrados
    alcance = lambda: J(P, "alcanceDoMovimento(MAPA.toks.get('tC'))/tamanhoDaCelula()")
    ok('montado, anda até o deslocamento da montaria', alcance() == 12, alcance())

    def arrasta(quadrados):
        """arrasta o cavaleiro com o mouse; devolve quantos quadrados a montaria andou"""
        x0 = E(P, "MAPA.toks.get('tC').x")
        E(P, "mapaFoca(MAPA.toks.get('tA'))")
        W(300)
        caixa = P.locator('[data-tok=tA]').bounding_box()
        x, y = caixa['x'] + caixa['width'] / 2, caixa['y'] + caixa['height'] / 2
        passo = 70 * E(P, 'MAPA.vw.z')
        P.mouse.move(x, y)
        P.mouse.down()
        P.mouse.move(x + quadrados * passo, y, steps=10)
        P.mouse.up()
        W(900)
        return round((E(P, "MAPA.toks.get('tC').x") - x0) / 70)

    E(P, 'MAPA.vw.z=.4;aplicaVista()')
    ok('andar 4 quadrados desconta 6 m', arrasta(4) == 4 and abs(E(P, "+economiaDe(MAPA.toks.get('tC')).mv") - 6) < 0.1, E(P, "economiaDe(MAPA.toks.get('tC'))"))
    E(P, 'desenhaIniciativa()')
    W()
    painel = P.locator('.ecob').first
    ok('o painel mostra o movimento da montaria', '12 m de 18 m' in painel.inner_text() and 'Montado em' in painel.inner_text(), painel.inner_text())
    P.screenshot(path=os.path.join(SAIDA, 'montado_na_luta.png'))
    andou = arrasta(20)
    ok('não passa do que falta', andou <= 8, andou)
    E(P, "gravaEconomia(MAPA.toks.get('tC'),{mv:18})")
    W()
    ok('movimento esgotado: não sai do lugar', arrasta(5) == 0)
    painel.locator('[data-a=ecoac][data-v=dash]').click()
    W(600)
    r = J(P, "[alcanceDoMovimento(MAPA.toks.get('tC'))/tamanhoDaCelula(),temAcaoSobrando(economiaDe(MAPA.toks.get('tA')))]")
    ok('a Disparada é da montaria: ela anda mais e a ação do Laurent fica livre', r == [12, True], r)

    # alcance: o cavaleiro vale em qualquer quadrado da montaria
    poe = lambda ident, x, y: E(P, "(()=>{const t=MAPA.toks.get('%s');t.x=%d;t.y=%d})()" % (ident, x, y))
    guarda = J(P, "['tC','tA','tO'].map(i=>{const t=MAPA.toks.get(i);return [i,t.x,t.y]})")
    poe('tC', 700, 350)
    poe('tA', 700, 350)
    aviso = lambda alc='{t:"cac",n:1.5}': E(P, "avisoDoAtaque(MAPA.toks.get('tA'),MAPA.toks.get('tO'),%s)" % alc)
    colado = [(805, 315), (805, 385), (595, 385), (665, 245), (805, 455), (595, 245)]
    poe('tO', 805, 315)
    r = []
    for x, y in colado:
        poe('tO', x, y)
        r.append(aviso())
    ok('montado, alcança todos os quadrados em volta da montaria', r == [''] * 6, r)
    ok('e quem está ao lado da montaria alcança o cavaleiro', E(P, "metrosEntre(MAPA.toks.get('tO'),MAPA.toks.get('tA'))") == 1.5)
    poe('tO', 875, 315)
    ok('um quadrado além não alcança, só com arma de alcance', 'fora do alcance' in aviso() and aviso('{t:"cac",n:3}') == '', aviso())
    # os parecidos: aura, altura, flanco, cone e criatura que nasce ao lado
    poe('tO', 805, 385)
    ok('aura de 1,5 m do cavaleiro pega quem está ao lado da montaria', E(P, "auraPerto(MAPA.toks.get('tA'),MAPA.toks.get('tO'),1.5)"))
    E(P, "MAPA.toks.get('tC').dados.alt=6")
    r = J(P, "[alturaDe(MAPA.toks.get('tA')),metrosEntre(MAPA.toks.get('tO'),MAPA.toks.get('tA'))]")
    ok('montaria voando: o cavaleiro está na altura dela, longe de quem ficou no chão', r[0] == 6 and r[1] > 1.5, r)
    E(P, "delete MAPA.toks.get('tC').dados.alt")
    flanco = lambda x1, y1, x2, y2: (poe('tO', x1, y1), poe('tL', x2, y2), E(P, "flanco(MAPA.toks.get('tO'),MAPA.toks.get('tA'))"))[2]
    E(P, "MAPA.toks.get('tL').tam=1")
    lobo = J(P, "(()=>{const t=MAPA.toks.get('tL');return [t.x,t.y]})()")
    ok('flanco no cavaleiro vale pelos lados da montaria', flanco(805, 315, 595, 315) is True and flanco(805, 315, 805, 385) is False, (flanco(805, 315, 595, 315), flanco(805, 315, 805, 385)))
    E(P, "MAPA.toks.get('tL').tam=2")
    poe('tL', *lobo)
    cone = J(P, "(()=>{const a=MAPA.aoe;MAPA.aoe={f:'cone',tok:'tA',L:280,m:6,a:{x:0,y:0},b:{x:0,y:0}};posicionaArea({x:1200,y:350});const r=[MAPA.aoe.a.x,MAPA.aoe.a.y];MAPA.aoe=a||null;desenhaAreaCaixa();return r})()")
    ok('cone sai da borda da montaria', cone == [770, 350], cone)
    poe('tO', 875, 315)
    E(P, "MAPA.toks.get('tA').dados.mont_=MAPA.toks.get('tA').dados.mont;delete MAPA.toks.get('tA').dados.mont")
    ok('a pé, o alcance é o dele mesmo', E(P, "metrosEntre(MAPA.toks.get('tO'),MAPA.toks.get('tA'))") > 3)
    E(P, "(()=>{const d=MAPA.toks.get('tA').dados;d.mont=d.mont_;delete d.mont_})()")
    for ident, x, y in guarda:
        poe(ident, x, y)

    # Escudo Arcano: uso grátis da marca ou espaço
    opcoes = lambda: J(P, "(()=>{const f=minhaFicha(),c=calcula(f);return reacaoFicha(f,c,MAPA.toks.get('tA'),0,'concussão',{t:c.ca+3,n:12,ca:c.ca,c:true},'Tentáculo').filter(o=>/^Escudo Arcano/.test(o.n)).map(o=>[o.n,o.mag.modo,o.d.replace(/.*gasta /,'')])})()")
    r = opcoes()
    ok('oferece o uso grátis e o espaço', [x[1] for x in r] == ['res', 'slot'] and r[0][2] == 'o uso grátis', r)
    usos = lambda: J(P, "(()=>{const f=minhaFicha(),c=calcula(f);return [usosLivres(f,c,recursoDaMagiaGratis(f,c,'Escudo Arcano')),+f.slots[1]||0]})()")
    paga = lambda k: (E(P, "(()=>{const f=minhaFicha(),c=calcula(f),t=MAPA.toks.get('tA');reacaoPaga(t,reacaoFicha(f,c,t,0,'',{t:c.ca+3,n:12,ca:c.ca,c:true},'').filter(o=>/^Escudo Arcano/.test(o.n))[%d],{})})()" % k), W(900))
    ok('antes: 1 uso grátis e nenhum espaço gasto', usos() == [1, 0], usos())
    paga(0)
    ok('o uso grátis não gasta espaço', usos() == [0, 0], usos())
    ok('o Escudo entra em vigor: +5 na CA', any(e['n'] == 'Escudo Arcano' and e.get('ca') == 5 for e in J(P, "efeitosDoToken(MAPA.toks.get('tA'))")), J(P, "efeitosDoToken(MAPA.toks.get('tA'))"))
    r = opcoes()
    ok('acabou o grátis: sobra só o espaço', [x[1] for x in r] == ['slot'], r)
    E(P, "minhaFicha().magias[0].usos={max:1,u:0,r:'longo'}")
    paga(0)
    ok('magia com uso próprio também desconta', J(P, '[minhaFicha().magias[0].usos.u,+minhaFicha().slots[1]||0]') == [1, 0], J(P, 'minhaFicha().magias[0]'))
    paga(0)
    ok('e por fim gasta o espaço', J(P, '+minhaFicha().slots[1]||0') == 1)

    # a vez passa direto do Laurent para o orc
    E(P, "fechaJanela()")
    E(G, 'iniciativaAvanca(1);1')
    ok('depois do Laurent vem o orc', espera(lambda: J(G, "OBJETOS_DA_MESA.m.get(objetoDaIniciativa().dados.vez).dados.n") == 'Orc'), J(G, 'objetoDaIniciativa().dados'))
    E(P, "salvaDadosDoToken(MAPA.toks.get('tA'),{mont:undefined})")
    W(600)
    ok('desmontada, continua na vez do dono', fila(P) == ['Laurent', 'Orc', 'Lobo'] and J(P, "entradaDoToken(MAPA.toks.get('tC')).dados.n") == 'Laurent', fila(P))

    ok('sem erros de página', not erros, erros[:3])
    navegador.close()
print(conta)
raise SystemExit(1 if conta[1] else 0)
