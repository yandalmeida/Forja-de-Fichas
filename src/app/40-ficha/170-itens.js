/* ================= ITENS ================= */
const PESO_DA_ARMA = {
  'Clava grande': 5,
  Pique: 9,
  Adaga: 0.5,
  Azagaia: 1,
  Bordão: 2,
  Clava: 1,
  'Foice curta': 1,
  Lança: 1.5,
  Maça: 2,
  Machadinha: 1,
  'Martelo leve': 1,
  Dardo: 0.125,
  'Besta leve': 2.5,
  'Arco curto': 1,
  Funda: 0,
  Alabarda: 3,
  Chicote: 1.5,
  Cimitarra: 1.5,
  'Espada curta': 1,
  'Espada longa': 1.5,
  'Espada grande': 3,
  Glaive: 3,
  'Machado de batalha': 2,
  'Machado grande': 3.5,
  Malho: 5,
  Mangual: 1,
  'Martelo de guerra': 1,
  'Maça estrela': 2,
  'Picareta de guerra': 1,
  Rapieira: 1,
  Tridente: 2,
  'Arco longo': 1,
  'Besta de mão': 1.5,
  'Besta pesada': 9,
  'Lança de montaria': 3,
  Rede: 1.5,
  Zarabatana: 0.5,
  Mosquete: 5,
  Pistola: 1.5
};
const PESO_DA_ARMADURA = {
  acolchoada: 4,
  couro: 5,
  couro_batido: 6.5,
  traje_pirata: 5,
  gibao: 6,
  camisao: 10,
  brunea: 22.5,
  peitoral: 10,
  meia: 20,
  aneis: 20,
  malha: 27.5,
  talas: 30,
  placas: 32.5
};
const pesoDaArma = arma =>
  arma.kg !== undefined && arma.kg !== ''
    ? +arma.kg || 0
    : PESO_DA_ARMA[arma.nome] !== undefined
      ? PESO_DA_ARMA[arma.nome]
      : (Object.entries(PESO_DA_ARMA).find(([n]) => new RegExp('^' + n, 'i').test(arma.nome || '')) || [0, 0])[1];
const combatePeso = f =>
  (f.armas || []).reduce((s, a) => s + pesoDaPilha(a), 0) +
  (f.defesa ? f.defesa.reduce((s, x) => s + (+x.kg || 0), 0) : (PESO_DA_ARMADURA[f.armadura] || 0) + (f.escudo ? 3 : 0));
/* o que vai na montaria não pesa para o personagem (40-ficha/194) */
const pesoDoInventario = f => f.itens.reduce((s, x) => s + (itemNaMontaria(f, x) ? 0 : (+x.kg || 0) * (+x.q || 1)), 0) + combatePeso(f);

/* ---------- Rede ----------
   Não causa dano. 2014: ataque à distância (1,5/4,5 m); se acertar, uma criatura Grande ou menor fica contida.
   2024: troca um ataque; o alvo faz salvaguarda de DES (CD 8 + DES + proficiência) ou fica contido.
   Nos dois casos, escapar é uma ação com teste de FOR (Atletismo) CD 10, ou 5 de dano cortante na rede (CA 10). */
function redeAplica(reacao, src, alvos, acertos) {
  const grandeOuMenor = id => (+(MAPA.toks.get(id) || {}).tam || 1) <= 2;
  const escapar = ' Para escapar: ação com teste de FOR (Atletismo) CD 10, ou 5 de dano cortante na rede.';
  if (reacao.sis === '2014') {
    const presos = acertos.filter(grandeOuMenor);
    if (presos.length) pedeCondicoes(presos, ['contido'], 'Rede', null);
    if (acertos.length > presos.length) avisaNaMesa('A rede não prende criaturas maiores que Grande.');
    if (presos.length) avisaNaMesa('⛓ Rede: alvo contido.' + escapar);
    return;
  }
  const ids = alvos.map(t => t.id).filter(grandeOuMenor);
  if (!ids.length) return avisaNaMesa('A rede não prende criaturas maiores que Grande.');
  pedeSalvaguarda({ alvos: ids, at: 'des', cd: reacao.cd, nome: 'Rede', cond: ['contido'], src: src.id });
  avisaNaMesa('⛓ Rede: salvaguarda de DES CD ' + reacao.cd + ' ou fica contido.' + escapar);
}
