"""Oficina do SW5e: a mesma Oficina do D&D, com nomes do SW5e e criações que só valem no mundo delas.
Uso: python testes/sw5e_oficina.py"""
import os, sys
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

    # uma criação de cada mundo, de cada tipo (como se tivessem sido salvas na Oficina de cada modo)
    E("""(()=>{
      const cria=(modo,t,extra)=>{poeModo(modo);const x={...criacaoNova(t),nome:(modo==='sw5e'?'SW ':'DnD ')+t,...extra};CRIACOES[x.id]=x;return x.id};
      window.__ids={
        swTal:cria('sw5e','tal'),dndTal:cria('dnd','tal'),swMag:cria('sw5e','mag',{nv:1,cl:['sw_consular']}),dndMag:cria('dnd','mag',{cl:['mago']}),
        swSub:cria('sw5e','sub',{feats:[{nv:3,n:'Golpe Próprio',t:'x'}]}),swEsp:cria('sw5e','esp'),swBg:cria('sw5e','bg',{sk:['perc']}),
        swArma:cria('sw5e','arma',{dado:'1d10'}),swEsc:cria('sw5e','armd',{cat:'e',ca:2}),swArmd:cria('sw5e','armd',{cat:'m',ca:15}),
        swItem:cria('sw5e','item'),swMon:cria('sw5e','mon'),dndMon:cria('dnd','mon'),tab:cria('sw5e','tab'),dndArma:cria('dnd','arma')};
      gravaCriacoes();registraCriacoes();poeModo('dnd')})()""")
    I = E('__ids')
    ok('criação do SW5e marcada com o mundo; token e tabela valem nos dois', E("CRIACOES[__ids.swTal].mundo") == 'sw5e' and not E("CRIACOES[__ids.dndTal].mundo") and not E("CRIACOES[__ids.tab].mundo"))
    ok('padrões do SW5e: arquétipo de classe do SW5e, poder universal, espécie de 2014, arma de energia',
       E("[CRIACOES[__ids.swSub].classe,CRIACOES[__ids.swMag].esc,CRIACOES[__ids.swEsp].sis,CRIACOES[__ids.swArma].tipo2].join()") == 'sw_guerreiro,Universal,2014,energia')

    # catálogos: pacote sw5e_hb só nas fichas de SW5e
    sw = "{sis:'2014',mundo:'sw5e',packs:['sw5e'],classes:[{c:'sw_consular',n:3}]}"
    dnd = "{sis:'2014',packs:[],classes:[{c:'mago',n:3}]}"
    ok('talento do SW5e: pacote sw5e_hb, só na ficha de SW5e', E(f"[TALENTOS_E_ITENS.T['hb_'+__ids.swTal].pk,pacoteLiberado({sw},TALENTOS_E_ITENS.T['hb_'+__ids.swTal]),pacoteLiberado({dnd},TALENTOS_E_ITENS.T['hb_'+__ids.swTal],1),homebrewLiberado({dnd},TALENTOS_E_ITENS.T['hb_'+__ids.swTal])].join()") == 'sw5e_hb,true,false,false')
    ok('talento do D&D continua fora da ficha de SW5e', E(f"[homebrewLiberado({dnd},TALENTOS_E_ITENS.T['hb_'+__ids.dndTal]),homebrewLiberado({sw},TALENTOS_E_ITENS.T['hb_'+__ids.dndTal]),pacoteLiberado({sw},TALENTOS_E_ITENS.T['hb_'+__ids.dndTal])].join()") == 'true,false,false')
    ok('poder do SW5e no catálogo do SW5e e fora do D&D', E(f"(()=>{{const s=MAGIAS_DND.porNome['sw mag'];return [s.pk,pacoteLiberado({sw},s,1),pacoteLiberado({dnd},s,1)].join()}})()") == 'sw5e_hb,true,false')
    ok('arquétipo do SW5e na classe do SW5e', E("REGRAS_DND.SUB.sw_guerreiro['hb_'+__ids.swSub].pk") == 'sw5e_hb')
    ok('espécie e antecedente do SW5e (regras de 2014)', E("[PHB_2014.RACAS['hb_'+__ids.swEsp].pk,PHB_2014.BGS['hb_'+__ids.swBg].pk,!!ESPECIES['hb_'+__ids.swEsp]].join()") == 'sw5e_hb,sw5e_hb,false')
    ok('espécie do SW5e na lista de espécies da ficha de SW5e e não na do D&D', 'SW esp' in E(f"opcoesDeMagia({sw},'')") and 'SW esp' not in E(f"opcoesDeMagia({dnd},'')"))
    ok('arma, escudo e armadura do SW5e nas listas do SW5e', E("[!!SW_ARMAS['hb_'+__ids.swArma],!!SW_ESCUDOS['hb_'+__ids.swEsc],!!ARMADURAS['sw_hb_'+__ids.swArmd],!ARMADURAS['hb_'+__ids.swArmd]].join()") == 'true,true,true,true')
    add = E(f"swEquipAdicionaHTML({{...{sw},armas:[],defesa:[]}})")
    ok('Adicionar da ficha de SW5e mostra a arma, o escudo e a armadura da Oficina', 'SW arma' in add and 'SW armd' in add and 'Da Oficina' in add, add[-400:])
    ok('arma da Oficina sem regra de proficiência da classe', E(f"swProficiente({sw},SW_ARMAS['hb_'+__ids.swArma])"))
    ok('item do SW5e na loja do SW5e', any(x['n'] == 'SW item' for x in E("swLojaItens()")))

    # a tela da Oficina em cada modo
    E("poeModo('sw5e')"); E("location.hash='#oficina'"); W(500)
    t = g.inner_text('#v-oficina')
    ok('Oficina do SW5e: nomes do SW5e', 'Oficina da galáxia' in t and 'Arquétipos' in t and 'Poderes' in t and 'Inimigos' in t, t[:300])
    E("act.oftipo({dataset:{v:'tal'}})"); W(200); t = g.inner_text('#v-oficina')
    ok('Oficina do SW5e lista só os talentos do SW5e', 'SW tal' in t and 'DnD tal' not in t, t[:400])
    E("act.oftipo({dataset:{v:'tab'}})"); W(200)
    ok('tabelas aparecem nos dois modos', 'SW tab' in g.inner_text('#v-oficina'))
    E("act.oftipo({dataset:{v:'mon'}})"); W(200); t = g.inner_text('#v-oficina')
    ok('inimigos: só os do SW5e, com o bestiário do SW5e para copiar', 'SW mon' in t and 'DnD mon' not in t, t[:400])
    E("carregaBestiarioSw()"); W(800); E("desenhaOficina()"); W(200)
    ok('botão do bestiário do SW5e', 'Bestiário do SW5e' in g.inner_text('#v-oficina'))
    E("act.srdcopia({dataset:{id:'sw5e_trooper_flame'}})"); W(200)
    ok('copiar um inimigo do bestiário cria um inimigo do SW5e', E("Object.values(CRIACOES).some(h=>h.nome==='Soldado Lança-Chamas'&&h.mundo==='sw5e')"), E("[!!monstrosDoModo()['sw5e_trooper_flame'],JSON.stringify(Object.values(CRIACOES).filter(h=>h.tipo==='mon').map(h=>[h.nome,h.mundo]))].join()"))
    E("act.oftipo({dataset:{v:'mag'}})"); W(200); E("act.hbnovo()"); W(300)
    m = g.inner_text('#modalroot')
    ok('editor de poder: tipo da Força/Tecnologia, classes do SW5e, sem ritual', 'Criar poder' in m and 'Tecnologia' in m and 'Consular' in m and 'Ritual' not in m and 'À vontade' in E("$('#hb-nv').innerHTML"), m[:300])
    g.screenshot(path=os.path.join(SAIDA, 'sw5e_oficina_poder.png'))
    g.fill('#hb-nome', 'Raio Teste'); E("criacaoAberta.nome='Raio Teste'"); g.click('[data-a=hbsave]'); W(300)
    ok('salvar o poder: fica na Oficina do SW5e e no catálogo do SW5e', E("Object.values(CRIACOES).some(h=>h.nome==='Raio Teste'&&h.mundo==='sw5e')") and E("(MAGIAS_DND.porNome['raio teste']||{}).pk") == 'sw5e_hb')
    E("act.oftipo({dataset:{v:'arma'}})"); W(200); E("act.hbnovo()"); W(300); E("criacaoAberta.nome='Blaster Teste'"); g.fill('#ie-nome', 'Blaster Teste') if g.locator('#ie-nome').count() else None
    E("act.eqsalva()"); W(300)
    ok('salvar arma pelo editor de equipamento mantém o mundo do SW5e', E("Object.values(CRIACOES).some(h=>h.nome==='Blaster Teste'&&h.mundo==='sw5e'&&h.tipo==='arma')"), E("JSON.stringify(Object.values(CRIACOES).filter(h=>h.tipo==='arma').map(h=>[h.nome,h.mundo]))"))
    E("act.oftipo({dataset:{v:'sub'}})"); W(200)
    g.screenshot(path=os.path.join(SAIDA, 'sw5e_oficina.png'))

    E("poeModo('dnd')"); E("location.hash='#oficina'"); W(400); E("act.oftipo({dataset:{v:'tal'}})"); W(200); t = g.inner_text('#v-oficina')
    ok('Oficina do D&D: nomes do D&D e só os talentos do D&D', 'Subclasses' in t and 'Arquétipos' not in t and 'DnD tal' in t and 'SW tal' not in t, t[:300])
    eq = E(f"(()=>{{const f={{...fichas[Object.keys(fichas)[0]]||{{}}}};return Object.values(CRIACOES).filter(h=>h&&!h.deleted&&h.tipo==='arma'&&!ehCriacaoSw(h)).map(h=>h.nome).join()}})()")
    ok('ficha de D&D: armas da Oficina sem as do SW5e', 'DnD arma' in eq and 'SW arma' not in eq, eq)

    ok('nenhum erro na página', not erros, erros[:3])
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
