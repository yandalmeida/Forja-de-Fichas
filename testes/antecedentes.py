"""Antecedentes de D&D: talento, perícias à escolha e característica dos de 2014; todos os das duas edições completos no catálogo.
Cria fichas pelo assistente, sem mesa. Uso: python testes/antecedentes.py"""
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
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:600]))


with sync_playwright() as p:
    navegador = p.chromium.launch()
    pagina = navegador.new_page(viewport={'width': 1300, 'height': 900})
    erros = []
    pagina.on('pageerror', lambda e: erros.append(str(e)))
    pagina.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url.split('?')[0] == 'http://forja.test/' else r.abort())
    pagina.goto('http://forja.test/')
    pagina.wait_for_timeout(500)
    E = lambda s: pagina.evaluate('s=>window.__ev(s)', s)
    J = lambda s: json.loads(E('JSON.stringify(' + s + ')') or 'null')

    def cria(bg, sis='2014', **mais):
        """uma ficha nova, como o assistente entrega"""
        E("fechaJanela();rascunho=Object.assign(novoRascunho(),{sis:'%s',packs:Object.keys(NOME_DOS_PACOTES),nome:'Teste',classe:'guerreiro',especie:'humano',bg:'%s',bgSk:[],skC:[],skE:[]},%s);criar()"
          % (sis, bg, json.dumps(mais)))
        pagina.wait_for_timeout(500)

    janela = lambda: pagina.locator('#modalroot').inner_text()
    pericias = lambda: sorted(k for k, v in J('fichaAberta().skills').items() if v)

    # ---- talento do antecedente de 2014: a janela abre só com os dele
    cria('espacial')
    ok('Navegante do Espaço oferece o Robusto', J('escolhaDeTalento.so') == ['robusto14'] and 'Robusto' in janela(), janela()[:300])
    cria('arruinado')
    texto = janela()
    ok('Arruinado: Alerta, Habilidoso ou Robusto, e mais nenhum', all(n in texto for n in ('Alerta', 'Habilidoso', 'Robusto')) and 'Sortudo' not in texto, texto[:400])
    cria('acolito')
    ok('Acólito não abre janela de talento', not janela().strip(), janela()[:200])
    # trocar na ficha pronta: entra o do novo e sai o do antigo
    E("mudaFicha(f=>adicionaTalento(f,'robusto14',{src:'Navegante do Espaço'}));mudaFicha(f=>{f.bg='espacial'});abaDaFicha='perso';desenhaFicha()")
    pagina.select_option('#p-b', 'recompensado')
    pagina.wait_for_timeout(500)
    ok('trocar o antecedente tira o talento do antigo e oferece o do novo', not J("fichaAberta().tl.map(t=>t.k)") and 'Sortudo' in janela(), [J('fichaAberta().tl'), janela()[:200]])

    # ---- perícias à escolha
    cria('erudito', bgSk=['reli'])
    ok('Erudito: História sempre, e a escolhida', pericias() == ['hist', 'reli'], pericias())
    cria('cacador_urbano', bgSk=['enga', 'pers'])
    ok('Caçador de Recompensas: duas das quatro', pericias() == ['enga', 'pers'], pericias())
    E("fechaJanela();rascunho=Object.assign(novoRascunho(),{sis:'2014',packs:Object.keys(NOME_DOS_PACOTES),nome:'T',classe:'guerreiro',especie:'humano',bg:'erudito',step:1});location.hash='#novo';desenhaAssistente()")
    pagina.wait_for_timeout(400)
    fixa = J("periciasDoAntecedente(rascunho)")
    E("act.wbgsk({dataset:{v:'natu'}});act.wbgsk({dataset:{v:'hist'}})")
    ok('no assistente, a fixa não sai', fixa == ['hist'] and J('periciasDoAntecedente(rascunho)') == ['hist', 'natu'], [fixa, J('periciasDoAntecedente(rascunho)')])

    # ---- Costa da Espada: equipamento e ferramentas do livro
    itens = lambda: ' '.join(J('fichaAberta().itens.map(i=>i.n)'))
    cria('vigia'); ok('Vigia: uniforme, chifre, algemas e 10 po', all(x in itens() for x in ('Uniforme', 'Chifre', 'Algemas')) and 'Roupas comuns' not in itens(), itens())
    cria('espiao'); ok('Espião leva o mesmo que o Criminoso', 'capuz' in itens(), itens())
    cria('nobre_aguas', ferB=['alaude']); ok('Nobre de Águas Profundas escolhe instrumento', J("fichaAberta().ferr").get('alaude') and 'Pergaminho de linhagem' in itens(), [J('fichaAberta().ferr'), itens()])
    cria('cacador_urbano', bgSk=['enga', 'pers'], ferB=['dados', 'ladrao']); f = J('fichaAberta().ferr'); ok('Caçador de Recompensas: duas ferramentas, ladrão opcional', f.get('dados') and f.get('ladrao'), f)
    cria('cacador_urbano', bgSk=['enga', 'pers'], ferB=['dados', 'alaude']); ok('sem escolher, não vem ferramenta de ladrão', not J('fichaAberta().ferr').get('ladrao'))

    # ---- a característica aparece na ficha, com o nome em inglês
    cria('acolito')
    E("abaDaFicha='carac';desenhaFicha()")
    pagina.wait_for_timeout(1200)
    tela = pagina.locator('#v-ficha').inner_text()
    ok('Abrigo dos Fiéis na aba Características', 'Abrigo dos Fiéis' in tela and 'Shelter of the Faithful' in tela, tela[-900:])
    cria('soldado', sis='2024')
    ok('em 2024 o talento de origem continua entrando sozinho', J('fichaAberta().tl.map(t=>t.src)') == ['bg'] or 'bg' in J('fichaAberta().tl.map(t=>t.src)'))

    # ---- o catálogo inteiro
    furos = J("""(()=>{const L=[];const sw=x=>String(x.pk||'').startsWith('sw');
      for(const k in PHB_2014.BGS){const b=PHB_2014.BGS[k],x=PROFS.BGX['2014'][k];if(sw(b))continue;
        if(/[^.]\\.\\.([^.]|$)/.test(b.r))L.push(k+': ponto dobrado');if(!b.r)L.push(k+': sem característica');if(!x)L.push(k+': sem equipamento');
        if((b.skQ||b.sk.length)!==2)L.push(k+': não são duas perícias');if(b.sk.some(s=>!NOME_DA_PERICIA[s])||new Set(b.sk).size<b.sk.length)L.push(k+': perícia errada');
        (b.skFixa||[]).forEach(s=>b.sk.includes(s)||L.push(k+': fixa fora da lista'));(b.talentos||[]).forEach(t=>TALENTOS_E_ITENS.T[t]||L.push(k+': talento '+t));
        if(/Dá (o|um) talento/.test(b.r)&&!(b.talentos||[]).length)L.push(k+': promete talento e não dá')}
      for(const k in ANTECEDENTES){const b=ANTECEDENTES[k];if(sw(b)||b.hb)continue;
        if(!TALENTOS_E_ITENS.T[TALENTOS_E_ITENS.BGTAL[k]])L.push(k+' (2024): talento');if(!PROFS.BGX['2024'][k])L.push(k+' (2024): equipamento');if(b.a.length!==3||b.sk.length!==2)L.push(k+' (2024): atributos ou perícias')}
      return L})()""")
    ok('nenhum antecedente pela metade, nas duas edições', not furos, furos)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
