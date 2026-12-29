# Frente: Organização do código

Marcação de quem está na frente: branch `coordenacao` (`ANDAMENTO.md`).

- **Modernização em lote (22/12, conta 1, branch `claude/modernizar`)**: de 22,6% para 60,0%.
  - Formatação automática com Prettier (`.prettierrc.json`: largura 160, aspas simples, sem mexer no conteúdo dos textos com crase) em todo
    o `src/app/` menos `90-cyberpunk/` (`.prettierignore`). O commit de formatação está em `.git-blame-ignore-revs`.
  - 51 avisos antigos do verificador corrigidos (variáveis sem uso, valores iniciais que ninguém lia, `[, k]` virou `[undefined, k]`,
    duas funções antigas sem uso apagadas: `novoGrupoInvOld`, `ambBarHTML`). Sobram 5, todos no `90-cyberpunk/`.
  - +15 contas de D&D em `testes/calculos.py` (armaduras, escudo, sem proficiência, PV, iniciativa, espaços de mais classes, pacto).
  - Custo: o código do aplicativo ficou ~9% maior depois de comprimido (indentação); a construção não minifica. Se pesar, o próximo passo
    é tirar o espaço do começo das linhas no `construir.js` (cuidado com textos entre crases).
  - Próximo: módulos (Tomo como `src/mod/tomo/`), e nomes curtos virando nomes que se entendem, aos poucos.
- **Cyberpunk em módulos, leva M1 (22/12, conta 2, branch `claude/cpr-modulos`)**: de 68,1% para 68,5%.
  - Mercado Noturno virou `src/mod/cpr-mercado/` (só abre pelo botão; no app fica `act.cmkAbre`, que baixa o módulo e segue o pedido).
  - Abas Cyberware (esqueleto), Equipamento e Fluxovida viraram `src/mod/cpr-abas/`. No app ficam as caixas do cyberware (`CP_SLOTS`, `CPY`,
    `cpSlotDe`, `cpEhBase`, usados pelo combate) e `cpAbaDoModulo` (018), que mostra "Carregando…" se o módulo ainda não chegou; o módulo é pedido
    toda vez que uma ficha de Cyberpunk é desenhada (`cpAbasCarrega` no `cpDesenhaFicha`), então quase sempre já está lá ao tocar na aba.
  - Os dois módulos novos estão no formato do Prettier (`.prettierignore`). Nomes do app que só os módulos usam levam `/* exported */` no arquivo.
  - Próximo do Cyberpunk: Oficina de Cyberpunk e criação (presos a nomes globais: `cpRegistraCriacoes` no núcleo, `CPI/CPO` no combate), perseguição,
    veículos e token (painéis desenhados na hora pelo mapa), aba Papel com a NET.
- **Cyberpunk em módulos, leva M2 (22/12, conta 2, branch `claude/cpr-modulos2`)**: Oficina do Cyberpunk (`src/mod/cpr-oficina/`) e importar
  PDF de Cyberpunk (`src/mod/cpr-importar/`), os dois no formato do Prettier. Antes, a consulta virou `src/mod/cpr-datapool/`.
- **Modernização, leva 2 (22/12, conta 1, branch `claude/moderniza2`)**: de 60,0% para 65,2%.
  - Tomo das Brasas virou módulo (`src/mod/tomo/`, 69 KB a menos na primeira carga). No app ficam `desenhaTomo` (abre o módulo e
    mostra "Abrindo o Tomo…" na primeira vez) e `fichaDeExemplo` (ficha-modelo usada pelo módulo e pelos testes). `testes/tomo.py` carrega o
    módulo com `modulo('tomo').then(T=>Object.assign(window,T))`.
  - Módulo `importar` também no formato do Prettier (`testes/pdfs.py` lê o `PI_MOLDE` com espaço ao redor do `=`).
  - `ferramentas/quebra-html.js`: corta textos longos de HTML com crase em pedaços ligados por `+`, só entre `>` e `<` (o HTML montado
    é o mesmo). Rodado em `src/app` (menos Cyberpunk), `src/mod/importar` e `src/mod/tomo`: 260 textos. Depois, Prettier.
  - Testes das contas: 60 de 60 (meta atingida).
  - Correções de sistemas misturados (achadas por um agente verificador; teste novo `testes/sistemas_separados.py`, grupo 4):
    Oficina de tokens por sistema (`ftokMeus` usa `mundoDe(f)===modoDoSite()`), lixeira no token do personagem (`ftokapagar`,
    `TOKEN_CAMPOS`, `tokenDaFichaTemEstilo`) e tokens na Oficina do SW5e (`swOficinaTokensHTML`); assistente sempre com rascunho do sistema aberto
    (`desenhaAssistente`; `rgficha` em mesa de SW5e); subir de nível sugere classe do próprio mundo; loja, "Adicionar" e editores de D&D sem
    armaduras e itens do SW5e (`armaduraDoModo`, `ehPacoteSw`); homebrew do D&D fora das fichas de SW5e (`okHb`); catálogo de magias do D&D
    não manda ligar o SW5e; Oficina e bônus de item sem classes do SW5e (`classesDnd`); textos de SW5e no poder personalizado e no
    cartão de Regras.
- **Modernização, leva 3 (22/12, conta 1, branch `claude/moderniza3`)**:
  - `quebra-html.js` agora também corta textos com crase em espaços (sem `><` por perto) e frases longas com aspas (fora chaves de
    objeto, import/export e diretivas): mais 833 textos. Confere se o resultado ainda é JavaScript antes de gravar.
  - `ferramentas/compara-telas.py [commit]`: desenha 27 telas com o código do commit e com o da pasta atual e lista as que mudaram.
    Usar em toda mudança que não deveria mudar a tela (formatação, cortes, renomear). Nesta leva: `diferentes: []`.
  - Peso: o código do aplicativo ficou ~10% maior comprimido que antes da formatação (≈ +58 KB na primeira carga, já descontado o Tomo).
    Tirar a indentação na construção só devolveria ~24 KB (o gzip já comprime bem os espaços): não compensa trazer um leitor de JS
    para a construção agora.
  - Correções achadas por dois agentes verificadores (ficha de D&D e mesa), cada uma com teste:
    `testes/ficha_correcoes.py` (grupo 1) e `testes/mesa_sistemas.py` (grupo 3, banco falso).
    - Ficha: pacote da classe em 2024 perdia armadura e escudo (`criar` refaz a Defesa depois do pacote); cartão de PV abre com
      0 PV (`caido` em `cardMinDe`); `adicionaTalento` marca `aSem` quando o atributo já estava no teto e `tiraTalento` não baixa (no assistente,
      `aumentoAplicar` guarda `e.somou`); aumento de atributo obrigatório no passo 3 do assistente (`asiFalta`); descanso longo de 2014
      devolve metade dos dados de vida (`dadosDeVidaAposDescanso`); `hpd` marca falha com dano a 0 PV e morte com dano massivo.
    - Mesa: `abreMesa(id, trocarModo)` não troca o sistema ao recarregar fora da tela da mesa; regra "SW5e" nas mesas de SW5e
      (`regraOpcoes`, `regraForm(r, mundo)`; `regraAvisos`/`rgHb` não acusam fichas de SW5e); `mesaFichasAtualiza` refaz a lista de
      personagens quando as fichas chegam da nuvem; aviso de sistema com `SISTEMAS[...].nome`; saque por sistema (`sqSw`,
      `saqueItensDoSistema`, `saqueMoeda`: créditos no SW5e); Preparar e magia no ataque de oportunidade com pontos (`swPoderBarato`,
      `gastaMagia` modo `pontos`); Explosão de Terra com área (texto em `pt/poderes1.json`).
