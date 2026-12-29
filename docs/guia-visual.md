# Guia visual da Forja

Regras para qualquer conta que mexa em tela. Saíram da revisão de 23/12/2026, cuja prévia o dono aprovou. O que foi feito e os nomes no
código estão em `docs/frentes/design.md`; este arquivo diz **como decidir**.

## O que não muda
- Cada sistema tem a sua cara: paleta, letra, fundo animado e dado-símbolo (D&D brasas, SW5e estrelas, Cyberpunk chuva neon).
- A estante do Tomo, a barra do pé da ficha e a opção de desligar animações.
- As animações ficam. Movimento novo precisa explicar algo (abrir, avisar a vez) e respeitar "menos movimento" e `.calmo`.

## Cor e destaque
- **Um botão cheio por área.** `.btn.pri` é a ação principal. O resto usa `.btn` ou `.btn.ghost`; no hub, `.hubPri` uma vez e `.hubSec` no resto.
- **Estado não é botão.** "Vestida", "Ativa", "Equipado" usam a marca discreta em `--sup` com ✓, nunca a cor cheia.
- Fundo de botão cheio: `var(--accFundo,var(--acc))` com letra `--accInk`. Não use `#e5475c` atrás de letra branca (3,9:1).
- Contraste mínimo de 4,5:1 em texto normal. `testes/design.py` confere o botão principal nos temas claro e escuro.
- Sem degradê em texto, sem brilho em botão e sem manchas de várias cores no fundo.

## Celular
- Nada solto por cima do conteúdo: o dado mora na barra do pé (ficha) ou na gaveta (mesa).
- **Uma gaveta por vez** na mesa: um conteúdo novo troca o que está aberto, não empilha.
- O topo da ficha é curto; ação rara vai para o menu "⋯".
- Área de toque de 44 px; o mínimo é 24 px. Bolinha pequena aumenta a área com `::before` (`pointer:coarse`).
- Se o texto não cabe, corte a repetição ou troque por sigla, em vez de apertar a letra.

## Teclado e leitor de tela
- O que está escondido só por opacidade ou posição precisa de `inert` (ex.: `mostraBandeja`).
- Janela: use `abreJanela()` e `fechaJanela()`, que cuidam do foco. Menu pequeno: use `abreMenu(botao, itens)`.
- Botão só com ícone e campo sem rótulo à vista precisam de `aria-label`.

## Medidas
O CSS de `src/estilo/` só usa estas medidas; `node testes/medidas.js` acusa o que sair delas.
- **Letra:** 12, 13, 14, 15, 16, 18, 20 e 22; números e títulos grandes: 24, 28, 34, 40, 48 e 56. Nada abaixo de 12. Título que cresce com a tela: `clamp()`.
- **Canto:** 4 (selos e barrinhas), 8 (dentro de um cartão), 10 (botões e campos), 14 (cartões, `var(--r)`), 18 (janelas e gavetas), 999 (pílula) e 50% (redondo).
  O canto de dentro é menor que o de fora.
- **Espaço:** números pares, de preferência em passos de 4 px.
- **Sombra:** `var(--sombra1)` em selo sobre o mapa, `var(--sombra2)` no que flutua (menu, aviso, botão) e `var(--sombra3)` em janela. São mais leves no tema claro.
- Valor fora da escala só com motivo, escrito na regra: `/* medida: por quê */`.
- Estilos escritos dentro do JavaScript ainda não são conferidos: ao mexer num, troque pelas mesmas medidas ou por uma classe.
- **Texto longo:** `textarea` sem `rows` cresce com o texto (`field-sizing`; navegador antigo: `mod/nucleo/095`). Não ponha altura fixa.

## Como fazer uma mudança visual
1. Capture a tela atual, no computador (1366 px) e no celular (390 px), nos sistemas afetados.
2. Mudança grande: mostre ao dono o **antes e depois** e espere o ok antes de mexer no código.
3. Implemente e capture as mesmas telas de novo. Na mesa, confira mestre e jogador.
4. Ponha um teste em `testes/design.py` (ou no teste da área).
5. Registre em `docs/frentes/design.md` e em `docs/registro/`. Se a decisão valer para o site todo, acrescente aqui.
6. Mudou o visual das fichas? Refaça as imagens da apresentação: `python ferramentas/imagens-da-apresentacao.py`.
