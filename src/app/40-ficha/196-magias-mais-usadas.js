/* ================= MAGIAS MAIS USADAS: o que faltava na mesa =================
   Levantamento de 24/12/2026 (docs/frentes/automacao-dnd.md, parte 9): das ~80 magias mais usadas, quase todas já tinham dano,
   salvaguarda, efeito (EFEITO_MAGIA), zona (EFEITOS_DAS_ZONAS) ou escolha (MAGIAS_COM_ESCOLHA). Aqui ficam as que precisavam de algo próprio. */

/* bônus da Arma Mágica nesta arma agora (0 se a magia acabou ou a arma é outra) */
function armaMagicaBonus(ficha, arma) {
  const am = ficha && ficha.armaMagica;
  if (!am || !arma || arma.nome !== am.nome) return 0;
  if (!am.semConc && !/^arma m[aá]gica$|^magic weapon$/i.test(String(ficha.conc || ''))) return 0;
  return +am.b || 0;
}

/* exported armaMagicaBonus */
