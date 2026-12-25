"""Roda os testes de navegador, vários ao mesmo tempo, e divide o trabalho entre as máquinas do GitHub.

Uso: python testes/roda.py                    todos, nesta máquina
     python testes/roda.py mesa combate       só estes
     python testes/roda.py --maquina 2/4      a segunda de quatro partes (é o que o GitHub usa)
     python testes/roda.py --mostra 4         só mostra a divisão, sem rodar
     python testes/roda.py --aprende          copia para testes/tempos.json os tempos da última execução verde do main (precisa do gh)
     --juntos 4                               quantos ao mesmo tempo (padrão: um por processador; o GitHub usa mais, porque eles quase só esperam)

Um teste comprido pode ser dividido: a linha "    # @parte 2" diz a que parte pertence o que vem depois dela, até a próxima marca (partes
podem se repetir). Cada parte roda sozinha, com o preparo (o que vem antes da primeira marca) e as funções de apoio do arquivo, e aparece
como mesa#2. Só corte onde o bloco não depende do anterior. Direto (python testes/mesa.py), o arquivo roda inteiro.

Teste novo não precisa ser registrado: todo testes/*.py entra sozinho. A divisão usa testes/tempos.json (segundos de cada teste);
de um teste que não está lá, a duração é estimada pelas esperas escritas nele."""
import argparse, ast, json, os, re, subprocess, sys, threading, time

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
SAIDA = os.path.join(AQUI, 'saida')
LIMITE = 900  # segundos: um teste travado não pode segurar a máquina inteira

# não são testes: geram arquivos ou ajudam os outros. Nome terminado em _apoio também fica de fora
AUXILIARES = {'roda', 'pdfs'}
# montam a pasta publico/ (construir.js): nunca dois ao mesmo tempo
MONTAM_PUBLICO = {'abertura', 'construcao'}


def le(nome):
    with open(os.path.join(AQUI, nome + '.py'), encoding='utf8') as arquivo:
        return arquivo.read()


def marcas(texto):
    """[(linha, parte), ...] das marcas "# @parte N"."""
    achadas = ((i, re.fullmatch(r'\s+# @parte (\d+)', linha)) for i, linha in enumerate(texto.split('\n'), 1))
    return [(i, int(m[1])) for i, m in achadas if m]


def em_partes(nome):
    """['mesa#1', 'mesa#2', ...], ou o próprio nome quando o teste não tem marcas."""
    partes = sorted({parte for _, parte in marcas(le(nome))})
    return [f'{nome}#{parte}' for parte in partes] or [nome]


def eh_apoio(comando):
    """Função, import ou valor fixo: pode rodar em qualquer parte sem mexer na página."""
    if isinstance(comando, (ast.FunctionDef, ast.Import, ast.ImportFrom)):
        return True
    if not isinstance(comando, ast.Assign) or not all(isinstance(alvo, ast.Name) for alvo in comando.targets):
        return False
    if isinstance(comando.value, ast.Lambda):
        return True
    fixo = isinstance(comando.value, (ast.Constant, ast.JoinedStr, ast.Dict, ast.List, ast.Tuple))
    return fixo and not any(isinstance(pedaco, (ast.Call, ast.Name)) for pedaco in ast.walk(comando.value))


def roda_parte(nome, parte):
    """Executa neste processo só uma parte do teste. As linhas dos erros continuam as do arquivo."""
    texto, caminho = le(nome), os.path.join(AQUI, nome + '.py')
    cortes, arvore = marcas(texto), ast.parse(texto)
    bloco = next(comando for comando in arvore.body if isinstance(comando, ast.With))

    def fica(comando):
        antes = [p for linha, p in cortes if linha < comando.lineno]
        return not antes or antes[-1] == parte or eh_apoio(comando)

    ultimo = bloco.body[-1]  # fecha o navegador: entra em todas
    bloco.body = [comando for comando in bloco.body if comando is ultimo or fica(comando)]
    os.environ['PARTE'] = str(parte)
    exec(compile(arvore, caminho, 'exec'), {'__name__': '__main__', '__file__': caminho})


def todos():
    nomes = sorted(f[:-3] for f in os.listdir(AQUI) if f.endswith('.py'))
    return [n for n in nomes if n not in AUXILIARES and not n.endswith('_apoio')]


def tempos():
    with open(os.path.join(AQUI, 'tempos.json'), encoding='utf8') as arquivo:
        return json.load(arquivo)


def estima(nome):
    """Duração provável de um teste sem tempo medido: as esperas fixas somadas, mais uma folga."""
    arquivo, _, parte = nome.partition('#')
    esperas = sum(int(ms) for ms in re.findall(r'(?:wait_for_timeout|\bW)\((\d+)\)', le(arquivo)))
    segundos = 3 + 1.5 * esperas / 1000
    return round(segundos / len(em_partes(arquivo)) if parte else segundos)


def aprende():
    """Grava os tempos da última execução verde do main. Teste que saiu do repositório sai daqui também."""
    def gh(caminho, *resto):
        return subprocess.run(['gh', 'api', 'repos/{owner}/{repo}/actions/' + caminho, *resto], check=True, capture_output=True, cwd=RAIZ).stdout.decode('utf8')

    execucao = gh('runs?branch=main&status=success&per_page=1', '--jq', '.workflow_runs[0].id').strip()
    maquinas = gh(f'runs/{execucao}/jobs', '--jq', '.jobs[]|select(.name|startswith("testes"))|.id').split()
    medidos = {}
    for maquina in maquinas:
        for achado in re.findall(r'^\S+ (\{".*\})\s*$', gh(f'jobs/{maquina}/logs'), re.M):
            medidos.update(json.loads(achado))
    existem = {parte for nome in todos() for parte in em_partes(nome)}
    novos = {nome: s for nome, s in {**tempos(), **medidos}.items() if nome in existem}
    with open(os.path.join(AQUI, 'tempos.json'), 'w', encoding='utf8') as arquivo:
        arquivo.write(json.dumps(dict(sorted(novos.items(), key=lambda x: (-x[1], x[0]))), indent=1, ensure_ascii=False) + '\n')
    print(f'{len(medidos)} tempos da execução {execucao}; sem tempo ainda: ' + (', '.join(sorted(existem - set(novos))) or 'nenhum'))


