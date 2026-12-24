/* cargas por uso; custo 0 = à vontade (as magias livres do Cajado dos Magos e do Cajado das Florestas) */
const custoDaCarga = sp => {
  const custo = ((sp && sp.def) || {}).custo;
  return custo === 0 ? 0 : Math.max(1, +custo || 1);
};
/* exported magiasDosItens, custoDaCarga */
