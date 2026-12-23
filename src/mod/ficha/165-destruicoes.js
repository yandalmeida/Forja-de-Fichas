function destruicaoConjurada(f, sp, nivel) {
  if (!destruicaoDe(sp.nome)) return false;
  f.destPend = { n: sp.nome, nv: nivel };
  save(f);
  return true;
}
/* exported destruicoesNoAcerto, destruicaoAplica, destruicaoConjurada */
