# Cyberpunk RED — etapa 1 (modo de sistema e ficha) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a Forja ganha um modo Cyberpunk RED (escolhido na tela inicial) com tema próprio, fichas, criação e Tomo
de Cyberpunk, sem mudar nada do D&D.

**Architecture:** tudo no `index.html`. Fichas de Cyberpunk têm `sis:'cpr'` e passam por desvios em `norm`,
`openFicha`, lista e mesa; o catálogo fica num bloco novo `/* cpr.js */`; as telas do Cyberpunk ficam numa seção
própria do aplicativo (`/* ===== CYBERPUNK RED ===== */`), com funções prefixadas `cp`. O modo é `PF.sis`
(`'dnd'`|`'cpr'`) e vira `data-sis` no `<html>`.

**Tech Stack:** HTML/CSS/JS sem build (o `construir.js` só divide o arquivo); testes Python + Playwright no padrão de
`testes/nivel.py` (página servida de `http://forja.test/`, `window.__ev` para avaliar código).

**Spec:** `docs/superpowers/specs/2026-12-19-cyberpunk-red-design.md`

## Global Constraints

- `index.html` é o único arquivo do site; catálogos em `<script>/* nome.js */`; último `<script>` é o aplicativo e
  termina em `route();` (o `construir.js` falha se não).
- Nada muda no banco: fichas `cpr` vão na mesma tabela `registros`.
- Termos da tradução: INT, REF, DES, TEC, COOL, FVO, SOR, MOV, TCO, EMP; Fluxovida; Gravemente Ferido;
  Resistência à Morte; PB (poder de blindagem); CDT (cadência de tiro); Humanidade; Pontos de Melhoria (PM); eb.
- Textos de regra só em resumo próprio em português. Fontes: https://cyberpunkred.wikidot.com (perícias, papéis,
  armas, armaduras) e o livro básico traduzido do Drive (criação, Fluxovida, cyberware, equipamento).
- Usuário existente continua em D&D (`PF.sis` ausente = `'dnd'`).
- Cada rodada publicada: `APP_VER` + `versao.json` + entrada no topo de `novidades.json`.
- Antes de juntar ao `main`: a suíte inteira do workflow passa.

## Review Focus

1. Ficha `cpr` vinda da nuvem (puxada por `ligarNuvem`) antes do catálogo carregar: não pode virar ficha de D&D
   (o `norm` atual põe `sis:'2024'` em tudo). Teste: `norm({sis:'cpr',...})` mantém `sis:'cpr'` e não cria `tl`,
   `classes` etc.
2. Link `#ver/<u>/<id>` ou `#ficha` para uma ficha `cpr` com o modo em D&D: abre a ficha de Cyberpunk e troca o modo.
3. Mesa de D&D com o jogador dono de fichas `cpr`: a lista de fichas para entrar na mesa e os tokens não oferecem
   fichas `cpr` (`sesFichas`, `ftokMeus`).
4. Exportar/importar arquivo de ficha: uma ficha `cpr` exportada e reimportada continua `cpr`.
5. Tela de 320 px e "movimento reduzido" no tema Cyberpunk: nada vaza e a animação para.

---

### Task 1: Modo de sistema e isolamento do D&D

**Files:** Modify `index.html` (app: `norm`, `openFicha`, `renderHome`, `retPinta`, `sesFichas`, `ftokMeus`,
`verFicha`, `route`, `PFaplica`); Create `testes/cyberpunk.py`; Modify `.github/workflows/testes.yml`.

**Interfaces — Produces:**
- `ehCpr(f) -> bool` (`f&&f.sis==='cpr'`).
- `modoSis() -> 'dnd'|'cpr'` (de `PF.sis`, padrão `'dnd'`); `poeModo(m)` grava em `PF` via `PFsalva()` e repinta.
- `fichasDoModo(L)` filtra uma lista de fichas pelo modo atual.
- `cpNorm(f)` (stub nesta tarefa: garante `f.cp={}` e campos mínimos; a Task 4 completa).
- `document.documentElement.dataset.sis` = modo.

- [ ] **Step 1: testes que falham** em `testes/cyberpunk.py` (mesmo harness de `testes/nivel.py`):
  - `modo padrao e dnd`: `modo()==='dnd'` sem `PF.sis`.
  - `norm preserva cpr`: `norm({id:'x',sis:'cpr',nome:'V'})` → `sis==='cpr'`, sem `classes`/`tl`.
  - `convivencia`: injeta em `fichas` uma ficha D&D e uma `cpr` (mesmo dono), percorre `#inicio`, `#tomo`,
    `#sessoes`, `#oficina`, `#conta`, `#novidades`: sem `pageerror`; `#lista` só mostra a de D&D;
    `sesFichas()` e `ftokMeus()` não têm a `cpr`.
  - `troca de modo`: `poeModo('cpr')` → `dataset.sis==='cpr'`, `#lista` só mostra a `cpr`; `poeModo('dnd')` volta.
  - `abrir cpr troca modo`: modo D&D, `openFicha(idCpr)` → `modo()==='cpr'` e `view==='ficha'` sem erro.
