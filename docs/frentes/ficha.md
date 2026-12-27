# Frente: Repaginada da ficha

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

- **Repaginada da ficha** (2026.12.23-a/-b): barra lateral, cartões que recolhem, dicas, características em resumo, filtros de magias.
Ideias seguintes, se o dono pedir: Inventário e Personagem no mesmo estilo; a mesma barra no painel rápido da mesa.

**Loja e itens (2026.12.24-u):**
- Faltavam itens do SRD: a loja tinha 57 itens de equipamento comum. `src/catalogos/equipamento.js` (`window.EQUIP_SRD`, gerado por
  `python3 ferramentas/equipamento/gera.py` a partir de 5e-bits/5e-database 2024 + o que só existe no de 2014; textos próprios em
  `ferramentas/equipamento/pt_*.json`) acrescenta 138 itens a `TALENTOS.I` sem trocar os existentes: equipamento de aventura, ferramentas de
  artesão, instrumentos, jogos, focos, munição, pacotes, roupas, montarias, arreios, bardas e veículos (com `preco` e `grupo`; categoria nova da loja
  "Montarias e veículos").
- Rede: arma em `WP` (sem dano, arremesso 1,5/4,5 m). No ataque, `redeExtra` (40-ficha/170) tira a rolagem de dano e `redeAplica` (chamado em
  `090-dados`): 2014 prende quem foi acertado; 2024 pede salvaguarda de DES (CD 8 + DES + proficiência). Só Grande ou menor.
- Busca em inglês na loja, como nas magias: `nomeEmIngles` lê `EQUIP_SRD.en` (itens, incluindo mágicos de `en_magicos.json`), `.armas` e
  `.armaduras`; o nome aparece em itálico no cartão. Teste: `testes/loja_itens.py`.

## Tamanho do personagem (2026.12.26-m)
- `src/app/40-ficha/195-tamanho-do-personagem.js`: botão "Tam." na barra lateral e "Tamanho: …" no cartão de deslocamento (`act.fichatam`)
  abrem `tamanhoDoPersonagemHTML` (o mesmo `data-ftoktam`/`f.tokTam` da aparência do token). `tamanhoSegueNaMesa(f)` muda o token do
  jogador (`membro` = eu) na mesa aberta; `carregaTokens` faz o mesmo uma vez ao abrir a mesa e a cada vez que `f.tokTam` muda (sem chamada a partir da tela da ficha: com ela, o teste de movimento da mesa falhava). Token transformado
  (`dados.tamo`) fica como está. Teste: `testes/tamanho_personagem.py` (grupo 4).

## Transformação ligada a um poder (2026.12.27-r)
- `src/app/40-ficha/091-transformacao-ligada.js`: `tfs[].liga` (`uso:`, `forma:` ou `magia:` + nome) e `tfs[].volta`. `salvaFicha` chama
  `confereTransformacaoLigada`, que compara com `estadosVistos` e chama `entraNaTransformacao`/`saiDaTransformacao` (mod/ficha/090).
  Efeito novo com marca em `dmgX`: acrescente em `MARCA_DO_EFEITO` para a forma sair junto. Campo do editor: `ligacaoHTML`, `opcoesDeLigacao`.
- `transformacaoNoToken` só mexe no token se a ficha for a que está na mesa. Teste: `testes/transformacao_ligada.py` (grupo 4).

## Gestalt (25/12, conta 4)
Regra opcional: duas classes ao mesmo tempo. Contas em `10-nucleo/054-gestalt.js` (o cabeçalho explica a regra e os campos), botões e subida de nível em
`mod/ficha/041`, importador em `mod/importar/022`, teste em `testes/gestalt.py`. Para o nível do personagem use sempre `nivelDaFicha(ficha)`, nunca a soma das
classes; para o texto das classes, `nomesDasClasses(ficha)`; para os dados de vida, `dadosDeVidaDaClasse(ficha, i)`.
À mão: conferir as perícias da segunda classe quando o gestalt é ligado numa ficha pronta; pontos de poder do SW5e continuam somados.

