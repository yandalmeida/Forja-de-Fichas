# Forja de Fichas — memória do projeto

Este arquivo é lido automaticamente por toda sessão do Claude que abre este repositório, de qualquer conta.
Ele é a memória do projeto entre sessões. **Ao terminar uma tarefa, atualize as seções "Estado atual" e
"Registro de sessões" abaixo** e inclua este arquivo no mesmo commit do trabalho.

## O que é

Site em português (Brasil) para jogar D&D 5e (regras de 2014 e de 2024) e, desde a versão 2026.12.21-k, **Cyberpunk RED**.
Nome na interface: "A Forja". Na tela inicial a pessoa escolhe o sistema (D&D ou Cyberpunk RED) e o site inteiro muda.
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

- **`src/` é o código do site** (desde 21/12/2026; antes era um `index.html` só). Mapa e regras em `src/README.md`:
  - `src/pagina.html`: o HTML; cada `<!--@style ...-->`, `<!--@script ...-->`, `<!--@app app-->` vira um bloco.
  - `src/estilo/`: CSS (`10-base/10-icones.css` é gerado por `ferramentas/icones.py`).
  - `src/catalogos/<nome>.js`: um arquivo por catálogo (tracos, regras, magias, phb14, livros*, xge, tce, almanaque, cpr...).
  - `src/app/<NN-pasta>/<NNN-assunto>.js`: o aplicativo, **um script só cortado em pedaços**, juntado em ordem alfabética
    do caminho dentro de um bloco `{ }` (constantes de um arquivo valem nos seguintes). Pastas: 10-nucleo, 20-mesa, 30-telas,
    40-ficha, 50-oficina, 60-acoes, 70-tomo, 80-importar, 90-cyberpunk. Corte só entre comandos inteiros.
  - Ações: `act` nasce vazio em `src/app/10-nucleo/005-act.js`; cada pasta acrescenta as suas em `900-acoes.js` com `Object.assign(act,{...})`
    (ação nova vai para a pasta onde fica o botão `data-a`). O despachante de cliques está em `src/app/60-acoes/030-novidades.js`.
  - `const APP_VER='...'` fica em `src/app/10-nucleo/040-armazenamento-sincronizacao.js`.
  - Achar onde algo está: `grep -rn "nomeDaFuncao" src/` (ou `grep -rln`).
- `index.html` da raiz é **gerado** por `node ferramentas/montar.js` (está no `.gitignore`; não edite). Os testes de
  navegador abrem esse arquivo, então monte antes de rodá-los (o `testes/grupo.sh` já monta). `montar.js --conferir` diz se está em dia.
- `ferramentas/dividir.js`: transforma um `index.html` antigo (de arquivo único) em `src/`. Serve para levar para `src/` um branch
  feito antes da divisão: `node ferramentas/dividir.js velho.html /tmp/src-velho` e compare com `src/`.
- `construir.js`: roda na Vercel a cada publicação. Monta `src/` e divide em arquivos com hash em `publico/d/`,
  gera a CSP e copia `config.js`, `versao.json`, `novidades.json`. Não edite `publico/` (é gerado).
- `package.json`: só atalhos (`npm run montar|construir|sintaxe|testar`); o projeto não tem dependências.
- `config.js`: URL e chave publicável do Supabase (podem ser públicas; a proteção é a RLS).
- `banco/`: SQL do Supabase. `estrutura.sql` é a referência; os outros são migrações datadas, aplicadas à mão
  no painel do Supabase pelo dono. Cada migração tem um teste `testes/banco_*.mjs` (roda com PGlite).
- `lib/`: supabase.js e pdf.js (pdf.js só é baixado por quem importa PDF).
- `testes/`: `sintaxe.js`, testes de banco (`banco_*.mjs`) e testes de navegador em Python com Playwright
  (`*.py`, um por área). Telas de saída vão para `testes/saida/` (ignorado pelo git).
- `ferramentas/icones.py`: gera os ícones próprios (grava em `src/estilo/10-base/10-icones.css`).
- `.github/workflows/testes.yml`: roda todos os testes em push para `main` e `claude/**`, em paralelo: um job de banco/sintaxe e 4 grupos de
  navegador definidos em `testes/grupo.sh` (teste novo: ponha num grupo; `nome!` = tenta de novo se falhar). Rode local só os da área mexida.
- `testes/banco_falso.js` imita a RLS de `sessao_objs` (lista `OBJ_JOG` = `obj_de_jogador` do banco). Tipo novo de objeto que o jogador grava
  precisa entrar nos dois (migração + `OBJ_JOG`), senão o banco real recusa.

## Cyberpunk RED (modo de sistema)

- Design: `docs/superpowers/specs/2026-12-19-cyberpunk-red-design.md`; plano da etapa 1:
  `docs/superpowers/plans/2026-12-19-cyberpunk-red-etapa1.md`.
- Modo: `PF.sis` (`'dnd'` padrão ou `'cpr'`), lido por `modoSis()`, trocado por `poeModo(m)`; vira
  `data-sis` no `<html>`. CSS do tema em `:root[data-sis=cpr]`; elementos com `.so-dnd` / `.so-cpr` aparecem só num modo.
