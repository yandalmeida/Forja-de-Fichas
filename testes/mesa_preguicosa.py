"""A mesa virtual (src/mod/mesa) só é baixada quando alguém entra numa mesa. Com ?mesa=depois a página de teste faz como o site
publicado: abre a tela inicial, a ficha, a Oficina e o Tomo sem a mesa, e conjurar ou subir de nível fora de uma mesa não quebra.
Ao abrir a lista de mesas, o módulo carrega e as funções provisórias (ponte) viram as de verdade. Uso: python testes/mesa_preguicosa.py"""
import os, sys
from playwright.sync_api import sync_playwright
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); SAIDA = os.path.join(AQUI, 'saida'); os.makedirs(SAIDA, exist_ok=True)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}'); h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]
def ok(n, c, x=''):
    F[0 if c else 1] += 1; print(('ok   ' if c else 'FALHA') + ' ' + n + ('' if c else '  >> ' + str(x)))

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1200, 'height': 850}); erros = []
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page(); g.on('pageerror', lambda e: erros.append(str(e)))
    g.goto('http://forja.test/?mesa=depois'); g.wait_for_timeout(800)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s); W = lambda n=400: g.wait_for_timeout(n)
    carregada = lambda: E("!!window.mesaCarregada")
    ok('a página abre sem baixar a mesa', not carregada())
    ok('a ponte está no lugar (função provisória)', 'mesaChama' in E("String(window.tiraEfeito)"))
    # ficha, conjurar e descansar fora de uma mesa
    E("exemplo()"); W(300)
    fid = E("Object.keys(fichas)[0]")
    E(f"abreFicha('{fid}')"); W(500)
    ok('a ficha abre', E("!document.querySelector('#v-ficha').hidden"))
    E("(()=>{const f=fichaAberta();f.magias=[{nome:'Mísseis Mágicos',nv:1,prep:true},{nome:'Curar Ferimentos',nv:1,prep:true}];f.classes=[{c:'mago',n:3}];salvaFicha(f)})()")
    E("conjuraMagia(0,'slot',1)"); W(300); E("conjuraMagia(1,'slot',1)"); W(300)
    E("act.curto()"); W(200); E("act.longo()"); W(300)
    ok('conjurar e descansar fora da mesa não quebra', not erros, erros[:3])
    for v in ['inicio', 'oficina', 'tomo', 'novidades']:
        E(f"location.hash='#{v}'"); W(500)
    ok('tela inicial, Oficina, Tomo e Novidades sem a mesa', not erros and not carregada(), erros[:3])
    # entrar na lista de mesas carrega o módulo
    E("location.hash='#sessoes'"); W(2000)
    ok('a lista de mesas carrega o módulo da mesa', carregada())
    ok('a ponte virou a função de verdade', 'mesaChama' not in E("String(window.tiraEfeito)"))
    ok('a lista de mesas aparece', E("!document.querySelector('#v-sessoes').hidden && document.querySelector('#v-sessoes').innerText.trim().length>0"))
    g.screenshot(path=os.path.join(SAIDA, 'mesa_preguicosa.png'))
    ok('nenhum erro na página', not erros, erros[:3])
    # a ficha (src/mod/ficha) também só chega quando precisa
    g2 = cx.new_page(); g2.on('pageerror', lambda e: erros.append(str(e)))
    g2.goto('http://forja.test/?mesa=depois&ficha=depois&oficina=depois&nucleo=depois'); g2.wait_for_timeout(800)
    E2 = lambda s: g2.evaluate('s=>window.__ev(s)', s)
    ok('a tela inicial abre sem a ficha', not E2("!!window.fichaCarregada") and E2("!document.querySelector('#v-inicio').hidden"))
    ok('nem o resto do núcleo (ações dos botões)', not E2("!!window.nucleoCarregada"))
    E2("document.querySelector('[data-a=dado][data-v=\"20\"]').click()"); g2.wait_for_timeout(1200)
    ok('rolar um d20 na bandeja baixa o núcleo e rola', E2("!!window.nucleoCarregada") and g2.locator('#toast').inner_text().strip() != '', g2.locator('#toast').inner_text())
    E2("exemplo()"); g2.wait_for_timeout(300)
    E2(f"abreFicha(Object.keys(fichas)[0])"); g2.wait_for_timeout(1500)
    ok('a ficha abre já desenhada (a base da ficha vem com a página)', E2("document.querySelector('#v-ficha').innerText.length>200"))
    E2("document.querySelector('#v-ficha [data-a=curto]').click()"); g2.wait_for_timeout(1500)
    ok('um botão da ficha (Descanso curto) baixa o módulo e faz a ação', E2("!!window.fichaCarregada") and 'Descanso curto' in g2.locator('#toast').inner_text(), g2.locator('#toast').inner_text())
    g2.screenshot(path=os.path.join(SAIDA, 'ficha_preguicosa.png'))
    ok('a Oficina ainda não foi baixada', not E2("!!window.oficinaCarregada"))
    E2("location.hash='#oficina'"); g2.wait_for_timeout(1500)
    ok('a Oficina abre (a tela vem com a página)', E2("document.querySelector('#v-oficina').innerText.length>50"))
    E2("document.querySelector('#v-oficina [data-a=hbnovo]').click()"); g2.wait_for_timeout(1500)
    ok('criar algo na Oficina baixa os editores e abre o editor', E2("!!window.oficinaCarregada") and E2("!!document.querySelector('#modalroot, #v-oficina input')"))
    ok('nenhum erro na página (ficha)', not erros, erros[:3])
    # a ficha desenhada antes de o módulo chegar tem de ser igual à de depois: o que falta na base (leva-para-modulo.js) mudaria a tela
    g7 = cx.new_page(); g7.on('pageerror', lambda e: erros.append(str(e)))
    g7.goto('http://forja.test/?mesa=depois&ficha=depois&oficina=depois&nucleo=depois'); g7.wait_for_timeout(800)
    E7 = lambda s: g7.evaluate('s=>window.__ev(s)', s)
    E7("exemplo()"); g7.wait_for_timeout(200)
    RETRATO = """(()=>{const o={},id=Object.keys(fichas)[0],base=clone(fichas[id]);
      const desenha=(nome,x)=>{fichas[id]=arrumaFicha({...clone(base),armas:clone(base.armas),res:{},dmgX:{furia:nome.startsWith('barbaro'),revelacao:true,aasimar:true},revelacao:'brilho',...x});
        idDaFichaAberta=id;desenhaFicha();o[nome]=document.querySelector('#v-ficha').innerHTML};
      for(const sis of ['2014','2024'])for(const [c,subs] of Object.entries(REGRAS_DND.SUB)){if(/^sw_/.test(c))continue;
        for(const sk of ['',...Object.keys(subs)])desenha([c,sk,sis].join(' '),{sis,classes:[{c,n:20,sk}]})}
      for(const especie of Object.keys(window.TRACOS))for(const sis of ['2014','2024'])desenha('especie '+especie+' '+sis,{sis,especie,classes:[{c:'guerreiro',n:5,sk:''}]});
      fichas[id]=base;return o})()"""
    antes = E7(RETRATO)
    ok('desenhar as fichas de todas as subclasses e espécies não precisou do módulo', not E7("!!window.fichaCarregada") and not erros, erros[:3])
    E7("carregaFicha().then(()=>1)"); g7.wait_for_timeout(300)
    depois = E7(RETRATO)
    dif = [k for k in antes if antes[k] != depois.get(k)]
    ok(f'{len(antes)} fichas iguais antes e depois de o módulo chegar', len(antes) > 300 and not dif, [len(antes), len(dif), dif[:8]])
    # o Cyberpunk (src/mod/cyberpunk) só é baixado por quem abre algo dele
    g3 = cx.new_page(); g3.on('pageerror', lambda e: erros.append(str(e)))
    g3.goto('http://forja.test/?cyberpunk=depois'); g3.wait_for_timeout(800)
    E3 = lambda s: g3.evaluate('s=>window.__ev(s)', s)
    E3("poeModo('dnd');exemplo()"); g3.wait_for_timeout(500)
    ok('jogar D&D não baixa o módulo do Cyberpunk', not E3("!!window.cyberpunkCarregada"))
    E3("(()=>{const f=arrumaFicha({id:'cpd',sis:'cpr',nome:'Demora',cp:{papel:'solo',hab:4}});fichas.cpd=f;salvaFicha(f);poeModo('cpr')})()"); g3.wait_for_timeout(300)
    ok('a ficha de Cyberpunk avisa que está carregando', E3("(()=>{abreFicha('cpd');desenhaFicha();return document.querySelector('#v-ficha').innerText})()").startswith('Carregando') or E3("!!window.cyberpunkCarregada"))
    g3.wait_for_function("!!document.querySelector('#v-ficha .cpmain')", timeout=8000)
    ok('e aparece quando o módulo chega', E3("!!window.cyberpunkCarregada") and E3("document.querySelector('#v-ficha').innerText.includes('Demora')||[...document.querySelectorAll('#v-ficha input')].some(x=>x.value==='Demora')"))
    ok('as provisórias viraram as de verdade', 'cyberpunkChama' not in E3("String(window.cpArmaTipo)"))
    E3("document.querySelector('#v-ficha [data-a=cpRola]').click()"); g3.wait_for_timeout(600)
    ok('rolar um atributo funciona', g3.locator('#toast').inner_text().strip() != '')
    # um módulo cpr-* pedido direto (sem passar pela ficha) espera o módulo de que depende
    g5 = cx.new_page(); g5.on('pageerror', lambda e: erros.append(str(e)))
    g5.goto('http://forja.test/?cyberpunk=depois'); g5.wait_for_timeout(800)
    ok('os módulos cpr-* só chegam depois do módulo cyberpunk', g5.evaluate("s=>window.__ev(s)", "moduloCpr('cpr-ataque').then(()=>!!window.cyberpunkCarregada)"))
    # ficha antiga guardada no aparelho, de antes de vários campos existirem: é arrumada ao abrir o site e aparece
    g6 = cx.new_page(); g6.on('pageerror', lambda e: erros.append(str(e))); avisos = []
    g6.on('console', lambda m: avisos.append(m.text) if 'não deu para arrumar' in m.text else None)
    g6.add_init_script("""sessionStorage.setItem('forja.cur','velha');localStorage.setItem('forja.perfil',JSON.stringify({sis:'cpr'}));
      localStorage.setItem('forja.fichas.v1',JSON.stringify({velha:{id:'velha',sis:'cpr',nome:'Velha',updatedAt:1,cp:{papel:'executivo',hab:4,at:{ref:8}}}}))""")
    g6.goto('http://forja.test/?cyberpunk=depois#ficha'); g6.wait_for_timeout(2500)
    ok('ficha antiga, sem os campos novos, é arrumada ao carregar', g6.evaluate("s=>window.__ev(s)", "Array.isArray(fichas.velha.cp.lista)&&!!fichas.velha.cp.gran") and not avisos, avisos)
    ok('e abre direto pelo endereço', g6.locator('#v-ficha .cpmain').count() == 1)
    # sair da ficha antes de o módulo chegar não desenha por cima da outra tela
    g4 = cx.new_page(); g4.on('pageerror', lambda e: erros.append(str(e)))
    g4.goto('http://forja.test/?cyberpunk=depois'); g4.wait_for_timeout(800)
    E4 = lambda s: g4.evaluate('s=>window.__ev(s)', s)
    E4("(()=>{const f=arrumaFicha({id:'cpe',sis:'cpr',nome:'Fuga',cp:{papel:'solo',hab:4}});fichas.cpe=f;salvaFicha(f);poeModo('cpr');abreFicha('cpe');vaiPara('inicio');abreRota()})()"); g4.wait_for_timeout(1500)
    ok('quem saiu da ficha continua na tela inicial', E4("!document.querySelector('#v-inicio').hidden&&document.querySelector('#v-ficha').hidden"))
    ok('Cyberpunk sob demanda sem erros', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