## Margem de crítico por arma (26/12/2026, conta 3)
- `arma.mcr` = quanto a margem aumenta (1 = 19–20). `10-nucleo/029-margem-de-critico.js`: `criticoDaArma` junta com a classe. **D&D: vale a melhor (não soma); SW5e: soma** com a classe e a propriedade
  afiada. Arma que pede sintonização só tem a margem sintonizada.
- Campo `mc` no editor de armas (ficha e Oficina) e no item mágico do tipo arma (`campoDaMargemHTML`); criação da Oficina guarda `mcr` (arma) ou `mc` (item). Aparece na linha do ataque, no inventário e na prévia.
- Truques com arma (Lâmina Estrondosa e afins) e transformações agora usam a margem da arma, e não só a da classe.
- Falta: ataques de monstro continuam com crítico só no 20. Cyberpunk não usa margem (o crítico de lá é dois 6 no dano).
- Teste: `testes/critico_da_arma.py`.

## Inspiração quando o teste falha (26/12/2026, conta 3)
- `10-nucleo/093-inspiracao.js`: `podeUsarInspiracao(ficha, modo)`, `rolaComInspiracao`, `gastaInspiracao`. 2024: rola de novo e vale o novo; 2014 e SW5e: mais um d20, vale o maior (não aparece para quem já rolou com vantagem).
- O site sabe que falhou: pergunta na hora. Salvaguarda da mesa (`salvaguardaOpcoes`), concentração (`semConcentracaoRola`, que agora também oferece Indomável, Sortudo etc.), morte (`morteRola`),
  disputas (`disputaComInspiracao`: agarrar, derrubar e empurrar em 2014, soltar-se, esconder) e ataque contra um alvo (`janelaDoErro`, inclusive com 1 natural).
- Só o mestre sabe a CD (atributo, perícia, ferramenta, salvaguarda e iniciativa roladas na ficha, ataque sem alvo): botão "Falhou? Usar Inspiração" no resultado (`rolagem.insp`; a rolagem da ficha passa `daFicha`).
- "Não oferecer" nas reações da ficha desliga tudo. Fora: ataque contra vários alvos de uma vez. Teste: `testes/inspiracao.py`.

## Armas iguais numa linha só (27/12/2026, conta 2)
- `arma.q` = quantas (sem `q` = uma). `juntaArmasIguais` (`10-nucleo/052`) é chamada por `atualizaDefesas`, que toda conta da ficha atravessa: loja, Inventário,
  importação e fichas antigas juntam sozinhas. Só junta o que é igual em tudo (`retratoDaArma`); arma com sintonia, efeito (`fx`), habilidade (`pw`), carga,
  modificação ou posta por característica (`MARCAS_DE_ARMA_AUTOMATICA`) fica separada. **Marca nova de arma automática entra nessa lista.**
- **Quem muda uma arma só** chama antes `separaUmaArma(ficha, indice)`: a separada fica no mesmo índice. Já usam: editor ("Só uma"), Bênção da Forja, veneno e
  modificações do SW5e. Se ela voltar a ser igual, volta para a pilha.
- Na tela: `nomeDaPilha` ("Azagaia ×10"), `pesoDaPilha`, `quantidadeDaArmaHTML` (− e +). Kit inicial: "Azagaia (extra)" soma na pilha.
- Não feito: descontar a arma arremessada na mesa e recolher depois da luta.
- Teste: `testes/armas_empilhadas.py`.

## Magias sempre preparadas (27/12/2026, conta 3)
- `40-ficha/161-magias-sempre-preparadas.js`: `poeMagiasSempre(ficha)` roda em `desenhaFicha` e `salvaFicha`. Junta a tabela `mag` da subclasse (ou `terr`, com a opção escolhida em
  `ficha.terr`), a dos talentos e `SEMPRE_DA_CLASSE` (2024). O cabeçalho do arquivo explica `tag`, `auto`, `escolha` e `semSempre`.