- Fichas de Cyberpunk têm `sis:'cpr'` e os dados em `f.cp` (ver o comentário no começo da seção
  `/* ================= CYBERPUNK RED ================= */`, perto do fim do aplicativo). **`ehCpr(f)` protege o D&D**:
  `norm` desvia para `cpNorm`, `renderFicha` para `cpRenderFicha`, `renderWz` para `cpWzRender`, `renderTomo` para
  `cpTomo`; a lista, o "continuar com", a mesa (`sesFichas`, `ftokMeus`) e o menu da ficha filtram por sistema.
  Qualquer código novo do D&D que percorra `fichas` precisa filtrar `!ehCpr(f)` (ou usar `fichasDoModo`).
- Catálogo: `src/catalogos/cpr.js` gerado por `python ferramentas/cpr/gera.py` (edite os dados no `gera.py` e rode
  o script; ele reescreve o arquivo). `src/catalogos/cpr_inimigos.js` vem de `ferramentas/cpr/inimigos.py`. Todo o código do modo fica em `src/app/90-cyberpunk/`. `ferramentas/cpr/modelos.json` tem os modelos de atributos lidos do livro.
- Testes: `testes/cyberpunk.py` (modo, convivência com o D&D, tema, catálogo, ficha, criação, Tomo, Oficina) e
  `testes/cyberpunk_pdf.py` (importar PDF e JSON).
- Fontes: https://cyberpunkred.wikidot.com (perícias, papéis, armas, armaduras), livro básico traduzido no Drive (pasta
  "Cyberpunk", PDF de 27 MB: o conector só lê até a página ~79 e não baixa arquivos acima de 10 MB) e o kit
  "Edgerunners Mission Kit" (lesões críticas, limiares de ferimento). Termos da ficha preenchível em português.

## Preferências do dono (como ele gosta de trabalhar)

- Dividir o trabalho em etapas ("levas") e, quando fizer sentido, usar agentes com funções separadas (design, verificador de código,
  quem corrige, quem procura melhorias). Economizar tokens sem perder qualidade: o objetivo é efetividade.
- Testes: rodar localmente só os da área mexida; o GitHub roda a suíte inteira.
- Ele autorizou seguir direto, sem pedir confirmação a cada passo, e publicar no `main` quando os testes passarem.
  Mudanças no banco continuam precisando do ok dele.
- Textos de regras sempre em português e com palavras próprias (nunca copiar livros).
- Ao terminar cada pedido: mostrar o resultado (capturas de tela quando é visual) e propor os próximos passos.

## Como trabalhar

1. Crie um branch `claude/<assunto-curto>` a partir do `main`.
2. Edite os arquivos de `src/` (e o que mais precisar). Nunca o `index.html` da raiz: ele é gerado.
3. **A cada mudança visível, publique uma versão nova**, nas três partes juntas, senão `testes/catalogo.py` falha:
   - `APP_VER` em `src/app/10-nucleo/040-armazenamento-sincronizacao.js`;
   - `versao.json`: `{"v": "<versão>", "t": "<título curto>"}`;
   - `novidades.json`: nova entrada **no topo**, com `v`, `data`, `titulo` e listas `novo` / `melhor` /
     `corrigido` (use só as que tiver). Texto para jogadores, simples, sem jargão técnico.
   - Formato da versão: `AAAA.MM.DD-letra` (ex.: `2026.12.21-d` → a próxima é `2026.12.21-e`). As versões
     precisam crescer sempre; não repita.
4. Rode pelo menos `node testes/sintaxe.js` (aponta arquivo e linha de `src/`), depois `node ferramentas/montar.js` e os testes Python da área mexida (precisam de
   `pip install playwright reportlab && playwright install chromium`). Mudança no banco: crie
   `banco/AAAA-MM-DD_assunto.sql` + `testes/banco_assunto.mjs` e adicione ao workflow.
5. Commits em português, curtos, descrevendo o resultado (ex.: "Importar PDF: blocos por fonte, espécie própria").
6. Envie o branch; quando os testes passarem no GitHub, junte ao `main` (a Vercel publica o `main`).
   Lembre o dono de aplicar no Supabase qualquer SQL novo da pasta `banco/`.

## Estado atual (atualize ao terminar)

