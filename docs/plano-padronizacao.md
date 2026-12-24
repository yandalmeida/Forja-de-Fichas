# Plano de padronização do Forja (a partir de 22/12/2026)

Objetivo do dono: **todos os modos (D&D, SW5e, Cyberpunk RED) seguem o mesmo padrão** — as mesmas funções e telas em todo o Forja;
muda só o que é regra de cada sistema e o visual. Junto, terminar a modulação do código.

A análise completa (com os códigos de cada item: B = quebrado, P = paridade entre modos, A = automação D&D, S = SW5e, C = Cyberpunk,
D = conteúdo D&D, Q = qualidade/modernização) está no documento "Forja de Fichas: análise completa" do dono, no Claude.
Este arquivo é a versão de trabalho: cada conta marca aqui o que terminou (`✅ versão`), no mesmo commit do trabalho.

## Divisão entre as contas (trocada em 23/12/2026, 02:00, por limite de tokens)

- **Conta 2:** D&D, SW5e, a parte comum dos modos (telas, mesa, ficha, núcleo, `pagina.html`, CSS base) e a modulação.
- **Conta 1:** Cyberpunk, só dentro das pastas dele: `src/app/90-cyberpunk/`, `src/mod/cpr-*`, `src/mod/net`, `src/catalogos/cpr*.js`, `ferramentas/cpr/`.
- Precisa de algo fora das suas pastas? Anote em "Pedidos entre contas" (abaixo) e quem cuida daquela pasta faz.
- Nomes globais que o Cyberpunk usa (funções da mesa, do núcleo, da ficha) só mudam combinando antes, por este arquivo.

### Passagem de bastão (23/12/2026)

- **Para a conta 2 (D&D, SW5e, comum):** continue do branch `claude/leva2b` (não do `main`). Ele tem, sem publicar:
  - Holocron com favoritos e "Copiar link" (versão `novidades/2026.12.25-o.json` já criada; testes do GitHub cancelados, rodar de novo);
  - começo da leva 4, sem versão (commit "Em andamento (leva 4)"): Marca do Caçador, Bruxaria e Favor Divino de 2014 presos à
    concentração (`o.conc` em `DMGX` + `dxOn`, 10-nucleo/080; `doCast` limpa o desligado ao conjurar); Bênção fora do `DMGX` na mesa (o efeito
    do token já soma); empurrões automáticos: Mão Aberta e manobra Empurrão (`ef:{emp,mt:4.5}`), Explosão Repulsiva (`explosaoRepulsiva`,
    40-ficha/160) e Onda Trovejante (`EF_MAG`, `emp`/`mt` em `efMolde` e `efNum`); aviso de `empurra` com a distância certa. Testes em
    `testes/subclasses_mesa.py` (52 ok no computador).
  - Para publicar: rebase no `origin/main`, crie a versão da leva 4 (`node ferramentas/versao.js ...`), anote no `docs/frentes/automacao-dnd.md`
    e neste plano, espere o GitHub e junte ao `main`. Depois siga a leva 4 (A6, A7, A10–A18) e as próximas.
- **Para a conta 1 (Cyberpunk):** os pedidos que estavam abertos para o Cyberpunk (abaixo) passam a ser da conta 1, mais a leva 6 que a
  conta 2 vinha tocando (ver `docs/frentes/cyberpunk.md`).

### Etapa de módulos de mesa, ficha e núcleo (leva 8b) — CONCLUÍDA em 23/12/2026 (conta 2); as regras abaixo valem até ela ir para o main

A conta 2 está separando o estado da mesa e movendo mesa, ficha e núcleo para `src/mod/`, em levas pequenas. Enquanto isso, a conta 1:
- segue à vontade no que vive só nas pastas do Cyberpunk (`90-cyberpunk/`, `src/mod/cpr-*`, `src/mod/net`, `catalogos/cpr*.js`, `ferramentas/cpr/`);
- deixa para depois o que precisa mexer em `src/app/20-mesa`, `src/mod/mesa`, `40-ficha`, `10-nucleo`, `pagina.html` ou no CSS base
  (no Cyberpunk: tiro mirado, agarrar, encontros, Regras da mesa); se precisar de algo ali, anota em "Pedidos entre contas";
