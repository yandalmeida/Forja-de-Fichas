"""Padrão entre os modos (plano de padronização, leva 2): o que é comum aos três sistemas sai do mesmo lugar (SISTEMAS) e se comporta
igual — atalhos da tela inicial, nome da enciclopédia, palavras de cada sistema, compartilhar por link, continuar o rascunho do assistente,
desfazer na ficha do Cyberpunk, opções de tema que só valem no D&D, biblioteca de tokens. Uso: python testes/padrao_modos.py"""
import os, sys, json
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1200, 'height': 850}, reduced_motion='reduce'); erros = []
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/'); g.wait_for_timeout(500)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=300: g.wait_for_timeout(n)
    # atalhos da tela inicial: os mesmos quatro, com o nome de cada sistema
    nomes = {}
    for m in ['dnd', 'sw5e', 'cpr']:
        E(f"poeModo('{m}');vaiPara('inicio')"); W()
        nomes[m] = [x.inner_text() for x in g.locator('#atalhos b').all()]
        g.screenshot(path=os.path.join(SAIDA, f'padrao_inicio_{m}.png'))
    ok('atalhos iguais nos três modos (Sessões, Oficina, consulta, Importar)', all(len(v) == 4 and v[0] == 'Sessões' and v[1] == 'Oficina' and v[3] == 'Importar' for v in nomes.values()), nomes)
    ok('a consulta tem o nome de cada sistema', [nomes[m][2] for m in ['dnd', 'sw5e', 'cpr']] == ['Tomo', 'Holocron', 'Data Pool'], nomes)
    E("poeModo('sw5e')"); ok('cabeçalho: botão da enciclopédia com o nome do sistema', 'Holocron' in g.get_attribute('#tomoBt', 'title'))
    ok('ficha de exemplo só onde existe (D&D)', not g.is_visible('[data-a=exemplo]'))
    ok('palavras do sistema: SW5e diz Poderes e Arquétipo; Cyberpunk diz Papel', E("[termoDoModo('magias',{mundo:'sw5e',sis:'2014'}),termoDoModo('subclasse',{mundo:'sw5e',sis:'2014'}),termoDoModo('subclasse',{sis:'cpr'}),termoDoModo('magias',{sis:'2024'})].join()") == 'Poderes,Arquétipo,Papel,Magias')
    # importar no SW5e: sem PDF (antes criava ficha de D&D e trocava de modo)
    E("act.importar()"); W(200)
    ok('SW5e: importar aceita só o arquivo da Forja', '.pdf' not in (g.get_attribute('#impf', 'accept') or '') and 'ainda não' in g.inner_text('#modalroot'))
    E("fechaJanela()")
    # Conta: no SW5e não aparecem as opções de tema que só valem no D&D
    E("vaiPara('conta')"); W(400); t = E("document.querySelector('#v-conta')?document.querySelector('#v-conta').innerText:document.body.innerText")
    ok('Conta no SW5e: explica o visual próprio e esconde claro/escuro, cor e fundo', 'Visual do SW5e' in t and 'Claro ou escuro' not in t and 'Ajuste fino' not in t, t[:300])
    E("poeModo('dnd');vaiPara('conta')"); W(400); t = E("document.body.innerText")
    ok('Conta no D&D: continua com todas as opções', 'Claro ou escuro' in t and 'Tema do site' in t)
    ok('aparência da ficha de SW5e: só cor e contorno', 'Modo</label>' not in E("temaHTML(arrumaFicha({id:'s1',sis:'2014',mundo:'sw5e',nome:'R',classes:[{c:'sw_consular',n:3}]}))"))
    # compartilhar por link pelo menu ⋯ (também na ficha de Cyberpunk)
    E("poeModo('cpr');const f=arrumaFicha({id:'cpx',sis:'cpr',nome:'Vex',classes:[]});f.cp.armas=[{n:'Pistola',mun:10,cap:12}];fichas.cpx=f;salvaFicha(f);vaiPara('inicio')"); W(300)
    E("act.fcmenu({dataset:{id:'cpx'}})"); W(200)
    ok('menu ⋯ da ficha tem Compartilhar por link, em qualquer sistema', g.locator('#modalroot [data-a=fccomp]').count() == 1)
    E("act.fccomp({dataset:{id:'cpx'}})"); W(200)
    ok('compartilhar abre o cartão do link', 'Compartilhar ficha' in g.inner_text('#modalroot')); E("fechaJanela()")
    # desfazer na ficha do Cyberpunk: PV e munição
    r = json.loads(E("(()=>{const f=fichas.cpx;idDaFichaAberta='cpx';vaiPara('ficha');f.pv.atual-=5;f.cp.armas[0].mun=7;salvaFicha(f);desenhaFicha();const bt=document.querySelector('[data-a=fhvolta]');const tx=bt?bt.getAttribute('aria-label'):'';act.fhvolta(bt);return JSON.stringify([tx,fichas.cpx.cp.armas[0].mun,fichas.cpx.pv.atual===cpCalcula(fichas.cpx).pv])})()"))
    ok('Cyberpunk: desfazer volta PV e munição', r == ['Desfazer: −5 PV, munição de Pistola', 10, True], r)
    # continuar o rascunho do assistente, igual nos três (sem o confirm do navegador)
    E("vaiPara('inicio');rascunhoCyberpunk={...cpNovoRascunho(),passo:2,nome:'Vex'};act.nova()"); W(200)
    ok('Cyberpunk: oferece continuar o rascunho num quadro do site', 'Continuar a ficha?' in g.inner_text('#modalroot') and 'Vex' in g.inner_text('#modalroot'))
    E("act.novacont()"); W(200); ok('continuar abre o assistente onde parou', E("view") == 'nova' and E("rascunhoCyberpunk.passo") == 2)
    E("poeModo('dnd');vaiPara('inicio');rascunho={...novoRascunho(),step:3,nome:'Elowen'};act.nova()"); W(200)
    ok('D&D: também oferece continuar o rascunho', 'Elowen' in g.inner_text('#modalroot'))
    E("act.novazero()"); W(200); ok('começar outra zera o rascunho', E("rascunho.step") == 0)
    E("poeModo('sw5e');vaiPara('inicio');act.nova()"); W(200); ok('SW5e: rascunho de D&D não é oferecido no SW5e', E("view") == 'nova' and E("rascunho.mundo") == 'sw5e')
    # sortear nome no assistente, como o do Cyberpunk
    E("poeModo('dnd');rascunho=novoRascunho();vaiPara('nova')"); W(300)
    ok('D&D: botão Sortear no nome', g.locator('[data-a=wnomesorte]').count() == 1)
    E("act.wnomesorte()"); n1 = E("rascunho.nome")
    ok('sortear preenche o nome', len(n1.split()) >= 2 and g.input_value('#w-nome') == n1, n1)
    E("poeModo('sw5e');rascunho=swNovoRascunho();vaiPara('nova')"); W(300); E("act.wnomesorte()")
    ok('SW5e: nome sorteado da lista da galáxia', E("rascunho.nome").split()[0] in E("NOMES_PARA_SORTEAR.sw5e.nomes.join(' ')"))
    # almanaque do SW5e: regras de 2014 sem o tema Magia, com Pontos de Força e Chocado, sem a escolha 2014/2024
    E("poeModo('sw5e');ALMANAQUE.L=null"); L = json.loads(E("JSON.stringify(leAlmanaque().map(e=>[e.g,e.n]))"))
    nomes_alm = [n for g_, n in L]; temas = sorted(set(g_ for g_, n in L))
    ok('almanaque do SW5e: Pontos de Força, Chocado e créditos; sem Espaços de magia', 'Pontos de Força e de Tecnologia' in nomes_alm and 'Chocado' in nomes_alm and 'Créditos' in nomes_alm and 'Espaços de magia' not in nomes_alm and 'Magia' not in temas, temas)
    ok('almanaque do SW5e: sem a escolha de edição', E("almanaqueEditorHTML()") == '' and E("edicaoDoAlmanaque()") == '14')
    E("poeModo('dnd');ALMANAQUE.L=null"); ok('almanaque do D&D continua com Magia e a escolha de edição', 'Espaços de magia' in E("leAlmanaque().map(e=>e.n).join('|')") and 'almed' in E("almanaqueEditorHTML()"))
    # condição Chocado: só na mesa de SW5e
    ok('Chocado não aparece fora da mesa de SW5e', 'chocado' not in E("condicoesDoSistema().map(c=>c[0]).join()"))
    # Holocron com favoritos e copiar link, como o Tomo
    E("poeModo('sw5e');localStorage.removeItem('forja.holocron.fav');location.hash='#tomo/talentos'"); W(1500)
    link = E("(document.querySelector('#v-tomo .hc-item')||{}).getAttribute ? document.querySelector('#v-tomo .hc-item').getAttribute('href') : ''")
    E(f"location.hash='{link}'"); W(800)
    ok('verbete do Holocron tem Favoritar e Copiar link', g.locator('#v-tomo [data-a=hcfav]').count() == 1 and g.locator('#v-tomo [data-a=hclink]').count() == 1, link)
    g.locator('#v-tomo [data-a=hcfav]').click(); W(200)
    E("location.hash='#tomo'"); W(800)
    ok('capa do Holocron mostra os favoritos', 'Favoritos' in g.inner_text('#v-tomo') and g.locator(f'#v-tomo .hc-lista a[href="{link}"]').count() == 1)
    E("localStorage.removeItem('forja.holocron.fav');poeModo('dnd')")
    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
