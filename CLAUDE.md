# Forja de Fichas — memória do projeto

Este arquivo é lido automaticamente por toda sessão do Claude que abre este repositório, de qualquer conta.
Ele guarda só o que muda pouco (o que é, onde fica cada coisa, como trabalhar). O que muda a cada sessão fica em
arquivos separados, para que **duas contas trabalhando ao mesmo tempo não editem o mesmo arquivo**:
- `docs/frentes/<frente>.md`: estado de cada frente de trabalho (o que está feito, nomes no código, o que falta).
- `docs/registro/AAAA-MM-DD-hhmm-assunto.md`: uma ou duas linhas por sessão (o histórico antigo está em `historico.md`).
- `novidades/AAAA.MM.DD-letra.json`: uma versão do site por arquivo.

## O que é

Site em português (Brasil) para jogar D&D 5e (regras de 2014 e de 2024), **Cyberpunk RED** (desde a versão 2026.12.21-k) e,
em construção, **SW5e** (Star Wars sobre o 5e).
Nome na interface: "A Forja". Acima dos sistemas fica o **hub** (`#entrada`, apresentação para quem chega; `#hub`, página principal de quem
tem conta: mesas dos três sistemas, amigos, mensagens, mesas abertas, sugestões e bugs, Pix). Escolhendo um sistema (D&D, SW5e ou
Cyberpunk RED), o site inteiro muda.
- **Fichas**: classes, subclasses, espécies, talentos, magias e itens das duas edições (PHB, Xanathar, Tasha,
  Mordenkainen, Costa da Espada, conteúdo de Warcraft e outros), subir/descer de nível, classes em paralelo
  (gestalt), Oficina para conteúdo próprio, importar ficha de PDF.
- **Mesa virtual**: mapa com andares, escadas, paredes, escuridão e névoa; tokens; combate automático
  (concentração, cobertura, reações, Preparar, oportunidades de dano); sons do mestre; diário; mensagem privada;
  tela para TV; importa mapas Universal VTT.
- **Consulta**: Almanaque de regras e Tomo das Brasas (enciclopédia do conteúdo).
- **Conta**: login, perfil, temas, fichas privadas por padrão, compartilhar criações.

O dono do projeto é o usuário (yandalmeida). Ele conversa em português; responda em português.

## Como o código está organizado

- **`src/` é o código do site.** Mapa e regras em `src/README.md`:
  - `src/pagina.html`: o HTML; cada `<!--@style ...-->`, `<!--@script ...-->`, `<!--@app app-->` vira um bloco.
  - `src/estilo/`: CSS (`10-base/10-icones.css` é gerado por `ferramentas/icones.py`).
  - `src/catalogos/<nome>.js`: um arquivo por catálogo (tracos, regras, magias, phb14, livros*, xge, tce, almanaque, cpr...).
  - `src/app/<NN-pasta>/<NNN-assunto>.js`: o aplicativo. **Cada pasta é um `<script>` próprio** (na versão publicada, um arquivo
    próprio que o navegador guarda: uma versão nova só faz baixar de novo as pastas que mudaram). Pastas, em ordem: 10-nucleo,
    20-mesa, 30-telas, 40-ficha, 50-oficina, 60-acoes, 70-tomo, 80-importar, 90-cyberpunk, 95-sw5e. As constantes de topo valem em todas
    as pastas seguintes, como se fosse um arquivo só.
  - **Ordem de carregamento:** uma função só existe depois que o script da pasta dela rodou. Código que roda ao carregar
    (fora de funções) não pode chamar função de pasta posterior: use `aoIniciar(fn)` (`10-nucleo/001-inicio.js`, roda depois
    da primeira tela, com tudo carregado) ou a guarda `if(typeof nome==='function')nome()`. O teste `node testes/ordem.js` confere.
  - Ações: um botão `data-a="nome"` chama `act.nome(botao,evento)`. `act` nasce vazio em `10-nucleo/005-act.js`; cada pasta
    acrescenta as suas em `900-acoes.js` com `Object.assign(act,{...})` (ação nova vai para a pasta onde fica o botão).
    O despachante de cliques está em `60-acoes/030-novidades.js`.
  - `APP_VER` não fica em `src/`: o montador gera a partir do arquivo mais novo de `novidades/`.
  - **Base + módulo (desde a leva 8b):** mesa, ficha, núcleo, Oficina, telas e ações estão partidas: o que o resto do site usa fica em
    `src/app/<pasta>/`; o resto em `src/mod/mesa|ficha|nucleo|oficina|telas|acoes/`, baixado sob demanda. As pontes (`000-ponte.js`;
    no núcleo, `007-ponte.js`; e `999-ponte.js` no fim de cada módulo) ligam os dois lados pelo mesmo nome. Antes de mexer, leia
    "Pastas separadas em base + módulo" no `src/README.md`.
  - `src/mod/<nome>/`: **módulos** de verdade (`import`/`export`), baixados só quando o código chama `modulo('<nome>')`.
    O primeiro é `importar` (leitor de PDF). Regras em `src/README.md`, seção "Módulos".
  - Achar onde algo está: `grep -rn "nomeDaFuncao" src/` (ou `grep -rln`).