- faz `git fetch origin main && git rebase origin/main` sempre que a conta 2 publicar uma leva.
Como ficou a mesa (passo 1): `src/app/20-mesa/` é só a **base** (estado `SES`, `MP`, `MO`, `CB`... e as funções que a ficha, o núcleo
e as telas usam fora de uma mesa) mais `000-ponte.js` (gerado); o resto está em `src/mod/mesa/`, baixado ao entrar numa mesa ou alguns
segundos depois da primeira tela. As funções do módulo continuam com o mesmo nome no `window` (o Cyberpunk chama como antes).
As pontes (`000-ponte.js`, `src/mod/<modulo>/999-ponte.js`) foram feitas por `node ferramentas/separa-pasta.js` e agora são mantidas à mão; ver `src/README.md`, "Pastas separadas em base + módulo".
A conta 2 avisa aqui quando a etapa acabar.

## Levas (em ordem)

| Leva | O que entra | Itens da análise | Conta | Situação |
|---|---|---|---|---|
| 1. Urgentes | talentos repetidos; CSS fora da página (limite de 200 KB); ficha do Cyberpunk com volta à sessão e aviso de somente leitura; Fúria e "zera ao fim do combate"; Atirador de Elite; Conjurador de Guerra; exaustão; CA sem armadura do SW5e; textos vencidos do SW5e; botão desligado com cara de ligado; nome em inglês da Bolsa | B1, Q1, P1/B2, A1, A2, A4, A5, A9, S1, P6, B5, D4 | 1 | ✅ 2026.12.25-g (A9: falta o PV máximo pela metade da exaustão 4 de 2014) |
| 2. Base comum dos modos | registro de ganchos por modo em `SISTEMAS`; menu da tela inicial único; biblioteca de tokens, compartilhar e desfazer no Cyberpunk; opções de tema que não fazem nada; mesmo texto e posição para a mesma coisa; ficha do Cyberpunk no celular; palavras do D&D no SW5e | Q5, P14, P2, P4, P5, P7, P13, B6, B8 | 1 (2 na ficha do Cyberpunk) | parte 1 ✅ 2026.12.25-j (ver abaixo) |
| 3. Paridade de telas | almanaque e importar PDF do SW5e; condições de cada sistema; Regras da mesa, descanso e cura no Cyberpunk; consulta igual nos três; encontros e sons por sistema | P3, P8, P10, P11/S5, P12, P15, P16, C10 | 1 e 2 | parte 1 ✅ 2026.12.25-n: P8, P11/S5 (C10 ✅ conta 2); P12 no Holocron ✅ 2026.12.25-o |
| 4. Automação D&D | dano extra preso à concentração; Destruições; empurrões; "usar de novo"; truques; Auxílio, Dissipar, Revivificar; subclasses, talentos de 2024, varinhas e poções | A3, A6–A8, A10–A18 | 2 | parte 1 ✅ 2026.12.25-p: A3 (concentração, Bênção), A6 (Sortudo, Matador de Magos), A7 (Destruições), A8 (empurrões), A10 · parte 2 ✅ 2026.12.25-r: A11 (usar de novo), A12 (truques), A13 em parte (Dissipar, Revivificar) · parte 3 ✅ 2026.12.25-s: A16 em parte (talentos no golpe, Armas Grandes) · parte 4 ✅ 2026.12.25-u: A16 (Investida, Agarrador, Curandeiro, Líder), A17 em parte (varinhas e cajados), A18 em parte (descanso do grupo, tempo no relógio, amedrontado) · parte 5 ✅ 2026.12.25-x: A14/A15 em parte (10 subclasses) |
| 5. Automação SW5e | recursos de classe, tipos de dano, bestiário corrigido, poderes, propriedades das armas | S2–S4, S6, S9–S13 | 1 | |
| 6. Mecânica do Cyberpunk | cyberware, munição, tiro mirado, agarrar, papéis, Tech, ciberpsicose, terapia, drogas, Data Pool | C1–C9, B7, C11–C20 | 2 | em andamento: B7 e C10 ✅ 2026.12.25-f; C6 ✅ 2026.12.25-h; Mercado aleatório ✅ 2026.12.25-i; C1 ✅ 2026.12.25-k; C2 e C7–C9 ✅ 2026.12.25-m; qualidade e acessórios de arma, estilo de vida, escudo e ficha no celular ✅ 2026.12.25-q; C5 (papéis sociais) e escudo pelo equipamento ✅ 2026.12.25-t; equipe do Executivo pelo livro ✅ 2026.12.25-y; C3 e C4 ✅ 2026.12.26-a; Data Pool com favoritos e link, Briga dos inimigos ✅ 2026.12.26-c; inimigos da Forja, encontros, visibilidade, Scanner ✅ 2026.12.26-h; reforço do policial ✅ 2026.12.26-k |
| 7. Conteúdo D&D | conferência de 2014; itens mágicos; magias de 2014; magias de subclasse; Artífice 2024; almanaque | D1–D3, D5–D13 | 1 | |
| 8a. Desempenho e módulos leves | SW5e e Cyberpunk carregados só por quem usa; Oficina, telas e consulta em módulo; testes estáveis; aviso de armazenamento cheio; injeção nos três modos; código morto; nomes de arquivo | Q2, Q4, Q7–Q11, B13 (Q3: conta 2) | 1 e 2 | Q2 ✅ 2026.12.25-w (catálogo do SW5e só para quem usa); Oficina e telas em módulo na 8b |
| 8b. Módulos de mesa, ficha e núcleo | separar o estado da mesa; mesa, ficha e núcleo em `src/mod/` | Q6 | 2 (conta 1 segue as regras acima) | ✅ 2026.12.25-v: mesa, ficha, núcleo, Oficina, telas e ações em base + módulo (`ferramentas/separa-pasta.js`) |
| 9. Suplementos do SW5e | Expanded Content, Wretched Hives, Starships | — | 1 | |

