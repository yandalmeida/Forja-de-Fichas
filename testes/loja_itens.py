"""Loja: equipamento completo do SRD (catálogo equipamento.js), Rede como arma que prende e busca pelo nome em inglês.
Uso: python testes/loja_itens.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1300, 'height': 900}); erros = []
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=300: g.wait_for_timeout(n)
    E("exemplo();abreFicha(Object.keys(fichas)[0])"); W(400)
    L = E("(()=>{LOJA.lista=null;return itensDaLoja().map(x=>({n:x.n,cat:x.cat,en:x.en||'',pr:x.pr,kind:x.kind}))})()")
    nomes = {x['n'] for x in L}
    ok('Rede na loja, como arma', any(x['n'] == 'Rede' and x['cat'] == 'armas' and x['en'] == 'Net' for x in L))
    ok('Rede na lista de armas para adicionar', E("ARMAS_DND.some(w=>w[0]==='Rede')"))
    for n in ['Pá', 'Cavalo de montaria', 'Ferramentas de carpinteiro', 'Escada (3 m)', 'Lamparina', 'Pacote de Assaltante']:
        ok('loja tem: ' + n, any(n.lower() in x['n'].lower() for x in L), sorted(x['n'] for x in L if n.split()[0].lower() in x['n'].lower())[:6])
    eqs = [x for x in L if x['cat'] in ('equip', 'montarias')]
    ok('equipamento comum: mais de 180 itens (antes: 57)', len(eqs) > 180, len(eqs))
    ok('categoria Montarias e veículos', any(x['cat'] == 'montarias' for x in L))
    ok('itens novos com preço do SRD', next(x['pr'] for x in L if x['n'].lower().startswith('cavalo de montaria')) == 75)
    ok('nenhum item com o mesmo nome duas vezes', len([x for x in L if x['cat'] in ('equip', 'montarias', 'armas', 'armad')]) == len({x['n'] for x in L if x['cat'] in ('equip', 'montarias', 'armas', 'armad')}),
       [n for n in nomes if sum(1 for x in L if x['n'] == n and x['cat'] in ('equip', 'montarias', 'armas', 'armad')) > 1])
    busca = lambda q: E(f"(()=>{{LOJA.q={json.dumps(q)};LOJA.cat='tudo';return itensFiltradosDaLoja().map(x=>x.n)}})()")
    ok('busca em inglês: "rope" acha a corda', any('Corda' in n for n in busca('rope')), busca('rope'))
    ok('busca em inglês: "longsword" acha a espada longa', 'Espada longa' in busca('longsword'))
    ok('busca em inglês: "chain mail" acha a cota de malha', 'Cota de malha' in busca('chain mail'), busca('chain mail'))
    ok('busca em inglês: "crowbar" acha o pé de cabra', 'Pé de cabra' in busca('crowbar'))
    ok('busca em inglês nos itens mágicos: "ring of protection"', 'Anel de Proteção' in busca('ring of protection'), busca('ring of protection'))
    ok('busca em português continua', 'Pé de cabra' in busca('cabra'))
    E("LOJA.q='';LOJA.cat='tudo'")
    # Rede no ataque: sem dano, prende (2024: salvaguarda de DES)
    r = json.loads(E("JSON.stringify(redeExtra({sis:'2024'},{m:{des:3},pb:2}))"))
    ok('Rede 2024: sem rolagem de dano, salvaguarda de DES CD 8 + DES + proficiência', r['after'] is None and r['rede'] == {'sis': '2024', 'cd': 13}, r)
    ok('Rede 2014: prende quem ela acerta', json.loads(E("JSON.stringify(redeExtra({sis:'2014'},{m:{des:1},pb:2}).rede)"))['sis'] == '2014')
    # tela
    E("location.hash='#ficha'"); W(200)
    E("act.ljabre()"); W(500); g.fill('#lj-q', 'rope'); W(500)
    ok('loja mostra o nome em inglês', 'Rope' in g.inner_text('body'))
    g.screenshot(path=os.path.join(SAIDA, 'loja_ingles.png'))
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
