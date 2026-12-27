"""Tokens deslizam ao se mover (sem deslizar quando nascem ou quando são arrastados) e o sinal 'ao vivo' do mapa acompanha a conexão. Uso: python testes/mesa_suave.py"""
import os,sys,json,time
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(AQUI);SAIDA=os.environ.get('SAIDA') or os.path.join(AQUI,'saida');os.makedirs(SAIDA,exist_ok=True)
h=open(os.path.join(RAIZ,'index.html'),encoding='utf8').read()
i=h.rindex('\nabreRota();\n}'); h=h[:i]+'\nwindow.__ev=s=>eval(s);abreRota();\n}'+h[i+len('\nabreRota();\n}'):]
h=h.replace('<script src="config.js" data-ext></script>','<script>window.NUVEM={url:"http://x",chave:"k"};'+open(os.path.join(AQUI,'banco_falso.js'),encoding='utf8').read().replace('window.__lat||0','(window.__lat??'+os.environ.get('ATRASO','0')+')')+'</script>')
h=h.replace('<head>','<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>',1)


F = [0, 0]


def ok(n, c, x=''):
    F[0 if c else 1] += 1
    print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))



with sync_playwright() as p:
    b = p.chromium.launch(args=['--process-per-site'])
    # movimento normal: com 'reduce' a regra global de 20-fundamentos.css desliga toda transição, de propósito
    cx = b.new_context(viewport={'width': 1400, 'height': 900}, reduced_motion='no-preference')
    cx.route('**/*', lambda r: r.fulfill(body='{"v":""}', content_type='application/json') if '/versao.json' in r.request.url else r.fulfill(body=h, content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    errs = []

    def nova(u):
        g = cx.new_page()
        g.on('pageerror', lambda e: errs.append(u + ': ' + str(e)))
        return g

    E = lambda g, x: g.evaluate('s=>window.__ev(s)', x)
    s = nova('seed')
    s.goto('http://forja.test/?u=seed')
    s.wait_for_timeout(500)
    E(s, 'exemplo()||1')
    f = json.loads(E(s, 'JSON.stringify(arrumaFicha(clone(Object.values(fichas)[0])))'))
    f.update(dono='ana', id='fA', nome='Lia', sis='2024', classes=[{'c': 'paladino', 'n': 7}])
    f.pop('pvPub', None)
    f.pop('tokImg', None)
    db = {
        'sessoes': [{'id': 'S', 'nome': 'Mesa', 'mestre': 'gm', 'tema': None, 'tema_v': 0}],
        'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fA', 'data': {**f, 'updatedAt': 1}, 'updated_at': '1'}],
        'sessao_membros': [{'user_id': 'gm', 'nick': 'gm', 'ficha_id': None, 'sessao': 'S', 'privada': True}, {'user_id': 'ana', 'nick': 'ana', 'ficha_id': 'fA', 'sessao': 'S', 'privada': True}],
        'sessao_mapa': [{'sessao': 'S', 'v': 1, 'iv': 0, 'w': 1500, 'h': 1050, 'grade': {'on': True, 'cel': 70, 'ox': 0, 'oy': 0, 'm': 1.5, 'cor': 'escura'}, 'fog': ''}],
        'sessao_tokens': [{'id': 'tA', 'sessao': 'S', 'dono': 'ana', 'membro': 'ana', 'nome': 'Lia', 'cor': None, 'img': None, 'img2': None, 'x': 315, 'y': 315, 'tam': 1, 'oculto': False, 'dados': {}}],
    }
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","S")}', db)
    s.close()
    G = nova('gm')
    G.goto('http://forja.test/?u=gm#sessao')
    P = nova('ana')
    P.goto('http://forja.test/?u=ana#sessao')
    P.wait_for_timeout(1500)
    for g in (G, P):
        E(g, "abaDaSessao='mapa';desenhaMesa()")
    P.wait_for_timeout(3000)

    dur = "s => getComputedStyle(document.querySelector(s)).transitionDuration"
    ok('token dos outros desliza ao andar', G.evaluate(dur, '.tok[data-tok="tA"]') not in ('0s', ''), G.evaluate(dur, '.tok[data-tok="tA"]'))
    ok('token nasce sem deslizar', G.evaluate("() => !document.querySelector('.tok.nasce')"))
    P.evaluate("() => document.querySelector('.tok[data-tok=\"tA\"]').classList.add('arr')")
    ok('token arrastado não desliza', P.evaluate(dur, '.tok[data-tok="tA"]') == '0s', P.evaluate(dur, '.tok[data-tok="tA"]'))
    P.evaluate("() => document.querySelector('.tok[data-tok=\"tA\"]').classList.remove('arr')")

    E(G, 'MAPA.rt = true; mostraSinalAoVivo()')
    txt = G.evaluate("() => document.querySelector('#mpVivo').textContent")
    ok('sinal mostra ao vivo com o canal ligado', 'ao vivo' in txt and 'atualizando' not in txt, txt)
    E(G, 'MAPA.rt = false; mostraSinalAoVivo()')
    txt = G.evaluate("() => document.querySelector('#mpVivo').textContent")
    ok('sinal avisa atualizando sem o canal', 'atualizando a cada 3 s' in txt, txt)
    ok('sinal fica visível', G.evaluate("() => !document.querySelector('#mpVivo').hidden"))
    # quem segura um token parado não pode fazer ele voltar na tela dos outros (sinal a cada segundo)
    P.evaluate("""()=>{const t=MAPA.toks.get('tA');t.x=700;t.y=400;posicionaToken(t);MAPA.drag={id:'tA',moved:true};comecaCoracaoDoArrasto('tA')}""")
    G.wait_for_timeout(7000)
    x_segurando = E(G, "MAPA.toks.get('tA').x")
    P.evaluate("() => { paraCoracaoDoArrasto(); MAPA.drag = null }")
    ok('token segurado parado não volta na tela dos outros', x_segurando == 700, x_segurando)

    # mesa parada: a consulta periódica não refaz a mesa quando nada mudou no banco
    E(G, """(() => { window.__redesenhos = 0; const antes = window.desenhaMapaTokens; window.desenhaMapaTokens = function(...a) { window.__redesenhos++; return antes.apply(this, a) } })()""")
    G.wait_for_timeout(12000)
    red = E(G, "window.__redesenhos")
    ok('mesa parada refaz o mapa no máximo uma vez em 12 s', red <= 1, red)
    ok('sem erro na página', not errs, errs[:3])
    print(f'{F[0]} ok, {F[1]} falhas')
    b.close()
