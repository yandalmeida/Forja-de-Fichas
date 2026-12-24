function destruicaoConjurada(ficha, sp, nivel) {
  if (!destruicaoDe(sp.nome)) return false;
  ficha.destPend = { n: sp.nome, nv: nivel };
  salvaFicha(ficha);
  return true;
}
/* exported destruicoesNoAcerto, destruicaoAplica, destruicaoConjurada */
