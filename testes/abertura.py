"""Abertura do site publicado: o visitante vê a apresentação antes de o aplicativo baixar, um toque adiantado não se perde, e só baixa
sozinho o que a pessoa vai usar. Também confere o topo no celular e a caixa de entrar. Uso: python testes/abertura.py"""
import http.server
import os
import subprocess
import sys
import threading
import time
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLICO = os.path.join(RAIZ, 'publico')
TIPOS = {'html': 'text/html', 'js': 'text/javascript', 'json': 'application/json', 'css': 'text/css', 'webp': 'image/webp', 'woff2': 'font/woff2', 'jpg': 'image/jpeg'}
falhas = [0, 0]
pedidos = []
atraso = {'app': 0}


def ok(nome, certo, extra=''):
    falhas[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:300]))


class Servidor(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        caminho = self.path.split('?')[0].lstrip('/') or 'index.html'
        pedidos.append(caminho)
        if 'app-10-nucleo' in caminho:
            time.sleep(atraso['app'])
        arquivo = os.path.join(PUBLICO, caminho)
        if not os.path.isfile(arquivo):
            self.send_error(404)
            return
        corpo = open(arquivo, 'rb').read()
        self.send_response(200)
        self.send_header('Content-Type', TIPOS[caminho.split('.')[-1]] + '; charset=utf-8')
        self.send_header('Content-Length', str(len(corpo)))
        self.end_headers()
        try:
            self.wfile.write(corpo)
        except OSError:
            pass


subprocess.run(['node', os.path.join(RAIZ, 'construir.js')], check=True, stdout=subprocess.DEVNULL)
servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Servidor)
threading.Thread(target=servidor.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{servidor.server_port}/'
baixou = lambda nome: any(nome in p for p in pedidos)

with sync_playwright() as p:
    navegador = p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])

    def abre(endereco='', guardado=None, largura=390):
        del pedidos[:]
        pagina = navegador.new_context(viewport={'width': largura, 'height': 844}, color_scheme='dark').new_page()
        pagina.erros = []
        pagina.on('pageerror', lambda e: pagina.erros.append(str(e)))
        pagina.on('console', lambda m: pagina.erros.append(m.text) if 'Content Security Policy' in m.text else None)
        for chave, valor in (guardado or {}).items():
            pagina.add_init_script(f'localStorage.setItem({chave!r},{valor!r})')
        pagina.goto(URL + endereco, wait_until='commit')
        return pagina

    # visitante, com o aplicativo demorando 2,5 s para chegar
    atraso['app'] = 2.5
    g = abre()
    g.wait_for_timeout(1300)
    ok('visitante: a apresentação aparece sem o aplicativo', g.locator('#v-entrada h1').is_visible() and not g.evaluate("typeof abreRota==='function'"))
    ok('visitante: o topo já nasce sem os botões dos sistemas', not g.locator('#sisBt').is_visible() and g.locator('#contaBtn').is_visible())
    primeiro_js = next((i for i, n in enumerate(pedidos) if n.startswith('d/app-')), 99)
    ok('visitante: os estilos vêm antes do código', all(i < primeiro_js for i, n in enumerate(pedidos) if n.endswith('.css')), pedidos[:12])
    g.click('[data-a=forjar]')
    ok('toque adiantado: o botão mostra que está esperando', g.get_attribute('[data-a=forjar]', 'aria-busy') == 'true')
    g.wait_for_selector('#loginTela', timeout=15000)
    ok('toque adiantado: abre "Criar conta" quando o site fica pronto', g.locator('#loginTela .seg .on').inner_text() == 'Criar conta')
    ok('caixa de entrar sem o código do servidor', 'servidor' not in g.locator('#loginTela').inner_text())
    g.wait_for_timeout(5500)
    pesados = [n for n in ('mod-mesa', 'mod-ficha', 'srdmon', 'tokarte', 'magtxt', 'srd52') if baixou(n)]
    ok('visitante: não baixa mesa, ficha nem os dados pesados', not pesados, pesados)
    g.click('[data-a=semconta]')
    g.wait_for_timeout(2500)
    ok('ao seguir sem conta, a ficha e os dados do D&D vêm sozinhos', baixou('mod-ficha') and baixou('srdmon'), pedidos[-8:])
    ok('visitante: sem erros', not g.erros, g.erros)
    g.context.close()

    atraso['app'] = 0
    g = abre()
    g.wait_for_timeout(1500)
    g.click('.hubCta [data-a=conta]')
    ok('"Já tenho conta" abre a mesma caixa, em "Entrar"', g.locator('#loginTela .seg .on').inner_text() == 'Entrar')
    g.context.close()

    maior = max(os.path.getsize(os.path.join(PUBLICO, 'd', n)) for n in os.listdir(os.path.join(PUBLICO, 'd')) if n.startswith(('app-10', 'app-20', 'app-40', 'estilo')))
    ok('núcleo, mesa, ficha e estilos publicados em pedaços', maior < 90000, maior)

    # quem joga sem mesa
    g = abre('#inicio', {'forja.semconta': '1'})
    g.wait_for_timeout(6500)
    ok('sem mesa: a mesa virtual não baixa sozinha', baixou('mod-ficha') and not baixou('mod-mesa'))
    ok('celular: o nome cortado deu lugar ao símbolo', not g.locator('.logo b').is_visible() and g.locator('.logo svg').is_visible())
    g.evaluate("()=>{tipoNaOficina='tok';location.hash='#oficina'}")
    g.wait_for_timeout(1500)
    ok('Oficina: aí a mesa vem, para os tokens', baixou('mod-mesa'))
    g.evaluate("exemplo()")
    g.wait_for_timeout(600)
    g.evaluate("document.querySelector('#v-ficha [data-a=tab][data-v=combate]').click()")
    g.wait_for_timeout(400)
    ok('celular, aba Combate: PV só no cartão e na barra do pé', not g.locator('#v-ficha .stpv').is_visible())
    g.evaluate("act.ljabre()")
    g.wait_for_timeout(800)
    ok('celular, Loja: a cesta fechada ocupa pouco', g.locator('.lj-cesta').bounding_box()['height'] < 130, g.locator('.lj-cesta').bounding_box())
    ok('jogador: sem erros', not g.erros, g.erros)
    g.context.close()
    g = abre('#inicio', {'forja.semconta': '1', 'forja.sessao': 'ABC'})
    g.wait_for_timeout(5500)
    ok('com mesa aberta da última vez: a mesa virtual vem sozinha', baixou('mod-mesa'))
    g.context.close()

    # regras do Cyberpunk em volta de ações de outros módulos: continuam valendo depois que o módulo chega
    g = abre('#inicio', {'forja.semconta': '1', 'forja.sessao': 'ABC', 'forja.perfil': '{"sis":"cpr"}'})
    g.wait_for_timeout(6500)
    ok('núcleo e mesa já chegaram', g.evaluate('!!window.nucleoCarregada && !!window.mesaCarregada'))
    rolou = g.evaluate("()=>{let n=0;const o=cpRolaDado;window.cpRolaDado=(...a)=>{n++;return o(...a)};act.dado({dataset:{v:'10'}});window.cpRolaDado=o;return n}")
    ok('Cyberpunk: o d10 da bandeja usa a regra do livro no site publicado', rolou == 1, rolou)
    regras = g.evaluate("['dado','ecoac','sqpega'].filter(a=>typeof (Object.getOwnPropertyDescriptor(act,a)||{}).set!=='function')")
    ok('Cyberpunk: bandeja, Ações Carnais e saque seguem embrulhados', not regras, regras)
    g.evaluate("poeModo('dnd')")
    g.wait_for_timeout(500)
    g.evaluate("act.dado({dataset:{v:'20'}})")
    ok('D&D: a bandeja continua rolando normal', g.locator('#toast .l').inner_text() == 'd20', g.locator('#toast').inner_text())
    g.context.close()

    # topo da ficha de Cyberpunk no celular
    g = abre('#inicio', {'forja.semconta': '1', 'forja.perfil': '{"sis":"cpr"}'})
    g.wait_for_timeout(2500)
    g.evaluate("()=>{fichas.cp1=arrumaFicha({id:'cp1',sis:'cpr',nome:'Agulha',cp:{papel:'solo',hab:4,at:{int:5,ref:8,des:6,tec:5,cool:6,fvo:6,sor:5,mov:6,tco:6,emp:6}}});gravaNoAparelho();abreFicha('cp1')}")
    g.wait_for_timeout(1500)
    ok('Cyberpunk no celular: topo com menos de 130 px', g.locator('.cphead').bounding_box()['height'] < 130, g.locator('.cphead').bounding_box())
    g.click('[data-a=cpTopoMais]')
    ok('Cyberpunk no celular: "⋯" oferece resumo e rolar a habilidade', 'Resumo' in g.locator('.menuBotao').inner_text() and 'Rolar Consciência' in g.locator('.menuBotao').inner_text(), g.locator('.menuBotao').inner_text())
    g.locator('.menuBotao button', has_text='Rolar').click()
    g.wait_for_timeout(2500)
    ok('Cyberpunk no celular: rolar pelo menu mostra o resultado', g.locator('#toast.show').count() == 1, g.erros)
    ok('Cyberpunk: sem erros', not g.erros, g.erros)
    navegador.close()
print(falhas)
sys.exit(1 if falhas[1] else 0)
