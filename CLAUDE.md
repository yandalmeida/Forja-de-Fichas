# Forja de Fichas — memória do projeto

Lido automaticamente por toda sessão do Claude que abre este repositório, de qualquer conta. Aqui só fica o que vale **sempre**.
Antes de acrescentar algo, veja se não cabe num destes lugares, que são lidos só quando preciso:

| Onde | O que tem |
|---|---|
| `src/README.md` | mapa do código, ordem de carregamento, módulos e pontes |
| `docs/guia-visual.md` | cor, botões, celular, teclado, medidas: **leia antes de mexer em qualquer tela** |
| `docs/referencia/cyberpunk.md`, `docs/referencia/sw5e.md` | como cada modo funciona no código: **leia antes de mexer no modo** |
| `docs/referencia/modernizacao.md` | ferramentas para renomear, dividir e conferir código antigo |
| `docs/referencia/banco.md` | migrações já aplicadas no Supabase |
| `docs/frentes/<frente>.md` | estado de cada frente: o que está feito, nomes no código, o que falta |
| `docs/registro/` | histórico, um arquivo por entrega |
| `docs/nomes-antigos.md` | nome antigo → nome atual, quando um registro cita algo que não existe mais |
| branch `coordenacao` | `ANDAMENTO.md` (quem está em qual frente **agora**) e `DND-BLOCOS.md` (blocos da automação de D&D) |

## O que é

Site em português (Brasil), "A Forja", para jogar D&D 5e (2014 e 2024), Cyberpunk RED e SW5e (Star Wars sobre o 5e): fichas, mesa virtual
com combate automático, consulta (Almanaque e Tomo) e conta. Acima dos sistemas fica o hub (`#entrada` para visitantes, `#hub` para quem tem
conta: mesas, amigos, mensagens, sugestões). Escolhendo um sistema, o site inteiro muda.

## Preferências do dono (yandalmeida)

- Fale em **português, com palavras simples e sem jargão**.
- Siga direto, sem pedir confirmação a cada passo. **Publique só com pelo menos 5 entregas juntas ou quando ele mandar enviar** ("Publicar em lotes"). **Mudança no banco, só com o ok dele.**
  Com o lote de 5 pronto e testado, **publique sem perguntar** (dono, 27/12/2026).
- **Nome da conversa:** quando o dono der uma função a uma conta (um número, uma frente, um bloco), acrescente a função ao nome da conversa, na
  hora, sem ele precisar pedir: `Conta 5 · Artífice (D&D)`. Função nova: acrescente; função terminada pode sair para o nome ficar curto.
  Se a sessão não tiver a ferramenta de renomear, diga a ele o nome sugerido.
- **Achou um erro? Procure os parecidos.** Antes de dar por pronto, veja onde mais a mesma causa aparece (outras telas, classes, edições, sistemas, jogador e mestre),
  conserte junto, ponha um teste para cada caso e conte ao dono o que mais encontrou.
- Divida o trabalho em etapas; quando fizer sentido, use agentes com funções separadas. Economize tokens sem perder qualidade.
- Textos de regras sempre com palavras próprias (nunca copiar livros).
- Ao terminar: mostre o resultado (captura de tela quando é visual) e proponha os próximos passos.

## Onde fica cada coisa

- `src/` é o código do site (vanilla JS, sem dependências): `pagina.html`, `estilo/`, `catalogos/`, `app/` (a base) e `mod/` (baixado sob demanda).
  Achar algo: `grep -rn "nomeDaFuncao" src/`.
- **Gerados, nunca edite:** `index.html`, `novidades.json` e `versao.json` da raiz, `publico/`, `src/estilo/10-base/10-icones.css`
  (`ferramentas/icones.py`), `src/catalogos/cpr.js` e `cpr_inimigos.js` (`ferramentas/cpr/`) e `src/catalogos/sw5e.js` (`ferramentas/sw5e/`).
- **Um nome global só pode existir uma vez no site inteiro.** Nome repetido quebra tudo, e o git não avisa ao juntar branches:
  antes de criar, `grep`; depois de juntar, `node testes/lint.js` (se ele travar com `scopeManager`, é nome repetido).
