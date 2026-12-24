"""Revisão visual (conta 3): menu de sistemas, teclado, topo e barra da ficha no celular, estados do inventário, atributos do Cyberpunk,
página principal e contraste. A gaveta de combate no celular é testada em mesa.py. Uso: python testes/design.py"""
import os
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.environ.get('SAIDA') or os.path.join(RAIZ, 'testes', 'saida')
os.makedirs(SAIDA, exist_ok=True)
URL = 'file://' + os.path.join(RAIZ, 'index.html')
falhas = [0, 0]


def ok(nome, certo, extra=''):
    falhas[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:300]))


CONTRASTE = """seletor=>{const e=document.querySelector(seletor),c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const luz=cor=>{c.fillStyle=cor;c.fillRect(0,0,1,1);const [r,g,b]=[...c.getImageData(0,0,1,1).data].map(x=>x/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
  const s=getComputedStyle(e),[a,b]=[luz(s.color),luz(s.backgroundColor)].sort((x,y)=>y-x);return (a+.05)/(b+.05)}"""
FICHA_CPR = """()=>{fichas.cp1=arrumaFicha({id:'cp1',sis:'cpr',nome:'Agulha',cp:{papel:'solo',hab:4,at:{int:5,ref:8,des:6,tec:5,cool:6,fvo:6,sor:5,mov:6,tco:6,emp:6}}});
  gravaNoAparelho();poeModo('cpr');abreFicha('cp1')}"""

