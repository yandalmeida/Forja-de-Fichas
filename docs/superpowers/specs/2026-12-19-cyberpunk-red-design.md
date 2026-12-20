# Cyberpunk RED na Forja — etapa 1: modo de sistema e ficha

Data: 19/12/2026 · Branch: `claude/cyberpunk-ficha`

## Intenção

O dono quer jogar Cyberpunk RED com o grupo dentro da Forja, do mesmo jeito que já joga D&D. A Forja passa a ter
dois "mundos": na tela inicial a pessoa escolhe **D&D** ou **Cyberpunk RED**, e a escolha muda tudo o que ela vê:
visual, lista de fichas, criação de ficha e Tomo. O trabalho vai por partes; **esta etapa é a ficha**.

## Objetivos da etapa 1

1. **Seletor de sistema** na tela inicial (D&D | Cyberpunk RED). A escolha fica salva na conta (perfil) e no
   aparelho, e dá para trocar a qualquer hora pela própria tela inicial e por um atalho no topo.
2. **Tema Cyberpunk**: no modo Cyberpunk, fundo escuro, neon (ciano/magenta/amarelo), fonte de títulos futurista,
   tela inicial com animação própria no lugar das brasas e do d20. No modo D&D, nada muda do que existe hoje.
3. **Lista de fichas por sistema**: no modo D&D só aparecem fichas de D&D; no modo Cyberpunk, só as de Cyberpunk.
4. **Criação de ficha Cyberpunk** com as três formas do livro básico:
   - Ratos de Rua (modelo pronto do papel), Edgerunners (rola 1d10 por atributo na tabela do papel, pacote de
     perícias do papel) e Pacote Completo (62 pontos de atributo, cada um entre 2 e 8; perícias por pontos;
     equipamento comprado com o dinheiro inicial). Números exatos vêm do livro.
   - 10 papéis: Rockerboy, Solo, Netrunner, Tech, Medtech, Mídia, Executivo, Policial, Fixer, Nômade, com a
     Habilidade do Papel (nível inicial 4).
   - Fluxovida (origem cultural, personalidade, estilo, valores, família, objetivo, amigos, inimigos, amores
     trágicos e o Fluxovida do papel): rolado ou escolhido.
   - Equipamento, armas, armadura e cyberware iniciais; o cyberware desconta Humanidade (2d6/valores fixos conforme
     o livro) e o EMP acompanha a Humanidade.
5. **Ficha Cyberpunk jogável**, na ordem da folha preenchível em português:
   - Atributos INT, REF, DES, TEC, COOL, FVO, SOR, MOV, TCO, EMP (SOR com pontos gastos; EMP atual vs. original).
   - PV, Gravemente Ferido, Resistência à Morte calculados; penalidades de Gravemente Ferido mostradas.
   - Perícias por grupo, com nível, atributo e base (nível + atributo); perícias ×2 marcadas.
   - Rolagem ao tocar: d10 + atributo + nível; 10 explode (rola mais um d10 e soma), 1 implode (rola e subtrai).
     Usa o rolador e o histórico de dados que a Forja já tem.
   - Armas (dano, munição, CDT/cadência), armadura (PB de cabeça e corpo, ablação marcada à mão, penalidade),
     lesões críticas e vícios anotados, cyberware por parte do corpo, Humanidade, dinheiro, estilo de vida,
     moradia, reputação e Pontos de Melhoria (subir perícias e a Habilidade do Papel gastando PM).
6. **Tomo Cyberpunk**: papéis, perícias, armas, armaduras, cyberware, equipamento e as regras básicas que a ficha
   usa, em resumos próprios em português, com busca.
7. Versão nova, novidades e `CLAUDE.md` atualizados.

## Fora desta etapa (vem depois)

- Combate automático na mesa (iniciativa, DV por distância, ablação automática, lesões críticas roladas).
- Netrunning automatizado, veículos, Oficina (conteúdo próprio) e importar PDF para Cyberpunk.
- Mesa com fichas de Cyberpunk: nesta etapa, no modo Cyberpunk, a parte de Sessões mostra que "chega na próxima
  etapa"; a mesa de D&D continua igual e ignora fichas de Cyberpunk.
- Livros além do básico (o kit CEMK é uma versão simplificada do básico e não é usado como fonte).

## O que seria um fracasso mesmo funcionando