- **Modernização, leva 4 (22/12, conta 1, branch `claude/moderniza4`)**:
  - `50-oficina/010-homebrew.js` (78 KB) dividido em 9 arquivos por assunto, na mesma ordem (ver `src/README.md`).
  - Compartilhar criações virou o módulo `src/mod/compartilhar/`; no app ficam `abreCriacaoRecebida` (entrada), `CR_P`, `chatTx` e os setters
    `guardaCriacaoPendente` e `ofTipoMuda` (um módulo não muda nome global direto). As ações `crshare`, `crpara`, `crmesa` e `crguarda`
    carregam o módulo.
  - `ferramentas/renomear.js` e nomes novos: loja (`LOJA`, `precoTexto`, `itensDaLoja`...), Tomo (`TOMO`, `indiceDoTomo`,
    `verbeteDoTomo`, `corpoDoVerbete`...), Oficina (`GRUPOS_DA_OFICINA`, `cartaoDaOficinaHTML`, `personagensDoToken`...).
    `testes/cyberpunk.py` teve uma linha trocada (`ftokMeus` → `personagensDoToken`).
  - Correções (agente verificador; testes em `ficha_correcoes.py`): arma da Oficina guardava "arma" como tipo de dano (`equipamentoArma`);
    antecedente da Oficina sem o talento criado depois dele (`registraCriacoes` passa os talentos primeiro); ficha só leitura sem botões
    mortos (`roEscondeBotoes` desliga o que não está em `ACOES_SO_LEITURA`; CSS esconde os `.btn` desligados); visitar ficha compartilhada não
    grava o sistema (`INFO_SO_LEITURA.modoAntes`, volta no `versair`); duplicar não copia `compartilhada`; área de toque maior no celular.
  - Ficou para depois: item mágico da Oficina aparece no Tomo em "Equipamento". Cyberpunk (avisado à conta 2): ficha compartilhada
    não troca de aba nem rola dados (faltam as ações do Cyberpunk em `ACOES_SO_LEITURA`).

- **Organização do código** (pedido do dono, 21/12): leva 1 ✅ o `index.html` virou `src/` (106 arquivos, ver acima); a versão publicada
ficou byte a byte igual (mesmos hashes em `publico/d/`). Leva 2 ✅ (2026.12.23-d): CSS base em 8 arquivos por assunto; `act` cortado por área
(725 entradas do literal distribuídas pelos `900-acoes.js` conforme a pasta dos botões `data-a`; conferido no navegador: as mesmas 811 ações com o
mesmo código); modo Cyberpunk não baixa srd52/magtxt/srdmon (`dadosInicio`, `dadosMesa` só tokarte; `poeModo('dnd')` chama `dadosCarrega`).
Ficou de fora, de propósito: adiar os catálogos de Cyberpunk para quem joga D&D (~25 KB comprimidos; `cpRegistraCriacoes`/`cpArrumaFicha` usam `CPR` no carregamento)
e tirar os catálogos de D&D do Cyberpunk (o app lê `window.REGRAS` etc. ao carregar; seria uma reescrita grande). Próximo possível: `20-mesa/900-acoes.js`
(81 KB) por assunto da mesa.

**Leva 3 ✅ (2026.12.23-e): desempenho e terreno para duas contas.**
- Medição (`python ferramentas/medir.py`, celular com 4G lento e CPU 4× mais lenta, primeira visita): ~1 MB e ~6 s até a primeira tela,
  quase tudo rede (o app comprimido tem ~580 KB; catálogos ~315 KB). Minificar daria só ~15 KB sem renomear (~44 KB renomeando, arriscado): não feito.
- App em um script por pasta: quem volta depois de uma versão nova baixa só a página (~55 KB) + a pasta que mudou (17–226 KB comprimidos)
  em vez de ~640 KB. `APP_VER` em `app:00-versao` (gerado de `novidades/`), para que trocar de versão não mude o núcleo.
- Fase de início `aoIniciar`; `testes/ordem.js` no GitHub; `novidades/` + `ferramentas/versao.js`; CLAUDE.md enxuto, `docs/frentes/`, `docs/registro/`.

**Leva 4 ✅ (21/12): preparativos da modernização.** Regras em CLAUDE.md ("Modernização") e `src/README.md` ("Módulos").
- `testes/lint.js`: ESLint lendo todos os scripts como um programa só (o site é um espaço global) e os módulos à parte; avisos
  voltam para `src/arquivo:linha`. Começou com 61 avisos (contados em `testes/lint_base.json`); só falha se um arquivo ganhar avisos
  de uma regra. `--lista` mostra todos, `--atualiza` regrava a base depois de corrigir. Nomes de `window.X=` contam como definidos.
  Os 61 antigos (variáveis sem uso, arrays com buracos, atribuições inúteis) ficam para quem mexer em cada arquivo.
- `testes/calculos.py`: 27 contas da ficha (proficiência, modificadores, PV, CA sem armadura/monge/bárbaro, salvaguardas, perícias,
  passiva, espaços de magia, pacto, multiclasse 2014×2024) em ~3 s, no grupo 1 do GitHub.
- **Módulos:** `src/mod/<nome>/` = um módulo de JS (arquivos juntados em ordem). `montar.js` (`modulos()`, `mapaModulos()`) põe um
  `<script type="importmap">` antes do app (no index.html de teste com endereços `data:`); `construir.js` grava `d/mod-<nome>-<hash>.js`,
  põe o mapa na página e o hash dele na CSP. `modulo(nome)` em `10-nucleo/006-modulos.js` baixa na primeira vez e guarda a promessa.
  `sintaxe.js` confere módulos com `node --check`; `lint.js` acusa o código antigo que usar nome de dentro de um módulo.
- **Piloto:** o leitor de PDF de D&D (`80-importar`, 94 KB) virou `src/mod/importar/`; em `80-importar/010-carregar.js` ficou só o
  ouvinte do `#impf` (chama `modulo('importar').then(M=>M.pdfAbre(fl))`) e o fim do carregamento (`dadosInicio`, `aplicaPerfil`).
  O Cyberpunk usa `CPI.M=await modulo('importar')` e depois `CPI.M.pdfLe/pk_/piLinhas`. Ganho: ~38 KB comprimidos a menos na
  primeira visita. Testes ajustados: `pdf.py` (usa `PIM=` o módulo), `pdfs.py` (lê o molde de `src/mod/importar/`), `construcao.py`.

