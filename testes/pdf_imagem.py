"""Importar ficha em PDF que é só imagem (impressa como foto): o site reconhece as letras no aparelho da pessoa.
A ficha é inventada: desenhada aqui em duas colunas, com negrito, listas e uma magia própria descrita.
Uso: python testes/pdf_imagem.py"""
import os, json, subprocess, tempfile
from io import BytesIO
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
subprocess.run(['node', os.path.join(RAIZ, 'ferramentas', 'montar.js')], check=True, cwd=RAIZ, capture_output=True)
h = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
FIM = 'abreRota();\n}\n</script>'
assert h.count(FIM) == 1, 'index.html montado sem o ponto de entrada esperado'
h = h.replace(FIM, 'window.__ev=s=>eval(s);abreRota();\n}\n</script>')
F = [0, 0]


def ok(nome, cond, extra=''):
    F[0 if cond else 1] += 1
    print(('ok   ' if cond else 'FALHA') + ' ' + nome + ('' if cond else '  >> ' + str(extra)[:600]))


ESTILO = """<style>body{margin:0;width:816px;height:1056px;background:#f3e9d2;color:#222;font:12.5px/1.25 'Liberation Serif','DejaVu Serif',serif;position:relative}
div{position:absolute;top:50px;width:330px}.e{left:70px}.d{left:425px}h1{font-size:30px;margin:0 0 6px}h2{font-size:19px;margin:12px 0 4px}p{margin:0 0 5px}ul{margin:0 0 5px;padding-left:16px}</style>"""
PAGINAS = [
    """<div class=e><h1>Lirael Fontes</h1><p>Humano, Mago (Evocador) - 5, Neutro e Bom</p>
<p><b>Classe de Armadura</b> 12</p><p><b>Pontos de Vida</b> 27</p><p><b>Deslocamento</b> 9 metros</p>
<p><b>FOR &nbsp; &nbsp; DES &nbsp; &nbsp; CON &nbsp; &nbsp; INT &nbsp; &nbsp; SAB &nbsp; &nbsp; CAR</b><br>8 (-1) &nbsp; 14 (+2) &nbsp; 13 (+1) &nbsp; 18 (+4) &nbsp; 12 (+1) &nbsp; 10 (+0)</p>
<p><b>Perícias</b> Arcanismo INT(+7), História INT(+7), Percepção SAB(+4)</p>
<p><b>Idiomas</b> Comum, Élfico</p><p><b>Dinheiro</b> 125 PO, 7 PP, 3 PC</p></div>
<div class=d><h2>Inventário</h2><ul><li>2x Adaga</li><li>Mochila</li><li>10x Porções de Ração</li><li>Livro de Magia</li><li>Amuleto da Coruja</li></ul></div>""",
    """<div class=e><h2>Conjuração: Mago</h2><h2>CD de Magia: 15, acerto: +7</h2>
<h2>Truques</h2><ul><li><b>Luz</b></li><li><b>Raio de Fogo</b></li></ul>
<h2>Magias de Primeiro Círculo (4/4)</h2><ul><li>Detectar Magia</li><li><b>Mísseis Mágicos</b></li><li><b>Lança de Orvalho</b></li></ul>
<h2>Magias de Terceiro Círculo (2/2)</h2><ul><li><b>Bola de Fogo</b></li></ul></div>
<div class=d><h2>Lança de Orvalho</h2><p>Evocação de 1º círculo</p><p><b>Tempo de Conjuração:</b> Ação</p><p><b>Alcance:</b> 18 metros</p>
<p><b>Componentes:</b> V, S</p><p><b>Duração:</b> Instantânea</p>
<p>Uma haste de água gelada voa até uma criatura que você vê. Faça um ataque mágico à distância. Se acertar, o alvo sofre 3d6 de dano de frio.</p></div>""",
]


def ficha_em_imagem(navegador):
    pagina = navegador.new_page(viewport={'width': 816, 'height': 1056}, device_scale_factor=2)
    saida = BytesIO()
    pdf = canvas.Canvas(saida, pagesize=(612, 792))
    for corpo in PAGINAS:
        pagina.set_content('<meta charset=utf-8>' + ESTILO + corpo)
        pdf.drawImage(ImageReader(BytesIO(pagina.screenshot())), 0, 0, 612, 792)
        pdf.showPage()
    pdf.save()
    pagina.close()
    return saida.getvalue()