- Versão publicada: **2026.12.23-c** — "Fundos novos no Cyberpunk" (21/12/2026). (Depois de `-z` a data sobe: 12.22-z → 12.23-a. As versões são comparadas como texto.)
- Testes do `main` passando no GitHub. Nenhum pull request aberto.
- Frentes em andamento:
  - **Organização do código** (pedido do dono, 21/12): leva 1 ✅ o `index.html` virou `src/` (106 arquivos, ver acima); a versão publicada
    ficou byte a byte igual (mesmos hashes em `publico/d/`). Leva 2 ✅ (2026.12.23-d): CSS base em 8 arquivos por assunto; `act` cortado por área
    (725 entradas do literal distribuídas pelos `900-acoes.js` conforme a pasta dos botões `data-a`; conferido no navegador: as mesmas 811 ações com o
    mesmo código); modo Cyberpunk não baixa srd52/magtxt/srdmon (`dadosInicio`, `dadosMesa` só tokarte; `poeModo('dnd')` chama `dadosCarrega`).
    Ficou de fora, de propósito: adiar os catálogos de Cyberpunk para quem joga D&D (~25 KB comprimidos; `cpHbInject`/`cpNorm` usam `CPR` no carregamento)
    e tirar os catálogos de D&D do Cyberpunk (o app lê `window.REGRAS` etc. ao carregar; seria uma reescrita grande). Próximo possível: `20-mesa/900-acoes.js`
    (81 KB) por assunto da mesa.
  - **Cyberpunk RED, etapa 1 (ficha) entregue e completada com o livro** (2026.12.21-l): pacotes de perícias, armas, equipamento,
    roupas e cyberware dos 10 papéis (Ratos de Rua e Edgerunners) em `ferramentas/cpr/pacotes.py`, catálogo de cyberware (`CPR.CYBER`),
    lesões críticas completas 2d6 com reparo e tratamento. Conferidos no livro: 86 pontos de perícia e custos de PM (nível × 20, ×2
    dobra; Habilidade do Papel × 60). "Tocar Instrumento" não é ×2 (estava errado). O livro todo está em texto em
    `/home/claude/livro/core.txt` só na sessão que o recebeu; peça os PDFs ao dono se precisar de novo (o do Drive passa de 10 MB).
    Fundo animado do modo (`CF`, `cfIni`, chuva neon em `#cpfundo`) e reação ao d10 (`cfEvento`, `body[data-d10]`).
    **Pedido do dono (20/12): arrumar o visual em 3 etapas.** 1) ✅ ficha em abas (`CP_ABAS`, `cpTab`, `cpAbaHTML`) e perícias em
    colunas sem buracos (2026.12.21-m). 2) ✅ aba Combate (`cpCombateHTML`, `cpRecebe` com armadura/cabeça/arma branca, `cpCritRola`,
    `cpIni`, `cpBrigaDano`) (2026.12.21-n). 3) ✅ criação mais limpa: passos com nome (`.cpstep`, `cwIr`), cartões de método/papel,
    Fluxovida em grupos, revisão completa (2026.12.21-o). As 3 etapas do pedido estão feitas.
    **Segundo pedido (20/12), em 3 etapas:** 1) ✅ sessões bloqueadas no modo cpr (rota, botão "Voltar à mesa", chat), busca de
    perícia (`CPB`, `cpBuscaAplica`), perícias em 3 colunas equilibradas (`cpColunas`) (2026.12.21-p). 2) ✅ aba do Papel (`cpPapelHTML`;
    `CP_SOL`, `CP_ESP`, `CP_DROGAS`, `CP_FAIXAS`, `CP_PAPEL_REGRA`; dados em `f.cp.sol/esp/med/papelNt`), descrições (`CPB.desc`) (2026.12.21-q).
    3) ✅ aba Personagem (`cpPersoHTML`, `f.cp.apar`, retrato em `f.foto`) e visual da ficha (`f.tema.cor/anel/cpf`, `CP_FUNDOS`,
    `data-cpf` no `<html>`) (2026.12.21-r). As 3 etapas do segundo pedido estão feitas.
    **Terceiro pedido (20/12):** polir ficha e criação inspirando-se no D&D, depois **Oficina e importar PDF de Cyberpunk**.
    1) ✅ listas por papel (`CP_LISTA`, `f.cp.lista`) e histórico de PM (`f.cp.pmLog`, `cpPmHTML`) (2026.12.21-s).
    2) ✅ criação com resumo lateral (`.cpwres`), apelido e sortear nome (`cwNomeAle`) (2026.12.21-t). 3) ✅ Oficina de Cyberpunk
    (`cpOficina`, `CPO_T`, criações em `HB` com tipo `cpr_arma/cpr_armd/cpr_cyber/cpr_item`, injetadas em `CPR.*` por `cpHbInject`
    com chave `hb_<id>`; `cpHbInject` roda dentro de `injectHB`, no carregamento: não use constantes da seção cpr nela) (2026.12.21-u). 4) ✅ importar PDF de Cyberpunk
    (`cpPdfAbre`, `cpPdfEntende` com `CPI_AT`/`CPI_PER`/`CPI_PAPEL` em inglês e português, tela `cpPdfTela`, `act.cpiCria`; JSON com
    `sis:'cpr'` em `doimport`; teste `testes/cyberpunk_pdf.py`) (2026.12.21-v). As 4 etapas do terceiro pedido estão feitas.
    **Fontes (livros) no Cyberpunk** (2026.12.21-w): `CPR.FONTES` (`core`, `cemk`), `CPR.SRC` marca chave → fonte; `f.cp.fontes`
    (sempre com 'core'), `cw.fontes` na criação; `cpFok(fontes,k)` filtra catálogos. Conteúdo do Edgerunners Mission Kit em
    `ferramentas/cpr/cemk.py` (armas, cyberware, itens em `CPR.ITENS0`, `QUICKHACKS`, `HUM_PERDA/GANHO`, `REL_CEMK`). Para um livro novo:
    um arquivo como o cemk.py, a fonte em `FONTES` e as chaves em `SRC`. Na sua pasta do Drive só existem o livro básico e o kit.
    **Quarto pedido (20/12), em 3 etapas:** 1) ✅ atalhos na mesma ordem nos dois modos; etiqueta EMK virou `.cpemk` (colidia com a
    lista do pacote `.cpkit`); Neuroport grátis com o kit (`cw.neuro`, caixa no passo Equipamento, `cpCria` põe custo 0 e Hum. 0);
    quickhacks trancados pelo nível de Interface (`cpQhNivel`); `CP_KIT_PAPEL` com os ajustes dos papéis nos anos 2070 (2026.12.21-x).
    2) ✅ quadro "Ganhar ou perder Humanidade" (`cpHumAj`, `cpHumZera`, saldo em `f.cp.humOutro`); quickhack na Oficina (tipo `cpr_qh`,
    `dv`; `cpHbInject` guarda a lista do livro em `CPR.QH0` e acrescenta `[nome ✦,dv,tx,'hb_id']`) (2026.12.21-y). 3) ✅ conta inteira da
    rolagem (`cpConta(r,termos)` usada por `cpMostra`, `cpIni` e `cpDanoRola`) (2026.12.21-z).
    **Importar PDF de Cyberpunk polido com duas fichas reais do dono** (2026.12.22-a): `cpPdfCampos(D)` lê pelos nomes dos campos a folha
    preenchível brasileira (`CPI_PT_PER`: NVL 1..72 na ordem da folha; cyberware por parte com DADOS 1..56; caixas "Caixa de seleção 1..8" = peça base;
    equipamento 17..19 usa NOTAS EQUIPAMENTOS 19..21, e 17/18 são munição/dinheiro) e a oficial em inglês (`CPI_EN_PER`: LVL<perícia>, LVL..LVL_8 = idiomas,
    especialistas, ciências, instrumentos; nunca os campos Total). `cpiAcha` + `CPI_ALI` casam armas/armaduras/cyberware (nomes em inglês) com o catálogo;
    Neuroport vale como Link Neural e entra com Hum. 0; Humanidade da folha vira o saldo `humOutro`; `cpiPapelFluxo` casa o parágrafo da Fluxovida do papel
    com as tabelas frase a frase (só com folga). Avisos na conferência: `cpiAvisos`. Testes com folhas falsas de mesmos nomes em `testes/cyberpunk_pdf.py`.
    **Aba Cyberware como a folha** (2026.12.22-b): `CP_SLOTS` (id, título, parte, lado, peça base), `cpCyberHTML` (4 colunas, esqueleto `cpEsqueleto`
    no meio), `cpSlotDe`, `cpEhBase` (Neuroport vale como Link Neural), estado `CPY` (peça aberta, caixa adicionando), ações `cpCyAbre/cpCyNovo/cpCyBase`,
    `select[data-cyadd]`. Peças têm `lado` ('esq'/'dir'/''); nova parte `Borgware`.
    **Mesa de Cyberpunk** — desenho em `docs/superpowers/specs/2026-12-20-cyberpunk-mesa-design.md` (3 etapas). 1) ✅ mesa básica (2026.12.22-c):
    `sesCpr(s)` (tema.sis==='cpr'); `sesFichas` e a lista de mesas por sistema; `sesAbrir`/`route` põem o site no sistema da mesa; `cpMesaCard`;
    `mpFicha` usa `cpCalc` e põe o PB do corpo em `c.ca`; `cpIniTok` (REF+1d10+Kerenzikov+Reação do Solo; PNJ usa `dados.ref`); `cpDanoNaFicha`;
    escondidos no cpr: regras/almanaque, encontros, salvaguarda, SRD/HB, covil, concentração (`concMudou`) e `mortePrompt`. Teste `testes/cyberpunk_mesa.py`.
    Almanaque de Cyberpunk (2026.12.22-d): bloco `<script>/* almanaque_cpr.js */` com `window.ALMTX_CPR` (mesmo formato do almanaque.js); `almCpr()` (modo cpr)
    troca o texto em `almLe`, esconde 2024/2014; a aba Regras da mesa volta numa mesa de Cyberpunk.
    2) ✅ combate automático (2026.12.22-e): `CP_DVT`/`CP_FAIXA` (tabela de DV por alcance), `CP_CC`, `CP_TIPO_K` + `cpArmaTipo`, `cpMetros` (quadrado = 2 m),
    `cpAtqModalHTML`/`cpAtqVai` (jogador: armas da ficha; mestre: PNJ selecionado com tipo/base/dano em `dados.atq/dano`), obj `cpa` (ataque) e `cpd`
    (defesa, `-d` do defensor ou `-x` rolada pelo atacante após `CP_DEF_MS`=25 s), `cpDefPrompt`, `cpCombProcessa` (em moRender e moTick), `cpDanoMesa` →
    `danoAplica(..., q={cp:{loc,meio,cr}})` → `cpDanoAtqFicha` / `cpDanoAtqTok` (`cpPassa`: PB, metade, desgaste, cabeça ×2; lesão com +5; mortal = lesão a cada
    acerto). Resistência à Morte: `f.cp.morteN` (sobe a cada teste, zera com PV ≥ 1), `f.cp.morto`, `cpMorteVez` no começo do turno. Toast fica com `fica:true`.
    Ajustes (2026.12.22-f), achados testando + auditoria da mesa: `cpRenderFicha` escreve no painel `#fichaRapB` quando aberto (FR) e os eventos cp usam
    `:is(#v-ficha,#fichaRapB)`; `frCab` com PV/PB; `cpEcoHTML` (Ação + Movimento MOV×2, Correr, Levantar), `velDe` cpr, `ecoPede` cpr, `cpGastaAtq` (CDT 2 =
    dois ataques por ação); `cpatq` passa por `cbPode` (combate ativo e na vez); guardas `sesCpr(SES)` em oaQuem/movReage/atkReage/desReage/conjReage/reacOpc/
    auraPub/tokAuras/concMinha/zonaVigia; `inimeu` e `dsfFicha0` com ramo cpr; painel do PNJ com `dados.ca/cab/ref/esq/mov`; config do combate filtrada.
    3) Etapa 3 em levas. Leva 1 ✅ (2026.12.22-i): `window.CPR_INI` (bloco `cpr_inimigos.js` gerado por `ferramentas/cpr/inimigos.py` a partir de `inimigos.json`;
    10 inimigos do livro, Oficial de Segurança com o −2 da armadura), chips no `mpTokModalHTML` (`act.cpInimigo`, `MP.tkIni`, `cpIniDados`), armas no token
    (`dados.armas`, `#cpq-w`, `act.cpPnjRec`), penalidade de ferimento do PNJ (`cpPnjMod`). Leva 2 ✅ (2026.12.22-j): `cpModos(a,tp)` (tags do catálogo/PNJ),
    `#cpq-m`, `CP_DVA`/`cpDVA`, `cpArea`; `cpAtqVai` com modo auto (perícia `automatica`, PNJ `dados.aut`, 10 balas, `arma.amax`), sup (sem alvo, publica
    quem testa Concentração), exp (DV 13, vários alvos a 6 m) e área (5×5 quadrados em volta do alvo); grupo `d.g` com um dano só em `cpDanoMesa`.
    Leva 3 ✅ (2026.12.22-k): `CP_CRIT_FX`/`cpCritMods` (lesões em `cpCalc`: `c.lz`, `c.mod`, MOV; `semEsq` em `cpDefDe`), Solo `falha`
    (`cpRola(base,rnd,semImp)`), `defl` (`cpDanoAtqFicha`, `f.cp.deflR`), `fraco` (`cpDanoMesa`, `f.cp.fracoR`), `cpRodada()`; Estabilizar (`ecoac` 'estab').
    **Falta da etapa 3:** cobertura (PV da cobertura), arremessar granada (DES + Atletismo, 25 m), PNJ próprio na Oficina. Depois: netrunning e veículos.
    Falta do livro: lista completa do Mercado Noturno (equipamento com preços como catálogo), programas de netrunning, veículos, moda
    com preços. Depois da mesa: netrunning e veículos.
  - **Automação das classes de D&D na mesa** (pente fino pedido pelo dono, 21/12): feito em 2026.12.22-o a -x (paladino, clérigo, druida, bárbaro,
    guerreiro, monge, ladino, bardo, feiticeiro, patrulheiro, bruxo, mago; Maestria em Armas). Falta: Crítico Brutal (2014), Sentido Divino,
    Vínculo Vital do corcel; depois **subclasses e magias mais usadas** (invocar criaturas, buffs/debuffs com duração, controle de área).
  - **Repaginada da ficha** (2026.12.23-a/-b): barra lateral, cartões que recolhem, dicas, características em resumo, filtros de magias.
    Ideias seguintes, se o dono pedir: Inventário e Personagem no mesmo estilo; a mesma barra no painel rápido da mesa.
  - **Conferir o conteúdo de 2014** e separar das versões de 2024. **Fonte de referência: https://dnd5e.wikidot.com**
    (páginas `classe:subclasse`, ex. `bard:spirits`, `cleric:grave`; espécies em `lineage:nome`). Método: ler a
    página, comparar com a entrada em `src/catalogos/` (níveis, números, alcances, ação, usos, recarga, magias do
    domínio) e corrigir só o que difere ou falta, em texto próprio em português; criar `rs` (contador) quando a
    característica tem usos. Uma classe por vez, na ordem do wikidot; uma versão nova por rodada, com um teste em
    `testes/nivel.py` guardando o que mudou de mecânica.
    - Achar a subclasse: `grep -rno "[a-z_0-9]*:{n:'Colégio[^']*'" src/catalogos/` (troque pelo prefixo da classe).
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
    Polido em 21/12 com 4 fichas reais do dono (método: `roda.py` importa e grava JSON; um agente por ficha compara com o PDF):
    folha brasileira 2014 (`rb*`/`res*`, `arma N`/`bonus N`/`danotipo N`, `turques`), bloco sem classe escrita (classe por "nível de X"),
    armadura entre parênteses da CA, moedas em linha (`moLinha`), subclasse por nome e pelos nomes de 2014 em ficha de 2024.
    Ficou para depois: escolhas de classe (`f.esc`, ex. Ordem Divina → Taumaturgo) e ataque com atributo + bônus (`piAfina`).
