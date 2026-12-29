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

    po = lambda: J('fichaAberta().moedas.po')
    cria('artesao_cla', ferB=['ferreiro']); ok('Artesão de Clã: 5 po e a gema de 10 (não 15 mais a gema)', 'Gema' in itens() and J("PROFS.bgx('2014','artesao_cla').po") == 5, itens())

    # ---- Saltmarsh, Acquisitions, Strixhaven e Ravnica: equipamento do livro
    sem = J("['avt:pescador,fuzileiro,armador,contrabandista','aci:filho_famoso,mercador_falido,apostador,litigante,estagiario','scc:lorehold,prismari,quandrix,silverquill,witherbloom','ggr:azorius,boros,dimir,golgari,gruul,izzet,orzhov,rakdos,selesnya,simic'].flatMap(l=>l.split(':')[1].split(',')).filter(k=>!window.CONT.EQ14[k])")
    ok('os 24 antecedentes dos quatro livros têm equipamento', not sem, sem)
    cria('fuzileiro'); ok('Fuzileiro: adaga, bandeira e roupas de viajante', all(x in itens() for x in ('Adaga de um companheiro', 'Bandeira', 'viajante')), itens())
    cria('antropologo'); ok('Antropólogo: diário e bugiganga', 'Diário' in itens() and 'Bugiganga' in itens() and 'Roupas comuns' not in itens(), itens())
    cria('arqueologo', ferB=['navegador']); ok('Arqueólogo escolhe cartógrafo ou navegador e leva as coisas de escavar', J('fichaAberta().ferr').get('navegador') and not J('fichaAberta().ferr').get('cartografo') and all(x in itens() for x in ('furta-fogo', 'Picareta', 'Pá', 'mapa', 'Barraca')), [itens(), J('fichaAberta().ferr')])
    cria('lorehold'); ok('Lorehold: uniforme, martelo, lanterna e livro', all(x in itens() for x in ('Uniforme escolar', 'Martelo', 'Lanterna coberta', 'Livro de história')), itens())
    cria('prismari', ferB=['alaude']); ok('Prismari aceita instrumento', J('fichaAberta().ferr').get('alaude'), J('fichaAberta().ferr'))
    cria('prismari', ferB=['ferreiro']); ok('ou ferramenta de artesão', J('fichaAberta().ferr').get('ferreiro'), J('fichaAberta().ferr'))
    cria('selesnya', ferB=['ferreiro']); ok('Selesnya também escolhe entre as duas, e leva kit de curandeiro', J('fichaAberta().ferr').get('ferreiro') and 'Kit de curandeiro' in itens(), itens())
    ok('Orzhov começa com 10 po (1 peça de platina)', J("PROFS.bgx('2014','orzhov').po") == 10)
    # o Agente Dimir leva também o pacote da guilda em que está infiltrado
    cria('dimir', bgGuilda='rakdos', eqModo='ouro')
    comRakdos, texto = po(), itens()
    ok('Dimir infiltrado em Rakdos: os dois pacotes', all(x in texto for x in ('guilda Dimir', 'Faca pequena', 'guilda Rakdos', 'espinhos', 'Instrumento musical')), texto)
    cria('dimir', bgGuilda='boros', eqModo='ouro')
    ok('e o dinheiro é o da outra guilda (Rakdos 10, Boros 2)', comRakdos - po() == 8 and 'estandarte Boros' in itens(), [comRakdos, po()])
    cria('dimir', bgGuilda='golgari'); ok('o kit de venenos vem como item, sem dar proficiência', 'venen' in itens().lower() and not J('fichaAberta().ferr').get('venenos'), [itens(), J('fichaAberta().ferr')])
    cria('golgari'); ok('Golgari leva o kit de venenos', 'venen' in itens().lower() and J('fichaAberta().ferr').get('venenos'), itens())
    cria('genio', sis='2024'); ok('e o Tocado por Gênio (2024), as ferramentas de vidreiro', 'vidreiro' in itens(), itens())
    cria('fuzileiro'); ok('veículo continua só proficiência', 'Veículos' not in itens() and J('fichaAberta().ferr').get('vaquatico'), itens())
    E("fechaJanela();rascunho=Object.assign(novoRascunho(),{sis:'2014',packs:Object.keys(NOME_DOS_PACOTES),nome:'T',classe:'mago',especie:'humano',bg:'dimir'});document.body.insertAdjacentHTML('beforeend','<div id=\"tstg\">'+antecedenteEquipamentoHTML(rascunho)+'</div>')")
    ok('no assistente, dá para escolher a guilda', pagina.locator('#tstg [data-k=bgGuilda]').count() == 9 and 'infiltrado' in pagina.locator('#tstg').inner_text())
    E("document.getElementById('tstg').remove()")

    # ---- magias da guilda e da faculdade na lista do conjurador
    ruins = J("Object.entries(window.CONT.MAG14).flatMap(([k,t])=>t.split('; ').flatMap(c=>c.slice(2).split(', ').filter(n=>{const m=MAGIAS_DND.porNome[n.toLowerCase()];return !m||m.nv!==+c[0]}).map(n=>k+': '+n)))")
    ok('todas as magias das 15 tabelas existem, no círculo certo', not ruins and J('Object.keys(window.CONT.MAG14).length') == 15, ruins)
    lista = lambda classe: E("(()=>{catalogoMagia({l:'%s'});const t=document.getElementById('cmres').textContent;fechaJanela();return t})()" % classe)
    cria('boros', classe='mago')
    ok('mago Boros vê Raio Guiador e Heroísmo na lista de mago', all(x in lista('mago') for x in ('Raio Guiador', 'Heroísmo')), lista('mago')[:200])
    ok('e um pergaminho delas é legível', J("naListaDaFicha(fichaAberta(),MAGIAS_DND.porNome['raio guiador'])"))
    cria('boros', classe='guerreiro')
    ok('quem não conjura não ganha nada', not J("naListaDaFicha(fichaAberta(),MAGIAS_DND.porNome['raio guiador'])"))
    cria('sabio', classe='mago')
    ok('outro antecedente não muda a lista', 'Raio Guiador' not in lista('mago'))
    ok('a característica diz quais são as magias', '1º círculo: Raio Guiador, Heroísmo' in J("PHB_2014.BGS.boros.r"), J("PHB_2014.BGS.boros.r"))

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
    ferramentas = J("Object.entries(PROFS.BGX['2024']).filter(([k,e])=>(e.fixo||[]).length+(e.esc?e.esc.q:0)!==1).map(([k])=>k)")
    ok('em 2024, cada antecedente dá uma ferramenta', not ferramentas, ferramentas)
    ok('nenhum erro na página', not erros, erros[:3])
    navegador.close()

print(f'\n{conta[0]} ok, {conta[1]} falhas')
sys.exit(1 if conta[1] else 0)