**Roteiro da modernização (de fora para dentro):** 1) Cyberpunk (`90-cyberpunk` → `mod/cyberpunk`, com cuidado: o modo é escolhido
no início e `cpArrumaFicha`/`cpRegistraCriacoes` rodam ao carregar; o que roda cedo fica no app). 2) Tomo (`70-tomo`). 3) Oficina. 4) telas.
5) mesa, ficha e núcleo, quando já tiverem testes pequenos cobrindo as contas. Cada um junto com um trabalho da frente dona da pasta.

**Próximos passos possíveis (ganho na primeira visita):**
- Carregar `20-mesa` (226 KB comprimidos, o maior pedaço) só ao entrar numa mesa. Precisa: nenhuma pasta posterior chamar função da mesa
  no carregamento (rode `testes/ordem.js` com a mesa no fim para ver) e guardas onde a ficha/oficina chamam funções da mesa fora dela.
- O mesmo para `80-importar` (37 KB) e `90-cyberpunk` (65 KB) para quem joga D&D.
- Catálogos de D&D (~315 KB) para quem joga Cyberpunk: o app lê `window.REGRAS` etc. ao carregar; seria uma reescrita grande.

**Medição da modernização** (`node ferramentas/modernizacao.js`; informar ao dono no fim de cada atualização):
| data | versão | total | legibilidade | módulos | avisos | testes |
|---|---|---|---|---|---|---|
| 21/12/2026 | 2026.12.23-m | 14,9% | 20,5% | 5,3% | 0/61 | 20/60 |
| 21/12/2026 | netrunning (Cyberpunk) | 15,4% | 21,1% | 6,0% | 0/61 | 20/60 |
| 21/12/2026 | NET na mesa e veículos (Cyberpunk) | 16,4% | 22,5% | 7,3% | 0/61 | 20/60 |
| 22/12/2026 | 2026.12.23-q (SW5e E1a) | 17,5% | 22,7% | 7,3% | 0/61 | 26/60 |
| 22/12/2026 | token de Cyberpunk | 17,6% | 22,9% | 7,3% | 0/61 | 26/60 |
| 22/12/2026 | token de Cyberpunk, leva 2 | 17,7% | 23,1% | 7,2% | 0/61 | 26/60 |
| 22/12/2026 | 2026.12.23-u (SW5e E1b) | 18,0% | 23,1% | 7,2% | 0/61 | 28/60 |
| 22/12/2026 | 2026.12.23-v (SW5e E1c) | 18,4% | 23,1% | 7,2% | 0/61 | 30/60 |
| 22/12/2026 | NET leva 2 e Oficina da Família (Cyberpunk) | 18,0% | 23,5% | 7,5% | 0/61 | 26/60 |
| 22/12/2026 | 2026.12.23-x (SW5e E2) | 20,2% | 23,9% | 7,5% | 0/61 | 38/60 |
| 22/12/2026 | ficha de Cyberpunk com barra lateral e armas de veículo | 20,7% | 24,5% | 7,4% | 1/61 | 38/60 |
| 22/12/2026 | 2026.12.23-z (SW5e E3) | 22,0% | 24,7% | 7,4% | 4/61 | 41/60 |
| 22/12/2026 | Cyberware, Equipamento e Fluxovida de Cyberpunk | 22,6% | 25,4% | 7,3% | 5/61 | 41/60 |
| 22/12/2026 | Modernização em lote: Prettier, 51 avisos, +15 contas | 60,0% | 70,6% | 6,2% | 56/61 | 56/60 |
| 22/12/2026 | Cyberpunk: perseguição, Encarada e ramos da NET | 60,1% | 70,7% | 6,4% | 56/61 | 56/60 |
| 22/12/2026 | Leva 2: Tomo em módulo, HTML longo cortado, correções entre sistemas | 65,2% | 77,9% | 10,1% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: correções da revisão | 65,3% | 77,9% | 10,3% | 56/61 | 60/60 |
| 22/12/2026 | Leva 3: frases e textos cortados, compara-telas, correções da ficha e da mesa | 67,2% | 81,7% | 10,3% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: NET no mapa e regras automáticas | 67,4% | 81,8% | 10,9% | 56/61 | 60/60 |
| 22/12/2026 | Leva 4: Oficina dividida, compartilhar em módulo, nomes novos, correções | 67,3% | 81,7% | 10,8% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: NET como combate | 68,1% | 82,1% | 13,2% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk em módulos (M1): Mercado Noturno e abas da ficha | 68,5% | 82,3% | 14,5% | 56/61 | 60/60 |
| 22/12/2026 | SW5e: manobras, formas de sabre, estilos e maestrias | 68,6% | 82,3% | 14,5% | 56/61 | 60/60 |
| 22/12/2026 | SW5e: Holocron temático e bestiário na mesa | 68,7% | 82,3% | 15,0% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: Data Pool em módulo, Oficina temática, revisão de fluxos | 68,8% | 82,5% | 15,0% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: netrunner inimigo com programas, revisão da Oficina e da criação | 68,9% | 82,5% | 15,0% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk em módulos (M2): Oficina e importar PDF; idiomas no Pacote Completo | 70,0% | 83,5% | 17,7% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: gerador e editor de inimigos (módulo novo) | 70,1% | 83,6% | 18,1% | 56/61 | 60/60 |
| 22/12/2026 | D&D: subclasses na mesa (fila da auditoria) | 70,1% | 83,7% | 18,0% | 56/61 | 60/60 |
| 22/12/2026 | Cyberpunk: assistente de criação em módulo, duplicar inimigo | 71,1% | 84,0% | 19,1% | 58/61 | 60/60 |
| 22/12/2026 | Cyberpunk: Ação Carnal no painel do turno, revisão dos inimigos | 71,1% | 84,0% | 19,1% | 58/61 | 60/60 |
| 22/12/2026 | D&D: loja completa e mais subclasses na mesa | 71,1% | 84,1% | 19,0% | 58/61 | 60/60 |
| 22/12/2026 | Cyberpunk: ataque do combate em módulo, revisão de sessão completa | 71,5% | 84,5% | 19,9% | 58/61 | 60/60 |
| 22/12/2026 | D&D: Galhos da Árvore, Passo Distante, Aljava Veloz | 71,5% | 84,5% | 19,8% | 58/61 | 60/60 |
| 22/12/2026 | Cyberpunk: saque próprio (módulo) | 71,6% | 84,6% | 20,1% | 58/61 | 60/60 |
| 22/12/2026 | Dados 3D na mesa (módulo dados3d) | 71,6% | 84,6% | 20,3% | 58/61 | 60/60 |
| 22/12/2026 | Cyberpunk: abas Papel, Personagem e Notas em módulo; ajustes de celular | 72,1% | 84,9% | 21,7% | 58/61 | 60/60 |
| 22/12/2026 | D&D: companheiro, Animar Objetos, Círculo de Poder | 72,1% | 84,9% | 21,6% | 58/61 | 60/60 |
| 22/12/2026 | Cyberpunk: Data Pool completo | 72,2% | 85,0% | 21,7% | 58/61 | 60/60 |