- Banco (Supabase, projeto "Forja de Fichas", id `erokmoennpnvsniqxpzz`, região sa-east-1): **todas as migrações da pasta
  `banco/` estão aplicadas**, até `2026-12-21_pv_publico.sql` (aplicadas pelo conector com o ok do dono em 21/12/2026: `objs_cyberpunk` libera `cpa`/`cpd`;
  `pv_publico` põe `card.pv` = `data.pvPub` {a,m,t,ca} na `membros_sessao` para fichas privadas; `save(f)` grava `pvPub`, `mpInfo` usa `cd_.pv`).
  Quando a sessão tem o conector do Supabase, dá para conferir objetos com consultas só de leitura
  (`execute_sql`). Mudanças no banco: só com o ok do dono, e sempre com o arquivo SQL e o teste no repositório.

## Registro de sessões (mais novo primeiro; uma ou duas linhas cada)

- 2026-12-21 — Versão 2026.12.23-d (organização, leva 2): `src/estilo/10-base/` em 8 arquivos; `act` nasce em `10-nucleo/005-act.js` e cada área tem `900-acoes.js`
  (corte feito por script com acorn, votando pela pasta dos `data-a`; ficam em 60-acoes as chaves repetidas, não-funções e as que outro arquivo muda); Cyberpunk
  carrega só `tokarte` (`dadosUm` guarda cada URL; teste em `construcao.py`); `cyberpunk_mesa!` tenta de novo no grupo 1.