def divide(nomes, partes, duracao):
    """Do mais demorado ao mais rápido, cada teste vai para a máquina com menos trabalho."""
    maquinas = [[] for _ in range(partes)]
    for nome in sorted(nomes, key=lambda n: (-duracao(n), n)):
        # os que montam publico/ ficam todos na primeira máquina, onde um espera o outro
        destino = maquinas[0] if nome in MONTAM_PUBLICO else min(maquinas, key=lambda m: sum(map(duracao, m)))
        destino.append(nome)
    return maquinas


def executa(nome):
    comeco = time.time()
    arquivo, _, parte = nome.partition('#')
    comando = [os.path.join(AQUI, 'roda.py'), '--parte', nome] if parte else [os.path.join(AQUI, arquivo + '.py')]
    try:
        r = subprocess.run(
            [sys.executable, *comando],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=LIMITE, cwd=RAIZ,
        )
        texto, codigo = r.stdout.decode('utf8', 'replace'), r.returncode
    except subprocess.TimeoutExpired as demorou:
        texto, codigo = (demorou.stdout or b'').decode('utf8', 'replace') + f'\npassou de {LIMITE} s\n', 1
    return codigo == 0, texto, time.time() - comeco


def roda(nomes, juntos):
    """Devolve ({nome: segundos}, [os que falharam]). Os mais demorados começam primeiro."""
    fila, trava, publico = list(nomes), threading.Lock(), threading.Lock()
    segundos, falhas = {}, []

    def trabalhador():
        while True:
            with trava:
                if not fila:
                    return
                nome = fila.pop(0)
            if nome in MONTAM_PUBLICO:
                with publico:
                    passou, texto, durou = executa(nome)
            else:
                passou, texto, durou = executa(nome)
            with trava:
                segundos[nome] = round(durou)
                if not passou:
                    falhas.append(nome)
                print(f"::group::{'ok' if passou else 'FALHOU'} {nome} ({durou:.0f} s)\n{texto}\n::endgroup::", flush=True)

    linhas = [threading.Thread(target=trabalhador) for _ in range(juntos)]
    for linha in linhas:
        linha.start()
    for linha in linhas:
        linha.join()
    return segundos, falhas


def principal():
    opcoes = argparse.ArgumentParser(description='Roda os testes de navegador')
    opcoes.add_argument('nomes', nargs='*')
    opcoes.add_argument('--maquina', default='1/1')
    opcoes.add_argument('--juntos', type=int, default=os.cpu_count() or 2)
    opcoes.add_argument('--mostra', type=int)
    opcoes.add_argument('--aprende', action='store_true')
    opcoes.add_argument('--parte', help=argparse.SUPPRESS)
    escolha = opcoes.parse_args()
    if escolha.parte:
        arquivo, _, parte = escolha.parte.partition('#')
        return roda_parte(arquivo, int(parte))
    if escolha.aprende:
        return aprende()

    conhecidos = tempos()
    duracao = lambda nome: conhecidos[nome] if nome in conhecidos else estima(nome)
    pedidos = [n.removesuffix('.py') for n in escolha.nomes] or todos()
    desconhecidos = [n for n in pedidos if not os.path.exists(os.path.join(AQUI, n.partition('#')[0] + '.py'))]
    if desconhecidos:
        sys.exit('não existe: ' + ', '.join(desconhecidos))
    nomes = [parte for n in pedidos for parte in ([n] if '#' in n else em_partes(n))]
    if escolha.mostra:
        for i, parte in enumerate(divide(nomes, escolha.mostra, duracao), 1):
            print(f'{i}: {sum(map(duracao, parte))} s de teste: ' + ' '.join(parte))
        return
    qual, partes = map(int, escolha.maquina.split('/'))
    minha_parte = divide(nomes, partes, duracao)[qual - 1]

    os.makedirs(SAIDA, exist_ok=True)
    subprocess.run(['node', os.path.join(RAIZ, 'ferramentas', 'montar.js')], check=True)  # os testes abrem o index.html montado
    segundos, falhas = roda(minha_parte, escolha.juntos)

    # segunda chance, um de cada vez: dados sorteados e máquina cheia podem derrubar um teste que está certo
    de_novo = []
    for nome in falhas:
        passou, texto, durou = executa(nome)
        print(f"::group::segunda vez, {'ok' if passou else 'FALHOU'} {nome} ({durou:.0f} s)\n{texto}\n::endgroup::", flush=True)
        if passou:
            print(f'::warning::{nome} só passou na segunda vez')
        else:
            print(f'::error::FALHOU: {nome}')
            de_novo.append(nome)

    print(json.dumps(dict(sorted(segundos.items(), key=lambda x: -x[1])), ensure_ascii=False))
    print(f'{len(segundos)} testes, {len(de_novo)} com falha' + (': ' + ', '.join(de_novo) if de_novo else ''))
    sys.exit(1 if de_novo else 0)


if __name__ == '__main__':
    principal()