**CSS fora da página (2026.12.25-g, Q1 do plano):** `construir.js` junta todos os `<style>` da página, na mesma ordem, num arquivo
`publico/d/estilo-<hash>.css` e põe um `<link rel="stylesheet">` no lugar do primeiro (no `<head>`). A página publicada caiu de ~199 KB para 17 KB;
`testes/construcao.py` agora exige página < 60 KB, sem `<style>` e com o `estilo-*.css`. O `index.html` de teste (montar.js) continua com o CSS dentro.
| 22/12/2026 | Leva 1 da padronização (CSS fora da página, consertos) | 72,1% | 84,9% | 21,6% | 58/61 | 60/60 |
| 23/12/2026 | Leva 2 da padronização (parte 1) | 72,2% | 85,0% | 21,7% | 58/61 | 60/60 |
| 23/12/2026 | Cyberpunk: munição, saúde e mente | 72,3% | 85,1% | 22,2% | 58/61 | 60/60 |
| 23/12/2026 | Leva 4 (parte 1): concentração, Destruições, talentos de 2024 | 72,3% | 85,1% | 22,1% | 58/61 | 64/60 |
| 23/12/2026 | Leva 4 (parte 2): usar de novo, truques, Dissipar | 72,4% | 85,1% | 22,1% | 58/61 | 64/60 |
| 23/12/2026 | Cyberpunk: papéis sociais (C5) e escudo pelo equipamento | 72,6% | 85,1% | 22,0% | 59/61 | 64/60 |
| 23/12/2026 | Leva 8b: mesa, ficha, núcleo, Oficina, telas e ações em base + módulo | 82,4% | 85,2% | 61,0% | 59/61 | 64/60 |

**Leva 8b (módulos de mesa, ficha e núcleo), 23/12/2026, conta 2.** `ferramentas/separa-pasta.js <modulo>` (configuração em
`ferramentas/separa/*.json`) partiu seis pastas: o que o resto do site usa fica em `src/app/<pasta>/` (base), o resto vai para
`src/mod/<modulo>/` (mesa 699 KB, ficha 170, núcleo 55, Oficina 44, ações 31, telas 14). Pontes: `000-ponte.js` (núcleo: `007-ponte.js`)
com funções e ações provisórias; `999-ponte.js` no fim de cada módulo põe tudo no `window`/`act`. Mesa: baixada ao entrar numa mesa,
ou 3 s depois da primeira tela; os outros, 1 a 4 s depois. Página de teste (`forja.test`) carrega tudo junto; `?mesa=depois&...`
testa o sob demanda (`testes/mesa_preguicosa.py`). `ferramentas/dependencias.js <pasta>` lista quem usa os nomes de uma pasta.
Medição (`ferramentas/medir.py`, 4G lento): primeira tela de 1225 KB / 7,1 s para 928 KB / 5,6 s.
Cuidados: a base que chama uma função do módulo recebe `undefined` enquanto ele não chega (fora de uma mesa, por exemplo):
o que precisa de resposta fica na base (lista "ficam" de cada configuração). `lint.js` agora deixa os módulos mudarem `let` do site
e não acusa "sem uso" um nome que só os módulos usam.
Próximo: SW5e (catálogo de 528 KB) só para quem joga SW5e (Q2, leva 8a); diminuir a base da ficha e do núcleo aos poucos.
**Q2 (leva 8a), 23/12/2026, conta 2:** o catálogo do SW5e (`src/catalogos/sw5e.js`, 528 KB) sai do pacote de catálogos no site publicado
(`construir.js`: `d/sw5e-<hash>.js`, `window.SW5E_URL`). A página só o pede junto (`document.write` no código da página) quando o perfil
já está no modo SW5e; senão `carregaSw5e()` (95-sw5e/030) baixa na hora em que alguém troca para o SW5e, abre uma ficha de SW5e ou entra
numa mesa de SW5e (`route` e `desenhaFicha` esperam; `faltaSw5e(f)`), e `swRegistraTudo()` registra o conteúdo no motor e arruma as fichas
de SW5e com `norm` (que antes disso não mexe nelas). O registro virou funções: `swRegistraIdiomas`, `swRegistraOpcoesDeCombate`,
`swRegistraPesos`. Na página de teste o catálogo continua junto; `testes/construcao.py` testa o publicado. Primeira tela: 928 → 811 KB.

| 23/12/2026 | Subclasses mais jogadas (A14/A15) e SW5e sob demanda (Q2) | 82,2% | 85,3% | 60,2% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: equipe do Executivo pelo livro; papéis sociais em módulo | 82,3% | 85,4% | 60,5% | 59/61 | 64/60 |
| 23/12/2026 | Mais subclasses na mesa (2026.12.25-z) | 82,3% | 85,4% | 60,3% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: catálogo sob demanda (lado do Cyberpunk), tiro mirado e agarramento | 82,3% | 85,4% | 60,5% | 59/61 | 64/60 |
| 23/12/2026 | Catálogo do Cyberpunk sob demanda (2026.12.26-b); D&D: primeira tela 811 → 777 KB | 82,3% | 85,4% | 60,2% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: Data Pool com favoritos e link; Briga dos inimigos (2026.12.26-c) | 82,3% | 85,4% | 60,2% | 59/61 | 64/60 |
| 23/12/2026 | Visual do Cyberpunk e do SW5e na Conta (2026.12.26-d) | 82,2% | 85,5% | 60,0% | 59/61 | 64/60 |
| 23/12/2026 | Aparência própria nas fichas de Cyberpunk e SW5e (2026.12.26-e) | 82,2% | 85,5% | 59,9% | 59/61 | 64/60 |
| 23/12/2026 | Hub: apresentação, página principal, amigos, mensagens, mesas abertas (2026.12.26-f; módulo src/mod/hub) | 82,6% | 85,7% | 60,9% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: inimigos da Forja, encontros, visibilidade, Scanner (2026.12.26-h) | 82,6% | 85,8% | 60,7% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: reforço do policial (2026.12.26-k) | 82,6% | 85,9% | 60,7% | 59/61 | 64/60 |
| 23/12/2026 | Cyberpunk: descanso do grupo e agarramento na mesa (2026.12.26-l) | 82,6% | 85,9% | 60,7% | 59/61 | 64/60 |
| 23/12/2026 | Revisão visual (conta 3): gaveta de combate, menu, teclado, hub e apresentação | 82,6% | 85,9% | 60,6% | 59/61 | 64/60 |

