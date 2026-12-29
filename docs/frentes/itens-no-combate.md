# Itens no combate

Objetivo: itens mágicos que eram só texto ganham poderes que a ficha e a mesa usam (botão no item, cargas, CD, dano).

## Onde fica
- `src/catalogos/poderes_dos_itens.js` (carrega logo depois de `itens_oficiais.js`): tabela `chave do item → { cargas, pw }`. Os poderes se somam aos que
  o item já tem; as cargas só entram se o item não tiver. Ids começam com `pi_` (ao entrar na ficha, o item copia os poderes com ids novos; ache pelo nome).
- Formato dos poderes: o mesmo de `itens_srd.js` (`ef:'magia'` com `mg:{nv,cd}`, `max`+`rest` ou `cg`; sem nenhum dos dois = à vontade).
- Teste: `testes/itens_no_combate.py` (toda chave existe, magias do catálogo, ids únicos, cargas coerentes, usar gasta carga ou uso).
- Levantamento: um script que lê os catálogos e separa os itens sem poder em "citam magia", "salvaguarda com dano", "cura" e "dano extra de arma".

## Feito
- **Entrega 1** (27/12): 60 itens que lançam magia (varinhas, cajados, ídolos, Olho e Mão de Vecna, Varinha de Orcus, Anel do Inverno...).

- **Entrega 2** (27/12): 27 itens com salvaguarda e dano (Rosas Cromáticas, Mangual de Tiamat, Garra Funesta...), cura (Berloque, Cachecol de Platina,
  Arco do Lar Curador), PV temporários (Moeda de Alma, Medalha da Torta) e espaço de magia (Anel de Reabastecimento). Condição de derrubado é `caido`.
- **Entrega 3** (27/12): 49 armas ganharam o dano extra que o texto descreve (campo `esp` no `poderes_dos_itens.js`: `sempre`, `contra` um tipo de
  criatura, `crit`). `especialDaArma(arma)` (40-ficha/197) lê a tabela `ARMAS_ESPECIAIS` e, se a arma não estiver nela, o `esp` do item no catálogo.
  Ficaram de fora o que depende de escolha ou de cargas (Arco Juramentado, Cajado do Golpe, Faca Rakdos, Machado de Gurt contra humanos).
- **Entrega 4** (27/12): 31 itens com efeitos passivos que só estavam no texto (campo `fx` somado ao do item): vantagem em perícia (`skv`),
  voo e nado, visão no escuro (`sent`), atributo fixo (`set`, `mais`) e imunidade a condição (`ic`, nova). `condicaoImunidadeFicha` (20-mesa/060)
  agora lê o `ic` dos itens em uso, então a mesa avisa "é imune a..." e não põe a condição. `testes/itens_do_srd.py` aceita `sent` e `ic`.
- **Entrega 5** (27/12): os últimos itens que lançam magia (Lanterna Sempre-Acesa, Símbolo Sagrado dos Corvos, Bastão das Sete Partes,
  Lâmina de Cristal...) e as Lâminas da Medusa e da Polimorfia (salvaguarda no 20). No total, 164 itens ganharam poderes ou efeitos nesta frente.
- **Fichas antigas** (27/12, branch `claude/itens-atualizam`): `itensPegamDoCatalogo` (40-ficha/229), chamada por `atualizaDefesas`, dá ao item da
  ficha os poderes do catálogo que ele ainda não tem (pelo nome; `item.pwDe` guarda os já oferecidos, então o que o jogador apagar não volta) e as
  cargas, se não tinha nenhuma. Arma ou escudo do catálogo com cargas ganha a linha do inventário que guarda as cargas. Achado junto: arma com
  essa linha mostrava os botões duas vezes (ex.: Cajado do Viajante); `poderesDosItens` (10-nucleo/050) agora não repete.

## Falta
- Efeitos de escolha, de reputação ou com várias opções seguem em texto (Runa Prismática, Arco Juramentado, máscaras com resistência lendária).
- Magias que não estão no catálogo ficam só no texto (ex.: Espírito da Morte do Elmo da Caveira).

