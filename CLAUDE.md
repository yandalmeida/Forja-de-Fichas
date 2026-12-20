# Forja de Fichas — memória do projeto

Este arquivo é lido automaticamente por toda sessão do Claude que abre este repositório, de qualquer conta.
Ele é a memória do projeto entre sessões. **Ao terminar uma tarefa, atualize as seções "Estado atual" e
"Registro de sessões" abaixo** e inclua este arquivo no mesmo commit do trabalho.

## O que é

Site em português (Brasil) para jogar D&D 5e, regras de 2014 e de 2024. Nome na interface: "A Forja".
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

- `index.html` (~12 mil linhas, ~3,6 MB) é **o único lugar para editar o site**. Contém CSS, catálogos e o app.
  - Os catálogos são blocos `<script>/* nome.js */ ... </script>` (tracos.js, regras.js, magias.js, phb14.js,
    livros*.js, xge.js, tce.js, almanaque.js...). O **último** `<script>` é o aplicativo e termina em `route();`.
  - `const APP_VER='...'` fica no app (procure por `APP_VER=`).
- `construir.js`: roda na Vercel a cada publicação. Divide o `index.html` em arquivos com hash em `publico/d/`,
  gera a CSP e copia `config.js`, `versao.json`, `novidades.json`. Não edite `publico/` (é gerado).
- `config.js`: URL e chave publicável do Supabase (podem ser públicas; a proteção é a RLS).
- `banco/`: SQL do Supabase. `estrutura.sql` é a referência; os outros são migrações datadas, aplicadas à mão
  no painel do Supabase pelo dono. Cada migração tem um teste `testes/banco_*.mjs` (roda com PGlite).
- `lib/`: supabase.js e pdf.js (pdf.js só é baixado por quem importa PDF).
- `testes/`: `sintaxe.js`, testes de banco (`banco_*.mjs`) e testes de navegador em Python com Playwright
  (`*.py`, um por área). Telas de saída vão para `testes/saida/` (ignorado pelo git).
- `ferramentas/icones.py`: gera os ícones próprios.
- `.github/workflows/testes.yml`: roda todos os testes em push para `main` e `claude/**` (~23 min).

## Como trabalhar

1. Crie um branch `claude/<assunto-curto>` a partir do `main`.
2. Edite o `index.html` (e o que mais precisar).
3. **A cada mudança visível, publique uma versão nova**, nas três partes juntas, senão `testes/catalogo.py` falha:
   - `APP_VER` no `index.html`;
   - `versao.json`: `{"v": "<versão>", "t": "<título curto>"}`;
   - `novidades.json`: nova entrada **no topo**, com `v`, `data`, `titulo` e listas `novo` / `melhor` /
     `corrigido` (use só as que tiver). Texto para jogadores, simples, sem jargão técnico.
   - Formato da versão: `AAAA.MM.DD-letra` (ex.: `2026.12.21-d` → a próxima é `2026.12.21-e`). As versões
     precisam crescer sempre; não repita.
4. Rode pelo menos `node testes/sintaxe.js` e os testes Python da área mexida (precisam de
   `pip install playwright reportlab && playwright install chromium`). Mudança no banco: crie
   `banco/AAAA-MM-DD_assunto.sql` + `testes/banco_assunto.mjs` e adicione ao workflow.
5. Commits em português, curtos, descrevendo o resultado (ex.: "Importar PDF: blocos por fonte, espécie própria").
6. Envie o branch; quando os testes passarem no GitHub, junte ao `main` (a Vercel publica o `main`).
   Lembre o dono de aplicar no Supabase qualquer SQL novo da pasta `banco/`.

## Estado atual (atualize ao terminar)