- 2026-12-21 — Código dividido em `src/` (sem versão nova: nada muda para o jogador). `ferramentas/montar.js` (src → index.html, também usado por
  `construir.js` e `testes/sintaxe.js`, que agora aponta arquivo e linha), `ferramentas/dividir.js` (index.html antigo → src, confere ida e volta),
  `index.html` no `.gitignore`, `grupo.sh` monta antes dos testes, geradores (`cpr/gera.py`, `cpr/inimigos.py`, `icones.py`) gravam em `src/`, `src/README.md`, `package.json`.

- 2026-12-21 — Versão 2026.12.23-c: fundos da ficha cpr refeitos (`CP_FUNDOS`: grade padrão, chuva, cidade (SVG de skyline em data URI), circuito, crt, hex, liso; os antigos neon/corp/sangue caem na grade);
  PM: `act.cpPmTira` (registra valor negativo 'PM tirados').

- 2026-12-21 — Versão 2026.12.23-b: segunda leva da repaginada. `CDEF` (combate|Pontos de Vida, geral|Atributos) recolhidos por padrão quando `largo()` (≥1180), `CABRE` guarda os abertos à mão, `cardRes` põe resumo `.cres` no título;
  Geral em uma coluna (`.cols1`, `display:contents`, perícias em 2 colunas; `equilibra` ignora `.cols1`); Características: `f.semDesc!==false` = resumo de 1 linha (toque no texto abre), busca `#ft-q`/`ftFiltra`;
  Magias: `#mg-q` + chips `mgk` (`MGF`, `mgFiltra`).

