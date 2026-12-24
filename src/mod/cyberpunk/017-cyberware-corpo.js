function cpCaixaDaPeca(peca) {
  const caixas = CP_CAIXAS_DO_CORPO.filter(slot => slot[2] === peca.parte);
  if (!caixas.length) return 'outro';
  return (caixas.find(slot => slot[3] === peca.lado) || caixas[0])[0];
}
/* a peça é a base da caixa? (o Neuroport também conta como base do neural) */
function cpEhPecaBase(slot, peca) {
  if (!slot[4]) return false;
  const base = ((window.CPR && CPR.CYBER.find(c => c[0] === slot[4])) || [])[1];
  return peca.n === base || (slot[4] === 'link_neural' && /^Neuroport$/.test(peca.n));
}
