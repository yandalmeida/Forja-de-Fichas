"""Armas arremessadas na mesa (mod/ficha/228): sai da mão, fica no chão, pega de volta na luta e recolhe no fim. Uso: python testes/arremesso.py"""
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
    arma = lambda nome, q, **mais: {'nome': nome, 'dado': '1d6', 'tipo': 'perfurante', 'flag': '', 'prof': True, 'bonus': 0, 'attr': 'auto', 'q': q, **mais}
    ficha.update(id='fA', dono='ana', nome='Lia', sis='2024', classes=[{'c': 'guerreiro', 'n': 5}], updatedAt=1, itens=[])
    ficha['armas'] = [arma('Azagaia', 3), arma('Espada longa', 1), arma('Machadinha fiel', 1, base='Machadinha', obs='Volta para a mão depois de arremessada.')]
    db = {
        'sessoes': [{'id': 'S', 'nome': 'Mesa', 'mestre': 'gm', 'tema': None, 'tema_v': 0}],
        'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fA', 'data': ficha}],
        'sessao_membros': [{'user_id': 'gm', 'nick': 'gm', 'ficha_id': None, 'sessao': 'S'}, {'user_id': 'ana', 'nick': 'ana', 'ficha_id': 'fA', 'sessao': 'S'}],
        'sessao_mapa': [{'sessao': 'S', 'v': 1, 'iv': 0, 'w': 1500, 'h': 1050, 'grade': {'on': True, 'cel': 70, 'ox': 0, 'oy': 0, 'm': 1.5, 'cor': 'escura'}, 'fog': ''}],
        'sessao_tokens': [
            token('tA', 'Lia', 315, dono='ana', membro='ana'),
            token('tO', 'Orc', 385, dados={'hp': 300, 'max': 300, 'ca': 12, 'cond': []}),
            token('tG', 'Goblin', 665, dados={'hp': 300, 'max': 300, 'ca': 12, 'cond': []}),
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
    na = lambda i=0: J(P, f'[quantasNaMao(fichas.fA.armas[{i}]),quantasNoChao(fichas.fA.armas[{i}])]')

    def ataca(indice, alvo):
        """ataque pela mesa, com a economia do turno zerada"""
        E(P, "fechaJanela();gravaEconomia(MAPA.toks.get('tA'),{ac:0,bo:0,re:undefined,atq:0});idDaFichaAberta='fA';MAPA.alvos.clear();MAPA.alvos.add('%s')" % alvo)
        W(300)
        E(P, "act.atk({dataset:{v:'%d'}})" % indice)
        W(900)

    # fora da luta não conta: dá para pegar de volta com calma
    ataca(0, 'tG')
    ok('fora da luta, arremessar não tira da mão', na() == [3, 0], na())

    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false,prep:true,r:1}});gravaObjeto({id:'cfg-S',tipo:'cfg',dados:{opo:false}});"
         "[['ie-S-ana','Lia',20,'tA','ana'],['ie-tO','Orc',10,'tO'],['ie-tG','Goblin',5,'tG']].forEach(([id,n,v,tok,u])=>"
         "gravaObjeto({id,tipo:'ie',dono:u||'gm',dados:{n,v,d:0,tok,...(u?{u}:{})}}));1")
    W(900)
    E(G, 'act.iniini({dataset:{}},{});1')
    ok('a luta começa na vez da Lia', espera(lambda: E(P, 'iniciativaLigada()&&ehMinhaVez()')))
    ataca(0, 'tO')
    ok('de perto, a azagaia fica na mão', na() == [3, 0], na())
    ataca(1, 'tG')
    ok('espada não é de arremesso', na(1) == [1, 0], na(1))
    ataca(2, 'tG')
    ok('arma que volta para a mão não conta', na(2) == [1, 0], na(2))
    ataca(0, 'tG')
    ok('de longe, uma vai para o chão', na() == [2, 1], na())
    ok('o peso conta só as da mão', J(P, 'pesoDaPilha(fichas.fA.armas[0])') == 2, J(P, 'pesoDaPilha(fichas.fA.armas[0])'))
    E(P, 'fechaJanela();desenhaIniciativa()')
    W()
    painel = P.locator('.atks')
    ok('o painel do mapa diz quantas estão no chão', '1 no chão, 2 na mão' in painel.inner_text(), painel.inner_text())
    P.screenshot(path=os.path.join(SAIDA, 'arremesso_painel.png'))
    ataca(0, 'tG')
    ataca(0, 'tG')
    ok('três arremessos: nenhuma na mão', na() == [0, 3], na())
    ataca(0, 'tG')
    janela = P.locator('#modalroot')
    ok('sem nenhuma na mão, oferece pegar uma', 'nenhuma na mão' in janela.inner_text() and na() == [0, 3], janela.inner_text())
    P.screenshot(path=os.path.join(SAIDA, 'arremesso_janela.png'))
    E(P, "MAPA.alvos.clear();MAPA.alvos.add('tO')")
    janela.locator('[data-a=recolhearma]').click()
    W(900)
    ok('pega uma e ataca de perto com ela', na() == [1, 2], na())
    E(P, 'fechaJanela();desenhaIniciativa()')
    W()
    painel.locator('[data-a=recolhearma]').click()
    W()
    ok('na luta o botão pega uma por vez', na() == [2, 1], na())
    ataca(0, 'tG')
    E(P, "fechaJanela()")

    # fim da luta
    E(G, "gravaObjeto({id:'ini-S',tipo:'ini',dados:{on:false}});1")
    ok('no fim da luta, pergunta se recolhe', espera(lambda: 'Recolher as armas?' in janela.inner_text()), janela.inner_text())
    ok('e diz o que ficou no chão', '2× Azagaia' in janela.inner_text(), janela.inner_text())
    janela.locator('[data-a=recolhetudo]').click()
    W()
    ok('recolher tudo devolve as três', na() == [3, 0], na())
    ok('fica gravado na conta', espera(lambda: J(P, "JSON.parse(localStorage.getItem('DB')).registros.find(r=>r.id==='fA').data.armas[0].arremessadas||0") == 0))

    # na ficha: perder uma que ficou no chão, e as pilhas somam o que está no chão
    E(P, "idDaFichaAberta='fA';location.hash='#ficha';abreRota()")
    W(900)
    E(P, "idDaFichaAberta='fA';fichas.fA.armas[0].arremessadas=2;abaDaFicha='inv';desenhaFicha()")
    W()
    P.locator('[data-a=armaquantas][data-d="-1"]').first.click()
    W()
    ok('o − com armas no chão tira uma das que se perderam', na() == [1, 1], na())
    ok('fora da luta o botão recolhe tudo', P.locator('#v-ficha [data-a=recolhearma]').first.inner_text().strip().endswith('Recolher'), P.locator('#v-ficha [data-a=recolhearma]').first.inner_text())
    P.locator('#v-ficha [data-a=recolhearma]').first.click()
    W()
    ok('e recolhe', na() == [2, 0], na())
    r = J(P, "(()=>{const f={armas:[{nome:'Adaga',dado:'1d4',q:2,arremessadas:1},{nome:'Adaga',dado:'1d4',q:3,arremessadas:2}]};juntaArmasIguais(f);return f.armas.map(a=>[quantasArmas(a),quantasNoChao(a)])})()")
    ok('juntar pilhas soma o que está no chão', r == [[5, 3]], r)

    ok('sem erros de página', not erros, erros[:3])
    navegador.close()
print(conta)
raise SystemExit(1 if conta[1] else 0)