- Qualquer coisa do D&D quebrar ou mudar: fichas, mesa, Tomo, importação, tema.
- Conteúdo dos dois sistemas misturado (uma ficha de Cyberpunk aparecendo numa tela de D&D ou o contrário).
- Texto copiado do livro. Como no D&D, só resumos próprios e números de regra.

## Restrições

- `index.html` continua sendo o único lugar de edição; `construir.js` espera os catálogos em blocos
  `<script>/* nome.js */` e o aplicativo como último bloco. CSP gerada pelo `construir.js` não pode quebrar.
- Termos da tradução usada pelo grupo (ficha preenchível do Drive): DES, TEC, COOL, FVO, SOR, MOV, TCO, EMP,
  Fluxovida, Gravemente Ferido, Resistência à Morte, PB, CDT etc.
- **Sem mudança no banco**: as fichas de Cyberpunk ficam na mesma tabela `registros`, como as de D&D, marcadas com
  `sis:'cpr'`. O modo escolhido vai no perfil que já existe.
- Fonte das regras: livro básico traduzido no Drive (pasta "Cyberpunk"). A leitura pelo conector traz só as 80
  primeiras páginas; baixar o arquivo inteiro antes de montar os catálogos.

## Abordagens consideradas

1. **Tudo na mesma Forja, com um modo de sistema** — escolhida pelo dono. Um site só; conta, sessões, mapa, chat,
   dados e sons compartilhados; o código do Cyberpunk em blocos próprios. Exige isolar bem os cálculos do D&D.
2. **Site separado (`cyberpunk.html`) com o mesmo login.** Zero risco para o D&D, mas sem a tela inicial com a
   escolha e com sessões/mapa/chat duplicados; a fase da mesa ficaria muito mais cara. Descartada.

## Como fica (decidido)

- `f.sis==='cpr'` marca a ficha de Cyberpunk. Um teste único `ehCpr(f)` é usado em todos os pontos de entrada.
- Uma variável de modo (`MODO`: `'dnd'` ou `'cpr'`) decide o que a tela inicial, a criação, o Tomo e a lista
  mostram, e põe `data-sis="cpr"` no `<html>` para o CSS do tema.
- **Isolamento do D&D**: toda tela e função do D&D que percorre fichas (lista, mesa, importação, busca, contagem,
  sincronia) passa a receber só fichas de D&D; abrir uma ficha `cpr` vai sempre para a ficha de Cyberpunk.
- Catálogo do Cyberpunk num bloco novo `/* cpr.js */`; telas do Cyberpunk (criação, ficha, Tomo) num bloco próprio
  ou numa seção separada do aplicativo, sem tocar nas funções do D&D além dos desvios de entrada.
- **Testes com muito cuidado** (pedido do dono):
  - `testes/cyberpunk.py` novo: troca de modo e tema, criação pelos três métodos, cálculos de PV/Gravemente
    Ferido/Resistência à Morte, perícias e rolagem (explode/implode com dado controlado), Humanidade/EMP com
    cyberware, Pontos de Melhoria, Tomo, salvar e reabrir.
  - Teste de "convivência": com fichas de Cyberpunk guardadas, todas as telas do D&D (início, ficha, criação,
    Oficina, Tomo, sessões, mesa, conta, importar PDF) abrem sem erro e não mostram nenhuma ficha `cpr`.
  - A suíte inteira atual roda e passa antes de juntar ao `main`.

## Decisões tomadas pelo Claude (o dono pode trocar)

- Quem já usa a Forja começa no modo D&D; nada muda para essas pessoas até escolherem Cyberpunk.
- Abrir uma ficha de Cyberpunk por link (ou pela mesa, mais tarde) com o modo em D&D troca o modo sozinho.
- O tema Cyberpunk vale para o site todo no modo Cyberpunk, inclusive Conta e Novidades. A cor própria de cada
  ficha continua podendo ser escolhida.
- As três formas de criação entram já nesta etapa.

## Deixado para quem constrói

- Visual exato do tema (paleta, fonte, animação da tela inicial), seguindo as regras de acessibilidade que a Forja
  já usa (contraste, telas de 320 px, movimento reduzido).
- Onde ficam as funções de tela do Cyberpunk (bloco próprio carregado junto ou depois dos catálogos) e se o catálogo
  `cpr.js` entra na lista de dados pesados que chegam depois da primeira tela.
- Formato interno da ficha `cpr` e dos catálogos.
- Ordem de construção (sugestão: modo + tema + isolamento → catálogo → ficha → criação → Tomo).