- **Gerados (no `.gitignore`, não edite):** `index.html`, `novidades.json` e `versao.json` da raiz, feitos por
  `node ferramentas/montar.js` (os testes de navegador abrem esse `index.html`; o `testes/roda.py` já monta). `publico/` é
  feito por `construir.js` (Vercel): monta `src/`, um arquivo com hash por pasta do app em `publico/d/`, a CSP e os JSON.
  A Vercel só publica o `main` (`git.deploymentEnabled` no `vercel.json`): branches não ganham prévia, porque o plano gratuito
  aceita só **100 publicações por dia (24 h corridas)** e as prévias das duas contas esgotavam a cota. **Todo envio ao `main` gasta
  uma publicação**, mesmo que só mude `docs/` (publicação pulada pela Vercel também conta). Veja "Publicar em lotes" abaixo.
- **Prévia local:** `npm run previa` (`ferramentas/previa.js`) monta como a Vercel (`construir.js` → `publico/`) e serve em
  `http://localhost:8080`. É assim que o dono vê um branch antes de ir ao `main` (`git fetch && git switch <branch> && npm run previa`).
  Com login, a prévia usa o banco de verdade.
- `ferramentas/`: `montar.js` (src → index.html), `versao.js` (versão nova), `medir.py` (peso e tempo de abertura num celular
  com 4G lento), `dividir.js` (leva um branch antigo, de `index.html` único, para `src/`), `icones.py`, `cpr/` (geradores do Cyberpunk),
  `sw5e/` (dados do SW5e), `modernizacao.js` (porcentagem do código modernizado).
- `package.json`: só atalhos (`npm run montar|construir|sintaxe|testar`); o site não tem dependências.
- `config.js`: URL e chave publicável do Supabase (podem ser públicas; a proteção é a RLS).
- `banco/`: SQL do Supabase. `estrutura.sql` é a referência; os outros são migrações datadas, aplicadas à mão
  no painel do Supabase pelo dono. Cada migração tem um teste `testes/banco_*.mjs` (roda com PGlite).
- `lib/`: supabase.js, pdf.js (só para quem importa PDF) e dados3d.js (dados 3D, baixado na primeira rolagem; `src/mod/dados3d`).
- `testes/`: `sintaxe.js` (aponta arquivo e linha de `src/`), `ordem.js` (ordem de carregamento), `lint.js` (ESLint; só barra
  avisos **novos**, a contagem antiga fica em `lint_base.json`), `calculos.py` (contas da ficha em segundos), testes de banco (`banco_*.mjs`)
  e testes de navegador em Python com Playwright (`*.py`, um por área). Telas de saída vão para `testes/saida/`.