**Abertura (24/12/2026, conta 1, branch `claude/visual-otimizacao`):**
- `src/abertura/010-primeira-tela.js`: código pequeno dentro da página (hash na CSP, `construir.js`) que mostra `#entrada` ao visitante antes de o
  aplicativo baixar e guarda um toque adiantado (`window.CLIQUE_GUARDADO`, refeito por `soltaCliqueGuardado` em `015-hub.js`, depois do `iniciaSupabase`).
  Não roda em `forja.test`.
- `emSegundoPlano(baixa, espera, precisa)` e `revisaSegundoPlano()` (`10-nucleo/001-inicio.js`) no lugar dos `setTimeout` das pontes: visitante não baixa ficha,
  Oficina, mesa nem dados pesados; a mesa só vem sozinha para quem tem mesa ou abre a Oficina (`precisaDaMesa`, `20-mesa/010`).
  Função da mesa usada fora dela precisa entrar em `MESA_SEMPRE` (foi o caso de `desenhaArteDosTokens`).
- Entrada sem desfoque: título, texto e botões aparecem na hora (`rvTexto`, `30-inicio.css`).
- Fundos animados em aparelho de toque: `FUNDO_LEVE`, `ESCALA_DO_FUNDO`, `INTERVALO_DO_FUNDO` (`30-telas/040`).
- Medido (celular, 4G lento, primeira visita): apresentação de 5,4 s para 2,5 s e de 1.533 KB para 930 KB; início do D&D de 6,9 s para 4,7 s; do Cyberpunk
  de 7,1 s para 5,0 s; do SW5e de 7,5 s para 5,6 s. Teste: `testes/abertura.py` (grupo 4).
- Próximo: separar o catálogo de D&D (300 KB) em essencial e detalhes; Cyberpunk (71 KB) fora do D&D; letras no próprio site.

**Modernização, leva 5 (24/12/2026, conta 4, branch `claude/moderniza5`):** de 82,5% para 89,5%.
- `90-cyberpunk/` e todos os módulos de `src/mod/` no formato do Prettier (`.prettierignore`; só o bestiário gerado fica de fora).
- `quebra-html.js` agora tira de dentro da crase um `${...}` comprido que com certeza é texto (condição, lista com `.join`): `ferramentas/texto-certo.js`
  diz quais. Só mexe em quem tem linha acima de 160. Legibilidade de 86,0% para 97,3%.
- `node ferramentas/mesmo-codigo.js [commit]`: prova que formatar e cortar textos não mudou o código (compara a árvore de cada arquivo). Rode depois de
  formatar ou cortar; vale para o site inteiro, ao contrário do `compara-telas.py`, que não desenha telas do Cyberpunk.
- Avisos do verificador zerados (`lint_base.json` vazio): qualquer aviso agora é novo.
- **Cyberpunk em base + módulo:** `src/app/90-cyberpunk/` ficou com o que a mesa, o núcleo e as telas usam (93 KB); a ficha, as ações e as contas dos
  módulos `cpr-*` e `net` são `src/mod/cyberpunk/` (113 KB), baixado só no modo Cyberpunk ou ao abrir algo dele. `moduloCpr` espera o módulo;
  `cpDesenhaFicha` provisória (`000-ponte.js`) avisa que está carregando. Quem joga D&D ou SW5e baixa ~36 KB comprimidos a menos.
  Testes em `testes/mesa_preguicosa.py` (`?cyberpunk=depois`).
- `separa-pasta.js`: o comentário que explica uma função agora vai junto com ela (antes ficava com a anterior).
- Falta: ~79 KB em linhas longas (tabelas do leitor de PDF, desenhos em data URI, expressões); nomes curtos do código antigo, que a porcentagem não mede;
  diminuir a base da ficha (238 KB) e do núcleo (306 KB).

| data | versão | total | legibilidade | módulos | avisos | testes |
|---|---|---|---|---|---|---|
| 24/12/2026 | Leva 5: Cyberpunk formatado e em base + módulo, textos cortados, avisos zerados | 89,5% | 97,3% | 63,6% | 61/61 | 67/60 |

**Pedaços (24/12/2026, conta 1):** medido nas 18 versões anteriores, cada publicação fazia quem joga baixar ~303 KB de novo: `mod-mesa` 91, núcleo 58, estilos 37,
ficha 35, Cyberpunk 20, catálogo só 17. Por isso a divisão do catálogo de D&D ficou para depois.
- `pedacos()` em `ferramentas/montar.js`: os arquivos de cada pasta do app e os estilos saem em grupos de até 60 KB (`app-10-nucleo-p2-<hash>.js`, `estilo-p3-<hash>.css`).
  Nada muda em `src/`. App e estilos: de 182 KB para 77 KB baixados de novo por versão (simulado no histórico); +19 KB numa primeira visita.
- **Atenção:** uma função agora só existe depois que o **pedaço** dela rodou, não a pasta toda. `node testes/ordem.js` confere por pedaço, e também acusa função passada ou
  guardada (sem chamar) antes de existir. `ehCpr`, `ehSw` e `mundoDe` foram para `10-nucleo/004-de-que-sistema.js` por isso.
- Módulo nunca começa a carregar durante a leitura dos scripts (nem na página de teste): entra por `aoIniciar`. Senão a ponte lida depois põe as ações provisórias por
  cima das de verdade (`mod/mesa` importa `mod/ficha`), e o botão parece não funcionar.
- Carga (`construir.js`): quem já joga baixa tudo na hora; o visitante baixa o código só depois dos estilos. Medido com HTTP/2 e 4G lento: apresentação de 3,8 s para 1,1 s.
  Com o aparelho vazio, o início do D&D e do Cyberpunk fica ~0,4 s mais lento (caso raro: quem chega num aparelho novo passa pela apresentação).
- As medidas de abertura da leva anterior usaram um servidor HTTP/1.1; com HTTP/2, como na Vercel, use os números daqui.
- **Módulos em pedaços (24/12/2026, conta 1):** mesa (18 pedaços), ficha (5), Cyberpunk (3) e núcleo (2), feitos ao montar (`pedacosDoModulo`); nada muda no jeito de escrever
  em `src/mod/`. Simulado nas 21 últimas versões: o código desses módulos baixado de novo cai de 148 KB para 64 KB por versão (comprimido); a primeira visita baixa 26 KB a mais.
  `modulo()` pede todos os pedaços de uma vez (`window.MODULOS_JUNTOS`, `modulepreload`): carregar a mesa num celular com 4G lento foi de 4,6 s para 3,2 s.
- As `999-ponte.js` perderam as listas de nomes (~1.200 linhas mantidas à mão, com ~170 funções faltando): o montador põe tudo no `window`.
- Página aberta desde antes de uma publicação: módulo que não existe mais → `modulo()` chama `verFaltouArquivo()` (`60-acoes/030`), que mostra na hora o aviso de atualizar.
- As ações da mesa (`900` sessão e preparar, `901` tokens, `902` combate, `903` mapa e som) e da ficha (`900` geral, `901` magias e formas, `902` loja e poderes) saíram em
  arquivos por assunto; maior pedaço agora: 79 KB (`mesa/040`). Ação nova vai no arquivo do assunto.