with sync_playwright() as p:
    b = p.chromium.launch()
    arquivo = os.path.join(tempfile.mkdtemp(), 'lirael.pdf')
    open(arquivo, 'wb').write(ficha_em_imagem(b))
    g = b.new_page(viewport={'width': 390, 'height': 844})
    erros, pedidos = [], []
    g.on('pageerror', lambda e: erros.append(str(e)))

    def rota(r):
        u = r.request.url.split('#')[0].split('?')[0]
        if '/lib/' in u:
            pedidos.append(u)
            tipo = 'text/javascript' if u.endswith('.js') else 'application/octet-stream'
            return r.fulfill(body=open(os.path.join(RAIZ, u.split('forja.test/')[1]), 'rb').read(), content_type=tipo)
        return r.fulfill(body=h, content_type='text/html') if u == 'http://forja.test/' else r.abort()

    g.context.route('**/*', rota)
    g.goto('http://forja.test/')
    E = lambda x: g.evaluate('s=>window.__ev(s)', x)
    g.wait_for_timeout(500)
    ok('sem importar, o leitor de imagem não é baixado', not any('/ocr/' in u for u in pedidos), pedidos)
    g.evaluate("()=>window.__ev('modulo(\"importar\").then(M=>window.PIM=M)')")
    g.wait_for_function('window.PIM')
    g.evaluate("()=>{const i=document.createElement('input');i.type='file';i.id='zz';document.body.append(i)}")
    g.set_input_files('#zz', arquivo)
    E("abreJanela('<div class=pimp><p id=pist></p></div>')")
    g.evaluate("()=>{window.__ev('dadosCarrega().then(()=>PIM.pdfLe(document.querySelector(\"#zz\").files[0]))').then(f=>window.__F=f,e=>window.__F={erro:String(e&&(e.m||e.message)||e)})}")
    g.wait_for_selector('[data-a=piparar]', timeout=60000)
    ok('mostra o andamento e um botão para parar', 'página' in g.locator('#modalroot').inner_text().lower(), g.locator('#modalroot').inner_text())
    ok('o botão de parar tem altura de toque', g.locator('[data-a=piparar]').bounding_box()['height'] >= 40)
    g.wait_for_function('window.__F', timeout=240000)
    erro = g.evaluate('()=>window.__F.erro||""')
    ok('a imagem é lida', not erro, erro)
    r = json.loads(E('JSON.stringify(PIM.pdfEntende(window.__F),(k,v)=>v instanceof Set?[...v]:v)'))
    ok('avisa que veio de imagem', r['imagem'] > 0, r['imagem'])
    ok('nome', 'lirael fontes' in r['nome'].lower(), r['nome'])
    ok('classe e nível', [(c['c'], c['n']) for c in r['classes']] == [('mago', 5)], r['classes'])
    ok('atributos', r['attr'] == {'for': 8, 'des': 14, 'con': 13, 'int': 18, 'sab': 12, 'car': 10}, r['attr'])
    ok('CA e PV', (r['ca'], r['pvMax']) == (12, 27), (r['ca'], r['pvMax']))
    ok('perícias', {'arca', 'hist', 'perc'} == {k for k, v in r['skills'].items() if v}, r['skills'])
    ok('idiomas', set(r['idiomas']) == {'Comum', 'Élfico'}, r['idiomas'])
    ok('dinheiro', r['moedas'] == {'po': 125, 'pp': 7, 'pc': 3}, r['moedas'])
    ok('CD e ataque mágico', (r['cdM'], r['atM']) == (15, 7), (r['cdM'], r['atM']))
    itens = {i['n']: i['q'] for i in r['itens']}
    ok('itens, um por linha', itens == {'Mochila': 1, 'Ração (1 dia)': 10, 'Grimório': 1, 'Amuleto da Coruja': 1}, itens)
    ok('adaga vira arma', [a['base'] for a in r['armas']] == ['Adaga'], r['armas'])
    magias = {m['n']: m for m in r['magias']}
    ok('magias', set(magias) == {'Luz', 'Raio de Fogo', 'Detectar Magia', 'Mísseis Mágicos', 'Lança de Orvalho', 'Bola de Fogo'}, list(magias))
    preparadas = {n for n, m in magias.items() if m['p'] and m['nv']}
    ok('negrito diz as preparadas', preparadas == {'Mísseis Mágicos', 'Lança de Orvalho', 'Bola de Fogo'}, preparadas)
    propria = (magias.get('Lança de Orvalho') or {}).get('def') or {}
    ok('magia própria entra pronta para o combate', (propria.get('kind'), propria.get('dado'), propria.get('tipo')) == ('ATQ', '3d6', 'frio') and propria['alc'].get('m') == 18, propria)
    ok('sem erro na página', not erros, erros)
    if F[1]:  # as letras mudam de um computador para outro: mostra o que foi lido
        print(g.evaluate("()=>(window.__F.t||[]).map(t=>t.f[0]+Math.round(t.h)+':'+t.s).join(' ')"))
    b.close()
print(f'{F[0]} ok, {F[1]} falhas')
raise SystemExit(1 if F[1] else 0)
