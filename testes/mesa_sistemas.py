"""Mesa e sistemas (banco falso no lugar do Supabase): recarregar com uma mesa de outro sistema guardada não troca o sistema
escolhido; mesa de SW5e nasce com a regra do SW5e e não acusa as fichas de SW5e; aviso ao entrar com personagem de outro sistema
diz o sistema certo; saque da mesa de SW5e em créditos e só com itens do SW5e; Preparar oferece poderes que gastam pontos.
Cada caso foi um erro de verdade (22/12/2026). Uso: python testes/mesa_sistemas.py"""
import json, os, sys
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
i = h.rindex('\nabreRota();\n}')
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len('\nabreRota();\n}'):]
banco = open(os.path.join(AQUI, 'banco_falso.js'), encoding='utf8').read().replace('window.__lat||0', '(window.__lat??0)')
h = h.replace('<script src="config.js" data-ext></script>', '<script>window.NUVEM={url:"http://x",chave:"k"};' + banco + '</script>')
# cada aba (?u=nome) é uma pessoa: o localStorage dela é separado, menos o banco (DB) e a mesa guardada
h = h.replace('<head>', '<head><script>(()=>{const u=new URL(location.href).searchParams.get("u"),P=Storage.prototype,'
              'k=x=>x==="DB"||x==="forja.sessao"?x:u+":"+x;for(const m of ["getItem","setItem","removeItem"]){const o=P[m];'
              'P[m]=function(a,...r){return o.call(this,k(a),...r)}}})()</script>', 1)
F = [0, 0]


def ok(nome, condicao, extra=''):
    F[0 if condicao else 1] += 1
    print(('ok   ' if condicao else 'FALHA') + ' ' + nome + ('' if condicao else '  >> ' + str(extra)))


