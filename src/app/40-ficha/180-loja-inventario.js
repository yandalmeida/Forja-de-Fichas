function addItem(f, k) {
  const d = TL.I[k];
  if (!d) return;
  const ex = !d.fx && !d.pw && !d.cargas && d.arma === undefined && !d.sint && f.itens.find(x => x.k === k);
  if (ex) {
    ex.q = (+ex.q || (ex.unp ? 0 : 1)) + (+ex.unp || 1);
    return;
  }
  f.itens.push({
    k,
    n: d.n,
    q: 1,
    kg: d.kg || 0,
    eq: !!(d.fx || d.pw),
    sint: false,
    max: d.cargas || 0,
    cg: d.cargas || 0,
    ...(d.pw ? { pw: pwCopia(d.pw) } : {})
  });
}
