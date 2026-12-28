"""Voo, natação, escalada e visão no escuro que vêm do texto da classe, subclasse, traço, talento ou escolha (40-ficha/229).
Abre o site uma vez, sem mesa. Uso: python testes/movimento_e_visao.py"""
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


BASE = '''window.__M=o=>{exemplo();const f=clone(Object.values(fichas)[0]);
  Object.assign(f,{especie:'humano',bg:'',feats:[],tl:[],magias:[],inv:[],esc:{},dmgX:{},armadura:'',escudo:false,defesa:[],defArm:'',defEsc:'',itens:[],armas:[],equipAuto:[],
    attr:{for:16,des:10,con:10,int:10,sab:10,car:10},sis:'2024'},o);arrumaFicha(f);
  const m=movimentoDe(f);return [m.voo||0,m.nado||0,m.escal||0,visaoNoEscuroDaFicha(f),!!m.paira]};'''

# textos do catálogo que falam de voo, natação, escalada ou visão no escuro e não são permanentes: têm botão, pedem ação ou são de
# uma criatura companheira. Conteúdo novo que caia aqui precisa de botão próprio, ou de um texto que a ficha leia.
COM_BOTAO_OU_DE_CRIATURA = {
    'Ascensão Divina',  # voo dos Golpes Longínquos (testes/novos_arquetipos_paladino)
    'Ritual de Misticismo', 'Trilha Primordial',
    'Armadura Aperfeiçoada', 'Marca Maior da Tempestade',  # botão Voar do Infiltrador; Lufada de Vento pela marca (testes/artifice_2024 e marcas_do_dragao)
    'Forma Selvagem', 'Guia da Lâmina', 'Aspecto do Selvagem', 'Poder do Selvagem', 'Fúria dos Deuses', 'Sintonia Totêmica', 'Performance Animadora',
    'Dádiva Elemental', 'Pavor Superior', 'Companheiro Vestígio', 'Passos da Noite', 'Dispersão', 'Nascido da Tempestade', 'Constelações Cintilantes',
    'Invocar Espírito do Fogo Selvagem', 'Revelação na Carne', 'Asas de Dragão', 'Asas Transcendentais', 'Coroa de Fogo Mágico', 'Exemplar Arcano',
    'Adepto Telecinético', 'Mobilidade Superior', 'Caminhada Fantasmal', 'Caminhada Fantasma', 'Artes Sombrias', 'Asas Abertas', 'Forma Psíquica',
    'Anjo Vingador', 'Herdeiro Nobre', 'Maré Rastejante', 'Laço de Presa e Escama', 'Voo Mítico', 'Elixir Experimental', 'Reanimação Aprimorada',
    'Defensor de Aço', 'Revelação Celestial', 'Voo Dracônico', 'Alma Radiante', 'Voo da Gema', 'Asas Vestigiais', 'Cavalgar o Vento',
    'Investidura do Mestre das Correntes', 'Vínculo Titânico', 'Projeção Espiritual', 'Montaria Fiel', 'Montaria Incansável', 'Técnicas de Ninjútsu', 'Tatuagem Mística',
}
# ainda só texto (docs/frentes/automacao-dnd-pendencias.md): ao automatizar, passe para a lista de cima
AINDA_SO_TEXTO = {
    'Alma Bestial', 'Forma Prodigiosa', 'Enxame Fortalecido', 'Forma Corrompida', 'O Terceiro Olho',
    'Pedra de Transmutação', 'Pedra do Transmutador', 'Passada dos Elementos', 'Espadachim Mítico', 'Adaptação Animal (1º)',
    'Traço Variável', 'Aspecto Dracônico Aprimorado', 'Transformação Bêntica', 'Dádiva da Fuga Nebulosa',
}

