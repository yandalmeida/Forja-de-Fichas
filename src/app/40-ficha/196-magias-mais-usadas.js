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

/* Bordão Místico (truque): Clava ou Bordão usa o atributo de conjuração, se for maior, e um dado melhor; em 2014, sempre 1d8.
   Ligado por ficha.dmgX.bordao (mod/ficha/219), que o relógio desliga em 1 minuto. null = não vale para esta arma */
function bordaoMistico(ficha, arma, contas) {
  if (!(ficha.dmgX || {}).bordao || !/^(clava|bord[ãa]o)/i.test(arma.base || arma.nome || '')) return null;
  const doTruque = (ficha.magias || []).find(m => m.nome === 'Bordão Místico') || {};
  const atributo = doTruque.ab || (contas.casters.find(x => x.c === (doTruque.cls || classeQueConjura(ficha, contas))) || {}).a || 'sab';
  const dado = ficha.sis === '2014' ? '1d8' : ['1d8', '1d10', '1d12', '2d6'][degrauDoTruque(contas.lvl) - 1];
  return { a: contas.m[atributo] > contas.m.for ? atributo : 'for', dado };
}

/* exported armaMagicaBonus, bordaoMistico */
