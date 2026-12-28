function maestriaAplicavel(ficha, arma, ataque, contas) {
  try {
    if (ficha.sis === '2014') return null;
    const M = maestriaDaArma(ficha, arma.nome, arma);
    if (!M) return null;
    const key = Object.keys(PROFS.MPROP).find(q => PROFS.MPROP[q] === M);
    const mod = contas.m[ataque.a] || 0;
    return maestriaTrocada(ficha, { k: key, n: M[0], mod, cd: 8 + mod + contas.pb, tp: tiposDe(arma.tipo)[0] || arma.tipo || '' }); // mod/ficha/243
  } catch (e) {
    return null;
  }
}
function bonusAtaque(extras) {
  let total = 0;
  const partes = [];
  ((extras && extras.pA) || []).forEach(d => {
    let t = d.n;
    if (d.hit) t += ' ' + comSinal(d.hit);
    if (d.hitD) {
      try {
        const r = rolaExpressao(d.hitD);
        total += r.total;
        t += ' +' + r.det;
      } catch (e) {}
    }
    if (d.adv) t += ' (vantagem)';
    partes.push(t);
  });
  if (!(extras && extras.pA) && extras && extras.hitD && extras.hitD.length) {
    try {
      const r = rolaExpressao(extras.hitD.join('+'));
      total += r.total;
      partes.push(r.det);
    } catch (e) {}
  }
  return { v: total, txt: partes.join(', ') };
}
