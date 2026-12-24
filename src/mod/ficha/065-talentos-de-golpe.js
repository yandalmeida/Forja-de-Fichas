function liderInspirador() {
  const f = fichaAberta();
  if (!f || f.sis === '2014' || !temTalento(f, ['lider'])) return;
  const c = calc(f);
  const valor = c.lvl + Math.max(c.m.sab, c.m.car);
  const eu = SESSAO ? tokDaFicha() : null;
  if (!eu) {
    tempGanha(f, valor, 'Líder Inspirador');
    save(f);
    return;
  }
  const aliados = [...MAPA.toks.values()]
    .filter(t => t.id === eu.id || (!opostos(t, eu) && ladoDe(t) !== 'neu' && tokMetros(eu, t) <= 9.01 && estaDePe(t)))
    .sort((a, b) => (a.id === eu.id ? -1 : b.id === eu.id ? 1 : tokMetros(eu, a) - tokMetros(eu, b)))
    .slice(0, 6);
  aliados.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Líder Inspirador', true));
  sesAvisoTxt('✨ Líder Inspirador: ' + valor + ' PV temporários para ' + aliados.length + ' aliado(s).');
}
/* exported liderInspirador, talentosDeGolpe, talentoDeGolpeAplica, melhorDeDuas, minimoDaArma */