- **Letras no próprio site (O8, 24/12/2026):** `letras/*.woff2` (Manrope, Cinzel, Bricolage, Oxanium, Orbitron; licença em `letras/LICENCA.txt`), declaradas em
  `10-base/05-letras.css`; o `construir.js` grava com hash em `d/`. Abrir o site não pede mais nada ao Google. As letras opcionais de Personalizar continuam no Google
  (`carregaFonte`, quarto campo da lista). Letra nova do site: arquivo em `letras/`, uma linha no CSS e a lista sem o quarto campo.

**Leva 6 (24/12/2026, conta 4):** 65 nomes curtos do Cyberpunk trocados (lista em `cyberpunk.md`); `renomear.js --cyberpunk` mexe só na área dele e
`mesmo-codigo.js <commit> mapa.json` prova que só os nomes mudaram. `testes/calculos_cpr.py` (42 contas pela regra, grupo 1) e `cpCalcula` em funções
curtas. Corrigido: `cpArrumaFicha` rodava no arquivo 050, antes de uma constante do 088 existir, e as fichas guardadas não eram arrumadas ao abrir o
site; agora roda em `90-cyberpunk/099-fim-do-carregamento.js`, que tem de continuar sendo o último da pasta.

**Leva 7 (24/12/2026, branch `claude/moderniza7`): nomes do código inteiro.** Cerca de 1.700 nomes globais curtos ou cortados viraram nomes que se
entendem (`mpInfo` → `infoDoToken`, `sesPuxaRol` → `puxaRolagens`, `calc` → `calcula`, `save` → `salvaFicha`); lista completa em
`docs/nomes-antigos.md`. `renomear.js` agora vale para o site inteiro (análise de escopo, testes, documentação, nomes que os módulos
exportam) e `mesmo-codigo.js` prova que só os nomes mudaram. Ficaram como estão, de propósito: `act` (o objeto das ações), `d` (rolar dado),
`view`, `esc` e os prefixos `cp`/`cw` do Cyberpunk e `sw` do SW5e, que dizem de que modo é a função. Falta: variáveis locais de uma letra
dentro das funções antigas (cada função que for mexida sai melhor), funções muito longas e a base da ficha e do núcleo.

**Leva 8 (24/12/2026, branches `claude/moderniza8` e `claude/moderniza9`): funções compridas e variáveis locais.** Cerca de 2.400 variáveis de uma
ou duas letras ganharam nome (`nomes-locais.js`), com prova de que cada uso aponta para a mesma variável. Reescritas em passos com nome:
`calcula` (`10-nucleo/055-contas-da-ficha.js`; 9.000 fichas sorteadas, nenhuma diferença), `danosExtras` (`10-nucleo/081-danos-extras.js`;
5.000 fichas, nenhuma diferença), `rolaD20` (`10-nucleo/092-rolar-d20.js`), `conjuraMagia` (`src/mod/ficha/161-conjurar.js`), `cpFazAtaque`
(`src/mod/cpr-ataque`), `desenhaFicha` (uma função por aba) e `campoMudou` (tabela `REGRAS_DOS_CAMPOS`). Mais de cem trechos de outras
funções saíram com `extrai-funcao.js`. A janela de editar também (`src/mod/nucleo/085-salvar-edicao.js`). Falta: `piBloco` e `pdfEntende` (leitor de PDF, ~300 linhas cada), `opcoesDeAjuda` e as
funções de 100 a 150 linhas; diminuir a base da ficha e do núcleo.

**Dois enganos das levas 7 e 8, para não repetir:** (1) `const mesa = window; mesa.tokCols(...)` escapou do `renomear.js`, que só reconhece
`window.nome`: o tamanho da ficha deixou de chegar ao token entre a leva 7 e a 2026.12.27-a. Não dê apelido ao `window`. (2) três testes
(`loja`, `pastas`, `tamanho_personagem`) escreviam FALHA e terminavam como se tudo estivesse certo; agora terminam com erro. Todo teste
novo precisa sair com código diferente de zero quando falha.

**Leva 9 (24/12/2026, branch `claude/moderniza10`):** `danoNaFicha` em passos (`src/mod/mesa/131-dano-na-ficha.js`) e mais 21 trechos com nome (loja,
clima, sons, vantagem no ataque, golpes). Funções com mais de 80 linhas: de 97 para 59, quase todas telas em HTML ou os leitores de PDF.

| Data | Leva | Total | Legibilidade | Módulos | Avisos | Testes |
|---|---|---|---|---|---|---|
| 24/12/2026 | Levas 7 a 9: nomes, funções compridas, variáveis locais | 89,1% | 96,6% | 63,3% | 61/61 | 67/60 |

A porcentagem não sobe com nomes nem com funções menores (a medida só olha linhas longas, módulos, avisos e testes). O teto prático é
perto de 92%: a base que toda tela usa não pode virar módulo, e as linhas longas que sobram são tabelas e desenhos.

**Leva 10 (24/12/2026, branch `claude/moderniza11`):** `opcoesDeAjuda` virou a tabela `REGRAS_DE_AJUDA` (`20-mesa/091-ajudar-aliado.js`; 4.000 situações
sorteadas, nenhuma diferença); `monstroMagiaVai` e `cpCombateResolve` em passos. Falta, sem pressa: os leitores de PDF (`piBloco` e `pdfEntende`,
~300 linhas cada; só rodam ao importar e têm 82 conferências em `testes/pdf.py`) e telas em HTML de 80 a 150 linhas.

**Leva 11 (24/12/2026, branch `claude/moderniza12`):** os dois leitores de PDF foram reescritos em passos: `mod/importar/015-ler-bloco.js` (`piBloco`,
folha em bloco de estatísticas) e `021-montar-resumo.js` (`pdfEntende`; a leitura fica num objeto `r` com `campo()`, `marca()`, `usados`, `duvidas`).
Conferidos com 4.200 folhas alteradas ao acaso, lidas pelo código antigo e pelo novo: nenhuma diferença. As ~55 funções de 80 a 150 linhas foram
divididas; só `calcula` passa de 80 (85, quase tudo a lista do que ela devolve). Mudaram de forma, além de divididas: `SINAIS_DA_MESA` (o que cada
aviso entre telas faz, em `mod/mesa/020`), `EFEITOS_DO_ICE` (`mod/net/040`), `ACOES_DO_TURNO` (`mod/mesa/900-acoes.js`), `ACOES_DE_CLASSE_NO_TURNO`
(`mod/mesa/050`), `BOTOES_DE_RECURSO` (`40-ficha/030`), `FIM_DOS_GESTOS` (`mod/mesa/030`), `danoNoToken`, `levarDaLoja`, `aplicaSubida` e
`cpDanoAtaqueFicha`. O HTML montado no código passou por `ferramentas/arruma-html.js`: um pedaço por elemento da tela, sem somas aninhadas (linhas
acima de 160 caracteres: de 670 para menos de 200). Comparadas também as telas da ficha, da Oficina, do Tomo e do Cyberpunk com fichas sorteadas.

