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

## Celular, entrada e destaque (conta 1, 24/12/2026)
Relatório aprovado pelo dono (doc "A Forja: relatório visual e de otimização"). Decisões dele: o D&D continua seguindo o claro/escuro do aparelho; os
fundos animados podem ser mais leves no celular.
- **Topo no celular:** só o símbolo fora da apresentação e do hub; o pontinho de sincronia só aparece com erro (`.sync.err`).
- **Entrar:** `loginTela('criar'|'entrar')`. "Começar a forjar" e as portas abrem em Criar conta; "Já tenho conta" abre a mesma caixa em Entrar
  (antes era outra janela). Sem o código do servidor e sem degradê no botão.
- **Ficha de Cyberpunk no celular:** `90-cyberpunk/011-topo-no-celular.js` (`act.cpTopoMais`, `cpTopoFaz`): Resumo, Rolar e Subir no "⋯".
- **Ficha, aba Combate:** no celular somem PV, CA e Percepção dos quadros (`.stpv`, `.stca`, `.stpas`). Ataque e Conjurar têm contorno; treinamento
  usa a marca discreta de estado.
- **Loja no celular:** cesta fechada em duas linhas (total e botão); pagamento e sobra aparecem em "Ver itens"; "Faltam X" sempre aparece (`.lj-falta`).
- **Cores:** `--ok` (verde de acerto/cura com contraste nos dois temas); `--acc` do D&D escuro virou `#ea5567`. Botão dentro de título usa a letra de texto.
- **Aviso de versão nova** no canto de baixo no computador.

### Avisos e telas vazias (conta 1, 24/12/2026)
- **Avisos:** `show()` trata como aviso os sinais de `SINAIS_DE_AVISO` (✓, —, ✗, !...): cartão pequeno (`.toast.aviso`) e nada no Histórico. `mostraAviso` sem título.
- **Nova ficha:** nome e jogador numa linha (`.wzNome`); classe, subclasse, nível e espécie na outra (`.wzEscolhas`).
- **Oficina vazia:** exemplo pronto por tipo (`50-oficina/045-exemplos.js`, `EXEMPLOS_DA_OFICINA`, `act.ofexemplo`); abre no editor e só salva se a pessoa salvar.
  Só no D&D; as tabelas valem para o D&D e o SW5e.
- **Sessões sem conta:** `conviteDaMesaHTML` e `desenhoDaMesaHTML` (`mod/mesa/011-convite-da-mesa.js`), com as cores do sistema.
- Atalhos da tela inicial: ícone em cima do nome até 1240 px (quebravam palavras perto de 1040 px).
- **Troca de sistema (V10):** quem já tem ficha no sistema vê só o botão do topo; `.sisSel` some com `.hero.temfichas`.
- **Cartões (A4):** `.card.fc` não é mais um botão (tinha outros dentro). O clique vale no cartão inteiro; no teclado e no leitor de tela, o botão é o nome
  (`botaoDoCartao(nome)`, `.fcabre`, em `30-telas/050-inicio.js`). Cartão novo: use essa função e não ponha `role="button"`.
- **Letra (A5):** nenhum texto do site abaixo de 12 px. Rótulo que não couber em 360 px ganha nome curto e `aria-label` (barra do pé do Cyberpunk: "Equip.").
- **Medidas do CSS:** de 50 tamanhos de letra para 14, de 30 cantos para 7, sombras comuns em 3 (`--sombra1..3`). Escala em `docs/guia-visual.md`, conferida por
  `testes/medidas.js`. Conferido antes e depois em 35 telas, em 1366, 390 e 360 px, sem corte novo.
- Painel do token no celular: botões numa linha só ("Ficha" no lugar de "Minha ficha").
### Avaliação com a conta do dono (conta 1, 24/12/2026)
Só leitura, na versão 2026.12.27-f: página principal, mesas de D&D e de Cyberpunk em que ele é mestre, ficha de paladino 8. Corrigido:
- **Letras sem negrito** (Bebas, Audiowide, Medieval...) eram engrossadas pelo navegador e borravam: `font-synthesis-weight:none` no `:root`.
- **Aba Magias** (`.cols.magias`): a coluna da CD e dos espaços acompanha a lista. O aviso de armadura sem treino entrou nessa coluna.
- **Tokens de longe:** abaixo de 7 px o nome some (`#mundo.longe`, `ajustaNomesDeLonge`) e aparece legível no selecionado, no da vez e sob o mouse.
- **Trocar de mesa** abre na aba Mesa (`ultimaMesaAberta`); antes abria na última aba da outra mesa.
- Ficha: Descanso longo, Beber e Usar sem cor cheia; seta de recolher na altura do título. Hub no celular: status e medalhas em uma linha.
- **Mesa cheia** (CPU 4x mais lenta): com 100 tokens, arrastar a 60 quadros por segundo e zoom a ~30. Não precisa mexer.
- **Para o dono decidir:** topo curto da mesa (o da aba Mapa) em todas as abas.
- Falta: as larguras em que a tela muda (28 valores; mexe no layout, fazer tela a tela) e os estilos escritos no JavaScript.

## Falta
- Publicado com o ok do dono em 23/12/2026 (ver a versão "Visual mais claro e combate melhor no celular").
- Conferir num celular de verdade e com leitor de tela.
- **Loja, "Ler tudo" (28/12):** `act.ljler` abre o cartão no lugar (classe `aberto`) e `detalhesDaLojaHTML` (mod/ficha/180) monta os detalhes por tipo de produto. Os textos das propriedades de arma são `TEXTO_DA_PROPRIEDADE` (10-nucleo/050), os mesmos do Tomo.