- `.github/workflows/testes.yml`: roda tudo em push para `main` e `claude/**`, em paralelo (~3 min 30 s): um job de banco/sintaxe/ordem e 4 máquinas
  de navegador. `testes/roda.py` divide os testes e roda vários ao mesmo tempo; teste novo (`testes/<nome>.py`) entra sozinho, e arquivo de apoio
  termina em `_apoio.py`. No computador: `python testes/roda.py mesa combate`. Teste comprido se divide com `# @parte N` (regras no topo do `roda.py`).
- `testes/banco_falso.js` imita a RLS de `sessao_objs` (lista `OBJ_JOG` = `obj_de_jogador` do banco). Tipo novo de objeto que o jogador grava
  precisa entrar nos dois (migração + `OBJ_JOG`), senão o banco real recusa.

## Cyberpunk RED (modo de sistema)

- Design: `docs/superpowers/specs/2026-12-19-cyberpunk-red-design.md`; plano da etapa 1:
  `docs/superpowers/plans/2026-12-19-cyberpunk-red-etapa1.md`.
- Modo: `PF.sis` (`'dnd'` padrão ou `'cpr'`), lido por `modoDoSite()`, trocado por `poeModo(m)`; vira
  `data-sis` no `<html>`. CSS do tema em `:root[data-sis=cpr]`; elementos com `.so-dnd` / `.so-cpr` aparecem só num modo.
- Estado e histórico da frente: `docs/frentes/cyberpunk.md`.
- Fichas de Cyberpunk têm `sis:'cpr'` e os dados em `f.cp` (ver o comentário no começo da seção
  `/* ================= CYBERPUNK RED ================= */`, perto do fim do aplicativo). **`ehCpr(f)` protege o D&D**:
  `arrumaFicha` desvia para `cpArrumaFicha`, `desenhaFicha` para `cpDesenhaFicha`, `desenhaAssistente` para `cpDesenhaCriacao`, `desenhaTomo` para
  `cpTomo`; a lista, o "continuar com", a mesa (`mesaFichas`, `ftokMeus`) e o menu da ficha filtram por sistema.
  Qualquer código novo do D&D que percorra `fichas` precisa filtrar `!ehCpr(f)` (ou usar `fichasDoModo`).
- Catálogo: `src/catalogos/cpr.js` gerado por `python ferramentas/cpr/gera.py` (edite os dados no `gera.py` e rode
  o script; ele reescreve o arquivo). `src/catalogos/cpr_inimigos.js` vem de `ferramentas/cpr/inimigos.py`. O código do modo fica em `src/app/90-cyberpunk/` e, aos poucos, em módulos (`src/mod/net`, `src/mod/cpr-mercado`, `src/mod/cpr-abas`, `src/mod/cpr-datapool`: a consulta, chamada Data Pool; `src/mod/cpr-oficina`; `src/mod/cpr-importar`: PDF). `ferramentas/cpr/modelos.json` tem os modelos de atributos lidos do livro.
- Testes: `testes/cyberpunk.py` (modo, convivência com o D&D, tema, catálogo, ficha, criação, Tomo, Oficina) e
  `testes/cyberpunk_pdf.py` (importar PDF e JSON).
- Fontes: https://cyberpunkred.wikidot.com (perícias, papéis, armas, armaduras), livro básico traduzido no Drive (pasta
  "Cyberpunk", PDF de 27 MB: o conector só lê até a página ~79 e não baixa arquivos acima de 10 MB) e o kit
  "Edgerunners Mission Kit" (lesões críticas, limiares de ferimento). Termos da ficha preenchível em português.

## SW5e (terceiro modo, motor do D&D)

- Desenho: `docs/superpowers/specs/2026-12-21-sw5e-design.md`; estado: `docs/frentes/sw5e.md`.
- `SISTEMAS` (`10-nucleo/070-sistema-regras.js`) lista os modos (`dnd`, `sw5e`, `cpr`) com motor, ícone, próximo e fonte.
  `modoDoSite()` devolve um dos três. Ficha de SW5e: `f.sis='2014'` + `f.mundo='sw5e'` (passa pelos cálculos do D&D).
  `mundoDe(f)` e `mundoDaMesa(s)` dizem a que modo pertence uma ficha ou mesa (`tema.sis='sw5e'`); a lista, a mesa e o
  "continuar com" comparam com `modoDoSite()`. `modoDoSite()==='cpr'` continua sendo o teste do motor do Cyberpunk.