- **Ordem de carregamento:** código que roda ao carregar não chama função de pasta posterior; use `aoIniciar(fn)` ou `typeof nome === 'function'`.
- Botão `data-a="nome"` chama `act.nome(botao, evento)`; as ações ficam na pasta onde está o botão.
- **Sistemas separados:** `modoDoSite()` devolve `dnd`, `sw5e` ou `cpr`. Código de D&D que percorre `fichas` usa `fichasDoModo` ou filtra `!ehCpr(f)`;
  listas de conteúdo do D&D deixam o SW5e de fora (`ehPacoteSw`, `allowedDnd`).
- **Todo conteúdo entra com dois nomes: em português e o original em inglês.** Vale para tudo o que o jogador consulta (raça, classe, subclasse, característica,
  talento, magia, item, monstro, condição...), dos livros oficiais e dos de fãs. O português é o nome principal; o inglês é o nome exato do livro, aparece no
  verbete e a busca acha pelos dois. O nome em inglês vai no mesmo commit do conteúdo. Só fica sem ele o que nasceu em português. Onde escrever:
  - raça, classe, subclasse, antecedente e talento: `src/mod/ingles/010-nomes-em-ingles.js`; característica, traço e condição: `030-caracteristicas.js`;
  - magia: `MAGIA_EM_INGLES` (`40-ficha/160-magias.js`); item: `ferramentas/equipamento/`; monstro: campo `en`. Detalhes: `docs/frentes/busca-ingles.md`.
  - Confira buscando pelo nome em inglês no Tomo e na ficha, e ponha um caso em `testes/busca_ingles.py`.
- **Toda criação funciona no combate automático.** Vale para tudo o que se cria no site (monstro, chefe, covil, magia, arma, item, espécie, e o que vier) e para
  todo conteúdo novo dos livros. O que o combate usa é campo de escolha, nunca texto livre: tipo de dano (`opcoesDeTipoDeDano`), alcance e área em metros (`arF`,
  `arM`, `arW`, para a mira abrir no mapa), salvaguarda e CD, condição, duração, usos. Texto livre só descreve.
  - O editor mostra o que o combate entendeu ("No combate: ...") e não deixa salvar pela metade. Efeito que ainda não dá para automatizar aparece como "Só texto".
  - Campo novo: entra no texto que o combate lê (`mod/oficina/081`) e ganha um caso em `testes/criacao_automatica.py`, que confere todos os campos e editores.
- `config.js` tem só chaves públicas do Supabase (a proteção é a RLS).
- `banco/`: `estrutura.sql` é a referência; os outros são migrações datadas, cada uma com um `testes/banco_*.mjs`.
  Tipo novo de objeto que o jogador grava entra na migração **e** no `OBJ_JOG` de `testes/banco_falso.js`.

## Como trabalhar

1. `git fetch origin` e `git fetch origin coordenacao && git show FETCH_HEAD:ANDAMENTO.md` para ver quem está em quê. Marque a sua frente (abaixo),
   crie `claude/<assunto-curto>` a partir do `origin/main` e leia o `docs/frentes/` dela e os registros mais novos.
2. Edite `src/` e ponha um teste do que mudou.
3. Confira (precisa de `npm i --no-save acorn eslint @eslint/js globals prettier@3`): `node testes/sintaxe.js`, `ordem.js`, `modulos.js`, `base_enxuta.js`, `medidas.js` e
   `lint.js`, `npx prettier --write <só os arquivos mexidos>` e `node ferramentas/montar.js`.
4. Rode no computador só os testes da área mexida: `python testes/roda.py mesa combate` (precisa de `pip install playwright reportlab && playwright install
   chromium`). O GitHub roda a suíte inteira a cada envio. Teste novo (`testes/<nome>.py`) entra sozinho; arquivo de apoio termina em `_apoio.py`.
5. No mesmo commit: atualize `docs/frentes/<frente>.md` e crie `docs/registro/AAAA-MM-DD-hhmm-assunto.md` (uma ou duas linhas, um arquivo por entrega).
   Commits em português, curtos, dizendo o resultado. Envie o branch (não gasta cota).
6. Publique em lote (abaixo) e desmarque a frente.

**Prévia para o dono:** `npm run previa` abre em `http://localhost:8080` (com login, usa o banco de verdade); ou `node construir.js` e mande `publico/`
como artifact só dele (sem login).

## Publicar em lotes

