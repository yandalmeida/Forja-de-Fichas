"""Personagem gestalt: contas, botões da ficha, subir e descer de nível, assistente de criação e importação de PDF.
Uso: python testes/gestalt.py (precisa de reportlab)"""
import json
import os
import sys
from playwright.sync_api import sync_playwright
import pdfs

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAIDA = os.environ.get('SAIDA') or os.path.join(AQUI, 'saida')
os.makedirs(SAIDA, exist_ok=True)
pagina = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
fim = pagina.rindex('\nabreRota();\n}')
pagina = pagina[:fim] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + pagina[fim + len('\nabreRota();\n}'):]
contagem = [0, 0]


def ok(nome, certo, detalhe=''):
    contagem[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(detalhe)[:900]))


with sync_playwright() as p:
    navegador = p.chromium.launch()
    g = navegador.new_page(viewport={'width': 1200, 'height': 900})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))

    def rota(r):
        u = r.request.url
        if '/lib/pdf' in u:
            return r.fulfill(body=open(os.path.join(RAIZ, u.split('forja.test/')[1]), 'rb').read(), content_type='text/javascript')
        return r.fulfill(body=pagina, content_type='text/html') if u.split('#')[0] == 'http://forja.test/' else r.abort()

    g.route('**/*', rota)
    g.goto('http://forja.test/')
    g.wait_for_timeout(500)
    E = lambda x: g.evaluate('s=>window.__ev(s)', x)
    J = lambda x: json.loads(E('JSON.stringify(' + x + ')'))
    W = lambda n=300: g.wait_for_timeout(n)
    E('exemplo()')
    W(500)

    def ficha(classes, sis='2024', **extra):
        """troca a ficha aberta: atributos 14, sem itens nem talentos"""
        E("(([c,s,x])=>{mudaFicha(f=>{['gest','gestEsp','gestSv','nvh'].forEach(k=>delete f[k]);"
          "Object.assign(f,{classes:c,sis:s,especie:'humano',tl:[],itens:[],magias:[],armas:[],res:{},slots:{},hd:{},saves:{},skills:{},escudo:false,dmgX:{},relogios:{},esc:{}},x);"
          "for(const k in f.attr)f.attr[k]=14;f.pv={atual:0,temp:0,bonus:0};f.pv.atual=calcula(f).pv})})(%s)" % json.dumps([classes, sis, extra]))
        W(150)

    cl = lambda c, n, lado=None: {'c': c, 'n': n, 'sk': '', 'sub': '', **({} if lado is None else {'lado': lado})}
    conta = lambda campo: J('calcula(fichaAberta()).' + campo)
    aberta = lambda campo: J('fichaAberta().' + campo)

    # ---- contas
    ficha([cl('mago', 5, 0), cl('clerigo', 5, 1)], gest=1)
    ok('mago 5 // clérigo 5 é de nível 5', [conta('lvl'), conta('pb')] == [5, 3], [conta('lvl'), conta('pb')])
    ok('cada lado tem os seus espaços', conta('slots') == [8, 6, 4], conta('slots'))
    E("mudaFicha(f=>{f.gestEsp='maior'})"); ok('só os do lado que tem mais', conta('slots') == [4, 3, 2], conta('slots'))
    E("mudaFicha(f=>{f.gestEsp='multi'})"); ok('somados como multiclasse', conta('slots') == [4, 3, 3, 3, 2], conta('slots'))
    ok('PV com o maior dado (d8)', conta('pv') == 8 + 2 + 4 * 7, conta('pv'))
    ok('dados de vida: um por nível, do maior dado', J('[0,1].map(i=>dadosDeVidaDaClasse(fichaAberta(),i))') == [0, 5])
    ficha([cl('guerreiro', 5, 0), cl('ladino', 3, 0), cl('mago', 8, 1)], gest=1)
    ok('multiclasse dentro de um lado: nível 8', conta('lvl') == 8 and conta('slots') == [4, 3, 3, 2], [conta('lvl'), conta('slots')])
    ok('PV: cinco d10 e três d8', conta('pv') == 10 + 4 * 6 + 3 * 5 + 8 * 2 and J('[0,1,2].map(i=>dadosDeVidaDaClasse(fichaAberta(),i))') == [5, 3, 0], conta('pv'))
    ok('nome com os dois lados', E('linhaDasClasses(fichaAberta())') == 'Guerreiro 5 / Ladino 3 // Mago 8', E('linhaDasClasses(fichaAberta())'))
    ok('reparte as classes em lados parecidos', J('[[5,3,8],[7,7],[4,4,2,6],[6]].map(repartEmLados)') == [[0, 0, 1], [0, 1], [0, 0, 1, 1], [0]], J('[[5,3,8],[7,7],[4,4,2,6],[6]].map(repartEmLados)'))
    ficha([cl('mago', 5, 0), cl('guerreiro', 5, 1)], gest=1); a = J("(()=>{const t=treinoDe(fichaAberta());return [t.p,t.e]})()")
    ficha([cl('mago', 5), cl('guerreiro', 5)]); b = J("(()=>{const t=treinoDe(fichaAberta());return [t.p,t.e]})()")
    ok('treino completo da primeira classe de cada lado', a == [True, True] and b == [False, True], [a, b])
    ficha([cl('feiticeiro', 7), cl('paladino', 7)], gest=1); ok('ficha antiga, sem lados, continua de nível 7', conta('lvl') == 7 and conta('slots') == [8, 6, 3, 1], conta('slots'))
    ficha([cl('ladino', 3), cl('bruxo', 2)]); ok('multiclasse comum não muda', [conta('lvl'), len(conta('slots'))] == [5, 0] and conta('pact') == {'q': 2, 'lv': 1}, conta('pact'))

    # ---- ligar na ficha
    E("abaDaFicha='perso'")
    ficha([cl('guerreiro', 4)], saves={'for': 1, 'con': 1}); pv = conta('pv')
    g.click('[data-a=gest]'); W(); g.select_option('#gest-c', 'mago'); g.click('[data-a=gestok]'); W()
    ok('com uma classe, pergunta a segunda', [(x['c'], x['n'], x['lado']) for x in aberta('classes')] == [('guerreiro', 4, 0), ('mago', 4, 1)] and conta('lvl') == 4, aberta('classes'))
    ok('salvaguardas das duas, PV iguais (d10)', aberta('saves') == {'for': 1, 'con': 1, 'int': 1, 'sab': 1} and conta('pv') == pv, aberta('saves'))
    g.screenshot(path=os.path.join(SAIDA, 'gestalt_ficha.png'))
    g.click('[data-a=gest]'); W(); ok('desligar tira só o que a regra pôs', aberta('saves') == {'for': 1, 'con': 1} and conta('lvl') == 8, aberta('saves'))
    g.click('[data-a=gest]'); W(); ok('ligar com duas classes reparte sem perguntar', conta('lvl') == 4 and [x['lado'] for x in aberta('classes')] == [0, 1])
    ficha([cl('guerreiro', 5, 0), cl('ladino', 3, 0), cl('mago', 8, 1)], gest=1); E("desenhaFicha()"); g.click('[data-a=gestlado][data-v="1"]'); W()
    ok('passar o Ladino para o outro lado', conta('lvl') == 11 and 'Falta subir 6' in g.inner_text('.gestalt'), g.inner_text('.gestalt'))

    # ---- subir de nível: dois passos, aumento contado uma vez
    ficha([cl('guerreiro', 3, 0), cl('mago', 3, 1)], gest=1); forca = aberta('attr.for'); pv = conta('pv')
    E('act.lvl()'); W(); t = g.inner_text('.modal'); ok('passo 1: só o primeiro lado, PV no próximo', 'passo 1 de 2' in t and 'próximo passo' in t and g.locator('#lu-ci option').count() == 2, t)
    if g.locator('#lu-sk').count(): g.select_option('#lu-sk', index=1)
    g.click('[data-a=luok]'); W(); t = g.inner_text('.modal'); ok('o outro lado abre sozinho, com o maior dado e sem novo aumento', 'passo 2 de 2' in t and 'd10' in t and 'conta uma vez só' in t, t)
    g.screenshot(path=os.path.join(SAIDA, 'gestalt_nivel.png'))
    if g.locator('#lu-sk').count(): g.select_option('#lu-sk', index=1)
    g.click('[data-a=luok]'); W()
    ok('nível 4 nos dois lados, um aumento só', [x['n'] for x in aberta('classes')] == [4, 4] and sum(aberta('attr').values()) == 14 * 6 + 2 and conta('lvl') == 4, [aberta('classes'), aberta('attr')])
    E('fechaJanela();act.lvldesce()'); W(); g.click('[data-a=ldok]'); W(); t = g.inner_text('.modal'); ok('descer também são dois passos', 'Descer para o nível 3' in t, t); g.click('[data-a=ldok]'); W()
    ok('volta ao nível 3 com os atributos de antes', [x['n'] for x in aberta('classes')] == [3, 3] and aberta('attr.for') == forca and conta('pv') == pv, [aberta('classes'), aberta('attr'), conta('pv'), pv])

    ficha([cl('guerreiro', 3, 0), cl('mago', 3, 1)], gest=1); E('act.lvl()'); W(); g.select_option('#lu-sk', index=1); g.click('[data-a=luset][data-v=tal]'); W(); g.click('[data-a=luok]'); W()
    E("escolhaDeTalento.k='alerta';act.ftok()"); W(); t = g.inner_text('.modal'); ok('com talento no passo 1, o passo 2 abre depois dele', 'passo 2 de 2' in t and len(aberta('tl')) == 1, t); E('fechaJanela()')

    # ---- assistente de criação
    E("location.hash='#nova'"); W(400); g.select_option('#w-cl', 'mago'); W(); g.select_option('#w-nv', '5'); W(); g.click('[data-a=wgest]'); W(); g.select_option('#mc-c0', 'guerreiro'); W()
    t = g.inner_text('#v-nova'); ok('assistente: as duas classes e o maior dado', 'Mago // Guerreiro' in t and 'd10' in t, t); g.screenshot(path=os.path.join(SAIDA, 'gestalt_nova.png'), full_page=True)
    ok('assistente: um aumento por nível', J('aumentosDeAtributo(rascunho).map(x=>x.l)') == [4], J('aumentosDeAtributo(rascunho)'))
    E("rascunho.nome='Dupla';criar()"); W(500); ok('assistente: cria a ficha gestalt', [(x['c'], x['n'], x['lado']) for x in aberta('classes')] == [('mago', 5, 0), ('guerreiro', 5, 1)] and conta('lvl') == 5 and sorted(aberta('saves')) == ['con', 'for', 'int', 'sab'], [aberta('classes'), aberta('saves')])

    # ---- importar PDF
    E('fechaJanela()')
    g.evaluate("()=>window.__ev('modulo(\"importar\").then(M=>window.PIM=M)')")

    def manda(**campos):
        base = {'CharacterName': 'Teste', 'Race ': 'Human', 'STR': '14', 'DEX': '14', 'CON': '14', 'INT': '14', 'WIS': '14', 'CHA': '14', 'AC': '12'}
        abre(pdfs.campos({**base, **campos}))

    def abre(dados):
        E("fechaJanela();location.hash='#inicio'"); W()
        E('PIM.FOLHA_DO_PDF.R=null'); E('act.importar()')
        g.set_input_files('#impf', {'name': 'x.pdf', 'mimeType': 'application/pdf', 'buffer': dados})
        g.wait_for_function("()=>window.__ev('!!PIM.FOLHA_DO_PDF.R')", timeout=20000); W(200)

    lido = lambda: J('(R=>[R.gest,R.classes.map(x=>[x.c,x.n,x.lado??null]),R.gestEsp||""])(PIM.FOLHA_DO_PDF.R)')
    manda(ClassLevel='Fighter 5 / Rogue 3 // Wizard 8', ProfBonus='+3', HPMax='65', **{'SlotsTotal 19': '4', 'SlotsTotal 20': '3', 'SlotsTotal 21': '3', 'SlotsTotal 22': '2'})
    r = lido(); ok('PDF: lados separados por //', r[:2] == [1, [['guerreiro', 5, 0], ['ladino', 3, 0], ['mago', 8, 1]]], r); t = g.inner_text('.pimp'); ok('PDF: números batem, com os espaços', 'conferidos batem' in t and 'É de nível 8' in t, t)
    g.screenshot(path=os.path.join(SAIDA, 'gestalt_pdf.png')); g.click('[data-a=picria]'); W(500); ok('PDF: a ficha sai igual', conta('lvl') == 8 and conta('pv') == 65 and aberta('pv.bonus') == 0 and conta('slots') == [4, 3, 3, 2], [conta('lvl'), conta('pv'), aberta('pv')])
    manda(ClassLevel='Feiticeiro // Paladino 7', HPMax='60'); r = lido(); ok('PDF: um nível escrito vale para os dois', r[1] == [['feiticeiro', 7, 0], ['paladino', 7, 1]] and r[0] == 1, r)
    manda(Class='Fighter/Wizard', Level='5', HPMax='44'); r = lido(); ok('PDF: "Fighter/Wizard" nível 5', r[:2] == [1, [['guerreiro', 5, 0], ['mago', 5, 1]]], r)
    manda(ClassLevel='Cleric 2 / Wizard 2', ProfBonus='+2', HPMax='17'); r = lido(); ok('PDF: proficiência igual, os PV decidem e fica em dourado', r[0] == 1 and g.locator('.pigest.piq').count() == 1, r)
    manda(ClassLevel='Cleric 2 / Wizard 2', ProfBonus='+2', HPMax='29'); ok('PDF: multiclasse comum pelos PV', lido()[0] == 0, lido())
    manda(ClassLevel='Paladin 6 / Warlock 2', ProfBonus='+3', HPMax='76'); ok('PDF: níveis diferentes não são gestalt', lido()[0] == 0, lido())
    manda(ClassLevel='Cleric 5 // Wizard 5', ProfBonus='+3', HPMax='38', **{'SlotsTotal 19': '4', 'SlotsTotal 20': '3', 'SlotsTotal 21': '2'}); ok('PDF: acha como a mesa conta os espaços', lido()[2] == 'maior' and g.input_value('#pi-gestEsp') == 'maior', lido())
    manda(ClassLevel='Cleric 5 / Wizard 5', ProfBonus='+4', HPMax='70', **{'SlotsTotal 19': '4', 'SlotsTotal 20': '3', 'SlotsTotal 21': '3', 'SlotsTotal 22': '3', 'SlotsTotal 23': '2'}); ok('PDF: 5 e 5 com +4 é multiclasse', lido()[0] == 0 and 'Espaços' not in g.inner_text('#piconf'), g.inner_text('#piconf'))
    g.check('#pi-gest'); W(); ok('marcar à mão reparte os lados', lido()[:2] == [1, [['clerigo', 5, 0], ['mago', 5, 1]]], lido())
    manda(**{'Class 1': 'Guerreiro', 'Class 2': 'Mago', 'Level 1': '4', 'Level 2': '4', 'ProfBonus': '+2', 'HPMax': '36'}); r = lido(); ok('PDF: classes em campos separados', [x[:2] for x in r[1]] == [['guerreiro', 4], ['mago', 4]] and r[0] == 1, r)
    manda(ClassLevel='Fighter 5', ProfBonus='+3', HPMax='44'); g.click('[data-a=piclasse]'); W(); g.select_option('#pi-c1', 'mago'); W(); g.check('#pi-gest'); W(); g.click('[data-a=picria]'); W(500); ok('PDF: dá para acrescentar a segunda classe à mão', [(x['c'], x['n']) for x in aberta('classes')] == [('guerreiro', 5), ('mago', 5)] and conta('lvl') == 5, aberta('classes'))

    # ---- celular
    g.set_viewport_size({'width': 390, 'height': 800}); E("abaDaFicha='perso';desenhaFicha()"); W(); g.locator('.gestalt').scroll_into_view_if_needed(); g.screenshot(path=os.path.join(SAIDA, 'gestalt_celular.png'))
    ok('no celular nada passa da largura', E("document.documentElement.scrollWidth<=innerWidth&&$('.gestalt').scrollWidth<=$('.gestalt').clientWidth"))
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()
print(f'\n{contagem[0]} ok, {contagem[1]} falhas')
sys.exit(1 if contagem[1] else 0)