- **Cada modo novo precisa da sua tela temática** no padrão das que existem: selo, título e texto próprios, um dado-símbolo
  animado que reage ao 20 e ao 1, paleta e fonte em `:root[data-sis=...]`, fundo animado (liga com o botão de efeitos e
  respeita "menos movimento") e crédito no rodapé. Classes `.so-<modo>` mostram um elemento só naquele modo.
- Conteúdo: `src/catalogos/sw5e.js` (`window.SW5E`) é gerado por `python3 ferramentas/sw5e/gera.py` a partir de
  `ferramentas/sw5e/dados/base.json` (números e nomes, extraídos por `extrai.py` do sistema SW5e para Foundry, GPL-3.0) e dos textos em
  português de `ferramentas/sw5e/pt/*.json` (palavras próprias; o gerador falha se faltar texto). Nunca edite o `sw5e.js` à mão.
- O conteúdo entra no motor do D&D como pacote `pk:'sw5e'` (`10-nucleo/025-sw5e-conteudo.js`): classes `sw_<classe>`, arquétipos,
  espécies, antecedentes, talentos `sw5e_<k>`, poderes (pontos de Força/tecnologia em vez de espaços), armas `SW_ARMAS`, armaduras
  `ARM['sw_<k>']`, escudos `SW_ESCUDOS` e itens `TL.I['sw5e_<k>']`. `ehSw(f)` diz se a ficha é de SW5e; listas do D&D precisam deixar
  o SW5e de fora (`allowedDnd`, `ehPacoteSw(pk)`, `armaduraDoModo(f)`). Dinheiro em créditos, guardado em `f.moedas.po`.
- Tema, tela inicial e o que só o SW5e tem (poderes, equipamento): `src/estilo/35-sw5e.css` e `src/app/95-sw5e/`. Teste: `testes/sw5e.py`.

## Preferências do dono (como ele gosta de trabalhar)

- Dividir o trabalho em etapas ("levas") e, quando fizer sentido, usar agentes com funções separadas (design, verificador de código,
  quem corrige, quem procura melhorias). Economizar tokens sem perder qualidade: o objetivo é efetividade.
- Testes: rodar localmente só os da área mexida; o GitHub roda a suíte inteira.
- Ele autorizou seguir direto, sem pedir confirmação a cada passo, e **publicar sozinho no `main`, em lote**, ao fim de cada etapa
  grande, com os testes do GitHub passando (ver "Publicar em lotes"). Mudanças no banco continuam precisando do ok dele.
- Textos de regras sempre em português e com palavras próprias (nunca copiar livros).
- Ao terminar cada pedido: mostrar o resultado (capturas de tela quando é visual) e propor os próximos passos.

## Como trabalhar

1. **Antes de tudo:** `git fetch origin` e veja quem está em qual frente: `git show origin/coordenacao:ANDAMENTO.md`.
   Comece um branch `claude/<assunto-curto>` a partir do `origin/main` mais novo. Leia `docs/frentes/<frente>.md` da frente
   em que vai mexer e os registros mais novos (`ls docs/registro | tail`).
2. Edite os arquivos de `src/` (e o que mais precisar). Nunca o `index.html`, `novidades.json` ou `versao.json` da raiz.
3. **Mudança visível = versão nova**, feita só no fim (passo 6): `node ferramentas/versao.js "Título" --novo "..." --melhor "..." --corrigido "..."`
   cria `novidades/<próxima versão>.json` (textos para quem joga, simples, sem jargão). Formato `AAAA.MM.DD-letra`; depois de `-z` a data sobe.
4. Rode `node testes/sintaxe.js`, `node testes/ordem.js`, `node testes/modulos.js`, `node testes/medidas.js`, `node testes/lint.js` (precisam de `npm i --no-save acorn eslint @eslint/js globals`),
   `node ferramentas/montar.js` e os testes
   Python da área mexida (`pip install playwright reportlab && playwright install chromium`). Mudança no banco: crie
   `banco/AAAA-MM-DD_assunto.sql` + `testes/banco_assunto.mjs` e adicione ao workflow.
