# Modernização do código: regras e ferramentas

Leia antes de renomear, dividir ou reescrever código antigo. Roteiro e estado em `docs/frentes/organizacao.md`.

O código antigo é denso (linhas longas, nomes curtos, tudo num espaço global). Ele **não** é reformatado de uma vez:
cada arquivo que um trabalho precisa mexer sai um pouco melhor do que entrou. Roteiro e estado em `docs/frentes/organizacao.md`.
- **Código novo** (e cada função antiga que for reescrita): nomes que se entendem sem contexto (`pontosDeForca`, não `pF`),
  uma ideia por linha, funções curtas que se leem de cima para baixo, comentário em português dizendo o porquê.
  Linhas até ~160 caracteres.
- **Formatação automática:** `src/app/` e `src/mod/` estão no formato do Prettier (`.prettierrc.json`, `.prettierignore`).
  Ao mexer num arquivo, rode `npx prettier --write <arquivo>` (precisa de `npm i --no-save prettier@3`). Não reformate pastas inteiras
  de novo sem combinar com a outra conta: dá conflito com o trabalho dela. Commit só de formatação vai para `.git-blame-ignore-revs`.
- **Renomear e conferir:** `node ferramentas/renomear.js mapa.json [--so-conferir]` troca nomes globais no site inteiro (src, testes e
  esta documentação; nunca textos, propriedades ou variáveis locais iguais) e avisa o que conferir à mão. Depois rode o Prettier e
  `node ferramentas/mesmo-codigo.js HEAD mapa.json`, que tem de dar `nenhum`; para mudança só de formato, sem o mapa.
  `python ferramentas/compara-telas.py` desenha 27 telas com o código do `origin/main` e com o atual: tem de dar `diferentes: []`.
  **Achou um nome num registro antigo e ele não existe mais?** A tabela antes → agora está em `docs/nomes-antigos.md`.
- **HTML montado no código:** escreva um pedaço por elemento, ligados por `+`. `node ferramentas/arruma-html.js <arquivo>` faz isso num arquivo
  antigo (depois Prettier e `mesmo-codigo.js`, que tem de dar `nenhum`).
- **Dividir função comprida:** `node ferramentas/extrai-funcao.js plano.json [--so-conferir]` tira um trecho e faz dele uma função com nome,
  recusando o que não dá para provar que fica igual. `node ferramentas/nomes-locais.js` dá nome a variáveis de uma letra; confira com
  `node ferramentas/mesmo-codigo.js HEAD --locais`.
- **Testes pequenos primeiro:** antes de reescrever uma conta da ficha, ponha o caso em `testes/calculos.py`; depois da
  reescrita o resultado tem de ser o mesmo.
- **Verificador:** `node testes/lint.js` não deixa entrar aviso novo (nome não definido, variável esquecida...).
  Corrigiu avisos antigos? `node testes/lint.js --atualiza` trava o ganho.
- **Módulos, de fora para dentro:** pasta que for muito mexida e de que pouca coisa depende vira `src/mod/<nome>/`
  (ordem prevista: importar ✅, Cyberpunk, Tomo, Oficina, telas; mesa, ficha e núcleo por último).
  Código novo grande e isolado (ex.: um gerador, um leitor) já nasce como módulo.
- **Medição:** `node ferramentas/modernizacao.js` dá a porcentagem do código já modernizado (legibilidade 50%, módulos 25%,
  avisos corrigidos 15%, testes de contas 10%). **No fim de cada atualização, informe ao dono a porcentagem** (e quanto subiu
  desde a anterior, que fica anotada em `docs/frentes/organizacao.md`).

## Outras ferramentas

- `ferramentas/medir.py`: peso e tempo de abertura num celular com 4G lento.
- `ferramentas/dividir.js`: leva um branch antigo, de `index.html` único, para `src/`.
- `ferramentas/separa-pasta.js`: parte uma pasta em base + módulo (ver `src/README.md`).
