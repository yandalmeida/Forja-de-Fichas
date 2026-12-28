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