with sync_playwright() as p:
    navegador = p.chromium.launch()
    cx = navegador.new_context(viewport={'width': 1400, 'height': 900}, reduced_motion='reduce')
    cx.route('**/*', lambda r: r.fulfill(body='{"v":""}', content_type='application/json') if '/versao.json' in r.request.url
             else r.fulfill(body=h, content_type='text/html') if r.request.url.startswith('http://forja.test/') else r.abort())
    erros = []

    def pagina(u):
        g = cx.new_page()
        g.on('pageerror', lambda e: erros.append(u + ': ' + str(e)))
        g.goto(f'http://forja.test/?u={u}#inicio')
        g.wait_for_timeout(1200)
        return g

    E = lambda g, s: g.evaluate('s=>window.__ev(s)', s)

    # banco: uma mesa de D&D e uma de SW5e; Ana tem uma ficha de SW5e (Consular com pontos de Força) e uma de D&D
    s = cx.new_page()
    s.goto('http://forja.test/?u=semente')
    s.wait_for_timeout(500)
    E(s, 'exemplo()')
    fichaSw = json.loads(E(s, """JSON.stringify((()=>{const d=Object.values(fichas)[0];const x=arrumaFicha(clone(d));x.id='fS';x.nome='Kira';
      x.mundo='sw5e';x.sis='2014';x.packs=['sw5e'];x.especie='human';x.classes=[{c:'sw_consular',n:5,sk:''}];x.dono='ana';
      x.magias=[{nome:'Propulsão da Força',nv:1,prep:true}];return arrumaFicha(x)})())"""))
    fichaDnd = json.loads(E(s, "JSON.stringify((()=>{const x=arrumaFicha(clone(Object.values(fichas)[0]));x.id='fD';x.nome='Aria';x.dono='ana';return x})())"))
    db = {'sessoes': [{'id': 'D', 'nome': 'Mesa D', 'mestre': 'gm', 'tema': None, 'tema_v': 0},
                      {'id': 'S', 'nome': 'Mesa SW', 'mestre': 'gm', 'tema': {'sis': 'sw5e'}, 'tema_v': 1}],
          'registros': [{'user_id': 'ana', 'kind': 'ficha', 'id': 'fS', 'data': {**fichaSw, 'updatedAt': 1}},
                        {'user_id': 'ana', 'kind': 'ficha', 'id': 'fD', 'data': {**fichaDnd, 'updatedAt': 1}}],
          'sessao_membros': [{'user_id': 'ana', 'nick': 'ana', 'ficha_id': None, 'sessao': 'D'}],
          'sessao_mapa': [], 'sessao_tokens': []}
    s.evaluate('d=>{localStorage.clear();localStorage.setItem("DB",JSON.stringify(d));localStorage.setItem("forja.sessao","D")}', db)
    s.close()

    # 1. recarregar com a mesa de D&D guardada não tira a pessoa do SW5e
    A = pagina('ana')
    E(A, "poeModo('sw5e')")
    A.wait_for_timeout(300)
    A.reload()
    A.wait_for_timeout(2000)
    ok('recarregar na tela inicial mantém o SW5e escolhido', E(A, 'modoDoSite()') == 'sw5e', E(A, 'modoDoSite()'))

    # 2. aviso ao entrar numa mesa de SW5e com personagem de D&D diz "SW5e"
    E(A, "poeModo('dnd');location.hash='sessoes'")
    A.wait_for_timeout(1200)
    E(A, 'desenhaMesa()')
    A.wait_for_timeout(300)
    ok('lista de personagens da tela de Sessões preenchida', A.locator('#ses-f option[value=fD]').count() == 1, A.locator('#ses-f').inner_html()[:200])
    A.fill('#ses-c', 'S')
    A.select_option('#ses-f', 'fD')
    A.locator('[data-a=sesentrar]').click()
    A.wait_for_timeout(2000)
    aviso = A.inner_text('body')
    ok('aviso fala da mesa de SW5e', 'Esta mesa é de SW5e' in aviso and 'Escolha um personagem de SW5e' in aviso, aviso[:300])

    # 3. regras: mesa de SW5e mostra SW5e e não acusa a ficha de SW5e
    ok('mesa de SW5e sem aviso de edição nem de homebrew na ficha de SW5e',
       E(A, "regraAvisos(fichas.fS,calcula(fichas.fS),'ana').length") == 0 and not E(A, 'usaConteudoProprio(fichas.fS)'))
    form = E(A, "regraForm({...REGRAS_PADRAO,sis:'sw5e'},'sw5e')")
    ok('formulário de regras da mesa de SW5e só oferece a regra do SW5e', 'SW5e' in form and 'D&amp;D 2024' not in form and 'D&D 2024' not in form)
    formDnd = E(A, 'regraForm(REGRAS_PADRAO)')
    ok('formulário de regras da mesa de D&D não oferece o SW5e', 'SW5e' not in formDnd)

    # 4. saque em créditos, só com itens do SW5e
    saque = E(A, 'saqueModalHTML()')
    ok('saque da mesa de SW5e em créditos', 'Créditos' in saque and 'Peças de ouro' not in saque)
    ok('saque da mesa de SW5e só com itens do SW5e', E(A, "saqueItensDoSistema().every(([,i])=>ehPacoteSw(i.pk))") and E(A, 'saqueItensDoSistema().length') > 10)

    # 5. Preparar: poder de 1º círculo pago com pontos
    pronto = E(A, "JSON.stringify(magiaPronta(fichas.fS,calcula(fichas.fS),0))")
    ok('Preparar oferece o poder de 1º círculo pagando pontos', '"modo":"pontos"' in pronto, pronto)

    # 6. bestiário: no SW5e, os inimigos do SW5e (módulo); no D&D, os monstros do SRD
    E(A, "poeModo('sw5e')")
    n = E(A, "carregaBestiarioSw().then(()=>Object.keys(monstrosDoModo()).length)")
    ok('mesa de SW5e: bestiário com os 272 inimigos do SW5e', n == 272, n)
    sold = json.loads(E(A, "JSON.stringify(monstroDoSrd('sw5e_trooper_flame'))"))
    ok('inimigo do SW5e pronto para virar token (ataque, dano e salvaguarda)', sold['nome'] == 'Soldado Lança-Chamas' and sold['ac'][0]['atk'] == 5
       and sold['ac'][0]['td'] == 'Energia' and sold['ac'][2]['cd'] == 13, sold['ac'][:3])
    lista = E(A, "srdListaHTML('tok')")
    ok('lista do bestiário em português e sem monstros de D&D', 'Soldado Lança-Chamas' in lista and 'Aboleth' not in lista)
    E(A, "act.srdver({dataset:{id:'sw5e_dark_lord_spirit'}})"); A.wait_for_timeout(300)
    ok('ficha do inimigo do SW5e com poderes em português', 'Telecinese' in A.inner_text('#modalroot') or 'telecinese' in A.inner_text('#modalroot'), A.inner_text('#modalroot')[:300])
    A.screenshot(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'saida', 'sw5e_inimigo.png')); E(A, "$('#modalroot').innerHTML=''")
    ok('título e crédito do bestiário do SW5e', E(A, 'nomeDoBestiario()') == 'Bestiário do SW5e' and 'SW5e' in E(A, 'creditoDoBestiario()'))
    nd = E(A, "dadosCarrega().then(()=>{const antes=PERFIL.sis;PERFIL.sis='dnd';const r=[typeof SRDMON,modoDoSite(),Object.keys(monstrosDoModo()).length,srdListaHTML('tok').includes('Aboleth')].join();PERFIL.sis=antes;return r})")
    ok('no D&D, os monstros do SRD e os de Warcraft', nd.endswith(',dnd,414,true'), nd)
    # ficha do Cyberpunk: a mesma faixa da ficha de D&D ("somente leitura · Voltar à sessão" / "Em sessão · Abrir sessão")
    faixa = E(A, "(()=>{poeModo('cpr');const f=arrumaFicha({id:ID_SO_LEITURA,sis:'cpr',nome:'Vex',classes:[]});const antes=fichas[ID_SO_LEITURA];fichas[ID_SO_LEITURA]=f;idDaFichaAberta=ID_SO_LEITURA;const ro=[soLeitura,INFO_SO_LEITURA];"
              "soLeitura=true;INFO_SO_LEITURA={dono:'Ana',volta:'sessao'};vaiPara('ficha');desenhaFicha();const t=$('#v-ficha').innerText;[soLeitura,INFO_SO_LEITURA]=ro;if(antes)fichas[ID_SO_LEITURA]=antes;else delete fichas[ID_SO_LEITURA];poeModo('dnd');return t})()")
    ok('ficha do Cyberpunk aberta pelo mestre: somente leitura com Voltar à sessão', 'somente leitura' in faixa and 'Voltar à sessão' in faixa, faixa[:200])
    ok('mesa de SW5e oferece a condição Chocado', E(A, "(()=>{const s0=SESSAO;SESSAO={...(SESSAO||{}),tema:{sis:'sw5e'}};const r=condicoesDoSistema().some(c=>c[0]==='chocado');SESSAO=s0;return r})()"))
    tk = E(A, "(()=>{const t=[...MAPA.toks.values()][0];if(!t)return 'sem token';const c0=t.dados.cond;const v0=deslocamentoDe(t).v;t.dados.cond=[...(c0||[]),'chocado'];const r=[deslocamentoDe(t).v===v0/2,temReacaoLivre(t)];t.dados.cond=c0;return JSON.stringify(r)})()")
    ok('Chocado: metade do deslocamento e sem reação', tk == 'sem token' or tk == '[true,false]', tk)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()
print(f'\n{F[0]} ok, {F[1]} falhas')
sys.exit(1 if F[1] else 0)
