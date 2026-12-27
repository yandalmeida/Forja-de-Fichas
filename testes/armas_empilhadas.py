"""Armas iguais numa linha só, com quantidade (10-nucleo/052): loja, ficha antiga, editar só uma, peso e combate. Uso: python testes/armas_empilhadas.py"""
import json
import os

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, 'testes', 'saida')
conta = [0, 0]


def ok(nome, certo, extra=''):
    conta[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:500]))


html = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
FIM = '\nabreRota();\n}'
i = html.rindex(FIM)
html = html[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + html[i + len(FIM):]

with sync_playwright() as p:
    navegador = p.chromium.launch()
    g = navegador.new_page(viewport={'width': 1280, 'height': 900})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('#')[0] == 'http://forja.test/' else r.abort())
    g.goto('http://forja.test/')
    g.wait_for_timeout(900)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s)
    J = lambda s: json.loads(E('JSON.stringify(' + s + ')') or 'null')
    W = lambda t=250: g.wait_for_timeout(t)
    armas = lambda: J('fichaAberta().armas.map(a=>[a.nome,quantasArmas(a)])')
    g.click('[data-a=exemplo]')
    W(500)

    def comeca(lista='[]', outros='{}'):
        E("(()=>{const f=fichaAberta();f.armas=" + lista + ";f.itens=[];f.defesa=[];Object.assign(f," + outros + ");salvaFicha(f);abaDaFicha='inv';desenhaFicha()})()")
        W()

    def clica(acao, **dados):
        E("act['%s']({dataset:%s,classList:{toggle(){}},setAttribute(){}})" % (acao, json.dumps(dados)))
        W()

    # loja: dez de uma vez, e mais duas depois
    comeca()
    peso = J('pesoDoInventario(fichaAberta())')
    azagaia = "itensDaLoja().find(x=>x.kind==='w'&&ARMAS_DND[x.k][0]==='Azagaia').id"
    E("mudaFicha(f=>levarDaLoja(f,{id:" + azagaia + ",q:10}))")
    W()
    ok('dez azagaias da loja são uma linha', armas() == [['Azagaia', 10]], armas())
    linha = g.locator('.rs', has=g.locator('b', has_text='Azagaia'))
    ok('a linha mostra ×10', linha.count() == 1 and '×10' in linha.inner_text(), linha.count())
    ok('o peso conta as dez', J('pesoDoInventario(fichaAberta())') == peso + 10, J('pesoDoInventario(fichaAberta())'))
    os.makedirs(SAIDA, exist_ok=True)
    linha.scroll_into_view_if_needed()
    g.screenshot(path=os.path.join(SAIDA, 'armas_empilhadas.png'))
    g.set_viewport_size({'width': 390, 'height': 800})
    W()
    ok('no celular a linha cabe na tela', linha.evaluate('e=>e.scrollWidth<=e.clientWidth+1'))
    linha.scroll_into_view_if_needed()
    g.screenshot(path=os.path.join(SAIDA, 'armas_empilhadas_celular.png'))
    g.set_viewport_size({'width': 1280, 'height': 900})
    W()
    E("mudaFicha(f=>levarDaLoja(f,{id:" + azagaia + ",q:2}))")
    W()
    ok('a compra seguinte soma na mesma pilha', armas() == [['Azagaia', 12]], armas())

    # − e +
    linha.locator('[data-a=armaquantas][data-d="-1"]').click()
    W()
    ok('o − tira uma', armas() == [['Azagaia', 11]], armas())
    linha.locator('[data-a=armaquantas][data-d="1"]').click()
    W()
    ok('o + põe uma', armas() == [['Azagaia', 12]], armas())
    E("abaDaFicha='combate';desenhaFicha()")
    W()
    ataques = g.locator('.card.atq .wp')
    ok('em Combate é um ataque só, com ×12', ataques.count() == 1 and '×12' in ataques.first.inner_text(), ataques.count())

    # editar só uma da pilha
    E("abaDaFicha='inv';desenhaFicha()")
    clica('armedit', v='0')
    ok('o editor pergunta se muda todas ou só uma', g.locator('[data-a=eqset][data-k=quais]').count() == 2)
    g.click('[data-a=eqset][data-k=quais][data-v=uma]')
    g.fill('#ie-nome', 'Azagaia do Trovão')
    g.click('[data-a=eqsalva]')
    W()
    ok('só uma mudou e saiu da pilha', armas() == [['Azagaia do Trovão', 1], ['Azagaia', 11]], armas())
    clica('armedit', v='1')
    g.click('[data-a=eqset][data-k=quais][data-v=uma]')
    g.click('[data-a=eqsalva]')
    W()
    ok('salvar sem mudar nada não parte a pilha', armas() == [['Azagaia do Trovão', 1], ['Azagaia', 11]], armas())
    clica('armedit', v='1')
    g.fill('#ie-nome', 'Azagaia de osso')
    g.click('[data-a=eqsalva]')
    W()
    ok('mudar todas mantém a pilha', armas() == [['Azagaia do Trovão', 1], ['Azagaia de osso', 11]], armas())

    # ficha antiga: linhas repetidas, com campos a mais ou a menos, juntam sozinhas
    simples = "{nome:'Azagaia',dado:'1d6',tipo:'perfurante',flag:'',prof:true,bonus:0,attr:'auto'}"
    completa = "{base:'Azagaia',props:['arremesso'],nome:'Azagaia',dado:'1d6',tipo:'perfurante',flag:'',prof:true,bonus:0,attr:'auto',kg:1,ativa:false}"
    comeca('[%s,%s,%s]' % (simples, completa, simples))
    ok('ficha antiga junta as repetidas', armas() == [['Azagaia', 3]] and J('fichaAberta().armas[0].ativa') is True, J('fichaAberta().armas'))

    # o que é diferente não junta
    def separadas(nome, a, b):
        comeca('[{...%s,...%s},{...%s,...%s}]' % (simples, a, simples, b))
        ok(nome, len(armas()) == 2, armas())

    separadas('com bônus mágico diferente não junta', '{}', '{bonus:1}')
    separadas('com anotação diferente não junta', '{}', "{obs:'da minha irmã'}")
    separadas('com sintonia não junta', '{sintReq:true}', '{sintReq:true}')
    separadas('em grupos diferentes do inventário não junta', "{grupo:'g1'}", "{grupo:'g2'}")
    separadas('arma posta por característica não junta', '{tent:1}', '{tent:1}')

    # duas armas leves numa pilha ainda dão o ataque da segunda mão
    adaga = "{nome:'Adaga',dado:'1d4',tipo:'perfurante',flag:'f',prof:true,bonus:0,attr:'auto'}"
    segunda = "ataquesPorAcao(fichaAberta()).bo.some(x=>x.n==='Segunda arma leve')||/Talho/.test(ataquesPorAcao(fichaAberta()).de)"
    comeca('[%s]' % adaga)
    E('carregaMesa()')
    W(1500)
    ok('uma adaga só: sem segunda mão', J(segunda) is False, J('ataquesPorAcao(fichaAberta())'))
    comeca('[%s,%s]' % (adaga, adaga))
    ok('duas adagas empilhadas: tem segunda mão', armas() == [['Adaga', 2]] and J(segunda) is True, J('ataquesPorAcao(fichaAberta())'))

    # a Bênção da Forja vale para uma só, e ela volta para a pilha quando acaba
    comeca('[{...%s,q:5}]' % simples)
    E("mudaFicha(f=>{const a=separaUmaArma(f,0);a.bonus=1;a.bforja=1})")
    W()
    ok('a bênção separa uma', armas() == [['Azagaia', 1], ['Azagaia', 4]], armas())
    E("mudaFicha(f=>desfazBencaoDaForja(f))")
    W()
    ok('e ela volta para a pilha', armas() == [['Azagaia', 5]], armas())

    # pacote inicial do guerreiro: as azagaias extras entram na pilha
    r = J("(()=>{const f={armas:[],itens:[],moedas:{po:0,pp:0,pc:0},pv:{}};daEquipamentoInicial({classe:'guerreiro',sis:'2024',eqModo:'kit',bg:'',nivel:1},f);"
          "return [f.armas.map(a=>[a.nome,quantasArmas(a)]),f.itens.filter(x=>/extra/.test(x.n)).length]})()")
    ok('o guerreiro começa com 8 azagaias empilhadas', ['Azagaia', 8] in r[0] and r[1] == 0, r)

    ok('sem erros de página', not erros, erros[:3])
    navegador.close()
print(conta)
raise SystemExit(1 if conta[1] else 0)
