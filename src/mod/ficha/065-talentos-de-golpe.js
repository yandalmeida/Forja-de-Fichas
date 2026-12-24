function liderInspirador() {
  const ficha = fichaAberta();
  if (!ficha || ficha.sis === '2014' || !temTalento(ficha, ['lider'])) return;
  const c = calcula(ficha);
  const valor = c.lvl + Math.max(c.m.sab, c.m.car);
  const eu = SESSAO ? tokenDaFichaAberta() : null;
  if (!eu) {
    ganhaPvTemporario(ficha, valor, 'Líder Inspirador');
    salvaFicha(ficha);
    return;
  }
  const aliados = [...MAPA.toks.values()]
    .filter(t => t.id === eu.id || (!opostos(t, eu) && ladoDe(t) !== 'neu' && metrosEntre(eu, t) <= 9.01 && estaDePe(t)))
    .sort((a, b) => (a.id === eu.id ? -1 : b.id === eu.id ? 1 : metrosEntre(eu, a) - metrosEntre(eu, b)))
    .slice(0, 6);
  aliados.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Líder Inspirador', true));
  avisaNaMesa('✨ Líder Inspirador: ' + valor + ' PV temporários para ' + aliados.length + ' aliado(s).');
}
/* exported liderInspirador, talentosDeGolpe, talentoDeGolpeAplica, melhorDeDuas, minimoDaArma */
