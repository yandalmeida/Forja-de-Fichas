function maestriaAplicavel(ficha, arma, ataque, contas) {
  try {
    if (ficha.sis === '2014') return null;
    const M = maestriaDaArma(ficha, arma.nome, arma);
    if (!M) return null;
    const key = Object.keys(PROFS.MPROP).find(q => PROFS.MPROP[q] === M);
    const mod = contas.m[ataque.a] || 0;
    return { k: key, n: M[0], mod, cd: 8 + mod + contas.pb, tp: tiposDe(arma.tipo)[0] || arma.tipo || '' };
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
/* magia que uma característica deixa conjurar de graça: nome da magia (sem acento) → recurso(s) que pagam; vale o primeiro que a ficha tiver */
const RECURSO_MAGIA = {
  'destruicao divina': 'destgr',
  'encontrar montaria': 'corcel',
  'marca do cacador': 'marca',
  'contatar outro plano': 'patrono',
  'encontrar familiar': 'forma',
  'passo nebuloso': ['sb_passo', 'sb_nev', 'sb_luar'], // Passos Feéricos (arquifada), Andarilho Nebuloso (feérico), Passo do Luar (Lua)
  'raio guiador': 'sb_raio',
  'invocar dragao': 'sb_drag',
  telecinesia: 'sb_tele',
  'invocar fada': ['sb_ref', 'sb_fant'],
  'invocar fera': 'sb_fant',
  escuridao: 'foco' // Artes das Sombras (monge da Sombra de 2024): 1 Foco
};
/* o recurso que paga a magia grátis nesta ficha (ou null) */
const recursoDaMagiaGratis = (f, c, nome) =>
  [].concat(RECURSO_MAGIA[tiraAcentos(String(nome)).toLowerCase().trim()] || []).find(id => recursosDaFicha(f, c).some(x => x.id === id)) || null;
