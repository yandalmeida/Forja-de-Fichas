"""Treino com armas e armaduras de subclasse, espécie, talento de 2014 e classe de fãs (40-ficha/264, treinoDe em 10-nucleo/080), e um pente-fino:
nenhuma subclasse de D&D promete treino no texto sem ele chegar à ficha. Uso: python testes/treino_das_fontes.py"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.environ.get('HTML') or os.path.join(RAIZ, 'index.html'), encoding='utf8').read()
FIM = '\nabreRota();\n}'
i = html.rindex(FIM)
html = html[:i] + '\nwindow.__ev=s=>eval(s);abreRota();\n}' + html[i + len(FIM):]
conta = [0, 0]


def ok(nome, certo, extra=''):
    conta[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:900]))


PENTE_FINO = r"""(()=>{
  const faltam=[],fala=/^(ganha )?profici[êe]ncia|treinamento marcial|treinamento de armadura|treinamento do lobo|treino em guerra/i;
  const oQue=/armas? marcia|armaduras? (leve|m[ée]dia|pesada)|cimitarra|arco curto|escudos?\b/i;
  const semDono=/uma arma marcial|um tipo de arma/i; // à escolha da pessoa
  const texto=t=>JSON.stringify(t,(k,v)=>k==='fontes'?undefined:v instanceof Set?[...v].sort():v);
  for(const classe in REGRAS_DND.SUB){if(/^sw_/.test(classe))continue;
    for(const chave in REGRAS_DND.SUB[classe]){const sub=REGRAS_DND.SUB[classe][chave];
      const promete=(sub.f||[]).some(([,nome,t])=>fala.test(nome)&&oQue.test(t)&&!semDono.test(t));if(!promete)continue;
      const sis=/14$/.test(sub.pk||'')?'2014':'2024',f=sk=>texto(treinoDe({sis,classes:[{c:classe,n:20,sk}],esc:{},tl:[]}));
      if(f('')===f(chave)&&!['guerreiro','paladino','patrulheiro','barbaro'].includes(classe))faltam.push(sis+' '+classe+'/'+chave)}}
  return faltam})()"""

with sync_playwright() as p:
    navegador = p.chromium.launch()
    pagina = navegador.new_page()
    erros = []
    pagina.on('pageerror', lambda e: erros.append(str(e)))
    pagina.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('?')[0] == 'http://forja.test/' else r.abort())
    pagina.goto('http://forja.test/')
    pagina.wait_for_timeout(700)
    J = lambda s: json.loads(pagina.evaluate('s=>window.__ev(s)', 'JSON.stringify(' + s + ')') or 'null')

    def ficha(classe, sk='', sis='2024', **mais):
        return json.dumps({'sis': sis, 'classes': [{'c': classe, 'n': 5, 'sk': sk}], 'esc': {}, 'tl': [], **mais})

    treino = lambda *a, **k: J("(()=>{const t=treinoDe(%s);return [t.m,t.l,t.md,t.p,t.e]})()" % ficha(*a, **k))
    proficiente = lambda arma, *a, **k: J("profArma(%s,null,{nome:'%s',base:'%s',props:[]})" % (ficha(*a, **k), arma, arma))

    # ---- subclasses: [marciais, leve, média, pesada, escudo]
    ok('Domínio da Terra: armadura pesada, nas duas edições', treino('clerigo', 'na_terra')[3] and treino('clerigo', 'na14_terra', '2014')[3])
    ok('Domínio da Morte: armas marciais', treino('clerigo', 'dmo_morte')[0] and treino('clerigo', 'dmo14_morte', '2014')[0])
    ok('outro domínio não ganha', not treino('clerigo', 'luz')[3] and not treino('clerigo', 'luz')[0])
    ok('Colégio das Espadas em 2024: armadura média e cimitarra', treino('bardo', 'xge_espadas')[2] and proficiente('Cimitarra', 'bardo', 'xge_espadas'))
    ok('Lâmina Cantante de 2024: espada longa sim, espada grande não', proficiente('Espada longa', 'mago', 'fr24_cantante24') and not proficiente('Espada grande', 'mago', 'fr24_cantante24'))
    ok('Lobo Solitário (ninja): marciais e armadura leve', treino('ninja', 'nj_lobo') == [True, True, False, False, False], treino('ninja', 'nj_lobo'))

    # ---- classes de fãs: sem dados da classe, ninguém perde a proficiência
    ok('ninja, xamã e pirata somam a proficiência nas armas', all(proficiente('Rapieira', c) for c in ('ninja', 'xama', 'pirata')))
    ok('Caçador de Sangue: treino próprio, sem armadura pesada', treino('cacador') == [True, True, True, False, True], treino('cacador'))
    ok('mago continua sem espada longa', not proficiente('Espada longa', 'mago'))
    acerto = J("(()=>{const f=arrumaFicha({pv:{},...%s,attr:{for:10,des:14,con:10,int:10,sab:10,car:10},skills:{},armas:[]});const k=calcula(f);return contaDoAtaque(f,{nome:'Rapieira',base:'Rapieira',dado:'1d8',flag:'f',props:['acuidade'],attr:'auto'},k).hit})()" % ficha('ninja', sis='2014'))
    ok('ninja 5 com Rapieira: DES 2 + proficiência 3', acerto == 5, acerto)

    # ---- espécies e talentos de 2014
    ok('Githyanki de 2014: espada grande e armadura média', proficiente('Espada grande', 'mago', sis='2014', especie='githyanki') and treino('mago', sis='2014', especie='githyanki')[2])
    ok('  em 2024, não', not proficiente('Espada grande', 'mago', especie='githyanki'))
    ok('Duergar e Elfo do Mar de 2014', proficiente('Machado de batalha', 'mago', sis='2014', especie='duergar') and proficiente('Tridente', 'mago', sis='2014', especie='elfo_marinho'))
    r = [treino('mago', sis='2014', tl=[{'k': k}]) for k in ('leve14', 'moderado14', 'blindado14')]
    ok('talentos de armadura de 2014', r[0][1] and r[1][2] and r[1][4] and r[2][3], r)

    # ---- pente-fino
    faltam = J(PENTE_FINO)
    ok('nenhuma subclasse promete treino e não dá', not faltam, faltam)
    armas = J("Object.values(TREINO).flatMap(e=>[e.base,e.multi,e.esp||{},...Object.values(e.sub)]).flatMap(t=>Object.values(t)).flatMap(([a])=>a.split(',')).filter(a=>a.length>2&&!ARMAS_DND.some(w=>w[0]===a))")
    ok('toda arma citada existe', not armas, armas)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