5. Ao terminar uma leva: atualize `docs/frentes/<frente>.md` (o que mudou, nomes no código, o que falta) e crie
   `docs/registro/AAAA-MM-DD-hhmm-assunto.md` com uma ou duas linhas, **no mesmo commit do trabalho** (nunca envie só documentação
   ao `main`). Envie o branch (de graça: só roda os testes do GitHub) e mostre ao dono as capturas e o comando da prévia local.
   Commits em português, curtos, descrevendo o resultado.
6. Para publicar (em lote, ver abaixo): `git fetch origin main && git rebase origin/main`, crie **uma** versão para o lote (passo 3),
   envie o branch e, com os testes do GitHub passando, junte ao `main` (a Vercel publica o `main`), sem esperar o dono pedir.
   Ao fim da frente, tire a marcação em `coordenacao`. Lembre o dono de aplicar no Supabase qualquer SQL novo de `banco/`.

## Publicar em lotes (cota da Vercel)

- As levas se acumulam no branch da frente (cada envio ao branch roda os testes do GitHub e não gasta cota).
- Vai ao `main` ao fim de cada etapa grande (sem esperar o dono pedir), quando o dono pedir, ao pausar/parar a sessão, ou se o lote
  passar de ~3 horas (rede de segurança). Um envio ao `main` = uma publicação, não importa quantos commits leve.
  Meta: **até ~20 publicações por dia por conta**.
- **Rebase frequente** (não gasta cota): a cada leva e sempre que a outra conta publicar, `git fetch origin main && git rebase origin/main`,
  para os conflitos ficarem pequenos mesmo com o branch longe do `main` por mais tempo.
- **Prévia para o dono sem cota:** além da prévia local, dá para montar o branch (`node construir.js`) e mandar `publico/` como um
  artifact só dele (todos os arquivos, mesmo caminho); abre pelo link no navegador ou no celular. O login não funciona ali (o artifact
  não fala com o Supabase): serve para ver telas e fichas sem conta.
- Nada de envio ao `main` só com `docs/`, medição, registro ou marcação de frente.
- Se o `main` mudou durante os testes, rebase e espere os testes de novo **sem criar outra publicação no meio**.
- Cota esgotada (a Vercel recusa com `api-deployments-free-per-day`): não envie de novo para tentar; siga trabalhando no branch e avise
  o dono (a cota volta 24 h depois das publicações mais antigas). Um lote pronto pode entrar no `main` assim mesmo: a próxima
  publicação que der certo (de qualquer conta) leva tudo o que estiver no `main`. Dá para ver as publicações recentes pelo conector da Vercel (`list_deployments`).

## Modernização (aos poucos, junto com o trabalho de cada frente)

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

## Duas contas ao mesmo tempo

**Plano em curso: `docs/plano-padronizacao.md`** (padronizar os três modos e terminar a modulação, em levas). Divisão (trocada em 23/12/2026):
a **conta 2** cuida de D&D, SW5e, da parte comum (telas, mesa, ficha, núcleo, `pagina.html`, CSS base) e da modulação; a **conta 1** cuida do
Cyberpunk, só nas pastas
dele (`90-cyberpunk/`, `src/mod/cpr-*`, `src/mod/net`, `catalogos/cpr*.js`, `ferramentas/cpr/`). Precisou de algo na pasta da outra conta:
anote em "Pedidos entre contas" no plano. Durante a etapa de módulos de mesa, ficha e núcleo, siga as regras da seção dela no plano.

Desde 23/12/2026 há também uma **conta 3** (revisão visual, `docs/frentes/design.md`); as regras abaixo valem para as três.

