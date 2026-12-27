"""O que o jogador cria na Oficina aparece para escolher na ficha (2014, 2024 e homebrew): magia, subclasse, talento, item, espécie e antecedente.
Uso: python testes/homebrew_na_ficha.py"""
import json, os, sys
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
fim = '\nabreRota();\n}'
corte = html.rindex(fim)
html = html[:corte] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + html[corte + len(fim):]
html = html.replace('<script src="config.js" data-ext></script>', '')
contas = [0, 0]


def ok(nome, passou, extra=''):
    contas[0 if passou else 1] += 1
    print(('ok   ' if passou else 'FALHA') + ' ' + nome + ('' if passou else '  >> ' + str(extra)[:400]))


CRIACOES = {
    'mago': {'id': 'mago', 'tipo': 'mag', 'nome': 'Faísca do Yan', 'nv': 1, 'cl': ['mago'], 'esc': 'Evocação'},
    'semclasse': {'id': 'semclasse', 'tipo': 'mag', 'nome': 'Bruma sem Dono', 'nv': 0, 'cl': [], 'esc': 'Ilusão'},
    'bardo': {'id': 'bardo', 'tipo': 'mag', 'nome': 'Canto do Yan', 'nv': 1, 'cl': ['bardo'], 'esc': 'Ilusão'},
    'sub': {'id': 'sub', 'tipo': 'sub', 'classe': 'guerreiro', 'nome': 'Escola do Yan', 'feats': [{'nv': 3, 'n': 'Golpe', 't': 'x'}], 'rs': []},
    'tal': {'id': 'tal', 'tipo': 'tal', 'cat': 'geral', 'nome': 'Talento do Yan', 'r': 'x'},
    'item': {'id': 'item', 'tipo': 'item', 'nome': 'Anel do Yan', 'r': 'x'},
    'esp': {'id': 'esp', 'tipo': 'esp', 'sis': 'ambos', 'nome': 'Povo do Yan', 'tam': 'Médio', 'm': 9},
    'bg': {'id': 'bg', 'tipo': 'bg', 'sis': 'ambos', 'nome': 'Origem do Yan', 'a': ['for', 'des', 'con'], 'sk': []},
    'sw': {'id': 'sw', 'tipo': 'mag', 'mundo': 'sw5e', 'nome': 'Poder do Yan', 'nv': 1, 'cl': [], 'esc': 'Universal'},
}
with sync_playwright() as p:
    navegador = p.chromium.launch()
    contexto = navegador.new_context(viewport={'width': 1200, 'height': 900})
    contexto.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('?')[0].endswith('/') else r.fulfill(body='', status=404))
    pagina = contexto.new_page()
    erros = []
    pagina.on('pageerror', lambda e: erros.append(str(e)))
    pagina.goto('http://forja.test/')
    pagina.wait_for_timeout(900)
    E = lambda s: pagina.evaluate('s=>window.__ev(s)', s)
    espera = pagina.wait_for_timeout
    janela = lambda: pagina.locator('#modalroot').evaluate('x=>x.textContent')  # os cartões fora da tela não entram no inner_text

    def clica(acao, **dados):
        pagina.evaluate("([a,d])=>{const b={dataset:d,classList:{toggle(){},contains(){return false}},setAttribute(){},style:{}};window.__ev('act')[a](b,{target:b})}", [acao, dados])
        espera(500)

    E("exemplo()"); espera(300)
    E("(c=>{Object.assign(CRIACOES,c);registraCriacoes()})(%s)" % json.dumps(CRIACOES))
    E("idDaFichaAberta=Object.keys(fichas)[0]")

    def ficha(sis, talento):
        E("mudaFicha(f=>Object.assign(f,{sis:'%s',packs:[],classes:[{c:'guerreiro',n:5,sk:''}],magias:[],tl:[{k:'%s',ab:'int',sk:[]}]}))" % (sis, talento))

    for sis, talento in (('2024', 'iniciado_m'), ('2014', 'iniciado14'), ('hb', 'iniciado_m')):
        ficha(sis, talento)
        E("abaDaFicha='carac';desenhaFicha()") if E("typeof abaDaFicha!=='undefined'") else None
        botao = E("talentosHTML(fichaAberta(),calcula(fichaAberta()))") if E("typeof talentosHTML==='function'") else ''
        ok(sis + ': o talento tem o botão de escolher magias', 'data-a="catmag"' in botao, botao[:200])
        clica('catmag', l='mago', ab='int', tag=E("TALENTOS_E_ITENS.T.%s.n" % talento))
        texto = janela()
        ok(sis + ': a magia homebrew de mago aparece no Iniciado em Magia', 'Faísca do Yan' in texto, texto[:200])
        ok(sis + ': a que ficou sem classe marcada também', 'Bruma sem Dono' in texto)
        ok(sis + ': a de outra classe não, nem o poder de Star Wars', 'Canto do Yan' not in texto and 'Poder do Yan' not in texto)
        clica('cmadd', v='Faísca do Yan')
        magia = E("fichaAberta().magias[0]") or {}
        ok(sis + ': escolher põe na ficha, ligada ao talento', magia.get('nome') == 'Faísca do Yan' and magia.get('ab') == 'int' and str(magia.get('escolha')).startswith('tl.iniciado'), magia)
        E("fechaJanela()")
        ok(sis + ': a subclasse homebrew aparece', 'Escola do Yan' in E("opcoesDeSubclasse('guerreiro','',fichaAberta())"))
        ok(sis + ': talento, item, espécie e antecedente homebrew liberados', E(
            "[TALENTOS_E_ITENS.T.hb_tal,TALENTOS_E_ITENS.I.hb_item].every(x=>pacoteLiberado(fichaAberta(),x))&&Object.values(especiesDaEdicao(fichaAberta())).some(e=>e.n==='Povo do Yan'&&especieLiberada(fichaAberta(),e))&&!!ANTECEDENTES.hb_bg&&!!PHB_2014.BGS.hb_bg"))
    # ---- o caminho inteiro: criar pela tela da Oficina, escolher pelo botão do talento e conjurar
    ficha('2024', 'iniciado_m')
    E("location.hash='#oficina'"); espera(900)
    clica('oftipo', v='mag'); clica('hbnovo')
    pagina.locator('#modalroot [data-hb="nome"]').fill('Raio do Teste')
    pagina.locator('#modalroot [data-hb="nv"]').select_option('1')
    pagina.locator('#modalroot [data-hb="kind"]').select_option('ATQ')
    pagina.locator('#modalroot [data-hb="dado"]').fill('2d6')
    pagina.locator('#modalroot [data-hb="tipo2"]').select_option('fogo')
    pagina.locator('#modalroot [data-hb="alM"]').fill('18')
    pagina.locator('#modalroot .chips button:has-text("Mago")').first.click(); espera(300)
    pagina.locator('#modalroot [data-a="hbsave"]').click(); espera(700)
    ok('a magia criada na tela fica salva', E("!!MAGIAS_DND.porNome['raio do teste']"), janela()[-200:])
    E("abreFicha(Object.keys(fichas)[0])"); espera(600)
    pagina.evaluate("h=>{const d=document.createElement('div');d.id='zz';d.innerHTML=h;document.querySelector('#v-ficha').append(d)}", E("talentosHTML(fichaAberta(),calcula(fichaAberta()))"))
    pagina.locator('#zz [data-a="catmag"][data-nv="1"]').click(); espera(600)
    primeira = pagina.locator('#cmres .card b').all_text_contents()
    ok('aparece ao tocar em Escolher magias, no alto do círculo dela', 'Raio do Teste' in primeira and primeira.index('Raio do Teste') < primeira.index('Mísseis Mágicos'), primeira[:12])
    pagina.screenshot(path=os.path.join(os.environ.get('SAIDA', '/tmp'), 'iniciado.png'))
    pagina.locator('#cmres [data-a="cmadd"][data-v="Raio do Teste"]').click(); espera(400)
    E("fechaJanela()")
    conta = E("(()=>{const f=fichaAberta(),c=calcula(f),m=f.magias.at(-1),d=magiaDoCatalogo(f,m.nome),k=contaDaMagia(f,c,m);return {dano:danoDaMagia(m,d,c,k,1),atk:k.atk,certo:c.m.int+c.pb}})()")
    ok('conjura com o dano dela e a INT do talento', conta and '2d6' in str(conta['dano']) and conta['atk'] == conta['certo'], conta)
    clica('cast', v=str(E("fichaAberta().magias.length-1")))
    ok('abre a janela de conjurar', 'Raio do Teste' in janela(), janela()[:200])
    E("fechaJanela()")
    E("mudaFicha(f=>{f.mundo='sw5e'})")
    ok('ficha de Star Wars não recebe magia homebrew de D&D', not E("pacoteLiberado(fichaAberta(),MAGIAS_DND.porNome['faísca do yan'],1)"))
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()
print(f'\n{contas[0]} ok, {contas[1]} falhas')
sys.exit(1 if contas[1] else 0)