- [ ] **Step 2:** `python testes/cyberpunk.py` → falhas.
- [ ] **Step 3:** implementar. `norm`: primeira linha `if(ehCpr(f))return cpNorm(f)`. Listas de D&D usam
  `fichasDoModo`; `sesFichas`/`ftokMeus` filtram `!ehCpr(f)`. `openFicha`/`verFicha` trocam o modo quando a ficha
  é de outro sistema. `renderFicha` desvia para `cpRenderFicha()` (stub que mostra o nome) quando `ehCpr(F())`.
- [ ] **Step 4:** `python testes/cyberpunk.py` e `node testes/sintaxe.js` passam; `python testes/inicio.py`,
  `sessoes.py`, `mesa.py`, `nivel.py`, `catalogo.py` passam.
- [ ] **Step 5:** adicionar `python testes/cyberpunk.py` ao workflow; commit.

### Task 2: Tema e tela inicial do modo Cyberpunk

**Files:** Modify `index.html` (CSS `:root[data-sis=cpr]`, markup do `#hero`, `renderHome`, `brIni`, botão no topo);
Test `testes/cyberpunk.py`.

**Interfaces — Produces:** seletor `[data-a=sis][data-v=dnd|cpr]` na tela inicial e no topo; `#hero` com textos do
modo; `cpIni()` liga a animação do modo Cyberpunk (no lugar de `brIni()` e do d20).

- [ ] **Step 1: testes** `tema cpr` (com `data-sis=cpr`, `--acc` é neon e `--ff` é a fonte futurista; título do
  hero fala de Cyberpunk; atalho "Sessões" avisa "chega na próxima etapa"); `tema 320px` (sem rolagem horizontal
  em 320 px nos dois modos); `movimento reduzido` (com `reducedMotion:'reduce'`, sem animação rodando);
  `dnd intacto` (no modo D&D, `--acc` e o texto do hero são os de hoje).
- [ ] **Step 2:** rodar → falham.
- [ ] **Step 3:** implementar: variáveis do tema sob `:root[data-sis=cpr]` (fundo quase preto, ciano/magenta/
  amarelo, contraste ≥ 4,5), fonte de títulos futurista carregada como as outras de `FONTES`; hero e atalhos do
  modo; Tomo e criação passam a ler `modoSis()`.
- [ ] **Step 4:** testes passam + `inicio.py`, `conta.py`. Commit.

### Task 3: Catálogo `cpr.js`

**Files:** Modify `index.html` (bloco `<script>/* cpr.js */` antes de `/* yan.js */`; incluir no `DEPOIS` do
`construir.js` só se passar de ~150 KB); Test `testes/cyberpunk.py`.

**Interfaces — Produces:** `window.CPR={AT,PER,PAPEIS,ARMAS,ARMAD,MUN,CYBER,EQUIP,FLUXO,MODELOS,CRIT}`:
- `AT`: 10 atributos `[k,nome]` na ordem da folha (`int,ref,des,tec,cool,fvo,sor,mov,tco,emp`).
- `PER`: `[k,nome,grupo,atr,x2,base]` — 66 perícias do wikidot com nomes da folha em português; `base:1` nas que
  começam em 2 no Pacote Completo.
- `PAPEIS`: `{k:{n,hab,habTx,per:[...pacote],equip:[...]}}` — 10 papéis.
- `ARMAS`: `[k,nome,dano,mun,cdt,maos,ocultavel,custo,pericia,esp]`; `ARMAD`: `[k,nome,pb,penal,custo]`.
- `CYBER`: `{k:{n,parte,hum,custo,tx,slots}}`; `FLUXO`: tabelas do Fluxovida; `MODELOS`: atributos por papel
  (Ratos de Rua e coluna do d10 dos Edgerunners); `CRIT`: lesões críticas de corpo e cabeça.