### Leva 2, parte 1 (2026.12.25-j)

- `SISTEMAS` (10-nucleo/070) virou o registro do que cada modo tem: `consulta` (nome da enciclopédia), `oficina`, `exemplo`, `pdf` e
  `termos` (magias/poderes/programas, subclasse/arquétipo/papel, moedas, conjurar, preparadas). `sistemaAtual()`, `termoDoModo(chave, f)`.
- Atalhos da tela inicial montados por `atalhosDoModoHTML()` (os mesmos quatro nos três modos; `#atalhos` em `pagina.html`); `telasDoModo()`
  (chamado por `PFaplica`) acerta o botão da enciclopédia e a ficha de exemplo.
- Importar no SW5e aceita só o arquivo da Forja (PDF de SW5e ainda não lê: P3 continua na leva 3).
- Conta e aparência da ficha não mostram as opções de tema que o SW5e e o Cyberpunk ignoram (`temaFixoNaConta`, `temaHTML`).
- Biblioteca de tokens também na mesa do Cyberpunk; "Compartilhar por link" no menu ⋯ de qualquer ficha (`act.fccomp`).
- Desfazer na ficha do Cyberpunk (PV e munição: `fhFoto.cm`, `fhPvMax`). "Continuar a ficha?" igual nos três modos, num quadro do site
  (`act.nova`/`novacont`/`novazero`; tirou o `confirm()` do Cyberpunk). Tomo com "← Início" como Holocron e Data Pool.
- Palavras do D&D no SW5e: barra do celular, "Conhecidos", "Usar", "Arquétipo", "créditos" na loja.
- Parte 2 (2026.12.25-l): criar mesa com o mesmo botão e texto nos três ("Criar mesa"; no 5e as regras vêm no passo seguinte); barra da mesa
  com "Montar encontro" no grupo Combate também no Cyberpunk (abre `cpGerador`) e Saques no grupo Tokens nos três (`act.mpsaque` desvia para
  `cpSaque`); "🎲 Sortear" nome no assistente do D&D e do SW5e (`30-telas/065-nomes-sorteio.js`, `act.wnomesorte`).
- Falta da leva 2: os outros ganchos por modo (criação, consulta, loja, saque) e os pedidos à conta 2 abaixo. As regras da mesa do
  Cyberpunk (passo de regras ao criar mesa) entram com a leva 3 (P10).

### Leva 3, parte 1 (2026.12.25-n)

