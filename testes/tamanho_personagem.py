"""Tamanho do personagem: escolher na ficha e o token da mesa acompanhar. Uso: python testes/tamanho_personagem.py"""
import os
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}')
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1
    print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))
with sync_playwright() as p:
    b = p.chromium.launch(); er = []
    for largura in (1300, 390):
        g = b.new_context(viewport={'width': largura, 'height': 900}).new_page()
        g.on('pageerror', lambda e: er.append(str(e)))
        g.add_init_script("localStorage.setItem('forja.semconta','1')")
        g.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('#')[0] == 'http://forja.test/' else r.abort())
        g.goto('http://forja.test/'); g.wait_for_timeout(600)
        E = lambda s: g.evaluate('s=>window.__ev(s)', s)
        E("act.exemplo();abaDaFicha='geral';desenhaFicha();0"); g.wait_for_timeout(200)
        bt = g.locator('[data-a=fichatam]:visible').first
        ok('%d px: a ficha mostra o tamanho' % largura, bt.count() == 1 and 'Médio' in bt.inner_text(), bt.count())
        bt.click(); g.wait_for_timeout(200)
        ok('%d px: abre a escolha do tamanho' % largura, g.locator('#fichaTamEd select[data-ftoktam]').count() == 1)
        # simula a mesa aberta com o token deste personagem
        E("usuarioLogado={id:'eu'};SESSAO={id:'M1',tema:{}};membrosDaMesa.length=0;membrosDaMesa.push({user_id:'eu',ficha_id:fichaAberta().id});MAPA.toks=new Map([['t1',{id:'t1',membro:'eu',tam:1,x:100,y:100}],['t2',{id:'t2',dono:'eu',tam:1,x:0,y:0}]]);window.__cols=[];window.gravaColunasDoToken=(id,c)=>(__cols.push([id,c]),Promise.resolve({}));window.encaixaNaGrade=()=>{};window.desenhaMapaTokens=()=>{};0")
        g.select_option('#fichaTamEd select[data-ftoktam]', '2'); g.wait_for_timeout(250)
        ok('%d px: a ficha guarda o tamanho' % largura, E("fichaAberta().tokTam") == 2 and 'Grande' in g.locator('[data-a=fichatam]:visible').first.inner_text())
        E("tamanhoSegueNaMesa(fichaAberta())")  # a mesa faz isso sozinha ao puxar os tokens (carregaTokens)
        cols = E("__cols")
        ok('%d px: só o token do personagem cresce' % largura, cols == [['t1', {'tam': 2, 'x': 100, 'y': 100}]] and E("MAPA.toks.get('t2').tam") == 1, cols)
        g.select_option('#fichaTamEd select[data-ftoktam]', ''); g.wait_for_timeout(250)
        E("tamanhoSegueNaMesa(fichaAberta())")
        ok('%d px: voltar para "pela espécie"' % largura, E("fichaAberta().tokTam") is None and E("MAPA.toks.get('t1').tam") == 1)
        g.select_option("#fichaTamEd select[data-ftoktam]", "2"); g.wait_for_timeout(200); g.keyboard.press("Escape"); g.wait_for_timeout(200)
        g.screenshot(path=os.path.join(RAIZ, 'testes', 'saida', 'tamanho_personagem_%d.png' % largura))
        E("usuarioLogado=null;SESSAO=null;0")
    ok('sem erros de página', not er, er)
    b.close()
print(F)
raise SystemExit(1 if F[1] else 0)