- 2026-12-21 — Versão 2026.12.23-a: ficha repaginada (pedido do dono). `fladoHTML` (barra lateral: PV + `act.flhp` via `HPV_OV`/`hpvLe`, números, atributos/salv., recursos, descansos) entra em
  `.flay>.flado` + `.flmain` no fim do `renderFicha` (não no painel rápido da mesa); ≥1180px fica fixa e esconde `.stats`; menor: botão ☰ Resumo (`act.flabre`, modal re-renderizado);
  cartões recolhem pelo título (`cardsMin`, `CMIN` em localStorage `forja.cardMin`); textos de ajuda com classe `.dica`, visíveis com `PF.dicas` (`act.dicas`, classe `dicas` no html).
  Seletores `#v-ficha>.tabs` também valem para `#v-ficha .flmain>.tabs`.

- 2026-12-21 — Versão 2026.12.22-z: pastas na Oficina (pedido do dono). `h.pasta` = caminho 'Grupo/Pasta' em cada criação; pastas vazias em `PF.ofP[tipo]` (vão para a conta com o perfil);
  `ofPastas`, `ofArvoreHTML`/`ofPastaHTML`/`ofCardHTML`, `ofMove`, arrastar e soltar (`data-ofid`/`data-ofdrop`), fechadas em `localStorage forja.ofFecha`; ações `ofpto/ofpnova/ofpren/ofpdel/ofmover`;
  filtro `#tk-mp` (`tkMonFiltra`) nos monstros da mesa. Teste `testes/pastas.py` (grupo 3). Próxima versão depois de -z: subir a data (2026.12.23-a).

- 2026-12-21 — Versão 2026.12.22-y: Loja do inventário (pedido do dono; pausa no pente fino das classes). Bloco `LOJA DO INVENTÁRIO` antes de `addItem`: preços `LJ_WP/LJ_AR/LJ_EQ/LJ_RAR`,
  `ljItens` (WP, ARM, escudo, TL.I), estado `LJ` (cat, q, rar, cesta, pagar, ab), `ljHTML/ljGradeHTML/ljCestaHTML`, `ljPaga` (troco PO/PP/PC), `ljLeva`; ações `ljabre/ljcat/ljrar/ljadd/ljq/ljdel/ljpag/ljver/ljok`;
  CSS `.loja`/`.lj-*`; teste `testes/loja.py` (grupo 4). Próximo, quando o dono pedir: voltar ao pente fino (subclasses e magias).

- 2026-12-21 — Versão 2026.12.22-x: Metamagia (`METAL()` lê ESC.G metamagia, `META_CUSTO`, `metaHTML` no castMenu, `act.metasel`, `metaGasta` no `docast`; Acelerada troca `CB.mag.g.tp` para 'bo');
  Fonte de Magia (`act.fonte/fonteOk`; espaço criado = `f.slots[lv]` negativo, some no descanso longo). Falta da auditoria: Intervenção Divina, Crítico Brutal, Sentido Divino.

- 2026-12-21 — Versão 2026.12.22-w: Inspiração de Bardo (`act.bidar` → efeito `bi` no aliado via `condPede`; `biMeu`/`INSP_ULT`/`act.biusa` no `show` de d20);
  Marca do Caçador presa ao alvo (`f.marcaAlvo` em `dxtog`, filtro em `xtraDe`); Golpe Ardiloso (`ardil` em `ecoClasse`, `act.ardil`). Faltam Metamagia/Fonte de Magia, Intervenção Divina.