O dono trabalha com mais de uma conta do Claude no mesmo repositório. Para não se atrapalharem:
- **Uma frente por conta.** A marcação fica no branch `coordenacao` (arquivo `ANDAMENTO.md`, uma linha por frente), que não publica nada.
  Ao começar: `git fetch origin coordenacao`, confira que a frente está livre, troque a linha para `<conta> · <branch> · <data hora>` e envie
  só esse branch (`git worktree` ou `git switch coordenacao`, commit e `git push origin coordenacao`; se recusar por estar atrasado,
  `git pull --rebase` e envie de novo). Ao terminar, volte a linha para `livre`. Se a frente já estiver marcada por outra conta,
  escolha outra ou pergunte ao dono. O `Em andamento` dos `docs/frentes/*.md` não é mais usado.
  Mexer no mesmo arquivo de `src/` que a outra conta está mexendo é o único caso de conflito difícil.
- **Arquivos de cada sessão são novos:** registro em `docs/registro/`, versão em `novidades/`. Nunca edite o registro de outra sessão.
- **Versão repetida:** se o `main` ganhou a mesma versão enquanto você esperava os testes (o rebase avisa: os dois criaram
  `novidades/X.json`), rode `node ferramentas/versao.js --renumera X` no seu branch e envie de novo.
- **Sempre rebase antes de juntar** e espere os testes do branch rebaseado. Nunca use `push --force` no `main`.
- Arquivos que as duas contas costumam tocar ao mesmo tempo: `src/app/*/900-acoes.js` (acrescente ações no fim do objeto
  da sua área), `src/README.md` e este CLAUDE.md (mude só quando a regra mudar, num commit pequeno e separado).

## Frentes (estado em `docs/frentes/`)

- `organizacao.md`: organização do código e desempenho (src/, pastas como scripts, medições).
- `cyberpunk.md`: Cyberpunk RED (ficha, criação, Oficina, importar, mesa, combate); falta cobertura, granada, PNJ na Oficina, netrunning, veículos.
- `automacao-dnd.md`: automação das classes de D&D na mesa; depois subclasses e magias mais usadas.
- `ficha.md`: repaginada da ficha de D&D.
- `design.md`: revisão visual do site (conta 3). **Antes de mexer em qualquer tela, leia `docs/guia-visual.md`** (cor, botões, celular, teclado, medidas).
- `conteudo-2014.md`: conferência do conteúdo de 2014 no wikidot (próximo: espécies).
- `importar-pdf.md`: importar ficha de PDF.
- `hub.md`: hub (página principal universal, amigos, mensagens, mesas abertas, sugestões/bugs, Painel do dev); módulo `src/mod/hub/`.
- `sw5e.md`: SW5e (Star Wars 5e) sobre o motor de D&D; ficha completa (E0 a E3), proficiências e Holocron (Tomo do SW5e, `src/mod/holocron/`); conteúdo expandido completo, menos naves; falta automação e mesa.
- Versão publicada: a mais nova de `novidades/` (`ls novidades | tail -1`), se a Vercel aceitou a publicação. Para conferir:
  `gh api repos/yandalmeida/Forja-de-Fichas/commits/<sha>/statuses` ("rate limited" = cota do dia esgotada; publique de novo depois).

- Banco (Supabase, projeto "Forja de Fichas", id `erokmoennpnvsniqxpzz`, região sa-east-1): **todas as migrações da pasta
  `banco/` estão aplicadas**, até `2026-12-23_codigo_do_amigo.sql` (as do hub, 23/12/2026: `sugestoes`, `perfis_amigos`, `mensagens`, `mesas_publicas`, `status` e
  `hub_ajustes`, aplicadas pelo conector com o ok do dono; a de sugestões leva o e-mail do dono no lugar de `EMAIL_DO_DONO`. Antes, em 21/12/2026: `objs_cyberpunk` libera `cpa`/`cpd`;
  `pv_publico` põe `card.pv` = `data.pvPub` {a,m,t,ca} na `membros_sessao` para fichas privadas; `salvaFicha(f)` grava `pvPub`, `infoDoToken` usa `cd_.pv`).
  Quando a sessão tem o conector do Supabase, dá para conferir objetos com consultas só de leitura
  (`execute_sql`). Mudanças no banco: só com o ok do dono, e sempre com o arquivo SQL e o teste no repositório.