with sync_playwright() as p:
    navegador = p.chromium.launch()

    def abre(largura, altura, tema='dark'):
        pagina = navegador.new_page(viewport={'width': largura, 'height': altura}, color_scheme=tema)
        pagina.erros = []
        pagina.on('pageerror', lambda e: pagina.erros.append(str(e)))
        pagina.add_init_script("localStorage.setItem('forja.semconta','1')")
        pagina.goto(URL + '#inicio')
        pagina.wait_for_timeout(1200)
        return pagina

    g = abre(1366, 820)
    ok('topo: o botão diz o sistema atual', g.inner_text('#sisBt').strip() == 'D&D', g.inner_text('#sisBt'))
    g.click('#sisBt')
    ok('topo: menu com os três sistemas e o atual marcado', g.locator('.menuBotao button').count() == 3 and g.locator('.menuBotao [aria-current]').inner_text() == 'D&D')
    g.keyboard.press('ArrowDown')
    ok('menu: seta anda entre os itens', g.evaluate('document.activeElement.dataset.v') == 'sw5e', g.evaluate('document.activeElement.outerHTML'))
    g.keyboard.press('Escape')
    ok('menu: Esc fecha e devolve o foco', g.locator('.menuBotao').count() == 0 and g.evaluate('document.activeElement.id') == 'sisBt')
    g.click('#sisBt')
    g.mouse.click(300, 700)
    g.wait_for_timeout(100)
    ok('menu: clicar fora fecha', g.locator('.menuBotao').count() == 0)

    ok('teclado: bandeja fechada fora do Tab', g.evaluate("document.querySelector('#tray').inert"))
    g.click('.fab')
    ok('teclado: bandeja aberta entra no Tab', not g.evaluate("document.querySelector('#tray').inert"))
    g.keyboard.press('Escape')
    ok('teclado: Esc fecha a bandeja', g.evaluate("document.querySelector('#tray').inert"))
    for tema in ('dark', 'light'):
        g.emulate_media(color_scheme=tema)
        contraste = g.evaluate(CONTRASTE, '#v-inicio .btn.pri')
        ok(f'contraste do botão principal ({tema})', contraste >= 4.5, contraste)
    g.emulate_media(color_scheme='dark')

    g.evaluate('exemplo()')
    g.wait_for_timeout(500)
    g.click('#v-ficha [data-a=tab][data-v=inv]')
    g.wait_for_timeout(300)
    cores = g.evaluate("[getComputedStyle(document.querySelector('.chip.on[data-a=armativa]')).backgroundColor,getComputedStyle(document.querySelector('[data-a=lvl]')).backgroundColor]")
    ok('inventário: "Ativa" não parece o botão principal', cores[0] != cores[1], cores)
    g.click('[data-a=ljabre]')
    g.wait_for_timeout(500)
    g.evaluate("[...document.querySelectorAll('#modalroot button')].pop().focus()")
    dentro = []
    for _ in range(4):
        g.keyboard.press('Tab')
        dentro.append(g.evaluate("!!document.activeElement.closest('#modalroot')"))
    ok('teclado: o foco não escapa da Loja', all(dentro), dentro)
    g.keyboard.press('Escape')
    ok('teclado: fechar a Loja devolve o foco ao botão', g.evaluate('document.activeElement.dataset.a') == 'ljabre', g.evaluate('document.activeElement.outerHTML')[:120])
    g.click('#v-ficha [data-a=tab][data-v=perso]')
    g.wait_for_timeout(300)
    ok('campos de classe e nível têm nome', g.evaluate("[...document.querySelectorAll('[data-cl]')].every(e=>e.getAttribute('aria-label'))"))

    g.evaluate(FICHA_CPR)
    g.wait_for_timeout(700)
    alturas = g.evaluate("[...document.querySelectorAll('.cptabs button')].map(b=>Math.round(b.getBoundingClientRect().top))")
    ok('Cyberpunk: abas numa linha só', len(set(alturas)) == 1, alturas)
    ok('Cyberpunk: campos dos atributos escondidos', not g.locator('.cpat input').first.is_visible() and not g.locator('.cplv-ats').is_visible())
    g.click('[data-a=cpEditaAt]')
    ok('Cyberpunk: Editar mostra os campos', g.locator('.cpat input').first.is_visible())
    g.locator('[data-cp="at.int"]').fill('7')
    g.locator('[data-cp="at.int"]').blur()
    g.wait_for_timeout(300)
    ok('Cyberpunk: o atributo editado vale e a edição continua aberta', g.evaluate('fichas.cp1.cp.at.int') == 7 and g.locator('.cpat input').first.is_visible())
    ok('computador sem erros', not g.erros, g.erros)
    g.close()

    c = abre(390, 844)
    c.evaluate('exemplo()')
    c.wait_for_timeout(600)
    topo = c.evaluate("document.querySelector('#v-ficha>.sum').getBoundingClientRect().height")
    ok('celular: topo da ficha compacto', topo < 110, topo)
    ok('celular: dado na barra, sem o botão solto', c.locator('.fbar .fbdado').is_visible() and not c.locator('.fab').is_visible())
    c.click('.fbar .fbdado')
    c.click('#modo [data-v="1"]')
    ok('celular: vantagem marcada no dado da barra', c.locator('.fbdado .marcaModo').inner_text() == 'VAN')
    c.keyboard.press('Escape')
    c.wait_for_timeout(300)
    c.click('.fichaMais')
    itens = c.locator('.menuBotao button').all_inner_texts()
    ok('celular: menu da ficha com subir de nível, resumo e dicas', itens[:1] == ['Subir de nível'] and 'Resumo da ficha' in itens and len(itens) == 4, itens)
    c.screenshot(path=os.path.join(SAIDA, 'design_ficha_celular.png'))
    c.locator('.menuBotao button').first.click()
    c.wait_for_timeout(500)
    ok('celular: subir de nível abre pelo menu', c.locator('#modalroot .modal').count() == 1 and c.locator('.menuBotao').count() == 0)
    c.keyboard.press('Escape')
    c.evaluate("location.hash='#tomo'")
    c.wait_for_timeout(1200)
    sobra = c.evaluate("""()=>[...document.querySelectorAll('.tmest a')].map(a=>{const b=a.querySelector('b').getBoundingClientRect(),
      n=a.querySelector('small').getBoundingClientRect(),i=a.querySelector('.ic').getBoundingClientRect();return Math.min(n.top-b.bottom,b.top-i.bottom)}).sort((x,y)=>x-y)[0]""")
    ok('celular: título da lombada não passa por cima do número', sobra >= -2, sobra)
    ok('celular sem erros e sem rolagem lateral', not c.erros and c.evaluate('document.documentElement.scrollWidth<=innerWidth'), c.erros)
    c.close()
    # avisos, Nova ficha, Oficina e Sessões vazias (conta 1, 24/12/2026)
    a = abre(1040, 800)
    a.evaluate("mostraRolagem({label:'Sem conta',total:'✓',det:'Salvo aqui.'})")
    ok('aviso: cartão pequeno, fora do Histórico', a.locator('#toast.aviso.show').count() == 1 and a.evaluate('historicoDeRolagens.length') == 0)
    a.evaluate("rolaLivre('1d20','1d20')")
    ok('rolagem: continua com o número grande e no Histórico', a.locator('#toast.aviso').count() == 0 and a.evaluate('historicoDeRolagens.length') == 1)
    quebrados = a.evaluate("[...document.querySelectorAll('.atalhos b')].filter(b=>b.getBoundingClientRect().height>28).map(b=>b.textContent)")
    ok('tela média: atalhos sem palavra quebrada', not quebrados, quebrados)
    a.evaluate("location.hash='#nova'")
    a.wait_for_timeout(500)
    ok('Nova ficha: o campo do nome tem espaço', a.locator('#w-nome').bounding_box()['width'] > 300, a.locator('#w-nome').bounding_box())
    ruins = []
    for tipo in a.evaluate('Object.keys(EXEMPLOS_DA_OFICINA)'):
        a.evaluate(f"()=>{{tipoNaOficina='{tipo}';location.hash='#oficina';desenhaOficina()}}")
        a.click('[data-a=ofexemplo]')
        a.wait_for_timeout(700)
        nome, certo = a.evaluate("[criacaoAberta&&criacaoAberta.nome,!!document.querySelector('#modalroot input')&&(criacaoAberta.sk||[]).every(k=>NOME_DA_PERICIA[k])]")
        if nome != a.evaluate(f"EXEMPLOS_DA_OFICINA.{tipo}.nome") or not certo or a.evaluate('Object.keys(CRIACOES).length'):
            ruins.append(tipo)
        a.evaluate('fechaJanela()')
    ok('Oficina: todo exemplo abre preenchido e nada é salvo sozinho', not ruins, ruins)
    a.evaluate("poeModo('sw5e')")
    a.wait_for_timeout(500)
    a.evaluate("()=>{tipoNaOficina='arma';location.hash='#oficina';desenhaOficina()}")
    ok('Oficina do SW5e: sem exemplo de D&D', a.locator('.ofExemplo').count() == 0)
    a.evaluate("()=>{poeModo('dnd');location.hash='#sessoes'}")
    a.wait_for_timeout(1500)
    ok('Sessões sem conta: explica a mesa e tem um botão de entrar', a.locator('.mesaConvite svg').is_visible() and a.locator('.mesaConvite [data-a=conta]').count() == 1)
    # cartão de ficha: o nome é o botão; o cartão não é um botão com outros dentro
    a.evaluate("()=>{const f=arrumaFicha(fichaDeExemplo('guerreiro',3,'','14',14));f.id='zcartao';f.nome='Kaela';fichas[f.id]=f;location.hash='#inicio';desenhaListaDeFichas()}")
    a.wait_for_timeout(500)
    ok('cartão: nenhum botão dentro de outro', a.evaluate("document.querySelectorAll('button button,[role=button] button').length") == 0)
    a.locator('#lista .fcabre').focus()
    a.keyboard.press('Enter')
    a.wait_for_timeout(600)
    ok('cartão: Enter no nome abre a ficha', a.evaluate('location.hash').startswith('#ficha'), a.evaluate('location.hash'))
    a.evaluate("location.hash='#inicio'")
    a.wait_for_timeout(500)
    a.locator('#lista .vida').click()
    a.wait_for_timeout(600)
    ok('cartão: clicar em qualquer parte continua abrindo', a.evaluate('location.hash').startswith('#ficha'), a.evaluate('location.hash'))
    # aba Magias: a CD e os espaços acompanham a lista comprida
    a.evaluate("()=>{const f=arrumaFicha(fichaDeExemplo('paladino',8,'','14',17));f.id='zpal';f.nome='Yan';for(let i=0;i<30;i++)f.magias.push({n:'M'+i,nv:1,prep:false,cls:'paladino'});fichas.zpal=f;abreFicha('zpal')}")
    a.wait_for_timeout(900)
    a.evaluate("document.querySelector('#v-ficha [data-a=tab][data-v=magias]').click()")
    a.wait_for_timeout(400)
    a.evaluate('scrollTo(0,1200)')
    a.wait_for_timeout(400)
    ok('Magias: os espaços continuam à vista ao descer a lista', a.evaluate("(r=>r.top>=0&&r.bottom<=innerHeight)(document.querySelector('.cols.magias .pips').getBoundingClientRect())"))
    ok('títulos: letra sem negrito não é engrossada pelo navegador', a.evaluate("getComputedStyle(document.querySelector('h3')).fontSynthesis").find('weight') < 0)
    ok('avisos, Nova ficha, Oficina e Sessões: sem erros', not a.erros, a.erros)
    navegador.close()

print(falhas)
raise SystemExit(1 if falhas[1] else 0)