- 2026-12-21 — Versão 2026.12.22-v: Maestria em Armas na mesa (`mstDe` no `act.atk` como `extra.mst`; `mstAplica` no `depois` do ataque: svPedir/condPede;
  efeito novo `vx` = vantagem só para `src`, copiado em `efMonta`; `empurra(t,sid,mt)`); `ecoClasseHTML`/`ecoClasse` (mira, paci, vento) no painel do turno;
  Feitiçaria Inata (`f.inataOn`, `act.inata`, `spStats` dc+1 e `adv`). Faltam: Inspiração de Bardo para aliado, Metamagia/Fonte de Magia, Marca no alvo, Golpe Ardiloso, Intervenção Divina.

- 2026-12-21 — Versão 2026.12.22-u: Fúria com `liga:'furia'`, `descuid` no DMGX; `RES_USA` (botão de dado que gasta e aplica: `folego` cura, `incans` temp);
  `act.atordoar` (foco/ki, svPedir CON); `recDe`/`act.recupera/recuperaOk` (recup, Recuperação Natural, astucia). Auditoria das 12 classes por agente: próximas lacunas =
  Maestria em Armas na mesa, Inspiração de Bardo para aliado, Metamagia + Fonte de Magia, Marca do Caçador presa ao alvo + Inimigo Favorito no RES_MAG,
  Golpe Ardiloso/Mira Firme, Intervenção Divina, Feitiçaria Inata, Defesa Paciente/Passo do Vento, Crítico Brutal, Sentido Divino.

- 2026-12-21 — Versão 2026.12.22-t: rodada de automação de classes do D&D (pedido do dono: uma classe por rodada). Clérigo: `act.centelha/centelhaV/expulsar`
  (botões no recurso `canal_c`). Druida: `formaentrar` gasta `res.forma`, CA da fera em `calc`, `formaTok` (via `tfToken`), PV da fera de 2014 em `danoNaFicha`/`mpInfo`.

- 2026-12-21 — Versão 2026.12.22-s: revisão da mesa cpr por agente verificador: `pede` quando o atacante não vê a ficha (privada) e `cpDefPrompt` decide REF<8;
  área/supressão filtram `oculto` e andar; PNJ guarda `dados.crit` (`cpPnjMod` e `cpDefDe` usam `cpCritMods`; `act.cpPnjCura`); `montPainel` vazio no cpr.

- 2026-12-21 — Versão 2026.12.22-r: tipo do corcel 2024 (`COR_T`, `corcelTipoHTML`, `act.corceltipo`, `corcelCria(f,lv,tipo)`; dados `corTipo/corLv/corAtk/corCd/corUso/voo/aqr`);
  ação bônus do corcel (`corcelHTML` no `montPainel`, `corcelAcao`, `corcelFey` com `MP.feyStep`), descanso longo zera `corUso`. Falta o Vínculo Vital (cura de magia no paladino passar ao corcel).

- 2026-12-21 — Versão 2026.12.22-q: `mpErrTab` ignora recusa da RLS (antes um insert recusado em `sessao_tokens` ligava `MP.off` e o mapa mostrava "não ativado");
  `mpNovoTok` só manda `oculto` do mestre; `sesPuxaMembros` grava `pvPub` se faltar. Montado: arrastar o cavaleiro move a montaria (`MP.drag.o`).

- 2026-12-21 — Versão 2026.12.22-p: Abjurar Inimigos (`act.abjurar`, botão no recurso `canal_p` da aba Combate, `svPedir` SAB + amedrontado 1 min);
  Cura pelas Mãos tira condições a 5 pontos (`data-maosc`; Toque Restaurador no 14º de 2024); imagem própria do corcel (`f.tokImgCorcel`, `data-ftokc`, usada em `corcelCria`).

- 2026-12-21 — Versão 2026.12.22-o: paladino: Destruição Divina grátis (`RES_MAG`, `resLivre`, opção 'g' em `sitOpcoes`/`xtraDe`/`dxHTML`, `docast` k='res'),
  Cura pelas Mãos (`maosUsar`/`maosCura`); montaria (agente: `montDe/cavDe/montSync/montar/desmontar/montVigia/corcelCria`, `dados.mont` só no cavaleiro,
  `f.tokImgMont`, `testes/montaria.py` no grupo 4); PV de ficha privada (`pvPub`, migração `pv_publico`); "só a barra" no PNJ cpr.

- 2026-12-21 — Versão 2026.12.22-n: enquadramento do retrato (`f.fotoPos`, `fotoEst`/`fotoBgEst`/`fotoAjHTML`, `act.fotoaj`); `defItens(f)` (escudo/armadura mágica
  equipada no inventário vira defesa, roda em todo `migDef`/`norm`); aviso de tiro sem esquiva e de pedido de defesa bloqueado por janela (cpr).

- 2026-12-21 — Versão 2026.12.22-m: importador de PDF de D&D polido com 4 fichas reais (Jake, Dyffros, Bhaskara, Eldrin), um agente por ficha.

- 2026-12-21 — Versão 2026.12.22-l: `moErro` não desliga a mesa (MO.off) em recusa de RLS; tokens sem `will-change` (borravam no zoom);
  migração `2026-12-21_objs_cyberpunk.sql`; banco falso com RLS de objs; testes em 4 grupos paralelos (`testes/grupo.sh`).