## Preço de item mágico feito de item comum (27/12, conta 1)
- Regra: raridade + o item comum (Armadura de Adamante de placas = 400 + 1.500). `precoDaBaseDoItem` (40-ficha/180) soma a base fixa: armadura
  (`arm` em texto), arma (`fixa.base`) ou escudo (10). Base escolhida na cesta (Arma +1, Armadura +1, armaduras com `arm` em lista) soma lá;
  a lista da cesta só oferece as permitidas (`opcoes`). O `arm` de 51 armaduras está em `poderes_dos_itens.js`.
- Achados junto: 27 itens apareciam duas vezes na loja (a cópia antiga marcada `oculto` não era escondida) e as Poções de Cura também; a
  Armadura +1 e o Escudo +1 da loja (chave `m_arm1`) não pediam a armadura de base nem viravam defesa (`EH_ARMADURA_ANTIGA` aceita `m_`).
- Teste: `testes/loja_preco_da_base.py`.

## Armadura e escudo mágicos nas defesas (27/12, conta 1)
- `pecaDeDefesaDoCatalogo` (40-ficha/229): item com `escudo` vira escudo (+2 e o bônus); item com `arm` vira armadura vestível com a CA da base
  (lista = escolhida na loja). O `ca` do fx vira o bônus da peça, o resto do fx vai junto. A compra (`ganhaItemDoCatalogo`, mod/ficha/180) usa isso.
- Fichas antigas: `defesasDoCatalogo` (chamada por `defesaItens`) passa a armadura ou o escudo que ficou na lista de itens para as defesas; se estava
  equipado e a peça vestida é comum, veste o mágico; guarda a anotação do jogador; item na montaria fica com ela.
- O erro recorrente do escudo: 5 escudos do SRD (Sentinela, Apanha-Flechas, Animado, Atrai-Projéteis, Guarda-Magia) não tinham `escudo` e caíam na
  lista de itens, sem os +2. Agora têm (`poderes_dos_itens.js`); o teste confere que todo escudo do catálogo vai para as defesas.
- Junto: `itemVestido` (40-ficha/197) olha também a armadura e o escudo vestidos (Mitral, Adamante, Apanha-Flechas); a escolha do tipo da Armadura de
  Resistência funciona na linha da armadura (`data-v="d<índice>"`); a linha de cargas de arma ou peça não repete o efeito (`fx: null`).
- Lembrete: em 2024, escudo sem treino não soma na CA (regra, não erro). Peça de defesa tem `k` = tipo de armadura; a chave do catálogo é `mk`.
- Teste: `testes/defesas_do_catalogo.py`.

## Visão na mesa (27/12, conta 1)
- Sentidos de item (`fx.sent`) agora entram em "Aplicado automaticamente" (`calcula`, 10-nucleo/055), uma linha por sentido; antes não chegavam à mesa.
- `sentidosDosTextos` (mod/mesa/225) lê também `escuro`, `escuroMais` ("ou +18 m"), `diabo` (Visão do Diabo) e `vinv` ("Vê o invisível N m").
  A chave do cache de `sentidosDaFicha` inclui itens, defesas e armas (equipar ou sintonizar muda na hora).
- `visaoNoEscuro` (mod/mesa/120) soma espécie, habilidades (Visão Umbral), invocações e itens; a Visão do Diabo vale como visão no escuro (névoa da luz).
  `motivoDeNaoVer` aceita Visão do Diabo vinda de item; `veInvisivel` usa `vinv`.
- Itens: Óculos da Noite, Cinturão Anão, Manto dos Olhos (vê o invisível, texto corrigido), Espada Negra (percepção às cegas 9 m).
- Fica de fora: o cartão da espécie mostra só a visão da espécie (a dos itens está em "Aplicado automaticamente"); Gema da Visão e Olho de Vecna
  dependem de ativar. Teste: `testes/visao_na_mesa.py`.
- Gema da Visão (`ef:'mesa'`, `m.vi:36`, 10 min), Anel da Visão de Raios X e Varinha de Detectar Inimigos agora põem o efeito no token.
  Olho de Vecna: visão verdadeira de 72 m (DMG 2024), Olhar Penetrante e CD 18 nas magias (Mão de Vecna também). Manto dos Olhos: visão verdadeira de 36 m (2024).
  Machado dos Senhores Anões: visão no escuro de 18 m (ou +18 m).
