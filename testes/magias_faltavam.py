"""Magias de 1º a 9º círculo que faltavam (frente automacao-dnd, levantamento seção 3): tabelas de efeito, dano repetido,
"Usar de novo", Palavra de Poder: Dor e Transferência de Vida, sem mesa. Uso: python testes/magias_faltavam.py
(a mesa simulada fica em testes/magias_mesa.py, no fim)"""
import os, sys, json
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
    E("exemplo();abreFicha(Object.keys(fichas)[0])"); W(600)
    J = lambda s: json.loads(E(s))

    # ---- dano de quem falha na salvaguarda repetida
    r = J("""JSON.stringify([danoRepetidoDaMagia('Assassino Fantasmagórico',4,false),danoRepetidoDaMagia('assassino fantasmagórico',6,false),
      danoRepetidoDaMagia('imolação',7,false),danoRepetidoDaMagia('esquecimento',9,false),danoRepetidoDaMagia('esquecimento',9,true),danoRepetidoDaMagia('bola de fogo',3)])""")
    ok('Assassino Fantasmagórico: 4d10 psíquico, +1d10 por círculo acima', r[0] == {'e': '4d10', 'tp': 'psíquico'} and r[1]['e'] == '6d10', r)
    ok('Imolação: 4d6 de fogo, não sobe com o círculo', r[2] == {'e': '4d6', 'tp': 'fogo'}, r)
    ok('Esquecimento: 5d10 em 2024, 4d10 em 2014', r[3]['e'] == '5d10' and r[4]['e'] == '4d10', r)
    ok('magia sem dano repetido: nada', r[5] is None, r)

    # ---- efeito de cada magia (com uma mesa de mentira só para as regras de efeito valerem)
    def efeito(nome, sis='2024', tpE=None, kind=''):
        return J("""(()=>{const antes=SESSAO;SESSAO={id:'x',mestre:'gm',souMestre:false};try{
          const f={...fichaAberta(),sis:'%s'};const d={n:%s,dur:'1 minuto',conc:1,kind:'%s'%s};
          const ef=efeitoMagia(f,d,{nome:d.n});const m=efeitoMolde(ef,d,{nome:d.n},{dc:15,md:3},d.kind);return JSON.stringify([ef||null,m||null])}
          finally{SESSAO=antes}})()""" % (sis, json.dumps(nome), kind, (",tpE:" + json.dumps(tpE)) if tpE else ''))
    ef, m = efeito('Braços de Hadar', kind='FOR')
    ok('Braços de Hadar: quem falha fica sem reações até o próprio turno', m and m.get('sr') == 1 and m.get('anc') == 'alvo' and m.get('q') == 'ini', m)
    ef, m = efeito('Toque Chocante', kind='ATQ')
    ok('Toque Chocante: o "sem reações" agora chega ao token (antes se perdia no molde)', m and m.get('sr') == 1, m)
    ef, m = efeito('Comando', tpE='Parar', kind='SAB')
    ok('Comando (Parar): deslocamento 0 chega ao token', m and m.get('vel0') == 1, m)
    ef, m = efeito('Estática Sináptica', kind='INT')
    ok('Estática Sináptica: −1d6 em ataques e testes, repete INT', m and m.get('da') == '-1d6' and m.get('dk') == '-1d6' and (m.get('rep') or {}).get('at') == 'int', m)
    ef, m = efeito('Assassino Fantasmagórico', kind='SAB')
    ok('Assassino Fantasmagórico (2024): desvantagem e repete SAB', m and m.get('aa') == -1 and (m.get('rep') or {}).get('at') == 'sab' and not ef.get('cond'), (ef, m))
    ef, m = efeito('Assassino Fantasmagórico', sis='2014', kind='SAB')
    ok('Assassino Fantasmagórico (2014): amedrontado, sem desvantagem', ef and ef.get('cond') == ['amedrontado'] and not m.get('aa'), (ef, m))
    ef, m = efeito('Esfera Vitriólica', kind='DES')
    ok('Esfera Vitriólica: 5d4 de ácido no fim do próximo turno do alvo', m and (m.get('per') or {}).get('e') == '5d4' and m.get('anc') == 'alvo', m)
    ef, m = efeito('Palavra de Poder: Dor')
    ok('Palavra de Poder: Dor: confere os PV e repete CON', m and m.get('pp') == 'dor' and (m.get('rep') or {}).get('at') == 'con' and ef.get('quando') == 'sempre', (ef, m))
    ef, m = efeito('Despistar')
    ok('Despistar: invisível só em quem conjurou e acaba ao atacar', ef and ef.get('cond') == ['invisivel'] and ef.get('eu') == 2 and m.get('atk') == 2, (ef, m))
    ef, m = efeito('Vinha Agarradora', kind='ATQ')
    ok('Vinha Agarradora: agarra quem for acertado', ef and ef.get('cond') == ['agarrado'] and ef.get('quando') == 'acerto', ef)
    ef, m = efeito('Vinha Agarradora', sis='2014', kind='ATQ')
    ok('Vinha Agarradora: a regra de 2014 é outra e fica de fora', not (ef or {}).get('cond'), ef)
    ef, m = efeito('Debilitar Mente', sis='2014', kind='INT')
    ok('Debilitar Mente: dura 30 dias e explica a regra de 2014', m and m.get('n') == 432000 and 'Carisma' in (m.get('nt') or ''), m)

    # ---- "Usar de novo"
    r = J("""(()=>{const f=fichaAberta();const v=[];for(const n of ['Espada Arcana','Lâmina do Desastre','Vinha Agarradora','Lâmina Sombria']){
      f.magias=[{nome:n,nv:7}];f.conc=n;const x=magiaDeNovoDe(f);v.push(x&&x.acao)}f.conc='';return JSON.stringify(v)})()""")
    ok('Espada Arcana, Lâmina do Desastre e Vinha Agarradora repetem com ação bônus; Lâmina Sombria com a ação', r == ['bo', 'bo', 'bo', 'ac'], r)

    # ---- Palavra de Poder: Dor
    r = J("""JSON.stringify([palavraDePoderQueFaltava('dor',{id:'z',dados:{}},'Dor',{aa:-1},150),palavraDePoderQueFaltava('dor',{id:'z',dados:{}},'Dor',{aa:-1},80),
      palavraDePoderQueFaltava('atordoar',{id:'z',dados:{}},'x',{},10)===undefined])""")
    ok('Palavra de Poder: Dor: nada acima de 100 PV; abaixo, o efeito', r[0] is None and r[1] == {'c': [], 'M': {'aa': -1}} and r[2], r)

    # ---- Transferência de Vida e Palavra de Poder: Curar fora da mesa: mostram a conta e encerram o fluxo
    r = J("""(()=>{const f=fichaAberta();let mostrou=null;const o=mostraRolagem;mostraRolagem=x=>{mostrou=x};try{
      const a=resolveMagiaQueFaltava({ficha:f,lv:3,magia:{nome:'Transferência de Vida'},d:{n:'Transferência de Vida'},dm:'4d8',lab:'Transferência de Vida',aviso:''});
      const t=mostrou;const b=resolveMagiaQueFaltava({ficha:f,lv:3,magia:{nome:'Bola de Fogo'},d:{n:'Bola de Fogo'},dm:'8d6',lab:'x'});
      return JSON.stringify([a,t&&t.total,t&&t.det,b])}finally{mostraRolagem=o}})()""")
    ok('Transferência de Vida: o alvo recupera o dobro do dano que você sofre', r[0] is True and isinstance(r[1], int) and r[1] % 2 == 0 and 4 <= r[1] // 2 <= 32, r)
    ok('outras magias seguem o fluxo de sempre', r[3] is False, r)

    ok('sem erros na página', not erros, erros)
    b.close()
print(f'\n{F[0]} ok, {F[1]} falhas'); sys.exit(1 if F[1] else 0)