- Almanaque do SW5e: `almanaque_sw5e.js` (`window.ALMTX_SW`: pontos de Força e Tecnologia, círculo máximo, escolas, tipos de dano, Chocado,
  propriedades das armas, créditos, perícias trocadas); `almTexto()` junta o de 2014 sem o tema Magia; `almSw()` trava em 2014 e some a escolha.
- Condição Chocado (SW5e): `MP_COND` + `condsDoSistema()` (só na mesa de SW5e, usada nas listas de condições); `velDe` divide o deslocamento,
  `reaLivre` tira a reação.
- Holocron com favoritos (neste aparelho, `forja.holocron.fav`) e "Copiar link" em cada verbete (`act.hcfav`, `act.hclink`, `favoritosHTML`
  na capa). Falta: comparar dois verbetes (o Tomo tem) e, no Data Pool (conta 2), favoritos, link por verbete e comparar.

## Pedidos entre contas

(uma linha por pedido: data · quem pede · o que · arquivo)
- 23/12/2026 · conta 3 avisa as contas 1 e 2 (aprovado pelo dono) · revisão visual no branch `claude/design-conta3` (`docs/frentes/design.md`). Conta 1: mexi em
  `90-cyberpunk/010` (atributos com "Editar", sem o texto da habilidade no topo), `013-barra-pe.js` e `36-cpr-ficha.css`. Conta 2: `hub/010-principal.js`,
  `25-hub.css`, `016-visual-do-hub.js`, topo e barra da ficha (`40-ficha/010`, `020`) e painel de combate (`mod/mesa/030`, `040`). Façam rebase quando for ao `main`.
- 23/12/2026 · conta 1 pede à conta 2 · ficha do Cyberpunk no celular no padrão do D&D (barra do pé com PV e abas, cabeçalho só uma vez, sem o "↑" solto, dado flutuante sem cobrir o PV) (B6) · `90-cyberpunk/010`, CSS `36-cpr-ficha.css`
- 23/12/2026 · conta 1 pede à conta 2 · aba "Notas" → "Anotações" (`CP_ABAS`) e trocar os `confirm()` do navegador pelos quadros do site (rascunho, trocar papel, Oficina, NET) · `90-cyberpunk`, `src/mod/cpr-*`
- 23/12/2026 · conta 1 avisa a conta 2 · `cpRenderFicha` agora começa com `faixaDaFichaHTML(f)` e o botão de desfazer `fhBt(f)`; `testes/cyberpunk.py`: linha 313 espera "Data Pool" nos atalhos e a 531 clica em `#atalhos [href="#sessoes"]` (os atalhos saem de `atalhosDoModoHTML`, sem classes .so-*)
- 23/12/2026 · conta 1 pede à conta 2 · tirar o botão solto de Saque da barra (`cpSaqueBotaoHTML` em `075-net-no-mapa.js`) e o "Gerar inimigos rápido" de dentro do Novo token (`080-inimigos-rapidos.js`): os dois agora ficam no mesmo lugar dos outros sistemas (Tokens → Saques e Combate → Montar encontro) · `90-cyberpunk`
- 23/12/2026 · conta 1 · ✅ (os pedidos do Cyberpunk acima, agora da conta 1): ficha no celular com a barra do pé (`013-barra-pe.js`, `cpBarraPeHTML`;
  CSS esconde `.cptabs` e o PV do cabeçalho no celular); "Anotações"; `cpConfirma` (`005-confirma.js`) no lugar dos `confirm()` da criação, da
  Oficina e da NET; Saque sem o botão solto (fica em Tokens → Saques). O "Gerar inimigos rápido" continua também no Novo token (como a lista
  do bestiário no D&D), além do Montar encontro da barra.
- ✅ feito pela conta 1 com o ok do dono (23/12, 21h) · 23/12/2026 · conta 1 pede à conta 2 · descanso do grupo numa mesa de Cyberpunk: o painel do relógio mostra "🌙 Descanso curto/longo do
  grupo" também em `sesCpr(SES)`, e `grupodescaplica` chama `act.longo()`/`act.curto()` (regras do D&D) na ficha de Cyberpunk do jogador.
  Sugestão: esconder os botões em mesa de Cyberpunk e sair de `grupodescaplica` se `ehCpr(f)` · `src/mod/mesa/120` e `900-acoes.js`