**Leva 12 (24/12/2026, branch `claude/moderniza13`):** 1.483 variáveis de uma ou duas letras que atravessavam 12 linhas ou mais ganharam nome
(`mesmo-codigo.js HEAD --locais`: nenhuma diferença). As que sobraram são de trechos curtos (`x => x.nome`), coordenadas (`x`, `y`) e contadores (`i`).
O checador agora também trata `(() => conta)()` como a própria conta. O que ainda daria ganho: diminuir a base da ficha e do núcleo (módulos em 63%).

**24/12/2026, conta 1 (D&D, leva 1):** 90,2% (antes 90,3%): código novo na base da ficha (`40-ficha/197`), escrito no formato novo.

**Testes do GitHub mais rápidos (25/12/2026, conta 3):** de ~13 min para ~3 min 30 s. O tempo ia em esperas fixas, com um teste por vez em máquinas de
4 processadores. Agora `testes/roda.py` divide os testes entre as 4 máquinas pelo tempo de cada um (`testes/tempos.json`) e roda 4 ao mesmo tempo.
- Teste novo entra sozinho: não é preciso registrar em lugar nenhum (o `ficha_pdf` estava fora dos grupos e nunca rodava no GitHub).
- `mesa` e `cyberpunk_mesa` rodam em partes, com a marca `# @parte N` no arquivo; as partes cobrem as mesmas verificações do arquivo inteiro.
- Qualquer teste que falhe tem uma segunda chance, sozinho. Se só passar nela, o GitHub mostra um aviso: vale investigar quando se repetir.
- `testes/grupo.sh` não é mais usado; ficou para não dar conflito nos branches abertos. Pode ser apagado quando eles entrarem no `main`.
- Para baixar mais: dividir `reacoes` e `janela` (~150 s cada) e trocar esperas fixas por esperar o que se quer ver.
- Mais máquinas não é o caminho: a conta roda no máximo 20 jobs ao mesmo tempo (cada envio usa 5) e várias contas enviam juntas.

**Leva 13 (25/12/2026, conta 4, branch `claude/moderniza-dnd-modulos`):** o código novo do D&D (blocos A a G e K) tinha entrado na base e baixado a
porcentagem de 90,2% para 89,2%. Agora 90,9%: 250 KB saíram da base (1.536 → 1.285 KB; 460 → 392 KB comprimida) para `mod/ficha` e `mod/mesa`.
- `ferramentas/leva-para-modulo.js` decide e move sozinho, e pode ser rodado de novo a cada bloco que entrar (regras no topo do arquivo e no `src/README.md`).
- `ACOES_DOS_LIVROS` ficou na base (os botões); o que cada um faz está em `PASSOS_DOS_LIVROS` (`mod/ficha/208`).
- O que ainda segura código na base: `desenhaFicha` (a ficha aparece antes do módulo), `reacaoLista` (a tela lista as reações rodando `reacaoFicha`) e `swAtira`.

**Otimização (25/12/2026, conta 3, branch `claude/otimizacao`):**
- **Publicação compactada:** `construir.js` passa o nosso código e o CSS por `ferramentas/compacta.js` (terser, no repositório em `ferramentas/terceiros/`, para a
  publicação não baixar nada). Tira comentários e espaços e encurta só variáveis locais; nomes de topo, propriedades e textos ficam. `src/` e o `index.html`
  de teste não mudam. Primeira visita ao D&D (`medir.py`, 4G lento): 880 → 739 KB e 5,4 → 4,8 s; ficha de exemplo 6,2 → 5,2 s. `SEM_COMPACTAR=1` desliga.
  Prova: a suíte inteira rodou contra o código compactado, sem diferença de comportamento.
- **Mesa:** o sinal `novo` do canal ao vivo (`SINAIS_DA_MESA`, `mod/mesa/020`) avisa rolagem, chat e imagem; cada um busca no banco o que pode ver.
  Antes chegavam em até 3 s, pela consulta repetida; agora na hora, e a consulta vira reserva de 12 s (3 s se o canal cair). Teste: `testes/novidades_da_mesa.py`.
- **Fichas e criações:** a conferência de minuto em minuto não roda com a aba escondida; roda ao voltar para ela. Era a consulta mais repetida do banco (42.943 vezes).
- Quem está logado abre a conexão com o banco enquanto o código chega (`preconnect`).
- **Medido e já bom, sem mudança:** quem volta abre em ~0,7 s (celular lento, tudo guardado); ficha redesenha em ~45 ms; mapa com 43 tokens, 7 ms.
- **Olhado e descartado:** dividir o catálogo de D&D (mudou em 2 de 42 versões); arte dos tokens (133 KB) sob demanda: vários botões gravam a arte na ficha e,
  se ela chegasse tarde, ficaria uma imagem incompleta salva.
- **Falta:** o catálogo de D&D (~290 KB) é o maior peso da primeira visita; separar o essencial dos textos. Índices em 4 chaves de `bloqueios`, `denuncias` e
  `pedidos_mesa` (aviso do Supabase, sem pressa: tabelas pequenas).

**Base enxuta (25/12/2026, conta 4):** `testes/base_enxuta.js`, no GitHub, falha quando passa de 3 KB o código da base que só os módulos usam. A regra dos
blocos mandava pôr tudo em `src/app/40-ficha/`; agora o código novo nasce em `src/mod/`. Porcentagem igual: 90,9%.

**Testes do GitHub, segunda leva (25/12/2026, conta 3):** do envio ao resultado, de ~4 min 30 s para ~3 min 10 s.
- Seis testes ao mesmo tempo por máquina (`--juntos 6`): eles quase só esperam. Com 16 vagas, a soma dos tempos (2.834 s) já dava 177 s por vaga;
  dividir melhor sozinho não resolveria.
- Mais partes (`# @parte N`): `reacoes`, `janela`, e uma a mais em `mesa` e `cyberpunk_mesa`. Mesmas verificações de antes (conferidas pelo nome).
- Teste novo: a duração é estimada pelas esperas escritas nele. `python testes/roda.py --aprende` copia os tempos reais da última execução verde do `main`.
- O workflow não reinstala mais pacotes do sistema (`--with-deps`): já vêm na máquina, e o servidor de pacotes às vezes segurava uma delas por 2 min.
- **Publicar:** `node ferramentas/publicar.js` faz rebase, testes, `main` e espera a Vercel. Não repete os testes quando o `main` andou só com documentação ou
  ferramenta que nem o site nem os testes usam (regra em `naoMudaNada`, conferida por `testes/publicar.js`; na dúvida, testa).
