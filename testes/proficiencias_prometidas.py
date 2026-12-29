"""Perícias, ferramentas e idiomas que subclasse, classe, espécie e talento de D&D prometem no texto (40-ficha/266), com um pente-fino:
nenhuma subclasse promete sem dar. Uso: python testes/proficiencias_prometidas.py"""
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



# o que o pente-fino acha e não é uma proficiência que falte
SEM_FALTA = {
    'bardo/conhecimento', 'bardo/phb14_conhecimento',  # o assistente e o subir de nível já pedem (periciasGanhas)
}
PENTE_FINO = r"""(()=>{
  const nome=/(per[ií]cia|ferramentas? d|\bkits?\b|instrumento|idioma|suprimentos|Acrobacia|Arcanismo|Atletismo|Atuação|Adestrar|Enganação|Furtividade|História|Intimidação|Intuição|Investigação|Medicina|Natureza|Percepção|Persuasão|Prestidigitação|Religião|Sobrevivência)/;
  const da=/^(ganha |em qualquer caso, )?profici[êe]ncia (em|com|na|n?uma)|(ganha|aprende|sabe) (mais )?(um|uma|dois|duas) (perícia|idioma|proficiência)|^(uma|um|duas) (perícia|idioma)|e ganha proficiência/i;
  const faltam=[];
  for(const classe in REGRAS_DND.SUB){if(/^sw_/.test(classe))continue;
    for(const sk in REGRAS_DND.SUB[classe]){
      const promete=(REGRAS_DND.SUB[classe][sk].f||[]).some(([,titulo,t])=>(/^proficiências? /i.test(titulo)&&nome.test(t))||t.split(/[.;:]\s/).some(p=>da.test(p)&&nome.test(p)));
      if(promete&&!chaveDaPromessa(classe,sk))faltam.push(classe+'/'+sk)}}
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


    W = lambda n=250: pagina.wait_for_timeout(n)
    E = lambda s: pagina.evaluate('s=>window.__ev(s)', s)

    def abre(classe, n, sk='', sis='2024', especie='humano', **mais):
        extra = json.dumps({'skills': {}, 'ferr': {}, 'idiomas': ['Comum'], 'tl': [], **mais}, ensure_ascii=False)
        E("fichas.t1=arrumaFicha({id:'t1',nome:'Teste',sis:'%s',packs:Object.keys(NOME_DOS_PACOTES),especie:'%s',classes:[{c:'%s',n:%d,sk:'%s'}],nivel:%d,attr:{for:10,des:10,con:10,int:10,sab:10,car:10},pv:{atual:10},saves:{},magias:[],armas:[],itens:[],...%s});idDaFichaAberta='t1';location.hash='#ficha';abreRota();abaDaFicha='carac';desenhaFicha()" % (sis, especie, classe, n, sk, n, extra))
        W()

    muda = lambda s: (E("mudaFicha(f=>{%s});desenhaFicha()" % s), W())
    F = lambda campo: J("fichas.t1.%s" % campo)
    grupos = lambda: J("escGrupos(fichas.t1).filter(x=>x.g.promessa).map(x=>[x.g.id,x.g.n,x.max,x.g.o.length])")

    def escolhe(grupo, opcao):
        E("act.escadd({dataset:{g:'%s',v:'%s'}})" % (grupo, opcao))
        W()

    # ---- a tabela
    r = J("ESC.G.filter(g=>g.promessa).filter(g=>!g.o.length||g.o.some(o=>!o[1]||!o[3])||new Set(g.o.map(o=>o[0])).size!==g.o.length||/^[a-z0-9_]+:/.test(g.n)).map(g=>[g.id,g.n])")
    ok('todo grupo tem nome, opções com texto e sem repetição', r == [], r)
    r = J("[PROFICIENCIAS_DA_SUBCLASSE,...Object.values(PROFICIENCIAS_DA_ESPECIE),...Object.values(PROFICIENCIAS_DA_CLASSE),PROFICIENCIAS_DO_TALENTO].flatMap(t=>Object.values(t)).flatMap(p=>p.fixo||[]).filter(x=>{const [t,k]=x.split(':');return t==='ferramenta'?!PROFS.FN[k]:t==='idioma'?!IDIOMAS_DND.comuns.concat(IDIOMAS_DND.raros).includes(k):!NOME_DA_PERICIA[k]})")
    ok('toda perícia, ferramenta e idioma da tabela existe', r == [], r)
    r = J("Object.keys(PROFICIENCIAS_DO_TALENTO).filter(k=>!TALENTOS_E_ITENS.T[k]).concat(Object.entries(PROFICIENCIAS_DA_ESPECIE).flatMap(([e,t])=>Object.keys(t).filter(k=>!(e==='2014'?PHB_2014.RACAS[k]:e==='2024'?ESPECIES[k]:ESPECIES[k]||PHB_2014.RACAS[k]))))")
    ok('todo talento e toda espécie da tabela existem', r == [], r)
    r = J("Object.keys(PROFICIENCIAS_DA_SUBCLASSE).filter(k=>!Object.keys(REGRAS_DND.SUB).some(c=>Object.keys(REGRAS_DND.SUB[c]).some(s=>chaveDaPromessa(c,s)===k)))")
    ok('toda subclasse da tabela existe', r == [], r)
    r = [x for x in J(PENTE_FINO) if x not in SEM_FALTA]
    ok('nenhuma subclasse promete perícia, ferramenta ou idioma sem dar', r == [], r)

    # ---- fixas: entram, e saem com a fonte
    abre('monge', 3, 'misericordia')
    ok('Mãos da Misericórdia: Intuição, Medicina e kit de herbalismo', F('skills') == {'intu': 1, 'medi': 1} and F('ferr') == {'herbalismo': 1}, [F('skills'), F('ferr')])
    muda("f.classes[0].sk='mao'")
    ok('  trocou de subclasse: saem', F('skills') == {} and F('ferr') == {}, [F('skills'), F('ferr')])
    abre('monge', 3, 'misericordia', skills={'medi': 2})
    muda("f.classes[0].sk='mao'")
    ok('  o que a pessoa já tinha fica como estava', F('skills') == {'medi': 2}, F('skills'))
    abre('monge', 3, 'misericordia')
    muda("delete f.skills.intu")
    ok('  se a pessoa desmarcar, não volta sozinha', 'intu' not in F('skills'), F('skills'))
    abre('clerigo', 1, 'na14_agua', '2014')
    ok('vale para a chave de 2014', F('skills') == {'atle': 1}, F('skills'))
    abre('guerreiro', 6, 'scag14_purpura', '2014')
    antes = F('skills')
    muda('f.classes[0].n=7')
    ok('Dragão Púrpura: só no 7º, com especialização', antes == {} and F('skills') == {'pers': 2}, [antes, F('skills')])

    # ---- à escolha
    abre('guerreiro', 3, 'mestre')
    r = grupos()
    ok('Mestre da Batalha: uma ferramenta e uma perícia', [x[2] for x in r] == [1, 1] and 'Mestre' in r[0][1], r)
    escolhe('pm_sub_mestre_1', 'pericia:perc')
    escolhe('pm_sub_mestre', 'ferramenta:ferreiro')
    ok('  entram na ficha', F('skills') == {'perc': 1} and F('ferr') == {'ferreiro': 1}, [F('skills'), F('ferr')])
    E("act.escdel({dataset:{g:'pm_sub_mestre_1',v:'pericia:perc'}})")
    W()
    ok('  e saem ao desfazer', F('skills') == {}, F('skills'))
    abre('guerreiro', 3, 'mestre', skills={'perc': 1})
    escolhe('pm_sub_mestre_1', 'pericia:perc')
    ok('  já marcada à mão: escolher a mesma não muda nada', F('skills') == {'perc': 1} and F('escAp')['pericia:perc'] == 0, F('escAp'))
    abre('barbaro', 3, 'furioso')
    ok('Conhecimento Primitivo (2024) no 3º', [x[0] for x in grupos()] == ['pm_cls2024_barbaro'], grupos())
    abre('barbaro', 3, 'phb14_furioso', '2014')
    ok('  e não em 2014', grupos() == [], grupos())
    abre('clerigo', 3, 'fr24_conhecimento24')
    escolhe('pm_sub_fr24_conhecimento24_1', 'mestria:hist')
    ok('Domínio do Conhecimento de 2024: proficiência e especialização', F('skills') == {'hist': 2}, F('skills'))

    # ---- espécies e talentos
    abre('mago', 1, '', '2014', 'anao_colina')
    ok('anão de 2014: um grupo só, com três ferramentas', [(x[2], x[3]) for x in grupos()] == [(1, 3)], grupos())
    abre('mago', 1, '', '2024', 'naga')
    ok('Naga: kit de venenos', F('ferr') == {'venenos': 1}, F('ferr'))
    abre('mago', 4, tl=[{'k': 'observador', 'n': 'Observador'}], skills={'perc': 1})
    escolhe('pm_tal_observador', 'dobra:perc')
    x = F('skills')
    muda('f.tl=[]')
    ok('Observador: quem já era proficiente ganha a especialização, e perde sem o talento', x == {'perc': 2} and F('skills') == {'perc': 1}, [x, F('skills')])
    r = J("(()=>{const f={attr:{for:10,des:10,con:10,int:10,sab:10,car:10},skills:{medi:1},saves:{},tl:[],pv:{atual:1},sis:'2024',classes:[{c:'mago',n:4,sk:''}],packs:[]};arrumaFicha(f);adicionaTalento(f,'uat_medico',{a:'sab'});const x=f.skills.medi;tiraTalento(f,0);return [x,f.skills.medi]})()")
    ok('Médico: "ou especialização, se já tiver"', r == [2, 1], r)

    # ---- armas à escolha
    treinado = lambda arma: J("profArma(fichaAberta(),calcula(fichaAberta()),{nome:'%s'})" % arma)
    r = J("ESC.G.filter(g=>g.promessa).flatMap(g=>g.o).filter(o=>o[4].apl&&o[4].apl[0]==='arma'&&!PROFS.MAEST[o[4].apl[1]]).map(o=>o[1])")
    ok('toda arma à escolha existe', r == [], r)
    abre('mago', 1, '', '2024', 'shadar_kai')
    r = [grupos(), treinado('Rapieira')]
    escolhe('pm_esp2024_shadar_kai', 'arma:Rapieira')
    escolhe('pm_esp2024_shadar_kai', 'ferramenta:ferreiro')
    ok('Transe de 2024: duas armas ou ferramentas', r[0][0][2] == 2 and r[1] is False and treinado('Rapieira') is True and F('ferr') == {'ferreiro': 1}, r)
    muda("f.especie='humano'")
    ok('  sem a espécie, o treino sai', treinado('Rapieira') is False and F('ferr') == {}, F('escAp'))
    abre('mago', 1, '', '2014', 'shadar_kai')
    ok('  em 2014 o Transe não dá', grupos() == [], grupos())
    for especie in ('githyanki', 'elfo_astral'):
        abre('mago', 1, '', '2024', especie)
        ok(especie + ': uma perícia e uma arma ou ferramenta', [x[2] for x in grupos()] == [1, 1], grupos())
    abre('mago', 2, 'tce14_cantante', '2014')
    escolhe('pm_sub_tce_cantante', 'arma:Rapieira')
    ok('Lâmina Cantante de 2014: uma arma de uma mão', treinado('Rapieira') is True and treinado('Espada longa') is False)
    abre('feiticeiro', 3, 'na_espada')
    r = J("escGrupos(fichaAberta()).find(x=>x.g.id==='pm_sub_na_espada').g.o.map(o=>o[1])")
    ok('Feitiçaria da Espada: uma arma marcial', 'Espada longa' in r and 'Adaga' not in r, r)
    abre('mago', 4, '', '2014', tl=[{'k': 'mestrearmas14', 'n': 'Mestre de Armas'}])
    ok('Mestre de Armas de 2014: quatro armas', [x[2] for x in grupos()] == [4], grupos())

    # ---- manobras de fora do Mestre de Batalha: Adepto Marcial e Técnica Superior (40-ficha/267)
    dados = lambda: J("recursosDaFicha(fichaAberta(),calcula(fichaAberta())).filter(x=>/uperioridade/.test(x.n)).map(x=>[x.id,x.max,x.roll,x.rest])")
    extras = lambda: J("danosExtras(fichaAberta(),calcula(fichaAberta())).map(x=>x.id)")
    ADEPTO = [{'k': 'artista14', 'n': 'Adepto Marcial'}]
    abre('mago', 4, '', '2014', tl=ADEPTO)
    r = [[x[0], x[2]] for x in grupos()]
    escolhe('manobras_talento', 'aparar')
    escolhe('manobras_talento', 'precisao')
    ok('Adepto Marcial: duas manobras e um d6', r == [['manobras_talento', 2]] and F('esc')['manobras_talento'] == ['aparar', 'precisao'] and dados() == [['sup', 1, '1d6', 'curto']], [r, dados()])
    r = J("(()=>{const f=fichaAberta(),C=calcula(f);return reacaoFicha(f,C,null,20,'cortante',{n:15,t:C.ca+1,ca:C.ca,m:0,c:true},'').map(x=>x.n)})()")
    ok('  Aparar, Ataque Preciso e o dado no dano funcionam', 'Aparar' in r and {'preciso', 'manobra'} <= set(extras()), [r, extras()])
    abre('guerreiro', 1, '', '2014', esc={'estG': ['tecnica']})
    ok('Técnica Superior: uma manobra desde o 1º nível, e um d6', [[x[0], x[2]] for x in grupos()] == [['manobras_estilo', 1]] and dados() == [['sup', 1, '1d6', 'curto']], [grupos(), dados()])
    abre('guerreiro', 4, 'phb14_mestre', '2014', esc={'estG': ['tecnica'], 'manobras': ['aparar']}, tl=ADEPTO)
    r = J("escGrupos(fichaAberta()).find(x=>x.g.id==='manobras_talento').g.o.find(o=>o[0]==='aparar')[4].impede(fichaAberta())")
    ok('  no Mestre de Batalha, os d6 ficam à parte e a manobra não repete', dados() == [['sup', 4, '1d8', 'curto'], ['supd6', 2, '1d6', 'curto']] and r != '', [dados(), r])
    abre('guerreiro', 4, '', '2014')
    ok('  sem o talento nem o estilo, nada', dados() == [] and 'manobra' not in extras(), dados())

    # ---- idiomas no assistente de 2014
    idiomas = lambda e: J("(()=>{const f={...novoRascunho(),sis:'2014',especie:'%s',classe:'mago',bg:'acolito'};return [idiomaFixos(f),idiomaQ(f)]})()" % e)
    ok('elfo alto: Élfico, e mais um além dos dois do Acólito', idiomas('elfo_alto') == [['Comum', 'Élfico'], 3], idiomas('elfo_alto'))
    ok('anão: Anão', idiomas('anao_colina') == [['Comum', 'Anão'], 2], idiomas('anao_colina'))
    abre('guerreiro', 3, 'xge_cavaleiro')
    pagina.screenshot(path=os.path.join(RAIZ, 'testes', 'saida', 'proficiencias.png'), full_page=True)
    # ---- outros sistemas
    ok('SW5e não vê estes grupos', J("(()=>{const f={...fichas.t1,mundo:'sw5e',tl:[{k:'musico'}]};return escGrupos(f).filter(x=>x.g.promessa).length})()") == 0)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
