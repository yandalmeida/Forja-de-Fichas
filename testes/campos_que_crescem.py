"""Campos de texto longos crescem com o texto, sem rolagem dentro deles (anotações da ficha, equipamento, diário...).
Uso: python testes/campos_que_crescem.py"""
import os, sys
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HTML = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read().replace('</body>', '<script>window.__ev=s=>eval(s)</script></body>', 1)
conta = [0, 0]


def ok(nome, certo, extra=''):
    conta[0 if certo else 1] += 1
    print(('ok    ' if certo else 'FALHA ') + nome + ('' if certo else f'  >> {extra}'))


# finge um navegador que não conhece field-sizing: a regra some do CSS e o CSS.supports diz não
ANTIGO = "(()=>{const s=CSS.supports.bind(CSS);CSS.supports=(a,...b)=>a==='field-sizing'?false:s(a,...b)})()"
LONGO = '\\n'.join('Parágrafo %d. A caravana saiu de Valdoro ao amanhecer, com neblina baixa e corvos no telhado.' % i for i in range(25))
SOBRA = "(q=>{const c=document.querySelector(q);return [c.scrollHeight-c.clientHeight,c.clientHeight]})"

with sync_playwright() as p:
    navegador = p.chromium.launch()
    for nome, html, antes in (('com field-sizing', HTML, ''), ('sem field-sizing', HTML.replace('field-sizing', 'x-sem-isso-no-css', HTML.split('</style>')[0].count('field-sizing')), ANTIGO)):
        for largura in (1280, 390):
            pagina = navegador.new_page(viewport={'width': largura, 'height': 800})
            erros = []
            pagina.on('pageerror', lambda e: erros.append(str(e)))
            if antes:
                pagina.add_init_script(antes)
            pagina.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.startswith('http://forja.test/') and '.' not in r.request.url[18:] else r.abort())
            pagina.goto('http://forja.test/')
            pagina.wait_for_timeout(1500)
            E = lambda s: pagina.evaluate('s=>window.__ev(s)', s)
            E("""(()=>{const x='%s';fichas.t1=arrumaFicha({id:'t1',nome:'Teste',sis:'2024',packs:[],especie:'humano',classes:[{c:'mago',n:1}],nivel:1,attr:{for:10,des:10,con:10,int:10,sab:10,car:10},pv:{atual:6},saves:{},skills:{},magias:[],armas:[],itens:[],
              equip:x,grupos:[{id:'g1',n:'Missões',notas:[{id:'n1',t:'Longa',x},{id:'n2',t:'Curta',x:'Oi'}]}]});idDaFichaAberta='t1';location.hash='#ficha';abreRota();abaDaFicha='notas';desenhaFicha()})()""" % LONGO)
            pagina.wait_for_timeout(700)
            onde = f' ({nome}, {largura} px)'
            sobra, altura = pagina.evaluate(SOBRA + '(\'textarea[data-nx][data-i="0"]\')')
            ok('anotação longa aparece inteira' + onde, sobra <= 1 and altura > 500, [sobra, altura])
            if largura == 1280 or not antes:
                pagina.screenshot(path=os.path.join(RAIZ, 'testes', 'saida', f'notas_{largura}{"_antigo" if antes else ""}.png'), full_page=True)
            curta = pagina.evaluate(SOBRA + '(\'textarea[data-nx][data-i="1"]\')')
            ok('  a curta continua pequena' + onde, 60 <= curta[1] <= 130, curta)
            campo = pagina.locator('textarea[data-nx][data-i="1"]')
            campo.fill('linha\n' * 20)
            pagina.wait_for_timeout(100)
            maior = pagina.evaluate(SOBRA + '(\'textarea[data-nx][data-i="1"]\')')
            campo.fill('Oi')
            pagina.wait_for_timeout(100)
            volta = pagina.evaluate(SOBRA + '(\'textarea[data-nx][data-i="1"]\')')
            ok('  cresce ao escrever e encolhe ao apagar' + onde, maior[0] <= 1 and maior[1] > 350 and volta[1] == curta[1], [curta, maior, volta])
            ok('  a página não ganha rolagem para o lado' + onde, pagina.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            ok('  sem erros' + onde, not erros, erros[:2])
            pagina.close()
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
