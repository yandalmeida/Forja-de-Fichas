#!/usr/bin/env bash
# Roda um grupo de testes (o GitHub roda os 4 grupos ao mesmo tempo). Uso: bash testes/grupo.sh 1
# Os testes com "!" no fim rolam dados de verdade: se falharem, tentam mais uma vez.
set -u
node ferramentas/montar.js || exit 1   # os testes abrem o index.html montado de src/
case "$1" in
  1) L="calculos calculos_cpr mesa! cyberpunk_mesa! inicio hub conta_senha catalogo ficha_correcoes padrao_modos subclasses14_b";;
  2) L="reacoes! janela! preparar! oportunidades! sw5e_oficina subclasses_mesa magias_mesa! dados3d mesa_preguicosa magias_faltavam";;
  3) L="sw5e sw5e_expandido sw5e_modificacoes sw5e_propriedades! cyberpunk sessoes desfazer! altura! combate! oficina mapa! injecao tomo! sons! sincronia pastas mesa_sistemas classes_altas subclasses14_a";;
  4) L="andares! pdf! nivel construcao diario! item apoio_itens tamanho_personagem loja_itens conta almanaque cyberpunk_pdf magias montaria loja oficina_apagar sistemas_separados design abertura artifice talentos_especies livros_extras transformacao_ligada";;
  *) echo "grupo desconhecido: $1"; exit 2;;
esac
f=0
for t in $L; do
  n=${t%!}; echo "::group::$n"
  if python testes/$n.py; then :; elif [ "$t" != "$n" ] && python testes/$n.py; then :; else echo "FALHOU: $n"; f=1; fi
  echo "::endgroup::"
done
exit $f