- Lança de montaria montada: a linha do ataque na ficha mostra "uma mão (montado)" (`propriedadesNaLinhaDoAtaque`, 40-ficha/020).
- Magia guardada (Arma, Armadura e Cajado Encantados): `poder.mg.guarda = { nv, esc }`. Na primeira vez a pessoa escolhe a magia (lista do círculo e das
  escolas), que fica em `item.mag`; depois conjura direto com a CD e o ataque do item (`magiaQueOPoderConjura`, mod/ficha/227). Teste `magia_guardada.py`.
- Espaços de magia ajustáveis (pedido do dono, 27/12): botão "Ajustar" no cartão de espaços abre a janela com − e + por círculo (1º a 9º) e no pacto.
  Guarda só a diferença em `ficha.ajEsp` ({1:+1, p:+1}); `ajustaEspacosDaFicha` (10-nucleo/055) soma na conta, então subir de nível continua somando.
  Nunca abaixo de zero; o gasto acompanha o total; quem não conjura também pode ganhar espaços. Janela em `mod/ficha/162`. Teste `espacos_ajustados.py`.
- Magia guardada à vista: o botão do item mostra "Conjurar a magia guardada: <magia>" (`nomeDoPoder`, 10-nucleo/050), na ficha, nos recursos e
  no filtro de ações da mesa; "Trocar magia" escolhe outra sem conjurar nem gastar carga (`act.ipmagtroca`/`ipmaggrava`, mod/ficha/227).

## Itens que só gastavam o uso (27/12, conta 1, claude/itens-reacoes)
- Lâmina da Sorte: `reage:'refaz'` → `itemQueRefaz` (40-ficha/214) entra em `salvaguardaOpcoes` (20-mesa/130): rola de novo a salvaguarda, 1× por dia, sem reação.
  O "Desejo guardado" conjura a magia Desejo (`ef:'magia'`, nv 9).
- Cajado do Enxame de Insetos: `poder.area = { r, n, rodadas }` com `ef:'mesa'` põe uma zona sem gatilho no mapa (`criaAreaDoPoder`, mod/mesa/227);
  "nuvem de insetos" entrou em `MAGIAS_QUE_TAPAM`, então ninguém enxerga através dela. Teste `itens_que_reagem.py`.
- Escaravelho da Proteção já tinha sido feito pela conta 3 (RESGATES_QUE_FALTAVAM, 40-ficha/232).
- Máscaras do Dragão (5 cores): resistência lendária 1× por dia (`reage:'passa'`); `itensQueSalvam` (40-ficha/214) junta 'refaz' e 'passa' para
  `salvaguardaOpcoes`. Braçadeiras de Asmodeus (`caSem:2`) e Torre de Ferro Forjado (`ca:2` empunhada) com a CA que estava só no texto.
- Fica de fora: Faixas do Golpe Desarmado e a manopla da Armadura Demoníaca (o golpe desarmado não tem campo de bônus de item); Cinturão de Couro
  de Dragão (+CD do monge, sem campo); efeitos de situação (Machado da Fúria Sangrenta com metade dos PV, Cajado da Égide contra distância).
- Amuleto de Engrenagens: o botão põe no token o efeito `pres:10` (o mesmo do Presságio, `pressagioDoToken`): o próximo ataque tira 10 no d20.

## Frascos, bombas e venenos (28/12, conta 2, claude/dragao-e-warcraft)
- `ITENS_EM_COMBATE` (mod/ficha/262), pela chave do catálogo: salvaguarda, ataque à distância (DES, sem proficiência), zona no chão ou efeito em você.
  Quem ganha o botão "Usar" sem ter `dano`/`cd` no catálogo está em `ITENS_COM_BOTAO_DE_COMBATE` (40-ficha/262).
- `act.italq` chama `usaItemEmCombate` antes de tudo; sem alvo, longe demais ou desistindo da mira, nada é gasto. Fora da mesa segue a rolagem simples.
- `area.depois(alvos, area)` agora recebe a área posta (anéis da Bomba Explosiva). Efeito novo `vven`: vantagem em salvaguardas contra veneno.
- Só texto: poções de aprendizado, velas, demais incensos, `a_veneno` e o alcance das bombas (o livro não diz). Teste `itens_de_arremesso.py`.
