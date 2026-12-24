# Frente: design (revisão visual)

Pedido do dono (23/12/2026): revisar o visual do site inteiro (unslop, crítica de design e acessibilidade), aprovar por prévia e implementar.
Conta 3, branch `claude/design-conta3`. O dono aprovou a prévia com antes e depois antes de o código mudar.

Regras que valem para o site todo: `docs/guia-visual.md`.

## Como a revisão foi feita
- Cerca de 70 telas dos três sistemas (computador e celular, quase todas no escuro), com verificação automática de contraste e rótulos (axe-core).
- Ferramentas: skills unslop, crítica de design, acessibilidade e frontend. Conclusão: polir, sem redesenhar.
- Decisões do dono: aprovou a prévia; as animações continuam; a página principal troca as três luzes por uma só, na cor do sistema da mesa.
- Descartado: aumentar as bolinhas de proficiência (o toque já era ampliado em `80-tela-pequena.css`).

## Feito
- **Botões cheios:** `--accFundo` (10-base/20-fundamentos) é o fundo de `.btn.pri`, `.chip.on`, `.fab`, `.sisSel` e do d20 na paleta padrão do D&D: o vermelho
  do texto no escuro (`#e5475c`) só dava 3,9:1 com branco. Tema, ficha com cor própria, outros sistemas e hub usam a própria `--acc`.
- **Um botão principal por área:** estados do inventário (`armativa`, `defuso`, `iteq`, `itsint`) viram marca discreta (50-ficha.css); "+ Cesta" sem `pri`.
- **Topo:** `#sisBt` diz o sistema atual e abre um menu com os três (`act.sis` sem `data-v`); no celular usa `SISTEMAS[x].sigla`.
- **Menu e teclado** (`60-acoes/012-foco-e-menu.js`): `abreMenu(botao, itens)`, `fechaMenu`; `mostraBandeja` (a bandeja fechada fica `inert`); o Tab não sai de uma
  janela aberta e o foco volta ao botão que a abriu (`lembraFocoAntesDaJanela`, `devolveFocoDaJanela`).
- **Ficha no celular:** topo numa linha, com "⋯" (`botaoMaisDaFichaHTML`, `act.fichamais`; bolinha quando a mesa está num nível maior). O dado foi para a barra do pé
  (`dadoDaBarraHTML`, também na de Cyberpunk e na gaveta da mesa). VAN/DES aparece em todo `.marcaModo`.
- **Ficha de Cyberpunk:** abas numa linha; atributos sem o campo repetido (`cpEditandoAtributos`, `act.cpEditaAt`); o quadro da lateral some na aba dos atributos;
  o texto da habilidade do papel fica na aba Papel (e no title do chip).
- **Combate no celular** (`src/mod/mesa/045-gaveta-celular.js`, `10-base/95-gaveta-mesa.css`, até 600 px): uma gaveta só. Painel curto, com "Mais ações" (`MP.iniMais`,
  `act.inimais`) para ataques, ações e ordem; o cartão do token toma o lugar do painel ("Voltar ao turno"); faixa "Sua vez" que desliza e pulsa no lugar do aviso
  grande, com as condições do token. Classe `soGaveta` = só no celular.
- **Hub:** mesa em destaque antes dos mundos, um botão laranja só (sem mesa, é o "Criar mesa"), e uma luz no fundo na cor do sistema dessa mesa
  (`marcaLuzDoHub`, `#hubFundo[data-s]`; as outras paletas usam a sua `luz1`).
- **Apresentação:** título sem degradê e cartões com fichas de verdade (`imagens/`, feitas por `ferramentas/imagens-da-apresentacao.py`; `construir.js` copia a pasta).
- **Tomo no celular:** título da lombada não passa por cima do número.
- Testes: `testes/design.py` (grupo 4) e a gaveta em `testes/mesa.py`.

## Falta
- Publicado com o ok do dono em 23/12/2026 (ver a versão "Visual mais claro e combate melhor no celular").
- Escala de medidas: o CSS tem dezenas de tamanhos de letra, raios e espaços; ir juntando aos poucos, em cada arquivo mexido.
- Conferir num celular de verdade e com leitor de tela.
