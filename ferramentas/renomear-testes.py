"""Parte de renomear.js que cuida dos testes: troca os nomes no código JavaScript que os testes em Python mandam para a página.
Só mexe dentro de textos. Um texto que é JavaScript inteiro passa pela mesma análise de escopo do site; um pedaço (f-string, por
exemplo) tem trocados os nomes que não se confundem com palavras, e os outros aparecem na lista "confira". Uso interno."""
import io, json, os, re, subprocess, sys, tokenize

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAPA = json.load(open(sys.argv[1], encoding='utf8'))
NODE = r'''
const { renomearCodigo } = require(process.argv[1]);
const { mapa, textos } = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const formas = [t => [t, x => x], t => ['(' + t + ')', x => x.slice(1, -1)], t => ['async()=>{' + t + '}', x => x.slice(10, -1)]];
console.log(JSON.stringify(textos.map(t => {
  for (const forma of formas) {
    const [codigo, desfaz] = forma(t);
    try { return desfaz(renomearCodigo(codigo, mapa).novo); } catch (e) {}
  }
  return null;
})));'''
parece_codigo = lambda n: len(n) > 1 and re.search(r'[a-z][A-Z]|^[A-Z][A-Z0-9_]+$|_', n)
NOME_DE_TELA = re.compile(r'''(data-[a-z]+=\\?["']?|\bid=\\?["']|(?<![&\w])#)$''')  # nome de botão ou de elemento: [data-a=x], #x
usa = re.compile(r'(?<![\w$])(' + '|'.join(re.escape(n) for n in sorted(MAPA, key=len, reverse=True)) + r')(?![\w$])')


# um texto só com uma palavra ('base'), sem nada de código, costuma ser rótulo ou chave: não é tratado como JavaScript
def tem_cara_de_js(t):
    if re.match(r'\s*[#.]|\s*\w*\[(data|href|aria|role|type|name|id|class)\b', t):  # seletor de CSS
        return False
    if re.fullmatch(r'\s*[\w$]+(\.[\w$]+)+\s*', t):  # uma.propriedade
        return t.strip().split('.')[0] in MAPA
    return bool(re.search(r'[(=\[;]|\w\.\w', t))


def troca_pedaco(texto):
    """pedaço que não é JavaScript inteiro: troca o que com certeza é código; devolve (texto novo, nomes duvidosos)"""
    duvida = set()

    def um(m):
        nome, antes, depois = m[1], texto[:m.start()], texto[m.end():]
        if NOME_DE_TELA.search(antes):
            return nome
        if re.search(r'(?<!\.\.)(?<!window)\.$', antes) or re.search(r'[-#\["\']$', antes) and not re.search(r'[=(,]["\']$', antes) and nome != nome.upper():
            return nome
        chamada_ou_troca = re.match(r'\(|\s*=(?!=)|\.\w|\[|[;,)]', depois) and (not antes or antes[-1] in ';{}(,!=&|>?: +[.')
        if parece_codigo(nome) or chamada_ou_troca and tem_cara_de_js(texto):
            return MAPA[nome]
        duvida.add(nome)
        return nome

    return usa.sub(um, texto), sorted(duvida)


def pedacos(fonte):
    """os textos do arquivo: (linha, coluna, linha final, coluna final, texto cru)"""
    for t in tokenize.generate_tokens(io.StringIO(fonte).readline):
        if t.type == tokenize.STRING:
            yield t.start, t.end, t.string, False
        elif t.type == getattr(tokenize, 'FSTRING_MIDDLE', -1):
            yield t.start, t.end, t.string, True


def separa(texto):
    m = re.match(r'([a-zA-Z]*)("""|\'\'\'|"|\')', texto)
    return m.group(0), texto[m.end():-len(m.group(2))], m.group(2)


total = 0
for nome in sorted(os.listdir(os.path.join(RAIZ, 'testes'))) + ['../ferramentas/compara-telas.py']:
    caminho = os.path.join(RAIZ, 'testes', nome)
    if not nome.endswith('.py') or nome == 'pdfs.py':  # pdfs.py fabrica folhas em PDF: as siglas dele são campos da folha
        continue
    fonte = open(caminho, encoding='utf8').read()
    linhas = fonte.split('\n')
    inicio = [0]
    for l in linhas:
        inicio.append(inicio[-1] + len(l) + 1)
    achados = []
    for a, b, bruto, solto in pedacos(fonte):
        i, f = inicio[a[0] - 1] + a[1], inicio[b[0] - 1] + b[1]
        antes, miolo, depois = ('', fonte[i:f], '') if solto else separa(bruto)
        if usa.search(miolo):
            achados.append((i + len(antes), f - len(depois), miolo, solto, a[0]))
    if not achados:
        continue
    r = subprocess.run(['node', '-e', NODE, os.path.join(RAIZ, 'ferramentas/renomear.js')], capture_output=True, text=True,
                       input=json.dumps({'mapa': MAPA, 'textos': ['\0' if s or not tem_cara_de_js(m) else m.replace("\\'", "'").replace('\\"', '"') if '\\\\' not in m and '\\n' not in m else m
                                                                  for _, _, m, s, _ in achados]}))
    novos = json.loads(r.stdout)
    for (i, f, miolo, solto, linha), novo in reversed(list(zip(achados, novos))):
        escapado = not solto and ("\\'" in miolo or '\\"' in miolo)
        if novo is None or escapado:
            novo, duvida = troca_pedaco(miolo)
            if duvida and tem_cara_de_js(miolo):
                print(f'  confira testes/{nome}:{linha}: {", ".join(duvida)} em {miolo[:150]!r}')
        # código guardado em textos dentro do código (listas de roteiros): os nomes que não se confundem com palavras
        novo = usa.sub(lambda m: MAPA[m[1]] if not NOME_DE_TELA.search(novo[:m.start()]) and parece_codigo(m[1]) and tem_cara_de_js(novo) and not re.search(r'(?<!\.\.)(?<!window)\.$', novo[:m.start()]) else m[1], novo)
        if novo != miolo:
            fonte = fonte[:i] + novo + fonte[f:]
            total += 1
    open(caminho, 'w', encoding='utf8').write(fonte)
if sys.argv[2:]:  # nomes que os módulos exportam: modulo.nome também muda
    propriedade = re.compile(r'(?<=[\w)]\.)(?<!Math\.)(' + '|'.join(map(re.escape, sys.argv[2:])) + r')(?![\w$])')
    for nome in sorted(os.listdir(os.path.join(RAIZ, 'testes'))):
        if nome.endswith('.py') and nome != 'pdfs.py':
            caminho = os.path.join(RAIZ, 'testes', nome)
            fonte = open(caminho, encoding='utf8').read()
            novo = propriedade.sub(lambda m: MAPA[m[1]], fonte)
            if novo != fonte:
                open(caminho, 'w', encoding='utf8').write(novo)
print(total, 'textos trocados nos testes')
