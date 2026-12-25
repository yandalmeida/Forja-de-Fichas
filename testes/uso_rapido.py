"""Velocidade de uso: gravar no aparelho sem travar a tela (e sem perder nada), lista de itens só quando abre, "Ler mais" e envio antes de sair.
Uso: python testes/uso_rapido.py"""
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
    CHAVE = "localStorage.getItem('forja.fichas.v1')"
    E("exemplo()"); W(400); fid = E("Object.keys(fichas)[0]")
    E("(()=>{const c=clone(Object.values(fichas)[0]);c.id='outra';c.nome='Outra';fichas.outra=c;salvaFicha(c)})()"); E(f"abreFicha('{fid}')"); W(1800)
    # dez toques seguidos: uma escrita só, depois
    E("window.__n=0;(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='forja.fichas.v1')__n++;return o.call(this,k,v)}})()")
    E("fichas['%s'].pv.atual=20;for(let i=0;i<10;i++)mudaFicha(f=>{f.pv.atual-=1})" % fid)
    ok('o toque não espera a gravação no aparelho', E("__n") == 0, E("__n")); W(2000)
    ok('dez toques viram uma gravação', E("__n") == 1, E("__n"))
    ok('com o último valor, e a outra ficha junto', E(f"(o=>o['{fid}'].pv.atual===10&&o.outra.nome==='Outra')(JSON.parse({CHAVE}))"))
    ok('o que foi gravado é a ficha inteira', E(f"JSON.stringify(JSON.parse({CHAVE})['{fid}'])===JSON.stringify(fichas['{fid}'])"))
    # tocando sem parar, não fica para sempre esperando
    E("__n=0;window.__i=setInterval(()=>mudaFicha(f=>{f.pv.atual=f.pv.atual===5?6:5}),200)"); W(4600); E("clearInterval(__i)")
    ok('tocando sem parar, grava a cada 3 s', 1 <= E("__n") <= 2, E("__n")); W(1500)
    # recarregar logo depois do toque
    E("mudaFicha(f=>{f.pv.atual=7})"); g.reload(); g.wait_for_timeout(1200)
    ok('recarregar logo depois do toque não perde a mudança', E(f"fichas['{fid}'].pv.atual") == 7, E(f"fichas['{fid}'].pv.atual"))
    # mudança feita por fora de salvaFicha (gravaNoAparelho sem dizer qual) também entra
    E("fichas.outra.nome='Renomeada';gravaNoAparelho()"); W(1800)
    ok('gravar sem dizer qual ficha converte todas', E(f"JSON.parse({CHAVE}).outra.nome") == 'Renomeada')
    E("delete fichas.outra;gravaNoAparelho()"); g.reload(); g.wait_for_timeout(1200)
    ok('ficha apagada não volta', not E("!!fichas.outra"))
    # sem espaço no aparelho: avisa uma vez quem não tem conta
    E("window.__s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='forja.fichas.v1')throw new Error('cheio');return __s.call(this,k,v)};gravaNoAparelho();gravaAgora()"); W(200)
    ok('aparelho sem espaço: avisa em vez de perder calado', 'sem espaço' in g.locator('#toast').inner_text(), g.locator('#toast').inner_text())
    E("Storage.prototype.setItem=__s")

    # catálogo de itens: mais de mil opções, só ao abrir
    E(f"abreFicha('{fid}')"); W(300); E("document.querySelector('#v-ficha [data-a=tab][data-v=inv]').click()"); W(400)
    ok('a lista de itens começa vazia', E("$('#it-k').options.length") == 0)
    g.locator('details[data-itens] > summary').click(); W(300)
    n = E("$('#it-k').options.length"); ok('e enche ao abrir', n > 300, n)
    g.fill('#it-q', 'corda'); W(200)
    ok('a busca escolhe o item', 'orda' in E("$('#it-k').selectedOptions[0].textContent"), E("$('#it-k').selectedOptions[0].textContent"))
    antes = E("fichaAberta().itens.length"); g.click('[data-a=itadd]'); W(400)
    ok('e Adicionar põe na ficha', E("fichaAberta().itens.length") == antes + 1 or E("fichaAberta().itens.some(i=>/orda/.test(i.n))"))
    ok('depois de redesenhar, volta a ficar vazia', E("$('#it-k').options.length") == 0)

    # "Ler mais": só onde o texto não cabe, e abre e fecha
    E("mudaFicha(f=>{f.itens=[{n:'Curto',q:1,obs:'texto'},{n:'Longo',q:1,obs:'palavra '.repeat(300)}]});document.body.insertAdjacentHTML('beforeend','<div id=pr style=width:300px><p class=clampme>curto</p><p class=clampme>'+'palavra '.repeat(300)+'</p></div>')"); W(400)
    ok('"Ler mais" só no texto que não cabe', E("[...document.querySelectorAll('#pr .lermais')].map(b=>b.hidden).join()") == 'true,false')
    g.locator('#pr .lermais:visible').click(); W(200)
    ok('abre', E("document.querySelectorAll('#pr p')[1].classList.contains('open')&&$('#pr .lermais:not([hidden])').textContent==='Ler menos'"))
    g.locator('#pr .lermais:visible').click(); W(200)
    ok('e fecha', not E("document.querySelectorAll('#pr p')[1].classList.contains('open')"))

    # sair da conta (ou trocar de aba) manda antes o que ainda esperava a hora
    r = E("""(async()=>{const mandou=[];meuId='eu';nuvemDasFichas={base:'b',db:{doc:p=>({set:async f=>{mandou.push([p,f.pv.atual])}})}};
      fichas['%s'].dono='eu';mudaFicha(f=>{f.pv.atual=3});await enviaFichasPendentes();const n=mandou.length;await enviaFichasPendentes();return [mandou,n===mandou.length]})()""" % fid)
    ok('ficha à espera sobe na hora, uma vez só', r == [[['b/' + fid, 3]], True], r)
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
