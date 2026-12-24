"""Dados 3D: a biblioteca é baixada na primeira rolagem, cada dado para na face que o site sorteou, as rolagens com vários
tipos de dado funcionam e a opção do perfil desliga tudo. Uso: python testes/dados3d.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
lib = open(os.path.join(RAIZ, 'lib', 'dados3d.js'), encoding='utf8').read()
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))
baixou = []
def rota(r):
    u = r.request.url.split('?')[0].split('#')[0]
    if u == 'http://forja.test/': r.fulfill(body=h, content_type='text/html')
    elif u == 'http://forja.test/lib/dados3d.js': baixou.append(u); r.fulfill(body=lib, content_type='text/javascript')
    else: r.abort()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    cx = b.new_context(viewport={'width': 1200, 'height': 800}); erros = []
    cx.route('**/*', rota)
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(600)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=300: g.wait_for_timeout(n)
    ok('nada baixado antes da primeira rolagem', not baixou)
    m = lambda js: E(f"modulo('dados3d').then(m=>JSON.stringify({js}))")
    ok('lê o detalhe da rolagem', json.loads(m("m.gruposDoDetalhe('2d20[14,7] maior +5 · 3d6[2,<s>5</s>,1]')")) == [{'faces': 20, 'valores': [14, 7]}, {'faces': 6, 'valores': [2, 5, 1]}])
    ok('notação com resultado fixo, sem dados que não existem', json.loads(m("m.notacao([{faces:20,valores:[14,7]},{faces:100,valores:[37]},{faces:6,valores:[3]}])")) == '2d20+1d6@14,7,3')
    ok('no máximo 20 dados na tela', json.loads(m("m.notacao([{faces:6,valores:Array(30).fill(4)}])")).startswith('20d6@'))
    # rolagem de verdade pelo site
    E("rolaLivre('Teste','2d20+3d8')"); W(200)
    det = E("historicoDeRolagens[0].d"); ok('a rolagem pediu os dados 3D e a biblioteca foi baixada', baixou and E("!!document.querySelector('#dados3d canvas')"), (baixou, det))
    # a rolagem acima entrou na fila; esta espera a física acabar e confere a face de cada dado
    res = json.loads(E("modulo('dados3d').then(m=>m.rolar([{faces:20,valores:[19,9]},{faces:8,valores:[2,8,2]}])).then(r=>JSON.stringify(r.sets.flatMap(s=>s.rolls.map(x=>x.value))))"))
    ok('cada dado parou na face sorteada pelo site', res == [19, 9, 2, 8, 2], res)
    ok('o d20 que o site rolou também apareceu', len(json.loads(m("m.ultimasFaces()"))) == 5)
    g.screenshot(path=os.path.join(SAIDA, 'dados3d.png'))
    ok('o palco deixa os cliques passarem', E("getComputedStyle(document.getElementById('dados3d')).pointerEvents") == 'none')
    for _ in range(40):
        W(250)
        if not E("document.querySelector('#dados3d.on')"): break
    ok('os dados somem depois de alguns segundos', not E("document.querySelector('#dados3d.on')"))
    # opção do perfil
    E("PERFIL.ef={...(PERFIL.ef||{}),dados3d:false}"); n0 = len(baixou)
    E("rolaLivre('Teste','1d20')"); W(1200)
    ok('desligado no perfil: não mostra', not E("document.querySelector('#dados3d.on')"))
    E("PERFIL.ef={...(PERFIL.ef||{}),dados3d:true}")
    E("vaiPara('conta')"); W(400)
    ok('chave Dados 3D no perfil', E("!!document.querySelector('[data-a=pftog][data-k=dados3d]')"))
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
