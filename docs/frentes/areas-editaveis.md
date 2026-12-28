# Áreas editáveis (magias e habilidades)

Pedido do dono (27/12/2026, conta 1): editar na ficha a área dos efeitos de magia e de característica, antes de usar.

- Guarda: `ficha.areas[chave] = { f, m, w }` (chave = nome sem acento, em minúsculas; `f` como os campos de área: cone, linha, esfera,
  cilindro, cubo, emanacao, muralha, quadrado; `f: ''` = sem área). Base: `chaveDaArea`, `areaAjustada`, `botaoDaAreaHTML` (40-ficha/236).
- Onde aparece: botão 🎯 nas características de classe, nos traços da espécie e nas características próprias que têm área no texto
  (ou já editadas), com a marca "área editada"; "Editar área" na janela da magia (`linhaDaAreaDaMagiaHTML`, 40-ficha/160);
  cartão "Áreas usadas no mapa" (`ficha.areasVistas`) para áreas de habilidade cujo nome no mapa não é o da característica.
- Uso: magia por `areaDaMagia` (mod/ficha/160); habilidade por `areaComAjuste`, chamado no começo de `comecaArea` (mod/mesa/100).
  Não mexe em mira de outro token (monstro), no covil nem ao mover zona; o mestre com a ficha de um jogador aberta não grava nela.
- Janela e ações (`areaed`, `areaok`, `areaorig`): mod/ficha/163. Teste: `testes/areas_editaveis.py`.
- Fica de fora: habilidades que não abrem mira (pedem para marcar os alvos, como a Arma de Sopro) só guardam a área; a mira não tem limite de alcance.

## Convocar Relâmpagos (27/12, conta 1)
- Regra (2014 e 2024): a nuvem é um cilindro de 18 m de raio; o raio cai num ponto sob ela e só quem está a até 1,5 m desse ponto faz DES
  (3d10 elétrico, metade se passar; +1d10 por círculo acima do 3º; +1d10 se conjurada durante uma tempestade ao ar livre). Nos turnos
  seguintes, uma ação (ação de Magia na 2024) chama outro raio.
- Antes: a mira de 2024 abria como cilindro de 18 m (lia o tamanho da nuvem) e a de 2014 não abria. Agora `AREA_FIX` (20-mesa/100) dá
  1,5 m de raio nas duas edições, ao conjurar e no "Usar de novo". Meteoros Minúsculos de Melf ganhou o "Usar de novo" (ação bônus).
- Tempestade: caixa "⛈ Ao ar livre, numa tempestade" na janela de conjurar (`ficha.relampagoTempestade`, `comTempestade` em mod/ficha/161) soma +1d10 em cada raio. Teste: `convocar_relampagos.py`.

## Alcance na mira das magias (27/12, conta 1)
- `area.alcance` (metros) e `area.quem` (token de quem lança): `areaPassaDoAlcance` (mod/mesa/100) mede do token até o ponto da área
  (centro da esfera ou do cubo, começo da muralha); cone, linha e emanação saem de você e não têm limite. Longe demais: aviso na mira e o
  "Confirmar" fica desligado (também em `aoeok`, mod/mesa/901).
- Magias da ficha (`alcanceDaMiraDaMagia`, mod/ficha/161) e dos monstros (mod/mesa/163) usam `metrosDoAlcanceDaMagia` (20-mesa/100),
  ou o `alc`/`alc14` do `AREA_FIX` (Convocar Relâmpagos: 54 m na 2024, 18 m na 2014).

## Área das magias lida do texto (27/12, conta 1)
- Fichas de 2014 não achavam a área de quase nenhuma magia (`srdTxt` não devolve texto na 2014). `textoParaAreaDaMagia` (mod/ficha/160)
  usa o texto do SRD 5.1 (MAG14 com '§') ou a nota de 2014 seguida do texto de 2024. Ficam sem área só as que lá não têm (invocações de 2014).
- `areaDe` (20-mesa/100) lê "Linha de 1,5 m de largura e 18 m de comprimento" (Raio Solar) e "a até 6 m de um ponto" (Sono de 2014).
  Teste: `testes/areas_das_magias.py`.

## Habilidades que pediam "marque os alvos" (28/12, conta 1)
- `miraParaMarcar(nome, area, segue)` (mod/ficha/163): sem ninguém marcado, abre a mira; ao confirmar (`area.depois`, aoeok), os atingidos
  ficam marcados e a habilidade roda de novo. Arma de Sopro (2014 pela cor; 2024 pergunta cone ou linha, `act.soproforma`), Medo do Dragão
  (emanação de 9 m), Explosão Elemental (esfera de 6 m a até 36 m). Nas ações dos livros, o campo `area` do passo
  (`usaAcaoDoLivro`, mod/ficha/208): Arco de Abraxas, sopros de Fizban, Maestria do Gelo. Teste: `mira_das_habilidades.py`.
- Ficam como estavam as que só valem para parte dos atingidos (extraplanares, feras e plantas) ou com área sem forma clara (pilar, kraken).

## Alcance das ações de área dos monstros (28/12, conta 1)
- `alcanceDaAcaoDeArea` (mod/mesa/161): o campo "a até" da Oficina (`ate`) ou o texto do livro ("centrada num ponto ... a até 27 m").
  `areaDaAcao` devolve `alcance` e a mira do mestre usa o mesmo `areaPassaDoAlcance`.
- Habilidade que vale só para parte dos atingidos: `area.escolhe(token, eu)`; depois da mira, `perguntaQuemConta` mostra a lista com os que
  contam já ligados (`act.miraquem`, `act.miraconta`). Abjurar o Extraplanar (aberrações, celestiais, corruptores, elementais, fadas),
  Encantar Feras e Plantas e Presença Feérica (cubo de 3 m; você não conta). `deUmDosTipos` pré-escolhe pelo tipo da criatura.
- Dente do Dragão: pilar de 1,5 m de raio a até 18 m (o livro não diz a largura). Alcance pela mira geral (`area.alcance`) também na
  Presença Feérica (3 m), nos Esporos Espalhados (9 m), na Chuva Ácida (45 m) e nas canções do bardo com alcance; as duas últimas tinham
  a própria conta em `paga`, trocada pela da mira (aviso na hora e "Confirmar" desligado).
