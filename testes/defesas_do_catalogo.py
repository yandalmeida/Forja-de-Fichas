"""Armadura e escudo mágicos do catálogo vão para as defesas (aba Combate), com a CA da base e o bônus, e não para a lista de itens.
Fichas antigas: o que ficou na lista de itens passa para as defesas. Uso: python testes/defesas_do_catalogo.py"""
import os, sys, json
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
h = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
k = '\nabreRota();\n}'
i = h.rindex(k)
h = h[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + h[i + len(k):]
F = [0, 0]


def ok(nome, certo, extra=''):
    F[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)))


with sync_playwright() as p:
    b = p.chromium.launch()
    cx = b.new_context(viewport={'width': 1300, 'height': 950})
    cx.route('**/*', lambda r: r.fulfill(body=h, content_type='text/html') if r.request.url.split('?')[0].split('#')[0] == 'http://forja.test/' else r.abort())
    cx.add_init_script("localStorage.setItem('forja.semconta','1')")
    g = cx.new_page()
    errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto('http://forja.test/')
    g.wait_for_timeout(700)
    E = lambda s: g.evaluate("s=>window.__ev(s)", s)
    J = lambda s: json.loads(E("JSON.stringify(" + s + ")"))
    E("exemplo();const f=Object.values(fichas)[0];f.sis='2024';f.attr.des=10;f.classes=[{c:'guerreiro',n:5}];salvaFicha(f);abreFicha(f.id)")
    g.wait_for_timeout(500)
    # ficha sem armadura nem escudo: CA 10
    limpa = "f.itens=[];f.defesa=[];f.defArm='';f.defEsc='';f.armadura='nenhuma';f.escudo=false;"
    compra = lambda chave, base='': J("(()=>{const f=fichaAberta();%s ganhaItemDoCatalogo(f,'%s'%s);f.defesa.forEach(d=>{d.sint=true});atualizaDefesas(f);const c=calcula(f);"
                                     "return {ca:c.ca,def:f.defesa.map(d=>[d.t,d.k||'',d.n,d.bonus,!!d.mk]),itens:f.itens.map(i=>[i.k,i.fx===null?'semfx':'fx',i.cg]),"
                                     "vestidos:[f.defArm,f.defEsc].filter(Boolean).length,fontes:fontesFx(f).map(([n,e])=>n+':'+Object.keys(e).join('+'))}})()"
                                     % (limpa, chave, (",'%s'" % base) if base else ''))
    x = compra('m_escudo_sentinela')
    ok('Escudo Sentinela vai para as defesas, não para a lista de itens', x['def'] and x['def'][0][0] == 'escudo' and not x['itens'], x)
    ok('Escudo Sentinela soma os +2 do escudo (CA 12)', x['ca'] == 12, x)
    ok('o efeito do Escudo Sentinela vale uma vez (vantagem na iniciativa)', sum('iniVant' in f for f in x['fontes']) == 1, x['fontes'])
    x = compra('m_escudo_dragao_prata')
    ok('Escudo do Dragão de Prata: escudo +2 com +2 mágico (CA 14)', x['ca'] == 14, x)
    x = compra('m_esc1')
    ok('Escudo +1 da loja: escudo +2 com +1 (CA 13)', x['ca'] == 13 and x['def'][0][0] == 'escudo', x)
    x = compra('m_arm_adamante', 'placas')
    ok('Armadura de Adamante de placas vira a armadura vestida (CA 18)', x['def'][0][:3] == ['armadura', 'placas', 'Armadura de Adamante (Placas)'] and x['ca'] == 18, x)
    x = compra('m_arm_ana')
    ok('Placas Anãs: placas com +2 (CA 20) e o +2 conta uma vez', x['ca'] == 20 and x['def'][0][3] == 2, x)
    x = compra('m_arm_elfica')
    ok('Cota Élfica: camisão de malha com +1 (CA 14)', x['ca'] == 14, x)
    x = compra('m_bm_armadura_leveza', 'couro')
    ok('armadura com cargas: a peça vai para as defesas e a linha só guarda as cargas', x['def'][0][1] == 'couro' and x['itens'] == [['m_bm_armadura_leveza', 'semfx', 5]], x)
    botoes = J("poderesDosItens(fichaAberta()).map(o=>o.p.n)")
    ok('os botões da armadura com cargas aparecem uma vez', botoes.count('Salto') == 1, botoes)
    ok('Armadura de Mitral vestida conta como vestida (itemVestido)', J("(()=>{const f=fichaAberta();%s ganhaItemDoCatalogo(f,'m_arm_mithral','placas');atualizaDefesas(f);return itemVestido(f,'arm_mithral')})()" % limpa) is True)
    # ficha antiga: o escudo ficou na lista de itens, equipado, e há um escudo comum vestido
    x = J("""(()=>{const f=fichaAberta();%s const id=uid();f.defesa=[{id,t:'escudo',n:'Escudo',base:2,bonus:0,kg:3}];f.defEsc=id;f.escudo=true;
      f.itens=[{k:'m_escudo_sentinela',n:'Escudo Sentinela',q:1,eq:true,sint:false,max:0,cg:0},{k:'m_arm_ana',n:'Placas Anãs',q:1,eq:true,sint:false,max:0,cg:0}];
      atualizaDefesas(f);const c=calcula(f);return {ca:c.ca,itens:f.itens.map(i=>i.k),def:f.defesa.map(d=>[d.n,d.id===f.defEsc||d.id===f.defArm])}})()""" % limpa)
    ok('ficha antiga: escudo e armadura mágicos saem da lista de itens', x['itens'] == [], x)
    ok('ficha antiga: o escudo mágico equipado troca o comum que estava vestido', ['Escudo Sentinela', True] in x['def'] and ['Escudo', False] in x['def'], x['def'])
    ok('ficha antiga: CA certa com Placas Anãs e o escudo (18 + 2 + 2 = 22)', x['ca'] == 22, x)
    # arma com cargas: a linha das cargas não repete o efeito da arma
    x = J("""(()=>{const f=fichaAberta();%s f.armas=[];ganhaItemDoCatalogo(f,'m_gr_cajado_viajante');f.armas.forEach(a=>{a.sint=true});f.itens.forEach(i=>{i.eq=true;i.sint=true});atualizaDefesas(f);
      return fontesFx(f).filter(([n,e])=>e.atkMag).length})()""" % limpa)
    ok('Cajado do Viajante: o +1 em ataque mágico conta uma vez', x == 1, x)
    x = J("(()=>{const f=fichaAberta();%s f.armas=[];f.itens=[{k:'m_arm_ana',n:'Placas Anãs',q:1,eq:true,mont:'m1'}];atualizaDefesas(f);return [f.itens.length,f.defesa.length]})()" % limpa)
    ok('armadura guardada na montaria fica com ela', x == [1, 0], x)
    ok('todo escudo do catálogo vai para as defesas', J("Object.entries(TALENTOS_E_ITENS.I).filter(([k,v])=>v.cat==='Mágico'&&!v.oculto&&/^(Escudo|Broquel|Égide)/.test(v.n)&&!pecaDeDefesaDoCatalogo(k,v)&&!EH_ESCUDO_ANTIGO.test(k)).map(([k])=>k)") == [])
    ok('sem erros na página', not errs, errs)
    print(F[0], 'ok,', F[1], 'falhas')
    sys.exit(1 if F[1] else 0)
