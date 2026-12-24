"""Esqueci minha senha: pedir o e-mail de recuperação e criar a senha nova ao voltar pelo link. Uso: python testes/conta_senha.py"""
import os, sys, json
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
SAIDA = os.environ.get('SAIDA') or os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
h = h.replace('<script src="config.js" data-ext></script>',
              '<script>window.NUVEM={url:"http://x",chave:"k"};' + open(os.path.join(AQUI, 'banco_falso.js'), encoding='utf8').read() + '</script>')
# o banco falso ganha o pedido de recuperação (guardado em window.__reset) e, com ?semsessao=1, ninguém logado
EMBRULHO = """(()=>{let m;Object.defineProperty(window,'__supaMock',{configurable:true,get(){return m},set(v){const cria=v.createClient;
v.createClient=(...a)=>{const c=cria(...a);c.auth.resetPasswordForEmail=async(e,o)=>{window.__reset=[e,o];return{data:{},error:null}};
const up=c.auth.updateUser;c.auth.updateUser=async x=>{if(x.password)window.__senha=x.password;return up(x)};
if(new URL(location.href).searchParams.get('semsessao'))c.auth.getSession=async()=>({data:{session:null}});return c};m=v}})})()"""
h = h.replace('<head>', '<head><script>' + EMBRULHO + '</script>', 1)
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1000, 'height': 800}, reduced_motion='reduce')
    cx.route('**/*', lambda r: r.fulfill(body='{}', content_type='application/json') if r.request.url.endswith('.json')
             else r.fulfill(body=h, content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    erros = []
    def abre(url):
        g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e))); g.goto(url); g.wait_for_timeout(1200); return g
    E = lambda g, s: g.evaluate(s)

    # 1) tela de entrada: o botão pede o e-mail antes, depois manda o link
    g = abre('http://forja.test/?u=ana&semsessao=1')
    ok('visitante novo vê a apresentação da Forja', E(g, "!document.querySelector('#v-entrada').hidden"))
    E(g, "document.querySelector('.hubCta [data-a=conta]').click()"); g.wait_for_timeout(200)
    ok('tela de entrada tem "Esqueci minha senha"', E(g, "!!document.querySelector('#loginTela [data-a=esquecisenha]')"))
    E(g, "document.querySelector('[data-a=esquecisenha]').click()"); g.wait_for_timeout(200)
    ok('sem e-mail: pede para escrever o e-mail', 'Escreva o e-mail' in E(g, "document.querySelector('#cx-msg').textContent"))
    ok('sem e-mail: não manda nada', E(g, "!window.__reset"))
    E(g, "document.querySelector('#cx-e').value=' Ana@X.t ';document.querySelector('[data-a=esquecisenha]').click()"); g.wait_for_timeout(300)
    r = E(g, "window.__reset")
    ok('manda o link para o e-mail (minúsculo, sem espaço) e volta para o site', r and r[0] == 'ana@x.t' and r[1]['redirectTo'].startswith('http://forja.test/'), r)
    ok('avisa sem revelar se a conta existe', 'Se houver uma conta' in E(g, "document.querySelector('#cx-msg').textContent"))
    g.screenshot(path=os.path.join(SAIDA, 'conta_esqueci.png'))
    E(g, "document.querySelector('[data-a=lgmodo][data-v=criar]').click()"); g.wait_for_timeout(200)
    ok('em "Criar conta" o botão não aparece', E(g, "!document.querySelector('#loginTela [data-a=esquecisenha]')"))
    g.close()

    # 2) volta pelo link do e-mail: já entra e abre a tela de senha nova
    g = abre('http://forja.test/?u=ana#access_token=abc&refresh_token=d&type=recovery')
    ok('voltando pelo link, abre "Crie uma senha nova"', E(g, "!!document.querySelector('#rs-s1')"))
    ok('o endereço fica limpo (sem o código do link)', 'access_token' not in E(g, "location.href"), E(g, "location.href"))
    E(g, "document.querySelector('#rs-s1').value='abcdef';document.querySelector('#rs-s2').value='abcdeX';document.querySelector('[data-a=salvasenhanova]').click()")
    g.wait_for_timeout(200)
    ok('senhas diferentes: avisa', 'não são iguais' in E(g, "document.querySelector('#rs-msg').textContent"))
    g.screenshot(path=os.path.join(SAIDA, 'conta_senha_nova.png'))
    E(g, "document.querySelector('#rs-s2').value='abcdef';document.querySelector('[data-a=salvasenhanova]').click()"); g.wait_for_timeout(400)
    ok('salva a senha nova e fecha', E(g, "window.__senha") == 'abcdef' and E(g, "!document.querySelector('#rs-s1')"))
    g.close()

    # 3) link vencido: volta para a entrada com o aviso
    g = abre('http://forja.test/?u=ana&semsessao=1#error=access_denied&error_code=otp_expired&error_description=x')
    ok('link vencido: avisa na tela de entrada', 'venceu' in E(g, "(document.querySelector('#cx-msg')||{textContent:''}).textContent"))
    g.close()

    ok('sem erros na página', not erros, erros[:3])
    b.close()
print(F)
sys.exit(1 if F[1] else 0)
