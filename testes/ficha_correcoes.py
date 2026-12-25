"""Correções da ficha de D&D achadas por verificação (22/12/2026): armadura do pacote da classe nas fichas de 2024, cartão de PV
aberto com 0 PV (testes contra a morte), talento que não somou nada não baixa o atributo ao sair, aumento de atributo obrigatório
no assistente, descanso longo de 2014 devolve só metade dos dados de vida, dano com 0 PV e dano massivo.
Uso: python testes/ficha_correcoes.py"""
import json, os, sys
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}')
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
F = [0, 0]


def ok(nome, condicao, extra=''):
    F[0 if condicao else 1] += 1
    print(('ok   ' if condicao else 'FALHA') + ' ' + nome + ('' if condicao else '  >> ' + str(extra)))


with sync_playwright() as p:
    navegador = p.chromium.launch()
    g = navegador.new_page(viewport={'width': 1300, 'height': 900})
    erros = []
    g.on('pageerror', lambda e: erros.append(str(e)))
    g.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    g.add_init_script("localStorage.setItem('forja.semconta','1')")
    g.goto('http://forja.test/')
    g.wait_for_timeout(400)
    E = lambda s: g.evaluate('s=>window.__ev(s)', s)
    W = g.wait_for_timeout

    # 1. pacote da classe (2024): o Paladino nasce com cota de malha e escudo (CA 18)
    E("poeModo('dnd');rascunho=null;location.hash='#nova'")
    W(300)
    g.select_option('#w-cl', 'paladino')
    W(100)
    E("rascunho.skC=CLASSES[rascunho.classe].sk.filter(k=>!periciasDoAntecedente(rascunho).includes(k)).slice(0,CLASSES[rascunho.classe].k);rascunho.step=4;desenhaAssistente()")
    W(200)
    g.click('#v-nova [data-a=criar]')
    W(600)
    E('fechaJanela()')
    r = json.loads(E("JSON.stringify({arm:fichaAberta().armadura,esc:fichaAberta().escudo,ca:calcula(fichaAberta()).ca})"))
    ok('pacote do Paladino 2024: cota de malha e escudo, CA 18', r['ca'] == 18 and r['esc'] and r['arm'] != 'nenhuma', r)

    # 2. com 0 PV, o cartão de PV abre e mostra os testes contra a morte (tela larga, onde ele começa recolhido)
    E("mudaFicha(f=>{f.pv.atual=0});FICHA_RAPIDA.ab=null;const b=document.querySelector('#v-ficha [data-a=tab][data-v=combate]');b&&b.click()")
    W(300)
    ok('0 PV: os testes contra a morte ficam à vista', g.locator('#v-ficha [data-a=rmorte]').first.is_visible())
    E('mudaFicha(f=>{f.pv.atual=calcula(f).pv})')

    # 3. talento com +1 num atributo que já estava em 20: tirar o talento não baixa o atributo
    r = (E("""(()=>{const f=clone(fichaAberta());f.tl=[];f.attr.des=20;adicionaTalento(f,Object.keys(TALENTOS_E_ITENS.T).find(k=>{const t=TALENTOS_E_ITENS.T[k];return t.a&&(t.a==='todos'||t.a.includes('des'))&&!t.pre}),{a:'des'});
      const meio=f.attr.des;tiraTalento(f,f.tl.length-1);return {meio,fim:f.attr.des}})()"""))
    ok('talento no atributo 20: continua 20 depois de tirar', r == {'meio': 20, 'fim': 20}, r)
    r = (E("""(()=>{const f=clone(fichaAberta());f.tl=[];f.attr.des=15;adicionaTalento(f,Object.keys(TALENTOS_E_ITENS.T).find(k=>{const t=TALENTOS_E_ITENS.T[k];return t.a&&(t.a==='todos'||t.a.includes('des'))&&!t.pre}),{a:'des'});
      const meio=f.attr.des;tiraTalento(f,f.tl.length-1);return {meio,fim:f.attr.des}})()"""))
    ok('talento no atributo 15: sobe para 16 e volta para 15', r == {'meio': 16, 'fim': 15}, r)

    # 4. assistente: aumento de atributo sem escolha não deixa seguir
    E("rascunho=null;location.hash='#nova'")
    W(300)
    g.select_option('#w-cl', 'mago')
    g.select_option('#w-nv', '5')
    W(100)
    E('rascunho.step=2;desenhaAssistente()')
    W(200)
    bloqueado = E("document.querySelector('#v-nova [data-a=wnext]').disabled")
    ok('assistente: aumento de atributo do 4º nível precisa de escolha', bloqueado)
    E("aumentosDeAtributo(rascunho);rascunho.asis.forEach(a=>{a.t='2';a.a1='int'});desenhaAssistente()")
    W(150)
    ok('assistente: com o atributo escolhido, segue', not E("document.querySelector('#v-nova [data-a=wnext]').disabled"))
    E("location.hash='#inicio'")
    W(200)

    # 5. descanso longo em 2014: volta metade dos dados de vida (mínimo 1), em 2024 voltam todos
    r = E("JSON.stringify([dadosDeVidaAposDescanso({sis:'2014',classes:[{c:'guerreiro',n:6}],hd:{0:6}}),dadosDeVidaAposDescanso({sis:'2014',classes:[{c:'mago',n:1}],hd:{0:1}}),dadosDeVidaAposDescanso({sis:'2024',classes:[{c:'guerreiro',n:6}],hd:{0:6}})])")
    ok('descanso longo: 2014 devolve 3 de 6 dados, 1 de 1; 2024 devolve todos', json.loads(r) == [{'0': 3}, {}, {}], r)

    # 6. dano: com 0 PV conta uma falha; o que passa de 0 e chega ao máximo mata na hora
    E("abreFicha(Object.values(fichas).find(f=>!ehCpr(f)&&!ehSw(f)).id)")
    W(300)
    E("mudaFicha(f=>{f.pv.atual=calcula(f).pv;f.pv.temp=0;f.morte={s:0,f:0}});valorDePvForcado=999;act.hpd();valorDePvForcado=null")
    W(200)
    ok('dano massivo: morte instantânea (3 falhas)', E('fichaAberta().morte.f') == 3, E('JSON.stringify(fichaAberta().morte)'))
    E("mudaFicha(f=>{f.pv.atual=0;f.morte={s:0,f:0}});valorDePvForcado=3;act.hpd();valorDePvForcado=null")
    W(200)
    ok('dano com 0 PV: uma falha', E('fichaAberta().morte.f') == 1, E('JSON.stringify(fichaAberta().morte)'))

    # 7. Oficina: a arma criada guarda o tipo de dano (não vira "arma") e reabrir não troca
    r = E("(()=>{const e=equipamentoArma({id:'w1',tipo:'arma',tipo2:'necrótico',nome:'Foice'},'hb');return e.td+'|'+(e.tdo||'')})()")
    ok('Oficina, arma: reabrir mantém o tipo de dano', r.startswith('necrótico'), r)

    # 8. antecedente da Oficina com talento criado depois dele
    r = E("""(()=>{CRIACOES.bgx={id:'bgx',tipo:'bg',nome:'Bg Teste',tal:'hb_talx',updatedAt:1};CRIACOES.talx={id:'talx',tipo:'tal',nome:'Tal Teste',updatedAt:2};
      registraCriacoes();const t=(ANTECEDENTES['hb_bgx']||{}).t;delete CRIACOES.bgx;delete CRIACOES.talx;registraCriacoes();return t})()""")
    ok('Oficina: antecedente pega o talento criado depois dele', r in ('hb_talx', 'Tal Teste'), r)

    # 9. duplicar não copia o compartilhamento
    r = E("""(()=>{const f=fichaAberta();f.compartilhada=true;f.donoNick='eu';salvaFicha(f);const antes=Object.keys(fichas);act.fcdup({dataset:{id:f.id}});
      const n=Object.values(fichas).find(x=>!antes.includes(x.id));return JSON.stringify([!!n,n&&!!n.compartilhada,n&&n.donoNick||''])})()""")
    ok('duplicar: a cópia nasce sem link de compartilhamento', r == '[true,false,""]', r)

    # os descansos ficam junto dos PV na barra lateral, não no fim da lista de recursos
    r = E("[...document.querySelectorAll('.flado .fl-pv [data-a=curto],.flado .fl-pv [data-a=longo]')].length+'/'+document.querySelectorAll('.flado [data-a=curto],.flado [data-a=longo]').length")
    ok('descanso curto e longo no cartão de Pontos de Vida', r == '2/2', r)

    # 10. ficha só leitura: botões de ação desligados, rolar dados e trocar de aba continuam
    E("""{const d=clone(Object.values(fichas).find(f=>!ehCpr(f)&&!ehSw(f)));soLeitura=true;INFO_SO_LEITURA={dono:'x'};const f=arrumaFicha(clone(d));f.id=ID_SO_LEITURA;fichas[ID_SO_LEITURA]=f;
      document.body.classList.add('ro');idDaFichaAberta=ID_SO_LEITURA;view='ficha';document.querySelectorAll('main[id^=v-]').forEach(m=>m.hidden=m.id!=='v-ficha');desenhaFicha()}""")
    W(300)
    ligados = E("[...document.querySelectorAll('#v-ficha button[data-a]')].filter(b=>!b.disabled).map(b=>b.dataset.a)")
    ok('só leitura: descansos e subir/descer de nível desligados', not any(a in ligados for a in ['curto', 'longo', 'lvldesce', 'insp']), ligados)
    ok('só leitura: trocar de aba e rolar testes continuam', 'tab' in ligados and 'svr' in ligados, ligados)
    E('act.versair()')
    W(300)

    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
sys.exit(1 if F[1] else 0)