- **Subclasse ou talento novo com magia sempre preparada: basta preencher `mag:{nível:[nomes]}`**, nunca só o texto. Lista que o jogador escolhe entre opções prontas: `terr`.
- Magia escolhida pelo jogador (Maestria em Magia, Magias Assinatura, Descobertas Mágicas do Conhecimento, Domínio Arcano 17): uma linha em `MAGIAS_A_ESCOLHER`; botões em `mod/ficha/229`.
- Maestria sai de graça no menu de conjurar e nas reações da mesa (`conjuraAVontade`); Assinatura usa `magia.usos` (descanso curto).
- Talento com magia ou truque à escolha: uma linha em `MAGIAS_DO_TALENTO` (mesma forma de `MAGIAS_A_ESCOLHER`, com `escolas`, `ritual`, `nomes`, `uso`). As linhas aparecem no talento e na aba
  Magias; o catálogo só mostra as que servem; a escolhida ganha o próprio uso grátis e o contador antigo do talento some (`recurso`).
- Ficha de antes: magia posta pelo botão antigo do talento (marca com o nome dele) é reconhecida por `reconheceEscolhasAntigas`.
- Truques dados por subclasse (Natureza, Arcano, Morte, Terra de 2014, Colégio da Lua) e pelos estilos de 2014 (Guerreiro Abençoado e Druídico) seguem a mesma tabela.
- Runas da Lâmina de Ébano (Sangue, Gelo, Profana) são `terr`, como o terreno do druida: trocar a runa troca as magias.
- Opção marcada em Escolhas de classe também abre escolha: campo `opcao: [grupo, chave]` (Taumaturgo, Mago do druida, Amador Arcano, estilos de 2014) ou `quando` (Pacto do Tomo).
  Consciência Primal (patrulheiro de 2014) dá magias fixas: `CONSCIENCIA_PRIMAL`.
- Guerreiro Abençoado e Druídico de 2024 são talentos de estilo (`es_abencoado`, `es_druidico`) com `soClasse`: só aparecem na lista para a classe deles.
- Teste: `testes/magias_sempre_preparadas.py`.

## Marcas do dragão e evoluções (27/12/2026, conta 3)
- Talentos `gm_*` em `catalogos/conteudo.js`; `pede` = marca exigida (`'marca'` = qualquer uma). Sem ela, o talento só aparece na busca, apagado (`talentoServe`). `marca: [...]` nas `mk_*` = magias
  que entram na lista da classe.
- Contas e botões: `app/40-ficha/230`. O que acontece ao conjurar pela marca, os botões e a reação da montaria: `mod/ficha/230` (`AO_CONJURAR_PELA_MARCA`). Quem pagou a magia vem em `COMBATE.usoGratis`.
- Reações: Proteção Aprimorada e o ataque da Sentinela em `20-mesa/091` e `mod/mesa/090`; Fortitude Aberrante em `salvaguardaOpcoes`.
- À mão: o aliado que se teletransporta com a Passagem e a montaria do mestre só recebem o aviso; a telepatia da Escrita é texto no efeito.
- Teste: `testes/marcas_do_dragao.py`.

## Artífice de 2024 (27/12/2026, conta 3)
- Duas versões com a mesma chave `artifice`: `window.ARTIF.novo(ficha)` (catalogos/artifice.js) diz se é a nova. Subclasse `tce_*` ou regras de 2014 = Tasha; subclasse `ef24_*`/`rv24_*` ou o livro `ef24` ligado = nova.
  `edicaoDaClasse(ficha, classe)` devolve a edição que `REGRAS_DND.doNivel` pede ('2024ef' na nova): use-a no lugar de `ficha.sis`.
- Planos: `ficha.planosArt` (chaves de itens); item criado leva `art: { k, id, ts }`. Cartão e contas em `app/40-ficha/231`; criar, carregar, drenar e transmutar em `mod/ficha/231`.
- Subclasses: os mesmos botões do 204, com os números da versão (`artificeNovo(ficha)`).
- Espaço a mais do Drenar = `ficha.slots[n]` negativo até o descanso longo.
- `limiteDeSintonia(ficha)`: artífice 4/5/6, ladrão de 2024 no 13º 4. `embrulhaAcao` aceita mais de uma regra na mesma ação.
- À mão: o fim da Estatura Gigante (botão), outra criatura usar o Item de Armazenar Magia, o bônus das Faixas do Golpe Desarmado. Enganar a Morte gasta um item só, o mais antigo.
- Testes: `testes/artifice_2024.py` e `testes/artifice.py` (Tasha).