- [ ] **Step 1: teste** `catalogo cpr íntegro`: 10 atributos; 66 perícias, todas com grupo e atributo válidos;
  `Pilotar Veículo Aéreo`, `Artes Marciais`, `Automática`, `Armas Pesadas`, `Demolições`, `Eletrônica/Tec. de
  Segurança`, `Medicamentos`, `Tocar Instrumento` com `x2`; 10 papéis com pacote de perícias que só cita
  perícias existentes; armas do wikidot com dano/CDT certos (ex.: Pistola Pesada 3d6 CDT 2, Fuzil de Assalto 5d6
  CDT 1, Autofire 4); armaduras com PB (Couro 4, Kevlar 7, Armorjack Leve 11, Médio 12 −2, Pesado 13 −2,
  Flak 15 −4, Metalgear 18 −4).
- [ ] **Step 2:** rodar → falha. **Step 3:** montar o catálogo (wikidot + livro). **Step 4:** passa;
  `catalogo.py` passa. Commit.

### Task 4: Ficha Cyberpunk

**Files:** Modify `index.html` (seção CYBERPUNK RED do app); Test `testes/cyberpunk.py`.

**Interfaces — Consumes:** `CPR` (Task 3), `ehCpr`, `cpNorm` (Task 1), `rollExpr`/`show` existentes.
**Produces:** `cpNorm(f)` completo; `cpCalc(f) -> {pv,gf,rm,hum,emp,per:{k:{nv,atr,base}},penal}`;
`cpRola(base,rnd=Math.random) -> {d:[...],total,explode,implode}`; `cpRenderFicha()`.

Regras: PV = 10 + 5 × arredondar-para-cima((TCO + FVO) / 2); Gravemente Ferido = arredondar-para-cima(PV / 2);
Resistência à Morte = TCO; Humanidade máx = EMP × 10, EMP atual = piso(Humanidade / 10); base da perícia =
nível + atributo; d10: 10 rola mais 1d10 e soma, 1 rola mais 1d10 e subtrai (uma vez só); Gravemente Ferido dá −2
em tudo; penalidade de armadura sai de REF, DES e MOV; Habilidade do Papel começa em 4.

- [ ] **Step 1: testes**: `cpCalc` com TCO 6/FVO 7 → PV 45, GF 23, RM 6; com TCO 5/FVO 5 → PV 35, GF 18; cyberware
  de Humanidade 14 sobre EMP 6 → Humanidade 46, EMP 4; `cpRola` com dados forçados `[10,4]` → 14 + base e
  `explode`; `[1,6]` → −5 + base e `implode`; armadura média tira 2 de REF/DES/MOV no cálculo; PV ≤ GF aplica −2;
  gastar PM sobe uma perícia (custo do livro, ×2 dobra); salvar, recarregar e reabrir mantém tudo; ficha em 320 px
  sem vazamento.
- [ ] **Step 2:** rodar → falha. **Step 3:** implementar a ficha (atributos, PV, perícias por grupo, armas,
  armadura, cyberware, Fluxovida, dinheiro/estilo de vida, notas), toque em perícia/atributo rola e entra no
  histórico de dados. **Step 4:** passa + `cyberpunk.py` inteiro. Commit.

### Task 5: Criação de ficha Cyberpunk

**Files:** Modify `index.html` (`act.nova` desvia para `cpNova()` no modo Cyberpunk; telas `cpWz`); Test
`testes/cyberpunk.py`.

**Interfaces — Produces:** `cpNova()`, `cpWzRender()`, `cpCria(d) -> ficha cpr`.

- [ ] **Step 1: testes**: Ratos de Rua (Solo) cria ficha com os atributos do modelo e o pacote do papel; Edgerunners
  com d10 forçado pega os valores da coluna; Pacote Completo recusa total ≠ 62 e valor fora de 2–8, e recusa
  perícias acima dos pontos do livro (×2 custa o dobro); Fluxovida rolado preenche todos os campos; cyberware
  escolhido desconta Humanidade; no modo D&D o botão "Nova ficha" continua abrindo o assistente de D&D.
- [ ] **Step 2–4:** falha → implementar → passa. Commit.

### Task 6: Tomo Cyberpunk

**Files:** Modify `index.html` (`renderTomo` desvia para `cpTomo()` no modo Cyberpunk); Test `testes/cyberpunk.py`.

- [ ] **Step 1: testes**: no modo Cyberpunk o Tomo lista papéis, perícias, armas, armaduras, cyberware, equipamento e
  regras básicas; a busca acha "Netrunner" e "Fuzil"; nenhum verbete de D&D aparece; no modo D&D o Tomo é o de
  hoje (`tomo.py` passa).
- [ ] **Step 2–4:** falha → implementar → passa. Commit.

### Task 7: Publicação

- [ ] Versão nova (`APP_VER`, `versao.json`, `novidades.json`), `CLAUDE.md` (estado e registro), suíte inteira
  local nos testes mexidos + push do branch; com o GitHub verde, avanço do `main`.