- 2026-12-20 — Versão 2026.12.22-k: lesões críticas nas rolagens, habilidades do Solo, Estabilizar; correções dos disparos achadas pelo verificador.

- 2026-12-20 — Versão 2026.12.22-j: modos de disparo no Cyberpunk (fogo automático, supressão, cápsula expansiva, explosivos em área).

- 2026-12-20 — Versão 2026.12.22-i: inimigos prontos do livro na mesa de Cyberpunk, armas guardadas no PNJ, penalidade de ferimento do PNJ, etiqueta "ligado" legível.

- 2026-12-20 — Versão 2026.12.22-h: bônus próprio nas perícias do D&D (`f.skX={k:{a,b}}`, `skXTx`, quadro `atrtest` com `#skx-*`/`#skb-*`); combate cpr: defesa sem DV null, `cpDanoLe`/`cpDanoRolaTx`, Sorte (`#cpq-s`), Recarregar (`cpRecArma`, `ecoac` 'rec'), `morteVez`, quadrado de 2 m em `mpG` no cpr, visual novo (`.cpeco`, `.cpres`, `.cpalvo`, `.cpmcs`). Trabalho dividido com agentes (verificador, melhorias, design).

- 2026-12-20 — Versão 2026.12.22-g (patch de emergência): classe homebrew Acadêmico (The Scholar v4.5) no bloco `academico.js` (`window.ACAD`, pacote `sc`; buscas `sc_medico/politico/tatico`; manobras e descobertas como grupos `manAcad`/`descAcad` em `ESC.G`, filtradas por busca via `fx.sub` em `escOk`).

- 2026-12-20 — Versão 2026.12.22-f: ficha lateral de Cyberpunk na mesa, painel de turno próprio, PNJ com REF/Evasão/MOV/PB, mesa sem regras do D&D.
- 2026-12-20 — Versão 2026.12.22-e: combate automático no Cyberpunk (DV por alcance, esquiva, PB e desgaste, cabeça, lesões, Resistência à Morte).
- 2026-12-20 — Versão 2026.12.22-d: Almanaque de regras de Cyberpunk RED (na mesa e na aba Regras).
- 2026-12-20 — Versão 2026.12.22-c: mesa de Cyberpunk, etapa 1 (sessões por sistema, cartão, tokens, iniciativa, dano e cura).
- 2026-12-20 — Versão 2026.12.22-b: aba Cyberware em forma de esqueleto, como a folha; lado de cada peça; Borgware.
- 2026-12-20 — Versão 2026.12.22-a: importar PDF de Cyberpunk completo (folha brasileira e oficial em inglês), conferido com duas fichas reais.
- 2026-12-20 — Versões 2026.12.21-x, -y e -z: Neuroport grátis do kit, quickhacks por Interface, menu igual nos dois modos, criação legível;
  ganhar/perder Humanidade com confirmar, quickhacks na Oficina; rolagens com a conta inteira.
- 2026-12-20 — Versão 2026.12.21-w: Edgerunners Mission Kit como fonte opcional (armas, cyberware, itens, quickhacks, Humanidade, Fluxovida).
- 2026-12-20 — Versão 2026.12.21-v: importar ficha de Cyberpunk de PDF (campos ou texto, inglês ou português) e de JSON.
- 2026-12-20 — Versão 2026.12.21-u: Oficina de Cyberpunk (armas, armaduras, cyberware, equipamentos próprios).
- 2026-12-20 — Versão 2026.12.21-t: criação de Cyberpunk com resumo lateral, apelido e sortear nome.
- 2026-12-20 — Versão 2026.12.21-s: listas por papel na aba Papel (equipe, veículos, contatos…) e histórico de PM.
- 2026-12-20 — Versão 2026.12.21-r: aba Personagem no Cyberpunk (retrato, aparência) e visual por ficha (cor, contorno, fundo).
- 2026-12-20 — Versão 2026.12.21-q: aba Papel (Consciência de Combate do Solo, especialidades de Tech e Medtech, Interface, reforço), descrições das perícias.
- 2026-12-20 — Versão 2026.12.21-p: Cyberpunk bloqueia a mesa de D&D; busca de perícia na ficha; colunas de perícias equilibradas.
- 2026-12-20 — Versão 2026.12.21-o: criação de Cyberpunk redesenhada (passos com nome, cartões, Fluxovida em grupos, revisão).
- 2026-12-20 — Versão 2026.12.21-n: aba Combate na ficha de Cyberpunk (dano pela armadura, iniciativa, briga, lesões roladas).
- 2026-12-20 — Versão 2026.12.21-m: ficha de Cyberpunk em abas; perícias em colunas; cartões de arma e cyberware mais compactos.
- 2026-12-20 — Versão 2026.12.21-l: chuva neon na tela inicial do Cyberpunk, reação ao 10/1 do d10, pacotes dos papéis e cyberware
  do livro na criação e na ficha, lesões críticas completas; Tocar Instrumento deixou de ser ×2.
- 2026-12-19 — Versão 2026.12.21-k: Cyberpunk RED, etapa 1. Seletor de sistema na tela inicial, tema neon, fichas
  separadas por sistema, criação pelos três métodos, ficha jogável, Tomo. D&D intacto (suíte inteira passando).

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