- Em aberto: repetir só parte dos testes quando o `main` andou em outra área do site (o dono pediu para deixar de lado até haver um jeito com menos risco).
- Teste que só passa na segunda vez aparece como aviso no GitHub. Quase sempre é espera fixa curta: troque por `wait_for_function`, como em `mapa.py` (TV).

**Velocidade de uso (25/12/2026, conta 4, branch `claude/uso-rapido`):** medida com `ferramentas/medir-uso.py` (celular lento, 15 fichas com foto), a
maior trava da tela por gesto: toque de PV 202 → 96 ms; toque no Inventário 588 → 89; abrir o Inventário 597 → 80; catálogo de magias 210 → 82;
loja 196 → 68; voltar à ficha 413 → 76.
- **Gravar no aparelho** (`gravaNoAparelho`, 10-nucleo/040) espera a pessoa parar de tocar e só reconverte a ficha que mudou; `gravaAgora` escreve já.
  Fechar, recarregar ou trocar de aba grava o que esperava. Quem mexe em `fichas` por fora de `salvaFicha` chama `gravaNoAparelho()` sem id.
- **"Ler mais"** (`ajustaResumos`, 60-acoes/010) media e mexia um texto por vez, refazendo a tela a cada um; agora prepara todos, mede todos, mostra.
- **Lista "Adicionar do catálogo"** (mais de mil opções) só é montada ao abrir (`encheCatalogoDeItens`). Loja e catálogo de magias: `content-visibility`.
- Ficha com foto (mais de 100 KB) sobe para a conta 2 s depois do último toque; sair da conta manda antes o que faltava (`enviaFichasPendentes`).
- **Medido e já bom:** sessão longa não acumula memória; mesa com 40 tokens parada não gasta nada, e o que sobra ao arrastar é pintura do navegador.
- **Olhado e descartado:** adiar o catálogo de D&D: as contas leem os textos das características, e só o Almanaque (17 KB) sairia sem risco.
- **Falta:** cada mudança ainda sobe a ficha inteira, com a foto. Guardar a foto separada pediria mudança no banco. Porcentagem: 90,9%.
- 25/12, tarde: 90,8% depois dos blocos H, I, J e das subclasses do Livro do Jogador (código novo já nos módulos).
- 25/12, fim do dia: 90,8% depois das subclasses dos livros oficiais (215).
- 25/12, noite: 90,8% depois dos livros de fãs (216).
- 25/12, noite: 90,7% depois do gestalt (054) e das classes de prestígio (217).
- 26/12, noite: 91,3% depois do rework das montarias (código novo em mod/ficha/197 e mod/mesa/156).
- 27/12, madrugada: 91,3% (igual) depois das armas empilhadas (10-nucleo/052).
- 27/12: 91,3% (igual) depois do arremesso, das fotos dos amigos e das investidas.
- 27/12: 91,3% (igual) depois da montaria na vez do dono e do filtro de ações (mod/mesa/056).
- 27/12: 91,3% (igual) depois do Escudo de Repulsão automático.
- 27/12: 91,3% (igual) depois das habilidades com janela e da Marca da Sentinela.
- 27/12: 91,3% (igual) depois do alcance de quem está montado.
- 27/12: 91,2% (era 91,3%) depois das magias sempre preparadas, das escolhas dos talentos e dos itens que reagem (40-ficha/161 e 214).
- 27/12: 91,3% (igual) depois dos botões da ficha que gastam a ação.
- 27/12: 91,2% (−0,1) depois do movimento, da visão e das vantagens lidos do texto e dos antecedentes de 2014 (contas da ficha, na base).
- 27/12: 91,2% (igual) depois do bárbaro dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do bardo dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do bruxo dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do clérigo dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do druida dos Novos Arquétipos.
- 27/12: 91,2% depois dos estilos e ordens com truques e do revide a qualquer dano.
- 27/12: 91,2% (igual) depois das evoluções das marcas do dragão.
- 27/12: 91,1% depois do Artífice de 2024.
- 27/12: 91,1% (igual) depois das reações de talento, espécie e item.
- 28/12: 91,1% (igual) depois da Capa do Deslocamento automática.
- 27/12: 91,2% (igual) depois do feiticeiro dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do guerreiro dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do ladino dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do mago dos Novos Arquétipos.
- 27/12: 91,2% (igual) depois do monge dos Novos Arquétipos.
- 27/12: 91,1% (igual) depois do paladino dos Novos Arquétipos.
- 27/12: 91,1% (igual) depois do patrulheiro dos Novos Arquétipos.
- 27/12: 91,1% (igual) depois dos traços de espécie.
- 28/12: 91,1% (igual) depois das subclasses do Livro do Jogador de 2024.
- 28/12: 91,1% (igual) depois das subclasses do Livro do Jogador de 2014.
- 28/12: 91,1% depois de o que faltava do Caldeirão de Tasha.
- 28/12: 91,1% depois de o que faltava do Guia de Xanathar.
- 28/12: 91,1% depois de outros livros oficiais antigos.
- 28/12: 91,1% depois de livros oficiais novos.
- 28/12: 91,1% depois de livros de fãs.
- 28/12: 91,1% (igual) depois dos itens do Arcana Unleashed.
- 28/12: 91,1% (igual) depois da segunda leva do Arcana Unleashed.
- 28/12: 91,1% (igual) depois da terceira leva do Arcana Unleashed e do Voto de Inimizade com alvo.
- 28/12: 91,1% depois do Cruzado e da Lâmina Wuju.
- 28/12: 91,1% (igual) depois dos antecedentes de quatro livros e das magias de Strixhaven.
- 28/12: 91,1% depois do "Ler tudo" da loja.
- 28/12: 91,1% depois da luta de teste do paladino (marca, áreas dos itens e avisos).
- 28/12: 91,1% depois da luta de teste do bruxo e do patrulheiro.
- 28/12: 91,1% (igual) depois do poço do Cruzado com limite; 19 contas de cura repetidas viraram uma função (`ganhaPv`).
- 28/12: 91,1% (igual) depois dos atalhos da mesa.
- 28/12: 91,1% depois da luta de teste do monge e do druida.
- 28/12: 91,1% depois dos poderes que ficavam à mão e do Místico na mesa.
- 28/12: 91,2% depois dos poderes que ficavam à mão e do Místico na mesa.
- 28/12: 91,2% (igual) depois dos poderes das classes de fãs e de prestígio.
- 28/12: 91,2% (igual) depois do dragão do Cavaleiro e das curas do Acadêmico.
- 28/12: 91,2% (igual) depois dos frascos e bombas, do familiar e das curas ao alcance.
- 29/12: 91,2% (igual) depois das perícias por efeito, do treino com armas e das auras das criaturas.
- 29/12: 91,2% (igual) depois das proficiências prometidas, do Totêmico, das armas à escolha e das manobras de fora.
- 29/12: 91,2% (igual) depois dos campos de texto que crescem.