with sync_playwright() as p:
    navegador = p.chromium.launch()
    pagina = navegador.new_page()
    erros = []
    pagina.on('pageerror', lambda e: erros.append(str(e)))
    pagina.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('?')[0] == 'http://forja.test/' else r.abort())
    pagina.goto('http://forja.test/')
    pagina.wait_for_timeout(400)
    E = lambda s: pagina.evaluate('s=>window.__ev(s)', s)
    E(BASE)

    def m(classe, nivel, sk='', **mais):
        return pagina.evaluate('o=>window.__M(o)', {'classes': [{'c': classe, 'n': nivel, 'sk': sk, 'sub': ''}], **mais})

    v14 = {'sis': '2014'}
    veste = lambda qual: {'defesa': [{'id': 'a', 't': 'armadura', 'k': qual, 'n': qual, 'bonus': 0}], 'defArm': 'a'}
    # ---- subclasses: (nome, ficha, [voo, natação, escalada, visão])
    casos = [
        ('Ladrão escala', m('ladino', 3, 'ladrao'), [0, 0, 9, 0]),
        ('Ladrão de 2014 também', m('ladino', 3, 'ladrao', **v14), [0, 0, 9, 0]),
        ('antes do 3º nível, não', m('ladino', 2, 'ladrao'), [0, 0, 0, 0]),
        ('Círculo do Mar nada no 6º', m('druida', 6, 'mar'), [0, 9, 0, 0]),
        ('Domínio da Tempestade de 2014 voa no 17º', m('clerigo', 17, 'phb14_tempestade', **v14), [9, 0, 0, 0]),
        ('Alma do Vento voa 18 m', m('feiticeiro', 18, 'xge_tempestade'), [18, 0, 0, 0]),
        ('Dádiva do Mar nada 12 m', m('bruxo', 3, 'tce_insondavel'), [0, 12, 0, 0]),
        ('Vigia Sombrio enxerga no escuro', m('patrulheiro', 3, 'sombrio'), [0, 0, 0, 18]),
        ('elfo Vigia Sombrio soma 18 m', m('patrulheiro', 3, 'sombrio', especie='elfo'), [0, 0, 0, 36]),
        ('Perseguidor de Xanathar soma 9 m', m('patrulheiro', 3, 'xge14_perseguidor', especie='elfo', **v14), [0, 0, 0, 27]),
        ('Feitiçaria das Sombras: 36 m', m('feiticeiro', 3, 'xge_sombras'), [0, 0, 0, 36]),
        ('Domínio do Crepúsculo: 90 m', m('clerigo', 3, 'tce_crepusculo'), [0, 0, 0, 90]),
        ('Guerreiro da Sombra: 18 m', m('monge', 3, 'sombra'), [0, 0, 0, 18]),
        # ---- o defensor é outra criatura: a visão dele não passa para o artífice
        ('Ferreiro de Batalha não ganha a visão do defensor', m('artifice', 3, 'tce_ferreiro'), [0, 0, 0, 0]),
        # ---- escolhas
        ('Coruja', m('barbaro', 6, 'coracao', esc={'totem24': ['urso', 'coruja']}), [0, 0, 0, 18]),
        ('Pantera, com o movimento rápido do bárbaro', m('barbaro', 6, 'coracao', esc={'totem24': ['urso', 'pantera']}), [0, 0, 12, 0]),
        ('Salmão', m('barbaro', 6, 'coracao', esc={'totem24': ['urso', 'salmao']}), [0, 12, 0, 0]),
        ('Falcão só em fúria', m('barbaro', 14, 'coracao', esc={'totem24': ['urso', 'coruja', 'falcao']}), [0, 0, 0, 18]),
        ('Falcão em fúria voa', m('barbaro', 14, 'coracao', esc={'totem24': ['urso', 'coruja', 'falcao']}, dmgX={'furia': True}), [12, 0, 0, 18]),
        ('Falcão de armadura não voa', m('barbaro', 14, 'coracao', esc={'totem24': ['urso', 'coruja', 'falcao']}, dmgX={'furia': True}, **veste('couro')), [0, 0, 0, 18]),
        ('mutagênico conhecido, mas não tomado', m('cacador', 3, 'bh_mutante', esc={'mutagenicos': ['noturna', 'eterM']}), [0, 0, 0, 0]),
        ('Visão Noturna tomada', m('cacador', 3, 'bh_mutante', mutagenicos=['noturna']), [0, 0, 0, 18]),
        # ---- "igual ao deslocamento" é o da ficha, não o da espécie
        ('patrulheiro 6 escala e nada 12 m', m('patrulheiro', 6), [0, 12, 12, 0]),
        ('tabaxi monge 10 escala no deslocamento dele', m('monge', 10, especie='tabaxi'), [0, 0, 15, 18]),
        ('talento Atleta', m('guerreiro', 4, tl=[{'k': 'atleta'}]), [0, 0, 9, 0]),
        # ---- espécies
        ('meio-elfo aquático nada 9 m', m('guerreiro', 1, especie='meio_elfo_aquatico', **v14), [0, 9, 0, 18]),
        ('aarakocra de 2014 voa 15 m', m('guerreiro', 1, especie='aarakocra', **v14), [15, 0, 0, 0]),
        ('de cota de malha, não voa', m('guerreiro', 1, especie='aarakocra', **veste('malha'), **v14), [0, 0, 0, 0]),
    ]
    for nome, veio, certo in casos:
        ok(nome, veio[:4] == certo, [veio, certo])
    veio = m('druida', 10, 'estrelas', estrela='dragao')
    ok('Forma Estrelada do Dragão no 10º: voa 6 m, pairando', veio[0] == 6 and veio[4], veio)
    ok('tirar a característica da ficha tira o movimento', m('ladino', 3, 'ladrao', fe={'c:ladino:3:Trabalho de Andar Superior': {'off': 1}})[2] == 0)
    ok('característica criada à mão também vale', m('guerreiro', 1, feats=[{'n': 'Pés de Lagartixa', 't': 'Escalada de 6 m.', 'g': ''}])[2] == 6)

    # ---- o catálogo inteiro: tudo o que promete movimento ou visão é lido, tem botão, ou está na lista do que falta
    soltos = json.loads(E("""(()=>{const fala=/\\b(voo|natação|escalada)\\b|visão no escuro/i,soltos=new Set();
      const ve=(nome,texto)=>{texto=String(texto||'');if(fala.test(texto)&&!movimentoNoTexto(texto).length&&!visaoNoTexto(texto).length)soltos.add(nome)};
      const doSw=x=>String((x||{}).pk||'').startsWith('sw');
      for(const R of [REGRAS,PHB_2014]){for(const c in R.FEAT)if(!c.startsWith('sw_'))R.FEAT[c].forEach(f=>ve(f[1],f[2]));
        for(const c in R.SUB)if(!c.startsWith('sw_'))for(const k in R.SUB[c])if(!doSw(R.SUB[c][k]))R.SUB[c][k].f.forEach(f=>ve(f[1],f[2]))}
      for(const k in TRACOS)if(!doSw(PHB_2014.RACAS[k]))(TRACOS[k].tr||[]).forEach(t=>ve(t[0],t[1]));
      for(const k in TALENTOS_E_ITENS.T)if(!doSw(TALENTOS_E_ITENS.T[k]))ve(TALENTOS_E_ITENS.T[k].n,TALENTOS_E_ITENS.T[k].r);
      ESC.G.filter(g=>!g.sw).forEach(g=>g.o.forEach(o=>ve(o[1],o[3])));Object.values(INV).forEach(x=>ve(x.n,x.r));return JSON.stringify([...soltos])})()"""))
    novos = sorted(set(soltos) - COM_BOTAO_OU_DE_CRIATURA - AINDA_SO_TEXTO)
    ok('nenhum texto do catálogo promete movimento ou visão que a ficha ignora', not novos, novos)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
