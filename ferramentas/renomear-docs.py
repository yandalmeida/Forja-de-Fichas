# Leva um mapa de nomes (o mesmo de renomear.js) para a documentação: só dentro de `crases` ou blocos de código.
# Uso: python ferramentas/renomear-docs.py mapa.json   (o renomear.js já chama). Nomes de até 4 letras ficam para conferir à mão.
import glob
import json
import re
import sys

COMUNS = {'parse', 'route', 'modal'}
with open(sys.argv[1], encoding='utf8') as arquivo:
    mapa = {velho: novo for velho, novo in json.load(arquivo).items() if len(velho) > 4 and velho not in COMUNS}
nomes = re.compile(r'(?<![\w$./-])[A-Za-z_$][\w$]*')
trocar = lambda texto: nomes.sub(lambda achado: mapa.get(achado[0], achado[0]), texto)

arquivos = ['CLAUDE.md', 'src/README.md', 'docs/guia-visual.md', *glob.glob('docs/frentes/*.md'), *glob.glob('docs/referencia/*.md')]
for caminho in arquivos:
    with open(caminho, encoding='utf8', newline='') as arquivo:
        antes = arquivo.read()
    depois = re.sub(r'```.*?```|`[^`\n]+`', lambda trecho: trocar(trecho[0]), antes, flags=re.S)
    if depois != antes:
        with open(caminho, 'w', encoding='utf8', newline='') as arquivo:
            arquivo.write(depois)
for caminho in glob.glob('ferramentas/separa/*.json'):
    with open(caminho, encoding='utf8', newline='') as arquivo:
        antes = arquivo.read()
    depois = re.sub(r'"([A-Za-z_$][\w$]*)"', lambda m: '"' + mapa.get(m[1], m[1]) + '"', antes)
    if depois != antes:
        with open(caminho, 'w', encoding='utf8', newline='') as arquivo:
            arquivo.write(depois)