A Vercel publica o `main` e aceita só **100 publicações por dia**, somando todas as contas. Todo envio ao `main` gasta uma, mesmo só de texto.
- **Junte pelo menos 5 entregas antes de publicar, ou espere o dono mandar enviar** (regra dele, 27/12/2026; sem horário marcado). Entrega = o que antes seria uma
  publicação: um pedido, um erro ou um bloco pronto, testado e com o seu próprio arquivo em `docs/registro/`. O `publicar.js` conta esses arquivos e para se houver
  menos de 5; `--dono-mandou` só quando ele mandou. Erro que atrapalha uma sessão em andamento: conserte, avise e pergunte se envia já.
- Ao fim de cada entrega: commit, envio do branch e aviso ao dono ("pronto, 3 de 5 no lote, ainda não está no ar").
- **Não fique parado esperando teste.** Com o lote enviado, comece a próxima tarefa num branch novo, a partir dele, e publique de outra pasta:
  `git checkout -b claude/<próxima>`, `git worktree add ../forja-publica claude/<lote>`, `ln -s "$PWD/node_modules" ../forja-publica/`, e lá, em segundo plano,
  `node ferramentas/publicar.js`. Depois: `git fetch origin && git rebase origin/main` no branch novo e `git worktree remove --force ../forja-publica`.
- Antes: `git fetch origin main && git rebase origin/main`, **uma** versão para o lote
  (`node ferramentas/versao.js "Título" --novo "..." --melhor "..." --corrigido "..."`, textos simples, para quem joga), envie o branch e
  espere os testes do GitHub passarem. Aí junte ao `main`. **Nunca `push --force` no `main`.**
- `node ferramentas/publicar.js` faz tudo isso depois da versão criada: rebase, testes, `main` e Vercel. Só repete os testes se o que mudou
  desde a última execução verde do branch afeta o site ou os testes, e para se houver pedido de vez no quadro. Se entrou só conteúdo de outra conta
  (catálogos, nomes em inglês), ele publica com os testes rápidos e confere a bateria completa no `main`: se ficar vermelha, conserte na hora.
- Sem ele: se o `main` andou enquanto isso, rebase e espere os testes de novo. Versão repetida: `node ferramentas/versao.js --renumera X`.
- Publique só o que é seu ou o que o dono liberou; o lote de outra conta fica com ela.
- Nada de envio ao `main` só com `docs/` ou marcação de frente.
- Confira a publicação: `gh api repos/yandalmeida/Forja-de-Fichas/commits/<sha>/statuses`. "rate limited" = cota esgotada: não insista, siga no branch
  e avise o dono (volta em 24 h; a próxima publicação que der certo leva tudo o que está no `main`).
- SQL novo em `banco/`: lembre o dono de aplicar no Supabase.

## Várias contas ao mesmo tempo

- **Uma frente por conta**, marcada no `ANDAMENTO.md` do branch `coordenacao`, que não publica nada. Ao começar, troque a linha para
  `<conta> · <branch> · <data hora>`; ao terminar, volte para `livre`. Envie só esse branch; se recusar, `git pull --rebase` e envie de novo.
  Frente já marcada: escolha outra ou pergunte ao dono.
- **Blocos de D&D** têm regras próprias em `DND-BLOCOS.md`, no mesmo branch.
- Rebase a cada leva e sempre que outra conta publicar: os conflitos ficam pequenos.
- Registro e versão são arquivos novos de cada sessão: nunca edite os de outra.
- Em arquivos que todos tocam (`900-acoes.js`, `src/README.md`, este arquivo), mude o mínimo e acrescente no fim.

## Modernização

Cada arquivo mexido sai um pouco melhor, nunca tudo de uma vez.
- Código novo: nomes que se entendem sem contexto (`pontosDeForca`, não `pF`), funções curtas, uma ideia por linha, comentário em português dizendo o porquê.
- **Código novo nasce em `src/mod/`.** Em `src/app/` só entra o que a tela precisa antes de os módulos chegarem: as contas da ficha e o desenho dos
  botões. O que o botão faz vai no módulo. `node testes/base_enxuta.js` falha se sobrar código na base; `node ferramentas/leva-para-modulo.js --aplica` move.
- Antes de reescrever uma conta da ficha, ponha o caso em `testes/calculos.py`.
- **No fim de cada atualização, diga ao dono a porcentagem** (`node ferramentas/modernizacao.js`) e quanto subiu; anote em `docs/frentes/organizacao.md`.