- Versão publicada: **2026.12.21-j** — "Subclasses de 2014 conferidas até o artífice" (19/12/2026).
- Testes do `main` passando no GitHub. Nenhum pull request aberto.
- Frentes em andamento:
  - **Conferir o conteúdo de 2014** e separar das versões de 2024. **Fonte de referência: https://dnd5e.wikidot.com**
    (páginas `classe:subclasse`, ex. `bard:spirits`, `cleric:grave`; espécies em `lineage:nome`). Método: ler a
    página, comparar com a entrada no `index.html` (níveis, números, alcances, ação, usos, recarga, magias do
    domínio) e corrigir só o que difere ou falta, em texto próprio em português; criar `rs` (contador) quando a
    característica tem usos. Uma classe por vez, na ordem do wikidot; uma versão nova por rodada, com um teste em
    `testes/nivel.py` guardando o que mudou de mecânica.
    - Achar a subclasse: `grep -no "[a-z_0-9]*:{n:'Colégio[^']*'" index.html` (troque pelo prefixo da classe).
      A mesma subclasse pode existir em vários pacotes (phb14.js, PACKS_SUB em livros.js, xge.js, tce.js); a de
      2014 é a sem "(2024)". No jogo, as chaves ganham o prefixo do pacote: `vrgr14_espiritos`, `xge14_sepultura`.
    - **Classe por classe (subclasses oficiais de 2014):** Bárbaro ✅ · Bardo ✅ · Clérigo ✅ · Druida ✅ ·
      Guerreiro ✅ · Monge ✅ · Paladino ✅ · Patrulheiro ✅ · Ladino ✅ · Feiticeiro ✅ · Bruxo ✅ · Mago ✅ · Artífice ✅.
      **Próximo: espécies de 2014** (`lineage:nome` no wikidot; já feitos genasi, githyanki, githzerai, firbolg,
      tritão, golias). Páginas que deram erro no wikidot e ficaram sem conferir: `rogue:thief`, `warlock:hexblade`.
    - Antes desta passada pelo wikidot já tinham sido revisados: características das 12 classes, opcionais de Tasha,
      manobras, escolas do mago, linhagens e magias de espécie.
  - **Importar ficha de PDF**: lê folha oficial 2024 (completa, abreviada, impressa), D&D Beyond, Homebrewery/GM
    Binder, blocos separados por fonte; compara os números com o cálculo da ficha. Pode receber mais formatos.
- Banco (Supabase, projeto "Forja de Fichas", id `erokmoennpnvsniqxpzz`, região sa-east-1): **todas as
  migrações da pasta `banco/` estão aplicadas**, até `2026-12-19_mensagem_privada.sql` (conferido em 19/12/2026).
  Quando a sessão tem o conector do Supabase, dá para conferir objetos com consultas só de leitura
  (`execute_sql`). Mudanças no banco: só com o ok do dono, e sempre com o arquivo SQL e o teste no repositório.

## Registro de sessões (mais novo primeiro; uma ou duas linhas cada)

- 2026-12-19 — Versão 2026.12.21-j: patrulheiro, ladino, feiticeiro, bruxo, mago e artífice de 2014 conferidos.
  Patrono Morto-Vivo reescrito; vários detalhes de regra corrigidos (ver novidades.json).
- 2026-12-19 — Versão 2026.12.21-i: paladinos de 2014 conferidos; só detalhes de texto.
- 2026-12-19 — Versão 2026.12.21-h: monges de 2014 conferidos, com as disciplinas elementais (Montanha Eterna era
  17º, Punho do Ar é salvaguarda).
- 2026-12-19 — Versão 2026.12.21-g: guerreiros de 2014 conferidos (Mestre de Batalha já tinha sido); Eco, Arqueiro
  Arcano e Cavalier com ajustes.
- 2026-12-19 — Versão 2026.12.21-f: os 7 círculos de druida de 2014 conferidos; só faltavam detalhes de texto.
- 2026-12-19 — Versão 2026.12.21-e: bardos e os 14 domínios de clérigo de 2014 conferidos no wikidot. Espíritos
  reescrito (tabela de contos, d6 do foco só no 6º, Sessão Espiritual com contador); ajustes em Glamour, Forja e Sepultura.
- 2026-12-19 — Conferido pelo conector do Supabase que todas as migrações de `banco/` estão aplicadas.
- 2026-12-19 — Criado este CLAUDE.md para manter a memória do projeto entre contas e sessões.
- 2026-12-16 a 2026-12-19 — Projeto construído em ~60 commits e 92 versões (veja `novidades.json` e `git log`
  para o detalhe): fichas, Oficina, mesa e combate automático, sons, diário, mapa com andares, Tomo das Brasas,
  conteúdo completo de 2024 e de 2014, importar PDF.