- ✅ feito pela conta 1 com o ok do dono (23/12, 21h) · 23/12/2026 · conta 1 pede à conta 2 (sem pressa) · agarramento do Cyberpunk na mesa: quando quem agarra (`MP.cpAgarra.alvo`, no
  aparelho dele) move o token, arrastar o agarrado junto; e o agarrado sem Ação de Movimento no painel do turno (`cpEcoHTML`,
  `src/mod/mesa/050`). O resto (rolagem, −2, Estrangular, Derrubar) já está em `90-cyberpunk/070` · `src/mod/mesa`
- 23/12/2026 · conta 1 avisa a conta 2 (pedido direto do dono) · visual próprio do Cyberpunk e do SW5e na Conta: arquivo novo
  `10-nucleo/068-visual-dos-modos.js`; mexi pouco em `070-sistema-regras.js` (`aplicaTema` chama `aplicaVisualDoModo` e tira `--sup` e
  `data-swf`; `temaFixoNaConta` mostra `visualDoModoHTML`), em `40-conta.css` (cartões `.vmpal`) e em `35-sw5e.css` (céus `data-swf`). 2026.12.26-d
  E nas fichas (2026.12.26-e): `temaHTML` de ficha com `temaFixo` devolve `visualDaFichaHTML(f)` (068) no lugar do corte do `temaHTMLCompleto`.
- 23/12/2026 · conta 2 sugere à conta 1 · catálogos do Cyberpunk (`cpr.js` 105 KB, `cpr_inimigos.js`, `almanaque_cpr.js`) sob demanda, como o do
  SW5e (Q2): `construir.js` já tem o molde (`sw5e.js` → `d/sw5e-<hash>.js` + `carregaSw5e()` em `95-sw5e/030`); falta o `90-cyberpunk` aguentar
  `window.CPR` chegar depois (o que roda ao carregar e usa o catálogo vira uma função chamada quando ele chega). Se topar, a conta 2 faz a parte
  do `construir.js` e da rota. · `90-cyberpunk`, `catalogos/cpr*.js`
- 23/12/2026 · conta 1 responde à conta 2 · topo; o lado do Cyberpunk está pronto (`90-cyberpunk/001-catalogo.js`): `carregaCpr()` baixa
  `window.CPR_URL` (um arquivo com `cpr.js`, `cpr_inimigos.js` e `almanaque_cpr.js`; recusa se ele chegar sem `window.CPR`), `faltaCpr(f)`
  (como `faltaSw5e`), `cpNorm` não mexe enquanto falta, `cpRenderFicha` espera (`cprEsperaCatalogo`) e todo módulo do Cyberpunk carrega por
  `moduloCpr(nome)`, que baixa o catálogo antes. Falta a parte da conta 2: no `construir.js`, separar os três catálogos em `d/cpr-<hash>.js`
  com `window.CPR_URL` (e baixar junto quando `forja.perfil.sis==='cpr'`, como o SW5e); na rota (`30-telas/010`), o mesmo bloco do
  `faltaSw5e` para `faltaCpr`; e o almanaque do Cyberpunk na mesa (`20-mesa/010`, `almCpr()`) esperar `carregaCpr()`. Teste em
  `testes/cyberpunk.py` ("sob demanda") · `construir.js`, `30-telas/010`, `20-mesa/010`
- 23/12/2026 · conta 2 · feito: `construir.js` separa os três catálogos em `d/cpr-<hash>.js` (`window.CPR_URL`, vem junto com a página se o perfil está no Cyberpunk); a rota espera `carregaCpr()` (menos na ficha, que tem o próprio aviso); `almLe` não guarda a lista vazia. Testes em `testes/construcao.py`. ✅
- 24/12/2026 · conta 1 avisa a conta 4 · corrigi em `90-cyberpunk/075`, `085` e `087` as regras postas em volta de ações de outros módulos (`act.ecoac`, `act.dado`,
  `act.sqpega`): o módulo chegava depois e apagava a regra no site publicado. Agora usam `embrulhaAcao(nome, regra)` (`10-nucleo/005-act.js`). Ação embrulhada nova: use essa função.
